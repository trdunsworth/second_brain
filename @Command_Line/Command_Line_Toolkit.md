---
type: reference
topic: CLI toolkit organized by terminaltrove categories — modern replacements + data science + writing tools
date: 2026-12-29
status: active
tags:
  - reference
  - command-line
  - cli
  - tools
  - toolkit
  - terminaltrove
  - data-science
  - writing
---

# Command Line Toolkit

> CLI tools organized by [terminaltrove categories](https://terminaltrove.com/categories/), with the parameters you'll actually use and a one-line best practice.
>
> Classic Unix tools first, modern Rust/Go replacements second. Install per [[Linux_Terminal_Toolkit]] §3 and [[Command_Line_Tutorial]] Phase 0.
>
> Related: [[Command_Line_Tutorial]] · [[Data_Science_CLI]] · [[Writing_CLI]] · [[Terminal_Fluency_Program]] · [[Linux_Terminal_Toolkit]] · [[Command_Line_Mind_Map]] (cluster knowledge graph) · [[Knowledge_Graph]] (top-level map)

---

## How to read this table

| Column | Meaning |
|--------|---------|
| **Tool** | What to install |
| **Category** | terminaltrove grouping (browsed for discovery) |
| **Key flags** | The 3–5 flags you'll use 90% of the time |
| **Best practice** | The safe default way to use it |

---

## 1. Navigation & discovery

| Tool | Category | Key flags | Best practice |
|------|----------|-----------|---------------|
| `zoxide` | Navigation | `z <dir>`, `z -l` | Smarter `cd` with frecent ranking; `z foo` jumps anywhere |
| `fd` | File find | `fd <pattern>`, `fd -t f`, `fd -H` | Faster, colorized `find`; respects `.gitignore` by default |
| `fzf` | Fuzzy find | `fzf`, `fzf --preview`, `CTRL-R` | Pipe anything into it for interactive selection; bind to `CTRL-T`/`CTRL-R` |
| `ls` / `eza` | Listing | `ls -lah`, `eza --tree --git` | `eza` is the modern `ls` replacement (tree view, git status) |
| `bat` | File viewing | `bat <file>`, `bat -n`, `bat -p` | `cat` with syntax highlighting and git integration |

## 2. Text processing & search

| Tool | Category | Key flags | Best practice |
|------|----------|-----------|---------------|
| `rg` / `grep` | Search | `rg <pattern>`, `rg -l`, `rg -i`, `rg -g '*.py'` | `rg` defaults to recursive + `.gitignore`-aware; use `grep` only on systems without `rg` |
| `sed` | Stream edit | `sed -n '5,10p'`, `sed 's/old/new/g'` | Use single quotes for scripts; preview with `-n` before editing in place |
| `awk` | Column processing | `awk '{print $1}'`, `awk -F','` | Field-based processing; `awk 'NR>1'` skips headers |
| `cut` | Column extract | `cut -d',' -f1,3`, `cut -c1-10` | Fast column slicing; pair with `sort \| uniq` |
| `tr` | Character translate | `tr '[:lower:]' '[:upper:]'`, `tr -d '\r'` | Simple char substitution/deletion |
| `wc` | Word/line count | `wc -l`, `wc -c`, `wc -w` | Quick file metrics |
| `sort` | Ordering | `sort`, `sort -rn -k2`, `sort -u` | Always specify `-k` for CSV/TSV columns |
| `uniq` | Dedupe | `uniq -c`, `uniq -d` | Must follow `sort` — `uniq` only removes adjacent duplicates |

## 3. Data formats (JSON, CSV, SQL)

| Tool | Category | Key flags | Best practice |
|------|----------|-----------|---------------|
| `jq` | JSON | `jq '.foo'`, `jq -r`, `jq 'select(.x > 5)'`, `jq -s` | Always pipe JSON through `jq` to inspect before processing |
| `csvkit` | CSV | `csvstat`, `csvcut -c`, `csvgrep -c`, `csvsort`, `csvlook` | Python-based; great for exploratory CSV work |
| `xsv` | CSV (fast) | `xsv stats`, `xsv select`, `xsv search`, `xsv join` | Rust-based; use for large files where csvkit is slow |
| `mlr` / `miller` | CSV/TSV/JSON | `mlr --csv stats`, `mlr --csv filter`, `mlr --csv join` | Unified DSL across formats; good for complex transformations |
| `duckdb` | SQL analytics | `duckdb -c "query"`, `duckdb file.csv` | Run SQL directly on CSV/Parquet/JSON — no server needed |

## 4. Shell scripting & safety

| Tool | Category | Key flags | Best practice |
|------|----------|-----------|---------------|
| `shellcheck` | Linting | `shellcheck script.sh`, `shellcheck -x script.sh` | Run on every script; treat warnings as errors |
| `tldr` | Docs | `tldr <cmd>` | First stop for forgotten flags; `man` for depth |
| `xargs` | Parallelism | `xargs -0 -P4`, `xargs -I{}` | Use with `find -print0` for safe filenames-with-spaces |
| `mktemp` | Temp files | `mktemp`, `mktemp -d` | Always clean up with `trap 'rm -rf $tmp' EXIT` |
| `set -euo pipefail` | Bash safety | Top of every script | Exit on error/unset var/pipe failure — non-negotiable |

## 5. Git & version control

| Tool | Category | Key flags | Best practice |
|------|----------|-----------|---------------|
| `git` | VCS | `git status -sb`, `git add -p`, `git commit -m`, `git log --oneline --graph` | Stage granularly with `add -p`; write conventional commit messages |
| `gh` | GitHub CLI | `gh pr create`, `gh issue list`, `gh run watch` | All GitHub actions from the terminal |
| `lazygit` | Git TUI | `lazygit` | Interactive git — use for exploration, CLI for drills |

## 6. Remote & automation

| Tool | Category | Key flags | Best practice |
|------|----------|-----------|---------------|
| `ssh` | Remote | `ssh host`, `ssh -L 8080:localhost:8080 host` | Use `~/.ssh/config` aliases + `ControlMaster` for speed |
| `rsync` | Sync | `rsync -avzn`, `rsync -av --delete` | Always dry-run (`-n`) before real syncs |
| `cron` | Scheduling | `crontab -e`, `0 9 * * * /path/to/script.sh` | Log output to a file; test with `run-parts --test` |
| `tmux` | Sessions | `tmux new -A -s name`, `tmux a -t name` | One session per project; see [[Tmux_Tutorial]] |

## 7. Writing & publishing

| Tool | Category | Key flags | Best practice |
|------|----------|-----------|---------------|
| `pandoc` | Document conversion | `pandoc in.md -o out.pdf`, `pandoc in.md -o out.html --self-contained` | Universal converter; Markdown → PDF/HTML/DOCX/EPUB |
| `glow` | Markdown reader | `glow <file>.md`, `glow -p <file>.md` | Pretty markdown in the terminal; `-p` for pager mode |
| `tomes` | Books | See [tomes.jeroenjanssens.com](https://tomes.jeroenjanssens.com/) | Read books in the terminal; see [[Writing_CLI]] |
| `obsidian` | Vault CLI | `obsidian`, `obsidian daily:append content="..."` | See [[Obsidian_CLI]]; requires running Obsidian app |
| `markdown-oxide` | Markdown LSP | LSP server for markdown-mode (Emacs) | See [[Emacs_Tutorial]] LSP section |

## 8. Data science & analytics (domain)

| Tool | Category | Key flags | Best practice |
|------|----------|-----------|---------------|
| `Rscript` | R | `Rscript script.R`, `R -e 'command'` | Run R scripts headless; see [[Emacs_Tutorial]] ESS section |
| `python` / `uv` | Python | `python script.py`, `uv run script.py` | `uv` for modern Python package management |
| `julia` | Julia | `julia script.jl`, `julia -e 'command'` | See [[Emacs_Tutorial]] julia-mode section |
| `duckdb` | SQL analytics | `duckdb -c "query"` | See data formats section — run SQL on files directly |

---

## Installation cheat sheet

```bash
# macOS
brew install ripgrep fd bat fzf zoxide tldr jq shellcheck duckdb csvkit xsv miller pandoc glow lazygit gh tmux

# Fedora
sudo dnf install ripgrep fd-find bat fzf zoxide tldr jq ShellCheck duckdb csvkit xsv miller pandoc glow lazygit gh tmux

# Debian/Ubuntu (note renamed packages)
sudo apt install ripgrep fd-find bat fzf zoxide tldr jq shellcheck duckdb pandoc tmux
# xsv, miller, glow, lazygit may need cargo/binary install on Debian
```

Add to `~/.bashrc`:

```bash
export PATH="$HOME/bin:$HOME/.local/bin:$PATH"
eval "$(zoxide init bash)"
alias cat='bat --paging=never'
alias find='fd'
alias ls='eza --icons --git'
```

---

## Backlinks

- [[Command_Line_Tutorial]] — when to use each tool in the learning path
- [[Linux_Terminal_Toolkit]] — deeper flag reference and safety rules
- [[Terminal_Fluency_Program]] — structured practice drills
- [[Tmux_Tutorial]] — run all of these inside tmux sessions
- [[Data_Science_CLI]] — domain-specific data tools
- [[Writing_CLI]] — domain-specific writing tools

---