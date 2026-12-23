# DevCompass

وب‌سایت مقایسهٔ زبان‌های برنامه‌نویسی — Programming language comparison website.

## امکانات
- معرفی و مقایسهٔ ۱۰ زبان برنامه‌نویسی با نمودار راداری
- آزمون تعاملی، نقشهٔ راه یادگیری و داشبورد پیشرفت (XP)
- حساب کاربری آنلاین با ذخیرهٔ پیشرفت در دیتابیس

## ساختار پروژه
- `index.html` و `css/` و `js/` — فرانت‌اند (HTML/CSS/JavaScript)
- `functions/api/` — بک‌اند (Cloudflare Pages Functions)
- `schema.sql` — جدول‌های دیتابیس D1

## اجرا
روی Cloudflare Pages منتشر می‌شود؛ دیتابیس D1 با نام `devcompass-db` و بایندینگ `DB` به پروژه وصل است.
