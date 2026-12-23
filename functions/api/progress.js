// GET  /api/progress — گرفتن پیشرفت ذخیره‌شدهٔ کاربر
// PUT  /api/progress — ذخیرهٔ پیشرفت (XP، نقشه راه، ذخیره‌ها، چالش‌های حل‌شده)
import { json, readJson, currentUser } from "./_lib.js";

export async function onRequestGet({ request, env }) {
  const user = await currentUser(request, env);
  if (!user) return json({ error: "وارد حساب نشده‌اید." }, 401);
  const row = await env.DB.prepare("SELECT data, updated_at FROM progress WHERE user_id = ?")
    .bind(user.id)
    .first();
  return json({ progress: row ? JSON.parse(row.data) : null, updatedAt: row ? row.updated_at : 0 });
}

export async function onRequestPut({ request, env }) {
  const user = await currentUser(request, env);
  if (!user) return json({ error: "وارد حساب نشده‌اید." }, 401);
  const { progress } = await readJson(request);
  if (!progress || typeof progress !== "object") return json({ error: "دادهٔ پیشرفت نامعتبر است." }, 400);
  const text = JSON.stringify(progress);
  if (text.length > 200000) return json({ error: "حجم داده بیش از حد مجاز است." }, 413);
  await env.DB.prepare(
    `INSERT INTO progress (user_id, data, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`,
  )
    .bind(user.id, text, Date.now())
    .run();
  return json({ ok: true });
}
