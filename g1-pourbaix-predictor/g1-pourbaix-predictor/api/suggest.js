// POST /api/suggest -> appends the suggestion to your Google Sheet (and keeps a copy in Redis if set up).
// Vercel environment variables:
//   SHEET_WEBHOOK_URL  the Google Apps Script web-app URL (see google-sheet/suggestions.gs)
//   SHEET_SECRET       the same secret you typed in that script
// Optional: TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID for a phone alert, Upstash Redis for a backup copy.
const { ready, redis, clean, siteName, keyPrefix, cors } = require("./_store");

async function toSheet(row) {
  const url = process.env.SHEET_WEBHOOK_URL;
  if (!url) return false;
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(Object.assign({ secret: process.env.SHEET_SECRET || "" }, row)),
    redirect: "follow",
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) return false;
  const d = await r.json().catch(() => ({}));
  return d.ok === true;
}

async function notify(text) {
  const bot = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
  if (!bot || !chat) return;
  try {
    await fetch(`https://api.telegram.org/bot${bot}/sendMessage`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text }), signal: AbortSignal.timeout(3000),
    });
  } catch (e) {}
}

module.exports = async (req, res) => {
  if (cors(req, res)) return;
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST." });
  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};
  const text = String(b.text || "").replace(/[\u0000-\u0008\u000b-\u001f]/g, "").trim().slice(0, 1000);
  if (text.length < 5) return res.status(400).json({ error: "Write a few words first." });
  const site = siteName(b.site), k = keyPrefix(site);
  const context = clean(b.context, 120);
  const row = {
    time: new Date().toISOString(),
    kind: clean(b.kind, 40),
    text,
    name: clean(b.name, 60),
    // The sheet has no separate column for the website, so other sites are named at the start of "What they were looking at".
    context: site === "corromap" ? context : `[${site}] ${context}`.trim(),
    site,
    country: clean(req.headers["x-vercel-ip-country"], 4),
    city: clean((() => { try { return decodeURIComponent(req.headers["x-vercel-ip-city"] || ""); } catch (e) { return ""; } })(), 60),
  };
  const vid = clean(b.vid, 40) || "anon";

  try {
    // Simple spam guard: at most 10 suggestions per browser per hour (only when Redis is connected).
    if (ready()) {
      const [n] = await redis([["INCR", `${k}:sg:${vid}`], ["EXPIRE", `${k}:sg:${vid}`, 3600]]);
      if (Number(n) > 10) return res.status(429).json({ error: "Thanks! That's a lot of suggestions for one hour; please try again later." });
    }
    let sheet = false;
    try { sheet = await toSheet(row); } catch (e) { sheet = false; }
    let saved = false;
    if (ready()) { await redis([["SADD", "sites", site], ["LPUSH", `${k}:suggest`, JSON.stringify(Object.assign({ vid, sheet }, row))], ["LTRIM", `${k}:suggest`, 0, 1999]]); saved = true; }
    if (!sheet && !saved) return res.status(503).json({ error: "Suggestions are not set up yet on this site." });
    await notify(`${site} suggestion (${row.kind}) from ${row.name || "anonymous"}${row.city ? ", " + row.city : ""}:\n${text}`);
    return res.status(200).json({ ok: true, sheet });
  } catch (e) {
    return res.status(500).json({ error: "Could not send it. Please try again." });
  }
};
