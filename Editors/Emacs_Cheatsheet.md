---
type: cheatsheet
topic: Emacs — dense key and command reference (discovery, editing, buffers/windows, files, init customization, completion, magit, eglot, org)
date: 2026-12-29
status: active
tags:
  - editors
  - emacs
  - cheatsheet
  - keys
---

# Emacs Cheatsheet

> Dense keys, no prose. Companion to [[Emacs_Tutorial]] (the Lightspeed path) and [[Emacs_Usage]] (install/customization primer). Part of the [[Editors_Mind_Map]] cluster and [[Knowledge_Graph]].
>
> Notation: `C-x` = Ctrl+x, `M-x` = Alt+x, `RET` = Enter, `SPC` = space. `C-g` cancels anything.

---

## Discovery (learn these first)

| Keys | What |
|------|------|
| `C-h t` | Built-in tutorial |
| `C-h k <key>` | What does this key do |
| `C-h f <func>` | Describe function |
| `C-h v <var>` | Describe variable |
| `C-h m` | Active bindings in current buffer modes |
| `C-h a <regex>` | Apropos — find commands by name |
| `C-h n` | News since your version |
| `M-x <cmd> RET` | Run a command by name |
| `C-g` | Cancel / quit / unstick |

---

## Files, buffers, windows

| Keys | What |
|------|------|
| `C-x C-f` | Find/open file |
| `C-x C-s` | Save buffer |
| `C-x s` | Save some buffers |
| `C-x b` | Switch buffer |
| `C-x C-b` | List buffers |
| `C-x k` | Kill buffer |
| `C-x 2` | Split window below |
| `C-x 3` | Split window right |
| `C-x 0` | Close window |
| `C-x 1` | Only window (close others) |
| `C-x o` | Other window |
| `C-x d` | Dired (directory editor) |
| `C-x C-f /ssh:host:/path` | TRAMP remote file |
| `C-x C-r` | Recent files (starter init binding) |

---

## Editing

| Keys | What |
|------|------|
| `C-s` | Incremental search forward |
| `C-r` | Incremental search backward |
| `M-%` | Query replace |
| `C-w` | Kill (cut) region |
| `M-w` | Copy region |
| `C-y` | Yank (paste) |
| `M-y` | Cycle kill-ring after `C-y` |
| `C-/` | Undo (repeat) |
| `M-g g` | Go to line |
| `M-x electric-pair-mode` | Auto-close pairs (prog-mode hook in init) |

---

## Minibuffer / completion

| Keys | What |
|------|------|
| `M-x` | Command prompt |
| `C-x b` | Buffer switch (consult-buffer if installed) |
| `TAB` (minibuffer) | Complete |
| `M-x recentf-open-files` | Recent files |

With the Lightspeed completion stack (vertico/consult/orderless/marginalia): `C-x b` fuzzy-finds buffers, `M-x` annotates candidates.

---

## Customization files

| File | Purpose |
|------|---------|
| `~/.emacs.d/init.el` | The config — `use-package` blocks, `:bind`, `:hook` |
| `~/.emacs.d/early-init.el` | Runs before GUI — package setup, frame tweaks |
| `~/.emacs.d/user-lisp/` | Emacs 31.1+: drop `.el` here, auto byte-compiled |
| `M-x customize` | Generates `custom-set-*` blocks inside init.el |
| `~/.emacs.d/` | Commit this as your dotfile |

---

## Packages

| Keys / command | What |
|----------------|------|
| `M-x package-refresh-contents` | Refresh archive list |
| `M-x package-list-packages` | Browse/install packages |
| `M-x package-install RET <pkg>` | Install one package |

Typical `use-package` declaration:

```elisp
(use-package magit
  :ensure t
  :bind (("C-x g" . magit-status)))
```

---

## Git — magit

| Keys | What |
|------|------|
| `C-x g` | `magit-status` |
| `s` / `u` | Stage / unstage (in magit-status) |
| `c c` | Commit |
| `P p` | Push |
| `D` | `magit-diff` |
| `l l` | `magit-log` |

---

## LSP — eglot

| Keys | What |
|------|------|
| `M-x eglot` | Attach LSP to current buffer |
| `M-x eglot-rename` | Rename symbol |
| `M-x eglot-code-actions` | Code actions |
| Needs on PATH | `markdown-oxide`, `pyright`, `rust-analyzer`, `lua-language-server` … |

Hook in init:

```elisp
(use-package eglot
  :hook ((python-mode rust-ts-mode markdown-mode) . eglot-ensure))
```

---

## Org mode (bundled; deep-dive: [[Emacs_Org_Mode]])

| Keys | What |
|------|------|
| `C-c a` | Agenda dispatcher (`a` agenda, `t` all TODOs, `m` match tag, `b` backlog, `c` calendar, `q` quit) |
| `C-c c` | Capture |
| `C-c C-t` | TODO cycle (TODO → DONE → …) |
| `C-c C-s` | Schedule |
| `C-c C-d` | Deadline |
| `C-c C-q` | Tag |
| `C-c C-x p` | Properties drawer |
| `C-c C-w` | Refile |
| `C-c C-x C-i` / `C-c C-x C-o` | Clock in / clock out |
| `C-c C-v C-v` | Evaluate org-babel block at point |
| `C-c C-v b` | Evaluate all blocks in buffer |
| `C-c C-v t` | Tangle (extract code blocks to files) |
| `C-c C-e m m` | Export to Markdown |
| `TAB` / `S-TAB` | Visibility cycle (heading / global) |

Org-capture templates (in init):

```elisp
(setq org-capture-templates
  '(("t" "Task" entry (file+headline "~/org/inbox.org" "Inbox")
     "* TODO %?\n  %i\n  %a")
    ("j" "Journal" entry (file+datetree "~/org/journal.org")
     "* %?\n  %U")))
```

---

## The Lightspeed starter init (~50 lines)

```elisp
(setq package-archives '(("gnu" . "https://elpa.gnu.org/packages/")
                         ("melpa" . "https://melpa.org/packages/")))
(package-initialize)
(tool-bar-mode -1) (menu-bar-mode -1) (scroll-bar-mode -1)
(display-line-numbers-mode 1)
(setq display-line-numbers-type 'relative)
(setq use-short-answers t)
(savehist-mode 1) (recentf-mode 1)
(global-set-key (kbd "C-x C-r") 'recentf-open-files)
(use-package modus-themes :init (load-theme 'modus-vivendi-tinted :no-confirm))
(use-package which-key :init (which-key-mode))
(use-package vertico :init (vertico-mode))
(use-package consult :bind (("C-x b" . consult-buffer)))
(use-package orderless :init (setq completion-styles '(orderless basic)))
(use-package marginalia :init (marginalia-mode))
(use-package magit :bind (("C-x g" . magit-status)))
(use-package eglot :hook ((python-mode rust-ts-mode markdown-mode) . eglot-ensure))
(use-package markdown-mode :mode ("\\.md\\'" . gfm-mode))
(add-hook 'prog-mode-hook #'electric-pair-mode)
```

---

## Quick-reference (one-liners)

| Need | Answer |
|------|--------|
| Any key | `C-h k <key>` |
| Run command | `M-x name` |
| Split window | `C-x 2` / `C-x 3` |
| Switch buffer | `C-x b` |
| Remote file | `C-x C-f /ssh:host:/path` |
| Install package | `M-x package-list-packages` |
| Git | `C-x g` (magit) |
| Org agenda | `C-c a` |
| Org capture | `C-c c` |
| Config file | `~/.emacs.d/init.el` |

---