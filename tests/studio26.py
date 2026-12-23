from ui import *
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_PATH'),args=['--no-sandbox'])
 p=start(b,390,845); pub=start(b,390,845)
 errs=[]
 for t in [p,pub]:t.on('pageerror',lambda e:errs.append(str(e)))
 pub.goto(base);pub.wait_for_timeout(300);assert pub.locator('#intro').is_visible()
 pub.wait_for_timeout(1050);assert not pub.locator('#intro').is_visible()
 pub.reload();assert not pub.locator('#intro').is_visible()
 assert pub.request.get(base+'/api/visits').status==403
 login(p);p.wait_for_selector('.week')
 assert p.locator('#visits strong').first.inner_text()=='1',p.inner_text('#visits')
 assert '2 tampilan' in p.inner_text('#visits')
 p.click('[data-v=extras]')
 def save():
  p.click('#save');p.wait_for_selector('#dirty:empty',state='attached')
 def pick(path):
  p.click('[data-act="pick"][data-v="'+path+'"]')
  p.locator('#picker [data-act=reuse]').first.click()
 for i in range(2):
  p.click('[data-act=demo]');p.fill('[data-path="demos.0.title"]','QA '+str(i));pick('demos.0.audio')
  if i:p.check('[data-path="demos.0.live"]')
 pick('egg.audio');p.fill('[data-path=bioEn]','Custom English bio')
 save();pub.reload();assert 'QA 0' not in pub.content()
 p.check('[data-path="demos.1.live"]');save()
 pub.reload()
 pub.click('#demo .play:visible');pub.wait_for_function("!document.querySelector('#demo audio').paused")
 pub.click('[data-take="1"]')
 assert pub.evaluate("document.querySelector('#demo audio').paused")
 pub.click('.language');pub.wait_for_selector('html[lang=en]')
 assert pub.inner_text('#bio')=='Custom English bio'
 pub.locator('.logo').click(click_count=5)
 pub.wait_for_selector('#egg[open]');pub.keyboard.press('Escape')
 pub.wait_for_function("document.querySelector('#egg audio').paused")
 for w in [320,390,768,1366]:
  pub.set_viewport_size(dict(width=w,height=850))
  pub.goto(base+'/works');pub.wait_for_selector('html[lang=en]');size(pub,w)
  assert pub.locator('#q').get_attribute('placeholder').startswith('Search')
  pub.goto(base);pub.wait_for_selector('html[lang=en]');size(pub,w)
  pub.wait_for_timeout(1000);pub.screenshot(path='../english'+str(w)+'.png')
 pub.click('.language');pub.wait_for_selector('html[lang=id]')
 assert not errs,errs
 print('Intro, counts, privacy, demo, language, egg OK')
 b.close()
