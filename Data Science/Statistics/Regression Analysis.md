# Regression Analysis

Regression analysis models the relationship between a **dependent (response) variable** and one or more **independent (predictor) variables**. It answers **"how does Y change as X changes?"** and is used for prediction, explanation, and quantifying associations.

## 1. Goal & Key Questions

- What is the form and strength of the relationship between Y and X?
- How much does Y change for a one-unit change in X, holding other variables constant?
- Can we predict Y for new observations?
- Which predictors are statistically significant?
- How well does the model fit the data?

---

## 2. Essential Regression Methods

### A. Linear Regression (continuous target)
| Method | Description | When to use |
|--------|-------------|-------------|
| **Simple Linear Regression** | One predictor: $Y = \beta_0 + \beta_1 X + \epsilon$ | Single continuous predictor |
| **Multiple Linear Regression** | Multiple predictors: $Y = \beta_0 + \beta_1 X_1 + \dots + \beta_p X_p + \epsilon$ | Several predictors; controlling for confounders |
| **Polynomial Regression** | Includes $X^2, X^3, \dots$ terms | Curved (non-linear) relationships |
| **Analysis of Covariance (ANCOVA)** | Regression with categorical and continuous predictors | Comparing group means while adjusting for a continuous covariate |

### B. Regularized Linear Regression (prevents overfitting, feature selection)
| Method | Description | When to use |
|--------|-------------|-------------|
| **Ridge Regression** | L2 penalty shrinks coefficients toward zero | Multicollinearity; many small effects |
| **Lasso (L1)** | L1 penalty can shrink coefficients to exactly zero | Feature selection; sparse models |
| **Elastic Net** | Mix of L1 and L2 penalties | Correlated predictors; combines Lasso and Ridge strengths |

### C. Non-Linear / Generalized Linear Models (non-normal targets)
| Method | Description | When to use |
|--------|-------------|-------------|
| **Logistic Regression** | Binary/multiclass outcome; models log-odds: $\log\frac{p}{1-p} = \beta X$ | Classification; probability of an event |
| **Poisson Regression** | Count outcome; models log of expected count | Counts (claims, visits, defects) |
| **Negative Binomial Regression** | Count outcome with overdispersion (variance > mean) | Overdispersed count data |
| **Gamma / Inverse Gaussian Regression** | Positive, right-skewed continuous outcomes | Insurance claim amounts, survival times |
| **Beta Regression** | Outcomes bounded between 0 and 1 | Proportions, percentages, rates |
| **Tobit (Censored) Regression** | Outcome is censored at a threshold | Income data top-coded, detection limits |
| **Quantile Regression** | Models conditional quantiles (e.g., median, 90th percentile) | Heteroscedastic data; robust to outliers; interested in tails |

### D. Specialized Regression
| Method | Description | When to use |
|--------|-------------|-------------|
| **Cox Proportional Hazards** | Survival regression modeling hazard | Time-to-event data (see [[Survival Analysis]]) |
| **Mixed-Effects / Multilevel Regression** | Nested or repeated measures (random effects) | Longitudinal data, students-in-schools, patients-in-clinics |
| **Generalized Estimating Equations (GEE)** | Population-averaged model for correlated data | Repeated measures when correlation structure is a nuisance |
| **Instrumental Variables (IV) / 2SLS** | Addresses endogeneity / unobserved confounding | Causal inference when randomization is not possible |
| **Ridge / Lasso for classification** | Regularized logistic regression | High-dimensional classification |

---

## 3. Essential Diagnostic Tests

| Diagnostic | Test / Method | What it checks |
|------------|---------------|----------------|
| **Overall model fit** | F-test (linear), Likelihood ratio test (GLM), Deviance | Whether the model explains significant variation |
| **Individual coefficient significance** | t-test (linear), z-test / Wald test (GLM) | Whether each $\beta_j \neq 0$ |
| **Multicollinearity** | Variance Inflation Factor (VIF), correlation matrix | Whether predictors are too highly correlated (VIF > 5–10 is concerning) |
| **Heteroscedasticity** | Breusch-Pagan test, White test, plot of residuals vs. fitted | Whether error variance is constant |
| **Normality of residuals** | Shapiro-Wilk, Q-Q plot, Kolmogorov-Smirnov | Whether errors are approximately normal (linear regression) |
| **Autocorrelation** | Durbin-Watson test, Ljung-Box test | Whether residuals are correlated over time |
| **Influential points** | Cook's distance, leverage (hat values), DFBETAS | Whether a few observations drive the results |
| **Linearity** | Component-plus-residual (partial residual) plots | Whether the relationship is linear |
| **Model specification** | Ramsey RESET test | Whether functional form is correct / omitted variables |

---

## 4. Essential Outputs & Interpretation

| Output | Meaning |
|--------|---------|
| **Coefficient $\beta_j$** | Expected change in Y for a one-unit change in $X_j$, holding other predictors constant (linear regression). |
| **Odds Ratio (OR)** | In logistic regression: $e^{\beta_j}$ = multiplicative change in odds of the outcome per unit change in $X_j$. |
| **Rate Ratio (RR)** | In Poisson regression: $e^{\beta_j}$ = multiplicative change in expected count. |
| **Hazard Ratio (HR)** | In Cox regression: $e^{\beta_j}$ = multiplicative change in hazard. |
| **R² / Adjusted R²** | Proportion of variance explained (adjusted for number of predictors). |
| **AIC / BIC** | Information criteria for model comparison (lower is better). |
| **Pseudo-R²** | McFadden's, Cox & Snell, Nagelkerke — for GLMs where true R² is not defined. |

---

## 5. Typical Workflow

1. **Specify the research question** — prediction vs. explanation; choose the target variable type.
2. **Prepare data** — handle missing values, encode categorical variables, transform skewed predictors, check outliers.
3. **Explore relationships** — scatter plots, correlation matrix (see [[Exploratory Data Analysis (EDA)]], [[Correlation Analysis]]).
4. **Fit candidate models** — start simple (linear/logistic), add complexity as justified.
5. **Check assumptions & diagnostics** — residuals, multicollinearity, heteroscedasticity, influence, goodness-of-fit.
6. **Refine** — transform variables, add interactions, use regularization, or switch model family.
7. **Validate** — cross-validation, holdout test set, bootstrap.
8. **Interpret & report** — coefficients, confidence intervals, p-values, effect sizes, model fit.

---

## 6. Example Scenario

A real-estate analyst models house sale price.
- **Target**: sale price (continuous, right-skewed) → log-transform price.
- **Predictors**: square footage, number of bedrooms, age, neighborhood (categorical), distance to city center.
- **Model**: Multiple linear regression on log(price).
- **Diagnostics**: VIF shows square footage and number of bedrooms are correlated (VIF = 6.2) → keep both but interpret cautiously; Breusch-Pagan p = 0.04 → mild heteroscedasticity → use robust (Huber-White) standard errors.
- **Result**: Each additional 100 sq ft is associated with ~5.2% higher price (after log transformation), holding other factors constant.
- **Validation**: Adjusted R² = 0.84; RMSE on holdout set = $18,400.

---

## 7. Related Notes

- [[Correlation Analysis]] — measures association; regression models direction and causality (with assumptions).
- [[Classification Analysis]] — logistic regression bridges regression and classification.
- [[Survival Analysis]] — Cox regression is a survival-analysis regression method.
- [[Multivariate Analysis]] — MANOVA and related methods extend regression to multiple outcomes.
- [[Experimental Design & A/B Testing]] — regression is often used to estimate treatment effects from experiments.
- [[Inferential Statistics]] — hypothesis tests on regression coefficients are inferential procedures.
