# NumPy `random.Generator` — Modern Random-Number Distributions

> **Version**: 0.1  
> **Status**: Core (Base Layer)  
> **Updated**: 2026-12-26  
> **Package**: `numpy.random.Generator` (NumPy)  
> **Best for**: Statistical synthetic data, distributions, sampling, shuffling — the modern replacement for the legacy `np.random.RandomState` / `np.random.*` module functions

---

## 🎯 What It Is

`numpy.random.Generator` is NumPy's modern random-number API (NumPy ≥ 1.17). It replaces the legacy module-level `np.random.*` functions and `RandomState` with:

- A **BitGenerator** (default `PCG64`) that produces raw random bits
- A **Generator** that transforms those bits into distributions (normal, uniform, poisson, integers, etc.)
- Per-instance state — you can create multiple independent generators with different seeds
- Better statistical properties, reproducible seeding, and `dtype`/`size` control on every method

Use this as the **statistical base layer** beneath Faker (`Faker.md`) when you need controlled distributions rather than free-form fake names/addresses.

---

## 📦 Installation

```bash
uv add numpy
# or
pip install numpy
```

---

## 🚀 Quick Start

```python
import numpy as np

# Create a generator (PCG64 bit generator by default)
rng = np.random.default_rng()                      # nondeterministic (OS entropy)
rng = np.random.default_rng(42)                    # reproducible seed

# Draw from distributions
rng.random()                                       # uniform [0, 1)
rng.integers(0, 10, size=5)                        # 5 ints in [0, 10)
rng.normal(loc=0, scale=1, size=1000)              # 1000 Gaussian samples
rng.choice(["a", "b", "c"], size=3, p=[0.7, 0.2, 0.1])
```

**Seed for reproducibility**: pass the same int to `default_rng(seed)` and you get identical streams. Pin NumPy in `uv.lock` — output depends on the NumPy + bit-generator version.

---

## ⚙️ Core Concepts

| Concept | Notes |
|---------|-------|
| `default_rng(seed=None)` | Creates a `Generator` backed by `PCG64`. Omit seed → nondeterministic. Pass an int → reproducible. |
| `size` | Output shape. `None` → scalar; int → 1-D; tuple → N-D array. |
| `dtype` | Integer methods accept `dtype` (e.g. `np.int64`, `np.uint32`, `np.int8`). |
| `endpoint` | On `integers`, `endpoint=True` makes `high` inclusive. |
| `replace` | On `choice`, `replace=False` samples without replacement. |
| `axis` | Some methods (`choice`, `shuffle`, `permutation`) accept an `axis` for multi-D arrays. |

---

## 📊 Continuous Distributions

Each example below uses `N = 200_000` samples so histogram shapes are clear. See `numpy_distributions_continuous.png` for the visual comparison.

### 1. `random(size=None, dtype=float, out=None)`

Uniform floats on the half-open interval **[0, 1)**.

```python
rng = np.random.default_rng(1)
rng.random()                 # e.g. 0.417...
rng.random(size=(2, 3))      # 2x3 array
rng.random(dtype=np.float32) # float32 output
```

**Parameters**
- `dtype`: `np.float64` (default) or `np.float32`.
- `out`: optional output array to fill in-place.

**When to use**: Baseline uniform noise, jitter, probabilities, or as the raw input to inverse-transform sampling.

---

### 2. `uniform(low=0.0, high=1.0, size=None)`

Continuous uniform on **[low, high)**. All values equally likely within the bounds.

```python
rng = np.random.default_rng(1)
rng.uniform(0, 10, size=5)           # e.g. [3.2, 7.1, 0.9, 4.4, 6.8]
rng.uniform(-1, 1, size=1000)        # centered noise
```

**Parameters**
- `low`: lower bound (inclusive).
- `high`: upper bound (exclusive).

**When to use**: You need a flat distribution across a known range (e.g. sensor noise bounds, price ranges, delay jitter).

---

### 3. `normal(loc=0.0, scale=1.0, size=None)`

Gaussian / Normal distribution. Bell curve centered at `loc`, spread `scale` (stddev).

```python
rng = np.random.default_rng(1)
rng.normal(0, 1, size=5)             # standard normal
rng.normal(loc=100, scale=15, size=1000)   # IQ-like scores
```

**Parameters**
- `loc`: mean / center of the bell.
- `scale`: standard deviation (must be ≥ 0). Larger = wider spread.

**When to use**: Natural variation around a mean (heights, test scores, measurement error). Symmetric, unbounded both directions.

---

### 4. `exponential(scale=1.0, size=None)`

Exponential distribution. Right-skewed, bounded below at 0. `scale = 1/λ` (mean).

```python
rng = np.random.default_rng(1)
rng.exponential(scale=2.0, size=5)   # e.g. [0.3, 5.1, 0.7, 1.2, 0.4]
```

**Parameters**
- `scale`: mean of the distribution (inverse rate λ). Must be > 0.

**When to use**: Time between events, waiting times, lifetimes, inter-arrival times. Many small values, rare large outliers.

---

### 5. `gamma(shape, scale=1.0, size=None)`

Gamma distribution. Flexible right-skew; `shape = k`, `scale = θ`. When `shape = 1`, equals exponential.

```python
rng = np.random.default_rng(1)
rng.gamma(shape=2.0, scale=2.0, size=5)
```

**Parameters**
- `shape` (`k`): controls skew. Larger → more bell-like / less skew.
- `scale` (`θ`): spread. Mean = `shape × scale`.

**When to use**: Wait times until k-th event, rainfall, insurance claims, anything positive with adjustable skew.

---

### 6. `lognormal(mean=0.0, sigma=1.0, size=None)`

Log-normal. `ln(X) ~ Normal(mean, sigma)`. Right-skewed, strictly **positive** (x > 0). Bounded at 0.

```python
rng = np.random.default_rng(1)
rng.lognormal(mean=0.0, sigma=0.5, size=5)
```

**Parameters**
- `mean`: mean of the underlying log (not the output mean). Output median = `exp(mean)`.
- `sigma`: stddev of the underlying log. Larger = heavier right tail.

**When to use**: Income, house prices, file sizes, duration — positive values with long right tails and no negative values possible.

---

### 7. `beta(a, b, size=None)`

Beta distribution on **[0, 1]**. Flexible: U-shaped, J-shaped, or bell-shaped depending on `a` and `b`.

```python
rng = np.random.default_rng(1)
rng.beta(a=2.0, b=5.0, size=5)       # skewed toward 0
rng.beta(a=5.0, b=2.0, size=5)       # skewed toward 1
rng.beta(a=2.0, b=2.0, size=5)       # symmetric bell on [0,1]
```

**Parameters**
- `a` (alpha): weight toward 1. Larger `a` pushes mass right.
- `b` (beta): weight toward 0. Larger `b` pushes mass left.
- `a == b` → symmetric; both < 1 → U-shaped; both > 1 → bell-shaped.

**When to use**: Probabilities, proportions, conversion rates, ratings bounded between 0 and 1.

---

### 8. `triangular(left, mode, right, size=None)`

Triangular on **[left, right]** with peak at `mode`. Linear ramp up to mode, linear ramp down.

```python
rng = np.random.default_rng(1)
rng.triangular(left=0, mode=5, right=10, size=5)
```

**Parameters**
- `left`: lower bound.
- `mode`: peak (most likely value), must be in [left, right].
- `right`: upper bound.

**When to use**: Expert-estimated ranges (min / most likely / max), project effort estimates (PERT-like), bounded data with a known most-likely value.

---

### 9. `pareto(a, size=None)`

Pareto (power-law) on **[1, ∞)**. Heavy-tailed: many values near 1, rare very large outliers.

```python
rng = np.random.default_rng(1)
rng.pareto(a=3.0, size=5)            # values >= 1
# Shift/scale if you want a different minimum:
# samples = 1 + rng.pareto(a=3.0, size=N) * scale
```

**Parameters**
- `a` (shape): tail heaviness. Larger `a` = thinner tail (less extreme outliers).

**When to use**: Wealth distribution, city sizes, file sizes, network traffic — "80/20" rule data with extreme outliers.

---

### 10. `weibull(a, size=None)`

Weibull distribution on **[0, ∞)**. Flexible failure-rate shape; `a < 1` = decreasing failure rate, `a = 1` = exponential, `a > 1` = increasing.

```python
rng = np.random.default_rng(1)
rng.weibull(a=1.5, size=5)
```

**Parameters**
- `a` (shape): controls the curve shape.

**When to use**: Reliability engineering, time-to-failure, wind speed, material strength.

---

### 11. `multivariate_normal(mean, cov, size=None, ...)`

Correlated Gaussian draws. `mean` is a 1-D array, `cov` is a 2-D covariance matrix.

```python
rng = np.random.default_rng(1)
mean = [0, 0]
cov  = [[1, 0.8], [0.8, 1]]   # strongly correlated pair
samples = rng.multivariate_normal(mean, cov, size=1000)
```

**Parameters**
- `mean`: 1-D array of means per dimension.
- `cov`: 2-D covariance matrix (must be positive semi-definite).
- `size`: output shape; `size=(n,)` gives `(n, dim)`.

**When to use**: Correlated synthetic features (e.g. height & weight, temperature & energy use). For deeper correlation modeling pair with SDV (`SDV.md`).

---

### Continuous Distributions Reference

![Continuous distributions comparison](numpy_distributions_continuous.png)

| Distribution | Bounds | Shape | Best for |
|-------------|--------|-------|----------|
| `uniform` | [low, high) | Flat | Flat noise, bounded ranges |
| `normal` | (-∞, ∞) | Bell | Natural variation around a mean |
| `exponential` | [0, ∞) | Right-skew | Waiting / inter-arrival times |
| `gamma` | [0, ∞) | Right-skew → bell | Positive, adjustable skew |
| `lognormal` | (0, ∞) | Right-skew | Income, prices, file sizes |
| `beta` | [0, 1] | U/J/bell | Probabilities, proportions |
| `triangular` | [left, right] | Ramped peak | Min/most-likely/max estimates |
| `pareto` | [1, ∞) | Heavy-tailed | Wealth, 80/20 data |
| `weibull` | [0, ∞) | Flexible | Reliability, time-to-failure |
| `multivariate_normal` | (-∞, ∞)^d | Correlated bells | Correlated feature pairs |

---

## 🔢 Discrete Distributions

See `numpy_distributions_discrete.png` for the visual comparison.

### 1. `integers(low, high=None, size=None, dtype=None, endpoint=False)`

Uniform discrete integers on **[low, high)** (high exclusive by default).

```python
rng = np.random.default_rng(1)
rng.integers(0, 10, size=5)              # e.g. [3, 7, 0, 4, 8]
rng.integers(0, 10, size=5, endpoint=True)   # 10 now possible
rng.integers(0, 256, dtype=np.uint8)     # byte values
```

**Parameters**
- `low`: lower bound (inclusive).
- `high`: upper bound (exclusive unless `endpoint=True`).
- `dtype`: output int type (`np.int64`, `np.int32`, `np.uint8`, etc.).
- `endpoint`: include `high` in the range.

**When to use**: Categorical IDs, dice rolls, discrete uniform counts, pixel values.

---

### 2. `poisson(lam=1.0, size=None)`

Poisson distribution. Counts of events in a fixed interval. Mean = `lam`, variance = `lam`.

```python
rng = np.random.default_rng(1)
rng.poisson(lam=4, size=5)             # e.g. [3, 5, 4, 2, 6]
```

**Parameters**
- `lam`: expected count (rate). Must be ≥ 0.

**When to use**: Call-center arrivals, website hits per minute, defects per batch, rare-event counts.

---

### 3. `binomial(n, p, size=None)`

Binomial distribution. Number of successes in `n` independent trials with probability `p`.

```python
rng = np.random.default_rng(1)
rng.binomial(n=20, p=0.4, size=5)      # e.g. [8, 9, 7, 8, 10]
```

**Parameters**
- `n`: number of trials (int ≥ 0).
- `p`: success probability per trial [0, 1].

**When to use**: A/B test conversions, pass/fail counts, yes/no survey aggregates.

---

### 4. `choice(a, size=None, replace=True, p=None, axis=0, shuffle=True)`

Random sample from a 1-D array `a`. With or without replacement, optional probabilities.

```python
rng = np.random.default_rng(1)
rng.choice(["red", "green", "blue"], size=4)                       # uniform
rng.choice(["red", "green", "blue"], size=4, p=[0.7, 0.2, 0.1])    # weighted
rng.choice(5, size=3, replace=False)                               # 3 unique of 0..4
```

**Parameters**
- `a`: 1-D array-like of options, or int `n` → treats as `np.arange(n)`.
- `replace`: sample with replacement (default True).
- `p`: probabilities for each option (must sum to 1).
- `axis`: axis along which to shuffle for multi-D input.

**When to use**: Categorical labels, weighted categories, unique ID sampling.

---

### 5. `geometric(p, size=None)`

Number of trials until first success, success prob `p`. Values ≥ 1.

```python
rng = np.random.default_rng(1)
rng.geometric(p=0.3, size=5)
```

**When to use**: Trials-until-success, retry counts.

---

### 6. `negative_binomial(n, p, size=None)`

Failures before `n` successes, success prob `p`. Overdispersed relative to Poisson.

```python
rng = np.random.default_rng(1)
rng.negative_binomial(n=5, p=0.5, size=5)
```

**When to use**: Counts with variance > mean (overdispersed counts).

---

### Discrete Distributions Reference

![Discrete distributions comparison](numpy_distributions_discrete.png)

| Distribution | Domain | Shape | Best for |
|-------------|--------|-------|----------|
| `integers` | [low, high) | Flat discrete | IDs, dice, discrete uniform |
| `poisson` | {0, 1, 2, ...} | Right-skew counts | Event counts per interval |
| `binomial` | {0..n} | Bell-like counts | Successes in n trials |
| `choice` | categories | User-defined | Categorical / weighted labels |
| `geometric` | {1, 2, ...} | Right-skew | Trials until first success |
| `negative_binomial` | {0, 1, ...} | Overdispersed counts | Counts with variance > mean |

---

## 🔀 Sampling & Permutation

```python
rng = np.random.default_rng(1)

arr = np.arange(10)
rng.permutation(arr)       # shuffled copy (new array)
rng.shuffle(arr)           # shuffle in-place (returns None)

rng.choice(arr, size=3, replace=False)   # 3 unique elements
rng.integers(0, 100, size=10)            # 10 random ints
```

---

## 🔢 Bytes & Bits

```python
rng = np.random.default_rng(1)
rng.bytes(16)              # 16 random bytes
rng.integers(0, 2, size=8, dtype=np.uint8)   # random bits as 0/1
```

---

## 🎯 Distribution Selection Guide

Match your desired output shape to the distribution:

| Desired output | Use this | Example call |
|---------------|----------|--------------|
| Flat noise in a range | `uniform` | `rng.uniform(0, 100)` |
| Bell around a mean | `normal` | `rng.normal(50, 10)` |
| Positive, right-skew (long tail) | `lognormal` | `rng.lognormal(0, 1)` |
| Positive, adjustable skew | `gamma` | `rng.gamma(2, 2)` |
| Waiting time between events | `exponential` | `rng.exponential(scale=5)` |
| Probability / proportion [0,1] | `beta` | `rng.beta(2, 5)` |
| Min / most-likely / max estimate | `triangular` | `rng.triangular(0, 5, 10)` |
| Heavy-tailed / 80-20 | `pareto` | `rng.pareto(3)` |
| Counts of events | `poisson` | `rng.poisson(lam=4)` |
| Successes in n trials | `binomial` | `rng.binomial(20, 0.4)` |
| Weighted categories | `choice` | `rng.choice(["a","b","c"], p=[.7,.2,.1])` |
| Discrete uniform IDs | `integers` | `rng.integers(0, 1000)` |
| Correlated feature pairs | `multivariate_normal` | `rng.multivariate_normal([0,0], [[1,.8],[.8,1]])` |

> **Tip**: For correlated / relational tabular synthetic data (e.g. order amount linked to customer tier), `Generator` alone isn't enough — pair it with SDV (`SDV.md`) or MOSTLY AI (`MOSTLY_AI.md`).

---

## ✅ Best Practices

1. **Seed once at the top of a script/notebook** for reproducible fixtures; don't re-seed inside loops.
2. **Prefer `Generator` over legacy `np.random.seed()` / `np.random.normal()`** — legacy functions use global state and are not thread-safe.
3. **Pin NumPy version** in `uv.lock` — the bit-stream depends on the PCG64 implementation.
4. **Use `dtype`** on integer methods to control memory (`np.int8`/`np.uint8` for small IDs).
5. **Clip bounded draws** if a downstream system can't handle extremes (e.g. `np.clip(rng.pareto(3, size=N), 1, 100)`).
6. **Validate covariance matrices** are positive semi-definite before `multivariate_normal`.

---

## 🔗 Links

- NumPy RNG docs: https://numpy.org/doc/stable/reference/random/generator.html
- Generator API: https://numpy.org/doc/stable/reference/random/generator/numpy.random.Generator.html
- Legacy vs new: https://numpy.org/doc/stable/random/legacy.html#legacy-vs-new

---

## 🧭 Where It Fits in Our Stack

| Dimension | Assessment |
|-----------|------------|
| **Core Tech** | PCG64-backed Generator API, per-instance state, full distribution set |
| **Strengths** | Fast, reproducible, every major distribution, `dtype`/`size` control |
| **Weaknesses** | Independent draws only (no built-in correlation except multivariate_normal) |
| **Best For** | Statistical synthetic data, noise, sampling, shuffling, Monte Carlo |
| **Our Position** | Statistical base layer per `03_Tech_Stack/Stack.md`; pair with Faker (`Faker.md`) for names/addresses and SDV (`SDV.md`) for correlation |

See `03_Tech_Stack/Stack.md` and `08_Tools_Platforms/Vendor_Evaluation.md`.

---

*Comparison: `Faker.md` covers free-form fake data (names, addresses). `NumPy_Random_Generator.md` covers controlled statistical distributions. Use both together — Faker for entities, NumPy for quantities.*
