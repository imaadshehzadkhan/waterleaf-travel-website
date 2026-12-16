#!/usr/bin/env bash
# Builds the website and assembles a ready-to-upload Hostinger package:
#   deploy/public_html/            → upload the CONTENTS of this folder to public_html
#   deploy/waterleaf-hostinger.zip → same thing, zipped (upload + "Extract" in File Manager)
#   deploy/database/               → schema.sql + seed.sql for phpMyAdmin
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
OUT="$ROOT/deploy"

echo "▸ Generating seed.sql from seed.json"
node "$ROOT/frontend/scripts/gen-seed-sql.mjs"

echo "▸ Building Next.js static export"
(cd "$ROOT/frontend" && npm run build)

echo "▸ Assembling $OUT/public_html"
rm -rf "$OUT"
mkdir -p "$OUT/public_html" "$OUT/database"
cp -R "$ROOT/frontend/out/." "$OUT/public_html/"
mkdir -p "$OUT/public_html/api" "$OUT/public_html/uploads"
cp "$ROOT/backend/api/"*.php "$ROOT/backend/api/.htaccess" "$OUT/public_html/api/"
rm -f "$OUT/public_html/api/config.local.php"          # never ship local dev credentials
cp "$ROOT/backend/uploads/.htaccess" "$OUT/public_html/uploads/"
cp "$ROOT/backend/root.htaccess" "$OUT/public_html/.htaccess"
cp "$ROOT/backend/database/"*.sql "$OUT/database/"

echo "▸ Zipping"
(cd "$OUT/public_html" && zip -qr "$OUT/waterleaf-hostinger.zip" . -x ".DS_Store")
du -sh "$OUT/public_html" "$OUT/waterleaf-hostinger.zip"
echo "✓ Done. Next: follow DEPLOY.md"
