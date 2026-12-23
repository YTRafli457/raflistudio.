from ui import *
from urllib.parse import urlparse,parse_qs
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').environ.get('CHROME_PATH'),args=['--no-sandbox'])
 p=start(b,412,896);login(p);p.set_default_timeout(8500)
 seen=[]
 def upload(r):
  req=r.request
  url=urlparse(req.url)
  if url.path=='/api/upload' and req.headers.get('content-type')=='application/octet-stream':
   seen.append(url.query)
  if url.hostname=='127.0.0.1':return r.continue_()
  if url.hostname!='api.cloudinary.com':return r.abort()
  h={'access-control-allow-origin':'*','access-control-allow-methods':'OPTIONS, POST','access-control-allow-headers':'*'}
  if req.method=='OPTIONS':return r.fulfill(status=204,headers=h)
  import re
  target=re.search(b'raflistudio/karya/cl-[a-f0-9]{32}_mp4',req.post_data_buffer).group().decode()
  return r.fulfill(status=200,headers=h,json=dict(public_id=target,type='authenticated',bytes=5*1024*1024))
 p.route('**/*',upload)
 p.click('[data-act="new"]')
 p.set_input_files('[data-upload="works.0.media"]',['public/camera.webp','public/mic.webp'])
 p.wait_for_timeout(2200);print(len(seen),p.inner_text('#msg'))
 assert len(seen)==2 and p.locator('.medium').count()==2
 p.set_input_files('[data-upload="works.0.media"]','README.md')
 assert 'Format file' in p.inner_text('#msg')
 p.set_input_files('[data-upload="works.0.media"]',dict(name='test.mp4',mimeType='video/mp4',buffer=b'0'*(5*1024*1024)))
 p.locator('.medium').nth(2).wait_for(state='attached')
 assert p.locator('.medium').count()==3
 assert all('id=cl-' in query for query in seen)
 print('Cloudinary small files and signed large upload OK')
 p.close();b.close()
