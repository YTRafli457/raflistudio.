from ui import *
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_PATH'),args=['--no-sandbox'])
 p=start(b,390,850);pub=start(b,1366,800)
 errs=[]
 for page in [p,pub]:page.on('pageerror',lambda e:errs.append(str(e)))
 login(p);p.click('#tabs [data-v=toolkit]')
 assert p.locator('.appmarks button').count()>=36
 for key in ['canva','figma','adobeaudition','adobephotoshop']:
  p.click('[data-v='+key+']')
 p.click('[data-act=customTool]')
 p.fill('[data-path="software.4.name"]','Test Logo')
 p.set_input_files('[data-upload="software.4.src"]','public/mic.webp')
 p.wait_for_selector('.appitem img',state='attached')
 p.check('[data-path="software.1.hidden"]')
 p.click('#save');p.wait_for_selector('#dirty:empty',state='attached')
 p.reload();p.click('#tabs [data-v=toolkit]');assert p.locator('.appitem').count()==5
 for w in [320,390,768,1366]:
  pub.set_viewport_size(dict(width=w,height=800));pub.goto(base+'/about')
  pub.wait_for_selector('.toolbelt');size(pub,w)
  assert pub.locator('.toolbelt svg').count()==3 and 'Figma' not in pub.inner_text('.toolbelt')
  assert pub.locator('.toolbelt img').count()==1
  assert pub.eval_on_selector('.bar','b=>b.scrollWidth<=b.clientWidth+1'),w
  pub.locator('#tools').scroll_into_view_if_needed()
  pub.wait_for_timeout(750)
  if w==320 or w==1366:pub.screenshot(path='../tools'+str(w)+'.png')
 pub.goto(base);assert pub.locator('.toolbelt li').count()==4
 assert pub.get_attribute('#sound-fx','aria-pressed')=='false'
 pub.click('#sound-fx');assert pub.get_attribute('#sound-fx','aria-pressed')=='true'
 pub.goto(base+'/works')
 pub.wait_for_timeout(1100)
 assert pub.get_attribute('#sound-fx','aria-pressed')=='true'
 pub.click('#sound-fx')
 tile=pub.locator('.tile').first
 tile.hover(position=dict(x=35,y=80))
 pub.wait_for_selector('.tilted');assert pub.locator('#mouse-light.on').count()==1
 p.click('#tabs [data-v=settings]')
 toggle=p.locator('[data-path=cursorGlow]')
 assert toggle.is_checked()
 for enabled in [False,True]:
  toggle.set_checked(enabled);p.click('#save');p.wait_for_selector('#dirty:empty',state='attached')
  p.reload();p.click('#tabs [data-v=settings]');assert toggle.is_checked()==enabled
  pub.reload();pub.wait_for_timeout(1050);tile.hover(position=dict(x=55 if enabled else 70,y=80))
  pub.wait_for_selector('.tilted')
  assert pub.locator('#mouse-light.on').count()==int(enabled)
  assert pub.locator('#read-progress').count()==1
 print('Global cursor switch saved, tilt independent')
 pub.emulate_media(reduced_motion='reduce');pub.wait_for_timeout(180)
 assert pub.locator('.tilted,#mouse-light.on').count()==0
 pub.evaluate("scrollTo({top:document.body.scrollHeight,behavior:'instant'})")
 pub.wait_for_timeout(320)
 assert pub.eval_on_selector('#read-progress','e=>e.getBoundingClientRect().width')>1300
 assert not errs,errs
 print('Tool catalog, custom upload, persistence, visibility, mobile, sound, tilt, cursor, progress OK')
 b.close()
