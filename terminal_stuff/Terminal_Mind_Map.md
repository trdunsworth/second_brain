---
type: mind-map
topic: terminal_stuff cluster — Terminal Fluency, Tmux, Linux Toolkit, TUI, Obsidian CLI knowledge graph
date: 2026-12-29
status: active
tags:
  - mind-map
  - terminal
  - cli
  - tmux
  - knowledge-graph
  - terminal_stuff
---

# terminal_stuff — Cluster Mind Map

> Visual knowledge graph for the terminal_stuff/ folder. Shows how Terminal Fluency, Tmux, Linux Terminal Toolkit, TUI Programs, and Obsidian CLI connect to each other and to the Editors and @Command_Line clusters.
>
> Layout: **root → note → connection**. `→` = uses/references, `⇄` = bidirectional.

---

## 1. Cluster overview

```
                                    ┌─────────────────────────────────────┐
                                    │      terminal_stuff/  (index)       │
                                    │   terminal fluency & tooling        │
                                    └──────────┬──────────────────────────┘
                                               │
        ┌──────────────────────────────────────┼──────────────────────────────────────┐
        │                                      │                                      │
        ▼                                      ▼                                      ▼
┌─────────────────┐                    ┌─────────────────┐                    ┌─────────────────┐
│ Terminal_       │                    │   Tmux_         │                    │   Linux_        │
│   Fluency_      │   (8-week spine)   │   Tutorial      │   (session wrapper)│ Terminal_       │
│   Program       │                    │                 │                    │   Toolkit       │
│                 │                    │                 │                    │   (flags+ref)   │
│  Week 0 setup   │                    │  sessions       │                    │  rg/fzf/bat/    │
│  Weeks 1–8      │                    │  windows/panes  │                    │  jq/duckdb/   │
│  Drill bank     │                    │  copy mode      │                    │  shellcheck/    │
│  Exit criteria  │                    │  config         │                    │  tldr           │
└───────┬─────────┘                    └───────┬─────────┘                    └───────┬─────────┘
        │                                      │                                      │
        │ prerequisite                         │ wrapper for                          │ reference for
        ▼                                      ▼                                      ▼
┌─────────────────┐                    ┌─────────────────┐                    ┌─────────────────┐
│  @Command_Line  │                    │  @Command_Line  │                    │  @Command_Line  │
│ /Command_       │   ← 8-week → 52-wk │ /Command_       │   ← tools →        │ /Command_       │
│ _Line_Tutorial  │                    │ _Line_Tutorial  │   (flags)          │ _Line_Toolkit   │
│   (52-wk goal)  │                    │   (tmux panes)  │                    │   (tools)       │
└───────┬─────────┘                    └───────┬─────────┘                    └───────┬─────────┘
        │                                      │                                      │
        │ feeds                                │ hosts                                │ lookup
        ▼                                      ▼                                      ▼
┌─────────────────┐                    ┌─────────────────┐                    ┌─────────────────┐
│   TUI_          │                    │   Editors/      │                    │   Editors/      │
│   Programs      │   ← accelerants    │   (Emacs/nvim/  │                    │   (all editors) │
│   (catalog)     │                    │    kak/helix)   │                    └─────────────────┘
└───────┬─────────┘                    └────────┬────────┘
        │                                       │
        │ inside tmux                           │ editor in pane
        ▼                                       ▼
┌─────────────────┐                    ┌─────────────────┐
│   Obsidian_     │◄───────────────────│   Vault_Editor_ │
│   _CLI          │   vault I/O from   │   Workflows     │
│   (vault I/O)   │   terminal         │   (editor→vault)│
└─────────────────┘                    └─────────────────┘
```

---

## 2. Note-by-note connections (terminal_stuff cluster)

| Note | Role | Links outward (→) | Links inward (⇄) |
|------|------|-------------------|------------------|
| `[[Terminal_Fluency_Program]]` | 8-week bash/git spine | → [[Linux_Terminal_Toolkit]] · → [[Tmux_Tutorial]] · → [[Obsidian_CLI]] · → [[TUI_Programs]] · → [[Vim_Tutorial]] / [[Neovim_Tutorial]] · → [[@Command_Line/Command_Line_Tutorial]] | ← from [[Editors/README]] · ← from [[@Command_Line/Command_Line_Tutorial]] · ← from [[@Command_Line/Data_Science_CLI]] · ← from [[@Command_Line/Writing_CLI]] |
| `[[Tmux_Tutorial]]` | Session wrapper | → [[Tmux_Cheatsheet]] · → [[Linux_Terminal_Toolkit]] · → [[TUI_Programs]] · → [[Neovim_Tutorial]] / [[Vim_Tutorial]] · → [[@Command_Line/Command_Line_Tutorial]] · → [[@Command_Line/Command_Line_Toolkit]] | ← from [[Terminal_Fluency_Program]] · ← from [[Editors/README]] · ← from [[@Command_Line/Command_Line_Tutorial]] · ← from [[@Command_Line/Data_Science_CLI]] · ← from [[@Command_Line/Writing_CLI]] · ← from [[Vault_Editor_Workflows]] · ← from all editor notes |
| `[[Linux_Terminal_Toolkit]]` | Flag reference | → [[Tmux_Cheatsheet]] · → [[TUI_Programs]] · → [[Terminal_Fluency_Program]] · → [[Neovim_Tutorial]] · → [[Emacs_Tutorial]] · → [[@Command_Line/Command_Line_Tutorial]] · → [[@Command_Line/Command_Line_Toolkit]] | ← from [[Tmux_Tutorial]] · ← from [[Terminal_Fluency_Program]] · ← from [[@Command_Line/Command_Line_Tutorial]] · ← from [[@Command_Line/Data_Science_CLI]] · ← from [[@Command_Line/Writing_CLI]] · ← from [[Obsidian_CLI]] · ← from all editor notes |
| `[[TUI_Programs]]` | TUI catalog | → [[Linux_Terminal_Toolkit]] · → [[Obsidian_CLI]] · → [[Terminal_Fluency_Program]] · → [[Tmux_Tutorial]] | ← from [[Tmux_Tutorial]] · ← from [[Linux_Terminal_Toolkit]] · ← from [[Terminal_Fluency_Program]] · ← from [[Obsidian_CLI]] |
| `[[Obsidian_CLI]]` | Vault I/O from shell | → [[TUI_Programs]] · → [[Linux_Terminal_Toolkit]] · → [[Neovim_Tutorial]] · → [[Tmux_Tutorial]] · → [[@Command_Line/Command_Line_Tutorial]] · → [[@Command_Line/Writing_CLI]] | ← from [[Terminal_Fluency_Program]] · ← from [[Tmux_Tutorial]] · ← from [[Linux_Terminal_Toolkit]] · ← from [[TUI_Programs]] · ← from [[Vault_Editor_Workflows]] · ← from [[@Command_Line/Writing_CLI]] · ← from [[Templates/daily_log_template]] |

---

## 3. Cross-cluster bridges (terminal_stuff ↔ rest of vault)

| Bridge | From | To | What flows across |
|--------|------|-----|-------------------|
| 8-week → 52-week | [[Terminal_Fluency_Program]] | [[@Command_Line/Command_Line_Tutorial]] | bash/git fluency → CLI mastery |
| Session wrapper | [[Tmux_Tutorial]] | [[@Command_Line/*]], all editor notes | tmux panes for CLI + editor |
| Tool reference | [[Linux_Terminal_Toolkit]] | [[@Command_Line/Command_Line_Toolkit]], all editors | flags, safety, modern replacements |
| TUI accelerants | [[TUI_Programs]] | [[Tmux_Tutorial]], [[Obsidian_CLI]] | lazygit, btop, etc. inside panes |
| Vault I/O | [[Obsidian_CLI]] | [[@Command_Line/Writing_CLI]], [[Vault_Editor_Workflows]] | capture/search/create notes from shell |
| Editor pairing | [[Tmux_Tutorial]] | [[Editors/*]] | editor in pane beside shell |
| Dotfiles | [[Terminal_Fluency_Program]] Week 0 | [[Emacs_Usage]] §6, `emacs/init.el` | commit config as dotfiles |


---

## 5. Related mind maps

- `[[Command_Line_Mind_Map]]` — @Command_Line cluster (CLI mastery 2027 goal)
- `[[Editors_Mind_Map]]` — editors cluster (Emacs, Neovim, Kakoune, Helix, Org mode)
- `[[Knowledge_Graph]]` — top-level map connecting all three clusters

---

## 4. How to traverse this map

- **Start terminal fluency?** `[[Terminal_Fluency_Program]]` → Week 0 → Phase 1
- **Need persistent sessions?** `[[Tmux_Tutorial]]` → `[[Tmux_Cheatsheet]]`
- **Need a flag?** `[[Linux_Terminal_Toolkit]]` → tool → flag → best practice
- **Want a TUI?** `[[TUI_Programs]]` → pick one → run inside `[[Tmux_Tutorial]]` pane
- **Drive vault from shell?** `[[Obsidian_CLI]]` → `obsidian` CLI commands
- **Connect to CLI goal?** `[[Terminal_Fluency_Program]]` → `[[@Command_Line/Command_Line_Tutorial]]`

---