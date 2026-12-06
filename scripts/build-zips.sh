#!/bin/sh
# Rebuild dist/<skill>.zip for every skill (for uploading to the Claude app). Run from the repo root.
set -e
cd "$(dirname "$0")/.."
# Only the skill zips are rebuilt; other files in dist/ (such as the Link Lens MCP bundle) stay.
mkdir -p dist && rm -f dist/*.zip
for dir in plugins/*/skills/*/; do
  name=$(basename "$dir")
  # The skill's own README.md is its GitHub page, not part of the skill, so it stays out of the zip.
  (cd "$(dirname "$dir")" && zip -qr -X "../../../dist/$name.zip" "$name" -x '*/__pycache__/*' '*.pyc' '*.DS_Store' "$name/README.md")
  echo "dist/$name.zip"
done
