// Tiny signed-cookie auth using Web Crypto (HMAC-SHA256).
const COOKIE = "qz_auth";
const DAYS = 30;

function b64url(bytes) {
  let s = btoa(String.fromCharCode.apply(null, new Uint8Array(bytes)));
  return s.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function hmac(secret, msg) {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(msg));
  return b64url(sig);
}
export async function makeToken(env) {
  const exp = Date.now() + DAYS * 864e5;
  const payload = b64url(new TextEncoder().encode(JSON.stringify({ exp })));
  const sig = await hmac(env.AUTH_SECRET || "dev-secret", payload);
  return payload + "." + sig;
}
export async function valid(env, token) {
  if (!token || token.indexOf(".") < 0) return false;
  const [payload, sig] = token.split(".");
  const expect = await hmac(env.AUTH_SECRET || "dev-secret", payload);
  if (sig !== expect) return false;
  try {
    const data = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    return data.exp && data.exp > Date.now();
  } catch (e) { return false; }
}
export function cookieHeader(token) {
  return `${COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${DAYS * 86400}`;
}
export function readCookie(request) {
  const c = request.headers.get("Cookie") || "";
  const m = c.match(new RegExp(COOKIE + "=([^;]+)"));
  return m ? m[1] : null;
}
