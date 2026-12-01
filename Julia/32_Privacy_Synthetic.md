# 32. Privacy-Preserving Synthetic Data

> **Goal:** Generate synthetic data with differential privacy guarantees, k-anonymity, and other privacy-preserving techniques using Julia.
> **Prerequisite:** [27_Synthetic_Tabular.md](27_Synthetic_Tabular.md)
> **Time:** 3-4 hours.

---

## 1. Differential Privacy

### Differential Privacy Basics
Differential privacy ensures that the presence or absence of a single individual's data does not significantly affect the output of a computation.

### Laplace Mechanism
```julia
using Distributions

# Laplace mechanism for numeric queries
function laplace_mechanism(value::Float64, sensitivity::Float64, epsilon::Float64)
    scale = sensitivity / epsilon
    noise = rand(Laplace(0, scale))
    return value + noise
end

# Usage
true_count = 100
sensitivity = 1  # One person changes count by at most 1
epsilon = 1.0
noisy_count = laplace_mechanism(true_count, sensitivity, epsilon)
```

### Exponential Mechanism
```julia
using Distributions

# Exponential mechanism for categorical selection
function exponential_mechanism(candidates::Vector, scores::Vector, sensitivity::Float64, epsilon::Float64)
    weights = exp.(epsilon .* scores ./ (2 * sensitivity))
    weights = weights ./ sum(weights)
    return sample(candidates, weights)
end

# Usage
candidates = ["A", "B", "C", "D"]
scores = [10.0, 8.0, 6.0, 4.0]
selected = exponential_mechanism(candidates, scores, 1.0, 1.0)
```

### Differential Privacy for Histograms
```julia
function dp_histogram(data::Vector{Int}, bins::Int, sensitivity::Float64, epsilon::Float64)
    # Compute true histogram
    hist = zeros(Int, bins)
    for x in data
        bin = min(floor(Int, x), bins - 1)
        hist[bin + 1] += 1
    end
    
    # Add Laplace noise to each bin
    scale = sensitivity / epsilon
    noisy_hist = hist .+ [rand(Laplace(0, scale)) for _ in 1:bins]
    
    # Ensure non-negative
    noisy_hist = max.(noisy_hist, 0)
    
    return hist, noisy_hist
end

# Usage
data = rand(1:100, 1000)
true_hist, noisy_hist = dp_histogram(data, 10, 1.0, 1.0)
```

---

## 2. k-Anonymity

### k-Anonymity Definition
A dataset satisfies k-anonymity if every combination of quasi-identifiers appears at least k times.

### k-Anonymity Check
```julia
function check_k_anonymity(df::DataFrame, quasi_identifiers::Vector{Symbol}, k::Int)
    groups = groupby(df, quasi_identifiers)
    group_sizes = [nrow(g) for g in groups]
    min_size = minimum(group_sizes)
    return min_size >= k, min_size
end

# Usage
is_kanonymous, min_size = check_k_anonymity(df, [:age, :gender, :zipcode], 5)
```

### Generalization for k-Anonymity
```julia
function generalize_age(age::Int)
    return floor((age - 1) / 10) * 10 + 1  # 1-10, 11-20, etc.
end

function generalize_zipcode(zip::String)
    return zip[1:3] * "00"  # First 3 digits + 00
end

# Apply generalization
df.age_generalized = generalize_age.(df.age)
df.zip_generalized = generalize_zipcode.(df.zipcode)

# Check k-anonymity on generalized data
is_kanonymous, min_size = check_k_anonymity(df, [:age_generalized, :gender, :zip_generalized], 5)
```

---

## 3. l-Diversity

### l-Diversity Definition
Each equivalence class (group of records with same quasi-identifiers) must have at least l distinct values for each sensitive attribute.

```julia
function check_ldiversity(df::DataFrame, quasi_identifiers::Vector{Symbol}, sensitive_col::Symbol, l::Int)
    groups = groupby(df, quasi_identifiers)
    min_diversity = Inf
    
    for g in groups
        unique_values = unique(g[!, sensitive_col])
        diversity = length(unique_values)
        min_diversity = min(min_diversity, diversity)
    end
    
    return min_diversity >= l, min_diversity
end

# Usage
is_ldiverse, min_diversity = check_ldiversity(df, [:age_generalized, :gender, :zip_generalized], :salary, 3)
```

---

## 4. t-Closeness

### t-Closeness Definition
The distance between the distribution of a sensitive attribute in each equivalence class and the overall distribution should be at most t.

```julia
function check_tcloseness(df::DataFrame, quasi_identifiers::Vector{Symbol}, sensitive_col::Symbol, t::Float64)
    groups = groupby(df, quasi_identifiers)
    
    # Overall distribution
    overall_dist = countmap(df[!, sensitive_col]) ./ nrow(df)
    
    max_distance = 0.0
    
    for g in groups
        group_dist = countmap(g[!, sensitive_col]) ./ nrow(g)
        
        # Compute total variation distance
        all_keys = union(keys(overall_dist), keys(group_dist))
        distance = sum(abs(get(overall_dist, k, 0.0) - get(group_dist, k, 0.0)) for k in all_keys) / 2
        
        max_distance = max(max_distance, distance)
    end
    
    return max_distance <= t, max_distance
end

# Usage
is_tclose, max_distance = check_tcloseness(df, [:age_generalized, :gender, :zip_generalized], :salary, 0.2)
```

---

## 5. Synthetic Data Privacy Validation

### Membership Inference Risk
```julia
# Simplified membership inference risk
function membership_inference_risk(real_df::DataFrame, synth_df::DataFrame, quasi_identifiers::Vector{Symbol})
    # For each synthetic record, check if it closely matches any real record
    risk_scores = Float64[]
    
    for i in 1:nrow(synth_df)
        synth_row = synth_df[i, quasi_identifiers]
        
        # Find closest real record
        min_dist = Inf
        for j in 1:nrow(real_df)
            real_row = real_df[j, quasi_identifiers]
            dist = sum(synth_row[k] != real_row[k] for k in quasi_identifiers)
            min_dist = min(min_dist, dist)
        end
        
        # Risk is inverse of distance (closer = higher risk)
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
    println("Record $i: distance to nearest real = $dist")
end
```

---

## 5. Practice Exercises

### Exercise 1: Differential Privacy
```julia
# 1. Generate synthetic data with differential privacy
# 2. Apply Laplace mechanism to counts
# 3. Measure utility loss (difference between true and synthetic statistics)
# 4. Vary epsilon and plot privacy-utility tradeoff
```

### Exercise 2: k-Anonymity
```julia
# 1. Generate synthetic data with quasi-identifiers
# 2. Apply generalization to achieve k-anonymity
# 3. Check k-anonymity compliance
# 4. Measure data utility loss
```

### Exercise 3: Privacy-Utility Tradeoff
```julia
# 1. Generate synthetic data with varying epsilon values
# 2. Measure privacy risk (membership inference)
# 3. Measure utility (statistical similarity)
# 4. Plot privacy-utility tradeoff curve
```

---

## Quick Reference Card

```
DIFFERENTIAL PRIVACY:
  laplace_mechanism(value, sensitivity, epsilon)
  exponential_mechanism(candidates, scores, sensitivity, epsilon)
  dp_histogram(data, bins, sensitivity, epsilon)

K-ANONYMITY:
  check_k_anonymity(df, quasi_ids, k)
  generalize_age(age)
  generalize_zipcode(zip)

L-DIVERSITY:
  check_ldiversity(df, quasi_ids, sensitive_col, l)

T-CLOSENESS:
  check_tcloseness(df, quasi_ids, sensitive_col, t)

PRIVACY METRICS:
  membership_inference_risk(real_df, synth_df, quasi_ids)
  distance_to_nearest_real(synth_row, real_df, quasi_ids)
  referential_integrity_rate(df, fk_col, ref_df, ref_col)
```