# 00. Overview & Roadmap — Conlang Design Project

> **Goal:** Design a constructed language (conlang) with:
> - Simple, regular phonology (Espresso-like ease of learning)
> - Complex nominal morphology (Finnish/Estonian-style declension)
> - Rich Tense-Mood-Aspect (TMA) system
> - Elaborate number system: **Singular, Dual, Small Plural, Large Plural**
> - Nuanced person system: **1st inclusive/exclusive, 2nd formal/informal, 3rd common**
> - Limited gender, primarily in pronouns

---

## Project Phases

| Phase | File | Focus | Status |
|-------|------|-------|--------|
| 1 | `01_Phonology_and_Phonotactics.md` | Phonemes, syllable structure, phonotactics | ⬜ |
| 2 | `02_Orthography_and_Writing.md` | Writing system, orthography | ⬜ |
| 3 | `03_Morphology_Nouns_and_Adjectives.md` | Noun cases, number, agreement | ⬜ |
| 4 | `04_Morphology_Pronouns.md` | Pronoun system (person, number, inclusivity) | ⬜ |
| 5 | `05_Morphology_Verb_TMA.md` | Tense, Mood, Aspect system | ⬜ |
| 6 | `06_Syntax_and_Word_Order.md` | Word order, clauses, syntax | ⬜ |
| 7 | `07_Lexicon_and_Word_Formation.md` | Roots, derivation, compounding | ⬜ |
| 8 | `08_World_Examples_and_Typology.md` | Real-world typological references | ⬜ |
| 9 | `09_Reference_Grammar.md` | Complete concise grammar | ⬜ |
| 10 | `10_Practice_Exercises.md` | Drills and translation practice | ⬜ |

---

## Design Decisions Log

| Decision | Status | Chosen Option | Rationale |
|----------|--------|-------------|-----------|
| Phoneme inventory size | ⬜ | ~20-30 phonemes | Easy to learn, distinct |
| Syllable structure | ⬜ | CV(C), limited clusters | Simple, pronounceable |
| Noun cases | ⬜ | 6-10 cases | Finnish/Estonian richness |
| Number system | ⬜ | Singular, Dual, Small Plural, Large Plural | User specification |
| Gender | ⬜ | Minimal; pronouns only | User specification |
| Person distinctions | ⬜ | 1st incl/excl, 2nd form/inf, 3rd common | User specification |
| Tense categories | ⬜ | Past, Present, Future (+ remote/near?) | User specification |
| Aspect categories | ⬜ | Perf, Impf, Hab, Prog, Perfec, etc. | User specification |
| Mood categories | ⬜ | Ind, Imp, Subj, Cond, Opt, etc. | User specification |
| Basic word order | ⬜ | SOV (proposed) | Common cross-linguistically |
| Alignment | ⬜ | Nominative-Accusative | Most common globally |

---

## Core Design Constraints (from user)

1. **Phonologically simple** — like Esperanto, easy to pronounce and hear
2. **Morphologically rich** — Finnish/Estonian-style case and agreement
3. **Number system:**
   - **Singular** (1)
   - **Dual** (2)
   - **Small Plural** (3–5, "few/some")
   - **Large Plural** (6+, "many/many")
4. **Pronouns:**
   - **1st person:** Inclusive (speaker + listener) vs. Exclusive (speaker + others, not listener)
   - **2nd person:** Formal vs. Informal
   - **3rd person:** Common/gender-neutral (unless gender is added elsewhere)
5. **Gender:** Ambivalent; likely only in pronouns (he/she/they-neutral), not in nouns/adjectives
6. **TMA:** Full, regular, detailed system

---

## Immediate Next Steps

1. Read `01_Phonology_and_Phonotactics.md` and decide on phoneme inventory
2. Read `02_Orthography_and_Writing.md` and choose a writing system
3. Read `03_Morphology_Nouns_and_Adjectives.md` and design case/number paradigms
4. Read `04_Morphology_Pronouns.md` and map the pronoun matrix
5. Read `05_Morphology_Verb_TMA.md` and build the TMA matrix

---

## Related Notes

- `../Esperanto/` — Study of an existing constructed language for inspiration
- `../Japanese/` — Study of a natural language with complex morphology and honorifics