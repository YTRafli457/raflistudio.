from ui import *
import os
from urllib.parse import parse_qs,urlsplit
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_PATH'),args=['--no-sandbox'])
 p=start(b)
 login(p);p.click('[data-v=settings]')
 if os.environ.get('STUDIO_INITIAL_CONTACT_EMAIL'):
  assert p.input_value('[data-path=email]')==os.environ['STUDIO_INITIAL_CONTACT_EMAIL']
 for key,val in [('whatsapp','620000000000'),('email','hello@example.org')]:
  p.fill('[data-path='+key+']',val)
 p.click('#save');p.wait_for_selector('#dirty:empty',state='attached')
 p.add_init_script("window.open=()=>null")
 urls=[]
 def capture(route):
  urls.append(route.request.url)
  route.fulfill(status=204)
 p.route('https://wa.me/**',capture)
 p.route('https://web.whatsapp.com/**',capture)
 p.emulate_media(reduced_motion='reduce')
 for w,path in [(390,'/'),(320,'/about'),(1366,'/works')]:
  p.set_viewport_size(dict(width=w,height=900))
  p.goto(base+path+'#kontak')
  p.wait_for_selector('#letter:not([hidden])')
  p.evaluate("document.fonts.ready")
  p.locator('.inquiry').screenshot(path='../contact'+str(w)+'.png')
  size(p,w)
  assert p.locator('#reply').get_attribute('placeholder')=='jmk48group@example.com'
  assert p.locator('#reply').input_value()==''
  p.fill('#sender','Rafli & Co');p.fill('#brief','  ');p.click('[data-wa]')
  assert not urls
  p.fill('#brief','Halo & #foto? 🎙️');p.fill('#reply','a+b@example.org');p.click('[data-wa]')
  p.wait_for_timeout(150)
  u=urlsplit(urls.pop())
  assert u.hostname=='wa.me' and u.path=='/620000000000'
  assert 'Halo & #foto? 🎙️' in parse_qs(u.query)['text'][0]
  assert 'a+b@example.org' in parse_qs(u.query)['text'][0]
  assert p.locator('[data-email]').get_attribute('data-email')=='hello@example.org'
  if w>740:
   p.click('[data-web]');p.wait_for_timeout(150)
   web=urlsplit(urls.pop())
   assert web.hostname=='web.whatsapp.com' and parse_qs(web.query)['phone']==['620000000000']
   assert parse_qs(web.query)['text']==parse_qs(u.query)['text']
  p.click('#mode')
  print(w,'OK')
 b.close()
