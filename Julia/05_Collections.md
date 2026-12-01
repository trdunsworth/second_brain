# 05. Collections & Data Structures

> **Goal:** Master Julia's collection types — Arrays, Tuples, Dictionaries, Sets, and iterators — for efficient data manipulation.
> **Prerequisite:** [04_Control_Flow_Functions.md](04_Control_Flow_Functions.md)
> **Time:** 2-3 hours.

---

## 1. Arrays — The Workhorse

### Array Types & Creation
```julia
# Dense arrays (most common)
v = [1, 2, 3]                    # Vector{Int64}
m = [1 2 3; 4 5 6]               # Matrix{Int64}
arr = Float64[1.0, 2.0, 3.0]     # Explicit type

# Type annotations
v = Vector{Int}([1, 2, 3])       # Explicit Vector type
m = Matrix{Float64}(undef, 3, 4) # Uninitialized matrix
arr = fill(0.0, 5)               # All zeros

# Special arrays
zeros(3, 3)                      # All zeros
ones(3, 3)                       # All ones
fill(5.0, 3, 3)                  # All same value
rand(3, 3)                       # Uniform [0,1)
randn(3, 3)                      # Normal distribution
rand(1:10, 5)                    # Random integers 1-10
range(1, 10, length=5)           # Linearly spaced
step = (10-1)/(5-1)               # Manual step calculation

# Array comprehension
squares = [x^2 for x in 1:10]
evens = [x for x in 1:10 if iseven(x)]

# Generator (lazy)
gen = (x^2 for x in 1:10)
collect(gen)
```

### Indexing & Slicing
```julia
v = [10, 20, 30, 40, 50]
v[1]           # 10 (1-indexed!)
v[end]         # 50
v[1:3]         # [10, 20, 30]
v[2:end]       # [20, 30, 40, 50]
v[[1, 3, 5]]   # [10, 30, 50] (fancy indexing)
v[[true, false, true, false, true]]  # Boolean indexing

# 2D indexing
m = [1 2 3; 4 5 6]
m[1, 2]      # 2
m[1, :]      # [1, 2, 3] (row 1)
m[:, 2]      # [2, 5] (column 2)
m[1:2, 1:2]  # [1 2; 4 5]

# Linear indexing (flattened)
m[3]         # 2 (first column, second row)
m[[1, 3, 5]] # [1, 4, 6] (flattened positions)
```

### Modification
```julia
v = [1, 2, 3]
v[2] = 20              # Modify element
v[1:2] = [10, 20]      # Modify slice
push!(v, 4)            # Append
pushfirst!(v, 0)       # Prepend
pop!(v)                # Remove & return last
popfirst!(v)           # Remove & return first
insert!(v, 2, 99)      # Insert at position
deleteat!(v, 2)        # Delete at position
append!(v, [5, 6])     # Append multiple
empty!(v)              # Clear

# In-place operations
v .+= 1                # Add 1 to each element (in-place)
v .*= 2                # Multiply each by 2
@. v = sin(v) + cos(v) # Fused broadcast
```

---

## 2. Tuples — Immutable Sequences

```julia
t = (1, 2, 3)              # Tuple{Int,Int,Int}
t2 = (1, "hello", 3.0)     # Heterogeneous
t3 = (a=1, b=2)            # Named tuple

# Access
t[1]        # 1
t[end]      # 3
t2.b        # Access named field (NamedTuple)

# Operations
length(t)           # 3
iterates            # Tuples are iterable
concat = (t..., t2) # Concatenate: (1,2,3,1,"hello",3.0)

# Named tuples
nt = (a=1, b=2, c=3)
nt.a          # 1
nt[:b]        # 2
keys(nt)      # (:a, :b, :c)
values(nt)    # (1, 2, 3)
pairs(nt)     # iterator of pairs

# Destructuring
x, y, z = t
(a, b) = (1, 2)

# Named tuple merging
merge(nt, (c=30, d=40))   # (a=1, b=2, c=30, d=40)
```

---

## 3. Dictionaries — Key-Value Maps

```julia
# Creation
d = Dict("a" => 1, "b" => 2)
d = Dict("a" => 1, "b" => 2, "c" => 3)
d = Dict{String, Int}()   # Empty typed dict

# Access & modification
d["a"]          # 1
d["c"] = 3      # Add/modify
d["d"] = 4      # Add new key

# Safe access
get(d, "missing", 0)    # 0 (default)
get!(d, "e", 5)           # Insert if missing, return value
pop!(d, "a")              # Remove & return value

# Iteration
for (k, v) in d
    println("$k => $v")
end
for k in keys(d)
    println(k)
end
for v in values(d)
    println(v)
end

# Operations
length(d)
haskey(d, "a")
delete!(d, "a")
empty!(d)
merge(d1, d2)             # Merge two dicts
```

### OrderedDict & Other Dict Types
```julia
using OrderedCollections
od = OrderedDict("a" => 1, "b" => 2)  # Preserves insertion order

# DefaultDict
using DataStructures
dd = DefaultDict(0, Dict{String, Int}())  # Default value 0
dd["new"]  # 0 (auto-created)
```

---

## 4. Sets — Unique Collections

```julia
# Creation
s = Set([1, 2, 3, 3, 2])  # Set([1, 2, 3])
s = Set{Int}()             # Empty typed set

# Operations
push!(s, 4)
pop!(s)            # Remove arbitrary element
push!(s, 3)        # Already exists, no change

# Set operations
union(s1, s2)          # Union
intersect(s1, s2)      # Intersection
setdiff(s1, s2)        # Difference
symdiff(s1, s2)        # Symmetric difference
issubset(s1, s2)       # Subset check
issetequal(s1, s2)     # Equality

# Membership
3 in s           # true
5 ∉ s            # Not in (Julia supports ∉)
```

---

## 5. Iterators — Lazy Evaluation

```julia
# Range
1:10                      # StepRange
1:2:10                    # StepRange with step
LinRange(0, 1, 5)         # Linearly spaced

# Filter & map iterators (lazy)
filter(iseven, 1:100)     # Iterator, not collected
map(x -> x^2, 1:100)

# Chain iterators
collect(filter(isever, map(x -> x^2, 1:100)))

# Cycle & repeat
Iterators.cycle([1, 2, 3])    # Repeats forever
Iterators.repeated(5, 3)      # 5, 5, 3

# Zip & enumerate
zip([1,2,3], ["a","b","c"])
enumerate([1,2,3])          # (1,1), (2,2), (3,3)

# Product (Cartesian)
Iterators.product([1,2], ["a","b"])

# Collect when needed
collect(filter(iseven, 1:100))
```

---

## 5. Specialized Arrays

### StaticArrays (Fixed-size, stack-allocated)
```julia
using StaticArrays

v = @SVector [1.0, 2.0, 3.0]      # 3-element SVector
m = @SMatrix [1 2; 3 4]           # 2x2 SMatrix
v + [4.0, 5.0, 6.0]               # Element-wise
v[1]                              # Access
v .+ 1                            # Broadcast
```

### Sparse Arrays
```julia
using SparseArrays

sp = sparse([1, 2, 3], [1, 2, 3], [10.0, 20.0, 30.0])  # 3x3 sparse
sp = sparse(eye(5))                                    # Sparse identity
nnz(sp)                       # Number of nonzeros
```

### SortedDict / SortedSet
```julia
using OrderedCollections, DataStructures
sd = SortedDict("b" => 2, "a" => 1)  # Sorted by key
ss = SortedSet([3, 1, 2])             # Sorted set
```

---

## 5. Broadcasting & Vectorization

```julia
# Broadcasting (element-wise)
v = [1, 2, 3]
v .+ 1               # [2, 3, 4]
v .* 2               # [2, 4, 6]
sin.(v)              # Apply sin element-wise

# Fused broadcast (@.)
@. v = sin(v) + cos(v)   # Equivalent to sin.(v) .+ cos.(v)

# Broadcasting with scalars
v .+ 10
v .* 2

# Broadcasting matrices
m = [1 2; 3 4]
m .+ [10 20; 30 40]   # Element-wise addition
m .+ 10                # Scalar broadcast

# in-place broadcast
v .= v .+ 1            # In-place addition
```

---

## 5. Practice Exercises

### Exercise 1: Array Operations
```julia
# 1. Create a 5x5 matrix of random integers 1-100
# 2. Extract the diagonal
# 3. Replace all even numbers with 0
# 4. Compute row sums and column sums
# 5. Find max element and its position
```

### Exercise 2: Dictionary Operations
```julia
# 1. Count word frequencies in a text
# 2. Group data by key
# 3. Merge two dictionaries with conflict resolution
# 4. Invert a dictionary (swap keys and values)
```

### Exercise 3: Set Operations
```julia
# 1. Find common elements between two lists
# 2. Find elements in A but not in B
# 3. Check if one set is a subset of another
# 4. Symmetric difference
```

### Exercise 4: Broadcasting
```julia
# 1. Normalize a vector (subtract mean, divide by std)
# 2. Compute pairwise distances between points
# 3. Apply logistic function element-wise
# 4. In-place normalize (modify original array)
```

---

## Quick Reference Card

```
ARRAYS:
  [1,2,3]           Vector
  [1 2; 3 4]        Matrix
  zeros(3,3)        All zeros
  ones(3,3)         All ones
  fill(x, dims)     All same value
  rand(dims)        Random [0,1)
  range(a,b,len=n)  Linearly spaced
  [x^2 for x in 1:10]  Comprehension
  (x^2 for x in 1:10)   Generator (lazy)

INDEXING:
  v[1]              # 1-indexed!
  v[end]            # Last element
  v[1:3]            # Slice
  v[[1,3,5]]        # Fancy indexing
  m[1, :]           # Row
  m[:, 2]           # Column
  m[3]              # Linear index

MODIFICATION:
  push!(v, x)       # Append
  pushfirst!(v, x)  # Prepend
  pop!(v)           # Remove last
  popfirst!(v)      # Remove first
  insert!(v, i, x)  # Insert at i
  deleteat!(v, i)   # Delete at i
  append!(v, xs)    # Append multiple
  empty!(v)         # Clear
  v .= v .+ 1       # In-place broadcast

TUPLES:
  (1, 2, 3)         # Immutable
  (a=1, b=2)        # Named tuple
  nt.a              # Access named field
  merge(nt1, nt2)   # Merge named tuples

DICTIONARIES:
  Dict("a"=>1, "b"=>2)
  d["a"]            # Access
  d["c"] = 3        # Add/modify
  get(d, "k", default)  # Safe access
  get!(d, "e", 5)           # Insert if missing
  pop!(d, "a")              # Remove & return
  haskey(d, "a")
  merge(d1, d2)

SETS:
  Set([1,2,3])
  push!(s, x)
  union(s1, s2)
  intersect(s1, s2)
  setdiff(s1, s2)
  issubset(s1, s2)
  x in s / x ∉ s

ITERATORS:
  1:10                # Range
  1:2:10              # With step
  filter(f, iter)     # Lazy filter
  map(f, iter)        # Lazy map
  zip(a, b)           # Zip
  enumerate(iter)     # Index + value
  collect(iter)       # Materialize

BROADCASTING:
  v .+ 1              # Element-wise add
  sin.(v)             # Element-wise function
  @. v = sin(v)+cos(v)# Fused broadcast
  v .= v .+ 1         # In-place broadcast
```