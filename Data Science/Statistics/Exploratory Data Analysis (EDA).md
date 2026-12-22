# Exploratory Data Analysis (EDA)

Exploratory Data Analysis is the initial investigation of a dataset to uncover patterns, spot anomalies, test assumptions, and generate hypotheses before formal modeling. EDA is primarily **graphical and descriptive**, emphasizing "letting the data speak" rather than confirming a pre-specified hypothesis.

## 1. Goal & Key Questions

- What is the structure and distribution of each variable?
- Are there missing values, and are they random or systematic?
- Which variables are related, and how strongly?
- Are there outliers or influential observations?
- Do the data meet assumptions needed for later tests (e.g., normality, equal variance)?

---

## 2. Essential Methods & Techniques

### A. Univariate Exploration (one variable at a time)
| Method | What it reveals | When to use |
|--------|----------------|-------------|
| **Histogram** | Shape of distribution (modality, skew, tails) | Continuous variables |
| **Box plot** | Median, quartiles, outliers | Continuous variables; comparing groups |
| **Bar chart / frequency table** | Counts and proportions of categories | Categorical / discrete variables |
| **Density plot (KDE)** | Smoothed estimate of distribution shape | Continuous variables |
| **Quantile-Quantile (Q-Q) plot** | Whether data follow a theoretical distribution (e.g., normal) | Checking normality |

### B. Bivariate Exploration (two variables)
| Method | What it reveals | When to use |
|--------|----------------|-------------|
| **Scatter plot** | Direction, strength, form of relationship | Two continuous variables |
| **Side-by-side box plots** | Distribution of a continuous variable across categories | One continuous, one categorical |
| **Mosaic / stacked bar plot** | Association between two categorical variables | Two categorical variables |
| **Correlation coefficient** | Strength and direction of linear/monotonic association | Continuous or ordinal variables |

### C. Multivariate Exploration (many variables)
| Method | What it reveals | When to use |
|--------|----------------|-------------|
| **Pair plot / scatterplot matrix** | Pairwise relationships across many variables | Several continuous variables |
| **Heatmap of correlation matrix** | Overall correlation structure at a glance | Many variables |
| **Principal Component Analysis (PCA)** | Dominant patterns / variance in high-dimensional data | Dimensionality exploration |
| **Missingness map / heatmap** | Pattern of missing data across variables and observations | Any dataset with missing values |

### D. Data Quality & Assumption Checks
| Check | Method | Purpose |
|-------|--------|---------|
| **Missing data analysis** | % missing per variable, missingness patterns, Little's MCAR test | Decide imputation vs. deletion |
| **Outlier detection** | Box plots (1.5×IQR rule), z-scores, IQR, Cook's distance, leverage | Identify influential or erroneous points |
| **Normality test** | Shapiro-Wilk, Kolmogorov-Smirnov, Anderson-Darling, Q-Q plot | Check parametric assumptions |
| **Homogeneity of variance** | Levene's test, Bartlett's test, Brown-Forsythe test | Check equal-variance assumptions |

---

## 3. Essential Statistical Tests in EDA

Although EDA is mostly visual and descriptive, these formal tests are commonly applied:

- **Shapiro-Wilk test** — tests normality of a univariate distribution.
- **Kolmogorov-Smirnov / Anderson-Darling** — test goodness-of-fit to a reference distribution.
- **Levene's test / Bartlett's test** — test equality of variances across groups.
- **Pearson / Spearman / Kendall correlation** — quantify bivariate association.
- **Chi-square test of independence** — test association between two categorical variables (from a contingency table).
- **Little's MCAR test** — test whether missing data are missing completely at random.

---

## 4. Typical Workflow

1. **Load and inspect** — dimensions, variable types, first rows, summary statistics.
2. **Check missingness** — quantify and visualize missing values; decide on handling strategy.
3. **Inspect distributions** — histograms, box plots, Q-Q plots for each variable.
4. **Explore relationships** — scatter plots, correlation matrix, group comparisons.
5. **Detect anomalies** — outliers, duplicates, impossible values, influential points.
6. **Document findings** — summarize shapes, relationships, data-quality issues, and hypotheses for confirmatory analysis.

---

## 5. Example Scenario

A retail analyst loads a customer transaction dataset. EDA reveals:
- Purchase amount is right-skewed with several high-value outliers.
- 8% of "age" values are missing, concentrated in one store region.
- Purchase amount correlates moderately with customer age (Pearson r = 0.34).
- No strong association between gender and product category (Chi-square p = 0.21).

These findings guide downstream decisions: log-transform purchase amount, impute age by region, and model age as a predictor of spend.

---

## 6. Related Notes

- [[Descriptive Statistics]] — numerical summaries used alongside EDA plots.
- [[Correlation Analysis]] — formal methods for measuring variable association.
- [[Probability Distributions]] — reference distributions for Q-Q plots and goodness-of-fit.
- [[Inferential Statistics]] — confirmatory tests that follow EDA-generated hypotheses.
