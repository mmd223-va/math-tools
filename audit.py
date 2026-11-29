import os
import threading, http.server, socketserver, json, sys, collections
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**k): super().__init__(*a,directory=os.getcwd(),**k)
    def log_message(self,*a): pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.TCPServer(('127.0.0.1',8811),Q)
threading.Thread(target=srv.serve_forever,daemon=True).start()
B='http://127.0.0.1:8811'
JS="""()=>{
 const out=[];
 const els=[...document.querySelectorAll('body *')];
 for(const e of els){
   if(['SCRIPT','STYLE','SVG','PATH','svg','path','circle','line','rect','OPTION','HTML','BODY','MAIN'].includes(e.tagName))continue;
   const cs=getComputedStyle(e); if(cs.display==='none'||cs.visibility==='hidden')continue;
   if(e.closest('[hidden]'))continue;
   const r=e.getBoundingClientRect(); if(r.width<2||r.height<2)continue;
   // only elements that directly own text
   let own=''; for(const n of e.childNodes) if(n.nodeType===3) own+=n.textContent.trim();
   if(!own) continue;
   const range=document.createRange(); range.selectNodeContents(e);
   const rects=[...range.getClientRects()].filter(x=>x.width>0&&x.height>0);
   if(!rects.length) continue;
   const t={l:Math.min(...rects.map(x=>x.left)),r:Math.max(...rects.map(x=>x.right)),t:Math.min(...rects.map(x=>x.top)),b:Math.max(...rects.map(x=>x.bottom))};
   const tol=1.5;
   const bad=(t.t<r.top-tol)||(t.b>r.bottom+tol)||(t.l<r.left-tol)||(t.r>r.right+tol);
   // also text clipped by overflow
   const clipped=(cs.overflow!=='visible'||cs.overflowY!=='visible')&&(e.scrollHeight>e.clientHeight+2||e.scrollWidth>e.clientWidth+2);
   if(bad||clipped){
     let sel=e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\\s+/).slice(0,2).join('.'):'');
     out.push({sel,text:own.slice(0,24),box:[Math.round(r.width),Math.round(r.height)],text_h:Math.round(t.b-t.t),why:bad?'text-outside-box':'clipped'});
   }
 }
 return out}"""
pages=['/','/sequence-calculator/','/prime-factorization/','/calculator/','/fractions/','/gcd-lcm/','/prime-checker/','/sieve-of-eratosthenes/','/percentage/','/average/','/linear-equation/','/quadratic-equation/','/number-base-converter/','/line-equation/','/simplify-fraction/','/area-perimeter/','/permutation-combination/','/rule-of-three/','/linear-system/']
agg=collections.OrderedDict()
with sync_playwright() as p:
    br=p.chromium.launch()
    for w in (1280,390):
        for dark in (0,1):
            for path in pages:
                pg=br.new_page(viewport={'width':w,'height':900}); pg.goto(B+path); pg.wait_for_timeout(500)
                if dark: pg.click('#themeButton'); pg.wait_for_timeout(100)
                for it in pg.evaluate(JS):
                    k=(it['sel'],it['why'])
                    a=agg.setdefault(k,{'n':0,'ex':it,'where':set()})
                    a['n']+=1; a['where'].add('%s@%d%s'%(path,w,'d' if dark else 'l'))
                pg.close()
    br.close()
print('distinct offenders:',len(agg))
for k,a in sorted(agg.items(),key=lambda kv:-kv[1]['n'])[:40]:
    print(a['n'],k,a['ex']['text'],a['ex']['box'],'th=',a['ex']['text_h'],'| e.g.',sorted(a['where'])[:2])
srv.shutdown()
