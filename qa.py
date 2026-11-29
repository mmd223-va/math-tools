import os
import threading, http.server, socketserver, json
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**k): super().__init__(*a,directory=os.getcwd(),**k)
    def log_message(self,*a): pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.TCPServer(('127.0.0.1',8795),Q)
threading.Thread(target=srv.serve_forever,daemon=True).start()
B='http://127.0.0.1:8795'
pages=['/','/sequence-calculator/','/prime-factorization/','/calculator/','/fractions/','/gcd-lcm/','/prime-checker/','/sieve-of-eratosthenes/','/percentage/','/average/','/linear-equation/','/quadratic-equation/','/number-base-converter/','/line-equation/','/simplify-fraction/','/area-perimeter/','/permutation-combination/','/rule-of-three/','/linear-system/']
issues=[]
with sync_playwright() as p:
    br=p.chromium.launch()
    for w in (390,1280):
        for dark in (0,1):
            for path in pages:
                pg=br.new_page(viewport={'width':w,'height':800})
                errs=[]
                pg.on('pageerror',lambda e: errs.append(str(e)))
                pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
                pg.goto(B+path); pg.wait_for_timeout(500)
                if dark: pg.click('#themeButton'); pg.wait_for_timeout(150)
                r=pg.evaluate("""()=>{const de=document.documentElement;
                  const over=de.scrollWidth-de.clientWidth;
                  const wide=[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>de.clientWidth+1||r.left<-1)&&getComputedStyle(e).position!=='fixed'&&!e.closest('[hidden]')&&getComputedStyle(e).display!=='none'}).slice(0,3).map(e=>e.tagName+'.'+String(e.className).slice(0,30)+'#'+e.id);
                  return {over:over,wide:wide}}""")
                if errs or r['over']>0:
                    issues.append((w,dark,path,errs[:2],r))
                pg.close()
    br.close()
print('combos checked:',3*2*len(pages))
print('issues:',len(issues))
for i in issues[:15]: print(i)
srv.shutdown()
