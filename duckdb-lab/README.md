# duckdb-lab — Complete Analytics & Reporting Stack

> **Scope**: DuckDB 2.0+ analytics lab — SQL (EDA → advanced → time series), ggsql visuals, Quarto + Typst reporting, automated delivery.
>
> **Start here**: [Master Index](duckdb_master_index.md) → [Foundation Notes](duckdb_notes.md) → [Visuals](ggsql_notes.md) → [2.0+ Advanced](duckdb_20_advanced.md) → [Reporting Engine](duckdb_reporting_quarto_typst.md)

---

## 📁 Project Structure

```
duckdb-lab/
├── 📚 DOCUMENTATION
│   ├── duckdb_master_index.md           # Complete learning path + progress tracker
│   ├── duckdb_notes.md                  # Foundation: EDA → Advanced → Time Series (Phases 0–4)
│   ├── join_two_csvs.md                 # Data prep: 9-step CSV combine checklist
│   ├── ggsql_notes.md                   # Grammar of Graphics in SQL (Phases 0–3)
│   ├── duckdb_20_advanced.md            # DuckDB 2.0+: VARIANT, Triggers, Sirius GPU, VSS, Spatial
│   └── duckdb_reporting_quarto_typst.md # Quarto + Typst + ggsql reporting pipeline
│
├── ⚙️ CONFIGURATION
│   ├── pins.txt                         # Version pins: duckdb=2.0.1, ggsql=0.3.x, quarto=1.11.9
│   ├── _quarto.yml                      # Quarto project config
│   └── .github/workflows/weekly-report.yml  # GitHub Actions CI/CD
│
├── 🗄️ SQL LAYER (source of truth — commit these, not .duckdb)
│   ├── sql/
│   │   ├── 00_preamble.sql              # ev/ph views + derivations
│   │   ├── 01_variant_views.sql         # VARIANT shredding (2.0+)
│   │   ├── 02_triggers.sql              # Audit, incremental MVs, quality gates (2.0+)
│   │   ├── 03_vss_embeddings.sql        # HNSW vector similarity (2.0+)
│   │   ├── 04_spatial_h3.sql            # Geospatial hotspots + H3 (2.0+)
│   │   ├── 05_iceberg_delta.sql         # Lakehouse reads (2.0+)
│   │   ├── join_csvs.sql                # CSV combine + assertions
│   │   ├── eda.sql                      # EDA checklist
│   │   ├── outliers.sql                 # Outlier consensus view
│   │   ├── standards.sql                # Thresholds + compliance
│   │   ├── audiences.sql                # Exec/Ops/Shift/QA-QI/Analyst blocks
│   │   ├── timeseries.sql               # Hourly grid + rollups + baselines
│   │   ├── exports.sql                  # COPY for Python/R handoff
│   │   └── seed_demo.sql                # Demo data for join walkthrough
│   └── data/                            # Inputs (gitignore large files)
│       ├── demo_calls.csv               # Deliberately messy for join_two_csvs.md
│       └── demo_units.csv               # Duplicate keys, whitespace issues
│
├── 🎨 VISUALIZATION LAYER (ggsql specs)
│   ├── visuals/
│   │   ├── eda_01_12.sql                # 12-plot EDA set
│   │   ├── distributions.sql            # Histogram/density/boxplot trio
│   │   ├── exec_circadian.sql           # Executive circadian line
│   │   ├── ops_heatmap.sql              # Compliance heatmap + thresholds
│   │   ├── shift_faceted.sql            # Faceted shift/agency panels
│   │   ├── forecast_overlay.sql         # Actual vs forecast + ribbon bands
│   │   └── pins.txt                     # ggsql version + writer backend
│
├── 📄 REPORTING ENGINE (Quarto + Typst)
│   ├── reports/
│   │   ├── templates/
│   │   │   ├── report.typ               # Custom Typst template (brand, layout)
│   │   │   └── brand.yml                # Colors, fonts, components
│   │   ├── weekly.qmd                   # Parameterized weekly ops pack
│   │   ├── monthly.qmd                  # Monthly executive summary
│   │   ├── forecast_bakeoff.qmd         # Model comparison (placeholder)
│   │   ├── anomaly_detection.qmd        # Outlier investigation (placeholder)
│   │   └── dashboard.qmd                # Reveal.js dashboard (placeholder)
│
├── 🤖 AUTOMATION
│   ├── scripts/
│   │   ├── render_weekly.sh             # Batch render all regions/shifts
│   │   ├── render_monthly.sh            # Monthly rollup (placeholder)
│   │   ├── notify.sh                    # Slack/email notifications
│   │   ├── notify.conf.example          # Notification config template
│   │   ├── weekly-report.service        # systemd service
│   │   └── weekly-report.timer          # systemd timer (Mon 6 AM)
│
└── ✅ SMOKE TEST
    └── run_lab.py                       # Validates SQL order, join assertions, visual lint, Quarto render
```

---

## 🚀 Quick Start

### Prerequisites

```bash
# Core
winget install DuckDB.cli                    # Windows
# brew install duckdb                        # macOS
# apt install duckdb                         # Linux

# Python
pip install duckdb==2.0.1 pandas plotly statsmodels scikit-learn matplotlib

# R (for Quarto + ggsql)
# install.packages("pak")
# pak::pak(c("duckdb", "DBI", "ggsql"))

# Quarto
pip install quarto-cli==1.11.9
# Or download from https://quarto.org/docs/download/

# Typst (bundled with Quarto 1.4+)
# quarto install typst  # if needed
```

### Run the Lab

```bash
cd duckdb-lab

# 1. Smoke test (validates SQL order, join assertions, visual lint)
python run_lab.py

# 2. Interactive SQL
duckdb analytics.duckdb
.read sql/00_preamble.sql
SELECT * FROM ev LIMIT 5;

# 3. Render a weekly report (HTML)
quarto render reports/weekly.qmd -P week_num:42 -P region:North --to html

# 4. Render PDF via Typst (fast, no LaTeX)
quarto render reports/weekly.qmd -P week_num:42 -P region:North --to typst

# 5. Batch render all regions
./scripts/render_weekly.sh 42 2026
```

---

## 🎯 Learning Phases (from Master Index)

| Phase | Focus | Files | Est. Time |
|-------|-------|-------|-----------|
| **0** | Foundation | `duckdb_notes.md` §2–§5 | 1 week |
| **0.5** | CSV Combine | `join_two_csvs.md` (full) | 1 week |
| **1** | EDA Toolkit | `duckdb_notes.md` §5, `sql/eda.sql` | 2 weeks |
| **2** | Advanced Analysis | `duckdb_notes.md` §6, `sql/standards.sql` | 2 weeks |
| **3** | Time Series SQL | `duckdb_notes.md` §7, `sql/timeseries.sql` | 3 weeks |
| **4** | ggsql Visuals | `ggsql_notes.md`, `visuals/*.sql` | 3 weeks |
| **5** | DuckDB 2.0+ | `duckdb_20_advanced.md`, `sql/01_–05_*.sql` | 3 weeks |
| **6** | Reporting Engine | `duckdb_reporting_quarto_typst.md`, `reports/*.qmd` | 3 weeks |
| **7** | Capstone | Weekly ops pack + forecast bake-off | Ongoing |

See [duckdb_master_index.md](duckdb_master_index.md) for detailed checklists.

---

## 🔑 Two Habits Worth Keeping

1. **Every join gets three numbers checked**: rows before, rows after, `SUM()` before vs after. If they disagree, the join is wrong — see `join_two_csvs.md` §2.

2. **Orphans are kept, labelled `UNKNOWN`, and flagged** with `is_orphan` so a strict view is still one `WHERE` clause away. Never drop unmatched fact rows. See `join_two_csvs.md` §3.8.

---

## 🧪 Testing & CI

```bash
# Local smoke test
python run_lab.py

# GitHub Actions (on push/schedule)
# .github/workflows/weekly-report.yml handles:
# - DuckDB 2.0.1 + extensions
# - R ggsql + Python
# - Quarto render (typst/html)
# - Artifact upload + GitHub Pages deploy
# - Slack notifications
```

---

## 📦 Key Extensions (2.0+)

| Extension | Purpose | Status |
|-----------|---------|--------|
| `vss` | Vector similarity search (HNSW) | Experimental |
| `spatial` | Geospatial (PostGIS-like) | Experimental |
| `h3` (community) | Hexagonal indexing | Active |
| `sirius` | NVIDIA GPU acceleration | Core (2.0.1) |
| `iceberg` / `delta` | Lakehouse tables | Experimental |
| `triggers` | Audit, incremental MVs | Core (2.0) |
| `VARIANT` | Semi-structured data | Core (2.0) |
| `cache_httpfs` (community) | S3 persistent cache | 📌 Pinned |

---

## 📚 Resources

- **DuckDB 2.0**: [Announcement](https://duckdb.org/2026/10/21/announcing-duckdb-200) · [Gems](https://duckdb.org/2026/10/26/gems-of-duckdb-200) · [2.0.1](https://duckdb.org/2026/11/20/announcing-duckdb-201)
- **ggsql**: [Syntax](https://ggsql.org/syntax/) · [Grammar](https://ggsql.org/get_started/grammar.html) · [R Package](https://r.ggsql.org/)
- **Quarto**: [Docs](https://quarto.org/docs/) · [Typst Guide](https://quarto.org/docs/output-formats/typst.html) · [Practical Guide](https://quarto-tdg.org/typst.html)
- **Typst**: [Docs](https://typst.app/docs/) · [PDF Standards](https://quarto.org/docs/reference/formats/pdf.html#pdf-standard)
- **Extensions**: [Core](https://duckdb.org/docs/stable/core_extensions/overview) · [Community](https://duckdb.org/community_extensions/list_of_extensions) · [Radar](https://mjboothaus.github.io/duckdb-extensions-analysis)

---

## 📝 License & Conventions

- **SQL first**: All analytics logic lives in `sql/*.sql` — committed to git, not the `.duckdb` binary
- **Parameterized**: Reports driven by Quarto params (`-P week_num:42 -P region:North`)
- **Reproducible**: `pins.txt` locks versions; `run_lab.py` validates pipeline
- **Accessible**: PDF/A-2b + PDF/UA-1 via Typst for archival + screen readers

---

*Updated 2026-12-02 for DuckDB 2.0.1 LTS + Quarto 1.11.9 + Typst 0.13*