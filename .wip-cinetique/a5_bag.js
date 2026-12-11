// node a5_bag.js deck.json id1,id2,... : rejoue le pointage (ordre de la parole) sur la page seule ; vérifie moments et repères.
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [deckF, ids] = process.argv.slice(2);
  const deck = JSON.parse(fs.readFileSync(deckF, 'utf8'));
  const S = {}; deck.activities.flatMap(a => a.slides).forEach(s => S[s.id] = s);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 560 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  p.on('console', m => { if (m.type() === 'error' || /moment|inconnu/i.test(m.text())) errs.push('CONSOLE ' + m.text().slice(0, 200)); });
  let def = 0;
  for (const id of ids.split(',')) {
    const s = S[id]; const parole = s.speech_text.mixed; const c = s.concentration;
    await p.goto('http://127.0.0.1:5173' + s.visual.url, { waitUntil: 'load' }); await p.waitForTimeout(800);
    const moms = await p.evaluate(() => (window.__manifest || null));
    if (c.demarrer) await p.evaluate(x => window.executeAICommand && executeAICommand(x, {}), c.demarrer);
    await p.waitForTimeout(300);
    const pts = [...c.pointage].map((x, k) => [x, k]).sort((a, z) => (parole.indexOf(a[0].mot) - parole.indexOf(z[0].mot)) || (a[1] - z[1])).map(x => x[0]);
    const seq = pts.concat(((c.apres_reponse || [])[0] || { etapes: [] }).etapes.map(e => Object.assign({ mot: '(après réponse)' }, e)));
    for (const x of seq) {
      if (x.mot[0] !== '(' && parole.indexOf(x.mot) < 0) { def++; console.log(id, 'MOT ABSENT', x.mot); continue; }
      if (x.commande) {
        await p.evaluate(([cm, q]) => executeAICommand(cm, q || {}), [x.commande, x.parametres]);
        await p.waitForTimeout(400);
        await p.waitForTimeout(1800);
        const t = await p.evaluate(() => { try { const s = getSimulationState(); return s.moment || s.moment_courant || s.time_s; } catch (e) { return '?'; } });
        console.log(id, 'play_until', x.parametres.moment, '→', JSON.stringify(t));
      }
      if (x.repere) {
        let r = null;
        for (let k = 0; k < 25 && !r; k++) { r = await p.evaluate(i => { const R = window.Tableau && Tableau.rectRepere && Tableau.rectRepere(i); return R ? { x: Math.round(R.x), y: Math.round(R.y), w: Math.round(R.w || R.width), h: Math.round(R.h || R.height) } : null; }, x.repere); if (!r) await p.waitForTimeout(120); }
        if (!r || !(r.w > 2)) { def++; console.log(id, 'REPERE ABSENT', x.repere, '«', x.mot, '»'); }
        else if (r.x < -5 || r.y < -5 || r.x + r.w > 1105 || r.y + r.h > 565) console.log(id, 'repère hors cadre', x.repere, JSON.stringify(r));
      }
    }
  }
  console.log(errs.slice(0, 10).join('\n'));
  console.log(def + ' défaut(s)');
  await b.close();
})();
