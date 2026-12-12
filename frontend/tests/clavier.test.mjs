import test from 'node:test';
import assert from 'node:assert/strict';
import { formuleChimique, miseEnFormeChimie, miseEnFormeChimieTout, inserer, pisteSansReponse, touchesQuestion, chapitreDe, matiereDuClavier, ongletsDe, texteDe,
  formuleMaths, miseEnForme, miseEnFormeTout, motsDeLEnonce, paveDe, touchesDe, frequentsDe } from '../src/components/course/clavierTouches.ts';

test('chimie : indices et charges posés seuls', () => {
  const cas = {
    'H3O+': 'H₃O⁺', 'HO-': 'HO⁻', 'SO42-': 'SO₄²⁻', 'Cu2+': 'Cu²⁺', 'Fe3+': 'Fe³⁺', 'MnO4-': 'MnO₄⁻', 'NH4+': 'NH₄⁺', 'Cr2O72-': 'Cr₂O₇²⁻',
    'S2O32-': 'S₂O₃²⁻', 'CH3COO-': 'CH₃COO⁻', '2H2O(l)': '2H₂O(l)', 'Cu2+(aq)': 'Cu²⁺(aq)', 'H+(aq)': 'H⁺(aq)', '2e-': '2e⁻', 'C6H12O6': 'C₆H₁₂O₆',
    'L-1': 'L⁻¹', 'min-1': 'min⁻¹', '10^-3': '10⁻³', '10^(-14)': '10⁻¹⁴', '(10^-3)': '(10⁻³)', 'H2O)': 'H₂O)', 'x1': 'x₁', 'C1': 'C₁', 'Ka1': 'Ka₁',
    // ce qui ne bouge pas : nombres, mots, paires de bases, phases du cycle cellulaire
    '10-3': '10-3', '0e-3': '0e-3', '5E-4': '5E-4', '2,0': '2,0', 'pH': 'pH', 'A-T': 'A-T', 'G1': 'G1', 'ATP': 'ATP', 'min2': 'min2', '25°C': '25°C', 'donc': 'donc',
  };
  for (const [a, b] of Object.entries(cas)) assert.equal(formuleChimique(a), b, a);
});

test('chimie : la formule se met en forme quand on tape l’espace qui la suit', () => {
  const v = 'NaOH(s) → Na+(aq) + HO-(aq) ';
  const r = miseEnFormeChimie(v, v.length);
  assert.equal(r.valeur, 'NaOH(s) → Na+(aq) + HO⁻(aq) ');
  assert.equal(r.curseur, r.valeur.length);
  assert.equal(miseEnFormeChimieTout('Ke=[H3O+]·[HO-] donc [H3O+]=10^-12 mol·L-1'), 'Ke=[H₃O⁺]·[HO⁻] donc [H₃O⁺]=10⁻¹² mol·L⁻¹');
  assert.equal(miseEnFormeChimieTout('C = 2,0e-3 mol/L'), 'C = 2,0e-3 mol/L');
  // pas de mise en forme au milieu d'un mot
  assert.equal(miseEnFormeChimie('H3', 2).valeur, 'H3');
});

test('gabarits : le curseur se pose dans la case, la sélection y entre', () => {
  assert.deepEqual(inserer('x = ', 4, 4, '(▮)/()'), { valeur: 'x = ()/()', curseur: 5 });
  assert.deepEqual(inserer('a x+1 b', 2, 5, '√(▮)'), { valeur: 'a √(x+1) b', curseur: 7 });
  assert.deepEqual(inserer('ab', 1, 1, 'λ'), { valeur: 'aλb', curseur: 2 });
});

test('les pistes qui donnent la réponse ne sont pas proposées', () => {
  assert.equal(pisteSansReponse('[HO⁻] = C', 'chimie'), false);
  assert.equal(pisteSansReponse('NaOH → Na⁺ + HO⁻', 'chimie'), false);
  assert.equal(pisteSansReponse('r =', 'svt'), true);
  assert.equal(pisteSansReponse('mol/L', 'chimie'), true);
  assert.equal(pisteSansReponse('→', 'chimie'), true);
  assert.equal(pisteSansReponse('unité structurale et fonctionnelle', 'svt'), false);
  const q = touchesQuestion(['[HO⁻] = C', 'mol/L', 'Ke'], 'phys_ch13_acides_bases', 'chimie').map(texteDe);
  assert.ok(q.includes('mol/L') && q.includes('Ke') && q.includes('pKa') && !q.includes('[HO⁻] = C'));
});

test('matière et chapitre : la chimie a ses onglets', () => {
  assert.equal(chapitreDe('phys_ch13_acides_bases'), 'acides_bases');
  assert.equal(chapitreDe('dipole_RC'), 'dipole_RC');
  assert.equal(matiereDuClavier('phys_ch13_acides_bases'), 'chimie');
  assert.equal(matiereDuClavier('phys_ch6_dipole_RC'), 'physique');
  assert.equal(matiereDuClavier('math_ch3_suites_numeriques'), 'maths');
  assert.equal(matiereDuClavier('', 'svt'), 'svt');
  assert.deepEqual(ongletsDe('chimie').slice(0, 2), ['★', 'Chimie']);
});

test('la mise en forme ne gêne pas la lecture du nombre par la correction', async () => {
  const { lireNombre } = await import('../src/components/exercice/juger.ts');
  assert.equal(lireNombre(miseEnFormeChimieTout('[H3O+] = Ke/[HO-] = 5,0×10^-12 mol·L-1')), 5e-12);
  assert.equal(lireNombre(miseEnFormeChimieTout('C = 2,0e-3 mol/L')), 0.002);
  assert.equal(lireNombre(inserer('[HO⁻] = 4,0 ', 12, 12, '×10').valeur + '⁻¹²'), 4e-12);
});

test('maths et physique : la saisie directe met les exposants, les indices et les signes', () => {
  const cas = {
    'x^2': 'x²', '10^-3': '10⁻³', 'e^x': 'eˣ', 'q^n': 'qⁿ', 'u_n': 'uₙ', 'u_(n+1)': 'uₙ₊₁', 'u_0': 'u₀', 'x_max': 'xₘₐₓ', '(u_n)': '(uₙ)', 'x<=3': 'x≤3', 'x>=0': 'x≥0',
    '<=>': '⇔', '=>': '⇒', 'x->+inf': 'x→+∞', '-inf': '−∞', '!=': '≠', 'sqrt(x+1)': '√(x+1)', '2pi': '2π', 'pi/2': 'π/2', 'lambda': 'λ', 'T_0=2pi*sqrt(LC)': 'T₀=2π*√(LC)',
    // ce qui ne bouge pas : « u_n+1 » reste uₙ+1 (ambigu), les indices en lettres (u_C, x_f), les mots
    'u_n+1': 'uₙ+1', 'u_C': 'u_C', 'x_f': 'x_f', 'information': 'information', 'pipette': 'pipette', 'inférieur': 'inférieur', 'donc': 'donc',
  };
  for (const [a, b] of Object.entries(cas)) assert.equal(formuleMaths(a), b, a);
  const v = 'lim x->+inf ';
  assert.deepEqual(miseEnForme(v, v.length, 'maths'), { valeur: 'lim x→+∞ ', curseur: 9 });
  assert.equal(miseEnFormeTout('u_(n+1) <= u_n donc (u_n) décroissante', 'maths'), 'uₙ₊₁ ≤ uₙ donc (uₙ) décroissante');
  // la chimie garde ses formules et gagne ses flèches ; sans matière rien ne bouge
  assert.equal(miseEnFormeTout('CH3COOH + H2O <=> CH3COO- + H3O+', 'chimie'), 'CH₃COOH + H₂O ⇌ CH₃COO⁻ + H₃O⁺');
  const c = 'Cu2+ + 2e- -> ';
  assert.equal(miseEnForme(c, c.length, 'chimie').valeur, 'Cu2+ + 2e- → ');
  assert.equal(miseEnFormeTout('x^2 <= 3', ''), 'x^2 <= 3');
});

test('le pavé des chiffres et les symboles qui manquaient', () => {
  for (const m of ['maths', 'physique', 'chimie', 'svt', '']) {
    const p = paveDe(m).map(texteDe);
    for (const c of '0123456789') assert.ok(p.includes(c), `${m} ${c}`);
    assert.equal(p.length, 19);
    assert.ok(p.includes(',') && p.includes('(') && p.includes(')') && p.includes(' '));
  }
  const maths = [...touchesDe('123', 'maths'), ...touchesDe('Maths', 'maths'), ...frequentsDe('maths')];
  const tout = t => (typeof t === 'string' ? [t] : [t.t, ...(t.v || [])]);
  const ecrits = maths.flatMap(tout);
  for (const s of ['½', '√', 'z̄', 'ā', '∛', 'ℝ', '∈', '+∞', '−∞']) assert.ok(ecrits.includes(s), s);
  assert.ok(touchesDe('123', 'physique').flatMap(tout).includes('ᴬ'));
});

test('SVT : les mots de la question deviennent des touches, sans la réponse', () => {
  const mots = motsDeLEnonce("En exploitant le document 2, décrivez l'évolution de la consommation de dioxygène par les mitochondries après l'ajout d'ADP.");
  assert.deepEqual(mots.slice(0, 4), ['document 2', 'évolution', 'consommation', 'dioxygène']);
  assert.ok(mots.includes('ADP') && !mots.includes('décrivez') && !mots.includes('exploitant'));
  const q = touchesQuestion(['codon'], 'svt_ch4_relation_gene_proteine', 'svt', "Expliquez la relation entre la séquence de l'ARNm et celle du polypeptide.").map(texteDe);
  assert.ok(q.includes(' séquence ') && q.includes(' polypeptide ') && q.includes('On constate que ') && q.includes(' donc '));
  // les autres matières n'ont pas les mots de l'énoncé
  assert.ok(!touchesQuestion([], 'phys_ch6_dipole_RC', 'physique', 'Calculer la constante de temps.').map(texteDe).includes(' constante '));
});
