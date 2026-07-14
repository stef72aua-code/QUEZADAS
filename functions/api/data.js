export async function onRequestGet(context) {
  const { env } = context;
  const row = await env.DB.prepare("SELECT json FROM store WHERE id=1").first();
  const json = row ? row.json : "{}";
  return new Response(json, { headers: { "Content-Type": "application/json" } });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const body = await request.text();
  try { JSON.parse(body); } catch (e) {
    return new Response(JSON.stringify({ error: "bad json" }), { status: 400 });
  }
  await env.DB.prepare(
    "INSERT INTO store (id, json) VALUES (1, ?1) " +
    "ON CONFLICT(id) DO UPDATE SET json=?1").bind(body).run();
  return new Response(JSON.stringify({ ok: true }),
    { headers: { "Content-Type": "application/json" } });
}
