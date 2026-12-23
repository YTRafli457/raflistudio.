from ui import *
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_PATH'),args=['--no-sandbox'])
 p=start(b,320,790);q=start(b)
 errors=[]
 for t in [p,q]:t.on('pageerror',lambda err:errors.append(str(err)))
 login(p)
 def order():
  p.click('#tabs [data-v=order]');size(p,320);assert p.locator('.orderList li').count()==8
 def save():
  p.click('#save');p.wait_for_selector('#dirty:empty',state='attached')
 order()
 p.click('[data-act=raise][data-v=social]')
 p.click('[data-act=shiftDown][data-v=social]')
 p.click('[data-act=shiftUp][data-v=social]')
 p.click('[data-act=raise][data-v=contact]')
 save();p.reload();order()
 assert 'Kontak' in p.locator('.orderList li').first.inner_text()
 q.goto(base);q.wait_for_timeout(900)
 assert q.eval_on_selector('#main','el=>el.firstElementChild.id')=='kontak'
 assert q.locator('.socials').count()==1
 q.evaluate("scrollTo({top:document.querySelector('.scene').getBoundingClientRect().top-document.querySelector('header').offsetHeight,behavior:'instant'})")
 q.wait_for_timeout(650)
 assert q.locator('.words').is_visible()
 q.click('#nav a[href="#kontak"]');q.wait_for_timeout(1200)
 assert q.locator('#kontak').bounding_box()['y']<150
 p.click('[data-act=defaultOrder]');save();q.reload()
 assert q.eval_on_selector('#main','el=>el.firstElementChild.className')=='scene'
 assert not errors,errors
 print('Reorder, reload, hero position, contact navigation and reset OK')
 b.close()
