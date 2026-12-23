from ui import *
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_PATH'),args=['--no-sandbox'])
 p=start(b,360,800);q=start(b)
 trace="""window.timing=[];const stop=AudioBufferSourceNode.prototype.stop;AudioBufferSourceNode.prototype.stop=function(t){window.timing.push([this.buffer.duration,t-this.context.currentTime]);return stop.call(this,t)}"""
 p.add_init_script(trace);q.add_init_script(trace)
 login(p)
 def settings():p.click('#tabs [data-v=settings]')
 def save():
  p.click('#save');p.wait_for_selector('#dirty:empty',state='attached')
 settings();size(p,360)
 assert p.is_checked('[data-path="fx.enabled"]')
 p.fill('[data-path="fx.volume"]','33')
 assert p.inner_text('#fxVol')=='33%'
 p.set_input_files('#fxFile','tests/tone.wav')
 p.wait_for_selector('[data-path="fx.custom"]')
 p.click('[data-act=tryFx]');p.wait_for_timeout(850)
 assert p.evaluate('timing[0][0]')==1
 save()
 p.reload();settings();assert p.input_value('[data-path="fx.volume"]')=='33'
 q.goto(base);assert q.get_attribute('#sound-fx','aria-pressed')=='false'
 src=q.get_attribute('#sound-fx','data-audio')
 assert src.startswith('/api/media?id=cl-')
 q.click('#sound-fx');q.wait_for_timeout(850)
 assert q.evaluate('timing[0][1]')<=1.01
 p.uncheck('[data-path="fx.enabled"]');save();q.reload()
 assert not q.locator('#sound-fx').count()
 assert q.request.get(base+src).status==404
 p.check('[data-path="fx.enabled"]');p.uncheck('[data-path="fx.custom"]');save()
 q.reload();assert q.get_attribute('#sound-fx','data-audio')==''
 assert q.request.get(base+src).status==404
 print('1s cut, preview, saved volume, public playback, global off, fallback, private audio OK')
 b.close()
