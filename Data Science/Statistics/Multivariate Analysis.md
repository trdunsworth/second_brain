# Multivariate Analysis

Multivariate analysis refers to statistical methods that **simultaneously analyze multiple variables** on multiple observations. It answers questions about the **joint structure, relationships, and differences among many variables** rather than one variable at a time. It is used for describing patterns, comparing groups on multiple outcomes, and reducing complexity.

## 1. Goal & Key Questions

- How do multiple outcome variables relate to each other and to predictors simultaneously?
- Do groups differ on a combination of multiple dependent variables?
- What underlying structure explains the correlations among many variables?
- Which observations are outliers in multidimensional space?
- Can we classify or predict group membership using multiple predictors?

---

## 2. Essential Multivariate Methods

### A. Comparing Groups on Multiple Outcomes
| Method | Description | When to use |
|--------|-------------|-------------|
| **MANOVA** (Multivariate ANOVA) | Extends ANOVA to multiple dependent variables; tests whether group mean vectors differ | Several correlated DVs; one or more categorical IVs |
| **MANCOVA** | MANOVA with covariates | Adjusting for continuous covariates when comparing groups on multiple DVs |
| **Hotelling's T²** | Multivariate extension of the two-sample t-test; compares mean vectors of two groups | Two groups, multiple continuous outcomes |
| **Discriminant Analysis (LDA / QDA)** | Finds linear combinations that maximally separate predefined groups | Classification into known groups using multiple predictors |
| **Multiple Discriminant Analysis** | Discriminant analysis with more than two groups | Multi-group classification |

### B. Modeling Relationships Among Multiple Variables
| Method | Description | When to use |
|--------|-------------|-------------|
| **Multiple Regression** | One DV, multiple IVs (see [[Regression Analysis]]) | Predicting one outcome from many predictors |
| **Multivariate Multiple Regression** | Multiple DVs, multiple IVs simultaneously | Several correlated outcomes predicted by same predictors |
| **Canonical Correlation Analysis (CCA)** | Finds linear combinations of two variable sets that are maximally correlated | Relating a set of X's to a set of Y's |
| **Structural Equation Modeling (SEM)** | Combines factor analysis and path models; models latent and observed variables with causal paths | Theory testing with latent constructs, mediation, multiple indicators |
| **Path Analysis** | Observed-variable subset of SEM; direct/indirect effects among measured variables | Hypothesized directional relationships among observed variables |

### C. Describing Structure & Reducing Dimensionality
| Method | Description | When to use |
|--------|-------------|-------------|
| **Principal Component Analysis (PCA)** | Linear combinations capturing maximum variance | Data reduction, visualization, preprocessing |
| **Factor Analysis (Exploratory / Confirmatory)** | Identifies latent factors underlying observed correlations | Finding underlying constructs (e.g., intelligence, satisfaction) |
| **Correspondence Analysis** | Visualizes relationships between categorical variables | Contingency tables, brand perception mapping |
| **Multidimensional Scaling (MDS)** | Represents objects in low-dimensional space based on distances/dissimilarities | Perceptual mapping, similarity data |
| **Cluster Analysis** | Groups observations based on similarity (see [[Cluster Analysis]]) | Segmentation, unsupervised grouping |

### D. Multivariate Tests for Assumptions
| Test | Purpose | When to use |
|------|---------|-------------|
| **Box's M test** | Equality of covariance matrices across groups | MANOVA / discriminant analysis assumption |
| **Mauchly's test of sphericity** | Equality of variances of differences (repeated measures) | Repeated measures MANOVA / ANOVA |
| **Levene's test (multivariate)** | Homogeneity of variance-covariance | MANOVA assumption |
| **Wilks' Lambda** | MANOVA test statistic: ratio of within-group to total sum of squares and cross-products | Overall MANOVA significance |
| **Pillai's Trace, Hotelling's Trace, Roy's Largest Root** | Alternative MANOVA test statistics | Robustness when assumptions violated (Pillai's most robust) |

---

## 3. Essential Assumptions & Diagnostics

| Assumption | Check | Remedy if violated |
|------------|-------|--------------------|
| **Multivariate normality** | Mardia's test, Q-Q plots of Mahalanobis distances, Henze-Zirkel | Transform variables; robust methods; larger samples |
| **Linearity** | Scatterplot matrices; residual plots | Transform variables; add polynomial terms |
| **Homoscedasticity / homogeneity of covariance matrices** | Box's M, Levene's | Use Pillai's trace (robust); heteroscedastic-consistent methods |
| **Absence of multicollinearity / singularity** | VIF, tolerance, condition index, determinant of correlation matrix | Remove redundant variables; PCA; ridge |
| **Independence of observations** | Study design; Durbin-Watson for ordered data | Mixed models; GEE; clustered standard errors |
| **Adequate sample size** | Rule of thumb: 10–20 observations per variable; more for complex SEM | Collect more data; simplify model |

---

## 4. Essential Outputs & Interpretation

| Output | Meaning |
|--------|---------|
| **Mean vector** | Vector of means for each variable within a group. |
| **Variance-covariance matrix** | Variances on diagonal, covariances off-diagonal; describes joint spread. |
| **Correlation matrix** | Standardized covariances; pairwise linear relationships among all variables. |
| **Mahalanobis distance** | Multivariate distance of an observation from the mean, accounting for correlations; used for outlier detection. |
| **Canonical variates / canonical correlations** | Linear combinations of variables; correlation between variate pairs (CCA). |
| **Factor loadings** | Correlations between observed variables and latent factors. |
| **Eigenvalues** | Amount of variance explained by each component/factor. |
| **Discriminant functions** | Linear combinations that separate groups; coefficients show variable contributions. |
| **Wilks' Lambda / Pillai's Trace** | Multivariate significance tests for group differences. |

---

## 5. Typical Workflow

1. **Define research questions** — group comparison, relationship modeling, structure discovery, or classification.
2. **Screen data** — missingness, outliers, univariate and multivariate normality, linearity, multicollinearity.
3. **Examine the correlation matrix** — identify highly correlated variables, potential multicollinearity, and structure.
4. **Check assumptions** — Box's M, Mauchly's sphericity, multivariate normality, sample size.
5. **Select method** — MANOVA for group differences on multiple DVs; CCA for variable-set relationships; SEM for theory testing; PCA/factor analysis for structure.
6. **Run and interpret** — multivariate test statistics, effect sizes, canonical loadings, factor loadings, Mahalanobis distances.
7. **Validate** — cross-validation, split-sample, bootstrapping, holdout samples.
8. **Report** — multivariate tests, univariate follow-ups (with caution), effect sizes, confidence intervals, visualizations.

---

## 6. Example Scenario

A psychologist studies well-being using 12 questionnaire items across three groups (treatment, placebo, control).
- **Step 1**: Correlation matrix shows the 12 items form three correlated clusters (emotional, social, physical well-being).
- **Step 2**: PCA confirms three components explaining 68% of variance; create three composite scores.
- **Step 3**: One-way MANOVA tests whether group mean vectors differ on the three composites.
- **Step 4**: Wilks' Lambda = 0.71, F(6, 288) = 9.4, p < 0.001 → groups differ on the combined well-being profile.
- **Step 5**: Follow-up ANOVAs (with Bonferroni correction) show significant group differences on emotional and social well-being, but not physical.
- **Step 6**: Discriminant analysis identifies which combination of composites best separates treatment from control (canonical correlation = 0.54).

---

## 7. Related Notes

- [[Regression Analysis]] — univariate/multiple regression is a multivariate method when many predictors are used.
- [[Dimensionality Reduction & Factor Analysis]] — PCA and factor analysis are core multivariate structure methods.
- [[Cluster Analysis]] — unsupervised multivariate grouping of observations.
- [[Correlation Analysis]] — correlation matrices are the foundation of multivariate techniques.
- [[MANOVA]] / [[ANOVA]] — specific group-comparison tools (many live under Tests and Analyses > Parametric).
- [[Structural Equation Modeling]] — advanced multivariate theory testing.
- [[Power Analysis & Sample Size]] — multivariate methods typically require larger samples.
