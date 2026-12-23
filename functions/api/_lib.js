// ابزارهای مشترک بک‌اند DevCompass (Cloudflare Pages Functions + D1)
// هر فایل داخل functions/api یک آدرس اینترنتی می‌شود؛ مثلاً auth/login.js یعنی /api/auth/login

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...headers },
  });

const enc = new TextEncoder();
const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const fromHex = (hex) => Uint8Array.from(hex.match(/../g).map((h) => parseInt(h, 16)));

// رمز عبور با PBKDF2 و نمک تصادفی هش می‌شود؛ قالب ذخیره: نمک:هش
export async function hashPassword(password, saltHex) {
  const salt = saltHex ? fromHex(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
    key,
    256,
  );
  return toHex(salt) + ":" + toHex(bits);
}

export async function checkPassword(password, stored) {
  const [salt, expected] = String(stored || "").split(":");
  if (!salt || !expected) return false;
  const actual = (await hashPassword(password, salt)).split(":")[1];
  if (actual.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < actual.length; i++) diff |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}

const sha256 = async (text) => toHex(await crypto.subtle.digest("SHA-256", enc.encode(text)));

// ساخت نشست: توکن تصادفی به کاربر داده می‌شود، فقط هش آن در دیتابیس می‌ماند
export async function createSession(env, userId) {
  const token = toHex(crypto.getRandomValues(new Uint8Array(32)));
  const expires = Date.now() + 30 * 24 * 3600 * 1000; // ۳۰ روز
  await env.DB.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
    .bind(await sha256(token), userId, expires)
    .run();
  return `dc_session=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${30 * 24 * 3600}`;
}

export const clearSessionCookie = "dc_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0";

// کاربر فعلی از روی کوکی نشست؛ اگر نبود null
export async function currentUser(request, env) {
  const cookie = request.headers.get("cookie") || "";
  const match = cookie.match(/dc_session=([a-f0-9]+)/);
  if (!match) return null;
  const row = await env.DB.prepare(
    `SELECT u.id, u.name, u.email FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?`,
  )
    .bind(await sha256(match[1]), Date.now())
    .first();
  return row || null;
}

export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

export const validEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "");
