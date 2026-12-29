---
type: domain-note
topic: Writing & publishing from the command line — pandoc, markdown, tomes, Obsidian CLI by 12/31/2027
date: 2026-12-29
status: active
tags:
  - domain-note
  - command-line
  - cli
  - writing
  - publishing
  - 2027-goal
---

# Writing from the Command Line

> **Goal:** draft, convert, and publish writing entirely from the terminal — Markdown source, pandoc for formats, Obsidian CLI for vault integration, tomes for reading reference books.
>
> This is the Phase 3 domain depth for [[Command_Line_Tutorial]]. The spark is the [tomes](https://tomes.jeroenjanssens.com/) CLI book library (linked in journal/2026-12-29).
>
> Related: [[Command_Line_Tutorial]] · [[Command_Line_Toolkit]] §6 (writing tools) · [[Obsidian_CLI]] · [[Linux_Terminal_Toolkit]] · [[Command_Line_Mind_Map]] (cluster knowledge graph) · [[Tmux_Tutorial]] (draft in pane) · [[Emacs_Org_Mode]] (org export) · [[Vault_Editor_Workflows]] (publish to vault)

---

## The tool stack

| Task | Tool | Why |
|------|------|-----|
| Write source | Your editor (nvim/emacs) in tmux | Markdown-first, distraction-free |
| Read/reference | [tomes](https://tomes.jeroenjanssens.com/) | Technical books in the terminal |
| Convert formats | `pandoc` | Markdown → PDF/HTML/DOCX/EPUB |
| Preview markdown | `glow` | Pretty terminal markdown reader |
| Vault integration | [[Obsidian_CLI]] | Capture, search, create notes from shell |
| LSP for markdown | `markdown-oxide` | See [[Emacs_Tutorial]] LSP section |

---

## Common patterns

### 1. Draft in Markdown, edit in terminal

Write everything in `*.md` files. Use your terminal editor inside a tmux pane beside the shell:

```bash
tmux new -A -s writing
# pane 1: nvim article.md
# pane 2: shell for pandoc/glow/obsidian
```

### 2. Preview markdown in the terminal

```bash
glow article.md          # interactive reader
glow -p article.md       # pager mode (quit with q)
```

### 3. Convert to other formats (pandoc)

```bash
# Markdown → PDF (needs LaTeX or wkhtmltopdf)
pandoc article.md -o article.pdf

# Markdown → standalone HTML
pandoc article.md -o article.html --self-contained

# Markdown → DOCX
pandoc article.md -o article.docx

# Markdown → EPUB
pandoc article.md -o article.epub

# With bibliography and CSL
pandoc article.md --bibliography refs.bib --csl apa.csl -o article.pdf
```

### 4. Build a publish script

`publish.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail

FILE="${1:?usage: publish.sh <file.md>}"
BASE="${FILE%.md}"

pandoc "$FILE" -o "${BASE}.pdf"
pandoc "$FILE" -o "${BASE}.html" --self-contained
pandoc "$FILE" -o "${BASE}.docx"

echo "Published: ${BASE}.pdf / .html / .docx"
```

### 5. Capture to Obsidian vault from terminal

Per [[Obsidian_CLI]]:

```bash
# Append to today's daily note
obsidian daily:append content="Wrote draft: article.md $(date +%F)"

# Create a new note
obsidian new:note content="# Article Draft\n\n$(date +%F)"
```

### 6. Read reference books in the terminal (tomes)

Install [tomes](https://tomes.jeroenjanssens.com/), browse the [tomes library](https://tomes.jeroenjanssens.com/books/), and read technical books entirely in the terminal. Take notes in your vault via Obsidian CLI captures.

---

## Reproducible micro-project (exit check for Phase 3)

Build this end-to-end in the terminal:

1. **Draft:** Write `article.md` in your terminal editor (nvim/emacs)
2. **Preview:** `glow article.md`
3. **Convert:** `pandoc article.md -o article.html --self-contained` and `pandoc article.md -o article.pdf`
4. **Capture:** `obsidian daily:append content="Published article: $(date +%F)"`
5. **Commit:** `git add -A && git commit -m "draft article"`

**Exit check:** One piece of writing goes from blank file to PDF/HTML to vault capture — 100% terminal.

---

## Backlinks

- [[Command_Line_Tutorial]] — Phase 3 is this domain
- [[Command_Line_Toolkit]] §6 — pandoc, glow, tomes, obsidian CLI reference
- [[Obsidian_CLI]] — vault capture and search from shell
- [[Linux_Terminal_Toolkit]] — quoting/safety for writing scripts
- [[Tmux_Tutorial]] — keep editor + shell side by side
- [[Emacs_Tutorial]] — markdown-mode + eglot (markdown-oxide) for editing
- journal/2026-12-29 — original spark: [tomes](https://tomes.jeroenjanssens.com/) CLI book library

---