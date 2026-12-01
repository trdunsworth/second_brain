# 40. Causal Inference

> **Goal:** Master causal inference methods in Julia — causal graphs, propensity scores, instrumental variables, and difference-in-differences.
> **Prerequisite:** [38_UQ.md](38_UQ.md), [39_Scalable_Bayes.md](39_Scalable_Bayes.md)
> **Time:** 3-4 hours.

---

## 1. Causal Inference Basics

### Why Causal Inference?
Correlation ≠ Causation. Causal inference estimates the effect of an intervention/treatment on an outcome, accounting for confounding.

### Key Concepts
| Concept | Definition |
|---------|------------|
| **ATE** | Average Treatment Effect: E[Y(1) - Y(0)] |
| **ATE on Treated** | ATT: E[Y(1) - Y(0) \| T=1] |
| **Confounder** | Variable affecting both treatment and outcome |
| **Propensity Score** | P(T=1 \| X) - probability of treatment given covariates |
| **Instrumental Variable** | Variable affecting treatment but not outcome directly |
| **Backdoor Criterion** | Set of variables that blocks all backdoor paths |

---

## 2. Propensity Score Matching

### Propensity Score Estimation
```julia
using LogisticRegression, DataFrames

# Estimate propensity scores
function estimate_propensity(df, treatment_col, covariate_cols)
    X = Matrix(df[:, covariate_cols])
    y = df[:, treatment_col]
    
    model = LogisticRegression()
    fit!(model, X, y)
    
    propensity = predict_prob(model, X)[:, 2]  # P(T=1 | X)
    return propensity
end

# Usage
df.propensity = estimate_propensity(df, :treatment, [:age, :income, :education])
```

### Propensity Score Matching
```julia
function propensity_score_matching(df, treatment_col, propensity_col, caliper=0.1)
    treated = df[df[:, treatment_col] .== 1, :]
    control = df[df[:, treatment_col] .== 0, :]
    
    matched_pairs = []
    
    for treated_row in eachrow(treated)
        distances = abs.(control[:, propensity_col] .- treated_row[propensity_col])
        best_match_idx = argmin(distances)
        
        if distances[best_match_idx] <= caliper
            push!(matched_pairs, (treated_row, control[best_match_idx, :]))
            deleteat!(control, best_match_idx)
        end
    end
    
    return matched_pairs
end

# Usage
matched = propensity_score_matching(df, :treatment, :propensity, 0.1)
```

### ATT Estimation via Matching
```julia
function estimate_att_matching(matched_pairs)
    effects = Float64[]
    
    for (treated, control) in matched_pairs
        effect = treated.outcome - control.outcome
        push!(effects, effect)
    end
    
    return mean(effects), std(effects) / sqrt(length(effects))
end

# Usage
att, att_se = estimate_att_matching(matched)
```

---

## 3. Instrumental Variables

### IV Regression
```julia
using LinearAlgebra

function iv_regression(Y, D, Z, X)
    # First stage: D = f(Z, X) + error
    Z_X = hcat(Z, X, ones(length(Z)))
    gamma = (Z_X' * Z_X) \ (Z_X' * D)
    D_hat = Z_X * gamma
    
    # Second stage: Y = f(D_hat, X) + error
    X_aug = hcat(D_hat, X, ones(length(D_hat)))
    beta = (X_aug' * X_aug) \ (X_aug' * Y)
    
    return beta
end

# Usage
beta_iv = iv_regression(Y, D, Z, X)
ate_iv = beta_iv[1]  # Treatment effect
```

### IV with Multiple Instruments
```julia
function iv_2sls(Y, D, Z_matrix, X)
    # First stage
    Z_X = hcat(Z_matrix, X, ones(length(D)))
    gamma = (Z_X' * Z_X) \ (Z_X' * D)
    D_hat = Z_X * gamma
    
    # Second stage
    X_aug = hcat(D_hat, X, ones(length(D_hat)))
    beta = (X_aug' * X_aug) \ (X_aug' * Y)
    
    return beta
end

# Usage
beta_iv = iv_2sls(Y, D, Z_matrix, X)
```

### Weak Instrument Test
```julia
function weak_instrument_test(D, Z_matrix, X)
    Z_X = hcat(Z_matrix, X, ones(length(D)))
    gamma = (Z_X' * Z_X) \ (Z_X' * D)
    D_hat = Z_X * gamma
    
    # F-statistic for instruments
    D_resid = D .- D_hat
    D_resid_var = var(D_resid)
    D_var = var(D)
    
    F_stat = (length(D) - size(Z_X, 2)) / size(Z_matrix, 2) * (1 - D_resid_var / D_var)
    
    return F_stat
end

# Usage
F_stat = weak_instrument_test(D, Z_matrix, X)
# F > 10: strong instrument
# F < 10: weak instrument problem
```

---

## 4. Difference-in-Differences (DiD)

### Basic DiD
```julia
function did_estimate(df, treatment_col, time_col, outcome_col, treated_group, post_period)
    # Four groups: treated/control x pre/post
    treated_post = mean(df[df[treatment_col] .== treated_group .&& df[time_col] .== post_period, outcome_col])
    treated_pre = mean(df[df[treatment_col] .== treated_group .&& df[time_col] .== pre_period, outcome_col])
    control_post = mean(df[df[treatment_col] .!= treated_group .&& df[time_col] .== post_period, outcome_col])
    control_pre = mean(df[df[treatment_col] .!= treated_group .&& df[time_col] .== pre_period, outcome_col])
    
    # DiD estimate
    did = (treated_post - treated_pre) - (control_post - control_pre)
    
    return did
end

# Usage
did_effect = did_estimate(df, :treatment, :time, :outcome, 1, 1)
```

### DiD with Covariates
```julia
function did_with_covariates(df, treatment_col, time_col, outcome_col, covariate_cols)
    # DiD with regression adjustment
    df.treated_post = df[treatment_col] .== 1 .& df[time_col] .== 1
    
    model = lm(@formula(outcome ~ treatment_col * time_col + age + income + education), df)
    
    did_effect = coef(model)[:treatment_col * time_col]
    
    return did_effect
end

# Usage
did_effect = did_with_covariates(df, :treatment, :time, :outcome, [:age, :income, :education])
```

---

## 4. Regression Discontinuity Design (RDD)

### Sharp RDD
```julia
function sharp_rdd(df, running_var, cutoff, outcome_col, bandwidth)
    # Restrict to bandwidth around cutoff
    df_near = df[abs(df[running_var] .- cutoff) .<= bandwidth, :]
    
    # Treatment indicator
    df_near.treated = df_near[running_var] .>= cutoff
    
    # Local linear regression on each side
    left = df_near[df_near.treated .== false, :]
    right = df_near[df_near.treated .== true, :]
    
    model_left = lm(@formula(outcome_col ~ running_var), left)
    model_right = lm(@formula(outcome_col ~ running_var), right)
    
    # Treatment effect at cutoff
    tau = coef(model_right)[1] - coef(model_left)[1]
    
    return tau
end

# Usage
tau = sharp_rdd(df, :running_var, cutoff_value, :outcome, bandwidth_value)
```

### Fuzzy RDD
```julia
function fuzzy_rdd(df, running_var, cutoff, treatment_col, outcome_col, bandwidth)
    # First stage: treatment ~ running_var
    df_near = df[abs(df[running_var] .- cutoff) .<= bandwidth, :]
    
    first_stage = lm(@formula(treatment_col ~ running_var), df_near)
    df_near.treatment_hat = predict(first_stage)
    
    # Second stage: outcome ~ treatment_hat
    second_stage = lm(@formula(outcome_col ~ treatment_hat), df_near)
    
    tau_fuzzy = coef(second_stage)[2]
    
    return tau_fuzzy
end

# Usage
tau_fuzzy = fuzzy_rdd(df, :running_var, cutoff, :treatment, :outcome, bandwidth)
```

---

## 5. Practice Exercises

### Exercise 1: Propensity Score Matching
```julia
# 1. Generate observational data with confounding
# 2. Estimate propensity scores
# 3. Perform propensity score matching
# 4. Estimate ATE
# 5. Compare with naive (unadjusted) estimate
```

### Exercise 2: Instrumental Variables
```julia
# 1. Generate data with endogeneity
# 2. Find valid instrument
# 3. Estimate IV regression
# 4. Compare with OLS (biased)
# 5. Test instrument strength (F-statistic)
```

### Exercise 3: Difference-in-Differences
```julia
# 1. Generate panel data with treatment and control groups
# 2. Implement DiD estimation
# 3. Add covariates
# 4. Test parallel trends assumption (pre-treatment trends)
```

---

## Quick Reference Card

```
PROPENSITY SCORE:
  propensity = predict_prob(logistic_model, X)
  matched = propensity_score_matching(df, :treatment, :propensity, caliper)
  att = mean(treated_outcome - control_outcome)

INSTRUMENTAL VARIABLES:
  beta_iv = iv_regression(Y, D, Z, X)
  F_stat = weak_instrument_test(D, Z_matrix, X)
  F > 10: strong instrument

DIFFERENCE-IN-DIFFERENCES:
  did = (treated_post - treated_pre) - (control_post - control_pre)
  did_with_covariates(df, outcome, treatment, time, covariates)

REGRESSION DISCONTINUITY:
  tau = sharp_rdd(df, running_var, cutoff, outcome, bandwidth)
  tau_fuzzy = fuzzy_rdd(df, running_var, cutoff, treatment, outcome, bandwidth)

KEY ASSUMPTIONS:
  - Unconfoundedness: Y(1), Y(0) ⊥ T | X
  - Exclusion restriction: Z affects Y only through D
  - Parallel trends: E[Y(0,t) - Y(0,t-1) | T=1] = E[Y(0,t) - Y(0,t-1) | T=0]
```