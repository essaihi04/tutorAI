// node batch.js <w> <h> <outprefix> url1 url2 ... : final state of each (play_until fin, wait up to 40s for finished)
const { chromium } = require('playwright');
(async () => {
  const [w, h, pre, ...urls] = process.argv.slice(2);
  const b = await chromium.launch();
  await Promise.all(urls.map(async (u, i) => {
    const p = await b.newPage({ viewport: { width: +w, height: +h } });
    const errs = [];
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
    await p.goto('http://127.0.0.1:5173/media/simulations/' + u, { waitUntil: 'load' });
    await p.addStyleTag({ content: 'html{background:#1f3a33 !important}' });
    await p.evaluate(() => { window.__st = null; window.addEventListener('message', e => { if (e.data && e.data.type === 'simulation_state') window.__st = e.data; }); });
    await p.waitForTimeout(800);
    await p.evaluate(() => window.postMessage({ type: 'simulation_control', command: 'play_until', parameters: { moment: 'fin' } }, '*'));
    await p.waitForTimeout(1000);
    // accélère : set_time à la fin si possible
    const m = await p.evaluate(() => { const s = window.__st && (window.__st.state || window.__st.current_state || window.__st); return s && s.moments ? s.moments : null; });
    for (let k = 0; k < 90; k++) { const st = await p.evaluate(() => { const s = window.__st && (window.__st.state || window.__st.current_state || window.__st); return s && s.simulation_status; }); if (st === 'finished') break; await p.waitForTimeout(1000); }
    await p.waitForTimeout(2500);
    await p.screenshot({ path: `${pre}${i}.png` });
    console.log(i, u, m ? Object.keys(m).join(',') : 'no-moments', errs.join(' | '));
  }));
  await b.close();
})();
