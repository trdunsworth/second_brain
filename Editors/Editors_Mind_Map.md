---
type: mind-map
topic: Editors cluster — Emacs, Neovim, Kakoune, Helix, Org mode, vault workflows knowledge graph
date: 2026-12-29
status: active
tags:
  - mind-map
  - editors
  - emacs
  - neovim
  - kakoune
  - helix
  - org-mode
  - knowledge-graph
---

# Editors — Cluster Mind Map

> Visual knowledge graph for the Editors/ folder. Shows how Emacs, Neovim, Kakoune, Helix, Org mode, and vault workflows connect to each other and to the terminal/command-line clusters.
>
> Layout: **root → editor → usage/tutorial/cheatsheet → connection**. `→` = uses/references, `⇄` = bidirectional.

---

## 1. Cluster overview

```
                                    ┌─────────────────────────────────────┐
                                    │         Editors/  (index)           │
                                    │   Emacs · Neovim · Kakoune · Helix  │
                                    └──────────┬──────────────────────────┘
                                               │
        ┌──────────────────────────────────────┼──────────────────────────────────────┐
        │                                      │                                      │
        ▼                                      ▼                                      ▼
┌─────────────────┐                    ┌─────────────────┐                    ┌─────────────────┐
│   Emacs         │                    │   Neovim        │                    │   Kakoune       │
│  (hub editor)   │                    │   (Vim + Lua)   │                    │   (select→act)  │
│                 │                    │                 │                    │                 │
│  Usage ─────────┼─────┐             │  Usage ─────────┼─────┐             │  Usage          │
│  Tutorial ──────┼─────┤             │  Cheatsheet ────┼─────┤             │  Cheatsheet     │
│  Cheatsheet ────┼─────┤             │  Distro_Guide ──┼─────┤             │                 │
│  Org_Mode ──────┼─────┘             │                 │     │             │                 │
│                 │                   │                 │     │             │                 │
│  init.el ───────┴──────┐            └────────┬────────┘     │             │                 │
│  (DMA Light +          │                     │              │             │                 │
│   CommitMono DrD4)     │                     │              │             │                 │
└──────────┬─────────────┘                     │              │             │                 │
           │                                  │              │             │                 │
           │ config                           │ config         │ config    │ config          │
           ▼                                  ▼              ▼             ▼             ▼
┌─────────────────┐                    ┌─────────────┐  ┌─────────────┐ ┌─────────────┐
│ Vault_Editor_   │                    │   Tmux_     │  │   Linux_    │ │   TUI_      │
│   Workflows     │                    │   Tutorial  │  │  Terminal_  │ │  Programs   │
│  (any editor →  │                    │   (wrapper) │  │  Toolkit    │ │  (accelerants)│
│   this vault)   │                    └──────┬──────┘  └──────┬──────┘ └──────┬──────┘
└──────────┬──────┘                                   │              │             │
           │                                         │              │             │
           │ writes to                               │              │             │
           ▼                                         ▼              ▼             ▼
┌─────────────────┐                         ┌─────────────────┐ ┌─────────────┐ ┌─────────────┐
│   Obsidian_     │                         │  @Command_Line  │ │   Tmux_     │ │  TUI in     │
│   _CLI          │                         │   /Command_     │ │  Tutorial   │ │  tmux panes │
│  (vault I/O)    │                         │   _Line_Tutorial│ │   (wrapper) │ │             │
└─────────────────┘                         │  (2027 goal)    │ └─────────────┘ └─────────────┘
                                            └─────────────────┘
```

---

## 2. Note-by-note connections (Editors cluster)

### Emacs sub-cluster

| Note | Role | Links outward (→) | Links inward (⇄) |
|------|------|-------------------|------------------|
| `[[Emacs_Usage]]` | Install + customization primer | → [[Emacs_Tutorial]] · → [[Emacs_Cheatsheet]] · → [[Emacs_Org_Mode]] · → [[Lisp_Editor_Integrations]] · → [[Obsidian_CLI]] · → [[Vault_Editor_Workflows]] · → [[@Command_Line/Command_Line_Tutorial]] | ← from [[Emacs_Tutorial]] · ← from [[Editors/README]] · ← from [[Linux_Terminal_Toolkit]] |
| `[[Emacs_Tutorial]]` | Lightspeed path (90 min) | → [[Emacs_Usage]] · → [[Emacs_Org_Mode]] · → [[Emacs_Cheatsheet]] · → [[Vault_Editor_Workflows]] · → [[Lisp_Editor_Integrations]] · → [[@Command_Line/Command_Line_Tutorial]] · → [[@Command_Line/Command_Line_Toolkit]] · → [[Obsidian_CLI]] | ← from [[Emacs_Usage]] · ← from [[Editors/README]] · ← from [[Linux_Terminal_Toolkit]] · ← from [[@Command_Line/Command_Line_Tutorial]] · ← from [[@Command_Line/Writing_CLI]] · ← from [[@Command_Line/Data_Science_CLI]] |
| `[[Emacs_Cheatsheet]]` | Dense key reference | → [[Emacs_Tutorial]] · → [[Emacs_Usage]] | ← from [[Emacs_Tutorial]] · ← from [[Emacs_Usage]] · ← from [[Editors/README]] |
| `[[Emacs_Org_Mode]]` | Org deep-dive | → [[Emacs_Usage]] · → [[Emacs_Tutorial]] · → [[Vault_Editor_Workflows]] · → [[Lisp_Editor_Integrations]] · → [[@Command_Line/Writing_CLI]] | ← from [[Emacs_Usage]] · ← from [[Emacs_Tutorial]] · ← from [[Editors/README]] · ← from [[Vault_Editor_Workflows]] |
| `emacs/init.el` | Config (DMA Light + CommitMono) | → [[@Command_Line/Command_Line_Tutorial]] (editor beside shell) | ← from [[Emacs_Tutorial]] · ← from [[Emacs_Usage]] |

### Other editors

| Note | Role | Links outward | Links inward |
|------|------|---------------|--------------|
| `[[Neovim_Usage]]` | Install + config architecture | → [[Neovim_Distro_Guide]] · → [[Vault_Editor_Workflows]] · → [[Obsidian_CLI]] · → [[Tmux_Tutorial]] | ← from [[Editors/README]] · ← from [[Terminal_Fluency_Program]] · ← from [[Tmux_Tutorial]] |
| `[[Neovim_Distro_Guide]]` | LazyVim/AstroNvim/NvChad/etc. | → [[Neovim_Usage]] · → [[Vault_Editor_Workflows]] | ← from [[Neovim_Usage]] · ← from [[Editors/README]] |
| `[[Kakoune_Usage]]` | Select→act model | → [[Vault_Editor_Workflows]] · → [[Tmux_Tutorial]] · → [[kak-lsp]] | ← from [[Editors/README]] · ← from [[Tmux_Tutorial]] |
| `[[Helix_Usage]]` | Zero-config LSP | → [[Vault_Editor_Workflows]] | ← from [[Editors/README]] |

### Shared

| Note | Role | Links outward | Links inward |
|------|------|---------------|--------------|
| `[[Vault_Editor_Workflows]]` | Any editor → this vault | → [[Obsidian_CLI]] · → [[Emacs_Usage]] · → [[Emacs_Org_Mode]] · → [[Neovim_Usage]] · → [[Neovim_Distro_Guide]] · → [[Kakoune_Usage]] · → [[Helix_Usage]] · → [[Tmux_Tutorial]] · → [[Lisp_Editor_Integrations]] · → [[@Command_Line/Writing_CLI]] | ← from all editor notes · ← from [[Editors/README]] · ← from [[Obsidian_CLI]] |
| `[[Editors/README]]` | Cluster MOC | → all 9 notes above · → [[Terminal_Fluency_Program]] · → [[Tmux_Tutorial]] · → [[Obsidian_CLI]] | ← from all editor notes |

---

## 3. Cross-cluster bridges (Editors ↔ rest of vault)

| Bridge | From | To | What flows across |
|--------|------|-----|-------------------|
| Editor beside shell | [[Emacs_Tutorial]] / [[Emacs_Usage]] | [[@Command_Line/Command_Line_Tutorial]] | Emacs in tmux pane next to CLI |
| Session wrapper | [[Tmux_Tutorial]] | all editor notes | tmux panes hold editor + shell |
| Flag lookup | [[Linux_Terminal_Toolkit]] | all editor notes | which flag does what (rg, fzf, etc.) |
| Vault I/O | [[Obsidian_CLI]] | [[Vault_Editor_Workflows]], [[Writing_CLI]] | capture/search/create from shell |
| Org ↔ Markdown | [[Emacs_Org_Mode]] | [[Vault_Editor_Workflows]], [[Writing_CLI]] | export org subtrees to vault md |
| LSP pairing | [[Emacs_Tutorial]] (eglot) | [[Command_Line_Toolkit]] §7 | markdown-oxide, pyright, etc. |
| Dotfiles | [[Emacs_Usage]] §6 | [[Terminal_Fluency_Program]] Week 0 | commit ~/.emacs.d as dotfile |


---

## 5. Related mind maps

- `[[Command_Line_Mind_Map]]` — @Command_Line cluster (CLI mastery 2027 goal)
- `[[Terminal_Mind_Map]]` — terminal_stuff cluster (Fluency, Tmux, Toolkit, TUI, Obsidian CLI)
- `[[Knowledge_Graph]]` — top-level map connecting all three clusters

---

## 4. How to traverse this map

- **Pick an editor?** `[[Editors/README]]` → "Which one?" (30-second version)
- **Learn Emacs?** `[[Emacs_Tutorial]]` → `[[Emacs_Usage]]` → `[[Emacs_Org_Mode]]` → `[[Emacs_Cheatsheet]]`
- **Learn Neovim?** `[[Neovim_Usage]]` → `[[Neovim_Distro_Guide]]`
- **Edit this vault?** `[[Vault_Editor_Workflows]]` → per-editor first wiring
- **Pair with CLI?** `[[Tmux_Tutorial]]` → editor in one pane, shell in another
- **Configure Emacs?** `emacs/init.el` → DMA Light theme + CommitMono DrD4 font

---