---
type: learning-note
topic: Quarto + Typst Reporting Engine with DuckDB — End-to-End Automation
date: 2026-12-02
status: active
tags:
  - duckdb
  - quarto
  - typst
  - reporting
  - automation
  - pdf
  - html
  - ggsql
  - r
  - python
---

# Quarto + Typst Reporting Engine with DuckDB

> Goal: build a **production-grade, parameterized, multi-format reporting pipeline** — DuckDB (data) → Quarto (orchestration) → Typst (PDF) / HTML / Word / Dashboards — with ggsql visuals, R/Python compute, and scheduled delivery.
> Prerequisites: [[duckdb_notes|duckdb_notes]] (data layer), [[ggsql_notes|ggsql_notes]] (visual layer), [[duckdb_20_advanced|DuckDB 2.0+ Advanced]] (VARIANT, triggers, extensions).
> Output: `reports/` directory with reusable templates, parameterized renders, CI/CD-ready.

---

## 1. Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                        REPORTING PIPELINE                           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────────┐   │
│  │   DuckDB     │────▶│    Quarto    │────▶│   Output Formats │   │
│  │  (analytics) │     │ (orchestrator)    │                   │   │
│  └──────────────┘     └──────────────┘     │  • HTML (web)    │   │
│        │                    │              │  • PDF (Typst)   │   │
│        ▼                    ▼              │  • Word (docx)   │   │
│  ┌──────────────┐     ┌──────────────┐     │  • Dashboard     │   │
│  │   Data       │     │  Compute     │     │  • Reveal.js     │   │
│  │  • .duckdb   │     │  • R/knitr   │     │  • Slides        │   │
│  │  • Parquet   │     │  • Python    │     └──────────────────┘   │
│  │  • CSV/JSON  │     │  • ggsql     │              │             │
│  │  • Iceberg   │     │  • SQL       │              ▼             │
│  └──────────────┘     └──────────────┘     ┌──────────────────┐   │
│                                             │  Delivery        │   │
│  Parameters: -P region=West -P week=42     │  • Posit Connect │   │
│              -P format=pdf                 │  • GitHub Pages  │   │
│              --execute-daemon-restart      │  • Email/Slack   │   │
│                                             └──────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

### 1.1 Why This Stack

| Layer | Tool | Reason |
|-------|------|--------|
| **Data** | DuckDB 2.0+ | In-process OLAP, VARIANT for semi-structured, extensions (spatial, VSS, Iceberg), Sirius GPU |
| **Visuals** | ggsql | Grammar of Graphics in SQL; no context switch; Vega-Lite/ggplot2 backends |
| **Compute** | R (knitr) + Python (Jupyter) | Statistical tests, forecasting, ML — things SQL can't do |
| **Orchestration** | Quarto | Multi-language, parameterized, multi-output, CLI-driven, version-controlled |
| **PDF** | Typst | Fast (ms), modern, bundled with Quarto, PDF/A/UA compliance, no LaTeX install |
| **Scheduling** | systemd / GitHub Actions | Reliable, logged, parameterized per run |

---

## 2. Quarto + DuckDB Integration Patterns

### 2.1 SQL Chunks via knitr (R Engine)

```yaml
# _quarto.yml (project config)
project:
  type: website
  render:
    - "reports/*.qmd"
execute:
  engine: knitr  # R engine for SQL chunks
  daemon: true   # keep R session alive across chunks
```

```markdown
---
title: "Weekly Ops Pack — Week {{ week_num }}"
format:
  html: default
  typst: default
params:
  week_num: 42
  year: 2026
  region: "All"
execute:
  echo: false
  warning: false
---

```{r setup, include=FALSE}
library(DBI)
library(duckdb)
library(ggsql)
con <- dbConnect(duckdb::duckdb(), "analytics.duckdb", read_only = TRUE)
reader <- duckdb_reader(con)
```

```{sql connection=con, output=TRUE}
-- Parameterized query (Quarto params interpolate as ${{params.region}})
SELECT
    agency,
    COUNT(*) AS calls,
    ROUND(AVG(dispatch_queue_seconds), 1) AS avg_queue_s,
    ROUND(QUANTILE(dispatch_queue_seconds, 0.90), 1) AS p90_queue_s
FROM ev
WHERE ${{ if (params.region != "All") "agency = '" ~ params.region ~ "'" else "1=1" }}
  AND call_start_time >= DATE_TRUNC('week', CURRENT_DATE - INTERVAL '7 days')
GROUP BY 1 ORDER BY 2 DESC;
```

```{ggsql connection=con}
-- ggsql visual: compliance heatmap
SELECT dow, EXTRACT(HOUR FROM hour_start)::INT AS hod,
       AVG(nine_one_one_answered_20s_pct) AS compliance
FROM ph
WHERE hour_start >= DATE_TRUNC('week', CURRENT_DATE - INTERVAL '7 days')
GROUP BY 1, 2
VISUALISE hod AS x, dow AS y, compliance AS fill
DRAW tile
SCALE fill CONTINUOUS
LABEL title => '9-1-1 Answered ≤20s by Day/Hour', x => 'Hour', y => 'Day';
```

```{r teardown, include=FALSE}
dbDisconnect(con)
```
```

### 2.2 Python + DuckDB (Jupyter Engine)

```yaml
# For Python-heavy reports (forecasting, ML)
execute:
  engine: jupyter
  daemon: true
```

```markdown
---
title: "Forecast Bake-off — {{ model_name }}"
format: [html, typst]
params:
  model_name: "ets"
  horizon: 7
execute:
  engine: jupyter
---

```{python}
#| label: load-data
import duckdb
import pandas as pd
import numpy as np

con = duckdb.connect("analytics.duckdb", read_only=True)
hourly = con.execute("SELECT hour, ncalls FROM hourly ORDER BY hour").df()
con.close()
```

```{python}
#| label: fit-model
from statsmodels.tsa.holtwinters import ExponentialSmoothing

model = ExponentialSmoothing(hourly['ncalls'], trend='add', seasonal='add', seasonal_periods=24)
fit = model.fit()
forecast = fit.forecast({{params.horizon}} * 24)  # hourly steps
```

```{python}
#| label: plot-forecast
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(10, 4))
ax.plot(hourly['hour'][-168:], hourly['ncalls'][-168:], label='Actual (7 days)')
ax.plot(pd.date_range(hourly['hour'].iloc[-1], periods={{params.horizon}}*24, freq='H'),
        forecast, label='Forecast', color='red')
ax.legend()
plt.title(f"{{{{params.model_name}}}}} {{params.horizon}}-Day Forecast")
plt.tight_layout()
plt.show()
```
```

### 2.3 Hybrid R + Python (Best of Both)

```markdown
---
execute:
  engine: knitr  # primary; Python via reticulate
---

```{r}
library(reticulate)
use_python("/opt/venv/bin/python")  # or virtualenv
```

```{sql connection=con}
-- DuckDB does the heavy lifting: feature table for ML
SELECT hour, ncalls,
       LAG(ncalls, 24) OVER (ORDER BY hour) AS lag24,
       LAG(ncalls, 168) OVER (ORDER BY hour) AS lag168,
       AVG(ncalls) OVER (ORDER BY hour ROWS BETWEEN 23 PRECEDING AND CURRENT ROW) AS roll24
FROM hourly
```

```{python}
#| label: ml-model
import pandas as pd
from sklearn.ensemble import RandomForestRegressor

df = r.features  # passed from R via reticulate
X = df[['lag24', 'lag168', 'roll24']].dropna()
y = df.loc[X.index, 'ncalls']
rf = RandomForestRegressor(n_estimators=200, random_state=42)
rf.fit(X, y)
pred = rf.predict(X.tail(24))
```

```{ggsql}
-- Overlay actual vs ML forecast
SELECT hour, ncalls, 'actual' AS series FROM hourly
UNION ALL
SELECT hour, pred AS ncalls, 'rf_forecast' AS series FROM r.forecast_df
VISUALISE hour AS x, ncalls AS y, series AS color
DRAW line
LABEL title => 'Actual vs Random Forest Forecast';
```
```

---

## 3. Typst Output — Fast, Modern PDF

### 3.1 Basic Configuration

```yaml
format:
  typst:
    toc: true
    number-sections: true
    pdf-standard: ["a-2b", "ua-1"]  # PDF/A-2b archival + PDF/UA-1 accessibility
    margin: 1in
    papersize: letter
    font: "IBM Plex Sans"
    monofont: "IBM Plex Mono"
    fontsize: 11pt
    lineheight: 1.5
    keep-typ: true  # keep intermediate .typ for debugging
    template: "templates/report.typ"  # custom template (see §3.4)
```

### 3.2 Typst-Specific Features in Quarto

```markdown
---
format:
  typst:
    # Multi-column layout for dense tables
    columns: 2
    # Custom page numbering
    page-numbering: "1"
    # Brand colors
    brand: "brand.yml"
---

# Report Title

## Section with Raw Typst (for advanced layout)

```{=typst}
#set align(center)
#table(
  columns: 3,
  [Metric], [Value], [Status],
  [P90 Queue], [64s], [✅ PASS],
  [P95 Queue], [106s], [⚠️ FAIL],
)
```

## Cross-References (Typed by Typst)

See @tbl-compliance for the compliance table. Figure @fig-heatmap shows the heatmap.

```{ggsql}
#| label: fig-heatmap
#| fig-cap: "Compliance heatmap by day and hour"
SELECT ...
VISUALISE ... DRAW tile ...
```

```{sql}
#| label: tbl-compliance
#| tbl-cap: "Weekly compliance summary"
SELECT ...
```
```

### 3.3 PDF Standards & Accessibility

```yaml
format:
  typst:
    pdf-standard:
      - "a-2b"   # PDF/A-2b: archival (ISO 19005-2)
      - "ua-1"   # PDF/UA-1: accessibility (ISO 14289-1)
    # For PDF 2.0 + PDF/A-4:
    # pdf-standard: ["2.0", "a-4"]
    include-before-body:
      - text: |
          #show heading: set text(navy)
          #set par(justify: true)
```

### 3.4 Custom Typst Template (`templates/report.typ`)

```typst
// templates/report.typ — Quarto partial template
#import "@preview/quarto-utils:0.1.0": *

// Page setup
#set page(
  paper: "us-letter",
  margin: (top: 1in, bottom: 1in, left: 1in, right: 1in),
  header: [
    #align(center)[#context metadata.title]
  ],
  footer: [
    #align(center)[Page #counter(page).get() of #counter(page).final()]
  ],
  numbering: "1.1"
)

// Typography
#set text(font: "IBM Plex Sans", size: 11pt, fill: rgb("#1a1a1a"))
#set heading(numbering: "1.1", outlined: false)
#set par(justify: true, leading: 0.65em)

// Code blocks
#set raw(block: true, stroke: 0.5pt + rgb("#e0e0e0"), radius: 4pt)

// Tables
#show table: set table(stroke: 0.5pt + rgb("#cccccc"), fill: (x, y) => {
  if y % 2 == 0 { rgb("#fafafa") } else { white }
})

// Brand colors (from brand.yml)
#let brand-primary = rgb("#003f87")
#let brand-secondary = rgb("#e8e8e8")

// Figure/Table captions
#show figure.where(kind: "table"): it => {
  set align(center)
  set text(size: 10pt, weight: "bold")
  it
}
#show figure.where(kind: "image"): it => {
  set align(center)
  it
}
```

---

## 4. Parameterized Reporting — One Template, Many Outputs

### 4.1 Parameters in YAML

```yaml
params:
  week_num: 42
  year: 2026
  region: "All"
  shift: "All"
  format: "html"  # html, typst, docx, revealjs
  include_forecast: true
  include_anomalies: true
```

### 4.2 Render Commands

```bash
# Single report (HTML)
quarto render reports/weekly.qmd -P week_num:42 -P region:North --to html

# PDF via Typst
quarto render reports/weekly.qmd -P week_num:42 -P region:North --to typst

# Multiple regions (batch)
for region in North South East West Central; do
  quarto render reports/weekly.qmd \
    -P week_num:42 -P region:$region \
    --to typst \
    --output "weekly_week42_${region}.pdf" \
    --execute-daemon-restart
done

# Dashboard (Reveal.js slides)
quarto render reports/weekly.qmd -P week_num:42 --to revealjs

# All formats at once
quarto render reports/weekly.qmd -P week_num:42 --to all
```

### 4.3 Parameter Validation (R)

```r
```{r validate-params, include=FALSE}
valid_regions <- c("All", "North", "South", "East", "West", "Central")
if (!params$region %in% valid_regions) {
  stop("Invalid region: ", params$region)
}
if (params$week_num < 1 || params$week_num > 53) {
  stop("week_num must be 1-53")
}
```
```

---

## 5. ggsql Integration in Quarto

### 5.1 knitr Engine Registration

```r
```{r setup-ggsql, include=FALSE}
library(ggsql)
# Register knitr engine (auto-loaded with library(ggsql))
# Engine name: "ggsql"
```

```{ggsql connection=con}
#| label: fig-circadian
#| fig-cap: "Mean 9-1-1 Volume by Hour"
#| fig-width: 8
#| fig-height: 4
SELECT EXTRACT(HOUR FROM hour_start)::INT AS hod,
       AVG(nine_one_one_calls_received) AS mean_calls
FROM ph
WHERE hour_start >= DATE_TRUNC('week', CURRENT_DATE - INTERVAL '7 days')
GROUP BY 1
VISUALISE hod AS x, mean_calls AS y
DRAW line
DRAW rule
SETTING y => 90  # NENA 90% line (wrong scale but shows pattern)
LABEL title => 'Mean 9-1-1 Call Volume by Hour', x => 'Hour', y => 'Calls';
```

```{ggsql connection=con}
#| label: fig-compliance-heatmap
#| fig-cap: "20s Compliance by Day/Hour"
#| fig-width: 10
#| fig-height: 5
SELECT dow, EXTRACT(HOUR FROM hour_start)::INT AS hod,
       AVG(nine_one_one_answered_20s_pct) AS compliance
FROM ph
WHERE hour_start >= DATE_TRUNC('week', CURRENT_DATE - INTERVAL '7 days')
GROUP BY 1, 2
VISUALISE hod AS x, dow AS y, compliance AS fill
DRAW tile
SCALE fill CONTINUOUS
LABEL title => '9-1-1 Answered ≤20s (%) by Day/Hour';
```
```

### 5.2 ggsql Writer Backend Selection

```r
```{r ggsql-config, include=FALSE}
# Vega-Lite (default, portable JSON)
writer <- vegalite_writer()

# OR ggplot2 (publication polish, requires R ggplot2)
# writer <- ggplot2_writer()

# OR save as Vega-Lite JSON for embedding
ggsql_save(spec, "plot.vl.json")
```
```

---

## 6. Project Structure for Reporting

```
duckdb-lab/
  analytics.duckdb              # Persistent warehouse (gitignore)
  pins.txt                      # duckdb=2.0.1, quarto=1.11.9, typst=0.13, ggsql=0.3.x
  _quarto.yml                   # Project config
  sql/                          # Data layer (source of truth)
    00_preamble.sql
    01_variant_views.sql
    02_triggers.sql
    03_vss_embeddings.sql
    04_spatial_h3.sql
    join_csvs.sql
    eda.sql
    outliers.sql
    standards.sql
    audiences.sql
    timeseries.sql
    exports.sql
  visuals/                      # ggsql specs (reusable)
    eda_01_12.sql
    distributions.sql
    exec_circadian.sql
    ops_heatmap.sql
    shift_faceted.sql
    forecast_overlay.sql
  reports/
    templates/
      report.typ                # Custom Typst template
      brand.yml                 # Brand colors, logo
    weekly.qmd                  # Parameterized weekly ops pack
    monthly.qmd                 # Monthly executive summary
    forecast_bakeoff.qmd        # Model comparison report
    anomaly_detection.qmd       # Outlier investigation
    dashboard.qmd               # Reveal.js dashboard
  scripts/
    render_weekly.sh            # Batch render script
    render_monthly.sh
    deploy.sh                   # Deploy to Posit Connect / GitHub Pages
  run_lab.py                    # Smoke test (SQL + visuals lint)
  .github/
    workflows/
      weekly-report.yml         # GitHub Actions scheduled render
```

---

## 7. Automation & Scheduling

### 7.1 GitHub Actions (Weekly Render)

```yaml
# .github/workflows/weekly-report.yml
name: Weekly Ops Pack
on:
  schedule:
    - cron: '0 6 * * 1'  # Monday 6 AM UTC
  workflow_dispatch:
    inputs:
      week_num:
        description: 'ISO week number'
        required: false
        type: string

jobs:
  render:
    runs-on: ubuntu-latest
    container:
      image: rocker/verse:4.4  # R + Python + Quarto + TeX
    steps:
      - uses: actions/checkout@v4
      - name: Install DuckDB CLI
        run: |
          curl -L https://github.com/duckdb/duckdb/releases/download/v2.0.1/duckdb_cli-linux-amd64.zip -o duckdb.zip
          unzip duckdb.zip -d /usr/local/bin
      - name: Install Quarto
        run: |
          pip install quarto-cli
      - name: Rebuild analytics.duckdb
        run: |
          cd duckdb-lab
          python run_lab.py
      - name: Render Weekly Reports
        env:
          WEEK_NUM: ${{ github.event.inputs.week_num || github.run_number }}
        run: |
          cd duckdb-lab
          for region in All North South East West Central; do
            quarto render reports/weekly.qmd \
              -P week_num:${WEEK_NUM} -P region:$region \
              --to typst \
              --output "weekly_w${WEEK_NUM}_${region}.pdf" \
              --execute-daemon-restart
          done
      - name: Upload Artifacts
        uses: actions/upload-artifact@v4
        with:
          name: weekly-reports
          path: duckdb-lab/reports/*.pdf
          retention-days: 30
      - name: Deploy to GitHub Pages
        if: github.ref == 'refs/heads/main'
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./duckdb-lab/reports/_site
```

### 7.2 systemd Timer (Local/Server)

```ini
# /etc/systemd/system/weekly-report.service
[Unit]
Description=Weekly DuckDB Quarto Report
After=network.target

[Service]
Type=oneshot
User=analyst
WorkingDirectory=/opt/duckdb-lab
ExecStart=/opt/duckdb-lab/scripts/render_weekly.sh
StandardOutput=journal
StandardError=journal

# /etc/systemd/system/weekly-report.timer
[Unit]
Description=Run weekly report every Monday 6 AM

[Timer]
OnCalendar=Mon *-*-* 06:00:00
Persistent=true

[Install]
WantedBy=timers.target
```

```bash
# scripts/render_weekly.sh
#!/usr/bin/env bash
set -euo pipefail
cd /opt/duckdb-lab
WEEK=$(date -d "last monday" +%V)
YEAR=$(date -d "last monday" +%Y)

# Rebuild warehouse
python run_lab.py

# Render all regions
for region in All North South East West Central; do
  quarto render reports/weekly.qmd \
    -P week_num:$WEEK -P year:$YEAR -P region:$region \
    --to typst \
    --output "reports/weekly_${YEAR}_w${WEEK}_${region}.pdf" \
    --execute-daemon-restart
done

# Email/Slack notification
python scripts/notify.py --week $WEEK --year $YEAR
```

---

## 8. Brand & Styling (Consistent Across Formats)

### 8.1 `brand.yml`

```yaml
# brand.yml (Quarto 1.4+)
color:
  primary: "#003f87"
  secondary: "#e8e8e8"
  accent: "#c8102e"
  background: "#ffffff"
  text: "#1a1a1a"
  border: "#cccccc"
logo:
  light: "assets/logo-dark.png"
  dark: "assets/logo-light.png"
fonts:
  sans: "IBM Plex Sans"
  mono: "IBM Plex Mono"
```

### 8.2 Apply in Quarto

```yaml
format:
  html:
    brand: brand.yml
  typst:
    brand: brand.yml
  docx:
    brand: brand.yml
  revealjs:
    brand: brand.yml
```

---

## 9. Testing & Quality Gates

### 9.1 Smoke Test (`run_lab.py` Extended)

```python
# run_lab.py additions
def test_quarto_render():
    """Test that weekly.qmd renders without errors."""
    import subprocess
    result = subprocess.run([
        "quarto", "render", "reports/weekly.qmd",
        "-P", "week_num:1", "-P", "region:All",
        "--to", "typst", "--output", "test.pdf",
        "--execute-daemon-restart"
    ], capture_output=True, text=True, cwd=LAB)
    assert result.returncode == 0, f"Quarto render failed: {result.stderr}"
    assert (LAB / "reports" / "test.pdf").exists()
    (LAB / "reports" / "test.pdf").unlink()
    print("PASS quarto render")

def test_typst_output():
    """Validate PDF/A compliance with veraPDF (if installed)."""
    # Optional: veraPDF validation
    pass
```

### 9.2 Visual Regression (ggsql)

```python
# Pin ggsql writer backend in pins.txt
# ggsql_writer=vegalite
# ggsql_version=0.3.0

# Test: render spec to Vega-Lite JSON, compare hash
def test_ggsql_specs():
    import hashlib, json
    for spec_file in VISUAL_FILES:
        text = (VIS / spec_file).read_text()
        # Execute via R ggsql, capture Vega-Lite JSON
        # Compare hash to stored baseline
        pass
```

---

## 10. Delivery Channels

| Channel | Format | Tool | Use Case |
|---------|--------|------|----------|
| **Posit Connect Cloud** | HTML, PDF, Dashboard | `quarto publish posit-connect-cloud` | Scheduled, authenticated, versioned |
| **GitHub Pages** | HTML, Dashboard | `quarto publish gh-pages` | Public/team static site |
| **Email** | PDF (attachment) | `sendmail` / `msmtp` / Python `smtplib` | Executive distribution |
| **Slack** | Markdown + PNG charts | Incoming webhook / `slack-sdk` | Ops team awareness |
| **SharePoint/OneDrive** | PDF, Word | Graph API / `rclone` | Compliance archive |
| **MotherDuck** | Live dashboard | MotherDuck UI + Quack | Collaborative exploration |

---

## 11. Troubleshooting Common Issues

| Issue | Cause | Fix |
|-------|-------|-----|
| `Error: package 'ggsql' not found` | R library path | `pak::pak("ggsql")` in R setup chunk |
| `Typst compile failed: font not found` | Missing system font | Install `IBM Plex Sans` or use `font: "DejaVu Sans"` |
| `Quarto: SQL chunk connection not found` | `con` not in scope | Ensure `con` created in `setup` chunk with `include=FALSE` |
| `Parameter not interpolated in SQL` | Wrong syntax | Use `${{params.region}}` not `params$region` in SQL chunks |
| `ggsql: VISUALISE not recognized` | Engine not registered | `library(ggsql)` before first ggsql chunk |
| `PDF/A validation fails` | Metadata missing | Add `pdf-standard: ["a-2b", "ua-1"]` and ensure fonts embedded |
| `Large report times out` | `execute.daemon` stale | Add `--execute-daemon-restart` to render command |

---

## 12. Resources

- **Quarto Docs**: <https://quarto.org/docs/> (CLI, formats, parameters, publishing)
- **Typst in Quarto**: <https://quarto.org/docs/output-formats/typst.html> · <https://quarto-tdg.org/typst.html>
- **ggsql + Quarto**: <https://ggsql.org/get_started/tooling/r.html> (knitr engine)
- **DuckDB + Quarto**: <https://motherduck.com/glossary/quarto/> (SQL chunks via knitr)
- **PDF Standards**: <https://quarto.org/docs/reference/formats/pdf.html#pdf-standard>
- **Brand**: <https://quarto.org/docs/output-formats/html-brand.html>
- **GitHub Actions**: <https://quarto.org/docs/publishing/github-pages.html>
- **Posit Connect Cloud**: <https://posit.co/products/cloud/connect/>

---

## 13. Open Questions for the Lab

- [ ] **Template strategy**: One `weekly.qmd` with conditionals, or separate `weekly_exec.qmd` / `weekly_ops.qmd` / `weekly_analyst.qmd`?
- [ ] **Parameter source**: GitHub Actions inputs, external config file, or MotherDuck metadata table?
- [ ] **Forecast integration**: Pre-compute in DuckDB/Python → export Parquet → Quarto reads, or fit in Quarto Python chunks?
- [ ] **Historical archive**: Store rendered PDFs in Git LFS, S3, or MotherDuck `VARIANT` table?
- [ ] **Accessibility audit**: Run `veraPDF` on CI for every PDF render?
- [ ] **Dashboard vs Report**: When does a report become a dashboard? (Interactivity threshold)
- [ ] **Typst template**: Custom `report.typ` now, or start with Quarto defaults and refine?

*Created 2026-12-02. Update as Quarto/Typst/DuckDB versions evolve.*