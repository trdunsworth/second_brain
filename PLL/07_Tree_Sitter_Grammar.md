---
type: note
topic: tree-sitter grammar engineering for the reviewed PL
date: 2026-12-11
status: active
tags:
  - pll
  - tree-sitter
  - grammar
  - parser
  - cst
  - queries
---

# 07. Tree-Sitter Grammar

> **Goal:** Build a tree-sitter grammar (`grammar.js`) for [LANGUAGE_NAME] that formalizes the syntax documented in `03`, then use tree-sitter queries to treat the concrete syntax tree as a linguistically analyzable structure.

## What tree-sitter is

tree-sitter is an **incremental parser** that builds a **concrete syntax tree (CST)** — every token and grammar rule becomes a node. Unlike a traditional parser that throws tokens away, tree-sitter keeps them, re-parses on edits, and exposes the tree via queries.

| Linguistic concept | tree-sitter analogue |
|--------------------|----------------------|
| Terminals (tokens) | `token()` / literal strings / regex in `grammar.js` |
| Non-terminals (phrases) | Grammar rules named in `module.exports.grammar` |
| Parse tree / CST | The tree produced by `parser.parse()` — named + anonymous nodes |
| Constituent | A named node and its descendants |
| Rewrite / transformation | Tree-sitter queries + edits |
| Grammar formalism | PEG-like with precedence, associativity, aliases |

## Anatomy of `grammar.js`

```js
module.exports = grammar({
  name: '[language_name]',

  extras: $ => [                    // ignorable "prosody" — skipped by syntax
    /[\s\t\r\n]+/,                  // whitespace
    $.comment                       // comments
  ],

  word: $ => $.identifier,          // a word-level token

  // ----- lexical rules (terminals) -----
  identifier: $ => /[a-zA-Z_][a-zA-Z0-9_]*/,
  number:   $ => /\d+(\.\d+)?/,
  string:   $ => /"(?:[^"\\]|\\.)*"/,
  comment:  $ => token(seq('//', /[^\n]*/)),

  // ----- phrase rules (non-terminals) -----
  program: $ => repeat($.statement),

  statement: $ => choice(
    $.var_decl,
    $.expression_statement,
    $.block,
    $.if_statement
  ),

  var_decl: $ => seq(
    'let', field('name', $.identifier), '=',
    field('value', $.expression), ';'
  ),

  expression_statement: $ => seq(
    field('expression', $.expression), ';'
  ),

  block: $ => seq(
    '{', repeat($.statement), '}'
  ),

  if_statement: $ => seq(
    'if', '(', field('condition', $.expression), ')',
    field('consequence', $.statement),
    optional(seq('else', field('alternative', $.statement)))
  ),

  expression: $ => choice(
    $.identifier,
    $.number,
    $.string,
    $.binary_expression,
    $.parenthesized_expression
  ),

  binary_expression: $ => prec.left(1, seq(
    field('left', $.expression),
    field('operator', choice('+', '-', '*', '/')),
    field('right', $.expression)
  )),

  parenthesized_expression: $ => seq('(', $.expression, ')'),

  // ----- precedence table (ambiguity resolution) -----
  precedence: $ => ({
    // higher binds tighter
  })
});
```

## Key grammar.js primitives

| Primitive | Linguistic role |
|-----------|-----------------|
| `$ => choice(a, b, c)` | Alternative productions `A → B \| C` |
| `$ => seq(a, b, c)` | Concatenation `A → B C` |
| `$ => repeat(x)` | Kleene star `A → x*` |
| `$ => optional(x)` | `A → x?` |
| `$.rule` | Reference to another non-terminal |
| `'literal'` | Terminal token (keyword/operator/punct) |
| `/regex/` | Lexical terminal |
| `field('name', rule)` | Label a child node (queryable by field name) |
| `alias(rule, 'name')` | Rename a node in the tree |
| `prec(n, rule)` / `prec.left(n, rule)` / `prec.right(n, rule)` | Precedence & associativity |
| `token(...)` | Force a sequence to be a single lexical token |

## tree-sitter ↔ linguistics mapping

| tree-sitter term | Linguistic term | What it means here |
|------------------|-----------------|--------------------|
| Named node | Non-terminal / phrasal category | `expression`, `statement`, `block` |
| Anonymous node | Terminal / token | `'if'`, `'('`, `'+'` |
| `extras` | Prosody / ignorable | Whitespace, comments |
| `field(...)` | Grammatical relation | `subject`, `verb`, `object` analogies |
| `alias(...)` | Reanalysis / re-categorization | Treat an `if` as a `conditional_expression` |
| `precedence` | Disambiguation convention | Resolves attachment ambiguity |
| CST | Concrete syntax tree | Full token-level tree |
| AST (derived) | Abstract syntax tree | Pruned CST — keep semantics, drop punct |

## Queries (the pragmatic layer)

tree-sitter queries use S-expression syntax to match nodes — like a linguist's tree-search over the CST.

**Syntax highlighting (`queries/highlights.scm`):**
```scheme
; Keywords
(keyword) @keyword

; Functions
(function_name) @function

; Types
(type_identifier) @type

; Operators
(operator) @operator
```

**Structure / locals (`queries/locals.scm`):**
```scheme
(var_decl
  name: (identifier) @local.definition.var)
```

**Scope / references:**
```scheme
[(identifier) @local.reference
  (#not-match? @local.reference "^_")]
```

**Folds (`queries/folds.scm`):**
```scheme
[(block) @fold]
[(comment) @fold]
```

## CLI workflow

```bash
# Generate the parser (one-time)
tree-sitter generate

# Parse a file and inspect the CST
tree-sitter parse src/example.[ext]

# Run the test corpus
tree-sitter test

# Highlight output
tree-sitter highlight src/example.[ext] queries/highlights.scm
```

Suggested test corpus location: `test/corpus/valid/*.[ext]` (should parse) and `test/corpus/invalid/*.[ext]` (should produce errors).

## Milestones for [LANGUAGE_NAME]

- [ ] `grammar.js` drafted from `03_Syntax_and_Phrase_Structure` precedence table
- [ ] `tree-sitter generate` succeeds
- [ ] Sample corpus parses without errors (`tree-sitter test`)
- [ ] `queries/highlights.scm` covers keywords, types, functions, operators
- [ ] `queries/locals.scm` captures variable definitions/references
- [ ] Grammar matches documented syntax decisions in `03` and `06`

## Notes / decisions log

| Decision | Status | Chosen option | Notes |
|----------|--------|---------------|-------|
| Grammar file | ⬜ | `grammar.js` | |
| Node naming convention | ⬜ | snake_case names | |
| Extras (whitespace/comments) | ⬜ | | See `01` |
| Precedence levels | ⬜ | | From `03` |
| Fields for queryability | ⬜ | `left`, `right`, `name`, `value` | |
| Highlight query scope | ⬜ | | |

---

**Apply to:** `[[06_Language_Review_[LANGUAGE_NAME]]]` — record grammar status there.
**Next:** `[[08_Typology_and_Comparison]]` — compare [LANGUAGE_NAME] against other PLs.
**Parser-engine context:** `Rust/cheatsheets/Parser_Cheatsheet.md` — tree-sitter vs nom/chumsky/pest/lalrpop.
