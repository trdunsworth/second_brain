---
type: note
topic: PLL layer 2 — morphology of programming languages
date: 2026-12-11
status: active
tags:
  - pll
  - morphology
  - keywords
  - operators
  - identifiers
  - affixes
---

# 02. Morphology

> **Goal:** Document the "word system" of a programming language — its minimal meaningful units (keywords, operators, literals, identifiers) and how they combine, including affix-like modifiers.

## Morphology in a PL

If tokens are the "words" of a language, morphology describes:

- **Root morphemes:** identifiers (`x`, `fetch_data`), literals (`42`, `"hi"`) — the content words
- **Function morphemes:** keywords (`let`, `if`, `return`), operators (`+`, `->`, `::`), punctuation (`{`, `;`, `,`) — the grammatical glue
- **Affixation:** modifiers that attach to a base and change its meaning or behavior:
  - Prefix-like: `async fn`, `mut x`, `pub fn`, `unsafe { }`, `const N`
  - Suffix-like: `i++`, `x?` (Rust), `x!` (macro invocation), `T[]`, `&T`
  - Circumfix-like: `#[attr]`, `` `...` ``, `$( ... )` macro wrappers
- **Compounding:** combining units into larger lexical items:
  - Member access: `a.b`, `a->b`
  - Function call: `f(x, y)`
  - Type constructors: `Vec<T>`, `Option<String>`, `Result<T, E>`

## Inflection vs. derivation

| | Natural language | PL analogue |
|---|------------------|-------------|
| **Inflection** (same word, different form) | `walk` → `walked`, `cat` → `cats` | `let x` vs `const x` (mutability), `i++` vs `i += 1`, `T` vs `&T` vs `&mut T` (reference mode) |
| **Derivation** (new word/new category) | `teach` → `teacher` | `fn` → `closure` (`|x| x + 1`), `struct` → `enum variant`, macro → generated code |

## Example morphology inventory (mini language)

| Category | Examples | Function |
|----------|----------|----------|
| Keywords (closed class) | `let`, `fn`, `if`, `else`, `return`, `match` | Grammatical markers |
| Operators | `+`, `-`, `*`, `/`, `==`, `!`, `->`, `::`, `.` | Predicates, combinators, access |
| Literals (open class) | `42`, `3.14`, `"str"`, `true`, `null` | Constants |
| Identifiers (open class) | `x`, `fetch_user`, `_tmp` | Names/variables |
| Affixes/modifiers | `mut`, `pub`, `async`, `unsafe`, `?` | Derivation/inflection of meaning |

## Decisions to log

| Decision | Status | Chosen option | Notes |
|----------|--------|---------------|-------|
| Keyword list | ⬜ | | Closed class; is it extensible? |
| Operator set + fixity | ⬜ | | Prefix, infix, postfix, mixfix |
| Identifier rules | ⬜ | | See `01`; can keywords be identifiers? |
| Literal types | ⬜ | | int, float, str, bool, char, null/unit |
| Modifier/affix inventory | ⬜ | | `mut`, `pub`, `async`, etc. |
| Compound formation rules | ⬜ | | `.` access, `[]` indexing, `()` call |

## Questions for your reviewed language

- What are the closed-class function words (keywords)? Any planned additions?
- What operators exist, and what is their fixity (prefix/infix/postfix)?
- What derivational affixes does it have (`mut`, `async`, `unsafe`, `?`, attributes)?
- How are compound expressions formed (member access, calls, indexing)?

---

**Next:** `[[03_Syntax_and_Phrase_Structure]]` — how tokens combine into phrases.
**Related:** `Languages/Conlangs/03_Morphology_Nouns_and_Adjectives.md` — conlang equivalent.
