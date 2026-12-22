# Predictive Analytics

Predictive analytics uses historical and current data to forecast future outcomes or estimate unknown values. Unlike descriptive analytics ("what happened?"), predictive analytics answers **"what is likely to happen?"** It produces point predictions, probability scores, or forecast intervals.

## 1. Goal & Key Questions

- What value will a target variable take in the future?
- What is the probability of a particular outcome (e.g., default, churn, purchase)?
- Which observations are at highest risk of an event?
- How accurate are the forecasts, and how much uncertainty surrounds them?

---

## 2. Essential Methods

### A. Regression-Based Prediction (continuous target)
| Method | Description | When to use |
|--------|-------------|-------------|
| **Linear Regression** | Predicts a continuous outcome as a linear combination of predictors | Linear relationships, interpretable baseline |
| **Polynomial Regression** | Captures non-linear (curved) relationships | Curved trends not fit by a line |
| **Poisson / Negative Binomial Regression** | Predicts counts (e.g., number of claims, visits) | Count data |
| **Ridge / Lasso / Elastic Net** | Regularized regression that shrinks coefficients | Many predictors, multicollinearity, feature selection |

### B. Classification-Based Prediction (categorical target)
| Method | Description | When to use |
|--------|-------------|-------------|
| **Logistic Regression** | Predicts probability of binary/multiclass outcome | Binary classification, interpretable odds ratios |
| **Decision Trees** | Splits data into rules to predict a class | Non-linear relationships, easy interpretation |
| **Random Forest** | Ensemble of many decision trees | High accuracy, robust to overfitting |
| **Gradient Boosting (XGBoost, LightGBM, CatBoost)** | Sequential ensemble of weak learners | Tabular data, state-of-the-art accuracy |
| **Support Vector Machine (SVM)** | Finds maximal-margin boundary between classes | High-dimensional data, clear class separation |
| **k-Nearest Neighbors (k-NN)** | Classifies by majority vote of nearest neighbors | Small datasets, local patterns |
| **Naive Bayes** | Probabilistic classifier based on Bayes' theorem | Text classification, strong independence assumption |
| **Neural Networks** | Multi-layer non-linear function approximator | Complex patterns, large datasets (images, text, speech) |

### C. Time-to-Event / Survival Prediction
- **Kaplan-Meier estimator** — estimates the survival function over time.
- **Cox Proportional Hazards model** — predicts hazard (risk) of an event as a function of covariates.

### D. Time-Series Forecasting
- **ARIMA / SARIMA** — autoregressive integrated moving average for univariate series.
- **Exponential Smoothing (Holt-Winters)** — level, trend, and seasonality components.
- **Prophet** — additive model with trend and seasonality, robust to missing data.
- **LSTM / GRU** — recurrent neural networks for long sequential dependencies.

---

## 3. Essential Evaluation Metrics

### For Continuous Targets (Regression)
| Metric | Formula / Meaning | When to use |
|--------|-------------------|-------------|
| **MAE** (Mean Absolute Error) | $\frac{1}{n}\sum\vert y_i - \hat{y}_i \vert$ | Interpretability in original units |
| **MSE** (Mean Squared Error) | $\frac{1}{n}\sum (y_i - \hat{y}_i)^2$ | Penalizes large errors heavily |
| **RMSE** (Root Mean Squared Error) | $\sqrt{\text{MSE}}$ | Same units as target; standard benchmark |
| **R²** (Coefficient of Determination) | Proportion of variance explained | Overall goodness of fit |
| **MAPE** (Mean Absolute Percentage Error) | Percentage error relative to actuals | Comparing across scales (avoid if actuals near 0) |

### For Categorical Targets (Classification)
| Metric | Meaning | When to use |
|--------|---------|-------------|
| **Accuracy** | $(TP + TN) / (P + N)$ | Balanced classes |
| **Precision** | $TP / (TP + FP)$ | Cost of false positives is high |
| **Recall / Sensitivity** | $TP / (TP + FN)$ | Cost of false negatives is high |
| **F1-Score** | Harmonic mean of precision and recall | Imbalanced classes |
| **Specificity** | $TN / (TN + FP)$ | True negative rate |
| **AUC-ROC** | Area under Receiver Operating Characteristic curve | Ranking ability across thresholds |
| **Log-Loss** | Penalizes confident wrong predictions | Probability calibration matters |

### For Survival / Time-to-Event
| Metric | Meaning |
|--------|---------|
| **Concordance index (C-index)** | Probability that a randomly chosen pair is correctly ordered by risk |
| **Brier score** | Mean squared error of predicted survival probabilities |
| **Calibration plot** | Agreement between predicted and observed event probabilities |

---

## 4. Essential Validation Methods

| Method | Description | Purpose |
|--------|-------------|---------|
| **Train / Test split** | Hold out a portion of data as unseen test set | Estimate generalization error |
| **Cross-validation (k-fold)** | Rotate training/validation folds across the data | Robust performance estimate, especially with small data |
| **Leave-one-out (LOOCV)** | k-fold with k = n | Very small datasets |
| **Time-series split / rolling window** | Respect temporal order; train on past, validate on future | Prevent look-ahead bias in forecasting |
| **Holdout / out-of-time validation** | Validate on a later time period | Simulate real-world deployment |

---

## 5. Key Diagnostics & Assumptions

- **Bias–variance tradeoff** — underfitting (high bias) vs. overfitting (high variance).
- **Regularization** — L1 (Lasso) and L2 (Ridge) penalties to control complexity.
- **Feature importance** — permutation importance, SHAP values, Gini importance.
- **Calibration** — predicted probabilities match observed frequencies (calibration curve, Hosmer-Lemeshow test).
- **Multicollinearity** — Variance Inflation Factor (VIF) in regression models.
- **Residual analysis** — check for heteroscedasticity, autocorrelation, non-normality.

---

## 6. Example Scenario

A bank wants to predict which loan applicants will default within 12 months.
1. **EDA**: default rate is 4.2% (imbalanced), credit score and income are key predictors.
2. **Model**: Logistic regression for interpretability; Random Forest and XGBoost for accuracy.
3. **Validation**: Stratified 5-fold cross-validation (preserves the 4.2% default rate in each fold).
4. **Metrics**: Recall and AUC-ROC prioritized (missing a defaulter is costlier than a false alarm).
5. **Action**: Applicants with predicted default probability > 15% are routed to manual review.

---

## 7. Related Notes

- [[Prescriptive Analytics]] — goes a step further to recommend *actions*, not just predictions.
- [[Classification Analysis]] — focused on assigning observations to categories.
- [[Regression Analysis]] — detailed treatment of regression modeling.
- [[Time Series Analysis]] — forecasting sequential temporal data.
- [[Survival Analysis]] — time-to-event prediction with censoring.
- [[Power Analysis & Sample Size]] — planning how much data is needed for reliable predictions.
