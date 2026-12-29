---
type: mind-map
topic: @Command_Line cluster — CLI mastery 2027 goal, knowledge graph for command-line fluency
date: 2026-12-29
status: active
tags:
  - mind-map
  - command-line
  - cli
  - 2027-goal
  - knowledge-graph
---

# @Command_Line — Cluster Mind Map

> Visual knowledge graph for the command-line mastery goal (12/31/2027). Read this to see how the five @Command_Line notes connect to each other and to the rest of the vault.
>
> Layout: **root → domain → note → connection**. `→` = "uses/references", `⇄` = bidirectional link.

---

## 1. Cluster overview

```
                                    ┌─────────────────────────────────────┐
                                    │    @Command_Line  (2027 Goal)       │
                                    │    CLI Mastery — 12/31/2027         │
                                    └──────────┬──────────────────────────┘
                                               │
        ┌──────────────────────────────────────┼──────────────────────────────────────┐
        │                                      │                                      │
        ▼                                      ▼                                      ▼
┌───────────────┐                    ┌───────────────┐                    ┌───────────────┐
│ Command_Line_ │                    │  Data_Science │                    │   Writing_CLI │
│   Tutorial    │────────────────────│      _CLI     │────────────────────│               │
│  (spine, 52   │   ← phases 1–4 →   │   (Phase 2)   │   ← phase 3 →      │  (Phase 3)    │
│   weeks)      │                    │               │                    │               │
└───────┬───────┘                    └───────┬───────┘                    └───────┬───────┘
        │                                    │                                    │
        │ uses                              │ uses                               │ uses
        ▼                                    ▼                                    ▼
┌───────────────┐                    ┌───────────────┐                    ┌───────────────┐
│ Command_Line_ │                    │ Command_Line_ │                    │   Obsidian_   │
│   Toolkit     │⇄───────────────────│   Toolkit     │⇄───────────────────│      CLI      │
│  (reference)  │   tool lookup      │   (reference) │   tool lookup      │  (vault I/O)  │
└───────┬───────┘                    └───────────────┘                    └───────┬───────┘
        │                                    │                                    │
        │ reference                          │ reference                          │ write to
        ▼                                    ▼                                    ▼
┌───────────────┐                    ┌───────────────┐                    ┌───────────────┐
│ Terminal_     │                    │   Emacs_      │                    │   Vault_      │
│   Fluency_    │   ← 8-week spine   │    Tutorial   │   editor pairing   │  Editor_      │
│   Program     │                    │  (Lightspeed) │                    │   Workflows   │
└───────┬───────┘                    └───────────────┘                    └───────┬───────┘
        │                                    │                                    │
        │ prerequisite                      │ beside shell                       │ capture to
        ▼                                    ▼                                    ▼
┌───────────────┐                    ┌───────────────┐                    └───────────────┘
│ Tmux_Tutorial │                    │  emacs/init.el│                    journal template
│  (session     │  ← wrapper         │   (font+theme)│                   § CLI Practice
│   wrapper)    │                    └───────────────┘
└───────────────┘
```

---

## 2. Note-by-note connections

| Note | Role | Links outward (→) | Links inward (⇄) |
|------|------|-------------------|------------------|
| `[[@Command_Line/README]]` | Cluster MOC | → all 4 notes below · → [[Terminal_Fluency_Program]] · → [[Tmux_Tutorial]] · → [[Linux_Terminal_Toolkit]] · → [[TUI_Programs]] · → [[Obsidian_CLI]] · → [[Emacs_Tutorial]] · → [[Emacs_Usage]] | ← from [[Terminal_Fluency_Program]] · ← from [[Tmux_Tutorial]] · ← from [[Linux_Terminal_Toolkit]] · ← from [[Obsidian_CLI]] · ← from [[Emacs_Tutorial]] · ← from [[Templates/daily_log_template]] · ← from journal/2026-12-29 |
| `[[Command_Line_Tutorial]]` | 52-week spine | → [[Command_Line_Toolkit]] · → [[Data_Science_CLI]] · → [[Writing_CLI]] · → [[Terminal_Fluency_Program]] · → [[Tmux_Tutorial]] · → [[Linux_Terminal_Toolkit]] · → [[Obsidian_CLI]] · → [[Emacs_Tutorial]] | ← from [[@Command_Line/README]] · ← from [[Templates/daily_log_template]] |
| `[[Command_Line_Toolkit]]` | Tool reference | → [[Linux_Terminal_Toolkit]] · → [[Tmux_Tutorial]] · → [[Emacs_Tutorial]] · → [[Obsidian_CLI]] | ← from [[Command_Line_Tutorial]] · ← from [[Data_Science_CLI]] · ← from [[Writing_CLI]] · ← from [[@Command_Line/README]] |
| `[[Data_Science_CLI]]` | Phase 2 domain | → [[Command_Line_Tutorial]] · → [[Command_Line_Toolkit]] §7 · → [[Linux_Terminal_Toolkit]] · → [[Terminal_Fluency_Program]] · → [[Emacs_Tutorial]] (ESS/R) · → [[Tmux_Tutorial]] · → [[Obsidian_CLI]] | ← from [[Command_Line_Tutorial]] · ← from [[@Command_Line/README]] |
| `[[Writing_CLI]]` | Phase 3 domain | → [[Command_Line_Tutorial]] · → [[Command_Line_Toolkit]] §6 · → [[Obsidian_CLI]] · → [[Emacs_Tutorial]] (markdown-oxide) · → [[Emacs_Org_Mode]] (export) · → [[Vault_Editor_Workflows]] · → [[Tmux_Tutorial]] | ← from [[Command_Line_Tutorial]] · ← from [[@Command_Line/README]] · ← from [[Obsidian_CLI]] |

---

## 3. Cross-cluster bridges

These are the **seams** where @Command_Line meets the rest of the vault:

| Bridge | From | To | What flows across |
|--------|------|-----|-------------------|
| Bash/git spine | [[Terminal_Fluency_Program]] | [[Command_Line_Tutorial]] | 8-week fluency → 52-week mastery |
| Session wrapper | [[Tmux_Tutorial]] | all @Command_Line notes | tmux panes for CLI work |
| Flag reference | [[Linux_Terminal_Toolkit]] | [[Command_Line_Toolkit]] | which flag does what |
| Interactive tools | [[TUI_Programs]] | [[Tmux_Tutorial]], [[Obsidian_CLI]] | TUIs inside tmux panes |
| Vault I/O | [[Obsidian_CLI]] | [[Writing_CLI]], [[Vault_Editor_Workflows]] | capture/search/create from shell |
| Editor pairing | [[Emacs_Tutorial]] / [[Emacs_Usage]] | [[Command_Line_Tutorial]] | Emacs beside shell in tmux |
| Progress tracking | [[Templates/daily_log_template]] | all @Command_Line notes | Friday CLI win + drill log |
| Spark links | journal/2026-12-29 | [[Data_Science_CLI]], [[Writing_CLI]] | dsatcl + tomes discovery |

---

## 4. External resources (leaf nodes)

```
[terminaltrove.com/categories/]  →  [[Command_Line_Toolkit]]  (tool discovery)
[dsatcl.jeroenjanssens.com]      →  [[Data_Science_CLI]]      (Phase 2 spark)
[tomes.jeroenjanssens.com]       →  [[Writing_CLI]]           (Phase 3 spark)
[tomes.jeroenjanssens.com/books/]→  [[Writing_CLI]]           (CLI book library)
```


---

## 6. Related mind maps

- `[[Editors_Mind_Map]]` — editors cluster (Emacs, Neovim, Kakoune, Helix, Org mode)
- `[[Terminal_Mind_Map]]` — terminal_stuff cluster (Fluency, Tmux, Toolkit, TUI, Obsidian CLI)
- `[[Knowledge_Graph]]` — top-level map connecting all three clusters

---

## 5. How to traverse this map

- **New to CLI?** Start at `[[@Command_Line/README]]` → `[[Command_Line_Tutorial]]` §0
- **Need a tool?** `[[Command_Line_Toolkit]]` → check `[[Linux_Terminal_Toolkit]]` for flags
- **Doing data work?** `[[Data_Science_CLI]]` → practice in `[[Tmux_Tutorial]]` panes
- **Doing writing?** `[[Writing_CLI]]` → capture via `[[Obsidian_CLI]]` → `[[Vault_Editor_Workflows]]`
- **Tracking progress?** `[[Templates/daily_log_template]]` §"Command Line Practice" → `~/lab/drills.md`

---