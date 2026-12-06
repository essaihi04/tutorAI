# Banque des visuels : phys_ch7_dipole_RL (Dipôle RL)

Index : `backend/data/banque/phys_ch7_dipole_RL.json` (`python tools/banque/verifier_index.py phys_ch7_dipole_RL` → OK).

## Compétences

| Id | Compétence | Clé | Difficile | Pourquoi |
|---|---|---|---|---|
| C1 | Bobine, u_b = L·di/dt + r·i | oui | oui | dans tous les exercices ; on confond i et di/dt, on oublie r·i |
| C2 | Rôle de la bobine : retard, continuité de i | non | oui | QCM ; on croit que u_b est continue elle aussi |
| C3 | Réponse à un échelon, I₀, i vu par u_R | oui | non | I₀ = E/(R + r) et u_R image de i chaque année |
| C4 | Équation différentielle (établissement, rupture) | oui | oui | question systématique ; oubli de r·i, membre de droite en u_R |
| C5 | Vérifier la solution, A, τ, i(t), u_R(t), u_b(t) | oui | oui | dérivée de l'exponentielle, identification « pour tout t » |
| C6 | τ = L/(R + r), unité, influence de L et R | oui | non | analyse dimensionnelle, QCM d'influence |
| C7 | Exploiter les courbes : τ, I₀, E, r, L | oui | oui | tangente, 63 %, 37 %, droite di/dt = f(i), conversions |
| C8 | Énergie E_m = ½·L·i² | oui | non | question courte ; piège I₀ double → × 4 |

## Avant

Rien de propre au dipôle RL dans la banque. Écartés : `phys_dipole_rc` (son encadré RL écrit τ = L/R sans r et cite la loi de Lenz, hors programme), `phys_rlc` (chapitre suivant), `math_exp_ln` (maths générales).

## Après

**Scènes versées depuis le cours (32)**, `scene:phys_ch7_dipole_RL/…` (URL du cours, `?vue=` compris), toutes vérifiées avec `?lecture=auto` sans erreur JS :
- C1 : bobine-objet, bobine-mesure, courant-triangle (simulation), calcul-ub-segments
- C2 : deux-lampes, continuite-i, etincelle-diode, ub-courbe
- C3 : montage-oscilloscope, fermeture-K, regimes-I0, observer-L-R (simulation)
- C4 : equation-differentielle, formes-equation, equation-uR, rupture-circuit, verifier-rupture, national-2023-equation
- C5 : deriver-solution, identifier-tau-A, descente-37, national-2023-constantes
- C6 : dimension-tau, influence-L, influence-R (simulations)
- C7 : tau-tangente, tau-63, trouver-r-L, droite-didt, national-2023-tangente
- C8 : energie-barre, energie-carre (simulation)

**Créés (7)** :
- Croquis (`frontend/src/components/session/schemas/cours/phys_ch7_dipole_RL.ts`, courbes calculées avec les valeurs du cours) :
  `schema:phys_ch7_rl_convention_bobine` (C1), `schema:phys_ch7_rl_continuite_i` (C2), `schema:phys_ch7_rl_equation_etapes` (C4),
  `schema:phys_ch7_rl_lire_tau` (C7, C6), `schema:phys_ch7_rl_solutions` (C5, C3).
- Pages (`frontend/public/media/simulations/banque/phys_ch7_dipole_RL/`, moteur commun `moteur.js`) :
  `anim:phys_ch7_dipole_RL/ub-pente` (C1, C2 : bobine réelle, u_b segment par segment, saut de u_b),
  `sim:phys_ch7_dipole_RL/identifier-A-tau` (C5, C7 : on glisse A et τ, les deux conditions passent du rose au vert).

Chaque compétence clé ou difficile a au moins deux méthodes (croquis + animation/scène/simulation).

## Ce qui manque encore

- Une animation de l'énergie E_m(t) pendant la rupture (dissipation par effet Joule) et un croquis E_m ∝ i².
- Une simulation de la droite di/dt = f(i) où l'élève place lui-même les points.
- Dans le cours, `courbe.html?vue=ub` trace u_b en vert alors que le lexique le veut violet (fichier du cours, non modifié).
