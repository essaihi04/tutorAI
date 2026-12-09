---
name: termes-scientifiques-en-francais
description: Règle importante pour tout texte destiné à la voix ou à l'écran (pistes audio des cours, réponses du tuteur, réactions, exercices lus) — un terme scientifique se dit et s'écrit TOUJOURS en français, en lettres latines, jamais translittéré en lettres arabes (« la transcription », « le gène », pas « الترانسكريبسيون », « الجين »). À charger avant de générer ou de relire un audio, un texte parlé ou une consigne de tuteur.
---

# Les termes scientifiques, toujours en français

Règle de l'utilisateur (09/12/2026), sur une séance réelle où le tuteur avait écrit
« فحالة الترانسكريبسيون كيبان بحال شجرة دالكريسماس. الجذع هو l'ADN ديال الجين » :

> « Le gène et la transcription doivent être dits en français, et les autres termes scientifiques doivent toujours
> être lus en français. »

## La règle

1. **Tout terme du programme est en français, en lettres latines, avec son article** : `la transcription`, `le gène`,
   `la mitose`, `le glucose`, `la diffraction`, `la fonction`, `l'acide`.
2. **Jamais de translittération en lettres arabes** : pas `الترانسكريبسيون`, `الجين`, `الميتوز`, `الغلوكوز`,
   `الكروموزوم`, `الديفراكسيون`, `الفونكسيون`. Ce ne sont pas des mots arabes, ce sont les mots français du cours
   mal écrits : la voix les prononce mal, et le bac les exige en français.
3. **La darija porte le reste de la phrase** : verbes, liens, démonstratifs. Le mot de liaison reste en darija et
   se détache : `ف la mitose`, `ديال le gène`, `و les chromosomes` (pas `فالميتوز`).
4. **Les mots simples de tous les jours** (même date) : pour rassurer ou enchaîner, `واخا، نكملو`, `صافي`, `مزيان`.
   Jamais une tournure d'arabe classique ou rare : pas `ما بأس`, `لا بأس`, `ما عليك`, `يمكنك`, `ولهذا`.

## Les mots arabes aussi (audit du 09/12/2026)

L'utilisateur, le même jour : « il y a encore des problèmes avec les mots techniques en darija, ils doivent être dits
en français : vérifier tous les cours et tous les mots selon le programme officiel. »

864 réponses du tuteur sur les 24 cours ont été relues mot par mot (2 697 formes en lettres arabes). Trois familles :

| Famille | Exemples | Ce qu'on fait |
|---|---|---|
| Mot arabe qui nomme toujours une notion du programme | الخلية، النواة، الطاقة، التفاعل، الدالة، الموجة، التركيز، الحمض، المشتقة | toujours en français : `la cellule`, `le noyau`, `l'énergie`… |
| Mot français écrit en lettres arabes | الكورون، الكورب، الفلش، الكوبل، الأيونات | toujours en français |
| Grandeur qui a aussi un sens courant | السرعة / بسرعة (vite), العدد, القيمة, المسافة, الوحدة | en français seulement avec l'article `ال` ; `بسرعة` reste |

Restent en darija, par décision : les mots de la classe (الدرس، التمرين، السؤال، الجواب، الطريقة، القاعدة، المثال،
الحالة، المرحلة) et les mots de tous les jours (الماء، الوقت، الضو، اللون، الشكل).

Sur l'audit, une phrase sur sept contenait un de ces mots. Faux ami à surveiller : `القاعدة` veut dire « la base » en
acide-base, mais « la règle » partout ailleurs — elle n'est pas remplacée, le tuteur doit écrire `la base`.

## Avant de générer un audio

- Relire le texte : aucun terme scientifique en lettres arabes. Chercher les terminaisons qui trahissent une
  translittération : `…سيون`, `…وز`, `…وم`, `…يد`, `…از`, `…ين` après `ال`.
- Faire passer le texte par le normaliseur de la voix (`speech_normalizer.normalize_for_speech`) : il remet en
  français les termes connus. Ce filet ne remplace pas la relecture.
- Un terme translittéré qui n'est pas dans la liste : l'ajouter, puis régénérer la piste.

## Où c'est appliqué dans le code

| Quoi | Fichier |
|---|---|
| Les listes : translittérations, mots arabes du programme, mots reconnus avec l'article seulement | `backend/app/data/termes_translitteres.py` (`TRANSLITTERATIONS`, `TERMES_ARABES`, `ARTICLE_OBLIGATOIRE`) |
| Refaire la mesure sur de vraies réponses | `backend/scripts/simuler_seance_libre.py decks:tous/2/0` puis relire tous les mots en lettres arabes |
| Le remplacement, à l'écran et pour la voix | `backend/app/services/une_langue.py` (`termes_scientifiques_en_francais`, `mots_simples`) |
| La consigne donnée au tuteur (règles 7 et 9) | `backend/app/services/fiche_libre.py` (`PARLER_MAROCAIN`) |
| Les tests | `backend/app/tests/test_une_langue.py` |

Un mot court (moins de six lettres : `جين`, `باز`) n'est remplacé qu'avec son article `ال`, pour ne toucher aucun mot
ordinaire de la darija. Avant d'ajouter un mot court, vérifier qu'il n'a pas un sens courant.

Voir aussi : `parler-comme-nos-profs` (construction des phrases), `prononciation` et `voix-du-cours` (pistes audio).
