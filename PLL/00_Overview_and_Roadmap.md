---
type: note
topic: PLL overview and roadmap — programming languages as conlangs
date: 2026-12-11
status: active
tags:
  - pll
  - overview
  - roadmap
  - conlangs
---

# 00. Overview & Roadmap — PL as Conlang

> **Goal:** Analyze one programming language through the lens of linguistics, and build a tree-sitter grammar for it as a formal, testable model of its syntax.

## The framing

| Linguistic level | Programming-language analogue | PLL note |
|------------------|-------------------------------|----------|
| Phonology / Orthography | Character set, encoding, whitespace, comments, tokenization | `01_Lexical_and_Phonological_Layer` |
| Morphology | Keywords, operators, literals, identifiers, affixes (`mut`, `async`, `const`) | `02_Morphology` |
| Syntax | Grammar, phrase structure, precedence, associativity, parse tree | `03_Syntax_and_Phrase_Structure` |
| Semantics | Evaluation rules, type system, scope, binding, meaning of programs | `04_Semantics` |
| Pragmatics | Idioms, macros, DSLs, metaprogramming, register, style | `05_Pragmatics` |

## Project phases

| Phase | File | Focus | Status |
|-------|------|-------|--------|
| 1 | `00_Overview_and_Roadmap.md` | Framing, goals, milestones | ✅ |
| 2 | `01_Lexical_and_Phonological_Layer.md` | Characters, tokens, lexer, whitespace | ⬜ |
| 3 | `02_Morphology.md` | Keywords, operators, literals, affixation | ⬜ |
| 4 | `03_Syntax_and_Phrase_Structure.md` | CFG, constituents, precedence, ambiguity | ⬜ |
| 5 | `04_Semantics.md` | Evaluation, types, scope, binding | ⬜ |
| 6 | `05_Pragmatics.md` | Idioms, macros, DSLs, register | ⬜ |
| 7 | `06_Language_Review_[LANGUAGE_NAME].md` | Review of the PL under study | ⬜ |
| 8 | `07_Tree_Sitter_Grammar.md` | Write/iterate `grammar.js`, CST, queries | ⬜ |
| 9 | `08_Typology_and_Comparison.md` | Cross-language feature comparison | ⬜ |
| 10 | `09_Reference_Grammar.md` | Living concise reference | ⬜ |
| 11 | `10_Practice_Exercises.md` | Tokenize/parse/query drills | ⬜ |

## Design decisions log

| Decision | Status | Chosen option | Rationale |
|----------|--------|---------------|-----------|
| Language under review | ⬜ | `[LANGUAGE_NAME]` | Your pick — fill in |
| Primary analysis lens | ⬜ | PL as conlang | Structural comparison to natural/conlangs |
| Formal syntax model | ⬜ | tree-sitter grammar (`grammar.js`) | Incremental, queryable, IDE-integrated |
| Review output | ⬜ | `06_*` review + `09_*` reference | Structured + living doc |

## Linguistic levels quick reference

- **Phonology:** What characters exist, how they combine, what's ignored (whitespace/comments).
- **Morphology:** The smallest meaningful units — keywords, operators, literals, identifiers — and how they combine into larger tokens.
- **Syntax:** How tokens combine into phrases, statements, and programs; what counts as well-formed.
- **Semantics:** What a well-formed program *means* and *does* when executed.
- **Pragmatics:** How context changes meaning — macros, reader conditionals, DSLs, idiomatic style.

## Milestones

- [ ] Language under review identified (replace `[LANGUAGE_NAME]`)
- [ ] Lexical inventory documented (`01`)
- [ ] Morphological inventory documented (`02`)
- [ ] CFG drafted for reviewed language (`03`)
- [ ] tree-sitter `grammar.js` parses a sample corpus (`07`)
- [ ] tree-sitter queries written for highlighting/structure (`07`)
- [ ] Review draft completed (`06`)
- [ ] Reference grammar completed (`09`)
- [ ] Cross-language typology table populated (`08`)

---

**Related:** `Languages/Conlangs/00_Overview_and_Roadmap.md` — this series mirrors that conlang roadmap, with PL layers substituted for natural-language layers.
