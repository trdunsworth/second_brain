# Meta-Analysis

Meta-analysis is a statistical method for **systematically combining the results of multiple independent studies** that address the same research question. It answers **"what is the overall effect across studies?"** and produces a more precise estimate than any single study by increasing effective sample size.

## 1. Goal & Key Questions

- What is the pooled/overall effect size across all studies?
- Is the effect consistent across studies, or does it vary (heterogeneity)?
- Which study-level characteristics explain differences in effects (moderators)?
- Is there evidence of publication bias (missing non-significant studies)?
- How precise is the combined estimate (confidence interval)?

---

## 2. Essential Steps in a Meta-Analysis

| Step | Description |
|------|-------------|
| **1. Define the question & eligibility criteria** | PICOS: Population, Intervention, Comparison, Outcome, Study design |
| **2. Systematic literature search** | Search multiple databases; document search strategy (PRISMA guidelines) |
| **3. Study selection & data extraction** | Dual independent screening; extract effect sizes, sample sizes, standard errors, study characteristics |
| **4. Risk-of-bias / quality assessment** | Assess each study (e.g., Cochrane RoB 2 for trials, ROBINS-I for observational) |
| **5. Choose effect size metric** | Depends on outcome type (see below) |
| **6. Select fixed-effect vs. random-effects model** | Based on heterogeneity assumption |
| **7. Compute pooled effect & confidence interval** | Weight studies by inverse variance |
| **8. Assess heterogeneity** | Cochran's Q, I², τ² |
| **9. Moderator / subgroup analysis** | Meta-regression or subgroup comparisons |
| **10. Assess publication bias** | Funnel plot, Egger's test, Begg's test, trim-and-fill |
| **11. Sensitivity analysis** | Leave-one-out, influence analysis, alternative models |

---

## 3. Essential Effect Size Measures

| Outcome Type | Effect Size | When to use |
|--------------|-------------|-------------|
| **Continuous (means)** | Mean Difference (MD), Standardized Mean Difference (SMD / Cohen's d, Hedges' g) | Same scale across studies → MD; different scales → SMD |
| **Binary (proportions)** | Risk Ratio (RR), Odds Ratio (OR), Risk Difference (RD) | Clinical trials, epidemiology; OR common in case-control |
| **Time-to-event** | Hazard Ratio (HR), log(HR) | Survival analysis studies |
| **Correlations** | Pearson r, Fisher's z-transformed r | Observational association studies |
| **Proportions (single)** | Logit-transformed proportion | Single-arm studies |

---

## 4. Essential Meta-Analytic Models

| Model | Assumption | When to use |
|-------|------------|-------------|
| **Fixed-Effect Model** | All studies share one true effect; differences due only to sampling error | Homogeneous studies; identical populations/methods |
| **Random-Effects Model** | True effects vary across studies; observed effect = mean + between-study variance + sampling error | Most real-world meta-analyses; studies differ in populations, settings, methods |
| **Mixed-Effects (Meta-Regression)** | Random effects + moderators explaining between-study variation | Investigating study-level covariates (e.g., dose, duration, year) |

### Weighting
Studies are typically weighted by **inverse variance** ($w_i = 1 / SE_i^2$), so larger and more precise studies contribute more to the pooled estimate.

---

## 5. Essential Statistical Tests & Heterogeneity Metrics

| Test / Metric | Formula / Meaning | Interpretation |
|---------------|-------------------|----------------|
| **Cochran's Q** | Weighted sum of squared deviations of study effects from pooled effect | Tests null of homogeneity (significant Q = heterogeneity present) |
| **I² statistic** | $I^2 = \frac{Q - df}{Q} \times 100\%$ | % of total variation due to heterogeneity rather than chance: 0–40% = might not be important; 30–60% = moderate; 50–90% = substantial; 75–100% = considerable |
| **τ² (tau-squared)** | Estimated between-study variance | Used in random-effects models; larger τ² = more heterogeneity |
| **τ (tau)** | Square root of τ²; standard deviation of true effects across studies | On the effect-size scale |
| **Prediction interval** | Range where true effect of a new study is expected to fall | More informative than CI when heterogeneity is high |

### Publication Bias Tests
| Test | Description | When to use |
|------|-------------|-------------|
| **Funnel plot** | Scatter of effect size vs. precision (SE or 1/SE); asymmetry suggests bias | Visual assessment (10+ studies) |
| **Egger's regression test** | Regression of standard normal deviate on precision | Detects small-study effects / publication bias (continuous outcomes) |
| **Begg's rank correlation** | Rank correlation between effect size and variance | Non-parametric alternative to Egger's |
| **Trim-and-fill method** | Imputes missing studies to restore funnel symmetry; adjusts pooled estimate | Sensitivity analysis for publication bias |
| **P-curve / p-uniform** | Distribution of significant p-values | Detects evidential value / p-hacking |

### Moderator Analysis
| Method | Description | When to use |
|--------|-------------|-------------|
| **Subgroup analysis** | Separate meta-analyses within subgroups (e.g., by dose, region) | Categorical moderators; limited number of subgroups |
| **Meta-regression** | Weighted regression of effect size on study-level covariates | Continuous or multiple moderators; 10+ studies recommended |

---

## 6. Essential Visualizations

| Visualization | Purpose |
|---------------|---------|
| **Forest plot** | Shows each study's effect size with CI, plus pooled estimate and CI; the standard meta-analysis display |
| **Funnel plot** | Assesses publication bias / small-study effects |
| **Galbraith (radial) plot** | Detects outliers and assesses heterogeneity |
| **L'Abbe plot** | For binary outcomes: event rates in treatment vs. control arms |
| **Cumulative forest plot** | Shows how pooled estimate evolves as studies are added (e.g., chronologically) |

---

## 7. Typical Workflow

1. **Register a protocol** (e.g., PROSPERO) to reduce bias.
2. **Search & screen** studies per PRISMA; document in a PRISMA flow diagram.
3. **Extract data**: effect size, standard error/variance, sample size, study characteristics, risk of bias.
4. **Choose effect size** and compute or convert to a common metric (e.g., convert OR to log(OR)).
5. **Assess heterogeneity**: Q test, I², τ²; inspect forest plot.
6. **Select model**: random-effects is usually default unless homogeneity is strongly supported.
7. **Compute pooled effect** with confidence interval and prediction interval.
8. **Investigate heterogeneity** via subgroup analysis / meta-regression.
9. **Assess publication bias**: funnel plot, Egger's test, trim-and-fill.
10. **Sensitivity analyses**: leave-one-out, influence diagnostics, excluding high-risk-of-bias studies.
11. **Report**: PRISMA-compliant methods, forest plot, pooled estimate, heterogeneity, bias assessment, GRADE certainty of evidence.

---

## 8. Example Scenario

A meta-analysis of 12 randomized trials examines whether a drug reduces systolic blood pressure.
- **Effect size**: Mean difference (mmHg) = drug minus placebo; negative = reduction.
- **Heterogeneity**: Q = 28.4 (df = 11, p = 0.003), I² = 61% → substantial heterogeneity → random-effects model.
- **Pooled effect**: MD = −7.2 mmHg (95% CI: −9.1 to −5.3); prediction interval: −13.4 to −1.0.
- **Moderator**: Meta-regression shows higher baseline blood pressure predicts larger reduction (p = 0.02).
- **Publication bias**: Funnel plot asymmetric; Egger's test p = 0.04; trim-and-fill adjusts pooled MD to −6.5 mmHg.
- **Conclusion**: The drug reduces systolic BP by ~7 mmHg on average, but effects vary across studies and smaller studies show larger effects (possible publication bias).

---

## 9. Related Notes

- [[Systematic Review]] — meta-analysis is the statistical component of a systematic review (not yet created as separate note).
- [[Hazard Ratio]] / [[Odds Ratio]] — effect size measures used in meta-analysis (survival / binary outcomes).
- [[Cochran's Q]] — heterogeneity test (lives under Non-Parametric tests).
- [[Regression Analysis]] — meta-regression is a weighted regression technique.
- [[Inferential Statistics]] — pooled estimates, CIs, and hypothesis tests are inferential procedures.
- [[Power Analysis & Sample Size]] — informs the precision of the pooled estimate.
