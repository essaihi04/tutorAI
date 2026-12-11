// node shot.js <url> <out.png> <w> <h> [waitMs] [js-to-eval-before-wait]
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [url, out, w, h, wait = '3000', js = ''] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  const errs = [];
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 200)); });
  await p.route(/backend\/data\/courses\/.*\.json\?import&raw/, async r => {
    const f = decodeURIComponent(new URL(r.request().url()).pathname.replace('/@fs', ''));
    await r.fulfill({ contentType: 'text/javascript', body: 'export default ' + JSON.stringify(fs.readFileSync(f, 'utf8')) });
  });
  await p.goto(url, { waitUntil: 'load' });
  if (!url.includes('course-player')) await p.addStyleTag({ content: 'html{background:#1f3a33 !important}' });
  await p.waitForTimeout(1200);
  if (js) { try { const r = await p.evaluate(js); if (r !== undefined) console.log('EVAL', JSON.stringify(r).slice(0, 3000)); } catch (e) { console.log('EVALERR', e.message); } }
  await p.waitForTimeout(+wait);
  await p.screenshot({ path: out });
  if (errs.length) console.log(errs.slice(0, 8).join('\n'));
  await b.close();
})();
