---
type: index
topic: PLL — Linguistics of Programming Languages
date: 2026-12-11
status: active
tags:
  - moc
  - pll
  - programming-languages
  - linguistics
  - conlangs
  - tree-sitter
---

# @PLL — Linguistics of Programming Languages

> **Purpose:** Treat programming languages as constructed languages (conlangs) and analyze them across the classic linguistic levels — phonology/orthography, morphology, syntax, semantics, and pragmatics — while building and iterating a tree-sitter grammar for the language under review.

## Core idea

A programming language is a conlang: it has a designed phonology (character set), morphology (tokens and keywords), syntax (grammar), semantics (meaning), and pragmatics (idioms, macros, DSLs). The difference is that its "speakers" are compilers, interpreters, and developers, and its "conversation" is execution.

## Folder structure

```
PLL/
├── README.md                      # This file — map of the series
├── 00_Overview_and_Roadmap.md     # Project goals, PL-as-conlang framing, phases
├── 01_Lexical_and_Phonological_Layer.md   # Characters, tokens, lexer as phonology
├── 02_Morphology.md               # Keywords, operators, identifiers, affixation
├── 03_Syntax_and_Phrase_Structure.md  # CFG, constituents, precedence, ambiguity
├── 04_Semantics.md                # Denotational, operational, axiomatic meaning
├── 05_Pragmatics.md               # Macros, DSLs, idioms, context, register
├── 06_Language_Review_[LANGUAGE_NAME].md  # Review of the PL under study (template)
├── 07_Tree_Sitter_Grammar.md      # Tree-sitter: grammar.js, CST, queries, CLI
├── 08_Typology_and_Comparison.md  # Cross-language feature comparison
├── 09_Reference_Grammar.md        # Concise living reference of the reviewed PL
└── 10_Practice_Exercises.md       # Drills: tokenize, parse, query, compare
```

## Suggested workflow

1. Read `[[00_Overview_and_Roadmap]]` to set your framing and milestones.
2. Work through `01`–`05` in order — each linguistic layer builds on the previous.
3. Use `[[07_Tree_Sitter_Grammar]]` while you write/iterate your `grammar.js`; treat the grammar as a formal, testable model of the language's syntax.
4. Duplicate `[[06_Language_Review_[LANGUAGE_NAME]]]` and fill it in as your review of the language under study.
5. Use `[[08_Typology_and_Comparison]]` to benchmark features against other PLs.
6. Keep `[[09_Reference_Grammar]]` as your living style guide; complete `[[10_Practice_Exercises]]` to test consistency.

## Vault cross-links

- `Languages/Conlangs/README.md` — the conlang design series this series is modeled on
- `Languages/Conlangs/00_Overview_and_Roadmap.md` — conlang phases, for structural comparison
- `Rust/cheatsheets/Parser_Cheatsheet.md` — parser-engine decision table (nom/chumsky/pest/lalrpop/tree-sitter)
- `Frankie/Frankie Language.md` — Frankie source material (syntax, four donors, toolchain, assessment)
- `Frankie/Tree-sitter Grammar.md` — Frankie's tree-sitter grammar (status, design decisions, queries)
- `PLL/06_Language_Review_Frankie.md` — **worked example**: this same template, populated for Frankie

---

**Status:** Folder created 2026-12-11. Notes `00`–`10` below; `06_Language_Review_Frankie.md` is the populated review example — duplicate it for your own language (replace `Frankie` with `[LANGUAGE_NAME]`).
