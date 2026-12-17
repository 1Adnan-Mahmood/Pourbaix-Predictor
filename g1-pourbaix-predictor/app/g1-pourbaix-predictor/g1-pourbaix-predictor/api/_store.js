// Shared helpers for the visit counter. Files starting with "_" are not turned into API routes by Vercel.
// Storage: any Upstash Redis database (Vercel Marketplace → Upstash → Redis, free tier).
// Vercel adds the variables below to the project when you connect the database.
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

module.exports = { ready, redis, clean };
