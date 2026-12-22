# Reliability Analysis

Reliability analysis assesses the **consistency, stability, and dependability of measurements**. It answers **"how much of the observed score is true signal vs. measurement error?"** Reliability is a prerequisite for validity: a measure cannot be valid unless it is reliable, though it can be reliable without being valid.

## 1. Goal & Key Questions

- How consistent are repeated measurements of the same thing?
- Do different raters/observers agree on their ratings?
- Are items within a scale internally consistent (do they hang together)?
- How much measurement error is present?
- Can individual differences be distinguished from error?

---

## 2. Types of Reliability

| Type | Question It Answers | Typical Context |
|------|---------------------|-----------------|
| **Test-retest reliability** | Stability over time: same test, same subjects, two occasions | Trait measures expected to be stable (personality, IQ) |
| **Inter-rater reliability** | Agreement between different raters/observers | Clinical diagnoses, essay scoring, behavioral coding |
| **Intra-rater reliability** | Consistency of the same rater across occasions | Radiology reads, expert ratings repeated |
| **Internal consistency** | Whether items in a scale measure the same construct | Multi-item questionnaires, psychometric scales |
| **Parallel-forms reliability** | Equivalence of two different versions of the same test | Alternate test forms to reduce practice effects |
| **Inter-method reliability** | Agreement between different measurement methods | New device vs. gold-standard device |

---

## 3. Essential Reliability Coefficients & Methods

### A. Internal Consistency (single administration, multi-item scales)
| Method | Description | When to use |
|--------|-------------|-------------|
| **Cronbach's alpha** | Average of all split-half reliabilities; based on inter-item covariances | Continuous/Likert items; unidimensional scales; most common |
| **McDonald's omega (ω)** | Based on factor loadings; more accurate when tau-equivalence violated | Preferred modern alternative to alpha, especially with CFA |
| **Split-half reliability** | Correlate two halves of a test (Spearman-Brown corrected) | Quick check; when alpha assumptions questionable |
| **Kuder-Richardson 20 (KR-20)** | Alpha for dichotomous (yes/no) items | Binary test items |
| **Average inter-item correlation** | Mean of all pairwise item correlations | Diagnostic; ideal range 0.15–0.50 |

### B. Inter-Rater / Intra-Rater Reliability (categorical ratings)
| Method | Description | When to use |
|--------|-------------|-------------|
| **Cohen's Kappa** | Agreement between 2 raters beyond chance (categorical) | Two clinicians diagnosing presence/absence |
| **Fleiss' Kappa** | Agreement among 3+ raters (categorical) | Multiple coders coding the same data |
| **Weighted Kappa** | Kappa with weights for disagreement severity | Ordinal categories (e.g., mild/moderate/severe) |
| **Intraclass Correlation Coefficient (ICC)** | Agreement/consistency for continuous ratings | Continuous scores from multiple raters; test-retest |
| **Kendall's W (coefficient of concordance)** | Agreement among 3+ raters ranking items | Judges rank-ordering candidates |

### C. Test-Retest / Stability (continuous scores)
| Method | Description | When to use |
|--------|-------------|-------------|
| **Intraclass Correlation Coefficient (ICC)** | Correlation between repeated measurements on same subjects | Test-retest stability; most common |
| **Pearson correlation (test-retest)** | Simple correlation between two administrations | Quick but less appropriate than ICC (ignores systematic bias) |
| **Bland-Altman analysis** | Plot of differences vs. means; limits of agreement | Assessing agreement between two measurement methods |
| **Coefficient of variation (CV)** | SD / mean; relative variability | Lab assays, physiological measures |

### D. Inter-Method Agreement (two continuous measures)
| Method | Description | When to use |
|--------|-------------|-------------|
| **Bland-Altman limits of agreement** | Mean difference ± 1.96 SD; assesses whether two methods agree | New device vs. reference method |
| **ICC (absolute agreement)** | Two-way mixed effects, absolute agreement | Two methods measuring same continuous quantity |
| **Lin's Concordance Correlation Coefficient (CCC)** | Combines precision and accuracy | Agreement between two methods |
| **Deming / Passing-Bablok regression** | Regression accounting for error in both X and Y | Method comparison studies |

---

## 4. Essential Statistical Tests & Interpretation

| Coefficient | Interpretation (common rules of thumb) |
|-------------|----------------------------------------|
| **Cronbach's alpha** | ≥ 0.90 excellent; 0.80–0.89 good; 0.70–0.79 acceptable; 0.60–0.69 questionable; < 0.60 poor |
| **McDonald's omega** | Same general benchmarks as alpha; generally more trustworthy |
| **Cohen's / Fleiss' Kappa** | < 0 = no agreement; 0–0.20 slight; 0.21–0.40 fair; 0.41–0.60 moderate; 0.61–0.80 substantial; 0.81–1.00 almost perfect (Landis & Koch) |
| **ICC** | < 0.50 poor; 0.50–0.75 moderate; 0.75–0.90 good; > 0.90 excellent (Cicchetti) |
| **Bland-Altman** | If 95% of differences lie within clinically acceptable limits, methods agree |

### ICC Models (Shrout & Fleiss / McGraw & Wong)
| Form | Description |
|------|-------------|
| **ICC(1,1)** | One-way random; single rating; subjects are random sample |
| **ICC(2,1)** | Two-way random; raters are random sample; absolute agreement |
| **ICC(3,1)** | Two-way mixed; raters are fixed (the only raters of interest); consistency |
| **k suffix** | ICC(k) for average of k raters (e.g., ICC(2,k)) — reliability of mean ratings |

---

## 5. Reliability vs. Validity

| Concept | Definition |
|---------|------------|
| **Reliability** | Consistency / precision of measurement (random error). |
| **Validity** | Accuracy: does it measure what it claims to measure? |
| **Relationship** | Reliability sets the ceiling on validity: a measure can be reliable but not valid (consistently wrong), but cannot be valid without reliable. |

### Types of Validity (related context)
- **Content validity** — covers the full domain of the construct.
- **Criterion validity** — correlates with an external gold standard (concurrent / predictive).
- **Construct validity** — behaves as theory predicts (convergent / discriminant).

---

## 6. Typical Workflow

1. **Define the construct and measurement approach** — what are you measuring, how, and by whom?
2. **Collect reliability data** — repeated measures, multiple raters, or multi-item pilot data.
3. **Choose the right coefficient** — match reliability type (internal consistency vs. inter-rater vs. test-retest) and data type (continuous vs. categorical).
4. **Compute the coefficient** — alpha/omega, Kappa, ICC, etc., with confidence intervals.
5. **Interpret against benchmarks** — use field-specific standards (e.g., clinical diagnostics demand higher reliability than exploratory research).
6. **Diagnose problems** — "alpha if item deleted" to find poorly performing items; Kappa by category to find where raters disagree.
7. **Improve the instrument** — revise/delete ambiguous items, train raters, add items, clarify scoring rubrics.
8. **Re-assess** — re-estimate reliability after revisions; cross-validate in a new sample.

---

## 7. Example Scenario

A research team develops a 10-item nursing burnout scale (Likert 1–5) and administers it to 300 nurses.
- **Internal consistency**: Cronbach's alpha = 0.86 (good). "Alpha if item deleted" ranges 0.84–0.88 — no single item undermines the scale; item 3 ("I enjoy my work") is reverse-scored correctly.
- **McDonald's omega** = 0.88 (confirms alpha; CFA supports unidimensionality).
- **Test-retest**: 50 nurses re-tested after 2 weeks (burnout expected stable). ICC(3,1) = 0.79 (good stability).
- **Inter-rater**: Not applicable (self-report).
- **Item analysis**: Average inter-item correlation = 0.34 (within ideal 0.15–0.50 range).
- **Conclusion**: The scale is reliable (alpha 0.86, test-retest ICC 0.79) and ready for validity testing against burnout criteria (e.g., turnover intent, absenteeism).

---

## 8. Related Notes

- [[Dimensionality Reduction & Factor Analysis]] — factor analysis and reliability go together (factors define scales; alpha/omega checks their internal consistency).
- [[Diagnostic Test Statistics]] — Kappa appears in both (agreement beyond chance).
- [[Classification Analysis]] — reliability of class labels/rater assignments affects classification quality.
- [[Psychometrics]] — broader field (if created as separate note).
- [[Experimental Design & A/B Testing]] — reliable outcome measures are required to detect true intervention effects.
- [[Power Analysis & Sample Size]] — low reliability attenuates effects and reduces power; reliability correction (e.g., for attenuation) may be needed.
