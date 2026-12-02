# -*- coding: utf-8 -*-
# English mode of the six new tools: no Persian left in the form or in the result (except Persian number words, which are the point of that tool).
import os,re,threading,http.server,socketserver,sys
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**k): super().__init__(*a,directory=os.getcwd(),**k)
    def log_message(self,*a): pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.TCPServer(('127.0.0.1',8773),Q); threading.Thread(target=srv.serve_forever,daemon=True).start()
B='http://127.0.0.1:8773'; FA=re.compile(r'[\u0600-\u06FF]'); fails=[]
acts={
 '/volume-calculator/':lambda g:(g.select_option('#vShape','cone'),g.fill('#v_r','3'),g.fill('#v_h','4')),
 '/trigonometry-calculator/':lambda g:(g.fill('#tg_x','30'),),
 '/matrix-calculator/':lambda g:(g.select_option('#mx_op','inv'),g.fill('#mx_a','1 2\n3 4')),
 '/arithmetic-geometric-sequence/':lambda g:(g.fill('#sq_a','3'),g.fill('#sq_r','4'),g.fill('#sq_n','10')),
 '/number-to-words/':lambda g:(g.fill('#nw_x','1234'),),
 '/function-grapher/':lambda g:(g.select_option('#gr_mode','quad'),g.fill('#gr_b','-5'),g.fill('#gr_c','6')),
}
with sync_playwright() as p:
    br=p.chromium.launch()
    for path,act in acts.items():
        ctx=br.new_context(viewport={'width':420,'height':900}); g=ctx.new_page(); g.goto(B+path); g.wait_for_timeout(500); g.click('#languageToggle'); g.wait_for_timeout(500)
        form=g.evaluate("()=>{const pg=document.querySelector('main .page.active');const c=pg.cloneNode(true);c.querySelectorAll('.tool-seo,canvas,[hidden]').forEach(e=>e.remove());return Array.from(c.querySelectorAll('h2,label,button,option,.help,summary,p,span')).map(e=>e.textContent.trim()).join(' | ')}")
        act(g); g.click('#extraRun'); g.wait_for_timeout(300)
        res=g.inner_text('#extraResult')
        bad_form=sorted(set(re.findall(r'[^|]*[\u0600-\u06FF][^|]*',form)))
        bad_res=[l for l in res.split('\n') if FA.search(l)]
        if path=='/number-to-words/': bad_res=[l for l in bad_res if not l.startswith(('In Persian','\u2066In Persian'))]
        ok=not bad_form and not bad_res and g.evaluate("()=>document.documentElement.lang")=='en'
        print(('PASS ' if ok else 'FAIL ')+path, '' if ok else '\n   form: %s\n   result: %s'%([x.strip()[:60] for x in bad_form][:4],bad_res[:3]))
        if not ok: fails.append(path)
        ctx.close()
    br.close()
print('FAILED:',fails if fails else 'none'); sys.exit(1 if fails else 0)
