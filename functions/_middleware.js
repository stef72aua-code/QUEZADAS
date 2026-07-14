import { valid, readCookie } from "./_auth.js";

export async function onRequest(context) {
  const { request, next, env } = context;
  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/") && url.pathname !== "/api/login") {
    const ok = await valid(env, readCookie(request));
    if (!ok) return new Response(JSON.stringify({ error: "unauthorized" }),
      { status: 401, headers: { "Content-Type": "application/json" } });
  }
  return next();
}
