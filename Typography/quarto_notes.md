---
type: learning-note
topic: Quarto parameterized reporting (Word + PDF) for all audiences
date: 2026-09-25
status: active
tags:
  - quarto
  - reporting
  - reproducibility
  - learning-plan
---

# Quarto Notes — Parameterized Reports for Every Audience

> Goal: turn analysis into **auditable weekly reports (Word + PDF), one per audience**, from a single parameterized source.
> This is the last mile of the Reporting Engine: [[Reporting Engine/TODO|TODO.md]] lists *"Quarto weekly PDF report per audience"* under Later, and every language spec (`PYTHON.md` §9, `R.md` §9, `JULIA.md` §9, `SQL.md` §9) names the static Quarto report as the auditable artifact that dashboards orbit around. Nothing in the vault teaches the pipeline itself — this note fills that gap.
> Related: [[julia_notes|julia_notes]] (compute), [[duckdb_notes|duckdb_notes]] (data), [[ggsql_notes|ggsql_notes]] (visuals), [pdf_export_wrapper.qmd](../Templates/pdf_export_wrapper.qmd) (thin Typst wrapper), [[DMA_theme/README|DMA Theme]] (brand + palettes)

## How to use this note

1. Work top-to-bottom through **§2 Setup** once (Quarto 1.9.38 is already on this machine — verify with `quarto --version`).
2. Then follow **§3 Learning Plan** in order — each phase has an exit checklist.
3. Copy snippets from §5–§7 into a scratch project (`quarto-lab/`) and render them.
4. Track progress in **§10 Tracker**.

> Mindset: one parameterized template × (5 audiences × 4 periods) = 20 reports from one source. Parameters pick the audience and the week; the document picks the narrative, tables, and figures. If a number is challenged, you re-render — never hand-edit output.

---

## 1. Why Quarto for this job

| Strength | What it means for you |
|----------|-----------------------|
| Single source → Word + PDF | One `.qmd` renders to `docx` (editable, for ops mark-up) and PDF via Typst (archival, for execs). No parallel maintenance. |
| Four engines, one syntax | Python (Jupyter), R (knitr), Julia (`julia` engine), SQL-adjacent via exports — matches your whole stack. Mixed-engine projects work. |
| Parameters (`-P`) | `-P audience:ops -P week:2026-08-10` re-renders the same template per audience/period. This is the M/Q/Y scaling mechanism (Goals 5–6). |
| Typst PDFs, no LaTeX required | Quarto bundles the Typst CLI: fast compiles, no TinyTeX dependency unless you need LaTeX-specific features. |
| Tables that survive Word | `great_tables` (Python), `gt`/`gtsummary`/`flextable` (R) render natively in both HTML preview and docx/PDF outputs. |
| Projects + includes | `_quarto.yml` + `{{< include >}}` partials share KPI definitions, methods appendices, and threshold tables across all 20 reports. |
| Honest gaps | Word styling is coarser than PDF (custom Typst components don't transfer); cross-engine parameter plumbing differs per engine (§4.1); first render of a Julia document pays precompilation. |

---

## 2. Setup (do once, ~30 min)

### 2.1 Verify the toolchain

```powershell
quarto --version          # 1.9.38 on this machine
quarto check              # engines found: jupyter? knitr? julia?
```

| Engine | Requires | Check |
|--------|----------|-------|
| Python (Jupyter) | `jupyter` + `pip install great_tables plotnine pandas duckdb` | `quarto check jupyter` |
| R (knitr) | R + `install.packages(c("rmarkdown","knitr","gt","ggplot2"))` | `quarto check knitr` |
| Julia | Julia 1.10+ (engine runs via QuartoNotebookRunner.jl — no IJulia needed) | `quarto check julia` |
| PDF | Typst (bundled with Quarto — nothing to install) | render any `format: typst` doc |

> Recommendation: use `format: typst` for PDFs (zero extra installs, second-scale renders). Reach for LaTeX/TinyTeX only if a journal or AHJ mandates it.

### 2.2 Project pattern (always a project, never lone files)

```yaml
# _quarto.yml — one project, all audiences and periods
project:
  type: default
  output-dir: _out

format:
  docx:
    reference-doc: assets/reference.docx   # branded Word styles (optional, §6.4)
  typst:
    margin: {top: 2cm, bottom: 2cm, left: 2.5cm, right: 2.5cm}
    fontsize: 11pt
```

Render discipline: always from the project root so relative paths (`data/`, `../duckdb-lab/analytics.duckdb`) resolve identically on every machine.

---

## 3. Learning Plan

Total: **~3–4 weeks at 3–4 hrs/week**. Faster than the analysis tracks — your Julia/DuckDB/ggsql work supplies all content; this track is packaging.

### Phase 0 — First document (2–3 hrs)

**Learn:** YAML front matter, code-cell options (`#|`), `echo: false` discipline, HTML preview loop (`quarto preview`), dual `docx` + `typst` render.

- [ ] Render the minimal doc in §5.1 to both outputs.
- [ ] Exit check: explain what `echo: false`, `warning: false`, `fig-cap` each control, and why reports set them project-wide.

### Phase 1 — Audience report anatomy (Weeks 1–2, core focus #1)

**Learn:** the repeating structure every audience report shares — title block → KPI scorecard table → 2–3 figures with reference lines → findings bullets → methods appendix. KPI tables via `great_tables` (Python) / `gt` (R).

- [ ] Build one ops report: compliance KPI table + circadian figure + heatmap + NENA/NFPA appendix.
- [ ] Exit check: a non-technical reader can state the week's verdict from page 1 alone.

See **§5 Report Snippets**.

### Phase 2 — Parameters + batch rendering (Weeks 2–3, core focus #2)

**Learn:** per-engine parameter declaration (Jupyter `parameters` tag vs knitr `params:` vs Julia `params:`), `-P key:value` overrides, `--execute-params params.yml`, and a batch script that renders the audience × period matrix.

- [ ] Parameterize one doc by `audience` + `week_start`; render 2 audiences × 2 weeks = 4 outputs from one source.
- [ ] Exit check: `quarto render weekly.qmd -P audience:shift -P week_start:2026-08-10 --to docx` works from a clean checkout.

See **§6 Advanced Snippets**.

### Phase 3 — Project hardening (Week 3–4, core focus #3)

**Learn:** shared partials (`{{< include >}}`), `reference-doc` branding, `cache`/`freeze` for slow figures, conditional content (`when-format`), reproducibility appendix (seeds, package versions, data hash).

- [ ] Extract methods + thresholds into includes shared by all reports; freeze the slowest figure.
- [ ] Exit check: a full `_out/` rebuild from scratch with no absolute paths and no manual steps.

### Phase 4 — Capstone (ongoing)

1. **Weekly ops pack**: parameterized template rendering exec/ops/shift/QA/analyst variants for one real week, tables via `great_tables`/`gt`, figures from `duckdb-lab` views.
2. **M/Q/Y promotion**: same template with `period: month|quarter|year` + wider date window.
3. **Brand pass**: DMA palette in tables/figures (`Reporting Engine/palettes/`) + `reference-doc` for Word.

---

## 4. Engine / Format / Table Map

### 4.1 Parameters by engine (same idea, three dialects)

| Engine | Declare | Use in code | Render override |
|--------|---------|-------------|-----------------|
| Jupyter (Python) | Cell tagged `parameters` with defaults (`audience = "ops"`) | `audience` directly | `quarto render doc.ipynb -P audience:shift` |
| knitr (R) | YAML `params: {audience: ops, week_start: 2026-08-10}` | `params$audience` | Same `-P` flag |
| Julia | YAML `engine: julia` + `params:` (keys must be valid Julia names — `week_start` ok, `week-start` not) | `audience` directly | Same `-P` flag |

Batch alternative: `quarto render weekly.qmd --execute-params params-ops.yml` for file-driven runs.

### 4.2 Formats

| Format | Use | Notes |
|--------|-----|-------|
| `docx` | Ops/shift mark-up, email circulation | Style via `reference-doc`; keep styling simple — Word ignores Typst components |
| `typst` (PDF) | Exec archive, QA audit record | Bundled CLI, fast; margins/fonts in YAML; PDF/A options (`pdf-standard`) available |
| `html` | Preview + internal sharing | `quarto preview` loop; `code-fold` for analyst variant |

### 4.3 KPI tables

| Engine | Package | Notes |
|--------|---------|-------|
| Python | `great_tables` (`GT`) | Native in Quarto docs; `fmt_number`, conditional coloring, `gtsave` |
| R | `gt`, `gtsummary`, `flextable` | `gt` for scorecards; `flextable` when Word fidelity is paramount |
| Julia | `PrettyTables.jl` | Text/HTML backends; for publication tables prefer exporting to Python/R layer |

---

## 5. Report Snippets

### 5.1 Minimal dual-output document

```markdown
---
title: "Weekly 9-1-1 Operations — {{week}}"
author: "DMA Reporting Engine"
date: last-modified
params:
  audience: ops
  week_start: 2026-08-10
format:
  docx: default
  typst:
    margin: {top: 2cm, bottom: 2cm, left: 2.5cm, right: 2.5cm}
    fontsize: 11pt
execute:
  echo: false
  warning: false
---

## Verdict

{{< include _partials/verdict.qmd >}}

```{python}
#| label: tbl-kpi
#| tbl-cap: "Answering-line compliance vs NENA/APCO thresholds"
import duckdb
con = duckdb.connect("../duckdb-lab/analytics.duckdb")
kpi = con.execute("SELECT * FROM weekly_kpi WHERE week = $week_start").fetchdf()
kpi
```
```

```powershell
quarto preview weekly.qmd            # live HTML while editing
quarto render weekly.qmd --to docx   # Word only
quarto render weekly.qmd --to typst  # PDF only
```

### 5.2 Parameters per engine

````markdown
**Jupyter/Python** — tag the defaults cell `parameters`:
```{python}
#| tags: [parameters]
audience = "ops"
week_start = "2026-08-10"
```
Override: `quarto render weekly.ipynb -P audience:shift -P week_start:2026-08-10`

**knitr/R** — YAML only:
```yaml
params:
  audience: ops
  week_start: 2026-08-10
```
Use as `params$audience` in `{r}` cells. Same `-P` overrides.

**Julia** — YAML + `engine: julia`:
```yaml
engine: julia
params:
  audience: ops
  week_start: "2026-08-10"
```
Use `audience` directly in `{julia}` cells. Same `-P` overrides.
````

### 5.3 Batch render (audience × period matrix)

```powershell
# render-all.ps1 — 5 audiences x 1 week = 5 reports, both formats
$audiences = @("exec","ops","shift","qa","analyst")
foreach ($a in $audiences) {
  quarto render weekly.qmd -P audience:$a -P week_start:2026-08-10 `
    --output-file "$a-2026-08-10.docx" --to docx
  quarto render weekly.qmd -P audience:$a -P week_start:2026-08-10 `
    --output-file "$a-2026-08-10.pdf" --to typst
}
```

### 5.4 KPI scorecard tables

```python
# Python — great_tables (renders in docx + PDF + HTML)
from great_tables import GT
(GT(kpi)
 .fmt_number(columns=["pct_20s", "pct_15s"], decimals=1)
 .fmt_number(columns=["p90_queue"], decimals=0)
 .tab_header(title="Answering & Processing Compliance"))
```

```r
# R — gt (same role)
library(gt)
kpi |>
  gt() |>
  fmt_number(columns = c(pct_20s, pct_15s), decimals = 1) |>
  tab_header(title = "Answering & Processing Compliance")
```

### 5.5 Shared partials (write once, include everywhere)

```markdown
<!-- _partials/thresholds.qmd — NENA/NFPA lines, shared by all 20 reports -->
| Standard | Threshold |
|----------|-----------|
| NENA answering | 90% ≤ 15s, 95% ≤ 20s |
| NFPA 1710 alarm | 64s (90th), 106s (95th) |
```

```markdown
<!-- in weekly.qmd -->
## Methods & thresholds

{{< include _partials/thresholds.qmd >}}
```

---

## 6. Advanced Snippets

### 6.1 Audience-conditional narrative (one template, five voices)

````markdown
```{python}
#| output: asis
lead = {"exec": "Demand was typical; answering held above the NENA line.",
        "ops": "20s compliance averaged 90.4%; Tuesday 14:00–16:00 needs review.",
        "shift": "Night shift median handle time ran 8% above Day.",
        "qa": "UNDEFINED dispositions ticked up to 30.6%; see §4.",
        "analyst": "See appendix for backtests and bootstrap CIs."}[audience]
print(lead)
```
````

### 6.2 Format-conditional content (`when-format`)

```markdown
::: {when-format="html"}
Interactive preview figure (Plotly) — omitted from print outputs.
:::

::: {when-format="typst"}
Print-grade figure with full caption and reference lines.
:::
```

### 6.3 Cache + freeze (slow figures render once)

```yaml
execute:
  cache: true        # re-runs only changed cells
  freeze: auto       # frozen outputs committed; rebuilds skip execution
```

> Rule: freeze forecasts and bootstrap figures; never freeze the verdict paragraph — it must recompute from current data.

### 6.4 Word branding (`reference-doc`)

1. Render once, open the docx, restyle Normal/Heading/Table styles with DMA fonts/colors.
2. Save as `assets/reference.docx`, reference it in `_quarto.yml`.
3. All future renders inherit the styles — no per-report formatting.

### 6.5 Reproducibility appendix (every auditable report ends with this)

````markdown
## Appendix — reproducibility

- Data snapshot hash: `{python} print(hashlib.sha256(open("../duckdb-lab/data/ev.csv","rb").read()).hexdigest()[:12])`
- Week window: `{python} print(week_start)` · Audience: `{python} print(audience)`
- Random seeds: bootstrap 7, backtest deterministic (see [[julia_notes|julia_notes]] §6.5)
- Package lock: `Project.toml` / `Manifest.toml` (Julia), `requirements.txt` (Python)
````

---

## 7. Time-Series Reporting Patterns

```markdown
## 7-day outlook (exec + ops)

- Figure: daily volume line + seasonal-naive band (from [[duckdb_notes|duckdb_notes]] §7.5 `hod_bands` view; overlay exported SARIMA/ETS forecast as second series per [[ggsql_notes|ggsql_notes]] §7).
- Table: forecast vs actual with RMSE/MAPE per horizon (metrics from [[julia_notes|julia_notes]] §7.4).
- Rule: report the backtest error next to every forecast — a forecast without its RMSE is a rumor.

## M/Q/Y promotion (Goals 5–6)

- Same template, wider window: `-P period:month -P week_start:2026-08-01`.
- The SQL layer re-aggregates (`DATE_TRUNC('month', ...)`); the document only changes titles and window text.
- Keep threshold constants in one place (`standards.sql`); reports never hard-code 15s/20s/64s.
```

---

## 8. Quarto Gotchas

| Habit | Quarto reality |
|-------|---------------|
| Pretty Word output | Word honors `reference-doc` styles only — Typst components, custom callout CSS, and fine layout stay in PDF/HTML. Design tables/figures to survive all three. |
| PDF engine choice | `typst` = bundled, fast, no LaTeX. Only install TinyTeX if an AHJ/journal demands LaTeX features. |
| Julia first render | Pays precompilation once per env; `freeze: auto` or pre-warmed environments fix CI pain. |
| Parameter plumbing | Jupyter needs a tagged `parameters` cell; knitr/Julia use YAML `params:` — same `-P` flag, different declaration. Test each engine once. |
| `echo` discipline | Set `execute: {echo: false, warning: false}` project-wide; opt individual cells back in for the analyst variant only. |
| Paths | Render from project root, always. `../duckdb-lab/...` breaks the moment someone renders from inside `reports/`. |
| Papermill injection | Jupyter overrides inject a cell after the `parameters` cell — keep defaults runnable so plain `quarto render` (no `-P`) still works. |
| Frozen staleness | `freeze` skips execution — a frozen verdict can lie about new data. Freeze figures, never conclusions. |
| Cross-refs | Label tables/figures (`#| label: tbl-kpi`, `#| label: fig-circadian`) and reference with `@tbl-kpi` — renumbering is then automatic across all 20 reports. |

---

## 9. Project Layout (recommended)

```
quarto-lab/
  _quarto.yml            # formats (docx + typst), execute defaults, output-dir
  weekly.qmd             # parameterized template (audience x week_start x period)
  _partials/
    verdict.qmd          # audience-conditional lead (per §6.1)
    thresholds.qmd       # NENA/NFPA table (single source of truth)
    methods.qmd          # shared methods appendix
    reproducibility.qmd  # hash / seeds / locks (§6.5)
  assets/
    reference.docx       # branded Word styles (§6.4)
  params/
    ops.yml / exec.yml / shift.yml / qa.yml / analyst.yml   # file-driven runs
  _out/                  # rendered reports (gitignore; rebuild from source)
  render-all.ps1         # audience x period batch script (§5.3)
```

Convention: source (`.qmd`, partials, params) is committed; outputs (`_out/`) are rebuilt, never edited.

---

## 10. Progress Tracker

- [ ] Phase 0: minimal doc renders to both docx and typst-PDF from project root
- [ ] Phase 1: one ops report — KPI table + 2 figures + verdict + methods appendix
- [ ] Phase 1: same source renders a readable Word doc (no broken tables/figures)
- [ ] Phase 2: `audience` + `week_start` parameters drive 4+ outputs from one source
- [ ] Phase 2: batch script renders the full audience set unattended
- [ ] Phase 3: shared partials + reference-doc + frozen slow figures
- [ ] Phase 3: reproducibility appendix on every report (hash + seeds + locks)
- [ ] Capstone: weekly pack or M/Q/Y promotion finished

## 11. Resources (short, high-signal)

- Quarto docs: [Parameters](https://quarto.org/docs/computations/parameters.html) (per-engine dialects + `-P`/`--execute-params`), [Typst basics](https://quarto.org/docs/output-formats/typst.html) (bundled PDF engine), [Parameterized reports in Python](https://quarto.org/docs/blog/posts/2025-07-24-parameterized-reports-python/index.html) (Papermill pattern + batch script).
- Tables: `great_tables` ([PyPI](https://pypi.org/project/great-tables/)) for Python, `gt`/`flextable` for R.
- In-vault: [pdf_export_wrapper.qmd](../Templates/pdf_export_wrapper.qmd) (minimal Typst front matter), [[Reporting Engine/TODO|TODO.md]] Later section (the deliverables this unlocks), `Reporting Engine/palettes/` (DMA colors for tables/figures).

---

## 12. Open Questions

- [ ] First report: ops weekly (widest use) or exec one-pager (highest visibility)?
- [ ] `reference-doc` branding now, or ship unbranded v0.1 and style after content settles?
- [ ] Primary PDF engine: Typst (fast, bundled) vs TinyTeX (LaTeX compatibility) — decide before `_quarto.yml` freezes.
- [ ] Build `quarto-lab/` scaffold next (mirroring `julia-eda-lab/`, `duckdb-lab/`), or prototype inside Reporting Engine first?

*Created 2026-09-25. Update §10 as phases complete; promote working partials from snippets into `quarto-lab/_partials/`.*

---

## 13. Advanced Programming — Core Concepts

This section moves past "render one template" into the programmable surface Quarto exposes: cell-level options, the execution model, custom output formats, Lua filters, programmatic rendering from Python/R/Julia, and project orchestration. Treat Quarto as a build system, not just a document renderer.

### 13.1 Cell-level options (`#|` and YAML)

Every code cell carries an options block. These stack in priority order: document `execute:` → cell `#|` → command-line. Common production options:

| Option | Values | What it controls |
|--------|--------|------------------|
| `echo` | true/false | Show source in output |
| `eval` | true/false | Run the cell at render time |
| `warning`/`message` | true/false | Surface engine chatter |
| `cache` | true/false | Store output; skip re-run unless inputs change |
| `freeze` | true/"auto" | Commit frozen output; skip execution entirely on rebuild |
| `output` | asis/tex/html/markdown/none | Pass raw text through to the target format |
| `fig-cap` | string | Figure caption (auto-numbered with `#| label:`) |
| `label` | string | Anchor for cross-references (`@fig-label`) |
| `tbl-cap` | string | Table caption |
| `error` | true/false | Continue render when the cell errors (default false) |
| `engine` | python/r/julia/observable/stan/… | Override document engine for one cell |

```python
#| label: fig-volume
#| fig-cap: "Daily call volume with 95% band"
#| echo: false
#| cache: true
import plotnine as p9
...
```

Cross-references resolve at render time and renumber automatically — safe across all 20 audience reports.

### 13.2 The execution model

Quarto renders in four stages: **parse → execute → convert → write**.

1. **Parse** — reads front matter, resolves `{{< include >}}`, expands parameters.
2. **Execute** — runs each code cell through its engine (Jupyter, knitr, Julia engine), honoring `cache`/`freeze`.
3. **Convert** — Pandoc/Typst intermediate; cell outputs become tables, figures, raw HTML/Tex.
4. **Write** — emits docx/typst/html/revealjs to `output-dir`.

Implication: `cache` is checked in stage 2; `freeze` makes stage 2 a no-op for committed outputs. If you change data but not the `.qmd`, a cached cell still re-runs only if its input file mtime changed; Quarto tracks cell dependencies via hashes when possible.

### 13.3 Parameters as a programming interface

Parameters are not just text substitution. They are real variables in the execution environment:

- **Jupyter/Python**: cell tagged `parameters` runs first; `-P` overrides inject into that cell's namespace.
- **knitr/R**: `params` list; access via `params$audience` or `params[["audience"]]`.
- **Julia**: keys become bindings in `Main`; hyphens invalid (`week_start` OK, `week-start` not).

Advanced patterns:

**Typed parameters with defaults and validation** (Python example):

```python
#| tags: [parameters]
audience = "ops"
week_start = "2026-08-10"
period = "week"   # week | month | quarter | year

assert audience in {"exec","ops","shift","qa","analyst"}
assert period in {"week","month","quarter","year"}
```

**File-driven batch** (no CLI flag per report):

```powershell
# params-exec.yml
audience: exec
week_start: 2026-08-10
period: week

quarto render weekly.qmd --execute-params params-exec.yml --to typst
```

**Dynamic parameter generation** — generate `params/*.yml` from a control table, then loop:

```powershell
$matrix = @(
  @{audience="exec"; week="2026-08-10"; period="week"},
  @{audience="ops";  week="2026-08-10"; period="week"},
)
foreach ($m in $matrix) {
  $m | ConvertTo-Json | Set-Content "params/$(($m.audience)).yml"
  quarto render weekly.qmd --execute-params "params/$($m.audience).yml" `
    --output-file "$($m.audience)-$($m.week).pdf" --to typst
}
```

### 13.4 Conditional content

`when-format` blocks (already in §6.2) let you ship HTML-only interactivity and print-only figures from one source:

```markdown
::: {when-format="html"}
```{python}
#| echo: false
import plotly.express as px
...
```
:::

::: {when-format="typst"}
![Print-grade figure](fig-volume.png){fig-cap="Full caption for PDF"}
:::
```

Combine with parameters for audience-conditional narrative:

```markdown
::: {when-audience="exec"}
High-level summary bullets only.
:::

::: {when-audience="ops"}
Shift-level detail with drill-down table.
:::
```

> Note: `when-audience` is not a native Quarto keyword — implement it via a `{python}` cell printing `asis` output, or via a Lua filter (§13.8). Native conditionals are format-based (`when-format`), engine-based (cell `engine`), and parameter-driven (`if audience == "…"`).

---

### 13.5 Custom output formats

Quarto formats are Pandoc/Lua/Typst templates under the hood. You can ship a custom format as a directory:

```
formats/
  dma-report/
    _format.yml
    template.docx      # reference doc for Word
    template.typ       # Typst skeleton
    brand.lua          # Lua filter
```

`_format.yml`:

```yaml
format:
  docx:
    reference-doc: template.docx
  typst:
    template: template.typ
    pdf-standard: ["a-2b", "ua-1"]
  html:
    theme: dma-theme.scss
    include-in-header: header.html
```

Use it: `format: dma-report` or `format: [dma-report, docx]`. Custom formats are the cleanest way to enforce company branding at scale — one `_format.yml` consumed by every report project.

### 13.6 Programmatic rendering (not just the CLI)

Quarto is callable from your analysis languages, which matters when the report is one step in a larger pipeline:

**Python** (`quarto` PyPI package):

```python
import quarto
quarto.render("weekly.qmd", execute_params={"audience": "exec", "week_start": "2026-08-10"}, to="typst")
```

**R** (`quarto` CRAN package):

```r
quarto::quarto_render("weekly.qmd",
  execute_params = list(audience = "ops", week_start = "2026-08-10"),
  output_format = "typst",
  output_file = "ops-2026-08-10.pdf")
```

**Julia** — shell out or use `Quarto.jl` when available; otherwise `run(`quarto render …`)`.

Programmatic rendering lets a DuckDB ETL job trigger a report render on completion, with parameters pulled straight from the query result.

### 13.7 Project types beyond `default`

| `project.type` | Best for | Render unit |
|---|---|---|
| `default` | One-off reports | single `.qmd` |
| `website` | Multi-page reporting portal (`duckdb-lab/_quarto.yml` already uses this) | directory of `.qmd` |
| `book` | Multi-chapter customer guides | chapters merged per format |
| `dashboard` | Shiny/Observable/Python interactive dashboards | server-rendered |
| `revealjs` | Slide decks | single `.qmd` with slide breaks (`---`) |

Render scope: `quarto render` (whole project) vs `quarto render file.qmd` (one document). Websites support `render:` include/exclude lists in `_quarto.yml` — useful for CI that only rebuilds changed reports.

### 13.8 Lua filters (advanced customization)

When YAML and cell options aren't enough, a Lua filter transforms the Pandoc AST between convert and write. Drop `filters/brand.lua` next to the project and reference it:

```yaml
format:
  typst:
    filters:
      - filters/brand.lua
```

Typical uses: rewrite table headers to DMA style, inject page headers/footers, convert specific Div blocks to callout boxes, add watermark to executive PDFs. Filters run identically across engines, making them the portable customization layer.

---

## 14. Output Formats Deep Dive

### 14.1 Typst (PDF) — production default

Quarto bundles Typst; no LaTeX install. Key options:

```yaml
format:
  typst:
    toc: true
    number-sections: true
    pdf-standard: ["a-2b", "ua-1"]   # PDF/A compliance for audit records
    margin: 1in
    papersize: letter
    fontsize: 11pt
    lineheight: 1.5
    keep-typ: true                  # retain .typ source for debugging
    template: reports/templates/report.typ   # custom skeleton
    mainfont: "TeX Gyre Termes"
    fontsize: 11pt
```

`pdf-standard` values include `a-1b`, `a-2b`, `a-3b`, `ua-1`, `ua-2`, `x-1`, `x-1a`, `x-2`, `x-2a`, `x-4`, `x-4r`, `p-1`. For customer-facing archival PDFs, `a-2b` or `ua-1` is the safe choice.

Custom Typst template (`report.typ`):

```typ
#import "@preview/quarto-typst:0.1.0": *

#show page: it => {
  page(margin: 1in),
  header([DMA — Internal]),
  footer([Page {counter.page} of {counter.pages}])
}
```

Compile speed: Typst renders in seconds; TinyTeX/LaTeX in minutes. Only reach for LaTeX if a customer or AHJ mandates it.

### 14.2 DOCX (Word)

Word output honors `reference-doc` styles only. Typst components, custom callout CSS, and fine typography do **not** transfer. Design tables/figures to survive all three outputs.

```yaml
format:
  docx:
    reference-doc: assets/reference.docx   # build once, reuse everywhere
    toc: true
    number-sections: true
```

Building `reference.docx`: render a doc once to docx, open in Word, restyle Normal/Heading 1–3/Table/Caption with DMA fonts/colors, save as `assets/reference.docx`. Every future render inherits it.

### 14.3 HTML

Best for preview and internal sharing. Options:

```yaml
format:
  html:
    theme: cosmo        # or custom dma-theme.scss
    toc: true
    code-fold: true     # analysts can expand code
    code-tools: true    # copy/download buttons
    embed-resources: true   # single-file HTML for email
    lightbox: true      # click figures to enlarge
```

`code-fold: true` is the analyst variant; exec reports should set `echo: false` project-wide so no code leaks to customers.

### 14.4 RevealJS (slides)

```yaml
format:
  revealjs:
    theme: simple
    transition: slide
    slide-number: true
    chalkboard: true
    menu: true
```

Slide breaks: `---` between slides. Fragments (`> `. incremental) reveal bullets one at a time.

### 14.5 Format matrix — which to ship

| Audience | Format | Rationale |
|----------|--------|-----------|
| Executives | typst (PDF) | Archival, PDF/A, no editable temptation |
| Ops/shift | docx | Mark-up, email circulation, comments |
| QA/auditors | typst + docx | PDF for record, docx for notes |
| Analysts | html | `code-fold`, interactive figures, repro appendix |
| All-hands deck | revealjs | Slides from same source |

---

## 15. Projects, Includes, and Partial Management

### 15.1 `_quarto.yml` anatomy (advanced)

```yaml
project:
  type: default
  output-dir: _out
  execute-dir: project   # render from root; required for relative paths

execute:
  engine: jupyter        # or knitr / julia
  daemon: true           # keep engine warm across renders (R/Python)
  echo: false
  warning: false
  message: false
  cache: false           # enable per-cell instead
  freeze: auto           # commit slow cells; review before committing

format:
  html:
    theme: cosmo
    code-fold: true
  docx:
    reference-doc: assets/reference.docx
  typst:
    pdf-standard: ["a-2b", "ua-1"]
    margin: 1in
    papersize: letter
    fontsize: 11pt

brand: reports/templates/brand.yml
lang: en
date-format: "long"
metadata-files: [metadata.yml]
```

`metadata-files` injects YAML into every document — ideal for company-wide fields (`classification: internal`, `owner: reporting-team`).

### 15.2 Partials (`{{< include >}}`)

Partials are `.qmd` or `.md` fragments inlined at render time. Use them for:

- Methods appendix (identical across all 20 reports)
- Threshold / standards table (single source of truth)
- Reproducibility appendix (§6.5)
- Cover page + disclaimer block

```markdown
<!-- weekly.qmd -->
## Methods

{{< include _partials/methods.qmd >}}

## Reproducibility

{{< include _partials/reproducibility.qmd >}}
```

Partials can themselves contain parameters and code cells; they execute in place.

### 15.3 Project layout (production)

```
quarto-lab/
  _quarto.yml            # project config + formats
  brand.yml              # company brand (logos, colors)
  metadata.yml           # classification, owner, version
  weekly.qmd             # parameterized template
  render-all.ps1         # audience × period batch
  params/
    ops.yml / exec.yml / shift.yml / qa.yml / analyst.yml
  _partials/
    cover.qmd
    methods.qmd
    thresholds.qmd
    reproducibility.qmd
  formats/
    dma-report/          # custom output format (§13.5)
      _format.yml
      template.docx
      template.typ
  filters/
    brand.lua            # optional Lua customization
  assets/
    reference.docx
  _out/                  # gitignore; rebuilt, never edited
```

Convention: source committed; `_out/` rebuilt from source, never hand-edited.

---

## 16. Batch Rendering and Scheduling

### 16.1 The audience × period matrix

```powershell
# render-all.ps1 — full matrix, both formats
$audiences = @("exec","ops","shift","qa","analyst")
$periods = @("week")
$weeks = @("2026-08-10","2026-08-17","2026-08-24")

foreach ($a in $audiences) {
  foreach ($w in $weeks) {
    $out = "${a}-${w}"
    quarto render weekly.qmd -P audience:$a -P week_start:$w `
      --output-file "${out}.docx" --to docx
    quarto render weekly.qmd -P audience:$a -P week_start:$w `
      --output-file "${out}.pdf" --to typst
  }
}
```

For M/Q/Y, widen the SQL window via `period` and `week_start` parameters; the `.qmd` changes only titles and window text.

### 16.2 CI / scheduled rendering

GitHub Actions example (`.github/workflows/weekly-reports.yml`):

```yaml
name: Weekly Customer Reports
on:
  schedule:
    - cron: '0 6 * * 1'   # Mondays 06:00
  workflow_dispatch:
jobs:
  render:
    runs-on: windows-latest
    steps:
      - uses: actions/checkout@v4
      - uses: quarto-dev/quarto-actions/setup@v2
      - name: Install Python deps
        run: pip install great_tables plotnine pandas duckdb
      - name: Render all reports
        run: pwsh -File quarto-lab/render-all.ps1
      - name: Publish artifacts
        uses: actions/upload-artifact@v4
        with:
          name: reports
          path: quarto-lab/_out/
```

For customer delivery, publish the `_out/` PDFs to Posit Connect (`quarto publish posit-connect-cloud`), GitHub Pages (`quarto publish gh-pages`), or an internal file share. `quarto publish` versiones each deploy and keeps render history.

### 16.3 Freeze discipline in CI

- `freeze: auto` commits frozen cell outputs. Review frozen outputs in PR — a frozen verdict cell would lie about new data.
- **Rule**: freeze slow figures/forecasts; never freeze conclusions, verdicts, or anything computed from fresh data.
- In CI, consider `quarto render --execute-freeze` to validate that frozen outputs are current, then `quarto render` without freeze for the customer delivery.

---

## 17. Tables, Figures, and Visuals

### 17.1 KPI scorecards

**Python — great_tables:**

```python
from great_tables import GT, style
(GT(kpi)
 .fmt_number(columns=["pct_20s","pct_15s"], decimals=1)
 .fmt_number(columns=["p90_queue"], decimals=0)
 .tab_header(title="Answering & Processing Compliance")
 .tab_source_note("Source: duckdb-lab analytics.duckdb · week {week_start}")
 .cols_align(align="center"))
```

**R — gt:**

```r
library(gt)
kpi |>
  gt() |>
  fmt_number(columns = c(pct_20s, pct_15s), decimals = 1) |>
  tab_header(title = "Answering & Processing Compliance")
```

Conditional coloring (Python):

```python
from great_tables import GT, style
(GT(kpi)
 .fmt_number(columns=["pct_20s"], decimals=1)
 .data_color(
   columns=["pct_20s"],
   palette=["#d62728","#ffbb78","#2ca02c"],
   domain=[85, 90, 95]))
```

### 17.2 Figures with reference lines

```python
#| label: fig-circadian
#| fig-cap: "Handle time by hour with NENA reference line"
import plotnine as p9
(p9.ggplot(df, p9.aes(x="hour", y="handle_time"))
 + p9.geom_line(color="#1f77b4")
 + p9.geom_hline(yintercept=64, linetype="dashed", color="#d62728")
 + p9.labs(x="Hour of day", y="Median handle time (s)"))
```

Cross-reference elsewhere: `@fig-circadian` renumbers automatically.

### 17.3 Format-conditional figures

Use `when-format` (§6.2) to ship Plotly interactivity in HTML and static PNG/Typst figures in PDF — same narrative, different medium.

---

## 18. Branding and Design Tokens

### 18.1 `brand.yml`

```yaml
# reports/templates/brand.yml
title-format:
  font-size: 24pt
  text-color: "#1f3864"
  background-color: "#ffffff"
body-format:
  font-size: 11pt
  text-color: "#333333"
links:
  text-color: "#1f3864"
callout:
  note:
    background-color: "#eef4fb"
    border-color: "#1f3864"
    text-color: "#1f3864"
figure:
  caption-format:
    font-size: 9pt
    text-color: "#666666"
table:
  header-background-color: "#1f3864"
  header-text-color: "#ffffff"
```

Referenced in `_quarto.yml` via `brand: reports/templates/brand.yml`. Applies across docx/typst/html where the format supports it.

### 18.2 DMA palette in tables/figures

Keep DMA colors in one constants file (`Reporting Engine/palettes/`), imported into each report's cells:

```python
# colors.py (shared)
DMA_BLUE = "#1f3864"
DMA_RED = "#d62728"
DMA_GREEN = "#2ca02c"
DMA_AMBER = "#ffbb78"
```

Reference `Reporting Engine/palettes/` from this note; tables/figures pull from there so rebranding is one file change.

---

## 19. Reproducibility and Audit Trail

Every customer report must close with a reproducibility appendix (§6.5), extended here:

```markdown
## Appendix — reproducibility

- Report version: `quarto-lab/weekly.qmd` (git commit)
- Rendered: `{python} import datetime; print(datetime.datetime.now().isoformat())`
- Data snapshot hash: SHA-256 of source table (first 12 chars)
- Week window: `{python} print(week_start)` · Audience: `{python} print(audience)` · Period: `{python} print(period)`
- Random seeds: bootstrap 7, backtest deterministic
- Engine: `{python} import sys; print(sys.version)` + package lock
- Package lock: `requirements.txt` (Python) / `Project.toml` + `Manifest.toml` (Julia)
- Render command: `quarto render weekly.qmd -P audience:ops -P week_start:2026-08-10 --to typst`
```

Store the rendered PDF + the exact command in the audit record. If a number is challenged, re-render from git — never hand-edit output.

---

## 20. Caching, Freezing, and Performance

| Strategy | When to use | Risk |
|----------|-------------|------|
| `cache: true` (cell) | Slow cells, dev iteration | Cache invalidation on data change |
| `freeze: auto` | Committed outputs, CI speed | Stale frozen conclusions |
| `cache: false` | Final customer render | Slower, but always current |
| `daemon: true` | Repeated renders (R/Python) | Engine state persists; restart if stale |

Performance tips:
- Freeze forecasts and bootstrap figures (expensive, change rarely).
- Never freeze the verdict, KPI table, or anything parameter-dependent.
- In CI, render with `--execute-freeze` to catch stale freezes, then render fresh for delivery.
- Julia first render pays precompilation once; warm the environment in CI setup.

---

## 21. Troubleshooting

| Symptom | Likely cause | Fix |
|---------|-------------|-----|
| `quarto: command not found` | CLI not on PATH | Install from quarto.org/download; verify `quarto --version` |
| Engine not found (`quarto check`) | Jupyter/R/Julia missing | Install engine + `quarto check jupyter/knitr/julia` |
| Parameter ignored | Wrong declaration dialect | Jupyter needs `parameters` tag; R/Julia use YAML `params:` |
| Table breaks in Word | Typst-specific styling | Simplify table; set `reference-doc`; test docx output |
| Frozen output stale | `freeze` skipping execution | Re-render without freeze for customer delivery |
| Paths break on another machine | Rendered from subfolder | Always render from project root |
| Julia slow first render | Precompilation | `freeze: auto` or pre-warmed CI environment |
| Cross-ref unresolved | Missing `#| label:` | Add label to table/figure; use `@label` |

Debug commands:
- `quarto check` — verify engines
- `quarto render --to html --verbose` — see render stages
- `keep-typ: true` — inspect the intermediate `.typ` source for PDF issues

---

## 22. Security and Governance

- **No secrets in parameters**: `-P` values appear in process lists and shell history. Pass credentials via environment variables read inside cells, never as report parameters.
- **Classification metadata**: use `metadata-files` to stamp `classification: internal` on every render.
- **Outputs are artifacts**: `_out/` is gitignored and rebuilt; the auditable artifact is the rendered PDF + render command, committed to the records store.
- **Parameter validation**: assert allowed values for `audience`/`period` to prevent injection-style mistakes (`assert audience in {...}`).

---

## 23. Quick Reference Card

```
quarto --version                # verify CLI
quarto check                    # verify engines
quarto preview weekly.qmd       # live HTML while editing
quarto render weekly.qmd --to docx
quarto render weekly.qmd --to typst
quarto render weekly.qmd -P audience:exec -P week_start:2026-08-10 --to typst
quarto render weekly.qmd --execute-params params/exec.yml --to typst
quarto publish posit-connect-cloud   # deliver to customers (when configured)
quarto publish gh-pages              # internal static site
```

**One-liner mental model:** one `.qmd` template × parameters (audience, week, period) × formats (docx for ops, typst for archive) = all customer reports from a single source, re-rendered, never hand-edited.

---

## 24. Remaining Open Questions

- [ ] Adopt `dma-report` custom format (`formats/`) to centralize branding?
- [ ] Freeze slow forecast figures in `_quarto.yml` (`freeze: auto`)?
- [ ] Schedule weekly render via GitHub Actions or internal scheduler?
- [ ] Choose Posit Connect vs internal file share for customer delivery?
- [ ] Lock Quarto version in `pins.txt` (currently 1.11.9 in duckdb-lab vs 1.9.38 referenced here) — align before freeze.

*Updated 2026-12-15 with §13–§24 advanced programming reference.*
