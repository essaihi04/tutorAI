// node moments.js <url relative à /media/simulations/> <w> <h> <prefixe> m1,m2,... : page seule, capture à chaque moment
const { chromium } = require('playwright');
(async () => {
  const [u, w, h, pre, moms] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h } });
  p.on('pageerror', e => console.log('PAGEERROR ' + e.message));
  p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE ' + m.text().slice(0, 200)); });
  await p.goto('http://127.0.0.1:5173/media/simulations/' + u, { waitUntil: 'load' });
  await p.addStyleTag({ content: 'html{background:#1f3a33 !important}' });
  await p.evaluate(() => { window.__st = null; window.addEventListener('message', e => { if (e.data && e.data.type === 'simulation_state') window.__st = e.data.state || e.data.current_state || e.data; }); });
  await p.waitForTimeout(900); let i = 0;
  for (const m of moms.split(',')) {
    await p.evaluate(mm => window.postMessage({ type: 'simulation_control', command: 'play_until', parameters: { moment: mm } }, '*'), m);
    for (let k = 0; k < 60; k++) { await p.waitForTimeout(400); const s = await p.evaluate(() => window.__st && window.__st.simulation_status); if (s && s !== 'running') break; }
    await p.waitForTimeout(1500); await p.screenshot({ path: `${pre}_${i++}_${m}.png` });
  }
  await b.close();
})();
