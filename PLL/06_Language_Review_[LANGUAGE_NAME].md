---
type: note
topic: Language review template — programming language under study
date: 2026-12-11
status: template
tags:
  - pll
  - review
  - template
  - language-review
---

# 06. Language Review — [LANGUAGE_NAME]

> **Template:** Duplicate this file (e.g., `06_Language_Review_Lua.md`), replace `[LANGUAGE_NAME]` with your language, and fill in each section using your notes from `01`–`05`. This is your structured review of the language as a conlang.

## Identity

| Field | Value |
|-------|-------|
| Language | [LANGUAGE_NAME] |
| Version reviewed | |
| Paradigm(s) | |
| Typing | static / dynamic; strong / weak; nominal / structural |
| Evaluation | eager / lazy; call-by-value / ... |
| Scope | lexical / dynamic |
| Memory | GC / ownership / manual / refcount |
| Main implementation | |
| Homepage / spec | |
| tree-sitter grammar | `[[07_Tree_Sitter_Grammar]]` status |

## One-line conlang pitch

> [LANGUAGE_NAME] is a [paradigm] language designed for [domain], with [distinguishing feature] and [second feature]. Its syntax feels like [comparison], and its semantics prioritize [value].

## Layer-by-layer review

### 1. Lexical & phonological (`01`)

- Character set / encoding:
- Identifier rules:
- Literal forms:
- Whitespace / comment conventions:
- Notable lexical quirks:

### 2. Morphology (`02`)

- Keyword inventory:
- Operator set and fixity:
- Literal types:
- Modifiers / affixes (`mut`, `pub`, `async`, `?`, attributes):
- Compound formation (member access, calls, indexing):

### 3. Syntax (`03`)

- Start symbol / top-level structure:
- Phrase categories (expr, stmt, decl, block):
- Precedence & associativity table:
- Known ambiguities (dangling else, etc.):
- Expression vs statement distinction:

### 4. Semantics (`04`)

- Evaluation strategy:
- Type system:
- Scope & binding, shadowing:
- Blocks as expressions?
- Side-effect tracking:
- Memory model:

### 5. Pragmatics (`05`)

- Macro system and hygiene:
- Embedded DSLs:
- Idioms / register:
- Metaprogramming story:
- Community style conventions:

## tree-sitter grammar status

| Item | Status | Notes |
|------|--------|-------|
| `grammar.js` drafted | ⬜ | See `[[07_Tree_Sitter_Grammar]]` |
| Parses sample corpus | ⬜ | |
| Syntax-highlight queries | ⬜ | |
| Structure queries (folds/locals) | ⬜ | |
| Test corpus (`test/corpus`) | ⬜ | `tree-sitter test` passing |

## Strengths & weaknesses (conlang lens)

| Strengths | Weaknesses / friction |
|-----------|----------------------|
| | |
| | |
| | |

## Typology comparison snapshot

| Feature | [LANGUAGE_NAME] | Comparison language A | Comparison language B |
|---------|-----------------|-----------------------|-----------------------|
| Paradigm | | | |
| Typing | | | |
| Evaluation | | | |
| Syntax feel | | | |
| Macros | | | |

See `[[08_Typology_and_Comparison]]` for the full table.

## Verdict

- **As a conlang:** [coherent / uneven / innovative / derivative] — notes:
- **As a tool:** [fit for domain] — notes:
- **Grammar engineering:** tree-sitter model is [accurate / needs work on X] — notes:

## Open questions

- |
- |

---

**Duplicate me:** copy this file, rename `[LANGUAGE_NAME]` → the real language, and work through `01`–`07` to fill it in. Link back from `[[README]]` when done.
