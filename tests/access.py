from ui import *
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import http.cookiejar,urllib.request,re
def call(url='/api/site',body=None,op=None,same=True):
 headers={'content-type':'application/json'}
 if same:headers.update({'x-rafli':'admin','sec-fetch-site':'same-origin'})
 r=Request(base+url,data=json.dumps(body).encode() if body else None,headers=headers)
 try:
  with (op.open(r) if op else urlopen(r)) as out:
   raw=out.read();return out.status,json.loads(raw) if 'application/json' in out.headers.get_content_type() else raw
 except HTTPError as ex:return ex.code,ex.read()[:120]
admin=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
# use cookie header for local HTTP only in this simulator
r=urlopen(Request(base+'/api/site',data=json.dumps(dict(action='login',code=Path('tests/testkey').read_text())).encode(),headers={'x-rafli':'admin','content-type':'application/json'}))
admin=urllib.request.build_opener();admin.addheaders=[('Cookie',r.headers['set-cookie'].split(';')[0])]
def studio():return call('/api/site?studio=1',op=admin)[1]
private=studio()
assert call('/api/site?studio=1')[0]==401
assert call('/api/library')[0]==403
assert call(body={'action':'save'})[0]==401
assert call(body={'action':'login','code':'x'})[0]==401
assert call(body={'action':'save'},op=admin,same=False)[0]==403
file='a'*32+'.mp3'
upload={'action':'sign','size':5*1024*1024}
endpoint='/api/upload?id=cl-'+file
assert call(endpoint,upload)[0]==403
status,token=call(endpoint,upload,admin)
assert status==200 and token['fields']['signature'] and 'api_secret' not in token['fields'] and token['fields']['type']=='authenticated'
assert call(endpoint+'.html',upload,admin)[0]==400
assert call(endpoint,dict(action='sign',size=61*1024*1024),admin)[0]==413
assert call('/api/media?id=cl-'+file)[0]==404
assert call('/api/library',dict(id=private['works'][0]['media'][0]['src'].split('=')[1],version=private['version']),admin)[0]==409
private['action']='save'
assert call(body={**private,'links':[dict(title='link',url='javascript:alert(1)')]},op=admin)[0]==400
assert call(body={**private,'categories':[]},op=admin)[0]==400
assert call(body=private,op=admin)[0]==200
assert call(body=private,op=admin)[0]==409
assert studio()['version']!=private['version']
# Compressed GET returns W/"v2", whereas the write response uses "v2".
update=studio()
old=dict(update)
for i in range(4):
 expected=update['version']
 if i==1:expected='W/'+expected  # client that was open before the fix
 status,update=call(body={**update,'version':expected,'action':'save','bio':'Update '+str(i)},op=admin)
 assert status==200,(status,update)
 assert update['version']==studio()['version'] and not update['version'].startswith('W/')
assert call(body={**old,'action':'save','bio':'Out of date'},op=admin)[0]==409
assert studio()['bio']=='Update 3'
print('Sequential writes, old admin and current admin versions, stale protection OK')
assert 'version' not in call()[1]
assert call('/works/missing')[0]==404
assert call('/sitemap.xml')[0]==200 and b'/admin' not in call('/sitemap.xml')[1]
print('Access, input validation, upload tokens, stale saves, media protection and sitemap OK')
status,bytes_=call(private['works'][0]['media'][0]['src']+'&w=480')
assert status==200 and bytes_[8:12]==b'WEBP'
print('Image preview OK',len(bytes_))
# Verify Cloudinary and Blob can coexist without publishing unreferenced media.
id='cl-'+'e'*32+'.webp'
body=Path('public/mic.webp').read_bytes()
r=Request(base+'/api/upload?id='+id,data=body,headers={'x-rafli':'admin','content-type':'application/octet-stream'})
assert admin.open(r).status==200
route='/api/media?id='+id
assert call(route)[0]==404
assert call(route,op=admin)[1]==body
assert call(route+'&w=260',op=admin)[1][8:12]==b'WEBP'
page=call('/api/library',op=admin)[1]
assert any(f['id']==id for f in page['files']) and page['cursor']=='video:'
assert call('/api/library?cursor=blob:',op=admin)[1]['files']
doc=studio()
doc['portrait']=route
status,doc=call(body={**doc,'action':'save'},op=admin)
assert status==200 and call(route)[1]==body
assert call('/api/library',dict(id=id,version=doc['version']),admin)[0]==409
status,doc=call(body={**doc,'portrait':'','action':'save'},op=admin)
assert status==200 and call(route)[0]==404
assert call('/api/library',dict(id=id,version=doc['version']),admin)[0]==200
assert call(route,op=admin)[0]==404
print('Cloudinary upload, private preview, publish, library, used-file guard, removal OK')
