const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 651, height: 501 } });
p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 600)));
await p.goto(process.argv[2]); await p.waitForTimeout(1500); if (process.argv[3]) await p.evaluate(process.argv[3]); await p.waitForTimeout(1500); await b.close(); })();
