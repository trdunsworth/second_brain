---
type: learning-note
topic: DuckDB Master Index — Complete Learning Path from SQL to Production Reporting
date: 2026-12-02
status: active
tags:
  - duckdb
  - index
  - learning-path
  - roadmap
  - quarto
  - typst
  - ggsql
  - reporting
---

# DuckDB Master Index — Complete Learning Path

> **One page to rule them all.** This index maps the entire DuckDB learning system in this vault — from basic SQL to DuckDB 2.0+ advanced features, ggsql visualization, and a full Quarto + Typst reporting engine.
>
> **Start here** → follow the phase checklists → promote working code to `sql/` and `visuals/` → automate with Quarto.

---

## 📚 The Note Hierarchy

```
duckdb-lab/
├── 📖 duckdb_notes.md              # FOUNDATION: EDA → Advanced → Time Series (Phases 0–4)
├── 🎨 ggsql_notes.md               # VISUALS: Grammar of Graphics in SQL (Phases 0–3)
├── 🔗 join_two_csvs.md             # DATA PREP: Two-CSV combine with zero silent failures
├── ⚡ duckdb_20_advanced.md        # 2.0+ FEATURES: VARIANT, Triggers, Sirius GPU, Quack, VSS, Spatial
├── 📄 duckdb_reporting_quarto_typst.md  # REPORTING: Quarto + Typst + ggsql end-to-end pipeline
├── 🧭 duckdb_master_index.md       # THIS FILE: Navigation + progress tracker
├── sql/                            # PROMOTED SNIPPETS (source of truth)
│   ├── 00_preamble.sql
│   ├── 01_variant_views.sql        # NEW: VARIANT shredding
│   ├── 02_triggers.sql             # NEW: Audit, incremental MVs, quality gates
│   ├── 03_vss_embeddings.sql       # NEW: HNSW vector similarity
│   ├── 04_spatial_h3.sql           # NEW: Geospatial hotspots
│   ├── 05_iceberg_delta.sql        # NEW: Lakehouse reads
│   ├── join_csvs.sql
│   ├── eda.sql
│   ├── outliers.sql
│   ├── standards.sql
│   ├── audiences.sql
│   ├── timeseries.sql
│   └── exports.sql
├── visuals/                        # GGSQL SPECS (one concern per file)
│   ├── eda_01_12.sql
│   ├── distributions.sql
│   ├── exec_circadian.sql
│   ├── ops_heatmap.sql
│   ├── shift_faceted.sql
│   ├── forecast_overlay.sql
│   └── pins.txt                    # Version pins
├── reports/                        # QUARTO TEMPLATES
│   ├── templates/
│   │   ├── report.typ              # Custom Typst template
│   │   └── brand.yml               # Brand colors/logo
│   ├── weekly.qmd                  # Parameterized weekly ops pack
│   ├── monthly.qmd                 # Monthly executive summary
│   ├── forecast_bakeoff.qmd        # Model comparison
│   ├── anomaly_detection.qmd       # Outlier investigation
│   └── dashboard.qmd               # Reveal.js dashboard
├── scripts/                        # AUTOMATION
│   ├── render_weekly.sh
│   ├── render_monthly.sh
│   └── deploy.sh
├── run_lab.py                      # SMOKE TEST (SQL + visuals lint)
└── pins.txt                        # Version pins: duckdb=2.0.1, ggsql=0.3.x, quarto=1.11.9, typst=0.13
```

---

## 🎯 Learning Phases (Sequential, with Exit Checklists)

### Phase 0 — Foundation (Week 1)
**File**: `duckdb_notes.md` §2–§3, §5.1–§5.2
- [ ] Install DuckDB 2.0.1 CLI + Python/R bindings
- [ ] Run `00_preamble.sql` → create `ev`/`ph` views
- [ ] `DESCRIBE`, `SUMMARIZE`, `DOW`/`hour` derivations on a new CSV
- [ ] **Exit**: Explain why `AVG(int)` doesn't truncate in DuckDB; when to cast anyway

### Phase 0.5 — Data Combination (Week 1–2)
**File**: `join_two_csvs.md` (full) + `duckdb_notes.md` §4.3
- [ ] `SUMMARIZE` both files, prove lookup key unique
- [ ] Normalize keys identically (`lpad(trim(...))`)
- [ ] Run `join_csvs.sql` → explain 14/18/12 row counts
- [ ] **Exit**: Given any two CSVs, produce joined table with stated grain, row counts, orphan policy — no spreadsheet

### Phase 1 — EDA Toolkit (Weeks 2–3)
**File**: `duckdb_notes.md` §5.3–§5.7 + `sql/eda.sql`
- [ ] Missingness matrix + completeness KPI
- [ ] Full numeric profile (mean/median/sd/IQR/p90/p95/p99)
- [ ] Outlier flags: IQR + Z + MAD + p01/p99 + consensus view
- [ ] Spearman approximation via ranks
- [ ] Circadian + DOW rollups + histogram bins
- [ ] **Exit**: On new CSV, find worst-missing column, most skewed numeric, top outlier group — pure SQL

### Phase 2 — Advanced Analysis (Weeks 3–4)
**File**: `duckdb_notes.md` §6 + `sql/standards.sql`, `sql/audiences.sql`
- [ ] Compliance % vs NENA/NFPA thresholds (binomial inputs)
- [ ] Quantile-vs-spec + Cpk math
- [ ] Personnel scorecards (median + IQR handle time)
- [ ] Pareto with cumulative window %
- [ ] p-chart dataset (daily compliance + n)
- [ ] Queueing offered load (Erlangs)
- [ ] Contingency tables for chi-square (export → Python/R)
- [ ] Export pattern: `COPY ... TO` narrow typed CSVs
- [ ] **Exit**: Answer "what % of hours met 20s line, which shift/zone drove misses?" with SQL + one chart

### Phase 3 — Time Series in SQL (Weeks 4–6)
**File**: `duckdb_notes.md` §7 + `sql/timeseries.sql`
- [ ] Gapless hourly grid (`RANGE` + `LEFT JOIN` zero-fill)
- [ ] Daily/weekly rollups + trailing 7-day mean
- [ ] Lag features (1, 2, 24, 168) + rolling 24h mean
- [ ] Seasonal-naive (lag 24) + trailing-mean baselines
- [ ] Backtest RMSE/MAE in SQL on last day
- [ ] Forecast bands (mean ± 2σ per hour-of-day)
- [ ] Export hourly series for formal models (ARIMA/ETS/STL)
- [ ] **Exit**: 7-day-ahead baseline with intervals + backtest table, reproducible from `.sql`

### Phase 4 — ggsql Visuals (Weeks 5–7, parallel)
**File**: `ggsql_notes.md` Phases 0–3 + `visuals/*.sql`
- [ ] Grammar-to-clause map (VISUALISE/DRAW/MAPPING/SETTING/SCALE/FACET/LABEL)
- [ ] 12-plot EDA set (bars, histograms, densities, boxplots, scatters, smooths, tiles)
- [ ] Composed reporting charts: circadian line, compliance heatmap + threshold, faceted shift panels
- [ ] Time-series displays: line + ribbon bands, actual-vs-forecast overlay, seasonal facets
- [ ] **Exit**: Quarto page with `{ggsql}` blocks against `.duckdb` — exec can read in 10 seconds

### Phase 5 — DuckDB 2.0+ Advanced (Weeks 6–8)
**File**: `duckdb_20_advanced.md`
- [ ] **VARIANT**: Shred JSON payloads → analytical views → Parquet round-trip
- [ ] **Triggers**: Audit table + incremental daily MV + quality gate
- [ ] **Sirius GPU**: Install on Linux/CUDA 12 → test TPC-H query → verify fallback
- [ ] **Quack/CONNECT**: Stand up server → attach from client → shared warehouse
- [ ] **VSS**: Embedding table → HNSW index → similarity search + fuzzy join
- [ ] **Spatial + H3**: Lat/lon → hex bins → hotspot map + station coverage
- [ ] **Iceberg/Delta**: Read lakehouse tables from S3 with time-travel
- [ ] **Community extensions**: Pin `cache_httpfs`, `query_condition_cache`, `lance_conversion`

### Phase 6 — Reporting Engine (Weeks 7–9)
**File**: `duckdb_reporting_quarto_typst.md`
- [ ] Quarto project (`_quarto.yml`) with knitr + jupyter engines
- [ ] Parameterized `weekly.qmd` (region, week, format)
- [ ] ggsql knitr engine in SQL/ggsql chunks
- [ ] Typst output: PDF/A-2b + PDF/UA-1, custom template, brand.yml
- [ ] Batch render script (all regions → PDF)
- [ ] GitHub Actions workflow (scheduled + manual dispatch)
- [ ] systemd timer (local/server)
- [ ] Delivery: Posit Connect Cloud, GitHub Pages, Email/Slack

### Phase 7 — Capstone & Operations (Ongoing)
- [ ] **Weekly ops pack**: EDA views + compliance KPIs + 7-day baseline → Quarto → PDF/HTML
- [ ] **Forecast bake-off**: DuckDB feature tables → Python/R/Julia models → compare RMSE fairly
- [ ] **M/Q/Y promotion**: Weekly CTEs → persistent tables keyed on `DATE_TRUNC`
- [ ] **Documentation**: Update `pins.txt`, `README.md`, this index as phases complete

---

## ✅ Master Progress Tracker

| Phase | Status | Target Date | Notes |
|-------|--------|-------------|-------|
| 0: Foundation | ☐ | | |
| 0.5: CSV Combine | ☐ | | |
| 1: EDA Toolkit | ☐ | | |
| 2: Advanced Analysis | ☐ | | |
| 3: Time Series SQL | ☐ | | |
| 4: ggsql Visuals | ☐ | | |
| 5: DuckDB 2.0+ Advanced | ☐ | | |
| 6: Reporting Engine | ☐ | | |
| 7: Capstone | ☐ | | |

---

## 🛠 Key Commands Cheatsheet

### Daily Development
```bash
# Rebuild warehouse from SQL (deterministic)
cd duckdb-lab
python run_lab.py

# Interactive SQL
duckdb analytics.duckdb
.read sql/00_preamble.sql
SELECT * FROM ev LIMIT 5;

# Quick CSV profile
duckdb -c "SUMMARIZE SELECT * FROM 'data/new_file.csv'" -csv
```

### Quarto Rendering
```bash
# Single HTML
quarto render reports/weekly.qmd -P week_num:42 -P region:North --to html

# PDF via Typst (fast, no LaTeX)
quarto render reports/weekly.qmd -P week_num:42 -P region:North --to typst

# Batch all regions
for r in All North South East West Central; do
  quarto render reports/weekly.qmd -P week_num:42 -P region:$r --to typst \
    --output "weekly_w42_${r}.pdf" --execute-daemon-restart
done

# Dashboard
quarto render reports/dashboard.qmd -P week_num:42 --to revealjs

# Preview (live reload)
quarto preview reports/weekly.qmd -P week_num:42
```

### Version Pinning (pins.txt)
```
duckdb=2.0.1
ggsql=0.3.0
quarto=1.11.9
typst=0.13.0
sirius=cuda12
python=3.12
r=4.4
```

---

## 🔗 Cross-References (Mental Model)

```
duckdb_notes.md          ← DATA LAYER: SQL for EDA, advanced, time series
       │
       ├── join_two_csvs.md     ← PREP: Combine CSVs correctly
       │
       ├── ggsql_notes.md       ← VISUALS: Grammar of Graphics in SQL
       │       │
       │       └── visuals/*.sql   ← Reusable ggsql specs
       │
       ├── duckdb_20_advanced.md ← 2.0 FEATURES: VARIANT, triggers, GPU, VSS, spatial
       │       │
       │       ├── sql/01_variant_views.sql
       │       ├── sql/02_triggers.sql
       │       ├── sql/03_vss_embeddings.sql
       │       ├── sql/04_spatial_h3.sql
       │       └── sql/05_iceberg_delta.sql
       │
       └── duckdb_reporting_quarto_typst.md ← ORCHESTRATION: Quarto + Typst + ggsql
               │
               ├── reports/*.qmd          ← Parameterized templates
               ├── reports/templates/     ← Typst template + brand
               └── scripts/               ← Automation
```

---

## 📦 Extension Inventory (What's Loaded)

| Extension | Source | Purpose | Status |
|-----------|--------|---------|--------|
| `parquet` | Core (built-in) | Columnar I/O | ✅ Always |
| `json` | Core | Semi-structured | ✅ Always |
| `httpfs` | Core | S3/HTTP reads | ✅ Always |
| `spatial` | Core | Geospatial (PostGIS-like) | 🔄 Install/Load |
| `h3` | Community | Hexagonal indexing | 🔄 Install/Load |
| `vss` | Core | Vector similarity (HNSW) | 🔄 Install/Load |
| `sirius` | Core (2.0.1) | NVIDIA GPU acceleration | 🔄 Install/Load |
| `iceberg` | Core | Apache Iceberg tables | 🔄 Install/Load |
| `delta` | Core | Delta Lake tables | 🔄 Install/Load |
| `fts` | Core | Full-text search | 🔄 Install/Load |
| `excel` | Core | Excel I/O | 🔄 Install/Load |
| `postgres` | Core | Federated Postgres | 🔄 Install/Load |
| `cache_httpfs` | Community | S3 persistent cache | 📌 Pin in pins.txt |
| `query_condition_cache` | Community | Predicate cache | 📌 Pin in pins.txt |
| `lance_conversion` | Community | Lance format export | 📌 Pin in pins.txt |
| `duckpgq` | Community | Graph algorithms (PGQ) | 👀 Watch |
| `anofox_forecast` | Community | Forecasting in SQL | 👀 Watch |
| `anofox_statistics` | Community | Statistical tests in SQL | 👀 Watch |

---

## 🎓 Recommended Reading Order (If Time-Limited)

1. **This file** (master index) — 10 min
2. `duckdb_notes.md` §1–§5 (EDA snippets) — 2 hrs
3. `join_two_csvs.md` §0–§4 (worked example) — 1 hr
4. `ggsql_notes.md` §4–§5 (clause map + EDA plots) — 2 hrs
5. `duckdb_20_advanced.md` §2–§4 (VARIANT, Triggers, Sirius) — 2 hrs
6. `duckdb_reporting_quarto_typst.md` §2–§4 (Quarto + Typst + ggsql) — 2 hrs
7. Promote snippets to `sql/` and `visuals/` as you go
8. Run `python run_lab.py` after each promotion

---

## 🚨 Common Pitfalls (Quick Reference)

| Pitfall | Symptom | Prevention |
|---------|---------|------------|
| Fan-out join | Row count ↑, SUM ↑ | `GROUP BY key HAVING COUNT(*) > 1` on lookup *before* join |
| Key mismatch | NULLs in joined cols | `lpad(trim(key), N, '0')` on **both** sides |
| Type drift | `01234` → `1234` | `columns = {'zip': 'VARCHAR'}` in `read_csv` |
| Silent orphan loss | `LEFT JOIN` + `WHERE dim.col IS NULL` | Use `ANTI JOIN` or move predicate to `ON` |
| Non-deterministic dedup | `ROW_NUMBER()` no `ORDER BY` | Always `ORDER BY` tiebreaker |
| JSON vs VARIANT | Future migration pain | Use `VARIANT` for new semi-structured data |
| ggsql alpha drift | Spec breaks on upgrade | Pin version in `pins.txt`; run `ggsql_validate` |
| Quarto param not in SQL | `${{params.x}}` not interpolated | Use `${{params.x}}` not `params$x` in SQL chunks |
| Typst font missing | Compile error | Install `IBM Plex Sans` or fallback to `DejaVu Sans` |
| PDF/A fails | veraPDF rejects | `pdf-standard: ["a-2b", "ua-1"]` + embedded fonts |

---

## 🔮 Future Enhancements (Backlog)

- [ ] **DuckLake**: Managed lakehouse with ACID snapshots (`ATTACH 'ducklake:...'`)
- [ ] **Arrow Flight**: Zero-copy DataFrame exchange with Polars/Pandas (`arrow` extension)
- [ ] **pg_duckdb**: Embed DuckDB in Postgres for hybrid OLTP/OLAP
- [ ] **MotherDuck**: Cloud workspace for team collaboration + Quack
- [ ] **Evidence.dev**: SQL + Markdown dashboard alternative to Quarto
- [ ] **dbt-duckdb**: Models, tests, lineage when `sql/` > 20 files
- [ ] **Observable/Quarto WebAssembly**: Browser-based interactive reports
- [ ] **LLM-in-SQL** (`flockmtl`, `ai` extensions): `SELECT flock_chat('summarize', notes)`

---

## 📌 Quick Links

| Resource | URL |
|----------|-----|
| DuckDB 2.0.0 Announcement | <https://duckdb.org/2026/10/21/announcing-duckdb-200> |
| DuckDB 2.0.1 Announcement | <https://duckdb.org/2026/11/20/announcing-duckdb-201> |
| Gems of 2.0 | <https://duckdb.org/2026/10/26/gems-of-duckdb-200> |
| VARIANT Docs | <https://duckdb.org/docs/stable/sql/types/variant.html> |
| Triggers Docs | <https://duckdb.org/docs/stable/sql/statements/create_trigger.html> |
| Sirius (GPU) | <https://duckdb.org/docs/stable/core_extensions/sirius.html> |
| Quack Protocol | <https://duckdb.org/docs/stable/extensions/quack.html> |
| ggsql Syntax | <https://ggsql.org/syntax/> |
| Quarto Typst Guide | <https://quarto.org/docs/output-formats/typst.html> |
| Quarto Practical Guide (PDF) | <https://quarto-tdg.org/typst.html> |
| Community Extensions | <https://duckdb.org/community_extensions/list_of_extensions> |
| Extension Radar | <https://mjboothaus.github.io/duckdb-extensions-analysis> |

---

*Created 2026-12-02. Update this index as each phase completes. The goal: every analytical question becomes a reproducible `.sql` → `.qmd` → PDF/HTML pipeline.*