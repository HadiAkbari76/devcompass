// POST /api/auth/login — ورود با ایمیل و رمز
import { json, readJson, checkPassword, createSession } from "../_lib.js";

export async function onRequestPost({ request, env }) {
  const { email, password } = await readJson(request);
  const cleanEmail = String(email || "").trim().toLowerCase();
  const user = await env.DB.prepare("SELECT id, name, email, pass_hash FROM users WHERE email = ?")
    .bind(cleanEmail)
    .first();
  if (!user || !(await checkPassword(password || "", user.pass_hash))) {
    return json({ error: "ایمیل یا رمز عبور درست نیست." }, 401);
  }
  const cookie = await createSession(env, user.id);
  return json({ user: { name: user.name, email: user.email } }, 200, { "set-cookie": cookie });
}
