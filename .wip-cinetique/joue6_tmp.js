// Ouvre UNE diapositive dans le vrai lecteur (banc /dev/course-player) et capture la scène moment par moment.
// node joue.js <slide_id> <w> <h> <prefixe_png> [moment1,moment2,...|fin] [deck.json (défaut : celui du dépôt)]
// Sans liste de moments : une seule capture après 6 s. Avec : play_until sur chaque moment (attend l'arrêt), capture.
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [id, w, h, pre, moms = '', deckFile = ''] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  const errs = [];
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|api\/|WebSocket|net::/.test(m.text())) errs.push('CONSOLE ' + m.text().slice(0, 240)); });
  await p.route(/backend\/data\/courses\/.*\.json\?import&raw/, async r => {
    const f = deckFile || decodeURIComponent(new URL(r.request().url()).pathname.replace('/@fs', ''));
    await r.fulfill({ contentType: 'text/javascript', body: 'export default ' + JSON.stringify(fs.readFileSync(f, 'utf8')) });
  });
  await p.route(/courses\/revision\/.*\.json/, r => r.abort());   // sans fiche de révision : le banc ouvre le lecteur directement
  const deckJson = JSON.parse(fs.readFileSync(deckFile || '/home/user/tutorAI/backend/data/courses/phys_ch10_cinetique.json', 'utf8'));
  const idx = deckJson.activities.flatMap(a => a.slides).findIndex(sl => sl.id === id);
  if (idx < 0) { console.log('diapositive inconnue : ' + id); process.exit(1); }
  await p.addInitScript(() => { const W = window.WebSocket; window.WebSocket = function (u, pr) { if (/vite-hmr|:5173\/?(\?|$)/.test(String(u)) || (pr && /vite/.test(String(pr)))) { const f = { readyState: 3, send() {}, close() {}, addEventListener() {}, removeEventListener() {} }; return f; } return new W(u, pr); }; window.WebSocket.prototype = W.prototype; Object.assign(window.WebSocket, { OPEN: 1, CLOSED: 3, CONNECTING: 0, CLOSING: 2 }); });
  await p.addInitScript(i => { try { localStorage.setItem('course-player:phys_ch10_cinetique', JSON.stringify({ index: i })); } catch (e) {} }, idx);
  await p.goto('http://127.0.0.1:5173/dev/course-player?deck=phys_ch10_cinetique', { waitUntil: 'load' });
  await p.waitForTimeout(2500);
  // le bouton « Commencer / Reprendre le cours » : on reclique tant que la scène n'est pas ouverte (machine chargée)
  for (let essai = 0; essai < 6; essai++) {
    const btn = p.locator('button:has-text("le cours")').first();
    try { await btn.waitFor({ timeout: 8000 }); await btn.click({ timeout: 4000 }); } catch (e) {}
    await p.waitForTimeout(3000);
    if (!(await p.locator('button:has-text("le cours")').count())) break;
  }
  await p.waitForTimeout(3000);
  const fr = () => p.frames().find(f => /media\/simulations/.test(f.url()));
  const etat = async () => { const f = fr(); if (!f) return null; return f.evaluate(() => new Promise(res => { const h = e => { const d = e.data; if (d && d.type === 'simulation_state') { window.removeEventListener('message', h); res(d.state || d.current_state || d); } }; window.addEventListener('message', h); setTimeout(() => res(null), 1500); })).catch(() => null); };
  const f = fr();
  console.log('iframe', f ? f.url().replace(/^.*simulations\//, '') : 'AUCUNE');
  if (f) { const box = await p.locator('iframe').first().boundingBox(); console.log('cadre de la simulation', box && `${Math.round(box.width)}×${Math.round(box.height)}`, 'sur scène', `${w}×${h}`); }
  if (!moms || !f) { await p.waitForTimeout(3000); await p.screenshot({ path: `${pre}.png` }); }
  else {
    let i = 0;
    for (const m of moms.split(',')) {
      for (let e = 0; e < 3; e++) { try { await fr().evaluate(mm => window.postMessage({ type: 'simulation_control', command: 'play_until', parameters: { moment: mm } }, '*'), m); break; } catch (err) { await p.waitForTimeout(1500); } }
      for (let k = 0; k < 14; k++) { await p.waitForTimeout(500); const s = await etat(); if (s && s.simulation_status !== 'running') break; }
      await p.waitForTimeout(1800);
      await p.screenshot({ path: `${pre}_${i++}_${m}.png` });
    }
    // plus petit texte peint sur le canvas (px écran) : Tableau.nombresEcrits ne le donne pas, on lit l'échelle
    const s = await etat(); if (s) console.log('état final :', (s.ce_qui_se_voit || '').slice(0, 300));
  }
  if (errs.length) console.log(errs.slice(0, 8).join('\n'));
  await b.close();
})();
