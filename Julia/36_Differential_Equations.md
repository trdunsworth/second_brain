# 36. Differential Equations & Simulation

> **Goal:** Master differential equation solving and simulation in Julia using DifferentialEquations.jl for ODEs, SDEs, DAEs, and more.
> **Prerequisite:** [05_Collections.md](05_Collections.md), [15_TimeSeries.md](15_TimeSeries.md)
> **Time:** 3-4 hours.

---

## 1. Ordinary Differential Equations (ODEs)

### Basic ODE Solving
```julia
using DifferentialEquations

# Define ODE: dy/dt = f(u, p, t)
function lotka_volterra(du, u, p, t)
    α, β, γ, δ = p
    du[1] = α * u[1] - β * u[1] * u[2]
    du[2] = -γ * u[2] + δ * u[1] * u[2]
end

# Parameters
p = [1.0, 0.1, 1.5, 0.75]

# Initial condition
u0 = [1.0, 1.0]

# Time span
tspan = (0.0, 10.0)

# Define problem
prob = ODEProblem(lotka_volterra, u0, tspan, p)

# Solve
sol = solve(prob, Tsit5(), saveat=0.1)

# Access results
sol.t          # Time points
sol[1, :]      # Prey population over time
sol[2, :]      # Predator population over time
```

### Different Solvers
```julia
# Explicit methods
sol1 = solve(prob, Euler(), dt=0.01)          # Euler method
sol2 = solve(prob, RK4(), dt=0.01)            # Runge-Kutta 4th order
sol3 = solve(prob, Tsit5(), saveat=0.1)       # Tsit5 (adaptive)

# Stiff problems
prob_stiff = ODEProblem(stiff_ode, u0, tspan, p)
sol_stiff = solve(prob_stiff, Rosenbrock23(), saveat=0.1)
sol_stiff2 = solve(prob_stiff, TRBDF2(), saveat=0.1)
```

---

## 2. Solver Selection

### Choosing Solvers
| Problem Type | Recommended Solvers |
|--------------|-------------------|
| Non-stiff ODE | `Tsit5()`, `RK4()`, `Dopri5()` |
| Stiff ODE | `Rosenbrock23()`, `TRBDF2()`, `RadauIIA5()` |
| Very stiff | `Krobatenko()`, `QNDF()` |
| Stochastic | `SRIW1()`, `EM()` |
| DAE | `Rodas4()`, `Rosenbrock23()` |

### Solver Options
```julia
# Tolerances
solve(prob, Tsit5(), abstol=1e-6, reltol=1e-6)

# Max steps
solve(prob, Tsit5(), maxsteps=10^6)

# Save at specific times
solve(prob, Tsit5(), saveat=[0.0, 1.0, 2.0, 5.0, 10.0])

# Dense output
solve(prob, Tsit5(), saveat=0.1)  # Automatically interpolates
```

---

## 3. Stochastic Differential Equations (SDEs)

### SDE Definition
```julia
# dX = f(u,p,t)dt + g(u,p,t)dW
function sde_f(u, p, t)
    α, β = p
    return [α * u[1], -β * u[2]]
end

function sde_g(u, p, t)
    α, β = p
    return [0.1 * u[1]; 0.1 * u[2]]
end

# Define problem
p = [1.0, 0.1]
u0 = [1.0, 1.0]
tspan = (0.0, 10.0)

prob = SDEProblem(sde_f, sde_g, u0, tspan, p)

# Solve
sol = solve(prob, SRIW1(), saveat=0.1)
```

### Multiple SDE Trajectories
```julia
# Monte Carlo simulation
ensemble_prob = EnsembleProblem(prob)
sol_ensemble = solve(ensemble_prob, SRIW1(), trajectories=100, saveat=0.1)

# Analyze ensemble
mean_trajectory = mean(sol_ensemble)
std_trajectory = std(sol_ensemble)
```

---

## 4. Delay Differential Equations (DDEs)

```julia
# DDE: du/dt = f(u, p, t, h) where h is history function
function dde(du, u, h, p, t)
    α, β = p
    du[1] = -α * u[1] * h(t - 1)[2]  # Delayed term
    du[2] = β * u[1] * u[2]
end

# History function
h(t) = [1.0, 1.0]

# Define problem
p = [0.1, 0.2]
u0 = [1.0, 1.0]
tspan = (0.0, 10.0)

prob = DDEProblem(dde, u0, h, tspan, p)

# Solve
sol = solve(prob, MethodOfSteps(Tsit5()), saveat=0.1)
```

---

## 5. Differential-Algebraic Equations (DAEs)

```julia
# DAE: f(du, u, p, t) = 0
function dae_f(res, du, u, p, t)
    res[1] = du[1] - u[2]           # du1/dt = u2
    res[2] = du[2] + u[1]           # du2/dt = -u1
    res[3] = u[1]^2 + u[2]^2 - 1.0  # Constraint: x^2 + y^2 = 1
end

# Initial conditions
u0 = [1.0, 0.0, 0.0]
du0 = [0.0, -1.0, 0.0]

# Define problem
p = []
tspan = (0.0, 10.0)

prob = DAEProblem(dae_f, du0, u0, tspan, p)

# Solve
sol = solve(prob, Rodas5(), saveat=0.1)
```

---

## 5. Discrete Events & Callbacks

### Event Handling
```julia
# Event: stop when u[1] < 0.1
condition(u, t, integrator) = u[1] - 0.1
affect!(integrator) = terminate!(integrator)
cb = DiscreteCallback(condition, affect!)

# Solve with event
sol = solve(prob, Tsit5(), callback=cb, saveat=0.1)

# Multiple conditions
cb1 = DiscreteCallback(condition1, affect1!)
cb2 = DiscreteCallback(condition2, affect2!)
cb_set = CallbackSet(cb1, cb2)
sol = solve(prob, Tsit5(), callback=cb_set, saveat=0.1)
```

### Periodic Events
```julia
# Periodic callback every 0.5 time units
cb = PeriodicCallback(affect!, 0.5)
sol = solve(prob, Tsit5(), callback=cb, saveat=0.1)
```

---

## 5. Parameter Estimation

### Parameter Estimation from Data
```julia
using DiffEqFlux

# Data
t_data = collect(0.0:0.1:10.0)
y_data = [sin(t) + 0.1*randn() for t in t_data]

# Model
function model(du, u, p, t)
    du[1] = u[2]
    du[2] = -p[1] * u[1] - p[2] * u[2]
end

# Initial guess
p0 = [1.0, 0.1]
u0 = [1.0, 0.0]
prob = ODEProblem(model, u0, tspan, p0)

# Loss function
function loss(p)
    sol = solve(prob, Tsit5(), p=p, saveat=t_data)
    return sum(abs2, sol[1, :] .- y_data)
end

# Optimize
opt = ADAM()
for i in 1:100
    grads = gradient(() -> loss(p0), p0)
    update!(opt, p0, grads[1])
end
```

---

## 5. Practice Exercises

### Exercise 1: ODE Solving
```julia
# 1. Solve a simple ODE: dy/dt = -k*y
# 2. Compare different solvers (Euler, RK4, Tsit5)
# 3. Analyze convergence with step size
```

### Exercise 2: Stochastic Simulation
```julia
# 1. Create an SDE model
# 2. Run Monte Carlo simulation (100 trajectories)
# 3. Compute mean and confidence intervals
```

### Exercise 3: Parameter Estimation
```julia
# 1. Generate data from known ODE with noise
# 2. Estimate parameters using optimization
# 3. Compare estimated vs true parameters
```

---

## Quick Reference Card

```
ODE:
  ODEProblem(f, u0, tspan, p)
  solve(prob, solver, saveat=dt)
  sol.t, sol[1,:], sol[2,:]

SDE:
  SDEProblem(f, g, u0, tspan, p)
  solve(prob, SRIW1(), trajectories=N)

DDE:
  DDEProblem(f, u0, h, tspan, p)
  solve(prob, MethodOfSteps(Tsit5()))

DAE:
  DAEProblem(res, du0, u0, tspan, p)
  solve(prob, Rodas5())

SOLVERS:
  Non-stiff: Tsit5(), RK4(), Dopri5()
  Stiff: Rosenbrock23(), TRBDF2(), RadauIIA5()
  SDE: SRIW1(), EM()
  DAE: Rodas5(), Rosenbrock23()

CALLBACKS:
  DiscreteCallback(condition, affect!)
  PeriodicCallback(affect!, dt)
  CallbackSet(cb1, cb2)
```