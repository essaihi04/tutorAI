from playwright.sync_api import sync_playwright
from PIL import Image
import base64,io
A='wt/frontend/public/media/avatar/';PUB='wt/frontend/public/'
def quant(im,p):im.quantize(256,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.FLOYDSTEINBERG).save(p,optimize=True)
with sync_playwright() as p:
  b=p.chromium.launch(channel='chrome',args=['--use-angle=d3d11','--ignore-gpu-blocklist']);c=b.new_context(viewport={'width':460,'height':300},device_scale_factor=2);g=c.new_page()
  g.goto('http://127.0.0.1:5199/prof-bench.html');g.wait_for_selector('[data-ready=true]',state='attached',timeout=60000);g.evaluate("document.body.style.background='transparent';setP({x:140})")
  def shot():return Image.open(io.BytesIO(g.screenshot(omit_background=True))).convert('RGBA')
  def openEyes(gesture):
    best=None
    for i in range(7):
      if gesture:g.evaluate(f"setP({{gesture:{{kind:'{gesture}',key:Math.random()}}}})");g.wait_for_timeout(760)
      else:g.wait_for_timeout(350)
      im=shot();im.save(f'img/{gesture or "repos"}_{i}.png')
      if gesture:g.wait_for_timeout(1500)
  openEyes(None);openEyes('cheer');openEyes('wave');b.close()
