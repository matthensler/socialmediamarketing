"""Submit changed pages (or --all) to IndexNow. Only sends pages listed in the sitemaps."""
import glob,json,os,re,subprocess,sys,urllib.request
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
host=open('CNAME').read().strip()
key=next(f[:-4] for f in glob.glob('*.txt') if re.fullmatch(r'[0-9a-f]{32}\.txt',f))
urls=[u for f in glob.glob('sitemap-*.xml') for u in re.findall('<loc>(.*?)</loc>',open(f).read())]
if '--all' not in sys.argv:
    r=subprocess.run(['git','diff','--name-only','HEAD~1','HEAD'],capture_output=True,text=True)
    if r.returncode==0:
        ch={f'https://{host}/'+f[:-10] for f in r.stdout.split('\n') if f.endswith('index.html')}
        urls=[u for u in urls if u in ch]
if not urls: print('nothing to send');sys.exit()
try: live=urllib.request.urlopen(f'https://{host}/{key}.txt',timeout=20).read().decode().strip()==key
except Exception: live=False
if not live: print('site is not live at',host,'yet, nothing sent');sys.exit()
q=urllib.request.Request('https://api.indexnow.org/indexnow',json.dumps(dict(host=host,key=key,keyLocation=f'https://{host}/{key}.txt',urlList=urls[:10000])).encode(),{'Content-Type':'application/json; charset=utf-8'})
print(len(urls),'pages sent, status',urllib.request.urlopen(q).status)
