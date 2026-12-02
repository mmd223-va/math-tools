# -*- coding: utf-8 -*-
# PWA test: service worker installs, every tool and an article work with the network cut, install button appears.
import os,threading,http.server,socketserver,sys,json
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**k): super().__init__(*a,directory=os.getcwd(),**k)
    def log_message(self,*a): pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.TCPServer(('127.0.0.1',8772),Q); threading.Thread(target=srv.serve_forever,daemon=True).start()
B='http://127.0.0.1:8772'; fails=[]
def chk(n,ok,extra=''):
    print(('PASS ' if ok else 'FAIL ')+n,extra if not ok else ''); 
    if not ok: fails.append(n)
man=json.load(open('manifest.webmanifest',encoding='utf-8'))
chk('manifest fields',all(k in man for k in ('name','start_url','display','icons','theme_color')) and man['display']=='standalone')
for ic in man['icons']: chk('icon exists '+ic['src'],os.path.exists(ic['src'].lstrip('/')))
with sync_playwright() as p:
    br=p.chromium.launch(); ctx=br.new_context(viewport={'width':420,'height':900}); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto(B+'/'); 
    pg.wait_for_function("navigator.serviceWorker.ready.then(()=>true)",timeout=15000); pg.wait_for_timeout(2500)
    names=pg.evaluate("()=>caches.keys()"); chk('cache created',len(names)==1 and names[0].startswith('math-tools-'),names)
    n=pg.evaluate("async()=>{const c=await caches.open((await caches.keys())[0]);return (await c.keys()).length}"); print('cached entries:',n)
    import re as _re
    want=len(json.loads(_re.search(r'const PRECACHE = (\[.*?\]);',open('sw.js',encoding='utf-8').read(),_re.S).group(1)))
    chk('all precache entries cached (%d expected)'%want,n>=want,n)
    pg.reload(); pg.wait_for_timeout(800)
    chk('page controlled by SW',pg.evaluate("()=>!!navigator.serviceWorker.controller"))
    ctx.set_offline(True)
    tests={'/gcd-lcm/':lambda g:(g.fill('#num1','12'),g.fill('#num2','18'),g.click('#gcd .action-button')),
           '/matrix-calculator/':lambda g:(g.select_option('#mx_op','det'),g.fill('#mx_a','1 2\n3 4'),g.click('#extraRun')),
           '/function-grapher/':lambda g:(g.click('#extraRun'),),
           '/volume-calculator/':lambda g:(g.select_option('#vShape','cube'),g.fill('#v_a','3'),g.click('#extraRun')),
           '/number-to-words/':lambda g:(g.fill('#nw_x','1234'),g.click('#extraRun')),
           '/articles/what-is-gcd-lcm/':lambda g:(),
           '/articles/':lambda g:(),'/whats-new/':lambda g:()}
    for path,act in tests.items():
        g=ctx.new_page(); e2=[]; g.on('pageerror',lambda e: e2.append(str(e)))
        try:
            g.goto(B+path,timeout=8000); g.wait_for_timeout(500); act(g); g.wait_for_timeout(300)
            body=g.inner_text('body'); ok=len(body)>200 and not e2
            if path=='/gcd-lcm/': ok=ok and ('6' in body or '۶' in body) and ('36' in body or '۳۶' in body)
            if path=='/matrix-calculator/': ok=ok and '-2' in body.replace('\u2212','-')
            if path=='/volume-calculator/': ok=ok and '27' in body
            if path=='/number-to-words/': ok=ok and 'یک هزار و دویست و سی و چهار' in body
            chk('offline '+path,ok,(body[:80],e2))
        except Exception as ex: chk('offline '+path,False,str(ex)[:120])
        g.close()
    # share link opened offline also works (query string must fall back to the cached page)
    g=ctx.new_page(); g.goto(B+'/gcd-lcm/?s='+__import__('urllib.parse').parse.quote('{"v":{"num1":"48","num2":"180"},"b":0}')); g.wait_for_timeout(900)
    t=g.inner_text('#gcd'); chk('offline share link restores answer','12' in t and '720' in t,t[:120])
    ctx.set_offline(False)
    # install button
    g=ctx.new_page(); g.goto(B+'/'); g.wait_for_timeout(600)
    g.evaluate("()=>{const e=new Event('beforeinstallprompt');e.prompt=()=>{window.__prompted=1};e.userChoice=Promise.resolve({outcome:'accepted'});window.dispatchEvent(e)}")
    g.wait_for_timeout(200); vis=g.locator('#installApp').is_visible(); chk('install button appears on beforeinstallprompt',vis)
    if vis: g.click('#installApp'); g.wait_for_timeout(200); chk('install prompt called',g.evaluate("()=>window.__prompted===1")); chk('button hidden after choice',g.locator('#installApp').is_hidden())
    chk('no page errors',not errs,errs)
    br.close()
print('FAILED:',fails if fails else 'none'); sys.exit(1 if fails else 0)
