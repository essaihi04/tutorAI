
/* ------------------------------------------------------------ état physique */
const ST = {};
const newBk = () => ({ soil: null, m: 0, w: 0, eq: 0, susp: 0, stirred: false, tStir: null, strip: null, stripDirty: false, pm: null, pmInfo: null });
const newTb = () => ({ v: 0, hf: 0.5, ca: 0, floc: 0, tCa: null });
const newPf = () => ({ soil: false, dye: null, left: 0, filt: 0, colSum: 0, tPour: null });
function resetState() { /*fini-reset*/ ST.fini = false;
  if (STEP) { STEP.skip.clear(); STEP.focus = null; } // étapes libres
  if (X.jar) for (const o of [...Object.values(X.jar), X.terre, X.fH, X.fA, X.fS, X.fB, X.fE]) { const cap = o.userData.cap, u = cap.userData; if (u.off) { u.par.attach(cap); cap.position.copy(u.p); cap.rotation.copy(u.r); u.off = false; } }
  for (const b of [X.hcl, X.cacl]) if (b && b.userData.dp.parent !== b) { b.attach(b.userData.dp); b.userData.dp.position.set(0, 0, 0); b.userData.dp.rotation.set(0, 0, 0); }
  Object.assign(ST, { q: [], busy: false, ev: [], flags: {}, attempts: 1, acc: ST.acc || 30, simT: 0, pouring: null, addTo: null, sqT: 0, washT: 0, fall: null, fPour: null, jet: null, drip: null, binPour: null, atChart: null, zone: null, demo: false, cur: null, guide: ST.guide == null ? true : ST.guide, ans: {}, miss: {}, tblShown: false });
  ST.off = {}; SK.forEach((k) => (ST.off[k] = +((Math.random() - 0.5) * 0.3).toFixed(2)));
  ST.bk = SK.map(newBk); ST.wg = SK.map(() => ({ soil: null, hcl: 0, fz: 0 })); ST.mb = { h: 0, a: 0 }; ST.tb = [newTb(), newTb()]; ST.u = { fill: 0, on: false, pol: 1, m: 0, tOn: 0 }; ST.pf = [newPf(), newPf()];
  ST.pm = { cal: 0, at: "home", rinsed: true, prev: 7, rd: NaN, carry: 0, tgt: NaN, calT: null };
  if (!X.bk) return;
  for (const k in TOOLS) { const t = TOOLS[k]; if (!t || !t.home) continue; t.obj.position.copy(t.home); t.obj.rotation.copy(t.homeRot); t.obj.scale.set(1, 1, 1); }
  X.spLoad.visible = false; X.fallP.visible = false; X.drop.visible = false; for (const m of [X.arcW, X.arcF, X.arcBin]) m.visible = false; X.strip.forEach((s) => (s.visible = false));
  X.lcdPH.set("----", "pH"); X.lcdG.set("0.0", "V"); if (L.ctl) L.ctl.enabled = true;
  $("#events").innerHTML = ""; renderTable();
}
const pHsoil = (k) => SOILS[k].pH + ST.off[k];
// pH de la suspension : équilibre sol / eau atteint par l'agitation ; trop d'eau dilue (pH rapproché de 7)
function pHsusp(i) {
  const b = ST.bk[i]; if (!b.soil || b.w < 1) return 7;
  const ratio = b.m / b.w, dil = clamp(ratio / 0.4, 0.3, 1), eff = (0.3 + 0.7 * b.eq) * (0.8 + 0.2 * dil);
  return 7 + (pHsoil(b.soil) - 7) * eff;
}
const RESID = { sable: 0.04, argile: 0.3, calcaire: 0.12, acide: 0.32 }, TDEC = { sable: 0.8, argile: 5, calcaire: 2, acide: 3 }; // trouble résiduel, durée de décantation (min)
const nature = (pH) => (pH < 6.5 ? 0 : pH <= 7.5 ? 1 : 2);
const NAT = ["acide", "neutre", "basique"], EFF = ["nulle", "faible", "vive"];
const effIdx = (k) => (SOILS[k].ca <= 0 ? 0 : SOILS[k].ca < 10 ? 1 : 2);
// lecture du pH-mètre : étalonnage (pente et décalage), contamination si la sonde n'est pas rincée
const meter = (x) => (ST.pm.cal >= 2 ? x : 7 + (x - 7) * 0.92 + 0.42);

/* ------------------------------------------------------------ explications */
const WHY = {
  soilIn: `<p>On met <b>10 g de sol sec</b> dans un bécher propre et numéroté : une même masse pour chaque sol, pour comparer.</p>`,
  water: `<p>On ajoute <b>25 mL d'eau distillée</b> (rapport sol/eau 1/2,5, méthode normalisée). L'eau distillée est neutre et sans ions : elle ne change pas le pH du sol. Trop d'eau dilue la suspension et rapproche le pH de 7.</p>`,
  stir: `<p>On agite 1 à 2 minutes avec la baguette : les ions H⁺ du sol passent dans l'eau. Sans agitation, l'équilibre n'est pas atteint et le pH mesuré est trop proche de 7.</p>`,
  decant: `<p>On laisse <b>décanter</b> quelques minutes : les particules se déposent et le liquide du dessus (surnageant) devient plus clair. Le sable décante vite ; l'argile et l'humus restent longtemps en suspension (colloïdes). Le temps est accéléré.</p>`,
  paper: `<p>Avec la baguette, on dépose une goutte de surnageant sur une bandelette de <b>papier pH universel</b>, puis on compare sa teinte à l'échelle imprimée. Précision : environ une unité de pH.</p><p>On ne trempe pas la bandelette dans le bécher : on contaminerait la suspension.</p>`,
  paperDirty: `<p>Goutte prise dans une suspension encore trouble : les particules colorent la bandelette et la teinte est difficile à lire. Il fallait laisser décanter.</p>`,
  cal: `<p>Un pH-mètre s'<b>étalonne</b> avant usage avec des solutions tampons de pH connu (7,00 puis 4,01) : l'appareil corrige le décalage et la pente de la sonde.</p>`,
  noCal: `<p>pH-mètre non étalonné : la sonde dérive, les valeurs lues sont décalées (ici d'environ 0,4 unité).</p>`,
  rinse: `<p>On <b>rince la sonde</b> à l'eau distillée au-dessus du bécher de rinçage entre deux solutions : sinon la goutte restée sur l'électrode contamine la suivante.</p>`,
  noRinse: `<p>Sonde non rincée : quelques gouttes de la solution précédente faussent la mesure (valeur tirée vers le pH précédent).</p>`,
  probe: `<p>La sonde plonge dans la suspension sans toucher le sol déposé. On attend que la valeur se <b>stabilise</b> (≈ quelques secondes) avant de noter.</p>`,
  unstable: `<p>Valeur notée avant stabilisation de l'affichage : la sonde n'avait pas encore atteint l'équilibre.</p>`,
  nature: `<p class="eq">pH < 6,5 : sol acide · 6,5 – 7,5 : sol neutre · pH > 7,5 : sol basique</p><p>Un sol de forêt riche en humus (pinède, lande) est acide ; un sol sableux siliceux est légèrement acide ; un sol calcaire est basique.</p>`,
  plants: `<p>Le pH agit sur les êtres vivants : certaines plantes ne poussent que sur sol calcaire (<b>calcicoles</b> : chêne vert, buis), d'autres le fuient (<b>calcifuges</b> : châtaignier, bruyère, pin maritime). Le pH règle aussi la disponibilité des ions nutritifs et l'activité des organismes du sol.</p>`,
  hcl: `<p>Quelques gouttes d'<b>acide chlorhydrique dilué</b> sur une pincée de sol : une <b>effervescence</b> (bulles de CO₂) révèle le calcaire.</p><p class="eq">CaCO₃ + 2 H⁺ → Ca²⁺ + CO₂ + H₂O</p><p>Plus le sol est riche en calcaire, plus l'effervescence est vive et longue. Un sol calcaire est basique : le calcaire neutralise les ions H⁺.</p>`,
  hclNone: `<p>Pas de bulles : le sol ne contient pas (ou presque pas) de calcaire.</p>`,
  mix: `<p>Le filtrat d'humus (brun) contient des colloïdes humiques ; le filtrat d'argile (opalescent) des colloïdes argileux. Mélangés, ils restent <b>dispersés</b> : chargés négativement, ils se repoussent.</p>`,
  split: `<p>On répartit le mélange dans deux tubes identiques : le tube 1 sert de <b>témoin</b>, on ajoute les ions calcium dans le tube 2 seulement.</p>`,
  cacl: `<p>Le chlorure de calcium apporte des ions <b>Ca²⁺</b>. Ces cations font le pont entre les colloïdes négatifs d'argile et d'humus : ils s'agglutinent en flocons qui tombent au fond : c'est la <b>floculation</b>. Elle forme le <b>complexe argilo-humique</b> (CAH).</p>`,
  floc: `<p>Tube 1 (témoin) : liquide uniformément trouble, colloïdes dispersés. Tube 2 (+ Ca²⁺) : petits flocons qui se déposent, liquide surnageant limpide : floculation.</p><p>Dans le sol, la floculation donne une structure grumeleuse : bonne aération, bonne circulation de l'eau, fertilité.</p>`,
  noTemoin: `<p>CaCl₂ ajouté dans les deux tubes : il n'y a plus de témoin pour comparer, on ne peut pas attribuer la floculation aux ions Ca²⁺.</p>`,
  electro: `<p><b>Électrophorèse</b> : la suspension argilo-humique est placée dans un tube en U, une électrode dans chaque branche, reliées à un générateur de tension continue. Les colloïdes <b>migrent vers l'électrode +</b> (anode) : ils sont donc <b>chargés négativement</b> (excès d'électrons à leur surface).</p>`,
  dye: `<p>Le <b>bleu de méthylène</b> doit sa couleur à des ions <b>positifs</b>, l'<b>éosine</b> à des ions <b>négatifs</b>. Filtré sur de la terre, le bleu est retenu (filtrat incolore) alors que l'éosine passe (filtrat rose).</p><p>Le CAH, chargé négativement, <b>fixe les cations</b> et laisse passer les anions.</p>`,
  noSoil: `<p>Entonnoir sans terre : le colorant passe tel quel. C'est un témoin utile pour montrer que c'est bien la terre qui retient le bleu.</p>`,
  cah: `<p>Le complexe argilo-humique, chargé négativement, retient à sa surface les cations (Ca²⁺, Mg²⁺, K⁺, Na⁺, NH₄⁺, H⁺) : ils ne sont pas emportés par l'eau de pluie. Il les échange avec la solution du sol, où les racines les absorbent : le CAH est une <b>réserve d'éléments nutritifs</b> et joue un rôle majeur dans la fertilité du sol.</p>`,
  bin: `<p>Les sols, suspensions et solutions usées vont au bac à déchets.</p>`,
};
const TOOL_HELP = [
  ["Bocaux de sols", "Sable, argile, calcaire, sol de forêt. Cuillère-mesure ≈ 10 g → bécher (pH) ; pincée → verre de montre (HCl)."],
  ["Béchers 1 à 4 (50 mL)", "Un par sol : 10 g de sol + 25 mL d'eau distillée (pissette, maintenir), agiter, décanter."],
  ["Baguette de verre", "Agiter la suspension ; déposer une goutte de surnageant sur le papier pH."],
  ["Papier pH universel", "Une bandelette par bécher sur la plaque blanche ; comparer la teinte à l'échelle (1 à 14)."],
  ["pH-mètre et sonde", "Étalonner (tampons 7,00 puis 4,01), rincer la sonde entre deux mesures, attendre la stabilisation, lire."],
  ["HCl dilué (compte-gouttes)", "Quelques gouttes sur une pincée de sol : effervescence = calcaire. Corrosif : lunettes."],
  ["Filtrats d'humus et d'argile, CaCl₂", "Mélanger dans le bécher, répartir dans les tubes 1 et 2, ajouter CaCl₂ dans le tube 2 seulement."],
  ["Tube en U et générateur", "Remplir de suspension argilo-humique, allumer : observer vers quelle électrode migrent les colloïdes."],
  ["Entonnoirs A et B, colorants", "Garnir de terre, verser le bleu de méthylène sur l'un, l'éosine sur l'autre, observer les filtrats."],
  ["Bac à déchets", "Vider béchers, verres de montre, tubes, entonnoirs."],
];
function log(kind, txt, why) { const w = why ? WHY[why] : ""; ST.ev.push({ kind, txt }); const d = document.createElement("div"); d.className = "ev " + kind; d.innerHTML = `<span class="t">${clk(ST.simT)}</span>${txt}${w ? '<button type="button">Pourquoi ?</button><div class="why">' + w + "</div>" : ""}`; if (w) d.querySelector("button").onclick = () => d.classList.toggle("open"); $("#events").prepend(d); }
function once(flag, kind, txt, why) { if (ST.flags[flag]) return; ST.flags[flag] = true; log(kind, txt, why); }
function toast(msg, kind = "") { const t = $("#toast"); t.textContent = msg; t.className = "show " + kind; clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 3200); }

/* ------------------------------------------------------------ caméra, guide */
const CAMS = { wide: { p: [0.0, 0.95, 1.35], t: [0.0, 0.15, -0.12] }, ph: { p: [-0.62, 0.42, 0.42], t: [-0.62, 0.06, -0.14] }, paper: { p: [-0.6, 0.3, 0.32], t: [-0.6, 0.02, 0.03] }, pm: { p: [-0.36, 0.36, 0.3], t: [-0.32, 0.1, -0.18] }, hcl: { p: [0.0, 0.26, 0.34], t: [0.0, 0.02, 0.04] }, cah: { p: [0.1, 0.36, 0.3], t: [0.11, 0.1, -0.2] }, elec: { p: [0.5, 0.36, 0.3], t: [0.47, 0.15, -0.2] }, dye: { p: [0.73, 0.58, 0.36], t: [0.73, 0.2, -0.2] }, bin: { p: [0.3, 0.4, 0.55], t: [0.32, 0.08, 0.08] } };
CAMS.wide = VAR.wide; // vue d'ensemble du poste de cette manip
SK.forEach((k, i) => { CAMS["bk" + i] = { p: [JX[i] + 0.05, 0.22, 0.12], t: [JX[i], 0.04, BZ] }; CAMS["wg" + i] = { p: [WX[i] + 0.035, 0.12, WZ + 0.1], t: [WX[i], 0.008, WZ] }; });
if (VAR.camHcl) CAMS.hcl = VAR.camHcl;
// vues rapprochées des réactions : bandelette contre l'échelle de teintes, tubes, tube en U, filtrats
Object.assign(CAMS, { chart: { p: [-0.33, 0.13, 0.2], t: [-0.37, 0.045, -0.015] }, tb0: { p: [0.18, 0.13, -0.04], t: [0.155, 0.075, -0.2] }, tb1: { p: [0.23, 0.13, -0.04], t: [0.205, 0.075, -0.2] }, uz: { p: [0.44, 0.22, -0.02], t: [0.42, 0.15, -0.22] }, pt0: { p: [0.7, 0.11, -0.06], t: [0.68, 0.06, -0.22] }, pt1: { p: [0.8, 0.11, -0.06], t: [0.78, 0.06, -0.22] } });
// info au survol : à quoi sert l'objet dans CETTE manip (et la charge de l'ion utile, s'il y en a une)
const INFO = { wash: "<b>Eau distillée</b> : neutre (pH 7) et sans ions, elle ne modifie pas le pH du sol. Sert à préparer les suspensions (25 mL pour 10 g) et à rincer la sonde.", spoon: "<b>Cuillère-mesure</b> : une dose ≈ 10 g de sol pour le pH, une pincée pour le test au HCl.", rod: "<b>Baguette de verre</b> : agite la suspension, puis dépose une goutte de surnageant sur le papier pH.", paper: "<b>Papier pH universel</b> : change de couleur selon la concentration en ions H⁺ (pH 1 à 14), précision ± 1.", tile: "<b>Plaque blanche</b> : une bandelette par bécher, fond blanc pour bien voir la teinte.", chart: "<b>Échelle de teintes</b> : on approche la bandelette pour lire le pH par comparaison des couleurs.", phm: "<b>pH-mètre</b> : mesure le pH à 0,01 près. Étalonner, rincer la sonde, attendre la stabilisation.", probe: "<b>Sonde de pH</b> : électrode de verre sensible aux ions H⁺. À rincer à l'eau distillée entre deux solutions.", buf7: "<b>Tampon pH 7,00</b> : pH connu et stable, premier point d'étalonnage du pH-mètre.", buf4: "<b>Tampon pH 4,01</b> : pH connu et stable, second point d'étalonnage (zone acide).", hcl: "<b>Acide chlorhydrique dilué</b> (H⁺ + Cl⁻) : les ions <b>H⁺</b> attaquent le calcaire CaCO₃ → dégagement de CO₂ (effervescence). Corrosif : lunettes.", fH: "<b>Filtrat d'humus</b> : colloïdes humiques (matière organique décomposée) chargés <b>négativement</b>, dispersés dans l'eau (liquide brun).", fA: "<b>Filtrat d'argile</b> : colloïdes argileux chargés <b>négativement</b>, dispersés dans l'eau (liquide opalescent).", mb: "<b>Bécher de mélange</b> : on y réunit les colloïdes d'humus et d'argile avant de les répartir dans les tubes.", cacl: "<b>Chlorure de calcium</b> (Ca²⁺ + 2 Cl⁻) : chaque ion <b>Ca²⁺</b> porte 2 charges + et fait le pont entre colloïdes négatifs → floculation.", tb0: "<b>Tube 1 · témoin</b> : mélange sans Ca²⁺ ; les colloïdes négatifs se repoussent et restent dispersés.", tb1: "<b>Tube 2</b> : reçoit les ions Ca²⁺ ; on y attend la floculation (complexe argilo-humique).", fS: "<b>Suspension argilo-humique</b> : colloïdes d'argile et d'humus chargés <b>négativement</b>, à placer dans le tube en U.", utube: "<b>Tube en U</b> : une électrode dans chaque branche. Les colloïdes chargés migrent vers l'électrode de signe opposé.", gen: "<b>Générateur 12 V continu</b> : la borne + (rouge) rend une électrode positive (anode), la borne − (noire) l'autre négative (cathode).", terre: "<b>Terre de jardin</b> : riche en argile et humus (complexe argilo-humique chargé −) ; sert de filtre pour les colorants.", fB: "<b>Bleu de méthylène</b> : l'ion coloré est un <b>cation</b> (charge +) → il est attiré et retenu par le CAH négatif.", fE: "<b>Éosine</b> : l'ion coloré est un <b>anion</b> (charge −) → repoussé par le CAH négatif, il traverse la terre.", bin: "<b>Bac à déchets</b> : sols, suspensions et solutions usées ; on ne remet rien dans les flacons." };
SK.forEach((k, i) => { const S = SOILS[k]; INFO["jar" + i] = "<b>" + S.n + "</b> : " + ({ sable: "sol siliceux, pauvre en calcaire et en colloïdes : légèrement acide.", argile: "particules fines (< 2 µm) chargées −, riches en colloïdes : pH proche de la neutralité.", calcaire: "riche en calcaire CaCO₃, qui neutralise les ions H⁺ : sol basique, effervescence au HCl.", acide: "riche en humus dont la décomposition libère des ions H⁺ : sol acide." })[k]; INFO["bk" + i] = "<b>Bécher " + LETN[i] + "</b> : 10 g de " + S.nl + " + 25 mL d'eau distillée → suspension dont on mesure le pH."; INFO["wg" + i] = "<b>Verre de montre " + LETN[i] + "</b> : pincée de " + S.nl + " + gouttes de HCl pour rechercher le calcaire."; INFO["strip" + i] = "<b>Bandelette " + LETN[i] + "</b> : clique pour l'approcher de l'échelle de teintes et comparer."; });
[0, 1].forEach((k) => { INFO["pf" + k] = INFO["pt" + k] = "<b>Entonnoir " + "AB"[k] + "</b> : papier-filtre garni de terre ; le filtrat montre si l'ion coloré est retenu par le CAH (ou non, sans terre : témoin)."; });
let camFocus = null, camBusy = false; // dernière vue voulue (action ou guide), rétablie à la fin de chaque geste
const look = (k) => { camFocus = k; const c = CAMS[k]; if (c) focusCam(c); };
/*legende*/ /* légende d'une vue d'observation : chaque objet ou résultat est nommé (étiquette + trait de rappel), sans donner la réponse attendue dans le tableau */
const RESVIEW = {}; // expérience finie (bilan vu) : clic sur un objet → vue de son résultat, légendée (RESVIEW[outil] = clé de vue)
const LEGS = {}; // LEGS[clé de vue] = [{ at: () => [x, y, z] (repère de la paillasse), t: "nom", m: "précision", c: "#couleur", on: () => vrai si affichée }]
/*leg-btn*/ /* bouton « Masquer / Afficher la légende » (demande de l'enseignant, nov. 2026) : visible dès qu'une légende existe pour la vue ; le choix est gardé d'une manip à l'autre */
function legBtn(avail) {
  let b = document.getElementById("legBtn");
  if (!b) {
    try { window.__legOff = localStorage.getItem("labLegOff") === "1"; } catch (e) {}
    const st = document.createElement("style"); st.textContent = '#legBtn{position:fixed;left:50%;top:100px;transform:translateX(-50%);z-index:6;font:700 13px "Atkinson Hyperlegible",Arial,sans-serif;padding:6px 14px;border-radius:999px;border:1px solid #c9d2dc;background:#fff;color:#1d2836;box-shadow:0 2px 8px rgba(0,0,0,.25);cursor:pointer}#legBtn:hover{background:#eef3f8}#legBtn.off{top:62px}#legBtn[hidden]{display:none}@media (max-width:640px){#legBtn,#legBtn.off{top:auto;bottom:86px}}'; document.head.appendChild(st);
    b = document.createElement("button"); b.id = "legBtn"; b.type = "button"; document.body.appendChild(b);
    b.onclick = (e) => { e.stopPropagation(); window.__legOff = !window.__legOff; try { localStorage.setItem("labLegOff", window.__legOff ? "1" : "0"); } catch (er) {} legBtn(true); };
  }
  if (b.hidden !== !avail) b.hidden = !avail;
  const t = window.__legOff ? "🏷 Afficher la légende" : "🏷 Masquer la légende"; if (b.textContent !== t) { b.textContent = t; b.classList.toggle("off", !!window.__legOff); }
}
function legendTick() {
  let el = document.getElementById("labLeg");
  if (!el) {
    el = document.createElement("div"); el.id = "labLeg"; el.innerHTML = '<svg></svg><div class="ttl">Légende</div><div class="tags"></div>'; document.body.appendChild(el);
    const st = document.createElement("style"); st.textContent = '#labLeg{position:fixed;inset:0;pointer-events:none;z-index:4}#labLeg[hidden]{display:none}#labLeg svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}#labLeg .tag{position:absolute;transform:translateY(-50%);background:rgba(255,255,255,.96);color:#18202b;font:700 13px/1.25 "Atkinson Hyperlegible",Arial,sans-serif;padding:5px 9px;border-radius:7px;border-left:5px solid var(--c);box-shadow:0 2px 10px rgba(0,0,0,.28);max-width:min(280px,38vw)}#labLeg .tag small{display:block;font-weight:400;font-size:12px;color:#3c4652}#labLeg .tag.L{transform:translate(-100%,-50%);border-left:0;border-right:5px solid var(--c);text-align:right}#labLeg .ttl{position:absolute;left:50%;top:62px;transform:translateX(-50%);background:#1d2836;color:#fff;font:700 14px "Atkinson Hyperlegible",Arial,sans-serif;padding:6px 14px;border-radius:999px;box-shadow:0 2px 10px rgba(0,0,0,.3)}@media (max-width:640px){#labLeg .tag{font-size:11px;padding:3px 6px}#labLeg .tag small{font-size:10px}}';
    document.head.appendChild(st);
  }
  const list = (LEGS[camFocus] || []).filter((i) => (!i.on || i.on()) && (!i.fin || ST.fini)), ov = document.getElementById("overlay"); // fin : résultat, montré seulement quand l'expérience est finie
  const can = list.length > 0 && !L.tw && !ST.q.length && !(ov && ov.hidden === false); legBtn(can); const show = can && !window.__legOff;
  el.hidden = !show; if (!show) return; el.querySelector(".ttl").textContent = list.some((i) => i.fin) ? "Résultat de l'expérience" : "Légende";
  const W = window.innerWidth, H = window.innerHeight, P = (a) => { const v = L.g.localToWorld(new THREE.Vector3(a[0], a[1], a[2])).project(L.cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H, v.z]; };
  const val = (v) => (typeof v === "function" ? v() : v), it = list.map((i) => { const a = P(i.at()); return { ...i, t: val(i.t), m: val(i.m), a, s: a[0] < W / 2 ? "L" : "R" }; }).filter((i) => i.a[2] < 1);
  for (const side of ["L", "R"]) { const g = it.filter((i) => i.s === side).sort((a, b) => a.a[1] - b.a[1]); g.forEach((i, k) => { i.x = side === "L" ? Math.min(...g.map((j) => j.a[0])) - 60 : Math.max(...g.map((j) => j.a[0])) + 60; i.y = i.a[1]; if (k && i.y - g[k - 1].y < 46) i.y = g[k - 1].y + 46; }); }
  const tags = el.querySelector(".tags"); tags.innerHTML = it.map((i) => `<div class="tag ${i.s}" style="--c:${i.c || "#5d6670"};left:${i.x}px;top:${i.y}px">${i.t}${i.m ? "<small>" + i.m + "</small>" : ""}</div>`).join("");
  [...tags.children].forEach((t, k) => { const i = it[k], w = t.offsetWidth; if (i.s === "L" && i.x - w < 8) i.x = w + 8; if (i.s === "R" && i.x + w > W - 8) i.x = W - 8 - w; t.style.left = i.x + "px"; });
  el.querySelector("svg").innerHTML = it.map((i) => `<line x1="${i.a[0]}" y1="${i.a[1]}" x2="${i.x}" y2="${i.y}" stroke="${i.c || "#5d6670"}" stroke-width="2"/><circle cx="${i.a[0]}" cy="${i.a[1]}" r="4" fill="none" stroke="${i.c || "#5d6670"}" stroke-width="2"/>`).join("");
}
/*camera-produit*/ /* produit utilisé : la caméra montre d'abord son étiquette (nom lisible), puis le geste en entier (flacon + récipient) */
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
const camPour = (N, k = 1) => ({ p: [N.x - 0.01, N.y + 0.12 - 0.07 * (k - 1), N.z + 0.44 * k], t: [N.x - 0.045, N.y - 0.03 - 0.07 * (k - 1), N.z] }); // N : point d'arrivée du liquide (bouche du récipient)
function showProduct(obj, after, trigger, side, up, wait = 0.9) { CAMS["@lbl"] = camLabel(obj, side, up); look("@lbl"); if (wait > 0) ST.q.push({ obj: new THREE.Object3D(), to: [0, 0, 0], dur: wait, up: 0 }); ST.camNext = after ? { obj: trigger || obj, cam: after } : null; }
function lookAt(key, cam) { CAMS[key] = cam; look(key); }
// postes de la paillasse : le guide propose d'abord l'étape suivante du poste où l'élève travaille (ST.zone)
const ZONE_OF = (n) => (/^(bk\d|strip\d|wash|rod|paper|tile|chart|phm|probe|buf[47])$/.test(n) ? "ph" : /^(wg\d|hcl)$/.test(n) ? "hcl" : /^(fH|fA|mb|cacl|tb\d)$/.test(n) ? "cah" : /^(fS|utube|gen)$/.test(n) ? "elec" : /^(terre|fB|fE|p[ft]\d)$/.test(n) ? "dye" : null);
const ZONES = {};
ZONES.ph = () => {
  for (let i = 0; i < 4; i++) {
    const b = ST.bk[i], S = SOILS[SK[i]], L_ = LETN[i];
    if (!b.soil) { __step({ on: "jar" + i, k: "Bécher " + L_, t: "Mets 10 g de " + S.nl + " dans le bécher " + L_ + " (clique sur le bocal " + S.n + ").", why: "soilIn", cam: "ph" }); }
    if (b.w < 24) { __step({ on: "wash", k: "Eau " + L_, t: "Ajoute 25 mL d'eau distillée dans le bécher " + L_ + " (pissette : maintenir, puis +1 mL).", why: "water", cam: "bk" + i, v: Math.round(b.w) + " mL" }); }
    if (!b.stirred) { __step({ on: "rod", k: "Agiter " + L_, t: "Agite la suspension du bécher " + L_ + " avec la baguette de verre.", why: "stir", cam: "bk" + i }); }
  }
  for (let i = 0; i < 4; i++) { const b = ST.bk[i], L_ = LETN[i];
    if (b.strip == null) { __step(b.susp > 0.45 ? { on: "bk" + i, k: "Décantation " + L_, t: "Laisse décanter le bécher " + L_ + " : le surnageant s'éclaircit (temps accéléré).", why: "decant", cam: "bk" + i } : { on: "paper", k: "Papier pH " + L_, t: "Dépose une goutte du surnageant " + L_ + " sur une bandelette de papier pH (clique sur le distributeur jaune).", why: "paper", cam: "paper" }); }
    if (ST.ans["pp" + i] == null) { __step({ on: "strip" + i, k: "Lire " + L_, t: "La bandelette " + L_ + " est contre l'échelle de teintes : compare les couleurs et écris le pH dans le tableau (clique sur la bandelette pour la rapprocher).", why: "paper", cam: "chart" }); }
  }
  if (ST.pm.cal < 2) { __step({ on: "phm", k: "Étalonnage", t: "Étalonne le pH-mètre avec les tampons pH 7,00 puis 4,01 (clique sur le pH-mètre).", why: "cal", cam: "pm" }); }
  for (let i = 0; i < 4; i++) { const b = ST.bk[i], L_ = LETN[i];
    if (b.pm == null) { __step(ST.pm.at === "bk" + i ? { on: "probe", k: "Lecture " + L_, t: "Attends que la valeur se stabilise, puis clique sur la sonde : « Lire et noter ».", why: "probe", cam: "scr", v: isNaN(ST.pm.rd) ? "" : fmt(ST.pm.rd, 2) } : { on: "probe", k: "pH-mètre " + L_, t: (ST.pm.rinsed ? "" : "Rince la sonde, puis ") + "plonge la sonde dans le bécher " + L_ + " (clique sur la sonde).", why: ST.pm.rinsed ? "probe" : "rinse", cam: "pm" }); }
    if (ST.ans["nat" + i] == null) { __step({ on: "bk" + i, k: "Nature " + L_, t: "Dans le tableau, indique si le sol " + L_ + " est acide, neutre ou basique.", why: "nature", cam: "bk" + i }); }
  }
  return null;
};
ZONES.hcl = () => {
  for (let i = 0; i < 4; i++) { const w = ST.wg[i], S = SOILS[SK[i]], L_ = LETN[i];
    if (!w.soil) { __step({ on: "jar" + i, k: "HCl " + L_, t: "Dépose une pincée de " + S.nl + " sur le verre de montre " + L_ + " (clique sur le bocal " + S.n + ").", why: "hcl", cam: "hcl" }); }
    if (!w.hcl) { __step({ on: "hcl", k: "HCl " + L_, t: "Verse quelques gouttes de HCl dilué sur le verre de montre " + L_ + ".", why: "hcl", cam: "wg" + i }); }
    if (ST.ans["eff" + i] == null) { __step({ on: "wg" + i, k: "Effervescence " + L_, t: "Observe : nulle, faible ou vive ? Note-la dans le tableau.", why: "hcl", cam: "wg" + i }); }
  }
  return null;
};
ZONES.cah = () => {
  if (ST.mb.h < 1) { __step({ on: "fH", k: "Mélange", t: "Verse le filtrat d'humus dans le bécher de mélange.", why: "mix", cam: "cah" }); }
  if (ST.mb.a < 1) { __step({ on: "fA", k: "Mélange", t: "Verse le filtrat d'argile dans le même bécher.", why: "mix", cam: "cah" }); }
  if (ST.tb[0].v < 1 || ST.tb[1].v < 1) { __step({ on: "mb", k: "Tubes", t: "Répartis le mélange dans les tubes 1 et 2 (clique sur le bécher de mélange).", why: "split", cam: "cah" }); }
  if (!ST.tb[1].ca && !ST.tb[0].ca) { __step({ on: "cacl", k: "CaCl₂", t: "Ajoute du CaCl₂ dans le tube 2 seulement : le tube 1 reste témoin.", why: "cacl", cam: "cah" }); }
  for (let k = 0; k < 2; k++) if (ST.ans["tb" + k] == null) { __step({ on: "tb" + k, k: "Tube " + (k + 1), t: "Observe le tube " + (k + 1) + " (temps accéléré) et note son aspect dans le tableau.", why: "floc", cam: ST.tb[1].ca && !ST.tb[0].ca ? "tb1" : "tb" + k }); }
  return null;
};
ZONES.elec = () => {
  if (!ST.u.fill) { __step({ on: "fS", k: "Tube en U", t: "Remplis le tube en U avec la suspension argilo-humique.", why: "electro", cam: "elec" }); }
  if (!ST.u.on && Math.abs(ST.u.m) < 0.35) { __step({ on: "gen", k: "Générateur", t: "Allume le générateur : courant continu entre les deux électrodes.", why: "electro", cam: "elec" }); }
  if (ST.ans.u == null) { __step({ on: "utube", k: "Électrophorèse", t: "Observe vers quelle électrode migrent les colloïdes (temps accéléré) et note-le dans le tableau.", why: "electro", cam: "uz" }); }
  return null;
};
ZONES.dye = () => {
  for (let k = 0; k < 2; k++) if (!ST.pf[k].soil && ST.pf[k].dye == null) { __step({ on: "terre", k: "Entonnoir " + "AB"[k], t: "Garnis l'entonnoir " + "AB"[k] + " de terre de jardin (clique sur le bocal Terre).", why: "dye", cam: "dye" }); }
  if (ST.pf[0].dye == null) { __step({ on: "fB", k: "Bleu", t: "Verse le bleu de méthylène sur l'entonnoir A.", why: "dye", cam: "dye" }); }
  if (ST.pf[1].dye == null) { __step({ on: "fE", k: "Éosine", t: "Verse l'éosine sur l'entonnoir B.", why: "dye", cam: "dye" }); }
  for (let k = 0; k < 2; k++) if (ST.ans["pf" + k] == null) { __step({ on: "pt" + k, k: "Filtrat " + "AB"[k], t: "Observe le filtrat " + "AB"[k] + " et note sa couleur dans le tableau.", why: "dye", cam: "pt" + k }); }
  return null;
};
/* ------------------------------------------------------------ étapes libres (demande de l'enseignant, nov. 2026)
   L'élève peut passer une étape ou changer l'ordre. Le guide d'origine (suggestAll) est parcouru dans l'ordre conseillé :
   la première étape qui n'est pas passée est proposée, les étapes passées sont franchies. « Passer l'étape » retire du
   guide tout ce geste (ex. papier pH : la goutte et la lecture, pour tous les béchers) ; « Rétablir » le fait revenir.
   Quand l'élève agit sur l'objet d'une étape plus loin (ex. le pH-mètre avant le papier pH), le guide le suit : il propose
   les étapes de cet objet tant qu'il en reste, puis revient à l'ordre conseillé sans déplacer la caméra. La dernière étape
   (bilan, Évaluer) ne se passe pas. */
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
function cadrages() { const m = X.lcdC || X.lcdPH; if (m) CAMS.scr = frameScreen(m); }
function focusTool(name) {
  /*resultat*/ if (ST.fini && typeof RESVIEW !== "undefined" && RESVIEW[name] && !ST.demo) { STEP.quiet = performance.now() + 4000; look(RESVIEW[name]); return; } // expérience finie : résultat légendé
  if (typeof resolveName === "function") name = resolveName(name);
  if (!name || ST.demo || !TOOLS[name]) return;
  STEP.quiet = performance.now() + 1500; const s = allSteps().slice(0, -1).find((g) => g.on === name && g.cam && CAMS[g.cam]); if (s) { look(s.cam); return; }
  CAMS.__obj = frameOf(TOOLS[name].obj); look("__obj");
}
function suggestAll() {
  if (ST.zone && VZ(ST.zone) && ZONES[ST.zone]) { const s = ZONES[ST.zone](); if (s) return s; }
  for (const z of VAR.zones) { const s = ZONES[z](); if (s) return s; }
  { __step({ on: "bin", k: "Bilan", t: VAR.bilanStep, why: "cah", cam: "wide" }); }
}
let lastKey = "";
function updGuide() {
  const g = suggest(), el = $("#instr"); ST.cur = g;
  $("#instr .v").textContent = g.v || ""; $("#stepno").textContent = g.k; $("#steptxt").textContent = g.t;
  $("#btnEval").hidden = !Object.keys(ST.ans).length;
  const key = g.on + g.t; if (key === lastKey) return; lastKey = key;
  el.querySelector(".n").textContent = "Guide"; el.querySelector(".k").textContent = g.k; el.querySelector(".t").textContent = g.t; el.querySelector(".h").textContent = g.h || "";
  /*guide-tient*/ if (g.cam && ST.guide && !ST.demo && !(CAM_FIX.has(camFocus) && (ST.busy || ST.q.length || ST.camNext || ST.pouring || ST.legend))) look(g.cam);
}

/* ------------------------------------------------------------ file de gestes et briques de versement */
function go(obj, steps) { for (const s of steps) ST.q.push(Object.assign({ obj, dur: 0.5, up: 0.05 }, s)); }
function runQueue(dt) {
  const a = ST.q[0]; if (!a) { ST.busy = false; return; } ST.busy = true;
  if (a.t === undefined) { if (a.pre) a.pre(); a.t = 0; a.p0 = a.obj.position.clone(); a.r0 = a.obj.rotation.clone(); const to = typeof a.to === "function" ? a.to() : a.to, rot = typeof a.rot === "function" ? a.rot() : a.rot; a.p1 = to ? V3(to) : a.p0.clone(); a.r1 = rot ? new THREE.Euler(rot[0], rot[1], rot[2]) : a.r0.clone(); }
  a.t += window.__fast ? 9 : dt; const k = Math.min(1, a.t / a.dur), e = k * k * (3 - 2 * k);
  a.obj.position.lerpVectors(a.p0, a.p1, e); a.obj.position.y += a.up * Math.sin(Math.PI * e); a.obj.rotation.set(lerp(a.r0.x, a.r1.x, e), lerp(a.r0.y, a.r1.y, e), lerp(a.r0.z, a.r1.z, e));
  if (k >= 1) { ST.q.shift(); if (a.at) a.at(); }
}
const homeOf = (n) => { const t = TOOLS[n]; return { to: [t.home.x, t.home.y, t.home.z], rot: [t.homeRot.x, t.homeRot.y, t.homeRot.z] }; };
const busyToast = () => { toast("Attends la fin du geste."); return true; };
function gpos(obj, local = [0, 0, 0]) { const v = obj.localToWorld(V3(local)); return L.g.worldToLocal(v); }
function capOff(cap, spot) {
  const u = cap.userData; if (u.off) return; u.off = true;
  go(cap, [
    { pre: () => { u.par = cap.parent; u.p = cap.position.clone(); u.r = cap.rotation.clone(); L.g.attach(cap); }, to: () => cap.position.clone().add(new THREE.Vector3(0, 0.024, 0)).toArray(), rot: () => [cap.rotation.x, cap.rotation.y - 4 * Math.PI, cap.rotation.z], dur: 0.6, up: 0 },
    { to: spot, rot: () => [Math.PI, cap.rotation.y, 0], dur: 0.5, up: 0.04 },
  ]);
}
function capOn(cap) {
  const u = cap.userData; if (!u.off) return;
  const target = (dy) => () => { const v = u.par.localToWorld(u.p.clone()); L.g.worldToLocal(v); v.y += dy; return v.toArray(); };
  go(cap, [
    { to: target(0.024), rot: () => [0, cap.rotation.y, 0], dur: 0.5, up: 0.04 },
    { to: target(0), rot: () => [0, cap.rotation.y + 4 * Math.PI, 0], dur: 0.6, up: 0, at: () => { u.par.attach(cap); cap.position.copy(u.p); cap.rotation.copy(u.r); u.off = false; } },
  ]);
}
function arcPour(m, a, b, r = 0.0016, k = 0.3, dir = null) {
  const c = dir ? a.clone().add(dir.clone().multiplyScalar(a.distanceTo(b) * k)) : new THREE.Vector3(a.x + (b.x - a.x) * k, a.y, a.z + (b.z - a.z) * k);
  if (m.geometry) m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, c, b), 20, r, 8, false); m.visible = true;
}
function fall(a, b, col, n = 10, dur = 0.5) { ST.fall = { t: 0, a, b, n, dur }; setCol(X.fallM, col); }
// verser un volume fixe d'un flacon (bouchon dévissé, flacon incliné, filet courbe) ; side = +1 flacon à droite de la cible, −1 à gauche
function pourFlask(fl, name, tgt, rimY, vol, color, onAdd, done, side = -1) {
  const cap = fl.userData.cap, h = TOOLS[name].home; showProduct(fl, camPour(new THREE.Vector3(tgt[0], rimY, tgt[2])), fl); capOff(cap, [h.x + 0.05, 0.009, h.z + 0.03]);
  const ox = tgt[0] + side * 0.118, oy = rimY + 0.09;
  go(fl, [
    { to: [h.x, 0.2, h.z], dur: 0.5, up: 0 },
    { to: [ox, oy + 0.03, tgt[2]], dur: 0.9, up: 0.04 },
    { to: [ox, oy, tgt[2]], rot: [0, 0, side * 1.9], dur: 0.6, up: 0, at: () => { ST.fPour = { from: () => gpos(fl, [-side * 0.0125, 0.124, 0]), to: () => new THREE.Vector3(tgt[0], typeof tgt[1] === "function" ? tgt[1]() : tgt[1], tgt[2]), left: vol, rate: vol / 1.4, color, onAdd }; } },
    { to: [ox, oy, tgt[2]], dur: 1.5, up: 0 },
    { to: [ox, oy + 0.03, tgt[2]], rot: [0, 0, 0], dur: 0.5, up: 0 },
    { to: [h.x, 0.2, h.z], dur: 0.9, up: 0.04 },
    Object.assign(homeOf(name), { dur: 0.4, up: 0, at: () => { capOn(cap); if (done) done(); } }),
  ]);
}
// compte-gouttes : la pipette sort du flacon, se place au-dessus de la cible, les gouttes tombent une à une, puis elle revient
function dropTo(bottle, name, tip, n, surfY, onDrop, done) {
  const dp = bottle.userData.dp, h = TOOLS[name].home, back = CAMS[camFocus]; if (back && !String(camFocus).startsWith("@")) showProduct(bottle, typeof back === "function" ? back() : back, dp);
  go(dp, [
    { pre: () => L.g.attach(dp), to: () => [dp.position.x, dp.position.y + 0.09, dp.position.z], dur: 0.6, up: 0 },
    { to: [tip[0], tip[1] + 0.03, tip[2]], dur: 0.9, up: 0.03 },
    { to: [tip[0], tip[1] - 0.004, tip[2]], dur: 0.35, up: 0, at: () => { ST.drip = { n, k: 0, t: 0, from: new THREE.Vector3(tip[0], tip[1] - 0.004, tip[2]), to: surfY, onDrop, color: 0xeef3f8 }; } },
    { to: [tip[0], tip[1] - 0.004, tip[2]], dur: 0.32 * n + 0.2, up: 0 },
    { to: [h.x, h.y + 0.09 + 0.03, h.z], dur: 0.9, up: 0.03 },
    { to: [h.x, h.y, h.z], dur: 0.5, up: 0, at: () => { bottle.attach(dp); dp.position.set(0, 0, 0); dp.rotation.set(0, 0, 0); if (done) done(); } },
  ]);
}
// porter un récipient au bac, l'incliner, le vider, le ramener
function toBin(obj, name, topLocal, onEmpty, done, lift = 0.22) {
  const bin = TOOLS.bin.obj.position, h = TOOLS[name].home; look("bin");
  go(obj, [
    { to: [h.x, lift, h.z], dur: 0.5, up: 0 },
    { to: [bin.x + 0.06, 0.26, bin.z], dur: 1.0, up: 0.05 },
    { to: [bin.x + 0.06, 0.26, bin.z], rot: [0, 0, 2.2], dur: 0.5, up: 0, at: () => { ST.binPour = { t: 0.9, from: () => gpos(obj, topLocal) }; } },
    { to: [bin.x + 0.06, 0.26, bin.z], dur: 0.9, up: 0, at: onEmpty },
    { to: [bin.x + 0.06, 0.26, bin.z], rot: [0, 0, 0], dur: 0.4, up: 0 },
    { to: [h.x, lift, h.z], dur: 1.0, up: 0.05 },
    Object.assign(homeOf(name), { dur: 0.5, up: 0, at: () => { if (done) done(); } }),
  ]);
}
