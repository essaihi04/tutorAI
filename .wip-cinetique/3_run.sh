cd /tmp/claude-0/s/590461873582/scratchpad
W=$1; H=$2; T=$3
while read id moms; do node joue.js $id $W $H shots/3_${T}_$id $moms deck_3.json 2>&1 | grep -v "Maximum update" | sed "s/^/$id $T: /"; done <<L
ci_g1_cellule plaques,fin
ci_g2_ions ajout,fin
ci_g3_formule terme_ho,fin
ci_g4_descend descend,fin
ci_g4b_tableau resultat,fin
ci_g5a_expression trois_ions,fin
ci_g5_droite droite,fin
ci_g5b_sigma_f fin
ci_g5b_rapport fin
ci_g6_calcul application,fin
ci_p1_ballon monte,fin
ci_p2_relation pression_h2,fin
ci_p3_volume gaz,fin
L
