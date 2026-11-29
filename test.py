import os
import threading, http.server, socketserver, functools, sys
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**k): super().__init__(*a,directory=os.getcwd(),**k)
    def log_message(self,*a): pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.TCPServer(('127.0.0.1',8765),Q)
threading.Thread(target=srv.serve_forever,daemon=True).start()
B='http://127.0.0.1:8765'
errs=[]
with sync_playwright() as p:
    br=p.chromium.launch()
    pg=br.new_page(viewport={'width':420,'height':900})
    pg.on('console',lambda m: errs.append((pg.url,m.text)) if m.type=='error' and 'Vazirmatn' not in m.text and '404' not in m.text else None)
    pg.on('pageerror',lambda e: errs.append((pg.url,str(e))))
    pg.on('requestfailed',lambda r: errs.append((pg.url,'REQFAIL '+r.url)) if 'Vazirmatn' not in r.url and r.url.rstrip('/').split('/')[-1] not in ('gcd-lcm','') else None)
    pg.on('response',lambda r: errs.append((pg.url,'HTTP%d %s'%(r.status,r.url))) if r.status>=400 and 'favicon' not in r.url else None)
    # home
    pg.goto(B+'/'); pg.wait_for_timeout(500)
    print('home h1:',pg.inner_text('h1'), '| cards:',pg.locator('.tool-card').count())
    pg.screenshot(path='/tmp/home.png',full_page=False)
    # click card -> navigates
    pg.locator('.tool-card[data-page="gcd"] .tool-title').click(); pg.wait_for_url('**/gcd-lcm/'); pg.wait_for_timeout(400)
    print('after click url:',pg.url)
    # gcd calc
    pg.fill('#num1','12'); pg.fill('#num2','18'); pg.click('#gcd .action-button'); pg.wait_for_timeout(200)
    print('gcd result:',pg.inner_text('#gcdResult').replace('\n',' | '))
    print('active pages:',pg.eval_on_selector_all('.page.active','els=>els.map(e=>e.id)'))
    print('title:',pg.title())
    pg.screenshot(path='/tmp/gcd_light.png',full_page=True)
    pg.click('#themeButton'); pg.wait_for_timeout(300)
    pg.screenshot(path='/tmp/gcd_dark.png',full_page=True)
    # back
    pg.click('#gcd .back-button'); pg.wait_for_url(B+'/'); print('back url:',pg.url)
    # all tool pages open and show the right thing
    for slug,idv in [('prime-factorization','factorization'),('prime-checker','prime'),('sieve-of-eratosthenes','sieve'),('fractions','fractions'),('calculator','calculator'),('sequence-calculator','sequence-calculator'),('percentage','extra-percent'),('average','extra-average')]:
        pg.goto(B+'/%s/'%slug); pg.wait_for_timeout(350)
        act=pg.eval_on_selector_all('.page.active','els=>els.map(e=>e.id)')
        vis=pg.locator('.page.active h2').first.inner_text()
        print(slug,'-> active',act,'| h2:',vis,'| h1:',pg.locator('h1').first.inner_text())
    # percent / average calculations
    pg.goto(B+'/percentage/'); pg.wait_for_timeout(300)
    pg.fill('#exA','150'); pg.fill('#exB','20'); pg.click('#extraRun'); print('percent:',pg.inner_text('#extraResult').replace('\n',' | '))
    pg.click('#extraBack'); pg.wait_for_url(B+'/'); print('extra back ->',pg.url)
    pg.goto(B+'/average/'); pg.wait_for_timeout(300)
    pg.fill('#exA','12، 15، 18'); pg.click('#extraRun'); print('avg:',pg.inner_text('#extraResult').replace('\n',' | '))
    # other tools
    pg.goto(B+'/prime-checker/'); pg.fill('#primeNumber','91'); pg.click('#prime .action-button'); print('prime 91:',pg.inner_text('#primeResult').replace('\n',' | '))
    pg.goto(B+'/prime-factorization/'); pg.fill('#factorNumber','60'); pg.click('#factorization .action-button'); print('factor 60:',pg.inner_text('#factorResult').replace('\n',' | ')[:120])
    pg.goto(B+'/sieve-of-eratosthenes/'); pg.fill('#sieveLimit','30'); pg.click('#sieve .action-button'); print('sieve 30:',pg.inner_text('#sieveResult').replace('\n',' | ')[:160])
    pg.goto(B+'/fractions/'); pg.fill('#fraction-num1','1');pg.fill('#fraction-den1','2');pg.fill('#fraction-num2','1');pg.fill('#fraction-den2','3'); pg.click('#fractions .action-button'); print('1/2+1/3:',pg.inner_text('#fraction-result').replace('\n',' | ')[:160])
    pg.goto(B+'/sequence-calculator/'); pg.fill('#seqStart','4');pg.fill('#seqEnd','10');pg.fill('#seqStep','2'); pg.click('#sequence-calculator .action-button'); print('seq:',pg.inner_text('#sequenceResult').replace('\n',' | ')[:200])
    pg.goto(B+'/calculator/'); pg.fill('#calculatorDisplay','(12+3)÷2'); pg.press('#calculatorDisplay','Enter'); print('calc:',pg.inner_text('#calculatorResult').replace('\n',' | '))
    # English toggle on a tool page
    pg.goto(B+'/gcd-lcm/'); pg.wait_for_timeout(300)
    pg.click('#languageToggle'); pg.wait_for_timeout(500)
    print('EN toggle ->', pg.locator('#languageToggle').inner_text(), '| h2:', pg.locator('.page.active h2').first.inner_text(), '| html lang/dir:', pg.eval_on_selector('html','e=>e.lang+"/"+e.dir'))
    pg.click('#languageToggle'); pg.wait_for_timeout(800)
    print('back to FA ->', pg.url, '|', pg.locator('.page.active h2').first.inner_text())
    pg.evaluate("localStorage.clear()")

    # ---------- new tools ----------
    pg.goto(B+'/'); pg.wait_for_timeout(400)
    print('home cards:',pg.locator('.tool-card').count(),'| count badge:',pg.inner_text('.tool-count'),'| hero:',pg.locator('.hero p').inner_text()[:40])
    pg.locator('.tool-card[data-page="extra-quadratic"]').click(); pg.wait_for_url('**/quadratic-equation/'); pg.wait_for_timeout(300)
    print('card->',pg.url,'| h2:',pg.locator('.page.active h2').first.inner_text())
    def quad(a,b,c):
        pg.goto(B+'/quadratic-equation/'); pg.wait_for_timeout(250)
        pg.fill('#exA',str(a)); pg.fill('#exB',str(b)); pg.fill('#exC',str(c)); pg.click('#extraRun')
        return pg.inner_text('#extraResult').replace('\n',' | ')
    print('x2-5x+6:',quad(1,-5,6))
    print('x2-2x+1:',quad(1,-2,1))
    print('x2+x+1:',quad(1,1,1))
    print('a=0:',quad(0,1,1))
    print('2x2+3x-2:',quad(2,3,-2))
    pg.goto(B+'/linear-equation/'); pg.wait_for_timeout(250)
    pg.fill('#exA','2'); pg.fill('#exB','4'); pg.fill('#exC','10'); pg.click('#extraRun'); print('2x+4=10:',pg.inner_text('#extraResult').replace('\n',' | '))
    def base(v,b):
        pg.goto(B+'/number-base-converter/'); pg.wait_for_timeout(250)
        pg.fill('#exA',v); pg.select_option('#exB',str(b)); pg.click('#extraRun')
        return pg.inner_text('#extraResult').replace('\n',' | ')
    print('1011 b2:',base('1011',2))
    print('11 b10:',base('11',10))
    print('FF b16:',base('ff',16))
    print('۱۲ b10 (persian digits):',base('۱۲',10)[:80])
    print('102 b2 invalid:',base('102',2))
    print('big:',base('123456789012345678901234567890',10)[:140])
    # history recorded
    pg.goto(B+'/'); pg.wait_for_timeout(300); pg.click('#showHistory'); pg.wait_for_timeout(200)
    print('history panel has new tools:', 'معادله' in pg.inner_text('#historyPanel'))
    # English on new tool page
    pg.goto(B+'/quadratic-equation/'); pg.wait_for_timeout(250)
    pg.click('#languageToggle'); pg.wait_for_timeout(500)
    print('EN quad h2:',pg.locator('.page.active h2').first.inner_text(),'| labels:',pg.locator('.page.active label').all_inner_texts(),'| btn:',pg.locator('#extraRun').inner_text())
    pg.fill('#exA','1'); pg.fill('#exB','-5'); pg.fill('#exC','6'); pg.click('#extraRun'); print('EN result:',pg.inner_text('#extraResult').replace('\n',' | '))
    print('seo block visible in EN:',pg.locator('.tool-seo').is_visible())
    pg.evaluate("localStorage.clear()")
    # 404 + robots
    r=pg.goto(B+'/nothing-here'); print('404 status:',r.status, '| title:',pg.title())
    br.close()
print('--- errors:',len(errs))
for x in errs[:20]: print(x)
srv.shutdown()
