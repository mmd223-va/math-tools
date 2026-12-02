# -*- coding: utf-8 -*-
# Static checks of the built site: links, two-way article<->tool links, sitemap, SEO uniqueness, JSON-LD, weight.
import os,re,sys,json,gzip,glob,html,collections
os.chdir(os.path.dirname(os.path.abspath(__file__)))
pages=[p for p in glob.glob('**/index.html',recursive=True) if not p.startswith('source/')]
fails=[]; warns=[]
def fail(m): fails.append(m); print('FAIL',m)
def exists(path):
    path=path.split('#')[0].split('?')[0]
    if path.endswith('/'): return os.path.exists(path.lstrip('/')+'index.html') if path!='/' else True
    return os.path.exists(path.lstrip('/'))
titles=collections.defaultdict(list); descs=collections.defaultdict(list); missing_assets=set()
for p in pages:
    s=open(p,encoding='utf-8').read()
    for m in re.finditer(r'(?:href|src)="(/[^"]*)"',s):
        u=m.group(1)
        if u.startswith('//'): continue
        if not exists(u):
            if u=='/favicon.png': missing_assets.add(u)
            else: fail('%s -> broken link %s'%(p,u))
    t=re.search(r'<title>(.*?)</title>',s,re.S); titles[html.unescape(t.group(1))].append(p)
    d=re.search(r'<meta name="description" content="([^"]*)"',s); descs[html.unescape(d.group(1))].append(p) if d else fail(p+' no description')
    if not re.search(r'<link rel="canonical" href="https://math-tools.ir/[^"]*">',s): fail(p+' no canonical')
    for j in re.findall(r'<script type="application/ld\+json">(.*?)</script>',s,re.S):
        try: json.loads(j)
        except Exception as e: fail(p+' bad JSON-LD: %s'%e)
    if 'seo-learning' in s or 'راهنمای کوتاه ابزارهای ریاضی' in s: fail(p+' still has the short guide section')
    if p!='index.html' and 'manifest.webmanifest' not in s: fail(p+' missing manifest link')
for k,v in titles.items():
    if len(v)>1: fail('duplicate title %r in %s'%(k,v))
for k,v in descs.items():
    if len(v)>1: fail('duplicate description in %s'%v)
# two-way links tool <-> article
arts={os.path.basename(os.path.dirname(p)):open(p,encoding='utf-8').read() for p in pages if p.startswith('articles/') and p!='articles/index.html'}
tools={os.path.basename(os.path.dirname(p)):open(p,encoding='utf-8').read() for p in pages if '/' in p and not p.startswith(('articles/','whats-new/'))}
cnt=0
for a,s in arts.items():
    for tl in set(re.findall(r'<div class="ar-cta">(.*?)</div>',s,re.S) and re.findall(r'href="/([a-z0-9-]+)/"',re.search(r'<div class="ar-cta">(.*?)</div>',s,re.S).group(1))):
        if tl not in tools: fail('article %s links to unknown tool %s'%(a,tl)); continue
        if '/articles/%s/'%a not in tools[tl]: fail('tool %s does not link back to article %s'%(tl,a))
        cnt+=1
print('article->tool links with a link back:',cnt,'| articles:',len(arts),'| tools:',len(tools))
orph=[t for t in tools if '/articles/' not in tools[t]]
print('tools without an article (fine, not required):',len(orph))
# sitemap
sm=open('sitemap.xml',encoding='utf-8').read(); locs=re.findall(r'<loc>https://math-tools.ir(/[^<]*)</loc>',sm)
for l in locs:
    if not exists(l): fail('sitemap url missing file '+l)
for p in pages:
    u='/'+p[:-len('index.html')]
    if u not in locs: fail('page not in sitemap '+u)
print('sitemap urls:',len(locs),'pages:',len(pages))
# weight
h=open('index.html','rb').read(); print('home html: %d bytes, gzip %d'%(len(h),len(gzip.compress(h))))
tot=sum(os.path.getsize(f) for f in glob.glob('assets/*.js')+glob.glob('assets/*.css'))
print('assets js+css total: %d bytes (gzip ~%d)'%(tot,sum(len(gzip.compress(open(f,'rb').read())) for f in glob.glob('assets/*.js')+glob.glob('assets/*.css'))))
sw=open('sw.js',encoding='utf-8').read()
pre=json.loads(re.search(r'const PRECACHE = (\[.*?\]);',sw,re.S).group(1))
for u in pre:
    if not exists(u): fail('service worker precache entry missing: '+u)
print('service worker precache entries:',len(pre))
if missing_assets: print('NOTE: referenced but not in the project:',sorted(missing_assets))
print('FAILED:',len(fails)); sys.exit(1 if fails else 0)
