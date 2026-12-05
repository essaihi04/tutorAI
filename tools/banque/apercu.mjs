// Aperçu d'un visuel de la banque, pour le VOIR avant de le verser (banque des visuels, 04/12/2026).
//
//   node tools/banque/apercu.mjs schema <fichier.ts> <schema_id|tous> <dossier_sortie>
//   node tools/banque/apercu.mjs page <url /media/...> <fichier.png> [largeur hauteur] [attente_ms]
//
// « schema » : compile le fichier TypeScript des croquis (esbuild du frontend), compose chaque schéma comme
// SVGSchemaViewer (toutes les couches, fond du tableau) et en fait une capture PNG.
// « page » : capture une scène ou une simulation HTML servie par le serveur statique de frontend/public
// (BANQUE_SERVEUR, par défaut http://127.0.0.1:8777) ; ajoute ?lecture=auto pour la voir se dessiner seule.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ici = dirname(fileURLToPath(import.meta.url));
const racine = resolve(ici, '..', '..');
const requireFront = createRequire(join(racine, 'frontend', 'package.json'));
const { chromium } = createRequire(import.meta.url)('playwright');
const [mode, ...args] = process.argv.slice(2);

async function capturerHtml(html, sortie, w = 1280, h = 760) {
  const navigateur = await chromium.launch();
  const page = await navigateur.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.setContent(html);
  await page.waitForTimeout(300);
  await page.screenshot({ path: sortie });
  await navigateur.close();
}

if (mode === 'schema') {
  const [fichier, quel = 'tous', dossier = '.'] = args;
  const esbuild = requireFront('esbuild');
  const out = join(dossier, '.apercu-bundle.mjs');
  mkdirSync(dossier, { recursive: true });
  await esbuild.build({ entryPoints: [resolve(fichier)], bundle: true, format: 'esm', outfile: out, logLevel: 'error' });
  const defs = await esbuild.build({ entryPoints: [join(racine, 'frontend/src/components/session/schemas/svgDefs.ts')], bundle: true, format: 'esm', write: false });
  const defsMod = await import('data:text/javascript;base64,' + Buffer.from(defs.outputFiles[0].text).toString('base64'));
  const mod = await import(pathToFileURL(resolve(out)).href + '?t=' + Date.now());
  const schemas = Object.values(mod).filter(v => v && typeof v === 'object' && 'layers' in v && 'viewBox' in v);
  const choisis = quel === 'tous' ? schemas : schemas.filter(s => s.id === quel);
  if (!choisis.length) { console.error(`aucun schéma « ${quel} » dans ${fichier}`); process.exit(1); }
  for (const s of choisis) {
    const [, , vw, vh] = s.viewBox.split(/\s+/).map(Number);
    const couches = s.layers.map(l => `<g id="${l.id}">${l.svgContent}</g>`).join('\n');
    const html = `<!doctype html><html><body style="margin:0;background:#0f2a22">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="${s.viewBox}" width="1280" height="${Math.round(1280 * vh / vw)}" style="font-family:'Segoe Print','Comic Sans MS',cursive">
      ${defsMod.SVG_DEFS || ''}${s.backgroundColor ? `<rect width="100%" height="100%" fill="${s.backgroundColor}"/>` : ''}${couches}</svg></body></html>`;
    const png = join(dossier, `${s.id}.png`);
    await capturerHtml(html, png, 1280, Math.round(1280 * vh / vw));
    console.log(`${s.id} → ${png}`);
  }
} else if (mode === 'page') {
  const [url, sortie, w = '1280', h = '640', attente = '9000'] = args;
  const base = process.env.BANQUE_SERVEUR || 'http://127.0.0.1:8777';
  const navigateur = await chromium.launch();
  const page = await navigateur.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('net::ERR_FAILED')) erreurs.push(m.text()); });
  // les polices Google ne se chargent pas d'ici : sans ce blocage la page les attend jusqu'au délai
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await page.goto(base + url, { waitUntil: 'domcontentloaded' });
  // la page est transparente (elle se pose sur le tableau du lecteur de cours) : on lui peint le fond du tableau
  await page.addStyleTag({ content: 'html, body { background: #0f2a22 !important; }' });
  await page.evaluate(() => { for (const el of [document.documentElement, document.body]) el.style.setProperty('background', '#0f2a22', 'important'); });
  await page.waitForTimeout(+attente);
  mkdirSync(dirname(resolve(sortie)), { recursive: true });
  await page.screenshot({ path: sortie });
  await navigateur.close();
  console.log(`${url} → ${sortie}`);
  if (erreurs.length) { console.log('ERREURS de la page :\n' + erreurs.join('\n')); process.exitCode = 2; }
} else {
  console.error('usage : apercu.mjs schema <fichier.ts> <id|tous> <dossier> | page <url> <png> [w h attente_ms]');
  process.exit(1);
}
