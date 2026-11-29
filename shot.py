import os
import sys, threading, http.server, socketserver
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**k): super().__init__(*a,directory=os.getcwd(),**k)
    def log_message(self,*a): pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.TCPServer(('127.0.0.1',8780),Q)
threading.Thread(target=srv.serve_forever,daemon=True).start()
B='http://127.0.0.1:8780'
jobs=[a.split('=',1) for a in sys.argv[1:]]  # name=path|width|dark
with sync_playwright() as p:
    br=p.chromium.launch()
    for name,spec in jobs:
        path,w,dark=spec.split('|')
        pg=br.new_page(viewport={'width':int(w),'height':900})
        errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)))
        pg.goto(B+path); pg.wait_for_timeout(1200)
        if dark=='1':
            pg.click('#themeButton'); pg.wait_for_timeout(400)
        print(name,'font loaded:',pg.evaluate("document.fonts.check('16px Vazirmatn')"),'| errors:',errs)
        pg.screenshot(path='/tmp/%s.png'%name)
        pg.close()
    br.close()
srv.shutdown()
