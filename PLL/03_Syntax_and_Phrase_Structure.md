---
type: note
topic: PLL layer 3 — syntax and phrase structure of programming languages
date: 2026-12-11
status: active
tags:
  - pll
  - syntax
  - cfg
  - grammar
  - parse-tree
  - precedence
---

# 03. Syntax & Phrase Structure

> **Goal:** Define the grammar of a programming language — how tokens combine into well-formed phrases, statements, and programs — and document precedence, associativity, and ambiguity.

## Syntax as CFG

A programming language's syntax is a **context-free grammar (CFG)**:

- **Terminals** = tokens (from `01`/`02`)
- **Non-terminals** = phrasal categories: `expression`, `statement`, `declaration`, `program`
- **Production rules** = how a phrase rewrites into smaller phrases or terminals

| Linguistic concept | PL analogue |
|--------------------|-------------|
| Sentence | Program / source file |
| Clause | Statement or declaration |
| Noun phrase | Expression (evaluates to a value) |
| Verb phrase | Statement (performs an action) |
| Constituent | Any subtree of the parse tree |
| Constituency test | "Can this chunk be moved/replaced as a unit?" |
| Word order | Fixity: prefix (`-x`), infix (`x + y`), postfix (`x++`) |
| Ambiguity | `if a then if b then c else d` — which `if` does `else` bind to? |

## Constituents in a PL

Test: can you replace the chunk with a variable or move it without changing meaning?

```
let x = a + b * c;
          └─ expression (constituent) ──┘
```

`a + b * c` is a constituent because it can be bound to a name:

```
let tmp = a + b * c;
let x = tmp;
```

## Precedence & associativity

These resolve ambiguity without extra parentheses:

| Level | Operator | Associativity | Example |
|-------|----------|---------------|---------|
| 1 (highest) | `()`, `[]`, `.` | Left | `a.b[0]` |
| 2 | unary `-`, `!`, `&`, `*` | Right | `- -x` |
| 3 | `*`, `/`, `%` | Left | `a / b / c` = `(a / b) / c` |
| 4 | `+`, `-` | Left | `a - b - c` |
| 5 | comparison `<`, `==` | Left | |
| 6 | logical `&&`, `\|\|` | Left | |
| 7 (lowest) | assignment `=`, `+=` | Right | `a = b = c` = `a = (b = c)` |

## Ambiguity to watch for

- **Dangling else:** nested conditionals
- **Operator precedence:** `a + b * c` vs `(a + b) * c`
- **Prefix vs infix:** `a - b` (binary) vs `-x` (unary)
- **Statement vs expression:** does a block evaluate to a value?

## Example mini-grammar (BNF-ish)

```
program    → declaration*
declaration → fun-decl | var-decl | statement
fun-decl    → "fn" IDENT "(" parameters? ")" block
var-decl    → "let" IDENT ("=" expression)? ";"
statement    → expr-stmt | print-stmt | block | if-stmt | ...
expr-stmt   → expression ";"
block       → "{" declaration* "}"
expression  → equality
equality    → comparison (("==" | "!=") comparison)*
comparison  → addition (("<" | ">" | "<=" | ">=") addition)*
addition    → multiplication (("+" | "-") multiplication)*
multiplication → unary (("*" | "/") unary)*
unary       → ("!" | "-") unary | primary
primary     → NUMBER | STRING | "true" | "false" | IDENT | "(" expression ")"
```

## tree-sitter connection

This BNF is essentially what you encode in `grammar.js` — see `[[07_Tree_Sitter_Grammar]]`. tree-sitter produces a **concrete syntax tree (CST)** where every token and rule becomes a node; the linguistic parse tree is a labeled tree of constituents over that CST.

---

**Decisions to log**

| Decision | Status | Chosen option | Notes |
|----------|--------|---------------|-------|
| Start symbol | ⬜ | `program` / `source_file` | |
| Phrase categories | ⬜ | expr, stmt, decl, block | |
| Precedence table | ⬜ | See above | Map to `precedence()` in grammar.js |
| Associativity | ⬜ | left/right per level | |
| Ambiguity resolution | ⬜ | precedence + grammar structure | dangling else, etc. |

**Next:** `[[04_Semantics]]` — what the phrases mean.
**Related:** `Languages/Conlangs/06_Syntax_and_Word_Order.md` — conlang equivalent.
