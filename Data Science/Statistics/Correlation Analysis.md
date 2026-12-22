# Correlation Analysis

Correlation analysis measures the **strength and direction of the relationship** between two or more variables. It answers **"how strongly are variables related?"** and **"as one variable changes, does the other change in the same or opposite direction?"** Correlation quantifies association but **does not imply causation**.

## 1. Goal & Key Questions

- Are two variables associated, and how strongly?
- Is the relationship positive (both increase) or negative (one increases as the other decreases)?
- Is the relationship linear or monotonic?
- How do multiple variables relate to each other simultaneously (correlation structure)?
- Does the relationship hold after controlling for other variables (partial correlation)?

---

## 2. Essential Correlation Coefficients

| Coefficient | Type of Data | What it measures | Range | When to use |
|-------------|--------------|------------------|-------|-------------|
| **Pearson (r)** | Continuous, approx. normal, linear | Strength/direction of **linear** relationship | −1 to +1 | Linear relationships, no major outliers |
| **Spearman (ρ)** | Ordinal, continuous, non-normal, monotonic | Strength/direction of **monotonic** relationship (rank-based) | −1 to +1 | Non-linear but monotonic; ordinal data; outliers present |
| **Kendall's tau (τ)** | Ordinal, small samples, tied ranks | Concordance/discordance of pairs | −1 to +1 | Small samples, many tied ranks, non-parametric |
| **Point-biserial** | One continuous, one true dichotomous | Correlation between continuous and binary variable | −1 to +1 | Continuous vs. binary (e.g., test score vs. pass/fail) |
| **Phi (φ)** | Two true dichotomous variables | Association between two binary variables | −1 to +1 | 2×2 contingency tables (equivalent to Pearson for binary-binary) |
| **Partial correlation** | Continuous, controlling for covariates | Correlation between X and Y **removing the effect of Z** | −1 to +1 | When a third variable may confound the X–Y relationship |
| **Semi-partial (part) correlation** | Continuous, controlling for covariates | Unique contribution of X to Y after removing Z from X only | −1 to +1 | Assessing unique predictive contribution |
| **Canonical correlation** | Two sets of continuous variables | Correlation between linear combinations of two variable sets | 0 to +1 | Multivariate: set of X's vs. set of Y's |

---

## 3. Essential Statistical Tests

| Test | Purpose | When to use |
|------|---------|-------------|
| **Test of significance for Pearson r** | $t = r\sqrt{\frac{n-2}{1-r^2}}$; tests $H_0: \rho = 0$ | Determining if a linear correlation is statistically different from zero |
| **Test for Spearman ρ** | Approximate t-test or permutation test | Determining if a monotonic correlation is significant |
| **Test for Kendall's τ** | z-test or exact test for small samples | Non-parametric significance of association |
| **Comparison of two correlation coefficients** | Fisher's z-transformation: $z = \frac{1}{2}\ln\frac{1+r}{1-r}$ | Comparing r from two independent samples |
| **Steiger's test** | Compares dependent correlations (e.g., r(X,Y) vs. r(X,Z) from same sample) | Comparing correlations that share a variable |
| **Bartlett's test of sphericity** | Tests whether correlation matrix is an identity matrix | Prerequisite for factor analysis / PCA |
| **Kaiser-Meyer-Olkin (KMO) measure** | Measures sampling adequacy for factor analysis | Prerequisite for factor analysis (KMO > 0.6 acceptable) |
| **Chi-square test of independence** | Association in contingency tables | Categorical vs. categorical (complementary to correlation) |

---

## 4. Essential Outputs & Interpretation

| Output | Meaning |
|--------|---------|
| **Correlation coefficient (r, ρ, τ)** | Magnitude = strength; sign = direction. +1 = perfect positive, −1 = perfect negative, 0 = no linear/monotonic association. |
| **Coefficient of determination (R² = r²)** | Proportion of variance in Y explained by X (simple linear context); easier to interpret practically. |
| **p-value** | Probability of observing this correlation under $H_0: \rho = 0$; small p (< 0.05) suggests the association is unlikely due to chance. |
| **Confidence interval** | Plausible range for the true population correlation. |
| **Correlation matrix** | Square table of pairwise correlations among many variables; use color heatmap for visualization. |
| **Partial correlation coefficient** | X–Y relationship after removing linear effect of control variable(s). |

### Rule of Thumb for Magnitude (context-dependent)
- 0.00–0.19: very weak
- 0.20–0.39: weak
- 0.40–0.59: moderate
- 0.60–0.79: strong
- 0.80–1.00: very strong

---

## 5. Key Assumptions & Pitfalls

| Issue | Description | Remedy |
|-------|-------------|--------|
| **Correlation ≠ Causation** | Association may reflect confounding, reverse causation, or coincidence | Use experimental design or causal inference methods |
| **Linearity assumption (Pearson)** | Pearson only detects linear relationships; curvilinear relationships may show r ≈ 0 | Inspect scatter plots; use Spearman or polynomial terms |
| **Outliers** | A single outlier can dramatically inflate or deflate Pearson r | Use Spearman/Kendall; robust correlation; Winsorize |
| **Restricted range** | Limited variability in one variable attenuates correlation | Collect fuller range of data |
| **Ecological fallacy** | Group-level correlations may not hold at individual level | Analyze at appropriate level of inference |
| **Spurious correlation** | Two variables correlate because both relate to a third variable | Use partial correlation; control for confounders |
| **Multiple testing** | Testing many pairwise correlations inflates Type I error | Apply Bonferroni, Holm-Bonferroni, or FDR (Benjamini-Hochberg) correction |

---

## 6. Typical Workflow

1. **Inspect scatter plots** for every pair of continuous variables — check linearity, direction, outliers.
2. **Choose the right coefficient** — Pearson (linear, normal), Spearman/Kendall (monotonic, ordinal, non-normal), point-biserial (continuous-binary).
3. **Compute the correlation matrix** for all variable pairs; visualize as a heatmap.
4. **Test significance** — obtain p-values for each coefficient.
5. **Adjust for multiple comparisons** — if testing many pairs, control the family-wise error rate or false discovery rate.
6. **Compute partial correlations** — where confounding variables are suspected.
7. **Interpret** — report coefficient, direction, magnitude, p-value, and confidence interval; avoid causal language.
8. **Use results** — inform variable selection for regression, identify multicollinearity, or generate hypotheses.

---

## 7. Example Scenario

A marketing analyst examines relationships among customer age, income, spend, and website visits.
- **Scatter plots**: Spend vs. income looks linear; spend vs. age appears curvilinear (young and old spend less).
- **Pearson correlations**: Income–spend r = 0.48 (p < 0.001, moderate positive); age–spend r = 0.09 (p = 0.12, weak, non-significant).
- **Spearman correlation**: Age–spend ρ = 0.31 (p < 0.001) — reveals a monotonic relationship Pearson missed.
- **Partial correlation**: Controlling for income, age–spend partial r = 0.14 (p = 0.04) — some age effect remains beyond income.
- **Multicollinearity check**: Income and education r = 0.62 — moderately correlated; consider this when building a regression model.
- **Multiple testing**: 6 pairwise tests → apply Benjamini-Hochberg FDR correction.

**Conclusion**: Income and spend are moderately positively associated; age shows a non-linear/monotonic pattern; control for income when studying age effects.

---

## 8. Related Notes

- [[Regression Analysis]] — correlation measures association; regression models and predicts the relationship.
- [[Exploratory Data Analysis (EDA)]] — scatter plots and correlation matrices are core EDA tools.
- [[Probability Distributions]] — normality assumption informs Pearson vs. Spearman choice.
- [[Dimensionality Reduction & Factor Analysis]] — correlation matrices are the input to PCA and factor analysis.
- [[Multivariate Analysis]] — canonical correlation extends correlation to sets of variables.
- [[Inferential Statistics]] — hypothesis tests on correlation coefficients are inferential procedures.
