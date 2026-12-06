// Barres « / » écrites au tableau (5 décembre 2026) : au tableau, une division s'écrit en vraie fraction ⟦num|dén⟧, jamais
// avec une barre « / » (skill de création des cours). Ce script ouvre chaque page en lecture automatique, note tout ce que
// Craie.texte écrit et affiche les textes qui gardent une barre de calcul (les unités « mol/L », « m/s »… sont permises).
//   node tools/banque/barres-de-calcul.mjs <liste_d_urls.txt> [attente_ms]   (serveur : frontend/public sur 127.0.0.1:8777)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { readFileSync } from 'fs';
const urls = readFileSync(process.argv[2], 'utf8').trim().split('\n');
const UNIT = /\b(mol|mmol|m|km|g|mL|L|s|J|kg|rad|Hz|cm|nm|mm|mg|eV|MeV|GeV|Bq|min|h|ms|µs|div|V|A|u|t|kJ|W)\s?\/\s?(L|s|mol|h|kg|m|min|mL|an|j|div|nucléon|c²|s²|cm|ms|µs|V|ans|jour|mmol)\b/g;
const b = await chromium.launch();
const run = async (u) => {
  const p = await b.newPage({ viewport: { width: 1280, height: 640 } });
  await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await p.addInitScript(() => {
    window.__ecrits = new Set();
    const pose = () => { const T = window.Tableau; if (!T || !T.Craie) return setTimeout(pose, 5);
      const P = T.Craie.prototype; if (P.__esp) return; P.__esp = 1;
      // on remplace texte à chaque nouvelle redéfinition (exposants.js…) : getter/setter
      let f = P.texte; Object.defineProperty(P, 'texte', { configurable: true, get() { return function (s, ...a) { window.__ecrits.add(String(s)); return f.call(this, s, ...a); }; }, set(v) { f = v; } });
    };
    pose();
  });
  try { await p.goto('http://127.0.0.1:8777' + u + '?lecture=auto', { waitUntil: 'domcontentloaded', timeout: 20000 }); await p.waitForTimeout(+process.argv[3] || 20000);
    const ecrits = await p.evaluate(() => [...window.__ecrits]);
    for (const s of ecrits) { const t = s.replace(UNIT, ''); if (/[\wπ)²³⁴ⁿ₀½√|]\s?\/\s?[\w(√π−-]/.test(t)) console.log(u + ' :: ' + s); }
  } catch (e) { console.log(u + ' !! ' + e.message.split('\n')[0]); }
  await p.close();
};
const q = [...urls]; await Promise.all(Array.from({ length: 8 }, async () => { while (q.length) await run(q.shift()); }));
await b.close();
