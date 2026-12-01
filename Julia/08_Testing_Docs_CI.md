# 08. Testing, Documentation & CI

> **Goal:** Master Julia's testing, documentation, and CI workflows for production-quality code.
> **Prerequisite:** [07_Package_Management.md](07_Package_Management.md)
> **Time:** 2-3 hours.

---

## 1. Testing with Test.jl

Julia's built-in testing framework is comprehensive and integrates with Pkg.

### Basic Testing
```julia
using Test

# Basic assertions
@test 1 + 1 == 2
@test 2 + 2 == 4
@test "hello" == "hello"

# Approximate comparison (floating point)
@test 0.1 + 0.2 ≈ 0.3
@test 0.1 + 0.2 ≈ 0.3 atol=1e-10
@test 0.1 + 0.2 ≈ 0.3 rtol=1e-10

# Exception testing
@test throws_error(div(1, 0))
@test throws_error(DivideError, div(1, 0))
@test_throws DivideError div(1, 0)

# Type checking
@test 1 isa Int
@test 1.0 isa Float64
@test !(1 isa Float64)

# Boolean tests
@test true
@test !false
@test !isnothing(nothing)

# Inference testing
@test_inferred f(x)  # Check type stability
```

### Test Sets
```julia
@testset "My Tests" begin
    @test 1 + 1 == 2
    @test 2 + 2 == 4

    @testset "Subset" begin
        @test 3 + 3 == 6
    end
end

# Test set with verbose output
@testset verbose "My Tests" begin
    @test 1 + 1 == 2
end
```

### Custom Test Sets
```julia
using Test

struct MyTestSet <: AbstractTestSet
    description::String
    results::Vector
end

function RecordPass(ts::MyTestSet, ex, expr)
    push!(ts.results, (:pass, expr))
end

function RecordFail(ts::MyTestSet, ex, expr)
    push!(ts.results, (:fail, expr))
end

# Usage
ts = MyTestSet("My Custom Tests", [])
@testset ts begin
    @test 1 + 1 == 2
end
```

### Test Organization
```julia
# test/runtests.jl
using Test
using MyPackage

@testset "MyPackage Tests" begin
    include("test_basic.jl")
    include("test_advanced.jl")
    include("test_integration.jl")
end
```

```julia
# test/test_basic.jl
@testset "Basic" begin
    @test greet("Alice") == "Hello, Alice!"
    @test greet("Bob") == "Hello, Bob!"
end
```

---

## 2. Documentation with Documenter.jl

### Documentation Structure
```
docs/
├── make.jl           # Build script
└── src/              # Documentation source (Markdown)
    ├── index.md      # Home page
    ├── api.md        # API reference
    └── tutorial.md   # Tutorials
```

### Basic make.jl
```julia
using Documenter
using MyPackage

makedocs(
    modules = [MyPackage],
    sitename = "MyPackage Documentation",
    authors = ["Your Name"],
    format = Documenter.HTML(),
    pages = [
        "Home" => "index.md",
        "API" => "api.md",
        "Tutorial" => "tutorial.md",
    ]
)

deploydocs(
    repo = "github.com/user/MyPackage.jl.git",
    target = "build",
    branch = "gh-pages"
)
```

### Documenting Functions
```julia
"""
    greet(name::String, greeting::String="Hello") -> String

Return a greeting string.

# Examples
```julia
julia> greet("Alice")
"Hello, Alice!"

julia> greet("Bob", "Hi")
"Hi, Bob!"
```
"""
function greet(name::String, greeting::String="Hello")
    return "$greeting, $name!"
end
```

### Docstring Sections
```julia
"""
    myfunc(x::Int, y::Int) -> Int

Add two integers.

# Arguments
- `x::Int`: First number
- `y::Int`: Second number

# Returns
- `Int`: Sum of x and y

# Examples
```jldoctest
julia> myfunc(1, 2)
3

julia> myfunc(10, 20)
30
```

# See Also
[`add`](@ref), [`subtract`](@ref)
"""
function myfunc(x::Int, y::Int)
    return x + y
end
```

### Docstring Macros
```julia
# @doc macro for attaching docs to expressions
@doc """
    myfunc(x)
    Description of myfunc.
""" myfunc

# @doc can also be used with expressions
@doc """
    $(typeof(x))
    Type of x.
""" typeof(x)
```

---

## 3. Continuous Integration

### GitHub Actions for Julia
```yaml
# .github/workflows/test.yml
name: Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest, macos-latest]
        julia-version: [1.6, 1.8, 1.10]
      fail-fast: false

    steps:
      - uses: actions/checkout@v3

      - name: Install Julia
        uses: julia-actions/setup-julia@v1
        with:
          version: ${{ matrix.julia-version }}

      - name: Install dependencies
        run: julia --project=. -e 'using Pkg; Pkg.instantiate()'

      - name: Run tests
        run: julia --project=. -e 'using Pkg; Pkg.test()'
```

### Code Coverage
```yaml
# Add to test workflow
- name: Coverage
  uses: julia-actions/julia-processcoverage@v1

- name: Upload coverage
  uses: codecov/codecov-action@v3
  with:
    file: lcov.info
```

### Documentation Deployment
```yaml
# .github/workflows/docs.yml
name: Docs

on:
  push:
    branches: [main]

jobs:
  docs:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Install Julia
        uses: julia-actions/setup-julia@v1
        with:
          version: 1.10
      
      - name: Install dependencies
        run: julia --project=. -e 'using Pkg; Pkg.instantiate()'
        env:
          JULIA_PKG_PRECOMPILE_AUTO: 0
      
      - name: Build docs
        run: julia --project=docs -e 'using Pkg; Pkg.instantiate()'
      
      - name: Deploy docs
        uses: julia-actions/julia-docdeploy@v1
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          DOCUMENTER_KEY: ${{ secrets.DOCUMENTER_KEY }}
```

---

## 3. Testing Best Practices

### Test Organization
```
test/
├── runtests.jl           # Main test entry point
├── test_basic.jl         # Basic functionality
├── test_advanced.jl      # Advanced features
├── test_integration.jl   # Integration tests
├── test_performance.jl   # Performance benchmarks
└── data/                 # Test data files
```

### Test Structure Example
```julia
# test/runtests.jl
using Test
using MyPackage

@testset "MyPackage Test Suite" begin
    include("test_basic.jl")
    include("test_advanced.jl")
    include("test_integration.jl")
    
    # Optional: performance regression tests
    # @testset "Performance" begin
    #     @btime my_function(data)
    # end
end
```

### Testing Different Julia Versions
```julia
# In runtests.jl
using Test

@testset "Version-specific" begin
    if VERSION >= v"1.10"
        @test hasfeature(:some_feature)
    end
end
```

---

## 7. Practice Exercises

### Exercise 1: Write Tests
```julia
# Write tests for a simple module:
module MyMath
    add(a, b) = a + b
    divide(a, b) = a / b
    factorial(n) = n < 2 ? 1 : n * factorial(n - 1)
end

# Test:
# 1. Basic functionality
# 2. Edge cases (divide by zero)
# 3. Type stability (@test_inferred)
# 4. Exception handling (@test_throws)
```

### Exercise 2: Documentation
```julia
# Write docstrings for your module functions
# Include:
# - Function signature
# - Description
# - Arguments
# - Returns
# - Examples (jldoctest)
```

### Exercise 3: CI Setup
```julia
# Create GitHub Actions workflow:
# 1. Test on multiple Julia versions
# 2. Run on multiple OS
# 3. Upload coverage
# 4. Deploy docs on main branch
```

---

## Quick Reference Card

```
TESTING:
  @test condition           # Basic assertion
  @test a ≈ b               # Approximate equality
  @test_throws E f(x)       # Expect exception
  @test_inferred f(x)       # Type stability check
  @testset "name" begin ... end  # Test group
  @testset verbose ... end  # Verbose output

DOCUMENTATION:
  """                       # Docstring
  ```julia                  # Code example in docstring
  julia> expr               # REPL example in docstring
  [func](@ref)              # Cross-reference
  @doc                      # Attach docstring

CI/CD:
  julia-actions/setup-julia@v1
  julia-actions/julia-runtest@v1
  julia-actions/julia-processcoverage@v1
  julia-actions/julia-docdeploy@v1

FILES:
  test/runtests.jl          # Test entry point
  docs/make.jl              # Documentation build
  .github/workflows/*.yml   # CI workflows
```