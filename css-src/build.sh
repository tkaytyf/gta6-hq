#!/usr/bin/env bash
# Rebuild ../styles.css: tokens.css (readable) + legacy.css (purged) + cine.css + premium.css, minified.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p /tmp/gl2-purged && npx --yes purgecss@6 --config purgecss.config.cjs --output /tmp/gl2-purged/ >/dev/null
cat /tmp/gl2-purged/legacy.css cine.css premium.css > /tmp/gl2-merged.css
npx --yes lightningcss-cli@1.30 --minify --targets 'safari >= 15, chrome >= 100, firefox >= 100' /tmp/gl2-merged.css -o /tmp/gl2-min.css
{ cat tokens.css; cat /tmp/gl2-min.css; } > ../styles.css
wc -c ../styles.css
