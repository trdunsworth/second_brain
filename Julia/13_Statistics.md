# 13. Statistics & Hypothesis Testing

> **Goal:** Master statistical analysis in Julia using Statistics, StatsBase, Distributions, and HypothesisTests.
> **Prerequisite:** [12_EDA_Visualization.md](12_EDA_Visualization.md)
> **Time:** 3-4 hours.

---

## 1. Descriptive Statistics

### Basic Statistics
```julia
using Statistics, StatsBase, DataFrames

data = [1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0, 9.0, 10.0]

# Central tendency
mean(data)           # Arithmetic mean
median(data)         # Median
mode(data)           # Mode
geomean(data)        # Geometric mean
harmmean(data)       # Harmonic mean

# Dispersion
std(data)            # Standard deviation
var(data)            # Variance
extrema(data)        # (min, max)
range(data)          # max - min
iqr(data)            # Interquartile range
mad(data)            # Mean absolute deviation

# Quantiles
quantile(data, 0.25)     # First quartile
quantile(data, [0.25, 0.5, 0.75])  # Multiple quantiles
quantile!(sort(data), [0.25, 0.5, 0.75])  # In-place for sorted data

# Summary
summarystats(data)   # Returns NamedTuple with n, mean, std, min, q25, median, q75, max
```

### DataFrame Statistics
```julia
using DataFrames

df = DataFrame(
    group = ["A", "A", "B", "B", "A", "B"],
    value = [10, 15, 20, 25, 30, 35]
)

# Column-wise statistics
mean.(eachcol(df[:, [:value]]))
std.(eachcol(df[:, [:value]]))

# Grouped statistics
using Statistics
combine(groupby(df, :group), :value => mean => :mean_value)
combine(groupby(df, :group), :value => (mean, std, min, max) => (:avg, :std, :min, :max))

# Correlation and covariance
cor(df.value, df.age)  # Pearson correlation
corspearman(df.age, df.salary)  # Spearman correlation (StatsBase)
corkendall(df.age, df.salary)     # Kendall correlation (StatsBase)

cov(Matrix(df[:, [:age, :salary]]))  # Covariance matrix
cor(Matrix(df[:, [:age, :salary, :score]]))  # Correlation matrix
```

---

## 2. Probability Distributions

### Distributions.jl
```julia
using Distributions

# Normal distribution
d = Normal(0, 1)  # μ=0, σ=1
pdf(d, 0)         # Probability density at 0
cdf(d, 0)         # Cumulative distribution at 0
quantile(d, 0.95) # 95th percentile
rand(d, 1000)     # 1000 random samples
mean(d)           # Mean
std(d)            # Standard deviation
var(d)            # Variance

# Other common distributions
d = Poisson(3.0)      # Poisson
d = Binomial(10, 0.5) # Binomial
d = Exponential(1.0)  # Exponential
d = Gamma(2.0, 2.0)   # Gamma
d = Beta(2.0, 5.0)    # Beta
d = ChiSq(5.0)        # Chi-squared
d = TDist(10.0)       # Student's t
d = FDist(5.0, 10.0)  # F distribution
d = Uniform(0, 1)     # Uniform

# Distribution fitting
data = randn(1000)
fit(Normal, data)     # Fit normal distribution to data
fit(Poisson, data)    # Fit Poisson distribution

# Goodness of fit
gof_test = ChisqTest(data, Normal(0, 1))
```

---

## 3. Hypothesis Testing

### HypothesisTests.jl
```julia
using HypothesisTests

# One-sample t-test
data = [1.0, 2.0, 3.0, 4.0, 5.0]
t_test = OneSampleTTest(data, 3.0)  # Test if mean = 3
pvalue(t_test)
confint(t_test)

# Two-sample t-test (independent)
group1 = [1.0, 2.0, 3.0, 4.0, 5.0]
group2 = [2.0, 3.0, 4.0, 5.0, 6.0]
t_test = TwoSampleTTest(group1, group2)
pvalue(t_test)
confint(t_test)

# Paired t-test
before = [1.0, 2.0, 3.0, 4.0, 5.0]
after = [1.5, 2.5, 3.5, 4.5, 5.5]
t_test = PairedTTest(before, after)
pvalue(t_test)

# One-way ANOVA
groups = [
    [1.0, 2.0, 3.0],
    [2.0, 3.0, 4.0],
    [3.0, 4.0, 5.0]
]
anova_test = OneWayANOVA(groups...)
pvalue(anova_test)

# Chi-squared test (contingency table)
obs = [10 20; 30 40]
chi2_test = ChisqTest(obs)
pvalue(chi2_test)

# Chi-squared goodness of fit
observed = [10, 20, 30]
expected = [15, 20, 25]
chi2_gof = ChisqTest(observed, expected)
pvalue(chi2_gof)

# Kolmogorov-Smirnov test
data = randn(100)
ks_test = ExactOneSampleKSTest(data, Normal(0, 1))
pvalue(ks_test)

# Mann-Whitney U test (non-parametric)
group1 = [1.0, 2.0, 3.0, 4.0, 5.0]
group2 = [2.0, 3.0, 4.0, 5.0, 6.0]
mw_test = MannWhitneyUTest(group1, group2)
pvalue(mw_test)

# Kruskal-Wallis test (non-parametric ANOVA)
groups = [
    [1.0, 2.0, 3.0],
    [2.0, 3.0, 4.0],
    [3.0, 4.0, 5.0]
]
kw_test = KruskalWallisTest(groups...)
pvalue(kw_test)
```

### Interpretation Helpers
```julia
# p-value interpretation
p = 0.03
p < 0.001 ? "Highly significant" :
p < 0.01 ? "Very significant" :
p < 0.05 ? "Significant" : "Not significant"

# Confidence interval interpretation
ci = confint(t_test)
# If CI doesn't contain 0, difference is significant
```

---

## 4. Regression Analysis

### Linear Regression (GLM.jl)
```julia
using GLM, DataFrames

df = DataFrame(
    x = [1.0, 2.0, 3.0, 4.0, 5.0],
    y = [2.1, 4.1, 5.9, 8.2, 10.1]
)

# Simple linear regression
model = lm(@formula(y ~ x), df)
coef(model)           # Coefficients
confint(model)        # Confidence intervals
pvalue(model)         # p-values
r2(model)             # R-squared
adjr2(model)          # Adjusted R-squared
residuals(model)      # Residuals
fitted(model)         # Fitted values

# Multiple regression
df = DataFrame(
    x1 = [1.0, 2.0, 3.0, 4.0, 5.0],
    x2 = [2.0, 3.0, 4.0, 5.0, 6.0],
    y = [3.0, 5.0, 7.0, 9.0, 11.0]
)
model = lm(@formula(y ~ x1 + x2), df)
coef(model)
r2(model)

# Logistic regression
df = DataFrame(
    x = [1.0, 2.0, 3.0, 4.0, 5.0],
    y = [0, 0, 1, 1, 1]
)
model = glm(@formula(y ~ x), df, Binomial(), LogitLink())
coef(model)
```

---

## 5. Time Series Statistics

```julia
using TimeSeries, Statistics

df = DataFrame(
    date = Date(2023, 1, 1):Day(1):Date(2023, 12, 31),
    value = randn(365) .+ sin(2π * (1:365) / 365)
)

ts = TimeArray(df.date, df.value)

# Rolling statistics
rollmean(ts, 7)         # 7-day moving average
rollstd(ts, 7)          # 7-day moving std
rollsum(ts, 7)          # 7-day moving sum

# Autocorrelation
autocor(ts, 1)          # Lag-1 autocorrelation
acf(ts, lags = 10)      # Autocorrelation function

# Seasonal decomposition
using StatsBase
decompose(ts, 7)        # Weekly seasonality
```

---

## 5. Practice Exercises

### Exercise 1: Hypothesis Testing
```julia
# 1. Generate two samples from normal distributions
# 2. Perform two-sample t-test
# 3. Report p-value and confidence interval
# 4. Interpret results
```

### Exercise 2: Distribution Fitting
```julia
# 1. Generate data from known distribution
# 2. Fit different distributions (Normal, Gamma, etc.)
# 3. Compare fit using goodness-of-fit
# 4. Plot fitted vs empirical CDF
```

### Exercise 3: Regression Analysis
```julia
# 1. Load a dataset with multiple predictors
# 2. Fit multiple linear regression
# 3. Check residuals
# 4. Interpret coefficients and p-values
# 5. Make predictions on new data
```

---

## Quick Reference Card

```
STATISTICS:
  mean(x), median(x), std(x), var(x)
  quantile(x, p)
  summarystats(data)
  cor(x, y), cov(Matrix)
  countmap(data), freqtable(data)

DISTRIBUTIONS:
  Normal(μ, σ), Poisson(λ), Binomial(n, p)
  Exponential(λ), Gamma(α, β), Beta(α, β)
  ChiSq(df), TDist(df), FDist(df1, df2)
  pdf(d, x), cdf(d, x), quantile(d, p)
  rand(d, n), fit(Dist, data)

HYPOTHESIS TESTS:
  OneSampleTTest(data, μ0)
  TwoSampleTTest(g1, g2)
  PairedTTest(before, after)
  OneWayANOVA(groups...)
  ChisqTest(obs)
  ExactOneSampleKSTest(data, dist)
  MannWhitneyUTest(g1, g2)
  KruskalWallisTest(groups...)
  pvalue(test), confint(test)

REGRESSION (GLM):
  lm(@formula(y ~ x), df)
  glm(@formula(y ~ x), df, Binomial(), LogitLink())
  coef(model), confint(model), pvalue(model)
  r2(model), residuals(model), fitted(model)

TIME SERIES:
  rollmean(ts, k), rollstd(ts, k)
  autocor(ts, lag), acf(ts, lags)
```