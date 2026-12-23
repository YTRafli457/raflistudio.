from ui import *
import urllib.request
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').environ.get('CHROME_PATH'),args=['--no-sandbox'])
 p=start(b);p.set_default_timeout(14500);login(p)
 p.on("dialog",lambda d:d.accept())
 p.on("response",lambda r:print('HTTP',r.status,r.url) if r.status>=400 else None)
 def click(a,v=None):p.locator('[data-act="'+a+'"]'+('[data-v="'+str(v)+'"]' if v!=None else '')).first.click()
 def field(path):return p.locator('[data-path="'+path+'"]')
 def tab(name):click('tab',name)
 def save():
  p.click('#save');p.wait_for_selector("#dirty:empty",state="attached");p.wait_for_timeout(150)
 def api(url='/api/site'):return json.loads(urllib.request.urlopen(base+url).read())
 try:
  tab('cats');click('delete','categories:0');assert 'Masih' in p.inner_text('#msg')
  click('cat');field('categories.8.name').fill('Extra');click('sub');field('categories.8.subs.0.name').fill('Foo');save()
  print('cat saved');assert len(api()['categories'])==1
  tab('works');click('new');field('works.0.title').fill('DEMO');field('works.0.category').select_option('voice');field('works.0.sub').select_option('voice1');click('tag',0)
  for idx in [0,1,2,3]:
   click('pick','works.0.media');click('reuse',idx)
  click('link');field('works.0.media.4.src').fill('https://example.org')
  click('preview');p.wait_for_selector('#preview[open]');assert p.locator('#preview img').count()==2;p.click('#preview [data-act=close]')
  save();assert len(api()['works'])==1
  auth=p.evaluate("fetch('/api/site?studio=1').then(r=>r.json())")
  pid=auth['works'][0]['id'];src=auth['works'][0]['media'][0]['src']
  def forbidden(url):
   try:urllib.request.urlopen(base+url);raise Exception('private media leaked')
   except urllib.error.HTTPError as e:assert e.code==404
  forbidden(src);forbidden('/works/'+pid);print('draft hidden OK')
  click('edit',0);field('works.0.status').select_option('published');field('works.0.featured').check();save()
  assert len(api()['works'])==2
  public=start(b)
  public.goto(base+'/works?cat=voice');public.select_option('#sub','voice1');public.select_option('#tag','Energetic');public.select_option('#sort','az')
  assert public.locator('.tile').count()==1
  public.fill('#q','asdfghj');assert public.locator('.tile').count()==0;public.fill('#q','demo');public.click('#list');public.click('#grid')
  public.click('.tile');public.wait_for_selector('.project');public.click('.play');public.wait_for_timeout(530)
  assert public.evaluate('document.querySelector("audio").currentTime>0')
  public.locator('.wave input').focus();public.keyboard.press('ArrowRight')
  assert public.evaluate('document.querySelector("canvas").getContext("2d").getImageData(0,0,1000,100).data.some(d=>d>0)')
  public.evaluate('document.querySelector("video").play()');public.wait_for_timeout(340);assert public.evaluate('document.querySelector("audio").paused&&document.querySelector("video").currentTime>0')
  public.locator('.photo').first.click();public.keyboard.press('ArrowRight');assert public.inner_text('#lightbox span')=='2 / 2';public.keyboard.press('Escape')
  print('publication, filters, waveform, audio, video and lightbox OK')
  click('edit',0);field('works.0.status').select_option('hidden');save();forbidden(src);click('delete','works:0');save()
  tab('social');field('links.0.count').fill('1357');assert '1.357' in p.inner_text('#network0');save()
  tab('hero');p.wait_for_timeout(1050)
  slider=p.locator('#rangex');slider.focus();p.keyboard.press('ArrowRight');save();assert api()['objects'][0]['x']==39
  click('reset');save();click('addobj');save();assert len(api()['objects'])==5
  tab('about');field('journey').fill('Contoh');save()
  tab('settings');field('email').fill('test@example.org');save()
  tab('library');p.wait_for_selector('.lib .pane');assert p.locator('.lib .pane').count()==6
  p.reload();p.wait_for_selector('#studio:not([hidden])');p.click('#logout');p.wait_for_selector('#login')
  print('hide/delete, social, hero, about, settings, library, reload, logout OK')
 except:
  print(p.inner_text('#msg'),p.url);p.screenshot(path='../failure.png');raise
