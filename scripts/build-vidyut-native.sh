#!/usr/bin/env bash
# build-vidyut-native.sh — the segmenter and lexicon, native, at the pin CI uses.
#
# vidyut-cheda (saṃhitā → padas) and vidyut-kosha (form → lemma + analysis) are
# build-time tools for scripts/analyze-text.ts: whole texts annotated by the
# engine instead of by hand. They never reach the browser, so they are built
# natively with cargo, not wasm-pack, and linked from scripts/vidyut-native/ —
# a ~150-line CLI speaking JSON lines on stdin/stdout.
#
# Same revision as build-wasm.sh: VIDYUT_REV in .github/workflows/deploy.yml.
#
#   ./scripts/build-vidyut-native.sh          build at the pinned rev
#   ./scripts/build-vidyut-native.sh <sha>    build at another rev
#
# Data. cheda needs vidyut's trained model, and kosha its 78 MB lexicon
# (padas.fst + registry.msgpack). The model needs the DCS corpus and hours to
# train (vidyut-data/Makefile, `make train_chedaka`), so it comes from vidyut's
# release asset:
#
#   https://github.com/ambuda-org/vidyut/releases/download/py-0.4.0/data-0.4.0.zip
#   sha256 5269cda86451a75dbc93b605f6864bb5a52cc79d66da02f18f30cf87d0059ecb
#
# The kosha in that asset no longer loads at VIDYUT_REV as it stands (two
# record types gained fields upstream), so this script migrates it to the
# pinned format; see migrate-kosha, below.
#
# Output (a fetched + compiled cache, git-ignored like data/texts/): data/vidyut/{bin/anuvrtti-cheda,data/}
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WORKFLOW="$ROOT/.github/workflows/deploy.yml"
OUT="$ROOT/data/vidyut"
DATA_URL="https://github.com/ambuda-org/vidyut/releases/download/py-0.4.0/data-0.4.0.zip"
DATA_SHA="5269cda86451a75dbc93b605f6864bb5a52cc79d66da02f18f30cf87d0059ecb"

REV="${1:-$(grep -oP 'VIDYUT_REV:\s*\K[0-9a-f]+' "$WORKFLOW" | head -1)}"
[ -n "$REV" ] || { echo "Could not read VIDYUT_REV from $WORKFLOW" >&2; exit 1; }

SRC="${VIDYUT_SRC:-/tmp/vidyut-build}"
echo "→ vidyut @ $REV (native)"
if [ ! -d "$SRC/.git" ]; then
  git clone https://github.com/ambuda-org/vidyut.git "$SRC"
fi
git -C "$SRC" fetch --quiet origin || true
git -C "$SRC" checkout --quiet "$REV"

mkdir -p "$OUT/bin" "$OUT/crate/src"
sed "s|@VIDYUT@|$SRC|g" "$ROOT/scripts/vidyut-native/Cargo.toml.in" > "$OUT/crate/Cargo.toml"
cp "$ROOT/scripts/vidyut-native/src/main.rs" "$OUT/crate/src/main.rs"
rm -rf "$OUT/crate/src/bin" && cp -r "$ROOT/scripts/vidyut-native/src/bin" "$OUT/crate/src/bin"
cp "$SRC/Cargo.lock" "$OUT/crate/Cargo.lock" 2>/dev/null || true

# One binary, at VIDYUT_REV. scripts/vidyut-native/patches/*.patch, if any,
# go on top — a fix not yet upstream. The one there was (cheda's inverted
# avyaya check, which segmented वने as वन + इ) merged as ambuda-org/vidyut
# #274 and is in the pin; the directory is empty until the next one.
shopt -s nullglob
trap 'git -C "$SRC" checkout --quiet -- .' EXIT
for p in "$ROOT"/scripts/vidyut-native/patches/*.patch; do git -C "$SRC" apply "$p"; done
( cd "$OUT/crate" && cargo build --release --quiet )
cp "$OUT/crate/target/release/anuvrtti-cheda" "$OUT/bin/anuvrtti-cheda"
cp "$OUT/crate/target/release/migrate_kosha" "$OUT/bin/migrate-kosha"
git -C "$SRC" checkout --quiet -- .
trap - EXIT
rm -f "$OUT/bin/anuvrtti-cheda-pinned"

ZIP="$OUT/data-0.4.0.zip"
if [ ! -f "$OUT/data/kosha/padas.fst" ]; then
  [ -f "$ZIP" ] || curl -sSfL -o "$ZIP" "$DATA_URL"
  echo "$DATA_SHA  $ZIP" | sha256sum -c --quiet
  rm -rf "$OUT/data" && mkdir -p "$OUT/data"
  unzip -q "$ZIP" -d "$OUT/data"
fi

# The kosha, migrated to VIDYUT_REV's format. Upstream has since added fields
# to two record types (#222, #278), and kosha at a later rev cannot read the
# old ones; migrate-kosha (scripts/vidyut-native/src/bin/) adds them, empty.
#
# Why not build the kosha at the pin, as vidyut-data/scripts/create_all_data.sh
# does: we tried. It takes half an hour and over 14 GB, and it gives a
# different lexicon: #293 fixed a crash that had kept most kvip root-nouns out
# of data-0.4.0, and with a kvip noun for nearly every root, cheda segments
# चापि as one word and तदन्विह as तत् + अन् + विह. The cheda model was trained
# beside data-0.4.0's kosha; it stays with that kosha until both move together.
if [ "$(cat "$OUT/data/kosha/.rev" 2>/dev/null)" != "$REV" ]; then
  unzip -o -q "$ZIP" 'kosha/*' -d "$OUT/data"
  "$OUT/bin/migrate-kosha" "$OUT/data/kosha/registry.msgpack" "$OUT/data/kosha/registry.new"
  mv "$OUT/data/kosha/registry.new" "$OUT/data/kosha/registry.msgpack"
  echo "$REV" > "$OUT/data/kosha/.rev"
fi

echo "✓ $OUT/bin/anuvrtti-cheda, data in $OUT/data"
