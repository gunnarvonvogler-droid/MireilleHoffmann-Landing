#!/bin/bash
# Publica el sitio desde la Mac. Antes trae los artículos que Mimi aprobó desde Telegram: esos se
# guardan en el servidor, y compilar sin ellos los sacaría del índice, del menú y del sitemap.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -z "$(git status --porcelain)" ] || { echo "Hay cambios sin commit: guárdelos antes de publicar."; exit 1; }
git pull --rebase vps main
unset BORRADORES
npm run lint && npm run build
rsync -a --exclude .DS_Store -e "ssh -p 2222" dist/ root@178.105.18.81:/opt/stack/sitios/mireille.gvvops.com/
git push vps main
