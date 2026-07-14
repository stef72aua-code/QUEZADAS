import { makeToken, cookieHeader } from "../_auth.js";

export async function onRequestPost(context) {
  const { request, env } = context;
  let body = {};
  try { body = await request.json(); } catch (e) {}
  const pw = (body && body.password) || "";
  const expected = env.APP_PASSWORD || "quezadas";
  if (pw !== expected) {
    return new Response(JSON.stringify({ error: "invalid" }),
      { status: 401, headers: { "Content-Type": "application/json" } });
  }
  const token = await makeToken(env);
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { "Content-Type": "application/json", "Set-Cookie": cookieHeader(token) },
  });
}
