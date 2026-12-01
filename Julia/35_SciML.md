# 35. Scientific Machine Learning (SciML)

> **Goal:** Master SciML — scientific machine learning that combines scientific computing with machine learning for physics-informed modeling.
> **Prerequisite:** [17_Deep_Learning.md](17_Deep_Learning.md), [36_DiffEq_Simulation.md](36_DiffEq_Simulation.md)
> **Time:** 4-5 hours.

---

## 1. SciML Overview

SciML combines scientific computing (differential equations, numerical methods) with machine learning (neural networks, optimization) to create physics-informed models that respect physical laws while learning from data.

### SciML Ecosystem
| Package | Purpose |
|---------|---------|
| `SciMLBase` | Core SciML abstractions |
| `DifferentialEquations.jl` | ODE/SDE/DAE solvers |
| `ModelingToolkit.jl` | Symbolic modeling |
| `DiffEqFlux.jl` | Neural ODEs |
| `NeuralPDE.jl` | Physics-informed neural networks |
| `Optimization.jl` | Optimization |
| `DataDrivenDiffEq.jl` | Data-driven discovery |

---

## 2. Neural ODEs (Neural Differential Equations)

### Neural ODE Basics
```julia
using Flux, DiffEqFlux, OrdinaryDiffEq

# Define neural ODE
dudt = Chain(Dense(2, 50, tanh), Dense(50, 2))

# Initial condition
u0 = [1.0, 0.0]

# Time span
tspan = (0.0, 10.0)

# Time points
t = range(0, 10, length=100)

# Solve neural ODE
prob = ODEProblem(dudt, u0, tspan)
sol = solve(prob, Tsit5(), saveat=t)

# Predictions
predictions = sol[1, :]  # First component
```

### Training Neural ODE
```julia
# Generate training data
x_data = rand(2, 100)
y_data = x_data .+ randn(2, 100) * 0.1

# Loss function
function loss()
    pred = solve(prob, Tsit5(), saveat=t, sensealg=BacksolveAdjoint())
    return sum(abs2, pred - y_data)
end

# Optimize
opt = ADAM()
for i in 1:100
    grads = gradient(() -> loss(), params(dudt))
    update!(opt, params(dudt), grads)
end
```

### Neural ODE with Parameters
```julia
# Learnable parameters
p = [1.0, 2.0]  # Parameters to learn

function dudt_with_params(u, p, t)
    return [p[1] * u[1] - p[2] * u[1] * u[2],
            -p[1] * u[2] + p[2] * u[1] * u[2]]
end

prob = ODEProblem(dudt_with_params, u0, tspan, p)

# Train parameters
opt = ADAM()
for i in 1:100
    grads = gradient(() -> begin
        sol = solve(prob, Tsit5(), saveat=t)
        return sum(abs2, sol[1, :] - y_data[1, :])
    end, params(p))
    update!(opt, p, grads)
end
```

---

## 2. Physics-Informed Neural Networks (PINNs)

### PINN Basics
```julia
using NeuralPDE, ModelingToolkit

# Define PDE: du/dt = D * d²u/dx² (heat equation)
@parameters t x
@variables u(..)
D = 0.1

D2 = Differential(x)^2
D1 = Differential(t)

eq = D1(u(t,x)) ~ D * D2(u(t,x))

# Boundary conditions
bcs = [
    u(0, x) ~ sin(pi * x),  # Initial condition
    u(t, 0) ~ 0.0,          # Boundary condition
    u(t, 1) ~ 0.0           # Boundary condition
]

# Domain
domains = [t ∈ Interval(0.0, 1.0), x ∈ Interval(0.0, 1.0)]

# Discretize
dx = 0.05
dt = 0.05
discretization = NeuralPDE.GridTraining(dx, dt)

# Create PDE system
pde_system = PDESystem(eq, bcs, domains, [t, x], [u(t, x)])

# Solve
prob = discretize(pde_system, discretization)
sol = solve(prob, ADAM(), 1000)
```

### PINN with Multiple PDEs
```julia
# Coupled PDE system
@parameters t x
@variables u(..) v(..)

# Reaction-diffusion system
du = Differential(t)
d2u = Differential(x)^2

eq1 = du(u(t,x)) ~ D_u * d2u(u(t,x)) - k1 * u(t,x) * v(t,x) + k2 * w(t,x)
eq2 = du(v(t,x)) ~ D_v * d2u(v(t,x)) - k1 * u(t,x) * v(t,x)
eq3 = du(w(t,x)) ~ k1 * u(t,x) * v(t,x) - k2 * w(t,x)

# Boundary conditions
bcs = [
    u(0, x) ~ 1.0,
    v(0, x) ~ 1.0,
    w(0, x) ~ 0.0,
    u(t, 0) ~ 1.0,
    u(t, 1) ~ 0.0,
    v(t, 0) ~ 1.0,
    v(t, 1) ~ 0.0,
    w(t, 0) ~ 0.0,
    w(t, 1) ~ 0.0
]

# Domain
domains = [t ∈ Interval(0.0, 1.0), x ∈ Interval(0.0, 1.0)]

# Discretize
pde_system = PDESystem([eq1, eq2, eq3], bcs, domains, [t, x], [u(t,x), v(t,x), w(t,x)])
prob = discretize(pde_system, NeuralPDE.GridTraining(0.05, 0.05))
sol = solve(prob, ADAM(), 1000)
```

---

## 3. Neural ODE for System Identification

```julia
using DifferentialEquations, Flux, DiffEqFlux

# True system: Lotka-Volterra
function lotka_volterra(du, u, p, t)
    α, β, γ, δ = p
    du[1] = α * u[1] - β * u[1] * u[2]
    du[2] = -γ * u[2] + δ * u[1] * u[2]
end

# Generate data
p_true = [1.0, 0.1, 1.5, 0.75]
u0 = [1.0, 1.0]
tspan = (0.0, 10.0)
prob = ODEProblem(lotka_volterra, u0, tspan, p_true)
sol = solve(prob, Tsit5(), saveat=0.1)

# Neural ODE to learn parameters
dudt = Chain(
    Dense(2, 50, tanh),
    Dense(50, 2)
)

# Initial guess
p0 = [0.5, 0.1, 1.0, 0.5]

# Neural ODE
prob_nn = ODEProblem(dudt, u0, tspan)

# Loss function
function loss()
    sol = solve(prob_nn, Tsit5(), saveat=t, p=p0)
    return sum(abs2, sol .- sol_data)
end

# Optimize
opt = ADAM()
for i in 1:100
    grads = gradient(() -> loss(), params(dudt), params(p0))
    update!(opt, params(dudt), grads[1])
    update!(opt, p0, grads[2])
end
```

---

## 4. Data-Driven Discovery

### Sparse Identification of Nonlinear Dynamics (SINDy)
```julia
using DataDrivenDiffEq

# Generate data from known system
x = [1.0, 1.0]
tspan = (0.0, 10.0)
prob = ODEProblem(lotka_volterra, x, tspan, p_true)
sol = solve(prob, Tsit5(), saveat=0.1)

# Prepare data
X = Array(sol)
t = sol.t

# Define basis functions
basis = @basis([x, y], [x^2, y^2, x*y, x, y, 1])

# Define optimization problem
opt = DataDrivenDiffEq.Resolution(
    1e-4,
    maxiter=10000,
    iters=10,
    normalize=true,
    pinv=true,
    atol=0.01,
    maxiter_lstsq=10000
)

# Define problem
prob = ContinuousDataDrivenProblem(X, t; basis=basis)

# Solve
res = solve(prob, opt)

# Display results
println(res)
```

---

## 5. Physics-Informed Neural Networks with Boundary Conditions

```julia
# PINN for wave equation: u_tt = c^2 * u_xx
@parameters t x
@variables u(..)

c = 1.0

D2t = Differential(t)^2
D2x = Differential(x)^2

eq = D2t(u(t,x)) ~ c^2 * D2x(u(t,x))

# Boundary conditions
bcs = [
    u(0, x) ~ sin(pi * x),   # Initial displacement
    du(0, x) ~ 0.0,          # Initial velocity
    u(t, 0) ~ 0.0,           # Boundary
    u(t, 1) ~ 0.0            # Boundary
]

# Domain
domains = [t ∈ Interval(0.0, 1.0), x ∈ Interval(0.0, 1.0)]

# Discretize
dx = 0.05
dt = 0.05
discretization = NeuralPDE.GridTraining(dx, dt)

pde_system = PDESystem(eq, bcs, domains, [t, x], [u(t,x)])
prob = discretize(pde_system, discretization)
sol = solve(prob, ADAM(), 2000)
```

---

## 5. Practice Exercises

### Exercise 1: Neural ODE
```julia
# 1. Create a simple Neural ODE
# 2. Generate data from a known ODE
# 3. Train Neural ODE to approximate it
# 4. Compare predictions with true solution
```

### Exercise 2: PINN
```julia
# 1. Define a PDE (heat equation or wave equation)
# 2. Set up PINN with boundary conditions
# 3. Train PINN
# 4. Compare with analytical/numerical solution
```

### Exercise 3: SINDy
```julia
# 1. Generate data from a known dynamical system
# 2. Use SINDy to discover governing equations
# 3. Compare discovered equations with true equations
```

---

## Quick Reference Card

```
SCIML:
  Neural ODE: Chain(layers) → ODEProblem(dudt, u0, tspan) → solve(prob, solver)
  PINN: PDESystem(eq, bcs, domains, vars, dep_vars) → discretize → solve
  SINDy: DataDrivenDiffEqProblem(data, t, basis) → solve(optimizer)

NEURAL ODE:
  dudt = Chain(layers...)
  prob = ODEProblem(dudt, u0, tspan)
  sol = solve(prob, solver, saveat=t)

PINN:
  PDESystem(equations, bcs, domains, independent_vars, dependent_vars)
  prob = discretize(pde_system, GridTraining(dx, dt))
  sol = solve(prob, optimizer, n_iter)

DATA-DRIVEN DISCOVERY:
  basis = @basis(vars, basis_functions)
  prob = ContinuousDataDrivenProblem(X, t; basis=basis)
  res = solve(prob, optimizer)
```