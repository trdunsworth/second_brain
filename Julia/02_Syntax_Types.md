# 02. Syntax, Types & Type System

> **Goal:** Master Julia's type system — the foundation of performance and multiple dispatch.
> **Prerequisite:** [01_Environment_Setup.md](01_Environment_Setup.md)
> **Time:** 2-3 hours.

---

## 1. Basic Syntax

### Variables & Assignment
```julia
# Variable names: Unicode allowed, case-sensitive
x = 42
π = 3.14159
α = 0.05
résumé = "CV"

# Multiple assignment
a, b, c = 1, 2, 3
x, y = y, x  # Swap

# Constants (convention: uppercase)
const GRAVITY = 9.81
const DEFAULT_TOL = 1e-6

# Type annotations (optional but recommended for clarity)
x::Int = 42
y::Float64 = 3.14
name::String = "Julia"
```

### Basic Types
```julia
# Numbers
Int, Int8, Int16, Int32, Int64, Int128
UInt8, UInt16, UInt32, UInt64, UInt128
Float16, Float32, Float64, BigFloat
Complex{Int}, Complex{Float64}
Rational{Int}, BigInt, BigFloat

# Text
Char          # Single character 'a'
String        # UTF-8 string "hello"
SubString     # View into String

# Boolean
Bool          # true, false

# Nothing & Missing
nothing       # Absence of value (like null)
missing       # Missing data (like NA in R)
```

### Literals
```julia
# Integers
42, 0x2A, 0o52, 0b101010  # hex, octal, binary

# Floats
3.14, 1.5e10, 1.5f0  # Float64, Float32

# Complex
3 + 4im
Complex(3, 4)

# Rational
3//4, 1//2 + 1//3

# Strings
"hello"
"""multi-line
string"""
"interpolated: $x, $(x+1)"

# Chars
'a', 'α', '\n', '\u2665'
```

---

## 2. Type System Hierarchy

### Type Tree
```
Any                                    # Top type (everything)
├── Type{T}                             # Type of a type
├── Core.TypeofBottom / Union{}         # Bottom type (no values)
├── Core.TypeofReal                    # Union{AbstractFloat, Integer, Rational}
├── Number
│   ├── Complex{<:Real}
│   └── Real
│       ├── AbstractFloat (Float16, Float32, Float64, BigFloat)
│       ├── Integer (Bool, Int8..Int128, UInt8..UInt128, BigInt)
│       └── Rational{<:Integer}
├── AbstractString (String, SubString)
├── AbstractChar (Char)
├── Symbol
├── Nothing (singleton: nothing)
├── Missing (singleton: missing)
├── Function
├── Type{T}                             # Type of T
├── DataType                            # Concrete types (structs)
├── AbstractArray{T,N}
│   ├── Array{T,N}                      # Dense arrays
│   ├── SparseMatrixCSC                 # Sparse
│   └── ...                             # StridedArray, etc.
├── Tuple
├── NamedTuple
├── Dict{K,V}
├── Set
├── Pair
├── Exception
├── IO
├── Task
├── Module
├── Union{}                             # Bottom (no values)
└── Union{Types...}                     # Union types
```

### Key Type Relationships
```julia
# Subtyping
Int <: Integer <: Number <: Any
Float64 <: AbstractFloat <: Real <: Number <: Any

# Check subtyping
Int <: Integer     # true
Float64 <: Int     # false
Union{Int, Float} <: Number  # true

# Type queries
supertype(Int)      # Integer
subtypes(Integer)   # [Bool, Int8, ..., BigInt]
```

---

## 3. Concrete vs Abstract Types

### Abstract Types (Cannot be instantiated)
```julia
abstract type Animal end
abstract type Mammal <: Animal end
abstract type Bird <: Animal end

# Abstract types define interfaces
abstract type Shape end
abstract type Polygon <: Shape end
```

### Concrete Types (Can be instantiated)
```julia
# Immutable (preferred - faster, thread-safe)
struct Point
    x::Float64
    y::Float64
end

struct Circle
    center::Point
    radius::Float64
end

# Mutable (use when mutation needed)
mutable struct Counter
    count::Int
end
```

### Parametric Types (The Power of Julia)
```julia
# Parametric concrete type
struct Point{T<:Real}
    x::T
    y::T
end

# Usage
Point(1, 2)           # Point{Int}
Point(1.0, 2.0)       # Point{Float64}
Point(1//2, 3//4)     # Point{Rational{Int}}

# Parametric abstract type
abstract type AbstractVector{T} end

# Type parameters in methods
function distance(p::Point{T}, q::Point{T}) where T<:Real
    sqrt((p.x - q.x)^2 + (p.y - q.y)^2)
end
```

---

## 4. Composite Types Deep Dive

### Struct Keywords
```julia
# Immutable (default) - preferred
struct Point
    x::Float64
    y::Float64
end

# Mutable - fields can change
mutable struct Counter
    count::Int
end

# Abstract - defines interface
abstract type Shape end

# Primitive - bitstype (no fields)
primitive type UInt8 8 end
```

### Field Access & Construction
```julia
# Default constructor
p = Point(1.0, 2.0)
p.x, p.y          # Access fields
p = Point(1, 2)   # Float64 conversion

# Custom constructors
struct RationalNum
    num::Int
    den::Int
    function RationalNum(num::Int, den::Int)
        if den == 0
            error("Denominator cannot be zero")
        end
        g = gcd(num, den)
        new(num ÷ g, den ÷ g)
    end
end

# Outer constructors (alternative signatures)
Point(x::Int, y::Int) = Point(float(x), float(y))
Point(r::Real) = Point(r, r)  # Square

# Default field values (Julia 1.10+)
struct Config
    timeout::Int = 30
    retries::Int = 3
    verbose::Bool = false
end
Config()              # Uses defaults
Config(timeout=60)    # Partial override
```

### Field Metadata & Introspection
```julia
fieldnames(Point)         # (:x, :y)
fieldtypes(Point)         # (Float64, Float64)
fieldtype(Point, :x)      # Float64
fieldoffset(Point, :x)    # Memory offset (0)
sizeof(Point)             # 16 bytes
isimmutable(Point)        # true
isbits(Point)             # true (stack-allocated)
```

---

## 4. Parametric Types & Type Parameters

### Where Clauses (Constraints)
```julia
# Constrained type parameter
struct Wrapper{T<:Real}
    value::T
end

# Multiple constraints
struct Container{T<:Number, S<:AbstractString}
    value::T
    label::S
end

# Where on methods (more flexible)
function double(x::T) where T<:Number
    x + x
end

# Multiple constraints
function combine(x::T, y::S) where {T<:Number, S<:Number}
    x + y
end
```

### Covariance, Contravariance, Invariance
```julia
# Invariant (default for mutable containers)
Vector{Int} <: Vector{Number}   # false
Vector{Int} <: Vector{Int}      # true

# Covariant (immutable, Tuple)
Tuple{Int} <: Tuple{Number}     # true

# Contravariant (function arguments)
(f::Function{Int}) <: (f::Function{Number})  # true (contravariant)
```

---

## 5. Union Types & Special Types

### Union Types
```julia
# Union of types
Union{Int, Float64}     # Int or Float64
Union{Int, Nothing}     # Int or nothing
Union{}                 # Bottom type (no values)

# UnionAll (parametric unions)
Vector{<:Real}          # Vector{T} where T<:Real
Union{Vector{Int}, Vector{Float64}}  # Concrete union
```

### Special Singletons
```julia
# Nothing - absence of value
nothing::Nothing

# Missing - missing data (R-like NA)
missing::Missing

# Type as value
Type{Int}               # Type of Int
Type{<:Number}          # Type of any Number subtype

# Type of a type
typeof(Int)             # Type{Int}
typeof(1)               # Int
typeof(1.0)             # Float64
typeof(nothing)         # Nothing
typeof(missing)         # Missing
```

### Typeof & Instanceof
```julia
typeof(1)               # Int
typeof(1.0)             # Float64
typeof([1,2,3])         # Vector{Int}
typeof((1,2))           # Tuple{Int,Int}

isa(1, Int)             # true
isa(1, Number)          # true
isa(1, Float64)         # false
```

---

## 6. Type Inference & Stability

### Why Type Stability Matters
```julia
# Type stable - compiler knows return type
function stable(x::Float64)
    x + 1.0
end

# Type unstable - compiler cannot infer return type
function unstable(flag::Bool)
    if flag
        return 1        # Int
    else
        return 1.0      # Float64
    end
end

# Fix: make return type consistent
function stable2(flag::Bool)
    if flag
        return 1.0
    else
        return 1.0
    end
end

# Or use type annotation
function stable3(flag::Bool)::Float64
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

@code_warntype stable(1.0)      # No red = stable
@code_warntype unstable(true)   # Red = unstable

# In VS Code: hover over function shows stability
```

---

## 7. Type Annotations & Conversion

### Type Assertions vs Conversion
```julia
# Type assertion (runtime check, no conversion)
x = 1.5
x::Int          # ERROR: 1.5 is not Int

# Conversion (changes value)
Int(1.5)        # 1 (truncates)
Float64(1)      # 1.0
Rational(3, 4)  # 3//4

# convert function
convert(Int, 1.5)       # 1
convert(Float64, 1)     # 1.0
convert(Rational{Int}, 0.75)  # 3//4

# promote - common type
promote(1, 1.0)         # (1.0, 1.0)
promote_type(Int, Float64)  # Float64

# oftype - convert to type of another value
oftype(1.0, 1)          # 1.0
oftype(1, 1.0)          # 1
```

### Type Parameters in Functions
```julia
# Type parameter in signature
function identity(x::T) where T
    x
end

# Constrained type parameter
function add(x::T, y::T) where T<:Number
    x + y
end

# Return type annotation
function square(x::T)::T where T<:Number
    x * x
end
```

---

## 8. Advanced Type Patterns

### Traits (Type-Level Programming)
```julia
# Trait types
abstract type IteratorStyle end
struct IndexLinear <: IteratorStyle end
struct IndexCartesian <: IteratorStyle end

# Trait function
iterator_style(::Type{<:AbstractArray}) = IndexLinear()
iterator_style(::Type{<:AbstractRange}) = IndexCartesian()

# Dispatch on trait
function iterate(iter::T, state) where T
    _iterate(iter, state, iterator_style(T))
end
```

### Val Types (Value as Type)
```julia
# Value as type parameter
struct StaticArray{N, T}
    data::NTuple{N, T}
end

# Value as type (Val)
f(Val{3}()) = 3
f(Val{N}()) where N = N

# Usage
f(Val(3))           # 3
f(Val(:symbol))     # :symbol
```

### Type Aliases
```julia
# Convenience aliases
const IntArray = Vector{Int}
const FloatArray = Vector{Float64}
const StrDict = Dict{String, String}
const OptInt = Union{Int, Nothing}

# Module-level aliases
module MyModule
    const Vec3 = SVector{3, Float64}
    const Mat3 = SMatrix{3, 3, Float64}
end
```

---

## 9. Type Introspection & Reflection

### Inspecting Types
```julia
# Type queries
supertype(Int)              # Integer
subtypes(Integer)           # [Bool, Int8, ..., BigInt]
fieldnames(Point)           # (:x, :y)
fieldtypes(Point)           # (Float64, Float64)
fieldtype(Point, :x)        # Float64
fieldoffset(Point, :x)      # 0
sizeof(Point)               # 16
isimmutable(Point)          # true
isbits(Point)               # true
isconcretetype(Point)       # true
isabstracttype(Animal)      # true

# Type parameters
typeparams(Point{Float64})  # (Float64,)
typeparams(Point)           # ()

# Type variables
TypeVar(:T, Number)         # T<:Number
```

### Runtime Type Checks
```julia
# Exact type match
typeof(x) === Int

# Subtype check
Int <: Integer

# Instance check
isa(x, Int)

# Type of expression
@typeof 1+1               # Int
@typeof(1+1)              # Int
```

---

## 9. Practice Exercises

### Exercise 1: Define Types
```julia
# 1. Immutable 3D point with Float64 coords
# 2. Mutable counter with Int count
# 3. Parametric Rectangle{T} with width, height
# 4. Abstract Shape with area() interface
# 5. Circle and Rectangle subtypes with area()
```

### Exercise 2: Type Parameters
```julia
# 1. Make Pair{T,S} where T<:Number, S<:AbstractString
# 2. Write function that only accepts Vector{<:Real}
# 3. Create Result{T,E} = Union{T, E} (like Result in Rust)
```

### Exercise 3: Type Stability
```julia
# Fix these to be type-stable:
function foo(x)
    if x > 0
        return 1
    else
        return 1.0
    end
end

function bar(x::Vector)
    return x[1]
end
```

---

## Quick Reference Card

```
TYPE HIERARCHY:
  Any
  ├── Type{T}              # Type of T
  ├── Number
  │   ├── Complex{<:Real}
  │   └── Real
  │       ├── AbstractFloat
  │       ├── Integer
  │       └── Rational
  ├── AbstractString
  ├── AbstractChar
  ├── Symbol
  ├── Nothing (nothing)
  ├── Missing (missing)
  ├── Function
  ├── DataType (concrete types)
  ├── AbstractArray{T,N}
  ├── Tuple
  ├── NamedTuple
  ├── Dict{K,V}
  ├── Set
  ├── Pair
  └── Union{} / Union{...}

CONCRETE TYPES:
  struct Point{T}           # immutable
      x::T; y::T
  end
  mutable struct Counter    # mutable
      count::Int
  end

PARAMETRIC TYPES:
  struct Wrapper{T<:Real}   # constrained
      value::T
  end
  f(x::T) where T<:Number = ...

SPECIAL:
  Nothing   (nothing)
  Missing   (missing)
  Union{}   (bottom)
  Union{A,B} (A or B)
  T<:S      (subtype constraint)
  Val{N}    (value as type)

TYPE QUERIES:
  supertype(T)      # parent
  subtypes(T)       # children
  fieldnames(T)     # field names
  fieldtypes(T)     # field types
  sizeof(T)         # bytes
  isbits(T)         # stack-allocated?
  isimmutable(T)    # immutable?
  isconcretetype(T)
  isabstracttype(T)

CONVERSION:
  Int(x)            # truncate
  Float64(x)        # promote
  convert(T, x)     # explicit
  promote(x,y)      # common type
  oftype(y, x)      # x as type of y
  oftype(1.0, 1)    # 1.0
```