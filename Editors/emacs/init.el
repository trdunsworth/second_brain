;;; init.el -----------------------------------------------------------------
;;; Emacs configuration — second_brain vault
;;;
;;; Languages: Org mode, ESS (R), LaTeX (AUCTeX), Typst, Quarto, Markdown,
;;;            Rust, TypeScript, HTML, CSS, Python, Julia, Frankie (tree-sitter)
;;;
;;; Theme:    DMA Light  — https://github.com/trdunsworth/DMA_Theme_2
;;; Font:     CommitMono DrD4 — C:\Windows\Fonts\CommitMonoDrD4
;;;           (copy .ttf files into assets/fonts/CommitMono/ to make portable)
;;;
;;; Install:  copy or symlink this file to ~/.emacs.d/init.el
;;;           (on Windows: %APARTDATA%\.emacs.d\init.el or ~/emacs.d/init.el)
;; --------------------------------------------------------------------------

;;; Bootstrap package.el -----------------------------------------------------
(require 'package)
(setq package-archives '(("gnu" . "https://elpa.gnu.org/packages/")
                         ("melpa" . "https://melpa.org/packages/")
                         ("non-gnu" . "https://elpa.nongnu.org/nongnu-elpa/")))
(package-initialize)

(unless (package-installed-p 'use-package)
  (package-refresh-contents)
  (package-install 'use-package))
(require 'use-package)
(setq use-package-always-ensure t)
(setq use-package-verbose t)

;;; Theme: DMA Light ----------------------------------------------------------
;; Clone https://github.com/trdunsworth/DMA_Theme_2 into:
;;   ~/.emacs.d/themes/dma-theme/
;; The repo should contain a `dma-light-theme.el` (or similar) file.
(add-to-list 'custom-theme-load-path "~/.emacs.d/themes/dma-theme")
(load-theme 'dma-light t)

;;; Font: CommitMono DrD4 -----------------------------------------------------
;; Locally installed variation of CommitMono (DrD4 cut).
;;
;; Installed at (this machine):
;;   C:\Users\tony.dunsworth\AppData\Local\Microsoft\Windows\Fonts\CommitMonoDrD4-*.ttf
;;
;; For transportation, the .ttf files are copied into:
;;   assets/fonts/CommitMono/  (relative to this vault)
;;
;; my/commitmono-font-dir tries the installed location first, then the
;; vault-relative copy, so the config works on this machine and ports to others.

(defvar my/commitmono-font-dir
  (if (eq system-type 'windows-nt)
      "C:/Users/tony.dunsworth/AppData/Local/Microsoft/Windows/Fonts/"
    (expand-file-name "assets/fonts/CommitMono/"))
  "Directory containing CommitMono DrD4 .ttf files.")

(defun my/load-commitmono-font ()
  "Load CommitMono DrD4 as the default frame/font face.
Tries several candidate file paths (400/700, Regular/Italic), then falls back
to the font name \"CommitMono DrD4\" if it is already registered with the OS."
  (let* ((weights '("400" "700"))
         (styles  '("Regular" "Italic"))
         (candidates (apply #'append
                            (mapcar (lambda (w)
                                      (mapcar (lambda (s)
                                                (expand-file-name
                                                 (format "CommitMonoDrD4-%s-%s.ttf"
                                                         w s)
                                                 my/commitmono-font-dir))
                                              styles))
                                    weights))
                            (list (expand-file-name "CommitMonoDrD4.ttf" my/commitmono-font-dir)
                                  (expand-file-name "CommitMono DrD4.ttf" my/commitmono-font-dir)
                                  "CommitMono DrD4")))
    (dolist (candidate candidates)
      (condition-case nil
          (progn
            (set-frame-font candidate nil t)
            (set-face-attribute 'default nil :font candidate :height 140)
            (message "CommitMono font loaded: %s" candidate)
            (return))
        (error nil)))))

(my/load-commitmono-font)

(setq-default line-spacing 0)
(set-cursor-color "black")

;;; UI essentials -------------------------------------------------------------
(tool-bar-mode -1)
(menu-bar-mode -1)
(scroll-bar-mode -1)
(display-line-numbers-mode 1)
(setq display-line-numbers-type 'relative)
(column-number-mode 1)
(setq use-short-answers t)
(savehist-mode 1)
(savehist-save-minibuffer-history t)
(recentf-mode 1)
(which-key-mode 1)
(show-paren-mode 1)
(global-hl-line-mode 1)
(transient-mark-mode 1)
(delete-selection-mode 1)

;;; Completion stack (Lightspeed) ---------------------------------------------
(use-package vertico
  :init (vertico-mode))
(use-package consult
  :bind (("C-x b" . consult-buffer)
         ("M-x" . consult-command)
         ("C-c r" . consult-recentf)))
(use-package orderless
  :init (setq completion-styles '(orderless basic)))
(use-package marginalia
  :init (marginalia-mode))

;;; Org mode ------------------------------------------------------------------
(use-package org
  :defer t
  :config
  (setq org-agenda-files (list "~/projects/second_brain/org"
                               "~/projects/second_brain/journal"))
  (setq org-directory "~/projects/second_brain/org")
  (setq org-capture-templates
        '(("t" "Task" entry (file+headline "~/projects/second_brain/org/inbox.org" "Inbox")
           "* TODO %?\n  %i\n  %a")
          ("j" "Journal" entry (file+datetree "~/projects/second_brain/org/journal.org")
           "* %?\n  %U")
          ("n" "Note for vault" entry (file "~/projects/second_brain/Inbox/quick-capture.md")
           "#+TITLE: %^{Title}\n#+DATE: %U\n\n%?\n\n%a")))
  (setq org-agenda-span 'week)
  (setq org-agenda-start-on-weekday 1)
  (setq org-log-done 'time)
  (setq org-log-reschedule 'time)
  (setq org-use-tag-inheritance t)
  (setq org-export-with-toc nil)
  (setq org-export-with-section-numbers nil)
  (setq org-md-headline-style 'atx)
  (setq org-md-footnote-format "\n[^%s]: %s")
  (setq org-md-link-format "[%s](%s)"))
(require 'org)
(require 'org-capture)

;;; ESS — Emacs Speaks Statistics (R) -----------------------------------------
(use-package ess
  :defer t
  :config
  (setq ess-ask-for-ess-directory nil)
  (setq ess-default-mode 'R-mode)
  (setq ess-use-flymake nil)
  (setq ess-eval-visibly t)
  (setq ess-runtime-options '("--no-save")))
(use-package ess-smart-arrow-keys
  :after ess)
(define-key ess-mode-map (kbd "C-c C-j") 'ess-eval-line-or-region)
(define-key inferior-ess-mode-map (kbd "C-c C-j") 'ess-eval-line-or-region)

;;; Markdown / Quarto ---------------------------------------------------------
(use-package markdown-mode
  :mode (("\\.md\\'" . gfm-mode)
         ("\\.markdown\\'" . gfm-mode)
         ("\\.qmd\\'" . gfm-mode))
  :init
  (setq markdown-command "markdown-oxide"))

;;; LaTeX — AUCTeX ------------------------------------------------------------
(use-package auctex
  :mode (("\\.tex\\'" . latex-mode)
         ("\\.cls\\'" . latex-mode)
         ("\\.sty\\'" . latex-mode)
         ("\\.bib\\'" . bibtex-mode))
  :config
  (setq TeX-auto-save t)
  (setq TeX-parse-self t)
  (setq-default TeX-master nil)
  (setq TeX-save-query nil)
  (setq TeX-show-compilation t))

;;; Typst ---------------------------------------------------------------------
(use-package typst-mode
  :mode "\\.typ\\'")
(use-package typst-lsp
  :defer t
  :after typst-mode)

;;; Rust ----------------------------------------------------------------------
(use-package rust-mode
  :mode "\\.rs\\'")

;;; TypeScript ----------------------------------------------------------------
(use-package typescript-mode
  :mode (("\\.ts\\'" . typescript-mode)
         ("\\.tsx\\'" . typescript-mode)))

;;; HTML ----------------------------------------------------------------------
(use-package html-mode
  :mode (("\\.html\\'" . html-mode)
         ("\\.htm\\'" . html-mode)))

;;; CSS -----------------------------------------------------------------------
(use-package css-mode
  :mode "\\.css\\'")

;;; Python --------------------------------------------------------------------
(use-package python-mode
  :mode "\\.py\\'")

;;; Julia ---------------------------------------------------------------------
(use-package julia-mode
  :mode "\\.jl\\'")

;;; Frankie — tree-sitter grammar ---------------------------------------------
;; Source: https://github.com/trdunsworth/frankie-tree-sitter
;;
;; Build the grammar (in that repo):  make
;; This produces a shared object, e.g.  tree-sitter-frankie.so
;; Copy it to:  ~/.emacs.d/tree-sitter/tree-sitter-frankie.so
;; (or set my/frankie-grammar-path to wherever you put it)
(use-package treesit
  :defer t
  :config
  (defvar my/frankie-grammar-path
    (expand-file-name "~/.emacs.d/tree-sitter/tree-sitter-frankie.so")
    "Path to the compiled Frankie tree-sitter grammar (.so / .dll).")

  (defun my/frankie-load-grammar ()
    "Load the Frankie tree-sitter grammar if the shared object exists."
    (when (file-exists-p my/frankie-grammar-path)
      (treesit-load-language-grammar 'frankie my/frankie-grammar-path)
      (message "Frankie tree-sitter grammar loaded from %s" my/frankie-grammar-path)
      t))

  (defun my/frankie-tree-sitter-mode ()
    "Enable Frankie tree-sitter parsing in the current buffer."
    (interactive)
    (unless (my/frankie-load-grammar)
      (error "Frankie grammar not found at %s — build it from frankietree-sitter first"
             my/frankie-grammar-path))
    (treesit-major-mode-setup 'frankie-mode 'frankie-language)
    (setq treesit-language 'frankie)
    (treesit-parse-region (point-min) (point-max))
    (message "Frankie tree-sitter mode active"))

  (define-derived-mode frankie-mode prog-mode "Frankie"
    "Major mode for Frankie source files.
Uses the tree-sitter grammar from https://github.com/trdunsworth/frankie-tree-sitter."
    :group 'languages)

  (add-to-list 'auto-mode-alist '("\\.fk\\'" . frankie-mode))
  (add-to-list 'auto-mode-alist '("\\.frankie\\'" . frankie-mode))
  (add-to-list 'auto-mode-alist '("\\.fk\\.toml\\'" . frankie-mode)))

;;; LSP — eglot (built-in since Emacs 29) -------------------------------------
(use-package eglot
  :defer t
  :config
  (setq eglot-program-name-alist
        '((python-mode      . "pyright")
          (rust-mode        . "rust-analyzer")
          (typescript-mode  . "tsserver")
          (html-mode        . "vscode-html-language-server")
          (css-mode         . "vscode-css-language-server")
          (julia-mode       . "julia-lsp")
          (markdown-mode    . "markdown-oxide")
          (gfm-mode         . "markdown-oxide")
          (quarto-mode      . "quarto")
          (ess-mode         . "quarto")))
  (setq eglot-server-programs
        '((rust-analyzer . ("rust-analyzer"))
          (tsserver      . ("typescript-language-server", "--stdio"))
          (pyright       . ("pyright", "--stdio"))
          (julia-lsp     . ("julia", "--startup-file=no", "-e", "using LanguageServer; runserver()"))
          (markdown-oxide . ("markdown-oxide", "--stdio"))))
  (defun my/eglot-ensure-current ()
    "Start eglot for the current buffer if a server is configured."
    (interactive)
    (let ((server (cdr (assq major-mode eglot-program-name-alist))))
      (when server
        (eglot-ensure server)))))

(add-hook 'python-mode-hook #'my/eglot-ensure-current)
(add-hook 'rust-mode-hook #'my/eglot-ensure-current)
(add-hook 'typescript-mode-hook #'my/eglot-ensure-current)
(add-hook 'html-mode-hook #'my/eglot-ensure-current)
(add-hook 'css-mode-hook #'my/eglot-ensure-current)
(add-hook 'julia-mode-hook #'my/eglot-ensure-current)
(add-hook 'markdown-mode-hook #'my/eglot-ensure-current)
(add-hook 'gfm-mode-hook #'my/eglot-ensure-current)
(add-hook 'ess-mode-hook #'my/eglot-ensure-current)

;;; Magit ---------------------------------------------------------------------
(use-package magit
  :bind (("C-x g" . magit-status)))

;;; Keybindings ---------------------------------------------------------------
(global-set-key (kbd "C-x C-r") 'recentf-open-files)
(global-set-key (kbd "C-c f") 'find-file)
(global-set-key (kbd "C-c t") 'org-capture)
(global-set-key (kbd "C-c a") 'org-agenda)

;;; Handy aliases -------------------------------------------------------------
(defalias 'my/recompile-frankie
  (lambda ()
    (interactive)
    (message "Rebuild Frankie grammar: run `make` in ~/projects/frankie-tree-sitter, then copy the .so/.dll to ~/.emacs.d/tree-sitter/")))

;;; Finish --------------------------------------------------------------------
(provide 'init)
(message "init.el loaded — DMA Light theme + CommitMono DrD4 + %d languages"
         (length '(org ess latex typst quarto markdown rust typescript html css python julia frankie)))
;;; init.el ends here
