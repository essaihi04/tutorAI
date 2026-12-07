# Comment les profs marocains expliquent les MATHS (2ème Bac) : analyse de 100 passages

Source : `scratchpad/v81/passages/maths.txt`, 100 passages d'environ 450 mots, transcrits par reconnaissance vocale. Tout le fichier a été lu (299 lignes).

## 0. Ce que contient vraiment le corpus

- **Environ 35 passages sont des maths**, issus de 9 profs : scolamaroc (3, limites et asymptotes), aderdour (5, formes indéterminées, polynômes et fonctions rationnelles), lagssir (5, continuité, en français presque pur), ghazouani (4, ln : domaine, dérivée, équations), maths2 (4, suites : récurrence, monotonie, arithmétique et géométrique), mathsvaries (4, complexes : forme algébrique, conjugué, affixe), driss (2 sur 4, complexes au national), prof_fati (4, ln, changement de variable, inéquations, limites), tahiri (4, identités remarquables, limites avec racine, dérivées, complexes et transformations).
- **Les 65 autres passages sont de la physique, de la chimie ou des SVT** : fabour (mitose), noureddine, ophysique et physicochimie (noyaux), bacpc (dipôle RC), lamsaf, mousstaid, ouissam et prof_faress (SVT), morhim et hachem (cinétique), mouhib (génétique), physique_bisata, toppc (mécanique et ondes), scolamaroc (2 sur 5, lumière), driss (2 sur 4, chimie). Ces passages servent quand même pour la **lecture des formules** (exponentielle, dérivée, ln, puissances de dix), et ils sont utilisés en § 2.
- Plusieurs passages se chevauchent ou se répètent : aderdour 659/691/835, maths2 4408/4413, lagssir 3327/3367, ghazouani 1200/1366 et 4131/4336. Le contenu réellement distinct est donc plus petit.
- **Attention à scolamaroc** : ses passages sont trop propres pour un enregistrement de classe. Les phrases sont courtes, sans hésitation ni tic, avec « ورد البال » et la règle après l'exemple. Ils ont probablement été écrits, ou peut-être produits par une IA. C'est en fait **le style le plus proche de ce que le tuteur doit produire**, mais ce n'est pas un témoignage de prof « naturel ».

---

## 1. Comment ils introduisent une notion (ordre des gestes)

L'ordre le plus fréquent : **un exemple concret → calcul direct (« on remplace ») → constat (problème ou résultat) → la règle nommée → la phrase à écrire sur la copie → le piège**. La définition formelle vient rarement en premier. Seul lagssir le fait, et en français.

**Exemple 1 : asymptotes (scolamaroc, UYQX 54)**
1. Il donne une fonction : « f de x égal trois plus un sur entre parenthèses x moins deux ».
2. Il cherche le domaine avec une raison : « x ما يقدرش يكون deux… والقسمة على صفر ما كيناش ».
3. Il annonce le nombre de cas à traiter : « ربعة ديال les limites، ما تنسى حتى وحدة ».
4. Il calcule, avec une image : « بحال خبزة مقسومة على بزاف ديال الناس ».
5. Il lit le résultat sur la courbe : « كتقرب بزاف من الخط الأفقي ».
6. Il donne la phrase de copie : « وفي الورقة، la droite d'équation y égal à trois est une asymptote horizontale ».
7. Il énonce la règle : « القاعدة، limite finie en l'infini، asymptote horizontale ».

**Exemple 2 : formes indéterminées (aderdour, 36)**
1. Rappel de l'acquis : « ديجا شفتوهم فالسنوات لي قبل ».
2. Il énumère les formes en les comptant à voix haute : « شحال درنا دابا؟ ها واحد، ها خمسة، ستة، سبعة ».
3. Il prévient d'une confusion : « كاين لي كيعتبر أن moins l'infini plus l'infini الضرب، لا الجمع ».
4. Il dit quand on les rencontre : « ملي كتعطى ليك شي نهاية وكتعوض مباشرة ».
5. Il passe à la méthode, puis aux exemples.

**Exemple 3 : dérivée de ln (ghazouani, 1366)**
1. Il pose le fait à retenir : « dérivée ديال ln x هي واحد على x، حفاظة، حفظ ».
2. Il généralise en mots simples, sans écrire u'/u : « الفوق كنديروا ليه الاشتقاق، والتحت كنحطوه بدون اشتقاق ».
3. Il donne l'outil pour les équations : « ln ديال واحد هو صفر »…
4. …et le justifie par une expérience : « ملي درنا في calculatrice ln ديال واحد عطاتني صفر ».
5. Il en tire une règle d'action : « ln ديال شي لعيبة تساوي ln ديال شي لعيبة أخرى ».

**Exemple 4 : limites trigonométriques (scolamaroc, UYQX 1726)**
1. Il donne les trois formules : « ثلاثة ديال الصيغ خاصك تحفظهم ».
2. Il se pose la question « علاش un ? ».
3. Il répond par l'expérience numérique : « جرب بالآلة الحاسبة, بالراديان. ب zéro virgule un ».
4. Il en tire une intuition : « حدا صفر, sinus de x كيشبه بزاف ل x ».
5. Il donne la limite de validité : « هاد الصيغ صالحين غير ملي x كيقرب من صفر ».
6. Il fait un contre-exemple guidé : sinus de trois x sur deux x.

**Exemple 5 : conjugué d'un complexe (mathsvaries, 476)**
1. Le symbole et sa lecture : « ملي كتشوفو Z بار يعني le conjugué ديال Z ».
2. La règle de l'opération : « كنقلبو le signe ».
3. Trois exemples à la suite, dont le cas piège « zéro plus i… هي moins i ».
4. La consigne de fiche : « كتبو هاد الملخص هذا حيث مهم ».

**Ce que le tuteur doit en retenir** : un exemple d'abord, le calcul en direct, une seule raison (« علاش ؟ حيت… »), la règle nommée **après**, puis la phrase de copie. Les profs annoncent souvent le nombre d'étapes ou de cas : « ربعة ديال les limites », « ثلاثة ديال الصيغ », « تلاتة د الحالات ».

---

## 2. Comment ils lisent les formules à voix haute

Constat général : les formules se disent en **français**, mais les opérateurs et les nombres basculent souvent en darija (« ناقص », « زائد », « على », « جوج », « تلاتة »). Ce mélange est justement ce que le projet interdit. Les profs les plus nets (scolamaroc, lagssir, mathsvaries) restent en français pour tout le contenu mathématique.

| Écrit | Dit par les profs (verbatim) | Remarque pour l'auditeur |
|---|---|---|
| lim(x→+∞) f(x) | « la limite x tend vers plus l'infini ديال f de x » (tahiri) | Forme standard. |
| lim(x→3⁺) | « la limite lorsque x tend vers trois à droite de… » (lagssir) | Clair. |
| x→0⁺ | « x tend vers zéro plus » (prof_fati) | Clair. |
| x→1 (en darija) | « x كيقرب من un » (scolamaroc) | Bonne variante en darija. |
| x→−∞ (en darija) | « x غاديا ل moins l'infini » (aderdour) | Acceptable. |
| f(x) | « f de x » | Universel. |
| f(0) | « f de zéro » (lagssir) | |
| f′(x) | « f prime de x », « f prime ديالها » (ghazouani) | |
| (1/B)′ | « ناقص B prime على B carré » (tahiri) | ناقص, على et carré mélangés : à éviter. |
| dN/dt | « la dérivée de N de t sur dt » (noureddine), « d de x sur d t » (morhim) | « d de x sur d t » s'entend mieux. |
| C·duC/dt | « C d de U C على d de t » (bacpc) | على est utilisé ici comme « sur ». |
| θ̇, θ̈ | « teta point », « theta deux points » (toppc) | |
| a/b | « trois sur deux » (scolamaroc), « E على R » (bacpc), « divisé par deux » (mathsvaries) | « sur » domine dans le calcul. |
| (P)/(Q) | « entre parenthèses trois x au carré moins x plus un, sur entre parenthèses deux x au carré plus cinq » (scolamaroc) | **Modèle à suivre** : la portée est explicite. |
| (a−b)/c sans parenthèses | « trois moins quatre sur neuf » (hachem) | **Ambigu** : 3−4/9 ou (3−4)/9. |
| x² | « x au carré » ; « x carré » (tahiri) ; « x à la puissance deux » (aderdour) ; « x أس اثنان » | Préférer « x au carré ». |
| x³ | « x au cube » (scolamaroc, lagssir) | |
| xⁿ | « x à la puissance n » ; « إكس أس ربعة » (aderdour) | « أس ربعة » est un nombre en darija : interdit. |
| aₙ₋₁ xⁿ⁻¹ | « a n moins un x à la puissance n moins un » (aderdour) | **Ambigu** : a indice n−1, ou aₙ − 1 ? |
| √(2x−1) ou √2·x−1 | « racine carrée de deux x moins un » (aderdour) | **Ambigu**. Le prof voulait dire √2·x − 1. |
| √(1+1/x)+1 | « racine carrée de, entre parenthèses, un plus un sur x, plus un » (scolamaroc) | **Modèle** : parenthèse dite, puis une pause. |
| √(x+1) − 1 | « racine de x plus un moins un » (lagssir) | **Ambigu**. |
| ∛ | « racine cubique de » (tahiri) ; « racine troisième » (prof_fati) | |
| √Δ | « racine carrée de delta » (prof_fati) | |
| (−b−√Δ)/2a | « moins b moins racine carrée de delta sur deux a » (prof_fati) | **Ambigu** : la portée de « sur » n'est pas dite. |
| b²−4ac | « b carré moins quatre assez » (prof_fati, erreur de transcription pour « a c ») | Dire « b au carré moins quatre a c ». |
| ln x | « ln x », « Ln de x » | La transcription donne parfois « N de X » ou « L N » (prof_fati, noureddine). |
| ln 2 / t½ | « ln de deux sur t un demi » (physicochimie) | **Ambigu** : ln(2/t½) ou ln2/t½. |
| ln 2 (en darija) | « Ln ديال جوج » (noureddine) | Nombre en darija : interdit. |
| (ln x)² | « Ln au carré » (ghazouani) | Ambigu avec ln(x²). |
| e^(−λt) | « exponentielle moins lambda t », « expo moins lambda t » (noureddine) | |
| e^(−t/τ) | « exponentielle moins t sur tau » ; « exponentielle ناقص t على tau » (bacpc) | La deuxième forme mélange les langues. |
| e^(−3/2) | « exp de moins trois sur deux » (prof_fati) | |
| 10⁻⁹ | « dix puissance moins neuf » (scolamaroc) ; « dix à la puissance quatre » | |
| 0,45 | « zéro virgule quarante-cinq » (hachem) | |
| 1/2 | « un demi » ; « t un demi » | |
| \|x−3\| | « la valeur absolue de x moins trois » (lagssir) | Ambigu : \|x\|−3 ? |
| (x−3)(x+3) | « x moins trois facteur de x plus trois » (tahiri, lagssir) | Usage marocain : « facteur de » veut dire « fois ( ) ». Un auditeur peut confondre avec « factoriser ». |
| a²−b² | « a au carré moins b au carré » (lagssir, mathsvaries) | |
| sin x / x | « sinus de x sur x » (scolamaroc) | |
| (1−cos x)/x² | « entre parenthèses, un moins cosinus de x sur x au carré » (scolamaroc) | La parenthèse dite lève l'ambiguïté. |
| cos(π/2) | « cosinus pi على جوج » (driss) | Nombre en darija : interdit. |
| x>0 strict | « strictement supérieur à zéro » ; « أكبر قطعا من الصفر » (ghazouani) | |
| ≥ | « supérieur ou égal à zéro » (maths2) | |
| ]a ; b[ | « a b ouvert » (maths2) | Bref ; mieux : « l'intervalle ouvert a b ». |
| ]−∞ ; 5/3[ | « من moins l'infini لخمسة على تلاتة… وما داخلش » (ghazouani) | Nombre en darija et borne dite en darija. |
| [0 ; 1] | « المعقوفتين مغلقتين » (tahiri) | |
| ℝ*₊, ℝ∖{2} | « R étoile plus » (prof_fati) ; « l'ensemble R sauf deux » (scolamaroc) | |
| z = 1−3i | « un moins trois i » (mathsvaries) | |
| i² | « i au carré » ; « i أس اثنان » (driss) | |
| z̄ | « Z bar », « Z un بار » (mathsvaries) | |
| ((1−i)/(1+i))¹²⁹ | « un moins i sur un plus i, le tout à la puissance cent vingt-neuf » | **Modèle** : « le tout » donne la portée. |
| z_A, affixe | « z A », « l'affixe ديال vecteur A B » (mathsvaries) | |
| z_AB = z_B − z_A | « Z B moins Z A » (mathsvaries) | |
| e^(iθ) | « exponentielle i teta » (tahiri) | |
| uₙ₊₁ − uₙ | « u n plus un moins u n » (maths2) | **Ambigu** : u(n+1) ou uₙ + 1 ? |
| vₙ₊₁/vₙ | « V n plus un sur V n » (maths2) | Même ambiguïté. |
| v_p + r(n−p) | « v p plus r fois n moins p » (maths2) | **Ambigu** : la portée du produit n'est pas dite. |
| q^(n−p) | « q à la puissance n moins p » (maths2) | Ambigu : qⁿ − p ? |
| ∀n ≥ n₀ | « quel que soit n supérieur ou égal à n zéro » (maths2) | |
| 0⁺ / 0⁻ | « zéro plus », « zéro moins » (scolamaroc) | |

**Ambiguïtés à corriger dans la voix du tuteur.**
1. Toujours dire « entre parenthèses … » ou « le tout » quand une opération porte sur un groupe.
2. Pour les indices, dire « u indice n plus un », ou « u de n plus un » (le cours de maths2 écrit déjà u_{n+1}).
3. Pour la racine, dire « racine carrée de, entre parenthèses, … » dès que le radicande a plus d'un terme.
4. Remplacer « facteur de » par « fois » : c'est plus clair à l'oral.
5. Pour la portée de « sur », dire « … le tout sur deux a ».

---

## 3. Leurs questions à l'élève

Presque toutes les questions sont **rhétoriques** : le prof répond lui-même dans la seconde, souvent avec « … ? لا. » ou « … ? آه. ».

| Type | Phrasé exact | Ce que fait le prof |
|---|---|---|
| Étape suivante | « شنو كنديرو من بعد؟ » (tahiri) ; « Maintenant j'ai terminé mon calcul, qu'est-ce que je dois faire ? » (lagssir) | Il répond tout de suite par l'action. |
| Choix d'une méthode | « quelle astuce je peux utiliser ? » (lagssir) ; « واش غنطبق عليها القاعدة اللولة ولا التانية ولا التالتة » (tahiri) | Réponse : « اللولة علاش؟ لأن… ». |
| Prédiction | « إيلا درت التعويض المباشر شحال غنلقى؟ » (aderdour) | Il calcule à voix haute. |
| Légitimité d'un geste | « واش نقدرو نكتبو هكا ? آه. » ; « علاش نقدرو نحيدوه؟ حيت x كيقرب من un » (scolamaroc) | Oui ou non, puis la raison. |
| Usage d'une formule | « واش نستعملو الصيغة مباشرة ? لا. » (scolamaroc) | Non, puis la condition manquante. |
| Rappel | « شحال كتساوينا i au carré؟ هي moins un. » (mathsvaries, répété à chaque ligne) | Rappel éclair qui ancre le réflexe. |
| Vérification | « واش هاد تلاتة على إثنان ينتمي أو لا ينتمي؟ » (ghazouani) ; « واش لقيت la forme algébrique ديال z deux ? normalement… » (mathsvaries) | Il vérifie contre le domaine ou le format attendu. |
| Indice (question qui guide) | « شنو العلاقة ما بين سطاش مع الربعة؟ » (tahiri) | Il oriente vers « seize, c'est quatre au carré ». |
| Pourquoi | « علاش un ? » ; « علاش نفكرو ف x moins un؟ حيت un كيرد الفوق صفر » (scolamaroc) | Une seule raison, courte. |
| Compréhension | « واضح حتى لهنا؟ », « مفهومة؟ », « متافقين؟ », « ياك؟ », « شتيها؟ » | Ce sont des tics, pas de vraies questions. |
| Rafale | « x carré زائد تسعود، دغيا دغيا دغيا » (tahiri) | Il attend la réponse de la classe, puis tranche. |

tahiri explicite le but de ces questions : « الغرض هو تعلم تخمم وسط دماغك، وسط الفرض ». Pour le tuteur, ce sont de vraies questions à **une** personne, et elles demandent d'attendre la réponse : c'est la différence avec la vidéo.

---

## 4. Réactions aux réponses et aux erreurs

- **Élève imaginé** : « أستاذ عافاك شكون هوما هاد isotopes » (noureddine) ; « علاش أستاذ؟ حيتاش… » (prof_fati) ; « لا ما تقول ليا علاش قلبتي الرمز » (ghazouani). Le prof joue l'objection, puis répond.
- **Correction rapide et dure** (tahiri) : « خطأ، سقطتو، كسالى », puis la raison : « زائد… والزائد كاين… moins, وكون كان moins هنايا شنو غتولي؟ ». **La méthode est à garder** (nommer l'erreur, montrer le cas qui marche) ; **le ton est à rejeter**.
- **L'erreur classique nommée, avec sa cause** :
  - scolamaroc : « ورد البال للإشارة، حيت c سالب، وهنا كايطيحو بزاف ».
  - scolamaroc : « l'infini sur l'infini ماشي un ».
  - scolamaroc (valeur absolue en −∞) : « هنا كيطيحو بزاف ديال التلاميذ ».
  - aderdour : « ماشي أي دالة فيها الجذر كتسمى fonction rationnelle ».
  - ghazouani (inégalité) : « غنقسم على عدد سالب نقلب الرمز ». Il ajoute que ce sont ces petits détails qui coûtent des points : « هاد التويشيات الصغار ».
  - lagssir (fonction définie par morceaux) : « attention utiliser cette expression… Parce que f est définie par cette expression ».
  - prof_fati : « خاصنا نخرجو petit X ماشي grand X ».
  - prof_fati : « اه بصح ولكن راه مامحتارمش فيه domaine ».
  - noureddine (physique, même schéma) : « هذا هو ال piège… ال élève مع الزربة… ».
- **Encouragements** :
  - ghazouani : « bravo علينا، غاديين بخطى ثابتة ».
  - mathsvaries, maths2 : « très bien ».
  - très fréquents : « مزيان », « ساهلة ماهلة ».
  - tahiri : « bonne continuation ».
  - driss : « ماكاينش حاجة سميتها الفهامة… راه غا المعاودة ». C'est le meilleur message de persévérance du corpus.
- **Validation d'une réponse qui ne suit pas la méthode du prof** (prof_fati) : la réponse de l'élève est acceptée, avec la nuance « على حساب استاذك ».

---

## 5. Analogies et images

| Notion | Image | Citation |
|---|---|---|
| 1/x → 0 quand x → ∞ | Un pain partagé entre beaucoup de gens | « بحال خبزة مقسومة على بزاف ديال الناس » (scolamaroc) |
| Terme dominant | Le plus fort l'emporte | « فكل جهة الأقوى هو اللي كيغلب » (scolamaroc) |
| Facteur (x−a) dans 0/0 | Un facteur caché | « x moins un مخبي فيه » (scolamaroc) |
| x⁴/x² | Des pommes qu'on simplifie | « ربعة تفاحات على جوج تفاحات » (aderdour) |
| sin x ≈ x près de 0 | Test à la calculatrice | « جرب بالآلة الحاسبة, بالراديان » (scolamaroc) |
| Dérivées de cos et de sin | Crocodile au sol (cos, Lacoste) et singe dans l'arbre (sinus) | « le cosinus هو la Lacoste ولا le crocodile » (tahiri) |
| Rotation dans ℂ | Déplacer la télévision à la demande de la mère | « تقولك حول أخويا ديك التلفازة » (tahiri) |
| Vecteur de translation | Le canapé (« السداري ») qu'on pousse | « كتحدد شنو هو السداري » (tahiri) |
| Image f([a ; b]) | Une photo des bornes | « ديرها هاكا زعما بحال التصويرة » (tahiri) |
| Expression dans ln | « Le truc », le bazar au milieu | « تكون شي تخربيقة الوسط » (ghazouani) |
| Intersection des conditions | Le fil (droite graduée) en deux couleurs | « داك الخويط اللي كندير أنا ديما » (ghazouani) |
| Changement de variable | Grand X et petit x, « le remplaçant » | « هادا هو le remplaçant دياله » (prof_fati) |
| Dérivée de e^(ax) (physique) | Ce qui est à côté de x descend | « داكشي اللي حدا x كايهبط والـ prime كايتحيد » (noureddine) |
| Équation en ln² | Elle ressemble à une équation du second degré | « تشبه شيئا ما لتلاتة x أس اثنان » (ghazouani) |

Les images vraiment utiles et réutilisables : **le pain partagé, le plus fort qui l'emporte, le facteur caché, les pommes simplifiées, l'essai à la calculatrice, la droite graduée en deux couleurs**. Le crocodile et la télévision relèvent du folklore de classe : à ne pas imposer.

---

## 6. Méthodes données en étapes

**A. Limite, forme indéterminée (scolamaroc, « les réflexes »).** Il commence par « قبل كل شيء عوض وشوف واش عندك forme indéterminée ». Ensuite :
1. Polynôme en l'infini : « كتاخد غير le terme de plus haut degré ».
2. Fraction rationnelle : « الأقوى على الأقوى ».
3. Zéro sur zéro en a : « كتخرج x moins petit a من الفوق ومن التحت » (identité remarquable ou delta).
4. Racine : « كتضرب في l'expression conjuguée ».
5. Sinus, tangente ou un moins cosinus en zéro : « les limites de référence », en gardant « نفس الحاجة داخل sinus وفي التحت ».
6. Nombre non nul sur zéro plus ou zéro moins : règle des signes.

Méthode générale (UYQX 54) :
- « واحد, je remplace chaque morceau par sa limite » ;
- « جوج, إلا مكيناش une forme indéterminée, كتكمل » ;
- « تلاتة, إلا كاينة, خاصك تبدل الكتابة ».

**B. Zéro sur zéro en un réel (scolamaroc).**
1. « الخطوة واحد ديما، نعوضو x ب un ».
2. Le facteur est caché : « x moins un مخبي فيه ».
3. On factorise, avec l'identité remarquable ou delta.
4. On simplifie, avec la justification « x كيقرب من un. ولكن عمرو ما كيساوي un ».
5. « نعوضو » de nouveau.

**C. Continuité en x₀ (lagssir).**
1. « Toujours on commence à remplacer x par la valeur zéro ».
2. Si la forme est indéterminée, choisir une astuce : conjugué, division euclidienne.
3. Calculer la limite à droite et la limite à gauche, en prenant la bonne expression.
4. « Je dois comparer l'image de zéro… et la limite ».
5. Conclure : « f n'est pas continue en zéro ».

Pour une valeur absolue : écrire d'abord les deux cas, puis calculer à droite et à gauche.

**D. Polynôme ou fraction rationnelle en l'infini (aderdour).** « أوتوماتيكيا بلا ما تشوف واش شكل غير محدد… كتخد أكبر درجة على أكبر درجة وكتحسب ».

**E. Limite avec racine en l'infini (tahiri).**
1. Mettre en facteur la plus grande puissance dans la parenthèse.
2. « كندير تساوي وكنرجع للسطر ».
3. Calculer les petites limites à part, sans écrire « plus l'infini fois cinq moins zéro » : « هادي هي la présentation اللي كتنجحوا بيها ».

**F. Équation avec ln (ghazouani).**
1. « ماتخرجهاش حتى دير domaine de définition », avec « ما بداخل ln… أكبر قطعا من الصفر ».
2. Intersecter les conditions sur le fil en deux couleurs.
3. Mettre l'équation sous la forme ln = ln.
4. « نشطب على ln مع ln ».
5. Résoudre.
6. « واش… ينتمي أو لا ينتمي؟ ».

Pour une équation en ln² : « on pose », puis X = ln x, ce qui donne une équation du second degré. ghazouani précise : « on pose ماشي pause ».

**G. Changement de variable et inéquation (prof_fati).**
1. Résoudre en grand X : delta, puis x un et x deux.
2. Revenir à petit x : « x c'est égal à exp de… ».
3. Pour toute inéquation : « فين ما تكون une inéquation كندير tableau de signe ».
4. « غادي نحترم domaine de solution ».

**H. Forme algébrique d'un quotient (mathsvaries).**
1. « كنضربو البسط والمقام في la forme conjuguée ديال المقام ».
2. Développer, avec l'identité remarquable au dénominateur.
3. « فين ما تشوفو i au carré, قلبو le signe ».
4. « خاص a تكون معزولة بوحدها و b معزولة ».

**I. Suites (maths2).**
- Arithmétique : « V n plus un moins V n خاصها تخرج لي عدد ».
- Géométrique : le rapport, avec « V n… différent de zéro… حيتاش غنقسمو عليها ».
- Rédaction : « donc V n est arithmétique de raison… et de premier terme », même si la question ne la demande pas.
- Terme général : « v p plus r fois n moins p ».
- Monotonie : signe de u n plus un moins u n, ou bien f de x moins x avec un tableau de signe. Trois formes possibles de la question : tableau de signe, « position relative », ou dessin avec la droite d'équation y égal à x.

**J. Nature d'un triangle à partir des complexes (driss, national).** Calculer « c ناقص a على b ناقص a ». S'il obtient i, il écrit i comme cosinus pi sur deux plus i sinus pi sur deux. Conclusion : rectangle et isocèle.

---

## 7. Remarques tournées vers l'examen

- Réflexes contre le stress : « دابا les réflexes, بلا ما تحير في الامتحان » (scolamaroc).
- Rédaction qui rapporte les points :
  - maths2 : « باش يتحسب لي الجواب ديالي » (la raison et le premier terme, toujours écrits) ;
  - maths2 : « كنقول للأستاذ d'après la question قدا وقدا » (s'appuyer sur la question précédente) ;
  - tahiri : « هادي هي la présentation اللي كتنجحوا بيها ».
- Écriture interdite sur la copie : « وخا ما كايناش هاد الكتابة ممنوع تكتبها » (aderdour, quand on a un nombre sur l'infini).
- Points perdus sur des détails : « لاخور كيجيب تسعطاش عشرين ولاخور كيجيب حداش… هاد التويشيات الصغار » (ghazouani).
- Calculatrice : « calculatrice autorisée » (ghazouani) ; scolamaroc s'en sert pour justifier une formule.
- National, nombres complexes (driss) : il cite le rattrapage 2012, le rattrapage 2019 et la session normale 2010. Il ajoute : « أغلبية النقط ديك تلاتة النقط… كاينة فهاد الفقرة ».
- Fiche à préparer pour le national (tahiri) : « اللي عندهم الوطني فشهر ستة غتشد أخويا ديك الورقة ».
- Phrase de copie donnée telle quelle (scolamaroc) : « وفي الورقة، la droite d'équation… est une asymptote ».
- Anticiper les formes de la question : « تلاتة باش نتخيلو أي حاجة ممكن يتخيلها الأستاذ » (maths2).
- Le verbe « كيطيح » (« les élèves tombent dans le piège ») apparaît sous la forme « كايطيحو بزاف » chez scolamaroc. Les autres profs parlent du « piège » sans ce verbe.

---

## 8. Vocabulaire darija et connecteurs dans les explications de maths

**Verbes du calcul (orthographes relevées)** :
- remplacer : نعوضو / كنعوضو x ب un ; بلاصة x ;
- tendre vers : كيقرب من ;
- simplifier : كنحيدو / يتحيد ; نختازل / غيتختازلوا ;
- barrer : نشطب على ln مع ln ;
- développer : ننشرو / كتنشر ;
- résoudre ou extraire : نخرجو (« نخرج معادلة ») ;
- devenir : كيولي / غتولي ;
- donner (un résultat) : كيعطي / عطاتني ;
- rester : غتبقى / كيبقى ;
- calculer : نحسبو ;
- changer le sens d'une inégalité : نقلب الرمز / قلبو le signe ;
- appartenir : ينتمي ;
- autres : كيكبر, كيصغر.

**Égalité** : كتساوي / كيساوي / كتساوينا / تساوي. Les trois formes coexistent. **كتساوي** est la plus fréquente ; كيساوي s'emploie avec un sujet masculin (« U C de t كيساوي »).

**Lieux de la fraction** : الفوق / لتحت / فلتحت (scolamaroc, aderdour) sont bien plus fréquents que البسط / المقام (mathsvaries, aderdour).

**Connecteurs** :
- يعني (de très loin le plus fréquent) ;
- علاش؟ حيت / حيتاش / لأن ;
- ورد البال (scolamaroc), à placer devant chaque piège ;
- دابا ; من بعد ; ديما ; ولكن ; وإلا / إلا كان ;
- les tics ياك؟, صافي, مزيان.

**Démonstratifs** : هادي (féminin), هادا ou هاد (masculin), هادو. Les formes هذا / هذه viennent de profs plus « écrits ». Pour la voix, هاد / هادي / هادا dominent.

**Futur** : غادي / غ- (« غنحسبو »).

**Autres mots fréquents** : ديال, ماشي, شحال, واش, عاوتاني, قبيلة, بزاف, خاصك, القاعدة, الإشارة, الأقواس, المعقوفة.

**Termes toujours gardés en français** : limite, l'infini (plus ou moins), forme indéterminée, domaine de définition, tableau de signe, dérivée, prime, primitive, continue, valeur absolue, identité remarquable, delta, polynôme, degré, plus haut degré, asymptote horizontale ou verticale, conjugué, forme algébrique, partie réelle, partie imaginaire, affixe, module, argument, suite arithmétique, suite géométrique, raison, premier terme, récurrence, monotonie, intervalle, solution, changement de variable, « on pose », strictement, croissante, décroissante.

**Termes où les profs hésitent** :
- « مجموعة التعريف » ou « domaine de définition » ;
- « شكل غير محدد » ou « forme indéterminée » ;
- « حدودية » ou « polynôme » ;
- « الاشتقاق » ou « dérivée ».

**Recommandation** : garder la forme française pour le terme technique.

---

## 9. Ce qu'il ne faut PAS imiter

1. **Nombres et opérateurs en darija dans une formule.** Exemples relevés : « cosinus pi على جوج », « Ln ديال جوج », « تلاتة على إثنان », « ناقص B prime على B carré », « إكس أس ربعة », « ستاش راه هي ربعة carré ». Ils sont très fréquents chez driss, ghazouani, tahiri et noureddine. Ils sont interdits par la règle du projet.
2. **Les connecteurs donc / إذن / alors / دونك à chaque phrase** (bacpc, mathsvaries, physicochimie). Ce sont des tics, et « donc » est banni.
3. **Le pluriel de classe** : « أخوتي » (driss, des dizaines de fois), « الدراري », « الشباب », « الإخوان », « ليكم ».
4. **Les tics de vidéo** :
   - « واش الصوت والصورة واضحين » ;
   - abonnement, cloche, WhatsApp, Instagram (morhim, bacpc) ;
   - « التليفون واش كيصور » (ghazouani) ;
   - « طراق طراق » (noureddine) ;
   - « واو واو واو », « euh » ;
   - formules religieuses d'ouverture répétées trois fois (aderdour).
5. **Le dénigrement** :
   - tahiri : « كسالى », « الحماريين », « الفشكل » ;
   - ghazouani : « ننتاحر » (« je vais me suicider »), « المعادلة الحقيرة » ;
   - ghazouani se moque aussi de l'élève fâché avec les maths.
6. **Des erreurs mathématiques** :
   - scolamaroc : « trois sur deux fois zéro » au lieu de trois sur deux, dans sin 3x / 2x ;
   - prof_fati : « moins sept plus onze هي un sur trois », un raccourci faux à l'oral ;
   - noureddine : « la dérivée ديال moins a x prime », un énoncé confus ;
   - aderdour : « racine carrée de deux x moins un », qui reste ambigu.
7. **Le bruit de transcription** : « b carré moins quatre assez », « point de ferveur », « N de X » pour ln X, « تسعود » (pour تسعة), « x us تلاتة », « grand luxe / petit texte » pour grand X et petit x (prof_fati). Ces segments ne doivent ni entraîner la voix ni être copiés par le LLM.
8. **Les phrases interminables sans pause** (lagssir, morhim) et les répétitions mécaniques (« la dérivée la dérivée »).
9. **Les élargissements hors programme** : par exemple la remarque de tahiri sur « sciences math ». À éviter, pour rester dans le cadre.
10. **Le sur-jeu de l'élève imaginé** (« أستاذ عافاك ») face à un élève réel : le tuteur a un vrai élève, il pose la vraie question et attend.

---

## 10. Vingt-cinq phrases modèles pour le tuteur

Règles appliquées : nombres et opérateurs en français, une seule personne (tutoiement), pas de « donc » ni d'« ensuite », phrases courtes, termes techniques en français.

1. **[annonce]** دابا غنشوفو la limite ديال f de x ملي x كيقرب من un.
2. **[annonce]** عندنا ربعة ديال les limites هنا، ما تنسى حتى وحدة.
3. **[définition]** forme indéterminée يعني التعويض ما عطاكش الجواب، خاصك تبدل الكتابة.
4. **[définition]** ملي la limite ف plus l'infini كتساوي trois، la droite y égal trois هي asymptote horizontale.
5. **[définition]** le conjugué ديال a plus b i هو a moins b i، كنقلبو غير la partie imaginaire.
6. **[définition]** la dérivée ديال ln x هي un sur x، وهادي خاصك تحفظها.
7. **[question]** عوض x ب un فالفوق ولتحت، شنو لقيتي؟
8. **[question]** واش هاد la fonction polynôme ولا fraction rationnelle؟
9. **[question]** شحال كتساوي i au carré؟
10. **[question]** شنو هو le terme de plus haut degré فالفوق؟
11. **[question]** حسب لي u indice n plus un moins u indice n، واش ثابت؟
12. **[vérification]** واش trois sur deux كينتمي ل domaine de définition؟ قارنو مع cinq sur trois.
13. **[vérification]** شوف واش a معزولة و b معزولة، هكا كتكون la forme algébrique.
14. **[vérification]** جرب بالآلة الحاسبة sinus de zéro virgule un sur zéro virgule un، شحال عطاتك؟
15. **[piège]** ورد البال، l'infini sur l'infini ماشي un، هادي forme indéterminée.
16. **[piège]** ورد البال، ملي كتقسم على عدد سالب، كتقلب le sens ديال l'inégalité.
17. **[piège]** قبل ما تحل l'équation، دير domaine de définition، ما بداخل ln خاصو يكون strictement positif.
18. **[piège]** ف moins l'infini، la valeur absolue de x هي moins x، ماشي x.
19. **[piège]** racine carrée de, entre parenthèses, x plus un, le tout moins un : الجذر كيشد غير اللي بين الأقواس.
20. **[encouragement]** مزيان، هادي هي الخطوة اللي كيطيح فيها بزاف ديال التلاميذ، ونتا دوزتيها.
21. **[encouragement]** ماكاينش شي حاجة سميتها الفهامة، غير المعاودة، عاود معايا مثال آخر.
22. **[encouragement]** قريب، غير الإشارة اللي تبدلات، عاود الحساب ديال moins b.
23. **[bilan]** zéro sur zéro ف un : كنخرجو x moins un من الفوق ومن لتحت، كنحيدوه، ومن بعد كنعوضو.
24. **[bilan]** فالورقة كتب : la droite d'équation x égal deux est une asymptote verticale à C f.
25. **[bilan]** القاعدة : polynôme sur polynôme ف l'infini، الأقوى على الأقوى.

*Remarque sur la phrase 23 : « من بعد » est la darija de « ensuite ». Si la règle « pas d'ensuite » vise aussi son équivalent darija, remplacer par « عاد كنعوضو ».*
