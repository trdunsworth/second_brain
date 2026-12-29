---
type: mind-map
topic: Top-level knowledge graph — all clusters, how Editors + terminal_stuff + @Command_Line connect, 2027 goal spine
date: 2026-12-29
status: active
tags:
  - mind-map
  - knowledge-graph
  - index
  - overview
  - 2027-goal
---

# Knowledge Graph — Top-Level Cluster Map

> The vault's three main clusters and how they connect. This is the **entry point** for understanding how Editors, terminal tooling, and the 2027 command-line mastery goal reinforce each other.
>
> Layout: **goal → clusters → notes → bridges**. `→` = uses/references, `⇄` = bidirectional, `┌─┐` = cluster boundary.

---

## 1. The 2027 goal (north star)

```
                              ┌─────────────────────────────────────┐
                              │   GOAL: 12/31/2027                  │
                              │   DS + Analytics + Writing from CLI │
                              └──────────┬──────────────────────────┘
                                         │
        ┌────────────────────────────────┼────────────────────────────────┐
        │                                │                                │
        ▼                                ▼                                ▼
┌───────────────┐              ┌───────────────┐              ┌───────────────┐
│   Q1 2027     │              │   Q2 2027     │              │   Q3–Q4 2027  │
│ Core fluency  │              │ Data science  │              │ Writing +     │
│ (nav, pipes,  │              │ CLI           │              │ integration   │
│ safety,       │              │ (csvkit,      │              │ (automation,  │
│ bash/git)     │              │ xsv, duckdb,  │              │ headless)     │
│               │              │ jq, R, python)│              │               │
└───────┬───────┘              └───────┬───────┘              └───────┬───────┘
        │                            │                            │
        ▼                            ▼                            ▼
┌───────────────┐          ┌───────────────┐          ┌───────────────┐
│ Terminal_     │          │  Data_Science │          │   Writing_CLI │
│   Fluency_    │          │      _CLI     │          │               │
│   Program     │──────────│               │──────────│               │
│  (8-week spine)│   feeds  │  (Phase 2)    │   feeds  │  (Phase 3)    │
└───────┬───────┘          └───────────────┘          └───────┬───────┘
        │                                                    │
        ▼                                                    ▼
┌───────────────┐                                ┌───────────────┐
│  Tmux_Tutorial│                                │   Obsidian_   │
│  (wrapper)    │                                │      CLI      │
└───────────────┘                                │   (vault I/O) │
                                                 └───────────────┘
```

---

## 2. The three clusters

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           CLUSTER A: Editors/                               │
│  Emacs_Usage · Emacs_Tutorial · Emacs_Cheatsheet · Emacs_Org_Mode           │
│  Neovim_Usage · Neovim_Distro_Guide · Kakoune_Usage · Helix_Usage           │
│  Vault_Editor_Workflows · emacs/init.el (DMA Light + CommitMono DrD4)       │
│  Mind map: [[Editors_Mind_Map]]                                             │
└──────────────────────────┬──────────────────────────────────────────────────┘
                           │ editor beside shell
                           ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          CLUSTER B: terminal_stuff/                         │
│  Terminal_Fluency_Program · Tmux_Tutorial · Linux_Terminal_Toolkit          │
│  TUI_Programs · Obsidian_CLI                                                │
│  Mind map: [[Terminal_Mind_Map]]                                            │
└──────────────────────────┬──────────────────────────────────────────────────┘
                           │ shell + session wrapper
                           ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          CLUSTER C: @Command_Line/                          │
│  Command_Line_Tutorial · Command_Line_Toolkit · Data_Science_CLI            │
│  Writing_CLI · Command_Line_Mind_Map                                        │
│  Mind map: [[Command_Line_Mind_Map]]                                        │
└──────────────────────────┬──────────────────────────────────────────────────┘
                           │ 52-week mastery goal
                           ▼
                    journal template § CLI Practice
                         → daily tracking → 12/31/2027
```

---

## 3. Cross-cluster bridges (the cohesion layer)

| # | Bridge | From → To | What flows across |
|---|--------|-----------|-------------------|
| 1 | **8-week → 52-week** | `[[Terminal_Fluency_Program]]` → `[[Command_Line_Tutorial]]` | bash/git fluency becomes CLI mastery foundation |
| 2 | **Session wrapper** | `[[Tmux_Tutorial]]` → all clusters | tmux panes hold editor + shell + TUI together |
| 3 | **Flag reference** | `[[Linux_Terminal_Toolkit]]` → `[[Command_Line_Toolkit]]`, all editors | `rg`/`fzf`/`bat`/`jq` flags shared everywhere |
| 4 | **TUI accelerants** | `[[TUI_Programs]]` → `[[Tmux_Tutorial]]`, `[[Obsidian_CLI]]` | lazygit/btop/etc. live inside tmux panes |
| 5 | **Vault I/O** | `[[Obsidian_CLI]]` → `[[Writing_CLI]]`, `[[Vault_Editor_Workflows]]` | capture/search/create notes from shell |
| 6 | **Editor beside shell** | `[[Emacs_Tutorial]]` / `[[Emacs_Usage]]` → `[[Command_Line_Tutorial]]` | Emacs in tmux pane next to CLI |
| 7 | **Org ↔ Markdown** | `[[Emacs_Org_Mode]]` → `[[Vault_Editor_Workflows]]`, `[[Writing_CLI]]` | export org subtrees to vault `.md` |
| 8 | **Dotfiles** | `[[Terminal_Fluency_Program]]` Week 0 → `[[Emacs_Usage]]` §6, `emacs/init.el` | commit `~/.emacs.d` as dotfile |
| 9 | **Progress tracking** | `[[Templates/daily_log_template]]` → all @Command_Line notes | Friday CLI win + `~/lab/drills.md` log |
| 10| **Spark links** | journal/2026-12-29 → `[[Data_Science_CLI]]`, `[[Writing_CLI]]` | dsatcl + tomes discovery |

---

## 4. Cluster-to-cluster note map

| From note | To note(s) | Relationship |
|-----------|-----------|--------------|
| `[[Terminal_Fluency_Program]]` | `[[Command_Line_Tutorial]]`, `[[Data_Science_CLI]]`, `[[Writing_CLI]]` | spine → advanced tracks |
| `[[Tmux_Tutorial]]` | `[[Command_Line_Tutorial]]`, `[[Command_Line_Toolkit]]`, all editor notes | panes host CLI + editor |
| `[[Linux_Terminal_Toolkit]]` | `[[Command_Line_Toolkit]]`, all editor notes | flags for tools + editors |
| `[[TUI_Programs]]` | `[[Tmux_Tutorial]]`, `[[Obsidian_CLI]]` | TUIs inside panes |
| `[[Obsidian_CLI]]` | `[[Writing_CLI]]`, `[[Vault_Editor_Workflows]]`, `[[Command_Line_Tutorial]]` | vault capture/search from shell |
| `[[Emacs_Tutorial]]` | `[[Command_Line_Tutorial]]`, `[[Command_Line_Toolkit]]`, `[[Obsidian_CLI]]` | editor beside shell |
| `[[Emacs_Org_Mode]]` | `[[Vault_Editor_Workflows]]`, `[[Writing_CLI]]` | org export to vault |
| `[[Editors/README]]` | `[[Terminal_Fluency_Program]]`, `[[Tmux_Tutorial]]`, `[[Obsidian_CLI]]` | editors assume terminal setup |
| `[[@Command_Line/README]]` | `[[Terminal_Fluency_Program]]`, `[[Tmux_Tutorial]]`, `[[Linux_Terminal_Toolkit]]`, `[[TUI_Programs]]`, `[[Obsidian_CLI]]`, `[[Emacs_Tutorial]]`, `[[Emacs_Usage]]` | CLI goal plugs into existing notes |
| `[[Templates/daily_log_template]]` | `[[Command_Line_Tutorial]]`, `[[Data_Science_CLI]]`, `[[Writing_CLI]]`, `[[Command_Line_Toolkit]]` | daily tracking |
| journal/2026-12-29 | `[[Data_Science_CLI]]`, `[[Writing_CLI]]` | spark links (dsatcl, tomes) |

---

## 5. How to enter the graph

| You want to… | Start at |
|--------------|----------|
| Learn CLI from zero (2027 goal) | `[[@Command_Line/README]]` → `[[Command_Line_Tutorial]]` |
| Get fluent in bash/git first | `[[Terminal_Fluency_Program]]` → Week 0 |
| Pick an editor | `[[Editors/README]]` → "Which one?" |
| Run persistent sessions | `[[Tmux_Tutorial]]` |
| Look up a command flag | `[[Linux_Terminal_Toolkit]]` |
| Drive vault from terminal | `[[Obsidian_CLI]]` |
| See a cluster's full graph | `[[Command_Line_Mind_Map]]` · `[[Editors_Mind_Map]]` · `[[Terminal_Mind_Map]]` |
| See the whole graph | this note (`[[Knowledge_Graph]]`) |


---

## 7. Related mind maps

- `[[Command_Line_Mind_Map]]` — @Command_Line cluster detail
- `[[Editors_Mind_Map]]` — Editors cluster detail
- `[[Terminal_Mind_Map]]` — terminal_stuff cluster detail

---

## 6. Daily tracking loop

```
Friday speed round → ~/lab/drills.md
         ↓
[[Templates/daily_log_template]] §"Command Line Practice"
         ↓
[[Command_Line_Tutorial]] exit checks
         ↓
12/31/2027 goal: DS + analytics + writing 100% CLI
```

---