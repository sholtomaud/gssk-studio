#!/bin/sh
# Re-vendor latex-emulator's embeddable components from a commit and rewrite
# the pin (ADR 0035). Upgrading the emulator is a deliberate PR:
#
#   npm run emulator:update -- <commit-sha>
#   npm run emulator:verify && npm test && npm run e2e
set -eu

REPO="${EMULATOR_REPO:-https://github.com/sholtomaud/latex-emulator}"
REF="${1:?usage: npm run emulator:update -- <commit-sha>}"
DEST="vendor/latex-emulator"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

git clone --quiet "$REPO" "$TMP/emulator"
git -C "$TMP/emulator" checkout --quiet "$REF"
COMMIT="$(git -C "$TMP/emulator" rev-parse HEAD)"
(cd "$TMP/emulator" && npm ci --silent --ignore-scripts && npm run --silent build:embed)

rm -rf "$DEST"
mkdir -p "$DEST"
cp -R "$TMP/emulator/dist-embed/." "$DEST/"
# Each asset keeps the licence it ships under (fonts: GUST and OFL, dictionaries: SCOWL).
for f in "$TMP"/emulator/src/assets/fonts/*LICENSE* "$TMP"/emulator/src/assets/fonts/OFL* \
         "$TMP"/emulator/src/assets/dict/*LICENSE* "$TMP"/emulator/src/assets/dict/README*; do
  [ -f "$f" ] && cp "$f" "$DEST/"
done

REPO="$REPO" COMMIT="$COMMIT" node scripts/emulator-pin.ts
echo "Pinned latex-emulator at $COMMIT. Review the diff, run the tests, open a PR."
