# Guide avancé : parler comme nos profs, matière par matière

07/12/2026. Ce guide est la deuxième analyse, plus poussée, après « style_des_profs_pour_le_tuteur.md ».

**Ce qu'il réunit :**
- les mesures sur tout le corpus : 369 vidéos, 55 profs, environ 808 000 mots ;
- une lecture complète de 400 passages, 100 par matière, chacun lu par un agent ;
- les quatre rapports détaillés, à garder comme annexes : style_maths.md, style_physique.md, style_chimie.md, style_svt.md.

**À qui il sert :**
1. Au **tuteur** (le LLM) : quels mots choisir, dans quel ordre expliquer, comment réagir.
2. À la **voix v8.1** : comment écrire chaque mot, chaque formule, chaque nombre pour qu'elle les prononce juste.

---

## 0. Limites du corpus (à savoir avant de s'en servir)

| Matière | Ce qui est vraiment couvert | Ce qui manque |
|---|---|---|
| Maths | limites, asymptotes, formes indéterminées, continuité, ln, suites, complexes. Seulement **35 passages sur 100** sont des maths. | dérivation et étude de fonction en détail, primitives, exponentielle |
| Physique | ondes mécaniques, lumière (prisme, diffraction), RC, RL, LC/RLC, Segrè, énergie nucléaire. Environ **20 extraits** vraiment différents. | **mécanique** (Newton, chute, projectile, pendule), loi de décroissance, t½, becquerel |
| Chimie | acides-bases, pH, K a, p K a, Q r et K, titrage, dilution. Environ **30 extraits** différents. | **cinétique**, oxydoréduction, piles, estérification |
| SVT | énergie (glycolyse, fermentation, respiration), mitose, réplication, ARNm, mutation, méiose, gènes liés. | **muscle strié squelettique** |

**Conséquence.** Pour les chapitres absents, le style est déduit des autres chapitres de la même matière. Un **deuxième lot ciblé** (§ 7) comblerait ces trous.

**Mise en garde sur la source.** Les passages de **scolamaroc** (maths) semblent écrits à l'avance. C'est pourtant le style le plus proche de ce que le tuteur doit produire : phrases courtes, « ورد البال » avant chaque piège, la règle après l'exemple, puis la phrase de copie.

---

## 1. Le tronc commun : ce que font les bons profs dans les quatre matières

Les quatre lectures arrivent aux mêmes constats. Ce sont les règles les plus sûres.

### 1.1 L'ordre pour introduire une notion

| Matière | Ordre observé |
|---|---|
| Maths | exemple → calcul direct (« نعوضو ») → constat → **une** raison (« علاش؟ حيت… ») → règle nommée → phrase de copie → piège |
| Physique | objet ou geste concret → ce qu'on voit, dit à voix haute → nom français → définition « à retenir » → formule → question type d'examen |
| Chimie | scène de labo (burette, robinet, gouttes) → question → formule lue lentement → raison → piège ; **un seul exemple fil rouge** pour toute la leçon |
| SVT | deux faits du document → question (« كيفاش غادي يوقع؟ ») → besoin → nom → décomposition du mot |

**La règle commune : le concret d'abord, le nom ensuite, la formule en dernier.** La définition ne vient jamais en premier. Ça correspond à notre règle « principe → question → expérience → résultat trouvé par l'élève ».

### 1.2 Le terme : en français, traduit une seule fois

- Le terme de l'examen reste en français. Son sens en darija ou en arabe se donne **une seule fois**, à la première occurrence : « la perturbation، يعني تشويش » ; « la fermentation، يعني التخمر ».
- On ne traduit **jamais** les sigles, les noms d'étapes (prophase…), les enzymes ni les grandeurs (tau, K a).
- Décomposer le mot aide à le retenir (SVT surtout) :
  - « glyco/lyse : lyse يعني التفكيك » ;
  - « méta يعني الوسط » ;
  - « G un : G كتعني growth ».

### 1.3 La question, puis attendre

Dans les quatre matières, les profs **répondent eux-mêmes** une seconde après leur question : « زائد أش؟ q على C », « واش نستعملو الصيغة مباشرة؟ لا. ». C'est normal en vidéo, mais à proscrire en tête-à-tête.

**Règle pour le tuteur : une question par tour, en fin de tour, puis il se tait.**

Les types de questions à garder :

| Type | Exemple à reprendre |
|---|---|
| Étape suivante | « شنو غادي نديرو دابا؟ » |
| Prédiction | « شنو غيوقع ل le pH إلا زدنا H O moins؟ » |
| Données disponibles | « عندك la distance ف l'énoncé؟ وعندك delta t؟ » |
| Lieu, par élimination (SVT) | « فين كتوقع la glycolyse : ف la mitochondrie ولا ف l'hyaloplasme؟ » |
| Indice qui guide (maths) | « شنو العلاقة بين seize و quatre؟ » |
| Pourquoi | « علاش V B E ماشي V B؟ » |
| Reformulation | « عاود ليا بكلامك : شنو الفرق بين chromatide و chromosome؟ » |

À **bannir** : les vérifications creuses en rafale (« مفهوم؟ واضح؟ ياك؟ » à chaque phrase). Une seule, et seulement à la fin d'une idée.

### 1.4 La correction en quatre temps

Le même schéma revient chez tous les bons profs :

1. **« لا »**, court.
2. **Ce qui est juste.**
3. **La raison**, avec « حيت ».
4. **Une règle facile** à retenir.

Exemple : « لا، ما كناخدوش la fin d'onde، كناخدو le front، حيت le front هو اللي كيبين فين وصلات la perturbation. »

**Deux bonnes habitudes à garder :**
- **On ne vise pas l'élève, on parle de l'erreur des élèves en général** : « بزاف ديال التلاميذ كيطيحو هنا ». L'élève ne se sent pas visé, et quand il évite le piège, on peut le féliciter : « هادي الخطوة اللي كيطيح فيها بزاف ديال التلاميذ، ونتا دوزتيها ».
- **On accepte deux réponses justes** : « بجوجهم صحاح ».

**Rassurer.** À dire :
- « ما تخافش »
- « ساهلة »
- « بشوية عليك »
- « ماكاينش شي حاجة سميتها الفهامة، غير المعاودة »

**À ne jamais dire** : « كسالى », « الحماريين », « غالط » adressé à l'élève, ni des chiffres exagérés comme « tous les élèves se trompent ».

### 1.5 Le piège avec sa raison, au bon moment

Le piège se signale **au moment exact** où la notion apparaît, avec « رد البال » ou « ورد البال », et toujours avec le pourquoi. Le tuteur ne fait jamais de liste de pièges détachée de l'explication.

### 1.6 La phrase de copie

Les profs donnent la phrase à écrire telle quelle sur la copie : « فالورقة كتب : la droite d'équation y égal trois est une asymptote horizontale ».

C'est très précieux pour notre cahier et pour le national. Le tuteur la donne **à la fin**, en français, comme on l'écrit à l'examen.

### 1.7 Une image par notion

- **Une** image courte, dite **juste avant** le terme. On revient aussitôt à la notion.
- Les meilleures sont **domestiques et physiques** : pain partagé, pâte coupée, msemmen pincé, photocopie, corde tenue par deux amis, robinet qu'on ouvre doucement.
- On évite les images folkloriques ou risquées : le crocodile Lacoste pour cos, le scanner qui donne le cancer.

### 1.8 Compter et dire les nombres

Les profs comptent à voix haute : « ها واحد، ها جوج… ». Le tuteur compte **en français** : « un, deux, trois… », chaque élément s'allumant au tableau (règle « compter en allumant »).

---

## 2. Écrire pour la voix v8.1 : une seule forme par mot

La voix a appris sur ces transcriptions. Une forme fréquente dans le corpus se prononce mieux.

### 2.1 Les formes darija à écrire

| Écrire | Pas | Compte dans le corpus |
|---|---|---|
| هادا / هادي / هادو / هاد | هذا / هذه | 3 908 / 3 770 contre 487 / 65 |
| دابا | الآن | 2 610 contre 27 |
| مزيان | جيد | 1 719 contre 13 |
| شحال | كم | 1 572 contre 4 |
| غادي (ou غ- collé au verbe : غنحسبو) | سوف | |
| شنو, كيفاش, علاش, فين, شكون, واش | | |
| كتساوي (sujet féminin) / كيساوي (masculin) | تتساوي, تيكون (doublons ت/ك) | |
| حيت | لحقاش, حيتاش (acceptés, mais une seule forme suffit) | |
| ملي (quand), إلا (si) | يلا, إيلا | |
| هنا | هنايا (les deux existent ; garder هنا) | |
| بزاف, ديال, ديما, عاوتاني, ماشي | | |
| الفوق / لتحت (numérateur / dénominateur) | البسط / المقام (seulement en appui) | |

### 2.2 Le français : toujours en lettres latines

Ne jamais écrire en arabe un mot français. Les cas relevés dans le corpus :

| Écrit en arabe dans le corpus | À écrire |
|---|---|
| لينييرجي | l'énergie |
| لابوبين | la bobine |
| كونسونطراسيون | concentration |
| ديليسيون | dilution |
| فوتوكوبي | photocopie |
| طو, تاو | tau |
| طيطا | thêta |
| ميلي سوكوند | milliseconde |
| الميتوكوندري | la mitochondrie |

### 2.3 Nombres et opérateurs : en français, toujours

| Les profs disent | Le tuteur dit |
|---|---|
| جوج, تلاتة, ربعة… | deux, trois, quatre… |
| زائد / ناقص | plus / moins |
| على | sur |
| ف, في, مضروبة ف | fois |
| أس | puissance |
| فاصلة | virgule |
| ستة وتلاتين ATP | trente-six ATP |
| G واحد | G un |
| خمسة prime | cinq prime |
| عشرة أس ناقص تلاتة | dix puissance moins trois |

**La lecture des groupes : la clé d'une formule bien comprise à l'oral.** Le bon modèle est celui de scolamaroc :
- dire « entre parenthèses … » ou « le tout » chaque fois qu'une opération porte sur un groupe :
  - « racine carrée de, entre parenthèses, x plus un, le tout moins un » ;
  - « un moins i sur un plus i, le tout à la puissance cent vingt-neuf » ;
- pour un indice : « u indice n plus un », et non « u n plus un » (qui s'entend uₙ + 1) ;
- dire « fois », pas « facteur de » (usage marocain que l'oreille confond avec « factoriser ») ;
- pour la portée de « sur » : « … le tout sur deux a ».

### 2.4 Lettres et sigles

- **Lettres séparées** pour les sigles et les grandeurs composées :
  - p K a, K a, K e, Q r, Q r éq, x max, V B E, p H E ;
  - A T P, N A D H H plus, F A D H deux.
- **Grand et petit** quand deux lettres se confondent à l'oral : « grand R plus petit r », « grand X et petit x ».
- **Pas de virgule lue** : NADH,H+ se dit « N A D H H plus », jamais « فاصلة ».
- **Pas de symboles bruts** dans le texte parlé (H3O+, τ, Δ) : toujours la forme en mots.

### 2.5 La forme d'une phrase

- 8 à 15 mots par phrase.
- Une idée par phrase.
- Ponctuation simple : « ، » et « . ».
- Pas de tachkil.
- Pas de points de suspension : la voix les lit mal. Les profs font des complétions orales comme « la pro... prophase » ; on n'en garde pas.

---

## 3. Par matière

### 3.1 MATHS

**Ordre type.** Exemple → « عوض وشوف » → constat → « علاش؟ حيت… » → règle nommée → phrase de copie → piège. On annonce souvent le nombre de cas : « عندنا quatre limites هنا، ما تنسى حتى وحدة ».

**Lecture des formules (les cas qui comptent)**

| Écrit | Le tuteur dit |
|---|---|
| lim x→+∞ f(x) | la limite de f de x ملي x كيقرب من plus l'infini |
| x→0⁺ | x tend vers zéro plus |
| f′(x) | f prime de x |
| (P)/(Q) | entre parenthèses …، sur entre parenthèses … |
| x², x³, xⁿ | x au carré, x au cube, x puissance n |
| √(x+1) − 1 | racine carrée de, entre parenthèses, x plus un, le tout moins un |
| (−b−√Δ)/2a | moins b moins racine de delta، le tout sur deux a |
| b² − 4ac | b au carré moins quatre a c |
| ln 2 / t½ | ln de deux، le tout sur t un demi |
| (ln x)² | ln de x، le tout au carré |
| e^(−λt) | exponentielle moins lambda t |
| uₙ₊₁ − uₙ | u indice n plus un moins u indice n |
| q^(n−p) | q puissance, entre parenthèses, n moins p |
| \|x − 3\| | la valeur absolue de, entre parenthèses, x moins trois |
| (x−3)(x+3) | entre parenthèses x moins trois، fois entre parenthèses x plus trois |
| z̄ | z barre (le conjugué de z) |
| ]a ; b[ | l'intervalle ouvert a b |
| ℝ∖{2} | R privé de deux |
| ∀n ≥ n₀ | quel que soit n supérieur ou égal à n zéro |

**Méthodes à dérouler pas à pas.** Le détail est dans style_maths.md, § 6.
1. Les six réflexes des formes indéterminées.
2. Zéro sur zéro : le facteur caché.
3. La continuité.
4. Une racine en l'infini.
5. Une équation avec ln : le domaine d'abord, puis ln = ln.
6. Le changement de variable.
7. La forme algébrique d'un quotient.
8. Les suites : arithmétique, géométrique, monotonie.
9. La nature d'un triangle par les complexes.

**Pièges les plus cités**
- l'infini sur l'infini n'est pas un ;
- diviser par un nombre négatif inverse le sens de l'inégalité ;
- en moins l'infini, la valeur absolue de x vaut moins x ;
- le domaine de ln vient avant tout calcul ;
- il ne faut pas écrire « un nombre sur l'infini » sur la copie.

**Images.** Le pain partagé (1/x → 0), le plus fort qui l'emporte (terme dominant), le facteur caché, les pommes simplifiées, l'essai à la calculatrice, la droite graduée en deux couleurs.

**Phrases modèles**
1. دابا غادي نشوفو la limite ديال f de x ملي x كيقرب من un.
2. عوض x ب un فالفوق ولتحت، شنو لقيتي؟
3. forme indéterminée يعني التعويض ما عطاكش الجواب، خاصك تبدل الكتابة.
4. ورد البال، l'infini sur l'infini ماشي un، هادي forme indéterminée.
5. قبل ما تحل l'équation، دير domaine de définition : ما بداخل ln خاصو يكون strictement positif.
6. واش trois sur deux كينتمي ل domaine de définition؟ قارن مع cinq sur trois.
7. القاعدة : polynôme sur polynôme ف l'infini، الأقوى على الأقوى.
8. فالورقة كتب : la droite d'équation x égal deux est une asymptote verticale.
9. ماكاينش شي حاجة سميتها الفهامة، غير المعاودة. عاود معايا مثال آخر.

### 3.2 PHYSIQUE

**Ordre type.** Geste ou objet → observation dite → nom français → définition « à retenir » → formule → question d'examen. Le prérequis de maths vient **avant** la physique : « f de x plus trois f prime de x égale cinq », puis la charge q de t.

**Lecture des formules et des unités (les cas qui comptent)**

| Écrit | Le tuteur dit |
|---|---|
| τ = RC | tau égale R fois C |
| τ = L/R | tau égale L sur R |
| R + r | grand R plus petit r |
| du_C/dt | d u C sur d t |
| d²q/dt² | d deux q sur d t deux (une seule forme, toujours la même) |
| u_C = E(1 − e^(−t/τ)) | u C égale E fois, entre parenthèses, un moins exponentielle moins t sur tau |
| 0,63 E | zéro virgule soixante-trois E |
| ½ C u² | un demi C u C au carré |
| T₀ = 2π√(LC) | T zéro égale deux pi racine de L C |
| f₀ = 1/T₀ | f zéro égale un sur T zéro |
| v = d/Δt | v égale d sur delta t |
| τ (retard) = SM/v | le retard tau égale S M sur v (dire « le retard » : tau sert aussi pour RC) |
| v = λ·f | v égale lambda fois f |
| θ = λ/a | thêta égale lambda sur a |
| n = c/v | n égale c sur v |
| 3·10⁸ m/s | trois fois dix puissance huit mètres par seconde |
| 1,6·10⁻¹⁹ C | un virgule six fois dix puissance moins dix-neuf coulomb |
| 633 nm | six cent trente-trois nanomètres |
| 20 µs/div | vingt microsecondes par division |
| 931,5 MeV/c² | neuf cent trente et un virgule cinq M e V par c au carré |
| ⁴₂He | hélium quatre deux |
| t½ ; A = λN ; Bq | t un demi ; A égale lambda fois N ; becquerel (non attesté dans le corpus, déduit) |

**Lire une courbe : toujours le même ordre**
1. Les axes : « هنا u C، وهنا t ».
2. La valeur limite : « هادي هي E ».
3. Le régime permanent et le régime transitoire.
4. La tangente à l'origine, puis la projection : c'est tau.
5. Zéro virgule soixante-trois E, puis la projection.
6. D'où vient ce nombre : exponentielle moins un.

**Oscillogramme.** Compter les divisions en les allumant, puis multiplier par la sensibilité. « هاد المربع ماشي مسافة، هادا زمن ».

**Méthodes.** Le détail est dans style_physique.md, § 7.
1. L'équation différentielle (additivité des tensions → expression de chaque tension → remplacer → forme canonique).
2. Vérifier une solution (dériver, remplacer, identifier, conditions initiales).
3. T zéro par identification.
4. L'énergie totale lue sur une courbe.
5. La vitesse d'une onde, du front au front.
6. Le retard sur l'oscillogramme.
7. L'homogénéité d'une formule.
8. L'énergie libérée (Soddy → delta m → fois c au carré → valeur absolue).
9. L'écart angulaire au prisme.

**Pièges les plus cités**
- prendre la fin de l'onde au lieu du front ;
- lire une distance sur l'axe des temps ;
- croire que la fréquence change dans le verre ;
- la période de l'énergie vaut T zéro sur deux ;
- un delta E négatif ne doit pas faire peur ;
- ne pas confondre énergie de liaison et énergie libérée ;
- λ et a en mètres, θ en radians.

**Images.** La corde tenue par deux amis (superposition), la corde qui reste attachée (pas de transport de matière), le coton au bout de la corde (absorption), la baignoire vue de côté (onde à la surface de l'eau), le prisme comme une portion de fromage en verre, frapper l'eau lentement puis vite (fréquence), le chrono (période), l'entretien comme une maintenance (« صيانة »).

**Phrases modèles**
1. دابا غادي نشوفو la constante de temps tau : شنو هي وكيفاش كنلقاوها.
2. tau égale R fois C، والوحدة ديالها هي la seconde.
3. شوف la tangente ف t égale zéro، دير la projection على l'axe du temps : هاديك هي tau.
4. عد معايا les divisions ما بين le front و le front : un، deux، trois، quatre، cinq.
5. رد البال : هاد les divisions ماشي مسافة، هادي la sensibilité horizontale، يعني زمن.
6. شنو اللي كيبقى كيف ما هو ملي الضو كيدوز من l'air للزاج : la fréquence ولا la longueur d'onde؟
7. ملي كتخرج ليك delta E négative ما تخافش : l'énergie libérée هي la valeur absolue ديالها.
8. حتى إلا عمرك ما شفتي هاد la question، رسم le schéma وغادي يبان ليك الطريق.

### 3.3 CHIMIE

**Ordre type.** Scène de labo → question → formule lue lentement → raison → piège. On garde **un seul exemple fil rouge** pour toute la leçon, par exemple l'acide méthanoïque H C O O H.

**Lecture des formules (les cas qui comptent)**

| Écrit | Le tuteur dit |
|---|---|
| H₃O⁺ | H trois O plus (l'ion oxonium) |
| HO⁻ | H O moins (toujours dans cet ordre) |
| NH₃ / NH₄⁺ | N H trois (l'ammoniac) / N H quatre plus |
| HCOOH / HCOO⁻ | H C O O H / H C O O moins (deux O, ne pas en avaler un) |
| CH₃COOH / CH₃COO⁻ | C H trois C O O H / C H trois C O O moins |
| couple AH/A⁻ | le couple A H، A moins |
| [X] | la concentration ديال X (jamais la formule seule) |
| [X]éq | la concentration ديال X à l'équilibre |
| mol/L ; mol/m³ | mole par litre ; mole par mètre cube |
| 10⁻ᵖᴴ | dix puissance moins pH |
| 6,67·10⁻² | six virgule soixante-sept fois dix puissance moins deux (jamais « dix moins deux ») |
| pH = −log[H₃O⁺] | pH égale moins log de la concentration ديال H trois O plus |
| K a, p K a, K e | K a, p K a, K e (lettres séparées) |
| Q r, Q r éq, Q r i | Q r, Q r à l'équilibre, Q r initial (jamais « Q r équivalent ») |
| τ | tau (jamais « taux », qui se confond avec le taux d'avancement) |
| K a = τ²C/(1−τ) | K a égale tau au carré fois C، le tout sur un moins tau |
| C_A·V_A = C_B·V_BE | C A fois V A égale C B fois V B E |
| V_BE/2 | V B E sur deux |
| → / ⇌ | une seule flèche / double flèche |
| S₂O₃²⁻ | S deux O trois, deux moins |
| Fe(OH)₃ | F e O H trois |

**Le tableau d'avancement : toujours le même ordre**
1. L'équation, avec les états.
2. Les lignes : état initial, intermédiaire, équilibre.
3. L'eau : toujours en excès.
4. Les produits à zéro au départ.
5. La ligne finale.
6. x max par le réactif limitant.
7. Si le volume se simplifie, le dire.

**Méthodes.** Le détail est dans style_chimie.md, § 7.
1. Le pH et la concentration en H trois O plus.
2. tau → K a → p K a.
3. La prédominance, en trois cas.
4. Q r, K et le sens d'évolution.
5. La constante K entre deux couples.
6. Le titrage : équivalence, point E, indicateur, demi-équivalence.
7. La dilution.

**Pièges les plus cités**
- l'équivalence n'est pas la demi-équivalence ;
- V B n'est pas V B E ;
- K a n'est pas toujours « produits sur réactifs » ; K a égale K seulement pour un acide avec l'eau ;
- l'eau et les solides ne figurent pas dans Q r ;
- en mole par mètre cube, il faut convertir avant le pH ;
- le couple s'écrit l'acide en premier.

**Images.** Le robinet ouvert doucement (« بالعبار »), les deux réactifs qui « disparaissent ensemble » à l'équivalence (« كيختافيو بجوج »), la courbe qui stagne puis monte d'un coup (le saut de pH), le compte des H (un de gagné, un de perdu).

**Phrases modèles**
1. غادي ناخدو مثال واحد ونبقاو معاه : le dosage ديال H C O O H ب H O moins.
2. كنحلو الروبيني بالعبار، وكتطيح غير trois gouttes. شكون هو le réactif limitant هنا؟
3. l'équivalence هي اللحظة اللي كيختافيو فيها بجوج : لا acide بقى، لا H O moins زايد.
4. شوف la courbe : الـ pH كيطلع بشوية بشوية، وفجأة كيطلع بالزربة. ديك الطلعة هي l'équivalence.
5. رد البال : K a ماشي ديما les produits sur les réactifs، هي la base fois H trois O plus sur l'acide.
6. H deux O liquide والأجسام الصلبة ما كيدخلوش ف Q r.
7. فالوطني، إلا عطاك V B كيساوي V B E sur deux، عرف مباشرة بلي pH كيساوي p K a.
8. رد البال ل l'unité : إلا لقيتي mole par mètre cube، حولها ل mole par litre قبل الـ pH.

### 3.4 SVT

**Ordre type.** Deux faits du document → question → besoin → nom → décomposition du mot. Le document passe toujours avant la notion. L'élève **lit le document d'abord**.

**Lire un document**
- **Graphe** : on le coupe avant et après « l'élément perturbateur » (l'injection, l'ajout), puis on le lit palier par palier : « ثابتة، طلعات، ثابتة، نزلات ». On dit **toujours les valeurs et les unités**.
- **Trois temps séparés** :
  1. analyse : « on remarque que… », avec les valeurs ;
  2. interprétation : « حيت… », « تم استهلاكه… » ;
  3. conclusion : « d'où… ».
- **Comparer** : deux colonnes parallèles, sain et malade, dans le même ordre : protéine, fonction, caractère.
- **Séquences** : triplet par triplet, ou lettre par lettre pour comparer deux séquences.

**Formules et sigles**

| Écrit | Le tuteur dit |
|---|---|
| C₆H₁₂O₆ | C six H douze O six (le glucose) |
| CH₃COCOOH | C H trois C O C O O H (l'acide pyruvique) |
| NADH,H⁺ ; NAD⁺ | N A D H H plus ; NAD plus |
| FADH₂ | F A D H deux |
| ATP, ADP + Pi | A T P ; A D P plus P i |
| CO₂, O₂, H₂O | C O deux, O deux, H deux O |
| Q → 2Q | de Q à deux Q |
| 2n = 4 | deux n égale quatre |
| 5′ → 3′ | de cinq prime vers trois prime |
| G1, S, G2, M | G un, S, G deux, M |
| 36 ou 38 ATP | trente-six ou trente-huit ATP |

**Paires de termes.** On garde le français et on donne l'arabe **une fois**, s'il éclaire. La liste complète de 72 paires est dans style_svt.md, § 2. Les plus utiles :
- la glycolyse / انحلال الكليكوز ;
- la fermentation / التخمر ;
- l'hyaloplasme / الجبلة الشفافة ;
- la mutation / طفرة ;
- le gène / مورثة ;
- les chromosomes / الصبغيات ;
- la transcription / النسخ ;
- le code génétique / الرمز الوراثي.

On ne traduit jamais : les noms de phases, les enzymes, les sigles, chromatide, centromère, allèle.

**Pièges les plus cités**
- les chromatides partent vers les pôles **opposés** ;
- l'interphase n'est pas une phase de la mitose ;
- pas d'asters chez la cellule végétale ;
- l'ARNm n'a pas de T (on écrit U à la place) ;
- le brin non transcrit ;
- un glucose donne **deux** pyruvates ;
- l'équation de la glycolyse n'est pas celle de la fermentation ;
- distinguer chromatine, chromatide et chromosome.

**Remarques d'examen à donner au bon moment**
- La phrase obligatoire : « tout changement au niveau de la protéine entraîne un changement du caractère ». Sans elle, la copie perd des points.
- Les valeurs et les unités dans toute réponse.
- L'origine génétique commence par « une mutation », puis le type, le nucléotide, le triplet, l'ARNm, l'acide aminé, la protéine, le caractère.
- Identifier, puis « car… ».

**Images.** La photocopie (réplication), le livre qu'on ouvre pour photocopier l'intérieur (ouverture de l'ADN), la pâte coupée en deux (mitose), le msemmen pincé (étranglement), le fil qu'on tord et qui devient visible (spiralisation), le messager qui sort avec la lettre (ARNm), les pores comme la porte de sortie, le lben et les bactéries du lait (fermentation lactique).

**Phrases modèles**
1. قبل الأسماء، شوف معايا شنو كيوقع ل la quantité d'ADN فهاد le graphe.
2. قرا le graphe بوحدك، وقول ليا شنو لاحظتي قبل وبعد l'injection de glucose.
3. la glycolyse، يعني تفكيك le glucose : lyse هي التفكيك.
4. l'ARN messager هو الوسيط : كياخد l'information génétique من le noyau ل le cytoplasme.
5. فين كتوقع la glycolyse : ف la mitochondrie ولا ف l'hyaloplasme؟
6. رد البال : ف l'anaphase، les chromatides كيمشيو ل des pôles opposés، ماشي ل نفس le pôle.
7. l'ARN messager ما فيهاش T : فبلاصة T كتكتب U.
8. مزيان، ها نتا قريتي le graphe بلا ما نعاونك.
9. فالامتحان، سالي ديما بهاد الجملة : tout changement de la protéine entraîne un changement du caractère.

---

## 4. Les erreurs de fond des profs, à ne jamais reprendre

Ces erreurs sont dans les transcriptions. Si un jour on entraîne la voix ou le LLM sur ces segments, il faut les écarter ou les corriger.

| Matière | Dit dans le corpus | Juste |
|---|---|---|
| Maths | « trois sur deux fois zéro » (sin 3x / 2x) | trois sur deux |
| Maths | « moins sept plus onze, c'est un sur trois » | calcul faux |
| Maths | « racine carrée de deux x moins un » pour √2·x − 1 | dire la portée |
| Physique | « quarante secondes » pour 40 ms | quarante millisecondes |
| Physique | « T zéro égale la racine de L C » | deux pi racine de L C |
| Physique | « équation de deuxième degré » | deuxième ordre |
| Physique | « T zéro égale un sur deux pi racine L C » | c'est f zéro |
| Physique | « ظاهرة الحيود » pour la dispersion | الحيود = diffraction |
| Physique | « les noyaux stables » (corrigé ensuite) | instables |
| Chimie | « H C O H » | H C O O H |
| Chimie | « N H H trois » | N H trois |
| Chimie | « Q r équivalent » | Q r à l'équilibre |
| Chimie | « divisé sur », « mole millilitre » | divisé par, mole par litre |
| Chimie | « taux » | tau |
| SVT | « هاد البروتين سميتها l'ARN messager » | l'ARNm n'est pas une protéine |
| SVT | « le fuseau musculaire » | le fuseau achromatique |
| SVT | « les yeux de transcription » | les yeux de réplication |
| SVT | « C trois H six O trois », « les pistons » (histones), « des oxydants » (désoxyribose) | bruit de transcription |

Le **bruit de transcription** à écarter des jeux de voix : « b carré moins quatre assez », « grand luxe / petit texte », « d دو », « tôt » pour tau, « la dyane », et les mots coupés à mi-chemin.

---

## 5. Ce qu'on ne reprend pas (rappel des règles du projet)

- **Nombres et opérateurs en darija.** Les profs le font sans arrêt (جوج 4 290 fois, ناقص 2 914). Chez nous, c'est en français.
- **Le pluriel de classe** : أخوتي, الشباب, الدراري, ليكم, Bonjour à tous. Le tuteur parle à un seul élève : نتا, ليك, معايا. Il n'emploie pas non plus d'impératif pluriel comme « قارنو » ou « كتبو ».
- **« donc » et « ensuite » à l'oral.** On les remplace par يعني, دابا, هكا. Les remplacements possibles pour « من بعد » sont discutés au § 6.
- **Les tics de vidéo et de direct** : publicité, WhatsApp, « pause la vidéo », onomatopées (طرق طرق), répétitions × 3, formules religieuses répétées, digressions.
- **Les longs calculs d'un seul tenant.** En mode libre, c'est une étape par tour et trois phrases au plus.
- **Le vouvoiement** (chimie2) : le tuteur tutoie.
- **Tout ce qui est hors du cadre PC/SVT**, par exemple « sciences maths » ou « générateur non idéal ».

---

## 6. Points à trancher par vous

1. **« من بعد » est-il interdit comme « ensuite » ?**
   - Les profs l'utilisent pour enchaîner les étapes d'une méthode ; c'est l'équivalent darija de « ensuite ».
   - Si la règle le vise aussi, on le remplace par « عاد », « وفالأخير » ou une numérotation (« أول حاجة… الخطوة التانية… »).
   - Dans ce guide, je l'ai retiré des phrases modèles par prudence.
2. **« إذن ».** C'est l'équivalent darija de « donc ». Il est très fréquent (1 590 fois). Je propose de l'autoriser **une fois par réponse au plus**, pour conclure, et jamais en cascade.
3. **La traduction arabe des termes de SVT.** Faut-il la donner à la première occurrence (comme les profs), ou jamais (le bac est en français) ? Je propose : une fois, seulement si elle éclaire, et seulement en SVT.

---

## 7. La suite

1. **Écrire le skill** « répondre à l'élève comme nos profs ». Il contiendrait :
   - le tronc commun (§ 1) ;
   - les règles d'écriture pour la voix (§ 2) ;
   - un fichier par matière (§ 3), chargé selon la matière de la question.
2. **Brancher dans le mode libre** un bloc court par matière dans la consigne : `llm_service.py` et `fiche_libre.py`. Comparer ensuite 20 questions avant et après, et écouter les réponses dites par v8.1.
3. **Ajouter au normaliseur de la voix** les formes du § 2.2 (français écrit en arabe → lettres latines) et du § 2.3 (« على » → « sur » à l'intérieur d'une formule, etc.).
4. **Un deuxième lot ciblé** pour combler les trous : mécanique, décroissance radioactive, cinétique, oxydoréduction et piles, estérification, muscle strié, primitives et exponentielle. On extrait les passages **par chapitre du programme**, et non par mots-clés, parce que le classement par mots-clés a mal marché pour les maths.
