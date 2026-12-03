#!/usr/bin/env bash
# render_monthly.sh — Render monthly executive summary
# Usage: ./render_monthly.sh [month] [year]
# Example: ./render_monthly.sh 11 2026

set -euo pipefail

MONTH="${1:-$(date -d "last month" +%m)}"
YEAR="${2:-$(date -d "last month" +%Y)}"
LAB_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
REPORTS_DIR="${LAB_DIR}/reports"
OUTPUT_DIR="${REPORTS_DIR}/output/monthly_${YEAR}_${MONTH}"

# Month name for display
MONTH_NAME=$(date -d "${YEAR}-${MONTH}-01" +"%B")

echo "=== Monthly Report Render ==="
echo "Month: ${MONTH_NAME} (${MONTH}), Year: ${YEAR}"
echo "Output dir: ${OUTPUT_DIR}"
echo

mkdir -p "${OUTPUT_DIR}"

# Rebuild warehouse
echo "--- Rebuilding analytics.duckdb ---"
cd "${LAB_DIR}"
python run_lab.py
if [[ $? -ne 0 ]]; then
    echo "ERROR: Lab smoke test failed. Aborting render."
    exit 1
fi

# Render monthly report
echo "--- Rendering monthly report ---"
quarto render "${REPORTS_DIR}/monthly.qmd" \
    -P "month:${MONTH}" \
    -P "year:${YEAR}" \
    --to typst \
    --output "${OUTPUT_DIR}/monthly_${YEAR}_${MONTH}.pdf" \
    --execute-daemon-restart

if [[ $? -eq 0 ]]; then
    echo "✓ Monthly PDF: ${OUTPUT_DIR}/monthly_${YEAR}_${MONTH}.pdf"
else
    echo "✗ Monthly render failed"
    exit 1
fi

# Also render HTML for web viewing
quarto render "${REPORTS_DIR}/monthly.qmd" \
    -P "month:${MONTH}" \
    -P "year:${YEAR}" \
    --to html \
    --output "${OUTPUT_DIR}/monthly_${YEAR}_${MONTH}.html" \
    --execute-daemon-restart

if [[ $? -eq 0 ]]; then
    echo "✓ Monthly HTML: ${OUTPUT_DIR}/monthly_${YEAR}_${MONTH}.html"
fi

echo
echo "=== Monthly Render Complete ==="
echo "Output directory: ${OUTPUT_DIR}"
ls -la "${OUTPUT_DIR}"/