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
 p.add_init_script("window.open=url=>window.testURL=url")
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
  assert not p.evaluate('window.testURL')
  p.fill('#brief','Halo & #foto? 🎙️');p.fill('#reply','a+b@example.org');p.click('[data-wa]')
  u=urlsplit(p.evaluate('window.testURL'))
  assert u.hostname=='wa.me' and u.path=='/620000000000'
  assert 'Halo & #foto? 🎙️' in parse_qs(u.query)['text'][0]
  assert 'a+b@example.org' in parse_qs(u.query)['text'][0]
  assert p.locator('[data-email]').get_attribute('data-email')=='hello@example.org'
  p.click('#mode')
  print(w,'OK')
 b.close()
