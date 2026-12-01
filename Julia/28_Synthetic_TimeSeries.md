# 28. Synthetic Time Series Generation

> **Goal:** Generate synthetic time series data with realistic temporal patterns, seasonality, trends, and autocorrelation using Julia.
> **Prerequisite:** [15_TimeSeries.md](15_TimeSeries.md), [26_Generative_Models.md](26_Generative_Models.md)
> **Time:** 3-4 hours.

---

## 1. Synthetic Time Series Components

### Components of Time Series
A time series can be decomposed into:
- **Trend**: Long-term direction
- **Seasonality**: Regular periodic patterns
- **Cyclical**: Longer-term oscillations
- **Noise/Residual**: Random variation

### Model: Y(t) = Trend(t) + Seasonal(t) + Cyclical(t) + Noise(t)

---

## 2. Trend Generation

### Linear Trend
```julia
function linear_trend(n::Int, slope::Float64, intercept::Float64)
    return intercept .+ slope .* (1:n)
end

# Usage
trend = linear_trend(365, 0.1, 100.0)  # Increasing by 0.1 per day
```

### Exponential Trend
```julia
function exponential_trend(n::Int, growth_rate::Float64, initial::Float64)
    return initial .* exp.(growth_rate .* (1:n))
end

# Usage
trend = exponential_trend(365, 0.001, 100.0)  # 0.1% daily growth
```

### Polynomial Trend
```julia
function polynomial_trend(n::Int, coefficients::Vector{Float64})
    t = 1:n
    result = zeros(n)
    for (power, coef) in enumerate(coefficients)
        result .+= coef .* t.^(power - 1)
    end
    return result
end

# Usage: quadratic trend
trend = polynomial_trend(365, [100.0, 0.1, -0.001])  # 100 + 0.1t - 0.001t²
```

---

## 3. Seasonality

### Seasonal Patterns
```julia
function daily_seasonality(n::Int, amplitude::Float64, phase::Float64=0.0)
    return amplitude .* sin.(2π * (1:n) ./ 24 .+ phase)
end

function weekly_seasonality(n::Int, amplitude::Float64, phase::Float64=0.0)
    return amplitude .* sin.(2π * (1:n) ./ 168 .+ phase)  # 168 hours/week
end

function monthly_seasonality(n::Int, amplitude::Float64, phase::Float64=0.0)
    return amplitude .* sin.(2π * (1:n) ./ (30 * 24) .+ phase)  # Approximate monthly
end

function yearly_seasonality(n::Int, amplitude::Float64, phase::Float64=0.0)
    return amplitude .* sin.(2π * (1:n) ./ (365 * 24) .+ phase)  # Approximate yearly
end

# Usage
daily = daily_seasonality(720, 5.0)  # 30 days of hourly data
weekly = weekly_seasonality(720, 3.0)
monthly = monthly_seasonality(720, 2.0)
yearly = yearly_seasonality(720, 1.0)

seasonal = daily .+ weekly .+ monthly .+ yearly
```

---

## 4. Autocorrelation (ARMA Models)

### AR(1) Process: X_t = c + φ*X_{t-1} + ε_t
```julia
function ar1(n::Int, phi::Float64, sigma::Float64, initial::Float64=0.0)
    x = zeros(n)
    x[1] = initial
    for t in 2:n
        x[t] = phi * x[t-1] + randn() * sigma
    end
    return x
end

# Usage
ar1_series = ar1(1000, 0.8, 1.0)  # Strong autocorrelation
```

### ARMA(p,q) Process
```julia
function arma(p::Int, q::Int, n::Int, ar_coefs::Vector{Float64}, ma_coefs::Vector{Float64}, sigma::Float64)
    x = zeros(n)
    e = randn(n) .* sigma  # Error terms
    
    for t in max(p, q)+1:n
        x[t] = sum(ar_coefs[k] * x[t-k] for k in 1:p)
        x[t] += sum(ma_coefs[k] * e[t-k] for k in 1:q)
        x[t] += e[t]
    end
    
    return x
end

# Usage: ARMA(2,1)
arma_series = arma(2, 1, 1000, [0.5, -0.3], [0.4], 1.0)
```

### Seasonal ARIMA (Simplified)
```julia
function seasonal_arima(n::Int, phi::Float64, Phi::Float64, sigma::Float64, seasonal_period::Int)
    x = zeros(n)
    
    for t in 2:n
        # AR(1) component
        x[t] = phi * x[t-1]
        
        # Seasonal AR component
        if t > seasonal_period
            x[t] += Phi * x[t-seasonal_period]
        end
        
        # Add noise
        x[t] += randn() * sigma
    end
    
    return x
end

# Usage: Weekly seasonality in hourly data (168 hours)
sarima_series = seasonal_arima(5000, 0.5, 0.3, 1.0, 168)
```

---

## 5. Complete Synthetic Time Series

```julia
function generate_synthetic_timeseries(
    n::Int;
    trend_slope::Float64=0.01,
    trend_intercept::Float64=100.0,
    daily_amplitude::Float64=5.0,
    weekly_amplitude::Float64=3.0,
    yearly_amplitude::Float64=2.0,
    ar1_phi::Float64=0.8,
    noise_sigma::Float64=1.0,
    start_date::Date=Date(2023, 1, 1),
    freq::Hour=Hour(1)
)
    # Generate components
    trend = linear_trend(n, trend_slope, trend_intercept)
    daily = daily_seasonality(n, daily_amplitude)
    weekly = weekly_seasonality(n, weekly_amplitude)
    yearly = yearly_seasonality(n, yearly_amplitude)
    ar1_series = ar1(n, ar1_phi, noise_sigma)
    
    # Combine
    values = trend .+ daily .+ weekly .+ yearly .+ ar1_series
    
    # Create timestamps
    timestamps = start_date:Hour(1):Date(2023, 1, 1) + Hour(n-1)
    
    # Create DataFrame
    df = DataFrame(
        timestamp = timestamps,
        value = values
    )
    
    return df
end

# Usage
df = generate_synthetic_timeseries(5000)  # ~208 days of hourly data
```

---

## 5. Seasonal Decomposition of Synthetic Data

```julia
using TimeSeries

# Decompose synthetic time series
ts = TimeArray(df.timestamp, df.value)
decomp = decompose(ts, 24)  # 24-hour seasonality

trend = decomp.trend
seasonal = decomp.seasonal
residual = decomp.residual

# Reconstruct
reconstructed = decomp.trend .+ decomp.seasonal .+ decomp.residual
```

---

## 6. Multivariate Time Series

```julia
function generate_multivariate_timeseries(
    n::Int,
    n_series::Int,
    correlations::Matrix{Float64}
)
    # Generate correlated noise
    L = chol(correlations)
    z = randn(n_series, n)
    correlated_noise = L * z
    
    # Generate individual series
    df = DataFrame(timestamp = Date(2023, 1, 1):Hour(1):Date(2023, 1, 1) + Hour(n-1))
    
    for i in 1:n_series
        trend = linear_trend(n, 0.01 * i, 100.0 * i)
        seasonal = daily_seasonality(n, 5.0 * i)
        noise = correlated_noise[i, :]
        
        df[!, Symbol("series_$i")] = trend .+ seasonal .+ noise
    end
    
    return df
end

# Usage
correlations = [1.0 0.5 0.3; 0.5 1.0 0.2; 0.3 0.2 1.0]
df_multi = generate_multivariate_timeseries(1000, 3, correlations)
```

---

## 5. Practice Exercises

### Exercise 1: Basic Time Series
```julia
# 1. Generate synthetic time series with trend + seasonality + noise
# 2. Plot the time series
# 3. Decompose into components
# 4. Verify component recovery
```

### Exercise 2: ARMA Simulation
```julia
# 1. Generate AR(1) series with different phi values
# 2. Plot autocorrelation function
# 3. Verify theoretical autocorrelation
```

### Exercise 3: Multivariate Generation
```julia
# 1. Generate correlated time series
# 2. Verify correlation structure
# 3. Apply seasonal decomposition
```

---

## Quick Reference Card

```
TREND:
  linear_trend(n, slope, intercept)
  exponential_trend(n, rate, initial)
  polynomial_trend(n, coefficients)

SEASONALITY:
  daily_seasonality(n, amplitude, phase)
  weekly_seasonality(n, amplitude, phase)
  monthly_seasonality(n, amplitude, phase)
  yearly_seasonality(n, amplitude, phase)

AUTOCORELATION:
  ar1(n, phi, sigma, initial)
  arma(p, q, n, ar_coefs, ma_coefs, sigma)
  seasonal_arima(n, phi, Phi, sigma, seasonal_period)

COMPOSITE:
  generate_synthetic_timeseries(n; ...)
  generate_multivariate_timeseries(n, n_series, correlations)

DECOMPOSITION:
  decomp = decompose(ts, period)
  decomp.trend, decomp.seasonal, decomp.residual
```