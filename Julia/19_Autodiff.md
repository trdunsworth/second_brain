# 19. Automatic Differentiation

> **Goal:** Master automatic differentiation in Julia using ForwardDiff, ReverseDiff, Zygote, and Enzyme.
> **Prerequisite:** [04_Control_Flow_Functions.md](04_Control_Flow_Functions.md)
> **Time:** 3-4 hours.

---

## 1. Automatic Differentiation Overview

Automatic differentiation computes exact derivatives of computer programs. Unlike symbolic differentiation (symbolic) or finite differences (numerical), AD is exact and efficient.

### AD Modes
| Mode | Best For | Packages |
|------|----------|----------|
| Forward Mode | Few inputs, many outputs | ForwardDiff.jl |
| Reverse Mode | Many inputs, few outputs | ReverseDiff.jl, Zygote.jl, Enzyme.jl |
| Mixed | Complex models | Combined approaches |

---

## 2. ForwardDiff.jl

Forward mode computes derivatives alongside values using dual numbers.

```julia
using ForwardDiff

# Simple derivative
f(x) = x^2 + 3x + 1
ForwardDiff.derivative(f, 2.0)  # 7.0 (2*2 + 3)

# Gradient (multiple inputs)
f(x) = x[1]^2 + x[2]^2
ForwardDiff.gradient(f, [1.0, 2.0])  # [2.0, 4.0]

# Jacobian
f(x) = [x[1]^2, x[2]^2, x[1]*x[2]]
ForwardDiff.jacobian(f, [1.0, 2.0])  # 2x2 Jacobian

# Hessian
ForwardDiff.hessian(f, [1.0, 2.0])  # 2x2 Hessian

# Higher-order derivatives
ForwardDiff.derivative(f, 2.0, 2)  # Second derivative
```

### Dual Numbers
```julia
using ForwardDiff

x = Dual(2.0, 1.0)  # value=2.0, derivative=1.0
y = x^2 + 3x + 1
y.value   # 11.0 (f(2) = 4 + 6 + 1)
y.partials[1]  # 7.0 (f'(2) = 4 + 3 = 7)

# Dual arithmetic
z = Dual(3.0, 0.0)  # Constant
w = x + z           # Dual(5.0, 1.0)
w = x * z           # Dual(6.0, 3.0)
```

---

## 3. ReverseDiff.jl

Reverse mode computes gradients efficiently for functions with many inputs.

```julia
using ReverseDiff

# Gradient
f(x) = x[1]^2 + x[2]^2 + x[3]^2
ReverseDiff.gradient(f, [1.0, 2.0, 3.0])  # [2.0, 4.0, 6.0]

# Jacobian
f(x) = [x[1]^2, x[2]^2, x[1]*x[2]]
ReverseDiff.jacobian(f, [1.0, 2.0])  # 2x2 Jacobian

# Gradient with config
config = GradientConfig(f, [1.0, 2.0])
ReverseDiff.gradient(f, [1.0, 2.0], config)
```

### ReverseDiff with Mutable State
```julia
# ReverseDiff requires functions to be pure (no side effects)
# Use with care for in-place operations
function f(x)
    y = similar(x)
    for i in eachindex(x)
        y[i] = x[i]^2
    end
    return sum(y)
end
ReverseDiff.gradient(f, [1.0, 2.0, 3.0])
```

---

## 4. Zygote.jl

Zygote is source-to-source AD, popular for machine learning (Flux.jl uses it).

```julia
using Zygote

# Gradient
f(x) = x[1]^2 + x[2]^2
Zygote.gradient(f, [1.0, 2.0])  # ([2.0, 4.0],)

# Gradient with respect to specific arguments
f(x, y) = x^2 + y^2
Zygote.gradient(f, 3.0, 4.0)  # ([6.0], [8.0])

# Jacobian
Zygote.jacobian(f, [1.0, 2.0])

# Hessian
Zygote.hessian(f, [1.0, 2.0])

# Higher-order derivatives
Zygote.derivative(f, 2.0, 2)  # Second derivative
```

### Zygote with Control Flow
```julia
f(x) = if x > 0
    x^2
else
    -x^2
end

Zygote.gradient(f, 2.0)  # ([4.0],)
Zygote.gradient(f, -2.0)  # ([4.0],)
```

### Zygote with Loops
```julia
function f(x)
    y = 0.0
    for i in eachindex(x)
        y += x[i]^2
    end
    return y
end

Zygote.gradient(f, [1.0, 2.0, 3.0])  # ([2.0, 4.0, 6.0],)
```

---

## 5. Enzyme.jl

Enzyme is LLVM-based AD, often faster than Zygote for large models.

```julia
using Enzyme

# Gradient
f(x) = x[1]^2 + x[2]^2
Enzyme.gradient(f, [1.0, 2.0])  # ([2.0, 4.0],)

# Jacobian
Enzyme.jacobian(f, [1.0, 2.0])

# Hessian
Enzyme.hessian(f, [1.0, 2.0])
```

### Enzyme with In-place Operations
```julia
function f(x, y)
    y[1] = x[1]^2
    y[2] = x[2]^2
    return y[1] + y[2]
end

x = [1.0, 2.0]
y = zeros(2)
Enzyme.gradient(f, Duplicated(x, y))  # ([2.0, 4.0], [1.0, 1.0])
```

---

## 5. Choosing AD Library

| Library | Best For | Pros | Cons |
|---------|----------|------|------|
| ForwardDiff | Few inputs, many outputs | Simple, reliable | Slow for many inputs |
| ReverseDiff | Many inputs, few outputs | Fast for ML | Limited control flow |
| Zygote | ML, general purpose | Source-to-source, flexible | Can be slow to compile |
| Enzyme | Performance-critical | Fast, LLVM-based | Newer, fewer features |

### When to Use Each
```julia
# Few inputs (< 10), many outputs → ForwardDiff
f(x::Vector) = [x[1]^2, x[2]^2, x[1]*x[2]]
ForwardDiff.jacobian(f, [1.0, 2.0])

# Many inputs (> 10), few outputs → ReverseDiff/Zygote/Enzyme
f(x) = sum(x.^2)
Zygote.gradient(f, rand(1000))

# ML training → Zygote (Flux uses it)
model(x) = W * x .+ b
Zygote.gradient(() -> loss(model(x), y), params(model))
```

---

## 5. Performance Tips

### Avoid Allocations in AD
```julia
# Bad - allocates in inner function
function bad_f(x)
    y = zeros(length(x))
    for i in eachindex(x)
        y[i] = x[i]^2
    end
    return sum(y)
end

# Good - preallocate
function good_f(x, y)
    @inbounds for i in eachindex(x)
        y[i] = x[i]^2
    end
    return sum(y)
end

# Use with AD
y = zeros(length(x))
Zygote.gradient((x, y) -> good_f(x, y), x, y)
```

### In-place AD
```julia
using Enzyme

# In-place gradient computation
function f(x, y)
    y .= x.^2
    return sum(y)
end

x = rand(1000)
y = zeros(1000)
Enzyme.gradient(f, Duplicated(x, Duplicated(y)))
```

---

## 5. Practice Exercises

### Exercise 1: ForwardDiff
```julia
# 1. Compute gradient of f(x) = sum(x.^2) at x = [1,2,3]
# 2. Compute Jacobian of f(x) = [x[1]^2, x[2]^2, x[1]*x[2]]
# 3. Compute Hessian of f(x) = x[1]^2 + x[2]^2
```

### Exercise 2: Zygote
```julia
# 1. Implement a simple neural network layer
# 2. Compute gradients with Zygote
# 3. Update weights with gradient descent
```

### Exercise 3: Performance Comparison
```julia
# 1. Compare ForwardDiff vs Zygote for different input sizes
# 2. Measure time and allocations
# 3. Determine crossover point
```

---

## Quick Reference Card

```
FORWARD DIFF:
  ForwardDiff.derivative(f, x)       # First derivative
  ForwardDiff.derivative(f, x, n)    # nth derivative
  ForwardDiff.gradient(f, x)         # Gradient
  ForwardDiff.jacobian(f, x)         # Jacobian
  ForwardDiff.hessian(f, x)          # Hessian

REVERSE DIFF:
  ReverseDiff.gradient(f, x)         # Gradient
  ReverseDiff.jacobian(f, x)         # Jacobian
  ReverseDiff.hessian(f, x)          # Hessian

ZYGOTE:
  Zygote.gradient(f, x)              # Gradient
  Zygote.jacobian(f, x)              # Jacobian
  Zygote.hessian(f, x)               # Hessian
  Zygote.derivative(f, x, n)         # nth derivative

ENZYME:
  Enzyme.gradient(f, x)              # Gradient
  Enzyme.jacobian(f, x)              # Jacobian
  Enzyme.hessian(f, x)               # Hessian

CHOICE:
  Few inputs (≤10): ForwardDiff
  Many inputs (>10): ReverseDiff/Zygote/Enzyme
  ML training: Zygote
  Performance-critical: Enzyme
```