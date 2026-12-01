# 24. Compiler Pipeline & Code Generation

> **Goal:** Understand Julia's compilation pipeline from source to machine code, and how to inspect and optimize at each stage.
> **Prerequisite:** [06_Memory_Performance.md](06_Memory_Performance.md)
> **Time:** 3-4 hours.

---

## 1. Julia Compilation Pipeline

Julia uses Just-In-Time (JIT) compilation via LLVM. The pipeline is:

```
Source Code → Parsing → Lowering → Type Inference → LLVM IR → Machine Code
```

### Compilation Stages
```julia
function f(x)
    return x^2 + 1
end

# Stage 1: Source Code
# function f(x)
#     return x^2 + 1
# end

# Stage 2: Lowered IR (IR code)
@code_lowered f(3)

# Stage 3: Typed IR (after type inference)
@code_typed f(3)

# Stage 4: LLVM IR
@code_llvm f(3)

# Stage 5: Native Assembly
@code_native f(3)
```

---

## 2. Lowered IR (@code_lowered)

The lowered IR is Julia's internal representation after lowering (desugaring).

```julia
function f(x)
    y = x + 1
    return y * 2
end

@code_lowered f(3)
```

Output shows:
- Variable assignments
- Control flow (gotos, branches)
- Function calls
- Box/unbox operations

### Example Output
```julia
CodeInfo(
1 │     %1 = x + 1
2 │     %2 = %1 * 2
3 │     return %2
)::Int64
```

---

## 3. Typed IR (@code_typed)

After type inference, Julia annotates types in the IR.

```julia
@code_typed f(3)
```

Output shows types for each variable and operation:

```julia
CodeInfo(
1 │     %1 = x + 1::Int64
2 │     %2 = %1 * 2::Int64
3 │     return %2
)::Int64
```

This is where type instability shows up:

```julia
function unstable(x)
    if x > 0
        return 1
    else
        return 1.0
    end
end

@code_typed unstable(1)
# Shows Union{Int64, Float64} for return type
```

---

## 4. LLVM IR (@code_llvm)

LLVM IR is a low-level, platform-independent representation.

```julia
@code_llvm f(3)
```

Output shows LLVM assembly-like code:
```llvm
define jl_i64 @julia_f_36357(i64) {
top:
  %1 = add i64 %0, 1
  %2 = mul i64 %1, 2
  ret i64 %2
}
```

### LLVM Optimizations
- Constant folding
- Dead code elimination
- Loop unrolling
- Inlining
- Vectorization

---

## 5. Native Assembly (@code_native)

The final output is native machine code for the target architecture.

```julia
@code_native f(3)
```

Output shows assembly (x86_64 example):
```asm
julia_f_36357:
    addq    %rdi, %rdi
    addq    $2, %rdi
    retq
```

---

## 6. Compilation Pipeline Example

```julia
function f(x)
    y = x + 1
    return y * 2
end

# Stage 1: Source
function f(x)
    y = x + 1
    return y * 2
end

# Stage 2: Lowered
@code_lowered f(3)
# %1 = x + 1
# %2 = %1 * 2
# return %2

# Stage 3: Typed
@code_typed f(3)
# %1 = x + 1::Int64
# %2 = %1 * 2::Int64
# return %2::Int64

# Stage 4: LLVM
@code_llvm f(3)
# %1 = add i64 %0, 1
# %2 = mul i64 %1, 2
# ret i64 %2

# Stage 5: Native
@code_native f(3)
# addq    %rdi, %rdi
# addq    $2, %rdi
# retq
```

---

## 6. Compilation Modes

```julia
# Compilation modes
julia -O0        # No optimization (fast compile, slow run)
julia -O1        # Basic optimization
julia -O2        # Standard optimization (default)
julia -O3        # Aggressive optimization

# Per-function
@code_llvm f(x)  # Default optimization
@code_llvm f(x)  # Same (no way to specify per-function optimization)
```

---

## 6. JIT Compilation Behavior

### First Call Compilation
```julia
function f(x)
    return x^2 + 1
end

# First call - compiles
@time f(3)  # Includes compilation time

# Second call - uses compiled version
@time f(3)  # Much faster

# Different type - recompiles
@time f(3.0)  # Compiles for Float64
```

### Precompilation
```julia
# Precompile a module
using MyPackage
Pkg.precompile()

# Or precompile specific functions
precompile(f, (Int,))
```

---

## 5. Practice Exercises

### Exercise 1: Inspect Compilation
```julia
# 1. Write a simple function
# 2. View all compilation stages
# 3. Compare type-stable vs type-unstable versions
```

### Exercise 2: Performance Analysis
```julia
# 1. Write a function with type instability
# 2. View @code_typed to see Union types
# 3. Fix type instability
# 4. View @code_typed again to confirm
```

### Exercise 3: LLVM Optimization
```julia
# 1. Write a function with dead code
# 2. View @code_llvm before and after optimization
# 3. Understand what LLVM optimizes away
```

---

## Quick Reference Card

```
COMPILATION PIPELINE:
  Source → Lowered → Typed → LLVM IR → Native

COMPILATION COMMANDS:
  @code_lowered f(x)    # Lowered IR
  @code_typed f(x)      # Typed IR (type inference)
  @code_llvm f(x)       # LLVM IR
  @code_native f(x)     # Native assembly

TYPE STABILITY:
  @code_typed f(x)      # Check for Union types
  @code_warntype f(x)   # Highlight type instability

OPTIMIZATION LEVELS:
  -O0   No optimization
  -O1   Basic
  -O2   Standard (default)
  -O3   Aggressive

JIT:
  First call compiles
  Type-specific compilation
  Precompile with Pkg.precompile()
```