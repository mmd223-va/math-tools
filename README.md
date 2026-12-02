# ابزارهای ریاضی آنلاین (math-tools.ir)

مجموعه‌ای از ابزارهای رایگان ریاضی به فارسی، بدون نیاز به نصب و بدون سرور؛ فقط HTML، CSS و جاوااسکریپت که روی GitHub Pages اجرا می‌شود.

## ابزارها (27 ابزار)

| ابزار | آدرس |
|---|---|
| ب.م.م و ک.م.م | `/gcd-lcm/` |
| تجزیه عدد به عوامل اول | `/prime-factorization/` |
| تشخیص عدد اول | `/prime-checker/` |
| غربال اراتستن | `/sieve-of-eratosthenes/` |
| محاسبه کسرها | `/fractions/` |
| محاسبه درصد | `/percentage/` |
| میانگین | `/average/` |
| ماشین‌حساب | `/calculator/` |
| ماشین‌حساب دنباله‌ای | `/sequence-calculator/` |
| حل معادله درجه اول | `/linear-equation/` |
| حل معادله درجه دوم | `/quadratic-equation/` |
| تبدیل مبنای اعداد | `/number-base-converter/` |
| معادله خط | `/line-equation/` |
| ساده کردن کسر | `/simplify-fraction/` |
| مساحت و محیط اشکال | `/area-perimeter/` |
| فاکتوریل، جایگشت و ترکیب | `/permutation-combination/` |
| قاعده سه‌تایی | `/rule-of-three/` |
| حل دستگاه دو معادله دو مجهول | `/linear-system/` |
| محاسبه معدل | `/gpa-calculator/` |
| تبدیل واحد | `/unit-converter/` |
| آمار و انحراف معیار | `/statistics-calculator/` |
| حجم اشکال | `/volume-calculator/` |
| مثلثات | `/trigonometry-calculator/` |
| ماتریس | `/matrix-calculator/` |
| دنبالهٔ حسابی و هندسی | `/arithmetic-geometric-sequence/` |
| تبدیل عدد به حروف و عدد رومی | `/number-to-words/` |
| رسم نمودار | `/function-grapher/` |

به‌علاوهٔ ۱۰ مقالهٔ آموزشی در `/articles/` و صفحهٔ `/whats-new/`.

## ساختار پروژه

```
index.html                صفحهٔ اصلی
<tool>/index.html         یک صفحهٔ جدا برای هر ابزار (برای سئو)
assets/style.css          استایل پایه
assets/pages.css          استایل بخش توضیحی زیر ابزارها
assets/theme.css          تم و طراحی ظاهری (روشن و تیره)
assets/feedback.css/js    بخش و پنجرهٔ «ثبت پیشنهاد / گزارش مشکل»
assets/digits.js          پشتیبانی از ارقام فارسی در ورودی‌ها
assets/app-*.js           منطق ابزارهای اصلی، تاریخچه، علاقه‌مندی‌ها و زبان
assets/extra-tools.js     معادله‌ها، تبدیل مبنا، هندسه، ترکیبیات و ابزارهای دیگر
assets/routes.js          تبدیل جابه‌جایی بین ابزارها به آدرس‌های واقعی
assets/share.js/css       دکمه‌های «کپی جواب» و «لینک اشتراک»
assets/pwa.js             ثبت service worker و دکمهٔ نصب روی گوشی
assets/articles.css, article.js  ظاهر صفحه‌های مقاله
articles/, whats-new/     مقاله‌های آموزشی و فهرست تغییرها
manifest.webmanifest, sw.js, icon-*.png  نصب‌پذیری و کار آفلاین
assets/fonts/             فونت وزیرمتن (woff2 سبک‌شده)
sitemap.xml, robots.txt, 404.html
```

## اجرا روی کامپیوتر

صفحه‌ها آدرس‌هایی مثل `/assets/style.css` دارند، پس باید با یک سرور محلی باز شوند:

```
python -m http.server 8000
```

بعد `http://localhost:8000` را باز کن.

## تست خودکار

با `pip install playwright && playwright install chromium` و سپس `python3 test_site.py`، `test_batch1.py`، `test_batch2.py`، `test_share.py`، `test_english.py` و `test_pwa.py`. با هر push در GitHub هم خودکار اجرا می‌شوند (`.github/workflows/checks.yml`).

## ویژگی‌ها

- هر ابزار آدرس، عنوان و توضیح مخصوص خودش را دارد.
- نتیجه همراه با مراحل حل نمایش داده می‌شود.
- ارقام فارسی و عربی در همهٔ ورودی‌ها پذیرفته می‌شوند.
- حالت روشن و تیره، نسخهٔ انگلیسی، تاریخچهٔ محاسبات و علاقه‌مندی‌ها.
- «کپی جواب» و «لینک اشتراک» روی همهٔ ابزارها؛ لینک ورودی‌ها را در آدرس نگه می‌دارد.
- نصب روی گوشی و کار آفلاین (PWA).
- همهٔ محاسبه‌ها در مرورگر انجام می‌شود و داده‌ای به جایی ارسال نمی‌شود.
