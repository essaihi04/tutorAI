# Tableau clair : écritures lisibles — contrôles

Parcours Playwright en mode clair (1280×720), chaque variante jouée jusqu'à 45 % puis jusqu'à la fin (`set_time`), journal des décisions d'encre et captures. Une ligne par simulation (toutes ses variantes `?vue=`… réunies).

- **textes < 3:1 avant** : écritures dont l'encre d'origine se lisait à moins de 3:1 sur son fond affiché (mesuré sur le fond réel, à au moins un instant) ;
- **corrections** : écritures dont l'encre a été changée (clair ↔ foncé, même teinte) ;
- **restes** : écritures encore sous 3:1 à un instant (fonds de luminosité moyenne laissés exprès, objets en mouvement).

## Simulations fautives avant la correction (225 sur 636)

| simulation | variantes | textes < 3:1 avant | corrections | exemples |
|---|---|---|---|---|
| `banque/chimie/acide-base-bronsted.html` | 1 | 15 | 67 | « H+ », « + », « − » |
| `banque/chimie/base-ph.html` | 1 | 17 | 28 | « − » |
| `banque/chimie/dosage.html` | 2 | 2 | 2 | « B » |
| `banque/chimie/quotient-reaction.html` | 2 | 9 | 10 | « + » |
| `banque/chimie/redox.html` | 2 | 41 | 31 | « Fe³⁺ », « Fe²⁺ », « e− » |
| `banque/chimie/taux-avancement.html` | 3 | 11 | 272 | « C », « + » |
| `banque/electricite/rc-courbes.html` | 3 | 3 | 13 | « V » |
| `banque/electricite/rl-courbes.html` | 3 | 3 | 14 | « V » |
| `banque/electricite/rlc-energie.html` | 2 | 2 | 6 | « V » |
| `banque/electricite/rlc-oscillations.html` | 6 | 7 | 33 | « V », « u », « G » |
| `banque/math_ch2_derivation_etude_fonctions/national-2026r.html` | 7 | 1 | 18 | « 𝒜 » |
| `banque/math_ch2_derivation_etude_fonctions/national-lectures.html` | 10 | 2 | 24 | « x », « g » |
| `banque/math_ch2_derivation_etude_fonctions/pentes-inflexion.html` | 1 | 2 | 10 | « 0 », « 3,75 » |
| `banque/math_ch3_suites_numeriques/somme-gauss.html` | 1 | 7 | 19 | « 2 », « 7 », « 6 », « 5 » |
| `banque/math_ch4_primitives/formes.html` | 2 | 1 | 0 | « 2 » |
| `banque/math_ch4_primitives/reconnaitre.html` | 2 | 12 | 0 | « 2x cos x », « x », « 2 », «  sin x » |
| `banque/math_ch4_primitives/verifier.html` | 2 | 10 | 0 | « x », « 2 », « 1 », « 2x » |
| `banque/math_ch5_fonctions_ln/domaine-glisser.html` | 1 | 1 | 14 | « u(x) ≤ 0 » |
| `banque/math_ch5_fonctions_ln/national-2016r.html` | 2 | 1 | 5 | « ln 1 » |
| `banque/math_ch5_fonctions_ln/national-2017n.html` | 3 | 3 | 16 | « − 2 », «    + 2  », « ln 1 » |
| `banque/math_ch5_fonctions_ln/national-2018r.html` | 1 | 5 | 15 | « 3 », « − 2(ln 1) », « 2 », «    + 2  » |
| `banque/math_ch6_nombres_complexes/national-2026r.html` | 2 | 1 | 20 | « u » |
| `banque/maths/cx-plan.html` | 5 | 1 | 30 | « B » |
| `banque/maths/pri-primitives.html` | 9 | 1 | 31 | « −1 » |
| `banque/maths/sui-croquis.html` | 3 | 1 | 73 | « 3 » |
| `banque/phys_ch11_transformations_deux_sens/equilibre-compteurs.html` | 1 | 6 | 7 | « N », « 1 », « 2 », «  = 9 » |
| `banque/phys_ch12_etat_equilibre/concentrations-equilibre.html` | 1 | 3 | 6 | « pH = - , - - », « pH = 3,41 », « reste » |
| `banque/phys_ch12_etat_equilibre/national-equilibre.html` | 2 | 1 | 5 | « 5 » |
| `banque/phys_ch13_acides_bases/comparer-pka.html` | 2 | 6 | 8 | « 2 », « 1 » |
| `banque/phys_ch13_acides_bases/national-dosages.html` | 17 | 13 | 54 | « 0,500 g », « 312,0 g », « 1 », « 3 » |
| `banque/phys_ch1_waves_exemple/compter-divisions.html` | 1 | 17 | 60 | « vo », « voie  », « voie 1  », « voie 1 :  » |
| `banque/phys_ch1_waves_exemple/national-cuve-gh.html` | 2 | 9 | 17 | « 1 cm », « 2 cm », « O », « r₁ = 14 cm » |
| `banque/phys_ch2_ondes_periodiques/compter-intervalles.html` | 1 | 4 | 8 | « 0 », « 0,5 », « 1 », « 1,5 » |
| `banque/phys_ch2_ondes_periodiques/oscillogramme-periode.html` | 1 | 8 | 11 | « voie », « voie  », « voie 1 », « 1 » |
| `banque/phys_ch3_ondes_lumineuses/comparer-deux.html` | 3 | 6 | 69 | « cm », « c » |
| `banque/phys_ch3_ondes_lumineuses/etablir-L.html` | 1 | 17 | 22 | « θ », « L », « 2 », « l » |
| `banque/phys_ch3_ondes_lumineuses/largeur-tache.html` | 1 | 14 | 49 | « fente », « écran », « ↕ a », « ↔ D » |
| `banque/phys_ch4_radioactivite/decroissance.html` | 2 | 2 | 5 | « 3 », « 12,5 % » |
| `banque/phys_ch4_radioactivite/soddy-equilibrer.html` | 3 | 7 | 14 | « 86 », « Rn », « 28 », « Ni » |
| `banque/phys_ch5_energie_nucleaire/signe-delta-m.html` | 1 | 2 | 2 | « masse », « disparue » |
| `banque/phys_ch6_dipole_RC/national-rc.html` | 3 | 84 | 151 | « 10 », « 20 », « 30 », « 1 » |
| `banque/phys_ch7_dipole_RL/national-2026n.html` | 1 | 24 | 47 | « 1,25 », « 2,5 », « 5 », « 7,5 » |
| `banque/phys_ch8_circuit_RLC/national-accord.html` | 3 | 5 | 12 | « 0,499 pF », « — pF », « 115 pF », « 2,5 nF » |
| `banque/phys_ch8_circuit_RLC/national-lc.html` | 3 | 45 | 102 | « 1 », « 2 », « 3 », « 10 » |
| `banque/phys_ch8_circuit_RLC/quatre-quarts.html` | 1 | 1 | 4 | « E » |
| `banque/phys_ch9_transformations_lentes_rapides/comptage-demi-equation.html` | 2 | 1 | 1 | « − » |
| `banque/phys_ch9_transformations_lentes_rapides/electrons-echanges.html` | 2 | 1 | 2 | « − » |
| `banque/phys_ch9_transformations_lentes_rapides/national-piles.html` | 2 | 1 | 3 | « A » |
| `banque/physique/noyau.html` | 4 | 2 | 5 | « e− » |
| `banque/svt_ch1_reactions_responsables_liberation_energie/barrage-protons.html` | 1 | 2 | 3 | « e− », « pas de transfert → pas de gradient → pas d’ATP » |
| `banque/svt_ch1_reactions_responsables_liberation_energie/compteur-matrice.html` | 1 | 30 | 50 | « pyruviq », « acétyl- », « CoA », « 1 tour » |
| `banque/svt_ch1_reactions_responsables_liberation_energie/national-altitude.html` | 4 | 39 | 90 | « analyseur », « globules rouges (/mm³) », « 4,58×10⁶ », « → » |
| `banque/svt_ch1_reactions_responsables_liberation_energie/national-fibre-zoom.html` | 1 | 10 | 11 | « e− », « ATP » |
| `banque/svt_ch1_reactions_responsables_liberation_energie/national-membrane.html` | 11 | 150 | 245 | « H+ », « ATP », « e− », « 1 » |
| `banque/svt_ch1_reactions_responsables_liberation_energie/national-mesures.html` | 3 | 16 | 294 | « cuisson », « 0 min », « HCN (mg/kg) », « réduction (%) » |
| `banque/svt_ch1_reactions_responsables_liberation_energie/national-narp.html` | 2 | 9 | 13 | « analyseur (mmol/L) », « sain », « malade », « pyruvate » |
| `banque/svt_ch1_reactions_responsables_liberation_energie/national-oxygraphe.html` | 3 | 16 | 28 | « document 4 », « RH₂ → e⁻ → chaîne → O₂ », « e− », « 0,179 » |
| `banque/svt_ch1_reactions_responsables_liberation_energie/national-souris-hfd.html` | 2 | 3 | 21 | « dosage de l’UCP (muscle) », « WT », « Cox6A » |
| `banque/svt_ch2_role_muscle_strie_squelettique/chaine-contraction.html` | 1 | 2 | 4 | « hydrolyse de l’ATP : », « la tête pivote » |
| `banque/svt_ch2_role_muscle_strie_squelettique/national-effort.html` | 9 | 38 | 207 | « 97 mmHg », « ATP », « créatine → phosphocréatine : », « PC + ADP → créatine + ATP » |
| `banque/svt_ch2_role_muscle_strie_squelettique/national-fibres.html` | 7 | 15 | 232 | « non actif : Krebs lent », « actif : Krebs rapide », « peu d’ATP », « beaucoup d’ATP » |
| `banque/svt_ch2_role_muscle_strie_squelettique/national-myographe.html` | 4 | 19 | 39 | « thermopile », « ADP », « 2 », « d : PC → ATP » |
| `banque/svt_ch3_notion_information_genetique/duree-phases.html` | 2 | 3 | 184 | « G1 40 % », « S 30 % », « G2 25 % » |
| `banque/svt_ch3_notion_information_genetique/national-division-culture.html` | 1 | 2 | 3 | « 1 » |
| `banque/svt_ch4_relation_gene_proteine/comparer-alleles.html` | 1 | 39 | 40 | « C », « A », « G », « T » |
| `banque/svt_ch4_relation_gene_proteine/ecrire-arnm.html` | 1 | 25 | 28 | « A », « T », « C » |
| `banque/svt_ch4_relation_gene_proteine/national-documents.html` | 1 | 29 | 23 | « A », « C » |
| `banque/svt_ch4_relation_gene_proteine/national-mutations.html` | 1 | 30 | 30 | « A », « T », « C », « U » |
| `banque/svt_ch4_relation_gene_proteine/traduire-arnm.html` | 1 | 14 | 15 | « A », « U » |
| `chimie/acides-bases-tableau/acidite.html` | 1 | 1 | 2 | « 3 » |
| `chimie/acides-bases-tableau/comparer.html` | 1 | 6 | 9 | « pH », « --,-- », « 3,41 », « 2,90 » |
| `chimie/acides-bases-tableau/exploiter.html` | 1 | 2 | 5 | « 9,20 », « 2,48 » |
| `chimie/acides-bases-tableau/national.html` | 1 | 1 | 6 | « 3,57 » |
| `chimie/cinetique-tableau/accroche.html` | 1 | 5 | 6 | « t = 90 s », « 60 °C », « ❄ », « 7 » |
| `chimie/cinetique-tableau/avancement.html` | 1 | 1 | 2 | « n » |
| `chimie/cinetique-tableau/carte.html` | 1 | 3 | 3 | « 2 », « max », « 1/2 » |
| `chimie/cinetique-tableau/conductimetrie.html` | 1 | 1 | 2 | « 0 » |
| `chimie/cinetique-tableau/courbe.html` | 1 | 1 | 4 | « mélange » |
| `chimie/cinetique-tableau/limitant.html` | 1 | 1 | 7 | « 0,00 » |
| `chimie/cinetique-tableau/national.html` | 1 | 1 | 1 | « N » |
| `chimie/cinetique-tableau/pression.html` | 1 | 2 | 8 | « i », « 7 min » |
| `chimie/cinetique-tableau/suivi.html` | 1 | 3 | 3 | « l », « n », « 100 mL » |
| `chimie/cinetique-tableau/vitesse.html` | 1 | 1 | 1 | « 0,100 » |
| `chimie/etat-equilibre-tableau/constante.html` | 1 | 3 | 5 | « pH », « - -,- - », « 2,90 » |
| `chimie/etat-equilibre-tableau/diluer.html` | 1 | 2 | 4 | « pH = 3,41 », « pH = 3,93 » |
| `chimie/labs/electrochimie/index.html` | 1 | 1 | 3 | « V » |
| `chimie/tc_atome-tableau/bilan.html` | 1 | 3 | 3 | « L », « L’ », « L’éc » |
| `chimie/tc_atome-tableau/couches.html` | 1 | 18 | 44 | « 1 », « 2 », « 3 », « 4 » |
| `chimie/tc_atome-tableau/element.html` | 1 | 3 | 8 | « Cu²⁺ » |
| `chimie/tc_atome-tableau/masse.html` | 1 | 3 | 3 | « + » |
| `chimie/tc_atome-tableau/prerequis.html` | 1 | 17 | 19 | « + », « − » |
| `chimie/tc_synthese-tableau/notions.html` | 1 | 2 | 2 | « A », « B » |
| `chimie/transformations-deux-sens-tableau/avancement.html` | 1 | 1 | 4 | « 2 » |
| `chimie/transformations-deux-sens-tableau/carte.html` | 1 | 1 | 2 | « [ » |
| `chimie/transformations-deux-sens-tableau/diluer.html` | 1 | 3 | 14 | « pH = — », « pH = 3,7 », « pH = 4,5 » |
| `chimie/transformations-deux-sens-tableau/figures.html` | 1 | 8 | 6 | « max », « x », « f », « 2 » |
| `chimie/transformations-deux-sens-tableau/national.html` | 1 | 1 | 6 | « 2,38 » |
| `chimie/transformations-lentes-rapides-tableau/carte.html` | 1 | 4 | 4 | « 2 », « 4 » |
| `chimie/transformations-lentes-rapides-tableau/equation.html` | 1 | 10 | 17 | « − », « I », « 2 », « (aq) » |
| `chimie/transformations-lentes-rapides-tableau/rencontres.html` | 1 | 30 | 352 | « ✦ » |
| `maths/ln-tableau/produit.html` | 1 | 1 | 1 | « ln 2 » |
| `maths/suites-tableau/sauts.html` | 1 | 9 | 22 | « 2 », « 5 », « 8 », « 11 » |
| `physics/circuit-rlc-tableau/accroche.html` | 1 | 3 | 4 | « 1 », « Y1 », « Y2 » |
| `physics/circuit-rlc-tableau/circuit-lc.html` | 1 | 31 | 41 | « E = 6 V », « K », « 1 », « 2 » |
| `physics/circuit-rlc-tableau/energie.html` | 1 | 3 | 15 | « C », « (L, r) », « R » |
| `physics/circuit-rlc-tableau/entretien.html` | 1 | 12 | 19 | « A », « B », « C = 4 µF », « R = 10 Ω » |
| `physics/circuit-rlc-tableau/equation.html` | 1 | 28 | 49 | « 1 », « 2 », « K (position 2) », « A » |
| `physics/circuit-rlc-tableau/figures.html` | 1 | 4 | 8 | « R = 90 Ω », « C », « u », « G » |
| `physics/circuit-rlc-tableau/national-pas-a-pas.html` | 1 | 6 | 12 | « K », « A », « u », « C » |
| `physics/circuit-rlc-tableau/observer.html` | 1 | 3 | 3 | « C », « R », « L » |
| `physics/circuit-rlc-tableau/oscillogramme.html` | 1 | 8 | 8 | « u », « C », « t », « voie 1 ( » |
| `physics/circuit-rlc-tableau/regimes.html` | 1 | 2 | 7 | « 6 V », « 0 » |
| `physics/circuit-rlc-tableau/solution.html` | 1 | 2 | 6 | « C », « L » |
| `physics/dipole-rc-tableau/accroche.html` | 1 | 9 | 17 | « une pile », « (petite tension) », « un condensateur », « il se remplit lentement » |
| `physics/dipole-rc-tableau/circuit-rc.html` | 1 | 16 | 22 | « Y1 », « Y2 », « 12 V », « + » |
| `physics/dipole-rc-tableau/condensateur.html` | 1 | 7 | 9 | « A », « 0 », « 2 », « 4 » |
| `physics/dipole-rc-tableau/generateur-courant.html` | 1 | 9 | 9 | « 6,0 V », « + », « − », « 1 µA » |
| `physics/dipole-rl-tableau/accroche.html` | 1 | 15 | 15 | « 12,0 V », « + », « − », « générateur » |
| `physics/dipole-rl-tableau/bobine.html` | 1 | 1 | 1 | « 10.0Ω » |
| `physics/dipole-rl-tableau/carte.html` | 1 | 2 | 1 | « 0 » |
| `physics/dipole-rl-tableau/circuit-rl.html` | 1 | 27 | 37 | « 2,5 », « 7,5 », « 10 », « 12,5 » |
| `physics/dipole-rl-tableau/courbe.html` | 1 | 10 | 8 | « V », « A », « i = 0 mA », « K » |
| `physics/dipole-rl-tableau/energie.html` | 1 | 9 | 8 | « 1 », « 2 », « K », « E = 6 V » |
| `physics/dipole-rl-tableau/lampes.html` | 1 | 15 | 27 | « 6,0 V », « + », « − », « K » |
| `physics/dipole-rl-tableau/observer.html` | 1 | 1 | 2 | « V » |
| `physics/energie-nucleaire-tableau/aston.html` | 1 | 1 | 12 | « ℓ » |
| `physics/ondes-lumineuses-tableau/courbe.html` | 1 | 10 | 26 | « a = 0,40 mm », « D = 2,0 m ; λ = 650 nm », « fente », « écran » |
| `physics/ondes-lumineuses-tableau/diffraction.html` | 1 | 30 | 72 | « couleur », « fente », « ⇕ », « a » |
| `physics/ondes-lumineuses-tableau/ecart-angulaire.html` | 1 | 16 | 38 | « ⇔ », « angle exagéré pour l’œil », « laser », « fente » |
| `physics/ondes-lumineuses-tableau/figures.html` | 1 | 1 | 4 | « 0 » |
| `physics/ondes-lumineuses-tableau/indice.html` | 1 | 9 | 16 | « v » |
| `physics/ondes-lumineuses-tableau/milieu.html` | 1 | 2 | 12 | « 0 » |
| `physics/ondes-lumineuses-tableau/prisme-dispersion.html` | 1 | 58 | 169 | « s », « so », « source », « ( » |
| `physics/ondes-lumineuses-tableau/rappels.html` | 1 | 1 | 2 | « θ » |
| `physics/ondes-periodiques-tableau/cuve.html` | 1 | 5 | 25 | « 0 », « 1 », « 2 », « 4 » |
| `physics/ondes-periodiques-tableau/fente.html` | 1 | 16 | 54 | « a », « ⇕ », « onde diffractée », « 1 » |
| `physics/ondes-periodiques-tableau/figures.html` | 1 | 8 | 20 | « S », « M », « N », « 1 » |
| `physics/ondes-periodiques-tableau/recepteurs.html` | 1 | 36 | 331 | « R₂ ⇠⇢ » |
| `physics/ondes-periodiques-tableau/sons.html` | 1 | 7 | 8 | « sinusoïde », « pas une sinusoïde, mais elle se répète », « un motif », « 1 » |
| `physics/ondes-tableau/ballon.html` | 1 | 4 | 20 | « S », « ballon », « ⇠ glisse-le ⇢ », « d = 0,30 m » |
| `physics/ondes-tableau/national.html` | 1 | 2 | 244 | « B (pétrole) », « A (air) » |
| `physics/radioactivite-tableau/activite.html` | 1 | 26 | 36 | « 0 », « 8 », « 16 », « 24 » |
| `physics/radioactivite-tableau/carte.html` | 1 | 1 | 3 | « 0 » |
| `physics/radioactivite-tableau/chauffer.html` | 1 | 4 | 3 | « — », « désintégrations par seconde », « 41 », « 37 » |
| `physics/radioactivite-tableau/datation.html` | 1 | 1 | 8 | « Bq » |
| `physics/radioactivite-tableau/desintegration.html` | 1 | 7 | 220 | « proton », « neutron », « type », « 206 » |
| `physics/radioactivite-tableau/national.html` | 1 | 1 | 1 | « N » |
| `physics/radioactivite-tableau/noyau.html` | 1 | 1 | 3 | « 6 » |
| `physics/radioactivite-tableau/population.html` | 1 | 4 | 7 | « e », « − » |
| `physics/tc_equilibre_deux_forces-tableau/bilan.html` | 1 | 13 | 1 | « Équil », « Équili », « Équilib », « Équilibr » |
| `physics/tc_equilibre_deux_forces-tableau/fil.html` | 1 | 2 | 4 | « G » |
| `physics/tc_equilibre_deux_forces-tableau/plan.html` | 1 | 1 | 4 | « φ » |
| `physics/tc_equilibre_deux_forces-tableau/plaque.html` | 1 | 1 | 3 | « G » |
| `physics/tc_equilibre_deux_forces-tableau/ressort.html` | 1 | 10 | 16 | « 0 », « 4 », « 6 », « 10 » |
| `physics/tc_mouvement_inertie-tableau/bilan.html` | 1 | 9 | 1 | « T », « Tr », « Tra », « Traj » |
| `physics/tc_mouvement_inertie-tableau/bus.html` | 1 | 1 | 7 | « C » |
| `physics/tc_mouvement_inertie-tableau/grue.html` | 1 | 1 | 5 | « P » |
| `physics/tc_mouvement_inertie-tableau/repere.html` | 1 | 3 | 20 | « M », « · » |
| `physics/tc_mouvement_inertie-tableau/table.html` | 1 | 2 | 4 | « 1 », « 6 » |
| `physics/tc_mouvement_inertie-tableau/vitesse.html` | 1 | 2 | 5 | « 0 », « 1 » |
| `svt/ch1_consommation_matiere_organique/atp-adp/index.html` | 1 | 4 | 1 | « Adénosine », « P » |
| `svt/ch1_consommation_matiere_organique/chimiosmose/index.html` | 1 | 79 | 45 | « I », « III », « IV », « + » |
| `svt/ch1_consommation_matiere_organique/documents/index.html` | 1 | 1 | 3 | « interface » |
| `svt/ch1_consommation_matiere_organique/labs/muscle-energie/index.html` | 1 | 2 | 2 | « capteur », « stimulateur » |
| `svt/ch1_consommation_matiere_organique/labs/respiration-fermentation/index.html` | 1 | 3 | 6 | « i », « interfa », « interface » |
| `svt/notion_information_genetique-tableau/adn.html` | 1 | 3 | 2 | « A », « T », « G » |
| `svt/notion_information_genetique-tableau/extraction.html` | 1 | 1 | 4 | « SAVON » |
| `svt/reactions_responsables_liberation_energie-tableau/atp.html` | 1 | 8 | 12 | « P », « ATP +  », « 2 », « O → ADP + Pi + énergie : hydrolyse » |
| `svt/reactions_responsables_liberation_energie-tableau/chaine.html` | 1 | 5 | 1 | « ATP », «  + 2 H+ + 2 e− →  », « O » |
| `svt/reactions_responsables_liberation_energie-tableau/comparer.html` | 1 | 16 | 17 | « avec O₂ », « sans O₂ », « respiration », « fermentation » |
| `svt/reactions_responsables_liberation_energie-tableau/compteur.html` | 1 | 35 | 36 | « 0 ATP », « hyaloplasme », « étape », « ATP directs » |
| `svt/reactions_responsables_liberation_energie-tableau/fermentations.html` | 1 | 4 | 5 | « NADH,H+ », « 3 » |
| `svt/reactions_responsables_liberation_energie-tableau/glucose-marque.html` | 1 | 21 | 32 | « — », « Temps », « Milieu », « Hyaloplasme » |
| `svt/reactions_responsables_liberation_energie-tableau/krebs.html` | 1 | 26 | 25 | « Compteur », « un tour », « C », « O » |
| `svt/reactions_responsables_liberation_energie-tableau/pyruvate.html` | 1 | 14 | 21 | « hyaloplasme », « membrane externe », « CoA », « C » |
| `svt/reactions_responsables_liberation_energie-tableau/taxi.html` | 1 | 2 | 1 | « H », « 2 » |
| `svt/reactions_responsables_liberation_energie-tableau/vesicules.html` | 1 | 8 | 33 | « 4 », « 6 », « 7 », « 8 » |
| `svt/reference_consommation_mo-tableau/centrifugation.html` | 1 | 2 | 6 | « 0 », « tr/min » |
| `svt/reference_consommation_mo-tableau/composition.html` | 1 | 4 | 4 | « hyaloplasme », « espace intermembranaire », « 1 », « ADP » |
| `svt/reference_consommation_mo-tableau/deux-levures.html` | 1 | 10 | 222 | « 1 », « 2 », « 3 », « 4 » |
| `svt/reference_consommation_mo-tableau/exao-levures.html` | 1 | 25 | 76 | « 0 », « 1 », « 2 », « 3 » |
| `svt/reference_consommation_mo-tableau/exao-mitochondries.html` | 1 | 28 | 47 | « O », « 2 », «  (µmol/L) », « 65 » |
| `svt/reference_consommation_mo-tableau/glycolyse-phases.html` | 1 | 19 | 26 | « ① Activation », « ② Scission », « P », « ADP » |
| `svt/reference_consommation_mo-tableau/marquage.html` | 1 | 61 | 63 | « Sans  », « O », « 2 », « Avec  » |
| `svt/reference_consommation_mo-tableau/voyage.html` | 1 | 21 | 1 | « dedan », « dedans », « dedans  », « dedans : » |
| `svt/reference_consommation_mo-tableau/zoom.html` | 1 | 2 | 4 | « × 45 000 », « 0,1 µm » |
| `svt/relation_gene_proteine-tableau/adn_arn.html` | 1 | 1 | 1 | « T » |
| `svt/relation_gene_proteine-tableau/code_genetique.html` | 1 | 17 | 18 | « C », « A », « Leu », « Thr » |
| `svt/relation_gene_proteine-tableau/drepanocytose.html` | 1 | 4 | 4 | « C », « A » |
| `svt/relation_gene_proteine-tableau/mutation.html` | 1 | 54 | 53 | « A », « T », « C » |
| `svt/relation_gene_proteine-tableau/national.html` | 1 | 9 | 13 | « synapse », « enzyme AChE », « site actif », « choline » |
| `svt/relation_gene_proteine-tableau/paire_homologues.html` | 1 | 4 | 4 | « C », « A » |
| `svt/relation_gene_proteine-tableau/traduction.html` | 1 | 16 | 20 | « A », « U », « G », « C » |
| `svt/relation_gene_proteine-tableau/transcription.html` | 1 | 48 | 45 | « G », « T » |
| `svt/role_muscle_strie_squelettique-tableau/calcium_libere.html` | 1 | 4 | 14 | « lumière », « tension », « 1 », « 2 » |
| `svt/role_muscle_strie_squelettique-tableau/conversion.html` | 1 | 5 | 8 | « sarcomère », « actine », « myosine », « sites découverts » |
| `svt/role_muscle_strie_squelettique-tableau/intensite.html` | 1 | 16 | 44 | « excitateur », « intensité  », « intensité i (mV) », « 1 » |
| `svt/role_muscle_strie_squelettique-tableau/myofibrille.html` | 1 | 7 | 10 | « t », « tensi », « tension », « 0 » |
| `svt/role_muscle_strie_squelettique-tableau/national.html` | 1 | 10 | 9 | « 3 : plus de fibres de type II », « peu de mitochondries », « peu de respiration (36 ou 38 », « ATP par glucose) » |
| `svt/role_muscle_strie_squelettique-tableau/sang.html` | 1 | 3 | 17 | « sang entrant », « sang sortant », « fibres du masséter » |
| `svt/role_muscle_strie_squelettique-tableau/synthese.html` | 1 | 1 | 4 | « Pi » |
| `svt/role_muscle_strie_squelettique-tableau/voies.html` | 1 | 1 | 10 | « an » |
| `svt/tc_facteurs_edaphiques-tableau/cah.html` | 1 | 20 | 12 | « − » |
| `svt/tc_facteurs_edaphiques-tableau/constituants.html` | 1 | 1 | 1 | « 24 h » |
| `svt/tc_facteurs_edaphiques-tableau/eau.html` | 1 | 4 | 2 | « poil absorbant », « molécule d’eau », « P », « S » |
| `svt/tc_facteurs_edaphiques-tableau/echange.html` | 1 | 41 | 8 | « Ca²⁺ », « Mg²⁺ », « Na⁺ », « K⁺ » |
| `svt/tc_facteurs_edaphiques-tableau/formation.html` | 1 | 5 | 13 | « roche-mère », « matière organique », « horizon B », « horizon C » |
| `svt/tc_facteurs_edaphiques-tableau/homme.html` | 1 | 2 | 9 | « érosion : le sol part », « désertification » |
| `svt/tc_facteurs_edaphiques-tableau/humus.html` | 1 | 13 | 166 | « S », « Sol », « détritivores », « Matière organique morte » |
| `svt/tc_facteurs_edaphiques-tableau/lombrics.html` | 1 | 7 | 86 | « 2 », « 3 », « 4 », « 5 » |
| `svt/tc_facteurs_edaphiques-tableau/maamora.html` | 1 | 8 | 6 | « s », « sa », « sab », « sable » |
| `svt/tc_facteurs_edaphiques-tableau/profil.html` | 1 | 2 | 4 | « horizon 1 », « horizon 2 » |
| `svt/tc_facteurs_edaphiques-tableau/repartition.html` | 1 | 12 | 56 | « Na⁺ » |
| `svt/tc_facteurs_edaphiques-tableau/triangle.html` | 1 | 11 | 21 | « Limon arg.- », « sableux », « Limon », « Limon fin » |
| `svt/tc_revision-tableau/carte.html` | 1 | 6 | 10 | « − » |
| `svt/tc_revision-tableau/frequence.html` | 1 | 11 | 960 | « 2 », « 3 », « 4 », « 5 » |
| `svt/tc_revision-tableau/histogramme.html` | 1 | 5 | 10 | « V », « IV », « III » |
| `svt/tc_revision-tableau/triangle.html` | 1 | 4 | 8 | « Limon », « sableux », « R1 » |
| `svt/tc_sortie_ecologique-tableau/aire.html` | 1 | 4 | 2 | « 16 », « 15 », « 3 », « 32 » |
| `svt/tc_sortie_ecologique-tableau/bilan.html` | 1 | 16 | 3 | « R », « Ré », « Rép », « Répa » |
| `svt/tc_sortie_ecologique-tableau/daya.html` | 1 | 3 | 3 | « ni », « niveau  », « niveau en été » |
| `svt/tc_sortie_ecologique-tableau/histogramme.html` | 1 | 2 | 13 | « 1 », « 6 » |
| `svt/tc_sortie_ecologique-tableau/parametres.html` | 1 | 2 | 319 | « 3 », « 25 à 50 % » |
| `svt/tc_sortie_ecologique-tableau/releves.html` | 1 | 7 | 596 | « 2 », « 3 », « 5 », « III » |
| `svt/tc_sortie_ecologique-tableau/terrain.html` | 1 | 2 | 2 | « Les traces », « Capturer » |

## Simulations contrôlées sans défaut avant (411)

- `banque/chimie/lire-courbe-x.html`
- `banque/chimie/pka.html`
- `banque/chimie/suivi-temporel.html`
- `banque/electricite/circuits.html`
- `banque/electricite/tau-lecture.html`
- `banque/math_ch1_limites_continuite/asymptotes.html`
- `banque/math_ch1_limites_continuite/continuite.html`
- `banque/math_ch1_limites_continuite/image.html`
- `banque/math_ch1_limites_continuite/reciproque.html`
- `banque/math_ch1_limites_continuite/tvi.html`
- `banque/math_ch2_derivation_etude_fonctions/asymptote-verticale.html`
- `banque/math_ch2_derivation_etude_fonctions/national-constructions.html`
- `banque/math_ch2_derivation_etude_fonctions/taux-accroissement.html`
- `banque/math_ch3_suites_numeriques/distance-limite.html`
- `banque/math_ch3_suites_numeriques/escargot.html`
- `banque/math_ch3_suites_numeriques/heredite-droite.html`
- `banque/math_ch3_suites_numeriques/national-s1.html`
- `banque/math_ch3_suites_numeriques/seuil.html`
- `banque/math_ch4_primitives/pentes.html`
- `banque/math_ch5_fonctions_ln/equation-ln-r.html`
- `banque/math_ch5_fonctions_ln/etude-lnx-sur-x.html`
- `banque/math_ch5_fonctions_ln/national-2019n.html`
- `banque/math_ch5_fonctions_ln/national-2020n.html`
- `banque/math_ch5_fonctions_ln/national-2023n.html`
- `banque/math_ch5_fonctions_ln/pente-un-sur-x.html`
- `banque/math_ch6_nombres_complexes/ensembles.html`
- `banque/math_ch6_nombres_complexes/forme-trigo.html`
- `banque/math_ch6_nombres_complexes/national-2017n.html`
- `banque/math_ch6_nombres_complexes/national-2019.html`
- `banque/math_ch6_nombres_complexes/national-2020n.html`
- `banque/math_ch6_nombres_complexes/national-2021r.html`
- `banque/math_ch6_nombres_complexes/national-2022.html`
- `banque/math_ch6_nombres_complexes/national-2023n.html`
- `banque/math_ch6_nombres_complexes/national-2024r.html`
- `banque/math_ch6_nombres_complexes/national-2025n.html`
- `banque/maths/der-croquis.html`
- `banque/maths/essai.html`
- `banque/maths/lc-asymptote-verticale.html`
- `banque/maths/lc-asymptotes.html`
- `banque/maths/lc-continuite.html`
- `banque/maths/ln-courbes.html`
- `banque/maths/ln-manip.html`
- `banque/maths/sui-escalier.html`
- `banque/phys_ch10_cinetique/chocs-efficaces.html`
- `banque/phys_ch10_cinetique/national-cinetique.html`
- `banque/phys_ch10_cinetique/tangente-glissante.html`
- `banque/phys_ch11_transformations_deux_sens/national-deux-sens.html`
- `banque/phys_ch11_transformations_deux_sens/tau-dilution-nature.html`
- `banque/phys_ch11_transformations_deux_sens/taux-ph-poignee.html`
- `banque/phys_ch12_etat_equilibre/dilution-de-pres.html`
- `banque/phys_ch12_etat_equilibre/qr-vers-k.html`
- `banque/phys_ch13_acides_bases/distribution-curseur.html`
- `banque/phys_ch13_acides_bases/dosage-manipulable.html`
- `banque/phys_ch13_acides_bases/ke-curseur.html`
- `banque/phys_ch1_waves_exemple/echo-espace-temps.html`
- `banque/phys_ch1_waves_exemple/retard-translation.html`
- `banque/phys_ch1_waves_exemple/sens-photo-suivante.html`
- `banque/phys_ch2_ondes_periodiques/national-radio-am.html`
- `banque/phys_ch2_ondes_periodiques/periode-avance-lambda.html`
- `banque/phys_ch2_ondes_periodiques/phase-deux-courbes.html`
- `banque/phys_ch3_ondes_lumineuses/courbe-pente.html`
- `banque/phys_ch4_radioactivite/famille-compteurs.html`
- `banque/phys_ch4_radioactivite/national-desintegrations.html`
- `banque/phys_ch5_energie_nucleaire/conversion-masse-energie.html`
- `banque/phys_ch5_energie_nucleaire/echantillon-energie.html`
- `banque/phys_ch5_energie_nucleaire/national-iode131.html`
- `banque/phys_ch5_energie_nucleaire/piege-el-par-nucleon.html`
- `banque/phys_ch6_dipole_RC/energie-uc.html`
- `banque/phys_ch6_dipole_RC/lecture-tau.html`
- `banque/phys_ch7_dipole_RL/identifier-A-tau.html`
- `banque/phys_ch7_dipole_RL/ub-pente.html`
- `banque/phys_ch8_circuit_RLC/pente-energie.html`
- `banque/phys_ch8_circuit_RLC/phase.html`
- `banque/phys_ch9_transformations_lentes_rapides/equilibrer-demi-equation.html`
- `banque/physique/lumiere.html`
- `banque/physique/nucleaire.html`
- `banque/physique/ondes-aspect.html`
- `banque/physique/ondes-periodiques.html`
- `banque/svt/chromatine-chromosome.html`
- `banque/svt/courbe-adn-cycle.html`
- `banque/svt/gene-proteine-caractere.html`
- `banque/svt/griffith-avery.html`
- `banque/svt/meselson-resultats.html`
- `banque/svt/mutations-types.html`
- `banque/svt_ch1_reactions_responsables_liberation_energie/lire-courbe-exao.html`
- `banque/svt_ch1_reactions_responsables_liberation_energie/national-levures-pg.html`
- `banque/svt_ch2_role_muscle_strie_squelettique/lire-myogramme.html`
- `banque/svt_ch2_role_muscle_strie_squelettique/pourquoi-fusion.html`
- `banque/svt_ch3_notion_information_genetique/meselson-generations.html`
- `banque/svt_ch3_notion_information_genetique/parcours-chromosome.html`
- `banque/svt_ch4_relation_gene_proteine/national-proteines.html`
- `banque/verifier.html`
- `chimie/acides-bases-tableau/base.html`
- `chimie/acides-bases-tableau/bilan.html`
- `chimie/acides-bases-tableau/carte.html`
- `chimie/acides-bases-tableau/dosage.html`
- `chimie/acides-bases-tableau/eau.html`
- `chimie/acides-bases-tableau/figures.html`
- `chimie/acides-bases-tableau/indicateurs.html`
- `chimie/acides-bases-tableau/predominance.html`
- `chimie/acides-bases-tableau/prerequis.html`
- `chimie/cinetique-tableau/bilan.html`
- `chimie/cinetique-tableau/demi-reaction.html`
- `chimie/cinetique-tableau/figures.html`
- `chimie/cinetique-tableau/prerequis.html`
- `chimie/cinetique-tableau/temperature.html`
- `chimie/etat-equilibre-tableau/bilan.html`
- `chimie/etat-equilibre-tableau/carte.html`
- `chimie/etat-equilibre-tableau/conductimetrie.html`
- `chimie/etat-equilibre-tableau/equilibre.html`
- `chimie/etat-equilibre-tableau/facteurs.html`
- `chimie/etat-equilibre-tableau/figures.html`
- `chimie/etat-equilibre-tableau/national.html`
- `chimie/etat-equilibre-tableau/ouverture.html`
- `chimie/etat-equilibre-tableau/prerequis.html`
- `chimie/etat-equilibre-tableau/quotient.html`
- `chimie/etat-equilibre-tableau/rappel.html`
- `chimie/labs/cinetique/index.html`
- `chimie/labs/nucleaire/index.html`
- `chimie/tc_atome-tableau/dimensions.html`
- `chimie/tc_atome-tableau/histoire.html`
- `chimie/tc_atome-tableau/rutherford.html`
- `chimie/tc_atome-tableau/structure.html`
- `chimie/tc_synthese-tableau/bilan.html`
- `chimie/tc_synthese-tableau/ccm.html`
- `chimie/tc_synthese-tableau/constantes.html`
- `chimie/tc_synthese-tableau/montage.html`
- `chimie/tc_synthese-tableau/reflux.html`
- `chimie/tc_synthese-tableau/traitement.html`
- `chimie/transformations-deux-sens-tableau/acides.html`
- `chimie/transformations-deux-sens-tableau/bilan.html`
- `chimie/transformations-deux-sens-tableau/conductimetrie.html`
- `chimie/transformations-deux-sens-tableau/dilution.html`
- `chimie/transformations-deux-sens-tableau/equilibre.html`
- `chimie/transformations-deux-sens-tableau/ph.html`
- `chimie/transformations-deux-sens-tableau/prerequis.html`
- `chimie/transformations-lentes-rapides-tableau/bechers.html`
- `chimie/transformations-lentes-rapides-tableau/bilan.html`
- `chimie/transformations-lentes-rapides-tableau/courbe-reglable.html`
- `chimie/transformations-lentes-rapides-tableau/courbes.html`
- `chimie/transformations-lentes-rapides-tableau/demi-equation.html`
- `chimie/transformations-lentes-rapides-tableau/facteurs.html`
- `chimie/transformations-lentes-rapides-tableau/national-pas-a-pas.html`
- `chimie/transformations-lentes-rapides-tableau/rappels.html`
- `chimie/transformations-lentes-rapides-tableau/transfert.html`
- `maths/derivation-tableau/bilan.html`
- `maths/derivation-tableau/branches.html`
- `maths/derivation-tableau/calculs.html`
- `maths/derivation-tableau/carte.html`
- `maths/derivation-tableau/concavite.html`
- `maths/derivation-tableau/demi-tangentes.html`
- `maths/derivation-tableau/minimum.html`
- `maths/derivation-tableau/miroir.html`
- `maths/derivation-tableau/position.html`
- `maths/derivation-tableau/produit.html`
- `maths/derivation-tableau/rappels.html`
- `maths/derivation-tableau/secante.html`
- `maths/derivation-tableau/symetrie.html`
- `maths/derivation-tableau/trace.html`
- `maths/derivation-tableau/variations.html`
- `maths/limites-continuite-tableau/approche.html`
- `maths/limites-continuite-tableau/bilan.html`
- `maths/limites-continuite-tableau/calculs.html`
- `maths/limites-continuite-tableau/carte.html`
- `maths/limites-continuite-tableau/composee.html`
- `maths/limites-continuite-tableau/enonce_2026N.html`
- `maths/limites-continuite-tableau/etapes.html`
- `maths/limites-continuite-tableau/infini.html`
- `maths/limites-continuite-tableau/lourd.html`
- `maths/limites-continuite-tableau/miroir.html`
- `maths/limites-continuite-tableau/national.html`
- `maths/limites-continuite-tableau/ouverture.html`
- `maths/limites-continuite-tableau/projections.html`
- `maths/limites-continuite-tableau/raccord.html`
- `maths/limites-continuite-tableau/racine.html`
- `maths/limites-continuite-tableau/rappels.html`
- `maths/limites-continuite-tableau/traversee.html`
- `maths/limites-continuite-tableau/usuelles.html`
- `maths/ln-tableau/barres.html`
- `maths/ln-tableau/bilan.html`
- `maths/ln-tableau/calculs.html`
- `maths/ln-tableau/carte.html`
- `maths/ln-tableau/construire.html`
- `maths/ln-tableau/courbe.html`
- `maths/ln-tableau/domaine.html`
- `maths/ln-tableau/etude.html`
- `maths/ln-tableau/inegalite.html`
- `maths/ln-tableau/limites.html`
- `maths/ln-tableau/log.html`
- `maths/ln-tableau/naissance.html`
- `maths/ln-tableau/ouverture.html`
- `maths/ln-tableau/plus-fort.html`
- `maths/ln-tableau/rappels.html`
- `maths/ln-tableau/signe.html`
- `maths/ln-tableau/uprime.html`
- `maths/operations-formes-tableau/alignement.html`
- `maths/operations-formes-tableau/angles.html`
- `maths/operations-formes-tableau/argument.html`
- `maths/operations-formes-tableau/bilan.html`
- `maths/operations-formes-tableau/calculs.html`
- `maths/operations-formes-tableau/carte.html`
- `maths/operations-formes-tableau/conjugue.html`
- `maths/operations-formes-tableau/etapes.html`
- `maths/operations-formes-tableau/module.html`
- `maths/operations-formes-tableau/modules.html`
- `maths/operations-formes-tableau/moivre.html`
- `maths/operations-formes-tableau/nombre-i.html`
- `maths/operations-formes-tableau/ouverture.html`
- `maths/operations-formes-tableau/plan.html`
- `maths/operations-formes-tableau/produit.html`
- `maths/operations-formes-tableau/rappels.html`
- `maths/operations-formes-tableau/trig.html`
- `maths/operations-formes-tableau/vecteur.html`
- `maths/primitives-tableau/bilan.html`
- `maths/primitives-tableau/bulle.html`
- `maths/primitives-tableau/calculs.html`
- `maths/primitives-tableau/carte.html`
- `maths/primitives-tableau/cercle.html`
- `maths/primitives-tableau/etapes.html`
- `maths/primitives-tableau/famille.html`
- `maths/primitives-tableau/intervalle.html`
- `maths/primitives-tableau/marche.html`
- `maths/primitives-tableau/organigramme.html`
- `maths/primitives-tableau/ouverture.html`
- `maths/primitives-tableau/pente.html`
- `maths/primitives-tableau/rappels.html`
- `maths/primitives-tableau/scenes.html`
- `maths/primitives-tableau/tableau.html`
- `maths/primitives-tableau/variations.html`
- `maths/suites-tableau/arbres.html`
- `maths/suites-tableau/axe.html`
- `maths/suites-tableau/bilan.html`
- `maths/suites-tableau/calculs.html`
- `maths/suites-tableau/carte.html`
- `maths/suites-tableau/dominos.html`
- `maths/suites-tableau/escalier.html`
- `maths/suites-tableau/gendarmes.html`
- `maths/suites-tableau/national.html`
- `maths/suites-tableau/nuage.html`
- `maths/suites-tableau/plafond.html`
- `maths/suites-tableau/qn.html`
- `maths/suites-tableau/rappels.html`
- `maths/suites-tableau/somme.html`
- `maths/suites-tableau/vie.html`
- `physics/advanced/electricity/index.html`
- `physics/advanced/mechanics/index.html`
- `physics/advanced/nuclear/index.html`
- `physics/advanced/waves/index.html`
- `physics/ch2/chute-libre/index.html`
- `physics/circuit-rlc-tableau/bilan.html`
- `physics/circuit-rlc-tableau/carte.html`
- `physics/circuit-rlc-tableau/periode.html`
- `physics/dipole-rc-tableau/associations.html`
- `physics/dipole-rc-tableau/bilan.html`
- `physics/dipole-rc-tableau/carte.html`
- `physics/dipole-rc-tableau/continuite.html`
- `physics/dipole-rc-tableau/courbe-charge.html`
- `physics/dipole-rc-tableau/energie.html`
- `physics/dipole-rc-tableau/figures.html`
- `physics/dipole-rc-tableau/intensite.html`
- `physics/dipole-rc-tableau/national-pas-a-pas.html`
- `physics/dipole-rc-tableau/quatre-courbes.html`
- `physics/dipole-rc-tableau/rappels.html`
- `physics/dipole-rc-tableau/tau-rc.html`
- `physics/dipole-rl-tableau/bilan.html`
- `physics/dipole-rl-tableau/droite.html`
- `physics/dipole-rl-tableau/energie-carre.html`
- `physics/dipole-rl-tableau/figures.html`
- `physics/dipole-rl-tableau/influence.html`
- `physics/dipole-rl-tableau/national-pas-a-pas.html`
- `physics/dipole-rl-tableau/rupture.html`
- `physics/dipole-rl-tableau/triangle.html`
- `physics/energie-nucleaire-tableau/balance.html`
- `physics/energie-nucleaire-tableau/bilan.html`
- `physics/energie-nucleaire-tableau/carte.html`
- `physics/energie-nucleaire-tableau/comparaison.html`
- `physics/energie-nucleaire-tableau/diagramme.html`
- `physics/energie-nucleaire-tableau/figures.html`
- `physics/energie-nucleaire-tableau/liaison.html`
- `physics/energie-nucleaire-tableau/national.html`
- `physics/energie-nucleaire-tableau/rappels.html`
- `physics/energie-nucleaire-tableau/reactions.html`
- `physics/labo-3d/rc/index.html`
- `physics/ondes-lumineuses-tableau/bilan.html`
- `physics/ondes-lumineuses-tableau/carte.html`
- `physics/ondes-lumineuses-tableau/national.html`
- `physics/ondes-lumineuses-tableau/spectre.html`
- `physics/ondes-periodiques-tableau/air.html`
- `physics/ondes-periodiques-tableau/bilan.html`
- `physics/ondes-periodiques-tableau/carte.html`
- `physics/ondes-periodiques-tableau/corde.html`
- `physics/ondes-periodiques-tableau/dispersif.html`
- `physics/ondes-periodiques-tableau/frequence.html`
- `physics/ondes-periodiques-tableau/methode-phase.html`
- `physics/ondes-periodiques-tableau/national.html`
- `physics/ondes-periodiques-tableau/rappels.html`
- `physics/ondes-periodiques-tableau/stroboscope.html`
- `physics/ondes-periodiques-tableau/ultrasons.html`
- `physics/ondes-tableau/bilan.html`
- `physics/ondes-tableau/carte.html`
- `physics/ondes-tableau/corde.html`
- `physics/ondes-tableau/micros.html`
- `physics/ondes-tableau/milieux.html`
- `physics/ondes-tableau/rappels.html`
- `physics/ondes-tableau/son.html`
- `physics/ondes-tableau/sonar.html`
- `physics/ondes-tableau/types.html`
- `physics/progressive/index.html`
- `physics/radioactivite-tableau/bilan.html`
- `physics/radioactivite-tableau/courbe.html`
- `physics/radioactivite-tableau/figures.html`
- `physics/radioactivite-tableau/lambda.html`
- `physics/radioactivite-tableau/pourcentages.html`
- `physics/radioactivite-tableau/rappels.html`
- `physics/radioactivite-tableau/segre.html`
- `physics/tc_equilibre_deux_forces-tableau/archimede.html`
- `physics/tc_equilibre_deux_forces-tableau/conditions.html`
- `physics/tc_mouvement_inertie-tableau/forces.html`
- `physics/tc_mouvement_inertie-tableau/inertie.html`
- `physics/tc_mouvement_inertie-tableau/masse.html`
- `physics/tc_mouvement_inertie-tableau/maths.html`
- `physics/tc_mouvement_inertie-tableau/mcu.html`
- `physics/tc_mouvement_inertie-tableau/mru.html`
- `physics/tc_mouvement_inertie-tableau/trajectoire.html`
- `physics/tc_mouvement_inertie-tableau/vecteur.html`
- `physics/tp/rc/index.html`
- `shared/examen/feuille.html`
- `shared/examen/sujets/svt-2016-normale-ex2.html`
- `shared/examen/sujets/svt-2017-rattrapage-ex1-nageurs.html`
- `shared/examen/sujets/svt-2017-rattrapage-ex2.html`
- `shared/examen/sujets/svt-2020-normale-ex3.html`
- `shared/examen/sujets/svt-2024-normale-ex1.html`
- `svt/ch1/labs/muscle-energie/index.html`
- `svt/ch1_consommation_matiere_organique/exercices/filieres-effort/index.html`
- `svt/ch1_consommation_matiere_organique/exercices/ordre-respiration/index.html`
- `svt/ch1_consommation_matiere_organique/exercices/reconnaitre-myogrammes/index.html`
- `svt/ch1_consommation_matiere_organique/glycolyse/index.html`
- `svt/ch1_consommation_matiere_organique/muscle/contraction/index.html`
- `svt/ch2_information_genetique/expression/index.html`
- `svt/notion_information_genetique-tableau/bacteries.html`
- `svt/notion_information_genetique-tableau/bases.html`
- `svt/notion_information_genetique-tableau/bilan.html`
- `svt/notion_information_genetique-tableau/carte.html`
- `svt/notion_information_genetique-tableau/cycle.html`
- `svt/notion_information_genetique-tableau/documents.html`
- `svt/notion_information_genetique-tableau/meselson.html`
- `svt/notion_information_genetique-tableau/mitose.html`
- `svt/notion_information_genetique-tableau/noyau.html`
- `svt/notion_information_genetique-tableau/replication.html`
- `svt/notion_information_genetique-tableau/thymidine.html`
- `svt/notion_information_genetique-tableau/zoom.html`
- `svt/reactions_responsables_liberation_energie-tableau/bilan.html`
- `svt/reactions_responsables_liberation_energie-tableau/carrefour.html`
- `svt/reactions_responsables_liberation_energie-tableau/depart.html`
- `svt/reactions_responsables_liberation_energie-tableau/enonce.html`
- `svt/reactions_responsables_liberation_energie-tableau/exao.html`
- `svt/reactions_responsables_liberation_energie-tableau/glycolyse.html`
- `svt/reactions_responsables_liberation_energie-tableau/mitochondrie.html`
- `svt/reactions_responsables_liberation_energie-tableau/national.html`
- `svt/reactions_responsables_liberation_energie-tableau/rendement.html`
- `svt/reference_consommation_mo-tableau/bilan.html`
- `svt/reference_consommation_mo-tableau/comparer.html`
- `svt/reference_consommation_mo-tableau/equation.html`
- `svt/reference_consommation_mo-tableau/levure.html`
- `svt/reference_consommation_mo-tableau/pate.html`
- `svt/relation_gene_proteine-tableau/bilan.html`
- `svt/relation_gene_proteine-tableau/carte.html`
- `svt/relation_gene_proteine-tableau/documents.html`
- `svt/relation_gene_proteine-tableau/enonce_2020N.html`
- `svt/relation_gene_proteine-tableau/enonce_2022N.html`
- `svt/relation_gene_proteine-tableau/enonce_2024N.html`
- `svt/relation_gene_proteine-tableau/enonce_2025N.html`
- `svt/relation_gene_proteine-tableau/examen.html`
- `svt/relation_gene_proteine-tableau/marquage.html`
- `svt/relation_gene_proteine-tableau/rappels.html`
- `svt/relation_gene_proteine-tableau/schema_bilan.html`
- `svt/role_muscle_strie_squelettique-tableau/atpase.html`
- `svt/role_muscle_strie_squelettique-tableau/bilan.html`
- `svt/role_muscle_strie_squelettique-tableau/calcium.html`
- `svt/role_muscle_strie_squelettique-tableau/carte.html`
- `svt/role_muscle_strie_squelettique-tableau/chaleur.html`
- `svt/role_muscle_strie_squelettique-tableau/consommation.html`
- `svt/role_muscle_strie_squelettique-tableau/cycle.html`
- `svt/role_muscle_strie_squelettique-tableau/exigences.html`
- `svt/role_muscle_strie_squelettique-tableau/inhibiteurs.html`
- `svt/role_muscle_strie_squelettique-tableau/myographe.html`
- `svt/role_muscle_strie_squelettique-tableau/sarcomere.html`
- `svt/role_muscle_strie_squelettique-tableau/sommation.html`
- `svt/role_muscle_strie_squelettique-tableau/structure.html`
- `svt/tc_facteurs_edaphiques-tableau/abri.html`
- `svt/tc_facteurs_edaphiques-tableau/bilan.html`
- `svt/tc_facteurs_edaphiques-tableau/bilan2.html`
- `svt/tc_facteurs_edaphiques-tableau/bocal.html`
- `svt/tc_facteurs_edaphiques-tableau/carte.html`
- `svt/tc_facteurs_edaphiques-tableau/carte2.html`
- `svt/tc_facteurs_edaphiques-tableau/cellulose.html`
- `svt/tc_facteurs_edaphiques-tableau/cle.html`
- `svt/tc_facteurs_edaphiques-tableau/coupe.html`
- `svt/tc_facteurs_edaphiques-tableau/courbes.html`
- `svt/tc_facteurs_edaphiques-tableau/faune.html`
- `svt/tc_facteurs_edaphiques-tableau/humidite.html`
- `svt/tc_facteurs_edaphiques-tableau/permeabilite.html`
- `svt/tc_facteurs_edaphiques-tableau/ph.html`
- `svt/tc_facteurs_edaphiques-tableau/structures.html`
- `svt/tc_facteurs_edaphiques-tableau/vers.html`
- `svt/tc_revision-tableau/permeabilite.html`
- `svt/tc_sortie_ecologique-tableau/croix.html`
- `svt/tc_sortie_ecologique-tableau/faune.html`
- `svt/tc_sortie_ecologique-tableau/milieu.html`
- `svt/tc_sortie_ecologique-tableau/strates.html`
- `svt/tc_sortie_ecologique-tableau/transect.html`
