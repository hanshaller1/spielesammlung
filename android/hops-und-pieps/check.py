from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,zipfile,mimetypes
apk=zipfile.ZipFile("outputs/hops-und-pieps/HopsUndPieps.apk")
for path in Path("public/hops-und-pieps").iterdir():
 assert apk.read("assets/"+path.name)==path.read_bytes()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 page=b.new_page(viewport=dict(width=400,height=830),device_scale_factor=1,has_touch=True)
 page.on('pageerror',lambda e: print('ERROR',e))
 page.on('console',lambda msg: print(msg.text[:150]))
 page.route('https://appassets.androidplatform.net/**',lambda r:r.fulfill(body=apk.read('assets/'+r.request.url.split('/')[-1]),content_type=mimetypes.guess_type(r.request.url)[0]))
 page.goto('https://appassets.androidplatform.net/index.html')
 page.wait_for_timeout(800)
 page.screenshot(path='work/hops-und-pieps/start.png')
 if len(sys.argv)>1: exec(Path(sys.argv[1]).read_text())
