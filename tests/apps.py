from ui import *
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_PATH'),args=['--no-sandbox'])
 p=start(b,390,840);q=start(b,320,780);errors=[]
 for t in (p,q):t.on('pageerror',lambda e:errors.append(str(e)))
 login(p)
 def save():
  p.click('#save');p.wait_for_selector('#dirty:empty',state='attached')
 def edit():
  p.click('#tabs [data-v=works]');p.locator('[data-act=edit]').first.click()
 p.click('#tabs [data-v=toolkit]');p.click('[data-act=customTool]')
 p.fill('[data-path="software.0.name"]','Custom QA')
 p.set_input_files('[data-upload="software.0.src"]','public/mic.webp')
 p.wait_for_selector('.appitem img',state='attached');save()
 edit();p.click('#workApps summary')
 for k in ['canva','custom:','adobeillustrator','figma','figma']:
  p.click('#workApps details [data-v^="'+k+'"]')
 assert p.locator('#workApps > .appmarks button').count()==3
 p.locator('[data-act=preview]').first.click()
 assert p.locator('#preview .made li').count()==3
 p.keyboard.press('Escape');save()
 p.reload();edit();assert p.locator('#workApps > .appmarks button').count()==3
 q.goto(base+'/works');assert q.locator('.minitools svg').count()==2
 assert q.locator('.minitools img').count()==1
 q.locator('.tile').first.click();q.wait_for_selector('.made')
 assert q.locator('.made li').all_inner_texts()==['Canva','Custom QA','Adobe Illustrator']
 size(q,320)
 p.click('#tabs [data-v=toolkit]');p.check('[data-path="software.0.hidden"]');save()
 q.reload();assert 'Custom QA' not in q.content()
 assert not errors,errors
 print('Work app selection, custom logo, preview, save, card, detail, hidden logo OK')
 b.close()
