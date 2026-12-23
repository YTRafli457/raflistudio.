from pathlib import Path
from playwright.sync_api import sync_playwright
import json
base="http://127.0.0.1:4281"
def start(b,w=1366,h=850):
 p=b.new_page(viewport=dict(width=w,height=h))
 p.set_default_timeout(5600);p.on('pageerror',lambda e: print('ERROR',str(e)));p.on('console',lambda m: print('CONSOLE',m.text[:120]) if m.type=='error' else None)
 return p
def login(p):
 p.goto(base+'/admin');p.wait_for_timeout(250);p.fill('#code',Path('tests/testkey').read_text());p.click('#login button');p.wait_for_selector('#studio:not([hidden])')
def size(p,w):
 n=p.evaluate('document.documentElement.scrollWidth');assert n<=w,(p.url,n,w)
if __name__=='__main__':
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=__import__('os').environ.get('CHROME_PATH'),args=['--no-sandbox'])
  for w,h in [(1330,820),(390,844),(320,620),(760,960)]:
   p=start(b,w,h);p.goto(base);p.wait_for_timeout(1340);size(p,w)
   p.screenshot(path=f'../home{w}.png')
   p.click('#motion');p.click('#shape');p.click('#motion')
   p.evaluate('scrollTo({top:500,behavior:"instant"})');p.wait_for_timeout(520);p.screenshot(path=f'../move{w}.png')
   p.click('#mode');p.goto(base+'/works');size(p,w)
   assert p.locator('.tile').count()==1
   p.click('.tile');p.wait_for_selector('.project');size(p,w);p.click('.photo');p.keyboard.press('Escape')
   p.goto(base+'/about');size(p,w);assert p.locator('.social').count()==2
   login(p);p.screenshot(path=f'../dash{w}.png')
   for tab in ['home','settings','works','cats','about','social','hero','library']:
    p.click('#tabs [data-v="'+tab+'"]');p.wait_for_timeout(170);size(p,w)
    if tab in ['hero','social','library']:p.screenshot(path=f'../{tab}{w}.png')
   print(w,'ok');p.close()
