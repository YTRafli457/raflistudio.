from ui import *
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_PATH'),args=['--no-sandbox'])
 p=start(b)
 assert p.request.get(base+'/api/library?usage=1',headers={'x-rafli':'admin'}).status==403
 login(p)
 p.wait_for_selector('#usage .warning')
 assert p.locator('#usage progress').count()==2
 assert 'Sisa 4 kredit' in p.inner_text('#usage')
 assert '84%' in p.inner_text('#usage')
 for w in (1366,390,320):
  p.set_viewport_size(dict(width=w,height=940));size(p,w)
  p.locator('.storage').screenshot(path='../quota'+str(w)+'.png')
 p.route('**/api/library?usage=1&refresh=1',lambda r:r.fulfill(json={'at':1,'cloud':None,'blob':{'used':960000000,'limit':1000000000}}))
 p.click('#refreshUsage');p.wait_for_selector('.quota.critical')
 assert 'Sisa 40 MB' in p.inner_text('#usage') and 'Data belum tersedia' in p.inner_text('#usage')
 print('Private access, warning, refresh, partial data and mobile OK')
 b.close()
