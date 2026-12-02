# -*- coding: utf-8 -*-
# Accuracy test for the batch-1 tools (GPA, unit converter, statistics) using the worked examples from their own pages.
import os, threading, http.server, socketserver, sys
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**k): super().__init__(*a,directory=os.getcwd(),**k)
    def log_message(self,*a): pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.TCPServer(('127.0.0.1',8766),Q)
threading.Thread(target=srv.serve_forever,daemon=True).start()
B='http://127.0.0.1:8766'
fa=str.maketrans('0123456789.','۰۱۲۳۴۵۶۷۸۹٫')
def norm(t): return t.translate(str.maketrans('۰۱۲۳۴۵۶۷۸۹٫٬','0123456789.,'))
fails=[]
def check(name,text,*needles):
    n=norm(text)
    ok=all(x in n for x in needles)
    print(('PASS ' if ok else 'FAIL ')+name, '' if ok else '| missing %s in: %s'%([x for x in needles if x not in n], n[:200].replace('\n',' | ')))
    if not ok: fails.append(name)
with sync_playwright() as p:
    br=p.chromium.launch(); pg=br.new_page(viewport={'width':420,'height':900})
    errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    # GPA: (18*3+15*2+16*3)/8 = 16.5
    pg.goto(B+'/gpa-calculator/'); pg.wait_for_timeout(400)
    pg.fill('#gp_text','18 3\n15 2\n16 3'); pg.click('#extraRun'); pg.wait_for_timeout(200)
    check('gpa weighted 16.5',pg.inner_text('#extraResult'),'16.5')
    pg.fill('#gp_text','18\n15\n16'); pg.click('#extraRun'); pg.wait_for_timeout(200)
    check('gpa simple 16.33',pg.inner_text('#extraResult'),'16.33')
    pg.fill('#gp_text','25 3'); pg.click('#extraRun'); pg.wait_for_timeout(200)
    check('gpa rejects grade>20',pg.inner_text('#extraResult'),'20')
    pg.fill('#gp_text','۱۸ ۳\n۱۵ ۲\n۱۶ ۳'); pg.click('#extraRun'); pg.wait_for_timeout(200)
    check('gpa persian digits',pg.inner_text('#extraResult'),'16.5')
    # Stats
    pg.goto(B+'/statistics-calculator/'); pg.wait_for_timeout(400)
    pg.fill('#st_text','2 4 4 4 5 5 7 9'); pg.click('#extraRun'); pg.wait_for_timeout(200)
    r=pg.inner_text('#extraResult'); check('stats mean/median/mode/sd',r,'4.5','5','2')
    check('stats sample sd 2.138',r,'2.138')
    # Units
    pg.goto(B+'/unit-converter/'); pg.wait_for_timeout(400)
    cats=pg.eval_on_selector_all('#uc option','o=>o.map(x=>[x.value,x.textContent])'); print('categories:',cats)
    def conv(cat_label,v,f,t):
        pg.select_option('#uc',label=cat_label); pg.wait_for_timeout(100)
        pg.fill('#uv',str(v)); pg.select_option('#uf',label=f); pg.select_option('#ut',label=t)
        pg.click('#extraRun'); pg.wait_for_timeout(200); return pg.inner_text('#extraResult')
    check('5 km = 5000 m',conv('طول',5,'کیلومتر','متر'),'5000')
    check('1 mile = 1.609344 km',conv('طول',1,'مایل','کیلومتر'),'1.609344')
    check('100 C = 212 F',conv('دما',100,'سلسیوس','فارنهایت'),'212')
    check('0 K = -273.15 C',conv('دما',0,'کلوین','سلسیوس'),'273.15')
    check('0 C = 273.15 K',conv('دما',0,'سلسیوس','کلوین'),'273.15')
    check('1 mesghal = 4.6875 g',conv('وزن',1,'مثقال','گرم'),'4.6875')
    check('1 sir = 75 g',conv('وزن',1,'سیر','گرم'),'75')
    check('1 hectare = 10000 m2',conv('مساحت',1,'هکتار','متر مربع'),'10000')
    check('1 gallon = 3.785 L',conv('حجم',1,'گالن (آمریکا)','لیتر'),'3.785')
    check('36 km/h = 10 m/s',conv('سرعت',36,'کیلومتر بر ساعت','متر بر ثانیه'),'10')
    check('2 hours = 120 min',conv('زمان',2,'ساعت','دقیقه'),'120')
    br.close()
    print('page errors:',errs)
print('FAILED:',fails if fails else 'none'); sys.exit(1 if fails else 0)
