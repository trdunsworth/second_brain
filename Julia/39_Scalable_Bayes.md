# 39. Scalable Bayesian Inference

> **Goal:** Master scalable Bayesian inference using Turing.jl, MCMC, variational inference, and distributed computing for large datasets.
> **Prerequisite:** [38_UQ.md](38_UQ.md), [21_Distributed_Computing.md](21_Distributed_Computing.md)
> **Time:** 3-4 hours.

---

## 1. Turing.jl Basics

Turing.jl is Julia's probabilistic programming system for Bayesian inference.

### Basic Bayesian Model
```julia
using Turing

# Simple Bayesian model: y = α + β*x + ε
@model function linear_regression(x, y)
    # Priors
    α ~ Normal(0, 10)
    β ~ Normal(0, 10)
    σ ~ truncated(Normal(0, 1), 0, Inf)
    
    # Likelihood
    μ = α .+ β .* x
    y ~ Normal(μ, σ)
end

# Generate synthetic data
x = collect(0.0:0.1:10.0)
true_α, true_β, true_σ = 2.0, 1.5, 0.5
y = true_α .+ true_β .* x .+ randn(length(x)) * true_σ

# Sample posterior
chain = sample(model(x, y), NUTS(), 1000)

# Summarize posterior
mean(α)
quantile(α, [0.025, 0.975])
```

---

## 2. MCMC Algorithms

### Available Samplers
| Algorithm | Best For | Usage |
|-----------|----------|-------|
| NUTS | Continuous parameters, general | `NUTS()` |
| HMC | Continuous parameters, simpler | `HMC()` |
| MH | Discrete parameters, simple | `MH()` |
| Gibbs | Mixed discrete/continuous | `Gibbs()` |
| SMC | Rare events, multimodal | `SMC()` |

### MCMC Sampling
```julia
# NUTS (No-U-Turn Sampler) - recommended for most cases
chain = sample(model, NUTS(), 10000)

# HMC (Hamiltonian Monte Carlo)
chain = sample(model, HMC(0.1, 5), 10000)

# MH (Metropolis-Hastings)
chain = sample(model, MH(), 10000)

# Gibbs for mixed models
chain = sample(model, Gibbs(), 10000)

# Multiple chains
chain = sample(model, NUTS(), 1000, 4)  # 4 chains
```

### Sampling Diagnostics
```julia
using Statistics

# Effective sample size
ess = ess(chain)

# R-hat (Gelman-Rubin diagnostic)
rhat = rhat(chain)

# Trace plot (requires Plots.jl)
using Plots
plot(chain)

# Autocorrelation
autocor(chain, :α, lag=1:10)
```

---

## 3. Variational Inference (ADVI)

### Automatic Differentiation Variational Inference
```julia
using Turing

# Mean-field variational inference
chain_vi = sample(model(x, y), ADVI(), 1000)

# Full-rank variational inference
chain_vi = sample(model(x, y), ADVI(100), 1000)

# Laplace approximation
chain_laplace = sample(model(x, y), Laplace(), 1000)

# Compare VI with MCMC
chain_mcmc = sample(model(x, y), NUTS(), 1000)

# Compare posterior means
mean(chain_vi[:α]) vs mean(chain_mcmc[:α])
mean(chain_vi[:β]) vs mean(chain_mcmc[:β])
```

### ADVI Options
```julia
# More iterations for better approximation
chain_vi = sample(model(x, y), ADVI(1000), 5000)

# Custom optimizer
using Optim
chain_vi = sample(model(x, y), ADVI(1000, Optim.Options(iterations=5000)), 5000)
```

---

## 4. Scalable Bayesian Inference

### Data Subsampling (Mini-batch)
```julia
# For large datasets, use mini-batch inference
function mini_batch_inference(model, data, batch_size, n_iterations)
    n = nrow(data)
    indices = collect(1:n)
    
    chain = sample(model, NUTS(), 100)
    
    for iter in 1:n_iterations
        # Sample mini-batch
        batch_idx = sample(indices, batch_size, replace=false)
        batch_x = x[batch_idx, :]
        batch_y = y[batch_idx]
        
        # Update with mini-batch
        chain = sample(model(batch_x, batch_y), NUTS(), 100, init=chain)
    end
    
    return chain
end

# Usage
chain = mini_batch_inference(model, data, 100, 10)
```

### Stochastic Variational Inference (SVI)
```julia
# SVI for large datasets
function svi(model, data, n_iterations, batch_size)
    # Initialize variational parameters
    # ...
    
    for iter in 1:n_iterations
        # Sample mini-batch
        batch = sample(data, batch_size)
        
        # Compute stochastic gradient
        grads = gradient(() -> elbo(model, batch), params)
        
        # Update variational parameters
        params .-= learning_rate .* grads
    end
    
    return params
end
```

---

## 4. Distributed Bayesian Inference

### Parallel MCMC
```julia
using Distributed, Turing

# Add workers
addprocs(4)

# Distributed sampling
function distributed_sample(model, data, n_chains, n_samples)
    @everywhere using Turing
    @everywhere model = $model
    @everywhere data = $data
    
    results = @distributed for i in 1:n_chains
        chain = sample(model(data...), NUTS(), n_samples)
        return chain
    end
    
    # Combine chains
    combined_chain = Chains(results...)
    return combined_chain
end

# Usage
chain = distributed_sample(model, data, 4, 1000)
```

### Map-Reduce for Posterior Aggregation
```julia
using Distributed

# Distributed posterior aggregation
function distributed_posterior(models, data_slices)
    @everywhere using Turing
    
    # Sample on each worker
    chains = @distributed for i in 1:length(models)
        chain = sample(models[i](data_slices[i]...), NUTS(), 500)
        return chain
    end
    
    # Combine chains (simple pooling)
    combined_chain = Chains(chains...)
    return combined_chain
end
```

---

## 5. Model Comparison

### WAIC (Widely Applicable Information Criterion)
```julia
using Turing

# Compare models
model1 = linear_regression(x, y)
model2 = polynomial_regression(x, y, 2)

chain1 = sample(model1, NUTS(), 1000)
chain2 = sample(model2, NUTS(), 1000)

waic1 = waic(chain1)
waic2 = waic(chain2)

# Lower WAIC = better model
println("WAIC1: $waic1, WAIC2: $waic2")
```

### LOO-CV (Leave-One-Out Cross-Validation)
```julia
# LOO-CV using Pareto-smoothed importance sampling
loo1 = loo(chain1)
loo2 = loo(chain2)

# Compare
println("LOO1: $loo1, LOO2: $loo2")
```

### Bayes Factors
```julia
# Bayes factor via bridge sampling
using BridgeSampling

bf = bayes_factor(chain1, chain2)
println("Bayes Factor (M1 vs M2): $bf")
# BF > 1: evidence for M1
# BF < 1: evidence for M2
```

---

## 5. Practice Exercises

### Exercise 1: Bayesian Linear Regression
```julia
# 1. Generate synthetic data with known parameters
# 2. Perform Bayesian linear regression
# 3. Analyze posterior distributions
# 4. Compare with true parameters
```

### Exercise 2: Model Comparison
```julia
# 1. Fit linear and polynomial models to data
# 2. Compare using WAIC and LOO-CV
# 3. Compute Bayes factor
# 4. Select best model
```

### Exercise 3: Scalable Inference
```julia
# 1. Generate large dataset (n > 10000)
# 2. Run full MCMC
# 3. Run variational inference (ADVI)
# 4. Compare results and computation time
```

---

## Quick Reference Card

```
TURING:
  @model function mymodel(x, y)
      α ~ Normal(0, 10)
      β ~ Normal(0, 10)
      y ~ Normal(α .+ β .* x, σ)
  end
  chain = sample(model(x, y), NUTS(), 1000)

MCMC SAMPLERS:
  NUTS()       # No-U-Turn Sampler (recommended)
  HMC()        # Hamiltonian Monte Carlo
  MH()         # Metropolis-Hastings
  Gibbs()      # Gibbs sampling
  SMC()        # Sequential Monte Carlo

VARIATIONAL INFERENCE:
  ADVI()              # Mean-field ADVI
  ADVI(1000)          # With iterations
  Laplace()           # Laplace approximation

MODEL COMPARISON:
  waic(chain)           # Widely Applicable IC
  loo(chain)            # Leave-One-Out CV
  bayes_factor(chain1, chain2)  # Bayes factor

SCALING:
  addprocs(n)             # Parallel workers
  @distributed for        # Parallel sampling
  mini-batch inference    # For large datasets
```