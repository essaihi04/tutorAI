# Découpe la manip « Propriétés chimiques du sol » en manips d'une expérience (demande de l'enseignant, nov. 2026) :
# les sources svt-solchim-1..4.js restent communes ; chaque manip est assemblée avec un objet VAR (build-svt-solchim.py)
# qui dit quels postes elle garde (VAR.zones : ph, hcl, cah, elec, dye). Ce script rend les sources dépendantes de VAR :
# objets de la paillasse rattachés à leur poste (les autres sont retirés de la scène), guide, menus des bocaux et de la
# cuillère, carnet, tableau, bilan et démonstration filtrés. Idempotent.
import io


def rep(s, a, b, name, n=1):
    assert s.count(a) == n, (name, s.count(a), a[:90]); return s.replace(a, b)


def edit(path, fn):
    s = io.open(path, encoding="utf-8").read()
    if "VZ(" in s or "VZ = (z)" in s: print("deja fait :", path); return
    s = fn(s, path); io.open(path, "w", encoding="utf-8", newline="").write(s); print("modifie :", path)


def p1(s, n):
    s = rep(s, "function buildBench(g) {", """// découpage en manips (une expérience par manip, nov. 2026) : chaque objet de la paillasse est rattaché au poste où il
// sert ; les objets des postes absents de cette manip (VAR.zones) sont retirés de la scène (ils restent en mémoire, inertes)
let ZMARK = 0; const ZOBJ = new Map(), VZ = (z) => VAR.zones.includes(z);
function zmark(g, zones) { for (const o of g.children.slice(ZMARK)) if (!ZOBJ.has(o)) ZOBJ.set(o, zones); ZMARK = g.children.length; }
function buildBench(g) {""", n)
    s = rep(s, '    print(0.022, 0.022, g, JX[i], 0.0012, BZ + 0.045, [{ t: LETN[i], b: true, s: 0.9, c: "#ffffff" }], "#22446e").rotation.x = -Math.PI / 2;',
            '    { const pl = print(0.022, 0.022, g, JX[i], 0.0012, BZ + 0.045, [{ t: LETN[i], b: true, s: 0.9, c: "#ffffff" }], "#22446e"); pl.rotation.x = -Math.PI / 2; ZOBJ.set(b, "ph"); ZOBJ.set(pl, "ph"); }', n)
    s = rep(s, "  // --- cuillère-mesure (≈ 10 g) et baguette de verre", '  zmark(g, "ph hcl");\n  // --- cuillère-mesure (≈ 10 g) et baguette de verre', n)
    s = rep(s, 'tool("spoon", sp, [0.08, 0.03, 0]);\n', 'tool("spoon", sp, [0.08, 0.03, 0]); zmark(g, "ph hcl");\n', n)
    s = rep(s, "  // --- test au HCl", '  zmark(g, "ph");\n  // --- test au HCl', n)
    s = rep(s, "  // --- complexe argilo-humique", '  zmark(g, "hcl");\n  // --- complexe argilo-humique', n)
    s = rep(s, "  // --- électrophorèse", '  zmark(g, "cah");\n  // --- électrophorèse', n)
    s = rep(s, "  // --- fixation des cations", '  zmark(g, "elec");\n  // --- fixation des cations', n)
    s = rep(s, "  // --- bac à déchets, cahier", '  zmark(g, "dye");\n  // --- bac à déchets, cahier', n)
    s = rep(s, "bin.position.set(0.36, 0, 0.03);", "bin.position.set(VAR.bin[0], 0, VAR.bin[1]);", n)
    s = rep(s, "g, 0.62, 0.004, 0.13); cah.rotation.y = -0.1;", "g, VAR.cahier[0], 0.004, VAR.cahier[1]); cah.rotation.y = -0.1;", n)
    a = s.index('[{ t: "TP · Propriétés chimiques du sol"'); b = s.index('"Ca²⁺ → floculation", s: 0.033, y: 0.47 }]', a) + len('"Ca²⁺ → floculation", s: 0.033, y: 0.47 }]')
    s = s[:a] + "VAR.cahierLines" + s[b:]
    return rep(s, "  glassEdges(g);\n}", '  zmark(g, "all"); for (const [o, z] of ZOBJ) if (z !== "all" && !z.split(" ").some(VZ)) g.remove(o);\n  glassEdges(g);\n}', n)


def p2(s, n):
    s = rep(s, 'SK.forEach((k, i) => { CAMS["bk" + i] =', 'CAMS.wide = VAR.wide; // vue d\'ensemble du poste de cette manip\nSK.forEach((k, i) => { CAMS["bk" + i] =', n)
    s = rep(s, "  if (ST.zone && ZONES[ST.zone]) {", "  if (ST.zone && VZ(ST.zone) && ZONES[ST.zone]) {", n)
    s = rep(s, '  for (const z of ["ph", "hcl", "cah", "elec", "dye"]) {', "  for (const z of VAR.zones) {", n)
    return rep(s, 't: "Clique sur Évaluer pour le bilan : pH, calcaire et complexe argilo-humique."', "t: VAR.bilanStep", n)


def p3(s, n):
    s = rep(s, 'if (/^jar\\d$/.test(name)) { const i = +name[3]; I("🥄",', 'if (/^jar\\d$/.test(name)) { const i = +name[3]; if (VZ("ph")) I("🥄",', n)
    s = rep(s, 'I("🤏", "Pincée → verre de montre " + LETN[i]', 'if (VZ("hcl")) I("🤏", "Pincée → verre de montre " + LETN[i]', n)
    return rep(s, 'if (name === "spoon") SK.forEach((k, i) => { if (!ST.bk[i].soil) I("🥄", "≈ 10 g de " + SOILS[k].n.toLowerCase() + " → bécher " + LETN[i], () => scoopTo(i, "bk")); });',
               'if (name === "spoon") SK.forEach((k, i) => { if (VZ("ph") && !ST.bk[i].soil) I("🥄", "≈ 10 g de " + SOILS[k].n.toLowerCase() + " → bécher " + LETN[i], () => scoopTo(i, "bk")); if (VZ("hcl") && !ST.wg[i].soil) I("🤏", "Pincée de " + SOILS[k].n.toLowerCase() + " → verre de montre " + LETN[i], () => scoopTo(i, "wg")); });', n)


EVAL = r'''function evaluate() {
  const pts = [], rows = [];
  if (VZ("ph")) ST.bk.forEach((b, i) => { if (!b.soil) return; const k = b.soil, S = SOILS[k], L_ = "Bécher " + LETN[i], t = pHsoil(k);
    if (Math.abs(b.w - 25) > 2) pts.push(L_ + " : " + Math.round(b.w) + " mL d'eau au lieu de 25 mL — rapport sol/eau différent, suspension " + (b.w > 25 ? "diluée (pH rapproché de 7)." : "trop concentrée."));
    if (!b.stirred) pts.push(L_ + " : suspension jamais agitée — l'eau n'a pas pris le pH du sol.");
    if (b.stripDirty) pts.push(L_ + " : papier pH lu sur une suspension encore trouble.");
    if (b.pmInfo) { if (!b.pmInfo.cal) pts.push(L_ + " : pH-mètre non étalonné au moment de la mesure."); if (b.pmInfo.carry) pts.push(L_ + " : sonde non rincée avant la mesure (contamination)."); if (!b.pmInfo.stable) pts.push(L_ + " : pH noté avant la stabilisation de l'affichage."); }
    rows.push(`<tr><td><b>${LETN[i]}</b></td><td>${S.n}</td><td>${b.strip != null ? Math.round(b.strip) : "—"} / ${ST.ans["pp" + i] || "—"}</td><td>${b.pm != null ? fmt(b.pm, 2) : "—"}</td><td><b>${fmt(t, 1)}</b> · ${NAT[nature(t)]}</td></tr>`); });
  if (VZ("hcl")) ST.wg.forEach((w, i) => { if (!w.soil && !w.hcl) return; const L_ = "Verre de montre " + LETN[i];
    if (!w.soil) pts.push(L_ + " : HCl versé sans sol, rien à observer.");
    else if (!w.hcl) pts.push(L_ + " : sol déposé mais pas de HCl, l'effervescence ne peut pas apparaître.");
    rows.push(`<tr><td><b>${LETN[i]}</b></td><td>${w.soil ? SOILS[w.soil].n : "—"}</td><td>${w.hcl} goutte(s)</td><td>${ST.ans["eff" + i] || "—"}</td><td>${w.soil ? EFF[effIdx(w.soil)] + " (CaCO₃ ≈ " + SOILS[w.soil].ca + " %)" : "—"}</td></tr>`); });
  const obs = (key, t, real) => rows.push(`<tr><td><b>${t}</b></td><td>${cond(key)}</td><td>${ST.ans[key] || "—"}</td><td>${real}</td></tr>`);
  if (VZ("cah")) { if (ST.flags.noTemoin) pts.push("CaCl₂ ajouté dans les deux tubes : plus de témoin."); ST.tb.forEach((t, k) => obs("tb" + k, "Tube " + (k + 1), t.v < 0.5 ? "vide" : t.floc > 0.75 ? "floculation (limpide + flocons)" : t.ca ? "floculation en cours" : "trouble : colloïdes dispersés")); }
  if (VZ("elec")) obs("u", "Tube en U", ST.u.fill < 0.5 ? "vide" : Math.abs(ST.u.m) > 0.35 ? "migration vers l'électrode +" : "pas encore de migration visible");
  if (VZ("dye")) ST.pf.forEach((p, k) => obs("pf" + k, "Filtrat " + "AB"[k], p.filt < 2 ? "pas encore de filtrat" : p.colSum / p.filt < 0.2 ? "incolore : colorant retenu par la terre" : "coloré : colorant passé"));
  const keys = [...(VZ("ph") ? [...SK.map((k, i) => ["pp" + i, "pH papier " + LETN[i]]), ...SK.map((k, i) => ["nat" + i, "nature " + LETN[i]])] : []), ...(VZ("hcl") ? SK.map((k, i) => ["eff" + i, "effervescence " + LETN[i]]) : []), ...(VZ("cah") ? [["tb0", "tube 1"], ["tb1", "tube 2"]] : []), ...(VZ("elec") ? [["u", "électrophorèse"]] : []), ...(VZ("dye") ? [["pf0", "filtrat A"], ["pf1", "filtrat B"]] : [])];
  const todo = keys.filter(([k]) => ST.ans[k] == null).map((x) => x[1]), miss = keys.reduce((a, [k]) => a + (ST.miss[k] || 0), 0), nOk = keys.filter(([k]) => ST.ans[k] != null).length;
  const head = VZ("ph") ? "<th></th><th>Sol</th><th>Papier pH (teinte / écrit)</th><th>pH-mètre</th><th>pH réel · nature</th>" : VZ("hcl") ? "<th></th><th>Sol</th><th>HCl</th><th>Ta réponse</th><th>Réel</th>" : "<th></th><th>Conditions</th><th>Ta réponse</th><th>Réel</th>";
  const o = $("#overlay"); o.hidden = false;
  o.innerHTML = `<div class="card" style="max-width:920px"><p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Bilan · ${VAR.bilanTitle}</p><h1>${pts.length ? "Mesures à revoir" : "Manipulations correctes"}</h1>
  <table class="mt"><tr>${head}</tr>${rows.join("") || '<tr><td colspan="5">Aucune mesure pour l\'instant.</td></tr>'}</table>
  <p><b>Tableau :</b> ${nOk} réponse(s) juste(s)${miss ? ", " + miss + " refusée(s) avant la bonne réponse" : ""}.${todo.length ? " Non fait : " + todo.join(", ") + "." : " Tableau complet. Bravo !"}</p>
  ${pts.length ? "<p><b>Ce qui a influencé les mesures :</b></p><ul>" + [...new Set(pts)].map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p>Aucune erreur de manipulation relevée.</p>"}
  ${VAR.why.map((w) => WHY[w] || "").join("")}
  <div class="row"><button class="btn" id="look" type="button">Continuer à explorer</button><button class="btn ghost" id="again" type="button">Tout remettre en ordre</button></div></div>`;
  $("#look").onclick = () => { o.hidden = true; }; $("#again").onclick = () => { o.hidden = true; resetState(); setGuide(ST.guide); };
}
'''

TABLE = r'''  const c1 = [...(VZ("ph") ? [["pp", '<th class="c">pH papier<br>(à écrire)</th>'], ["pm", "<th>pH-mètre<br>(noté seul)</th>"], ["nat", '<th class="c">Nature du sol</th>']] : []), ...(VZ("hcl") ? [["eff", '<th class="c">Effervescence<br>au HCl</th>']] : [])];
  const cell1 = (c, i) => (c === "pp" ? cellIn("pp" + i, "pH lu…") : c === "pm" ? `<td class="au" data-c="pm${i}">${cond("pm" + i)}</td>` : c === "nat" ? cellSel("nat" + i, NAT) : cellSel("eff" + i, EFF));
  const r1 = c1.length ? SK.map((k, i) => `<tr><td><b>${LETN[i]}</b></td><td class="so">${SOILS[k].n}</td>${c1.map(([c]) => cell1(c, i)).join("")}</tr>`).join("") : "";
  const rows2 = [...(VZ("cah") ? [["tb0", "Tube 1 (témoin)", OPT.tb], ["tb1", "Tube 2", OPT.tb]] : []), ...(VZ("elec") ? [["u", "Tube en U (électrophorèse)", OPT.u]] : []), ...(VZ("dye") ? [["pf0", "Filtrat de l'entonnoir A", OPT.pf], ["pf1", "Filtrat de l'entonnoir B", OPT.pf]] : [])];
  const r2 = rows2.map(([k, t, o]) => `<tr><td><b>${t}</b></td><td class="au so" data-c="${k}">${cond(k)}</td>${cellSel(k, o)}</tr>`).join("");
  box.innerHTML = (r1 ? `<table class="mt st"><tr><th>${VZ("ph") ? "Bécher" : "Verre de montre"}</th><th>Sol</th>${c1.map((c) => c[1]).join("")}</tr>${r1}</table>` : "") + (r2 ? `<table class="mt st"><tr><th>${VAR.t2}</th><th>Conditions (notées seules)</th><th class="c">Observation</th></tr>${r2}</table>` : "");
'''


def p4(s, n):
    a = s.index("  const r1 = SK.map((k, i) => `<tr><td><b>${LETN[i]}</b></td><td class=\"so\">${SOILS[k].n}</td>${cellIn(\"pp\" + i")
    b = s.index("  box.querySelectorAll(\"input\").forEach", a)
    s = s[:a] + TABLE + s[b:]
    a = s.index("function evaluate() {"); b = s.index("\n/* ------------------------------------------------------------ démonstration automatique */", a)
    s = s[:a] + EVAL + s[b:]
    # carnet : état des seuls postes de la manip, fiches des seuls instruments utiles
    s = rep(s, '  ST.bk.forEach((b, i) => rows.push(["Bécher " + LETN[i],', '  if (VZ("ph")) ST.bk.forEach((b, i) => rows.push(["Bécher " + LETN[i],', n)
    s = rep(s, '  rows.push(["pH-mètre", (ST.pm.cal', '  if (VZ("ph")) rows.push(["pH-mètre", (ST.pm.cal', n)
    s = rep(s, '  ST.wg.forEach((w, i) => rows.push(["Verre de montre "', '  if (VZ("hcl")) ST.wg.forEach((w, i) => rows.push(["Verre de montre "', n)
    s = rep(s, '  ST.tb.forEach((t, k) => rows.push(["Tube " + (k + 1)', '  if (VZ("cah")) ST.tb.forEach((t, k) => rows.push(["Tube " + (k + 1)', n)
    s = rep(s, '  rows.push(["Tube en U", ST.u.fill', '  if (VZ("elec")) rows.push(["Tube en U", ST.u.fill', n)
    s = rep(s, '  ST.pf.forEach((p, k) => rows.push(["Entonnoir " + "AB"[k]', '  if (VZ("dye")) ST.pf.forEach((p, k) => rows.push(["Entonnoir " + "AB"[k]', n)
    s = rep(s, 'if (!$("#toolHelp").firstChild) $("#toolHelp").innerHTML = TOOL_HELP.map((t) => `<details><summary>${t[0]}</summary><p>${t[1]}</p></details>`).join(""); $("#panel").hidden = false;',
            'if (!$("#toolHelp").firstChild) { $("#toolHelp").innerHTML = TOOL_HELP.map((t) => `<details><summary>${t[0]}</summary><p>${t[1]}</p></details>`).join(""); [...$("#toolHelp").children].forEach((d, k) => (d.hidden = !VAR.help.includes(k))); } $("#panel").hidden = false;', n)
    # démonstration : étapes rattachées à leur poste ; test au HCl sur les quatre sols ; fin propre à la manip
    for k in ["Suspensions", "Décantation", "Papier pH", "Lecture", "Étalonnage", "pH-mètre", "Rinçage", "Nature"]: s = rep(s, '  { k: "' + k + '", t:', '  { z: "ph", k: "' + k + '", t:', n)
    for k in ["Mélange", "CaCl₂", "Floculation"]: s = rep(s, '  { k: "' + k + '", t:', '  { z: "cah", k: "' + k + '", t:', n)
    s = rep(s, '  { k: "Électrophorèse", t:', '  { z: "elec", k: "Électrophorèse", t:', n)
    s = rep(s, '  { k: "Colorants", t:', '  { z: "dye", k: "Colorants", t:', n)
    a = s.index('  { k: "Test au HCl", t:'); b = s.index("\n", a) + 1
    s = s[:a] + '''  { z: "hcl", k: "Pincées", t: "Une pincée de chaque sol sur son verre de montre (1 sable, 2 argile, 3 calcaire, 4 sol de forêt).", why: "hcl", cam: "hcl", run: async () => { for (let i = 0; i < 4; i++) { scoopTo(i, "wg"); await idle(); } }, wait: 1 },
  { z: "hcl", k: "Test au HCl", t: "Trois gouttes de HCl dilué sur chaque sol : vive effervescence sur le sol calcaire (CaCO₃ + 2 H⁺ → Ca²⁺ + CO₂ + H₂O), peu ou pas de bulles sur les autres.", why: "hcl", cam: "hcl", run: async () => { for (let i = 0; i < 4; i++) { doHcl(i); await idle(); } for (let i = 0; i < 4; i++) await demoAns("eff" + i, effIdx(SK[i])); }, wait: 1 },
''' + s[b:]
    a = s.index('  { k: "Bilan", t:'); b = s.index("\n", a) + 1
    s = s[:a] + '  { k: "Bilan", t: VAR.demoEnd, why: VAR.why[0], cam: "wide", run: evaluate, wait: 0.5 },\n' + s[b:]
    s = rep(s, "];\nasync function runDemo() {", "].filter((s) => !s.z || VZ(s.z));\nasync function runDemo() {", n)
    return rep(s, 'log("info", "Entrée au labo. Objectif : mesurer le pH de quatre sols, rechercher le calcaire, mettre en évidence le complexe argilo-humique et sa charge négative.", "soilIn");',
               'log("info", "Entrée au labo. Objectif : " + VAR.goal, VAR.why[0]);', n)


edit("svt-solchim-1.js", p1)
edit("svt-solchim-2.js", p2)
edit("svt-solchim-3.js", p3)
edit("svt-solchim-4.js", p4)
