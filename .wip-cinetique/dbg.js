const { chromium } = require('playwright'); const fs=require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 620 } });
  p.on('pageerror', e => console.log('PE', e.message.slice(0,300)));
  await p.route(/backend\/data\/courses\/.*\.json\?import&raw/, async r => { const f = decodeURIComponent(new URL(r.request().url()).pathname.replace('/@fs', '')); await r.fulfill({ contentType: 'text/javascript', body: 'export default ' + JSON.stringify(fs.readFileSync(f, 'utf8')) }); });
  await p.route(/courses\/revision\/.*\.json/, r => r.abort());
  await p.goto('http://127.0.0.1:5173/dev/course-player?deck=phys_ch10_cinetique&diapo=ci_m3_titrage'); 
  const btn = p.locator('button:has-text("Commencer le cours")').first(); await btn.waitFor({ timeout: 12000 }); await btn.click();
  for (let i=0;i<4;i++){ await p.waitForTimeout(3000); console.log(await p.locator('button').allTextContents(), await p.locator('iframe').count(), p.frames().map(f=>f.url().slice(-60))); await p.screenshot({ path: `shots/dbg${i}.png` });}
  await b.close();
})();
