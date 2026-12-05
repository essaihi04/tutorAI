import test from 'node:test';
import assert from 'node:assert/strict';
import { choisirCible, ligneDeCraie, motsCles } from '../src/services/cibleDuDoigt.js';
import { voixEnCours } from '../src/services/voixEnCours.js';

// Le tableau « Respiration cellulaire » vu par le prof le 05/12/2026 : trois lignes de craie, trois zones du schéma
// et les mots écrits dans le schéma.
const CANDIDATS = [
  { id: 'ligne:glycolyse', texte: 'Glycolyse → cytoplasme : glucose → 2 pyruvates, 2 ATP', priorite: 1 },
  { id: 'ligne:krebs', texte: 'Cycle de Krebs → matrice : CO₂, NADH,H⁺, 2 ATP', priorite: 1 },
  { id: 'ligne:chaine', texte: 'Chaîne respiratoire → membrane interne : O₂ → H₂O, 32 à 34 ATP', priorite: 1 },
  { id: 'zone:a1', texte: 'Glycolyse cytoplasme glucose pyruvates', priorite: 2 },
  { id: 'zone:a2', texte: 'Cycle de Krebs matrice', priorite: 2 },
  { id: 'texte:mito', texte: 'mitochondrie', priorite: 3 },
  { id: 'texte:cyto', texte: 'cytoplasme', priorite: 3 },
  { id: 'texte:o2', texte: 'O₂', priorite: 3 },
  { id: 'texte:atp', texte: 'ATP', priorite: 3 },
];

test('the finger goes to the schema element the voice names, not to the last written line', () => {
  assert.equal(choisirCible('شوف la mitochondrie، هنا كيتصاوب ATP', CANDIDATS), 'texte:mito');
  assert.equal(choisirCible('Regarde : le cytoplasme', CANDIDATS), 'texte:cyto');
  // le sigle court que dix éléments portent ne l'emporte pas sur le mot précis (essai du 05/12 dans la salle)
  assert.equal(choisirCible('ATP كيتصاوب فالmitochondrie', CANDIDATS), 'texte:mito');
});

test('a sentence that names a whole step lands on the schema zone before the line that sums it up', () => {
  assert.equal(choisirCible('f la glycolyse, le glucose كيتقسم على جوج', CANDIDATS), 'zone:a1');
  // un nombre dit qui est écrit au tableau : la ligne où il est écrit (nombre dit = nombre allumé)
  assert.equal(choisirCible('f la glycolyse, le glucose كيتقسم على 2 pyruvates', CANDIDATS), 'ligne:glycolyse');
  assert.equal(choisirCible('le cycle de Krebs كيدور فالمatrice', CANDIDATS), 'zone:a2');
});

test('nothing named, nothing pointed — and a number alone never decides', () => {
  assert.equal(choisirCible('واش فهمتي؟', CANDIDATS), null);
  assert.equal(choisirCible('2', CANDIDATS), null);
  assert.equal(choisirCible('', CANDIDATS), null);
});

test('plurals, accents and subscripts meet their written form', () => {
  assert.ok(motsCles('les Mitochondries').forts.has('mitochondri'));
  assert.equal(choisirCible('la chaine respiratoire', CANDIDATS), 'ligne:chaine');
});

test('the chalk line of a schema label keeps only the key words', () => {
  assert.equal(ligneDeCraie('Glycolyse', 'Dans le cytoplasme, le glucose est coupé.', 'cytoplasme : glucose → 2 pyruvates, 2 ATP'),
    'Glycolyse → cytoplasme : glucose → 2 pyruvates, 2 ATP');
  assert.equal(ligneDeCraie('Glycolyse', 'Dans le cytoplasme, le glucose (C₆) est coupé en 2. Bilan : 2 ATP et 2 NADH,H⁺.'),
    'Glycolyse → 2 ATP et 2 NADH,H⁺');
  assert.equal(ligneDeCraie('Noyau', 'Une très longue phrase qui explique tout ce qui se passe dans le noyau.'), 'Noyau');
});

test('the page publishes the sentence being spoken, once per change', () => {
  const vus = [];
  const stop = voixEnCours.subscribe(t => vus.push(t));
  voixEnCours.publier('la glycolyse');
  voixEnCours.publier('la glycolyse');
  voixEnCours.publier('  ');
  stop();
  assert.deepEqual(vus, ['la glycolyse', null]);
});
