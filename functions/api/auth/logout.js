// POST /api/auth/logout — خروج و باطل‌کردن نشست
import { json, clearSessionCookie } from "../_lib.js";

export async function onRequestPost({ request, env }) {
  const cookie = request.headers.get("cookie") || "";
  const match = cookie.match(/dc_session=([a-f0-9]+)/);
  if (match) {
    const hash = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(match[1])))]
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(hash).run();
  }
  return json({ ok: true }, 200, { "set-cookie": clearSessionCookie });
}
