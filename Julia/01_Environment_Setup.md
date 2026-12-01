# 01. Environment Setup & REPL Mastery

> **Goal:** Set up a professional Julia development environment and master the REPL-driven workflow that makes Julia uniquely productive.
> **Time:** 1-2 hours for setup; ongoing mastery.

---

## 1. Installing Julia

### Recommended: juliaup (Version Manager)
```bash
# Windows (PowerShell)
winget install julia -s juliaup

# Or download from https://julialang.org/downloads/
# Then run the installer

# Linux/macOS
curl -fsSL https://install.julialang.org | sh

# Verify
julia --version
# julia version 1.11.0
```

### Why juliaup?
- Manages multiple Julia versions (LTS, release, nightly)
- Easy switching: `juliaup default 1.10` / `juliaup default release`
- Automatic updates: `juliaup update`
- Project-specific versions via `.julia-version` file

---

## 2. Editor Setup

### Recommended: VS Code + Julia Extension
```bash
# Install VS Code
# Extensions: Julia (julialang.language-julia)
```

**Key VS Code Settings (settings.json):**
```json
{
  "julia.executablePath": "julia",
  "julia.numThreads": 4,
  "julia.lintOnSave": true,
  "julia.formatOnSave": true,
  "editor.formatOnSave": true,
  "julia.symbolCacheDownload": true
}
```

### Alternative Editors
| Editor | Setup |
|--------|-------|
| **Neovim** | `lspconfig.julia.setup{}` + `nvim-julia` |
| **Emacs** | `lsp-mode` + `julia-mode` |
| **Sublime Text** | `LSP-julia` |
| **JetBrains** | Julia plugin |

---

## 3. REPL Mastery — Julia's Superpower

### Starting Julia
```bash
julia              # Interactive REPL
julia --project    # Activate project environment
julia -t 4         # 4 threads
julia -O3          # Max optimization
```

### REPL Modes (Prompt Indicators)
| Mode | Prompt | Enter With | Exit With |
|------|--------|------------|-----------|
| **Julian** | `julia>` | Default | `Ctrl+C` / `backspace` |
| **Help** | `help?>` | `?` | `backspace` |
| **Shell** | `shell>` | `;` | `backspace` |
| **Pkg** | `pkg>` | `]` | `backspace` / `Ctrl+C` |

### Essential REPL Shortcuts
| Key | Action |
|-----|--------|
| `↑` / `↓` | History navigation |
| `Ctrl+R` | Reverse history search |
| `Ctrl+L` | Clear screen |
| `Ctrl+C` | Interrupt / cancel |
| `Ctrl+D` | Exit (EOF) |
| `Tab` | Completion |
| `?` | Help mode |
| `;` | Shell mode |
| `]` | Pkg mode |

### REPL Magic Commands
```julia
# Editing
@edit f(x)          # Open source in editor
@less f(x)          # View in pager
@which f(x)         # Show method location
@which f(x, Int)    # Specific method

# Introspection
@code_warntype f(x)     # Type stability analysis
@code_typed f(x)        # Inferred types
@code_llvm f(x)         # LLVM IR
@code_native f(x)       # Assembly
@code_typed f(x)        # Type-inferred code

# Timing & Memory
@time f(x)              # Time + allocations
@btime f(x)             # BenchmarkTools (accurate)
@allocated f(x)         # Bytes allocated
@elapsed f(x)           # Just time

# Workspace
varinfo()               # List variables
workspace()             # Clear workspace
```

---

## 4. Package Management (Pkg.jl)

### Pkg REPL Mode (`]`)
```julia
# Enter Pkg mode: ]
# Exit: backspace or Ctrl+C

# Basic operations
add PackageName           # Add package
rm PackageName            # Remove package
up                        # Update all packages
st                        # Status (installed packages)
test                      # Run tests
build PackageName         # Build package
instantiate               # Install from Manifest.toml
precompile                # Precompile all
```

### Environments (Critical for Reproducibility)
```julia
# Activate project environment
pkg> activate .           # Current directory
pkg> activate /path/to/project

# Create new project
pkg> generate MyProject   # Creates Project.toml + src/

# Add with version constraints
pkg> add Package@1.2      # Exact version
pkg> add Package@1        # Major version
pkg> add Package@1.2.3    # Exact
pkg> add Package@1.2-3    # Range

# Develop local package
pkg> dev /path/to/Package  # Editable install
pkg> free Package          # Stop dev mode
```

### Project.toml vs Manifest.toml
| File | Purpose | Commit to Git? |
|------|---------|----------------|
| **Project.toml** | Direct dependencies + version bounds | **YES** |
| **Manifest.toml** | Exact dependency graph (all deps + versions) | **YES** for apps, **NO** for libraries |

```toml
# Project.toml example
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
```

---

## 5. Essential Development Packages

### Install Once (Global or Project)
```julia
# In Pkg mode (]) or via Pkg.add
add Revise BenchmarkTools ProfileView JET JET
add Test Aqua JET Documenter
add OhMyREPL  # Enhanced REPL (optional)
```

### What They Do
| Package | Purpose |
|---------|---------|
| **Revise** | Auto-reload code changes without restart (essential!) |
| **BenchmarkTools** | `@btime`, `@benchmark` for accurate benchmarking |
| **ProfileView** | Visual profiling (flame graphs) |
| **JET** | Static analysis, type errors, unused code |
| **Aqua** | Test suite for common issues |
| **Test** | Built-in testing framework |
| **Documenter** | Documentation generation |
| **OhMyREPL** | Syntax highlighting, bracket matching, git info in REPL |

### Revise.jl — The Game Changer
```julia
# Add to ~/.julia/config/startup.jl (auto-load)
using Revise
# OR in REPL:
using Revise
# Now edit source files → changes apply instantly without restart
```

---

## 6. Editor Integration (VS Code)

### Key Shortcuts
| Shortcut | Action |
|----------|--------|
| `Ctrl+Shift+P` → `Julia: Start REPL` | Start REPL in terminal |
| `Ctrl+Enter` | Send line/selection to REPL |
| `Shift+Enter` | Run cell (in .jl files with `##` headers) |
| `F12` | Go to definition |
| `Alt+F12` | Peek definition |
| `Ctrl+Shift+P` → `Julia: Restart Language Server` | Fix LSP issues |

### Julia Cell Syntax (for interactive development)
```julia
## Section Header
# Code here runs as a cell with Ctrl+Enter

## Another Section
more code
```

---

## 7. Project Structure (Best Practice)

```
MyProject/
├── Project.toml          # Dependencies
├── Manifest.toml         # Exact versions (commit for apps)
├── src/
│   └── MyProject.jl      # Main module
├── test/
│   └── runtests.jl       # Test entry point
├── docs/
│   ├── make.jl           # Documenter build script
│   └── src/              # Documentation source
├── examples/             # Example scripts
├── data/                 # Data files (gitignore large files)
├── .github/
│   └── workflows/        # CI/CD
└── .gitignore
```

### Minimal Module Structure
```julia
# src/MyProject.jl
module MyProject

export greet, compute

using DataFrames, StatsBase

"""
    greet(name::String) -> String

Return a greeting for `name`.
"""
function greet(name::String)
    return "Hello, $name!"
end

function compute(x::Vector{Float64})
    return mean(x) * std(x)
end

end # module
```

---

## 6. Juliaup Version Management

```bash
# List available versions
juliaup list

# Add specific version
juliaup add 1.10
juliaup add lts
juliaup add release

# Set default
juliaup default release
juliaup default 1.10

# Per-project version
echo "1.10" > .julia-version  # In project root

# Update all
juliaup update
```

---

## 7. Troubleshooting Common Issues

| Issue | Solution |
|-------|----------|
| **Slow first plot** | First plot compiles; subsequent are fast. Use `GR` or `CairoMakie` backend. |
| **Package install hangs** | `] registry update` then retry |
| **LSP not working** | `Ctrl+Shift+P` → `Julia: Restart Language Server` |
| **Revise not working** | Ensure `using Revise` is first; check `Revise.track()` |
| **Slow startup** | Use `--compile=min` for scripts; `--compile=all` default |
| **Out of memory** | Reduce `@threads`, check for type instability |

---

## 7. Quick Reference Card

```
JULIA COMMANDS:
  julia                    # REPL
  julia --project          # Activate project env
  julia -t 4               # 4 threads
  julia -O3                # Max optimization
  julia --compile=min      # Fast startup

REPL MODES:
  julia>    Julian (default)
  help?>    Help mode (type ?)
  shell>    Shell commands (;)
  pkg>      Package manager (])

PKG COMMANDS:
  add Pkg           # Install
  rm Pkg            # Remove
  up                # Update all
  st                # Status
  test              # Run tests
  activate .        # Activate project
  dev path          # Develop locally
  instantiate       # Install from Manifest

REPL SHORTCUTS:
  Ctrl+R    History search
  Tab       Completion
  ?         Help mode
  ;         Shell mode
  ]         Pkg mode
  @edit     Edit source
  @less     View source
  @which    Show method

DEV TOOLS:
  Revise.jl          # Auto-reload (essential!)
  BenchmarkTools     @btime, @benchmark
  ProfileView        Flame graphs
  JET                Static analysis
  Aqua               Test quality
  Documenter         Docs

ENVIRONMENTS:
  Project.toml    Direct deps (commit)
  Manifest.toml   Full dep graph (commit for apps)
  .julia-version  Per-project version
```