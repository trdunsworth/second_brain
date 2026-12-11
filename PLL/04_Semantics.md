---
type: note
topic: PLL layer 4 — semantics of programming languages
date: 2026-12-11
status: active
tags:
  - pll
  - semantics
  - denotational
  - operational
  - axiomatic
  - types
---

# 04. Semantics

> **Goal:** Pin down what a well-formed program *means* and *does* — evaluation rules, type system, scope, binding — and document it as the "meaning system" of the conlang.

## Semantics as meaning

If syntax answers "is this well-formed?", semantics answers "what does it do?" Three classical approaches, all useful for reviewing a PL:

| Approach | Question it answers | PLL use |
|----------|---------------------|---------|
| **Denotational** | What mathematical object denotes each phrase? | Model the language precisely (e.g., expression → value, state → state) |
| **Operational** | How does an abstract machine step through it? | Implement an interpreter or tree-walker; matches tree-sitter CST traversal |
| **Axiomatic** | What properties are true before/after each construct? | Prove correctness; useful for `assert`/contract reasoning |

## Core semantic dimensions to document

| Dimension | What to record | Example |
|-----------|----------------|---------|
| Evaluation strategy | Eager vs lazy; call-by-value vs call-by-reference | `f(x)` evaluates `x` before call |
| Type system | Static vs dynamic; strong vs weak; nominal vs structural | `let x: i32 = 5` |
| Scope & binding | Lexical vs dynamic; shadowing; closures | `{ let x = 1; { let x = 2; x } }` → `2` |
| Memory model | Stack vs heap; ownership; GC; lifetimes | Rust ownership, C manual, Java GC |
| Side effects | Pure vs impure; I/O, mutation, exceptions | `println!`, `Result` |
| Units of meaning | Expression vs statement; does a block return a value? | Rust blocks are expressions |

## Expression vs statement

This is a key morphological/semantic boundary:

- **Expression:** has a value and a type; can appear where a value is expected (`x + 1`, `if a { 1 } else { 2 }` in Rust)
- **Statement:** performs an action; no value (`let x = 1;`, `return;`)

Some languages blur this (everything is an expression); others keep them separate. Note which your reviewed language does — it shapes idioms (`05`).

## Type system as morphology of meaning

Types are the "declension" of values — they determine what operations combine with what:

| Dimension | Options |
|-----------|---------|
| Checking time | Static (compile-time) vs dynamic (runtime) |
| Strength | Strong (no implicit coercion) vs weak |
| Discipline | Nominal (by name) vs structural (by shape) |
| Inference | Full, local, or none |
| Algebraic data types | Enums, structs, tuples, option/result |

## Scope & binding

- **Lexical scope:** binding resolved by source location (most PLs)
- **Dynamic scope:** binding resolved by call stack (rare; some Lisps, shells)
- **Shadowing:** inner binding hides outer (`let x = ...; let x = ...`)
- **Closures:** functions capturing their environment

## Questions for your reviewed language

- Is evaluation eager or lazy? Call-by-value?
- Static or dynamic types? Strong or weak? Nominal or structural?
- What is the scope rule? Is there shadowing? Closures?
- Are blocks expressions (do they return a value)?
- What side effects exist, and how are they tracked (exceptions, Result, IO monad)?
- Memory model: GC, ownership, manual, reference counting?

---

**Decisions to log**

| Decision | Status | Chosen option | Notes |
|----------|--------|---------------|-------|
| Evaluation strategy | ⬜ | | |
| Type discipline | ⬜ | static/dynamic, strong/weak | |
| Scope | ⬜ | lexical/dynamic, shadowing? | |
| Expression vs statement | ⬜ | unified or split | |
| Memory model | ⬜ | GC / ownership / manual | |

**Next:** `[[05_Pragmatics]]` — context, macros, idioms.
**Related:** `Languages/Conlangs` semantics is less formalized; this layer is where PLs diverge most from natural languages.
