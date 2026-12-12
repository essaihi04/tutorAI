/**
 * Les touches du clavier scientifique (11 décembre 2026, élève testeur n° 2 : « les élèves ne trouvent pas souvent les
 * éléments qui aident à répondre »). Données et logique pures (sans React) : testées par `tests/clavier.test.mjs`.
 *
 *  - UN niveau d'onglets courts, ordonnés selon la matière (plus de sections dans les onglets) : chaque touche est à un
 *    geste, deux au plus quand on change d'onglet.
 *  - En tête, « ★ » : les touches de CETTE question (pistes préparées, sans celles qui donnent la réponse) puis la
 *    famille de symboles du CHAPITRE (justes et leurres du même chapitre), tirées du cadre de référence de l'examen
 *    national, filière PC (`backend/data/curriculum/cadre_reference_2bac_pc.json`, formules et mots clés).
 *  - Gabarits : « ▮ » marque l'endroit où le curseur se pose après la touche (fraction, racine, ln(), crochets…).
 *  - Chimie et SVT : les indices et les charges se mettent seuls quand on tape une formule (H3O+ → H₃O⁺).
 */

/** `t` : ce qui est écrit (« ▮ » : place du curseur) ; `l` : ce qui est affiché ; `v` : variantes (appui long). */
export type Touche = string | { l: string; t: string; titre?: string; v?: string[] };

export type MatiereClavier = 'physique' | 'chimie' | 'physique-chimie' | 'maths' | 'svt' | '';
export type NomOnglet = '★' | '123' | 'Grec' | 'Unités' | 'Chimie' | 'Maths' | 'SVT' | 'Rédiger';

/** La place du curseur dans un gabarit. */
export const CURSEUR = '▮';

export const texteDe = (t: Touche) => (typeof t === 'string' ? t : t.t);
export const libelleDe = (t: Touche) => (typeof t === 'string' ? t : t.l);

// ── Les onglets communs ─────────────────────────────────────────────────────────────────────────────────────────
const EXPOSANTS = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹', '⁺', '⁻'];
const INDICES = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉', '₊', '₋'];
const FRACTION: Touche = { l: 'a/b', t: `(${CURSEUR})/()`, titre: 'fraction : (numérateur)/(dénominateur)', v: ['/'] };
const RACINE: Touche = { l: '√', t: `√(${CURSEUR})`, titre: 'racine carrée', v: ['√', `ⁿ√(${CURSEUR})`] };
const DIX_N: Touche = { l: '×10ⁿ', t: '×10', titre: 'puissance de 10 : touche ensuite l’exposant (⁻ ³…)', v: ['×10⁻³', '×10⁻⁶', '×10⁻⁹', '×10³', '×10⁶'] };

const UN_DEUX_TROIS: Record<'physique' | 'chimie' | 'maths' | 'svt', Touche[]> = {
  // ½ : énergies (½·C·u², ½·L·i²) ; ₘ ₚ ₑ ₓ ₛ : Uₘ, mₚ, mₑ… des sujets de physique
  physique: [...EXPOSANTS, ...INDICES, DIX_N, '·', '×', '≈', FRACTION, RACINE, '½', 'ₘ', 'ₐ', 'ₜ', 'ₚ', 'ₑ', { l: 'ₓ', t: 'ₓ', v: ['ₛ', 'ₙ', 'ₒ'] }, { l: 'ᴬ', t: 'ᴬ', titre: 'nombre de masse (ᴬX)', v: ['ᴬ_Z X', 'ᶻ'] }],
  chimie: [...EXPOSANTS, ...INDICES, DIX_N, '·', '×', '≈', FRACTION, '<', '>', '≤', '≥', 'ₑ', 'ₐ', '½'],
  // ⁿ ₙ ₙ₊₁ : les suites ; ˣ : eˣ, 10ˣ ; ⁿ√ : racine n-ième (limites et continuité)
  maths: [...EXPOSANTS, ...INDICES, 'ⁿ', 'ₙ', { l: 'ₙ₊₁', t: 'ₙ₊₁' }, 'ˣ', FRACTION, RACINE, { l: 'ⁿ√', t: `ⁿ√(${CURSEUR})`, v: ['∛'] }, { l: '|x|', t: `|${CURSEUR}|`, titre: 'valeur absolue, module' }, '≤', '≥', '×', '·', '½', { l: '√ seul', t: '√', titre: 'le signe racine seul' }, { l: 'xⁿ', t: `^(${CURSEUR})`, titre: 'puissance : x^(…) ; x^2 puis espace donne x²' }],
  svt: [...EXPOSANTS, ...INDICES, DIX_N, '·', '×', '≈', '%', FRACTION, '½', '¼', '¾', '≤', '≥', '→'],
};

const GREC: Touche[] = [{ l: '→', t: ' → ' }, 'α', 'β', 'γ', 'δ', 'Δ', 'ε', 'θ', { l: 'λ', t: 'λ', v: ['λ₀', 'λ₁', 'λ₂'] }, 'µ', 'ν', 'π', 'ρ', 'σ', { l: 'τ', t: 'τ', v: ['τ₁', 'τ₂'] },
  'φ', { l: 'ω', t: 'ω', v: ['ω₀'] }, 'Ω', 'Σ', 'ℓ', '∞', { l: 'v⃗', t: '⃗', titre: 'flèche de vecteur sur la lettre qui précède' }, '‖', '°', '∝'];
const GREC_MATHS: Touche[] = ['α', 'β', 'γ', 'δ', 'Δ', 'ε', 'θ', 'λ', 'π', 'φ', 'ω', 'Ω', 'ℓ', 'Σ', 'Γ', 'Φ'];

const UNITES_PHYSIQUE: Touche[] = [' s', ' ms', ' µs', ' m', ' cm', ' mm', ' nm', ' µm', ' m·s⁻¹', ' Hz', ' kHz', ' rad', ' V', ' A', ' mA', ' Ω', ' kΩ', ' F', ' µF', ' nF',
  ' H', ' mH', ' J', ' mJ', ' eV', ' MeV', ' kg', ' u', ' Bq', ' W', ' °C'];
const UNITES_CHIMIE: Touche[] = [' mol', ' mmol', ' mol·L⁻¹', ' mmol·L⁻¹', ' g·mol⁻¹', ' L', ' mL', ' g', ' S·m⁻¹', ' mS·m⁻¹', ' S·m²·mol⁻¹', ' mS·m²·mol⁻¹', ' S',
  ' Pa', ' K', ' °C', ' min', ' s', ' mol·L⁻¹·min⁻¹', ' mol·min⁻¹', ' J·mol⁻¹·K⁻¹', ' L·mol⁻¹'];
const UNITES_SVT: Touche[] = [' mV', ' ms', ' s', ' min', ' h', ' µm', ' nm', ' kJ', ' kJ·mol⁻¹', ' mol', ' mmol', ' mmol·L⁻¹', ' g·L⁻¹', ' mg', ' %', ' °C', ' mL', ' UA', ' Ma', ' km'];

const CHIMIE: Touche[] = [{ l: '→', t: ' → ', v: [' ⇌ '] }, { l: '⇌', t: ' ⇌ ' }, { l: '[ ]', t: `[${CURSEUR}]`, titre: 'concentration [ ]' }, '(aq)', '(s)', '(l)', '(g)',
  'e⁻', 'H⁺', 'H₃O⁺', 'HO⁻', 'H₂O', 'Na⁺', 'Cl⁻', 'CO₂', 'NH₃', 'NH₄⁺', 'CH₃COOH', 'CH₃COO⁻', '²⁺', '³⁺', '²⁻',
  'pH', 'pKa', 'Ka', 'Ke', 'Qr', 'Qr,éq', 'K', 'xₘₐₓ', 'x_f', 'τ', 'σ', 'λ', 'Δ', { l: 'log', t: `log(${CURSEUR})` }];

const MATHS: Touche[] = ['ℝ', 'ℕ', 'ℤ', 'ℚ', 'ℂ', '∈', '∉', '⊂', '∪', '∩', '∅', '∀', '∃', { l: '⇒', t: ' ⇒ ' }, { l: '⇔', t: ' ⇔ ' },
  { l: 'lim', t: 'lim ', v: ['lim x→+∞ ', 'lim x→−∞ ', 'lim x→0⁺ ', 'lim x→0⁻ ', 'lim n→+∞ '] }, { l: 'lim +∞', t: 'lim x→+∞ ', titre: 'limite en +∞' }, { l: 'lim −∞', t: 'lim x→−∞ ', titre: 'limite en −∞' }, { l: 'x→', t: 'x→' }, { l: '∞', t: '∞', v: ['+∞', '−∞'] }, '+∞', '−∞', '→', '↦', '±', { l: 'ln', t: `ln(${CURSEUR})`, v: [`ln|${CURSEUR}|`] }, { l: 'eˣ', t: 'e^(▮)', v: ['eˣ'] },
  { l: '′', t: '′', v: ['″'] }, { l: 'f′(x)', t: 'f′(x)' }, '∫', '∘', 'i', { l: 'z̄', t: 'z̄', titre: 'conjugué de z', v: ['ā', 'b̄', 'z̄₁', 'z̄₂', '\u0304'] }, { l: 'x̄', t: '\u0304', titre: 'barre (conjugué) sur la lettre qui précède' }, { l: '|z|', t: `|${CURSEUR}|`, titre: 'module, valeur absolue' }, { l: 'arg', t: `arg(${CURSEUR})` }, { l: '[2π]', t: ' [2π]' }, '≡', { l: 'v⃗', t: '⃗', titre: 'flèche de vecteur sur la lettre qui précède' }, { l: ']a;b[', t: `]${CURSEUR} ; [`, titre: 'intervalle ouvert', v: [`[${CURSEUR} ; ]`, `[${CURSEUR} ; [`, `]${CURSEUR} ; ]`, ']−∞ ; ', ' ; +∞['] }, { l: '[a;b]', t: `[${CURSEUR} ; ]`, titre: 'intervalle fermé' },
  { l: 'e^(iθ)', t: `e^(i${CURSEUR})`, titre: 'forme exponentielle', v: ['e^(iθ)', 'e^(iπ/2)', 'e^(iπ/3)', 'e^(iπ/4)', 'e^(iπ/6)'] }, { l: 'π/…', t: 'π/', v: ['π/2', 'π/3', 'π/4', 'π/6', '2π/3'] }];

const SVT: Touche[] = ['ATP', 'ADP', 'Pi', 'NAD⁺', 'NADH,H⁺', 'FADH₂', 'O₂', 'CO₂', 'H₂O', 'C₆H₁₂O₆', 'Ca²⁺', 'H⁺', 'e⁻', { l: '→', t: ' → ' }, { l: '⇌', t: ' ⇌ ' },
  'ADN', 'ARNm', 'ARNt', "5′", "3′", { l: 'A–T', t: 'A–T' }, { l: 'C–G', t: 'C–G' }, { l: 'A–U', t: 'A–U' }, { l: '–', t: ' – ', titre: 'tiret entre deux acides aminés' },
  { l: 'A//a', t: '//' }, '♂', '♀', 'F₁', 'F₂', { l: '[ ]', t: `[${CURSEUR}]`, titre: 'phénotype [ ]' }, 'Xᴬ', 'Xᵃ', 'Y'];

const REDIGER_SCIENCES: Touche[] = [{ l: 'donc', t: ' donc ' }, { l: 'car', t: ' car ' }, { l: 'A.N. :', t: 'A.N. : ' }, { l: 'soit', t: ' soit ' }, { l: 'd’où', t: ' d’où ' },
  { l: 'on a', t: 'On a : ' }, { l: 'or', t: ' or ' }, { l: 'alors', t: ' alors ' }, { l: 'avec', t: ' avec ' }, { l: 'd’après', t: 'D’après ' }, { l: '⇒', t: ' ⇒ ' }, '=', '≠', '≤', '≥', ';', ':'];
const REDIGER_MATHS: Touche[] = [{ l: 'donc', t: ' donc ' }, { l: 'car', t: ' car ' }, { l: 'on a', t: 'On a : ' }, { l: 'soit', t: ' soit ' }, { l: 'or', t: ' or ' }, { l: 'alors', t: ' alors ' },
  { l: 'pour tout', t: 'pour tout ' }, { l: 'il existe', t: 'il existe ' }, { l: 'tel que', t: ' tel que ' }, { l: 'd’après', t: 'D’après ' }, { l: 'forme ind.', t: 'forme indéterminée' },
  { l: 'par récurrence', t: 'par récurrence ' }, { l: '⇒', t: ' ⇒ ' }, { l: '⇔', t: ' ⇔ ' }, '=', '≠', '≈', ';'];
const REDIGER_SVT: Touche[] = [{ l: 'On remarque que', t: 'On remarque que ' }, { l: 'On constate que', t: 'On constate que ' }, { l: 'On en déduit que', t: 'On en déduit que ' },
  { l: 'augmente', t: ' augmente ' }, { l: 'diminue', t: ' diminue ' }, { l: 'reste constant', t: ' reste constant ' }, { l: 'de … à …', t: ` de ${CURSEUR} à ` },
  { l: 'en présence de', t: ' en présence de ' }, { l: 'en absence de', t: ' en absence de ' }, { l: 'car', t: ' car ' }, { l: 'donc', t: ' donc ' }, { l: 'ce qui montre que', t: ', ce qui montre que ' },
  { l: 'Hypothèse :', t: 'Hypothèse : ' }, { l: 'grâce à', t: ' grâce à ' },
  // les petits mots de la phrase : l'élève compose sans le clavier du téléphone
  ...['le', 'la', 'les', 'de', 'du', 'des', 'un', 'une', 'et', 'est', 'par', 'dans', 'en', 'à', 'qui', 'se'].map(x => ({ l: x, t: ` ${x} ` }))];

const ONGLETS: Record<Exclude<NomOnglet, '★'>, (m: Exclude<MatiereClavier, '' | 'physique-chimie'>) => Touche[]> = {
  '123': m => UN_DEUX_TROIS[m],
  Grec: m => (m === 'maths' ? GREC_MATHS : GREC),
  Unités: m => (m === 'chimie' ? UNITES_CHIMIE : m === 'svt' ? UNITES_SVT : UNITES_PHYSIQUE),
  Chimie: () => CHIMIE,
  Maths: () => MATHS,
  SVT: () => SVT,
  Rédiger: m => (m === 'maths' ? REDIGER_MATHS : m === 'svt' ? REDIGER_SVT : REDIGER_SCIENCES),
};

/** Le pavé des chiffres, à côté des touches (11/12/2026, user : « aussi bien les numéros à côté ») : l'élève écrit un
 *  calcul entier sans ouvrir le clavier du téléphone. Quatre colonnes ; la dernière ligne : =, la lettre la plus écrite
 *  de la matière (appui long : les autres) et l'espace. */
export function paveDe(m: MatiereClavier): Touche[] {
  const lettre: Touche = m === 'maths' ? { l: 'x', t: 'x', v: ['y', 'n', 'z', 'f', 'u', 'a', 'b', 'k'] }
    : m === 'chimie' ? { l: 'x', t: 'x', v: ['n', 'C', 'V', 'm', 'M', 't'] }
    : m === 'svt' ? { l: '%', t: ' %', v: ['n', 'x', 'q'] }
    : { l: 't', t: 't', v: ['x', 'u', 'i', 'q', 'v', 'T', 'E', 'm'] };
  return ['7', '8', '9', '+', '4', '5', '6', { l: '−', t: '-', titre: 'moins' }, '1', '2', '3', { l: '/', t: '/', v: ['÷', ':'] },
    '0', { l: ',', t: ',', v: ['.', ';'] }, '(', ')', { l: '=', t: ' = ', v: ['=', ' ≠ ', ' ≈ '] }, lettre, { l: 'espace', t: ' ', titre: 'espace', v: ['\n'] }];
}

/** La rangée fixe, au-dessus des onglets : les signes les plus écrits de la matière, comptés dans les réponses
 *  attendues de la banque d'exercices (1 838 questions) ; visibles quel que soit l'onglet ouvert. */
export function frequentsDe(m: MatiereClavier): Touche[] {
  switch (m) {
    case 'physique': return ['·', '×', '⁻', '²', 'λ', 'τ', '≈', '₀'];
    case 'chimie': return ['×', '·', '⁻', '⁺', { l: '→', t: ' → ' }, { l: '⇌', t: ' ⇌ ' }, '≈', 'τ'];
    case 'maths': return ['²', 'ₙ', { l: '∞', t: '∞', v: ['+∞', '−∞'] }, { l: '√', t: `√(${CURSEUR})`, v: ['√'] }, { l: 'a/b', t: `(${CURSEUR})/()`, v: ['/'] }, { l: 'ln', t: `ln(${CURSEUR})`, v: ['ln|▮|', 'e^(▮)'] }, { l: '⇔', t: ' ⇔ ' }, '∈'];
    case 'svt': return [{ l: '→', t: ' → ' }, '×', 'µ', '≈', '⁺', '₂', { l: '–', t: ' – ' }, '%'];
    default: return ['·', '×', '⁻', '²', '≈', { l: '→', t: ' → ' }, '≤', '≥'];
  }
}

/** L'ordre des onglets, selon la matière : ce qu'on cherche le plus souvent d'abord. */
export function ongletsDe(m: MatiereClavier): NomOnglet[] {
  switch (m) {
    case 'physique': return ['★', '123', 'Grec', 'Unités', 'Rédiger'];
    case 'chimie': return ['★', 'Chimie', '123', 'Unités', 'Rédiger'];
    case 'maths': return ['★', '123', 'Maths', 'Grec', 'Rédiger'];
    case 'svt': return ['★', 'SVT', 'Rédiger', '123', 'Unités'];
    case 'physique-chimie': return ['★', '123', 'Grec', 'Unités', 'Chimie', 'Rédiger'];
    default: return ['★', '123', 'Grec', 'Unités', 'Chimie', 'Maths', 'SVT', 'Rédiger'];
  }
}

/** Les touches d'un onglet (hors « ★ »), pour la matière. */
export function touchesDe(o: Exclude<NomOnglet, '★'>, m: MatiereClavier): Touche[] {
  const base = m === 'physique-chimie' || m === '' ? 'physique' : m;
  if (o === 'Unités' && m === 'physique-chimie') return [...UNITES_PHYSIQUE, ...UNITES_CHIMIE.filter(u => !UNITES_PHYSIQUE.includes(u))];
  return ONGLETS[o](base);
}

// ── La famille de chaque chapitre (cadre de référence PC : formules et mots clés du chapitre) ──────────────────
/** Les justes et les leurres du chapitre : jamais une relation entière, seulement ses morceaux. */
export const CHAPITRES: Record<string, Touche[]> = {
  // Physique
  ondes_mecaniques: ['v', 'Δt', 'τ', 'θ', 'λ', 'SM', 't₁', 't₂', 'ℓ', 'd/Δt', ' m·s⁻¹', ' s', ' ms', ' m'],
  ondes_mecaniques_periodiques: ['λ', 'T', 'N', 'v', 'τ', 'k', 'Δt', '·', ' Hz', ' m·s⁻¹', ' s', ' ms', ' µs', ' cm'],
  ondes_lumineuses: ['λ', 'θ', 'a', 'L', 'D', 'ν', 'λ₀', 'c', 'n', 'tan θ', '2D', ' rad', ' nm', ' µm', ' m', ' Hz'],
  radioactivite: ['ᴬ_Z X', 'ᴬ', '⁴₂He', '⁰₋₁e', '⁰₁e', '¹₀n', '¹₁p', 'α', 'β⁻', 'β⁺', 'γ', 'λ', 'N₀', 'a₀', 't½', 'ln2', 'e^(−λt)', ' Bq', ' s', ' ans'],
  energie_nucleaire: ['Δm', 'c²', 'mₚ', 'mₙ', 'E_ℓ', 'E_ℓ/A', 'ΔE', '⁴₂He', '¹₀n', '¹₁p', ' MeV', ' MeV/c²', ' u', ' J', ' kg', '×10'],
  dipole_RC: ['τ', 'R·C', 'u_C', 'u_R', 'q', 'i', 'E', 'e^(−t/τ)', 'du_C/dt', '½', ' µF', ' nF', ' F', ' Ω', ' kΩ', ' V', ' s', ' ms'],
  dipole_RL: ['τ', 'L', 'r', 'R + r', 'I₀', 'i', 'u_b', 'di/dt', 'e^(−t/τ)', '½', ' H', ' mH', ' Ω', ' A', ' mA', ' V', ' ms'],
  circuit_RLC: ['T₀', '2π', '√(LC)', 'ω₀', 'φ', 'u_C', 'q', 'd²q/dt²', 'L', 'C', 'π', '½', 'Uₘ', ' H', ' mH', ' F', ' µF', ' s', ' ms'],
  // Chimie
  transformations_lentes_rapides: [' → ', ' ⇌ ', 'e⁻', 'H⁺', '(aq)', 'I₂', 'I⁻', 'H₂O₂', 'Cu²⁺', 'Zn²⁺', 'Fe²⁺', 'Fe³⁺', 'MnO₄⁻', 'Mn²⁺', 'S₂O₈²⁻', 'SO₄²⁻', 'S₂O₃²⁻', 'Ox/Red'],
  cinetique: ['x', 'xₘₐₓ', 'x_f', 't₁/₂', 'dx/dt', 'σ', 'σ₀', 'λ', 'G', 'C·V', 'V', '(aq)', ' mol', ' mmol', ' mol·L⁻¹·min⁻¹', ' S·m⁻¹', ' mS·m²·mol⁻¹', ' min'],
  transformations_deux_sens: [' ⇌ ', 'H₃O⁺', 'HO⁻', 'A⁻', 'AH', 'pH', '10^(−pH)', 'τ', 'x_f', 'xₘₐₓ', 'σ', 'λ', '[H₃O⁺]', 'log', ' mol·L⁻¹', ' S·m⁻¹'],
  etat_equilibre: ['Qr', 'Qr,éq', 'Qr,i', 'K', 'τ', '[H₃O⁺]', 'CH₃COOH', 'CH₃COO⁻', '10^(−pH)', ' ⇌ ', 'pH', 'C·τ', '1 − τ', '[ ]'],
  acides_bases: ['Ke', 'pKe', 'Ka', 'pKa', 'pH', '[H₃O⁺]', '[HO⁻]', '10^(−pH)', '10^(pH − 14)', 'log', ' ⇌ ', 'H₃O⁺', 'HO⁻', 'V_BE', 'C_A', 'C_B', '×10⁻¹⁴'],
  // Mathématiques
  limites_continuite: ['lim', 'x→', '+∞', '−∞', '0/0', '∞/∞', 'f(x)', 'f⁻¹', '√', 'ⁿ√', '∛', '[a ; b]', 'α', '∈', '≠', '<', '≤', 'ℝ'],
  derivation_etude_fonctions: ['f′(x)', 'f″(x)', '″', 'lim', 'x→', 'x₀', 'u′', 'v′', 'v²', '√', '+∞', '−∞', '≥ 0', '≤ 0', '↗', '↘', '(T) : y ='],
  suites_definition: ['uₙ', 'uₙ₊₁', 'u₀', 'u₁', 'vₙ', 'r', 'q', 'qⁿ', 'n', '+∞', 'lim', 'ℕ', '∀n ∈ ℕ', '≤', '≥', '⇒'],
  primitives: ['F(x)', 'F′(x)', 'f(x)', '+ k', '½', 'k ∈ ℝ', 'xⁿ⁺¹', 'n + 1', 'u′', '√', 'sin', 'cos', '∫', '∈', 'ℝ'],
  fonctions_ln: ['ln', 'e', 'eˣ', 'x > 0', ']0 ; +∞[', '+∞', '−∞', 'lim', '1/x', 'u′/u', 'ln|u|', 'log', '⇔', 'ℝ', '↗', '↘'],
  operations_formes: ['i', 'i²', 'z̄', { l: 'x̄', t: '\u0304', titre: 'barre (conjugué) sur la lettre qui précède' }, '|z|', 'arg', 'Re(z)', 'Im(z)', '[2π]', 'π', 'θ', 'cos θ', 'sin θ', 'a + ib', '√', 'z₁', 'z₂', 'ℂ'],
  // SVT (mots du programme et molécules du chapitre)
  reactions_responsables_liberation_energie: ['ATP', 'ADP', 'Pi', 'NAD⁺', 'NADH,H⁺', 'FADH₂', 'O₂', 'CO₂', 'H₂O', 'C₆H₁₂O₆', 'acide pyruvique', 'acétyl-CoA', ' → ',
    'glycolyse', 'cycle de Krebs', 'chaîne respiratoire', 'hyaloplasme', 'matrice', 'mitochondrie', 'fermentation'],
  role_muscle_strie_squelettique: ['ATP', 'ADP', 'Pi', 'actine', 'myosine', 'sarcomère', 'strie Z', 'bande claire', 'bande sombre', 'zone H', 'Ca²⁺', 'phosphocréatine',
    'glycogène', 'acide lactique', ' → ', 'secousse', 'tétanos'],
  notion_information_genetique: ['ADN', 'chromosome', 'chromatide', 'centromère', 'interphase', 'G1', 'S', 'G2', 'mitose', 'prophase', 'métaphase', 'anaphase', 'télophase',
    'réplication', 'semi-conservative', 'A–T', 'C–G', 'q', '2q'],
  relation_gene_proteine: ['ADN', 'ARNm', 'ARNt', 'codon', 'anticodon', 'A–U', 'C–G', '5′', '3′', ' – ', 'Met', 'transcription', 'traduction', 'ribosome', 'acide aminé',
    'codon stop', 'AUG', 'noyau', 'cytoplasme'],
};

/** Le cours (id « phys_ch13_… ») ou le chapitre du cadre : la clé de `CHAPITRES`. */
const COURS_CHAPITRE: Record<string, string> = {
  phys_ch1: 'ondes_mecaniques', phys_ch2: 'ondes_mecaniques_periodiques', phys_ch3: 'ondes_lumineuses', phys_ch4: 'radioactivite', phys_ch5: 'energie_nucleaire',
  phys_ch6: 'dipole_RC', phys_ch7: 'dipole_RL', phys_ch8: 'circuit_RLC', phys_ch9: 'transformations_lentes_rapides', phys_ch10: 'cinetique',
  phys_ch11: 'transformations_deux_sens', phys_ch12: 'etat_equilibre', phys_ch13: 'acides_bases',
  math_ch1: 'limites_continuite', math_ch2: 'derivation_etude_fonctions', math_ch3: 'suites_definition', math_ch4: 'primitives', math_ch5: 'fonctions_ln',
  math_ch6: 'operations_formes', svt_ch1: 'reactions_responsables_liberation_energie', svt_ch2: 'role_muscle_strie_squelettique',
  svt_ch3: 'notion_information_genetique', svt_ch4: 'relation_gene_proteine',
};
export function chapitreDe(id = ''): string {
  const c = (id || '').trim();
  if (CHAPITRES[c]) return c;
  const m = c.toLowerCase().match(/^(phys|math|svt|chem|chim)_(?:ex_)?ch(\d+)/);
  if (!m) return '';
  const p = m[1] === 'chem' || m[1] === 'chim' ? 'phys' : m[1];
  return COURS_CHAPITRE[`${p}_ch${m[2]}`] || '';
}
const CHAPITRES_CHIMIE = new Set(['transformations_lentes_rapides', 'cinetique', 'transformations_deux_sens', 'etat_equilibre', 'acides_bases']);

/** La matière du clavier : d'après le cours (id `phys_ch9`… à `ch13` = chimie) ou son champ `subject`. */
export function matiereDuClavier(id = '', subject = ''): MatiereClavier {
  const sujet = (subject || '').toLowerCase(), c = (id || '').toLowerCase();
  const ch = chapitreDe(id);
  if (ch) {
    if (CHAPITRES_CHIMIE.has(ch)) return 'chimie';
    if (c.startsWith('math') || /limites|derivation|suites|primitives|fonctions_ln|operations_formes/.test(ch)) return 'maths';
    if (c.startsWith('svt') || /reactions_responsables|muscle|genetique|gene_proteine/.test(ch)) return 'svt';
    return 'physique';
  }
  if (/svt|biolog|g[ée]olog/.test(sujet) || c.startsWith('svt')) return 'svt';
  if (/math/.test(sujet) || c.startsWith('math')) return 'maths';
  if (/chim|chem/.test(sujet) && !/phys/.test(sujet)) return 'chimie';
  if (/phys|chim|chem/.test(sujet) || /^(phys|chem|chim|pc_)/.test(c)) return 'physique-chimie';
  return '';
}

// ── Les pistes de la question : jamais la réponse ───────────────────────────────────────────────────────────────
/** Une piste préparée qui écrit une relation, une inégalité ou une équation entière (« [HO⁻] = C », « 0 ≤ u₀ ≤ 3 »,
 *  « A → B + C ») donnerait la
 *  réponse : elle n'est pas proposée ; une piste trop longue non plus. Les morceaux (« r = », « → », « mol/L ») restent. */
export function pisteSansReponse(p: string, m: MatiereClavier): boolean {
  const t = (p || '').trim();
  if (!t) return false;
  if (t.length > (m === 'svt' ? 26 : 16)) return false;
  const rel = t.match(/\s*(=|≈|≠|⇔|⇒|→|⇌|⟹|≤|≥|<|>)\s*/);
  if (rel && rel.index !== undefined) {
    const avant = t.slice(0, rel.index).trim(), apres = t.slice(rel.index + rel[0].length).trim();
    if (avant && apres) return false;
  }
  return true;
}

// ── SVT : les mots pour construire la phrase (11/12/2026, user : « les mots pour créer des phrases selon la question ») ──
const MOTS_VIDES = new Set(('alors ainsi apres après aussi autre autres avant avec avoir cette celle celui ceux chaque chez comme comment dans depuis deux dont donc elle elles entre '
  + 'etre être fait faire leur leurs lors lorsque mais meme même moins notre nous quand quel quelle quelles quels quoi sans selon sera soit sont sous suivant suivante suivants suivantes '
  + 'tous tout toute toutes trois très tres votre vous pour pourquoi plus puis peut peuvent partir '
  + 'analyser analysez calculer calculez citer citez comparer comparez completer compléter complétez conclure decrire décrire décrivez deduire déduire déduisez definir définir définissez '
  + 'degager dégager dégagez determiner déterminer déterminez donner donnez expliquer expliquez exploiter exploitant exploitez identifier identifiez indiquer indiquez interpreter interpréter '
  + 'interprétez justifier justifiez montrer montrez nommer nommez preciser préciser précisez proposer proposez relever relevez repondre répondre répondez representer représenter '
  + 'resumer résumer utilisant utiliser utilisez basant aide question questions reponse réponse réponses donnees données resultats résultats connaissances exercice').split(' '));
const propre = (x: string) => x.replace(/\$[^$]*\$/g, ' ').replace(/[*_#`>|]/g, ' ').replace(/\s+/g, ' ');
const utile = (w: string) => /[A-Z][A-Z0-9₀-₉]|[A-Za-z][₀-₉]/.test(w) || (w.length >= 5 && !MOTS_VIDES.has(w.toLowerCase()));
const minuscule = (w: string) => (/^[A-ZÀ-Ý][a-zà-ÿ]/.test(w) ? w[0].toLowerCase() + w.slice(1) : w);

/** Les mots de l'énoncé qui servent à écrire la réponse : « document 2 »,
 *  puis les mots seuls, dans l'ordre de la question. Ce sont les mots de la QUESTION : ils ne donnent jamais la réponse. Dix au plus. */
export function motsDeLEnonce(enonce: string, max = 10): string[] {
  const t = propre(enonce || '');
  const out: string[] = [];
  const vus = new Set<string>();
  const ajouter = (x: string) => { const c = x.toLowerCase(); if (!vus.has(c) && out.length < max) { vus.add(c); out.push(x); } };
  for (const m of t.matchAll(/\b(documents?|figures?|tableau|graphe|courbe)\s+(\d+|[a-c])\b/gi)) ajouter(`${m[1].toLowerCase()} ${m[2]}`);
  const lettres = "A-Za-zÀ-ÿ0-9₀-₉⁺⁻'’-";
  for (const w of t.split(new RegExp(`[^${lettres}]+`))) {
    const x = w.replace(/^['’-]+|['’-]+$/g, '').replace(/^[ldLD]['’]/, '');
    if (x && utile(x) && !/^(documents?|figures?)$/i.test(x)) ajouter(minuscule(x));
  }
  return out;
}

/** Les liaisons de la phrase de SVT, à portée de main dans « ★ » (les autres sont dans « Rédiger »). */
const LIAISONS_SVT: Touche[] = [{ l: 'On constate que', t: 'On constate que ' }, { l: 'augmente', t: ' augmente ' }, { l: 'diminue', t: ' diminue ' }, { l: 'donc', t: ' donc ' },
  { l: 'car', t: ' car ' }, { l: 'D’après le', t: 'D’après le ' }, { l: 'ce qui montre que', t: ', ce qui montre que ' }];

/** Les touches de « ★ » : pistes de la question (filtrées), [SVT : les mots de l'énoncé et les liaisons de la phrase],
 *  puis la famille du chapitre, sans doublon, 24 au plus (32 en SVT). */
export function touchesQuestion(pistes: string[], chapitre: string, m: MatiereClavier, enonce = ''): Touche[] {
  const vus = new Set<string>();
  const out: Touche[] = [];
  const ajouter = (t: Touche) => {
    const cle = texteDe(t).trim();
    if (!cle || vus.has(cle)) return;
    vus.add(cle); out.push(t);
  };
  // (12/12/2026, audit) une piste-mot (« jours », « il reste 70 % ») se collait au texte : « =2,6jours ». Elle s'écrit entourée
  // d'espaces ; `inserer` retire l'espace en trop au bord d'un espace déjà là.
  pistes.filter(p => pisteSansReponse(p, m)).map(p => p.trim())
    .forEach(p => ajouter(/[A-Za-zÀ-ÿ]{3,}|\s/.test(p) && !p.includes(CURSEUR) ? { l: p, t: ` ${p} ` } : p));
  if (m === 'svt') { motsDeLEnonce(enonce).forEach(x => ajouter({ l: x, t: ` ${x} ` })); LIAISONS_SVT.forEach(ajouter); }
  (CHAPITRES[chapitreDe(chapitre)] || []).forEach(ajouter);
  if (!out.length) touchesDe(m === 'maths' ? 'Maths' : m === 'svt' ? 'SVT' : m === 'physique' ? 'Grec' : 'Chimie', m).slice(0, 18).forEach(ajouter);
  return out.slice(0, m === 'svt' ? 32 : 24);
}

// ── Insertion au curseur, gabarits ──────────────────────────────────────────────────────────────────────────────
/** Le texte après insertion de la touche à la place de [debut, fin[, et la place du curseur (« ▮ » du gabarit). */
export function inserer(valeur: string, debut: number, fin: number, touche: string): { valeur: string; curseur: number } {
  const k = touche.indexOf(CURSEUR);
  const propre = touche.split(CURSEUR).join('');
  const choisi = valeur.slice(debut, fin);
  // un gabarit autour d'une sélection : la sélection va à la place du curseur (« x+1 » sélectionné → √(x+1))
  if (k >= 0 && choisi) {
    const t = propre.slice(0, k) + choisi + propre.slice(k);
    return { valeur: valeur.slice(0, debut) + t + valeur.slice(fin), curseur: debut + k + choisi.length };
  }
  // pas de double espace ni d'espace en tête de ligne : l'espace de bord d'une touche (« donc », une piste) tombe s'il y en a déjà un
  let t = propre, decal = 0;
  const avant = valeur.slice(0, debut), apres = valeur.slice(fin);
  if (t.startsWith(' ') && (avant === '' || /\s$/.test(avant))) { t = t.slice(1); decal = 1; }
  if (t.endsWith(' ') && t.length > 1 && /^\s/.test(apres)) t = t.slice(0, -1);
  return { valeur: avant + t + apres, curseur: debut + (k >= 0 ? Math.max(0, k - decal) : t.length) };
}

// ── Chimie : indices et charges posés seuls ─────────────────────────────────────────────────────────────────────
const SUP: Record<string, string> = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻', '−': '⁻' };
const SUB: Record<string, string> = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
const sup = (s: string) => [...s].map(c => SUP[c] ?? c).join('');
const sub = (s: string) => [...s].map(c => SUB[c] ?? c).join('');
/** des écritures du programme qu'on ne touche pas (phases du cycle cellulaire) */
const INTACTS = /^(G1|G2|M1|M2)$/;

/** « H3O+ » → « H₃O⁺ », « SO42- » → « SO₄²⁻ », « Cu2+ » → « Cu²⁺ », « 2H2O(l) » → « 2H₂O(l) », « L-1 » → « L⁻¹ »,
 *  « 10^-3 » → « 10⁻³ ». Un morceau sans lettre majuscule ni « ^ » reste tel quel (nombres, mots). */
export function formuleChimique(morceau: string): string {
  if (!morceau || INTACTS.test(morceau)) return morceau;
  // l'exposant écrit avec « ^ » : 10^-3, 10^(-3), x^2
  const s = morceau.replace(/\^\(([+\-−]?\d+[+\-−]?)\)|\^([+\-−]?\d+[+\-−]?)/g, (_, a?: string, b?: string) => sup(a || b || ''));
  const m = s.match(/^(\d*)(.*)$/s)!;
  const coef = m[1];
  let reste = m[2];
  if (!/[A-Za-z]/.test(reste[0] || '') && reste[0] !== '(') return coef + reste;
  // l'écriture de la calculatrice (2,0e-3 : 2,0 × 10⁻³) reste telle quelle : la correction y lit le nombre
  if (coef && /^[eE][+\-−]?\d+$/.test(reste)) return coef + reste;
  // une seule espèce chimique à la fois : un mot sans majuscule (« min-1 », « e- ») n'a que son exposant d'unité ou sa charge
  const majuscules = (reste.match(/[A-Z]/g) || []).length;
  let out = '';
  let i = 0;
  while (i < reste.length) {
    const c = reste[i];
    if (/\d/.test(c)) {
      let j = i;
      while (j < reste.length && /\d/.test(reste[j])) j++;
      const chiffres = reste.slice(i, j);
      const prec = out.slice(-1);
      const apres = reste[j];
      const finCharge = (apres === '+' || apres === '-' || apres === '−') && (j + 1 === reste.length || reste[j + 1] === '(');
      if (!/[A-Za-z)₀-₉]/.test(prec)) { out += chiffres; i = j; continue; }
      if (finCharge) {
        // Cu2+ (un seul élément) : la charge ; SO42- : 4 en indice, 2 en charge ; MnO4- : 4 en indice
        if (majuscules <= 1) out += sup(chiffres + apres);
        else if (chiffres.length >= 2) out += sub(chiffres.slice(0, -1)) + sup(chiffres.slice(-1) + apres);
        else out += sub(chiffres) + sup(apres);
        i = j + 1; continue;
      }
      // x1, t1 → x₁, t₁ ; mais « min2 », « mol2 » (mots d'unité) restent
      const lettres = (out.match(/[a-z]+$/) || [''])[0].length;
      out += /[a-z]/.test(prec) && majuscules === 0 && lettres > 1 ? chiffres : sub(chiffres);
      i = j; continue;
    }
    if ((c === '+' || c === '-' || c === '−') && /[A-Za-z)₀-₉]/.test(out.slice(-1))) {
      const suite = reste.slice(i + 1);
      // une charge en fin d'espèce (Na+, HO-, H+(aq)) ; un exposant d'unité (L-1, s-1, m-2)
      if (!suite || suite[0] === '(') { out += sup(c); i++; continue; }
      const e = suite.match(/^\d+(?=$|\()/);
      if (e && /[A-Za-z]/.test(out.slice(-1))) { out += sup(c + e[0]); i += 1 + e[0].length; continue; }
    }
    out += c; i++;
  }
  reste = out;
  return coef + reste;
}

/** Les signes qui terminent une formule tapée : l'espèce juste avant est mise en forme. */
export const FIN_DE_FORMULE = /[\s,;:=→⇌]/;
const SEPARE = /([\s,;:=→⇌·×/[\]]+)/;

/** Après une frappe (ancien → nouveau, curseur après la frappe) : si la frappe termine une formule, la met en forme. */
export function miseEnFormeChimie(nouveau: string, curseur: number): { valeur: string; curseur: number } {
  const tape = nouveau[curseur - 1];
  if (!tape || !FIN_DE_FORMULE.test(tape)) return { valeur: nouveau, curseur };
  const avant = nouveau.slice(0, curseur - 1);
  const debutMot = Math.max(avant.lastIndexOf(' '), avant.lastIndexOf('\n'), avant.lastIndexOf('\t')) + 1;
  const mot = avant.slice(debutMot);
  if (!mot) return { valeur: nouveau, curseur };
  const forme = mot.split(SEPARE).map((x, k) => (k % 2 ? x : formuleChimique(x))).join('');
  if (forme === mot) return { valeur: nouveau, curseur };
  return { valeur: nouveau.slice(0, debutMot) + forme + nouveau.slice(curseur - 1), curseur: curseur + forme.length - mot.length };
}

/** Le texte entier mis en forme (au moment d'envoyer : la dernière formule n'a pas toujours de signe après elle). */
export function miseEnFormeChimieTout(texte: string): string {
  return texte.split(/(\s+)/).map((x, k) => (k % 2 ? x : x.split(SEPARE).map((y, j) => (j % 2 ? y : formuleChimique(y))).join(''))).join('');
}

/** La mise en forme automatique vaut pour la chimie et la SVT (formules, ions, molécules du programme). */
export const formulesAuto = (m: MatiereClavier) => m === 'chimie' || m === 'svt';

// ── Maths et physique : la saisie directe au clavier de l'ordinateur ou du téléphone ────────────────────────────
const GRECS: Record<string, string> = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', Delta: 'Δ', theta: 'θ', lambda: 'λ', tau: 'τ', omega: 'ω', Omega: 'Ω', phi: 'φ', sigma: 'σ', rho: 'ρ', pi: 'π' };
const INDICES_MOTS: Record<string, string> = { n: 'ₙ', 'n+1': 'ₙ₊₁', 'n-1': 'ₙ₋₁', 'n+2': 'ₙ₊₂', max: 'ₘₐₓ', m: 'ₘ', e: 'ₑ', p: 'ₚ' };
const SEUL = '[A-Za-zÀ-ÿ]';

/** « x^2 » → « x² », « u_n » → « uₙ », « u_(n+1) » → « uₙ₊₁ », « <= » → « ≤ », « => » → « ⇒ », « <=> » → « ⇔ »,
 *  « -> » → « → », « +inf » → « +∞ », « sqrt(x) » → « √(x) », « pi » → « π », « lambda » → « λ ». */
export function formuleMaths(mot: string): string {
  if (!mot) return mot;
  let s = mot.replace(/<=>/g, '⇔').replace(/=>/g, '⇒').replace(/<=/g, '≤').replace(/>=/g, '≥').replace(/->/g, '→').replace(/!=/g, '≠');
  s = s.replace(/\^\(([+\-−]?\d+)\)|\^([+\-−]?\d+)/g, (_, a?: string, b?: string) => sup(a || b || ''));
  s = s.replace(new RegExp(`\\^([nx])(?!${SEUL})`, 'g'), (_, c: string) => (c === 'n' ? 'ⁿ' : 'ˣ'));
  // « u_(n+1) » avec ses parenthèses (« u_n+1 » reste uₙ+1) ; « (u_n) » garde sa parenthèse
  s = s.replace(new RegExp(`_\\((n[+-][12]|max|\\d+|[nmep])\\)|_(max|\\d+|[nmep])(?!${SEUL})`, 'g'), (tout: string, a?: string, b?: string) => { const i = a || b || ''; return INDICES_MOTS[i] ?? (/^\d+$/.test(i) ? sub(i) : tout); });
  s = s.replace(new RegExp(`(^|[^A-Za-zÀ-ÿ])inf(?!${SEUL})`, 'g'), '$1∞').replace(/-∞/g, '−∞');
  s = s.replace(/sqrt/g, '√');
  s = s.replace(new RegExp(`(^|[^A-Za-zÀ-ÿ])(${Object.keys(GRECS).join('|')})(?!${SEUL})`, 'g'), (_, a: string, g: string) => a + GRECS[g]);
  return s;
}

/** Les raccourcis de flèche de la chimie : « -> » → « → », « <=> » → « ⇌ ». */
const flechesChimie = (mot: string) => mot.replace(/<=>/g, '⇌').replace(/(^|[^⁻-])->/g, '$1→');

/** La mise en forme à la frappe vaut pour toutes les matières connues (maths et physique : exposants, indices, signes). */
export const saisieDirecte = (m: MatiereClavier) => m !== '';

/** Après une frappe : le mot qui vient de se terminer est mis en forme selon la matière. */
export function miseEnForme(nouveau: string, curseur: number, m: MatiereClavier): { valeur: string; curseur: number } {
  if (formulesAuto(m)) {
    const r = miseEnFormeChimie(nouveau, curseur);
    return mettreLeMot(r.valeur, r.curseur, flechesChimie);
  }
  return m ? mettreLeMot(nouveau, curseur, formuleMaths) : { valeur: nouveau, curseur };
}
function mettreLeMot(nouveau: string, curseur: number, f: (mot: string) => string): { valeur: string; curseur: number } {
  const tape = nouveau[curseur - 1];
  if (!tape || !/[\s,;:)]/.test(tape)) return { valeur: nouveau, curseur };
  const avant = nouveau.slice(0, curseur - 1);
  const debutMot = Math.max(avant.lastIndexOf(' '), avant.lastIndexOf('\n'), avant.lastIndexOf('\t')) + 1;
  const mot = avant.slice(debutMot);
  const forme = f(mot);
  if (!mot || forme === mot) return { valeur: nouveau, curseur };
  return { valeur: nouveau.slice(0, debutMot) + forme + nouveau.slice(curseur - 1), curseur: curseur + forme.length - mot.length };
}

/** Le texte entier mis en forme selon la matière (au moment d'envoyer). */
export function miseEnFormeTout(texte: string, m: MatiereClavier): string {
  if (!m) return texte;
  const f = formulesAuto(m) ? flechesChimie : formuleMaths;
  const t = formulesAuto(m) ? miseEnFormeChimieTout(texte) : texte;
  return t.split(/(\s+)/).map((x, k) => (k % 2 ? x : f(x))).join('');
}
