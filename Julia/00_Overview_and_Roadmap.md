# Julia Programming Language — Complete Learning Roadmap

> **Goal:** Master Julia from fundamentals to advanced synthetic data engineering, enabling migration of Python/R projects to Julia with full capability parity or superiority.
> **Philosophy:** Julia = Python's usability + C's speed + Lisp's metaprogramming + MATLAB's math syntax. Built for high-performance scientific computing from day one.
> **Target:** Replace Python/R workflows entirely with Julia equivalents or superior alternatives.

---

## Why Julia for Synthetic Data Engineering?

| Requirement | Python/R Approach | Julia Advantage |
|-------------|-------------------|-----------------|
| **Performance** | NumPy/Pandas (C backend), Rcpp | Native speed — no vectorization needed |
| **Synthetic Data** | Faker, SDV, synthpop, ydata-synthetic | Native MLJ, GenerativeModels, Turing, Gen |
| **Probabilistic Programming** | PyMC, Stan (via R/Python), Pyro | **Turing.jl**, **Gen.jl**, **Turing.jl** — native, composable |
| **Differential Equations** | SciPy, deSolve (R) | **DifferentialEquations.jl** — best-in-class |
| **Optimization** | SciPy, CVXPY, JuMP (via Python) | **JuMP.jl**, **Optim.jl** — native, fast |
| **Distributed Computing** | Dask, Ray, multiprocessing | **Distributed.jl**, **MPI.jl**, **ClusterManagers.jl** — native |
| **GPU Computing** | CuPy, JAX, PyTorch | **CUDA.jl**, **KernelAbstractions.jl**, **Tullio.jl** — native |
| **Automatic Differentiation** | JAX, PyTorch, TensorFlow | **ForwardDiff.jl**, **ReverseDiff.jl**, **Zygote.jl**, **Enzyme.jl** — native, source-to-source |
| **Metaprogramming** | Limited (macros, decorators) | **Full Lisp-style macros**, generated functions |
| **Package Management** | pip/conda, CRAN | **Pkg.jl** — built-in, reproducible environments |
| **Reproducibility** | requirements.txt, renv | **Manifest.toml** — exact dependency graph |

---

## Learning Phases Overview

| Phase | Focus | Duration | Target |
|-------|-------|----------|--------|
| **Phase 1: Foundations** | Syntax, types, multiple dispatch, packages | 2-3 weeks | Write idiomatic Julia; replace Python scripts |
| **Phase 2: Data Science Core** | DataFrames, plotting, stats, MLJ | 3-4 weeks | Replace Pandas/sklearn/R tidyverse |
| **Phase 3: Advanced Julia** | Metaprogramming, AD, GPU, distributed | 4-6 weeks | Write libraries, optimize bottlenecks |
| **Phase 4: Synthetic Data Engineering** | Generative models, simulation, PGMs | 4-6 weeks | Build production synthetic data pipelines |
| **Phase 5: Advanced Applications** | SciML, optimization, uncertainty quantification | 4-8 weeks | Replace SciPy/Stan/PyMC/TensorFlow/PyTorch |
| **Phase 6: Production & Deployment** | JuliaHub, Docker, CI/CD, JuliaHub | 2-4 weeks | Production-ready pipelines |

---

## Phase 1: Foundations (Weeks 1-3)

| # | Topic | File | Key Outcomes |
|---|-------|------|--------------|
| 1 | **Environment Setup & REPL Mastery** | `01_Environment_Setup.md` | Juliaup, VS Code/Neovim, REPL workflows, Revise.jl, Pkg.jl |
| 2 | **Syntax, Types & Type System** | `02_Syntax_Types.md` | Concrete/abstract types, parametric types, type stability |
| 3 | **Multiple Dispatch — The Heart of Julia** | `03_Multiple_Dispatch.md` | Methods, generic functions, trait-based design |
| 4 | **Control Flow & Functions** | `04_Control_Flow_Functions.md` | Anonymous functions, closures, do-blocks, broadcasting |
| 5 | **Collections & Data Structures** | `05_Collections.md` | Arrays, tuples, dicts, sets, iterators, generators |
| 6 | **Memory Model & Performance Basics** | `06_Memory_Performance.md` | Allocation, GC, type stability, @code_warntype, @code_native |
| 7 | **Package Management & Environments** | `07_Package_Management.md` | Pkg.jl, Manifest.toml, Registries, Dev/Editable packages |
| 8 | **Testing, Documentation & CI** | `08_Testing_Docs_CI.md` | Test.jl, Documenter.jl, GitHub Actions, Aqua.jl, JET.jl |
| 9 | **Interop: Python, R, C, C++** | `09_Interop.md` | PythonCall/RCall, Ccall, ccall, CxxWrap |

---

## Phase 2: Data Science Core (Weeks 4-7)

| # | Topic | File | Key Outcomes |
|---|-------|------|--------------|
| 10 | **DataFrames.jl — The tidyverse of Julia** | `10_DataFrames.md` | Split-apply-combine, joins, reshaping, metadata |
| 11 | **Data Wrangling & Cleaning** | `11_Data_Wrangling.md` | Missing data, type conversion, string manipulation, regex |
| 12 | **Exploratory Data Analysis & Visualization** | `12_EDA_Visualization.md` | Makie.jl, AlgebraOfGraphics, CairoMakie, Pluto.jl |
| 13 | **Statistics & Hypothesis Testing** | `13_Statistics.md` | HypothesisTests.jl, StatsBase.jl, Distributions.jl |
| 14 | **Machine Learning with MLJ.jl** | `14_MLJ.md` | Models, pipelines, tuning, evaluation, model selection |
| 15 | **Time Series & Forecasting** | `15_TimeSeries.md` | TimeSeries.jl, StateSpaceModels, Prophet.jl |
| 16 | **Tabular ML: Decision Trees, Boosting, Linear Models** | `16_Tabular_ML.md` | XGBoost/LightGBM/CatBoost via MLJ, EvoTrees.jl |
| 17 | **Deep Learning with Flux.jl / Lux.jl** | `17_Deep_Learning.md` | Neural nets, CNN, RNN, Transformers, Zygote/Enzyme AD |

---

## Phase 3: Advanced Julia (Weeks 8-13)

| # | Topic | File | Key Outcomes |
|---|-------|------|--------------|
| 18 | **Metaprogramming & Macros** | `18_Metaprogramming.md` | quote, @macro, @generated, CodeInfo, IRTools, JuliaSyntax |
| 19 | **Automatic Differentiation Deep Dive** | `19_Autodiff.md` | ForwardDiff, ReverseDiff, Zygote, Enzyme, ForwardDiff vs ReverseDiff |
| 20 | **GPU Computing** | `20_GPU_Computing.md` | CUDA.jl, KernelAbstractions, Tullio, KernelAbstractions, AMDGPU |
| 21 | **Distributed & Parallel Computing** | `21_Distributed_Computing.md` | Distributed.jl, MPI.jl, Dagger.jl, ThreadsX.jl, FLoops.jl |
| 22 | **Performance Engineering** | `22_Performance_Engineering.md` | ProfileView, PProf, JET, LoopVectorization, Tullio, SIMD |
| 23 | **Custom Types & Array Interfaces** | `23_Custom_Arrays.md` | AbstractArray, AbstractMatrix, BroadcastStyle, StridedArrays |
| 24 | **Compiler Pipeline & Code Generation** | `24_Compiler_Pipeline.md` | Lowered, Typed, Native, LLVM, @code_llvm, @code_native |

---

## Phase 4: Synthetic Data Engineering (Weeks 14-19)

| # | Topic | File | Key Outcomes |
|---|-------|------|--------------|
| 25 | **Probabilistic Programming with Turing.jl** | `25_Turing.md` | MCMC, VI, HMC, NUTS, model composition, posterior predictive |
| 26 | **Generative Models for Synthetic Data** | `26_Generative_Models.md` | VAEs, GANs, Normalizing Flows, Diffusion Models in Julia |
| 27 | **Synthetic Tabular Data** | `27_Synthetic_Tabular.md` | CTGAN, TVAE, Copulas, SMOTE, DataSynthesizer.jl |
| 28 | **Synthetic Time Series** | `28_Synthetic_TimeSeries.md` | StateSpaceModels, DynamicalSystems, SyntheticControl |
| 29 | **Synthetic Geospatial Data** | `29_Synthetic_Geospatial.md` | GeoStats.jl, Meshes.jl, PointProcesses, SyntheticPopulations |
| 30 | **Synthetic Networks & Graphs** | `30_Synthetic_Networks.md` | Graphs.jl, LightGraphs, ERGMs, StochasticBlockModels |
| 31 | **Synthetic Relational Databases** | `31_Synthetic_Relational.md` | SDV-style, foreign keys, referential integrity, HazyResearch |
| 32 | **Privacy-Preserving Synthetic Data** | `32_Privacy_Synthetic.md` | DifferentialPrivacy.jl, DP-SGD, PATE, Synthetic DP |
| 33 | **Evaluation & Quality Metrics** | `33_Evaluation_Metrics.md` | Statistical fidelity, ML utility, privacy risk, SDMetrics.jl |
| 34 | **Synthetic Data for SynthGIS/SynthCCD Integration** | `34_SynthGIS_Integration.md` | Your pipeline: generative town simulation, population synthesis |

---

## Phase 5: Advanced Applications (Weeks 20-27)

| # | Topic | File | Key Outcomes |
|---|-------|------|--------------|
| 35 | **Scientific Machine Learning (SciML)** | `35_SciML.md` | Neural ODEs, Universal DEs, Physics-Informed Neural Networks |
| 36 | **Differential Equations & Simulation** | `36_DiffEq_Simulation.md` | DifferentialEquations.jl, ODE/SDE/DDE/DAE, callbacks |
| 37 | **Optimization & Inverse Problems** | `37_Optimization.md` | JuMP, OptimalControl, BilevelOptimization, Nonconvex |
| 38 | **Uncertainty Quantification** | `38_UQ.md` | PolyChaos, ChaosExpansions, MonteCarlo, PCE |
| 39 | **Bayesian Inference at Scale** | `39_Scalable_Bayes.md` | AdvancedHMC, DynamicHMC, DistributedTuring, MPI |
| 40 | **Causal Inference** | `40_Causal_Inference.md` | CausalInference.jl, DoWhy.jl, DoWhy.jl, EconML.jl |
| 41 | **Reinforcement Learning** | `41_RL.md` | ReinforcementLearning.jl, StableBaselines, PPO, SAC |
| 42 | **Scientific Computing Workflows** | `42_Scientific_Workflows.md` | DrWatson, DataFramesMeta, Pipe, Query, Lazy |

---

## Phase 6: Production & Deployment (Weeks 28-31)

| # | Topic | File | Key Outcomes |
|---|-------|------|--------------|
| 43 | **JuliaHub & Cloud Deployment** | `43_JuliaHub_Cloud.md` | JuliaHub, Genie.jl, Oxygen.jl, HTTP.jl |
| 44 | **Containerization & Orchestration** | `44_Containers.md` | Docker, Podman, Kubernetes, Julia base images |
| 45 | **CI/CD for Julia** | `45_CI_CD.md` | GitHub Actions, GitLab CI, PkgEval, Aqua, JET |
| 46 | **Monitoring, Logging & Observability** | `46_Observability.md` | Prometheus, Grafana, OpenTelemetry, Logging.jl |
| 47 | **Legacy Migration: Python → Julia** | `47_Python_Migration.md` | PyCall, PythonCall, PyCall, gradual migration strategies |
| 48 | **Legacy Migration: R → Julia** | `48_R_Migration.md` | RCall, RData, tidyverse → DataFrames |
| 49 | **Project Capstone: End-to-End Synthetic Data Platform** | `49_Capstone.md` | End-to-end platform: ingestion → generation → validation → API |

---

## Essential Package Ecosystem (The "Must-Know" 100)

### Core & Utilities
```julia
# Essentials
Pkg, Revise, BenchmarkTools, ProfileView, JET, JET, Aqua, Test
# Arrays & Linear Algebra
LinearAlgebra, SparseArrays, StaticArrays, FillArrays, FillArrays
# Data
DataFrames, DataFramesMeta, CSV, Arrow, Parquet, Feather, SQLite, DuckDB
```

### Statistics & ML
```julia
# Stats
StatsBase, Statistics, HypothesisTests, Distributions, StatsPlots
# ML
MLJ, MLJModels, MLJFlux, MLJXGBoostInterface, MLJDecisionTreeInterface
EvoTrees, XGBoost, LightGBM, CatBoost, LibSVM, LIBSVM
# Deep Learning
Flux, Lux, Zygote, Enzyme, DiffEqFlux, NeuralPDE
# Probabilistic
Turing, Gen, DynamicHMC, AdvancedHMC, MCMCChains
```

### Visualization
```julia
Makie, CairoMakie, GLMakie, WGLMakie, AlgebraOfGraphics
Plots, PlotlyJS, VegaLite, Gadfly
```

### Scientific Computing (SciML)
```julia
DifferentialEquations, ModelingToolkit, Optimization, OptimalControl
JuMP, HiGHS, Ipopt, NLopt, BlackBoxOptim, Evolutionary
```

### Data & IO
```julia
CSV, Arrow, Parquet, Feather, HDF5, JLD2, BSON, SQLite, DuckDB, ODBC
```

### Performance & Parallel
```julia
LoopVectorization, Tullio, KernelAbstractions, CUDA, AMDGPU, KernelAbstractions
Distributed, MPI, Dagger, FLoops, ThreadsX, Transducers
```

### Interop
```julia
PythonCall, PyCall, RCall, CxxWrap, CBinding
```

---

## Migration Mapping: Python/R → Julia

| Python/R | Julia Equivalent | Notes |
|----------|------------------|-------|
| `pandas.DataFrame` | `DataFrame` (DataFrames.jl) | Faster, column-oriented |
| `pandas.groupby` | `groupby` + `combine` | More flexible |
| `numpy.array` | `Vector`, `Matrix`, `Array` | Native, no wrapper |
| `scipy.stats` | `Distributions.jl`, `HypothesisTests.jl` | Native, faster |
| `sklearn` | `MLJ.jl` | Unified interface, composable |
| `pytorch/tensorflow` | `Flux.jl` / `Lux.jl` | Native AD, faster compile |
| `pymc/stan` | `Turing.jl` | Native, composable, faster |
| `dask/ray` | `Distributed.jl`, `Dagger.jl` | Native, lower overhead |
| `jax` | `Zygote`/`Enzyme`/`ForwardDiff` | Native AD, source-to-source |
| `cvxpy` | `JuMP.jl` + `Convex.jl` | Native, solver-agnostic |
| `dplyr/tidyr` | `DataFramesMeta`, `DataFramesMeta` | Pipe syntax `|>` |
| `ggplot2` | `AlgebraOfGraphics` + `Makie` | Grammar of Graphics native |
| `data.table` | `DataFrames` + `SplitApplyCombine` | Comparable speed |
| `tidymodels` | `MLJ` | Unified model interface |

---

## Project-Based Learning: Your Synthetic Data Projects

### Project 1: SynthGIS Population Synthesis (Week 14-16)
```
Input: Census marginals, land use, transport networks
Process: 
  1. Bayesian hierarchical model (Turing.jl) for population synthesis
  2. Spatial point processes (GeoStats.jl) for household locations
  3. Agent-based activity generation (Agents.jl)
Output: Synthetic population with households, persons, activities, locations
```

### Project 2: SynthCCD Incident Generation (Week 17-18)
```
Input: Synthetic population, road network, facility locations
Process:
  1. Spatio-temporal point process for incident locations
  2. Hawkes process for temporal clustering
  3. Agent-based response simulation (Agents.jl)
Output: Synthetic 911 incidents with realistic spatio-temporal patterns
```

### Project 3: Synthetic Healthcare Claims (Week 19)
```
Input: Claims marginals, provider networks, formulary
Process:
  1. Hierarchical Bayesian model for patient trajectories
  2. Copula-based dependence for diagnosis-procedure-drug
  3. Differential privacy (DifferentialPrivacy.jl)
Output: Synthetic claims database with referential integrity
```

---

## Learning Resources (Curated)

### Official & Community
- **Official Docs:** docs.julialang.org
- **JuliaLang Discourse:** discourse.julialang.org
- **JuliaLang Slack/Zulip:** Real-time help
- **JuliaCon YouTube:** Annual conference talks

### Books (Free/Low-Cost)
- **"Think Julia"** (Ben Lauwens) — Free, beginner-friendly
- **"Julia High Performance"** (Avik Sengupta) — Performance
- **"Julia for Data Science"** (Zacharias Voulgaris) — Data science focus
- **"Practical Julia"** (Noel Welsh) — Practical projects

### Key Papers to Read
- Bezanson et al. "Julia: A Fresh Approach to Numerical Computing" (SIAM 2017)
- Bezanson et al. "Julia: A Fast Dynamic Language for Technical Computing" (2012)
- Innes "Don't Unroll Adjoint: Differentiating SSA-Form Programs" (Zygote)
- Revels et al. "Forward-Mode Automatic Differentiation in Julia" (ForwardDiff)
- Rackauckas & Nie "DifferentialEquations.jl" (SciML)

---

## Quick Reference Card

```
SETUP:
  juliaup add release          # Install Julia
  juliaup default release      # Set default
  code .                       # VS Code + Julia extension
  ] add Revise BenchmarkTools  # Dev essentials

REPL WORKFLOW:
  @edit f(x)      # Jump to source
  @less f(x)      # View source in pager
  @which f(x)     # Show method
  @code_warntype  # Type stability
  @code_native    # Assembly
  @time @allocated # Benchmark

TYPE SYSTEM:
  ::Type{T}       # Type parameter
  {T}             # Parametric type
  Union{}         # Union types
  Any             # Top type
  Nothing         # Bottom type
  Missing         # Missing data

MULTIPLE DISPATCH:
  f(x::Int) = ...
  f(x::Float64) = ...
  f(x::T) where T<:Number = ...

BROADCASTING:
  f.(x)           # Element-wise
  x .+ y          # Fused broadcast
  @.              # Macro for broadcast

PACKAGE MGMT:
  ] add Package   # Add
  ] rm Package    # Remove
  ] up            # Update
  ] dev Package   # Local dev
  ] st            # Status

MACROS:
  @macro          # Define macro
  @generated      # Generated function
  @inline         # Force inline
  @noinline       # Prevent inline
  @fastmath       # Fast math
  @simd           # SIMD loops

PERFORMANCE:
  @code_warntype f(x)  # Type stability
  @code_llvm f(x)      # LLVM IR
  @code_native f(x)    # Assembly
  @btime f(x)          # Benchmark
  @allocated f(x)      # Allocations

AD TYPES:
  ForwardDiff   # Forward mode (small input)
  ReverseDiff   # Reverse mode (large input)
  Zygote        # Source-to-source (ML)
  Enzyme        # LLVM-level (fastest)

GPU:
  CUDA.cu(x)    # Move to GPU
  CUDA.@sync    # Synchronize
  @cuda         # Kernel launch
  KernelAbstractions  # Portable kernels

DISTRIBUTED:
  addprocs(n)   # Add workers
  @distributed  # Parallel loop
  @spawn        # Async task
  fetch(x)      # Get result
  @everywhere   # Load on all workers
```