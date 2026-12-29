---
type: tutorial
topic: Command Line tutorial — phased path to CLI mastery for data science, analytics, and writing by 12/31/2027
date: 2026-12-29
status: active
tags:
  - tutorial
  - command-line
  - cli
  - terminal
  - data-science
  - writing
  - 2027-goal
---

# Command Line Tutorial — Mastery by 12/31/2027

> **Goal:** Go from "I use the terminal sometimes" to "I do my data science, analytics, and writing from the command line" by December 31, 2027.
>
> **Approach:** phased, time-boxed, hands-on. Every phase has an exit check you must pass before moving on. Practice happens in `~/lab` (a disposable git repo) — never on real data until it's proven.
>
> Related: [[Command_Line_Toolkit]] (tools) · [[Data_Science_CLI]] (analytics) · [[Writing_CLI]] (writing) · [[Terminal_Fluency_Program]] (8-week bash/git spine) · [[Tmux_Tutorial]] (session wrapper) · [[Linux_Terminal_Toolkit]] (flag reference) · [[Command_Line_Mind_Map]] (cluster knowledge graph) · [[Knowledge_Graph]] (top-level map) · `Editors/emacs/init.el` (editor beside shell)

---

## How to use this tutorial

| Phase | Weeks | Focus |
|-------|-------|-------|
| 0 | Setup (once) | Shell, modern basics, lab repo, dotfiles |
| 1 | Weeks 1–4 | Core fluency — navigation, pipes, text processing, safety |
| 2 | Weeks 5–8 | Data science CLI — csvkit, xsv, duckdb, jq, R/Python from terminal |
| 3 | Weeks 9–12 | Writing CLI — pandoc, markdown, tomes, Obsidian CLI |
| 4 | Weeks 13–52 | Integration, automation, real projects, headless pipelines |

Total runway: 52 weeks (all of 2027). Each phase ends with an **exit check**.

Notation: `$` = shell prompt, `C-c` = cancel, `RET` = Enter. `|` pipes output between commands. `>` redirects to a file.

---

## Phase 0 — Setup (do once, ~90 min)

Do this before Week 1. Everything later assumes this environment.

### 0.1 Confirm shell

```bash
echo $SHELL           # should be /bin/bash or /bin/zsh
echo $BASH_VERSION    # bash 5+ preferred
```

On macOS, bash is old (3.2). Install a modern one: `brew install bash`.

### 0.2 Modern basics

Install per [[Linux_Terminal_Toolkit]] §3:

| Tool | Purpose | Install |
|------|---------|---------|
| `ripgrep` (rg) | Fast text search | `brew install ripgrep` / `dnf install ripgrep` |
| `fd` | Fast file find | `brew install fd` / `dnf install fd-find` |
| `bat` | Better `cat` | `brew install bat` / `dnf install bat` |
| `fzf` | Fuzzy finder | `brew install fzf` + keybindings |
| `zoxide` | Smarter `cd` | `brew install zoxide` / `dnf install zoxide` |
| `tldr` | Simplified man pages | `brew install tldr` / `dnf install tldr` |
| `jq` | JSON processor | `brew install jq` / `dnf install jq` |
| `shellcheck` | Script linter | `brew install shellcheck` / `dnf install ShellCheck` |
| `duckdb` | In-process SQL analytics | `brew install duckdb` / `dnf install duckdb` |

Add to `~/.bashrc`:

```bash
export PATH="$HOME/bin:$HOME/.local/bin:$PATH"
HISTCONTROL=ignoreboth
HISTSIZE=100000
shopt -s histappend
eval "$(zoxide init bash)"
source /usr/share/doc/fzf/examples/key-bindings.bash  # path varies by distro
```

### 0.3 Lab repo (sandbox for all practice)

```bash
mkdir -p ~/lab/data ~/lab/scripts ~/lab/writing
cd ~/lab
git init
git config --global init.defaultBranch main
```

Create `~/lab/drills.md` — every command you look up goes here. This is your spaced-repetition log.

### 0.4 tmux wrapper

Per [[Tmux_Tutorial]] §4: `tmux new -A -s cli` — all CLI practice lives in one named session so it survives disconnects.

### 0.5 Editor pairing

Pick [[Neovim_Tutorial]] or [[Emacs_Tutorial]] (or both). You'll edit scripts in it. Export `EDITOR` in `~/.bashrc`.

**Exit check:** `tmux new -s cli`, `cd ~/lab`, `rg --help` works, `git status` is clean.

---

## Phase 1 — Core fluency (Weeks 1–4)

*Target: the daily commands become reflexive; pipelines compose without hesitation.*

### Week 1 — Navigation, files, safety

**Concepts:** absolute vs relative paths; `..`, `-`, `~`; quoting (single/double); globbing; `$()`; exit codes; `&&`/`||`; redirection `>`, `>>`, `2>&1`; `tee`; `command -v`.

**Drills:**
- Path cold-start: `cd` to a deep directory using tab completion only
- `stat`, `file`, `find -maxdepth 1`
- Permission octals: `chmod 644/755/600` from spec
- Preview-then-act deletes: `find … -print` → review → add `-delete`

**Exercise:** `inventory.sh` — prints file counts by extension, 10 largest files, files modified in last 7 days; `--dry-run` flag; ShellCheck-clean; exits 1 on missing dir.

### Week 2 — The text pipeline core

**Concepts:** `grep -rnE`, `sort -rn -k`, `uniq -c`, `cut`, `wc`, `head/tail`, `tr`, `xargs -0 -P`, `sed`, `awk` fields, `rg` vs `grep`, `jq` basics.

**Drills:**
- Log forensics: count errors/warns, top-5 messages, unique IPs with counts
- CSV column surgery with `cut`/`awk`
- `jq` against a saved API JSON (curl once, query forever)

**Exercise:** `report.sh` — takes a log file; prints total lines, error count, top-5 messages, busiest minute — each a single pipeline.

### Week 3 — Bash scripts that don't break

**Concepts:** `#!/usr/bin/env bash`, `set -euo pipefail`, `"$@"`, positional args, `--flag` parser (`case`), functions, `trap`, exit codes as API.

**Drills:** Refactor Week 1–2 scripts to the new standard; break them deliberately and watch `set -u`/`pipefail` catch it; `shellcheck` until clean.

**Exercise:** `greet.sh [--upper] [--times N] name…` — wrong usage → exit 2; missing name → exit 1; `--dry-run` echoes actions.

### Week 4 — Robustness & dev utility

**Concepts:** `mktemp` + `trap` cleanup, dry-run patterns, timestamped logging, `read -r`, stdin vs args, arrays for paths with spaces, `find -exec` vs `xargs`.

**Exercise:** `newrepo.sh` — scaffolds `git init`, `.gitignore`, `README.md`, `src/`, initial commit; refuses non-empty dir; `--dry-run` prints plan.

**Exit check:** Build `inventory.sh` + `report.sh` + `greet.sh`, all ShellCheck-clean, run from `~/lab` without a GUI.

---

## Phase 2 — Data Science CLI (Weeks 5–8)

*Target: do exploratory data work entirely in the terminal.*

### Week 5 — Tabular data without spreadsheets

**Tools:** `csvkit` (`csvcut`, `csvgrep`, `csvsort`, `csvstat`, `csvjoin`), `xsv` (fast Rust CSV), `mlr` (miller).

**Drills:**
- `csvstat` on a dataset → summary without opening it
- `csvcut` + `csvgrep` → filter columns/rows
- `xsv stats` → faster than csvkit on large files
- Join two CSVs with `csvjoin` or `mlr join`

**Reference:** [[Data_Science_CLI]] for the full stack.

### Week 6 — SQL analytics without a database server

**Tool:** `duckdb` — SQL directly on CSV/Parquet/JSON files.

```bash
duckdb -c "SELECT COUNT(*) FROM 'data.csv'"
duckdb -c "SELECT * FROM 'data.csv' WHERE amount > 1000" data.csv
```

**Drills:** Run aggregations, joins, window functions directly on files. Export results to CSV/markdown.

### Week 7 — JSON & APIs from the terminal

**Tools:** `jq`, `curl`, `httpie`.

**Drills:**
- `curl -fsSL https://api.example.com/data | jq '.results[] | {id, value}'`
- Save API JSON once, query it forever with `jq`
- Convert JSON to CSV: `jq -r '.[] | [.id, .name] | @csv'`

### Week 8 — R and Python from the terminal

**R:** `Rscript script.R`, `ess` in Emacs (see [[Emacs_Tutorial]] ESS section), inline `R -e`.

**Python:** `python script.py`, `uv run script.py` (modern Python packaging), `python -c "..."` one-liners.

**Exercise:** Reproduce one small analysis (load CSV, summarize, plot to file) entirely from the terminal — no GUI, no notebook UI.

**Exit check:** Run one end-to-end data task: fetch → clean → analyze → export, all in the terminal.

---

## Phase 3 — Writing CLI (Weeks 9–12)

*Target: draft, convert, and publish writing from the terminal.*

### Week 9 — Markdown & plain-text writing

**Concepts:** Write in Markdown (`*.md`), edit in your terminal editor, preview with `pandoc` or `glow`.

**Tools:** `pandoc` (universal converter), `glow` (markdown reader), `tldr`.

**Drills:** Write a note, convert `pandoc input.md -o output.pdf` / `-o output.html` / `-o output.docx`.

### Week 10 — Books & long-form on the command line

**Tools:** [tomes](https://tomes.jeroenjanssens.com/) — read books in the terminal.

**Drills:** Install tomes, browse [tomes library](https://tomes.jeroenjanssens.com/books/), read a technical book entirely in the terminal. Take notes in your vault via [[Obsidian_CLI]] capture.

**Reference:** journal/2026-12-29 links tomes as a CLI reading aid.

### Week 11 — Publishing pipelines

**Concepts:** `pandoc` with templates, bibliography, CSS. Convert Markdown → PDF (LaTeX), HTML, DOCX, EPUB.

**Drills:** Build a `publish.sh` that takes a `.md` and emits PDF + HTML + DOCX with consistent styling.

### Week 12 — Obsidian from the terminal

**Tool:** [[Obsidian_CLI]] — official Obsidian CLI with TUI.

**Drills:** `obsidian` CLI to search, capture, create notes, run commands. Script daily captures: `obsidian daily:append content="..."`.

**Exit check:** Draft one piece of writing in Markdown, convert to two formats, capture it to this vault — all from the terminal.

---

## Phase 4 — Integration & automation (Weeks 13–52)

*Target: your data science, analytics, and writing run headless.*

- Build scheduled pipelines (cron/systemd timers) that fetch data, analyze, and write reports to the vault
- One `ci.sh`-style script per project: lint → analyze → render → commit
- `obsidian` CLI automation for vault hygiene (graph hygiene, tag cleanup, daily captures)
- Real projects: analyze actual 911/DMA data, write actual reports, publish actual blog posts — all CLI-first

**Year-end exit check (12/31/2027):** One complete data science or writing project done 100% from the command line, from raw input to published output, with no GUI used in the workflow.

---

## Weekly rhythm (suggested)

| Day | Block | Time | What |
|-----|-------|------|------|
| Mon | Long session | 90–120 min | New phase material + guided exercise |
| Tue–Thu | Drill | 15–20 min | 6–10 reps from your `drills.md` lookup log |
| Fri | Long session | 60–90 min | Mini-project; speed round on logged lookups; append win to daily journal |
| Sat/Sun | Flex | 0–90 min | Catch-up or real-project automation; protect one rest day |

Every session: `tmux new -A -s cli`, work in `~/lab`, close with `git add -A && git commit`.

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Forgot a flag | `tldr <cmd>` → `man <cmd>` → `--help` |
| Destructive command nervousness | Preview first (`find … -print` before `-delete`); `cp -n`, `mv -n` |
| macOS bash is ancient | `brew install bash` |
| `fd`/`bat` not found on Debian | They're `fdfind`/`batcat` — alias them |
| Script fails silently | Add `set -euo pipefail` at the top |
| Can't remember what you looked up | That's what `drills.md` + Friday speed rounds are for |

---

## When you're stuck

| Symptom | Fix |
|---------|-----|
| "I forget drills by Friday" | Expected — slow down reps, not reading; the lookup log is the curriculum |
| "Phase feels too easy" | Double the speed target; add drill volume; start at Phase 2 if you ace Phase 1 diagnostics |
| "Phase feels impossible" | Split the drill in half; rebuild from a smaller rep |
| "Bored of exercises" | Automate something real — vault hygiene via [[Obsidian_CLI]], log triage, report generation — then return |

---

## Backlinks (where this plugs into the vault)

- [[Terminal_Fluency_Program]] — run the 8-week bash/git spine in parallel or first
- [[Tmux_Tutorial]] — keep CLI work in tmux sessions
- [[Linux_Terminal_Toolkit]] — flag reference for every command below
- [[TUI_Programs]] — interactive tools that live inside the terminal
- [[Obsidian_CLI]] — drive this vault from the shell
- [[Emacs_Tutorial]] / [[Emacs_Usage]] — editor in a tmux pane beside the shell
- [[Neovim_Tutorial]] / [[Vim_Tutorial]] — alternative editor pairing
- [[Data_Science_CLI]] — Phase 2 domain depth
- [[Writing_CLI]] — Phase 3 domain depth
- [[Command_Line_Toolkit]] — tool reference by terminaltrove category
- journal/2026-12-29 — the spark: [Data Science at the Command Line](https://dsatcl.jeroenjanssens.com/) and [tomes](https://tomes.jeroenjanssens.com/)

---