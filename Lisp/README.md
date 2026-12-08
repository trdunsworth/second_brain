# Lisp Learning Path

A comprehensive series of notes for learning Common Lisp from installation to advanced programming.

## 📚 Learning Path

| # | File | Topic | Est. Time |
|---|------|-------|-----------|
| 00 | [Overview and Installation](00_Overview_and_Installation.md) | Lisp dialects, SBCL/Quicklisp setup, editor config, first REPL | 1-2 hrs |
| 01 | [Basics and Syntax](01_Basics_and_Syntax.md) | S-expressions, data types, evaluation model, variables, basic functions, control flow | 3-4 hrs |
| 02 | [Data Types and Structures](02_Data_Types_and_Structures.md) | Cons cells, lists, vectors, arrays, strings, hash tables, structures, CLOS basics, sequences | 4-5 hrs |
| 03 | [Functions and Control Flow](03_Functions_and_Control_Flow.md) | Lambda lists, multiple values, closures, higher-order functions, LOOP, error handling, non-local exits | 4-5 hrs |
| 04 | [Macros and Metaprogramming](04_Macros_and_Metaprogramming.md) | Macro system, backquote, hygiene, code walking, anaphoric macros, reader macros, compile-time computation | 5-6 hrs |
| 05 | [Advanced CLOS and MOP](05_CLOS_Advanced.md) | Method combinations, Metaobject Protocol, generic function internals, mixins, visitor pattern, AOP | 4-5 hrs |
| 06 | [Advanced Topics](06_Advanced_Topics.md) | Concurrency, FFI, performance, web, databases, testing, deployment, JSON, logging | 6-8 hrs |

**Total: ~27-35 hours**

## 🚀 Quick Start

```bash
# 1. Install SBCL
brew install sbcl          # macOS
sudo apt-get install sbcl  # Ubuntu

# 2. Install Quicklisp
curl -O https://beta.quicklisp.org/quicklisp.lisp
sbcl --load quicklisp.lisp --eval '(quicklisp-quickstart:install)' --eval '(ql:add-to-init-file)' --quit

# 3. Start REPL
sbcl

# 4. Load a library
* (ql:quickload "alexandria")
```

## 🛠️ Recommended Editor Setup

### VS Code (Easiest)
1. Install **Alive** extension
2. `Ctrl+Alt+L` to start REPL
3. `Ctrl+Enter` to evaluate

### Emacs + SLIME (Classic)
```bash
# Install
brew install emacs
# In SBCL: (ql:quickload "quicklisp-slime-helper")
# Add to ~/.emacs: (load (expand-file-name "~/quicklisp/slime-helper.el"))
```

### Lem (Native Lisp Editor)
```lisp
(ql:quickload "lem")
(lem:lem)
```

## 📖 Essential Resources

### Reference
- [Common Lisp HyperSpec](http://www.lispworks.com/documentation/HyperSpec/Front/) — ANSI Standard
- [CLHS Search](https://lispdoc.com/) — Searchable HyperSpec
- [Common Lisp Cookbook](https://lispcookbook.github.io/cl-cookbook/) — Practical recipes

### Books (Free Online)
- [Practical Common Lisp](https://www.gigamonkeys.com/book/) — Peter Seibel
- [On Lisp](https://www.paulgraham.com/onlisp.html) — Paul Graham (macros)
- [Let Over Lambda](https://letoverlambda.com/) — Doug Hoyte (advanced macros)

### Libraries Quick Reference
```lisp
; Utilities
(ql:quickload "alexandria")      ; Extensive utilities
(ql:quickload "serapeum")        ; Modern utilities

; Strings/Regex
(ql:quickload "str")             ; String manipulation
(ql:quickload "cl-ppcre")        ; Perl-compatible regex

; Web
(ql:quickload "hunchentoot")     ; HTTP server
(ql:quickload "caveman2")        ; Web framework
(ql:quickload "clack")           ; Middleware

; Database
(ql:quickload "postmodern")      ; PostgreSQL
(ql:quickload "cl-redis")        ; Redis

; JSON
(ql:quickload "jonathan")        ; Fast JSON

; Testing
(ql:quickload "fiveam")          ; Classic testing
(ql:quickload "prove")           ; Modern testing

; Concurrency
(ql:quickload "lparallel")      ; Parallel programming
(ql:quickload "bordeaux-threads") ; Portable threads
```

## 🎯 Practice Projects by Level

### Beginner
- [ ] REPL calculator with history
- [ ] Todo list (file-based)
- [ ] Number guessing game
- [ ] File organizer by extension

### Intermediate
- [ ] Markdown to HTML converter
- [ ] REST API with Caveman2 + Postmodern
- [ ] CLI tool with unix-opts
- [ ] Web scraper with dexador

### Advanced
- [ ] Custom DSL for a domain
- [ ] Actor-based chat server
- [ ] Compiler for tiny language
- [ ] GPU-accelerated computation

## 🤝 Community

- **IRC**: `#lisp` on Libera.Chat
- **Reddit**: r/lisp, r/CommonLisp
- **Discord**: Common Lisp, Lisp Discord
- **Mailing Lists**: lisp-lang.org
- **Planet Lisp**: Blog aggregator

## 📝 Contributing

Found an error? Want to add a topic? PRs welcome!

---

*Happy Lisping! 🎉*