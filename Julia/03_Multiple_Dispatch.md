# 03. Multiple Dispatch — The Heart of Julia

> **Goal:** Master multiple dispatch — Julia's core paradigm that enables extensibility, composability, and performance.
> **Prerequisite:** [02_Syntax_Types.md](02_Syntax_Types.md)
> **Time:** 2-3 hours.

---

## 1. What is Multiple Dispatch?

### Single vs Multiple Dispatch

| Language | Dispatch | Example |
|----------|----------|---------|
| **Python, Java, C++** | Single dispatch | `obj.method(args)` — dispatch on `obj` only |
| **Julia** | Multiple dispatch | `f(args...)` — dispatch on **all** arguments |

```julia
# Python-style (single dispatch)
class Circle:
    def area(self): return 3.14 * self.r^2

# Julia (multiple dispatch)
area(c::Circle) = π * c.r^2
area(r::Rectangle) = r.w * r.h
area(t::Triangle) = 0.5 * t.b * t.h
```

### Why Multiple Dispatch Matters
| Benefit | Explanation |
|---------|-------------|
| **Extensibility** | Add methods to existing functions without modifying original code |
| **Composability** | Libraries interoperate without coordination |
| **Performance** | Compiler specializes for concrete types |
| **Expressiveness** | Natural mathematical notation `+(a, b)` not `a.add(b)` |

---

## 2. Methods & Generic Functions

### Generic Functions
```julia
# Generic function = name + set of methods
function add(x, y)
    x + y
end

# Equivalent to:
const add = Function{(:add,), Tuple{Any, Any}}
```

### Methods (Implementations)
```julia
# Define methods for specific types
area(c::Circle) = π * c.r^2
area(r::Rectangle) = r.w * r.h
area(t::Triangle) = 0.5 * t.b * t.h

# Inspect methods
methods(area)
# 3 methods for generic function "area":
# [1] area(c::Circle) in Main at REPL[1]:1
# [2] area(r::Rectangle) in Main at REPL[2]:1
# [3] area(t::Triangle) in Main at REPL[3]:1
```

### Method Tables
```julia
# Each generic function has a method table
methodswith(Circle)      # All methods with Circle argument
methodswith(Circle, supertypes=true)  # Including supertypes

# List all methods of a function
methods(+, (Int, Int))  # Specific signature
```

---

## 3. Method Dispatch Mechanics

### Dispatch Algorithm
```
1. Collect all applicable methods (matching argument types)
2. Sort by specificity (most specific first)
3. Select most specific applicable method
4. If tie → ambiguity error
```

### Specificity Rules
```julia
# Most specific = most concrete types
f(x::Int)       # Most specific for Int
f(x::Integer)   # Less specific (abstract)
f(x::Number)    # Even less specific
f(x::Any)       # Least specific (catch-all)

# Subtyping determines specificity
Int <: Integer <: Number <: Any
```

### Ambiguity Errors
```julia
# Ambiguous! Both equally specific
f(x::Int, y::Float64) = "A"
f(x::Float64, y::Int) = "B"

# Call: f(1, 2.0)  # ERROR: MethodError - ambiguous
# Fix: Define more specific method
f(x::Int, y::Int) = "C"
```

---

## 4. Defining Methods

### Method Syntax Variants
```julia
# Short form (one-liner)
square(x) = x * x

# Full form
function square(x)
    x * x
end

# With type annotations
square(x::Int) = x * x
square(x::Float64) = x * x

# Parametric methods
square(x::T) where T<:Number = x * x

# Multiple dispatch on multiple args
+(x::Int, y::Int) = x + y
+(x::Float64, y::Float64) = x + y
+(x::Complex, y::Complex) = Complex(re(x)+re(y), im(x)+im(y))
```

### Method Definition Locations
```julia
# In module
module Math
    export add
    add(x, y) = x + y
    add(x::Int, y::Int) = x + y
end

# Extending Base functions
import Base: +
+(x::MyType, y::MyType) = MyType(x.val + y.val)

# Multiple dispatch on multiple arguments
import Base: *
*(x::Matrix, y::Vector) = x * y
*(x::Vector, y::Matrix) = x * y
```

---

## 5. Type-Based Dispatch Patterns

### Pattern 1: Type Hierarchy Dispatch
```julia
abstract type Shape end
struct Circle <: Shape; r::Float64 end
struct Rectangle <: Shape; w::Float64; h::Float64 end

area(s::Shape) = error("Not implemented")
area(c::Circle) = π * c.r^2
area(r::Rectangle) = r.w * r.h
```

### Pattern 2: Trait-Based Dispatch
```julia
# Traits as types
abstract type IteratorStyle end
struct HasLength <: IteratorStyle end
struct HasEltype <: IteratorStyle end

iterator_style(::Type{<:Array}) = HasLength()
iterator_style(::Type{<:Generator}) = HasEltype()

# Dispatch on trait
function collect(itr)
    _collect(itr, iterator_style(typeof(itr)))
end
```

### Pattern 3: Value Dispatch (Val)
```julia
# Value as type
f(Val{1}()) = "one"
f(Val{2}()) = "two"
f(Val{n}()) where n = n

# Usage
f(Val(3))    # 3
f(Val(:sym)) # :sym
```

---

## 6. Diagonal Dispatch & Promotion

### Diagonal Dispatch
```julia
# Same type for all args
+(x::T, y::T) where T<:Number = x + y

# Different but related types
promote_rule(::Type{Int}, ::Type{Float64}) = Float64
promote(1, 2.0)  # (1.0, 2.0)

# In functions
function add(x, y)
    x + y  # Uses promotion automatically
end
```

### Promotion System
```julia
# Define promotion rules
Base.promote_rule(::Type{MyInt}, ::Type{Float64}) = Float64

# Automatic in arithmetic
1 + 2.0          # 3.0 (Int promoted to Float64)
[1, 2] + [3.0, 4.0]  # [4.0, 6.0] (promoted to Float64)

# Custom promotion
struct MyNumber
    val::Float64
end
Base.promote_rule(::Type{MyNumber}, ::Type{Int}) = MyNumber
```

---

## 7. Method Design Patterns

### Pattern 1: Fallback + Specialization
```julia
# Generic fallback
function process(data)
    println("Generic processing")
end

# Specialized for performance
process(data::Vector{Float64}) = process_float64(data)
process(data::Vector{Int}) = process_int(data)
```

### Pattern 2: Optional Arguments via Dispatch
```julia
# Optional argument via default method
function search(query; limit=10)
    _search(query, limit)
end

_search(query, limit::Int) = _search_internal(query, limit)
_search(query, limit::Nothing) = _search_internal(query, 10)
```

### Pattern 3: Trait-Based Dispatch
```julia
# Traits
abstract type IterStyle end
struct HasLength <: IterStyle end
struct SizedIterator <: IterStyle end

# Trait function
iter_style(::Type{<:Array}) = HasLength()
iter_style(::Type{<:Generator}) = SizedIterator()

# Dispatch
function collect(itr)
    _collect(itr, iter_style(typeof(itr)))
end

_collect(itr, ::HasLength) = collect(itr)  # Fast path
_collect(itr, ::SizedIterator) = [x for x in itr]  # Generic
```

---

## 8. Method Introspection & Debugging

### Finding Methods
```julia
# All methods of function
methods(+)

# Methods for specific types
methods(+, (Int, Int))

# All methods accepting a type
methodswith(Int)

# Including supertypes
methodswith(Int, supertypes=true)

# Show source
@edit +(1, 2)
@less +(1, 2)
```

### Debugging Dispatch
```julia
# Which method would be called?
@which f(1, 2.0)

# Show all applicable methods
applicable(f, 1, 2.0)

# Show method signatures
methods(f, (Int, Float64))

# Method list with source
methods(f, (Int, Float64), [Main])
```

### Ambiguity Detection
```julia
# Detect ambiguities in module
import Base.Test: detect_ambiguities
detect_ambiguities(MyModule)

# Or manually
Base.Test.detect_ambiguities(Base, Core)
```

---

## 8. Performance & Dispatch

### Compile-Time Dispatch
```julia
# Julia compiles specialized versions at first call
f(x::Int) = x + 1
f(x::Float64) = x + 1.0

# First call compiles; subsequent calls are fast
@btime f(1)       # Compiles Int method
@btime f(1.0)     # Compiles Float64 method
@btime f(1)       # Fast (cached)
```

### Avoiding Type Instability
```julia
# BAD: Type unstable
function bad(x)
    if rand() > 0.5
        return 1
    else
        return 1.0
    end
end

# GOOD: Type stable
function good(x)::Float64
    if rand() > 0.5
        return 1.0
    else
        return 1.0
    end
end
```

---

## 9. Advanced Patterns

### Holy Traits Pattern
```julia
# Trait definition
abstract type IteratorStyle end
struct HasLength <: IteratorStyle end
struct HasEltype <: IteratorStyle end

# Trait accessor
iterator_style(::Type{<:Array}) = HasLength()
iterator_style(::Type{<:Generator}) = HasEltype()

# Dispatch
function _collect(itr, ::HasLength)
    # Fast path: pre-allocate
    result = Vector{eltype(itr)}(undef, length(itr))
    for (i, v) in enumerate(itr)
        result[i] = v
    end
    result
end

function _collect(itr, ::HasEltype)
    # Generic fallback
    [x for x in itr]
end
```

### Generated Functions (Compile-Time Computation)
```julia
@generated function tuple_len(t::Tuple)
    return :(length(t))
end

# Compile-time branching
@generated function foo(x)
    if x isa Int
        return :(x * 2)
    else
        return :(x + 1)
    end
end
```

---

## Practice Exercises

### Exercise 1: Basic Dispatch
```julia
# Define a function `collide` that dispatches on:
# - (Circle, Circle) -> "circle-circle"
# - (Circle, Rectangle) -> "circle-rect"
# - (Rectangle, Rectangle) -> "rect-rect"
# Test with different argument orders
```

### Exercise 2: Ambiguity Resolution
```julia
# Create ambiguous methods:
f(x::Int, y::Float64) = "A"
f(x::Float64, y::Int) = "B"

# Fix by adding disambiguating methods
```

### Exercise 3: Trait-Based Dispatch
```julia
# Define traits: HasLength, HasEltype
# Implement iterator_style for Array, Generator, Tuple
# Write collect that dispatches on trait
```

### Exercise 4: Diagonal Dispatch
```julia
# Implement `add(x, y)` that:
# - Uses promotion for different numeric types
# - Has specialized methods for Int+Int, Float+Float
# - Handles promotion for Int+Float
```

---

## Quick Reference Card

```
MULTIPLE DISPATCH BASICS:
  f(x::Int) = ...         # Method for Int
  f(x::Float64) = ...     # Method for Float64
  f(x::T) where T<:Number # Parametric method

DISPATCH ORDER:
  Most specific type wins
  Int > Integer > Number > Any

AMBIGUITY:
  f(Int, Float) + f(Float, Int) = ERROR
  Fix: add f(Int, Int)

METHOD INTROSPECTION:
  methods(f)              # All methods
  methods(f, (Int, Int))  # Specific signature
  methodswith(Int)        # All methods with Int
  @which f(1, 2)          # Which method called
  @which f(1, 2.0)        # Which method for these args

METHOD DEFINITION:
  f(x) = x+1              # Short
  function f(x) end       # Full
  f(x::T) where T<:Number = ...

PARAMETRIC:
  f(x::T) where T<:Number
  f(x::T, y::T) where T<:Number  # Diagonal

TRAITS:
  abstract type Trait end
  struct HasLength <: Trait end
  trait_fn(::Type{Array}) = HasLength()

VAL DISPATCH:
  f(Val{1}()) = "one"
  f(Val{n}()) where n = n

DIAGONAL:
  +(x::T, y::T) where T<:Number = x+y

AMBIGUITY:
  detect_ambiguities(MyModule)
  @which f(1, 2.0)  # Which method?
```