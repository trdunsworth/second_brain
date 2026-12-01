# Constructed Languages (Conlangs) — Design Notes

> **Purpose:** A structured workspace for designing and documenting constructed languages (conlangs), with a focus on creating a new language that blends:
> - **Phonological simplicity** (Esperanto-style)
> - **Complex nominal morphology** (Finnish/Estonian-style declension)
> - **Rich Tense-Mood-Aspect (TMA) system**
> - **Elaborate number system** (singular, dual, small plural, large plural)
> - **Nuanced person system** (inclusive/exclusive 1st, formal/informal 2nd, common 3rd)
> - **Limited gender** (mostly restricted to pronouns)

## Folder Structure

```
Conlangs/
├── README.md                      # This file
├── 00_Overview_and_Roadmap.md     # Project goals, philosophy, milestones
├── 01_Phonology_and_Phonotactics.md   # Sounds, syllables, phonotactics
├── 02_Orthography_and_Writing.md  # Writing system, spelling, punctuation
├── 03_Morphology_Nouns_and_Adjectives.md  # Noun/adjective declension, case, number
├── 04_Morphology_Pronouns.md      # Personal pronouns, person/number/gender
├── 05_Morphology_Verb_TMA.md      # Tense, Mood, Aspect system
├── 06_Syntax_and_Word_Order.md    # Syntax, word order, clause structure
├── 07_Lexicon_and_Word_Formation.md # Vocabulary roots, derivation, compounding
├── 08_World_Examples_and_Typology.md  # Real-world language examples by feature
├── 09_Reference_Grammar.md        # Complete concise grammar reference
├── 10_Practice_Exercises.md       # Translation drills, paradigm building
└── templates/                     # Blank templates for new conlang projects
```

## Design Goals (Current Project)

| Feature | Target | Inspiration |
|---------|--------|-------------|
| Phonology | Small, easy inventory (~20-30 phonemes) | Esperanto, Hawaiian, Toki Pona |
| Syllable structure | Simple CV(C), limited clusters | Japanese, Hawaiian |
| Noun case | 6-10 cases (nominative, accusative, genitive, dative, locative, ablative, instrumental, vocative) | Finnish, Estonian, Turkish |
| Number | Singular, Dual, Small Plural (2-5), Large Plural (6+) | Some Australian languages, Arabic (dual), Slavic (paucal) |
| Gender | Minimal; primarily in pronouns (he/she/they-neutral) | English pronouns, Finnish (no gender) |
| Person | 1st incl/excl, 2nd formal/informal, 3rd common | Many Austronesian, Dravidian, and Native American languages |
| Tense | Past, present, future (+ optionally remote/near) | English, Swahili |
| Aspect | Perfective, imperfective, habitual, progressive, perfect | Russian, Mandarin, Greek |
| Mood | Indicative, imperative, subjunctive, conditional, optative | Latin, Spanish, Turkish |
| Word order | Flexible but SOV default | Japanese, Turkish, Finnish |
| Alignment | Nominative-accusative | Most Indo-European |

## How to Use These Notes

1. Read `00_Overview_and_Roadmap.md` to set your design goals.
2. Work through modules 01-07 in order—each builds on the previous.
3. Use `08_World_Examples_and_Typology.md` as a reference when you need real-world precedents for a feature.
4. Use `09_Reference_Grammar.md` as your living style guide.
5. Complete `10_Practice_Exercises.md` to test your language's consistency.

---

**Related folders:**
- `Esperanto/` — Study of an existing constructed language (for inspiration)
- `Japanese/` — Study of a natural language with complex morphology (for comparison)