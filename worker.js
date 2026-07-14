// Quezada's billing - Cloudflare Worker (static assets + API + D1)
const COOKIE = "qz_auth";
const DAYS = 30;

function j(obj, status, extraHeaders) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: Object.assign({ "Content-Type": "application/json" }, extraHeaders || {}),
  });
}
function b64url(bytes) {
  let s = btoa(String.fromCharCode.apply(null, new Uint8Array(bytes)));
  return s.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function hmac(secret, msg) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(msg));
  return b64url(sig);
}
async function makeToken(env) {
  const payload = b64url(new TextEncoder().encode(JSON.stringify({ exp: Date.now() + DAYS * 864e5 })));
  return payload + "." + (await hmac(env.AUTH_SECRET || "dev-secret", payload));
}
async function valid(env, token) {
  if (!token || token.indexOf(".") < 0) return false;
  const [p, sig] = token.split(".");
  if (sig !== (await hmac(env.AUTH_SECRET || "dev-secret", p))) return false;
  try {
    const d = JSON.parse(atob(p.replace(/-/g, "+").replace(/_/g, "/")));
    return d.exp && d.exp > Date.now();
  } catch (e) { return false; }
}
function readCookie(request) {
  const c = request.headers.get("Cookie") || "";
  const m = c.match(new RegExp(COOKIE + "=([^;]+)"));
  return m ? m[1] : null;
}
function setCookie(token) {
  return `${COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${DAYS * 86400}`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === "/api/login" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch (e) {}
      const expected = env.APP_PASSWORD || "quezadas";
      if (!body || body.password !== expected) return j({ error: "invalid" }, 401);
      const token = await makeToken(env);
      return j({ ok: true }, 200, { "Set-Cookie": setCookie(token) });
    }

    if (path === "/api/logout" && request.method === "POST") {
      return j({ ok: true }, 200, {
        "Set-Cookie": `${COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`,
      });
    }

    if (path === "/api/data") {
      if (!(await valid(env, readCookie(request)))) return j({ error: "unauthorized" }, 401);
      if (request.method === "GET") {
        const row = await env.DB.prepare("SELECT json FROM store WHERE id=1").first();
        return new Response(row ? row.json : "{}", { headers: { "Content-Type": "application/json" } });
      }
      if (request.method === "POST") {
        const text = await request.text();
        try { JSON.parse(text); } catch (e) { return j({ error: "bad json" }, 400); }
        await env.DB.prepare("INSERT INTO store (id, json) VALUES (1, ?1) ON CONFLICT(id) DO UPDATE SET json=?1")
          .bind(text).run();
        return j({ ok: true });
      }
    }

    // everything else -> static files from /public
    return env.ASSETS.fetch(request);
  },
};
