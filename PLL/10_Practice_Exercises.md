---
type: note
topic: PLL practice exercises — drills for the reviewed language
date: 2026-12-11
status: active
tags:
  - pll
  - exercises
  - drills
---

# 10. Practice Exercises

> **Goal:** Test your analysis of [LANGUAGE_NAME] by tokenizing, parsing, querying, and comparing. Work through these after drafting `01`–`09`.

## Exercise 1 — Lexical inventory

Take a 20-line sample of [LANGUAGE_NAME] source and:

1. List every distinct token (keyword, operator, literal, identifier).
2. Mark which tokens are "function words" (closed class) vs "content words" (open class).
3. Note any characters the lexer ignores (whitespace, comments).
4. Flag any token whose meaning depends on context.

**Deliverable:** a token inventory table for your sample.

## Exercise 2 — Morphological analysis

From the same sample:

1. Find every compound expression (member access, call, indexing).
2. Find every affix/modifier (`mut`, `pub`, `async`, `?`, attribute).
3. Identify any derivation: one construct that creates another (e.g., a macro generating a function).
4. Classify each identifier as variable, function, type, or module.

**Deliverable:** morphological breakdown + one derivation example.

## Exercise 3 — Constituency test

Pick one expression statement from the sample and:

1. Draw its phrase-structure tree (expression → operator → operands).
2. Apply the constituency test: can the chunk be bound to a name or moved?
3. Note any ambiguity (precedence, dangling else, prefix/infix).
4. Map each phrase to its tree-sitter node name from `grammar.js`.

**Deliverable:** a labeled tree + ambiguity notes.

## Exercise 4 — Semantic trace

Pick one small program (5–10 lines):

1. Trace evaluation order (eager? call-by-value?).
2. State the type of every expression.
3. Show scope: where each identifier is bound and visible.
4. List side effects (I/O, mutation, exceptions).
5. Say whether each block returns a value.

**Deliverable:** a line-by-line semantic trace.

## Exercise 5 — Pragmatics & idioms

1. Find three idioms in community code for [LANGUAGE_NAME] and translate them into plain English.
2. If the language has macros, show one macro definition and one expansion; say whether expansion is hygienic.
3. Name one embedded DSL and one external DSL the language uses.
4. State the community "register" in one sentence (e.g., "prefer `match` over `if` chains").

**Deliverable:** idioms + macro/DSL notes.

## Exercise 6 — tree-sitter lab

Using your `[[07_Tree_Sitter_Grammar]]`:

1. Write a test corpus of 3 valid and 2 invalid [LANGUAGE_NAME] snippets.
2. Run `tree-sitter test` and fix grammar errors until all valid snippets parse.
3. Write one highlight query and one structure (locals) query.
4. Query the CST of your Exercise 3 sample: list all `expression` nodes and their text.
5. Record any mismatch between `grammar.js` and your `03` syntax decisions.

**Deliverable:** passing `tree-sitter test`, queries, query output.

## Exercise 7 — Typology comparison

Fill one row of `[[08_Typology_and_Comparison]]` for [LANGUAGE_NAME] and two comparison languages, then write one insight (e.g., "X is more like Y than Z on feature F").

**Deliverable:** table row + one insight.

---

**Completion:** when all seven exercises are done, your `[[06_Language_Review_[LANGUAGE_NAME]]]` and `[[09_Reference_Grammar]]` should be nearly complete.
