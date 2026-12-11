#!/bin/bash
cd /tmp/claude-0/s/590461873582/scratchpad
D=deck_5.json
run(){ for sz in "1100 620" "724 350"; do set -- $sz; echo "== $id $1x$2"; timeout 400 node joue.js $id $1 $2 shots/5_${id}_$1 $moms $D 2>&1 | tail -4; done; }
id=ci_p4_sigma moms=montage,courbe,isole,demi run
id=ci_p4_2016R moms=cherche_t,lecture run
id=ci_p6_2024N moms=montage,cherche_palier,palier run
id=ci_p6_demi moms=cherche_t,quarante_huit run
id=ci_n1_xmax moms=hyp,x_max run
id=ci_n1_aspirine moms=point_b,vitesse run
id=ci_n1_demi moms=cherche_t,lecture run
id=ci_n2_vrai moms=courbe,pentes run
id=ci_n2_diminue moms=pente,vitesse,lecture run
id=ci_n3_deux moms=montage,cherche_1,lecture_2,conclusion run
id=ci_n4_compo moms=palier,composition run
id=ci_n4_reactif moms=cherche_t,catalyseur run
id=ci_n5_trois moms=conditions,experiences,lecture run
id=ci_n7_donnees moms=montage,donnees,courbe run
id=ci_n7_conductance moms=isole,demi run
id=ci_n7_lecture moms=compte_t,lecture run
id=ci_n8_eau moms=glace,dosage,trempe run
id=ci_n8_trempe moms=cherche_xf,composition run
echo FINI
