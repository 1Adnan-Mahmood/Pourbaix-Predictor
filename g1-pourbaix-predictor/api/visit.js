// GET  /api/visit -> { visits, unique }
// POST /api/visit -> logs one visit (or a name), returns { visits, unique }
// Optional phone alert on every visit: set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in Vercel.
const { ready, redis, clean } = require("./_store");

const decode = (x) => { try { return decodeURIComponent(x || ""); } catch (e) { return x || ""; } };

async function notify(text) {
  const bot = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
  if (!bot || !chat) return;
  try {
    await fetch(`https://api.telegram.org/bot${bot}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(3000),
    });
  } catch (e) { /* an alert that fails must not break the page */ }
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!ready()) return res.status(503).json({ error: "Visit storage is not set up yet." });
  try {
    if (req.method === "GET") {
      const [v, u] = await redis([["GET", "cm:visits"], ["SCARD", "cm:visitors"]]);
      return res.status(200).json({ visits: Number(v) || 0, unique: Number(u) || 0 });
    }
    if (req.method !== "POST") return res.status(405).json({ error: "Use GET or POST." });

    let b = req.body;
    if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } }
    b = b || {};
    const vid = clean(b.vid, 40) || "anon";
    const h = req.headers;
    const ua = clean(h["user-agent"], 200);
    const entry = {
      t: new Date().toISOString(),
      type: b.nameOnly ? "name" : "visit",
      vid,
      name: clean(b.name, 60),
      country: clean(h["x-vercel-ip-country"], 4),
      region: clean(decode(h["x-vercel-ip-country-region"]), 20),
      city: clean(decode(h["x-vercel-ip-city"]), 60),
      device: /mobile|android|iphone|ipad/i.test(ua) ? "phone/tablet" : "computer",
      ref: clean(b.ref, 200),
      page: clean(b.page, 40),
    };

    const cmds = [["HGET", "cm:names", vid]];
    if (entry.name) cmds.push(["HSET", "cm:names", vid, entry.name]);
    if (!b.nameOnly) cmds.push(["INCR", "cm:visits"], ["SADD", "cm:visitors", vid]);
    cmds.push(["LPUSH", "cm:log", JSON.stringify(entry)], ["LTRIM", "cm:log", 0, 4999], ["GET", "cm:visits"], ["SCARD", "cm:visitors"]);
    const out = await redis(cmds);
    const visits = Number(out[out.length - 2]) || 0, unique = Number(out[out.length - 1]) || 0;

    const who = entry.name || out[0] || "Someone";
    const where = [entry.city, entry.country].filter(Boolean).join(", ") || "unknown place";
    await notify(b.nameOnly
      ? `CorroMap: a visitor from ${where} gave their name: ${entry.name}`
      : `CorroMap visit #${visits}: ${who} from ${where}, on a ${entry.device}${entry.ref ? `, came from ${entry.ref}` : ""}`);

    return res.status(200).json({ visits, unique });
  } catch (e) {
    return res.status(500).json({ error: "Could not record the visit." });
  }
};
