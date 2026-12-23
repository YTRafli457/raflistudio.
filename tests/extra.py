from ui import *
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').environ.get('CHROME_PATH'),args=['--no-sandbox'])
 p=start(b);p.goto(base);p.wait_for_timeout(1150)
 p.emulate_media(reduced_motion='reduce');p.wait_for_timeout(200)
 assert p.locator('.scene[data-pinned]').count()==0 and p.evaluate('document.getAnimations().length')==0
 p.emulate_media(reduced_motion='no-preference');p.wait_for_timeout(250)
 assert p.locator('.scene[data-pinned]').count()==1
 p.set_viewport_size({'width':370,'height':838});p.click('#hamburger');p.click('#nav a[href="/about"]');p.wait_for_selector('.profile')
 assert p.evaluate('document.title.includes("About Me")')
 p.click('#hamburger');p.click('a[href="#kontak"]');p.wait_for_timeout(750);p.locator('.social').first.wait_for()
 login(p);p.click('[data-v=hero]');p.wait_for_timeout(1200)
 rect=p.locator('.prop.current').bounding_box()
 x,y=rect['x']+rect['width']/2,rect['y']+rect['height']/2
 p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+15,y+17,steps=6);p.mouse.up()
 assert p.input_value('#rangex')!='38'
 p.click('#save');p.wait_for_selector('#dirty:empty',state='attached')
 held=p.input_value('#rangex')
 p.reload();p.wait_for_selector('#studio:not([hidden])');p.click('[data-v=hero]');assert p.input_value('#rangex')==held
 p.click('[data-v=settings]');p.fill('[data-path=email]','hello@example.org');p.click('#save');p.wait_for_selector('#dirty:empty',state='attached')
 p.context.grant_permissions(['clipboard-read','clipboard-write']);p.goto(base);p.click('#copy');p.wait_for_timeout(450);print(p.inner_text('#copy'));assert p.inner_text('#copy') in ['Email disalin ✓','hello@example.org']
 p.click('#mode');p.reload();assert p.locator('html').get_attribute('data-theme')=='light'
 print('Mobile navigation, contact, reduced motion, drag saved after reload, persistent theme OK')
