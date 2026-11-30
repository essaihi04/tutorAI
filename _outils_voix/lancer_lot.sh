#!/bin/bash
# 21/11/2026 : pousse le lot sans tunnel (lot_sans_tunnel.py) sur le compte N (1 ferdaous04, 2 zouhairessaihi, 3 miftahi, 4 zahraoui)
N=$1; ACTION=${2:-pousser}
cd /opt/moalim/backend; set -a; . /etc/moalim/backend.env; set +a
case $N in
  1) export KAGGLE_TTS_SOCLE="academy-tts-socle" ;;
  2) export KAGGLE_USERNAME="$KAGGLE2_USERNAME" KAGGLE_API_TOKEN="$KAGGLE2_API_TOKEN" KAGGLE_TTS_SOCLE="" ;;
  3) export KAGGLE_USERNAME="$KAGGLE3_USERNAME" KAGGLE_API_TOKEN="$KAGGLE3_API_TOKEN" KAGGLE_TTS_SOCLE="" ;;
  4) export KAGGLE_USERNAME="$KAGGLE4_USERNAME" KAGGLE_API_TOKEN="$KAGGLE4_API_TOKEN" KAGGLE_TTS_SOCLE="" ;;
esac
export PROPRIETAIRE=ferdaous04
if [ "$ACTION" = pousser ]; then .venv/bin/python /srv/corpus_v4/voix_lot/lot_sans_tunnel.py pousser ${LISTE:-/srv/corpus_v4/voix_lot/liste_lot_c$N.json}
else .venv/bin/python /srv/corpus_v4/voix_lot/lot_sans_tunnel.py $ACTION; fi 2>&1 | grep -v "outdated"
