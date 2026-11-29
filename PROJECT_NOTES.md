# یادداشت پروژه (برای ادامه در گفتگوی جدید)

سایت: math-tools.ir (GitHub Pages، بدون سرور). مخزن: github.com/mmd223-va/math-tools

## ساختار
- `build.py` همهٔ صفحه‌ها را از `source/original-index.html` و دادهٔ ابزارها می‌سازد (`python3 build.py`).
- `seo_extra.py` متن سئو (عنوان، توضیح، مثال، سؤال‌های متداول) ابزارهای افزوده‌شده.
- `assets/extra-tools.js` منطق ابزارهای افزوده؛ `assets/routes.js` آدرس هر ابزار؛ `assets/app-lang.js` دیکشنری انگلیسی.
- خروجی انتشار: همهٔ فایل‌ها به‌جز `build.py`, `seo_extra.py`, `source/`, `test.py`, `qa.py`, `audit*.py`, `shot.py`, `run_audits.sh`, `PROJECT_NOTES.md`.

## افزودن یک ابزار (جاهایی که باید دست خورد)
1. `seo_extra.py`: یک ورودی جدید (slug, id به شکل `extra-نام`, name, title, desc, about, steps, example, faq, related, card).
2. `build.py`: آیکن در دیکشنری `ICONS`.
3. `assets/extra-tools.js`: تابع محاسبه + ورودی در `TOOLS` (متن‌های ایستا را با `S('فارسی','English')` بنویس).
4. `assets/routes.js`: آدرس در `ROUTES` و نام در فهرست `['line','simplify',...]`.
5. `assets/app-lang.js`: عنوان کارت در دیکشنری انگلیسی؛ اگر تعداد ابزارها عوض شد، «۱۸ ابزار» و `18 tools` را هم عوض کن.
6. `python3 build.py` و تست.

## تست
- `python3 test.py` تست عملکردی، `python3 qa.py` خطا و سرریز، `python3 audit.py` متن بیرون‌زده، `python3 audit2.py` بعد از گرفتن نتیجه.
- هر کدام چند دقیقه طول می‌کشد؛ برای ابزار ساده فقط یک تست جدا و یک نگاه به عکس کافی است.

## وضعیت (آخرین نسخه ساخته‌شده)
- ۱۸ ابزار، بخش و پنجرهٔ بازخورد (تلگرام/بله/ایتا: @mmdd_223)، ارقام فارسی، تم روشن/تیره، نسخهٔ انگلیسی.
- سند «برنامهٔ آینده» در Claude Docs ساخته شده؛ فاز ۱: معدل/تبدیل واحد/آمار و ابزارهای بیشتر، رسم نمودار، کپی و اشتراک با لینک، مقاله‌های آموزشی، PWA.
- در انتظار: انتشار آخرین نسخه، ثبت sitemap در Search Console، تأیید لینک‌های بله و ایتا.
