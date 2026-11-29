import os
import threading, http.server, socketserver, collections, re
from playwright.sync_api import sync_playwright
exec(open('audit.py',encoding='utf-8').read().split("pages=[")[0].split("srv=")[0])  # imports only
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**k): super().__init__(*a,directory=os.getcwd(),**k)
    def log_message(self,*a): pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.TCPServer(('127.0.0.1',8812),Q)
threading.Thread(target=srv.serve_forever,daemon=True).start()
B='http://127.0.0.1:8812'
JS=re.search(r'JS="""(.*?)"""',open('audit.py',encoding='utf-8').read(),re.S).group(1)
def f(pg,pairs,btn):
    for s,v in pairs: pg.fill(s,v)
    pg.click(btn)
ACTIONS={
 '/prime-factorization/':lambda pg:f(pg,[('#factorNumber','360')],'#factorization .action-button'),
 '/sieve-of-eratosthenes/':lambda pg:f(pg,[('#sieveLimit','100')],'#sieve .action-button'),
 '/gcd-lcm/':lambda pg:f(pg,[('#num1','48'),('#num2','180')],'#gcd .action-button'),
 '/prime-checker/':lambda pg:f(pg,[('#primeNumber','97')],'#prime .action-button'),
 '/fractions/':lambda pg:f(pg,[('#fraction-num1','3'),('#fraction-den1','4'),('#fraction-num2','5'),('#fraction-den2','6')],'#fractions .action-button'),
 '/sequence-calculator/':lambda pg:f(pg,[('#seqStart','1'),('#seqEnd','12'),('#seqStep','1')],'#sequence-calculator .action-button'),
 '/calculator/':lambda pg:(pg.fill('#calculatorDisplay','(12+3)÷2×7'),pg.press('#calculatorDisplay','Enter')),
 '/percentage/':lambda pg:f(pg,[('#exA','150'),('#exB','20')],'#extraRun'),
 '/average/':lambda pg:f(pg,[('#exA','12، 15، 18، 21، 30')],'#extraRun'),
 '/linear-equation/':lambda pg:f(pg,[('#exA','2'),('#exB','4'),('#exC','10')],'#extraRun'),
 '/quadratic-equation/':lambda pg:f(pg,[('#exA','2'),('#exB','3'),('#exC','-2')],'#extraRun'),
 '/number-base-converter/':lambda pg:f(pg,[('#exA','123456789')],'#extraRun'),
 '/line-equation/':lambda pg:f(pg,[('#lx1','1'),('#ly1','2'),('#lx2','3'),('#ly2','6')],'#extraRun'),
 '/simplify-fraction/':lambda pg:f(pg,[('#sn','18'),('#sd','24')],'#extraRun'),
 '/area-perimeter/':lambda pg:(pg.select_option('#exShape','trapezoid'),[pg.fill('#g_'+k,v) for k,v in dict(a='10',b='6',h='4',c='5',d='5').items()],pg.click('#extraRun')),
 '/permutation-combination/':lambda pg:f(pg,[('#cn','100'),('#cr','50')],'#extraRun'),
 '/rule-of-three/':lambda pg:f(pg,[('#ra','3'),('#rb','45'),('#rc','5')],'#extraRun'),
 '/linear-system/':lambda pg:f(pg,[('#sya1','2'),('#syb1','3'),('#syc1','7'),('#sya2','4'),('#syb2','-1'),('#syc2','1')],'#extraRun'),
}
agg=collections.OrderedDict(); over=[]
with sync_playwright() as p:
    br=p.chromium.launch()
    for w in (1280,390):
        for dark in (0,1):
            for path,act in ACTIONS.items():
                pg=br.new_page(viewport={'width':w,'height':900}); errs=[]
                pg.on('pageerror',lambda e: errs.append(str(e)))
                pg.goto(B+path); pg.wait_for_timeout(450)
                if dark: pg.click('#themeButton'); pg.wait_for_timeout(100)
                act(pg); pg.wait_for_timeout(350)
                if errs: over.append((path,w,dark,'JS',errs[:1]))
                d=pg.evaluate("()=>document.documentElement.scrollWidth-document.documentElement.clientWidth")
                if d>0: over.append((path,w,dark,'h-overflow',d))
                for it in pg.evaluate(JS):
                    k=(it['sel'],it['why']); a=agg.setdefault(k,{'n':0,'ex':it,'where':set()}); a['n']+=1; a['where'].add('%s@%d%s'%(path,w,'d' if dark else 'l'))
                pg.close()
    br.close()
print('after-result offenders:',len(agg))
for k,a in sorted(agg.items(),key=lambda kv:-kv[1]['n'])[:25]: print(a['n'],k,a['ex']['text'],a['ex']['box'],'th=',a['ex']['text_h'],sorted(a['where'])[:2])
print('overflow/js issues:',over[:12])
srv.shutdown()
