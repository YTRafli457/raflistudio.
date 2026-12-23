from ui import base, size, start, sync_playwright
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_PATH'),args=['--no-sandbox'])
 for w,h in [(1330,820),(390,844),(320,620)]:
  p=start(b,w,h)
  errors=[]
  p.on('pageerror',lambda error:errors.append(str(error)))
  p.goto(base)
  p.wait_for_function("document.querySelector('.signal path').getAttribute('d').includes('C')")
  p.evaluate("document.fonts.ready")
  p.wait_for_timeout(950)
  path=p.locator('.signal path')
  def state():
   d=path.get_attribute('d')
   assert d.count('M')==5 and d.count('C')==5 and 'NaN' not in d
   return d
  def moving(expected):
   before=state()
   p.wait_for_timeout(300)
   assert (state()!=before)==expected,(w,expected)
  def text_position():
   return p.eval_on_selector('.eyebrow',"""e=>{let r=document.createRange();r.selectNode(e.lastChild);
     let {x,y}=r.getBoundingClientRect();return [x,y]}""")
  assert p.locator('.signal *').count()==1
  assert p.locator('.signal').bounding_box()['width']==22
  xy=text_position()
  moving(True)
  p.wait_for_timeout(1300)
  assert xy==text_position()
  size(p,w)
  p.locator('#motion').evaluate("e=>e.click()")
  p.wait_for_timeout(100)
  moving(False)
  p.locator('#motion').evaluate("e=>e.click()")
  moving(True)
  p.click('#mode')
  assert p.locator('html').get_attribute('data-theme')=='light'
  assert p.eval_on_selector('.signal','el=>getComputedStyle(el).stroke')=='rgb(57, 116, 9)'
  moving(True)
  p.evaluate('window.scrollTo({top:document.documentElement.scrollHeight,behavior:"instant"})')
  p.wait_for_timeout(570)
  moving(False)
  p.evaluate('window.scrollTo({top:0,behavior:"instant"})')
  p.wait_for_timeout(350)
  moving(True)
  p.emulate_media(reduced_motion='reduce')
  p.wait_for_timeout(100)
  moving(False)
  assert not errors,errors
  print(w,'signal, position, pause, theme, scroll, reduced motion OK')
  p.close()
 b.close()
