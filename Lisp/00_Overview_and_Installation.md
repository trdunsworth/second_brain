# Lisp Learning Path: Overview and Installation

## What is Lisp?

Lisp (LISt Processing) is a family of programming languages with a long history and a distinctive, fully parenthesized prefix notation. It's the second-oldest high-level programming language (after Fortran) and has influenced many modern languages.

### Major Dialects

| Dialect | Description | Best For |
|---------|-------------|----------|
| **Common Lisp** | ANSI standard, industrial-strength, extensive libraries | Production systems, AI, large applications |
| **Scheme** | Minimalist, academic, elegant | Learning, teaching, language research |
| **Racket** | Scheme descendant, batteries included, great tooling | Education, scripting, language creation |
| **Clojure** | Runs on JVM, immutable data structures, concurrency | Web services, data processing, JVM ecosystem |
| **Emacs Lisp** | Extension language for Emacs editor | Emacs customization |

### Why Learn Lisp?

- **Homoiconicity**: Code is data, data is code — enables powerful macros
- **REPL-driven development**: Interactive, incremental programming
- **Macros**: Extend the language itself
- **Functional programming**: First-class functions, immutability patterns
- **Historical significance**: Understanding the roots of modern PL concepts

---

## Installation Guide

### Common Lisp (Recommended for Beginners)

#### Option 1: SBCL (Steel Bank Common Lisp) — Most Popular

**macOS:**
```bash
# Homebrew
brew install sbcl

# Or download from https://www.sbcl.org/
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install sbcl
```

**Windows:**
- Download installer from https://www.sbcl.org/platform-table.html
- Or use WSL2 + Linux instructions above

#### Option 2: CCL (Clozure Common Lisp)
```bash
# macOS
brew install ccl

# Linux
sudo apt-get install ccl
```

#### Option 3: ECL (Embeddable Common Lisp)
```bash
# For embedding in C applications
brew install ecl  # macOS
sudo apt-get install ecl  # Linux
```

---

### Quicklisp — Package Manager

Essential for managing libraries:

```bash
# Download and install
curl -O https://beta.quicklisp.org/quicklisp.lisp
sbcl --load quicklisp.lisp
# Then in the REPL:
(quicklisp-quickstart:install)
(ql:add-to-init-file)
```

---

### Editor Setup

#### VS Code (Recommended for Beginners)
1. Install **Alive** extension (Common Lisp support)
2. Install **vscode-lisp** for syntax highlighting
3. Configure to use your Lisp implementation

#### Emacs + SLIME (The Classic Choice)
```bash
# Install Emacs
brew install emacs  # macOS
sudo apt-get install emacs  # Linux

# Install SLIME via Quicklisp
# In SBCL REPL:
(ql:quickload "quicklisp-slime-helper")
```
Then add to your `.emacs` or `init.el`:
```elisp
(load (expand-file-name "~/quicklisp/slime-helper.el"))
(setq inferior-lisp-program "sbcl")
```

#### Lem (Modern Common Lisp Editor)
```bash
# A Common Lisp editor written in Common Lisp
(ql:quickload "lem")
(lem:lem)
```

---

### First Steps: Hello World

Start your REPL:
```bash
sbcl
```

You'll see the prompt `*`. Try:

```lisp
* (format t "Hello, Lisp!~%")
Hello, Lisp!
NIL

* (+ 1 2 3)
6

* (defun square (x) (* x x))
SQUARE

* (square 5)
25
```

**Key REPL Commands:**
| Command | Purpose |
|---------|---------|
| `(quit)` or `(exit)` | Exit REPL |
| `C-c C-c` | Interrupt current computation |
| `C-c C-d` | Exit SLIME (in Emacs) |
| `,help` | SLIME help (in SLIME REPL) |

---

### Project Structure

```
my-lisp-project/
├── my-lisp-project.asd      # System definition (ASDF)
├── src/
│   └── main.lisp            # Main source
├── test/
│   └── main-test.lisp       # Tests
└── README.md
```

Create a minimal `.asd` file:
```lisp
;; my-lisp-project.asd
(defsystem "my-lisp-project"
  :version "0.1.0"
  :author "Your Name"
  :license "MIT"
  :depends-on ()
  :components ((:module "src"
                :components ((:file "main")))))
```

Load and test:
```lisp
* (ql:quickload "my-lisp-project")
* (in-package :my-lisp-project)
* (your-function)
```

---

## Next Steps

Continue to **[01_Basics_and_Syntax.md](./01_Basics_and_Syntax.md)** for:
- S-expressions and syntax
- Basic data types
- Variables and binding
- Control flow
- Functions and lambda

---

## Next: [01_Basics_and_Syntax.md](./01_Basics_and_Syntax.md)

---

## Resources

### Official Documentation
- [Common Lisp HyperSpec](http://www.lispworks.com/documentation/HyperSpec/Front/) — The ANSI standard reference
- [Common Lisp the Language, 2nd Edition](https://www.cs.cmu.edu/Groups/AI/html/cltl/cltl2.html) — Classic reference

### Books (Free Online)
- [Practical Common Lisp](https://www.gigamonkeys.com/book/) — Peter Seibel
- [Land of Lisp](https://landoflisp.com/) — Conrad Barski
- [On Lisp](https://www.paulgraham.com/onlisp.html) — Paul Graham (advanced macros)
- [Let Over Lambda](https://letoverlambda.com/) — Doug Hoyte (advanced)

### Communities
- **Reddit**: r/lisp, r/CommonLisp
- **IRC**: #lisp on Libera.Chat
- **Discord**: Common Lisp, Clojure, Racket servers
- **Mailing Lists**: lisp-lang.org mailing lists

### Quick Reference
- [Common Lisp Cheat Sheet](https://lispcookbook.github.io/cl-cookbook/)
- [CLHS Search](https://lispdoc.com/) — Searchable HyperSpec