// Shared helpers for the visit counter and suggestions. Files starting with "_" are not API routes.
// Storage: Upstash Redis (Vercel → Storage → Upstash for Redis, free). Vercel adds these variables.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

const ready = () => Boolean(URL_ && TOKEN);

async function redis(commands) {
  const r = await fetch(`${URL_}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
  });
  if (!r.ok) throw new Error(`Redis error ${r.status}`);
  return (await r.json()).map((x) => (x.error ? null : x.result));
}

const clean = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);

// One database serves several websites. Each site has its own keys.
// CorroMap keeps its original "cm:" keys so its count is not reset.
function siteName(v) {
  const s = String(v || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 30);
  return s || "corromap";
}
const keyPrefix = (site) => (site === "corromap" ? "cm" : `site:${site}`);

// Other websites call this API from their own pages, so allow cross-site requests.
// By default any https://*.vercel.app page and localhost may call it; add more in ALLOWED_ORIGINS (comma separated).
function cors(req, res) {
  const origin = req.headers.origin || "";
  const extra = (process.env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
  const ok = /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin) || /^http:\/\/localhost(:\d+)?$/.test(origin) || extra.includes(origin);
  if (ok) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Max-Age", "86400");
  }
  if (req.method === "OPTIONS") { res.status(204).end(); return true; }
  return false;
}

module.exports = { ready, redis, clean, siteName, keyPrefix, cors };
