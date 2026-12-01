# 27. Synthetic Tabular Data Generation

> **Goal:** Generate synthetic tabular data with realistic distributions, correlations, and constraints using Julia.
> **Prerequisite:** [14_MLJ.md](14_MLJ.md), [26_Generative_Models.md](26_Generative_Models.md)
> **Time:** 3-4 hours.

---

## 1. Synthetic Tabular Data Overview

Synthetic tabular data generation involves creating artificial data that preserves the statistical properties, correlations, and constraints of real data without containing actual individual records.

### Use Cases
- Privacy-preserving data sharing
- Software testing and development
- Machine learning model training
- Data augmentation
- Stress testing and scenario analysis

---

## 2. Simple Synthetic Generation

### Independent Column Generation
```julia
using DataFrames, Distributions, Random

function generate_simple_table(n::Int)
    df = DataFrame(
        age = rand(Normal(40, 15), n) .|> x -> clamp(round(Int, x), 18, 80),
        income = rand(LogNormal(10, 1), n),
        education_years = rand(Poisson(14), n) .|> x -> clamp(x, 8, 20),
        gender = rand(["M", "F", "Other"], n),
        city = rand(["NYC", "LA", "Chicago", "Houston", "Phoenix"], n)
    )
    return df
end

# Usage
df = generate_simple_table(10000)
```

### Correlated Column Generation
```julia
function generate_correlated_table(n::Int)
    # Generate correlated variables using multivariate normal
    mu = [0.0, 0.0]
    sigma = [1.0 0.7; 0.7 1.0]
    
    # Cholesky decomposition
    L = chol(sigma)
    z = randn(2, n)
    correlated = L * z
    
    age = correlated[1, :] .* 15 .+ 40  # Mean 40, SD 15
    income = correlated[2, :] .* 20000 .+ 60000  # Mean 60000, SD 20000
    
    df = DataFrame(
        age = clamp.(round.(Int, age), 18, 80),
        income = clamp.(income, 20000, 200000)
    )
    return df
end
```

---

## 3. Copula-Based Generation

### Gaussian Copula
```julia
using Distributions, StatsBase

function generate_copula_table(n::Int, correlations::Matrix{Float64}, marginals::Vector{UnivariateDistribution})
    d = length(marginals)
    
    # Generate correlated normal samples
    L = chol(correlations)
    z = randn(d, n)
    correlated_normal = L * z
    
    # Convert to uniform via CDF
    u = [cdf(Normal(), correlated_normal[i, :]) for i in 1:d]
    u = hcat(u...)'  # n x d matrix
    
    # Transform to target marginals via inverse CDF (quantile)
    synthetic = zeros(n, d)
    for j in 1:d
        synthetic[:, j] = quantile.(marginals[j], u[:, j])
    end
    
    return DataFrame(synthetic, :auto)
end

# Usage
marginals = [LogNormal(10, 1), Normal(40, 15), Beta(2, 5)]
correlations = [1.0 0.5 0.3; 0.5 1.0 0.2; 0.3 0.2 1.0]
df = generate_copula_table(10000, correlations, marginals)
rename!(df, [:income, :age, :score])
```

---

## 4. CTGAN-Style Generation (Simplified)

```julia
using Flux, DataFrames

# Simplified CTGAN-like generator
function build_ctgan_generator(input_dim::Int, output_dim::Int)
    return Chain(
        Dense(input_dim, 256, relu),
        Dense(256, 512, relu),
        Dense(512, 256, relu),
        Dense(256, output_dim)
    )
end

# Train CTGAN (simplified)
function train_ctgan(X_real, epochs::Int=100)
    input_dim = 100  # Latent dimension
    output_dim = size(X, 1)
    
    generator = build_ctgan_generator(input_dim, output_dim)
    discriminator = Chain(
        Dense(output_dim, 256, relu),
        Dense(256, 128, relu),
        Dense(128, 1, sigmoid)
    )
    
    opt_g = ADAM()
    opt_d = ADAM()
    
    for epoch in 1:epochs
        for (x_batch,) in DataLoader((X_train,), batchsize=32, shuffle=true)
            # Train discriminator
            z = randn(input_dim, size(x_batch, 2))
            fake = generator(z)
            
            real_out = discriminator(x_batch)
            fake_out = discriminator(fake)
            
            d_loss = -mean(log.(real_output .+ 1e-8)) - mean(log.(1 .- fake_output .+ 1e-8))
            grads_d = gradient(() -> d_loss, params(discriminator))
            update!(opt_d, params(discriminator), grads_d)
            
            # Train generator
            z = randn(input_dim, 32)
            fake_output = discriminator(generator(z))
            g_loss = -mean(log.(fake_output .+ 1e-8))
            grads_g = gradient(() -> generator_loss(generator(z)), params(generator))
            update!(opt_g, params(generator), grads_g)
        end
    end
    
    return generator
end

# Generate synthetic data
function generate_ctgan(generator, n_samples::Int, input_dim::Int=100)
    z = randn(input_dim, n_samples)
    synthetic = generator(z)
    return synthetic
end
```

---

## 5. Constraint-Aware Generation

### Constraint Checking
```julia
function validate_constraints(df, constraints::Dict)
    violations = DataFrame()
    
    for (col, constraint_func) in constraints
        violations[col] = .!constraint_func.(df[!, col])
    end
    
    return violations
end

# Example constraints
constraints = Dict(
    :age => x -> x .>= 18 .&& x .<= 80,
    :income => x -> x .>= 0,
    :education_years => x -> x .>= 0 .&& x .<= 30
)

# Check
violations = validate_constraints(df, constraints)
println("Violations per column: ", sum.(violations))
```

### Constraint-Aware Generation (Rejection Sampling)
```julia
function generate_with_constraints(generator, n_samples::Int, constraints::Dict, max_attempts::Int=100)
    synthetic = DataFrame()
    
    while nrow(synthetic) < n_samples
        batch_size = min(n_samples - nrow(synthetic), 1000)
        batch = generate_batch(generator, batch_size)
        
        # Filter valid rows
        valid = trues(batch_size)
        for (col, constraint_func) in constraints
            valid .&= constraint_func.(batch[!, col])
        end
        
        valid_batch = batch[valid, :]
        synthetic = vcat(synthetic, valid_batch)
    end
    
    return synthetic[1:n_samples, :]
end
```

---

## 6. Evaluation Metrics

### Statistical Fidelity
```julia
using Distances, StatsBase

# Column-wise distribution similarity
function distribution_similarity(real_col, synth_col)
    # Kolmogorov-Smirnov test
    ks_test = ExactOneSampleKSTest(real_col, synth_col)
    return 1 - pvalue(ks_test)  # Higher = more similar
end

# Correlation matrix similarity
function correlation_similarity(real_df, synth_df)
    real_cor = cor(Matrix(select(real_df, :age, :income, :education_years)))
    synth_cor = cor(Matrix(select(synth_df, :age, :income, :education_years)))
    
    return cor(vec(real_cor), vec(synth_cor))  # Correlation of correlation matrices
end

# Marginal distribution similarity
function marginal_similarity(real_df, synth_df, cols)
    scores = Float64[]
    for col in cols
        ks_test = ExactOneSampleKSTest(real_df[!, col], synth_df[!, col])
        push!(scores, 1 - pvalue(ks_test))
    end
    return mean(scores)
end
```

### Privacy Metrics
```julia
# Membership inference risk (simplified)
function membership_inference_risk(real_df, synth_df, model)
    # Train a classifier to distinguish real from synthetic
    # High accuracy = high privacy risk
    # ...
    return risk_score
end

# Distance to nearest neighbor (record linkage)
function min_distance_to_real(synth_row, real_df)
    distances = [euclidean(synth_row, real_df[i, :]) for i in 1:nrow(real_df)]
    return minimum(distances)
end
```

---

## 6. Practice Exercises

### Exercise 1: Basic Tabular Generation
```julia
# 1. Generate 10,000 synthetic records with correlated columns
# 2. Compare marginal distributions (KS test)
# 3. Compare correlation matrices
# 4. Validate constraints
```

### Exercise 2: Copula-Based Generation
```julia
# 1. Generate data using Gaussian copula with specified correlations
# 2. Verify correlation structure preserved
# 3. Compare with independent generation
```

### Exercise 3: CTGAN-Style Generation
```julia
# 1. Train simplified CTGAN on tabular data
# 2. Generate synthetic samples
# 3. Compare statistical properties
# 4. Check constraint satisfaction
```

---

## Quick Reference Card

```
SYNTHETIC TABULAR:
  generate_simple_table(n)              # Simple independent columns
  generate_correlated_table(n)          # Correlated via multivariate normal
  generate_copula_table(n, corr, marginals)  # Copula-based
  train_ctgan(X_train, epochs)          # Train CTGAN generator
  generate_ctgan(generator, n_samples)  # Generate synthetic data

CONSTRAINTS:
  validate_constraints(df, constraints)  # Check constraint satisfaction
  generate_with_constraints(...)         # Rejection sampling

VALIDATION:
  distribution_similarity(real, synth)   # KS test similarity
  correlation_similarity(real, synth)    # Correlation matrix similarity
  marginal_similarity(real, synth, cols) # Marginal distribution similarity

DISTRIBUTIONS:
  Normal(μ, σ), LogNormal(μ, σ), Poisson(λ), Beta(α, β)
  quantile(dist, p)                      # Inverse CDF
```