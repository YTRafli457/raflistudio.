from ui import *
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_PATH'),args=['--no-sandbox'])
 context=b.new_context(viewport=dict(width=1200,height=780));p=context.new_page()
 p.set_default_timeout(8000)
 login(p)
 q=p.context.new_page()
 q.set_viewport_size(dict(width=390,height=844));q.set_default_timeout(8000)
 q.goto(base+'/admin');q.wait_for_selector('#studio:not([hidden])')
 def tab(page,name):page.click('#tabs [data-v="'+name+'"]')
 def edit(page,key,value):page.locator('[data-path="'+key+'"]').fill(value)
 def finish(page):
  page.wait_for_selector('#dirty:empty',state='attached');page.wait_for_timeout(120)
 def save(page):page.click('#save');finish(page)
 def read(page):
  return page.evaluate("fetch('/api/site?studio=1').then(r=>r.json())")
 tab(p,'settings');tab(q,'about')
 edit(p,'bio','Satu');save(p);edit(p,'bio','Dua');save(p);edit(p,'bio','Tiga');save(p)
 edit(q,'about','Cerita baru');save(q)
 data=read(q)
 assert data['about']=='Cerita baru' and data['bio']=='Tiga'
 print('Sequential saves and automatic merging of separate updates OK')
 tab(p,'about');edit(p,'journey','Teks dari laptop');save(p)
 edit(q,'journey','Teks dari HP');q.click('#save');q.wait_for_selector('#conflict[open]')
 assert 'Teks dari laptop' in q.inner_text('#conflict') and 'Teks dari HP' in q.inner_text('#conflict')
 q.click('#keepEditing');assert q.locator('[data-path=journey]').input_value()=='Teks dari HP'
 assert read(q)['journey']=='Teks dari laptop'
 q.click('#save');q.click('#conflict input[value=local]');q.click('#conflict button[type=submit]');finish(q)
 assert read(p)['journey']=='Teks dari HP'
 print('Overlapping fields, cancel and choose local OK')
 edit(p,'journey','Beda');edit(p,'skills','Teknik');p.click('#save');p.click('#conflict input[value=latest]');p.click('#conflict button[type=submit]');finish(p)
 assert read(p)['journey']=='Teks dari HP' and read(p)['skills']=='Teknik'
 tab(p,'social');tab(q,'social')
 edit(p,'links.0.count','852');save(p)
 edit(q,'links.1.count','568');save(q)
 assert [x['count'] for x in read(q)['links']]==['852','568']
 print('Choose server value while preserving local edits, merge two social accounts OK')
 edit(p,'links.0.count','854');p.context.clear_cookies();p.click('#save');p.wait_for_selector('#login')
 p.fill('#code',Path('tests/testkey').read_text());p.click('#login button');p.wait_for_selector('#studio:not([hidden])')
 assert p.locator('[data-path="links.0.count"]').input_value()=='854'
 save(p);assert read(p)['links'][0]['count']=='854'
 print('Retain edits across expired session and sign-in OK')
