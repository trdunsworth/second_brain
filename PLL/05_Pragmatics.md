---
type: note
topic: PLL layer 5 — pragmatics of programming languages
date: 2026-12-11
status: active
tags:
  - pll
  - pragmatics
  - macros
  - dsl
  - idioms
  - metaprogramming
---

# 05. Pragmatics

> **Goal:** Document how context changes meaning in a programming language — macros, DSLs, metaprogramming, idioms, register, and style.

## Pragmatics in a PL

Pragmatics studies language *in use*: how context, speaker intent, and situation shape meaning. For a PL, "in use" means:

| Pragmatic phenomenon | PL analogue |
|----------------------|-------------|
| Context-dependence | Macros that expand differently by scope; reader conditionals |
| Register / style | Idiomatic vs. non-idiomatic code; "Pythonic", "Rustacean" style |
| Speech acts | Macros that generate code (`quote!`, `macro_rules!`, templates) |
| Polysemy | Same operator, different meaning by context (`+`: int add, float add, string concat) |
| Ellipsis | Omitted types, inferred arguments, `..` struct update, `_` wildcard |
| Conversational implicature | What code *implies* beyond what it states (idioms, conventions) |

## Macros and metaprogramming

Macros are the clearest pragmatic device: programs that write programs, where meaning depends on *when* and *where* expansion happens.

| Form | Example | Pragmatic character |
|------|---------|---------------------|
| Textual substitution | C preprocessor `#define` | Pre-compositional; operates on raw text |
| Syntactic macros | Rust `macro_rules!`, `quote!` | Operates on token trees; hygiene matters |
| Reader macros | Common Lisp `#(...)`, `'` | Runs at read time; changes the reader itself |
| Template metaprogramming | C++ templates, Zig comptime | Computation in the type/phase system |
| Staged compilation | `eval`, `reflect`, `quote`/`unquote` | Code as data at runtime |

## DSLs and embedded languages

A DSL is a sub-language within the host — a conlang-within-a-conlang:

- **External DSL:** separate syntax, separate parser (SQL, regex, GraphQL)
- **Internal/embedded DSL:** host-language constructs that look like a mini-language (builder patterns, parser combinators, HTML-in-JSX)
- **Language workbenches:** tree-sitter grammars, language servers — your `[[07_Tree_Sitter_Grammar]]` work is literally building a pragmatic interface

## Idioms & register

Every PL community develops a register — preferred ways of saying things:

- Rust: `match` on `Option`/`Result`, iterators over loops, `?` propagation
- Python: list comprehensions, `with` context managers, duck typing
- Clojure: `thread-first` macros `->`, data as maps, REPL-driven

Document the idioms of your reviewed language — they are its "dialect."

## Questions for your reviewed language

- Does it have macros? What kind (textual, syntactic, reader, staged)?
- Is macro expansion hygienic (identifiers don't accidentally capture)?
- Are there embedded DSLs (regex literals, SQL, HTML, builder patterns)?
- What are the community idioms — the "register" of good style?
- Are there context-dependent forms (operator overloading by type, implicit conversions)?
- How does metaprogramming interact with types and scope?

---

**Decisions to log**

| Decision | Status | Chosen option | Notes |
|----------|--------|---------------|-------|
| Macro system | ⬜ | none / textual / syntactic / staged | |
| Hygiene | ⬜ | | If syntactic macros |
| DSLs present | ⬜ | | External and/or embedded |
| Idioms documented | ⬜ | | See community style guides |

**Next:** `[[06_Language_Review_[LANGUAGE_NAME]]]` — apply all five layers to your language under review.
**Related:** `07_Tree_Sitter_Grammar` — tree-sitter queries are a pragmatic tool for navigating structure.
