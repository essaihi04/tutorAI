/* Écrit par maths_build/derivation_etude_fonctions/build.py depuis les p*.py du cours math_ch2_derivation_etude_fonctions : ne pas modifier à la main.
 * EXCEPTION (18 novembre 2026, 2ᵉ passe) : les vues aux_g et aux_f (fonction auxiliaire jouée pas à pas) sont ajoutées à la main ;
 * à reporter dans les sources du build (le build n'est pas dans le dépôt).
 * EXCEPTION (13 décembre 2026) : les vues n18_* (national 2018 N, problème, partie II) sont ajoutées à la main, même règle. */
window.CALCULS = {
 "carte": {
  "titre": "Cinq questions sur une courbe",
  "lignes": [
   {
    "t": "Une courbe (C_f) : que veut-on savoir ?",
    "c": "jaune",
    "m": "courbe",
    "taille": 20,
    "inter": 44
   },
   {
    "t": "① Où penche-t-elle ?  →  la tangente : limite du taux, f′(x_0)",
    "c": "cyan",
    "m": "tangente",
    "r": [
     "q_tangente",
     "la tangente"
    ]
   },
   {
    "t": "② Monte-t-elle ?  →  le signe de f′",
    "c": "cyan",
    "m": "variations",
    "r": [
     "q_variations",
     "le signe de f′"
    ]
   },
   {
    "t": "③ De quel côté est-elle creuse ?  →  le signe de f″",
    "c": "cyan",
    "m": "concavite",
    "r": [
     "q_concavite",
     "le signe de f″"
    ]
   },
   {
    "t": "④ Où part-elle au bout ?  →  les limites : branches infinies",
    "c": "cyan",
    "m": "branches",
    "r": [
     "q_branches",
     "les branches infinies"
    ]
   },
   {
    "t": "⑤ Se répète-t-elle ?  →  axe ou centre de symétrie",
    "c": "cyan",
    "m": "symetrie",
    "r": [
     "q_symetrie",
     "la symétrie"
    ]
   },
   {
    "t": "Tout finit dans le tracé : 8 à 11 points sur 20 au national",
    "c": "orange",
    "m": "trace",
    "inter": 30
   }
  ]
 },
 "bases": {
  "titre": "Trois gestes à avoir en main",
  "lignes": [
   {
    "t": "① (3x² − 5x)′ = 3 × 2x − 5 = 6x − 5",
    "c": "cyan",
    "m": "deriver",
    "r": [
     "deriver",
     "dériver un polynôme"
    ]
   },
   {
    "t": "② signe de (x − 1)(x + 1) :",
    "c": "cyan",
    "m": "signe_titre"
   },
   {
    "t": "",
    "tab": {
     "cols": [
      "−∞",
      "−1",
      "1",
      "+∞"
     ],
     "rows": [
      {
       "nom": "x + 1",
       "cells": [
        [
         0.5,
         "−"
        ],
        [
         1,
         "0"
        ],
        [
         1.5,
         "+"
        ],
        [
         2.5,
         "+"
        ]
       ]
      },
      {
       "nom": "x − 1",
       "cells": [
        [
         0.5,
         "−"
        ],
        [
         1.5,
         "−"
        ],
        [
         2,
         "0"
        ],
        [
         2.5,
         "+"
        ]
       ]
      },
      {
       "nom": "produit",
       "cells": [
        [
         0.5,
         "+",
         "vert"
        ],
        [
         1,
         "0"
        ],
        [
         1.5,
         "−",
         "rouge"
        ],
        [
         2,
         "0"
        ],
        [
         2.5,
         "+",
         "vert"
        ]
       ],
       "m": "signe",
       "r": [
        "signe",
        "le signe du produit"
       ]
      }
     ],
     "w": 520,
     "nomW": 96
    }
   },
   {
    "t": "③ lim 1/x = +∞ quand x → 0⁺   (1 > 0 et x → 0⁺)",
    "c": "cyan",
    "m": "limite",
    "r": [
     "limite",
     "une limite à droite"
    ]
   }
  ]
 },
 "nd4": {
  "titre": "Montrer que f est dérivable en un point",
  "lignes": [
   {
    "t": "f(x) = x² en 1 :   f(1) = 1",
    "c": "jaune",
    "m": "f_x0",
    "r": [
     "f_x0",
     "f(x₀) calculé à part"
    ]
   },
   {
    "t": "lim_{x→1} (x² − 1)/(x − 1)  :  forme « 0/0 »",
    "c": "cyan",
    "m": "forme",
    "r": [
     "forme",
     "la forme indéterminée nommée"
    ]
   },
   {
    "t": "= lim_{x→1} (x − 1)(x + 1)/(x − 1) = lim_{x→1} (x + 1) = 2 ∈ ℝ",
    "c": "cyan",
    "m": "factorise"
   },
   {
    "t": "donc f est dérivable en 1 et f′(1) = 2",
    "c": "vert",
    "m": "conclusion1",
    "cadre": "vert",
    "inter": 44
   },
   {
    "t": "g(x) = √(x + 1) en 3 :   g(3) = 2",
    "c": "jaune",
    "m": "g_x0"
   },
   {
    "t": "lim_{x→3} (√(x + 1) − 2)/(x − 3) = lim (x + 1 − 4)/((x − 3)(√(x + 1) + 2))",
    "c": "cyan",
    "m": "conjugue",
    "taille": 17,
    "r": [
     "conjugue",
     "le conjugué, en haut et en bas"
    ]
   },
   {
    "t": "= lim_{x→3} 1/(√(x + 1) + 2) = 1/4 ∈ ℝ :  g est dérivable en 3, g′(3) = 1/4",
    "c": "vert",
    "m": "conclusion2",
    "taille": 17
   }
  ]
 },
 "tg2": {
  "titre": "Écrire la tangente en 2 à la courbe de x + 1/x",
  "lignes": [
   {
    "t": "f(x) = x + 1/x,  x_0 = 2",
    "c": "jaune",
    "m": "enonce"
   },
   {
    "t": "f(2) = 2 + 1/2 = 5/2",
    "c": "cyan",
    "m": "f2",
    "r": [
     "f2",
     "f(x₀)"
    ]
   },
   {
    "t": "f′(x) = 1 − 1/x²,  f′(2) = 1 − 1/4 = 3/4",
    "c": "cyan",
    "m": "fp2",
    "r": [
     "fp2",
     "f′(x₀)"
    ]
   },
   {
    "t": "(T) : y = f′(2)(x − 2) + f(2)",
    "c": "blanc",
    "m": "formule"
   },
   {
    "t": "y = (3/4)(x − 2) + 5/2 = (3/4)x − 3/2 + 5/2",
    "c": "blanc",
    "m": "remplace"
   },
   {
    "t": "(T) : y = (3/4)x + 1",
    "c": "vert",
    "m": "resultat",
    "cadre": "vert",
    "r": [
     "resultat",
     "l’équation de la tangente"
    ]
   }
  ]
 },
 "dt6": {
  "titre": "Deux morceaux, deux côtés (type national 2021)",
  "lignes": [
   {
    "t": "f(x) = x√x − 2x si x > 0 ;  f(x) = x³ + 3x si x ≤ 0 ;  f(0) = 0",
    "c": "jaune",
    "m": "enonce",
    "taille": 17
   },
   {
    "t": "à droite : lim_{x→0⁺} (x√x − 2x)/x = lim_{x→0⁺} (√x − 2) = −2 ∈ ℝ",
    "c": "cyan",
    "m": "droite",
    "taille": 17,
    "r": [
     "droite",
     "à droite : la ligne x > 0"
    ]
   },
   {
    "t": "f est dérivable à droite en 0, f_d′(0) = −2 : demi-tangente à droite de pente −2",
    "c": "blanc",
    "m": "phrase_droite",
    "taille": 16
   },
   {
    "t": "à gauche : lim_{x→0⁻} (x³ + 3x)/x = lim_{x→0⁻} (x² + 3) = 3 ∈ ℝ",
    "c": "cyan",
    "m": "gauche",
    "taille": 17,
    "r": [
     "gauche",
     "à gauche : la ligne x ≤ 0"
    ]
   },
   {
    "t": "f est dérivable à gauche en 0, f_g′(0) = 3 : demi-tangente à gauche de pente 3",
    "c": "blanc",
    "m": "phrase_gauche",
    "taille": 16
   },
   {
    "t": "f_d′(0) ≠ f_g′(0) : f n'est pas dérivable en 0 ; O est un point anguleux",
    "c": "vert",
    "m": "conclusion",
    "taille": 17,
    "cadre": "vert"
   }
  ]
 },
 "dv1": {
  "titre": "Le tableau des dérivées",
  "lignes": [
   {
    "t": "f(x)            f′(x)",
    "c": "jaune",
    "m": "entete",
    "taille": 20,
    "inter": 36
   },
   {
    "t": "k (constante)   →   0",
    "c": "cyan",
    "m": "constante"
   },
   {
    "t": "x   →   1",
    "c": "cyan",
    "m": "x"
   },
   {
    "t": "xⁿ   →   n·xⁿ⁻¹",
    "c": "cyan",
    "m": "puissance",
    "cadre": "cyan",
    "r": [
     "puissance",
     "xⁿ → n·xⁿ⁻¹"
    ]
   },
   {
    "t": "1/x   →   −1/x²",
    "c": "cyan",
    "m": "inverse",
    "r": [
     "inverse",
     "1/x → −1/x²"
    ]
   },
   {
    "t": "√x   →   1/(2√x)   (x > 0)",
    "c": "cyan",
    "m": "racine"
   },
   {
    "t": "(u + v)′ = u′ + v′ ;   (k·u)′ = k·u′",
    "c": "orange",
    "m": "somme"
   }
  ]
 },
 "dv2": {
  "titre": "Produit et quotient",
  "lignes": [
   {
    "t": "(u·v)′ = u′v + uv′",
    "c": "cyan",
    "m": "produit",
    "cadre": "cyan",
    "r": [
     "produit",
     "le produit"
    ]
   },
   {
    "t": "(u/v)′ = (u′v − uv′) / v²",
    "c": "cyan",
    "m": "quotient",
    "cadre": "cyan",
    "r": [
     "quotient",
     "le quotient : un moins"
    ]
   },
   {
    "t": "f(x) = (2x + 1)/(x − 3) :  u = 2x + 1, u′ = 2 ;  v = x − 3, v′ = 1",
    "c": "blanc",
    "m": "uv",
    "taille": 17
   },
   {
    "t": "f′(x) = (2(x − 3) − (2x + 1) × 1) / (x − 3)²",
    "c": "blanc",
    "m": "remplace",
    "taille": 18,
    "r": [
     "parentheses",
     "une parenthèse autour de chaque produit"
    ]
   },
   {
    "t": "= (2x − 6 − 2x − 1) / (x − 3)² = −7/(x − 3)²",
    "c": "vert",
    "m": "resultat",
    "cadre": "vert"
   },
   {
    "t": "le dénominateur reste factorisé : on ne développe pas (x − 3)²",
    "c": "orange",
    "m": "piege",
    "taille": 16
   }
  ]
 },
 "dv3": {
  "titre": "La puissance d'une expression",
  "lignes": [
   {
    "t": "f(x) = (x² − 2x + 3)³",
    "c": "jaune",
    "m": "enonce",
    "taille": 21
   },
   {
    "t": "u = x² − 2x + 3",
    "c": "cyan",
    "m": "u",
    "cadre": "cyan",
    "r": [
     "u",
     "on nomme u"
    ]
   },
   {
    "t": "u′ = 2x − 2",
    "c": "cyan",
    "m": "u_prime",
    "dx": 40,
    "r": [
     "u_prime",
     "u′ dans la marge"
    ]
   },
   {
    "t": "(uⁿ)′ = n · u′ · uⁿ⁻¹",
    "c": "orange",
    "m": "gabarit",
    "cadre": "orange"
   },
   {
    "t": "f′(x) = 3 · (2x − 2) · (x² − 2x + 3)²",
    "c": "vert",
    "m": "rempli",
    "r": [
     "rempli",
     "les trois cases remplies"
    ]
   },
   {
    "t": "(u³)′ = 3u²  : u′ oublié",
    "c": "rouge",
    "m": "faux",
    "barre": true,
    "taille": 17
   }
  ]
 },
 "dv4": {
  "titre": "La racine d'une expression",
  "lignes": [
   {
    "t": "(√u)′ = u′ / (2√u)",
    "c": "orange",
    "m": "gabarit",
    "cadre": "orange",
    "r": [
     "gabarit",
     "u′ en haut"
    ]
   },
   {
    "t": "f(x) = √(x² + 1)",
    "c": "jaune",
    "m": "enonce"
   },
   {
    "t": "u = x² + 1 ;  u′ = 2x",
    "c": "cyan",
    "m": "u"
   },
   {
    "t": "f′(x) = 2x / (2√(x² + 1)) = x / √(x² + 1)",
    "c": "vert",
    "m": "resultat",
    "cadre": "vert"
   },
   {
    "t": "(√u)′ = 1/(2√u)  : u′ oublié",
    "c": "rouge",
    "m": "faux",
    "barre": true,
    "taille": 17
   }
  ]
 },
 "dv5": {
  "titre": "La racine n-ième et la composée",
  "lignes": [
   {
    "t": "(ⁿ√u)′ = u′ / (n · (ⁿ√u)ⁿ⁻¹)   (u > 0)",
    "c": "orange",
    "m": "gabarit",
    "cadre": "orange",
    "r": [
     "gabarit",
     "la racine n-ième"
    ]
   },
   {
    "t": "(³√x)′ = 1 / (3 (³√x)²)   (x > 0)",
    "c": "cyan",
    "m": "exemple",
    "r": [
     "exemple",
     "n = 3, u = x"
    ]
   },
   {
    "t": "(f∘g)′(x) = g′(x) · f′(g(x))",
    "c": "cyan",
    "m": "composee",
    "cadre": "cyan"
   },
   {
    "t": "au programme, rare au national récent",
    "c": "faible",
    "m": "remarque",
    "taille": 16
   }
  ]
 },
 "dv6": {
  "titre": "Montrer que f′(x) = (3x + 2)/(2√(x + 1))",
  "lignes": [
   {
    "t": "f est dérivable sur ]−1 ; +∞[ et pour tout x de ]−1 ; +∞[ :",
    "c": "jaune",
    "m": "derivable",
    "taille": 18,
    "r": [
     "derivable",
     "la première ligne"
    ]
   },
   {
    "t": "f′(x) = 1 × √(x + 1) + x × 1/(2√(x + 1))",
    "c": "cyan",
    "m": "produit",
    "taille": 18
   },
   {
    "t": "= (2(x + 1) + x) / (2√(x + 1))",
    "c": "cyan",
    "m": "meme_denominateur",
    "r": [
     "meme_denominateur",
     "même dénominateur"
    ]
   },
   {
    "t": "= (3x + 2) / (2√(x + 1))",
    "c": "vert",
    "m": "forme",
    "cadre": "vert",
    "r": [
     "forme",
     "la forme de l’énoncé"
    ]
   }
  ]
 },
 "va3": {
  "titre": "Factoriser pour lire le signe",
  "lignes": [
   {
    "t": "f(x) = x³ − 3x ;  f est dérivable sur ℝ",
    "c": "jaune",
    "m": "derivable"
   },
   {
    "t": "f′(x) = 3x² − 3 = 3(x² − 1) = 3(x − 1)(x + 1)",
    "c": "cyan",
    "m": "factorise",
    "r": [
     "factorise",
     "f′ factorisée"
    ]
   },
   {
    "t": "3 > 0, donc le signe de f′(x) est le signe de (x − 1)(x + 1)",
    "c": "vert",
    "m": "phrase",
    "cadre": "vert",
    "taille": 18,
    "r": [
     "phrase",
     "la phrase du signe"
    ]
   },
   {
    "t": "",
    "tab": {
     "cols": [
      "−∞",
      "−1",
      "1",
      "+∞"
     ],
     "rows": [
      {
       "nom": "x + 1",
       "cells": [
        [
         0.5,
         "−"
        ],
        [
         1,
         "0"
        ],
        [
         1.5,
         "+"
        ],
        [
         2.5,
         "+"
        ]
       ]
      },
      {
       "nom": "x − 1",
       "cells": [
        [
         0.5,
         "−"
        ],
        [
         1.5,
         "−"
        ],
        [
         2,
         "0"
        ],
        [
         2.5,
         "+"
        ]
       ]
      },
      {
       "nom": "f'(x)",
       "cells": [
        [
         0.5,
         "+",
         "vert"
        ],
        [
         1,
         "0"
        ],
        [
         1.5,
         "−",
         "rouge"
        ],
        [
         2,
         "0"
        ],
        [
         2.5,
         "+",
         "vert"
        ]
       ],
       "m": "signe"
      }
     ],
     "w": 520,
     "nomW": 96
    }
   }
  ]
 },
 "va5": {
  "titre": "x + 1/x : la double barre",
  "lignes": [
   {
    "t": "f′(x) = 1 − 1/x² = (x² − 1)/x² = (x − 1)(x + 1)/x²",
    "c": "cyan",
    "m": "derivee",
    "taille": 18
   },
   {
    "t": "x² > 0 : le signe de f′(x) est le signe de (x − 1)(x + 1)",
    "c": "vert",
    "m": "phrase",
    "taille": 18
   },
   {
    "t": "",
    "tab": {
     "cols": [
      "−∞",
      "−1",
      "0",
      "1",
      "+∞"
     ],
     "rows": [
      {
       "nom": "x − 1",
       "cells": [
        [
         0.5,
         "−"
        ],
        [
         1.5,
         "−"
        ],
        [
         2.5,
         "−"
        ],
        [
         3,
         "0"
        ],
        [
         3.5,
         "+"
        ]
       ]
      },
      {
       "nom": "x + 1",
       "cells": [
        [
         0.5,
         "−"
        ],
        [
         1,
         "0"
        ],
        [
         1.5,
         "+"
        ],
        [
         2.5,
         "+"
        ],
        [
         3.5,
         "+"
        ]
       ]
      },
      {
       "nom": "f'(x)",
       "cells": [
        [
         0.5,
         "+",
         "vert"
        ],
        [
         1,
         "0"
        ],
        [
         1.5,
         "−",
         "rouge"
        ],
        [
         2.5,
         "−",
         "rouge"
        ],
        [
         3,
         "0"
        ],
        [
         3.5,
         "+",
         "vert"
        ]
       ],
       "m": "ligne_signe",
       "r": [
        "ligne_signe",
        "le signe de f′(x)"
       ]
      },
      {
       "nom": "f(x)",
       "var": [
        [
         0,
         "−∞",
         "b"
        ],
        [
         1,
         "−2",
         "h"
        ],
        [
         2,
         "−∞",
         "b"
        ],
        [
         2,
         "+∞",
         "h",
         true
        ],
        [
         3,
         "2",
         "b"
        ],
        [
         4,
         "+∞",
         "h"
        ]
       ],
       "m": "ligne_fleches",
       "r": [
        "ligne_fleches",
        "les flèches et les limites"
       ]
      }
     ],
     "w": 640,
     "nomW": 96,
     "barres": [
      2
     ],
     "r": [
      "tableau",
      "le tableau de variations de x + 1/x"
     ]
    }
   }
  ]
 },
 "va6": {
  "titre": "Du tableau à l'inégalité",
  "lignes": [
   {
    "t": "",
    "tab": {
     "cols": [
      "0",
      "1",
      "+∞"
     ],
     "rows": [
      {
       "nom": "f'(x)",
       "cells": [
        [
         0.5,
         "−",
         "rouge"
        ],
        [
         1,
         "0"
        ],
        [
         1.5,
         "+",
         "vert"
        ]
       ]
      },
      {
       "nom": "f(x)",
       "var": [
        [
         0,
         "+∞",
         "h"
        ],
        [
         1,
         "2",
         "b"
        ],
        [
         2,
         "+∞",
         "h"
        ]
       ],
       "m": "tableau"
      }
     ],
     "w": 420,
     "nomW": 96,
     "barres": [
      0
     ]
    }
   },
   {
    "t": "sur ]0 ; +∞[, f admet un minimum : f(1) = 2",
    "c": "cyan",
    "m": "minimum",
    "r": [
     "minimum",
     "le minimum lu dans le tableau"
    ]
   },
   {
    "t": "donc pour tout x > 0 :  f(x) ≥ 2",
    "c": "cyan",
    "m": "inegalite"
   },
   {
    "t": "c’est-à-dire  x + 1/x ≥ 2",
    "c": "vert",
    "m": "conclusion",
    "cadre": "vert"
   }
  ]
 },
 "va7": {
  "titre": "Le signe vient de la partie I",
  "lignes": [
   {
    "t": "Partie I : g admet un minimum g(1) = 1 > 0",
    "c": "jaune",
    "m": "partie1"
   },
   {
    "t": "donc pour tout x > 0 :  g(x) ≥ 1 > 0",
    "c": "cyan",
    "m": "signe_g",
    "r": [
     "signe_g",
     "le signe de g"
    ]
   },
   {
    "t": "Partie II : on a montré  f′(x) = g(x)/x²",
    "c": "jaune",
    "m": "partie2"
   },
   {
    "t": "x² > 0, donc le signe de f′(x) est le signe de g(x)",
    "c": "cyan",
    "m": "lien",
    "r": [
     "lien",
     "le lien entre f′ et g"
    ]
   },
   {
    "t": "g(x) > 0, donc f′(x) > 0 : f est strictement croissante sur ]0 ; +∞[",
    "c": "vert",
    "m": "conclusion",
    "cadre": "vert",
    "taille": 17
   }
  ]
 },
 "bi7": {
  "titre": "Montrer que (D) : y = x − 1 est asymptote",
  "lignes": [
   {
    "t": "f(x) = (x² − 2x + 2)/(x − 1) = x − 1 + 1/(x − 1)   (x ≠ 1)",
    "c": "jaune",
    "m": "enonce",
    "taille": 17
   },
   {
    "t": "f(x) − (x − 1) = 1/(x − 1)",
    "c": "cyan",
    "m": "difference",
    "r": [
     "difference",
     "on retire la droite"
    ]
   },
   {
    "t": "lim_{x→+∞} [f(x) − (x − 1)] = lim_{x→+∞} 1/(x − 1) = 0",
    "c": "cyan",
    "m": "limite"
   },
   {
    "t": "donc la droite (D) : y = x − 1 est une asymptote oblique à (C_f) au voisinage de +∞",
    "c": "vert",
    "m": "conclusion",
    "cadre": "vert",
    "taille": 16
   },
   {
    "t": "on ne refait pas tout l'arbre : une seule limite",
    "c": "orange",
    "m": "remarque",
    "taille": 16
   }
  ]
 },
 "sy4": {
  "titre": "Ω(2 ; 1) est un centre de symétrie de (C_f)",
  "lignes": [
   {
    "t": "f(x) = (x + 1)/(x − 2),  D_f = ℝ∖{2}",
    "c": "jaune",
    "m": "enonce"
   },
   {
    "t": "① x ≠ 2  ⟹  4 − x ≠ 2,  donc (4 − x) ∈ D_f",
    "c": "cyan",
    "m": "domaine",
    "r": [
     "domaine",
     "la première ligne : le domaine"
    ]
   },
   {
    "t": "② f(4 − x) + f(x) = (5 − x)/(2 − x) + (x + 1)/(x − 2)",
    "c": "cyan",
    "m": "somme",
    "taille": 18
   },
   {
    "t": "= (x − 5)/(x − 2) + (x + 1)/(x − 2) = (2x − 4)/(x − 2) = 2 = 2 × 1",
    "c": "cyan",
    "m": "calcul",
    "taille": 18
   },
   {
    "t": "donc Ω(2 ; 1) est un centre de symétrie de (C_f)",
    "c": "vert",
    "m": "conclusion",
    "cadre": "vert"
   },
   {
    "t": "parité : a = 0 :  paire f(−x) = f(x) ;  impaire f(−x) = −f(x)",
    "c": "orange",
    "m": "parite",
    "taille": 16
   }
  ]
 },
 "rec5": {
  "titre": "Calculer (f⁻¹)′(2) pour f(x) = x³ + x",
  "lignes": [
   {
    "t": "① f(1) = 1 + 1 = 2,  donc f⁻¹(2) = 1",
    "c": "cyan",
    "m": "antecedent",
    "r": [
     "antecedent",
     "l’antécédent"
    ]
   },
   {
    "t": "② f est dérivable en 1 :  f′(x) = 3x² + 1,  f′(1) = 4 ≠ 0",
    "c": "cyan",
    "m": "condition",
    "r": [
     "condition",
     "f′(x₀) ≠ 0"
    ]
   },
   {
    "t": "③ donc f⁻¹ est dérivable en 2 et",
    "c": "cyan",
    "m": "conclusion"
   },
   {
    "t": "(f⁻¹)′(2) = 1/f′(1) = 1/4",
    "c": "vert",
    "m": "formule",
    "cadre": "vert",
    "taille": 22
   }
  ]
 },
 "ec1": {
  "titre": "L'ordre d'un problème d'analyse",
  "lignes": [
   {
    "t": "1. domaine, limites aux bornes",
    "c": "cyan",
    "m": "limites"
   },
   {
    "t": "2. branches infinies : asymptotes, branches paraboliques",
    "c": "cyan",
    "m": "branches"
   },
   {
    "t": "3. dérivabilité en un point ; « montrer que f′(x) = … »",
    "c": "cyan",
    "m": "derivee"
   },
   {
    "t": "4. signe de f′ et tableau de variations",
    "c": "cyan",
    "m": "variations",
    "r": [
     "variations",
     "le tableau de variations"
    ]
   },
   {
    "t": "5. concavité, point d'inflexion  ·  position relative",
    "c": "cyan",
    "m": "concavite"
   },
   {
    "t": "6. tracé de (C_f)  ·  7. fonction réciproque",
    "c": "cyan",
    "m": "trace"
   },
   {
    "t": "une question, un cas type, une phrase",
    "c": "orange",
    "m": "regle",
    "inter": 30
   }
  ]
 },
 "ec2": {
  "titre": "Lire la forme demandée",
  "lignes": [
   {
    "t": "« vérifier que f(x) = x − 1 + 1/(x − 1) »",
    "c": "jaune",
    "m": "verifier"
   },
   {
    "t": "on part de x − 1 + 1/(x − 1) = ((x − 1)² + 1)/(x − 1) = (x² − 2x + 2)/(x − 1) = f(x)",
    "c": "cyan",
    "m": "un_membre",
    "taille": 16,
    "r": [
     "un_membre",
     "partir d’un seul membre"
    ]
   },
   {
    "t": "cette écriture sert ensuite : f(x) − (x − 1) = 1/(x − 1) → 0",
    "c": "vert",
    "m": "sert",
    "taille": 17
   },
   {
    "t": "question bloquée : on utilise le résultat donné et on continue",
    "c": "orange",
    "m": "bloque",
    "taille": 17,
    "r": [
     "bloque",
     "utiliser le résultat donné"
    ]
   }
  ]
 },
 "ec4": {
  "titre": "Une solution unique, lue dans le tableau",
  "lignes": [
   {
    "t": "f(x) = x³ + x − 1 sur [0 ; 1] :",
    "c": "jaune",
    "m": "enonce"
   },
   {
    "t": "f est continue sur [0 ; 1]",
    "c": "cyan",
    "m": "continue"
   },
   {
    "t": "f′(x) = 3x² + 1 > 0 : f est strictement croissante sur [0 ; 1]",
    "c": "cyan",
    "m": "monotone",
    "r": [
     "monotone",
     "strictement monotone"
    ]
   },
   {
    "t": "f(0) = −1 et f(1) = 1 : f(0) × f(1) < 0",
    "c": "cyan",
    "m": "signes"
   },
   {
    "t": "donc f(x) = 0 admet une solution unique α dans ]0 ; 1[",
    "c": "vert",
    "m": "conclusion",
    "cadre": "vert",
    "taille": 18
   }
  ]
 },
 "aux_g": {
  "titre": "Partie I : le signe de g, lu dans son tableau",
  "lignes": [
   {
    "t": "g(x) = 2x³ − 3x² + 2   sur ]0 ; +∞[",
    "c": "jaune",
    "m": "enonce",
    "r": [
     "enonce",
     "la fonction g"
    ]
   },
   {
    "t": "g′(x) = 6x² − 6x = 6x(x − 1)",
    "c": "cyan",
    "m": "derivee",
    "r": [
     "derivee",
     "la dérivée g′(x) factorisée"
    ]
   },
   {
    "t": "x > 0 : 6x > 0, donc g′(x) a le signe de x − 1",
    "c": "cyan",
    "m": "phrase",
    "r": [
     "phrase",
     "le signe de g′(x) est le signe de x − 1"
    ]
   },
   {
    "t": "",
    "tab": {
     "w": 560,
     "m0": "ligne_x",
     "cols": [
      "0",
      "1",
      "+∞"
     ],
     "rows": [
      {
       "nom": "g′(x)",
       "cells": [
        [
         0.5,
         "−",
         "rouge"
        ],
        [
         1,
         "0",
         "jaune"
        ],
        [
         1.5,
         "+",
         "vert"
        ]
       ],
       "m": "ligne_signe",
       "r": [
        "ligne_signe",
        "la ligne de g′(x) : −, 0, +"
       ]
      },
      {
       "nom": "g(x)",
       "var": [
        [
         0,
         "2",
         "h"
        ],
        [
         1,
         "g(1)",
         "b"
        ],
        [
         2,
         "+∞",
         "h"
        ]
       ],
       "m": "ligne_fleches",
       "r": [
        "ligne_g",
        "la ligne de g(x) : décroissante puis croissante"
       ]
      }
     ],
     "r": [
      "tableau_g",
      "le tableau de variations de g"
     ]
    }
   },
   {
    "t": "g(1) = 2 − 3 + 2 = 1",
    "c": "jaune",
    "m": "valeur_min",
    "r": [
     "valeur_min",
     "g(1) = 1, le minimum"
    ]
   },
   {
    "t": "g(1) = 1 est le minimum de g : pour tout x > 0, g(x) ≥ 1 > 0",
    "c": "vert",
    "cadre": "vert",
    "m": "conclusion_g",
    "taille": 18,
    "r": [
     "conclusion_g",
     "g(x) > 0 sur ]0 ; +∞["
    ]
   }
  ]
 },
 "aux_f": {
  "titre": "Partie II : f′(x) avec g(x), puis le tableau de f",
  "lignes": [
   {
    "t": "f(x) = x² − 3x − ⟦2|x⟧   sur ]0 ; +∞[",
    "c": "jaune",
    "m": "enonce",
    "inter": 46,
    "r": [
     "enonce",
     "la fonction f"
    ]
   },
   {
    "t": "f est dérivable sur ]0 ; +∞[ :  f′(x) = 2x − 3 + ⟦2|x²⟧",
    "c": "cyan",
    "m": "derivee",
    "inter": 48,
    "r": [
     "derivee",
     "f′(x) = 2x − 3 + 2/x²"
    ]
   },
   {
    "t": "f′(x) = ⟦2x³ − 3x² + 2|x²⟧ = ⟦g(x)|x²⟧",
    "c": "vert",
    "m": "forme",
    "inter": 42,
    "r": [
     "forme",
     "f′(x) = g(x)/x²"
    ]
   },
   {
    "t": "x² > 0 : f′(x) a le signe de g(x), et g(x) > 0 (partie I)",
    "c": "cyan",
    "m": "lien",
    "taille": 18,
    "r": [
     "lien",
     "le signe de f′(x) est le signe de g(x)"
    ]
   },
   {
    "t": "",
    "tab": {
     "w": 480,
     "m0": "ligne_x_f",
     "cols": [
      "0",
      "+∞"
     ],
     "rows": [
      {
       "nom": "f′(x)",
       "cells": [
        [
         0.5,
         "+",
         "vert"
        ]
       ],
       "m": "ligne_signe_f",
       "r": [
        "ligne_signe_f",
        "la ligne de f′(x) : +"
       ]
      },
      {
       "nom": "f(x)",
       "var": [
        [
         0,
         "−∞",
         "b"
        ],
        [
         1,
         "+∞",
         "h"
        ]
       ],
       "m": "ligne_fleches_f",
       "r": [
        "ligne_f",
        "la ligne de f(x) : de −∞ à +∞"
       ]
      }
     ],
     "r": [
      "tableau_f",
      "le tableau de variations de f"
     ]
    }
   },
   {
    "t": "f est strictement croissante sur ]0 ; +∞[",
    "c": "vert",
    "cadre": "vert",
    "m": "conclusion_f",
    "r": [
     "conclusion_f",
     "f strictement croissante"
    ]
   }
  ]
 },
 "n18_1b": {
  "titre": "National 2018 N, II-1-b : l’asymptote y = x",
  "lignes": [
   {
    "t": "II-1-b :  f(x) = (x² − x)e^{−x} + x",
    "c": "jaune",
    "m": "enonce",
    "r": [
     "enonce",
     "la fonction f du sujet"
    ]
   },
   {
    "t": "f(x) − x = (x² − x)e^{−x}",
    "c": "cyan",
    "m": "difference",
    "r": [
     "difference",
     "l’écart entre (C) et (D)"
    ]
   },
   {
    "t": "lim_{x→+∞} (f(x) − x) = 0   (calcul admis : chapitre de l’exponentielle)",
    "c": "cyan",
    "m": "limite",
    "taille": 18,
    "r": [
     "limite",
     "la limite de l’écart : 0"
    ]
   },
   {
    "t": "donc (D) : y = x est asymptote à (C) au voisinage de +∞",
    "c": "vert",
    "cadre": "vert",
    "m": "conclusion",
    "r": [
     "conclusion",
     "l’asymptote y = x"
    ]
   }
  ]
 },
 "n18_1d": {
  "titre": "National 2018 N, II-1-d : la branche parabolique en −∞",
  "lignes": [
   {
    "t": "II-1-c :  lim_{x→−∞} f(x) = +∞   (admis)",
    "c": "jaune",
    "m": "limite_f",
    "r": [
     "limite_f",
     "la limite de f en −∞"
    ]
   },
   {
    "t": "II-1-d :  lim_{x→−∞} f(x)/x = −∞   (calcul admis : chapitre de l’exponentielle)",
    "c": "cyan",
    "m": "limite_rapport",
    "taille": 18,
    "r": [
     "limite_rapport",
     "la limite de f(x)/x"
    ]
   },
   {
    "t": "f(x)/x → ∞ : la courbe monte plus vite que toute droite",
    "c": "cyan",
    "m": "lecture"
   },
   {
    "t": "donc (C) : branche parabolique de direction l’axe des ordonnées au voisinage de −∞",
    "c": "vert",
    "cadre": "vert",
    "taille": 17,
    "m": "conclusion",
    "r": [
     "conclusion",
     "la branche parabolique de direction (Oy)"
    ]
   }
  ]
 },
 "n18_2b": {
  "titre": "National 2018 N, II-2-b : la position de (C) et de (D)",
  "lignes": [
   {
    "t": "II-2-a (admis) :  f(x) − x a le signe de x² − x = x(x − 1)",
    "c": "jaune",
    "m": "signe_meme",
    "taille": 18,
    "r": [
     "signe_meme",
     "le signe de f(x) − x est celui de x(x − 1)"
    ]
   },
   {
    "t": "",
    "tab": {
     "w": 560,
     "nomW": 110,
     "cols": [
      "−∞",
      "0",
      "1",
      "+∞"
     ],
     "rows": [
      {
       "nom": "x",
       "cells": [
        [
         0.5,
         "−"
        ],
        [
         1,
         "0"
        ],
        [
         1.5,
         "+"
        ],
        [
         2.5,
         "+"
        ]
       ],
       "m": "ligne_x"
      },
      {
       "nom": "x − 1",
       "cells": [
        [
         0.5,
         "−"
        ],
        [
         1.5,
         "−"
        ],
        [
         2,
         "0"
        ],
        [
         2.5,
         "+"
        ]
       ],
       "m": "ligne_x1"
      },
      {
       "nom": "f(x) − x",
       "cells": [
        [
         0.5,
         "+",
         "vert"
        ],
        [
         1,
         "0"
        ],
        [
         1.5,
         "−",
         "rouge"
        ],
        [
         2,
         "0"
        ],
        [
         2.5,
         "+",
         "vert"
        ]
       ],
       "m": "ligne_signe",
       "r": [
        "ligne_signe",
        "le signe de f(x) − x"
       ]
      }
     ],
     "r": [
      "tableau",
      "le tableau de signe de f(x) − x"
     ]
    }
   },
   {
    "t": "sur ]−∞ ; 0] et [1 ; +∞[ :  f(x) − x ≥ 0 : (C) au-dessus de (D)",
    "c": "vert",
    "m": "dessus",
    "taille": 18,
    "r": [
     "dessus",
     "(C) au-dessus de (D)"
    ]
   },
   {
    "t": "sur [0 ; 1] :  f(x) − x ≤ 0 : (C) en dessous de (D)",
    "c": "rouge",
    "m": "dessous",
    "taille": 18,
    "r": [
     "dessous",
     "(C) en dessous de (D)"
    ]
   }
  ]
 },
 "n18_3b": {
  "titre": "National 2018 N, II-3-b : le sens de variation de f",
  "lignes": [
   {
    "t": "Partie I :  g′(x) > 0, g croissante sur ℝ, et g(0) = 0",
    "c": "jaune",
    "m": "partie1",
    "taille": 18,
    "r": [
     "partie1",
     "la fonction g de la partie I"
    ]
   },
   {
    "t": "",
    "tab": {
     "w": 480,
     "cols": [
      "−∞",
      "0",
      "+∞"
     ],
     "rows": [
      {
       "nom": "g′(x)",
       "cells": [
        [
         0.5,
         "+"
        ],
        [
         1.5,
         "+"
        ]
       ]
      },
      {
       "nom": "g(x)",
       "var": [
        [
         0,
         "−∞",
         "b"
        ],
        [
         1,
         "0",
         "m"
        ],
        [
         2,
         "+∞",
         "h"
        ]
       ],
       "m": "ligne_g",
       "r": [
        "ligne_g",
        "g croissante, g(0) = 0"
       ]
      }
     ],
     "r": [
      "tableau_g",
      "le tableau de variations de g"
     ]
    }
   },
   {
    "t": "x ≤ 0 ⇒ g(x) ≤ g(0) = 0  ;   x ≥ 0 ⇒ g(x) ≥ 0",
    "c": "cyan",
    "m": "signe_g",
    "r": [
     "signe_g",
     "le signe de g"
    ]
   },
   {
    "t": "II-3-b :  f′(x) = g(x)e^{−x}  et  e^{−x} > 0 : f′(x) a le signe de g(x)",
    "c": "cyan",
    "m": "lien",
    "taille": 18,
    "r": [
     "lien",
     "le signe de f′(x) est celui de g(x)"
    ]
   },
   {
    "t": "f′ ≤ 0 sur ]−∞ ; 0] : f décroissante ;  f′ ≥ 0 sur [0 ; +∞[ : f croissante",
    "c": "vert",
    "cadre": "vert",
    "taille": 17,
    "m": "conclusion",
    "r": [
     "conclusion",
     "les variations de f"
    ]
   }
  ]
 },
 "n18_3c": {
  "titre": "National 2018 N, II-3-c : le tableau de variations de f",
  "lignes": [
   {
    "t": "II-3-c :  f(0) = (0² − 0)e^{0} + 0 = 0",
    "c": "jaune",
    "m": "f0",
    "r": [
     "f0",
     "f(0) = 0"
    ]
   },
   {
    "t": "lim_{x→−∞} f(x) = +∞ (II-1-c)  ;  lim_{x→+∞} f(x) = +∞ (II-1-a)",
    "c": "cyan",
    "m": "limites",
    "taille": 18,
    "r": [
     "limites",
     "les limites aux bornes"
    ]
   },
   {
    "t": "",
    "tab": {
     "w": 480,
     "cols": [
      "−∞",
      "0",
      "+∞"
     ],
     "rows": [
      {
       "nom": "f′(x)",
       "cells": [
        [
         0.5,
         "−",
         "rouge"
        ],
        [
         1,
         "0"
        ],
        [
         1.5,
         "+",
         "vert"
        ]
       ],
       "m": "ligne_signe",
       "r": [
        "ligne_signe",
        "la ligne de f′(x)"
       ]
      },
      {
       "nom": "f(x)",
       "var": [
        [
         0,
         "+∞",
         "h"
        ],
        [
         1,
         "0",
         "b"
        ],
        [
         2,
         "+∞",
         "h"
        ]
       ],
       "m": "ligne_fleches",
       "r": [
        "ligne_fleches",
        "les flèches : de +∞ à 0, puis à +∞"
       ]
      }
     ],
     "r": [
      "tableau",
      "le tableau de variations de f"
     ]
    }
   },
   {
    "t": "f admet un minimum sur ℝ :  f(0) = 0",
    "c": "vert",
    "cadre": "vert",
    "m": "minimum",
    "r": [
     "minimum",
     "le minimum f(0) = 0"
    ]
   }
  ]
 },
 "n18_4b": {
  "titre": "National 2018 N, II-4-b : les points d’inflexion",
  "lignes": [
   {
    "t": "II-4-a (admis) :  f″(x) = (x² − 5x + 4)e^{−x}",
    "c": "jaune",
    "m": "derivee2",
    "r": [
     "derivee2",
     "f″(x) donnée par le sujet"
    ]
   },
   {
    "t": "e^{−x} > 0 : f″(x) a le signe de x² − 5x + 4 = (x − 1)(x − 4)",
    "c": "cyan",
    "m": "facteurs",
    "taille": 18,
    "r": [
     "facteurs",
     "la factorisation (x − 1)(x − 4)"
    ]
   },
   {
    "t": "",
    "tab": {
     "w": 560,
     "nomW": 100,
     "cols": [
      "−∞",
      "1",
      "4",
      "+∞"
     ],
     "rows": [
      {
       "nom": "x − 1",
       "cells": [
        [
         0.5,
         "−"
        ],
        [
         1,
         "0"
        ],
        [
         1.5,
         "+"
        ],
        [
         2.5,
         "+"
        ]
       ],
       "m": "ligne_x1"
      },
      {
       "nom": "x − 4",
       "cells": [
        [
         0.5,
         "−"
        ],
        [
         1.5,
         "−"
        ],
        [
         2,
         "0"
        ],
        [
         2.5,
         "+"
        ]
       ],
       "m": "ligne_x4"
      },
      {
       "nom": "f″(x)",
       "cells": [
        [
         0.5,
         "+",
         "vert"
        ],
        [
         1,
         "0"
        ],
        [
         1.5,
         "−",
         "rouge"
        ],
        [
         2,
         "0"
        ],
        [
         2.5,
         "+",
         "vert"
        ]
       ],
       "m": "ligne_signe",
       "r": [
        "ligne_signe",
        "le signe de f″(x)"
       ]
      }
     ],
     "r": [
      "tableau",
      "le tableau de signe de f″"
     ]
    }
   },
   {
    "t": "f″ s’annule en 1 et en 4 en changeant de signe",
    "c": "cyan",
    "m": "change",
    "r": [
     "change",
     "f″ change de signe en 1 et en 4"
    ]
   },
   {
    "t": "donc (C) admet deux points d’inflexion d’abscisses 1 et 4 :  I(1 ; 1), J(4 ; f(4)), f(4) ≈ 4,2",
    "c": "vert",
    "cadre": "vert",
    "taille": 17,
    "m": "conclusion",
    "r": [
     "conclusion",
     "les deux points d’inflexion"
    ]
   }
  ]
 }
};
