#!/usr/bin/env bash
# =============================================================
# Moalim — retour à la version d'avant le dernier déploiement.
#
# deploy-ubuntu.sh garde, juste avant de remplacer quoi que ce soit :
#   /var/lib/moalim/precedent/commit       le commit qui tournait
#   /var/lib/moalim/precedent/web/         le site servi (index.html, assets/, fichiers de la racine)
#   /var/lib/moalim/precedent/nginx.conf   la configuration nginx
#
# Ce script les remet : le site d'abord (quelques secondes), puis le code et le service.
# Il ne touche ni à la base ni aux données des élèves ; une migration de base passée
# entre-temps n'est pas défaite (les migrations ajoutent, elles ne retirent pas).
#
# Usage : bash /opt/moalim/deploy/retour-arriere.sh          (demande confirmation)
#         bash /opt/moalim/deploy/retour-arriere.sh --oui    (sans question)
# =============================================================
set -euo pipefail

APP_DIR="/opt/moalim"
WEB_DIR="/var/www/moalim"
SERVICE_NAME="moalim-backend"
SERVICE_USER="moalim"
NGINX_CONF="/etc/nginx/conf.d/moalim.conf"
PRECEDENT="/var/lib/moalim/precedent"
# Fichiers suivis par git que la prod écrit : un `reset --hard` les ramènerait à la version du dépôt.
JOURNAUX=(backend/data/libre_journal.jsonl backend/data/schema_gaps.jsonl)

log()  { echo -e "\n\033[1;36m▶ $*\033[0m"; }
err()  { echo -e "\033[1;31m✖ $*\033[0m"; exit 1; }

[[ $EUID -eq 0 ]] || err "À lancer en root."
[[ -s "$PRECEDENT/commit" ]] || err "Aucune version précédente gardée dans $PRECEDENT (premier déploiement avec ce mécanisme ?)."
[[ -f "$PRECEDENT/web/index.html" ]] || err "Le site précédent n'est pas dans $PRECEDENT/web."

CIBLE=$(cat "$PRECEDENT/commit")
ACTUEL=$(git -C "$APP_DIR" rev-parse HEAD)
git -C "$APP_DIR" cat-file -e "${CIBLE}^{commit}" 2>/dev/null || err "Commit $CIBLE introuvable dans $APP_DIR."
[[ "$CIBLE" != "$ACTUEL" ]] || err "La version précédente est déjà celle qui tourne ($ACTUEL)."

echo "En ligne  : $(git -C "$APP_DIR" log --oneline -1 "$ACTUEL")"
echo "Retour à  : $(git -C "$APP_DIR" log --oneline -1 "$CIBLE")"
if [[ "${1:-}" != "--oui" ]]; then
    read -r -p "Revenir à cette version ? (oui/non) " reponse
    [[ "$reponse" == "oui" ]] || err "Annulé."
fi

log "Site : remise des fichiers précédents"
rm -rf "$WEB_DIR/assets"
cp -a "$PRECEDENT/web/." "$WEB_DIR/"

log "Code : retour à $CIBLE"
TMP=$(mktemp -d)
for f in "${JOURNAUX[@]}"; do
    [[ -f "$APP_DIR/$f" ]] && cp -p "$APP_DIR/$f" "$TMP/$(basename "$f")"
done
if compgen -G "$APP_DIR/backend/data/rag_cache/*" > /dev/null; then
    mkdir -p "$TMP/rag_cache" && cp -p "$APP_DIR"/backend/data/rag_cache/* "$TMP/rag_cache/"
fi
git -C "$APP_DIR" reset -q --hard "$CIBLE"
for f in "${JOURNAUX[@]}"; do
    [[ -f "$TMP/$(basename "$f")" ]] && cp -p "$TMP/$(basename "$f")" "$APP_DIR/$f"
done
[[ -d "$TMP/rag_cache" ]] && cp -p "$TMP"/rag_cache/* "$APP_DIR/backend/data/rag_cache/"
rm -rf "$TMP"
chown -R "$SERVICE_USER":"$SERVICE_USER" "$APP_DIR/backend/data"

log "Dépendances Python de cette version"
"$APP_DIR/backend/.venv/bin/pip" install -q -r "$APP_DIR/backend/requirements.txt"

log "Service $SERVICE_NAME"
systemctl restart "$SERVICE_NAME"
for i in {1..60}; do
    curl -sf http://127.0.0.1:8000/health > /dev/null && { log "Backend répond ✓"; break; }
    systemctl is-active --quiet "$SERVICE_NAME" || { journalctl -u "$SERVICE_NAME" -n 40 --no-pager; err "$SERVICE_NAME s'est arrêté."; }
    [[ $i -eq 60 ]] && err "Pas de réponse sur /health après 5 min."
    sleep 5
done

if [[ -f "$PRECEDENT/nginx.conf" ]] && ! cmp -s "$PRECEDENT/nginx.conf" "$NGINX_CONF"; then
    log "Nginx : configuration précédente"
    cp "$NGINX_CONF" "$NGINX_CONF.annule"
    cp "$PRECEDENT/nginx.conf" "$NGINX_CONF"
    if nginx -t; then systemctl reload nginx; else cp "$NGINX_CONF.annule" "$NGINX_CONF"; err "Configuration nginx précédente refusée : celle en place est gardée."; fi
fi

log "↩ Moalim revenu à la version précédente"
echo "  Code : $(git -C "$APP_DIR" log --oneline -1)"
