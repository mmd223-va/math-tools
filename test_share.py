# -*- coding: utf-8 -*-
# Round-trip test of the share link on every tool + hostile-input tests.
import os, threading, http.server, socketserver, sys, urllib.parse
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**k): super().__init__(*a,directory=os.getcwd(),**k)
    def log_message(self,*a): pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.TCPServer(('127.0.0.1',8768),Q)
threading.Thread(target=srv.serve_forever,daemon=True).start()
B='http://127.0.0.1:8768'
def F(pg,pairs,btn='#extraRun'):
    for s,v in pairs: pg.fill(s,v)
    pg.click(btn)
A={
 '/prime-factorization/':lambda pg:F(pg,[('#factorNumber','360')],'#factorization .action-button'),
 '/sieve-of-eratosthenes/':lambda pg:F(pg,[('#sieveLimit','100')],'#sieve .action-button'),
 '/gcd-lcm/':lambda pg:F(pg,[('#num1','48'),('#num2','180')],'#gcd .action-button'),
 '/prime-checker/':lambda pg:F(pg,[('#primeNumber','97')],'#prime .action-button'),
 '/fractions/':lambda pg:F(pg,[('#fraction-num1','3'),('#fraction-den1','4'),('#fraction-num2','5'),('#fraction-den2','6')],'#fractions .action-button'),
 '/sequence-calculator/':lambda pg:F(pg,[('#seqStart','1'),('#seqEnd','12'),('#seqStep','1')],'#sequence-calculator .action-button'),
 '/calculator/':lambda pg:(pg.fill('#calculatorDisplay','(12+3)÷2×7'),pg.click('.calc-equals')),
 '/percentage/':lambda pg:F(pg,[('#exA','150'),('#exB','20')]),
 '/average/':lambda pg:F(pg,[('#exA','12، 15، 18، 21، 30')]),
 '/linear-equation/':lambda pg:F(pg,[('#exA','2'),('#exB','4'),('#exC','10')]),
 '/quadratic-equation/':lambda pg:F(pg,[('#exA','2'),('#exB','3'),('#exC','-2')]),
 '/number-base-converter/':lambda pg:F(pg,[('#exA','123456789')]),
 '/line-equation/':lambda pg:F(pg,[('#lx1','1'),('#ly1','2'),('#lx2','3'),('#ly2','6')]),
 '/simplify-fraction/':lambda pg:F(pg,[('#sn','18'),('#sd','24')]),
 '/area-perimeter/':lambda pg:(pg.select_option('#exShape','trapezoid'),[pg.fill('#g_'+k,v) for k,v in dict(a='10',b='6',h='4',c='5',d='5').items()],pg.click('#extraRun')),
 '/permutation-combination/':lambda pg:F(pg,[('#cn','10'),('#cr','3')]),
 '/rule-of-three/':lambda pg:F(pg,[('#ra','3'),('#rb','45'),('#rc','5')]),
 '/linear-system/':lambda pg:F(pg,[('#sya1','2'),('#syb1','3'),('#syc1','7'),('#sya2','4'),('#syb2','-1'),('#syc2','1')]),
 '/gpa-calculator/':lambda pg:F(pg,[('#gp_text','18 3\n15 2\n16 3')]),
 '/unit-converter/':lambda pg:(pg.select_option('#uc','mass'),pg.fill('#uv','5'),pg.select_option('#uf','kg'),pg.select_option('#ut','lb'),pg.click('#extraRun')),
 '/statistics-calculator/':lambda pg:F(pg,[('#st_text','2 4 4 4 5 5 7 9')]),
 '/volume-calculator/':lambda pg:(pg.select_option('#vShape','cone'),pg.fill('#v_r','3'),pg.fill('#v_h','4'),pg.click('#extraRun')),
 '/trigonometry-calculator/':lambda pg:(pg.select_option('#tg_unit','rad'),pg.fill('#tg_x','pi/6'),pg.click('#extraRun')),
 '/matrix-calculator/':lambda pg:(pg.select_option('#mx_op','mul'),pg.fill('#mx_a','1 2\n3 4'),pg.fill('#mx_b','5 6\n7 8'),pg.click('#extraRun')),
 '/arithmetic-geometric-sequence/':lambda pg:(pg.select_option('#sq_kind','geom'),pg.fill('#sq_a','2'),pg.fill('#sq_r','3'),pg.fill('#sq_n','5'),pg.click('#extraRun')),
 '/number-to-words/':lambda pg:(pg.select_option('#nw_unit','toman'),pg.fill('#nw_x','2500000'),pg.click('#extraRun')),
 '/function-grapher/':lambda pg:(pg.select_option('#gr_mode','quad'),pg.fill('#gr_a','1'),pg.fill('#gr_b','-5'),pg.fill('#gr_c','6'),pg.click('#extraRun')),
}
RES="""()=>Array.from(document.querySelectorAll('main .page.active .result, main .page.active [id$="Result"], main .page.active [id$="-result"]')).filter(e=>!e.hidden&&e.textContent.trim()).map(e=>e.innerText.replace(/[\\u2066-\\u2069]/g,'').trim()).join('||')"""
fails=[]
with sync_playwright() as p:
    br=p.chromium.launch()
    ctx=br.new_context(viewport={'width':420,'height':900},permissions=['clipboard-read','clipboard-write'])
    for path,act in A.items():
        pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        pg.goto(B+path); pg.wait_for_timeout(450); act(pg); pg.wait_for_timeout(400)
        res1=pg.evaluate(RES); url=pg.evaluate("()=>window.mathToolsShare.url()")
        vis=pg.locator('.share-bar').is_visible() if pg.locator('.share-bar').count() else False
        # use the real buttons too
        copied=None; copy_hidden=False
        if vis:
            copy_hidden=pg.locator('.share-btn[data-act="copy"]').is_hidden()
            if not copy_hidden:
                pg.click('.share-btn[data-act="copy"]'); pg.wait_for_timeout(120); copied=pg.evaluate("()=>navigator.clipboard.readText()")
            pg.click('.share-btn[data-act="link"]'); pg.wait_for_timeout(120); linkclip=pg.evaluate("()=>navigator.clipboard.readText()")
            if copy_hidden: print('   (tool has its own copy button -> ours hidden; copied text check skipped)')
        pg2=ctx.new_page(); errs2=[]; pg2.on('pageerror',lambda e: errs2.append(str(e)))
        pg2.goto(url); pg2.wait_for_timeout(900); res2=pg2.evaluate(RES)
        ok = bool(res1) and res1==res2 and vis and (copy_hidden or (copied is not None and copied.strip()==res1.replace('||','\n\n'))) and linkclip==url and not errs and not errs2
        print(('PASS ' if ok else 'FAIL ')+path+('' if ok else ' | vis=%s same=%s copy_ok=%s link_ok=%s errs=%s %s\n   r1=%r\n   r2=%r'%(vis,res1==res2,copy_hidden or (copied is not None and copied.strip()==res1.replace('||','\n\n')),vis and linkclip==url,errs,errs2,res1[:90],res2[:90])))
        if not ok: fails.append(path)
        pg.close(); pg2.close()
    # ---- hostile inputs
    bad=[
      '{"v":{"__proto__":"x","constructor":"y"}}',
      '{"v":{"factorNumber":"<img src=x onerror=window.__pwn=1>"}}',
      '{"v":{"a\\"><script>window.__pwn=1</script>":"1"}}',
      '{"v":["a","b"]}','[1,2,3]','null','not json at all','{"v":{"factorNumber":"' + 'A'*5000 + '"}}',
      '{"v":{"factorNumber":{"x":1}},"b":9999}',
    ]
    for payload in bad:
        pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('dialog',lambda d: (errs.append('DIALOG'),d.dismiss()))
        pg.goto(B+'/prime-factorization/?s='+urllib.parse.quote(payload)); pg.wait_for_timeout(700)
        pwn=pg.evaluate("()=>window.__pwn===1"); imgs=pg.evaluate("()=>document.querySelectorAll('img[src=x],script:not([src])').length>=0 && document.querySelectorAll('img[src=x]').length")
        ok=(not pwn) and imgs==0 and not errs
        print(('PASS ' if ok else 'FAIL ')+'hostile payload %r'%payload[:50], '' if ok else '| %s'%errs)
        if not ok: fails.append('hostile:'+payload[:30])
        pg.close()
    # a hostile value in a numeric tool is shown as plain text / rejected by the tool itself
    pg=ctx.new_page(); pg.goto(B+'/percentage/?s='+urllib.parse.quote('{"v":{"exA":"<b>x</b>","exB":"20"},"b":0}')); pg.wait_for_timeout(700)
    print('percentage with html value ->', repr(pg.evaluate(RES)[:80]), '| bold elements in result:', pg.evaluate("()=>document.querySelectorAll('#extraResult b').length"))
    # share bar hidden on home and before any result
    pg=ctx.new_page(); pg.goto(B+'/'); pg.wait_for_timeout(400); print('home share bar visible:',pg.locator('.share-bar').count() and pg.locator('.share-bar').is_visible())
    pg=ctx.new_page(); pg.goto(B+'/gcd-lcm/'); pg.wait_for_timeout(400); print('bar before result visible:',pg.locator('.share-bar').count() and pg.locator('.share-bar').is_visible())
    br.close()
print('FAILED:',fails if fails else 'none'); sys.exit(1 if fails else 0)
