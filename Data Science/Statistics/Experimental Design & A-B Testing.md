# Experimental Design & A-B Testing

Experimental design is the plan for assigning subjects or units to treatment conditions so that **valid causal conclusions** can be drawn. A-B testing is the applied, industry form of a two-arm randomized experiment (typically online/product settings). Both answer **"does this intervention cause a change in the outcome?"**

## 1. Goal & Key Questions

- Does the treatment cause a change in the outcome (causal effect)?
- How large is the effect (effect size)?
- Is the effect statistically significant and practically meaningful?
- Are the treatment groups comparable at baseline (no confounding)?
- How many subjects are needed to detect the effect (power)?

---

## 2. Core Principles of Experimentation

| Principle | Description |
|-----------|-------------|
| **Randomization** | Assign units to treatment/control by chance; balances known and unknown confounders on average; the foundation of causal inference |
| **Replication** | Multiple units per condition; reduces impact of random variation and improves precision |
| **Blocking / Stratification** | Group similar units together, then randomize within blocks; controls for known nuisance variables (e.g., site, age, device) |
| **Control group** | Provides the counterfactual: what would have happened without treatment |
| **Placebo / sham** | Controls for expectancy and placebo effects in medical/behavioral trials |
| **Blinding** | Participants, caregivers, or outcome assessors unaware of assignment; reduces bias |
| **Controlling confounding** | Randomization + design features prevent mixing of treatment effect with other influences |

---

## 3. Essential Experimental Designs

| Design | Description | When to use |
|--------|-------------|-------------|
| **Completely Randomized Design (CRD)** | Units randomly assigned to treatments; simplest design | Homogeneous population; no obvious blocking variables |
| **Randomized Block Design** | Randomize within blocks of similar units; blocks are a factor in the model | Known nuisance variable (site, batch, litter) |
| **Factorial Design** | Two or more factors varied simultaneously; tests main effects + interactions | Investigating multiple factors and whether they interact (e.g., drug × dose) |
| **2^k Factorial** | k factors at 2 levels each | Screening many factors efficiently |
| **Fractional Factorial** | Subset of full factorial | Large number of factors; run-size constraints |
| **Latin Square** | Controls for two blocking variables simultaneously | Field experiments, agriculture, two nuisance dimensions |
| **Split-Plot Design** | Hard-to-change factor applied to large plots, easy-to-change factor within | Industrial/process experiments; nested randomization |
| **Repeated Measures / Crossover** | Each unit receives multiple treatments in sequence | Chronic conditions; fewer units needed; watch for carryover effects |
| **Cluster-Randomized Trial** | Groups (clusters) randomized, not individuals | Contamination risk (e.g., schools, villages); requires cluster-aware analysis |
| **A-B Test** | Two variants (A = control, B = treatment) randomized to users/sessions | Web/product optimization; typically one metric at a time |
| **A-B/n Test** | One control, multiple variants | Testing several alternatives against control |
| **Multivariate Test (MVT)** | Multiple elements changed simultaneously | Landing page optimization; requires factorial design |

---

## 4. Threats to Validity

| Threat | Description | Remedy |
|--------|-------------|--------|
| **Selection bias** | Groups differ systematically at baseline | Randomization; check balance |
| **Confounding** | A third variable affects both treatment and outcome | Randomization; blocking; adjustment in analysis |
| **History** | External events during the study affect outcomes | Concurrent control group |
| **Maturation** | Natural change over time (growth, fatigue) | Control group; randomization |
| **Testing / instrumentation** | Repeated measurement changes performance or measure changes | Alternate forms; blinded assessors |
| **Regression to the mean** | Extreme scores move toward average on retest | Control group; avoid selecting on extreme baseline |
| **Attrition / dropout** | Differential loss to follow-up by group | Intent-to-treat analysis; track and report attrition |
| **Contamination / spillover** | Control group exposed to treatment | Cluster randomization; geographic separation |
| **Hawthorne / observer effect** | Behavior changes because people know they're studied | Blinding; placebo control |
| **Carryover effect** | Treatment effect persists into next period (crossover) | Washout period; adequate randomization of order |

---

## 5. Essential Statistical Tests & Analysis

| Test | Purpose | When to use |
|------|---------|-------------|
| **Two-sample t-test** | Compare means between two independent groups | Simple A-B test, continuous outcome, normal |
| **Welch's t-test** | t-test without equal-variance assumption | Unequal variances or sample sizes |
| **Mann-Whitney U test** | Non-parametric comparison of two groups | Ordinal or non-normal continuous outcome |
| **ANOVA** | Compare means across 3+ groups | A-B/n test with > 2 variants |
| **Factorial ANOVA** | Main effects and interactions | Factorial designs |
| **Chi-square test of independence** | Compare proportions (e.g., conversion rate) | Binary outcome, A-B test |
| **Two-proportion z-test** | Difference in conversion/proportion rates | A-B test with binary metric |
| **Difference-in-Differences (DiD)** | Change in treatment group minus change in control | Quasi-experimental; non-randomized rollout |
| **ANCOVA** | Adjust post-treatment outcome for baseline covariate | Increases precision; controls imbalance |
| **Linear Mixed Model** | Clustered/repeated data | Cluster-randomized trials; repeated measures |
| **Sequential testing** | Analyze data as it accumulates, with early stopping | A-B testing platforms; group-sequential methods |

### Causal Estimands
| Estimand | Definition |
|----------|------------|
| **ATE (Average Treatment Effect)** | Average effect across the whole population |
| **ATT (Average Treatment effect on the Treated)** | Effect among those actually treated |
| **ITT (Intent-to-Treat)** | Analyze by assigned group regardless of adherence — preserves randomization |
| **Per-Protocol** | Analyze only completers/adherers — biased if adherence related to outcome |

---

## 6. A-B Testing Specifics

| Concept | Description |
|---------|-------------|
| **Unit of randomization** | User, session, page view, device — must match unit of analysis (avoid ratio metrics mismatch) |
| **Primary metric (North Star)** | The one metric that determines success (avoid "metric fishing") |
| **Guardrail metrics** | Metrics that must not degrade (e.g., page load time, error rate) |
| **Novelty / primacy effects** | Users react to change simply because it's new; run tests long enough |
| **Network effects / interference** | Users in different groups interact (e.g., marketplace); violates independence |
| **Sample ratio mismatch (SRM)** | Observed split deviates from expected (e.g., 50/50) — indicates randomization or data pipeline bug |
| **Peeking problem** | Checking results repeatedly and stopping early → inflated Type I error; use sequential methods or fixed horizon |
| **Multiple comparisons** | Testing many metrics → false discoveries; apply Bonferroni/Holm/FDR or hierarchical testing |
| **Sequential analysis** | Group-sequential designs with alpha spending (e.g., O'Brien-Fleming) permit early stopping |

---

## 7. Power & Sample Size in Experiments

- Power analysis (see [[Power Analysis & Sample Size]]) is done **before** the experiment.
- Inputs: α (usually 0.05), power (0.80), minimum detectable effect (MDE), baseline metric value, variance, allocation ratio.
- For proportions (conversion): depends on baseline rate and expected lift.
- For continuous metrics: depends on mean and standard deviation.
- Always inflate for expected traffic allocation, dropout, and multiple variants.

---

## 8. Typical Workflow

1. **Formulate hypothesis** — specific, directional (one-tailed) or non-directional (two-tailed), with predicted effect size.
2. **Choose design** — A-B, A-B/n, factorial, cluster-randomized, crossover.
3. **Define randomization unit and ratio** — user-level 50/50 is common; ensure unit of analysis matches.
4. **Select metrics** — one primary metric, guardrail metrics, secondary metrics.
5. **Calculate sample size / duration** — power analysis based on MDE, baseline, variance.
6. **Implement randomization** — hash-based (user ID mod N) for consistent assignment; check SRM.
7. **Run experiment** — fixed horizon or sequential; avoid peeking unless using sequential methods.
8. **Check balance** — compare pre-treatment covariates across groups (should be similar due to randomization).
9. **Analyze** — t-test / z-test / ANOVA / regression; ITT principle; report effect size, CI, p-value.
10. **Check assumptions** — normality, equal variance, independence (no interference).
11. **Make decision** — launch, iterate, or kill based on primary metric and guardrails.
12. **Document** — hypothesis, design, metrics, results, decision, lessons learned.

---

## 9. Example Scenario

An e-commerce team tests a new checkout button color (A = blue control, B = green variant).
- **Primary metric**: checkout completion rate (conversion).
- **Baseline rate**: 12.0%.
- **MDE**: relative lift of 5% (to 12.6%).
- **Power analysis**: α = 0.05, power = 0.80, two-proportion z-test → ~39,000 users per variant (78,000 total).
- **Randomization**: userId mod 2 → 50/50 split; stable across sessions.
- **Guardrail metrics**: page load time, error rate, support tickets.
- **Run**: fixed horizon of 2 weeks; no peeking.
- **SRM check**: observed split is 49.8% / 50.2% → acceptable.
- **Results**: B = 12.5% vs. A = 12.0%; two-proportion z-test p = 0.04; 95% CI for lift: 0.1% to 1.0%.
- **Decision**: Effect is statistically significant but at the low end of the MDE; guardrails pass → roll out B, monitor long-term retention.

---

## 10. Related Notes

- [[Power Analysis & Sample Size]] — calculating how many units are needed before the experiment.
- [[Inferential Statistics]] — hypothesis tests, p-values, confidence intervals used to analyze experiments.
- [[Hypothesis Testing Framework]] — formal null/alternative hypothesis structure.
- [[Causal Inference]] — experiments are the gold standard for causal claims; ITT, ATE, ATT estimands.
- [[Sequential Analysis]] — early-stopping methods for A-B testing platforms.
- [[Longitudinal Data Analysis]] — repeated-measures and crossover designs.
- [[Reliability Analysis]] — reliable outcome metrics are required to detect true effects.
