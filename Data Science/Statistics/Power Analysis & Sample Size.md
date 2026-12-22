# Power Analysis & Sample Size Determination

Power analysis helps researchers determine **how much data is needed** to detect an effect of a given size with a desired level of confidence, and to assess whether a study is adequately powered. It answers **"how many observations do I need?"** and **"what is the probability my test will detect a real effect?"**

## 1. Goal & Key Questions

- What sample size is needed to detect a meaningful effect with adequate power?
- What is the smallest effect size detectable with a fixed sample (minimum detectable effect)?
- If a study found a non-significant result, was it underpowered (Type II error risk)?
- How do alpha, power, effect size, and sample size trade off against each other?

---

## 2. Core Concepts

| Concept | Symbol | Definition | Typical Convention |
|---------|--------|------------|-------------------|
| **Type I error (false positive)** | α | Rejecting a true null hypothesis | 0.05 (5%) |
| **Type II error (false negative)** | β | Failing to reject a false null hypothesis | 0.20 (20%) |
| **Statistical Power** | 1 − β | Probability of detecting a true effect | 0.80 (80%) conventional minimum |
| **Effect size** | d, r, f, OR, HR, etc. | Magnitude of the phenomenon (standardized) | Small / medium / large (Cohen's benchmarks) |
| **Sample size** | n or N | Number of observations / participants | Determined by analysis |

### The Power Triangle
Power depends on four interrelated quantities:
- **α (significance level)**
- **Effect size**
- **Sample size (n)**
- **Power (1 − β)**

Given any three, the fourth is determined. This is the basis of all sample-size calculations.

---

## 3. Common Effect Size Measures

| Test / Context | Effect Size | Cohen's Benchmarks (approx.) |
|----------------|-------------|------------------------------|
| **t-test (two groups)** | Cohen's d | 0.2 small, 0.5 medium, 0.8 large |
| **t-test (paired)** | Cohen's d_z | 0.2 / 0.5 / 0.8 |
| **ANOVA** | Cohen's f | 0.1 small, 0.25 medium, 0.4 large |
| **Correlation / Regression** | Pearson r / f² | r: 0.1 small, 0.3 medium, 0.5 large; f²: 0.02 / 0.15 / 0.35 |
| **Chi-square / Contingency** | Cramér's V / w | V: 0.1 small, 0.3 medium, 0.5 large (df-dependent) |
| **Logistic Regression** | Odds Ratio (OR) | Context-dependent; OR = 1.5–2.0 often meaningful |
| **Survival (Cox)** | Hazard Ratio (HR) | Context-dependent |

---

## 4. Essential Power & Sample-Size Scenarios

| Scenario | What you solve for | Key inputs |
|----------|-------------------|------------|
| **A priori (prospective)** | Required sample size n | α, power, effect size, test type, allocation ratio, dropout rate |
| **Post-hoc (retrospective)** | Achieved power given observed n | α, observed effect size, actual n |
| **Minimum Detectable Effect (MDE)** | Smallest effect detectable with fixed n | α, power, n, test type |
| **Power curve** | Power as a function of n or effect size | α, test type; vary n or effect size |

---

## 5. Sample Size Formulas (Illustrative)

### Two-Sample t-test (equal groups)
$$n_{\text{per group}} = \frac{2(z_{1-\alpha/2} + z_{1-\beta})^2 \sigma^2}{\Delta^2}$$

Where:
- $\Delta$ = difference in means to detect
- $\sigma$ = common standard deviation
- $z$ = standard normal quantiles

Using Cohen's $d = \Delta / \sigma$:
$$n_{\text{per group}} = \frac{2(z_{1-\alpha/2} + z_{1-\beta})^2}{d^2}$$

### One-Way ANOVA (k groups)
Based on Cohen's $f$ and non-central F distribution; typically computed with software (G*Power, pwr package, SAS PROC POWER).

### Correlation
$$n \approx \frac{(z_{1-\alpha/2} + z_{1-\beta})^2}{0.5 \ln\left(\frac{1+r}{1-r}\right)^2} + 3$$
(Fisher's z transformation)

### Proportions (two independent proportions)
Based on pooled/unpooled variance; inputs: $p_1$, $p_2$, α, power.

### Survival / Log-Rank Test
Based on expected number of events, hazard ratio, accrual and follow-up time; events drive power more than total N.

### Multiple Regression
Based on $f^2 = R^2 / (1 - R^2)$, number of predictors, α, power.

> ⚠️ Exact formulas vary by test and assumptions; use dedicated software for final calculations.

---

## 6. Essential Software & Tools

| Tool | Description |
|------|-------------|
| **G*Power** | Free, widely used; t-tests, ANOVA, regression, correlations, chi-square, exact tests, survival |
| **R (pwr package)** | `pwr.t.test`, `pwr.anova.test`, `pwr.chisq.test`, `pwr.p.test`, `pwr.f2.test` |
| **R (WebPower)** | More complex designs (mediation, longitudinal, SEM, multilevel) |
| **SAS (PROC POWER)** | Industrial-strength power analysis |
| **PASS / NCSS** | Comprehensive commercial software |
| **Stata (power, sampsi)** | Built-in power and sample-size commands |
| **Python (statsmodels)** | `statsmodels.stats.power` module |

---

## 7. Key Adjustments & Inflations

| Adjustment | Purpose | Typical Impact |
|------------|---------|----------------|
| **Dropout / attrition inflation** | Divide by expected retention (e.g., n / 0.85 for 15% dropout) | Increases required n |
| **Allocation ratio** | Unequal group sizes (e.g., 2:1 treatment:control) | Total n increases vs. 1:1 for same power |
| **Multiple comparisons** | Adjust α (Bonferroni, Holm, FDR) | Reduces per-test α → increases n |
| **Clustering / design effect** | Multiply by design effect $1 + (m-1)\text{ICC}$ | Cluster-randomized trials need much larger n |
| **Finite population correction** | Reduce n when sampling a large fraction of a small population | Decreases n |
| **Validity / reliability correction** | Adjust for measurement error attenuating effects | Increases n |
| **Interim analyses** | Alpha spending (O'Brien-Fleming, Pocock) | Slight n increase; allows early stopping |

---

## 8. Typical Workflow

1. **Define the primary hypothesis and test** — t-test, ANOVA, regression, chi-square, survival, etc.
2. **Specify α** — usually 0.05 (one- or two-tailed).
3. **Choose target power** — 0.80 conventional; 0.90 for high-stakes trials.
4. **Estimate the effect size** — from pilot data, prior studies, meta-analysis, or the smallest clinically meaningful difference (do not use the observed effect from the same study).
5. **Account for design features** — allocation ratio, clustering, repeated measures, dropout.
6. **Calculate required n** — using software or formulas.
7. **Inflate for dropout** — divide by expected retention rate.
8. **Round up** — always round up to the next whole number (and consider block sizes for randomization).
9. **Sensitivity analysis** — vary effect size, α, power to see how n changes.
10. **Document assumptions** — record all inputs for reproducibility and grant/IRB review.

---

## 9. Example Scenario

A researcher plans a two-arm RCT to test whether a new drug lowers systolic blood pressure.
- **Test**: two-sample t-test, two-tailed, α = 0.05.
- **Target power**: 0.80.
- **Effect size**: Prior meta-analysis suggests mean difference = 6 mmHg with pooled SD = 12 → Cohen's d = 0.5 (medium).
- **Calculation**: n per group ≈ 64 (total 128).
- **Allocation**: 1:1 (equal).
- **Dropout**: expected 15% → inflate: 64 / 0.85 ≈ 76 per group.
- **Final target**: 76 per group = **152 total**.
- **Sensitivity**: If true effect is d = 0.4 (smaller), n per group rises to ~100 (total 200 after dropout inflation).
- **Post-hoc check**: If the completed study finds p = 0.08 with n = 152, compute observed power — if low, the non-significant result may reflect underpowering rather than no effect.

---

## 10. Common Pitfalls

- **Using the observed effect from the same study** for post-hoc power — circular and uninformative ("observed power" is determined by the p-value).
- **Ignoring dropout** — the analyzed sample ends up underpowered.
- **Powering on an unrealistically large effect** — overoptimistic pilot or literature estimates lead to underpowered studies.
- **Only considering α, ignoring β** — a study can be well-controlled for false positives yet powerless to detect real effects.
- **Treating 0.80 power as a guarantee** — there is still a 20% chance of missing a true effect.
- **Ignoring clustering** — cluster-randomized or multilevel designs need far larger samples than simple formulas suggest.

---

## 11. Related Notes

- [[Inferential Statistics]] — hypothesis testing, Type I/II error, and significance testing.
- [[Hypothesis Testing Framework]] — formal structure of null/alternative hypotheses.
- [[Meta-Analysis]] — provides effect-size estimates for planning new studies.
- [[Experimental Design & A/B Testing]] — power analysis is essential before running experiments.
- [[Reliability Analysis]] — measurement error attenuates effect sizes and reduces power.
- [[Descriptive Statistics]] — means and SDs from descriptive summaries feed effect-size estimates.
