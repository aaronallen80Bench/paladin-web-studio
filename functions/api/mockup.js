// POST /api/mockup — stores a free-mockup request in KV (binding LEADS). No email is sent from here;
// Check new leads with `wrangler kv key list --binding LEADS`. Keys: lead:<ISO time>:<random>.
const MAX = { business: 120, name: 120, website: 300, phone: 40, email: 160, needs: 200, notes: 2000 };
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export async function onRequestPost({ request, env }) {
  let data;
  const type = request.headers.get("content-type") || "";
  try {
    if (type.includes("application/json")) data = await request.json();
    else {
      const fd = await request.formData();
      data = Object.fromEntries(fd);
      data.needs = fd.getAll("needs").join(", ");
      data.__form = true;
    }
  } catch { return json({ ok: false, error: "Could not read the form." }, 400); }

  // Honeypot: bots fill hidden fields. Pretend success, store nothing.
  if ((data.company_website_hp || "").toString().trim()) return json({ ok: true });

  const clean = {};
  for (const [k, max] of Object.entries(MAX)) clean[k] = (data[k] || "").toString().trim().slice(0, max);
  if (!clean.business || !clean.name) return json({ ok: false, error: "Please add your business name and your name." }, 400);
  if (!clean.email && !clean.phone) return json({ ok: false, error: "Please add an email or phone number so we can reach you." }, 400);
  if (clean.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) return json({ ok: false, error: "That email address doesn't look right." }, 400);
  const digits = clean.phone.replace(/\D/g, "");
  if (clean.phone && (digits.length < 7 || digits.length > 15)) return json({ ok: false, error: "That phone number doesn't look right." }, 400);

  // Simple rate limit: 5 requests per IP per hour.
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const rlKey = `rl:${ip}:${new Date().toISOString().slice(0, 13)}`;
  const count = parseInt((await env.LEADS.get(rlKey)) || "0", 10);
  if (count >= 5) return json({ ok: false, error: "Too many requests. Please try again later." }, 429);
  await env.LEADS.put(rlKey, String(count + 1), { expirationTtl: 3700 });

  const now = new Date().toISOString();
  const key = `lead:${now}:${crypto.randomUUID().slice(0, 8)}`;
  const record = { ...clean, received: now, country: request.cf?.country || "", page: request.headers.get("referer") || "" };
  await env.LEADS.put(key, JSON.stringify(record), { expirationTtl: 60 * 60 * 24 * 365 });
  if (data.__form) return Response.redirect(new URL("/thanks", request.url).toString(), 303);
  return json({ ok: true });
}

export const onRequestGet = () => json({ ok: false, error: "Use the form on the homepage." }, 405);
