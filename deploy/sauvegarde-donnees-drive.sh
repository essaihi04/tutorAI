#!/usr/bin/env bash
# Données d'apprentissage des élèves → Google Drive, chaque nuit (08/12/2026, l'utilisateur).
#
# « On veut toujours améliorer ces modes : on va toujours enregistrer ces données dans Drive pour bien les récupérer
# et voir comment améliorer notre système. »
#
# Ce qui part (rien n'est jamais effacé du Drive) :
#   donnees_eleves/AAAA-MM-JJ.tar.gz : suivi des acquis (séances libres, notions, bilans, réponses), questions répondues,
#       résultats d'exercices, statistiques de lecture, avis des profs, mode classe, classes du tronc commun et de
#       2ᵉ bac (tronc_commun, tcf, 2bacpcf), journaux du mode libre
#       (libre_journal, schema_gaps, banque_manques, banque_exercices_manques) ;
#   donnees_eleves/uploads/ : photos envoyées (copie incrémentale, paires OCR comprises) ;
#   base/db-AAAAMMJJ-HHMM.dump.gz, base/storage-AAAAMMJJ-HHMM.tar.gz : la sauvegarde de la base faite à 3 h 15 par
#       moalim-supabase-backup (comptes, progression, demandes d'inscription). Sans cet envoi elle ne vivait que sur
#       le serveur : un disque perdu emportait la base ET ses sauvegardes (audit du 09/12/2026) ;
#   journaux_serveur/AAAA-MM-JJ.log.gz : le journal du serveur de la veille (chaque tour : demande, préparation,
#       figure, voix, temps de réponse), pour analyser les séances.
#
# Installé par : cp deploy/sauvegarde-donnees-drive.sh /usr/local/bin/moalim-donnees-drive + /etc/cron.d/moalim-donnees-drive
set -euo pipefail

DATA=/opt/moalim/backend/data
DEST="${MOALIM_DRIVE_DEST:-gdrive_zouhair:moalim_sauvegarde}"
JOUR=$(date +%F)
HIER=$(date -d yesterday +%F)
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

cd "$DATA"
FICHIERS=()
for f in suivi_acquis questions_repondues resultats_exercices stats_cours avis_profs classes \
         tronc_commun tcf 2bacpcf messages_parents \
         libre_journal.jsonl schema_gaps.jsonl banque_manques.jsonl banque_exercices_manques.jsonl; do
  [ -e "$f" ] && FICHIERS+=("$f")
done
tar -czf "$TMP/$JOUR.tar.gz" "${FICHIERS[@]}"
rclone copyto "$TMP/$JOUR.tar.gz" "$DEST/donnees_eleves/$JOUR.tar.gz"
echo "$(date -Is) données : $(du -h "$TMP/$JOUR.tar.gz" | cut -f1) → $DEST/donnees_eleves/$JOUR.tar.gz"

if [ -d uploads ]; then
  rclone copy uploads "$DEST/donnees_eleves/uploads"
  echo "$(date -Is) uploads copiés"
fi

journalctl -u moalim-backend --since "$HIER 00:00" --until "$JOUR 00:00" --no-pager -o short-iso \
  | gzip > "$TMP/$HIER.log.gz"
rclone copyto "$TMP/$HIER.log.gz" "$DEST/journaux_serveur/$HIER.log.gz"
echo "$(date -Is) journal du $HIER : $(du -h "$TMP/$HIER.log.gz" | cut -f1)"

# La base : les fichiers de la nuit (moins de 2 jours), jamais ceux encore en cours d'écriture (.part).
BASE="${MOALIM_BASE_SAUVEGARDES:-/var/backups/moalim-supabase}"
if [ -d "$BASE" ]; then
  rclone copy "$BASE" "$DEST/base" --max-age 2d --include 'db-*.dump.gz' --include 'storage-*.tar.gz'
  echo "$(date -Is) base : $(find "$BASE" -maxdepth 1 -type f -mtime -2 \( -name 'db-*.dump.gz' -o -name 'storage-*.tar.gz' \) | wc -l) fichier(s) récents → $DEST/base"
else
  echo "$(date -Is) ATTENTION : $BASE absent, la base n'est pas partie sur Drive"
fi
