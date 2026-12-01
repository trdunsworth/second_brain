# 03. Morphology — Nouns & Adjectives

> **Goal:** Build a rich nominal morphology system with Finnish/Estonian-style case declension and a complex number system: Singular, Dual, Small Plural, Large Plural.
> **Prerequisite:** [01_Phonology_and_Phonotactics.md](01_Phonology_and_Phonotactics.md), [02_Orthography_and_Writing.md](02_Orthography_and_Writing.md)

---

## 1. Noun Case System

### Case Inventory (Proposed)

| Case | Abbrev. | Function | Example (English gloss) |
|------|---------|----------|-------------------------|
| **Nominative** | NOM | Subject, citation form | "The dog **barks**" |
| **Accusative** | ACC | Direct object | "I see **the dog**" |
| **Genitive** | GEN | Possession, origin | "**The dog's** tail" |
| **Dative** | DAT | Indirect object, recipient | "Give **to the dog**" |
| **Locative** | LOC | Location, "in/at" | "In **the house**" |
| **Ablative** | ABL | Separation, "from" | "From **the city**" |
| **Instrumental** | INS | Instrument, "with/by" | "Cut **with a knife**" |
| **Vocative** | VOC | Direct address | "O **king!**" |
| **Essive** | ESS | State/role, "as" | "As **a doctor**" |
| **Allative** | ALL | Direction toward, "to" | "To **the house**" |

**Recommended starting set (7 cases):** Nominative, Accusative, Genitive, Dative, Locative, Ablative, Instrumental.

---

## 4. Number System (The Core Innovation)

Most languages have Singular/Plural. This conlang has **four numbers**:

| Number | Abbrev. | Meaning | Example (English gloss) |
|--------|---------|---------|-------------------------|
| **Singular** | SG | One | "one dog" |
| **Dual** | DU | Exactly two | "two dogs" |
| **Small Plural** | SPL | 3–5, "a few" | "a few dogs" |
| **Large Plural** | LPL | 6+, "many" | "many dogs" |

### Morphological Marking Strategies

**Option A: Suffixation (Recommended)**
| Case | SG | DU | SPL | LPL |
|------|----|----|-----|-----|
| NOM | -Ø | -ni | -ta | -ni |
| ACC | -n | -nun | -tan | -nun |
| GEN | -n | -nen | -nen | -nenin |
| DAT | -ki | -kini | -kiin | -kiniin |
| LOC | -ssä | -ssäni | -ssätä | -ssäini |
| ABL | -sta | -stanä | -stänä | -stainä |
| INS | -nne | -nnen | -nneinä | -nneini |

**Example paradigm (hypothetical word: *kala* = "fish"):**

| | SG | DU | SPL | LPL |
|---|----|----|-----|-----|
| NOM | kala | kalani | kalata | kalanini |
| ACC | kalan | kalanun | kalatan | kalanunin |
| GEN | kalan | kalanen | kalanen | kalanenin |
| DAT | kalaki | kalakini | kalkiin | kalkiniin |
| LOC | kalassa | kalassäni | kalassätä | kalassäini |
| ABL | kalasta | kalanstä | kalastänä | kalastäini |
| INS | kalanne | kalannen | kalanneinä | kalanneini |

---

## 4. Declension Classes

Nouns may be grouped into declension classes based on their stem-final sound:

| Class | Stem Ends In | Example | Gloss |
|-------|--------------|---------|-------|
| **Class I** | Vowel (-a, -e, -i, -o, -u) | *kala* | "fish" |
| **Class II** | Consonant (-n, -l, -r, -s) | *mar* | "tree" |
| **Class III** | Diphthong (-ai, -au, -ei, -oi) | *lai* | "wide" |

### Example: Class I (vowel-final)
**kala** "fish" — declension:

| | SG | DU | SPL | LPL |
|---|----|----|-----|-----|
| NOM | kala | kalani | kalata | kalanini |
| ACC | kalan | kalanun | kalatan | kalanunin |
| GEN | kalan | kalanen | kalanen | kalanenin |
| DAT | kalaki | kalakini | kalkiin | kalkiniin |
| LOC | kalassa | kalassäni | kalassätä | kalassäini |
| ABL | kalasta | kalanstä | kalastänä | kalastäini |
| INS | kalanne | kalannen | kalanneinä | kalanneini |

---

## 5. Adjectives & Adjective Agreement

### Agreement Rules
Adjectives agree with the noun they modify in:
1. **Number** (SG/DU/SPL/LPL)
2. **Case** (NOM/ACC/GEN/DAT/LOC/ABL/INS)
3. **Gender?** — **No** (gender is minimal/absent except possibly in pronouns)

### Example: *suuri* "big" modifying *kala* "fish"

| | SG | DU | SPL | LPL |
|---|----|----|-----|-----|
| NOM | suuri kala | suuri kalani | suuri kalata | suuri kalanini |
| ACC | suuri kalan | suuri kalanun | suuri kalatan | suuri kalanunin |
| GEN | suuri kalan | suuri kalanen | suuri kalanen | suuri kalanenin |
| DAT | suuri kalaki | suuri kalakini | suuri kalkiin | suuri kalkiniin |
| LOC | suuri kalassa | suuri kalassäni | suuri kalassätä | suuri kalassäini |
| ABL | suuri kalasta | suuri kalanstä | suuri kalastänä | suuri kalastäini |
| INS | suuri kalanne | suuri kalannen | suuri kalanneinä | suuri kalanneini |

### Adjective Position
- **Adjective before noun** (default): *suuri kala* "big fish"
- **Adjective after noun** (poetic/emphatic): *kala suuri* "fish, big one" / "the fish, which is big"

---

## 6. Definiteness & Articles

**Option A: No articles** (like Finnish, Estonian, Russian)
- *kala* = "fish" / "a fish" / "the fish" — context determines definiteness

**Option B: Definite article suffix**
- *kala* = "fish" / "a fish"
- *kala-na* = "the fish"

**Recommendation:** Start with **no articles** (Option A) — simpler, and context/demonstratives can handle specificity when needed.

---

## 5. Practice Exercises

### Exercise 1: Decline a Noun
Choose a noun root (e.g., *mato* "worm") and decline it fully in all 7 cases × 4 numbers = 28 forms.

### Exercise 2: Adjective Agreement
Take *pieni* "small" and decline it with *kala* "fish" in all 28 combinations.

### Exercise 3: Create Example Sentences
Translate these into your conlang:
1. "The big fish swims." (NOM SG)
2. "I see two small fish." (ACC DU)
3. "The children play with three dogs." (INS SPL)
4. "Many birds fly south." (NOM LPL)
5. "From the big houses we came." (ABL LPL)

---

## 6. Next Steps

1. Finalize your case inventory (how many cases?)
2. Finalize your number system (confirm SG/DU/SPL/LPL)
3. Choose 2–3 declension classes
4. Design your adjective agreement rules
5. Move to `04_Morphology_Pronouns.md`

---

## Appendix: Real-World Inspirations

| Feature | Language | Example |
|---------|----------|---------|
| 15+ cases | Finnish | *talo* "house": talo, talon, taloon, talosta, talolla, talolta, talolla...
| Dual number | Slovene, Arabic, Inuktitut | Slovene *pes* "dog" (sg), *pesа* "two dogs" (dual), *psi* "dogs" (plural) |
| Multiple plurals | Arabic, some Australian languages | Arabic has singular, dual, plural |
| Agglutinative case suffixes | Turkish, Finnish, Hungarian, Basque | Turkish *ev* "house", *ev-de* "in the house", *ev-den* "from the house" |