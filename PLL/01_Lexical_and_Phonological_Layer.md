---
type: note
topic: PLL layer 1 — lexical/phonological layer of programming languages
date: 2026-12-11
status: active
tags:
  - pll
  - phonology
  - orthography
  - lexer
  - tokens
---

# 01. Lexical & Phonological Layer

> **Goal:** Document the "sound system" of a programming language — its character set, encoding, whitespace/comment conventions, and how the lexer turns characters into tokens.

## Phonology as character inventory

In a conlang, phonology answers: what sounds exist, and how do they combine into syllables? In a PL, the analogue is:

| Linguistic question | PL analogue |
|---------------------|-------------|
| Phoneme inventory | Character set + encoding (ASCII, UTF-8, Unicode identifiers) |
| Syllable structure | Valid token shapes (identifier rules, numeric literal formats) |
| Phonotactics | Lexical grammar: which character sequences form legal tokens |
| Allophones | Case folding, normalization, escape sequences (`\n`, `\uXXXX`) |
| Prosody | Whitespace, indentation, comments, line breaks — structure carriers with no lexical meaning |

## The lexer as phonological analysis

The lexer (tokenizer) performs the same job as a phonological parser: it segments a stream of characters into minimal meaningful units — tokens. A token is the PL equivalent of a **word** or **morpheme**.

Typical token classes:

- **Keywords** — `if`, `fn`, `let`, `return`, `match` (function words / closed class)
- **Identifiers** — `x`, `fetch_data`, `_tmp` (open class, content words)
- **Literals** — `42`, `3.14`, `"hello"`, `true`, `null` (content words)
- **Operators / punctuation** — `+`, `->`, `::`, `{`, `;`, `=>` (function words / grammatical markers)
- **Comments / whitespace** — prosody; ignored by syntax but meaningful to humans

## Example: miniature language lexer

For a tiny expression language `calc`:

```
alphabet:    [a-zA-Z_][a-zA-Z0-9_]*   identifiers
digits:      [0-9]+                    integer literals
operator:    [\+\-\*\/\%=]             binary operators
punct:       [\(\)\,]                  parentheses, comma
keyword:     let | fn | return         reserved words
whitespace:  [ \t\r\n]+                skipped (prosody)
comment:     //[^\n]*                   skipped (prosody)
```

Sample source → token stream:

```
let x = 42 + y;
```

```
[KEYWORD let] [ID x] [OP =] [INT 42] [OP +] [ID y] [PUNCT ;]
```

## Orthography decisions to log

| Decision | Status | Chosen option | Notes |
|----------|--------|---------------|-------|
| Character encoding | ⬜ | UTF-8 | Affects identifier character classes |
| Identifier regex | ⬜ | `[a-zA-Z_][a-zA-Z0-9_]*` | Unicode ID_Start/ID_Continue? |
| Case sensitivity | ⬜ | Case-sensitive | Affects keyword/identifier matching |
| Numeric literal forms | ⬜ | int, float, hex, exp | `42`, `3.14`, `0x2A`, `1e5` |
| String escapes | ⬜ | `\n`, `\t`, `\\`, `\"`, `\uXXXX` | |
| Comment syntax | ⬜ | `//` line, `/* */` block | Nested? |
| Significant whitespace | ⬜ | No (free-form) | Or Python-style indentation |

## Questions for your reviewed language

- What is the character repertoire? Any non-ASCII identifiers or operators?
- What does the lexer treat as "ignorable prosody" (whitespace, comments)?
- Are there context-sensitive lexical rules (e.g., `/` as division vs. regex literal)?
- How are literals lexed — especially strings with interpolation?

---

**Next:** `[[02_Morphology]]` — how tokens combine into words (keywords, operators, affixes).
**Related:** `Languages/Conlangs/01_Phonology_and_Phonotactics.md` — conlang equivalent.
