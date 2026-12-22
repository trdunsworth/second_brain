# Longitudinal Data Analysis

Longitudinal data analysis (also called **repeated measures analysis** or **panel data analysis**) handles data collected on the **same subjects or units at multiple time points**. It answers **"how do subjects change over time?"** and accounts for the fact that repeated observations on the same unit are correlated, violating the independence assumption of standard methods.

## 1. Goal & Key Questions

- How does the outcome change over time within subjects?
- Is there an overall time trend (growth, decline, stability)?
- Do different groups change differently over time (time × group interaction)?
- Which predictors explain between-subject differences and within-subject change?
- How much variability exists between subjects vs. within subjects over time?

---

## 2. Data Structures

| Structure | Description | Example |
|-----------|-------------|---------|
| **Wide format** | One row per subject; each time point is a separate column | Subject ID, baseline, month 3, month 6 |
| **Long format** | One row per subject per time point; time is a variable | Subject ID, time, outcome (repeated rows per subject) |
| **Balanced** | All subjects measured at the same time points | All patients at 0, 3, 6, 12 months |
| **Unbalanced** | Subjects have different numbers of measurements or time points | Clinic visits scheduled as needed |

> Long format is preferred for most modern models (mixed models, GEE).

---

## 3. Essential Longitudinal Methods

### A. Marginal Models (population-averaged)
| Method | Description | When to use |
|--------|-------------|-------------|
| **Generalized Estimating Equations (GEE)** | Models population-averaged mean; specifies working correlation structure (exchangeable, AR-1, unstructured, independent) | Primary interest is population-level effect; robust standard errors handle misspecified correlation |
| **Marginal regression with robust (sandwich) SEs** | Regression with cluster-robust standard errors | Simple approach when correlation is a nuisance |

### B. Mixed-Effects / Multilevel Models (subject-specific)
| Method | Description | When to use |
|--------|-------------|-------------|
| **Linear Mixed Model (LMM)** | Fixed effects (population) + random effects (subject intercepts/slopes); handles unbalanced data and missingness under MAR | Subject-specific trajectories; individual growth curves; primary interest in individual variation |
| **Generalized Linear Mixed Model (GLMM)** | LMM extension for non-normal outcomes (binary, count) | Repeated binary/count outcomes |
| **Random intercept model** | Subjects differ in baseline level only | Baseline differences are the main subject-level variation |
| **Random intercept + slope model** | Subjects differ in baseline and rate of change | Individual growth/decline rates vary |
| **Growth curve model** | LMM/SEM parameterized to estimate initial status and change over time | Developmental/aging research; change over time |

### C. Traditional Repeated Measures Approaches
| Method | Description | When to use |
|--------|-------------|-------------|
| **Repeated Measures ANOVA** | ANOVA with within-subjects factor (time) | Small number of time points; balanced data; sphericity holds |
| **Multivariate Approach to Repeated Measures (MANOVA)** | Treats each time point as a separate outcome | Violations of sphericity; small samples |

### D. Advanced / Causal Longitudinal Methods
| Method | Description | When to use |
|--------|-------------|-------------|
| **Cross-lagged panel model** | SEM estimating reciprocal effects over time | Causal direction between two variables across waves |
| **Latent growth curve model** | SEM-based growth modeling with latent intercept/slope | Measurement error in outcomes; multiple indicators |
| **Marginal structural models (MSM) / IPTW** | Causal inference with time-varying confounding | Time-varying treatment and confounders (epidemiology) |
| **Transition models** | Models probability of state at time t given state at t−1 | Markov-like processes; disease states, employment status |
| **Joint models** | Simultaneously models longitudinal outcome and time-to-event | Longitudinal biomarker + survival (e.g., CD4 count + AIDS) |

---

## 4. Essential Correlation Structures (for the within-subject covariance)

| Structure | Assumption | When to use |
|-----------|------------|-------------|
| **Independent** | No correlation | Observations treated as independent (not appropriate for true longitudinal data) |
| **Exchangeable (compound symmetry)** | Constant correlation between all time points | Stable correlation over time |
| **Autoregressive AR(1)** | Correlation decays with time lag ($\rho^{|t-s|}$) | Equally spaced observations; closer times more correlated |
| **Toeplitz** | Correlation depends on lag but not decaying parametrically | Flexible lag-dependent correlation |
| **Unstructured** | Every covariance estimated freely | Small number of time points; no assumptions |
| **Spatial / spatial-power** | Correlation decays with distance | Unequally spaced time points |

---

## 5. Essential Statistical Tests

| Test | Purpose | When to use |
|------|---------|-------------|
| **Mauchly's test of sphericity** | Tests equality of variances of differences (repeated measures ANOVA) | Repeated measures ANOVA; if violated use Greenhouse-Geisser/Huynh-Feldt correction or MANOVA |
| **Wald test** | Significance of fixed effects (time, group, time×group) in mixed/GEE models | Main and interaction effects |
| **Likelihood Ratio Test (LRT)** | Compares nested mixed models (e.g., random intercept vs. intercept+slope) | Model selection; testing random effects |
| **AIC / BIC** | Information criteria for comparing non-nested models | Choosing covariance structure, fixed effects |
| **Hausman test** | Compares fixed-effects vs. random-effects (panel econometrics) | Whether subject-specific effects are correlated with predictors |
| **Intraclass Correlation Coefficient (ICC)** | Proportion of total variance due to between-subject differences | Quantifies within-subject correlation; informs need for mixed models |

---

## 6. Essential Assumptions & Diagnostics

| Assumption | Check | Remedy |
|------------|-------|--------|
| **Correct mean model** | Residual plots; goodness-of-fit | Add time terms, interactions, non-linear time |
| **Correct covariance/correlation structure** | Compare AIC/BIC across structures; residual autocorrelation plots | Switch to AR-1, unstructured, Toeplitz |
| **Missing at Random (MAR) for mixed models / ML** | Compare completers vs. dropouts; sensitivity analysis | Multiple imputation; pattern-mixture models; selection models |
| **Missing Completely at Random (MCAR) for GEE consistency** | Little's MCAR test | GEE is valid under MAR with appropriate weights (inverse probability weighting) |
| **Normality of random effects / residuals (LMM)** | Q-Q plots of BLUPs and residuals | Transform outcome; GLMM; robust SEs |
| **No influential subjects** | Cook's distance, leverage by subject | Sensitivity analysis removing influential subjects |

---

## 7. Essential Outputs & Interpretation

| Output | Meaning |
|--------|---------|
| **Fixed-effect coefficients** | Population-average effect (GEE) or subject-specific effect conditional on random effects (mixed models). |
| **Time × Group interaction** | Whether change over time differs by group — the key test for treatment effectiveness in trials. |
| **Random intercept variance** | Between-subject variability in baseline. |
| **Random slope variance** | Between-subject variability in rate of change. |
| **Covariance (intercept–slope)** | Whether subjects with higher baselines change faster/slower. |
| **ICC** | Proportion of variance between subjects; high ICC = strong within-subject correlation. |
| **Estimated marginal means (EMMs)** | Model-based means at each time point by group, adjusted for covariates. |
| **Growth parameters** | Initial status (intercept) and rate of change (slope) per subject/population. |

---

## 8. Typical Workflow

1. **Restructure data** to long format (one row per subject per occasion).
2. **Plot spaghetti / spaghetti+summary** — individual trajectories plus mean trend by group.
3. **Choose modeling approach** — GEE (population-average inference) vs. mixed models (subject-specific, individual trajectories).
4. **Specify fixed effects** — time, group, covariates, time × group interaction.
5. **Specify random effects & covariance** — start with random intercept + unstructured or AR-1; compare via AIC/LRT.
6. **Handle missing data** — mixed models/ML valid under MAR; consider multiple imputation or IPW.
7. **Check assumptions** — residual plots, normality, influential subjects, covariance structure.
8. **Interpret** — fixed effects, interaction, variance components, ICC, predicted trajectories.
9. **Validate** — cross-validation, bootstrap, sensitivity to covariance structure and missing-data assumptions.

---

## 9. Example Scenario

A clinical trial measures depression (PHQ-9) at baseline, 8, and 24 weeks in 120 patients (60 drug, 60 placebo).
- **Spaghetti plot**: both groups decline, but drug group declines faster; substantial between-patient variability.
- **Model**: Linear mixed model with fixed effects for time (categorical), group, time×group; random intercept + random slope for time per subject; unstructured covariance.
- **Results**:
  - Main effect of time: significant (p < 0.001) — depression decreases overall.
  - Time × Group interaction: significant (p = 0.004) — drug group improves more.
  - At week 24, estimated marginal mean difference: −5.2 points (95% CI: −7.8 to −2.6), favoring drug.
  - Random intercept variance: large (between-subject differences in baseline).
  - Random slope variance: significant — patients improve at different rates.
  - ICC = 0.46 — 46% of variance is between subjects.
- **Missing data**: 18% dropout by week 24; mixed model uses all available data under MAR assumption; sensitivity with multiple imputation confirms results.
- **Conclusion**: Drug produces greater depression reduction over 24 weeks, with meaningful individual variation in response.

---

## 10. Related Notes

- [[Repeated Measures ANOVA]] (under Tests and Analyses > Parametric) — traditional approach for a few time points.
- [[Mixed-Effects Models]] — detailed treatment (if created separately).
- [[GEE]] — population-averaged longitudinal modeling (if created separately).
- [[Survival Analysis]] — joint models combine longitudinal and time-to-event data.
- [[Causal Inference]] — MSMs and g-methods handle time-varying confounding.
- [[Multivariate Analysis]] — repeated measures MANOVA is the multivariate approach.
- [[Missing Data]] — multiple imputation and MAR assumptions are central to longitudinal analysis.
