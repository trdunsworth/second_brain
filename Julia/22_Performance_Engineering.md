# 22. Performance Engineering

> **Goal:** Master performance engineering in Julia — profiling, optimization, and writing fast code.
> **Prerequisite:** [06_Memory_Performance.md](06_Memory_Performance.md)
> **Time:** 3-4 hours.

---

## 1. Performance Mindset

Julia's philosophy is "write once, run fast" — but you need to write code that the compiler can optimize.

### Key Principles
1. **Type stability** - Functions should return the same type
2. **Avoid global variables** - They prevent optimization
3. **Avoid abstract types in loops** - Causes boxing
4. **Preallocate memory** - Avoid allocations in hot loops
5. **Use @inbounds carefully** - Only when bounds are guaranteed
6. **Profile before optimizing** - Measure, don't guess

---

## 2. Profiling Tools

### ProfileView.jl
```julia
using Profile, ProfileView

# Profile a function
@profile my_function(args)

# View flame graph
ProfileView.view()

# Clear profile
Profile.clear()
```

### BenchmarkTools.jl
```julia
using BenchmarkTools

# Basic timing
@time f(x)
@time f(x)  # Second run (compiled)

# Accurate benchmarking
@btime f(x)           # Multiple runs, statistics
@benchmark f(x)       # Detailed statistics

# Compare functions
@btime f1(x)
@btime f2(x)

# With allocations
@allocated f(x)
@belapsed f(x)
```

### Allocation Tracking
```julia
# Count allocations
@allocated f(x)

# Find allocation sources
using Traceur
@trace f(x)  # Shows allocation sites

# Count allocations per line
@allocated f(x)  # Total allocations
```

---

## 2. Common Performance Issues

### 1. Type Instability
```julia
# Bad
function bad(n)
    x = 0
    for i in 1:n
        x = i % 2 == 0 ? i : 1.0  # Type changes!
    end
    return x
end

# Good
function good(n)
    x = 0.0
    for i in 1:n
        x = i % 2 == 0 ? Float64(i) : 1.0
    end
    return x
end
```

### 2. Global Variables
```julia
# Bad
global_var = 1
function bad_func()
    return global_var + 1
end

# Good
function good_func(global_var)
    return global_var + 1
end

# Or const
const GOOD_CONST = 1
function good_const_func()
    return GOOD_CONST + 1
end
```

### 3. Abstract Types in Containers
```julia
# Bad
arr = Any[1, 2.0, "three"]
for x in arr
    # Can't optimize - type unknown
end

# Good
arr = Float64[1.0, 2.0, 3.0]
for x in arr
    # Can optimize - type known
end
```

### 4. Repeated Allocation in Loops
```julia
# Bad
function bad(n)
    result = []
    for i in 1:n
        push!(result, i)
    end
    return result
end

# Good - preallocate
function good(n)
    result = Vector{Int}(undef, n)
    for i in 1:n
        result[i] = i
    end
    return result
end

# Better - comprehension
function better(n)
    return [i for i in 1:n]
end
```

---

## 3. Optimization Techniques

### 1. @inbounds
```julia
# Safe (default)
function safe_sum(v)
    s = 0
    for i in 1:length(v)
        s += v[i]
    end
    return s
end

# Fast but unsafe (no bounds checking)
@inbounds function fast_sum(v)
    s = 0
    for i in 1:length(v)
        s += v[i]
    end
    return s
end

# Only use when you KNOW indices are valid
```

### 2. @simd (SIMD)
```julia
# Without SIMD
function sum_normal(v)
    s = 0.0
    for i in 1:length(v)
        s += v[i]
    end
    return s
end

# With SIMD hint
function sum_simd(v)
    s = 0.0
    @simd for i in 1:length(v)
        s += v[i]
    end
    return s
end
```

### 3. Loop Fusion
```julia
# Bad - multiple passes
result1 = x .+ 1
result2 = result1 .* 2
result3 = result2 .- 3

# Good - fused with @.
result = @. (x + 1) * 2 - 3
```

### 4. Loop Unrolling
```julia
# Manual unrolling for small fixed sizes
function unrolled_sum(v)
    n = length(v)
    s = 0
    i = 1
    while i <= n - 3
        s += v[i] + v[i+1] + v[i+2] + v[i+3]
        i += 4
    end
    while i <= n
        s += v[i]
        i += 1
    end
    return s
end
```

---

## 5. Memory Layout Optimization

### Column-Major Order
```julia
# Julia uses column-major order (like Fortran)
# Access columns first for best cache performance

# Good - column access
for j in 1:size(A, 2)
    for i in 1:size(A, 1)
        sum += A[i, j]
    end
end

# Bad - row access (cache misses)
for i in 1:size(A, 1)
    for j in 1:size(A, 2)
        sum += A[i, j]
    end
end
```

### Struct of Arrays vs Array of Structs
```julia
# Bad - Array of Structs (AoS)
struct Particle
    x::Float64
    y::Float64
    z::Float64
end
particles = [Particle(rand(), rand(), rand()) for i in 1:1000]
# Accessing all x values jumps over y and z values

# Good - Struct of Arrays (SoA)
struct ParticleSystem
    x::Vector{Float64}
    y::Vector{Float64}
    z::Vector{Float64}
end
particles = ParticleSystem(rand(1000), rand(1000), rand(1000))
# Accessing all x values is contiguous
```

---

## 5. Practice Exercises

### Exercise 1: Profile and Optimize
```julia
# 1. Write a slow function with type instability
# 2. Profile it with @profile
# 3. Fix type instability
# 4. Profile again and compare
```

### Exercise 2: Memory Optimization
```julia
# 1. Write a function that allocates in a loop
# 2. Optimize by preallocating
# 3. Compare @allocated before/after
```

### Exercise 3: SIMD Optimization
```julia
# 1. Write a simple sum function
# 2. Add @simd annotation
# 3. Benchmark with @btime
```

---

## Quick Reference Card

```
PROFILING:
  @profile f(x)           # Profile
  ProfileView.view()      # Flame graph
  @time f(x)              # Quick timing
  @btime f(x)             # Benchmark
  @allocated f(x)         # Allocations
  @trace f(x)             # Allocation sites

PERFORMANCE:
  @inbounds               # Skip bounds check
  @simd                   # SIMD hint
  @.                      # Broadcast fusion
  views                   # Avoid copies
  preallocation           # Avoid loop allocations

TYPE STABILITY:
  @code_warntype f(x)     # Check stability
  f(x)::Float64           # Force return type
  const GLOBAL = 1        # Immutable global

MEMORY LAYOUT:
  Column-major order      # Access columns first
  Struct of Arrays        # Better than Array of Structs
  isbits(T)               # Stack allocated?

OPTIMIZATION CHECKLIST:
  □ Type stable?
  □ No global variables?
  □ No Any containers?
  □ Preallocated?
  @inbounds where safe?
  @simd where applicable?
```