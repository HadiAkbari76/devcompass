// POST /api/auth/signup — ساخت حساب واقعی روی سرور
import { json, readJson, validEmail, hashPassword, createSession } from "../_lib.js";

export async function onRequestPost({ request, env }) {
  const { name, email, password } = await readJson(request);
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!name || String(name).trim().length < 2) return json({ error: "نام نمایشی را وارد کنید." }, 400);
  if (!validEmail(cleanEmail)) return json({ error: "ایمیل معتبر وارد کنید." }, 400);
  if (!password || password.length < 6) return json({ error: "رمز عبور باید حداقل ۶ کاراکتر باشد." }, 400);

  const exists = await env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(cleanEmail).first();
  if (exists) return json({ error: "این ایمیل قبلاً ثبت شده است. از تب «ورود» استفاده کنید." }, 409);

  const result = await env.DB.prepare(
    "INSERT INTO users (name, email, pass_hash, created_at) VALUES (?, ?, ?, ?)",
  )
    .bind(String(name).trim(), cleanEmail, await hashPassword(password), Date.now())
    .run();

  const cookie = await createSession(env, result.meta.last_row_id);
  return json({ user: { name: String(name).trim(), email: cleanEmail } }, 201, { "set-cookie": cookie });
}
