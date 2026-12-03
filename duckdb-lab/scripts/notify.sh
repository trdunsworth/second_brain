#!/usr/bin/env bash
# notify.sh — Notification helper for weekly report
# Usage: ./notify.sh success|failure [week_num] [year]

set -euo pipefail

STATUS="${1:-success}"
WEEK_NUM="${2:-$(date -d "last monday" +%V)}"
YEAR="${3:-$(date -d "last monday" +%Y)}"
LAB_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUTPUT_DIR="${LAB_DIR}/reports/output/weekly_${YEAR}_w${WEEK_NUM}"

# Load notification config (create from template)
CONFIG_FILE="${LAB_DIR}/scripts/notify.conf"
if [[ -f "${CONFIG_FILE}" ]]; then
    source "${CONFIG_FILE}"
else
    echo "Config not found: ${CONFIG_FILE}" >&2
    exit 1
fi

# Slack notification
if [[ -n "${SLACK_WEBHOOK_URL:-}" ]]; then
    if [[ "${STATUS}" == "success" ]]; then
        pdf_count=$(find "${OUTPUT_DIR}" -name "*.pdf" 2>/dev/null | wc -l)
        html_count=$(find "${OUTPUT_DIR}" -name "*.html" 2>/dev/null | wc -l)

        payload=$(cat <<EOF
{
  "text": "✅ Weekly Reports Ready — Week ${WEEK_NUM}, ${YEAR}",
  "blocks": [
    {
      "type": "section",
      "text": {
        "type": "mrkdwn",
        "text": "*Weekly Operations Pack Complete*\nWeek: ${WEEK_NUM}, Year: ${YEAR}\nPDFs: ${pdf_count} | HTMLs: ${html_count}"
      }
    },
    {
      "type": "section",
      "text": {
        "type": "mrkdwn",
        "text": "<file://${OUTPUT_DIR}/index.html|Open Report Index>"
      }
    }
  ]
}
EOF
)
    else
        payload=$(cat <<EOF
{
  "text": "❌ Weekly Report Failed — Week ${WEEK_NUM}, ${YEAR}",
  "blocks": [
    {
      "type": "section",
      "text": {
        "type": "mrkdwn",
        "text": "*Weekly Report Generation Failed*\nWeek: ${WEEK_NUM}, Year: ${YEAR}\nCheck systemd journal: \`journalctl -u weekly-report -n 50\`"
      }
    }
  ]
}
EOF
)
    fi

    curl -s -X POST -H 'Content-type: application/json' \
        --data "${payload}" \
        "${SLACK_WEBHOOK_URL}" >/dev/null || true
fi

# Email notification (requires msmtp or sendmail)
if [[ -n "${EMAIL_RECIPIENTS:-}" ]] && command -v msmtp >/dev/null; then
    subject=""
    body=""

    if [[ "${STATUS}" == "success" ]]; then
        subject="✅ Weekly Reports Ready — Week ${WEEK_NUM}, ${YEAR}"
        body="Weekly operations pack generated successfully.\n\nOutput: ${OUTPUT_DIR}\n\nReports: $(find "${OUTPUT_DIR}" -name "*.pdf" | wc -l) PDFs, $(find "${OUTPUT_DIR}" -name "*.html" | wc -l) HTMLs"
    else
        subject="❌ Weekly Report Failed — Week ${WEEK_NUM}, ${YEAR}"
        body="Weekly report generation failed.\n\nCheck logs: journalctl -u weekly-report -n 50"
    fi

    echo -e "Subject: ${subject}\n\n${body}" | msmtp "${EMAIL_RECIPIENTS}" || true
fi

# Log to local file
echo "$(date -Iseconds) [${STATUS}] Week ${WEEK_NUM}/${YEAR}" >> "${LAB_DIR}/logs/notify.log"