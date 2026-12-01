# 07. Package Management & Environments

> **Goal:** Master Julia's package manager (Pkg.jl), environment system, and reproducible dependency management.
> **Prerequisite:** [06_Memory_Performance.md](06_Memory_Performance.md)
> **Time:** 2-3 hours.

---

## 1. Pkg.jl Overview

Julia's built-in package manager is powerful and handles environments, versions, and reproducibility natively.

### Pkg REPL Mode
```julia
# Enter Pkg mode:
]

# Exit: backspace or Ctrl+C

# Basic commands
add PackageName           # Add package
rm PackageName            # Remove package
up                        # Update all packages
st                        # Status (list installed)
test                      # Run package tests
build PackageName         # Build package
instantiate               # Install from Manifest.toml
precompile                # Precompile all
gc                        # Garbage collect old versions
```

### Programmatic API
```julia
using Pkg

Pkg.add("PackageName")
Pkg.rm("PackageName")
Pkg.update()
Pkg.status()
Pkg.instantiate()
Pkg.precompile()
Pkg.test("PackageName")
```

---

## 2. Environments

Julia environments are the core of reproducible dependency management. Each environment has:
- **Project.toml**: Direct dependencies + version bounds (commit to Git)
- **Manifest.toml**: Exact dependency graph (commit for apps, NOT for libraries)

### Default Environments
| Environment | Purpose |
|-------------|---------|
| `@v#.#` | Default environment (e.g., `@v1.10`) |
| `@stdlib` | Standard library packages |
| `@.` | Current project directory |

### Creating & Activating Environments
```julia
# In Pkg mode (])
pkg> activate .           # Current directory project
pkg> activate /path/to/project
pkg> activate --temp      # Temporary environment

# Programmatically
using Pkg
Pkg.activate(".")
Pkg.activate("/path/to/project")
Pkg.activate(temp=true)
```

### .julia-version File
Place in project root for automatic environment activation:
```
1.10
```
When you `cd` into the directory and run `julia`, it automatically activates that version.

---

## 3. Project Structure

```
MyProject/
├── Project.toml          # Dependencies (COMMIT TO GIT)
├── Manifest.toml         # Exact versions (COMMIT for apps, NOT for libraries)
├── src/
│   └── MyProject.jl      # Main module
├── test/
│   └── runtests.jl       # Test entry point
├── docs/
│   ├── make.jl           # Documenter build script
│   └── src/              # Documentation source
├── examples/             # Example scripts
├── data/                 # Data files (.gitignore large files)
├── .github/
│   └── workflows/        # CI/CD
└── .gitignore
```

### Project.toml Example
```toml
name = "MyProject"
uuid = "12345678-1234-5678-1234-567812345678"
authors = ["Your Name <you@example.com>"]
version = "0.1.0"

[deps]
DataFrames = "a93c6f00-e57d-5684-b7b6-d8193f3e46c0"
CSV = "336ed68f-0bac-5ca0-87d4-7b16caf5d00b"
StatsBase = "2913bbd2-ae8a-5f71-8cbc-1119110026b8"

[compat]
julia = "1.10"
DataFrames = "1.6, 1.7"
CSV = "0.10"

[extras]
Test = "8dfed614-e22c-5e08-85e1-65c5234f0b40"
Documenter = "e777694f-d344-5693-93a5-8e0111c970e4"

[targets]
test = ["Test", "Documenter"]
```

---

## 4. Package Operations

### Creating a New Package
```julia
# In Pkg mode:
pkg> generate MyProject

# Creates:
# MyProject/
# ├── Project.toml
# └── src/
│   └── MyProject.jl

# Package file:
module MyProject
    greet(name::String) = "Hello, $name!"
end
```

### Adding Dependencies
```julia
# Pkg mode:
pkg> add DataFrames
pkg> add CSV@0.10          # Specific version
pkg> add CSV@1.0           # Major version
pkg> add CSV@0.10-0.20     # Version range

# Programmatically:
using Pkg
Pkg.add("DataFrames")
Pkg.add("CSV@0.10")
```

### Developing Locally
```julia
# Make local package editable:
pkg> dev /path/to/MyPackage

# Stop dev mode:
pkg> free MyPackage

# Check status:
pkg> st
```

---

## 5. Dependency Management

### Compatibility Constraints
```toml
# Project.toml
[compat]
julia = "1.10"
DataFrames = "1.6, 1.7"      # >= 1.6, < 1.8
CSV = "0.10"                 # Exactly 0.10.x
Plots = "1"                  # Major version 1.x
```

### Updating Packages
```julia
# Pkg mode:
pkg> up                    # Update all within compat bounds
pkg> up DataFrames         # Update specific package
pkg> add DataFrames@2.0    # Major version bump

# Programmatically:
Pkg.update()
Pkg.update("DataFrames")
```

### Instantiating from Manifest
```julia
# Clone a project, then:
julia --project=. -e 'using Pkg; Pkg.instantiate()'

# Or:
pkg> instantiate
```

---

## 6. Registries

### Official General Registry
The default registry contains thousands of packages.

```julia
# Add a custom registry
pkg> registry add MyRegistry https://github.com/user/MyRegistry.jl

# List registries
pkg> registry status

# Remove a registry
pkg> registry rm MyRegistry

# Update registries
pkg> registry update
```

### Creating Your Own Registry
```julia
# Create a registry for internal packages
Pkg.Registry.create("MyRegistry", "path/to/registry")
Pkg.Registry.add("MyRegistry", "MyPackage", "https://github.com/user/MyPackage.jl")
```

---

## 6. Environments for Different Use Cases

### Application Development
```bash
# Commit both Project.toml and Manifest.toml
# Ensures reproducible builds
julia --project=. -e 'using Pkg; Pkg.instantiate()'
```

### Library Development
```bash
# Commit only Project.toml
# Manifest.toml should be in .gitignore
# Users will generate their own Manifest
```

### Temporary Environments
```julia
# Quick testing without polluting default environment
julia --project=@temp -e 'using Pkg; Pkg.add("Plots"); using Plots; plot(rand(10))'
```

---

## 7. CI/CD Integration

### GitHub Actions Example
```yaml
# .github/workflows/test.yml
name: Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Install Julia
        uses: julia-actions/setup-julia@v1
        with:
          version: 1.10
      
      - name: Install dependencies
        run: julia --project=. -e 'using Pkg; Pkg.instantiate()'
      
      - name: Run tests
        run: julia --project=. -e 'using Pkg; Pkg.test()'
      
      - name: Coverage
        uses: julia-actions/julia-processcoverage@v1
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
```

### Julia-Specific GitHub Actions
| Action | Purpose |
|--------|---------|
| `julia-actions/setup-julia@v1` | Install Julia |
| `julia-actions/julia-runtest@v1` | Run Pkg.test() |
| `julia-actions/julia-processcoverage@v1` | Code coverage |
| `julia-actions/julia-docdeploy@v1` | Deploy docs |

---

## 7. Practice Exercises

### Exercise 1: Package Setup
```julia
# Create a new package:
# 1. Generate package structure
# 2. Add dependencies (DataFrames, CSV)
# 3. Write a simple module
# 4. Test it
```

### Exercise 2: Environment Reproduction
```julia
# 1. Create project with specific dependencies
# 2. Commit Project.toml and Manifest.toml
# 3. Clone to new location and instantiate
# 4. Verify it works
```

### Exercise 3: CI Setup
```julia
# Create GitHub Actions workflow:
# 1. Install Julia
# 2. Instantiate dependencies
# 3. Run tests
# 4. Upload coverage
```

---

## Quick Reference Card

```
PKG COMMANDS (] mode):
  add Pkg              # Install
  rm Pkg               # Remove
  up                   # Update all
  st                   # Status
  test                 # Run tests
  build Pkg            # Build
  instantiate          # Install from Manifest
  precompile           # Precompile all
  activate .           # Activate project
  dev /path            # Local dev mode
  free Pkg             # Stop dev mode
  registry add         # Add registry

PROGRAMMATIC:
  using Pkg
  Pkg.add("Pkg")
  Pkg.activate(".")
  Pkg.instantiate()
  Pkg.test("Pkg")

PROJECT STRUCTURE:
  Project.toml    Direct deps (COMMIT)
  Manifest.toml   Full dep graph (COMMIT for apps, NOT for libs)
  src/            Source code
  test/           Tests
  docs/           Documentation

CI/CD:
  julia-actions/setup-julia@v1
  julia-actions/julia-runtest@v1
  julia-actions/julia-processcoverage@v1

FILES TO COMMIT:
  Apps:    Project.toml, Manifest.toml
  Libs:  Project.toml only (.gitignore Manifest.toml)
```