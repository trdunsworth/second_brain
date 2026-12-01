# 18. Metaprogramming & Macros

> **Goal:** Master metaprogramming in Julia — macros, expressions, code generation, and compile-time computation.
> **Prerequisite:** [03_Multiple_Dispatch.md](03_Multiple_Dispatch.md)
> **Time:** 3-4 hours.

---

## 1. Expressions & AST

### Expressions (Expr)
```julia
# Expression is a symbolic representation of code
ex = :(1 + 2)
typeof(ex)  # Expr
ex.head     # :call
ex.args     # Any[+, 1, 2]

# Construct expressions
ex = Expr(:call, :+, 1, 2)
eval(ex)    # 3

# Quote expressions
:(1 + 2)
:(x + y)
:(f(x, y))

# Interpolation in expressions
x = 42
:($x + 1)   # :(42 + 1)

# Splicing
args = [1, 2, 3]
:($(args...))  # :(1, 2, 3)
```

### Expression Tree Inspection
```julia
ex = :(a + b * c)
dump(ex)
# Expr
#  head: Symbol call
#  args: Array{Any}((3,))
#    1: Symbol +
#    2: Symbol a
#    3: Expr
#      head: Symbol call
#      args: Array{Any}((3,))
#        1: Symbol *
#        2: Symbol b
#        3: Symbol c
```

---

## 2. Macros

### Basic Macro Definition
```julia
macro mymacro(ex)
    return :(println("Executing: $ex"); $ex)
end

# Usage
@mymacro 1 + 2
# Output: Executing: (1 + 2)
# Returns: 3
```

### Macro with Multiple Arguments
```julia
macro mymacro2(x, y)
    return :(($x) + ($y))
end

@mymacro(1, 2)  # 3
```

### Hygiene (Variable Capture)
```julia
macro mymacro3(x)
    return :(x = $x + 1)  # This modifies caller's x
end

# To avoid hygiene issues, use esc()
macro mymacro4(x)
    return :($(esc(x)) = $(esc(x)) + 1)
end
```

### Practical Macro Examples
```julia
# Timing macro
macro timeit(ex)
    return quote
        t_start = time_ns()
        val = $ex
        t_end = time_ns()
        println("Elapsed: $(t_end - t_start) ns")
        val
    end
end

@timeit begin
    sleep(0.1)
    42
end

# Debug macro
macro debug(ex)
    return quote
        println("DEBUG: $ex = $(repr($ex))")
        $ex
    end
end

@debug(1 + 2)

# Conditional compilation macro
macro debug_only(ex)
    if get(ENV, "DEBUG", "0") == "1"
        return :($ex)
    else
        return nothing
    end
end

@debug_only(println("Debug info"))
```

---

## 3. Generated Functions

Generated functions compute their body at compile time based on argument types.

```julia
@generated function myfunc(x::T) where T
    if T <: Integer
        return :(x * 2)  # Integer-specific code
    else
        return :(x + 1)  # Other types
    end
end

myfunc(3)     # Returns 6 (uses Int path)
myfunc(3.0)   # Returns 4.0 (uses Float64 path)
```

### Advanced Generated Function
```julia
@generated function tuple_type(t::Tuple)
    n = length(t.parameters)
    return :(ntuple(i -> t[$i], $n))
end

tuple_type((1, 2.0, "three"))  # Works at compile time
```

### When to Use Generated Functions
- Type-dependent code generation
- Compile-time computation
- Avoiding runtime dispatch overhead
- Creating type-specific implementations

---

## 4. Code Inspection & Reflection

### Inspecting Code
```julia
# Lowered code
@code_lowered f(x)

# Typed code
@code_typed f(x)

# LLVM IR
@code_llvm f(x)

# Native assembly
@code_native f(x)
```

### Example
```julia
f(x) = x^2

@code_warntype f(3)       # Type stability check
@code_typed f(3)          # Typed AST
@code_llvm f(3)           # LLVM IR
@code_native f(3)         # Native assembly
```

---

## 5. Advanced Metaprogramming Patterns

### Code Generation for Boilerplate
```julia
# Generate multiple methods
for op in (:+, :-, :*, :/)
    @eval begin
        Base.$op(a::MyType, b::MyType) = MyType($op(a.val, b.val))
    end
end
```

### Macro for Testing
```julia
macro test_all(f, args)
    return quote
        @test $f($(args...)) ≈ expected
    end
end

# Usage
@test_all(myfunc, (1, 2))
```

### Domain-Specific Language (DSL)
```julia
macro mydsl(ex)
    # Transform DSL syntax to Julia code
    return :(println("DSL: $ex"))
end

@mydsl begin
    x = 1
    y = 2
end
```

---

## 5. Practice Exercises

### Exercise 1: Simple Macro
```julia
# 1. Create a macro that logs function calls
# 2. Create a memoize macro that caches results
# 3. Create a timing macro
```

### Exercise 2: Generated Function
```julia
# 1. Create a generated function that returns different code based on type
# 2. Test with Int, Float64, String
# 3. Verify different code paths
```

### Exercise 3: Code Generation
```julia
# 1. Generate getter/setter methods for a struct
# 2. Generate comparison operators
# 3. Test the generated code
```

---

## Quick Reference Card

```
EXPRESSIONS:
  :(1 + 2)           # Quote expression
  ex.head            # Expression head
  ex.args            # Expression arguments
  eval(ex)           # Evaluate expression
  $(var)             # Interpolate in expression

MACROS:
  macro name(args)   # Define macro
  @name(args)        # Call macro
  esc(x)             # Escape hygiene
  @macroexpand ex    # See macro expansion

GENERATED FUNCTIONS:
  @generated function f(x::T) where T
      return :(code)
  end
  # Compile-time code generation

CODE INSPECTION:
  @code_lowered f(x)    # Lowered AST
  @code_typed f(x)        # Typed AST
  @code_llvm f(x)         # LLVM IR
  @code_native f(x)       # Assembly
  @code_warntype f(x)     # Type stability

PATTERNS:
  @eval expr            # Evaluate expression
  @gensym               # Generate unique symbol
  QuoteNode(x)          # Quote a value
```