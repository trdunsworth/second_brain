#!/usr/bin/env bash
# render_weekly.sh — Batch render weekly reports for all regions
# Usage: ./render_weekly.sh [week_num] [year]
# Example: ./render_weekly.sh 42 2026

set -euo pipefail

# Defaults
WEEK_NUM="${1:-$(date -d "last monday" +%V)}"
YEAR="${2:-$(date -d "last monday" +%Y)}"
LAB_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
REPORTS_DIR="${LAB_DIR}/reports"
OUTPUT_DIR="${REPORTS_DIR}/output/weekly_${YEAR}_w${WEEK_NUM}"

# Regions and shifts to render
REGIONS=("All" "North" "South" "East" "West" "Central")
SHIFTS=("All" "Day" "Swing" "Night")
FORMATS=("typst" "html")  # typst for PDF, html for web

echo "=== Weekly Report Render ==="
echo "Week: ${WEEK_NUM}, Year: ${YEAR}"
echo "Lab dir: ${LAB_DIR}"
echo "Output dir: ${OUTPUT_DIR}"
echo

# Create output directory
mkdir -p "${OUTPUT_DIR}"

# Step 1: Rebuild analytics warehouse
echo "--- Rebuilding analytics.duckdb ---"
cd "${LAB_DIR}"
python run_lab.py
if [[ $? -ne 0 ]]; then
    echo "ERROR: Lab smoke test failed. Aborting render."
    exit 1
fi
echo "Warehouse rebuilt successfully."
echo

# Step 2: Render for each region/shift combination
for region in "${REGIONS[@]}"; do
    for shift in "${SHIFTS[@]}"; do
        # Skip invalid combinations (e.g., shift-specific for All regions)
        if [[ "${region}" == "All" && "${shift}" != "All" ]]; then
            continue
        fi

        suffix="${YEAR}_w${WEEK_NUM}_${region}_${shift}"
        suffix=$(echo "${suffix}" | tr ' ' '_' | tr '[:upper:]' '[:lower:]')

        for format in "${FORMATS[@]}"; do
            output_file="${OUTPUT_DIR}/weekly_${suffix}.${format}"
            if [[ "${format}" == "typst" ]]; then
                output_file="${OUTPUT_DIR}/weekly_${suffix}.pdf"
            fi

            echo "Rendering: region=${region}, shift=${shift}, format=${format}"

            quarto render "${REPORTS_DIR}/weekly.qmd" \
                -P "week_num:${WEEK_NUM}" \
                -P "year:${YEAR}" \
                -P "region:${region}" \
                -P "shift:${shift}" \
                --to "${format}" \
                --output "${output_file}" \
                --execute-daemon-restart \
                2>&1 | tail -20

            if [[ $? -eq 0 ]]; then
                echo "  ✓ ${output_file}"
            else
                echo "  ✗ FAILED: ${output_file}"
            fi
        done
    done
done

# Step 3: Generate index.html for easy browsing
cat > "${OUTPUT_DIR}/index.html" <<EOF
<!DOCTYPE html>
<html>
<head>
    <title>Weekly Reports - Week ${WEEK_NUM}, ${YEAR}</title>
    <style>
        body { font-family: system-ui, sans-serif; max-width: 800px; margin: 2rem auto; padding: 0 1rem; }
        h1 { color: #003f87; }
        table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
        th, td { padding: 0.5rem; border: 1px solid #ddd; text-align: left; }
        th { background: #003f87; color: white; }
        tr:nth-child(even) { background: #fafafa; }
        a { color: #003f87; text-decoration: none; }
        a:hover { text-decoration: underline; }
        .badge { padding: 0.2rem 0.5rem; border-radius: 3px; font-size: 0.8rem; }
        .badge-pdf { background: #e3f2fd; color: #0277bd; }
        .badge-html { background: #e8f5e9; color: #2e7d32; }
    </style>
</head>
<body>
    <h1>Weekly Operations Pack — Week ${WEEK_NUM}, ${YEAR}</h1>
    <p>Generated: $(date)</p>
    <table>
        <thead>
            <tr><th>Region</th><th>Shift</th><th>PDF</th><th>HTML</th></tr>
        </thead>
        <tbody>
EOF

for region in "${REGIONS[@]}"; do
    for shift in "${SHIFTS[@]}"; do
        if [[ "${region}" == "All" && "${shift}" != "All" ]]; then
            continue
        fi
        suffix="${YEAR}_w${WEEK_NUM}_${region}_${shift}"
        suffix=$(echo "${suffix}" | tr ' ' '_' | tr '[:upper:]' '[:lower:]')
        cat >> "${OUTPUT_DIR}/index.html" <<EOF
            <tr>
                <td>${region}</td>
                <td>${shift}</td>
                <td><a class="badge badge-pdf" href="weekly_${suffix}.pdf">PDF</a></td>
                <td><a class="badge badge-html" href="weekly_${suffix}.html">HTML</a></td>
            </tr>
EOF
    done
done

cat >> "${OUTPUT_DIR}/index.html" <<EOF
        </tbody>
    </table>
</body>
</html>
EOF

echo
echo "=== Render Complete ==="
echo "Output directory: ${OUTPUT_DIR}"
echo "Index: ${OUTPUT_DIR}/index.html"
ls -la "${OUTPUT_DIR}"/*.pdf 2>/dev/null | wc -l | xargs echo "PDFs generated:"
ls -la "${OUTPUT_DIR}"/*.html 2>/dev/null | wc -l | xargs echo "HTMLs generated:"