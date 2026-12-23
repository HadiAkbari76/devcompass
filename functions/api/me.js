// GET /api/me — کاربر واردشده کیست؟ (فرانت هنگام بازشدن صفحه صدا می‌زند)
import { json, currentUser } from "./_lib.js";

export async function onRequestGet({ request, env }) {
  const user = await currentUser(request, env);
  return json({ user: user ? { name: user.name, email: user.email } : null });
}
