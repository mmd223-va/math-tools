# -*- coding: utf-8 -*-
import json, html, re, os
SRC=next(p for p in ['source/original-index.html','/mnt/user-data/uploads/index__6_.html'] if os.path.exists(p))
s=open(SRC,encoding='utf-8').read()
L=s.split('\n')
BASE='https://math-tools.ir'

TOOLS=[
 dict(slug='gcd-lcm', id='gcd', name='ب.م.م و ک.م.م',
  title='محاسبه ب.م.م و ک.م.م آنلاین | ابزارهای ریاضی',
  desc='ب.م.م (بزرگ‌ترین مقسوم‌علیه مشترک) و ک.م.م (کوچک‌ترین مضرب مشترک) دو عدد را آنلاین و رایگان حساب کن؛ همراه با توضیح روش و مثال.',
  h1='محاسبه ب.م.م و ک.م.م آنلاین',
  about=['<strong>ب.م.م</strong> یا بزرگ‌ترین مقسوم‌علیه مشترک، بزرگ‌ترین عددی است که دو عدد را بدون باقی‌مانده تقسیم می‌کند. <strong>ک.م.م</strong> یا کوچک‌ترین مضرب مشترک، کوچک‌ترین عدد مثبتی است که مضرب هر دو عدد باشد.',
         'برای دو عدد صحیح مثبت همیشه این رابطه برقرار است: حاصل‌ضرب دو عدد برابر است با ب.م.م × ک.م.م. به همین دلیل، اگر ب.م.م را داشته باشی، ک.م.م با یک تقسیم ساده به دست می‌آید.'],
  steps=['مقسوم‌علیه‌های هر دو عدد را بنویس یا از الگوریتم اقلیدس استفاده کن.','بزرگ‌ترین عدد مشترک بین آن‌ها، ب.م.م است.','ک.م.م را با فرمول (عدد اول × عدد دوم) ÷ ب.م.م حساب کن.'],
  example='برای ۱۲ و ۱۸: مقسوم‌علیه‌های ۱۲ عبارت‌اند از ۱، ۲، ۳، ۴، ۶، ۱۲ و مقسوم‌علیه‌های ۱۸ عبارت‌اند از ۱، ۲، ۳، ۶، ۹، ۱۸. بزرگ‌ترین عدد مشترک ۶ است، پس ب.م.م برابر ۶ می‌شود. ک.م.م برابر (۱۲ × ۱۸) ÷ ۶ = ۳۶ است. با الگوریتم اقلیدس هم همین نتیجه را می‌گیریم: ۱۸ = ۱ × ۱۲ + ۶ و ۱۲ = ۲ × ۶ + ۰، پس ب.م.م برابر ۶ است.',
  faq=[('ب.م.م دو عدد اول متفاوت چند است؟','برابر ۱ است، چون دو عدد اول متفاوت مقسوم‌علیه مشترکی غیر از ۱ ندارند.'),
       ('ب.م.م و ک.م.م به چه دردی می‌خورند؟','ب.م.م برای ساده کردن کسرها و ک.م.م برای هم‌مخرج کردن کسرها در جمع و تفریق استفاده می‌شود.')],
  related=['prime-factorization','fractions','prime-checker']),
 dict(slug='prime-factorization', id='factorization', name='تجزیه عدد به عوامل اول',
  title='تجزیه عدد به عوامل اول آنلاین | ابزارهای ریاضی',
  desc='هر عدد صحیح را آنلاین و رایگان به حاصل‌ضرب عوامل اول تجزیه کن و درخت تجزیه را ببین؛ همراه با روش حل و مثال.',
  h1='تجزیه عدد به عوامل اول آنلاین',
  about=['در تجزیه به عوامل اول، یک عدد مرکب را به حاصل‌ضرب عددهای اول می‌نویسیم. طبق قضیهٔ اساسی حساب، تجزیهٔ هر عدد مرکب به عوامل اول (بدون در نظر گرفتن ترتیب) یکتا است.',
         'تجزیه به عوامل اول در پیدا کردن ب.م.م و ک.م.م، ساده کردن کسرها و حل مسئله‌های بخش‌پذیری کاربرد دارد.'],
  steps=['عدد را بر کوچک‌ترین عدد اولی که آن را بشمارد (۲، ۳، ۵، ...) تقسیم کن.','با خارج‌قسمت همین کار را تکرار کن.','وقتی به ۱ رسیدی، عددهای اولی که استفاده کرده‌ای عوامل اول عدد هستند.'],
  example='برای ۶۰: ۶۰ ÷ ۲ = ۳۰، ۳۰ ÷ ۲ = ۱۵، ۱۵ ÷ ۳ = ۵ و ۵ ÷ ۵ = ۱. پس ۶۰ = ۲ × ۲ × ۳ × ۵ است که به شکل توان‌دار ۲² × ۳ × ۵ نوشته می‌شود.',
  faq=[('تجزیهٔ یک عدد اول چیست؟','تجزیهٔ هر عدد اول خودش است، چون تنها مقسوم‌علیه‌های آن ۱ و خودش هستند.'),
       ('آیا ۱ عدد اول است؟','نه. ۱ نه اول است و نه مرکب، چون عدد اول باید دقیقاً دو مقسوم‌علیه مثبت داشته باشد.')],
  related=['gcd-lcm','prime-checker','sieve-of-eratosthenes']),
 dict(slug='prime-checker', id='prime', name='تشخیص عدد اول',
  title='تشخیص عدد اول آنلاین | ابزارهای ریاضی',
  desc='بررسی کن یک عدد اول است یا مرکب. ابزار رایگان تشخیص عدد اول همراه با توضیح روش و مثال.',
  h1='تشخیص عدد اول آنلاین',
  about=['عدد اول، عدد صحیحی بزرگ‌تر از ۱ است که فقط دو مقسوم‌علیه مثبت دارد: ۱ و خودش. عددی که بیش از دو مقسوم‌علیه مثبت داشته باشد، مرکب نام دارد.',
         'برای بررسی اول بودن لازم نیست همهٔ عددهای کوچک‌تر را امتحان کنی. کافی است عدد را بر عددهای اول تا جذر آن تقسیم کنی؛ اگر هیچ‌کدام آن را نشمردند، عدد اول است.'],
  steps=['جذر عدد را تقریباً حساب کن.','عدد را بر اعداد اول کوچک‌تر یا مساوی آن جذر تقسیم کن.','اگر بر یکی از آن‌ها بخش‌پذیر بود، عدد مرکب است؛ در غیر این صورت اول است.'],
  example='۱۷ بر ۲ و ۳ بخش‌پذیر نیست و جذر آن حدود ۴٫۱ است، پس کافی است تا ۴ بررسی کنیم؛ بنابراین ۱۷ اول است. اما ۹۱ = ۷ × ۱۳ است و مرکب محسوب می‌شود، با اینکه در نگاه اول اول به نظر می‌رسد.',
  faq=[('تنها عدد اول زوج کدام است؟','عدد ۲ تنها عدد اول زوج است؛ همهٔ زوج‌های بزرگ‌تر بر ۲ بخش‌پذیرند.'),
       ('آیا ۱ عدد اول است؟','نه، چون ۱ فقط یک مقسوم‌علیه مثبت دارد.')],
  related=['sieve-of-eratosthenes','prime-factorization','gcd-lcm']),
 dict(slug='sieve-of-eratosthenes', id='sieve', name='غربال اراتستن',
  title='غربال اراتستن آنلاین؛ پیدا کردن اعداد اول | ابزارهای ریاضی',
  desc='با غربال اراتستن همهٔ اعداد اول تا یک حد مشخص را آنلاین و رایگان پیدا کن و فرایند خط زدن مضرب‌ها را ببین.',
  h1='غربال اراتستن آنلاین',
  about=['غربال اراتستن روشی قدیمی و ساده برای پیدا کردن همهٔ اعداد اول تا یک حد مشخص است. در این روش مضرب‌های هر عدد اول را خط می‌زنیم و عددهایی که باقی می‌مانند، اول هستند.',
         'این ابزار عددهای بین ۲ تا ۱۰۰۰۰ را پشتیبانی می‌کند و اعداد اول را روی جدول نشان می‌دهد.'],
  steps=['عددهای ۲ تا حد مورد نظر را بنویس.','کوچک‌ترین عدد خط‌نخورده را بردار و همهٔ مضرب‌های آن را خط بزن.','این کار را تا جذر حد مورد نظر ادامه بده؛ عددهای باقی‌مانده اول هستند.'],
  example='برای حد ۳۰ کافی است مضرب‌های ۲، ۳ و ۵ را خط بزنیم (چون جذر ۳۰ حدود ۵٫۵ است). عددهای باقی‌مانده ۲، ۳، ۵، ۷، ۱۱، ۱۳، ۱۷، ۱۹، ۲۳ و ۲۹ هستند؛ یعنی ۱۰ عدد اول.',
  faq=[('چرا فقط تا جذر عدد مضرب‌ها را خط می‌زنیم؟','هر عدد مرکب کوچک‌تر یا مساوی حد، یک مقسوم‌علیه اول کوچک‌تر یا مساوی جذر حد دارد، پس تا همان‌جا کافی است.'),
       ('تا ۱۰۰ چند عدد اول وجود دارد؟','۲۵ عدد اول.')],
  related=['prime-checker','prime-factorization','gcd-lcm']),
 dict(slug='fractions', id='fractions', name='محاسبه کسرها',
  title='ماشین‌حساب کسر آنلاین؛ جمع، تفریق، ضرب و تقسیم | ابزارهای ریاضی',
  desc='جمع، تفریق، ضرب و تقسیم دو کسر را آنلاین و رایگان انجام بده و حاصل ساده‌شده را ببین؛ همراه با روش و مثال.',
  h1='ماشین‌حساب کسر آنلاین',
  about=['با این ابزار می‌توانی چهار عمل اصلی را روی دو کسر انجام بدهی. برای جمع و تفریق ابتدا کسرها را هم‌مخرج می‌کنیم؛ مخرج مشترک مناسب، ک.م.م مخرج‌ها است.',
         'در ضرب، صورت‌ها را در هم و مخرج‌ها را در هم ضرب می‌کنیم. در تقسیم، کسر اول را در معکوس کسر دوم ضرب می‌کنیم؛ مخرج هیچ کسری نباید صفر باشد.'],
  steps=['برای جمع و تفریق، کسرها را هم‌مخرج کن.','صورت‌ها را جمع یا تفریق کن و مخرج مشترک را نگه دار.','نتیجه را با تقسیم صورت و مخرج بر ب.م.م آن‌ها ساده کن.'],
  example='۱/۲ + ۱/۳: مخرج مشترک ۶ است، پس ۳/۶ + ۲/۶ = ۵/۶. در ضرب: ۲/۳ × ۳/۴ = ۶/۱۲ و با تقسیم بر ۶ به ۱/۲ ساده می‌شود.',
  faq=[('چطور یک کسر را ساده کنیم؟','صورت و مخرج را بر ب.م.م آن‌ها تقسیم می‌کنیم.'),
       ('اگر مخرج صفر باشد چه می‌شود؟','کسری با مخرج صفر تعریف نشده است و قابل محاسبه نیست.')],
  related=['gcd-lcm','percentage','calculator']),
 dict(slug='percentage', id='extra-percent', name='محاسبه درصد',
  title='محاسبه درصد آنلاین | ابزارهای ریاضی',
  desc='درصد یک عدد را آنلاین و رایگان حساب کن و مراحل حل را ببین؛ همراه با فرمول و مثال.',
  h1='محاسبه درصد آنلاین',
  about=['برای محاسبهٔ درصد یک عدد، درصد موردنظر را بر ۱۰۰ تقسیم می‌کنیم و در عدد اصلی ضرب می‌کنیم. فرمول کلی: مقدار = عدد × درصد ÷ ۱۰۰.',
         'این ابزار عدد و درصد را می‌گیرد و حاصل را همراه با مراحل حل نشان می‌دهد.'],
  steps=['درصد را بر ۱۰۰ تقسیم کن.','حاصل را در عدد اصلی ضرب کن.'],
  example='۲۰٪ از ۱۵۰ برابر است با ۱۵۰ × ۲۰ ÷ ۱۰۰ = ۳۰. همچنین ۱۰٪ از ۲۰۰ برابر ۲۰ است.',
  faq=[('چطور بفهمیم یک عدد چند درصد عدد دیگر است؟','عدد کوچک‌تر را بر عدد اصلی تقسیم و در ۱۰۰ ضرب کن. مثلاً ۳۰ از ۱۵۰ برابر (۳۰ ÷ ۱۵۰) × ۱۰۰ = ۲۰٪ است.'),
       ('٪ یعنی چه؟','علامت ٪ یعنی «از صد»؛ مثلاً ۲۰٪ یعنی ۲۰ از ۱۰۰.')],
  related=['average','fractions','calculator']),
 dict(slug='average', id='extra-average', name='میانگین',
  title='محاسبه میانگین آنلاین | ابزارهای ریاضی',
  desc='میانگین چند عدد را آنلاین و رایگان حساب کن و مراحل حل را ببین؛ همراه با فرمول و مثال.',
  h1='محاسبه میانگین آنلاین',
  about=['میانگین چند عدد از جمع همهٔ عددها تقسیم بر تعداد آن‌ها به دست می‌آید. فرمول کلی: میانگین = مجموع عددها ÷ تعداد عددها.',
         'در این ابزار عددها را با ویرگول جدا می‌کنی و مجموع، تعداد و میانگین را همراه با مراحل حل می‌بینی.'],
  steps=['همهٔ عددها را با هم جمع کن.','مجموع را بر تعداد عددها تقسیم کن.'],
  example='میانگین ۱۲، ۱۵ و ۱۸: مجموع برابر ۴۵ و تعداد برابر ۳ است، پس میانگین ۴۵ ÷ ۳ = ۱۵ می‌شود.',
  faq=[('میانگین با میانه چه فرقی دارد؟','میانگین از جمع و تقسیم به دست می‌آید، اما میانه عدد وسط داده‌های مرتب‌شده است.'),
       ('آیا میانگین همیشه یکی از عددها است؟','نه؛ مثلاً میانگین ۱ و ۲ برابر ۱٫۵ است که جزو عددها نیست.')],
  related=['percentage','calculator','fractions']),
 dict(slug='calculator', id='calculator', name='ماشین‌حساب',
  title='ماشین‌حساب آنلاین با پرانتز، توان و جذر | ابزارهای ریاضی',
  desc='ماشین‌حساب آنلاین رایگان با چهار عمل اصلی، پرانتز، درصد، توان و جذر؛ عبارت را بنویس و با Enter محاسبه کن.',
  h1='ماشین‌حساب آنلاین',
  about=['این ماشین‌حساب عبارت‌های ریاضی را با چهار عمل اصلی، پرانتز، درصد، توان و جذر محاسبه می‌کند. می‌توانی عبارت را با صفحه‌کلید بنویسی یا از دکمه‌های صفحه استفاده کنی و با Enter نتیجه را بگیری.',
         'ترتیب انجام عملیات رعایت می‌شود: ابتدا پرانتز، بعد توان و جذر، سپس ضرب و تقسیم و در پایان جمع و تفریق.'],
  steps=['عبارت را بنویس؛ برای مثال (۱۲ + ۳) ÷ ۲.','دکمهٔ = یا کلید Enter را بزن.'],
  example='عبارت (۱۲ + ۳) ÷ ۲ را اول داخل پرانتز حساب می‌کنیم: ۱۵ ÷ ۲ = ۷٫۵.',
  faq=[('ترتیب انجام عملیات چیست؟','پرانتز، سپس توان و جذر، بعد ضرب و تقسیم و در پایان جمع و تفریق.'),
       ('چطور جذر بگیرم؟','از دکمهٔ √ استفاده کن و عدد را داخل پرانتز بنویس.')],
  related=['fractions','percentage','average']),
 dict(slug='sequence-calculator', id='sequence-calculator', name='ماشین‌حساب دنباله‌ای',
  title='ماشین‌حساب دنباله‌ای آنلاین | ابزارهای ریاضی',
  desc='با عدد شروع، عدد پایان و فاصله، جمع، تفریق، ضرب یا تقسیم دنبالهٔ عددها را آنلاین و رایگان حساب کن.',
  h1='ماشین‌حساب دنباله‌ای آنلاین',
  about=['در این ابزار عدد شروع، عدد پایان و فاصلهٔ بین عددها را وارد می‌کنی تا یک دنبالهٔ عددی ساخته شود. سپس می‌توانی روی آن جمع، تفریق، ضرب یا تقسیم پشت‌سرهم انجام بدهی.',
         'حالت‌های یکی‌درمیان هم وجود دارد که عملیات را یک‌بار با جمع و یک‌بار با تفریق (یا برعکس) انجام می‌دهد.'],
  steps=['عدد شروع، عدد پایان و فاصله را وارد کن.','نوع عملیات را انتخاب کن.','دکمهٔ محاسبه را بزن.'],
  example='با شروع ۴، پایان ۱۰ و فاصلهٔ ۲، دنباله ۴، ۶، ۸، ۱۰ است. جمع این عددها ۲۸ و حاصل‌ضربشان ۱۹۲۰ می‌شود.',
  faq=[('فاصله چه معنایی دارد؟','فاصله اختلاف هر عدد با عدد بعدی در دنباله است؛ مثلاً با فاصلهٔ ۲ دنباله ۴، ۶، ۸، ... ساخته می‌شود.'),
       ('پایان نباید از شروع کوچک‌تر باشد؟','درست است؛ عدد پایان نباید از عدد شروع کوچک‌تر باشد و فاصله باید عدد صحیح مثبت باشد.')],
  related=['calculator','average','fractions']),
]

TOOLS += [
 dict(slug='linear-equation', id='extra-equation', name='حل معادله درجه اول', icon='＝', card='card-green',
  title='حل معادله درجه اول آنلاین | ابزارهای ریاضی',
  desc='معادلهٔ درجه اول ax + b = c را آنلاین و رایگان حل کن و مراحل حل را ببین؛ همراه با روش و مثال.',
  h1='حل معادله درجه اول آنلاین',
  about=['معادلهٔ درجه اول با یک مجهول به شکل ax + b = c نوشته می‌شود. برای حل آن باید x را تنها کنیم: ابتدا b را از دو طرف کم می‌کنیم و بعد دو طرف را بر a تقسیم می‌کنیم.',
         'فرمول جواب x = (c − b) ÷ a است، به شرطی که a صفر نباشد. این ابزار سه عدد a و b و c را می‌گیرد و جواب را همراه با مراحل حل نشان می‌دهد.'],
  steps=['b را از دو طرف معادله کم کن.','دو طرف را بر a تقسیم کن.','جواب را در معادلهٔ اصلی جایگذاری کن تا درستی آن را بررسی کنی.'],
  example='معادلهٔ ۲x + ۴ = ۱۰: ابتدا ۴ را از دو طرف کم می‌کنیم و ۲x = ۶ می‌شود. سپس دو طرف را بر ۲ تقسیم می‌کنیم و x = ۳ به دست می‌آید. بررسی: ۲ × ۳ + ۴ = ۱۰ که درست است.',
  faq=[('اگر a صفر باشد چه می‌شود؟','معادله دیگر درجه اول نیست. اگر در این حالت b با c برابر باشد، معادله بی‌شمار جواب دارد و اگر برابر نباشد، جواب ندارد.'),
       ('جواب معادله را چطور بررسی کنیم؟','عدد به‌دست‌آمده را به‌جای x در معادلهٔ اصلی بگذار؛ اگر دو طرف برابر شدند، جواب درست است.')],
  related=['quadratic-equation','calculator','fractions']),
 dict(slug='quadratic-equation', id='extra-quadratic', name='حل معادله درجه دوم', icon='x²', card='card-blue',
  title='حل معادله درجه دوم آنلاین با دلتا | ابزارهای ریاضی',
  desc='معادلهٔ درجه دوم ax² + bx + c = 0 را با محاسبهٔ دلتا آنلاین و رایگان حل کن و ریشه‌ها و مراحل حل را ببین.',
  h1='حل معادله درجه دوم آنلاین',
  about=['معادلهٔ درجه دوم به شکل ax² + bx + c = 0 است که در آن a صفر نیست. برای حل آن ابتدا دلتا یا Δ = b² − 4ac را حساب می‌کنیم.',
         'اگر Δ مثبت باشد، معادله دو ریشهٔ حقیقی متفاوت دارد. اگر Δ صفر باشد، یک ریشهٔ مضاعف دارد و اگر Δ منفی باشد، ریشهٔ حقیقی ندارد. ریشه‌ها از فرمول x = (−b ± √Δ) ÷ 2a به دست می‌آیند.'],
  steps=['ضریب‌های a و b و c را مشخص کن.','Δ = b² − 4ac را حساب کن.','با توجه به علامت Δ و فرمول x = (−b ± √Δ) ÷ 2a ریشه‌ها را پیدا کن.'],
  example='معادلهٔ x² − ۵x + ۶ = ۰: اینجا a = ۱ و b = −۵ و c = ۶ است. Δ = ۲۵ − ۲۴ = ۱ می‌شود، پس x = (۵ ± ۱) ÷ ۲ و ریشه‌ها ۳ و ۲ هستند. مجموع ریشه‌ها برابر −b ÷ a = ۵ و حاصل‌ضربشان برابر c ÷ a = ۶ است.',
  faq=[('اگر Δ منفی باشد چه می‌شود؟','معادله ریشهٔ حقیقی ندارد. در مجموعهٔ اعداد مختلط دو ریشهٔ مختلط خواهد داشت.'),
       ('اگر a صفر باشد چه می‌شود؟','معادله درجه دوم نیست و به یک معادلهٔ درجه اول تبدیل می‌شود.')],
  related=['linear-equation','calculator','prime-factorization']),
 dict(slug='number-base-converter', id='extra-base', name='تبدیل مبنای اعداد', icon='⇄', card='card-purple',
  title='تبدیل مبنای اعداد؛ دودویی، هشت‌هشتی، دهدهی و شانزدهی | ابزارهای ریاضی',
  desc='عدد را بین مبنای ۲، ۸، ۱۰ و ۱۶ آنلاین و رایگان تبدیل کن و مراحل تبدیل را ببین؛ همراه با روش و مثال.',
  h1='تبدیل مبنای اعداد آنلاین',
  about=['مبنای یک عدد مشخص می‌کند با چند رقم متفاوت نوشته می‌شود. در مبنای ۱۰ ارقام ۰ تا ۹ را داریم، در مبنای ۲ فقط ۰ و ۱، در مبنای ۸ ارقام ۰ تا ۷ و در مبنای ۱۶ ارقام ۰ تا ۹ و حرف‌های A تا F (که A برابر ۱۰ و F برابر ۱۵ است).',
         'این ابزار عدد را در یکی از چهار مبنای ۲، ۸، ۱۰ یا ۱۶ می‌گیرد و معادل آن را در هر چهار مبنا نشان می‌دهد.'],
  steps=['برای تبدیل به مبنای ۱۰، هر رقم را در توان مبنا ضرب کن و حاصل‌ها را جمع کن.','برای تبدیل از مبنای ۱۰، عدد را پشت‌سرهم بر مبنا تقسیم کن.','باقی‌مانده‌ها را از پایین به بالا بخوان.'],
  example='عدد ۱۰۱۱ در مبنای ۲ برابر ۱×۸ + ۰×۴ + ۱×۲ + ۱×۱ = ۱۱ در مبنای ۱۰ است. برعکس، برای تبدیل ۱۱ به مبنای ۲: ۱۱ ÷ ۲ = ۵ باقی‌مانده ۱؛ ۵ ÷ ۲ = ۲ باقی‌مانده ۱؛ ۲ ÷ ۲ = ۱ باقی‌مانده ۰؛ ۱ ÷ ۲ = ۰ باقی‌مانده ۱. با خواندن باقی‌مانده‌ها از پایین به بالا ۱۰۱۱ به دست می‌آید. همچنین ۲۵۵ در مبنای ۱۶ برابر FF است، چون ۱۵×۱۶ + ۱۵ = ۲۵۵.',
  faq=[('در مبنای ۱۶ چه ارقامی داریم؟','ارقام ۰ تا ۹ و حرف‌های A تا F؛ به این ترتیب که A = ۱۰، B = ۱۱، C = ۱۲، D = ۱۳، E = ۱۴ و F = ۱۵.'),
       ('چرا کامپیوتر از مبنای ۲ استفاده می‌کند؟','چون مدارهای الکترونیکی دو حالت پایدار دارند (روشن و خاموش) که با دو رقم ۰ و ۱ نمایش داده می‌شوند.')],
  related=['calculator','prime-factorization','gcd-lcm']),
]

from seo_extra import EXTRA
TOOLS += EXTRA
BYSLUG={t['slug']:t for t in TOOLS}
ROUTE={t['id']:'/%s/'%t['slug'] for t in TOOLS}
e=html.escape

def jsonld(obj): return '<script type="application/ld+json">\n'+json.dumps(obj,ensure_ascii=False,indent=2)+'\n</script>'

HEAD_LINES=L[:47]   # through <title> (line 47)
BODY_LINES=L[2828:3074]  # <body> ... </main>   (lines 2829-3074)
assert BODY_LINES[0].strip()=='<body>' and BODY_LINES[-1].strip()=='</main>'
def feedback_fix(text):
    section = '''<section class="fbx" aria-labelledby="fbxTitle">
      <div class="fbx-icon" aria-hidden="true">💬</div>
      <div class="fbx-body">
        <h3 id="fbxTitle">نظرت برای ما مهم است</h3>
        <p>ایده‌ای برای یک ابزار جدید داری یا چیزی درست کار نمی‌کند؟ به من خبر بده تا سایت را بهتر کنم.</p>
        <div class="fbx-actions">
          <a class="fbx-card fbx-suggest" href="https://t.me/mmdd_223" data-feedback="suggestion" target="_blank" rel="noopener noreferrer"><span class="fbx-ico" aria-hidden="true">💡</span><span class="fbx-text"><strong>ثبت پیشنهاد</strong><small>ایده برای ابزار یا بهبود سایت</small></span><span class="fbx-arrow" aria-hidden="true">←</span></a>
          <a class="fbx-card fbx-report" href="https://t.me/mmdd_223" data-feedback="report" target="_blank" rel="noopener noreferrer"><span class="fbx-ico" aria-hidden="true">🐞</span><span class="fbx-text"><strong>گزارش مشکل</strong><small>چیزی درست کار نمی‌کند؟</small></span><span class="fbx-arrow" aria-hidden="true">←</span></a>
        </div>
      </div>
    </section>'''
    text = re.sub(r'<section class="seo-learning".*?</section>\s*','',text,count=1,flags=re.S)
    text = re.sub(r'<section class="feedback-panel".*?</section>', lambda m: section, text, count=1, flags=re.S)
    pills = '''<ul class="hero-pills"><li>✓ رایگان</li><li>✓ بدون ثبت‌نام</li><li>✓ همراه با مراحل حل</li><li>✓ فارسی و English</li></ul>
    <button class="hero-button'''
    text = text.replace('<button class="hero-button', pills, 1)
    brand = '<a class="site-brand" href="/" aria-label="ابزارهای ریاضی؛ صفحهٔ اصلی"><span class="brand-mark" aria-hidden="true">∑</span><span class="brand-name">ابزارهای ریاضی</span></a>'
    text = text.replace('<main class="container">', brand + '\n<main class="container">', 1)
    return text
BODY_LINES=feedback_fix('\n'.join(BODY_LINES)).split('\n')
FEEDBACK_DIALOG='''<dialog id="feedbackDialog" class="feedback-dialog" aria-labelledby="fbTitle">
<div class="fb-card">
<div class="fb-top"><div class="fb-badge" id="fbBadge" aria-hidden="true">💡</div><div class="fb-titles"><h3 id="fbTitle">ثبت پیشنهاد</h3><p id="fbText">ایده‌ات را بنویس؛ از هر پیشنهادی ممنون می‌شوم.</p></div><button type="button" class="fb-close" id="fbClose" aria-label="بستن">×</button></div>
<div class="fb-tabs" role="tablist"><button type="button" role="tab" class="fb-tab" id="fbTabS" data-kind="suggestion" aria-selected="true">💡 پیشنهاد</button><button type="button" role="tab" class="fb-tab" id="fbTabR" data-kind="report" aria-selected="false">🐞 مشکل</button></div>
<label class="fb-label" id="fbMsgLabel" for="fbMessage">۱. پیامت را بنویس</label>
<textarea id="fbMessage" rows="4" maxlength="1500" placeholder="مثلاً: ابزار تبدیل واحد هم اضافه شود…"></textarea>
<label class="fb-check"><input type="checkbox" id="fbTech" checked><span id="fbTechLabel">اطلاعات فنی (آدرس صفحه، مرورگر و اندازهٔ صفحه) هم ضمیمه شود</span></label>
<div class="fb-label" id="fbStep">۲. پیام‌رسانت را انتخاب کن؛ متن خودکار کپی می‌شود و کافی است در گفتگو Paste کنی.</div>
<div class="fb-links">
<a class="fb-link fb-telegram" href="https://t.me/mmdd_223" target="_blank" rel="noopener noreferrer"><span class="fb-dot"></span><span class="fb-name">تلگرام</span><bdi>@mmdd_223</bdi></a>
<a class="fb-link fb-bale" href="https://ble.ir/mmdd_223" target="_blank" rel="noopener noreferrer"><span class="fb-dot"></span><span class="fb-name">بله</span><bdi>@mmdd_223</bdi></a>
<a class="fb-link fb-eitaa" href="https://eitaa.com/mmdd_223" target="_blank" rel="noopener noreferrer"><span class="fb-dot"></span><span class="fb-name">ایتا</span><bdi>@mmdd_223</bdi></a>
</div>
<div class="fb-foot"><span id="fbIdLabel">آیدی من در هر سه:</span><bdi class="fb-id">@mmdd_223</bdi><button type="button" class="fb-copy" id="fbCopy">کپی آیدی</button></div>
<div class="fb-toast" id="fbToast" role="status" aria-live="polite" hidden></div>
</div>
</dialog>
'''
ASSETS_HEAD='<link rel="preload" href="/assets/fonts/Vazirmatn-subset.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="stylesheet" href="/assets/style.css">\n<link rel="stylesheet" href="/assets/pages.css">\n<link rel="stylesheet" href="/assets/theme.css">\n<link rel="stylesheet" href="/assets/feedback.css">\n<link rel="stylesheet" href="/assets/share.css">\n<link rel="manifest" href="/manifest.webmanifest">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n</head>'
ASSETS_TAIL=FEEDBACK_DIALOG+'''<button id="languageToggle" type="button" aria-label="Switch language">English</button>
<script src="/assets/digits.js"></script>
<script src="/assets/app-main.js"></script>
<script src="/assets/app-extras.js"></script>
<script src="/assets/app-lang.js" id="language-switch-script"></script>
<script src="/assets/extra-tools.js"></script>
<script src="/assets/feedback.js"></script>
<script src="/assets/bidi.js"></script>
<script src="/assets/routes.js"></script>
<script src="/assets/share.js"></script>
<script src="/assets/pwa.js"></script>
</body>
</html>
'''


ICONS={
 'sequence-calculator':'<path d="M18 5H7l6 7-6 7h11"/>',
 'factorization':'<path d="M12 4v6M12 10l-5 5M12 10l5 5M7 15v4M17 15v4"/><circle cx="12" cy="4" r="1"/><circle cx="7" cy="19" r="1"/><circle cx="17" cy="19" r="1"/>',
 'calculator':'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
 'fractions':'<path d="M5 12h14"/><circle cx="12" cy="6.5" r="1.2"/><circle cx="12" cy="17.5" r="1.2"/>',
 'gcd':'<circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/>',
 'prime':'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 'sieve':'<path d="M6 6h.01M12 6h.01M18 6h.01M6 12h.01M12 12h.01M18 12h.01M6 18h.01M12 18h.01M18 18h.01" stroke-width="3.2"/>',
 'extra-percent':'<circle cx="7" cy="7" r="2.2"/><circle cx="17" cy="17" r="2.2"/><path d="M18 6L6 18"/>',
 'extra-average':'<path d="M8 4.5h8M8 10l8 9.5M16 10l-8 9.5"/>',
 'extra-equation':'<path d="M5 9h14M5 15h14"/>',
 'extra-quadratic':'<path d="M4 5c2 15 14 15 16 0"/>',
 'extra-base':'<path d="M5 9h13l-3-3M19 15H6l3 3"/>',
 'extra-line':'<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M7.6 16.4l8.8-8.8"/>',
 'extra-simplify':'<path d="M5 12h10M9 6.5h2M9 17.5h2M19 8l-3 4 3 4"/>',
 'extra-geometry':'<path d="M4 19h9L8.5 9z"/><rect x="14" y="11" width="6" height="8" rx="1"/>',
 'extra-comb':'<path d="M5 19V6l6 13V6M16 6v8M16 18v.01"/>',
 'extra-ratio':'<path d="M4 8h6M4 16h6M14 8h6M14 16h3"/>',
 'extra-system':'<path d="M4 7l16 10M4 17L20 7"/>',
 'extra-gpa':'<path d="M3 9l9-4 9 4-9 4-9-4z"/><path d="M7 11.5V15c0 1 2.2 2 5 2s5-1 5-2v-3.5"/>',
 'extra-units':'<rect x="3" y="9" width="18" height="6" rx="1"/><path d="M7 9v3M11 9v2M15 9v3M19 9v2"/>',
 'extra-stats':'<path d="M5 20V10M12 20V4M19 20v-7"/>',
 'extra-volume':'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
 'extra-trig':'<path d="M4 19h16M4 19L16 7"/><path d="M10 19a6 6 0 0 0-1.7-4.2"/>',
 'extra-matrix':'<path d="M8 4H5v16h3M16 4h3v16h-3"/><path d="M10 9h.01M14 9h.01M10 15h.01M14 15h.01" stroke-width="3"/>',
 'extra-seq':'<path d="M4 19h4v-5h4v-5h4V5h4"/>',
 'extra-words':'<path d="M5 17l3.5-10L12 17M6.4 13.5h4.2"/><path d="M15 12h4M15 16h4"/>',
 'extra-graph':'<path d="M4 4v16h16"/><path d="M7 15c3-9 6 3 11-8"/>',
}
def svg(pid):
    return '<svg viewBox="0 0 24 24" aria-hidden="true">%s</svg>'%ICONS[pid]

def fa_digits(n):
    return str(n).translate(str.maketrans('0123456789','۰۱۲۳۴۵۶۷۸۹'))
N=len(TOOLS)
def bump(x):
    return x.replace('۹ ابزار',fa_digits(N)+' ابزار').replace('>9 ابزار<','>%d ابزار<'%N)

def new_cards():
    out=''
    for t in TOOLS[9:]:
        out+=' <article class="tool-card %s" data-page="%s"><span class="tool-icon">%s</span><span class="tool-title">%s</span><button class="tool-open" type="button">باز کردن ابزار ←</button></article>\n'%(t['card'],t['id'],t['icon'],t['name'])
    return out

def add_cards(body):
    m=re.search(r'<article class="tool-card[^"]*" data-page="extra-average">.*?</article>\n?',body)
    assert m
    return body[:m.end()]+new_cards()+body[m.end():]

def iconize(body):
    def rep(m):
        pid=m.group(1)
        return re.sub(r'<span class="tool-icon">.*?</span>','<span class="tool-icon">%s</span>'%svg(pid),m.group(0),count=1)
    body=re.sub(r'<article class="tool-card[^"]*" data-page="([^"]+)">.*?</article>',rep,body,flags=re.S)
    body=body.replace('<span>⌕</span>','<span class="search-icon"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style="stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg></span>')
    return body

def home_html():
    body=iconize(add_cards(bump('\n'.join(BODY_LINES))))
    body=body.replace('<body>','<body data-tool="home">',1)
    body=body.replace('<span>✦ یاد بگیر، محاسبه کن، پیشرفت کن</span>','<span>✦ یاد بگیر، محاسبه کن، پیشرفت کن</span>\n    <a class="footer-link" href="/articles/">مقاله‌های آموزشی</a>\n    <a class="footer-link" href="/whats-new/">چه چیزی جدید است</a>',1)
    # real links on the home cards for crawlers (JS handlers still work)
    def card(m):
        pid=m.group(1); rest=m.group(0)
        href=ROUTE[pid]
        return re.sub(r'<span class="tool-title">(.*?)</span>', lambda mm:'<span class="tool-title"><a href="%s">%s</a></span>'%(href,mm.group(1)), rest, count=1)
    body=re.sub(r'<article class="tool-card[^"]*" data-page="([^"]+)">.*?</article>', card, body)
    head=bump('\n'.join(HEAD_LINES))
    return head+'\n'+ASSETS_HEAD+'\n'+body+'\n'+ASSETS_TAIL

def tool_html(t):
    url=BASE+'/%s/'%t['slug']
    head='\n'.join(HEAD_LINES)
    # per-page meta
    head=re.sub(r'<meta name="description" content="[^"]*">','<meta name="description" content="%s">'%e(t['desc']),head)
    head=head.replace('<link rel="canonical" href="https://math-tools.ir/">','<link rel="canonical" href="%s">'%url)
    head=head.replace('<meta property="og:url" content="https://math-tools.ir/">','<meta property="og:url" content="%s">'%url)
    head=re.sub(r'<meta property="og:title" content="[^"]*">','<meta property="og:title" content="%s">'%e(t['title']),head)
    head=re.sub(r'<meta property="og:description" content="[^"]*">','<meta property="og:description" content="%s">'%e(t['desc']),head)
    head=re.sub(r'<meta name="twitter:title" content="[^"]*">','<meta name="twitter:title" content="%s">'%e(t['title']),head)
    head=re.sub(r'<meta name="twitter:description" content="[^"]*">','<meta name="twitter:description" content="%s">'%e(t['desc']),head)
    head=re.sub(r'<title>.*?</title>','<title>%s</title>'%e(t['title']),head)
    # replace the two home JSON-LD blocks with page-specific ones
    head=re.sub(r'<script type="application/ld\+json">.*?</script>\s*','',head,flags=re.S)
    app={"@context":"https://schema.org","@type":"WebApplication","name":t['h1'],"url":url,"applicationCategory":"EducationalApplication","operatingSystem":"Any","inLanguage":"fa","description":t['desc'],"offers":{"@type":"Offer","price":"0","priceCurrency":"USD"}}
    bc={"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[
        {"@type":"ListItem","position":1,"name":"ابزارهای ریاضی آنلاین","item":BASE+"/"},
        {"@type":"ListItem","position":2,"name":t['name'],"item":url}]}
    head=head.replace('<link rel="icon"',jsonld(app)+'\n'+jsonld(bc)+'\n<link rel="icon"',1)
    body=iconize(add_cards(bump('\n'.join(BODY_LINES))))
    body=body.replace('<body>','<body data-tool="%s">'%t['id'],1)
    body=body.replace('<section id="home" class="page active">','<section id="home" class="page">',1)
    if not t['id'].startswith('extra-'):
        needle='<section id="%s" class="page">'%t['id']
        assert needle in body, t['id']
        body=body.replace(needle,'<section id="%s" class="page active">'%t['id'],1)
    body=body.replace('<main class="container">','<h1 class="sr-only">%s</h1>\n<main class="container">'%e(t['h1']),1)
    body=re.sub(r'(<header class="hero[^>]*>.*?)<h1([^>]*)>(.*?)</h1>',r'\1<h2\2>\3</h2>',body,count=1,flags=re.S)
    seo=seo_block(t)
    body=body.replace('</main>','</main>\n'+seo,1)
    return head+'\n'+ASSETS_HEAD+'\n'+body+'\n'+ASSETS_TAIL

from articles import ARTICLES
from mistakes import MISTAKES
BYART={a['slug']:a for a in ARTICLES}
TOOL_ARTICLES={}
for _a in ARTICLES:
    for _ts in _a['tools']:
        assert _ts in BYSLUG, ('article refers to unknown tool',_a['slug'],_ts)
        TOOL_ARTICLES.setdefault(_ts,[]).append(_a)
    for _r in _a['related']: assert _r in BYART or _r in BYSLUG, ('unknown related',_a['slug'],_r)
for _t in TOOLS: assert _t['slug'] in MISTAKES, ('missing common-mistake text',_t['slug'])

def seo_block(t):
    rel=''.join('<li><a href="/%s/">%s</a></li>'%(r,e(BYSLUG[r]['name'])) for r in t['related'])
    faq=''.join('<details><summary>%s</summary><p>%s</p></details>'%(e(q),e(a)) for q,a in t['faq'])
    steps=''.join('<li>%s</li>'%e(x) for x in t['steps'])
    about=''.join('<p>%s</p>'%x for x in t['about'])
    al=TOOL_ARTICLES.get(t['slug'],[])
    arts=('<nav class="tool-related" aria-label="مقاله‌های آموزشی"><h3>مقاله‌های آموزشی</h3><ul>'+''.join('<li><a href="/articles/%s/">%s</a></li>'%(a['slug'],e(a['h1'])) for a in al)+'</ul></nav>') if al else ''
    return f'''<section class="tool-seo" aria-labelledby="seo-about">
  <h2 id="seo-about">درباره‌ی {e(t['name'])}</h2>
  {about}
  <h3>روش محاسبه</h3>
  <ol>{steps}</ol>
  <h3>مثال</h3>
  <p>{e(t['example'])}</p>
  <h3>اشتباه رایج</h3>
  <p>{e(MISTAKES[t['slug']])}</p>
  <h3>سؤال‌های متداول</h3>
  {faq}
  {arts}<nav class="tool-related" aria-label="ابزارهای مرتبط"><h3>ابزارهای مرتبط</h3><ul>{rel}<li><a href="/">همهٔ ابزارها</a></li></ul></nav>
</section>'''

import hashlib
def _h(path):
    return hashlib.md5(open(path,'rb').read()).hexdigest()[:8]
_V={f:_h('assets/'+f) for f in os.listdir('assets') if f.endswith(('.css','.js'))}
BUILD=hashlib.md5(''.join(sorted(_V.values())).encode()).hexdigest()[:8]
def versioned(html_text):
    def rep(m):
        name=m.group(2)
        return '%s%s?v=%s"'%(m.group(1),name,_V.get(name[len('/assets/'):],BUILD)) if name.startswith('/assets/') and name[len('/assets/'):] in _V else m.group(0)
    html_text=re.sub(r'((?:href|src)=")(/assets/[^"?]+\.(?:css|js))"',rep,html_text)
    return html_text.replace('<head>','<head>\n<meta name="site-build" content="%s">'%BUILD,1)

def write(path,content):
    os.makedirs(os.path.dirname(path) or '.',exist_ok=True)
    if path.endswith('.html') and path not in ('404.html',):
        content=versioned(content)
    open(path,'w',encoding='utf-8').write(content)

write('index.html',home_html())
for t in TOOLS:
    write('%s/index.html'%t['slug'],tool_html(t))


# ---------------- articles, what's new, sitemap, PWA ----------------
import json
TODAY='2026-11-30'
def shell(title,desc,path,inner,ld=(),og='article'):
    url=BASE+path
    lds=''.join(jsonld(x)+'\n' for x in ld)
    return ('<!DOCTYPE html>\n<html lang="fa" dir="rtl">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n'
     '<title>%s</title>\n<meta name="description" content="%s">\n<meta name="theme-color" content="#2457c5">\n<meta name="robots" content="index, follow">\n'
     '<link rel="canonical" href="%s">\n<meta property="og:type" content="%s">\n<meta property="og:locale" content="fa_IR">\n<meta property="og:site_name" content="ابزارهای ریاضی آنلاین">\n'
     '<meta property="og:title" content="%s">\n<meta property="og:description" content="%s">\n<meta property="og:url" content="%s">\n<meta name="twitter:card" content="summary">\n'
     '<link rel="icon" type="image/png" sizes="96x96" href="/favicon.png">\n<link rel="manifest" href="/manifest.webmanifest">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n'
     '<link rel="preload" href="/assets/fonts/Vazirmatn-subset.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="stylesheet" href="/assets/articles.css">\n%s</head>\n<body>\n'
     '<header class="ar-top"><a class="ar-brand" href="/"><span class="ar-mark" aria-hidden="true">∑</span><span>ابزارهای ریاضی</span></a><nav><a class="ar-link" href="/articles/">مقاله‌ها</a><button type="button" id="arTheme" class="ar-theme">🌙 حالت تیره</button></nav></header>\n'
     '<main class="ar">\n%s\n</main>\n<script src="/assets/article.js"></script>\n<script src="/assets/pwa.js"></script>\n</body>\n</html>\n')%(e(title),e(desc),url,og,e(title),e(desc),url,lds,inner)

def blocks_html(bl):
    out=''
    for x in bl:
        if isinstance(x,str): out+='<p>%s</p>\n'%e(x)
        elif x[0] in ('ul','ol'): out+='<%s>%s</%s>\n'%(x[0],''.join('<li>%s</li>'%e(i) for i in x[1]),x[0])
        elif x[0]=='ex': out+='<div class="ar-ex"><h3>%s</h3>%s</div>\n'%(e(x[1]),''.join('<p>%s</p>'%e(l) for l in x[2]))
    return out

def article_html(a):
    path='/articles/%s/'%a['slug']
    secs=''.join('<h2>%s</h2>\n%s'%(e(h),blocks_html(bl)) for h,bl in a['sections'])
    cta=''.join('<a href="/%s/"><span>ابزار %s را امتحان کن</span><span aria-hidden="true">←</span></a>'%(ts,e(BYSLUG[ts]['name'])) for ts in a['tools'])
    prac=''.join('<details><summary>%s</summary><p>%s</p></details>'%(e(q),e(r)) for q,r in a['practice'])
    faq=''.join('<details><summary>%s</summary><p>%s</p></details>'%(e(q),e(r)) for q,r in a['faq'])
    rel=''
    for r in a['related']:
        if r in BYART: rel+='<li><a href="/articles/%s/">%s<span>%s</span></a></li>'%(r,e(BYART[r]['h1']),e(BYART[r]['desc']))
        else: rel+='<li><a href="/%s/">ابزار %s<span>%s</span></a></li>'%(r,e(BYSLUG[r]['name']),e(BYSLUG[r]['desc']))
    inner=('<h1>%s</h1>\n<p class="ar-lead">%s</p>\n<div class="ar-cta">%s</div>\n%s<div class="ar-mistake"><strong>اشتباه رایج</strong><p>%s</p></div>\n'
           '<h2>تمرین با پاسخ</h2>\n%s\n<h2>سؤال‌های متداول</h2>\n%s\n<h2>بیشتر بخوان</h2>\n<ul class="ar-list">%s</ul>\n'
           '<div class="ar-foot"><a href="/">همهٔ ابزارها</a><a href="/articles/">همهٔ مقاله‌ها</a></div>')%(e(a['h1']),e(a['intro']),cta,secs,e(a['mistake']),prac,faq,rel)
    ld=[{"@context":"https://schema.org","@type":"Article","headline":a['h1'],"description":a['desc'],"inLanguage":"fa","datePublished":TODAY,"dateModified":TODAY,
         "mainEntityOfPage":BASE+path,"author":{"@type":"Organization","name":"ابزارهای ریاضی"},"publisher":{"@type":"Organization","name":"ابزارهای ریاضی"}},
        {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":r}} for q,r in a['faq']]},
        {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[
          {"@type":"ListItem","position":1,"name":"ابزارهای ریاضی آنلاین","item":BASE+"/"},
          {"@type":"ListItem","position":2,"name":"مقاله‌های آموزشی","item":BASE+"/articles/"},
          {"@type":"ListItem","position":3,"name":a['h1'],"item":BASE+path}]}]
    return shell(a['title'],a['desc'],path,inner,ld)

write('articles/index.html',shell('مقاله‌های آموزشی ریاضی | ابزارهای ریاضی','مقاله‌های کوتاه و ساده ریاضی با مثال حل‌شده: ب.م.م، عدد اول، درصد، معدل، معادلهٔ درجه دوم، آمار و ...','/articles/',
  '<h1>مقاله‌های آموزشی ریاضی</h1>\n<p class="ar-lead">مقاله‌های کوتاه با مثال حل‌شده؛ هر کدام به ابزار مربوطش لینک دارد تا جواب خودت را هم حساب کنی.</p>\n<ul class="ar-list">'
  +''.join('<li><a href="/articles/%s/">%s<span>%s</span></a></li>'%(a['slug'],e(a['h1']),e(a['desc'])) for a in ARTICLES)+'</ul>\n<div class="ar-foot"><a href="/">همهٔ ابزارها</a></div>',
  [{"@context":"https://schema.org","@type":"CollectionPage","name":"مقاله‌های آموزشی ریاضی","url":BASE+"/articles/","inLanguage":"fa"}],og='website'))
for a in ARTICLES: write('articles/%s/index.html'%a['slug'],article_html(a))

WHATS_NEW=[
 ('۹ آذر ۱۴۰۵ (نسخهٔ پیش‌انتشار)',[
   'شش ابزار تازه: حجم اشکال، مثلثات، ماتریس، دنبالهٔ حسابی و هندسی، تبدیل عدد به حروف و رسم نمودار.',
   'دکمه‌های «کپی جواب» و «لینک اشتراک» روی همهٔ ابزارها؛ لینک، همان مسئلهٔ حل‌شده را باز می‌کند.',
   'دکمهٔ «نمودار را ببین» در معادلهٔ خط و معادلهٔ درجه دوم.',
   'ده مقالهٔ آموزشی کوتاه با مثال حل‌شده، تمرین و لینک به ابزارها.',
   'نصب روی گوشی و کار آفلاین (PWA).',
   'بخش «اشتباه رایج» زیر هر ابزار.',
   'حذف بخش «راهنمای کوتاه» از صفحهٔ اصلی.']),
 ('نسخه‌های قبلی',[
   'سه ابزار محاسبه معدل، تبدیل واحد و آمار و انحراف معیار.',
   'هجده ابزار اول با صفحهٔ جدا، مراحل حل، نسخهٔ انگلیسی، حالت تیره و تاریخچه.'])]
write('whats-new/index.html',shell('چه چیزی جدید است؟ | ابزارهای ریاضی','فهرست تغییرها و ابزارهای تازهٔ سایت ابزارهای ریاضی.','/whats-new/',
  '<h1>چه چیزی جدید است؟</h1>\n'+''.join('<h2>%s</h2>\n<ul>%s</ul>\n'%(e(d),''.join('<li>%s</li>'%e(i) for i in items)) for d,items in WHATS_NEW)+'<div class="ar-foot"><a href="/">همهٔ ابزارها</a><a href="/articles/">مقاله‌ها</a></div>',[],og='website'))

urls=[BASE+'/',BASE+'/articles/',BASE+'/whats-new/']+[BASE+'/%s/'%t['slug'] for t in TOOLS]+[BASE+'/articles/%s/'%a['slug'] for a in ARTICLES]
sm='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('  <url><loc>%s</loc><lastmod>%s</lastmod></url>\n'%(u,TODAY) for u in urls)+'</urlset>\n'
write('sitemap.xml',sm)

# --- PWA: manifest + service worker (cache name changes whenever any page or asset changes)
manifest={"name":"ابزارهای ریاضی","short_name":"ابزار ریاضی","description":"ماشین‌حساب و ابزارهای رایگان ریاضی با مراحل حل","lang":"fa","dir":"rtl",
 "start_url":"/","scope":"/","display":"standalone","background_color":"#f4f6fc","theme_color":"#2457c5",
 "icons":[{"src":"/icon-192.png","sizes":"192x192","type":"image/png","purpose":"any"},{"src":"/icon-512.png","sizes":"512x512","type":"image/png","purpose":"any"},
          {"src":"/icon-maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]}
write('manifest.webmanifest',json.dumps(manifest,ensure_ascii=False,indent=1)+'\n')
pages=['/','/articles/','/whats-new/']+['/%s/'%t['slug'] for t in TOOLS]+['/articles/%s/'%a['slug'] for a in ARTICLES]
files=['/assets/%s?v=%s'%(f,v) for f,v in sorted(_V.items())]+['/assets/fonts/Vazirmatn-subset.woff2','/manifest.webmanifest']
files=[f for f in files if os.path.exists(f.split('?')[0].lstrip('/'))]
_sig=hashlib.md5(''.join(open(p.strip('/')+'/index.html' if p!='/' else 'index.html','rb').read().decode('utf-8') for p in pages).encode()+BUILD.encode()).hexdigest()[:10]
SW=open('sw.template.js',encoding='utf-8').read().replace('__VERSION__',_sig).replace('__PRECACHE__',json.dumps(pages+files,ensure_ascii=False))
write('sw.js',SW)

print('built', len(TOOLS)+1,'tool pages +',len(ARTICLES),'articles; sw version',_sig)

write('robots.txt','User-agent: *\nAllow: /\n\nSitemap: https://math-tools.ir/sitemap.xml\n')
links=''.join('<li><a href="/%s/">%s</a></li>'%(t['slug'],e(t['name'])) for t in TOOLS)
write('404.html','<!doctype html>\n<html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>صفحه پیدا نشد | ابزارهای ریاضی</title>\n<style>@font-face{font-family:Vazirmatn;src:url("/Vazirmatn[wght].ttf") format("truetype");font-weight:100 900;font-display:swap}body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:Vazirmatn,Tahoma,Arial,sans-serif;background:#eef3fb;color:#1f2a44;padding:20px}main{max-width:560px;background:#fff;border-radius:22px;padding:28px;box-shadow:0 8px 30px rgba(20,55,100,.12);text-align:center;line-height:1.9}h1{margin:0 0 6px;font-size:1.6rem}ul{list-style:none;padding:0;margin:16px 0 0;display:flex;flex-wrap:wrap;gap:8px;justify-content:center}a{color:#1d4ed8;text-decoration:none}li a{display:inline-block;padding:6px 14px;border:1px solid #b6c6e6;border-radius:999px}@media(prefers-color-scheme:dark){body{background:#0f172a;color:#e6edf8}main{background:#18243a}a{color:#8ab4ff}li a{border-color:#35476b}}</style></head>\n<body><main><h1>این صفحه پیدا نشد</h1><p>آدرس را اشتباه وارد کرده‌ای یا صفحه جابه‌جا شده است. از ابزارهای زیر یکی را انتخاب کن:</p><ul>'+links+'<li><a href="/">صفحهٔ اصلی</a></li></ul></main></body></html>\n')
