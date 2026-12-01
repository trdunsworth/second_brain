# 06. Syntax & Word Order

> **Goal:** Design the sentence-level syntax of the conlang — word order, phrase structure, case marking, and clause types.
> **Prerequisite:** [03_Morphology_Nouns_and_Adjectives.md](03_Morphology_Nouns_and_Adjectives.md), [04_Morphology_Pronouns.md](04_Morphology_Pronouns.md), [05_Morphology_Verb_TMA.md](05_Morphology_Verb_TMA.md)

---

## 1. Basic Word Order

### Default Word Order: SOV (Subject-Object-Verb)

The default unmarked word order in this conlang is **SOV** (Subject-Object-Verb). This is the most common word order cross-linguistically and pairs well with case marking and postpositions.

| Order | Example | Gloss |
|-------|---------|-------|
| SOV | Mi kala-a kala-a. | "I fish." (I fish-ACC fish-NOM) |
| SOV | Mi kala-a kala-anta. | "I am fishing." |
| SOV | Li kala-a kala-nini. | "They many fish." |

### When Word Order Can Change
Word order is relatively flexible because case marking makes roles clear, but **SOV is the unmarked default**. Deviations serve discourse functions:

| Order | Function | Example |
|-------|----------|---------|
| **OSV** | Object topicalization | "The fish, I catch." (emphasis on fish) |
| **SVO** | Emphasis on subject/action | "I **catch** the fish." (contrastive focus on action) |
| **VSO** | Question formation, poetic | "**Catch** I the fish?" |
| **OV** | Elliptical (subject dropped) | "(I) catch the fish." |

---

## 2. Noun Phrase Structure

### Noun Phrase Internal Order
```
[Demonstrative] [Number] [Adjective] [Noun] [Case/Case Clitic]
```

| Position | Element | Example |
|----------|---------|---------|
| 1 | Demonstrative | si "this", ta "that" |
| 2 | Number/Quantifier | mi-ta "we few", li-ta "those few" |
| 3 | Adjective | suuri "big" |
| 4 | Noun | kala "fish" |
| 5 | Case suffix | -a (NOM), -n (ACC), etc. |

**Example:**
- si suuri kala-a = "this big fish-NOM"
- ta suuri kalat = "that big fish-ACC"
- mi-ta suuri kalat = "our few big fish-ACC"

---

## 5. Verb Phrase Structure

### Verb Phrase Internal Order
```
[Auxiliary] [Adverb] [Main Verb] [Object]
```

**Example:**
- mi kala-a kala-anta. = "I fish-NOM fish-IPFV." = "I am fishing."
- li kala-a kala-i. = "he/she fish-NOM fish-PST." = "He/she fished."

---

## 6. Clause Types

### Declarative
Standard SOV order with indicative mood:
- Mi kala-a kala-a. = "I fish-NOM fish-PRS.PFV." = "I fish."

### Interrogative (Questions)
**Yes/No Questions:** Add a question particle or use rising intonation.
- Mi kala-a kala-a **ka**? = "Do I fish?" (ka = question particle)

**Wh-questions:** Question word moves to front (or stays in situ depending on choice):
- Kien kala-a kala-a? = "Who fish-NOM fish-PRS.PFV?" = "Who is fishing?"
- Kala-a kia kala-a? = "Fish-NOM what fish-PRS.PFV?" = "What is the fish doing?"

### Imperative
- Kala-a! = "Fish!" (2SG.IMP)
- Tu-ni kala-ni! = "You two fish!" (2DU.INF.IMP)

### Negative
- Mi kala-a **ei** kala-a. = "I fish-NOM NEG fish-PRS.PFV." = "I do not fish."

---

## 7. Adpositional Phrases

**Prepositions vs Postpositions:** Given SOV order and case marking, **postpositions** are more natural (they pattern like case suffixes).

| Preposition/Postposition | Gloss | Example |
|--------------------------|-------|---------|
| -sta | "from" | kalasta = "from the house" |
| -ssa | "in/at" | kalassa = "in the house" |
| -lle | "to" | kallle = "to the house" |
| -kanssa | "with" | kalanssa = "with the house" |

**Example:**
- Mi kala-a kalasta kala-a. = "I fish-NOM house-ABL fish-PRS.PFV." = "I fish from the house."

---

## 5. Subordination & Embedding

### Relative Clauses
Relative clauses precede the head noun (head-final, consistent with SOV):
- [mi kala-a kala-a] kala = "[the fish that I fish] fish" = "the fish that I fish"

### Complement Clauses
- Mi tiesin [ŝi kala-a kala-a]. = "I know [he fish-NOM fish-PRS.PFV]." = "I know that he is fishing."

---

## 5. Practice Exercises

### Exercise 1: Word Order
Translate into the conlang:
1. "The big fish swims." (NOM SG, intransitive)
2. "I see the small fish." (1SG, ACC SG)
3. "They many gave us few fish." (3PL.LPL, 1PL.INCL.SPL, ACC SPL)
4. "From the big house, we few came." (ABL LPL, 1PL.INCL.SPL, past)

### Exercise 2: Word Order Variations
Take the sentence "The woman saw the man" and write it in:
1. SOV (default)
2. OSV (object topicalized)
3. SVO (contrastive focus on verb)
4. With a question particle

### Exercise 3: Case Marking
Decline the full noun phrase "the big fish" in all cases for singular:
- NOM: suuri kala-a
- ACC: suuri kalan
- GEN: suuri kalan
- etc.

---

## 6. Next Steps

1. Finalize your basic word order (SOV recommended)
2. Decide on adposition type (prepositions vs postpositions — postpositions recommended)
3. Decide on question formation (particle vs word-order change vs intonation)
4. Move to `07_Lexicon_and_Word_Formation.md` to build your core vocabulary

---

## 7. Real-World Inspirations

| Feature | Language | Example |
|---------|----------|---------|
| SOV word order | Japanese, Turkish, Korean, Finnish | Japanese: *watashi-wa ringo-o tabeta* "I-ACC apple-ATE" |
| Postpositions | Turkish, Finnish, Hindi | Turkish: *ev-de* "house-LOC" = "in the house" |
| Case marking on nouns | Finnish, Turkish, Hungarian | Finnish: *talo* "house", *talo-ssa* "in the house" |
| Flexible word order with case marking | Latin, Russian, Sanskrit | Latin: *puella amat puerum* / *puerum amat puella* (both "the girl loves the boy") |