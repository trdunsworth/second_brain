# Classification Analysis

Classification analysis assigns observations to **predefined categories or classes**. It answers **"which category does this belong to?"** and is a core task in supervised machine learning and statistical learning. The output is typically a class label, often accompanied by a predicted probability.

## 1. Goal & Key Questions

- Which class does a new observation belong to (e.g., spam / not spam, default / no-default, sick / healthy)?
- What is the probability of class membership?
- Which observations are most likely to be misclassified?
- How well does the classifier distinguish between classes?

---

## 2. Essential Classification Methods

### A. Probabilistic & Linear Classifiers
| Method | Description | When to use |
|--------|-------------|-------------|
| **Logistic Regression** | Models log-odds of class membership; outputs probabilities | Binary classification; interpretable odds ratios; baseline |
| **Linear Discriminant Analysis (LDA)** | Finds linear combinations that best separate classes, assuming normality & equal covariance | Normally distributed predictors; fewer classes than predictors |
| **Quadratic Discriminant Analysis (QDA)** | Like LDA but allows class-specific covariance | Different covariance structures across classes |
| **Naive Bayes** | Applies Bayes' theorem with strong (naive) independence assumption between features | Text classification; high-dimensional sparse data; fast training |
| **Ridge / Lasso Logistic Regression** | Regularized logistic regression | Many predictors; feature selection (Lasso) |

### B. Tree-Based & Ensemble Classifiers
| Method | Description | When to use |
|--------|-------------|-------------|
| **Decision Tree (CART / C4.5)** | Recursive splitting based on impurity (Gini, entropy) | Interpretable rules; non-linear relationships |
| **Random Forest** | Ensemble of bagged decision trees with feature randomness | Robust baseline; handles non-linearity; reduces overfitting |
| **Gradient Boosting (XGBoost, LightGBM, CatBoost)** | Sequential ensemble of weak learners; state-of-the-art for tabular data | High accuracy; structured/tabular data |
| **Extra Trees** | Randomized splits; faster than Random Forest | Large ensembles; computational efficiency |

### C. Margin & Distance-Based Classifiers
| Method | Description | When to use |
|--------|-------------|-------------|
| **Support Vector Machine (SVM)** | Finds maximum-margin hyperplane; kernel trick for non-linear boundaries | High-dimensional data; clear margin of separation |
| **k-Nearest Neighbors (k-NN)** | Classifies by majority vote of k closest training points | Small datasets; local patterns; no training phase |
| **Neural Networks / Deep Learning** | Multi-layer non-linear function approximators | Images, text, audio, very large datasets |

### D. Specialized Classifiers
| Method | Description | When to use |
|--------|-------------|-------------|
| **Cox / Survival Classification** | Classify risk groups from survival models | Medical prognosis, churn risk |
| **Cost-Sensitive Classification** | Weights misclassification costs asymmetrically | Fraud detection, disease screening (false negatives costly) |

---

## 3. Essential Evaluation Metrics

| Metric | Formula | Best When |
|--------|---------|-----------|
| **Accuracy** | $(TP + TN) / (P + N)$ | Balanced classes |
| **Precision (PPV)** | $TP / (TP + FP)$ | False positives are costly |
| **Recall / Sensitivity / TPR** | $TP / (TP + FN)$ | False negatives are costly |
| **Specificity / TNR** | $TN / (TN + FP)$ | True negatives matter |
| **F1-Score** | $2 \cdot \frac{\text{Precision} \cdot \text{Recall}}{\text{Precision} + \text{Recall}}$ | Imbalanced classes |
| **AUC-ROC** | Area under Receiver Operating Characteristic curve | Ranking ability across all thresholds |
| **Average Precision (AUC-PR)** | Area under Precision-Recall curve | Highly imbalanced data |
| **Log-Loss** | $-\frac{1}{N}\sum [y \log p + (1-y)\log(1-p)]$ | Probability calibration matters |
| **Cohen's Kappa** | Agreement beyond chance | Inter-rater / model agreement |

### Confusion Matrix Terms
- **TP** = True Positive, **TN** = True Negative, **FP** = False Positive, **FN** = False Negative.

---

## 4. Essential Statistical Tests

| Test | Purpose | When to use |
|------|---------|-------------|
| **McNemar's test** | Compares paired proportions (e.g., two classifiers on the same test set) | Comparing two models on identical data |
| **Cochran's Q test** | Extension of McNemar's for 3+ related classifiers | Comparing multiple classifiers on same data |
| **Cohen's Kappa** | Agreement between predicted and actual classes beyond chance | Reliability of classification |
| **Hosmer-Lemeshow test** | Goodness-of-fit for logistic regression (calibration) | Checking if predicted probabilities match observed frequencies |
| **Likelihood Ratio Test** | Compares nested logistic regression models | Determining if added predictors improve fit |
| **Wald test** | Significance of individual logistic regression coefficients | Testing $\beta_j = 0$ |
| **Deviance / Pearson Chi-square** | Overall goodness-of-fit for GLM classifiers | Model fit assessment |

---

## 5. Key Considerations

- **Class imbalance** — when one class dominates, accuracy is misleading; use precision-recall, F1, AUC-PR, resampling (SMOTE), or cost-sensitive learning.
- **Probability calibration** — predicted probabilities should match observed frequencies (calibration curve, Platt scaling, isotonic regression).
- **Threshold selection** — the default 0.5 cutoff may not be optimal; choose based on costs (Youden's J, cost matrix, precision-recall trade-off).
- **Feature importance** — permutation importance, SHAP values, Gini importance.
- **Overfitting** — controlled via regularization, pruning, early stopping, cross-validation.

---

## 6. Typical Workflow

1. **Define classes** — binary or multiclass; ensure labels are reliable.
2. **Handle imbalance** — assess class distribution; plan resampling or weighting.
3. **Split data** — stratified train/validation/test (preserve class proportions).
4. **Train candidate models** — logistic regression (baseline), random forest, gradient boosting, SVM, etc.
5. **Tune hyperparameters** — grid search / random search with cross-validation.
6. **Evaluate** — confusion matrix, accuracy, precision, recall, F1, AUC-ROC, calibration.
7. **Compare models** — McNemar's test for paired comparisons on the same test set.
8. **Deploy & monitor** — track performance drift; recalibrate probabilities over time.

---

## 7. Example Scenario

A telecom company wants to predict customer churn.
- **Classes**: Churn (1) vs. Retain (0); churn rate is 7% (imbalanced).
- **Models**: Logistic regression (baseline), Random Forest, XGBoost.
- **Validation**: Stratified 5-fold cross-validation; SMOTE applied only to training folds.
- **Metrics**: Recall and AUC-PR prioritized (missing a churner is costlier than a false alarm).
- **Result**: XGBoost achieves AUC-ROC = 0.91, recall = 0.82 at optimal threshold.
- **Action**: Customers with predicted churn probability > 20% receive retention offers.
- **Comparison**: McNemar's test confirms XGBoost significantly outperforms logistic regression (p = 0.008) on the same held-out set.

---

## 8. Related Notes

- [[Predictive Analytics]] — classification is a key predictive-analytics task.
- [[Logistic Regression]] — foundational classification method (under parametric tests).
- [[Regression Analysis]] — logistic regression bridges the two.
- [[Cluster Analysis]] — unsupervised grouping; classification is supervised (labels known).
- [[Diagnostic Test Statistics]] — sensitivity, specificity, and ROC analysis originate in medical test evaluation.
- [[Power Analysis & Sample Size]] — sizing studies to detect classification performance differences.
