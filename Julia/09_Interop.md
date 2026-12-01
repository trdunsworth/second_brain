# 09. Interoperability: Python, R, C, C++, and More

> **Goal:** Master interoperability with other languages — call Python, R, C, C++, and Fortran from Julia, and call Julia from other languages.
> **Prerequisite:** [08_Testing_Docs_CI.md](08_Testing_Docs_CI.md)
> **Time:** 3-4 hours.

---

## 1. Python Interop

### PythonCall.jl (Recommended)
```julia
using PythonCall

# Import Python modules
pyimport("sys")
pyimport("os")
pyimport("numpy", as=np)

# Call Python functions
sys.version
os.path.join("a", "b")
np.array([1, 2, 3])

# Call Python functions with kwargs
np.zeros((3, 3), dtype=np.int32)

# Convert Julia <-> Python
pyconvert(Int, py"42")           # Python int to Julia Int
pyconvert(String, py"hello")     # Python str to Julia String
pyconvert(Vector{Int}, py"[1,2,3]")  # Python list to Julia Vector

pyconvert(py"hello", "hello")   # Julia String to Python str
pyconvert(py"[1,2,3]", [1,2,3]) # Julia Vector to Python list

# Wrap Julia functions for Python
function my_func(x::Int, y::Int)
    return x + y
end

py"my_func" = my_func  # Expose to Python

# Call from Python side
py"""
result = my_func(1, 2)
print(result)
"""
```

### PyCall.jl (Legacy)
```julia
using PyCall

@pyimport numpy as np
@pyimport os

np.array([1, 2, 3])
os.path.join("a", "b")

# Conversion
pyconvert(Int, py"42")
pyconvert(String, py"hello")

# Wrap Julia functions
@pydef mutable_func(x::Int, y::Int) = x + y
```

### PythonCall vs PyCall
| Feature | PythonCall | PyCall |
|---------|------------|--------|
| Status | Recommended (modern) | Legacy |
| Performance | Better | Good |
| API | More Julia-like | More Python-like |
| Maintenance | Active | Maintenance mode |
| Recommendation | Use for new projects | Use for legacy code |

---

## 2. R Interop

### RCall.jl
```julia
using RCall

# Import R packages
rlibrary("stats")
rlibrary("ggplot2")

# Call R functions
r"mean(c(1, 2, 3))"
r"sd(c(1, 2, 3))"

# Convert Julia <-> R
rcopy(r"c(1, 2, 3)")           # R vector to Julia Vector
rcopy(r"data.frame(a=1:3, b=4:6)")  # R data.frame to DataFrame

rconvert(Int, r"42")           # R to Julia Int
rconvert(String, r"hello")     # R character to Julia String

rconvert(r"c(1,2,3)", [1,2,3]) # Julia Vector to R vector
rconvert(r"hello", "hello")    # Julia String to R character

# Wrap Julia functions for R
function my_func(x::Int, y::Int)
    return x + y
end

r"my_func" = my_func

# Call from R side
r"""
result <- my_func(1, 2)
print(result)
"""

# R data frames
using DataFrames
df = DataFrame(a=1:3, b=4:6)
rcopy(r"as.data.frame(df)", df)  # Julia DataFrame to R data.frame
```

---

## 3. C and C++ Interop

### ccall (C Functions)
```julia
# Call C standard library functions
result = ccall(:strlen, Csize_t, (Cstring,), "hello")
result = ccall(:strcmp, Cint, (Cstring, Cstring), "hello", "world")

# Math functions
result = ccall(:sin, Cdouble, (Cdouble,), 1.0)
result = ccall(:cos, Cdouble, (Cdouble,), 1.0)

# Memory allocation
ptr = ccall(:malloc, Ptr{Cvoid}, (Csize_t,), 1024)
ccall(:free, Cvoid, (Ptr{Cvoid},), ptr)

# File I/O
fp = ccall(:fopen, Ptr{Cvoid}, (Cstring, Cstring), "test.txt", "r")
ccall(:fclose, Cint, (Ptr{Cvoid},), fp)
```

### C++ Interop (CxxWrap.jl)
```julia
using CxxWrap

# C++ example:
# class MyClass {
# public:
#     MyClass(int x);
#     int getValue() const;
#     void setValue(int x);
# private:
#     int value_;
# };

# Wrap C++ class
@cxxfunction myfunc(x::Cint)::Cint = x + 1

# Or use CxxWrap.jl for full C++ class wrapping
# See CxxWrap documentation for details
```

### Calling C from Julia (Direct)
```julia
# Define C function in Julia
function my_c_function(x::Cint, y::Cint)::Cint
    return x + y
end

# Call from C (via ccall)
# In C code:
# extern int my_c_function(int x, int y);
# int result = my_c_function(1, 2);
```

---

## 4. Fortran Interop

```julia
# Call Fortran functions
result = ccall(:dgemm_, Cvoid, 
    (Ptr{Cchar}, Ptr{Cchar}, Ptr{Cint}, Ptr{Cint}, Ptr{Cint},
     Ptr{Cdouble}, Ptr{Cdouble}, Ptr{Cint}, Ptr{Cdouble}, Ptr{Cint},
     Ptr{Cdouble}, Ptr{Cint}),
    "N", "N", Ref{Cint}(3), Ref{Cint}(3), Ref{Cint}(3),
    Ref{Cdouble}(1.0), A, Ref{Cint}(3), B, Ref{Cint}(3),
    Ref{Cdouble}(0.0), C, Ref{Cint}(3))

# Fortran uses column-major order (like Julia)
# Fortran subroutines return void (Cvoid)
```

---

## 5. Calling Julia from Other Languages

### Calling Julia from Python
```python
# Python side
import julia
jl = julia.Julia()

jl.eval('using MyPackage')
result = jl.eval('my_function(1, 2)')
```

### Calling Julia from R
```r
# R side
library(JuliaCall)
julia <- julia_setup()
julia_eval('using MyPackage')
result <- julia_eval('my_function(1, 2)')
```

### Calling Julia from C
```c
// C side
#include <julia.h>

int main() {
    jl_init();
    jl_eval_string("using MyPackage");
    jl_value_t *result = jl_eval_string("my_function(1, 2)");
    jl_unglobalref(result);
    jl_atexit_hook(0);
    return 0;
}
```

---

## 6. Mixed-Language Workflows

### Python → Julia → Python
```python
# Python
import julia
jl = julia.Julia()

jl.eval('using MyPackage')
result = jl.eval('my_function(1, 2)')
print(result)  # Use result in Python
```

### R → Julia → R
```r
# R
library(JuliaCall)
julia <- julia_setup()
julia_eval('using MyPackage')
result <- julia_eval('my_function(1, 2)')
print(result)  # Use result in R
```

---

## 6. Performance Considerations

### Interop Overhead
| Direction | Overhead | Notes |
|-----------|----------|-------|
| Julia → Python | Moderate | PythonCall has some overhead per call |
| Julia → R | Moderate | RCall has some overhead per call |
| Julia → C/C++ | Low | ccall is very efficient |
| Julia → Fortran | Low | ccall is very efficient |

### Best Practices
```julia
# 1. Minimize cross-language calls
# Bad: Call Python in a loop
for i in 1:1000
    py"some_func"(i)  # 1000 cross-language calls
end

# Good: Batch data, call once
result = py"some_func"([i for i in 1:1000])

# 2. Convert data types carefully
# Avoid unnecessary conversions
# Use native types when possible

# 3. Cache Python/R objects
py_mod = pyimport("my_module")  # Import once
py_mod.my_func(1)               # Reuse
```

---

## 6. Practice Exercises

### Exercise 1: Python Interop
```julia
using PythonCall

# 1. Import numpy and create an array
# 2. Call numpy functions on the array
# 3. Convert result back to Julia
# 4. Wrap a Julia function and call from Python
```

### Exercise 2: R Interop
```julia
using RCall

# 1. Import stats package
# 2. Call rnorm, mean, sd
# 3. Convert R vector to Julia Vector
# 4. Wrap Julia function and call from R
```

### Exercise 3: C Interop
```julia
# 1. Call strlen from C standard library
# 2. Call sin from C math library
# 3. Allocate memory with malloc/free
# 4. Call your own C function
```

---

## Quick Reference Card

```
PYTHON:
  using PythonCall
  pyimport("numpy", as=np)
  np.array([1,2,3])
  pyconvert(Int, py"42")
  pyconvert(py"[1,2,3]", [1,2,3])
  py"my_func" = my_func

R:
  using RCall
  rlibrary("stats")
  r"mean(c(1,2,3))"
  rcopy(r"c(1,2,3)")
  rconvert(Int, r"42")
  r"my_func" = my_func

C:
  ccall(:strlen, Csize_t, (Cstring,), "hello")
  ccall(:sin, Cdouble, (Cdouble,), 1.0)
  ccall(:malloc, Ptr{Cvoid}, (Csize_t,), 1024)
  ccall(:free, Cvoid, (Ptr{Cvoid},), ptr)

C++:
  using CxxWrap
  @cxxfunction myfunc(x::Cint)::Cint = x + 1

FORTRAN:
  ccall(:dgemm_, Cvoid, (...), ...)

MULTI-LANGUAGE:
  Python → Julia: julia.eval('using MyPackage')
  R → Julia: julia_eval('using MyPackage')
  C → Julia: jl_eval_string("using MyPackage")

PERFORMANCE:
  Batch data before cross-language calls
  Cache Python/R module objects
  Minimize cross-language calls in loops
  Use ccall for C/C++ (lowest overhead)
```