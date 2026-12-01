# 37. Optimization & Inverse Problems

> **Goal:** Master optimization in Julia using JuMP, Optim.jl, and related packages for linear, nonlinear, integer, and stochastic optimization.
> **Prerequisite:** [05_Collections.md](05_Collections.md), [06_Memory_Performance.md](06_Memory_Performance.md)
> **Time:** 3-4 hours.

---

## 1. Optimization Overview

### Optimization Problem Types
| Problem Type | Julia Package | Example |
|--------------|---------------|---------|
| Linear Programming (LP) | JuMP + HiGHS | `min c^T x` s.t. `Ax ≤ b` |
| Quadratic Programming (QP) | JuMP + HiGHS | `min 1/2 x^T Q x + c^T x` |
| Nonlinear Programming (NLP) | JuMP + Ipopt | `min f(x)` s.t. `g(x) ≤ 0` |
| Mixed-Integer Programming (MIP) | JuMP + HiGHS/CPLEX | `min c^T x` s.t. `x ∈ {0,1}` |
| Global Optimization | BlackBoxOptim | `min f(x)` over bounded domain |
| Derivative-Free | BlackBoxOptim, Optim.jl | `min f(x)` without gradients |

---

## 2. JuMP (Julia for Mathematical Programming)

### Linear Programming
```julia
using JuMP, HiGHS

# Create model
model = Model(HiGHS.Optimizer)

# Variables
@variable(model, x >= 0)
@variable(model, y >= 0)

# Objective
@objective(model, Max, 3x + 4y)

# Constraints
@constraint(m, 2x + y ≤ 14)
@constraint(m, 2x - y ≤ 0)
@constraint(m, x + 2y ≤ 12)

# Solve
optimize!(m)

# Results
objective_value(m)  # Optimal objective value
value(x)            # Optimal x
value(y)            # Optimal y
```

### Integer Programming
```julia
# Integer variables
@variable(m, x >= 0, Int)  # Integer variable
@variable(m, y >= 0, Bin)  # Binary variable

# Example: Knapsack problem
@variable(m, x[1:5], Bin)  # Binary: include item or not
values = [10, 20, 30, 40, 50]
weights = [2, 3, 4, 5, 6]
capacity = 10

@objective(m, Max, sum(values[i] * x[i] for i in 1:5))
@constraint(m, sum(weights[i] * x[i] for i in 1:5) ≤ capacity)

optimize!(m)
selected_items = findall(x -> value(x[i]) > 0.5, 1:5)
```

### Quadratic Programming
```julia
model = Model(HiGHS.Optimizer)

@variable(m, x[1:2] >= 0)
@objective(m, Min, x[1]^2 + x[2]^2 + x[1]*x[2] + x[1] + x[2])
@constraint(m, x[1] + x[2] ≥ 1)

optimize!(m)
```

---

## 3. Nonlinear Optimization

### Unconstrained Optimization (Optim.jl)
```julia
using Optim

# Objective function
f(x) = (x[1] - 1)^2 + (x[2] - 2)^2

# Initial guess
x0 = [0.0, 0.0]

# Optimize
result = optimize(f, x0, BFGS())

# Results
Optim.minimizer(result)  # Optimal x
Optim.minimum(result)    # Optimal value
Optim.iterations(result) # Number of iterations
```

### Constrained Optimization
```julia
# Constrained optimization
f(x) = (x[1] - 1)^2 + (x[2] - 2)^2
c(x) = [x[1]^2 + x[2]^2 - 1]  # Constraint: x² + y² ≤ 1

result = optimize(f, c, [0.0, 0.0], IPNewton())
```

### JuMP with Nonlinear Solver
```julia
using JuMP, Ipopt

model = Model(Ipopt.Optimizer)
set_attribute(m, "print_level", 0)

@variable(m, x[1:2])
@objective(m, Min, (x[1]-1)^2 + (x[2]-2)^2)
@constraint(m, x[1]^2 + x[2]^2 ≤ 1)

optimize!(m)
```

---

## 4. BlackBoxOptim (Derivative-Free)

```julia
using BlackBoxOptim

# Objective function
f(x) = (x[1] - 1)^2 + (x[2] - 2)^2 + 0.1 * sin(10 * x[1]) * sin(10 * x[2])

# Bounds
bounds = [(-5.0, 5.0), (-5.0, 5.0)]

# Optimize
result = bboptimize(f; SearchRange=bounds, Method=:genetic_algo, MaxTime=10)

# Results
best_fitness(result)
best_candidate(result)
```

### Multiple Optimization Methods
```julia
methods = [:genetic_algo, :evolution_strategy, :particle_swarm, :simulated_annealing]

for method in methods
    result = bboptimize(f; SearchRange=bounds, Method=method, MaxTime=5)
    println(method, ": ", best_fitness(result))
end
```

---

## 5. Inverse Problems

### Parameter Estimation
```julia
using DifferentialEquations, Optim

# ODE model
function lotka_volterra(du, u, p, t)
    α, β, γ, δ = p
    du[1] = α * u[1] - β * u[1] * u[2]
    du[2] = -γ * u[2] + δ * u[1] * u[2]
end

# Generate synthetic data
p_true = [1.0, 0.1, 1.5, 0.75]
u0 = [1.0, 1.0]
tspan = (0.0, 10.0)
prob = ODEProblem(lotka_volterra, u0, tspan, p_true)
sol = solve(prob, Tsit5(), saveat=0.1)

# Objective function for parameter estimation
function loss(p)
    prob_tmp = ODEProblem(lotka_volterra, u0, tspan, p)
    sol_tmp = solve(prob_tmp, Tsit5(), saveat=0.1)
    return sum(abs2, sol_tmp[1, :] .- sol[1, :]) + sum(abs2, sol_tmp[2, :] .- sol[2, :])
end

# Optimize parameters
p_guess = [0.5, 0.2, 1.0, 0.5]
result = optimize(loss, p_guess, LBFGS())
p_estimated = Optim.minimizer(result)
```

### Inverse Problem with Regularization
```julia
function loss_with_reg(p)
    data_misfit = sum(abs2, sol_tmp[1, :] .- sol[1, :]) + sum(abs2, sol_tmp[2, :] .- sol[2, :])
    regularization = 0.01 * sum(p.^2)  # L2 regularization
    return data_misfit + regularization
end
```

---

## 5. Practice Exercises

### Exercise 1: Linear Programming
```julia
# 1. Formulate and solve a production planning problem
# 2. Maximize profit subject to resource constraints
# 3. Analyze sensitivity to constraint changes
```

### Exercise 2: Nonlinear Optimization
```julia
# 1. Optimize a non-convex function with multiple local minima
# 2. Compare different optimizers (BFGS, Nelder-Mead, Genetic Algorithm)
# 3. Analyze convergence behavior
```

### Exercise 3: Parameter Estimation
```julia
# 1. Generate data from a known ODE model
# 2. Estimate parameters using optimization
# 3. Compare estimated vs true parameters
# 4. Add noise and assess robustness
```

---

## Quick Reference Card

```
JUMP (Linear/Integer Programming):
  model = Model(solver)
  @variable(model, x ≥ 0)
  @variable(m, x[1:n] ≥ 0, Int)    # Integer
  @variable(m, x[1:n] ≥ 0, Bin)    # Binary
  @objective(m, Max, c'x)
  @constraint(m, A*x .≤ b)
  optimize!(m)
  objective_value(m), value(x)

OPTIM.JL (Unconstrained):
  optimize(f, x0, BFGS())
  optimize(f, x0, NelderMead())
  optimize(f, x0, LBFGS())
  Optim.minimizer(result), Optim.minimum(result)

BLACKBOXOPT (Derivative-Free):
  bboptimize(f; SearchRange=bounds, Method=:genetic_algo)
  best_fitness(result), best_candidate(result)

INVERSE PROBLEMS:
  loss(p) = sum(abs2, model(p) - data)
  optimize(loss, p0, BFGS())
  regularization: loss + λ * sum(p.^2)
```