# 23. Custom Arrays & AbstractArray Interface

> **Goal:** Master custom array types and the AbstractArray interface for specialized data structures.
> **Prerequisite:** [05_Collections.md](05_Collections.md)
> **Time:** 3-4 hours.

---

## 1. AbstractArray Interface

Julia's array interface is based on the `AbstractArray` abstract type. Implementing it allows custom array types to work with all Julia functions that expect arrays.

### AbstractArray Hierarchy
```julia
AbstractArray{T, N}
├── AbstractVector{T}        # 1D
├── AbstractMatrix{T}        # 2D
├── AbstractSparseArray{T, N}
├── StratifiedArray{T, N}
└── ...
```

### Minimal AbstractArray Implementation
```julia
using Base

struct MyArray{T, N} <: AbstractArray{T, N}
    data::Array{T, N}
end

# Required methods
Base.size(a::MyArray) = size(a.data)
Base.getindex(a::MyArray, i::Int) = a.data[i]
Base.setindex!(a::MyArray, v, i::Int) = (a.data[i] = v)

# Optional but recommended
Base.similar(a::MyArray, ::Type{T} = eltype(a), dims::Dims = size(a)) = MyArray(similar(a.data, T, dims))
```

---

## 2. Complete Custom Array Example

```julia
using Base

struct SymmetricMatrix{T} <: AbstractMatrix{T}
    data::Vector{T}  # Stores only upper triangle
    n::Int            # Dimension
end

# Constructor
function SymmetricMatrix(n::Int)
    data = zeros(T, n*(n+1)÷2)  # Upper triangle storage
    return SymmetricMatrix(data, n)
end

# Indexing
function Base.getindex(a::SymmetricMatrix, i::Int, j::Int)
    if i > j
        i, j = j, i  # Symmetric: use upper triangle
    end
    return a.data[i + (j-1)*j÷2]  # Index into upper triangle
end

function Base.setindex!(a::SymmetricMatrix, v, i::Int, j::Int)
    if i > j
        i, j = j, i
    end
    a.data[i + (j-1)*j÷2] = v
    return a
end

# Size
Base.size(a::SymmetricMatrix) = (a.n, a.n)

# Similar
function Base.similar(a::SymmetricMatrix, ::Type{T} = eltype(a), dims::Dims = size(a))
    return SymmetricMatrix(dims[1])
end

# Usage
A = SymmetricMatrix(3)
A[1, 2] = 5.0
A[2, 1]  # Returns 5.0 (symmetric)
```

---

## 3. Custom Array with Lazy Evaluation

```julia
struct LazyRange{T} <: AbstractVector{T}
    start::T
    step::T
    len::Int
end

Base.size(lr::LazyRange) = (lr.len,)
Base.getindex(lr::LazyRange, i::Int) = lr.start + (i-1)*lr.step
Base.getindex(lr::LazyRange, r::UnitRange) = [lr[i] for i in r]

# Usage
lr = LazyRange(0.0, 0.5, 10)
lr[1]    # 0.0
lr[3]    # 1.0
lr[1:5]  # [0.0, 0.5, 1.0, 1.5, 2.0]
```

---

## 3. Broadcasting Customization

### Custom Broadcasting
```julia
using Base.Broadcast

struct MyArray{T} <: AbstractArray{T, 1}
    data::Vector{T}
end

Base.size(a::MyArray) = size(a.data)
Base.getindex(a::MyArray, i::Int) = a.data[i]
Base.setindex!(a::MyArray, v, i::Int) = (a.data[i] = v)

# Custom broadcast style
Base.BroadcastStyle(::Type{<:MyArray}) = MyArrayStyle()

struct MyArrayStyle <: ArrayStyle{1} end

# Custom broadcasted operation
function Base.Broadcast.broadcasted(::MyArrayStyle, f, args...)
    # Custom implementation
    return MyArray(map(f, args...))
end

# Usage
a = MyArray([1, 2, 3])
b = a .+ 1  # Uses custom broadcast
```

---

## 4. StridedArrays

Strided arrays have a regular memory layout (stride between elements).

```julia
using Base

# Check if strided
isbits(T) && isstrided(T)  # True for primitive types

# Stride information
stride(A, dim)  # Stride along dimension
strides(A)      # All strides

# Custom strided array
struct MyStridedArray{T} <: StridedArray{T, 1}
    data::Vector{T}
    stride::Int
end

Base.size(a::MyStridedArray) = (length(a.data),)
Base.getindex(a::MyStridedArray, i::Int) = a.data[1 + (i-1)*a.stride]
Base.stride(a::MyStridedArray, d::Int) = d == 1 ? a.stride : 1
```

---

## 5. Custom Indexing

```julia
# 1-based indexing (Julia default)
struct OneBasedArray{T} <: AbstractVector{T}
    data::Vector{T}
end
Base.size(a::OneBasedArray) = size(a.data)
Base.getindex(a::OneBasedArray, i::Int) = a.data[i]

# 0-based indexing (C/Python style)
struct ZeroBasedArray{T} <: AbstractVector{T}
    data::Vector{T}
end
Base.size(a::ZeroBasedArray) = size(a.data)
Base.getindex(a::ZeroBasedArray, i::Int) = a.data[i+1]  # Shift by 1
Base.setindex!(a::ZeroBasedArray, v, i::Int) = (a.data[i+1] = v)

# Usage
a = ZeroBasedArray([10, 20, 30])
a[0]  # 10
a[1]  # 20
a[2]  # 30
```

---

## 5. Practice Exercises

### Exercise 1: Custom Array
```julia
# 1. Create a DiagonalArray that stores only diagonal elements
# 2. Implement getindex, setindex, size
# 3. Test with matrix operations
```

### Exercise 2: Sparse Array
```julia
# 1. Create a sparse array that stores only non-zero elements
# 2. Implement efficient getindex/setindex
# 3. Implement broadcasting
```

### Exercise 3: Lazy Evaluation
```julia
# 1. Create a lazy range array (no storage, compute on access)
# 2. Implement all required AbstractArray methods
# 3. Test with standard Julia functions
```

---

## Quick Reference Card

```
ABSTRACTARRAY:
  abstract type AbstractArray{T, N} end
  AbstractVector{T}     # 1D
  AbstractMatrix{T}     # 2D

REQUIRED METHODS:
  size(a)               # Dimensions
  getindex(a, i...)     # Element access
  setindex!(a, v, i...) # Element assignment

OPTIONAL BUT RECOMMENDED:
  similar(a, T, dims)   # Create similar array
  copy(a)               # Copy
  eltype(a)             # Element type

CUSTOM INDEXING:
  1-based: a[i] = a.data[i]
  0-based: a[i] = a.data[i+1]

BROADCASTING:
  Base.BroadcastStyle(::Type{<:MyArray}) = MyArrayStyle()
  Base.Broadcast.broadcasted(::MyArrayStyle, f, args...)

STRIDED:
  stride(a, d)          # Stride along dimension d
  strides(a)            # All strides
  isbits(T) && isstrided(T)
```