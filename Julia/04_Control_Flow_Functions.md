# 04. Control Flow & Functions

> **Goal:** Master Julia's control flow constructs, function definitions, and functional programming patterns.
> **Prerequisite:** [03_Multiple_Dispatch.md](03_Multiple_Dispatch.md)
> **Time:** 2-3 hours.

---

## 1. Control Flow

### Conditionals
```julia
# If-elseif-else
if x > 0
    println("positive")
elseif x < 0
    println("negative")
else
    println("zero")
end

# Ternary operator
result = x > 0 ? "positive" : "non-positive"

# Short-circuit evaluation
x > 0 && println("positive")    # Only if true
x > 0 || println("non-positive") # Only if false

# If as expression (returns value)
result = if x > 0
    "positive"
else
    "non-positive"
end
```

### Loops

#### For Loops
```julia
# Range iteration
for i in 1:10
    println(i)
end

# Array iteration
for item in collection
    println(item)
end

# Index + value
for (i, val) in enumerate(collection)
    println("$i: $val")
end

# Zip multiple collections
for (x, y) in zip(xs, ys)
    println("$x, $y")
end

# Range with step
for i in 1:2:10   # 1, 3, 5, 7, 9
    println(i)
end
```

#### While Loops
```julia
while condition
    # body
end

# Do-while pattern
while true
    # body
    condition && break
end
```

#### Loop Control
```julia
for i in 1:10
    i == 3 && continue   # Skip iteration
    i == 7 && break      # Exit loop
    println(i)
end

# Labeled break/continue (nested loops)
outer = @label outer
for i in 1:3
    for j in 1:3
        i == 2 && j == 2 && @goto outer
    end
end
```

### Comprehensions & Generators
```julia
# Array comprehensions
squares = [x^2 for x in 1:10]
evens = [x for x in 1:10 if iseven(x)]

# Generator expressions (lazy)
sum(x^2 for x in 1:10)
any(iseven(x) for x in 1:10)

# Dict comprehension
dict = Dict(x => x^2 for x in 1:5)

# Set comprehension
unique_vals = Set(x for x in data if x > 0)

# Generator with filter
gen = (x^2 for x in 1:100 if isprime(x))
```

---

## 2. Functions

### Function Definition
```julia
# Short form (one-liner)
square(x) = x * x

# Full form
function square(x)
    x * x
end

# Multiple return values
function divrem(x, y)
    div(x, y), rem(x, y)
end
q, r = divrem(10, 3)

# Multiple dispatch
square(x::Int) = x * x
square(x::Float64) = x * x
square(x::Complex) = x * x
```

### Arguments

#### Positional & Keyword Arguments
```julia
# Positional
function greet(name, greeting="Hello")
    "$greeting, $name!"
end

greet("Alice")           # "Hello, Alice!"
greet("Bob", "Hi")       # "Hi, Bob!"

# Keyword arguments (after ;)
function greet(name; greeting="Hello", punctuation="!")
    "$greeting, $name$punctuation"
end

greet("Alice")                      # "Hello, Alice!"
greet("Bob"; greeting="Hi")         # "Hi, Bob!"
greet("Carol"; punctuation=".")     # "Hello, Carol."

# Required keyword args (no default)
function connect(host; port, timeout=30)
    # port is required
end
connect("localhost"; port=8080)

# Semicolon separates positional from keyword
function f(a, b; c=1, d=2)
    a + b + c + d
end
f(1, 2)           # 1+2+1+2 = 5
f(1, 2; d=10)     # 1+2+1+10 = 14
```

#### Varargs (Splat)
```julia
# Variable arguments
function sum_all(xs...)
    sum(xs)
end
sum_all(1, 2, 3)     # 6
sum_all(1:5...)      # 15 (splat collection)

# Mixed positional + varargs
function greet(greeting, names...)
    for name in names
        println("$greeting, $name!")
    end
end
greet("Hi", "Alice", "Bob", "Carol")
```

#### Argument Forwarding
```julia
# Forward all args
function wrapper(f, args...; kwargs...)
    f(args...; kwargs...)
end

# Splat into function call
args = (1, 2, 3)
sum(args...)      # 6
kwargs = (a=1, b=2)
f(; kwargs...)    # f(a=1, b=2)
```

---

## 3. Anonymous Functions & Closures

### Anonymous Functions
```julia
# Short syntax
x -> x^2
(x, y) -> x + y

# Multi-line
x -> begin
    y = x^2
    y + 1
end

# Usage
map(x -> x^2, 1:5)           # [1, 4, 9, 16, 25]
filter(x -> x > 0, [-1, 2, -3, 4])
```

### Closures
```julia
# Closure captures environment
function make_adder(n)
    return x -> x + n
end

add5 = make_adder(5)
add5(10)  # 15

# Mutable closure state
function counter()
    count = 0
    return () -> (count += 1)
end
c = counter()
c()  # 1
c()  # 2
```

### Do-Block Syntax
```julia
# Syntax sugar for passing function as first argument
open("file.txt") do io
    write(io, "hello")
end

# Equivalent to:
open("file.txt", (io) -> write(io, "hello"))

# Common patterns
open("file.txt") do io
    read(io, String)
end

filter([1,2,3,4,5]) do x
    iseven(x)
end

# Multiple statements
map(1:5) do x
    y = x^2
    y + 1
end
```

---

## 4. Advanced Function Patterns

### Parametric Functions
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

# Multiple type parameters
function combine(x::T, y::S) where {T<:Number, S<:Number}
    x + y
end
```

### Return Type Inference
```julia
# Julia infers return type
function square(x)
    x * x
end

# Explicit return type (forces conversion)
function square(x)::Float64
    x * x
end

# Multiple return types (union)
function maybe_divide(x, y)
    y == 0 ? nothing : x / y
end
# Return type: Union{Nothing, Float64}
```

### Multiple Return Values
```julia
function stats(x)
    return mean(x), std(x), length(x)
end

mean_val, std_val, n = stats([1,2,3,4,5])
# or
mean_val, std_val, n = stats([1,2,3,4,5])

# Named tuple return
function stats2(x)
    return (mean=mean(x), std=std(x), n=length(x))
end
stats2([1,2,3]).mean  # 2.0
```

---

## 4. Functional Programming Patterns

### Higher-Order Functions
```julia
# Map
map(sqrt, [1, 4, 9, 16])     # [1.0, 2.0, 3.0, 4.0]
map(+, [1,2,3], [4,5,6])     # [5, 7, 9]

# Filter
filter(iseven, 1:10)         # [2, 4, 6, 8, 10]
filter(x -> x > 5, 1:10)

# Reduce / Fold
reduce(+, 1:10)              # 55
foldl(+, 1:10)               # 55 (left fold)
foldr(+, 1:10)               # 55 (right fold)

# MapReduce (efficient)
mapreduce(sqrt, +, 1:10)     # sum(sqrt(i))

# Compose
compose(f, g)(x) = f(g(x))
compose(sqrt, x -> x^2)(4)   # 2.0
```

### Iterators & Lazy Evaluation
```julia
# Iterators (lazy)
Iterators.countfrom(1)        # 1, 2, 3, ...
Iterators.take(1:100, 5)      # 1, 2, 3, 4, 5
Iterators.filter(iseven, 1:100)
Iterators.cycle([1,2,3])      # 1,2,3,1,2,3,...

# Collect when needed
collect(Iterators.take(Iterators.countfrom(1), 5))

# Chaining
1:100 .|> x -> x^2 .|> Iterators.filter(iseven) .|> sum
```

### Partial Application & Currying
```julia
# Base.Fix1 / Fix2 (partial application)
add5 = Base.Fix2(+, 5)    # x -> x + 5
mul3 = Base.Fix1(*, 3)    # x -> 3 * x

map(add5, [1,2,3])   # [6, 7, 8]
map(mul3, [1,2,3])   # [3, 6, 9]

# Currying manually
curry(f, x) = y -> f(x, y)
add5 = curry(+, 5)
```

---

## 5. Exception Handling

### Try-Catch-Finally
```julia
try
    risky_operation()
catch e
    if e isa ArgumentError
        handle_argument_error(e)
    elseif e isa IOError
        handle_io_error(e)
    else
        rethrow(e)  # Re-throw unknown errors
    end
finally
    cleanup()
end
```

### Custom Exceptions
```julia
# Define custom exception
struct MyError <: Exception
    msg::String
    code::Int
end

Base.showerror(io::IO, e::MyError) = print(io, "MyError($(e.code)): $(e.msg)")

# Throwing
function validate(x)
    x > 0 || throw(MyError("Must be positive", -1))
    return x
end

# Catch by type
try
    validate(-1)
catch e::MyError
    println("Error $(e.code): $(e.msg)")
end
```

### Error Types
```julia
# Common built-in exceptions
ArgumentError     # Invalid argument
BoundsError       # Array index out of bounds
KeyError          # Missing key in dict
MethodError       # No matching method
TypeError         # Type assertion failed
UndefVarError     # Undefined variable
InterruptException # Ctrl+C

# Check exception type
try
    risky()
catch e
    if e isa ArgumentError
        # handle
    end
end
```

---

## 5. Metaprogramming in Functions

### Generated Functions
```julia
# Compile-time function generation
@generated function foo(x)
    if x isa Int
        return :(x * 2)
    else
        return :(x + 1)
    end
end

# Compile-time branching
@generated function ntuple_len(t::Tuple)
    return :($(length(t.parameters)))
end
```

### Function Composition
```julia
# Built-in composition
compose(f, g)(x) = f(g(x))

# Pipe operator (Julia 1.2+)
x |> f |> g    # g(f(x))

# Chain
x |> f |> g |> h

# Custom composition operator
∘(f, g) = x -> f(g(x))
```

---

## Practice Exercises

### Exercise 1: Function Design
```julia
# 1. Write `clamp(x, lo, hi)` that constrains x to [lo, hi]
# 2. Write `mean_and_std(x)` returning (mean, std)
# 3. Write `repeat(s, n)` that repeats string s n times
```

### Exercise 2: Closures
```julia
# 1. Create `make_multiplier(k)` returning x -> k*x
# 2. Create `accumulator()` returning function that adds to running total
# 3. Create `memoize(f)` that caches results of function f
```

### Exercise 3: Higher-Order Functions
```julia
# 1. Implement `my_map(f, xs)` using recursion
# 2. Write `partition(pred, xs)` returning (pass, fail) tuples
# 3. Implement `groupby(f, xs)` returning Dict{result, Vector}
```

### Exercise 4: Exception Handling
```julia
# 1. Define custom exception `InvalidAgeError`
# 2. Write `validate_age(age)` throwing on invalid age
# 3. Write `process_ages(ages)` that collects valid ages, logs errors
```

---

## Quick Reference Card

```
CONTROL FLOW:
  if x > 0 ... elseif x < 0 ... else ... end
  x > 0 ? "pos" : "neg"
  x > 0 && println("pos")
  for i in 1:10 ... end
  for (i,v) in enumerate(xs) ... end
  while cond ... end
  break / continue

FUNCTIONS:
  f(x) = x^2                    # Short
  function f(x) end             # Full
  f(x::T) where T<:Number       # Parametric
  f(x; kw=default)              # Keyword args
  f(xs...)                      # Varargs
  f(args...; kwargs...)         # Forwarding

ANONYMOUS:
  x -> x^2
  (x,y) -> x+y
  x -> begin ... end

CLOSURES:
  make_adder(n) = x -> x + n
  counter() = (c=0; () -> (c+=1))

DO-BLOCK:
  open("f") do io ... end
  filter(xs) do x ... end

HIGHER-ORDER:
  map(f, xs)
  filter(p, xs)
  reduce(op, xs)
  mapreduce(f, op, xs)
  foldl(op, xs)
  Iterators.take(iter, n)

EXCEPTIONS:
  try ... catch e ... finally ... end
  throw(MyError("msg"))
  catch e::MyError ... end
  rethrow(e)
  finally cleanup() end

CUSTOM EXCEPTIONS:
  struct MyError <: Exception
      msg::String
  end
  Base.showerror(io, e::MyError) = print(io, e.msg)

GENERATED FUNCTIONS:
  @generated function f(x)
      if x isa Int
          return :(x * 2)
      end
  end

COMPOSITION:
  compose(f, g)(x) = f(g(x))
  x |> f |> g
  f ∘ g
```