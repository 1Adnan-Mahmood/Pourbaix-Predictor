// GET /api/visitors with header "x-admin-key: <ADMIN_KEY>" -> totals and the latest visits.
// Set ADMIN_KEY in Vercel (Settings → Environment Variables) to a long password only you know.
const crypto = require("crypto");
const { ready, redis, siteName, keyPrefix } = require("./_store");

function same(a, b) {
  const x = Buffer.from(String(a || "")), y = Buffer.from(String(b || ""));
  return x.length === y.length && x.length > 0 && crypto.timingSafeEqual(x, y);
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!ready()) return res.status(503).json({ error: "Visit storage is not set up yet." });
  if (!process.env.ADMIN_KEY) return res.status(503).json({ error: "Set ADMIN_KEY in Vercel first." });
  if (!same(req.headers["x-admin-key"], process.env.ADMIN_KEY)) return res.status(401).json({ error: "Wrong key." });
  try {
    const limit = Math.min(5000, Math.max(1, parseInt(req.query.limit, 10) || 500));
    const site = siteName(req.query.site), k = keyPrefix(site);
    const [v, u, log, names, sg, sites] = await redis([["GET", `${k}:visits`], ["SCARD", `${k}:visitors`], ["LRANGE", `${k}:log`, 0, limit - 1], ["HGETALL", `${k}:names`], ["LRANGE", `${k}:suggest`, 0, 499], ["SMEMBERS", "sites"]]);
    const nameOf = {};
    for (let i = 0; names && i < names.length; i += 2) nameOf[names[i]] = names[i + 1];
    const rows = (log || []).map((s) => { try { return JSON.parse(s); } catch (e) { return null; } }).filter(Boolean)
      .map((r) => Object.assign(r, { name: r.name || nameOf[r.vid] || "" }));
    const suggestions = (sg || []).map((x) => { try { return JSON.parse(x); } catch (e) { return null; } }).filter(Boolean);
    return res.status(200).json({ site, sites: Array.from(new Set(["corromap"].concat(sites || []))).sort(), visits: Number(v) || 0, unique: Number(u) || 0, named: Object.keys(nameOf).length, rows, suggestions });
  } catch (e) {
    return res.status(500).json({ error: "Could not read visits." });
  }
};
