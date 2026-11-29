import os
import threading, http.server, socketserver, collections
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**k): super().__init__(*a,directory=os.getcwd(),**k)
    def log_message(self,*a): pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.TCPServer(('127.0.0.1',8813),Q)
threading.Thread(target=srv.serve_forever,daemon=True).start()
JS="""()=>{
 const parse=s=>{const m=s.match(/rgba?\\(([^)]+)\\)/);if(!m)return null;const p=m[1].split(',').map(x=>parseFloat(x));return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}};
 const lum=c=>{const f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b)};
 const blend=(top,bot)=>({r:top.r*top.a+bot.r*(1-top.a),g:top.g*top.a+bot.g*(1-top.a),b:top.b*top.a+bot.b*(1-top.a),a:1});
 const bgOf=e=>{let layers=[];let n=e;while(n&&n.nodeType===1){const c=parse(getComputedStyle(n).backgroundColor);if(c&&c.a>0){layers.push(c);if(c.a>=1)break}n=n.parentElement}
   let base={r:255,g:255,b:255,a:1}; if(document.body.classList.contains('dark'))base={r:10,g:15,b:30,a:1};
   let col=base; for(let i=layers.length-1;i>=0;i--)col=blend(layers[i],col);return col};
 const out=[];
 for(const e of document.querySelectorAll('body *')){
  if(['SCRIPT','STYLE'].includes(e.tagName))continue;
  const cs=getComputedStyle(e); if(cs.display==='none'||cs.visibility==='hidden'||e.closest('[hidden]'))continue;
  let own='';for(const n of e.childNodes)if(n.nodeType===3)own+=n.textContent.trim(); if(!own)continue;
  const r=e.getBoundingClientRect(); if(r.width<2||r.height<2)continue;
  if(e.closest('.hero')&&!e.closest('.hero-button'))continue; // white-on-gradient checked separately
  const fg=parse(cs.color); if(!fg)continue; const bg=bgOf(e); const f=fg.a<1?blend(fg,bg):fg;
  const L1=lum(f),L2=lum(bg),ratio=(Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05);
  const big=parseFloat(cs.fontSize)>=18.66||(parseFloat(cs.fontSize)>=14&&parseInt(cs.fontWeight)>=700);
  if(ratio<(big?3:4.5))out.push({sel:e.tagName.toLowerCase()+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\\s+/)[0]:''),text:own.slice(0,22),ratio:Math.round(ratio*100)/100,fs:cs.fontSize});
 }
 return out}"""
pages=['/','/gcd-lcm/','/calculator/','/prime-factorization/','/percentage/','/number-base-converter/']
agg=collections.OrderedDict()
with sync_playwright() as p:
    br=p.chromium.launch()
    for dark in (0,1):
        for path in pages:
            pg=br.new_page(viewport={'width':1100,'height':900}); pg.goto('http://127.0.0.1:8813'+path); pg.wait_for_timeout(600)
            if dark: pg.click('#themeButton'); pg.wait_for_timeout(150)
            for it in pg.evaluate(JS):
                k=(it['sel'],'dark' if dark else 'light'); a=agg.setdefault(k,{'n':0,'ex':it}); a['n']+=1
            pg.close()
    br.close()
print('low-contrast groups:',len(agg))
for k,a in sorted(agg.items(),key=lambda kv:kv[1]['ex']['ratio'])[:20]: print(a['n'],k,a['ex']['text'],'ratio',a['ex']['ratio'],a['ex']['fs'])
srv.shutdown()
