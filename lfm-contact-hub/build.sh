#!/bin/sh
# Compila los fuentes de src/ en un único index.html publicable como Artifact.
set -e
cd "$(dirname "$0")"
cat src/00-head.html src/10-body.html src/20-lib.js src/30-store.js src/40-views.js src/50-app.js > index.html
echo "index.html generado: $(wc -c < index.html) bytes"
