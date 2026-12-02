# یادداشت پروژه (برای ادامه در گفتگوی جدید)

سایت: math-tools.ir (GitHub Pages، بدون سرور). مخزن: github.com/mmd223-va/math-tools

## ساختار
- `build.py` همهٔ صفحه‌ها (ابزارها، مقاله‌ها، whats-new، sitemap، manifest و sw.js) را می‌سازد: `python3 build.py`. بعد از هر تغییر در منبع‌ها حتماً اجرایش کن و خروجی را commit کن.
- `source/original-index.html` قالب اصلی؛ `seo_extra.py` متن سئوی ابزارهای افزوده؛ `mistakes.py` جملهٔ «اشتباه رایج» هر ابزار؛ `articles.py` مقاله‌ها؛ `sw.template.js` قالب service worker.
- `assets/extra-tools.js` منطق ابزارهای افزوده؛ `assets/routes.js` آدرس هر ابزار؛ `assets/app-lang.js` دیکشنری انگلیسی؛ `assets/share.js` کپی و لینک اشتراک؛ `assets/pwa.js` نصب و آفلاین.
- فایل‌های توسعه (در سایت لازم نیستند): `build.py`, `seo_extra.py`, `mistakes.py`, `articles.py`, `sw.template.js`, `source/`, `test*.py`, `qa.py`, `audit*.py`, `shot.py`, `run_audits.sh`, `PROJECT_NOTES.md`, `RELEASE_NOTES.md`, `.github/`.

## افزودن یک ابزار (جاهایی که باید دست خورد)
1. `seo_extra.py`: ورودی جدید (slug, id به شکل `extra-نام`, name, title, desc, h1, about, steps, example, faq, related, card).
2. `mistakes.py`: جملهٔ «اشتباه رایج» (بدون آن build خطا می‌دهد).
3. `build.py`: آیکن در دیکشنری `ICONS`.
4. `assets/extra-tools.js`: تابع محاسبه + ورودی در `TOOLS`. متن‌های ایستا را با `S('فارسی','English')` بنویس؛ هر متن فارسیِ داخل خروجی را با `t('فارسی','English')`.
5. `assets/routes.js`: آدرس در `ROUTES` و نام در فهرست `['line','simplify',...]`.
6. `assets/app-lang.js`: عنوان کارت در دیکشنری؛ اگر نام ابزار یک کلمهٔ کوتاه و عمومی است (مثل «ماتریس») آن را به `exactOnly` هم اضافه کن؛ اگر تعداد ابزارها عوض شد «۲۷ ابزار» و `27 tools` را هم عوض کن (و README).
7. اگر مقاله‌ای مرتبط است، `tools=[...]` همان مقاله را در `articles.py` پر کن تا لینک دوطرفه ساخته شود.
8. `python3 build.py` و تست‌ها.

## نکتهٔ ترجمهٔ انگلیسی
مترجم عمومی سایت (`app-lang.js`) کلیدهای کوتاه مثل «عدد» را وسط جمله جایگزین می‌کند. به همین خاطر ابتدا تطبیق دقیق با رشته‌های `S()` انجام می‌شود (`window.__extraMap`). جمله‌های تازه را همیشه با `S()`/`t()` بنویس و `test_english.py` را اجرا کن.

## تست
- `test_site.py` لینک‌ها، sitemap، عنوان و توضیح یکتا، JSON-LD، لینک دوطرفهٔ مقاله و ابزار.
- `test_batch1.py` و `test_batch2.py` دقت محاسبه‌ها با مثال‌های مرجع (معدل، واحد، آمار، حجم، مثلثات، ماتریس، دنباله، عدد به حروف، نمودار).
- `test_share.py` لینک اشتراک روی همهٔ ابزارها + ورودی مخرب؛ `test_english.py` حالت انگلیسی ابزارهای تازه؛ `test_pwa.py` کار آفلاین و دکمهٔ نصب.
- `test.py`, `qa.py`, `audit*.py` تست‌های قدیمی (عملکرد، خطا و سرریز، متن بیرون‌زده). دو یافتهٔ `audit.py` و `audit3.py` (تزئین صفحهٔ اصلی و تضاد رنگ دکمه‌های گرادیانی) در نسخهٔ قبلی هم بود.
- با هر push در GitHub همهٔ این‌ها خودکار اجرا می‌شود (`.github/workflows/checks.yml`).

## نصب‌پذیری و کش
`sw.js` با `sw.template.js` ساخته می‌شود و نام کش آن با هر تغییر در صفحه‌ها یا فایل‌ها عوض می‌شود. صفحه‌ها «اول شبکه (۳٫۵ ثانیه) بعد کش» و فایل‌های `assets` «اول کش» هستند (آدرسشان `?v=hash` دارد).

## وضعیت
- ۲۷ ابزار، ۱۰ مقاله، صفحهٔ whats-new، کپی و لینک اشتراک، رسم نمودار، PWA. جزئیات و کارهای انجام‌نشده در `RELEASE_NOTES.md`.
- خارج از کنترل کد: `favicon.png` در فایل‌های تحویلی نبود (صفحه‌ها به آن لینک دارند).
