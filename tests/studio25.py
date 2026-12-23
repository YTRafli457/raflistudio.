from ui import *
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_PATH'),args=['--no-sandbox'])
 p=start(b,390,850)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 login(p)
 def tab(k):p.click('#tabs [data-v="'+k+'"]')
 def save():
  p.click('#save');p.wait_for_selector('#dirty:empty',state='attached')
 pub=start(b,390,850)
 pub.goto(base)
 assert not pub.locator('.availability,#testimoni').count()
 tab('settings');p.select_option('[data-path=availability]','open');save()
 tab('reviews');p.click('[data-act=review]')
 p.fill('[data-path="testimonials.0.name"]','QA')
 p.fill('[data-path="testimonials.0.quote"]','TEST_ONLY <strong> &')
 save();pub.reload()
 assert 'Terbuka' in pub.inner_text('.words .availability')
 assert 'TEST_ONLY' not in pub.content() and 'TEST_ONLY' not in pub.request.get(base+'/api/site').text()
 p.check('[data-path="testimonials.0.published"]');save()
 pub.reload();assert pub.inner_text('blockquote')=='TEST_ONLY <strong> &'
 assert pub.locator('blockquote strong').count()==0
 size(pub,390)
 p.reload();tab('reviews');assert p.is_checked('[data-path="testimonials.0.published"]')
 p.uncheck('[data-path="testimonials.0.published"]');save();pub.reload()
 assert not pub.locator('#testimoni').count()
 for w,path in [(320,'/tidak-ada'),(1280,'/works/missing')]:
  pub.set_viewport_size(dict(width=w,height=800))
  assert pub.goto(base+path).status==404
  pub.click('#mode');size(pub,w)
  pub.screenshot(path='../lost'+str(w)+'.png')
  assert pub.locator('main a[href="/"]').count()
 assert not errors,errors
 print('Availability, draft privacy, publishing, escaping, persistence, unpublish and both 404s OK')
 b.close()
