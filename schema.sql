-- DevCompass — جدول‌های دیتابیس D1 (SQLite)
-- users: حساب‌ها | sessions: نشست ورود | progress: پیشرفت هر کاربر (JSON)

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  pass_hash TEXT NOT NULL,   -- خروجی PBKDF2 با نمک؛ رمز خام هرگز ذخیره نمی‌شود
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,  -- فقط هش توکن ذخیره می‌شود، نه خود توکن
  user_id INTEGER NOT NULL REFERENCES users(id),
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS progress (
  user_id INTEGER PRIMARY KEY REFERENCES users(id),
  data TEXT NOT NULL,        -- همان پروفایل فرانت: XP، نقشه راه، ذخیره‌ها، چالش‌ها
  updated_at INTEGER NOT NULL
);
