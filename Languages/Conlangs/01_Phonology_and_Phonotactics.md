# 01. Phonology & Phonotactics

> **Goal:** Design a small, easy-to-learn phonology inspired by Esperanto, Hawaiian, and Toki Pona — but with enough contrast to be expressive.
> **Target:** ~20–30 phonemes, simple syllable structure, regular phonotactics.

---

## 1. Consonant Inventory

| Manner \ Place | Bilabial | Labiodental | Alveolar | Postalveolar | Retroflex | Palatal | Velar | Glottal |
|----------------|----------|-------------|----------|--------------|-----------|---------|-------|---------|
| **Plosive** | p, b | | t, d | | ʈ, ɖ | | k, ɡ | ʔ |
| **Nasal** | m | | n | | ɳ | | ŋ | |
| **Fricative** | | f, v | s, z | ʃ, ʒ | ʂ, ʐ | ç, ʝ | x, ɣ | h |
| **Approximant** | | | | | ɻ | j | w | |
| **Lateral** | | | l | | ɭ | | | |
| **Tap/Flap** | | | ɾ | | ɽ | | | |
| **Trill** | | | r | | | | | |

**Recommended core inventory (minimalist):**
- Plosives: p, b, t, d, k, ɡ
- Nasals: m, n
- Fricatives: s, z, h (maybe ʃ)
- Approximants: l, r, j, w
- Total: ~14 consonants — very learnable

**Expanded consonant inventory (medium complexity):**
- Plosives: p, b, t, d, k, ɡ, ʔ
- Nasals: m, n, ŋ
- Fricatives: f, v, s, z, ʃ, h
- Approximants: l, r, j, w
- Lateral: l
- Tap: ɾ
- Total: ~20 consonants

---

## 2. Vowel Inventory

### Minimalist (5 vowels, like Spanish/Esperanto)
| | Front | Central | Back |
|----------|-------|---------|------|
| **Close** | i | | u |
| **Mid** | e | | o |
| **Open** | | a | |

### Expanded (7 vowels)
| | Front | Central | Back |
|----------|-------|---------|------|
| **Close** | i, y | | u |
| **Close-mid** | e, ø | | o |
| **Open-mid** | ɛ, œ | | ɔ |
| **Open** | | a | |

**Recommendation:** Start with 5 vowels (a, e, i, o, u) — maximally distinct, easy to hear. Add /y/, ø, œ later only if needed.

---

## 3. Phonotactics (Syllable Structure)

### Syllable Template
```
(C)(C)V(C)
```
- **Onset:** 0–1 consonant (simple onset preferred)
- **Nucleus:** Any vowel (V)
- **Coda:** 0–1 consonant (restricted set: nasals, /s/, /l/, /r/)

**Allowed onset clusters (if any):**
- Only obstruent + liquid/glide: /pl, pr, tr, kr, kl, fl, fr, sl, sm, sn/
- No complex clusters of 3+ consonants

### Syllable Examples
- **CV:** ma, tu, ki, sa
- **CVC:** kam, tel, sip, dur
- **CCV:** kra, sli, fru, kle
- **CVCC:** kamp, belt, dust

### Phonotactic Constraints
1. **No geminates** (no double consonants: /kk/, /ss/, etc.)
2. **No vowel hiatus** — vowels must be separated by consonants
3. **Stress:** Penultimate (second-to-last) syllable, fixed
4. **No tone** — use stress and length instead

---

## 4. Phonological Processes (Optional)

| Process | Example | Notes |
|---------|---------|-------|
| **Assimilation** | /n/ → [ŋ] before /k, ɡ/ | Optional, natural |
| **Vowel harmony** | Front/back vowel harmony | Optional, Finnish/Turkish style |
| **Consonant gradation** | k → ∅ between vowels | Optional, Finnish style |
| **Vowel harmony** | No | Keep simple |

---

## 5. Orthography (Tentative)

| Phoneme | Grapheme | Notes |
|---------|----------|-------|
| /p/ | p | |
| /b/ | b | |
| /t/ | t | |
| /d/ | d | |
| /k/ | k | |
| /ɡ/ | g | |
| /ʔ| ’ | Glottal stop, optional |
| /m/ | m | |
| /n/ | n | |
| /ŋ/ | ng | |
| /f/ | f | |
| /v/ | v | |
| /s/ | s | |
| /z/ | z | |
| /ʃ/ | sh | |
| /h/ | h | |
| /l/ | l | |
| /r/ | r | |
| /ɾ/ | r | Tap vs trill distinction optional |
| /l/ | l | |
| /j/ | y | |
| /w/ | w | |

**Vowels:**
| Phoneme | Grapheme |
|---------|----------|
| /a/ | a |
| /e/ | e |
| /i/ | i |
| /o/ | o |
| /u/ | u |

---

## 5. Phonotactic Rules Summary

| Feature | Rule |
|---------|------|
| Max syllable | CCVC |
| Min syllable | V |
| Onset | Optional, max 1 consonant (or specific clusters) |
| Coda | Optional, restricted set |
| Geminates | Not allowed |
| Vowel sequences | Not allowed (must be separated by consonant) |
| Stress | Penultimate syllable |
| Tone | None |

---

## 6. Example Words (Illustrative)

| Word | Transcription | Gloss |
|------|-------------|-------|
| kalo | /kalo/ | "house" |
| suna | /suna/ | "sun" |
| mati | /mati/ | "die" |
| kruma | /kruma/ | "circle" |
| pluma | /pluma/ | "feather" |
| kristal | /kristal/ | "crystal" |
| sulta | /sulta/ | "sword" |
| kinra | /kinra/ | "song" |
| lumina | /lumina/ | "light" |
| vensa | /vensa/ | "wind" |

---

## 7. Practice Exercises

1. **Inventory Selection:** Choose your final consonant and vowel inventory. Write it in IPA and in your chosen orthography.
2. **Syllable Test:** List 20 valid syllables and 5 invalid syllables under your phonotactics.
3. **Word List:** Create 20 example words following your phonotactics.
4. **Tone Check:** Decide definitively: tonal or non-tonal? (Recommended: non-tonal for simplicity)

---

## 8. Next Steps

1. Finalize phoneme inventory
2. Finalize orthography mapping
3. Move to `02_Orthography_and_Writing.md`
4. Begin sketching root vocabulary in `07_Lexicon_and_Word_Formation.md`