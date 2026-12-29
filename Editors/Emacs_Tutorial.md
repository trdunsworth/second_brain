---
type: tutorial
topic: Emacs — Lightspeed tutorial, zero to productive in one sitting; install, discovery (C-h), survival keys, paste-and-go init, completion stack, magit, eg/lsp, org capture, vault workflow
date: 2026-12-29
status: active
tags:
  - editors
  - emacs
  - tutorial
  - lightspeed
  - setup
---

# Emacs — Lightspeed Tutorial

> **Goal:** go from "I've never used Emacs" to "I can do my real work in it" in a single sitting, then compound from there.
> **Guidepost:** the *Lightspeed Emacs Mastery Series* (Medium, Write A Catalyst) — zero-BS, zero-patience, rocket-fueled. The spirit here: Emacs is an abandoned cathedral where you build a spaceship; VSCode is a five-star hotel. You don't memorize keymaps — you learn `C-h` and discover one command at a time.
>
> Related: [[Emacs_Usage]] (install + customization primer) · [[Emacs_Org_Mode]] (org deep-dive) · [[Emacs_Cheatsheet]] (dense keys) · [[Vault_Editor_Workflows]] · [[Lisp_Editor_Integrations]] · [[@Command_Line/Command_Line_Tutorial]] (2027 CLI mastery — Emacs in a tmux pane beside the shell) · `Editors/emacs/init.el` (DMA Light + CommitMono DrD4 config) · [[Editors_Mind_Map]] (editors cluster graph) · [[Knowledge_Graph]] (top-level map)

## How to use this tutorial

It's time-boxed. Do each phase fully before moving on; each ends with an **exit check**. Total seat time for Phases 0–3 is about 90 minutes.

| Phase | What | Time |
|-------|------|------|
| 0 | Install + first run (daemon, `C-h t`) | 15 min |
| 1 | The discovery habit — `C-h k`, `C-h f`, `C-h a`, `C-h m` | 15 min |
| 2 | Survival editing — files, buffers, windows, kill/yank, undo | 30 min |
| 3 | Paste-and-go Lightspeed init (`init.el`) | 30 min |
| 4 | Completion stack (vertico/consult/orderless/marginalia) — VSCode-fast switching | 20 min |
| 5 | Git (`magit`) + LSP (`eglot`) | 20 min |
| 6 | Org mode quickstart — capture + agenda | 20 min |
| 7 | Wire it to this vault (markdown + org export) | 15 min |

Notation: `C-x` = Ctrl+x, `M-x` = Alt+x (or Esc then x), `RET` = Enter, `SPC` = space. `C-g` cancels *anything* — it is the universal "get me unstuck" key.

---

## Phase 0 — Install and first run

### Install (Mac + Fedora)

| Platform | Command |
|----------|---------|
| macOS | `brew install emacs-plus@31 --with-native-comp` (tap `d12frosted/emacs-plus`) |
| Fedora | `sudo dnf install emacs` (ships 31.x) |
| Any | build from GNU mirror tarball, or `emacs --daemon` + `emacsclient` |

Verify: `emacs --version` → **31.x**.

### Start the server (do this once per boot)

```bash
emacs --daemon
emacsclient -c    # new GUI frame, instant
emacsclient -t    # frame inside the terminal
```

Put `emacs --daemon` in your dotfiles launchd (Mac) / systemd (Fedora) unit so Emacs is always warm.

### The built-in tutorial

Run `C-h t` inside Emacs and do it once (~30 min). This is the official Emacs tutorial; after it, you'll know enough to not be afraid.

**Exit check:** `emacs --version` prints 31.x on both machines, and `emacsclient -c` opens a frame instantly.

---

## Phase 1 — The discovery habit (the only "memory" you need)

Emacs is *self-documenting*. Learn these six and you never need a tutorial site again:

| Keys | What it does |
|------|--------------|
| `C-h t` | Interactive tutorial |
| `C-h k <keys>` | What does this key/command do? (works for menus and mouse too) |
| `C-h f <func>` | Describe a function — what it does, its keys, its source |
| `C-h v <var>` | Describe a variable — current value and meaning |
| `C-h m` | All bindings active in the current buffer's modes |
| `C-h a <regex>` | Apropos: find commands by name (`C-h a file` → file commands) |
| `C-h n` | News for your version — read when you upgrade |

The minibuffer (`M-x`) is almost the whole UI. Type `M-x reci <TAB>` to learn completion.

> [!tip] The stance
> You never "learn Emacs"; you learn `C-h` and discover one command at a time. People who memorize keymaps burn out; people who ask Emacs compound. This is the Lightspeed core — same as the Medium series: rocket-fueled because you stop fishing through docs.

**Exit check:** Run `C-h k C-x C-s` and `C-h a save` — you can answer "what does this do?" for any key you see.

---

## Phase 2 — Survival editing (no mouse)

| Concept | Keys / command |
|---------|----------------|
| Open file | `C-x C-f` (find-file) |
| Save | `C-x C-s` |
| Save some buffers | `C-x s` |
| Switch buffer | `C-x b` |
| List buffers | `C-x C-b` |
| Kill buffer | `C-x k` |
| Split below | `C-x 2` |
| Split right | `C-x 3` |
| Close window | `C-x 0` | Only window | `C-x 1` |
| Other window | `C-x o` |
| Dired (file manager) | `C-x d` — `d` mark delete, `R` rename, `+` mkdir, `C` copy |
| Remote file (TRAMP) | `C-x C-f /ssh:fedora-box:/home/me/notes.md<RET>` |
| Shell in a buffer | `M-x shell` or `M-x eshell` |
| Incremental search | `C-s` (forward), `C-r` (backward) |
| Query replace | `M-%` |
| Kill (cut) / yank (paste) | `C-w` / `C-y`; kill-ring cycles with `M-y` after `C-y` |
| Copy | `M-w` |
| Undo (tree) | `C-/` (repeat); install `undo-tree` for `C-x u` visualize |
| Cancel anything | `C-g` |
| Go to line | `M-g g` |

**Editing semantics:** Emacs is non-modal — you type text directly, and chords (`C-x`, `M-x`) run commands. If you want Vim motions, add `evil-mode` later (Doom/Spacemacs do this by default); vanilla first for one week.

**Exit check:** Open a file, split the window, search a word, yank a kill, close the window — zero mouse.

---

## Phase 3 — Paste-and-go Lightspeed init (~50 lines)

Create `~/.emacs.d/init.el`. This is the whole config surface you need to own:

```elisp
;;; init.el — Lightspeed starter config (paste and go)
;;; Emacs 31.1 · use-package bundled · native-comp on by default

(setq package-archives '(("gnu" . "https://elpa.gnu.org/packages/")
                         ("melpa" . "https://melpa.org/packages/")))
(package-initialize)
(unless package-archive-contents
  (package-refresh-contents))

;; UI: kill the chrome, show line numbers, relative
(tool-bar-mode -1) (menu-bar-mode -1) (scroll-bar-mode -1)
(column-number-mode 1)
(display-line-numbers-mode 1)
(setq display-line-numbers-type 'relative)
(setq use-short-answers t)              ; y/n instead of yes/no
(savehist-mode 1) (recentf-mode 1)      ; minibuffer history + recent files
(global-set-key (kbd "C-x C-r") 'recentf-open-files)

;; Completion stack (§4) — uncomment after installing packages
;; (use-package vertico :init (vertico-mode))
;; (use-package consult :bind (("C-x b" . consult-buffer)))
;; (use-package orderless :init (setq completion-styles '(orderless basic)))
;; (use-package marginalia :init (marginalia-mode))

;; Theme
(use-package modus-themes
  :init (load-theme 'modus-vivendi-tinted :no-confirm))

;; which-key: shows available completions as you type chords (bundled in 30+)
(use-package which-key :init (which-key-mode))

;; Auto-close pairs in programming modes
(add-hook 'prog-mode-hook #'electric-pair-mode)

;; Git
(use-package magit :bind (("C-x g" . magit-status)))

;; LSP
(use-package eglot
  :hook ((python-mode rust-ts-mode markdown-mode) . eglot-ensure))

;; Markdown for this vault
(use-package markdown-mode :mode ("\\.md\\'" . gfm-mode))

;; Org mode — bundled, see [[Emacs_Org_Mode]]
;; (use-package org :defer t)
```

Install packages: `M-x package-refresh-contents`, then `M-x package-list-packages`, mark `vertico consult marginalia modus-themes magit eglot markdown-mode` with `t`, install with `x`.

**Rule:** wrap every external thing in `use-package` with `:bind`/`:hook` — lazy by default, so startup stays fast. Commit `~/.emacs.d` as your dotfile; tag before big changes.

**Exit check:** Restart Emacs → theme loads, line numbers show, `C-x g` opens magit, `M-x eglot` works (needs a server binary on PATH, e.g. `markdown-oxide`).

---

## Phase 4 — Completion stack (this is the "VSCode but faster" part)

Stock Emacs completion is fine; this stack makes buffer/symbol/file switching feel instant:

| Package | Role |
|---------|------|
| `vertico` | Completion UI in the minibuffer |
| `consult` | Better switchers (`consult-buffer` replaces `C-x b`) |
| `orderless` | Orderless matching — type letters in any order |
| `marginalia` | Annotations in the minibuffer (what the candidate *is*) |

Add to init (uncomment the §3 block), then:

```elisp
(use-package vertico :init (vertico-mode))
(use-package consult :bind (("C-x b" . consult-buffer)))
(use-package orderless :init (setq completion-styles '(orderless basic)))
(use-package marginalia :init (marginalia-mode))
```

`C-x b` now fuzzy-finds buffers; `C-x C-r` opens recent files; `M-x` shows commands with marginalia annotations.

**Exit check:** `C-x b` → type part of a buffer name → jump. `M-x` → type `recentf` → run.

---

## Phase 5 — Git and LSP

### Git: magit

`C-x g` → `magit-status`. Stage/unstage with `s`/`u`, commit with `c`, push with `P p`. Widely considered the best Git UI of any editor. Learn `magit-diff` (`D`) and `magit-log` (`l l`).

### LSP: eglot (built-in, maintained in core)

```elisp
(use-package eglot
  :hook ((python-mode rust-ts-mode markdown-mode) . eglot-ensure))
```

Needs the server binary on PATH: `markdown-oxide` (markdown), `pyright`/`basedpyright` (python), `rust-analyzer` (rust), `lua-language-server` (lua). `M-x eglot` attaches to the current buffer; rename symbol `M-x eglot-rename`, code actions `M-x eglot-code-actions`.

**Exit check:** Open a Python file in this repo → `M-x eglot` → hover/rename works.

---

## Phase 6 — Org mode quickstart

Org is bundled (Org 9.8 with Emacs 31). Full deep-dive: [[Emacs_Org_Mode]].

```org
* TODO Learn Emacs lightspeed
  SCHEDULED: <2026-12-30 Wed>
  :emacs:tutorial:
  ** DONE Run C-h t
  ** TODO Paste init.el
  ** TODO magit + eglot
```

| Need | Keys |
|------|------|
| Agenda dashboard | `C-c a` |
| Capture anywhere | `C-c c` |
| TODO cycle | `C-c C-t` |
| Schedule | `C-c C-s` | Deadline | `C-c C-d` |
| Visibility cycle | `TAB` / `S-TAB` |

Configure capture (§3 of Emacs_Org_Mode) so `C-c c` files tasks to `org/inbox.org`.

**Exit check:** `C-c a t` shows all TODOs across your org files.

---

## Phase 7 — Wire it to this vault

This repo is an Obsidian vault of Markdown. Emacs + Markdown:

| Use | How |
|-----|-----|
| Edit vault `.md` | `markdown-mode`/`gfm-mode` (§3 init) + `eglot` with `markdown-oxide` |
| Org as planner, Markdown as vault | Keep `.org` in `~/projects/second_brain/org/` (outside vault); export subtree `C-c C-e m m` → `.md` → drop in `Inbox/` |
| Org-babel data work | Prototype in org, `C-c C-v t` tangle → `.py`/`.R` in `Python Programming/` / `R Programming/` |
| Remote notes | TRAMP: `C-x C-f /ssh:host:/path/to/vault/note.md` |

See [[Vault_Editor_Workflows]] for the exact per-editor wiring and the Markdown ↔ Org format matrix.

**Exit check:** Open `2026-*.md` from this vault in markdown-mode, edit, save.

---

## First week — exit checks

| Day | Do | Exit check |
|-----|----|------------|
| 1 | Phases 0–2 (install, discovery, survival) | Edit a note with zero mouse |
| 2 | Phase 3 (paste init) + install packages | Clean start, theme + line numbers |
| 3 | Phase 4 (completion stack) | `C-x b` fuzzy buffer switch |
| 4 | Phase 5 (magit + eglot) | Commit via magit; LSP rename |
| 5 | Phase 6 (org capture + agenda) | `C-c a t` lists TODOs |
| 6 | Phase 7 (vault wiring) | Edit a vault `.md`, export org subtree to md |
| 7 | Commit `~/.emacs.d`, tag it | `git status` of dotfiles is clean |

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Package not found | Run `M-x package-refresh-contents`; ensure MELPA is in `package-archives` |
| Config error on startup | `*Messages*` buffer shows the traceback; fix that line, restart |
| Slow startup | Keep packages lazy with `use-package :defer`; run `emacs --daemon` |
| Key doesn't do what I expect | `C-h k <key>` tells you exactly what's bound |
| LSP not attaching | Verify the server binary is on PATH (`which pyright`) |

---

## What the Lightspeed series emphasizes (guidepost notes)

From the *Lightspeed Emacs Mastery Series* (Medium):
- **Treat Emacs as programmable, not just an editor** — everything is a function you can rebind or rewrite.
- **VSCode is a hotel; Emacs is a cathedral you build a spaceship in** — invest in the config, it compounds forever.
- **Zero-BS, zero-patience** — skip the "learn every key" phase; install, paste a working config, discover with `C-h`, ship work today.

**Next:** [[Emacs_Cheatsheet]] for the dense key reference, [[Emacs_Org_Mode]] for the planner deep-dive, [[Vault_Editor_Workflows]] to edit this vault end-to-end.

---