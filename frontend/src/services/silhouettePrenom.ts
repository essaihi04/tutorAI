/**
 * La silhouette de la route du bac d'après le prénom donné à l'inscription (09/12/2026, l'utilisateur : « selon le
 * nom, on va la récupérer de la page d'inscription »). Prénoms courants au Maroc (arabes, amazighs, français).
 * Un prénom inconnu ou ambigu → null : l'accueil propose alors « garçon / fille ». Un choix de l'élève l'emporte toujours.
 */
export type Silhouette = 'garcon' | 'fille';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '');

const FILLES = new Set(`
aya ayah aicha aisha aïcha asmae asma amina amal amel ahlam assia asia badia basma bouchra chaimae chaima chayma dounia
douae doha fatima fatimazahra fatiha fadoua farah ghita ghizlane hafsa hajar hanane hana hasna hayat hiba houda ibtissam
ikram ilham imane iman ines jihane kawtar kaoutar khadija kenza laila leila lamia latifa lina loubna malak manal maryam
meryem maroua marwa mouna nada nadia naima najat nisrine nour noura nouha oumaima oumayma rajae rania rim rihab safae
safa salma samira sanaa sara sarah siham souad soukaina soukayna wafae wiam yasmine yassmine yousra yosra zineb zaynab
zahra zahira ilyana lyna nawal widad ikrame chorouk hind houria rachida karima saida nezha ouafae tasnim tasnime
lamyae lamya manar maissae mayssae nihad nouhaila nohaila oumnia rabab saloua salwa yasmina ihssane ihsane hafssa
tilila tamazight tafraout dihya thiziri tanirt anaruz sophie marie camille lea julie
`.split(/\s+/).filter(Boolean).map(norm));

const GARCONS = new Set(`
mohamed mohammed mohammad ahmed ahmad amine mehdi yassine yasine youssef yousef ayoub anas adam omar othmane otmane
hamza ilyas ilias ismail imad karim khalid khaled hicham hassan hussein houssam rachid reda redouane saad said salah
samir soufiane sofiane tarik tariq walid yahya yahia zakaria zakariae zakarya abdelilah abdellah abdelkader abdessamad
abderrahim abderrahmane abdelaziz abdelhak aymane aimane badr bilal brahim driss idriss elmehdi fouad hakim haytham
haitam ibrahim issam jalal jawad lahcen marouane marwane moad mouad mounir mustapha moustapha mostafa nabil nassim
noureddine oussama osama rayane rayan saber said taha wassim wail wael yazid younes younesse zouhair zakaria aziz
akram amir anouar anwar achraf ashraf chakib elias hatim hamid hassane ilyass kamal mahmoud mounaim nizar oualid
rida salim sami simo souhail taoufik tawfik yasser yassir zayd zaid aksel amazigh massinissa yuba juba anir idir
`.split(/\s+/).filter(Boolean).map(norm));

/** Prénoms masculins qui finissent par « a » (Mustapha, Hamza…) : la règle des terminaisons ne les touche pas. */
const GARCONS_EN_A = new Set(['mustapha', 'moustapha', 'mostafa', 'hamza', 'taha', 'yahya', 'yahia', 'reda', 'rida',
  'zakaria', 'zakariya', 'oussama', 'osama', 'moussa', 'issa', 'aissa', 'yuba', 'juba', 'attia', 'hossama', 'jamaa']);

export function silhouetteDuPrenom(prenom: string): Silhouette | null {
  const p = norm(prenom || '');
  if (!p) return null;
  if (FILLES.has(p)) return 'fille';
  if (GARCONS.has(p) || GARCONS_EN_A.has(p)) return 'garcon';
  // terminaisons très féminines (Hanaa, Nouhaila, Ghizlane exclue) ; tout le reste reste inconnu
  if (/(a|ae|aa|ette|elle)$/.test(p) && p.length >= 3) return 'fille';
  return null;
}
