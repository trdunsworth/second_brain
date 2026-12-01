# 33. Evaluation Metrics for Synthetic Data

> **Goal:** Master evaluation metrics for synthetic data quality — fidelity, utility, privacy, and diversity metrics.
> **Prerequisite:** [27_Synthetic_Tabular.md](27_Synthetic_Tabular.md), [32_Privacy_Synthetic.md](32_Privacy_Synthetic.md)
> **Time:** 3-4 hours.

---

## 1. Fidelity Metrics

### Marginal Distribution Similarity
```julia
using Distances, Statistics

# Kolmogorov-Smirnov distance for continuous variables
function ks_distance(real_data, synth_data)
    # Empirical CDFs
    real_sorted = sort(real_data)
    synth_sorted = sort(synth_data)
    
    n_real = length(real_sorted)
    n_synth = length(synth_sorted)
    
    max_diff = 0.0
    i, j = 1, 1
    
    while i <= n_real && j <= n_synth
        real_cdf = i / n_real
        synth_cdf = j / n_synth
        
        diff = abs(real_cdf - synth_cdf)
        max_diff = max(max_diff, diff)
        
        if real_sorted[i] <= synth_sorted[j]
            i += 1
        else
            j += 1
        end
    end
    
    return max_diff
end

# Usage
ks_dist = ks_distance(real_df.age, synth_df.age)
```

### Total Variation Distance
```julia
function total_variation_distance(real_data, synth_data, bins::Int=10)
    # Bin both datasets
    real_hist = histcounts(real_data, bins)
    synth_hist = histcounts(synth_data, bins)
    
    # Normalize
    real_prob = real_hist ./ sum(real_hist)
    synth_prob = synth_hist ./ sum(synth_hist)
    
    # Total variation distance
    tv_distance = sum(abs.(real_prob .- synth_prob)) / 2
    
    return tv_distance
end

# Usage
tv_dist = total_variation_distance(real_df.age, synth_df.age)
```

### Jensen-Shannon Divergence
```julia
function js_divergence(real_data, synth_data, bins::Int=10)
    real_hist = histcounts(real_data, bins)
    synth_hist = histcounts(synth_data, bins)
    
    real_prob = real_hist ./ sum(real_hist)
    synth_prob = synth_hist ./ sum(synth_hist)
    
    # Add small epsilon to avoid log(0)
    eps = 1e-10
    real_prob = real_prob .+ eps
    synth_prob = synth_prob .+ eps
    
    # Normalize again
    real_prob = real_prob ./ sum(real_prob)
    synth_prob = synth_prob ./ sum(synth_prob)
    
    # Jensen-Shannon divergence
    m = (real_prob + synth_prob) / 2
    jsd = sum(real_prob .* log.(real_prob ./ m)) / 2 + sum(synth_prob .* log.(synth_prob ./ m)) / 2
    
    return jsd
end

# Usage
jsd = js_divergence(real_df.age, synth_df.age)
```

---

## 2. Correlation Structure Metrics

### Correlation Matrix Similarity
```julia
function correlation_similarity(real_df::DataFrame, synth_df::DataFrame, cols::Vector{Symbol})
    real_cor = cor(Matrix(real_df[:, cols]))
    synth_cor = cor(Matrix(synth_df[:, cols]))
    
    # Flatten and compute correlation
    real_vec = vec(real_cor)
    synth_vec = vec(synth_cor)
    
    return cor(real_vec, synth_vec)
end

# Usage
cols = [:age, :income, :education_years]
cor_sim = correlation_similarity(real_df, synth_df, cols)
```

### Pairwise Correlation Difference
```julia
function pairwise_correlation_diff(real_df::DataFrame, synth_df::DataFrame, cols::Vector{Symbol})
    real_cor = cor(Matrix(real_df[:, cols]))
    synth_cor = cor(Matrix(synth_df[:, cols]))
    
    diff_matrix = abs.(real_cor .- synth_cor)
    
    return mean(diff_row), max(diff_row)  # Mean and max absolute difference
end

# Usage
mean_diff, max_diff = pairwise_correlation_diff(real_df, synth_df, cols)
```

---

## 3. Utility Metrics

### Downstream Task Performance
```julia
using MLJ

# Train model on synthetic data, test on real data
function downstream_performance(
    real_df::DataFrame,
    synth_df::DataFrame,
    target_col::Symbol,
    feature_cols::Vector{Symbol}
)
    # Train model on synthetic data
    model = DecisionTreeRegressor()
    mach = machine(model, synth_df[:, feature_cols], synth_df[:, target_col])
    fit!(mach)
    
    # Test on real data
    y_pred = predict(mach, real_df[:, feature_cols])
    y_true = real_df[:, target_col]
    
    return rms(y_pred, y_true), r2(y_pred, y_true)
end

# Usage
rms, r2 = downstream_performance(real_df, synth_df, :income, [:age, :education_years, :gender])
```

### Propensity Score
```julia
using MLJ

# Train classifier to distinguish real from synthetic
function propensity_score(real_df::DataFrame, synth_df::DataFrame, feature_cols::Vector{Symbol})
    # Add source column
    real_df[!, :source] .= "real"
    synth_df[!, :source] .= "synth"
    
    # Combine
    combined = vselect(real_df[:, feature_cols], :source) |> vcat(select(synth_df, feature_cols, :source))
    
    # Train classifier
    model = LogisticRegressor()
    mach = machine(model, combined[:, feature_cols], combined.source)
    fit!(mach)
    
    # Predict probabilities
    y_pred_prob = predict(mach, combined[:, feature_cols])
    
    # AUC (simplified)
    auc_score = auc(y_pred_prob, combined.source)
    
    return auc_score
end

# Usage
auc = propensity_score(real_df, synth_df, [:age, :education_years, :gender])
# AUC close to 0.5 = good synthetic data (indistinguishable from real)
# AUC close to 1.0 = poor synthetic data (easily distinguishable)
```

---

## 4. Privacy Metrics

### Membership Inference Risk
```julia
function membership_inference_risk(real_df::DataFrame, synth_df::DataFrame, quasi_identifiers::Vector{Symbol})
    risk_scores = Float64[]
    
    for i in 1:nrow(synth_df)
        synth_row = synth_df[i, quasi_identifiers]
        
        min_dist = Inf
        for j in 1:nrow(real_df)
            real_row = real_df[j, quasi_identifiers]
            dist = sum(synth_row[k] != real_row[k] for k in quasi_identifiers)
            min_dist = min(min_dist, dist)
        end
        
        push!(risk_scores, 1.0 / (min_dist + 1.0))
    end
    
    return mean(risk_scores)
end

# Usage
risk = membership_inference_risk(real_df, synth_df, [:age, :gender, :zipcode])
```

### Distance to Nearest Neighbor
```julia
function distance_to_nearest_real(synth_row::DataFrameRow, real_df::DataFrame, quasi_identifiers::Vector{Symbol})
    distances = Float64[]
    
    for i in 1:nrow(real_df)
        real_row = real_df[i, quasi_identifiers]
        dist = sum(synth_row[k] != real_row[k] for k in quasi_identifiers)
        push!(distances, dist)
    end
    
    return minimum(distances)
end

# Usage
for i in 1:min(100, nrow(synth_df))
    dist = distance_to_nearest_real(synth_df[i, :], real_df, [:age, :gender, :zipcode])
end
```

---

## 5. Comprehensive Evaluation Report

```julia
function evaluate_synthetic_data(
    real_df::DataFrame,
    synth_df::DataFrame,
    quasi_identifiers::Vector{Symbol},
    numeric_cols::Vector{Symbol}
)
    results = Dict{Symbol, Any}()
    
    # Fidelity metrics
    results[:ks_distance] = Dict(
        col => ks_distance(real_df[col], synth_df[col]) for col in numeric_cols
    )
    results[:tv_distance] = Dict(
        col => total_variation_distance(real_df[col], synth_df[col]) for col in numeric_cols
    )
    results[:js_divergence] = Dict(
        col => js_divergence(real_df[col], synth_df[col]) for col in numeric_cols
    )
    
    # Correlation similarity
    results[:correlation_similarity] = correlation_similarity(real_df, synth_df, numeric_cols)
    
    # Privacy metrics
    results[:membership_inference_risk] = membership_inference_risk(real_df, synth_df, quasi_identifiers)
    
    return results
end

# Usage
results = evaluate_synthetic_data(
    real_df,
    synth_df,
    [:age, :gender, :zipcode],
    [:age, :income, :education_years]
)

# Print summary
println("Evaluation Results:")
println("  KS Distance (age): $(results[:ks_distance][:age])")
println("  TV Distance (income): $(results[:tv_distance][:income])")
println("  JS Divergence (education): $(results[:js_divergence][:education_years])")
println("  Correlation Similarity: $(results[:correlation_similarity])")
println("  Membership Inference Risk: $(results[:membership_inference_risk])")
```

---

## 5. Practice Exercises

### Exercise 1: Fidelity Evaluation
```julia
# 1. Generate synthetic data from real data
# 2. Compute KS distance, TV distance, JS divergence for numeric columns
# 3. Compute correlation similarity
# 4. Compare multiple generation methods
```

### Exercise 2: Privacy Evaluation
```julia
# 1. Generate synthetic data with different privacy levels (epsilon)
# 2. Compute membership inference risk
# 3. Compute distance to nearest real record
# 4. Plot privacy-utility tradeoff
```

### Exercise 3: Downstream Task Evaluation
```julia
# 1. Train model on synthetic data
# 2. Test on real data
# 3. Compare with model trained on real data
# 4. Report performance gap
```

---

## Quick Reference Card

```
FIDELITY METRICS:
  ks_distance(real, synth)          # Kolmogorov-Smirnov distance
  total_variation_distance(real, synth)  # TV distance
  js_divergence(real, synth)        # Jensen-Shannon divergence
  correlation_similarity(real_df, synth_df, cols)  # Correlation similarity

PRIVACY METRICS:
  membership_inference_risk(real_df, synth_df, quasi_ids)
  distance_to_nearest_real(synth_row, real_df, quasi_ids)

DOWNSTREAM EVALUATION:
  downstream_performance(real_df, synth_df, target_col, feature_cols)
  propensity_score(real_df, synth_df, feature_cols)

COMPREHENSIVE:
  evaluate_synthetic_data(real_df, synth_df, quasi_ids, numeric_cols)
```