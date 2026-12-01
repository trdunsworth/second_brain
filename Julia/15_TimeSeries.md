# 15. Time Series Analysis & Forecasting

> **Goal:** Master time series analysis in Julia using TimeSeries.jl, TimeSeriesMath.jl, and forecasting models.
> **Prerequisite:** [14_MLJ.md](14_MLJ.md)
> **Time:** 3-4 hours.

---

## 1. Time Series Data Structures

### TimeArray
```julia
using TimeSeries, DataFrames, Dates

# Create TimeArray from DataFrame
df = DataFrame(
    date = Date(2023, 1, 1):Day(1):Date(2023, 12, 31),
    value = randn(365)
)

ts = TimeArray(df.date, df.value)
ts = TimeArray(df.date, df.value, :value)  # With column name

# Access
ts[1]              # First observation
ts[end]            # Last observation
ts[Date(2023, 1, 5)]  # Access by date
ts[1:10]           # First 10 observations
ts[Date(2023, 1, 1):Date(2023, 1, 31)]  # Date range

# Properties
timestamps(ts)     # All timestamps
values(ts)         # All values
columndata(ts)     # Column data
length(ts)         # Number of observations
first(ts)          # First timestamp
last(ts)           # Last timestamp
```

### RegularTimeArray
```julia
using TimeSeries

# Regularly spaced time series
rts = RegularTimeArray(daily_value, Date(2023, 1, 1), Day(1))
rts = RegularTimeArray(df.value, df.date, Day(1))

# Access by integer index
rts[1]
rts[1:10]

# Fill missing values
fillna(rts, 0.0)          # Fill with constant
fillna(rts, :mean)        # Fill with mean
fillna(rts, :previous)    # Forward fill
fillna(rts, :next)        # Backward fill
```

---

## 2. Time Series Operations

### Resampling
```julia
using TimeSeries

# Downsample (aggregate)
ts_daily = TimeArray(dates, values)
ts_weekly = aggregate(ts_daily, Dates.Week, mean)  # Weekly average
ts_monthly = aggregate(ts_daily, Dates.Month, mean)  # Monthly average

# Upsample (interpolate)
ts_hourly = aggregate(ts_daily, Dates.Hour(1), previous)  # Forward fill hourly
```

### Rolling Operations
```julia
using TimeSeries, Statistics

# Rolling mean
rollmean(ts, 7)           # 7-day moving average
rollmean(ts, 7, center = true)  # Centered moving average

# Rolling std
rollstd(ts, 7)

# Rolling sum
rollsum(ts, 7)

# Rolling min/max
rollmin(ts, 7)
rollmax(ts, 7)

# Custom rolling function
rollapply(ts, 7, x -> mean(x))
```

### Lag & Difference
```julia
# Lag
lag(ts, 1)              # Lag by 1 period
lag(ts, 7)              # Lag by 7 periods

# Difference
diff(ts)                # First difference
diff(ts, 2)             # Second difference

# Percentage change
pct_change(ts)          # Percentage change from previous
```

---

## 3. Time Series Decomposition

### Seasonal Decomposition
```julia
using TimeSeriesMath

# Decompose into trend, seasonal, residual
ts = TimeArray(dates, values)
decomp = decompose(ts, 7)  # 7-period seasonality

decomp.trend       # Trend component
decomp.seasonal    # Seasonal component
decomp.residual    # Residual component
decomp.seasonally_adjusted  # Seasonally adjusted
```

### STL Decomposition
```julia
using StatsPlots

# STL decomposition (Seasonal-Trend decomposition using LOESS)
stl = stl(ts, 7)  # 7-period seasonality
plot(stl)         # Plot decomposition
```

---

## 4. Forecasting

### Exponential Smoothing
```julia
using ExponentialSmoothing

# Simple exponential smoothing
model = ets(ts, model = "A")  # A = additive
forecast(model, 10)           # 10-step forecast

# Holt's linear trend
model = ets(ts, model = "AA")  # AA = additive trend
forecast(model, 10)

# Holt-Winters (additive seasonality)
model = ets(ts, model = "AAA")  # AAA = additive trend, additive seasonality
forecast(model, 10)
```

### ARIMA
```julia
using TimeSeriesModels

# Auto-ARIMA
model = autoarima(ts)
forecast(model, 10)

# Manual ARIMA(p,d,q)
model = arima(ts, 1, 1, 1)  # ARIMA(1,1,1)
forecast(model, 10)

# SARIMA (seasonal ARIMA)
model = sarima(ts, 1, 1, 1, 1, 1, 1, 7)  # SARIMA(1,1,1)(1,1,1)[7]
forecast(model, 10)
```

### Prophet (via Python)
```julia
using PythonCall

pyimport("prophet")

# Prepare data
df = DataFrame(
    ds = Date(2023, 1, 1):Day(1):Date(2023, 12, 31),
    y = randn(365) .+ sin(2π * (1:365) / 365)
)

# Fit Prophet model
m = py"Prophet"()
py"fit"(m, df)

# Make future dataframe
future = py"make_future_dataframe"(m, periods = 30)
forecast = py"predict"(m, future)

# Extract forecast
forecast[end-30:end, [:ds, :yhat, :yhat_lower, :yhat_upper]]
```

---

## 5. Change Point Detection

```julia
using Changepoints

# Detect change points
cp = changepoint(ts)
cp.locations   # Change point locations
cp.values      # Change point values

# Bayesian change point detection
cp = bayes_changepoint(ts)
```

---

## 6. Practice Exercises

### Exercise 1: Time Series Analysis
```julia
# 1. Load a time series dataset
# 2. Plot the time series
# 3. Decompose into trend, seasonal, residual
# 4. Test for stationarity (ADF test)
# 5. Fit ARIMA model
# 6. Forecast future values
```

### Exercise 2: Seasonal Analysis
```julia
# 1. Load monthly data
# 2. Decompose into trend, seasonal, residual
# 3. Plot seasonal component
# 4. Remove seasonality
# 5. Analyze residual for autocorrelation
```

---

## Quick Reference Card

```
TIMESERIES:
  TimeArray(dates, values)           # Create time series
  RegularTimeArray(vals, start, step)# Regular time series
  timestamps(ts), values(ts)         # Access components

AGGREGATION:
  aggregate(ts, Dates.Week, mean)    # Downsample
  rollmean(ts, 7)                    # Moving average
  rollstd(ts, 7)                     # Moving std

LAG/DIFF:
  lag(ts, 1)                         # Lag
  diff(ts)                           # Difference

FORECASTING:
  ets(ts, model = "AAA")             # Exponential smoothing
  autoarima(ts)                      # Auto ARIMA
  arima(ts, p, d, q)                 # Manual ARIMA
  sarima(ts, p, d, q, P, D, Q, s)    # Seasonal ARIMA
  forecast(model, n)                 # Forecast n steps
```