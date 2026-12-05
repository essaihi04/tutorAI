/* ============================================================ SVT · 2ᵉ Bac PC BIOF · Croisements de drosophiles
   Cours « Lois statistiques de la transmission des caractères héréditaires : monohybridisme et dihybridisme » et
   « Hérédité liée au sexe et non liée au sexe » (backend/data/curriculum/svt.json, chapitres lois_mendel et heredite_liee_sexe ;
   cadre de référence SVT PC, sous-domaine 2.4 : lignée pure et lignée sauvage, hybridation, croisement-test, échiquiers de
   croisement, dominance, hérédité liée au sexe et non liée au sexe).
   Matériel : flacons d'élevage (milieu nutritif, bouchon de mousse), lignées pures de drosophiles (sauvage : ailes longues,
   corps gris, yeux rouges ; vg : ailes vestigiales ; vg eb : ailes vestigiales et corps ebony (noir) ; w : yeux blancs, gène
   porté par le chromosome X), éthériseur et flacon d'éther, loupe binoculaire, plaque de tri, pinceau, compteur, morgue.
   Gènes : vg (chromosome II) et eb (chromosome III) sont indépendants ; w est porté par X (mâle XY hémizygote).
   Constantes (Ashburner, « Drosophila : a laboratory handbook », 2005 ; Bloomington Drosophila Stock Center) :
     cycle de l'œuf à l'adulte ≈ 10 jours à 25 °C (larves dans le milieu de J+1 à J+5, pupes sur la paroi de J+5 à J+9,
     émergence des adultes de J+9,5 à J+13) ; une femelle devient réceptive ≈ 8 h après l'émergence : des « femelles
     vierges » sont isolées dans les 8 h qui suivent l'émergence ; une femelle stocke le sperme : déjà fécondée, une partie
     de ses descendants a pour père un mâle de sa lignée (préséance du dernier mâle ≈ 80 % : Gromko et al., 1984 ; on garde
     20 % de descendants du premier mâle) ; ≈ 45 à 60 descendants par femelle dans un flacon ; la F1 née dans le flacon se
     reproduit à son tour : des descendants de la génération suivante émergent à partir de J+20 ; éther : endormissement en
     ≈ 30 s ; une mouche non endormie s'envole, sauf si ses ailes sont vestigiales (elle ne vole pas).
   Aléa pédagogique : effectifs tirés au sort (loi multinomiale) autour des proportions théoriques ; les proportions observées
   s'en écartent un peu, d'autant plus que l'effectif est faible.
   Simplifications signalées : le temps est accéléré (calendrier « + jours ») ; la récolte de 5 femelles ou de 5 mâles se fait
   en un geste (endormissement, tri des sexes sous la loupe, pinceau). */
const GENES = ["vg", "eb", "w"];
const GN = { vg: ["vg+", "vg", "ailes longues", "ailes vestigiales"], eb: ["eb+", "eb", "corps gris", "corps ebony (noir)"], w: ["w+", "w", "yeux rouges", "yeux blancs"] };
const STOCK = { // lignées pures : allèles 1 = sauvage (+), 0 = muté ; vg, eb (paires), w (chromosome X)
  sv: { t: "Lignée sauvage", s: "[vg+ eb+ w+]", d: "ailes longues · corps gris · yeux rouges", g: "1111", x: "1", col: "#2b7a3d" },
  vg: { t: "Lignée vg", s: "[vg]", d: "ailes vestigiales", g: "0011", x: "1", col: "#2a5aa8" },
  vgeb: { t: "Lignée vg eb", s: "[vg eb]", d: "ailes vestigiales · corps ebony", g: "0000", x: "1", col: "#4a3a8a" },
  w: { t: "Lignée w", s: "[w]", d: "yeux blancs (gène lié à X)", g: "1111", x: "0", col: "#b23a2a" },
};
const STOCKS = Object.keys(STOCK), NFL = 8, NPICK = 5, CL = (v, a, b) => Math.max(a, Math.min(b, v));
const EM0 = 9.5, EM1 = 13, NEXTGEN = 20, LATEPICK = 19, NMIN = 100; // émergence (J+), génération suivante (J+), effectif conseillé
/* ------------------------------------------------------------ génétique : génotype = sexe + paire vg + paire eb + X (2 chez ♀, 1 chez ♂) */
const srt = (a, b) => (a >= b ? a + b : b + a);
const stockKey = (n, s) => s + STOCK[n].g + (s === "F" ? STOCK[n].x + STOCK[n].x : STOCK[n].x);
function gametes(k) { const v = k.slice(1, 3), e = k.slice(3, 5), x = k[0] === "F" ? k.slice(5, 7) : k[5] + "Y", o = {}; for (const a of v) for (const b of e) for (const c of x) { const g = a + b + c; o[g] = (o[g] || 0) + 1 / 8; } return o; }
function child(eg, sp) { const m = sp[2] === "Y"; return (m ? "M" : "F") + srt(eg[0], sp[0]) + srt(eg[1], sp[1]) + (m ? eg[2] : srt(eg[2], sp[2])); }
function crossD(fd, md) { const o = {}; for (const f in fd) for (const m in md) { const gf = gametes(f), gm = gametes(m); for (const a in gf) for (const b in gm) { const c = child(a, b); o[c] = (o[c] || 0) + fd[f] * md[m] * gf[a] * gm[b]; } } return o; }
function mixD(a, b, k) { const o = {}; for (const x in a) o[x] = (o[x] || 0) + a[x] * (1 - k); for (const x in b) o[x] = (o[x] || 0) + b[x] * k; return o; }
function sexD(d, s) { const o = {}; let t = 0; for (const k in d) if (k[0] === s) { o[k] = d[k]; t += d[k]; } if (!t) return null; for (const k in o) o[k] /= t; return o; }
const phen = (k) => ({ vg: k.slice(1, 3).includes("1"), eb: k.slice(3, 5).includes("1"), w: k.slice(5).includes("1"), s: k[0] });
const single = (d) => { if (!d) return null; const ks = Object.keys(d).filter((k) => d[k] > 1e-9); return ks.length === 1 ? ks[0] : null; };
function multinom(d, n) { const ks = Object.keys(d), o = {}; ks.forEach((k) => (o[k] = 0)); for (let i = 0; i < n; i++) { let r = Math.random(), j = 0; for (; j < ks.length - 1; j++) { r -= d[ks[j]]; if (r < 0) break; } o[ks[j]]++; } return o; }
const clsKey = (k, genes, sx) => genes.map((g) => (phen(k)[g] ? "1" : "0")).join("") + (sx ? k[0] : "");
function clsName(c, genes) { const b = genes.map((g, i) => (c[i] === "1" ? GN[g][0] : GN[g][1])), s = c.length > genes.length ? (c[genes.length] === "F" ? " ♀" : " ♂") : ""; return genes.length ? "[" + b.join(" ") + "]" + s : "toutes" + s; }
const clsDesc = (c, genes) => genes.map((g, i) => (c[i] === "1" ? GN[g][2] : GN[g][3])).join(", ");
function gamName(g, genes) { return genes.map((n) => (n === "vg" ? (g[0] === "1" ? "vg+" : "vg") : n === "eb" ? (g[1] === "1" ? "eb+" : "eb") : g[2] === "Y" ? "Y" : g[2] === "1" ? "Xw+" : "Xw")).join(" "); }
function genoName(k, genes) { return genes.map((n) => { if (n === "w") { const x = k.slice(5); return k[0] === "F" ? "Xw" + (x[0] === "1" ? "+" : "") + "/Xw" + (x[1] === "1" ? "+" : "") : "Xw" + (x === "1" ? "+" : "") + "/Y"; } const p = n === "vg" ? k.slice(1, 3) : k.slice(3, 5); return n + (p[0] === "1" ? "+" : "") + "/" + n + (p[1] === "1" ? "+" : ""); }).join(" "); }
function gamOptions(genes) { let o = [""]; for (const n of genes) { const al = n === "w" ? ["Xw+", "Xw", "Y"] : [n + "+", n]; o = o.flatMap((p) => al.map((a) => (p ? p + " " : "") + a)); } return o; }

const pr = (w, h, par, x, y, z, lines, ...r) => print(w, h, par, x, y, z, lines.map((l) => Object.assign({}, l, { s: Math.min(l.s || 0.42, (0.92 * w) / (0.6 * Math.max(1, l.t.length) * h)) })), ...r);
const VR = 0.0125, VH = 0.095, FOOD = 0.022, PLUG = 0.074; // flacon d'élevage Ø 25 mm × 95 mm, milieu nutritif, bouchon de mousse
const SR = { x: -0.6, z: -0.13, dx: 0.05 }, CR = { x: -0.38, z: -0.15, dx: 0.046 }, ETH = { x: 0.06, z: 0.0 }, ETB = { x: 0.08, z: -0.2 }, LP = { x: 0.31, z: -0.1 }, MG = { x: 0.53, z: -0.17 }, CAL = { x: -0.6, z: 0.12 };
const PLATE = () => [LP.x, 0.031, LP.z + 0.05];
let g0 = null, DOT = null;
const noRay = (o) => { o.raycast = () => {}; return o; }; /* points des mouches : pas de clic (seuil de 1 m par défaut) */
const dotMat = (color, size) => { if (!DOT) DOT = canvasTex(64, 64, (x) => { x.clearRect(0, 0, 64, 64); x.fillStyle = "#fff"; x.beginPath(); x.ellipse(32, 32, 26, 18, 0.5, 0, 7); x.fill(); }); return new THREE.PointsMaterial({ color, size, map: DOT, alphaTest: 0.5, sizeAttenuation: true }); };
function vialLabelTex(lines, band) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 200; const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8;
  const draw = (ls, bd) => { const x = c.getContext("2d"); x.fillStyle = "#fbfaf4"; x.fillRect(0, 0, 512, 200); x.fillStyle = bd; x.fillRect(0, 0, 512, 34); x.textAlign = "center"; x.textBaseline = "middle";
    ls.forEach((l, i) => { x.fillStyle = l.c || "#111"; let s = l.s || 40; x.font = `${l.b ? 700 : 500} ${s}px Arial`; while (x.measureText(l.t).width > 470 && s > 14) { s -= 2; x.font = `${l.b ? 700 : 500} ${s}px Arial`; } x.fillText(l.t, 256, l.y || 64 + i * 46); }); t.needsUpdate = true; };
  draw(lines, band); t.redraw = draw; return t;
}
function makeVial(parent, x, z, label, band) {
  const V = new THREE.Group(); V.position.set(x, 0, z); parent.add(V);
  const gl = lathe([[0, 0.001], [VR - 0.0015, 0], [VR, 0.002], [VR, VH - 0.002], [VR + 0.0008, VH], [VR - 0.0004, VH + 0.0006], [VR - 0.0009, VH - 0.002], [VR - 0.0009, 0.0025], [0, 0.0025]], M.glass, V, 0, 0, 0, 36); gl.castShadow = false; gl.renderOrder = 2;
  const food = cyl(VR - 0.0011, VR - 0.0011, FOOD - 0.003, std(0xc79a4e, 0.85), V, 0, 0.0025 + (FOOD - 0.003) / 2, 0, 32); food.castShadow = false;
  cyl(VR - 0.0012, VR - 0.0012, 0.0006, std(0xb5853d, 0.9), V, 0, FOOD - 0.0002, 0, 32).castShadow = false;
  const plug = new THREE.Group(); plug.position.set(0, PLUG, 0); V.add(plug); cyl(VR - 0.0006, VR - 0.0009, 0.026, std(0xeedfae, 0.95), plug, 0, 0.011, 0, 28);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283; sph(0.0011, std(0xe2cf96, 1), plug, Math.cos(a) * (VR - 0.0008), 0.018 + (i % 3) * 0.004, Math.sin(a) * (VR - 0.0008)).castShadow = false; }
  const tex = vialLabelTex(label, band); const lb = mesh(new THREE.CylinderGeometry(VR + 0.0004, VR + 0.0004, 0.022, 36, 1, true, -1.1, 2.2), std(0xffffff, 0.7, 0, { map: tex }), V, 0, 0.04, 0); lb.castShadow = false;
  const mk = (col, sz) => { const p = noRay(new THREE.Points(new THREE.BufferGeometry(), dotMat(col, sz))); p.renderOrder = 3; V.add(p); return p; };
  V.userData = { plug, tex, ad: mk(0x2e2218, 0.0032), lv: mk(0xf4f1e6, 0.0022), pu: mk(0x8a5a2b, 0.0028), key: "" };
  box(0.026, 0.1, 0.026, new THREE.MeshBasicMaterial({ visible: false }), V, 0, 0.05, 0).castShadow = false;
  return V;
}
function pts(p, list) { const a = new Float32Array(list.length * 3); list.forEach((q, i) => a.set(q, i * 3)); p.geometry.setAttribute("position", new THREE.BufferAttribute(a, 3)); p.geometry.computeBoundingSphere(); p.visible = list.length > 0; }
function rngS(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 100003) / 100003; }; }
function vialPts(V, nA, nL, nP, seed) { // mouches sur la paroi, larves dans le milieu, pupes collées au verre
  const k = nA + "|" + nL + "|" + nP; if (V.userData.key === k) return; V.userData.key = k; const R = rngS(seed);
  const wall = (y0, y1, r) => { const a = R() * 6.283, y = y0 + R() * (y1 - y0); return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  pts(V.userData.ad, Array.from({ length: nA }, () => wall(0.053, PLUG - 0.003, VR - 0.0022)));
  pts(V.userData.lv, Array.from({ length: nL }, () => { const a = R() * 6.283, r = R() * (VR - 0.003); return [Math.cos(a) * r, FOOD - 0.001 - R() * 0.004, Math.sin(a) * r]; }));
  pts(V.userData.pu, Array.from({ length: nP }, () => wall(FOOD + 0.004, 0.06, VR - 0.0016)));
}

function buildBench(g) {
  g0 = g; M.rubber = std(0x15171a, 0.9); M.keyGrey = std(0x4b525b, 0.5); M.lcdBezel = std(0x111317, 0.35);
  // --- portoirs : lignées pures (4 flacons) et flacons de croisement (8 flacons vides au milieu nutritif)
  const rack = (cx, cz, n, dx, col) => { const R = new THREE.Group(); R.position.set(cx, 0, cz); g.add(R); const w = n * dx + 0.02;
    rbox(w, 0.012, 0.05, 0.004, std(col, 0.55), R, (n - 1) * dx / 2, 0.006, 0); rbox(w, 0.006, 0.05, 0.003, std(col, 0.55), R, (n - 1) * dx / 2, 0.024, 0);
    for (const sx of [-1, 1]) rbox(0.006, 0.026, 0.04, 0.002, std(col, 0.55), R, (n - 1) * dx / 2 + sx * (w / 2 - 0.004), 0.016, 0); return R; };
  rack(SR.x, SR.z, 4, SR.dx, 0x2d6f9e); rack(CR.x, CR.z, NFL, CR.dx, 0xd9dde2);
  X.stock = {}; STOCKS.forEach((n, i) => { const S = STOCK[n], V = makeVial(g, SR.x + i * SR.dx, SR.z, [{ t: "LIGNÉE PURE", b: true, s: 26, c: "#fff", y: 18 }, { t: S.t, b: true, s: 44, y: 76 }, { t: S.s, b: true, s: 38, c: S.col, y: 122 }, { t: S.d, s: 26, c: "#333", y: 168 }], S.col);
    V.position.y = 0.012; X.stock[n] = V; tool(n, V, [0, 0.13, 0]); vialPts(V, 22, 10, 9, 11 + i * 7); });
  pr(0.2, 0.014, g, SR.x + 1.5 * SR.dx, 0.0125, SR.z + 0.038, [{ t: "LIGNÉES PURES · 25 °C", b: true, s: 0.8, c: "#e8eef6" }]).rotation.x = -Math.PI / 2;
  X.fl = []; for (let i = 0; i < NFL; i++) { const V = makeVial(g, CR.x + i * CR.dx, CR.z, [{ t: "Flacon " + (i + 1), b: true, s: 44 }, { t: "vide", s: 32 }], "#5d6670"); V.position.y = 0.012; X.fl.push(V); tool("f" + i, V, [0, 0.13, 0]); }
  pr(0.36, 0.014, g, CR.x + 3.5 * CR.dx, 0.0125, CR.z + 0.038, [{ t: "FLACONS D'ÉLEVAGE · MILIEU NUTRITIF", b: true, s: 0.8, c: "#1d2836" }]).rotation.x = -Math.PI / 2;
  // --- flacon d'éther (verre ambré, bouchon strié) et éthériseur (bocal + entonnoir, coton au fond)
  const E = new THREE.Group(); E.position.set(ETB.x, 0, ETB.z); g.add(E); X.etherB = E;
  const amber = new THREE.MeshPhysicalMaterial({ color: 0x7a3a0c, roughness: 0.1, transparent: true, opacity: 0.82, clearcoat: 1 });
  lathe([[0, 0], [0.024, 0], [0.026, 0.004], [0.026, 0.07], [0.016, 0.085], [0.011, 0.088], [0.011, 0.1], [0, 0.1]], amber, E, 0, 0, 0, 40).castShadow = false;
  const eliq = cyl(0.0235, 0.0235, 0.05, liquidMat(0xb8d4ef, 0.55), E, 0, 0.027, 0, 32); eliq.castShadow = false; eliq.renderOrder = 3.5; X.eliq = eliq;
  X.etherCap = knurlCap(E, 0.0125, 0.016, M.black, 0, 0.106, 0, 24); X.etherCap.userData.home = X.etherCap.position.clone();
  mesh(new THREE.CylinderGeometry(0.0263, 0.0263, 0.045, 40, 1, true, -1.2, 2.4), std(0xffffff, 0.6, 0, { map: canvasTex(768, 384, (x, w, h) => {
    x.fillStyle = "#fbfbf8"; x.fillRect(0, 0, w, h); x.fillStyle = "#c8302b"; x.fillRect(0, 0, w, 54); x.fillStyle = "#fff"; x.font = "bold 30px Arial"; x.textAlign = "left"; x.fillText("ANESTHÉSIQUE POUR DROSOPHILES", 22, 38);
    x.fillStyle = "#111"; x.font = "bold 66px Arial"; x.fillText("Éther", 26, 132); x.font = "32px Arial"; x.fillStyle = "#333"; ["éthoxyéthane (C₂H₅)₂O", "très inflammable · vapeurs", "loin de toute flamme", "refermer après usage"].forEach((l, i) => x.fillText(l, 26, 186 + i * 42));
    const cx = w - 120, cy = 205, s = 82; x.save(); x.translate(cx, cy); x.rotate(Math.PI / 4); x.fillStyle = "#d81e1e"; x.fillRect(-s, -s, 2 * s, 2 * s); x.fillStyle = "#fff"; x.fillRect(-s + 10, -s + 10, 2 * s - 20, 2 * s - 20); x.restore();
    x.fillStyle = "#111"; x.beginPath(); x.moveTo(cx, cy - 58); x.bezierCurveTo(cx + 42, cy - 14, cx + 36, cy + 36, cx, cy + 40); x.bezierCurveTo(cx - 36, cy + 36, cx - 42, cy - 14, cx, cy - 58); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.ellipse(cx, cy + 16, 14, 20, 0, 0, 7); x.fill(); x.fillStyle = "#111"; x.fillRect(cx - 50, cy + 46, 100, 8);
  }) }), E, 0, 0.035, 0).castShadow = false;
  tool("ether", E, [0, 0.14, 0]);
  const T = new THREE.Group(); T.position.set(ETH.x, 0, ETH.z); g.add(T); X.eth = T;
  lathe([[0, 0], [0.026, 0], [0.028, 0.004], [0.028, 0.06], [0.022, 0.07], [0.017, 0.074], [0.017, 0.082], [0, 0.082]], M.glass, T, 0, 0, 0, 40).castShadow = false;
  X.cotMat = std(0xf6f4ee, 1); X.cotton = cyl(0.022, 0.024, 0.01, X.cotMat, T, 0, 0.0065, 0, 24); // coton : il se mouille (teinte grise bleutée, brillant) quand l'éther y coule
  for (let i = 0; i < 10; i++) sph(0.006, X.cotMat, T, Math.cos(i) * 0.014, 0.011, Math.sin(i * 1.7) * 0.014).castShadow = false;
  X.wetSpot = noRay(mesh(new THREE.CircleGeometry(0.0205, 28), new THREE.MeshBasicMaterial({ color: 0x8aa3bd, transparent: true, opacity: 0, depthWrite: false }), T, 0, 0.0118, 0)); X.wetSpot.rotation.x = -Math.PI / 2; X.wetSpot.castShadow = false; X.wetSpot.renderOrder = 3;
  const fun = new THREE.Group(); fun.position.set(0, 0.078, 0); T.add(fun); X.funnel = fun;
  lathe([[0.006, 0], [0.0075, 0], [0.0075, 0.02], [0.03, 0.05], [0.0315, 0.052], [0.0285, 0.052], [0.006, 0.022]], std(0xf2f4f6, 0.35, 0, { side: THREE.DoubleSide }), fun, 0, 0, 0, 36);
  pr(0.05, 0.012, T, 0, 0.04, 0.0287, [{ t: "ÉTHÉRISEUR", b: true, s: 0.9, c: "#1d2836" }]);
  tool("eth", T, [0, 0.16, 0]);
  // --- loupe binoculaire et plaque de tri
  const Lp = new THREE.Group(); Lp.position.set(LP.x, 0, LP.z); g.add(Lp); X.loupe = Lp;
  rbox(0.17, 0.026, 0.2, 0.008, std(0x2b2f35, 0.45), Lp, 0, 0.013, 0.01); feet(Lp, 0.14, 0.17);
  cyl(0.034, 0.034, 0.002, std(0x0f1113, 0.3), Lp, 0, 0.0265, 0.05, 32);
  cyl(0.009, 0.009, 0.24, M.steel, Lp, 0, 0.146, -0.07, 20);
  rbox(0.05, 0.05, 0.05, 0.008, std(0xe4e6e8, 0.4), Lp, 0, 0.18, -0.06);
  for (const sx of [-1, 1]) { const k = cyl(0.014, 0.014, 0.012, M.black, Lp, sx * 0.034, 0.18, -0.06, 24); k.rotation.z = Math.PI / 2; }
  const H = new THREE.Group(); H.position.set(0, 0.2, 0.0); Lp.add(H);
  rbox(0.07, 0.05, 0.12, 0.012, std(0xeceef0, 0.35), H, 0, 0.0, 0.0);
  cyl(0.02, 0.018, 0.04, std(0x24272b, 0.4), H, 0, -0.045, 0.045, 28); cyl(0.016, 0.016, 0.004, std(0x0b1c2a, 0.1, 0.4), H, 0, -0.066, 0.045, 28);
  for (const sx of [-1, 1]) { const e = cyl(0.009, 0.01, 0.06, std(0x1b1d20, 0.4), H, sx * 0.016, 0.042, -0.025, 24); e.rotation.x = -0.75; const r = cyl(0.011, 0.011, 0.012, M.rubber, H, sx * 0.016, 0.064, -0.05, 24); r.rotation.x = -0.75; }
  pr(0.06, 0.012, H, 0, -0.005, 0.0606, [{ t: "LOUPE ×10 – ×40", b: true, s: 0.8, c: "#1d2836" }]);
  const lamp = cyl(0.012, 0.014, 0.012, std(0xfff7d6, 0.3, 0, { emissive: 0xfff2c0, emissiveIntensity: 0.6 }), H, 0, -0.03, 0.07, 20); lamp.rotation.x = 0.6;
  tool("loupe", Lp, [0, 0.31, 0]);
  const Pl = new THREE.Group(); Pl.position.set(...PLATE()); g.add(Pl); X.plate = Pl;
  rbox(0.07, 0.004, 0.06, 0.002, std(0xf7f7f3, 0.25), Pl, 0, 0.002, 0);
  box(0.08, 0.02, 0.07, new THREE.MeshBasicMaterial({ visible: false }), Pl, 0, 0.01, 0).castShadow = false;
  tool("plate", Pl, [0, 0.05, 0]);
  // --- pinceau, compteur à main, morgue
  const B = new THREE.Group(); B.position.set(LP.x + 0.13, 0.006, LP.z + 0.17); B.rotation.set(0, 0.4, Math.PI / 2); g.add(B); X.brush = B;
  cyl(0.0028, 0.0034, 0.13, std(0xb3462e, 0.45), B, 0, 0.065, 0, 14); cyl(0.0032, 0.0028, 0.012, M.steel, B, 0, 0.136, 0, 14); cyl(0.0026, 0.0006, 0.016, std(0x3a2a1c, 0.9), B, 0, 0.15, 0, 12);
  box(0.02, 0.17, 0.02, new THREE.MeshBasicMaterial({ visible: false }), B, 0, 0.08, 0).castShadow = false; tool("brush", B, [0, 0.07, 0]);
  const C = new THREE.Group(); C.position.set(LP.x + 0.15, 0, LP.z + 0.06); g.add(C); X.counter = C;
  cyl(0.022, 0.022, 0.022, std(0xd9dde2, 0.2, 1), C, 0, 0.011, 0, 32); cyl(0.0045, 0.0045, 0.014, std(0xd9dde2, 0.2, 1), C, 0, 0.029, 0, 14); cyl(0.007, 0.007, 0.004, std(0xd9dde2, 0.2, 1), C, 0, 0.038, 0, 16);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.0025, 10, 28), std(0xd9dde2, 0.2, 1)); ring.position.set(0, 0.011, -0.03); ring.rotation.x = Math.PI / 2; C.add(ring);
  rbox(0.03, 0.012, 0.002, 0.002, M.lcdBezel, C, 0, 0.012, 0.0225); X.cntLcd = lcd(0.026, 0.009, C, 0, 0.012, 0.0237, "#111", "#f1f1ea"); X.cntLcd.set("0000");
  tool("counter", C, [0, 0.07, 0]);
  const Mg = new THREE.Group(); Mg.position.set(MG.x, 0, MG.z); g.add(Mg); X.morgue = Mg;
  lathe([[0, 0], [0.03, 0], [0.032, 0.004], [0.032, 0.07], [0.029, 0.074], [0.029, 0.08], [0, 0.08]], M.glass, Mg, 0, 0, 0, 40).castShadow = false;
  const ml = cyl(0.0305, 0.0305, 0.03, liquidMat(0xd9b84a, 0.62), Mg, 0, 0.018, 0, 32); ml.castShadow = false; ml.renderOrder = 3.5;
  wrapLabel(0.0325, 0.022, Mg, 0, 0.052, 0, [{ t: "MORGUE", b: true, s: 0.42 }, { t: "huile · mouches comptées", s: 0.3 }], "#f4ead0").castShadow = false;
  tool("morgue", Mg, [0, 0.13, 0]);
  // --- calendrier (salle à 25 °C, temps accéléré)
  const K = new THREE.Group(); K.position.set(CAL.x, 0, CAL.z); K.rotation.y = 0.35; g.add(K); X.cal = K;
  const st = rbox(0.11, 0.09, 0.012, 0.004, std(0x2c3e50, 0.5), K, 0, 0.045, -0.01); st.rotation.x = -0.25;
  const pc = document.createElement("canvas"); pc.width = 512; pc.height = 420; const ptx = new THREE.CanvasTexture(pc); ptx.encoding = THREE.sRGBEncoding; X.calPage = { c: pc, t: ptx, k: "" };
  const pg = mesh(new THREE.PlaneGeometry(0.1, 0.082), std(0xffffff, 0.7, 0, { map: ptx }), K, 0, 0.047, -0.0025); pg.rotation.x = -0.25; pg.castShadow = false; X.calMesh = pg;
  for (const sx of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.004, 0.0009, 6, 14), M.steel); r.position.set(sx * 0.03, 0.087, 0.0); K.add(r); }
  tool("cal", K, [0, 0.12, 0]);
  // --- cahier de TP
  const cah = rbox(0.21, 0.008, 0.27, 0.002, std(0x2c5f9e, 0.6), g, 0.6, 0.004, 0.16); cah.rotation.y = -0.1;
  pr(0.19, 0.25, cah, 0, 0.0045, 0, [{ t: "TP · Croisements de drosophiles", b: true, s: 0.042, y: 0.07 }, { t: "lignée pure : homozygote pour les gènes étudiés", s: 0.03, y: 0.14 }, { t: "monohybridisme : F1 homogène (dominance)", s: 0.031, y: 0.22 }, { t: "F1 × F1 → F2 : 3/4 – 1/4", b: true, s: 0.036, y: 0.3 }, { t: "croisement-test : F1 × récessif → 1/2 – 1/2", s: 0.031, y: 0.38 }, { t: "dihybridisme (gènes indépendants) :", s: 0.031, y: 0.47 }, { t: "F2 : 9/16 – 3/16 – 3/16 – 1/16", b: true, s: 0.034, y: 0.54 }, { t: "test-cross : 1/4 – 1/4 – 1/4 – 1/4", s: 0.031, y: 0.62 }, { t: "gène lié à X : ♂ XY hémizygote", s: 0.031, y: 0.71 }, { t: "croisements réciproques ≠ → lié au sexe", b: true, s: 0.031, y: 0.79 }, { t: "proportion = effectif ÷ effectif total", s: 0.031, y: 0.88 }], "#f6f3ea", "#223").rotation.x = -Math.PI / 2;
  glassEdges(g);
}

/* ------------------------------------------------------------ état physique : flacons, mouches, éthériseur, plaque de tri */
const ST = {};
const newFlask = (i) => ({ i, fem: null, mal: null, t0: null, parents: false, parKeys: null, kids: null, nom: null, nomF: null, nomM: null, genes: [], out: { k: {}, g: {} }, count: null, ans: { p: {}, i: null, e: false }, earlyOut: null, lateUse: false, parUse: false });
const rel = (fl) => (fl.t0 == null ? -1 : ST.day - fl.t0);
const em = (fl) => (fl.t0 == null || !fl.kids ? 0 : CL((rel(fl) - EM0) / (EM1 - EM0), 0, 1)); // part des descendants déjà nés
const lateF = (fl) => (fl.t0 == null || !fl.kids ? 0 : CL((rel(fl) - NEXTGEN) / 3, 0, 1)); // génération suivante née dans le flacon
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
function adults(fl, all) { // adultes présents dans le flacon (descendants nés, parents s'ils sont encore là, génération suivante)
  const o = {}, add = (k, n) => { if (n > 0) o[k] = (o[k] || 0) + n; }, e = em(fl), l = lateF(fl);
  if (fl.kids) { for (const k in fl.kids.final) add(k, Math.round(fl.kids.final[k] * e) - (all ? 0 : fl.out.k[k] || 0)); if (l > 0) for (const k in fl.kids.d2) add(k, Math.round(fl.kids.N * 0.9 * l * fl.kids.d2[k]) - (all ? 0 : fl.out.g[k] || 0)); }
  if (fl.parents && fl.parKeys) for (const k in fl.parKeys) add(k, fl.parKeys[k]);
  return o;
}
function normD(o) { const t = sum(o), d = {}; if (!t) return null; for (const k in o) d[k] = o[k] / t; return d; }
const nSex = (o, s) => Object.keys(o).filter((k) => k[0] === s).reduce((a, k) => a + o[k], 0);
function takeAll(fl) { // on vide le flacon de ses adultes (comptage ou retrait des parents)
  const a = adults(fl), e = em(fl), l = lateF(fl), meta = { parents: fl.parents, late: l > 0.02, early: !!fl.kids && e < 0.95, rel: rel(fl) };
  if (fl.kids) { for (const k in fl.kids.final) fl.out.k[k] = Math.round(fl.kids.final[k] * e); if (l > 0) for (const k in fl.kids.d2) fl.out.g[k] = Math.round(fl.kids.N * 0.9 * l * fl.kids.d2[k]); }
  fl.parents = false; return { a, meta };
}
const srcFl = (src) => (src[0] === "@" ? ST.fl[+src.slice(1)] : null);
const srcName = (src) => (src[0] === "@" ? "f" + src.slice(1) : src);
function srcLabel(src) { if (src[0] !== "@") return { sv: "sauvage", vg: "vg", vgeb: "vg eb", w: "w" }[src]; const fl = srcFl(src), r = role(fl); return (r && /1$/.test(r) ? "F1" : r && /2$/.test(r) && r[0] !== "C" ? "F2" : "descendants") + " (fl. " + (fl.i + 1) + ")"; }
const srcGenes = (src) => (src[0] === "@" ? srcFl(src).genes : []);
function srcNom(src, s) { if (src[0] !== "@") return stockKey(src, s); const fl = srcFl(src); return fl.nom ? single(sexD(fl.nom, s)) : null; }
function srcDist(src, s) { if (src[0] !== "@") return { [stockKey(src, s)]: 1 }; const fl = srcFl(src), d = normD(adults(fl, true)); return d ? sexD(d, s) : null; } // la population du flacon (prélèvement à l'émergence)
function srcAvail(src, s) { if (src[0] !== "@") return true; const fl = srcFl(src); return em(fl) >= 0.3 && nSex(adults(fl, true), s) >= NPICK; }
function diffGenes(a, b) { const o = []; if (!a || !b) return o; if (a.slice(1, 3) !== b.slice(1, 3)) o.push("vg"); if (a.slice(3, 5) !== b.slice(3, 5)) o.push("eb"); if (a.slice(5) !== b[5] + b[5]) o.push("w"); return o; }
function role(fl) { // place du flacon dans le protocole : A (monohybridisme vg), B (dihybridisme vg eb), C (gène w lié à X)
  if (!fl || !fl.fem || !fl.mal) return null; const r = (src) => (src[0] === "@" ? role(srcFl(src)) : src), f = r(fl.fem.src), m = r(fl.mal.src), pair = (a, b) => (f === a && m === b) || (f === b && m === a);
  if (pair("vg", "sv")) return "A1"; if (pair("vgeb", "sv")) return "B1"; if (f === "sv" && m === "w") return "C1"; if (f === "w" && m === "sv") return "C2";
  if (f === "A1" && m === "A1") return "A2"; if (pair("A1", "vg")) return "A3"; if (f === "B1" && m === "B1") return "B2"; if (pair("B1", "vgeb")) return "B3";
  if (f === "C1" && m === "C1") return "C1F2"; if (f === "C2" && m === "C2") return "C2F2"; return "X";
}
const ROLE_T = { A1: "P : monohybridisme (ailes)", A2: "F1 × F1 → F2 (monohybridisme)", A3: "croisement-test (monohybridisme)", B1: "P : dihybridisme (ailes, corps)", B2: "F1 × F1 → F2 (dihybridisme)", B3: "croisement-test (dihybridisme)", C1: "P : ♀ sauvage × ♂ w (yeux)", C2: "P réciproque : ♀ w × ♂ sauvage", C1F2: "F1 × F1 du croisement C1", C2F2: "F1 × F1 du croisement réciproque", X: "croisement libre" };
const flOfRole = (r) => ST.fl.find((f) => f.t0 != null && role(f) === r) || null;
function startCross(fl) {
  fl.t0 = ST.day; fl.parents = true; const F = fl.fem, Mm = fl.mal;
  let d = crossD(F.d, Mm.d); if (!F.virgin && F.mates) d = mixD(d, crossD(F.d, F.mates), 0.2); // femelles déjà fécondées par les mâles de leur flacon
  const N = Array.from({ length: F.n }, () => 45 + Math.floor(Math.random() * 16)).reduce((a, b) => a + b, 0);
  const dF = sexD(d, "F"), dM = sexD(d, "M");
  fl.kids = { d, N, final: multinom(d, N), d2: dF && dM ? crossD(dF, dM) : d };
  fl.parKeys = Object.assign({}, multinom(F.d, F.n)); const pm = multinom(Mm.d, Mm.n); for (const k in pm) fl.parKeys[k] = (fl.parKeys[k] || 0) + pm[k];
  fl.nomF = F.nom; fl.nomM = Mm.nom; fl.nom = F.nom && Mm.nom ? crossD({ [F.nom]: 1 }, { [Mm.nom]: 1 }) : null;
  const gs = new Set([...srcGenes(F.src), ...srcGenes(Mm.src), ...diffGenes(F.nom, Mm.nom)]); fl.genes = GENES.filter((g) => gs.has(g));
}
function resetState() { /*fini-reset*/ ST.fini = false;
  if (STEP) { STEP.skip.clear(); STEP.focus = null; }
  Object.assign(ST, { q: [], busy: false, ev: [], flags: {}, attempts: (ST.attempts || 0) + 1, demo: false, cur: null, guide: ST.guide == null ? true : ST.guide, clk: 0, camNext: null,
    day: 0, dayT: 0, eth: { charge: 0, sample: null, fl: null, asleep: false, tS: 0, dry: false }, plate: null, target: 0, morgN: 0, fl: Array.from({ length: NFL }, (_, i) => newFlask(i)),
    miss: { p: 0, i: 0, e: 0 }, tblShown: false, ethDryUse: 0, chain: [], noBusy: false, ethSoon: false });
  if (!X.fl) return;
  for (const k in TOOLS) { const t = TOOLS[k]; if (!t || !t.home) continue; t.obj.position.copy(t.home); t.obj.rotation.copy(t.homeRot); }
  X.fl.forEach((V) => { V.userData.key = ""; V.userData.plug.position.set(0, PLUG, 0); V.userData.plug.rotation.set(0, 0, 0); V.userData.lbl = ""; });
  X.etherCap.position.copy(X.etherCap.userData.home); X.etherCap.rotation.set(0, 0, 0); X.calPage.k = "";
  X.cntLcd.set("0000"); X.plateKey = ""; X.ethKey = ""; X.sortVis = null; X.cotWetT = 0; X.streamOn = false; X.eliq.scale.y = 1; X.eliq.position.y = 0.027;
  FALL.length = 0; DROPS.length = 0; if (FS.pools) FS.pools.forEach((P) => { P.list.length = 0; P.key = ""; P.hold = false; }); FS.dirty = true;
  if (L.ctl) L.ctl.enabled = true; $("#events").innerHTML = ""; renderTable(); drawLoupe(true);
}

/* ------------------------------------------------------------ explications */
const WHY = {
  lignee: `<p>Une <b>lignée pure</b> est homozygote pour les gènes étudiés : croisés entre eux, ses individus donnent toujours le même phénotype. La <b>lignée sauvage</b> porte les allèles les plus fréquents dans la nature (notés +) : ailes longues [vg+], corps gris [eb+], yeux rouges [w+]. Les lignées mutantes portent les allèles vg (ailes vestigiales), eb (corps ebony, noir) et w (yeux blancs, gène porté par le chromosome X).</p>`,
  vierges: `<p>Pour un croisement contrôlé, les femelles doivent être <b>vierges</b> : on les isole dans les <b>8 heures</b> qui suivent leur émergence, avant qu'elles deviennent réceptives. Une femelle garde le sperme du mâle qui l'a fécondée : si elle a déjà été fécondée dans son flacon d'origine, une partie de ses descendants n'a pas le père choisi.</p>`,
  nonVierge: `<p><b>Femelles non vierges</b> : déjà fécondées par les mâles de leur flacon d'origine, elles stockent leur sperme. Environ 20 % de leurs descendants ont pour père un mâle de leur lignée et non le mâle choisi : la F1 n'est plus homogène, les proportions sont faussées. Pour un F1 × F1, ce n'est pas grave (les frères sont aussi des F1) ; pour la génération P et le croisement-test, il faut des femelles vierges.</p>`,
  males: `<p>On ajoute <b>5 mâles</b> dans le flacon des femelles. On reconnaît le mâle sous la loupe : plus petit, abdomen arrondi au bout noir, peigne sexuel sur les pattes antérieures. La femelle est plus grande, abdomen pointu et rayé.</p>`,
  ether: `<p>L'<b>éthériseur</b> : on imbibe de quelques gouttes d'<b>éther</b> le coton du fond, puis on y fait tomber les mouches par l'entonnoir : elles s'endorment en une trentaine de secondes et restent immobiles plusieurs minutes. L'éther est <b>très inflammable</b> : aucune flamme, flacon refermé aussitôt, salle aérée.</p>`,
  etherSec: `<p><b>Éthériseur sec</b> : l'éther s'est évaporé du coton, les mouches ne s'endorment pas. Versées sur la plaque, elles s'envolent. Il faut imbiber à nouveau le coton de quelques gouttes d'éther.</p>`,
  endormir: `<p>On <b>endort</b> tous les adultes du flacon : le flacon débouché est retourné sur l'entonnoir de l'éthériseur et tapoté, les mouches tombent sur le coton imbibé d'éther et s'endorment. Ensuite seulement, on les verse sur la plaque de tri pour les observer à la loupe.</p>`,
  envol: `<p><b>Mouches non endormies</b> : sur la plaque, elles s'envolent aussitôt. Seules celles aux <b>ailes vestigiales</b> restent, car elles ne volent pas : l'échantillon est faible et <b>biaisé</b> (trop de [vg]), les proportions sont fausses. On endort toujours les mouches à l'éther avant de les trier.</p>`,
  temps: `<p>À 25 °C, le cycle de développement dure environ <b>10 jours</b> : œufs, larves dans le milieu nutritif (J+1 à J+5), pupes collées à la paroi (J+5 à J+9), puis émergence des adultes de J+9,5 à J+13. Le temps est <b>accéléré</b> ici : le calendrier avance de plusieurs jours en quelques secondes.</p>`,
  parents: `<p>Vers <b>J+7</b>, quand les larves sont nombreuses dans le milieu, on <b>retire les parents</b> du flacon (morgue). Sinon, ils seraient comptés avec leurs descendants et l'on mélangerait deux générations.</p>`,
  parentsIn: `<p><b>Parents laissés dans le flacon</b> : au moment du comptage, les parents sont encore là et sont comptés avec les descendants (une F1 « non homogène » par exemple), et les mouches prélevées pour le croisement suivant peuvent être des parents. On retire toujours les parents vers J+7.</p>`,
  tropTot: `<p><b>Parents retirés trop tôt</b> : les femelles n'ont pas eu le temps de pondre (une femelle pond pendant plusieurs jours) ; il y aura peu de descendants, l'effectif sera trop faible.</p>`,
  emergence: `<p>Les descendants émergent entre J+9,5 et J+13. On compte quand l'émergence est <b>terminée</b> (vers J+13), mais avant J+20 : à partir de J+20, les descendants nés dans le flacon ont eux-mêmes des descendants.</p>`,
  tard: `<p><b>Générations mélangées</b> : après J+20, les descendants nés dans le flacon se sont reproduits entre eux et leurs propres descendants émergent. Le comptage (ou le prélèvement) mélange deux générations : les proportions sont faussées.</p>`,
  tri: `<p>Sous la <b>loupe binoculaire</b>, on sépare les mouches endormies au <b>pinceau</b> en tas, un par phénotype (forme des ailes, couleur du corps, couleur des yeux). Le pinceau évite d'abîmer les mouches.</p>`,
  triSexe: `<p>Pour un gène porté par le chromosome X, on trie aussi par <b>sexe</b> : la répartition des phénotypes n'est pas la même chez les femelles (XX) et chez les mâles (XY, hémizygotes : un seul allèle s'exprime).</p>`,
  sexes: `<p><b>Sexes confondus</b> pour un croisement mettant en jeu le gène w (chromosome X) : sans le tri par sexe, on ne voit pas que les phénotypes se répartissent différemment chez les ♀ et les ♂, et l'on ne peut pas montrer que le gène est lié au sexe.</p>`,
  compteur: `<p>Le <b>compteur</b> à main : un clic par mouche. Les effectifs de chaque tas s'inscrivent dans le tableau, avec l'effectif total.</p>`,
  effectif: `<p><b>Effectif trop faible</b> (moins de 100 mouches) : les proportions observées s'écartent beaucoup des proportions théoriques par le seul hasard. Les lois de Mendel sont <b>statistiques</b> : il faut un grand nombre de descendants.</p>`,
  morgue: `<p>Les mouches comptées vont à la <b>morgue</b> (flacon d'huile ou d'alcool) : on ne les remet jamais dans un flacon d'élevage, elles fausseraient les croisements suivants.</p>`,
  F1: `<p><b>Génération P</b> : deux lignées pures qui diffèrent par un caractère. Toute la F1 a le même phénotype (F1 <b>homogène</b>) : l'allèle qui s'exprime est <b>dominant</b>, l'autre est récessif. Les individus F1 sont hétérozygotes (vg+/vg) : première loi de Mendel (uniformité des hybrides de première génération).</p>`,
  F2: `<p><b>F1 × F1 → F2</b> : chaque F1 (vg+/vg) produit deux types de gamètes équiprobables, vg+ et vg (pureté des gamètes). L'échiquier donne 3/4 [vg+] et 1/4 [vg] : deuxième loi de Mendel.</p><p class="eq">F2 : 3/4 [vg+] – 1/4 [vg]</p>`,
  testcross: `<p><b>Croisement-test</b> : on croise la F1 avec un individu de la lignée <b>récessive</b> (vg/vg), qui ne donne que des gamètes vg. Les phénotypes des descendants traduisent directement les gamètes de la F1 : 1/2 [vg+] – 1/2 [vg], donc la F1 est hétérozygote.</p><p class="eq">F1 × [vg] → 1/2 [vg+] – 1/2 [vg]</p>`,
  dihybride: `<p><b>Dihybridisme</b> : deux couples d'allèles (vg+/vg, eb+/eb). Les deux gènes sont portés par deux paires de chromosomes différentes : ils sont <b>indépendants</b>. À la méiose, la F1 forme 4 types de gamètes équiprobables (1/4 chacun) : c'est le <b>brassage interchromosomique</b>.</p><p class="eq">F2 : 9/16 – 3/16 – 3/16 – 1/16 · test-cross : 1/4 – 1/4 – 1/4 – 1/4</p>`,
  lieX: `<p><b>Hérédité liée au sexe</b> : le gène w est porté par le chromosome X (absent du Y). Le mâle XY est <b>hémizygote</b> : son unique allèle s'exprime. Les deux croisements réciproques donnent des résultats <b>différents</b> : ♀ [w+] × ♂ [w] → F1 toute [w+] ; ♀ [w] × ♂ [w+] → F1 : ♀ [w+] et ♂ [w].</p>`,
  reciproque: `<p><b>Croisements réciproques non comparés</b> : pour savoir si un gène est lié au sexe, on réalise les deux croisements réciproques (on inverse le sexe des parents de chaque lignée) et l'on compare les résultats, en triant les sexes. S'ils sont identiques, le gène est autosomal ; s'ils diffèrent, il est porté par le chromosome X.</p>`,
  noSex: `<p>Un flacon qui ne contient qu'un seul sexe ne donne pas de descendants : il faut des femelles <b>et</b> des mâles.</p>`,
  proportion: `<p>La <b>proportion</b> d'un phénotype est son effectif divisé par l'effectif total. On la compare à la proportion théorique de l'échiquier (0,75 ; 0,25 ; 0,5 ; 0,5625 ; 0,1875 ; 0,0625…).</p><p class="eq">proportion = effectif du phénotype ÷ effectif total</p>`,
  echiquier: `<p>L'<b>échiquier de croisement</b> : en ligne, les gamètes de la femelle ; en colonne, ceux du mâle, avec leurs proportions. Chaque case donne le génotype et le phénotype d'un descendant ; on en déduit les proportions théoriques.</p>`,
  interp: `<p>On interprète une répartition en la comparant aux proportions théoriques : F1 homogène (dominance) ; 3/4 – 1/4 (F1 × F1) ; 1/2 – 1/2 (croisement-test) ; 9/3/3/1 et 1/1/1/1 (deux gènes indépendants) ; répartition différente selon le sexe (gène lié à X). Une répartition très éloignée de tous ces cas signale une erreur de manipulation.</p>`,
  bilan: `<p>Les lois de Mendel sont <b>statistiques</b> : un couple d'allèles se sépare à la formation des gamètes, chaque gamète n'en reçoit qu'un. Monohybridisme : F1 homogène, F2 3/4 – 1/4, test-cross 1/2 – 1/2. Deux gènes indépendants : 9/16 – 3/16 – 3/16 – 1/16 et 1/4 × 4. Gène lié à X : croisements réciproques différents.</p>`,
};
const TOOL_HELP = [
  ["Lignées pures", "Sauvage [vg+ eb+ w+], vg (ailes vestigiales), vg eb (ailes vestigiales, corps ebony), w (yeux blancs, chromosome X). Clic : prélever 5 femelles vierges, 5 femelles déjà fécondées ou 5 mâles."],
  ["Flacons d'élevage", "Milieu nutritif, bouchon de mousse. On y met 5 ♀ et 5 ♂ ; on retire les parents vers J+7 ; on endort les descendants pour les compter (J+13)."],
  ["Éther et éthériseur", "Quelques gouttes d'éther sur le coton ; les mouches y tombent par l'entonnoir et s'endorment ≈ 30 s. Très inflammable."],
  ["Loupe binoculaire et plaque de tri", "Observation des mouches endormies : ailes, corps, yeux, sexe. Tri au pinceau en tas, un par phénotype."],
  ["Pinceau et compteur", "Le pinceau sépare les mouches sans les abîmer ; le compteur donne l'effectif de chaque tas."],
  ["Morgue", "Flacon d'huile : on y met les mouches comptées ; on ne les remet jamais en élevage."],
  ["Calendrier", "Le temps s'accélère : + 1, + 3, + 7 jours. Cycle de 10 jours à 25 °C."],
];
const dayTxt = () => "J" + Math.floor(ST.day + 1e-6);
function log(kind, txt, why) { const w = why ? WHY[why] : ""; ST.ev.push({ kind, txt, why }); const d = document.createElement("div"); d.className = "ev " + kind; d.innerHTML = `<span class="t">${dayTxt()}</span>${txt}${w ? '<button type="button">Pourquoi ?</button><div class="why">' + w + "</div>" : ""}`; if (w) d.querySelector("button").onclick = () => d.classList.toggle("open"); $("#events").prepend(d); }
function once(flag, kind, txt, why) { if (ST.flags[flag]) return; ST.flags[flag] = true; log(kind, txt, why); }
function toast(msg, kind = "") { const t = $("#toast"); t.textContent = msg; t.className = "show " + kind; clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 3400); }

/* ------------------------------------------------------------ caméra */
const CAMS = { wide: { p: [0.0, 0.72, 1.02], t: [0.0, 0.02, -0.04] }, stocks: { p: [-0.5, 0.26, 0.26], t: [-0.53, 0.06, -0.13] }, crosses: { p: [-0.2, 0.3, 0.36], t: [-0.22, 0.06, -0.15] },
  eth: { p: [0.07, 0.3, 0.4], t: [0.07, 0.06, -0.08] }, loupe: { p: [0.4, 0.32, 0.32], t: [0.4, 0.03, -0.05] }, cal: { p: [-0.55, 0.22, 0.38], t: [-0.6, 0.05, 0.1] }, morgue: { p: [0.47, 0.26, 0.2], t: [0.47, 0.06, -0.12] } };
let camFocus = null, camBusy = false;
const look = (k) => { camFocus = k; const c = CAMS[k]; focusCam(typeof c === "function" ? c() : c); };
const flCam = (i) => ({ p: [CR.x + i * CR.dx + 0.02, 0.18, CR.z + 0.24], t: [CR.x + i * CR.dx, 0.06, CR.z] });
/*legende*/ /* légende d'une vue d'observation : chaque objet ou résultat est nommé (étiquette + trait de rappel), sans donner la réponse attendue dans le tableau */
const RESVIEW = {}; // expérience finie (bilan vu) : clic sur un objet → vue de son résultat, légendée (RESVIEW[outil] = clé de vue)
const LEGS = {}; // LEGS[clé de vue] = [{ at: () => [x, y, z] (repère de la paillasse), t: "nom", m: "précision", c: "#couleur", on: () => vrai si affichée }]
/*leg-btn*/ /* bouton « Masquer / Afficher la légende » (demande de l'enseignant, nov. 2026) : visible dès qu'une légende existe pour la vue ; légende masquée par défaut, le choix est gardé d'une manip à l'autre */
function legBtn(avail) {
  let b = document.getElementById("legBtn");
  if (!b) {
    window.__legOff = true; try { window.__legOff = localStorage.getItem("labLegOn") !== "1"; } catch (e) {} // légende masquée jusqu'à ce que l'élève la demande (demande de l'enseignant)
    const st = document.createElement("style"); st.textContent = '#legBtn{position:fixed;left:50%;top:100px;transform:translateX(-50%);z-index:6;font:700 13px "Atkinson Hyperlegible",Arial,sans-serif;padding:6px 14px;border-radius:999px;border:1px solid #c9d2dc;background:#fff;color:#1d2836;box-shadow:0 2px 8px rgba(0,0,0,.25);cursor:pointer}#legBtn:hover{background:#eef3f8}#legBtn.off{top:62px}#legBtn[hidden]{display:none}@media (max-width:640px),(max-height:440px){#legBtn,#legBtn.off{top:auto;bottom:10px;left:14px;transform:none;font-size:12px;padding:5px 10px}}'; document.head.appendChild(st);
    b = document.createElement("button"); b.id = "legBtn"; b.type = "button"; document.body.appendChild(b);
    b.onclick = (e) => { e.stopPropagation(); window.__legOff = !window.__legOff; try { localStorage.setItem("labLegOn", window.__legOff ? "0" : "1"); } catch (er) {} legBtn(true); };
  }
  if (b.hidden !== !avail) b.hidden = !avail;
  const t = window.__legOff ? "🏷 Afficher la légende" : "🏷 Masquer la légende"; if (b.textContent !== t) { b.textContent = t; b.classList.toggle("off", !!window.__legOff); }
}
function legendTick() {
  let el = document.getElementById("labLeg");
  if (!el) {
    el = document.createElement("div"); el.id = "labLeg"; el.innerHTML = '<svg></svg><div class="ttl">Légende</div><div class="tags"></div>'; document.body.appendChild(el);
    const st = document.createElement("style"); st.textContent = '#labLeg{position:fixed;inset:0;pointer-events:none;z-index:4}#labLeg[hidden]{display:none}#labLeg svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}#labLeg .tag{position:absolute;transform:translateY(-50%);background:rgba(255,255,255,.96);color:#18202b;font:700 13px/1.25 "Atkinson Hyperlegible",Arial,sans-serif;padding:5px 9px;border-radius:7px;border-left:5px solid var(--c);box-shadow:0 2px 10px rgba(0,0,0,.28);max-width:min(280px,38vw)}#labLeg .tag small{display:block;font-weight:400;font-size:12px;color:#3c4652}#labLeg .tag.L{transform:translate(-100%,-50%);border-left:0;border-right:5px solid var(--c);text-align:right}#labLeg .ttl{position:absolute;left:50%;top:62px;transform:translateX(-50%);background:#1d2836;color:#fff;font:700 14px "Atkinson Hyperlegible",Arial,sans-serif;padding:6px 14px;border-radius:999px;box-shadow:0 2px 10px rgba(0,0,0,.3)}@media (max-width:640px),(max-height:440px){#labLeg .tag{font-size:11px;padding:3px 6px}#labLeg .tag small{font-size:10px}}';
    document.head.appendChild(st);
  }
  const list = (LEGS[camFocus] || []).filter((i) => (!i.on || i.on()) && (!i.fin || ST.fini)), ov = document.getElementById("overlay"); // fin : résultat, montré seulement quand l'expérience est finie
  const can = list.length > 0 && !L.tw && !ST.q.length && !(ov && ov.hidden === false); legBtn(can); const show = can && !window.__legOff;
  el.hidden = !show; if (!show) return; el.querySelector(".ttl").textContent = list.some((i) => i.fin) ? "Résultat de l'expérience" : "Légende";
  const W = window.innerWidth, H = window.innerHeight, P = (a) => { const v = L.g.localToWorld(new THREE.Vector3(a[0], a[1], a[2])).project(L.cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H, v.z]; };
  const val = (v) => (typeof v === "function" ? v() : v), it = list.map((i) => { const a = P(i.at()); return { ...i, t: val(i.t), m: val(i.m), a, s: a[0] < W / 2 ? "L" : "R" }; }).filter((i) => i.a[2] < 1);
  for (const side of ["L", "R"]) { const g = it.filter((i) => i.s === side).sort((a, b) => a.a[1] - b.a[1]); g.forEach((i, k) => { i.x = side === "L" ? Math.min(...g.map((j) => j.a[0])) - 60 : Math.max(...g.map((j) => j.a[0])) + 60; i.y = i.a[1]; if (k && i.y - g[k - 1].y < 46) i.y = g[k - 1].y + 46; }); }
  const tags = el.querySelector(".tags"); tags.innerHTML = it.map((i) => `<div class="tag ${i.s}" style="--c:${i.c || "#5d6670"};left:${i.x}px;top:${i.y}px">${i.t}${i.m ? "<small>" + i.m + "</small>" : ""}</div>`).join("");
  const box = (id) => { const e = document.getElementById(id); return e && !e.hidden && e.offsetWidth ? e.getBoundingClientRect() : null; }, gb = box("instr") || box("demo"), tb = box("exao"); // les étiquettes restent hors du guide et du tableau
  [...tags.children].forEach((t, k) => { const i = it[k], w = t.offsetWidth, lb = gb && i.y < gb.bottom + 20 ? gb.right + 6 : 8, rb = tb && i.y < tb.bottom + 20 ? tb.left - 6 : W - 8; if (i.s === "L" && i.x - w < lb) i.x = w + lb; if (i.s === "R" && i.x + w > rb) i.x = rb - w; t.style.left = i.x + "px"; });
  el.querySelector("svg").innerHTML = it.map((i) => `<line x1="${i.a[0]}" y1="${i.a[1]}" x2="${i.x}" y2="${i.y}" stroke="${i.c || "#5d6670"}" stroke-width="2"/><circle cx="${i.a[0]}" cy="${i.a[1]}" r="4" fill="none" stroke="${i.c || "#5d6670"}" stroke-width="2"/>`).join("");
}
/*camera-produit*/ /* produit utilisé : la caméra montre d'abord son étiquette (nom lisible), puis le geste en entier */
const CAM_FIX = new Set(["@lbl", "@pour", "@obs"]); // vues fixes : la caméra ne suit pas l'objet qui bouge
function camLabel(obj, side = null, up = 0.55) { // side null : on essaie plusieurs côtés et on garde le premier d'où l'étiquette n'est pas cachée
  const b = new THREE.Box3().setFromObject(obj), c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3()); L.g.worldToLocal(c);
  const d = Math.max(sz.y, sz.x) * 1.5 + 0.11; c.y -= sz.y * 0.1;
  const at = (s) => ({ p: [c.x + Math.sin(s) * d * 0.9, c.y + d * up, c.z + Math.cos(s) * d * 0.9], t: [c.x, c.y, c.z] });
  if (side != null) return at(side);
  const mine = new Set(); obj.traverse((o) => mine.add(o)); const rc = new THREE.Raycaster(), W = (a) => L.g.localToWorld(new THREE.Vector3(a[0], a[1], a[2]));
  for (const s of [0, 0.55, -0.55, 0.95, -0.95, 1.35, -1.35]) {
    const k = at(s), p = W(k.p), t = W(k.t), dir = t.clone().sub(p), dist = dir.length(); rc.set(p, dir.normalize()); rc.far = dist - 0.01;
    const hit = rc.intersectObjects(L.g.children, true).find((h) => { const o = h.object, m = o.material; if (mine.has(o) || !o.visible || !m || m.visible === false) return false; let q = o; while (q) { if (!q.visible) return false; q = q.parent; } return !(m.transparent && m.opacity < 0.5); });
    if (!hit) return k;
  }
  return at(0);
}
const camPour = (N, k = 1) => ({ p: [N.x - 0.01, N.y + 0.12 - 0.07 * (k - 1), N.z + 0.44 * k], t: [N.x - 0.045, N.y - 0.03 - 0.07 * (k - 1), N.z] });
function showProduct(obj, after, trigger, side, up, wait = 0.9) { CAMS["@lbl"] = camLabel(obj, side, up); look("@lbl"); if (wait > 0) ST.q.push({ obj: new THREE.Object3D(), to: [0, 0, 0], dur: wait, up: 0 }); ST.camNext = after ? { obj: trigger || obj, cam: after } : null; }
function lookAt(key, cam) { CAMS[key] = cam; look(key); }
const isBusy = () => !ST.noBusy && (ST.busy || ST.q.length > 0 || (ST.chain && ST.chain.length > 0));
const busyToast = () => { toast("Attends la fin du geste."); return true; };
/* ------------------------------------------------------------ étapes libres (demande de l'enseignant, nov. 2026)
   L'élève peut passer une étape ou changer l'ordre. Le guide d'origine (suggestAll) est parcouru dans l'ordre conseillé :
   la première étape qui n'est pas passée est proposée, les étapes passées sont franchies. « Passer l'étape » retire du
   guide tout ce geste ; « Rétablir » le fait revenir. Quand l'élève agit sur l'objet d'une étape plus loin, le guide le
   suit : il propose les étapes de cet objet tant qu'il en reste, puis revient à l'ordre conseillé sans déplacer la caméra.
   La dernière étape (bilan, Évaluer) ne se passe pas. */
var STEP = { list: null, first: false, found: null, skip: new Set(), focus: null };
const STEP_STOP = {}, stepKey = (g) => g.k + "|" + g.on, skipKey = (g) => g.why || g.k, stepSkipped = (g) => STEP.skip.has(skipKey(g));
function __step(g) {
  if (!g) return;
  if (STEP.first) { if (!stepSkipped(g)) { STEP.found = g; throw STEP_STOP; } return; }
  if (STEP.list && !STEP.list.some((h) => stepKey(h) === stepKey(g))) STEP.list.push(g);
}
function allSteps() { STEP.list = []; try { suggestAll(); } catch (e) { console.error(e); } const l = STEP.list; STEP.list = null; return l; }
function firstStep() { STEP.first = true; STEP.found = null; try { suggestAll(); } catch (e) { if (e !== STEP_STOP) console.error(e); } STEP.first = false; return STEP.found; }
function suggest() {
  const all = allSteps(), last = all[all.length - 1]; let g = firstStep() || last;
  if (STEP.focus) { const f = all.slice(0, -1).find((s) => s.on === STEP.focus && !stepSkipped(s)); if (f) g = f; else { STEP.focus = null; if (g) g = Object.assign({}, g, { cam: null }); } }
  const u = $("#btnUnskip"); if (u) { u.hidden = !STEP.skip.size; u.textContent = "↺ Rétablir les étapes passées (" + STEP.skip.size + ")"; }
  const sk = $("#btnSkip"); if (sk) sk.hidden = !g || !last || stepKey(g) === stepKey(last);
  if (g && STEP.quiet > performance.now()) g = Object.assign({}, g, { cam: null }); // juste après un clic, la caméra reste sur l'objet cliqué
  return g || { on: null, k: "Libre", t: "Manipule librement, puis clique sur Évaluer.", why: "" };
}
function stepFollow(name) {
  if (!name || ST.demo) return; const g = firstStep(); if (g && g.on === name) { STEP.focus = null; return; }
  STEP.focus = allSteps().slice(0, -1).some((s) => s.on === name && !stepSkipped(s)) ? name : null;
}
function stepButtons() {
  const sk = $("#btnSkip"), u = $("#btnUnskip"); if (!sk || sk.dataset.on) return; sk.dataset.on = "1";
  sk.onclick = () => { const g = ST.cur; if (!g || !g.on) return; STEP.skip.add(skipKey(g)); if (STEP.focus === g.on) STEP.focus = null; log("info", "Étape passée : « " + g.k + " ». Le guide ne la propose plus (« Rétablir » la fait revenir).", typeof WHY !== "undefined" && WHY[g.why] ? g.why : undefined); toast("Étape passée : " + g.k + ". Tu restes libre de la faire quand tu veux.", ""); };
  u.onclick = () => { STEP.skip.clear(); STEP.focus = null; toast("Le guide reprend toutes les étapes.", ""); };
}
/* ------------------------------------------------------------ cadrages automatiques (demande de l'enseignant, nov. 2026)
   Clic sur un instrument : la caméra cadre l'expérience où il sert (la vue de l'étape du guide qui l'utilise, sinon l'objet
   lui-même, vu de la même direction). Mesure lancée : la caméra se place face à l'écran de l'appareil (CAMS.scr). */
function frameOf(obj, k = 2.6) {
  const b = new THREE.Box3(), bb = new THREE.Box3(); obj.updateWorldMatrix(true, true);
  obj.traverseVisible((o) => { if (!o.isMesh || !o.geometry) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.union(bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); });
  if (b.isEmpty()) { obj.getWorldPosition(b.min); b.max.copy(b.min); }
  const c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), d = clamp(Math.max(s.x, s.y, s.z) * k, 0.22, 0.8);
  const dir = L.cam.position.clone().sub(L.ctl.target); dir.y = Math.max(dir.y, 0.5 * Math.hypot(dir.x, dir.z)); dir.normalize();
  const p = c.clone().addScaledVector(dir, d); return { p: [p.x, p.y - BENCH, p.z], t: [c.x, c.y - BENCH, c.z] };
}
function frameScreen(m, d = 0.36) {
  m.updateWorldMatrix(true, false); const c = m.getWorldPosition(new THREE.Vector3()), n = new THREE.Vector3(0, 0, 1).transformDirection(m.matrixWorld);
  const p = c.clone().addScaledVector(n.multiplyScalar(0.9).add(new THREE.Vector3(0, 0.42, 0)).normalize(), d); return { p: [p.x, p.y - BENCH, p.z], t: [c.x, c.y - BENCH, c.z] };
}
function focusTool(name) {
  /*resultat*/ if (ST.fini && typeof RESVIEW !== "undefined" && RESVIEW[name] && !ST.demo) { STEP.quiet = performance.now() + 4000; look(RESVIEW[name]); return; } // expérience finie : résultat légendé
  if (typeof resolveName === "function") name = resolveName(name);
  if (!name || ST.demo || !TOOLS[name]) return;
  STEP.quiet = performance.now() + 1500; const s = allSteps().slice(0, -1).find((g) => g.on === name && g.cam && CAMS[g.cam]); if (s) { look(s.cam); return; }
  CAMS.__obj = frameOf(TOOLS[name].obj); look("__obj");
}
function cadrages() { CAMS.scr = CAMS.loupe; }
/* ------------------------------------------------------------ guide : protocole conseillé, calculé d'après l'état */
const PLANS = { A: [["A1", "vg", "sv"], ["A2", "A1", "A1"], ["A3", "A1", "vg"]], B: [["B1", "vgeb", "sv"], ["B2", "B1", "B1"], ["B3", "B1", "vgeb"]], C: [["C1", "sv", "w"], ["C2", "w", "sv"]] };
const ROLE_K = { A1: "Croisement P", A2: "F1 × F1", A3: "Croisement-test", B1: "P · dihybridisme", B2: "F1 × F1 · dihybridisme", B3: "Test-cross · dihybridisme", C1: "♀ sauvage × ♂ w", C2: "Croisement réciproque" };
const srcFor = (spec) => (STOCK[spec] ? spec : flOfRole(spec) ? "@" + flOfRole(spec).i : null);
const readyRole = (r) => { const fl = flOfRole(r); return fl && fl.count && rel(fl) >= EM1 - 0.5 && rel(fl) < NEXTGEN ? fl : null; };
const pendingFl = () => ST.fl.find((f) => f.t0 == null && (f.fem || f.mal)) || null;
const firstEmpty = () => { const f = ST.fl.find((x) => x.t0 == null && !x.fem && !x.mal); return f ? f.i : -1; };
const tgtFl = () => { const t = ST.fl[ST.target]; if (t && t.t0 == null) return t; const p = pendingFl(); if (p) return p; const e = firstEmpty(); return e >= 0 ? ST.fl[e] : null; };
const srcTxt = (src) => (src[0] === "@" ? "la " + srcLabel(src) : "la lignée " + srcLabel(src));
function setupSteps(p) { // un seul geste par croisement : clic sur le flacon cible → 5 ♀ vierges + 5 ♂ endormis et placés au pinceau
  const [r, fs, ms] = p; if (flOfRole(r)) return;
  if ((!STOCK[fs] && !readyRole(fs)) || (!STOCK[ms] && !readyRole(ms))) return;
  const f = srcFor(fs), m = srcFor(ms), pt = pendingFl(), T = tgtFl(); if (!T) return;
  if (pt) { if (!pt.fem) __step({ on: srcName(f), k: ROLE_K[r], t: "Complète le flacon " + (pt.i + 1) + " : 5 femelles vierges de " + srcTxt(f) + ".", why: "vierges", cam: "stocks" }); else if (!pt.mal) __step({ on: srcName(m), k: ROLE_K[r], t: "Complète le flacon " + (pt.i + 1) + " : 5 mâles de " + srcTxt(m) + ".", why: "males", cam: "stocks" }); return; }
  __step({ on: "f" + T.i, k: ROLE_K[r], t: "Clique sur le flacon " + (T.i + 1) + " : croisement " + ROLE_T[r] + ", ♀ vierges de " + srcTxt(f) + " × ♂ de " + srcTxt(m) + ".", why: r === "A2" || r === "B2" ? "F2" : "vierges", cam: "crosses" });
}
function etherStep() {}
function parentSteps(r) {
  const fl = flOfRole(r); if (!fl || fl.count || !fl.parents) return; const R = rel(fl);
  if (R < 7) __step({ on: "cal", k: "Retirer les parents", t: "Calendrier : avance à J+7 (jour " + Math.ceil(fl.t0 + 7) + ") ; les larves sont dans le milieu, les parents du flacon " + (fl.i + 1) + " partent à la morgue.", why: "parents", cam: "cal", v: dayTxt() });
  else __step({ on: "f" + fl.i, k: "Retirer les parents", t: "Retire les parents du flacon " + (fl.i + 1) + " (à la morgue) pour ne pas mélanger deux générations.", why: "parents", cam: "crosses" });
}
function countSteps(r) {
  const fl = flOfRole(r); if (!fl || fl.count) return;
  if (rel(fl) < EM1 - 0.3) { __step({ on: "cal", k: "Émergence", t: "Calendrier : avance jusqu'à l'émergence (jour " + Math.ceil(fl.t0 + EM1) + ", J+13), toute la génération est née.", why: "emergence", cam: "cal", v: dayTxt() }); return; }
  __step({ on: "f" + fl.i, k: "Compter", t: "Flacon " + (fl.i + 1) + " : endors, trie et compte les adultes (un seul clic).", why: "endormir", cam: "crosses" });
}
function answerSteps(r) { // proportions (la dernière se complète seule) et interprétation ; l'échiquier reste facultatif
  const fl = flOfRole(r); if (!fl || !fl.count) return; const C = fl.count, n = "flacon " + (fl.i + 1);
  if (C.cls.length > 1 && C.cls.some((c, j) => fl.ans.p[j] == null)) __step({ on: "f" + fl.i, k: "Proportions", t: "Dans le tableau Mesures (" + n + "), calcule la proportion : effectif ÷ effectif total, 2 chiffres après la virgule.", why: "proportion", cam: null });
  if (!fl.ans.i) __step({ on: "f" + fl.i, k: "Interprétation", t: "Dans le tableau (" + n + "), choisis l'interprétation de la répartition observée.", why: "interp", cam: null });
}
function suggestAll() {
  const P = ST.plate, busyChain = ST.chain && ST.chain.length;
  if (P && !busyChain && !P.counted) { const wx = ST.fl[P.fl].genes.includes("w");
    if (!P.sorted) __step({ on: "brush", k: "Trier", t: wx ? "Trie les mouches au pinceau sous la loupe, par phénotype ET par sexe (gène porté par X)." : "Trie les mouches au pinceau sous la loupe : un tas par phénotype.", why: wx ? "triSexe" : "tri", cam: "loupe" });
    else __step({ on: "counter", k: "Compter", t: "Compte chaque tas avec le compteur : les effectifs s'inscrivent dans le tableau.", why: "compteur", cam: "loupe" }); }
  if (ST.eth.sample && !busyChain) { if (ST.eth.asleep) __step({ on: "eth", k: "Plaque de tri", t: "Les mouches dorment : verse-les sur la plaque de tri, sous la loupe.", why: "endormir", cam: "eth" });
    else if (ST.eth.dry) __step({ on: "ether", k: "Éthériseur sec", t: "Les mouches ne s'endorment pas : imbibe d'éther le coton de l'éthériseur.", why: "etherSec", cam: "eth" });
    else __step({ on: "eth", k: "Endormissement", t: "Attends que les mouches soient immobiles (≈ 30 s).", why: "ether", cam: "eth" }); }
  setupSteps(PLANS.A[0]); parentSteps("A1"); countSteps("A1"); answerSteps("A1");
  setupSteps(PLANS.A[1]); setupSteps(PLANS.A[2]); for (const f of [parentSteps, countSteps, answerSteps]) { f("A2"); f("A3"); }
  // dihybridisme et gène lié à X : accessibles depuis le menu d'un flacon vide (« pour aller plus loin »), sans alourdir le guide
  for (const r of ["B1", "B2", "B3", "C1", "C2"]) if (flOfRole(r)) for (const f of [parentSteps, countSteps, answerSteps]) f(r);
  { __step({ on: "cal", k: "Bilan", t: "Clique sur Évaluer pour le bilan de tes croisements (F1, F2 et croisement-test).", why: "bilan", cam: "wide" }); }
}
let lastKey = "";
function updGuide() {
  const g = suggest(), el = $("#instr"); ST.cur = g;
  $("#instr .v").textContent = g.v || ""; $("#stepno").textContent = g.k; $("#steptxt").textContent = g.t;
  $("#btnEval").hidden = !ST.fl.some((f) => f.count);
  const key = g.on + g.t; if (key === lastKey) return; lastKey = key;
  el.querySelector(".n").textContent = "Guide"; el.querySelector(".k").textContent = g.k; el.querySelector(".t").textContent = g.t; el.querySelector(".h").textContent = g.h || "";
  /*guide-tient*/ if (g.cam && ST.guide && !ST.demo && !(CAM_FIX.has(camFocus) && (ST.busy || ST.q.length || ST.camNext || ST.pouring || ST.legend))) look(g.cam);
}
/* ------------------------------------------------------------ file de gestes */
function go(obj, steps) { for (const s of steps) ST.q.push(Object.assign({ obj, dur: 0.5, up: 0.05 }, s)); }
function runQueue(dt) {
  const a = ST.q[0]; if (!a) { ST.busy = false; return; } ST.busy = true;
  if (a.t === undefined) { if (a.pre) a.pre(); a.t = 0; a.p0 = a.obj.position.clone(); a.r0 = a.obj.rotation.clone(); const to = typeof a.to === "function" ? a.to() : a.to, rot = typeof a.rot === "function" ? a.rot() : a.rot; a.p1 = to ? V3(to) : a.p0.clone(); a.r1 = rot ? new THREE.Euler(rot[0], rot[1], rot[2]) : a.r0.clone(); }
  a.t += window.__fast ? 9 : dt; const k = Math.min(1, a.t / a.dur), e = k * k * (3 - 2 * k);
  a.obj.position.lerpVectors(a.p0, a.p1, e); a.obj.position.y += a.up * Math.sin(Math.PI * e); a.obj.rotation.set(lerp(a.r0.x, a.r1.x, e), lerp(a.r0.y, a.r1.y, e), lerp(a.r0.z, a.r1.z, e));
  if (k >= 1) { ST.q.shift(); if (a.at) a.at(); }
}
const later = (f, dur = 0.05) => ST.q.push({ obj: new THREE.Object3D(), to: [0, 0, 0], dur, up: 0, at: f });
function gpos(obj, local = [0, 0, 0]) { const v = obj.localToWorld(V3(local)); return L.g.worldToLocal(v); }

/* ------------------------------------------------------------ drosophiles en 3D (passe de réalisme, déc. 2026)
   Chaque mouche visible est une petite drosophile 3D (corps, tête, yeux, ailes) dessinée par 3 InstancedMesh partagés :
   corps gris (sauvage) ou ebony (noir), yeux rouges ou blancs, ailes longues ou vestigiales, femelle un peu plus grande.
   Taille ≈ 1,7 × la taille réelle (≈ 2,5 mm) pour rester lisible à l'écran. Des « réservoirs » (pools) rangent les mouches
   de chaque contenant : flacons (elles marchent sur la paroi et le milieu), éthériseur (elles s'agitent puis dorment
   couchées), plaque de tri (couchées, en vrac puis en tas), pinceau (portées au bout des poils), morgue (flottent sur l'huile).
   Un geste fait passer les mouches d'un réservoir à l'autre : elles tombent (FALL), jamais elles n'apparaissent d'un coup.
   Le nombre affiché suit l'état (adultes du flacon), réduit (une mouche dessinée pour plusieurs vraies). */
const FALL = [], DROPS = [], FLYS = 1.7, FLYMAX = 900;
const FLYC = { gris: new THREE.Color(0x7a5a32).convertSRGBToLinear(), ebony: new THREE.Color(0x1c1714).convertSRGBToLinear(), rouge: new THREE.Color(0xb3140c).convertSRGBToLinear(), cotSec: new THREE.Color(0xf4f2ec).convertSRGBToLinear(), cotHum: new THREE.Color(0x6a88a8).convertSRGBToLinear(), blanc: new THREE.Color(0xf4f2ea).convertSRGBToLinear() }; // couleurs (sRGB → linéaire)
const flyCls = (k) => { const p = phen(k); return (p.vg ? "1" : "0") + (p.eb ? "1" : "0") + (p.w ? "1" : "0") + p.s; }; // classe visible : ailes, corps, yeux, sexe
const FS = { pools: [], flip: false, dirty: true, m: new THREE.Matrix4(), m2: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), v: new THREE.Vector3(), s: new THREE.Vector3(), gi: new THREE.Matrix4(), c: new THREE.Color() };
function mergeGeo(list) { // fusion simple de géométries (positions + normales), sans dépendance
  let n = 0; const gs = list.map((g) => { const x = g.index ? g.toNonIndexed() : g; n += x.attributes.position.count; return x; });
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0; gs.forEach((g) => { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; });
  const r = new THREE.BufferGeometry(); r.setAttribute("position", new THREE.BufferAttribute(P, 3)); r.setAttribute("normal", new THREE.BufferAttribute(N, 3)); return r;
}
const geoAt = (g, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0) => { g.scale(sx, sy, sz); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); g.translate(x, y, z); return g; };
function initFlies() { // repère de la mouche : tête vers +z, dos vers +y, origine sous le thorax (pattes posées en y = 0)
  const S = (r) => new THREE.SphereGeometry(r, 10, 8);
  const leg = (sx, z, rx) => { const g = new THREE.CylinderGeometry(0.00007, 0.00005, 0.0012, 4); g.rotateZ(sx * 1.05); g.rotateX(rx); g.translate(sx * 0.0006, 0.0004, z); return g; };
  const body = mergeGeo([geoAt(S(1), 0, 0.00075, -0.0008, 0.00068, 0.00062, 0.00125), geoAt(S(1), 0, 0.0008, 0.00045, 0.00058, 0.00055, 0.0006), geoAt(S(1), 0, 0.00075, 0.00125, 0.00042, 0.0004, 0.00036),
    ...[-1, 1].flatMap((sx) => [[0.0007, -0.35], [0.00035, 0], [0, 0.4]].map(([z, rx]) => leg(sx, z, rx)))]);
  const eyes = mergeGeo([-1, 1].map((sx) => geoAt(S(1), sx * 0.00033, 0.0008, 0.0013, 0.00024, 0.00028, 0.00024)));
  const wing = mergeGeo([-1, 1].map((sx) => { const g = new THREE.CircleGeometry(1, 14); g.rotateX(-Math.PI / 2); g.scale(0.00055, 1, 0.00125); g.translate(0, 0, -0.0012); g.rotateY(sx * 0.22); g.translate(sx * 0.00012, 0.00128, 0.00045); return g; }));
  const mk = (geo, mat, ro, col) => { const m = new THREE.InstancedMesh(geo, mat, FLYMAX); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (col) { m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(FLYMAX * 3).fill(1), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); } m.count = 0; m.frustumCulled = false; m.renderOrder = ro; m.castShadow = false; m.receiveShadow = false; noRay(m); L.g.add(m); return m; };
  FS.body = mk(body, new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0 }), 1, true); FS.eyes = mk(eyes, new THREE.MeshStandardMaterial({ roughness: 0.35 }), 1, true);
  FS.wing = mk(wing, new THREE.MeshStandardMaterial({ color: 0xc9d3dc, roughness: 0.25, transparent: true, opacity: 0.4, envMapIntensity: 0.4, side: THREE.DoubleSide, depthWrite: false }), 4);
}
function pool(parent, kind, o = {}) { const P = Object.assign({ parent, kind, list: [], hold: false, key: "" }, o); FS.pools.push(P); return P; }
const rnd = (a, b) => a + Math.random() * (b - a);
function placeFly(P, f) { // position de départ selon le contenant
  if (P.kind === "vial") { if (Math.random() < 0.72) { f.surf = "wall"; f.a = rnd(0, 6.283); f.y = rnd(FOOD + 0.003, PLUG - 0.006); } else { f.surf = "food"; const a = rnd(0, 6.283), r = Math.sqrt(Math.random()) * (VR - 0.004); f.x = Math.cos(a) * r; f.z = Math.sin(a) * r; } f.h = rnd(0, 6.283); f.mode = "walk"; }
  else if (P.kind === "eth") { const a = rnd(0, 6.283), r = Math.sqrt(Math.random()) * 0.018; f.surf = "food"; f.x = Math.cos(a) * r; f.z = Math.sin(a) * r; f.h = rnd(0, 6.283); f.fy = 0.0158; }
  else if (P.kind === "morgue") { const a = rnd(0, 6.283), r = Math.sqrt(Math.random()) * 0.026; f.surf = "food"; f.x = Math.cos(a) * r; f.z = Math.sin(a) * r; f.h = rnd(0, 6.283); f.fy = 0.0332; f.mode = "sleep"; }
  f.roll = f.roll != null ? f.roll : (Math.random() < 0.5 ? 1 : -1) * rnd(1.25, 1.6) + (Math.random() < 0.3 ? Math.PI * 0.6 : 0); f.pitch = rnd(-0.25, 0.25); return f;
}
function addFly(P, k, at) { const f = placeFly(P, { k, cls: flyCls(k), mode: P.kind === "vial" ? "walk" : P.sleep ? "sleep" : "walk", t: rnd(0, 3), pause: rnd(0, 1.5), sp: rnd(0.6, 1.3) }); if (at) Object.assign(f, at); P.list.push(f); FS.dirty = true; return f; }
function syncPool(P, dist, n) { // dist : { clé de génotype : effectif } ; n : nombre de mouches dessinées
  const keys = Object.keys(dist || {}).filter((k) => dist[k] > 0), tot = keys.reduce((a, k) => a + dist[k], 0); if (!tot) n = 0;
  const want = {}, rep = {}; let left = n; keys.forEach((k) => { const c = flyCls(k), x = (dist[k] / tot) * n; want[c] = (want[c] || 0) + x; rep[c] = rep[c] || k; });
  const cs = Object.keys(want), fl = {}; cs.forEach((c) => { fl[c] = Math.floor(want[c]); left -= fl[c]; }); cs.sort((a, b) => (want[b] - fl[b]) - (want[a] - fl[a])).forEach((c) => { if (left > 0) { fl[c]++; left--; } });
  const have = {}; P.list.forEach((f) => (have[f.cls] = (have[f.cls] || 0) + 1));
  for (let i = P.list.length - 1; i >= 0; i--) { const c = P.list[i].cls; if ((have[c] || 0) > (fl[c] || 0)) { have[c]--; P.list.splice(i, 1); FS.dirty = true; } }
  if (P.hold) return; for (const c of cs) for (let j = have[c] || 0; j < fl[c]; j++) addFly(P, rep[c]);
}
function popFlies(P, n) { const out = []; for (let i = 0; i < n && P.list.length; i++) out.push(P.list.splice(Math.floor(Math.random() * P.list.length), 1)[0]); if (out.length) FS.dirty = true; return out; }
function localToBench(obj, x, y, z) { obj.updateWorldMatrix(true, false); const v = new THREE.Vector3(x, y, z).applyMatrix4(obj.matrixWorld); return L.g.worldToLocal(v); }
function flyPos(P, f) { // position (repère du contenant) d'une mouche
  if (f.surf === "wall") return [Math.cos(f.a) * (VR - 0.0013), f.y, Math.sin(f.a) * (VR - 0.0013)];
  return [f.x, f.fy != null ? f.fy : FOOD, f.z];
}
/* chute : des mouches (ou une goutte) partent d'un point du repère de la paillasse et tombent jusqu'à y1, puis rejoignent le réservoir dest */
function spawn(list, n, from, y1, mode = "fall", spread = 0.008, flies = null, dest = null) {
  for (let i = 0; i < n; i++) { const f = flies && flies[i] ? flies[i] : null; if (flies && !f) break;
    list.push({ k: f ? f.k : null, cls: f ? f.cls : null, p: [from[0] + (Math.random() - 0.5) * spread, from[1] - Math.random() * 0.004, from[2] + (Math.random() - 0.5) * spread],
      v: mode === "up" ? [(Math.random() - 0.5) * 0.25, 0.18 + Math.random() * 0.2, (Math.random() - 0.5) * 0.25] : [0, 0, 0], y1, mode, t: 0, d: Math.random() * 0.3, rx: rnd(0, 6), ry: rnd(0, 6), sx: rnd(-9, 9), sy: rnd(-9, 9), dest }); }
}
function dropFrom(P, n, from, y1, dest, spread = 0.008) { // n mouches du réservoir P tombent de « from » vers y1 (réservoir dest à l'arrivée)
  let fl = popFlies(P, n); if (fl.length < n && P.dist) { const ks = Object.keys(P.dist).filter((k) => P.dist[k] > 0); for (let i = fl.length; i < n && ks.length; i++) { const k = ks[Math.floor(Math.random() * ks.length)]; fl.push({ k, cls: flyCls(k) }); } }
  spawn(FALL, fl.length, from, y1, "fall", spread, fl, dest);
}
function landFly(f) { // arrivée d'une mouche qui tombe
  const D = f.dest; if (!D || !f.k) return; const P = D.pool;
  if (P.kind === "vial") { if (P.list.length < 60) addFly(P, f.k, { surf: "food", x: rnd(-1, 1) * (VR - 0.004) * 0.7, z: rnd(-1, 1) * (VR - 0.004) * 0.7, pause: 1.5 }); return; }
  if (P.kind === "plate") { if (P.list.length < 120) P.list.push({ k: f.k, cls: f.cls, x: rnd(-0.026, 0.026), z: rnd(-0.02, 0.02), h: rnd(0, 6.28), roll: (Math.random() < 0.5 ? 1 : -1) * rnd(1.2, 1.6), pitch: 0, fy: 0.0046, surf: "food", mode: "sleep" }); FS.dirty = true; return; }
  if (P.list.length < 70) addFly(P, f.k, P.kind === "eth" && ST.eth.sample == null && !P.sleep ? { mode: "sleep" } : P.kind === "morgue" ? { mode: "sleep" } : null);
}
function walk(P, f, dt) { // marche au hasard sur la paroi ou sur le milieu ; pauses fréquentes
  if (f.mode !== "walk") return; f.pause -= dt; if (f.pause > 0) return; f.t += dt; if (f.t > f.next) { f.t = 0; f.next = rnd(0.4, 2.2); f.pause = Math.random() < 0.35 ? rnd(0.3, 1.8) : 0; f.dh = rnd(-2.2, 2.2); }
  f.h += (f.dh || 0) * dt; const s = 0.006 * f.sp * dt; FS.dirty = true;
  if (f.surf === "wall") { const r = VR - 0.0013; f.y += Math.cos(f.h) * s; f.a += (Math.sin(f.h) * s) / r; if (f.y > PLUG - 0.005) { f.y = PLUG - 0.005; f.h = Math.PI - f.h; } if (f.y < FOOD + 0.0015) { if (Math.random() < 0.5) { f.surf = "food"; const rr = VR - 0.004; f.x = Math.cos(f.a) * rr; f.z = Math.sin(f.a) * rr; f.h = f.a + Math.PI; } else { f.y = FOOD + 0.0015; f.h = Math.PI - f.h; } } }
  else { const R = P.kind === "eth" ? 0.019 : VR - 0.0025; f.x += Math.sin(f.h) * s; f.z += Math.cos(f.h) * s; const d = Math.hypot(f.x, f.z); if (d > R) { if (P.kind === "vial" && Math.random() < 0.6) { f.surf = "wall"; f.a = Math.atan2(f.z, f.x); f.y = FOOD + 0.002; f.h = rnd(-0.6, 0.6); } else { f.x *= R / d; f.z *= R / d; f.h += Math.PI; } } }
}
function flyMatrix(P, f, out) { // matrice locale (repère du contenant) d'une mouche posée, qui marche ou dort
  const [x, y, z] = flyPos(P, f), sc = FLYS * (f.cls[3] === "F" ? 1.08 : 0.9); FS.s.set(sc, sc, sc);
  if (f.surf === "wall") { // dos vers l'axe du flacon, tête selon le cap h (h = 0 : vers le haut)
    const n = new THREE.Vector3(-Math.cos(f.a), 0, -Math.sin(f.a)), t = new THREE.Vector3(-Math.sin(f.a), 0, Math.cos(f.a)), fw = new THREE.Vector3(0, 1, 0).multiplyScalar(Math.cos(f.h)).addScaledVector(t, Math.sin(f.h)), sd = new THREE.Vector3().crossVectors(n, fw);
    out.makeBasis(sd, n, fw); out.scale(FS.s); out.setPosition(x, y, z); return out; }
  FS.e.set(0, f.h, 0, "YXZ"); FS.q.setFromEuler(FS.e); if (f.mode === "sleep" || f.mode === "wake") { const qr = new THREE.Quaternion().setFromEuler(new THREE.Euler(f.pitch || 0, 0, f.roll * (f.mode === "wake" ? 0.6 + 0.4 * Math.sin(ST.clk * 9 + f.h * 5) : 1), "XYZ")); FS.q.multiply(qr); }
  out.compose(FS.v.set(x, y + (f.mode === "sleep" ? 0.0006 * FLYS : 0), z), FS.q, FS.s); return out;
}
function writeFly(i, M, cls) { // corps, yeux et ailes d'une mouche dans les InstancedMesh
  FS.body.setMatrixAt(i, M); FS.eyes.setMatrixAt(i, M); FS.body.setColorAt(i, cls[1] === "1" ? FLYC.gris : FLYC.ebony); FS.eyes.setColorAt(i, cls[2] === "1" ? FLYC.rouge : FLYC.blanc);
  FS.m2.copy(M); if (cls[0] !== "1") FS.m2.multiply(new THREE.Matrix4().makeScale(0.75, 1, 0.32)); FS.wing.setMatrixAt(i, FS.m2);
}
const camNear = (obj, d = 0.75) => { obj.getWorldPosition(FS.v); return FS.v.distanceTo(L.cam.position) < d; };
function tickFlies(dt) {
  for (const P of FS.pools) { if (!P.list.length) continue; const near = camNear(P.parent); if (P.kind === "vial" || P.kind === "eth") { if (near) for (const f of P.list) walk(P, f, dt); }
    else if (P.kind === "plate") for (const f of P.list) if (f.tx != null && Math.abs(f.tx - f.x) + Math.abs(f.tz - f.z) > 2e-5) { const k = Math.min(1, dt * (2 + (f.h % 1) * 2)); f.x += (f.tx - f.x) * k; f.z += (f.tz - f.z) * k; FS.dirty = true; } }
  for (let i = FALL.length - 1; i >= 0; i--) { const f = FALL[i]; f.t += dt; if (f.t < f.d) continue; FS.dirty = true;
    if (f.mode === "up") { for (let j = 0; j < 3; j++) f.p[j] += f.v[j] * dt; if (f.t > 1.6) FALL.splice(i, 1); }
    else { f.v[1] -= 2.5 * dt; f.p[1] += f.v[1] * dt; f.rx += f.sx * dt; f.ry += f.sy * dt; if (f.p[1] <= f.y1) { FALL.splice(i, 1); landFly(f); } } }
  for (let i = DROPS.length - 1; i >= 0; i--) { const f = DROPS[i]; f.t += dt; if (f.t < f.d) continue; f.v[1] -= 2.5 * dt; f.p[1] += f.v[1] * dt; if (f.p[1] <= f.y1) { DROPS.splice(i, 1); X.cotWetT = Math.min(1, (X.cotWetT || 0) + 0.25); } }
  const dk = DROPS.length ? DROPS.map((f) => f.p[1].toFixed(4)).join() : ""; if (X.dropPts.userData.k !== dk) { X.dropPts.userData.k = dk; pts(X.dropPts, DROPS.filter((f) => f.t >= f.d).map((f) => f.p)); }
  if (!FS.dirty) return; FS.dirty = false;
  let n = 0; FS.gi.copy(L.g.matrixWorld).invert();
  for (const P of FS.pools) { if (!P.list.length) continue; P.parent.updateWorldMatrix(true, false); let vis = true, o = P.parent; while (o) { if (!o.visible) { vis = false; break; } o = o.parent; } if (!vis) continue;
    FS.m.multiplyMatrices(FS.gi, P.parent.matrixWorld); for (const f of P.list) { if (n >= FLYMAX) break; flyMatrix(P, f, FS.m2); FS.m2.premultiply(FS.m); const M = FS.m2.clone(); writeFly(n++, M, f.cls); } }
  for (const f of FALL) { if (n >= FLYMAX || f.t < f.d || !f.cls) continue; FS.q.setFromEuler(FS.e.set(f.rx, f.ry, f.mode === "up" ? 0 : f.rx * 0.7)); if (f.mode === "up") FS.q.setFromEuler(FS.e.set(-0.3, Math.atan2(f.v[0], f.v[2]), 0)); const sc = FLYS; writeFly(n++, new THREE.Matrix4().compose(FS.v.set(f.p[0], f.p[1], f.p[2]), FS.q, FS.s.set(sc, sc, sc)), f.cls); }
  for (const m of [FS.body, FS.eyes, FS.wing]) { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  FS.flip = !FS.flip; FS.body.position.x = FS.flip ? 1e-7 : 0; // rendu à la demande : signale que les mouches ont bougé
}
function tickFx(dt) { tickFlies(dt); updCotton(dt); }
function initFx() {
  const p = noRay(new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xbfe0ff, size: 0.0042, map: canvasTex(64, 64, (x) => { x.clearRect(0, 0, 64, 64); const g = x.createRadialGradient(26, 24, 2, 32, 32, 28); g.addColorStop(0, "#ffffff"); g.addColorStop(0.45, "#a9d2f5"); g.addColorStop(1, "rgba(80,140,200,0)"); x.fillStyle = g; x.beginPath(); x.ellipse(32, 34, 20, 27, 0, 0, 7); x.fill(); }), transparent: true, depthWrite: false, sizeAttenuation: true })));
  p.renderOrder = 5; p.userData.k = "x"; L.g.add(p); X.dropPts = p;
  initFlies();
  X.stock && Object.values(X.stock).forEach((V) => (V.userData.pool = pool(V, "vial"))); X.fl.forEach((V) => (V.userData.pool = pool(V, "vial")));
  X.ethPool = pool(X.eth, "eth"); X.platePool = pool(X.plate, "plate"); X.morgPool = pool(X.morgue, "morgue", { sleep: true }); X.brushPool = pool(X.brush, "brush");
  // filet d'éther : un cylindre fin du goulot du flacon au coton, visible pendant le versement
  const sm = liquidMat(0xcfe6ff, 0.75); sm.depthWrite = false; X.stream = noRay(new THREE.Mesh(new THREE.CylinderGeometry(0.0007, 0.0005, 1, 8, 1, true), sm)); X.stream.renderOrder = 5; X.stream.visible = false; X.stream.castShadow = false; L.g.add(X.stream);
}
function streamFrom(a, b) { const S = X.stream; if (!a) { S.visible = false; return; } const d = Math.max(0.001, a[1] - b[1]); S.visible = true; S.position.set(a[0], (a[1] + b[1]) / 2, a[2]); S.scale.set(1, d, 1); }
function updCotton(dt) { // coton qui se mouille (gouttes d'éther) et sèche quand l'éther s'évapore (usages épuisés)
  if (ST.eth.charge <= 0) X.cotWetT = Math.max(0, (X.cotWetT || 0) - dt * 0.05); const tgt = ST.eth.charge > 0 ? Math.max(X.cotWetT || 0, 0.6 + 0.04 * ST.eth.charge) : X.cotWetT || 0;
  X.cotWet = X.cotWet == null ? 0 : X.cotWet + (Math.min(1, tgt) - X.cotWet) * Math.min(1, dt * 2.5); const k = X.cotWet;
  if (Math.abs((X.cotK || -1) - k) < 0.004) return; X.cotK = k; X.cotMat.color.copy(FLYC.cotSec).lerp(FLYC.cotHum, k); X.cotMat.roughness = lerp(1, 0.45, k); X.wetSpot.material.opacity = 0.55 * k; X.wetSpot.scale.setScalar(0.4 + 0.6 * k);
}

/* ------------------------------------------------------------ gestes */
const MOUTH = { eth: () => [ETH.x, 0.132, ETH.z], plate: () => { const p = PLATE(); return [p[0], 0.04, p[2]]; }, morgue: () => [MG.x, 0.084, MG.z] };
const BOTTOM = { eth: 0.014, plate: 0.036, morgue: 0.034 };
const BR = [Math.PI - 0.5, 0, 0], brushAt = (p) => [p[0], p[1] + 0.1387, p[2] - 0.0757]; // pinceau tenu pointe en bas : origine du manche pour que la pointe soit en p
const va = (v) => [v.x, v.y, v.z];
const vialOf = (src) => (src[0] === "@" ? X.fl[+src.slice(1)] : X.stock[src]);
const vialName = (V) => Object.keys(TOOLS).find((k) => TOOLS[k].obj === V);
function plugAway(V, spot) { const p = V.userData.plug; go(p, [{ pre: () => g0.attach(p), to: () => va(gpos(V, [0, PLUG + 0.035, 0])), dur: 0.3, up: 0 }, { to: [spot[0], 0.025, spot[1]], rot: [Math.PI, 0, 0], dur: 0.45, up: 0.02 }]); }
function plugBack(V) { const p = V.userData.plug; go(p, [{ to: () => va(gpos(V, [0, PLUG + 0.035, 0])), rot: [0, 0, 0], dur: 0.45, up: 0.03 }, { to: () => va(gpos(V, [0, PLUG, 0])), dur: 0.25, up: 0, at: () => { V.attach(p); p.position.set(0, PLUG, 0); p.rotation.set(0, 0, 0); } }]); }
const DEST = { eth: () => ({ pool: X.ethPool }), plate: () => ({ pool: X.platePool }), morgue: () => ({ pool: X.morgPool }) };
function invertOver(V, where, taps = 3, nFly = 4, all = false) { // flacon débouché retourné au-dessus de l'entonnoir (ou de la plaque, de la morgue), tapoté : les mouches tombent
  const T = MOUTH[where](), y = T[1] + VH + 0.008, P = V.userData.pool;
  const st = [{ pre: () => { P.hold = true; if (where === "eth" && !ST.eth.sample) X.ethPool.list.length = 0; }, to: () => [V.position.x, 0.17, V.position.z], dur: 0.4, up: 0 }, { to: [T[0], y + 0.05, T[2]], dur: 0.6, up: 0.02 }, { to: [T[0], y, T[2]], rot: [Math.PI, 0, 0], dur: 0.5, up: 0 }];
  for (let k = 0; k < taps; k++) st.push({ to: [T[0], y + 0.006, T[2]], dur: 0.1, up: 0 }, { to: [T[0], y, T[2]], dur: 0.12, up: 0, at: () => dropFrom(P, all ? Math.ceil(P.list.length / (taps - k)) : nFly, [T[0], T[1] + 0.006, T[2]], BOTTOM[where] + (where === "eth" ? 0.002 : 0), DEST[where](), 0.006) });
  st.push({ to: [T[0], y + 0.05, T[2]], rot: [0, 0, 0], dur: 0.5, up: 0 });
  go(V, st);
}
function homeVial(V) { const h = TOOLS[vialName(V)].home; go(V, [{ to: [h.x, 0.17, h.z], dur: 0.5, up: 0.01 }, { to: h.toArray(), rot: [0, 0, 0], dur: 0.35, up: 0 }]); }
const plugSpot = (V) => { const h = TOOLS[vialName(V)].home; return [h.x, h.z + 0.06]; };
const camAt = (x, z, y = 0.1, d = 0.36) => ({ p: [x + 0.03, y + 0.2, z + d], t: [x, y, z] });
const CAM_ETH = () => ({ p: [ETH.x + 0.03, 0.2, ETH.z + 0.33], t: [ETH.x, 0.115, ETH.z] }); // geste au-dessus de l'entonnoir : flacon retourné, mouches qui tombent, coton
const camVial = (V) => ({ p: [V.position.x + 0.02, 0.17, V.position.z + 0.27], t: [V.position.x, 0.075, V.position.z] }); // pinceau qui dépose les mouches dans un flacon
function lift(V, on) { const p = V.userData.plug; if (p.parent === V) { p.position.y = on ? PLUG + 0.04 : PLUG; p.rotation.x = on ? 0.5 : 0; } }
function brushCarry(flies) { // mouches endormies collées aux poils du pinceau
  X.brushPool.list = flies.map((f, j) => ({ k: f.k, cls: f.cls, x: (Math.random() - 0.5) * 0.003, z: (Math.random() - 0.5) * 0.003, fy: 0.1545 - j * 0.0009, h: Math.random() * 6.28, roll: (Math.random() < 0.5 ? 1 : -1) * 1.4, pitch: 0, surf: "food", mode: "sleep" })); FS.dirty = true;
}
function brushDrop(y1, dest) { const fl = X.brushPool.list.splice(0); FS.dirty = true; const p = localToBench(X.brush, 0, 0.155, 0); spawn(FALL, fl.length, [p.x, p.y, p.z], y1, "fall", 0.003, fl, dest); }
function sexFlies(P, n, sex, d) { // n mouches du sexe voulu prises dans l'éthériseur (complétées d'après la population d'origine)
  const out = []; for (let i = P.list.length - 1; i >= 0 && out.length < n; i--) if (P.list[i].cls[3] === sex) out.push(P.list.splice(i, 1)[0]);
  const ks = Object.keys(d || {}).filter((k) => d[k] > 0); while (out.length < n && ks.length) { const k = ks[Math.floor(Math.random() * ks.length)]; out.push({ k, cls: flyCls(k) }); } FS.dirty = true; return out;
}
const Q = (f) => (...a) => { const s = ST.noBusy; ST.noBusy = true; try { return f(...a); } finally { ST.noBusy = s; } }; // geste enchaîné : pas de « attends la fin du geste »
function pick(src, sex, virgin) {
  if (isBusy()) return busyToast();
  const T = tgtFl(); if (!T) return toast("Plus de flacon libre : vide un flacon dont tu n'as plus besoin (menu du flacon).", "bad");
  if (src === "@" + T.i) return toast("On ne prélève pas dans le flacon que l'on remplit.", "bad");
  if (sex === "F" ? T.fem : T.mal) return toast("Le flacon " + (T.i + 1) + " a déjà ses " + (sex === "F" ? "femelles" : "mâles") + ".", "bad");
  if (!srcAvail(src, sex)) return toast("Pas assez d'adultes dans ce flacon : attends l'émergence des descendants.", "bad");
  if (ST.eth.sample) return toast("L'éthériseur contient déjà des mouches : verse-les d'abord sur la plaque de tri.", "bad");
  if (ST.eth.charge <= 0 && !ST.ethSoon) { Q(chargeEther)(); ST.ethSoon = true; } // le coton est imbibé d'éther d'abord, automatiquement (étiquette lue)
  const V = vialOf(src), TV = X.fl[T.i], sfl = srcFl(src); ST.target = T.i;
  if (!ST.q.length) showProduct(V, CAM_ETH(), V, 0, 0.35, 0.6); else later(() => showProduct(V, CAM_ETH(), V, 0, 0.35, 0), 0.01);
  later(() => { X.ethPool.pickSleep = true; }, 0.01);
  plugAway(V, plugSpot(V)); invertOver(V, "eth", 2, 4); homeVial(V); plugBack(V);
  go(X.brush, [{ pre: () => lookAt("@pour", CAM_ETH()), to: brushAt([ETH.x, 0.14, ETH.z]), rot: BR, dur: 0.5, up: 0.04 }, { to: brushAt([ETH.x, 0.03, ETH.z]), dur: 0.35, up: 0, at: () => brushCarry(sexFlies(X.ethPool, NPICK, sex, srcDist(src, sex))) }, { to: brushAt([ETH.x, 0.15, ETH.z]), dur: 0.3, up: 0 },
    { pre: () => { lift(TV, true); TV.userData.pool.hold = true; lookAt("@pour", camVial(TV)); }, to: () => brushAt(va(gpos(TV, [0, VH + 0.012, 0]))), dur: 0.7, up: 0.03 }, { to: () => brushAt(va(gpos(TV, [0, 0.058, 0]))), dur: 0.35, up: 0, at: () => brushDrop(TV.position.y + FOOD + 0.001, { pool: TV.userData.pool }) },
    { to: () => brushAt(va(gpos(TV, [0, VH + 0.02, 0]))), dur: 0.3, up: 0, at: () => lift(TV, false) }, { to: TOOLS.brush.home.toArray(), rot: [TOOLS.brush.homeRot.x, TOOLS.brush.homeRot.y, TOOLS.brush.homeRot.z], dur: 0.6, up: 0.03 }]);
  later(() => {
    ST.eth.charge--; const d = srcDist(src, sex), late = sfl && (lateF(sfl) > 0.02 || sfl.parents);
    const rec = { src, n: NPICK, virgin: sex === "F" ? virgin : true, d, mates: sex === "F" && !virgin ? srcDist(src, "M") : null, nom: srcNom(src, sex), late };
    if (sex === "F") T.fem = rec; else T.mal = rec; if (late && sfl) { if (sfl.parents) sfl.parUse = true; else sfl.lateUse = true; }
    const who = sex === "F" ? "5 femelles " + (virgin ? "vierges" : "déjà fécondées") : "5 mâles";
    log(sex === "F" && !virgin ? "warn" : "good", who + " de " + srcTxt(src) + " placées dans le flacon " + (T.i + 1) + ".", sex === "F" ? (virgin ? "vierges" : "nonVierge") : "males");
    if (late && sfl) log("warn", "Prélèvement dans le flacon " + (sfl.i + 1) + (sfl.parents ? " où les parents sont encore là" : " après J+20 : deux générations y sont mélangées") + ".", sfl.parents ? "parentsIn" : "tard");
    if (T.fem && T.mal) { startCross(T); log("good", "Croisement lancé dans le flacon " + (T.i + 1) + " (" + crossTxt(T) + "), jour " + Math.floor(ST.day) + ".", role(T) && role(T)[0] === "C" ? "lieX" : role(T) === "A2" || role(T) === "B2" ? "F2" : "F1"); }
  });
  return true;
}
/* croisement en un geste (simplification demandée par l'enseignant) : 5 femelles vierges puis 5 mâles, endormis et placés au pinceau */
function pickPair(fs, ms, i) {
  if (isBusy()) return busyToast(); if (i != null) ST.target = i; const T = tgtFl(); if (!T) return toast("Plus de flacon libre : vide un flacon dont tu n'as plus besoin (menu du flacon).", "bad");
  if (T.fem || T.mal) return toast("Le flacon " + (T.i + 1) + " est déjà en préparation : vide-le ou complète-le depuis une lignée.", "bad");
  if (fs === "@" + T.i || ms === "@" + T.i) return toast("On ne prélève pas dans le flacon que l'on remplit.", "bad");
  if (!srcAvail(fs, "F") || !srcAvail(ms, "M")) return toast("Pas assez d'adultes : attends l'émergence des descendants.", "bad");
  if (ST.eth.sample) return toast("L'éthériseur contient déjà des mouches : verse-les d'abord sur la plaque de tri.", "bad");
  Q(pick)(fs, "F", true); Q(pick)(ms, "M", true); return true;
}
const crossTxt = (fl) => "♀ " + (fl.fem ? srcLabel(fl.fem.src) : "…") + " × ♂ " + (fl.mal ? srcLabel(fl.mal.src) : "…");
function removeParents(i) {
  const fl = ST.fl[i]; if (isBusy()) return busyToast(); if (!fl.parents) return toast("Il n'y a plus de parents dans ce flacon.", "");
  const V = X.fl[i]; lookAt("@pour", { p: [MG.x - 0.02, 0.27, MG.z + 0.34], t: [MG.x - 0.03, 0.12, MG.z] }); // flacon retourné au-dessus de la morgue : les parents y tombent
  plugAway(V, plugSpot(V)); invertOver(V, "morgue", 3, 3, true); homeVial(V); plugBack(V);
  later(() => { const R = rel(fl), e = em(fl), r = takeAll(fl), n = sum(r.a);
    if (R < 5 && fl.kids) { const k = CL(0.2 + 0.16 * R, 0.2, 1); for (const c in fl.kids.final) fl.kids.final[c] = Array.from({ length: fl.kids.final[c] }).filter(() => Math.random() < k).length; fl.earlyOut = R;
      log("warn", "Parents retirés du flacon " + (i + 1) + " à J+" + Math.floor(R) + " : la ponte était à peine commencée, il y aura peu de descendants.", "tropTot"); }
    else log("good", "Parents du flacon " + (i + 1) + " retirés à la morgue (J+" + Math.floor(R) + ")" + (e > 0 ? " avec " + (n - 10) + " descendants déjà nés." : "."), "parents");
    ST.morgN += n; });
  return true;
}
function etherize(i) {
  const fl = ST.fl[i]; if (isBusy()) return busyToast();
  if (ST.eth.sample) return toast("L'éthériseur contient déjà des mouches : verse-les d'abord sur la plaque.", "bad");
  if (!sum(adults(fl))) return toast(fl.t0 == null ? "Ce flacon ne contient pas de mouches." : "Aucun adulte dans ce flacon pour l'instant : les descendants ne sont pas encore nés.", "bad");
  const V = X.fl[i]; lookAt("@pour", CAM_ETH());
  plugAway(V, plugSpot(V)); invertOver(V, "eth", 3, 5, true); homeVial(V); plugBack(V);
  later(() => { const r = takeAll(fl), dry = ST.eth.charge <= 0; Object.assign(ST.eth, { sample: r.a, meta: r.meta, fl: i, asleep: false, tS: ST.clk + 1.2, dry }); if (!dry) ST.eth.charge--; X.ethPool.pickSleep = false; X.ethPool.list.forEach((f) => { f.mode = "walk"; }); look("eth");
    log(dry ? "bad" : "info", sum(r.a) + " adultes du flacon " + (i + 1) + " dans l'éthériseur" + (dry ? " : le coton est sec, elles ne s'endorment pas !" : "."), dry ? "etherSec" : "endormir");
    if (r.meta.parents) log("warn", "Les parents étaient encore dans le flacon " + (i + 1) + " : ils sont mélangés aux descendants.", "parentsIn");
    if (r.meta.late) log("warn", "Flacon " + (i + 1) + " à J+" + Math.floor(r.meta.rel) + " : la génération suivante a commencé à émerger.", "tard"); });
  return true;
}
function flyAway(P, n) { const fl = popFlies(P, n == null ? P.list.length : n); fl.forEach((f) => { const p = localToBench(P.parent, ...flyPos(P, f)); spawn(FALL, 1, [p.x, p.y, p.z], 0, "up", 0.002, [f]); }); }
function escape(s) { const o = {}; let lost = 0; for (const k in s) { const keep = phen(k).vg ? Math.round(s[k] * 0.12) : s[k]; if (keep) o[k] = keep; lost += s[k] - keep; } return { s: o, lost }; }
function toPlate(sample, meta, fl, awake) {
  let s = Object.assign({}, sample), lost = 0; if (awake) { const e = escape(s); s = e.s; lost = e.lost; flyAway(X.platePool, Math.ceil(X.platePool.list.length * 0.8)); }
  ST.plate = { fl, sample: s, sorted: null, counted: false, escaped: lost, awake, meta, seed: Math.floor(Math.random() * 1e6) }; X.plateKey = ""; X.sortVis = null; showTable();
  if (awake) log("bad", "Mouches non endormies : " + lost + " se sont envolées ; seules " + sum(s) + " restent sur la plaque (surtout des ailes vestigiales, qui ne volent pas).", "envol");
  else log("good", sum(s) + " mouches endormies sur la plaque de tri, sous la loupe.", "tri");
}
function pourPlate() {
  if (isBusy()) return busyToast(); const E = ST.eth; if (!E.sample) return toast("L'éthériseur est vide.", "");
  if (ST.plate) return toast("La plaque de tri est occupée : mets d'abord les mouches comptées à la morgue.", "bad");
  const p = PLATE(), th = -1.9, o = [p[0] - 0.13 * Math.sin(-th) * 0.95, 0.075 + 0.042, p[2]], M = MOUTH.plate(), dr = (k) => () => dropFrom(X.ethPool, Math.ceil(X.ethPool.list.length / k), [M[0], M[1] + 0.004, M[2]], BOTTOM.plate + 0.0005, DEST.plate(), 0.02);
  lookAt("@pour", { p: [p[0] - 0.06, 0.2, p[2] + 0.3], t: [p[0] - 0.05, 0.07, p[2]] }); X.platePool.list.length = 0;
  go(X.eth, [{ to: [ETH.x, 0.1, ETH.z + 0.08], dur: 0.45, up: 0 }, { to: [o[0], o[1] + 0.03, o[2] + 0.04], dur: 0.6, up: 0.02 }, { to: o, rot: [0, 0, th], dur: 0.45, up: 0, at: dr(3) },
    { to: [o[0], o[1] + 0.004, o[2]], rot: [0, 0, th], dur: 0.15, up: 0, at: dr(2) }, { to: o, rot: [0, 0, th], dur: 0.25, up: 0, at: dr(1) }, { to: [o[0], o[1] + 0.03, o[2] + 0.06], rot: [0, 0, 0], dur: 0.45, up: 0 }, { to: TOOLS.eth.home.toArray(), dur: 0.6, up: 0.02 }]);
  later(() => { const s = E.sample, awake = !E.asleep; toPlate(s, E.meta, E.fl, awake); E.sample = null; E.asleep = false; look("loupe"); });
  return true;
}
function pourAwake(i) {
  const fl = ST.fl[i]; if (isBusy()) return busyToast(); if (ST.plate) return toast("La plaque de tri est occupée : mets d'abord les mouches comptées à la morgue.", "bad");
  if (!sum(adults(fl))) return toast("Aucun adulte dans ce flacon pour l'instant.", "bad");
  const V = X.fl[i]; look("loupe"); X.platePool.list.length = 0; plugAway(V, plugSpot(V)); invertOver(V, "plate", 3, 4, true); homeVial(V); plugBack(V);
  later(() => { const r = takeAll(fl); toPlate(r.a, r.meta, i, true); });
  return true;
}
function sortPlate(sx) {
  if (isBusy()) return busyToast(); const P = ST.plate; if (!P) return toast("La plaque de tri est vide.", ""); if (P.counted) return toast("Ces mouches sont déjà comptées : mets-les à la morgue.", "");
  look("loupe"); const p = PLATE(), zig = []; for (let k = 0; k < 5; k++) zig.push({ to: brushAt([p[0] - 0.025 + k * 0.0125, 0.037, p[2] + (k % 2 ? 0.018 : -0.018)]), dur: 0.26, up: 0, at: k === 0 ? () => { X.sortVis = sx ? "ps" : "p"; } : null });
  go(X.brush, [{ to: brushAt([p[0] - 0.03, 0.07, p[2]]), rot: BR, dur: 0.5, up: 0.03 }, ...zig, { to: TOOLS.brush.home.toArray(), rot: [TOOLS.brush.homeRot.x, TOOLS.brush.homeRot.y, TOOLS.brush.homeRot.z], dur: 0.5, up: 0.03 }]);
  later(() => { P.sorted = sx ? "ps" : "p"; X.plateKey = ""; log("info", "Mouches triées au pinceau par phénotype" + (sx ? " et par sexe" : "") + ".", sx ? "triSexe" : "tri"); });
  return true;
}
const clsSort = (G) => (a, b) => { const x = a.slice(0, G.length), y = b.slice(0, G.length); return x !== y ? (x < y ? 1 : -1) : a > b ? 1 : -1; };
function plateClasses(P) { const fl = ST.fl[P.fl], G = fl.genes, sx = P.sorted === "ps", o = {}; for (const k in P.sample) { const c = clsKey(k, G, sx); o[c] = (o[c] || 0) + P.sample[k]; } return Object.keys(o).sort(clsSort(G)).map((c) => ({ c, n: o[c] })); }
function countPlate() {
  if (isBusy()) return busyToast(); const P = ST.plate; if (!P) return toast("La plaque de tri est vide.", ""); if (!P.sorted) return toast("Trie d'abord les mouches au pinceau : un tas par phénotype.", "bad"); if (P.counted) return toast("Déjà compté.", "");
  look("loupe"); const C = X.counter, h = TOOLS.counter.home, cls = plateClasses(P), tot = sum(P.sample), st = [{ to: [h.x, 0.04, h.z], dur: 0.3, up: 0 }]; let run = 0;
  cls.forEach((c) => { for (let j = 0; j < 3; j++) st.push({ to: [h.x, 0.034, h.z], dur: 0.08, up: 0 }, { to: [h.x, 0.04, h.z], dur: 0.08, up: 0, at: ((n) => () => X.cntLcd.set(String(n).padStart(4, "0")))(Math.round(run + (c.n * (j + 1)) / 3)) }); run += c.n; });
  st.push({ to: h.toArray(), dur: 0.3, up: 0 }); go(C, st);
  later(() => { const fl = ST.fl[P.fl]; P.counted = true; X.plateKey = "";
    fl.count = { cls, N: tot, sx: P.sorted === "ps", rel: P.meta.rel, parents: P.meta.parents, late: P.meta.late, early: P.meta.early, awake: P.awake, escaped: P.escaped, day: ST.day };
    fl.ans = { p: {}, i: null, e: false };
    log(tot < NMIN ? "warn" : "good", "Flacon " + (fl.i + 1) + " compté : " + cls.map((c) => clsName(c.c, fl.genes) + " " + c.n).join(" · ") + " (N = " + tot + ").", tot < NMIN ? "effectif" : "compteur");
    if (fl.genes.includes("w") && !fl.count.sx) log("warn", "Croisement avec le gène w compté sans trier les sexes.", "sexes");
    ST.tblShown = false; showTable(); renderTable(); });
  return true;
}
function toMorgue() { // la plaque est inclinée au-dessus de la morgue : les mouches y glissent
  if (isBusy()) return busyToast(); const P = ST.plate; if (!P) return toast("La plaque de tri est vide.", "");
  if (!P.counted) log("warn", "Mouches mises à la morgue sans être comptées.", "morgue");
  const p = PLATE(), m = MOUTH.morgue(), c = [m[0] - 0.02, m[1] + 0.036, m[2]], dr = (k) => () => dropFrom(X.platePool, Math.ceil(X.platePool.list.length / k), [m[0], m[1] + 0.008, m[2]], BOTTOM.morgue, DEST.morgue(), 0.012);
  lookAt("@pour", { p: [(p[0] + m[0]) / 2, 0.24, -0.1 + 0.36], t: [(p[0] + m[0]) / 2 + 0.02, 0.06, -0.11] });
  go(X.plate, [{ to: [p[0], 0.06, p[2] + 0.07], dur: 0.45, up: 0 }, { to: [c[0], c[1] + 0.02, c[2] + 0.02], dur: 0.7, up: 0.02 }, { to: c, rot: [0, 0, -1.0], dur: 0.4, up: 0, at: dr(3) }, { to: [c[0], c[1] + 0.004, c[2]], rot: [0, 0, -1.05], dur: 0.15, up: 0, at: dr(2) }, { to: c, rot: [0, 0, -1.0], dur: 0.2, up: 0, at: dr(1) },
    { to: [p[0], 0.06, p[2] + 0.07], rot: [0, 0, 0], dur: 0.7, up: 0.02 }, { to: () => TOOLS.plate.home.toArray(), dur: 0.4, up: 0 }]);
  later(() => { ST.morgN += sum(P.sample); ST.plate = null; X.plateKey = ""; X.cntLcd.set("0000"); log("info", "Mouches comptées mises à la morgue (huile).", "morgue"); });
  return true;
}
function ethToMorgue() {
  if (isBusy()) return busyToast(); const E = ST.eth; if (!E.sample) return; const m = MOUTH.morgue();
  go(X.eth, [{ to: [ETH.x, 0.12, ETH.z + 0.05], dur: 0.5, up: 0 }, { to: [m[0] - 0.12, 0.12, m[2]], dur: 0.9, up: 0.03 }, { to: [m[0] - 0.12, 0.12, m[2]], rot: [0, 0, -1.9], dur: 0.5, up: 0, at: () => dropFrom(X.ethPool, X.ethPool.list.length, m, BOTTOM.morgue, DEST.morgue(), 0.012) }, { to: [m[0] - 0.12, 0.12, m[2]], rot: [0, 0, 0], dur: 0.4, up: 0 }, { to: TOOLS.eth.home.toArray(), dur: 0.9, up: 0.03 }]);
  later(() => { ST.morgN += sum(E.sample); E.sample = null; E.asleep = false; log("info", "Mouches de l'éthériseur mises à la morgue sans être comptées.", "morgue"); });
  return true;
}
function chargeEther() { // le flacon d'éther s'incline au-dessus de l'entonnoir : un filet puis des gouttes nettes coulent sur le coton, qui se mouille
  if (isBusy()) return busyToast(); const B = X.etherB, cap = X.etherCap, h = TOOLS.ether.home, th = 1.9, mo = [ETH.x + 0.0946 + 0.004, 0.152 + 0.032, ETH.z];
  showProduct(B, { p: [ETH.x + 0.06, 0.2, ETH.z + 0.32], t: [ETH.x + 0.035, 0.11, ETH.z] }, B, null, 0.35);
  go(cap, [{ pre: () => g0.attach(cap), to: [h.x, 0.14, h.z], dur: 0.35, up: 0 }, { to: [h.x + 0.05, 0.008, h.z + 0.04], rot: [Math.PI, 0, 0], dur: 0.45, up: 0.02 }]);
  go(B, [{ to: [h.x, 0.08, h.z + 0.1], dur: 0.45, up: 0.02 }, { to: [mo[0], mo[1] + 0.03, mo[2]], dur: 0.55, up: 0.02 }, { to: mo, rot: [0, 0, th], dur: 0.45, up: 0 }]);
  later(() => { X.streamOn = true; }, 0.05); later(() => { X.streamOn = false; }, 0.5);
  for (let k = 0; k < 4; k++) later(() => { const a = localToBench(B, 0, 0.1, 0); spawn(DROPS, 1, [a.x, a.y - 0.004, a.z], 0.013, "fall", 0.001); }, 0.26);
  go(B, [{ to: [mo[0], mo[1] + 0.03, mo[2]], rot: [0, 0, 0], dur: 0.45, up: 0, pre: () => { X.eliq.scale.y = Math.max(0.4, X.eliq.scale.y - 0.06); X.eliq.position.y = 0.002 + 0.025 * X.eliq.scale.y; } }, { to: [h.x, 0.08, h.z + 0.1], dur: 0.5, up: 0.02 }, { to: h.toArray(), dur: 0.35, up: 0 }]);
  go(cap, [{ to: () => va(gpos(B, [0, 0.13, 0])), rot: [0, 0, 0], dur: 0.45, up: 0.02 }, { to: () => va(gpos(B, [0, 0.106, 0])), dur: 0.25, up: 0, at: () => { B.attach(cap); cap.position.copy(cap.userData.home); cap.rotation.set(0, 0, 0); } }]);
  later(() => { ST.eth.charge = 10; ST.ethSoon = false; const E = ST.eth; if (E.sample && !E.asleep) { E.dry = false; E.tS = ST.clk + 1.2; } log("good", "Coton de l'éthériseur imbibé de quelques gouttes d'éther ; flacon d'éther refermé.", "ether"); });
  return true;
}
function advance(n) {
  if (isBusy()) return busyToast(); look("cal");
  if (ST.plate && !ST.plate.counted) log("warn", "Les mouches laissées sur la plaque se sont réveillées et se sont envolées.", "envol");
  if (ST.eth.sample) log("warn", "Les mouches laissées dans l'éthériseur se sont réveillées et se sont échappées.", "envol");
  if (ST.plate) { flyAway(X.platePool); ST.plate = null; X.plateKey = ""; } if (ST.eth.sample) { flyAway(X.ethPool); ST.eth.sample = null; ST.eth.asleep = false; }
  ST.dayT = Math.round(ST.dayT) + n; log("info", "Le calendrier avance de " + n + " jour" + (n > 1 ? "s" : "") + " (temps accéléré) : jour " + ST.dayT + ".", "temps");
  return true;
}
function emptyFlask(i) {
  if (isBusy()) return busyToast(); const fl = ST.fl[i]; if (ST.plate && ST.plate.fl === i || ST.eth.sample && ST.eth.fl === i) return toast("Les mouches de ce flacon sont sur la plaque ou dans l'éthériseur.", "bad");
  const V = X.fl[i]; look("crosses");
  if (fl.t0 != null && sum(adults(fl))) { plugAway(V, plugSpot(V)); invertOver(V, "morgue", 2, 3, true); homeVial(V); plugBack(V); }
  later(() => { ST.fl[i] = newFlask(i); V.userData.key = ""; V.userData.lbl = ""; log("info", "Flacon " + (i + 1) + " vidé et garni d'un milieu nutritif neuf.", "morgue"); renderTable(); });
  return true;
}
function chooseTarget(i) { ST.target = i; look("crosses"); toast("Le flacon " + (i + 1) + " recevra les prochaines mouches prélevées.", "good"); }
/* ------------------------------------------------------------ enchaînements en un clic (simplification demandée par l'enseignant)
   ST.chain : suite de gestes joués l'un après l'autre (attente de l'endormissement comprise). Un geste refusé arrête la suite. */
function chain(steps) { if (isBusy()) return busyToast(); ST.chain = steps.filter(Boolean); return true; }
function chainTick() {
  if (!ST.chain.length || ST.busy || ST.q.length) return; const c = ST.chain[0];
  if (c.until) { if (!c.until()) return; ST.chain.shift(); return; }
  ST.chain.shift(); const r = Q(c.f)(); if (!c.opt && r !== true) ST.chain.length = 0;
}
/* endormir, verser sur la plaque, trier et compter un flacon (la plaque est d'abord vidée à la morgue) */
function countAll(i, sx) {
  const fl = ST.fl[i]; if (!sum(adults(fl))) return toast(fl.t0 == null ? "Ce flacon ne contient pas de mouches." : "Aucun adulte dans ce flacon pour l'instant : avance jusqu'à l'émergence.", "bad");
  return chain([ST.plate && { f: toMorgue }, ST.eth.sample && { f: ethToMorgue, opt: true }, { f: () => (ST.eth.charge <= 0 ? chargeEther() : null), opt: true }, { f: () => etherize(i) }, { until: () => ST.eth.asleep || ST.eth.dry }, { f: pourPlate }, { f: () => sortPlate(sx) }, { f: countPlate }]);
}
/* calendrier : jusqu'à J+7 (les parents partent à la morgue) ou jusqu'à la fin de l'émergence (J+13) */
const parDay = () => { const d = ST.fl.filter((f) => f.t0 != null && f.parents && rel(f) < 7).map((f) => f.t0 + 7); return d.length ? Math.min(...d) : null; };
const emDay = () => { const d = ST.fl.filter((f) => f.t0 != null && f.kids && !f.count && rel(f) < EM1).map((f) => f.t0 + EM1); return d.length ? Math.min(...d) : null; };
function calParents() {
  const d = parDay(), due = ST.fl.filter((f) => f.t0 != null && f.parents && rel(f) >= 7);
  if (d == null && !due.length) return toast("Aucun flacon n'a de parents à retirer.", "");
  const n = d == null ? 0 : Math.ceil(d - Math.round(ST.dayT) - 1e-6);
  return chain([n > 0 && { f: () => advance(n) }, { until: () => ST.day >= ST.dayT }, { f: () => { const L2 = ST.fl.filter((f) => f.t0 != null && f.parents && rel(f) >= 6.99).map((f) => f.i); ST.chain.unshift(...L2.map((i) => ({ f: () => removeParents(i) }))); return true; } }]);
}
function calEmerge() { const d = emDay(); if (d == null) return toast("Aucune génération en attente d'émergence.", ""); const n = Math.ceil(d - Math.round(ST.dayT) - 1e-6); return chain([n > 0 && { f: () => advance(n) }, { until: () => ST.day >= ST.dayT }]); }
