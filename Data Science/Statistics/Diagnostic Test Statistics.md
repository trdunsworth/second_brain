# Diagnostic Test Statistics

Diagnostic test statistics evaluate how well a **test, screening tool, or classifier** identifies a condition (disease, defect, event). They answer **"how well does this test detect the condition?"** and are widely used in medicine, public health, quality control, and any setting with binary screening decisions.

## 1. Goal & Key Questions

- What proportion of true cases does the test correctly identify (sensitivity)?
- What proportion of non-cases does the test correctly exclude (specificity)?
- If the test is positive, how likely is the condition truly present (PPV)?
- If the test is negative, how likely is the condition truly absent (NPV)?
- How much does a positive/negative result change the odds of the condition (likelihood ratios)?
- Where should the cutoff be set to balance false positives and false negatives?

---

## 2. Core 2×2 Table

| | Condition Present (Disease) | Condition Absent (Healthy) | Total |
|---|---|---|---|
| **Test Positive** | True Positive (TP) | False Positive (FP) | TP + FP |
| **Test Negative** | False Negative (FN) | True Negative (TN) | FN + TN |
| **Total** | TP + FN | FP + TN | N |

- **Prevalence** = (TP + FN) / N — proportion with the condition in the population.

---

## 3. Essential Diagnostic Metrics

| Metric | Formula | Interpretation |
|--------|---------|----------------|
| **Sensitivity (True Positive Rate, Recall)** | $TP / (TP + FN)$ | Ability to correctly identify those WITH the condition. High sensitivity = good rule-out test (SnNOut). |
| **Specificity (True Negative Rate)** | $TN / (TN + FP)$ | Ability to correctly identify those WITHOUT the condition. High specificity = good rule-in test (SpPin). |
| **Positive Predictive Value (PPV, Precision)** | $TP / (TP + FP)$ | Probability condition is present given a positive test. Depends on prevalence. |
| **Negative Predictive Value (NPV)** | $TN / (TN + FN)$ | Probability condition is absent given a negative test. Depends on prevalence. |
| **Positive Likelihood Ratio (LR+)** | Sensitivity / (1 − Specificity) | How much a positive test increases odds of condition. LR+ > 10: large, conclusive increase. |
| **Negative Likelihood Ratio (LR−)** | (1 − Sensitivity) / Specificity | How much a negative test decreases odds of condition. LR− < 0.1: large, conclusive decrease. |
| **Youden's J Index** | Sensitivity + Specificity − 1 | Overall effectiveness; used to choose optimal cutoff (max J). Range 0–1. |
| **Accuracy** | $(TP + TN) / N$ | Overall correct classifications. Misleading when prevalence is extreme. |
| **False Positive Rate** | $1 - \text{Specificity} = FP / (FP + TN)$ | Proportion of healthy incorrectly classified as positive. |
| **False Negative Rate** | $1 - \text{Sensitivity} = FN / (TP + FN)$ | Proportion of diseased incorrectly classified as negative. |
| **Diagnostic Odds Ratio (DOR)** | $(TP \times TN) / (FP \times FN)$ | Single indicator of test discriminative power; higher = better. |

---

## 4. ROC Curve & Area Under the Curve

| Concept | Description |
|---------|-------------|
| **ROC curve** | Plot of Sensitivity (TPR) vs. False Positive Rate (1 − Specificity) across all possible cutoffs. |
| **AUC / C-statistic** | Area under the ROC curve; probability that a randomly chosen case ranks higher than a randomly chosen non-case. 0.5 = no discrimination; 1.0 = perfect. |
| **Optimal cutoff** | Point maximizing Youden's J, or closest to top-left corner (0,1), or based on clinical costs (cost-benefit analysis). |
| **Partial AUC** | AUC over a specific range (e.g., high-specificity region) when only part of the curve matters clinically. |

### AUC Interpretation
- 0.90–1.00: Excellent
- 0.80–0.89: Good
- 0.70–0.79: Fair
- 0.60–0.69: Poor
- 0.50–0.59: Fail (no better than chance)

---

## 5. Essential Statistical Tests

| Test | Purpose | When to use |
|------|---------|-------------|
| **McNemar's test** | Compares paired proportions (e.g., two diagnostic tests on the same patients) | Comparing two tests on identical subjects |
| **Cochran's Q test** | Extension of McNemar's for 3+ related tests | Comparing multiple tests on same subjects |
| **Cohen's Kappa** | Agreement between test and reference standard beyond chance | Reliability/agreement of a diagnostic test |
| **Fleiss' Kappa** | Agreement among 3+ raters/tests | Multiple raters or tests |
| **Z-test for difference in AUC** | Compares AUC of two ROC curves | DeLong's test for correlated ROC curves (same patients) |
| **Hosmer-Lemeshow test** | Calibration: agreement between predicted probabilities and observed frequencies | Logistic-regression-based risk scores |
| **Brier score** | Mean squared error of predicted probabilities | Overall accuracy of probability predictions |
| **Net Reclassification Improvement (NRI)** | Improvement in risk category assignment with a new test | Adding a new marker to an existing model |
| **Integrated Discrimination Improvement (IDI)** | Change in discrimination slope | Complement to NRI |

---

## 6. Prevalence Dependence (Critical)

Sensitivity and specificity are **independent of prevalence**, but **PPV and NPV depend strongly on prevalence**:

| Scenario | Effect |
|----------|--------|
| **Low prevalence** | Even with high specificity, PPV can be low (many false positives among rare positives). |
| **High prevalence** | NPV drops; more false negatives among common cases. |

**Bayesian updating**: Pre-test probability (prevalence) → apply LR+ or LR− → Post-test probability. Use Fagan's nomogram or Bayes' theorem manually.

---

## 7. Typical Workflow

1. **Define condition & reference standard** — the "gold standard" for truth (e.g., biopsy, culture, PCR).
2. **Collect paired data** — each subject gets both the index test and reference standard.
3. **Build the 2×2 table** — TP, FP, FN, TN counts.
4. **Compute metrics** — sensitivity, specificity, PPV, NPV, LR+, LR−, accuracy, DOR.
5. **Plot ROC curve & compute AUC** — assess discrimination across all cutoffs.
6. **Choose cutoff** — maximize Youden's J, or set based on clinical consequences (e.g., prioritize sensitivity for a fatal, treatable disease).
7. **Adjust for prevalence** — compute PPV/NPV at the target population's prevalence; use likelihood ratios for Bayesian updating.
8. **Assess reliability** — Kappa for agreement; inter-rater reliability if multiple readers.
9. **Compare tests** — McNemar's for paired tests; DeLong's for AUC comparison.
10. **Validate** — test in an independent cohort; assess calibration (Hosmer-Lemeshow, Brier score).

---

## 8. Example Scenario

A rapid antigen test for a virus is evaluated against PCR (reference standard) in 1,000 people (prevalence 10% = 100 true cases).
- **2×2 table**: TP = 85, FN = 15, FP = 90, TN = 810.
- **Sensitivity**: 85 / 100 = 85% (misses 15% of true cases).
- **Specificity**: 810 / 900 = 90%.
- **PPV**: 85 / (85 + 90) = 48.6% — despite 90% specificity, a positive test means only ~49% chance of true infection because prevalence is low.
- **NPV**: 810 / (810 + 15) = 98.2% — a negative test is very reassuring.
- **LR+**: 0.85 / 0.10 = 8.5 (moderate increase in odds).
- **LR−**: 0.15 / 0.90 = 0.17 (moderate decrease).
- **AUC**: 0.88 (good discrimination).
- **Cutoff choice**: If missing cases is dangerous, lower the cutoff to raise sensitivity (accept more false positives); Youden's J identifies the balance point.

**Clinical use**: Negative result effectively rules out infection (SnNOut); positive result should be confirmed with PCR given modest PPV at low prevalence.

---

## 9. Related Notes

- [[Classification Analysis]] — diagnostic testing is binary classification; sensitivity/specificity = recall/precision concepts.
- [[Predictive Analytics]] — risk scores and classifiers produce probabilities evaluated with these metrics.
- [[Reliability Analysis]] — Kappa and agreement statistics overlap with inter-rater reliability.
- [[Bayesian Statistics]] — pre-test to post-test probability updating is a direct Bayesian application.
- [[Experimental Design & A/B Testing]] — diagnostic accuracy studies are themselves studies requiring design and sample-size planning.
- [[Power Analysis & Sample Size]] — sample size for sensitivity/specificity depends on expected precision and prevalence.
