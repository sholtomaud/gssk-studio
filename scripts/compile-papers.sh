#!/usr/bin/env bash
# Compile every paper project folder under a directory in real pdflatex
# (issues #97, #98, ADR 0035). Each folder holds main.tex and its figures
# as SVG; the PNG main.tex includes is drawn from the SVG first, as the
# studio's Download project does. Fails on any LaTeX error, an undefined
# reference or citation, or a missing PDF.
#
#   PAPER_DIR=papers npx vitest run tests/kernel/papers.test.ts
#   scripts/compile-papers.sh papers
#
# Needs pdflatex with elsarticle, amsmath, booktabs and graphicx
# (texlive-latex-base, texlive-latex-recommended, texlive-publishers) and
# rsvg-convert (librsvg2-bin).
set -euo pipefail
dir="${1:?usage: compile-papers.sh <dir of paper folders>}"
failed=0
count=0
for paper in "$dir"/*/; do
  [ -f "$paper/main.tex" ] || continue
  count=$((count + 1))
  name="$(basename "$paper")"
  for svg in "$paper"/figures/*.svg; do
    [ -e "$svg" ] || continue
    rsvg-convert --zoom=2 --format=png --output "${svg%.svg}.png" "$svg"
  done
  (
    cd "$paper"
    pdflatex -interaction=nonstopmode -halt-on-error main.tex >/dev/null
    if ls ./*.bib >/dev/null 2>&1; then bibtex main >/dev/null; fi
    pdflatex -interaction=nonstopmode -halt-on-error main.tex >/dev/null
    pdflatex -interaction=nonstopmode -halt-on-error main.tex >/dev/null
  ) || { echo "FAIL     $name: pdflatex stopped (see $paper/main.log)"; failed=1; continue; }
  if grep -Eq 'undefined|Undefined' "$paper/main.log"; then
    echo "FAIL     $name: undefined references or citations"
    grep -E 'undefined|Undefined' "$paper/main.log" | head -5
    failed=1
  elif [ ! -s "$paper/main.pdf" ]; then
    echo "FAIL     $name: no PDF"
    failed=1
  else
    echo "ok       $name"
  fi
done
if [ "$count" -eq 0 ]; then
  echo "No paper folders in $dir/"
  exit 1
fi
exit "$failed"
