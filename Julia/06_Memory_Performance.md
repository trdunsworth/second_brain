# 06. Memory Model & Performance Basics

> **Goal:** Understand Julia's memory layout, type stability, and performance profiling to write fast, allocation-free code.
> **Prerequisite:** [05_Collections.md](05_Collections.md)
> **Time:** 3-4 hours.

---

## 1. Memory Layout

### Stack vs Heap Allocation

```julia
# Bits types (primitive types) are stack-allocated
x = 42          # Int64 - stack allocated
y = 3.14        # Float64 - stack allocated

# Composite types can be stack-allocated if isbits
struct Point
    x::Float64
    y::Float64
end
p = Point(1.0, 2.0)  # Stack allocated (isbits type)

# Non-bits types are heap-allocated
struct MutablePoint
    x::Float64
    y::Float64
end
mutable_point = MutablePoint(1.0, 2.0)  # Heap allocated

# Arrays are always heap-allocated
v = [1, 2, 3]  # Heap allocated
```

### Checking Memory Layout
```julia
using InteractiveUtils

# Check if type is bits type (stack allocated)
isbits(Int64)        # true
isbits(Float64)      # true
isbits(Point)        # true (if all fields are bits types)
isbits(MutablePoint) # false (mutable structs are not bits types)

# Check size
sizeof(Int64)        # 8 bytes
sizeof(Float64)      # 8 bytes
sizeof(Point)        # 16 bytes
sizeof([1,2,3])      # Pointer + size info (not element count)

# Check if type is inlineable in arrays
isinlinearraytype(Vector{Int})    # true
isinlinearraytype(Vector{Point})  # true (if Point is bits)
```

---

## 2. Type Stability

### Why Type Stability Matters

Type stability allows the compiler to generate specialized, fast machine code. Type instability causes boxing, dynamic dispatch, and allocations.

```julia
# TYPE UNSTABLE - compiler cannot infer return type
function unstable(flag::Bool)
    if flag
        return 1        # Int
    else
        return 1.0      # Float64
    end
end

# TYPE STABLE - consistent return type
function stable(flag::Bool)::Float64
    if flag
        return 1.0
    else
        return 1.0
    end
end

# Or use Union type explicitly
function stable2(flag::Bool)::Union{Int, Float64}
    if flag
        return 1
    else
        return 1.0
    end
end
```

### Checking Type Stability
```julia
using InteractiveUtils

@code_warntype stable(1.0)      # Clean output = stable
@code_warntype unstable(true)   # Red/Boxed = unstable

# Example of what unstable looks like:
# Body::
#  1 │     %1 = (flag > 0)::Bool
#  2 │     if %1
#  3 │         %3 = 1::Int64
#  4 │         goto %5
#  5 │     else
#  6 │         %6 = 1.0::Float64
#  7 │         goto %5
#  8 │     end
#  9 │     %8 = φ (%3::Int64, %6::Float64)::Union{Int64, Float64}
# ...
```

### Common Type Instability Sources
```julia
# BAD: Variable changes type
function bad1(x)
    x = 1       # Int
    x = 1.0     # Float64 - type change!
    return x
end

# GOOD: Consistent type
function good1(x)
    x = 1.0
    x = 2.0
    return x
end

# BAD: Untyped container
function bad2()
    v = Any[]
    push!(v, 1)
    push!(v, 2.0)
    return v
end

# GOOD: Typed container
function good2()
    v = Float64[]
    push!(v, 1.0)
    push!(v, 2.0)
    return v
end

# BAD: Global variable (type can change)
GLOBAL_VAR = 1
function bad3()
    GLOBAL_VAR = 2.0
    return GLOBAL_VAR
end

# GOOD: Pass as argument or use const
const GLOBAL_CONST = 1
function good3()
    return GLOBAL_CONST
end
```

---

## 3. Profiling & Benchmarking

### BenchmarkTools.jl
```julia
using BenchmarkTools

# Basic timing
@time f(x)                    # Quick timing
@btime f(x)                   # Accurate benchmarking (multiple runs)
@benchmark f(x)               # Detailed statistics

# With allocations
@allocated f(x)               # Bytes allocated

# Compare functions
@btime f1(x)
@btime f2(x)

# Advanced
@belapsed f(x)                # Just elapsed time
@benchmark f(x) samples=10000 evals=1000
```

### Profiling
```julia
using Profile
using ProfileView

# Profile a function
@profile f(x)

# View flame graph
ProfileView.view()

# Clear profile
Profile.clear()

# Print profile to console
Profile.print()
```

### Allocation Tracking
```julia
# Check allocations
@allocated f(x)                 # Bytes allocated in one call

# Find allocation sources
using Traceur
@trace f(x)                     # Show where allocations occur
```

---

## 4. Performance Best Practices

### 1. Type Stability
```julia
# Bad
function bad(x)
    if x > 0
        return 1
    else
        return 1.0
    end
end

# Good
function good(x)::Float64
    if x > 0
        return 1.0
    else
        return 1.0
    end
end
```

### 2. Avoid Global Variables
```julia
# Bad - global variable can change type
GLOBAL_VAR = 1
function bad_global()
    return GLOBAL_VAR
end

# Good - pass as argument or use const
const GOOD_CONST = 1
function good_global()
    return GOOD_CONST
end

# Or pass as argument
function good_arg(x)
    return x
end
```

### 3. Avoid `Any` Containers
```julia
# Bad - Any container causes boxing
bad_vec = Any[1, 2.0, "three"]

# Good - typed container
good_vec = Float64[1.0, 2.0, 3.0]
```

### 4. Preallocate Outputs
```julia
# Bad - allocates new array each iteration
function bad_allocate(n)
    result = []
    for i in 1:n
        push!(result, i^2)
    end
    return result
end

# Good - preallocate
function good_preallocate(n)
    result = Vector{Int}(undef, n)
    for i in 1:n
        result[i] = i^2
    end
    return result
end

# Better - comprehension
function good_comprehension(n)
    return [i^2 for i in 1:n]
end
```

### 5. Use `view` Instead of Slicing
```julia
# Bad - copies data
sub = v[2:5]

# Good - view (no copy)
sub = view(v, 2:5)
sub = @view v[2:5]  # Macro version

# Modify in-place through view
@view v[2:5] .= 0
```

### 6. In-Place Operations
```julia
# Bad - allocates new array
v = v .+ 1

# Good - in-place
v .= v .+ 1
v .+= 1             # Same thing

# Many functions have ! versions
sort!(v)            # Sort in-place
filter!(iseven, v)  # Filter in-place
```

---

## 5. Common Performance Pitfalls

### 1. Global Variables in Loops
```julia
# Bad
global_counter = 0
function bad_global_loop(n)
    for i in 1:n
        global_counter += i
    end
    return global_counter
end

# Good
function good_loop(n)
    total = 0
    for i in 1:n
        total += i
    end
    return total
end
```

### 2. Type Instability in Loops
```julia
# Bad
function bad_loop(n)
    x = 0
    for i in 1:n
        x = i % 2 == 0 ? i : 1.0  # Type changes!
    end
    return x
end

# Good
function good_loop(n)
    x = 0.0
    for i in 1:n
        x = i % 2 == 0 ? Float64(i) : 1.0
    end
    return x
end
```

### 3. Repeated Computation in Loops
```julia
# Bad
function bad_repeated(n)
    result = 0
    for i in 1:n
        result += sin(pi) * i  # sin(pi) computed every iteration!
    end
    return result
end

# Good
function good_repeated(n)
    sin_pi = sin(pi)
    result = 0.0
    for i in 1:n
        result += sin_pi * i
    end
    return result
end
```

---

## 5. Memory Optimization Techniques

### 1. Use `@views` for Slicing
```julia
v = rand(1000)
# Bad - allocates new array
sub = v[2:500]

# Good - view (no allocation)
sub = @view v[2:500]
sub = view(v, 2:500)
```

### 2. Reuse Buffers
```julia
# Bad - allocates new array each call
function bad_process(data)
    result = similar(data)
    for i in eachindex(data)
        result[i] = data[i]^2
    end
    return result
end

# Good - pass output buffer
function good_process(data, output)
    for i in eachindex(data)
        output[i] = data[i]^2
    end
    return output
end

# Usage
output = similar(data)
good_process(data, output)
```

### 3. Avoid `@inbounds` Unless Certain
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
function fast_sum(v)
    s = 0
    @inbounds for i in 1:length(v)
        s += v[i]
    end
    return s
end
```

---

## 5. Practice Exercises

### Exercise 1: Type Stability
```julia
# Fix these type-unstable functions:
function bad1(flag)
    if flag
        return 1
    else
        return 1.0
    end
end

function bad2(n)
    x = 0
    for i in 1:n
        x = i % 2 == 0 ? i : 1.0
    end
    return x
end
```

### Exercise 2: Memory Optimization
```julia
# Optimize this function:
function slow_function(n)
    result = []
    for i in 1:n
        push!(result, i * sin(i))
    end
    return result
end
```

### Exercise 3: Profiling
```julia
# Profile this function and identify bottlenecks:
function complex_function(n)
    result = zeros(n)
    for i in 1:n
        for j in 1:n
            result[i] += sin(i * j) * cos(i + j)
        end
    end
    return result
end
```

---

## Quick Reference Card

```
MEMORY:
  isbits(T)           # Stack allocated?
  sizeof(T)           # Bytes
  fieldoffset(T, :f)  # Field offset
  @allocated f(x)     # Bytes allocated

TYPE STABILITY:
  @code_warntype f(x)     # Check stability
  f(x)::Float64           # Force return type
  const GLOBAL = 1        # Immutable global

PERFORMANCE:
  @time f(x)              # Quick timing
  @btime f(x)             # BenchmarkTools
  @profile f(x)           # Profile
  ProfileView.view()      # Flame graph

ALLOCATION:
  view(v, 2:5)            # No copy
  @view v[2:5]            # Macro version
  v .= v .+ 1             # In-place broadcast
  preallocate: Vector{Int}(undef, n)

PITFALLS:
  Global variables in loops
  Type instability (mixed return types)
  Any[] containers
  Repeated computation in loops
  Missing preallocation

OPTIMIZATION:
  @inbounds               # Skip bounds checking (unsafe)
  @simd                   # SIMD loops
  Threads.@threads        # Multi-threading
```