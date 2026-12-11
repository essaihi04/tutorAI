import test from 'node:test';
import assert from 'node:assert/strict';
import { formuleChimique, miseEnFormeChimie, miseEnFormeChimieTout, inserer, pisteSansReponse, touchesQuestion, chapitreDe, matiereDuClavier, ongletsDe, texteDe } from '../src/components/course/clavierTouches.ts';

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
