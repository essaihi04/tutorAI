/*
 * Banque du mode libre — électricité (dipôle RC, dipôle RL, circuit RLC), 5 décembre 2026.
 *
 * Petit moteur commun aux pages de ce dossier, posé sur le kit du tableau (shared/tableau/tableau.js) et le lexique
 * de physique (shared/lexique/lexique-physique.js) :
 *   - cadre virtuel 760 × 420 mis à l'échelle sans rien couper, texte jamais sous le plancher du kit ;
 *   - la craie écrit à l'horloge de la scène ; chaque `A.marque(nom)` pose un moment (fin de ce qui précède) ;
 *   - protocole du tuteur : start, pause, resume, reset, play_until {moment|time_s}, set_time, set_parameters
 *     ({vue} et les réglages de la page) ; `?vue=` choisit la vue, `?lecture=auto` (kit) la dessine seule ;
 *   - poignées : `A.poignee(id, x, y, bouger)` pendant le dessin (coordonnées du cadre) ; l'élève la glisse.
 *
 * Les courbes sont CALCULÉES point par point à partir des solutions exactes (Elec.trace) ; les symboles normalisés
 * viennent du lexique (bobine, condensateur) ou d'ici (résistor rectangle, générateur, interrupteur), à la craie ;
 * couleurs des grandeurs : Lexique.physique.GRANDEURS (u_C rouge ; i et u_R vert ; u_b violet ; E blanc).
 */
(function () {
  'use strict';
  const T = window.Tableau, LP = (window.Lexique && window.Lexique.physique) || {};
  const { Craie, fr, protocole, bulle, glisser } = T;
  const VW = 760, VH = 420, VITESSE = 2.6;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const fx = (v, d = 2) => fr(v, d).replace(/(,\d*?)0+$/, '$1').replace(/,$/, '');
  /** Texte hors craie (bulle) : fractions « a/b », exposants « ^(…) », indices sans « _ ». */
  const propre = s => T.lisible(String(s || '')).replace(/\^\{([^}]*)\}/g, '^($1)').replace(/_\{?([A-Za-z0-9]+)\}?/g, '$1');
  const GR = LP.GRANDEURS || { u_C: 'rouge', i: 'vert', u_R: 'vert', u_b: 'violet', E: 'blanc', E_e: 'rouge', E_m: 'vert', E_tot: 'blanc' };

  /* ── Graphiques exacts ───────────────────────────────────────────────── */
  /**
   * Un repère : zone de tracé (x, y, w, h), tmax, ymin..ymax, graduations (valeurs), noms des axes.
   * Renvoie { X(t), Y(v), y0 } ; l'axe des temps passe par v = 0.
   */
  function graphe(c, o) {
    const ymin = o.ymin ?? 0, ymax = o.ymax, L = o.w + 18, H = o.h + 16;
    const X = t => o.x + t / o.tmax * o.w, Y = v => o.y + o.h - (v - ymin) / (ymax - ymin) * o.h;
    const y0 = Y(clamp(0, ymin, ymax)), fT = o.fmtT || (v => fx(v, 3)), fY = o.fmtY || (v => fx(v, 3));
    const tg = (o.gradT || []).map((v, k) => [(X(v) - o.x) / L, o.etiqT && !o.etiqT(v, k) ? null : fT(v)]);
    c.axe(o.x, y0, o.x + L, y0, tg, { taille: o.taille ?? 15 });
    const yg = (o.gradY || []).filter(v => Math.abs(v) > 1e-12).map((v, k) => [(o.y + o.h - Y(v)) / H, o.etiqY && !o.etiqY(v, k) ? null : fY(v)]);
    c.axe(o.x, o.y + o.h, o.x, o.y + o.h - H, yg, { taille: o.taille ?? 15, vertical: true });
    if (ymin < 0) c.texte('0', o.x - 8, y0 + 5, { couleur: 'faible', taille: 15, align: 'right' });
    else c.texte('0', o.x - 6, y0 + 18, { couleur: 'faible', taille: 15, align: 'right' });
    if (o.nomY) c.texte(o.nomY, o.x + 10, o.y - 2, { couleur: o.couleurNomY || 'blanc', taille: 17 });
    if (o.nomT) c.texte(o.nomT, o.x + L, y0 + (ymin < 0 ? -10 : 40), { couleur: 'blanc', taille: 17, align: 'right' });
    return { X, Y, y0, ymin, ymax, ...o };
  }
  /** La courbe v = f(t), calculée point par point (jamais à main levée) ; t de t0 à t1 (défaut 0 → tmax). */
  function trace(c, g, f, o = {}) {
    const t0 = o.t0 ?? 0, t1 = o.t1 ?? g.tmax, n = o.n ?? 360;
    return c.courbe(u => { const t = t0 + u * (t1 - t0), v = f(t); return Number.isFinite(v) ? [g.X(t), g.Y(clamp(v, g.ymin, g.ymax))] : null; }, n,
      { couleur: o.couleur || 'rouge', largeur: o.largeur ?? 2.8, duree: o.duree ?? 1.8, tremble: .15, pointille: o.pointille, alpha: o.alpha });
  }
  /** Pointillés de lecture : du point (t, v) vers les deux axes. */
  function lecture(c, g, t, v, o = {}) {
    const coul = o.couleur || 'faible';
    if (o.vertical !== false) c.ligne(g.X(t), g.y0, g.X(t), g.Y(v), { couleur: coul, largeur: 1.5, pointille: [5, 5], duree: o.duree ?? .35 });
    if (o.horizontal !== false) c.ligne(g.x, g.Y(v), g.X(t), g.Y(v), { couleur: coul, largeur: 1.5, pointille: [5, 5], duree: o.duree ?? .35 });
  }

  /* ── Symboles normalisés, à la craie ─────────────────────────────────── */
  const fil = (c, pts) => c.trait(pts, { largeur: 2 });
  /** Résistor (rectangle) couché entre x1 et x2 à la hauteur y ; renvoie [xa, xb]. */
  function resistorH(c, x1, y, x2, o = {}) {
    const w = o.w ?? 58, h = 20, xa = (x1 + x2) / 2 - w / 2;
    fil(c, [[x1, y], [xa, y]]); c.rect(xa, y - h / 2, w, h, { arrondi: 2, largeur: 2.4, couleur: o.couleur }); fil(c, [[xa + w, y], [x2, y]]);
    return [xa, xa + w];
  }
  function resistorV(c, x, y1, y2, o = {}) {
    const w = o.w ?? 58, h = 20, ya = (y1 + y2) / 2 - w / 2;
    fil(c, [[x, y1], [x, ya]]); c.rect(x - h / 2, ya, h, w, { arrondi: 2, largeur: 2.4, couleur: o.couleur }); fil(c, [[x, ya + w], [x, y2]]);
    return [ya, ya + w];
  }
  /** Condensateur debout entre y1 (haut) et y2 (bas) : deux armatures ; renvoie [yA, yB]. */
  function condoV(c, x, y1, y2, o = {}) {
    const ym = (y1 + y2) / 2, e = o.ecart ?? 8;
    if (LP.symboleCondo) LP.symboleCondo(c, x, y1, ym - e, ym + e, y2, o.larg ?? 44);
    else { fil(c, [[x, y1], [x, ym - e]]); c.ligne(x - 22, ym - e, x + 22, ym - e, { largeur: 3.4 }); c.ligne(x - 22, ym + e, x + 22, ym + e, { largeur: 3.4 }); fil(c, [[x, ym + e], [x, y2]]); }
    return [ym - e, ym + e];
  }
  function bobineV(c, x, y1, y2, o = {}) { return LP.symboleBobineV ? LP.symboleBobineV(c, x, y1, y2, { hauteur: o.hauteur ?? 70, n: 4 }) : fil(c, [[x, y1], [x, y2]]); }
  function bobineH(c, x1, y, x2, o = {}) { return LP.symboleBobine ? LP.symboleBobine(c, x1, y, x2, { largeur: o.largeur ?? 76, n: 4 }) : fil(c, [[x1, y], [x2, y]]); }
  /** Générateur de tension continue debout : la grande armature (+) en haut, la petite (−) en bas. */
  function generateurV(c, x, y1, y2) {
    const ym = (y1 + y2) / 2;
    fil(c, [[x, y1], [x, ym - 6]]); c.ligne(x - 24, ym - 6, x + 24, ym - 6, { largeur: 2.4 });
    c.ligne(x - 12, ym + 6, x + 12, ym + 6, { largeur: 5 }); fil(c, [[x, ym + 6], [x, y2]]);
    c.texte('+', x + 30, ym - 10, { couleur: 'faible', taille: 15, align: 'center' });
    return ym;
  }
  /** Générateur G de l'entretien (u_G = k·i) : un rectangle marqué G. */
  function boiteG(c, x, y1, y2) {
    const ym = (y1 + y2) / 2;
    fil(c, [[x, y1], [x, ym - 22]]); c.rect(x - 20, ym - 22, 40, 44, { arrondi: 4, largeur: 2.4, couleur: 'blanc' });
    c.texte('G', x, ym + 7, { couleur: 'blanc', taille: 20, align: 'center' }); fil(c, [[x, ym + 22], [x, y2]]);
    return ym;
  }
  /** Flèche de tension, parallèle au dipôle, décalée ; la pointe vers la borne de la première lettre. */
  function tension(c, x1, y1, x2, y2, nom, couleur, o = {}) {
    c.fleche(x1, y1, x2, y2, { couleur, largeur: 2.2, tete: 11 });
    const xm = (x1 + x2) / 2, ym = (y1 + y2) / 2;
    c.texte(nom, xm + (o.dx ?? 0), ym + (o.dy ?? 0), { couleur, taille: o.taille ?? 19, align: o.align || 'center' });
  }
  /** Flèche du courant sur un fil (pointe en (x, y), direction 'droite' | 'gauche' | 'haut' | 'bas'). */
  function courant(c, x, y, dir, o = {}) {
    const d = { droite: [-1, 0], gauche: [1, 0], haut: [0, 1], bas: [0, -1] }[dir], L = 16;
    c.fleche(x + d[0] * L, y + d[1] * L, x, y, { couleur: GR.i, largeur: 2.6, tete: 10 });
    c.texte(o.nom || 'i', x + (o.dx ?? (d[1] ? 12 : -d[0] * 0 - 4)), y + (o.dy ?? (d[0] ? -10 : 6)), { couleur: GR.i, taille: 19, align: 'center' });
  }
  /** Une boîte de résultat (craie verte) autour d'un texte. */
  function resultat(c, s, x, y, o = {}) {
    const frac = s.includes('⟦'), taille = o.taille ?? 19, w = c.largeurTexte(s, taille) + 22, h = (frac ? 2.35 : 1.35) * taille;
    const x0 = o.align === 'center' ? x - w / 2 : x;
    c.rect(x0, y - (frac ? 1.55 * taille : h * .8), w, h, { couleur: 'vert', arrondi: 6, largeur: 2, fond: 'vert', fondAlpha: .08, duree: .35 });
    c.texte(s, x0 + 11, y, { couleur: o.couleur || 'vert', taille });
    return w;
  }

  /* ── Le banc peint et animé (5 décembre 2026) ────────────────────────── */
  /*
   * Règle de l'utilisateur : « la simulation doit être réelle et bouger, avec des instruments plus réels ». Chaque page
   * montre, en plus de ses courbes exactes, le VRAI montage : générateur, interrupteur à levier qui bascule, résistor à
   * bandes, armatures du condensateur qui se chargent, bobine de cuivre, voltmètre dont l'aiguille suit la tension, et
   * les électrons qui circulent. Tout suit la même horloge d'expérience que la courbe (le spot sur la courbe) : le
   * déplacement des électrons est la charge qui a circulé, q(t) — il s'arrête quand i = 0, il repart en arrière quand i < 0.
   */
  /** L'horloge de l'expérience, en ms : un cycle de `periode` ms joué en `duree` s, puis une pause de `pause` s. */
  function horloge(periode, duree, pause = 1.2) {
    const s = performance.now() / 1000 % (duree + pause);
    return Math.min(periode, s / duree * periode);
  }
  /** Le chemin d'une maille (polyligne fermée) : longueur, et le point à l'abscisse curviligne s. */
  function maille(pts) {
    const L = []; let tot = 0;
    for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); L.push(l); tot += l; }
    return { tot, en(s) { s = ((s % tot) + tot) % tot; for (let k = 0; k < pts.length; k++) { if (s <= L[k]) { const a = pts[k], b = pts[(k + 1) % pts.length], u = L[k] ? s / L[k] : 0; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; } s -= L[k]; } return pts[0]; } };
  }
  /** Des charges sur les armatures : f > 0 → + (rouge) en haut, − (bleu) en bas ; f < 0 → l'inverse. */
  function charges(g, x, yA, yB, f) {
    const n = Math.min(6, Math.ceil(Math.abs(f) * 6 - 1e-6)), haut = f >= 0;
    const rouge = ['#ffd0d0', '#ef4444', '#7f1d1d'], bleu = ['#dbeafe', '#3b82f6', '#1e3a8a'];
    for (let k = 0; k < n; k++) {
      const xx = x + [-21, -14, -7, 7, 14, 21][k], al = Math.min(1, Math.abs(f) * 6 - k);
      LP.sphere(g, xx, yA - 8, 3.2, haut ? rouge : bleu, al); LP.sphere(g, xx, yB + 8, 3.2, haut ? bleu : rouge, al);
    }
  }
  function plaque(g, x, y) {
    const gr = g.createLinearGradient(0, y - 3, 0, y + 3); gr.addColorStop(0, '#f1f5f9'); gr.addColorStop(.5, '#94a3b8'); gr.addColorStop(1, '#475569');
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - 24, y, 50, 6); g.fillStyle = gr; g.beginPath(); g.roundRect(x - 25, y - 3, 50, 6, 2); g.fill();
  }
  /**
   * Le banc, dans la boîte (x, y) de 212 × 156 (unités du cadre). o = {
   *   type : 'RC' | 'RL' | 'LC' | 'RLC' ; t : instant de l'expérience (ms) ; K(t) : 1 ou 2 (position de l'interrupteur) ;
   *   q(t) : charge arrivée sur l'armature du haut depuis t = 0, rapportée à Q (sans unité ; dq : déplacement des électrons pour q = 1) ; f(t) : charge du condensateur / Q (−1 → 1) ;
   *   u(t) / umax : ce que lit le voltmètre (aiguille de 0 à 1 ; `zeroCentre` pour une tension qui change de signe) ;
   *   E : affichage du générateur ; ohm : valeur du résistor (bandes) ; spot(t) → [X, Y] : le spot sur la courbe }
   * À dessiner dans `dessiner` ; il n'apparaît qu'une fois la craie arrivée à lui (A.ecrit()).
   */
  function banc(c, A, o) {
    if (!A.ecrit() || !LP.generateur) return;
    const t = o.t, x = o.x, y = o.y, Lx = x + 22, Rx = x + 150, Ty = y + 34, By = y + 142, My = (Ty + By) / 2;
    const K = o.K ? o.K(t) : 1, type = o.type, avecGen = type === 'RC' || type === 'RL';
    c.direct(() => {
      const g = c.ctx;
      g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
      const fil = pts => { g.strokeStyle = '#cbd5e1'; g.lineWidth = 2.2; g.beginPath(); pts.forEach(([px, py], k) => (k ? g.lineTo(px, py) : g.moveTo(px, py))); g.stroke(); };
      // fils de la maille : à gauche (générateur ou condensateur), en haut (K puis R ou bobine), à droite, en bas
      const c1 = [x + 50, Ty], c2 = [x + 50, Ty + 32], piv = [x + 84, Ty];
      fil([[Lx, My], [Lx, Ty], c1]); fil([piv, [Rx, Ty], [Rx, By], [Lx, By], [Lx, My]]);
      if (avecGen) fil([c2, [x + 50, By]]);
      // l'interrupteur à levier qui bascule (1 : vers le générateur ; 2 : maille sans générateur)
      LP.plot(g, c1[0], c1[1]); if (avecGen) LP.plot(g, c2[0], c2[1]); LP.plot(g, piv[0], piv[1]);
      const bout = K === 1 ? c1 : avecGen ? c2 : [x + 56, Ty - 22];
      LP.levier(g, piv[0], piv[1], bout[0], bout[1]);
      g.font = `600 15px ${T.POLICE || 'sans-serif'}`; g.fillStyle = '#e2e8f0'; g.textAlign = 'center';
      g.fillText('K', piv[0] + 4, Ty + 22);
      // les dipôles
      if (avecGen) LP.generateur(g, Lx - 20, My - 30, 40, 58, o.E || '');
      if (o.G && LP.boiteG) LP.boiteG(g, Lx - 19, My - 14, 38, 28);   // le générateur d'entretien (u_G = k·i)
      if (type === 'RC') {
        g.fillStyle = '#1c2a22'; g.fillRect(Rx - 4, My - 7, 8, 14); plaque(g, Rx, My - 7); plaque(g, Rx, My + 7); charges(g, Rx, My - 7, My + 7, o.f ? o.f(t) : 0);
      }
      if (type === 'LC' || type === 'RLC') {
        g.fillStyle = '#1c2a22'; g.fillRect(Rx - 4, My - 7, 8, 14); plaque(g, Rx, My - 7); plaque(g, Rx, My + 7); charges(g, Rx, My - 7, My + 7, o.f ? o.f(t) : 0);
        g.fillStyle = '#1c2a22'; g.fillRect(x + 66, By - 4, 64, 8); LP.bobine(g, x + 68, By - 34, 60, 18);
      }
      if (type === 'RC' || type === 'RLC') { g.fillStyle = '#1c2a22'; g.fillRect(x + 96, Ty - 4, 48, 8); LP.resistor(g, x + 98, Ty - 8, 44, 16, o.ohm || 1000); }
      if (type === 'RL') {
        g.fillStyle = '#1c2a22'; g.fillRect(x + 94, Ty - 4, 54, 8); LP.bobine(g, x + 94, Ty - 34, 54, 18);
        g.fillStyle = '#1c2a22'; g.fillRect(Rx - 4, My - 24, 8, 48);
        g.save(); g.translate(Rx + 8, My - 22); g.rotate(Math.PI / 2); LP.resistor(g, 0, 0, 44, 16, o.ohm || 1000); g.restore();
      }
      // le voltmètre branché aux bornes du dipôle de droite (aiguille : ce qu'il mesure)
      const lc = type === 'LC' || type === 'RLC', mx = o.mx ?? x + 94, my = o.my ?? (lc ? My - 14 : My - 2), r = o.r ?? (lc ? 16 : 18);
      LP.cordon(g, mx + r + 3, my - 10, Rx, Ty + 12, true, 6); LP.cordon(g, mx + r + 3, my + 10, Rx, By - 12, false, 6);
      LP.borne(g, mx + r + 3, my - 10, true); LP.borne(g, mx + r + 3, my + 10, false);
      const fu = o.u ? (o.zeroCentre ? .5 + .5 * clamp(o.u(t) / o.umax, -1, 1) : clamp(o.u(t) / o.umax, 0, 1)) : 0;
      LP.cadran(g, mx, my, r, fu, 'V');
      // les électrons : ils avancent de la charge qui a circulé (sens contraire du courant conventionnel)
      const chemin = maille(K === 1 || !avecGen ? [[Lx, Ty], c1, piv, [Rx, Ty], [Rx, By], [Lx, By]] : [c2, piv, [Rx, Ty], [Rx, By], [x + 50, By]]);
      const n = Math.round(chemin.tot / 30), dep = -(o.q ? o.q(t) : 0) * (o.dq || 90);
      for (let k = 0; k < n; k++) { const [ex, ey] = chemin.en(k * chemin.tot / n + dep); if ((avecGen || o.G) && Math.abs(ex - Lx) < 2 && ey > My - (o.G ? 18 : 34) && ey < My + (o.G ? 18 : 32)) continue; LP.sphere(g, ex, ey, 3.3); }   // pas sur le boîtier
      // le spot de l'oscilloscope sur la courbe : il avance avec l'expérience
      if (o.spot) {
        const sp = o.spot(t);
        for (const [sx, sy] of Array.isArray(sp[0]) ? sp : [sp]) {
        const h = g.createRadialGradient(sx, sy, 1, sx, sy, 13); h.addColorStop(0, 'rgba(255,255,255,.95)'); h.addColorStop(.35, 'rgba(250,204,21,.7)'); h.addColorStop(1, 'rgba(250,204,21,0)');
        g.fillStyle = h; g.beginPath(); g.arc(sx, sy, 13, 0, 7); g.fill();
        }
      }
      g.restore();
    });
  }

  /* ── La page ─────────────────────────────────────────────────────────── */
  /**
   * def = { id, titre, texte, vues: { nom: { titre, dessiner(c, A), voir(A), explication } }, params: { nom: { min, max, pas, valeur, unite } },
   *         tick(dt, A) → true si l'image change (animation continue après l'écriture), apresParam(nom, A) }
   */
  function page(def) {
    const $ = id => document.getElementById(id);
    const q = new URLSearchParams(location.search), noms = Object.keys(def.vues);
    const params = {}; for (const [k, p] of Object.entries(def.params || {})) params[k] = p.valeur;
    const S = { vue: noms.includes(q.get('vue')) ? q.get('vue') : noms[0], t: 0, running: false, pause: false, fait: false, jusqua: null, motif: '', params };
    let M = {}, MM = {}, POIGNEES = [], G = { s: 1, ox: 0, oy: 0 }, sale = true, emis = 0;
    const V = () => def.vues[S.vue];
    const canvas = $('canvas'), craie = new Craie(canvas, { onresize: () => { sale = true; } });
    const btn = $('run'), fb = $('feedback');
    const A = {
      S, P: params, craie,
      get vue() { return S.vue; },
      marque(nom) { MM[nom] = craie.cur; return A; },
      /** Déjà écrit à l'instant courant de la craie ? */
      ecrit() { return !Number.isFinite(craie.t) || craie.t >= craie.cur; },
      poignee(id, x, y, bouger, o = {}) {
        if (!A.ecrit()) return;
        POIGNEES.push({ id, x, y, r: o.r ?? 22, bouger });
        craie.direct(() => {
          const g = craie.ctx, coul = T.COULEURS[o.couleur || 'jaune'];
          g.save(); g.globalAlpha = .22; g.fillStyle = coul; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill();
          g.globalAlpha = 1; g.fillStyle = coul; g.beginPath(); g.arc(x, y, 6.5, 0, 7); g.fill();
          g.strokeStyle = coul; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 11, 0, 7); g.stroke(); g.restore();
        });
      },
      sale() { sale = true; },
      dire: (s, k) => bulle(fb, propre(s), k),
    };
    function moments() { const o = {}; for (const [k, v] of Object.entries(M)) o[k] = +v.toFixed(2); return o; }
    function dessiner() {
      const W = craie.W, H = craie.H; if (W < 2 || H < 2) return true;
      craie.debut(7, S.t);
      const s = Math.min(W / VW, H / VH), ox = (W - VW * s) / 2, oy = (H - VH * s) / 2;
      craie.ctx.translate(ox, oy); craie.ctx.scale(s, s); G = { s, ox, oy };
      craie.echelle = s; craie.tailleMin = 15; craie.cadre = { w: VW, h: VH, haut: 0 };
      MM = {}; POIGNEES = [];
      V().dessiner(craie, A);
      MM.fin = craie.cur + .4;
      M = MM;
      return craie.fin();
    }
    const statut = () => (S.running ? 'running' : S.fait ? 'finished' : S.pause ? 'paused' : 'idle');
    function etiquette() { btn.textContent = S.running ? 'Pause' : S.fait ? 'Rejouer' : S.pause ? 'Reprendre' : 'Lancer'; }
    const etat = () => ({
      simulation_status: statut(), current_variant: S.vue, vue: S.vue, vue_titre: V().titre,
      time_s: +Math.min(S.t, M.fin || 0).toFixed(2), moments: moments(), parameters: { vue: S.vue, ...S.params },
      ce_qui_se_voit: (V().voir ? V().voir(A) : V().titre) + (S.motif ? ` (arrêt sur « ${S.motif} »)` : ''),
    });
    const config = {
      id: def.id, version: '1.0', title: def.titre, variants: noms.map(id => ({ id, label: def.vues[id].titre })),
      commands: ['start', 'pause', 'resume', 'reset', 'play_until', 'set_time', 'set_parameters'],
      command_schema: {
        play_until: { moment: 'nom d’un moment (voir moments de l’état)', time_s: 'secondes' }, set_time: { time_s: 'secondes' },
        set_parameters: { vue: noms.join(' | '), ...Object.fromEntries(Object.entries(def.params || {}).map(([k, p]) => [k, `${p.min}..${p.max} (pas ${p.pas}${p.unite ? ' ' + p.unite : ''})`])) },
      },
    };
    const expl = {}; for (const n of noms) if (def.vues[n].explication) expl[n] = def.vues[n].explication;
    if (Object.keys(expl).length) T.explication(expl);
    const pont = protocole({ id: def.id, commandes: config.commands, config, texte: def.texte, etat, progression: () => (S.fait ? 1 : M.fin ? clamp(S.t / M.fin, 0, 1) : 0), executer });
    const emettre = () => { emis = performance.now(); pont.emettre(); };
    function start() { S.t = 0; S.running = true; S.pause = false; S.fait = false; S.jusqua = null; S.motif = ''; etiquette(); A.dire(V().titre); pont.noter('start', { vue: S.vue }); emettre(); sale = true; }
    function pause() { if (!S.running) return; S.running = false; S.pause = true; S.jusqua = null; etiquette(); A.dire('Arrêt sur image.'); pont.noter('pause', { time_s: +S.t.toFixed(2) }); emettre(); }
    function resume() { if (S.running) return; if (!S.pause || S.fait) return start(); S.running = true; S.pause = false; S.motif = ''; etiquette(); pont.noter('resume'); emettre(); }
    function reset() { S.t = 0; S.running = false; S.pause = false; S.fait = false; S.jusqua = null; S.motif = ''; etiquette(); A.dire(''); pont.noter('reset'); emettre(); sale = true; }
    function finir() { S.running = false; S.fait = true; S.pause = false; S.jusqua = null; S.t = 1e6; etiquette(); A.dire(V().fin ? V().fin(A) : (V().voir ? V().voir(A) : V().titre), 'good'); pont.noter('measurement', { vue: S.vue, ...S.params }); emettre(); }
    function playUntil(p) {
      if (M.fin === undefined) dessiner();
      const cible = p.moment != null && p.moment in M ? M[p.moment] : +p.time_s;
      if (!Number.isFinite(cible)) return;
      if (cible >= M.fin - 1e-6) { if (!S.fait) { if (!S.running) { S.running = true; S.pause = false; } S.jusqua = null; etiquette(); emettre(); } return; }
      if (S.fait || S.t > cible) { S.t = 0; S.fait = false; }
      S.running = true; S.pause = false; S.jusqua = cible; S.motif = p.moment || ''; etiquette(); pont.noter('play_until', p); emettre(); sale = true;
    }
    function setTime(p) {
      if (M.fin === undefined) dessiner();
      const t = p.moment != null && p.moment in M ? M[p.moment] : +p.time_s; if (!Number.isFinite(t)) return;
      S.t = clamp(t, 0, M.fin); S.running = false; S.jusqua = null; S.fait = S.t >= M.fin - 1e-6; S.pause = !S.fait; if (S.fait) S.t = 1e6;
      etiquette(); pont.noter('set_time', { time_s: t }); emettre(); sale = true;
    }
    function setParameters(p = {}) {
      if (p.vue && def.vues[p.vue] && p.vue !== S.vue) { S.vue = p.vue; reset(); start(); }
      const changes = [];
      for (const [k, d] of Object.entries(def.params || {})) {
        if (p[k] == null || !Number.isFinite(+p[k])) continue;
        S.params[k] = +(Math.round(clamp(+p[k], d.min, d.max) / d.pas) * d.pas).toFixed(4); changes.push(k);
      }
      if (changes.length && def.apresParam) def.apresParam(changes, A);
      pont.noter('set_parameters', { ...p }); sale = true; emettre();
    }
    function executer(cmd, p = {}) {
      ({ start, pause, resume, reset, play_until: () => playUntil(p), set_time: () => setTime(p), set_parameters: () => setParameters(p) })[cmd]?.();
    }
    A.setParameters = setParameters;
    btn.onclick = () => (S.running ? pause() : S.fait ? start() : S.pause ? resume() : start());
    const local = (x, y) => [(x - G.ox) / G.s, (y - G.oy) / G.s];
    let tenu = null;
    glisser(canvas, {
      toucher: (x, y) => { const [lx, ly] = local(x, y); const h = POIGNEES.find(h => Math.hypot(lx - h.x, ly - h.y) < h.r); return h ? h.id : null; },
      bouger: (id, x, y) => { const h = POIGNEES.find(h => h.id === id); if (!h) return; const [lx, ly] = local(x, y); h.bouger(lx, ly); tenu = id; sale = true; },
      lacher: () => { if (!tenu) return; tenu = null; pont.noter('set_parameters', { ...S.params }); if (V().voir) A.dire(V().voir(A)); emettre(); },
    });
    let prev = performance.now();
    (function image(now) {
      const dt = Math.min(.1, (now - prev) / 1000); prev = now;
      if (S.running) {
        S.t += dt * VITESSE; sale = true;
        if (S.jusqua != null && S.t >= S.jusqua) { S.t = S.jusqua; S.running = false; S.pause = true; S.jusqua = null; etiquette(); A.dire(`Arrêt sur image : ${S.motif || 'instant demandé'}.`); emettre(); }
      }
      if (def.tick && (S.fait || S.pause) && def.tick(dt, A)) sale = true;
      if (sale) { sale = false; const fini = dessiner(); if (S.running && fini && S.t >= M.fin) finir(); }
      if (S.running && now - emis > 500) emettre();
      requestAnimationFrame(image);
    })(prev);
    etiquette();
    return A;
  }

  window.Elec = { page, banc, horloge, graphe, trace, lecture, fil, resistorH, resistorV, condoV, bobineV, bobineH, generateurV, boiteG, tension, courant, resultat, fx, clamp, GR, VW, VH };
})();
