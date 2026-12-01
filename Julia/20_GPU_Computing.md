# 20. GPU Computing

> **Goal:** Master GPU computing in Julia using CUDA.jl, KernelAbstractions.jl, and related packages.
> **Prerequisite:** [06_Memory_Performance.md](06_Memory_Performance.md)
> **Time:** 3-4 hours.

---

## 1. CUDA.jl Basics

CUDA.jl provides GPU computing capabilities in Julia, similar to CUDA in C++.

### Installation
```julia
using Pkg
Pkg.add(["CUDA", "KernelAbstractions", "Tullio"])
```

### Check GPU Availability
```julia
using CUDA

CUDA.functional()  # Check if CUDA is available
CuDevice(0)        # Get GPU device
name(CuDevice(0))  # Device name
memory_available(CuDevice(0))  # Available memory
```

### Arrays on GPU
```julia
using CUDA

# Create arrays on GPU
x = CuArray(rand(1000, 1000))
y = CuArray(rand(1000, 1000))

# Operations on GPU
z = x .+ y
z = x * y  # Matrix multiplication
z = sum(x)

# Transfer between CPU and GPU
x_cpu = Array(x)       # GPU to CPU
x_gpu = cu(x_cpu)      # CPU to GPU

# Check memory
CUDA.memory_status()
```

---

## 2. Basic GPU Operations

### Element-wise Operations
```julia
using CUDA

x = CuArray(rand(1000))
y = CuArray(rand(1000))

# Element-wise
z = x .+ y
z = x .* y
z = sin.(x)
z = exp.(x)

# Reduction
s = sum(x)
m = maximum(x)
mi = minimum(x)

# Matrix operations
A = CuArray(rand(100, 100))
B = CuArray(rand(100, 100))
C = A * B  # Matrix multiplication
C = A .* B # Element-wise
```

### In-place Operations
```julia
x = CuArray(rand(1000))
x .= x .+ 1  # In-place add
x .*= 2      # In-place multiply

# In-place with preallocated output
z = similar(x)
mul!(z, A, B)  # z = A * B
```

---

## 3. Custom CUDA Kernels

### Simple CUDA Kernel
```julia
using CUDA

# Define kernel
function my_kernel(x, y)
    i = (blockIdx().x - 1) * blockDim().x + threadIdx().x
    if i <= length(x)
        y[i] = x[i]^2
    end
    return
end

# Launch kernel
x = CuArray(rand(1000))
y = CuArray(zeros(1000))

threads = 256
blocks = cld(length(x), threads)
@cuda my_kernel(x, y)

# Or using launch
@cuda threads=threads blocks=blocks my_kernel(x, y)
```

### Kernel with Shared Memory
```julia
function reduction_kernel(x, result, shared)
    tid = threadIdx().x
    i = (blockIdx().x - 1) * blockDim().x + tid
    
    # Load into shared memory
    if i <= length(x)
        shared[tid] = x[i]
    else
        shared[tid] = 0.0
    end
    sync_threads()
    
    # Reduction
    for s in blockDim().x:-2:1
        if tid <= s && tid + s <= blockDim().x
            shared[tid] += shared[tid + s]
        end
        sync_threads()
    end
    
    # Write result
    if tid == 1
        result[blockIdx().x] = shared[1]
    end
    return
end
```

---

## 4. KernelAbstractions.jl

KernelAbstractions provides portable GPU kernels that work with CUDA, AMDGPU, and oneAPI.

```julia
using KernelAbstractions
using CUDA

# Define kernel
@kernel function my_kernel(x, y)
    i = @index(Global)
    if i <= length(x)
        y[i] = x[i]^2
    end
end

# Launch kernel
x = CuArray(rand(1000))
y = CuArray(zeros(1000))

my_kernel(x, y)
```

### Kernel with Configuration
```julia
@kernel function my_kernel(x, y)
    i = @index(Global)
    if i <= length(x)
        y[i] = x[i]^2
    end
end

# Launch with specific configuration
my_kernel(x, y; ndrange = length(x))
```

### Multiple Backends
```julia
using KernelAbstractions

# CUDA
using CUDA
x_cuda = CuArray(rand(1000))
my_kernel(x_cuda, y_cuda)

# CPU (fallback)
x_cpu = rand(1000)
my_kernel(x_cpu, y_cpu)
```

---

## 5. Tullio.jl (Tensor Operations)

```julia
using Tullio, CUDA

# Einstein summation
x = CuArray(rand(10, 10))
y = CuArray(rand(10, 10))

# Matrix multiplication
z = Tullio.tullio(z[i, j] = x[i, k] * y[k, j])

# Element-wise
z = Tullio.tullio(z[i] = x[i] + y[i])

# Reduction
s = Tullio.tullio(s = x[i])

# Batched matrix multiplication
A = CuArray(rand(10, 10, 100))
B = CuArray(rand(10, 10, 100))
C = Tullio.tullio(C[i, j, k] = A[i, k, k2] * B[k, j, k2])
```

---

## 5. Performance Tips

### Memory Management
```julia
using CUDA

# Reuse arrays
x = CuArray(rand(1000, 1000))
y = CuArray(rand(1000, 1000))
z = similar(x)  # Preallocate

# Reuse z
mul!(z, x, y)   # z = x * y

# Free memory
GC.gc()
CUDA.reclaim()
```

### Avoid Host-Device Transfers
```julia
# Bad - frequent transfers
for i in 1:100
    x_cpu = Array(x_gpu)
    y_cpu = some_function(x_cpu)
    x_gpu = cu(y_cpu)
end

# Good - keep on GPU
x_gpu = cu(rand(1000, 1000))
for i in 1:100
    x_gpu .= some_gpu_function(x_gpu)
end
```

### Use Streams for Concurrency
```julia
using CUDA

stream = CUDA.Stream()

# Launch on specific stream
@cuda stream=stream my_kernel(x, y)

# Synchronize stream
CUDA.synchronize(stream)
```

---

## 5. Practice Exercises

### Exercise 1: GPU Vector Addition
```julia
using CUDA

# 1. Create two GPU arrays
# 2. Add them element-wise
# 3. Compare CPU vs GPU performance
```

### Exercise 2: Custom Kernel
```julia
using CUDA

# 1. Write a custom CUDA kernel for element-wise operation
# 2. Launch with appropriate block/grid size
# 3. Verify results match CPU version
```

### Exercise 3: KernelAbstractions
```julia
using KernelAbstractions, CUDA

# 1. Define a kernel using KernelAbstractions
# 2. Run on both CPU and GPU
# 3. Compare results
```

---

## Quick Reference Card

```
CUDA:
  using CUDA
  CuArray(rand(1000))          # GPU array
  Array(gpu_array)             # GPU to CPU
  cu(cpu_array)                # CPU to GPU
  x .+ y                       # Element-wise
  A * B                        # Matrix multiply
  sum(x)                       # Reduction
  CUDA.memory_status()         # Memory info

KERNELS:
  @cuda my_kernel(x, y)        # Launch kernel
  @cuda threads=256 blocks=64  # With config
  blockIdx().x                 # Block index
  threadIdx().x                # Thread index
  blockDim().x                 # Block dimension

KERNELABSTRACTIONS:
  @kernel function my_kernel(x, y)
      i = @index(Global)
      y[i] = x[i]^2
  end
  my_kernel(x, y)              # Launch

TULLIO:
  Tullio.tullio(z[i,j] = x[i,k] * y[k,j])  # Einstein summation

MEMORY:
  CUDA.reclaim()           # Free GPU memory
  GC.gc()                  # Garbage collect
  CUDA.synchronize()       # Sync device
```