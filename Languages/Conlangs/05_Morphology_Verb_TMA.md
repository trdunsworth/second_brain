# 05. Morphology — Verbs & Tense-Mood-Aspect (TMA)

> **Goal:** Build a rich, regular verb system with detailed tense, mood, and aspect marking.
> **Prerequisite:** [03_Morphology_Nouns_and_Adjectives.md](03_Morphology_Nouns_and_Adjectives.md), [04_Morphology_Pronouns.md](04_Morphology_Pronouns.md)

---

## 1. Verb Structure Overview

Verbs consist of:
```
[ROOT] + [TENSE] + [ASPECT] + [MOOD] + [PERSON/NUMBER AGREEMENT]
```

Or alternatively:
```
[ROOT] + [TENSE-MOOD-ASPECT FUSION] + [AGREEMENT]
```

---

## 2. Tense (T)

Tense locates the event in time relative to speech time.

| Tense | Abbrev. | Meaning | Example (English gloss) |
|-------|---------|---------|-------------------------|
| **Past** | PST | Before now | "I walked" |
| **Present** | PRES | Now / habitual | "I walk" |
| **Future** | FUT | After now | "I will walk" |
| **Remote Past** | R.PST | Long ago | "I walked long ago" |
| **Near Past** | N.PST | Just now | "I just walked" |
| **Near Future** | N.FUT | Soon | "I will walk soon" |
| **Remote Future** | R.FUT | Far future | "I will walk someday" |

---

## 3. Aspect (A)

Aspect describes **how** the action unfolds in time.

| Aspect | Abbrev. | Meaning | Example |
|--------|---------|---------|---------|
| **Perfective** | PFV | Completed action, viewed as whole | "I **ate** the apple" (whole event) |
| **Imperfective** | IPFV | Ongoing, habitual, incomplete | "I **was eating**" / "I **ate** (habitually)" |
| **Progressive** | PROG | In progress at reference time | "I **am eating**" |
| **Habitual** | HAB | Repeated habitually | "I **used to eat**" / "I **eat** (habitually)" |
| **Perfect** | PRF | Completed with present relevance | "I **have eaten**" |
| **Inchoative** | INCH | Beginning of action | "I **started eating**" |
| **Cessative** | CESS | Ending of action | "I **stopped eating**" |
| **Punctual** | PUNCT | Momentary action | "I **blinked**" |
| **Iterative** | ITER | Repeated individual actions | "I **knocked repeatedly**" |
| **Durative** | DUR | Extended in time | "I **stayed for hours**" |

---

## 4. Mood (M)

Mood expresses the speaker's attitude toward the proposition.

| Mood | Abbrev. | Meaning | Example |
|------|---------|---------|---------|
| **Indicative** | IND | Statement of fact | "He **walks**" |
| **Imperative** | IMP | Command | "**Walk!**" |
| **Subjunctive** | SBJV | Hypothetical, wish, emotion | "I wish that he **walk**" |
| **Conditional** | COND | Conditional result | "He **would walk**" |
| **Optative** | OPT | Wish, hope | "May he **walk**" |
| **Jussive** | JUSS | Command to 3rd person | "Let him **walk**" |
| **Potential** | POT | Possibility | "He **might walk**" |
| **Debitive** | DEB | Obligation | "He **should walk**" |
| **Permissive** | PERM | Permission | "He **may walk**" |

---

## 5. Tense-Mood-Aspect (TMA) Matrix

SynthGIS conlang uses a **fusional** or **agglutinative** TMA system where tense, mood, and aspect are combined into a single verbal suffix (or a small set of suffixes).

### TMA Matrix (Simplified)

| | **Indicative** | **Imperative** | **Subjunctive** | **Conditional** | **Optative** |
|--------|--------------|--------------|-------------|-------------|---------|
| **PRES-PFV** | -a | -o | -e | -ala | -ani |
| **PRES-IPFV** | -anta | -anta | -ante | -antala | -antani |
| **PRES-PRF** | -ite | -ite | -ite | -itala | -itani |
| **PST-PFV** | -i | -i | -i | -ila | -ini |
| **PST-IPFV** | -ite | -ite | -ite | -itala | -itini |
| **FUT-PFV** | -o | -o | -o | -ola | -oni |
| **FUT-IPFV** | -onta | -onta | -onte | -ontala | -ontani |

*Note: These are example affixes; you should adjust them to fit your phonology.*

### Full TMA Combination Example (Indicative Only)

| TENSE \ ASPECT | Perfective | Imperfective | Progressive | Perfect | Habitual |
|--------------|-----------|-------------|-------------|---------|----------|
| **Present** | -a | -anta | -ante | -ite | -anta |
| **Past** | -i | -ite | -ite | -ite | -ite |
| **Future** | -o | -onta | -onte | -ote | -onta |
| **Past Perf.** | -ite | -ite | -ite | -ite | -ite |

---

## 6. Person-Number Agreement

Verbs agree with the subject in person and number.

### Person Suffixes

| Person | Number | Suffix | Example |
|--------|--------|--------|---------|
| 1SG | -Ø | -Ø | mi kala-a = "I fish" |
| 1DU.INCL | -ni | mi-ni kala-ni | "you and I fish" |
| 1DU.EXCL | -na | mi-na kala-na | "he/she and I fish" |
| 1PL.INCL.SPL | -ta | mi-ta kala-ta | "you, me, and a few fish" |
| 1PL.INCL.LPL | -nini | mi-nini kala-nini | "you, me, and many fish" |
| 1PL.EXCL.SPL | -na-ta | mi-na-ta kala-na-ta | "me and a few others fish" |
| 1PL.EXCL.LPL | -na-nini | mi-na-nini kala-na-nini | "me and many others fish" |
| 2SG.INF | -s | tu kala-s | "you fish (informal)" |
| 2SG.FORM | -v | vu kala-v | "you fish (formal)" |
| 2DU.INF | -ni | tu-ni kala-ni | "you two fish" |
| 2DU.FORM | -ni | vu-ni kala-ni | "you two fish (formal)" |
| 2PL.INF.SPL | -ta | tu-ta kala-ta | "you few fish (informal)" |
| 2PL.INF.LPL | -nini | tu-nini kala-nini | "you many fish (informal)" |
| 2PL.FORM.SPL | -ta | vu-ta kala-ta | "you few fish (formal)" |
| 2PL.FORM.LPL | -nini | vu-nini kala-nini | "you many fish (formal)" |
| 3SG | -Ø | li kala-a | "he/she/it fishes" |
| 3DU | -ni | li-ni kala-ni | "those two fish" |
| 3PL.SPL | -ta | li-ta kala-ta | "those few fish" |
| 3PL.LPL | -nini | li-nini kala-nini | "those many fish" |

---

## 6. Full Verb Conjugation Template

### Example Verb: **kala** "to fish"

| | NOM.PFV | NOM.IPFV | NOM.PRF | PAST.PFV | FUT.PFV |
|---|---|---|---|---|---|
| **1SG** | kala-a | kala-anta | kala-ite | kala-i | kala-o |
| **1DU.INCL** | mi-ni kala-ni | mi-ni kala-ni-anta | ... | mi-ni kala-ni-i | mi-ni kala-ni-o |
| **1DU.EXCL** | mi-na kala-na | mi-na kala-na-anta | ... | mi-na kala-na-i | mi-na kala-na-o |
| **1PL.INCL.SPL** | mi-ta kala-ta | mi-ta kala-ta-anta | ... | mi-ta kala-ta-i | mi-ta kala-ta-o |
| **1PL.INCL.LPL** | mi-nini kala-nini | ... | ... | mi-nini kala-nini-i | mi-nini kala-nini-o |
| **1PL.EXCL.SPL** | mi-na-ta kala-na-ta | ... | ... | mi-na-ta kala-na-ta-i | mi-na-ta kala-na-ta-o |
| **1PL.EXCL.LPL** | mi-na-nini kala-na-nini | ... | ... | mi-na-nini kala-na-nini-i | mi-na-nini kala-na-nini-o |
| **2SG.INF** | tu kala-s | tu kala-s-anta | ... | tu kala-s-i | tu kala-s-o |
| **2SG.FORM** | vu kala-v | vu kala-v-anta | ... | vu kala-v-i | vu kala-v-o |
| **2DU.INF** | tu-ni kala-ni | tu-ni kala-ni-anta | ... | tu-ni kala-ni-i | tu-ni kala-ni-o |
| **2DU.FORM** | vu-ni kala-ni | vu-ni kala-ni-anta | ... | vu-ni kala-ni-i | vu-ni kala-ni-o |
| **2PL.INF.SPL** | tu-ta kala-ta | tu-ta kala-ta-anta | ... | tu-ta kala-ta-i | tu-ta kala-ta-o |
| **2PL.INF.LPL** | tu-nini kala-nini | ... | ... | tu-nini kala-nini-i | tu-nini kala-nini-o |
| **2PL.FORM.SPL** | vu-ta kala-ta | vu-ta kala-ta-anta | ... | vu-ta kala-ta-i | vu-ta kala-ta-o |
| **2PL.FORM.LPL** | vu-nini kala-nini | ... | ... | vu-nini kala-nini-i | vu-nini kala-nini-o |
| **3SG** | li kala-a | li kala-a-anta | ... | li kala-a-i | li kala-a-o |
| **3DU** | li-ni kala-ni | li-ni kala-ni-anta | ... | li-ni kala-ni-i | li-ni kala-ni-o |
| **3PL.SPL** | li-ta kala-ta | li-ta kala-ta-anta | ... | li-ta kala-ta-i | li-ta kala-ta-o |
| **3PL.LPL** | li-nini kala-nini | ... | ... | li-nini kala-nini-i | li-nini kala-nini-o |

---

## 5. Verb Classes / Conjugation Classes

Verbs are grouped by their stem-final sound:

| Class | Stem Ends In | Example | Gloss |
|-------|--------------|---------|-------|
| **Class I** | Vowel (-a, -e, -i, -o, -u) | *kala* | "to fish" |
| **Class II** | Consonant (-n, -l, -r, -s) | *mar* | "to grow" |
| **Class III** | Diphthong (-ai, -au, -ei, -oi) | *lai* | "to flow" |

---

## 5. Practice Exercises

### Exercise 1: Full Verb Conjugation
Conjugate **kala** "to fish" in:
- Present indicative, 1st person singular inclusive dual
- Past perfective, 3rd person plural large
- Future conditional, 2nd person singular informal
- Past imperfective, 1st person exclusive large plural

### Exercise 2: Translate into the Conlang
1. "I fished yesterday." (1SG, past perfective)
2. "You and I are fishing." (1DU.INCL, present progressive)
3. "They many will have eaten." (3PL.LPL, future perfective)
4. "We few (excluding you) should fish." (1PL.EXCL.SPL, optative/debitive)
5. "You two (formal) were fishing." (2DU.FORM, past imperfective)

---

## 6. Next Steps

1. Finalize your TMA matrix — decide exactly which tenses, aspects, and moods you need
2. Choose your conjugation class system (how many classes?)
3. Design your verb agreement suffixes
4. Move to `06_Syntax_and_Word_Order.md` to see how verbs fit into sentences

---

## 7. Real-World Inspirations

| Feature | Language | Example |
|---------|----------|---------|
| Extensive TMA | Georgian | Complex verb polypersonal agreement |
| Aspect prominence | Russian | Perfective/imperfective is obligatory |
| Mood complexity | Turkish | Extensive mood system including necessitative, optative |
| Tense aspect fusion | Swahili | Tense-aspect-mood fused into single prefix |
| Dual number in verbs | Slovene | Verb agrees with dual subject |