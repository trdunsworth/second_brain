---
type: note
topic: PLL language review — Frankie (procedural conlang: Ruby syntax, Python semantics, R statistics, Fortran numerics)
date: 2026-12-11
status: active
tags:
  - pll
  - review
  - frankie
  - conlang
  - tree-sitter
aliases:
  - Frankie Review
---

# 06. Language Review — Frankie

> **Review of Frankie**, a procedural programming language by Blag (Alvaro Tejada Galindo). Described as "a procedural programming language lovingly stitched together from Ruby, Python, R, and Fortran. Zero dependencies. Proudly monstrous." Pinned to **v1.22** (the language freeze for *The Book of Frankie*); current release v1.22.3.
>
> Source: `Frankie/Frankie Language.md` · `Frankie/Tree-sitter Grammar.md` · `Frankie/README.md`

## Identity

| Field | Value |
|-------|-------|
| Language | Frankie |
| Version reviewed | v1.22 (frozen for the book); current v1.22.3 |
| Paradigm(s) | Procedural — functions, data, loops, logic. No classes, no `self`, no inheritance |
| Typing | Dynamic; optional gradual annotations since v1.19 (`def area(r: Float) -> Float`) |
| Evaluation | Eager; compiles `.fk` → Python 3.10+, then runs |
| Scope | Lexical |
| Memory | GC (Python underneath) |
| Main implementation | Python 3.10+, zero external dependencies |
| Homepage / spec | https://atejada.github.io/frankielanguage/ |
| tree-sitter grammar | `[[07_Tree_Sitter_Grammar]]` — `github.com/trdunsworth/frankie_tree_sitter`, complete `.fk` parser |

## One-line conlang pitch

> Frankie is a procedural language designed for general-purpose scripting and data work, with Ruby syntax, Python semantics, R statistics, and Fortran numerics. Its syntax feels like Ruby meets Python, and its semantics prioritize zero-dependency practicality.

## Layer-by-layer review

### 1. Lexical & phonological (`01`)

- **Character set / encoding:** ASCII-only identifiers.
- **Identifier rules:** ASCII-only; predicate names ending in `?` (e.g., `even?`) compile internally to `_q`.
- **Literal forms:** int, float, string (with `#{expr}` interpolation, single- and triple-quoted), bool, nil, vector/list `[...]`, hash/dict `{...}`, range `(1..10)`, complex, matrix.
- **Whitespace / comment conventions:** `#` line comments; Ruby-style `do…end` blocks delimited by `end` (no braces — the compiler rejects `{ }` blocks, so the grammar excludes them too).
- **Notable lexical quirks:** `!` is **not** an operator — use `not` (matches the reference lexer); `//` is Fortran-style integer division; `**` exponentiation; `#{}` interpolation works inside strings *and* heredoc bodies (`<<~DELIM … DELIM`, including `#{expr}` inside the body, handled by a custom scanner).

### 2. Morphology (`02`)

- **Keyword inventory:** `def`, `end`, `if`, `unless`, `when`, `case`, `begin`/`rescue`, `do`, `next`, `break`, `loop`, `record`, `puts`, `nil`, `true`, `false`.
- **Operator set and fixity:** `//` (integer division, infix), `**` (exponentiation, infix), `|>` (R-style pipe, infix), `+ - * / %`, `== != < > <= >=`, `? :` ternary (right-associative), `&.` (nil-safe access).
- **Literal types:** int, float, str, bool, nil, vector, hash, range, complex, matrix.
- **Modifiers / affixes:** keyword defaults (`def connect(host, port: 5432, ssl: true)`), `?` predicate suffix, `->` lambda, `.call` invocation.
- **Compound formation:** member access `cfg.dig("db", "host")`, hash destructuring `{name, role} = user`, function call `f(a, b)`, block `do |x| … end`.

### 3. Syntax (`03`)

- **Start symbol / top-level structure:** A program is a sequence of statements.
- **Phrase categories:** expression, statement, declaration, block (`do…end`), call, assignment.
- **Precedence & associativity:** ternary `? :` right-associative; `//`, `**`, `|>` infix; exact table to be transcribed into `grammar.js` `precedence()`.
- **Known ambiguities:** destructuring vs. comma list; command vs. parenthesized call; postfix control — all declared as GLR conflicts in the tree-sitter grammar because the language genuinely has them.
- **Expression vs statement distinction:** Implicit return — the last expression of a function/block returns. Blocks are visible `(statements)` nodes in the CST (not flattened), so body expressions stay distinct from signatures.

### 4. Semantics (`04`)

- **Evaluation strategy:** Eager, procedural; `.fk` compiles to Python and runs.
- **Type system:** Dynamic, with optional gradual annotations (`def area(r: Float) -> Float` since v1.19).
- **Scope & binding, shadowing:** Lexical scope.
- **Blocks as expressions?** Yes — implicit return of the last expression.
- **Side-effect tracking:** Procedural; side effects allowed and explicit (`puts`, IO stitches).
- **Memory model:** Garbage-collected via Python; complex numbers and matrices delegate to Python underneath.

### 5. Pragmatics (`05`)

- **Macro system and hygiene:** No macros in the Lisp/Rust sense. Metaprogramming is via **stitches** — local `.fk` files in `./stitches/` or `~/.frankie/stitches/`, resolved locally first, pinned by sha256 in `stitch.lock` (`stitch verify` / `stitch update`). Not a registry.
- **Embedded DSLs:** `frankiegame` (terminal game engine) and `frankiecanvas` (HTML5 canvas over WebSockets) share one API; SQL heredocs; Mustache templates (`frankietemplate`).
- **Idioms / register:** `do…end` blocks, `|>` pipe chain (`data |> mean |> puts`), predicate `?` names, `puts`, implicit return, single-file projects bundleable to one `.py`.
- **Metaprogramming story:** `frankiec bundle app.fk -o app.py` ships one self-contained Python file with the stdlib inlined — the sharpest pragmatic tool.
- **Community style conventions:** Zero-dependency (honored, not aspirational); `frankiec fmt` idempotent formatter; `frankiec check --strict` for CI.

## tree-sitter grammar status

| Item | Status | Notes |
|------|--------|-------|
| `grammar.js` drafted | ✅ | `github.com/trdunsworth/frankie_tree_sitter`; targets Frankie v1.22 |
| Parses sample corpus | ✅ | All 46 files in `examples/` parse with zero `ERROR`/`MISSING` nodes; 29 unit tests pass |
| Syntax-highlight queries | ✅ | `highlights.scm`, `indents.scm` |
| Structure queries (folds/locals) | ✅ | `locals.scm` (scopes, definitions, references), `textobjects.scm` |
| Test corpus (`test/corpus`) | ✅ | `tree-sitter test` passing; WASM build complete; VS Code extension complete |

Key design decisions (from `Frankie/Tree-sitter Grammar.md`):
- **Match the compiler, not the idea of the language.** Brace blocks `.each { … }` are excluded because the reference compiler rejects them — the compiler is the spec.
- **Custom scanner** (`src/scanner.c`) for interpolated strings and heredocs, splitting heredoc body lines at each `#{` so interpolation parses as an ordinary `(interpolation)` node.
- **GLR conflicts** declared for the statement-level ambiguities the language genuinely has.
- **Block bodies stay visible** as `(statements)` nodes, enabling `@function.inner`-style textobjects.

Known limitations (deliberate): no text object spanning more than one node; no `@class.inner` (`record` has no body), no `@call.inner`, no `@assignment.lhs`/`@rhs`, no full-span `@parameter.outer`, `!` is not an operator, ASCII-only identifiers.

## Strengths & weaknesses (conlang lens)

| Strengths | Weaknesses / friction |
|-----------|----------------------|
| Zero-dependency constraint honored, not aspirational — WebSockets, HTTP, SQLite, SMTP, template engine, game engine, LSP all hand-rolled on Python stdlib | GPL-3.0 constrains embedding |
| `frankiec bundle` — single `.py` deployment with no Frankie runtime required | Zero dependencies means you inherit and fix every CVE yourself |
| Disciplined freeze — v1.22 pinned for the book, bug fixes ship separately | Bus factor one: Blag is the language, compiler, docs, book, examples |
| tree-sitter grammar matches the reference compiler rather than an idealised syntax | `stitch` is not a package registry (fine for now, needs one for a real ecosystem) |
| `verify_book_snippets.py`: 190/205 book listings parse clean (92.7%) | The transplant is visible — `record` and `hash` overlap conceptually; `require` vs `import "x" as y` are two module mechanisms |

## Typology comparison snapshot

| Feature | Frankie | Comparison: Ruby | Comparison: Python |
|---------|---------|------------------|-------------------|
| Paradigm | Procedural | OO + procedural | Multi-paradigm |
| Typing | Dynamic (+ gradual annotations) | Dynamic | Dynamic (+ gradual) |
| Evaluation | Eager, compiles to Python | Eager (VM) | Eager (VM) |
| Syntax feel | Ruby blocks + Python dicts | Ruby | Python |
| Macros / metaprogramming | Stitches (local, sha256-pinned) | None | None |
| Zero dependencies | Yes | No | No |
| tree-sitter grammar | Complete, matches compiler | Yes | Yes |

See `[[08_Typology_and_Comparison]]` for the full table.

## Verdict

- **As a conlang:** Coherent but uneven — a deliberate, visible transplant of four donors; some combinations (record/hash, require/import) haven't settled, but the design is principled and the freeze is disciplined.
- **As a tool:** Fit for scripting, data work, and single-file deployment; `frankiec bundle` is a genuinely good idea for shipping without a runtime.
- **Grammar engineering:** Accurate — the tree-sitter model rejects what the compiler accepts and accepts what the compiler rejects; compiler-as-spec is the right call.

## Open questions

- Will `stitch` evolve into a package registry, or stay local-only?
- Do `record` and `hash` need to converge, or is the overlap intentional?
- Is one author + Claude as co-author sustainable long-term (bus factor one)?

---

**Source notes:** `[[Frankie Language]]`, `[[Tree-sitter Grammar]]`, `[[Frankie/README]]` (in `@Frankie/`).
**PL series:** `[[README]]` — return to the PLL index.
