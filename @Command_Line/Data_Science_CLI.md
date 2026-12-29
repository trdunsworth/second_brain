---
type: domain-note
topic: Data science & analytics from the command line — csvkit, xsv, duckdb, jq, R, Python by 12/31/2027
date: 2026-12-29
status: active
tags:
  - domain-note
  - command-line
  - cli
  - data-science
  - analytics
  - 2027-goal
---

# Data Science from the Command Line

> **Goal:** do exploratory data analysis, cleaning, and reporting entirely from the terminal — no spreadsheet GUI, no notebook UI unless unavoidable.
>
> This is the Phase 2 domain depth for [[Command_Line_Tutorial]]. The spark for this goal is [Data Science at the Command Line](https://dsatcl.jeroenjanssens.com/) (linked in journal/2026-12-29).
>
> Related: [[Command_Line_Tutorial]] · [[Command_Line_Toolkit]] §7 (data tools) · [[Linux_Terminal_Toolkit]] · [[Terminal_Fluency_Program]] · [[Emacs_Tutorial]] (ESS/R section) · [[Command_Line_Mind_Map]] (cluster knowledge graph) · [[Tmux_Tutorial]] (run analysis in panes) · [[Obsidian_CLI]] (capture results to vault)

---

## The tool stack

| Task | Tool | Why |
|------|------|-----|
| Quick CSV stats | `csvstat` / `xsv stats` | Summary without opening the file |
| Filter/select columns | `csvcut`, `xsv select`, `mlr` | Column surgery |
| Filter rows | `csvgrep`, `xsv search`, `rg` | Row-level filtering |
| Join datasets | `csvjoin`, `mlr join`, `duckdb` | SQL-style joins on files |
| SQL on files | `duckdb` | Run SQL directly on CSV/Parquet/JSON |
| JSON processing | `jq` | Parse, filter, reshape JSON |
| API → data | `curl` + `jq` | Fetch and shape in one pipeline |
| Statistical computing | `Rscript` / `R` | Headless R scripts |
| General scripting | `python` / `uv` | Python headless; `uv` for packages |
| Fast search in logs | `rg` | ripgrep for text/CSV log mining |

---

## Common patterns

### 1. Profile a dataset without opening it

```bash
csvstat data.csv
xsv stats data.csv
duckdb -c "DESCRIBE SELECT * FROM 'data.csv'"
```

### 2. Filter columns and rows

```bash
# csvkit: keep only columns date,amount,category
csvcut -c date,amount,category data.csv > clean.csv

# xsv: filter rows where status=error
xsv search -s status error data.csv

# miller: complex filter + reformatting
mlr --csv filter '$amount > 1000' then stats1 -a sum -f amount -g category data.csv
```

### 3. SQL directly on files (duckdb)

```bash
# Count rows
duckdb -c "SELECT COUNT(*) FROM 'data.csv'"

# Aggregation by group
duckdb -c "SELECT category, SUM(amount), AVG(amount) FROM 'data.csv' GROUP BY category"

# Join two CSVs
duckdb -c "
  SELECT a.id, a.name, b.amount
  FROM 'customers.csv' a
  JOIN 'orders.csv' b ON a.id = b.customer_id
"
```

### 4. JSON APIs → structured data

```bash
# Fetch and extract fields
curl -fsSL https://api.example.com/data | jq '.results[] | {id, name, value}'

# Convert JSON to CSV
jq -r '.[] | [.id, .name, .value] | @csv' data.json > data.csv

# Save once, query forever
curl -fsSL https://api.example.com/data > raw.json
jq '.results | length' raw.json
jq '.results[] | select(.priority == "high")' raw.json
```

### 5. Log forensics (text logs)

```bash
# Count error/warn lines, case-insensitive
rg -i 'error|warn' app.log | wc -l

# Top 5 error messages
rg -i 'error' app.log | cut -d' ' -f4- | sort | uniq -c | sort -rn | head -5

# Errors in a time window
rg '2026-12-29' app.log | rg -i 'error'
```

### 6. Headless R

```bash
# One-liner
R -e 'summary(read.csv("data.csv"))'

# Script
Rscript analyze.R
```

In Emacs, use `ess` (see [[Emacs_Tutorial]] ESS section) for an interactive R process inside the editor.

### 7. Headless Python

```bash
# One-liner
python -c "import pandas as pd; print(pd.read_csv('data.csv').describe())"

# Script with uv (modern package management)
uv run analyze.py
```

---

## Reproducible micro-project (exit check for Phase 2)

Build this end-to-end in the terminal:

1. **Fetch:** `curl -fsSL https://example.com/data.csv > raw.csv`
2. **Profile:** `csvstat raw.csv` or `duckdb -c "DESCRIBE SELECT * FROM 'raw.csv'"`
3. **Clean:** `csvcut -c date,amount,category raw.csv > clean.csv`
4. **Analyze:** `duckdb -c "SELECT category, SUM(amount) AS total FROM 'clean.csv' GROUP BY category ORDER BY total DESC" > summary.csv`
5. **Export:** Convert summary to Markdown: `pandoc summary.csv -t markdown -o summary.md`
6. **Capture:** `obsidian daily:append content="- [x] data analysis: $(date +%F)"` ([[Obsidian_CLI]])

**Exit check:** Run steps 1–6 without opening a spreadsheet, GUI, or browser.

---

## Backlinks

- [[Command_Line_Tutorial]] — Phase 2 is this domain
- [[Command_Line_Toolkit]] §7 — tool reference (duckdb, xsv, csvkit, jq, Rscript, python)
- [[Linux_Terminal_Toolkit]] — safety and quoting rules for data files
- [[Terminal_Fluency_Program]] — bash scripting spine for building analysis scripts
- [[Emacs_Tutorial]] — ESS for R, julia-mode, python-mode from the editor
- [[Obsidian_CLI]] — capture analysis results to the vault
- journal/2026-12-29 — original spark: [Data Science at the Command Line](https://dsatcl.jeroenjanssens.com/)

---