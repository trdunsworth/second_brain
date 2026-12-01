# 16. Tabular Machine Learning

> **Goal:** Master tabular ML workflows in Julia — feature engineering, model comparison, ensembling, and production deployment.
> **Prerequisite:** [14_MLJ.md](14_MLJ.md)
> **Time:** 3-4 hours.

---

## 1. Tabular ML Workflow

### Complete Pipeline Example
```julia
using MLJ, MLJModels, DataFrames, Statistics

# Load data
df = CSV.read("data.csv", DataFrame)

# Preprocess
# 1. Handle missing values
df = dropmissing(df)

# 2. Encode categorical features
df.color = categorical(df.color)
df.size = categorical(df.size)

# 3. Split features and target
X = select(df, Not(:target))
y = df.target

# 4. Train/test split
train, test = partition(eachindex(y), 0.7, shuffle = true, rng = 42)

# 5. Define model
model = RandomForestRegressor()

# 6. Create machine
mach = machine(model, X, y)

# 7. Fit
fit!(mach, rows = train)

# 8. Predict
y_pred = predict(mach, rows = test)

# 9. Evaluate
rms(y_pred, y[test])
mae(y_pred, y[test])
r2(y_pred, y[test])
```

---

## 2. Feature Engineering

### Feature Selection
```julia
using MLJ, Statistics

# Correlation-based feature selection
cor_matrix = cor(Matrix(X))

# Remove highly correlated features (> 0.9)
function remove_correlated(df, threshold = 0.9)
    cor_matrix = cor(Matrix(df))
    to_remove = Set{Symbol}()
    cols = names(df)
    for i in 1:length(cols)
        for j in (i+1):length(cols)
            if abs(cor_matrix[i, j]) > threshold
                push!(to_remove, cols[j])
            end
        end
    end
    return select(df, Not(to_remove))
end

X_selected = remove_correlated(X)
```

### Feature Importance
```julia
# Tree-based feature importance
model = RandomForestRegressor()
mach = machine(model, X, y)
fit!(mach, rows = train)

importance = fitted_params(mach).feature_importances
feature_importance_df = DataFrame(
    feature = names(X),
    importance = importance
)
sort!(feature_importance_df, :importance, rev = true)

# Permutation importance
using MLJ
pi = permutation_importance(mach, rows = test, measure = rms)
```

### Feature Engineering Pipeline
```julia
using MLJ

# Create feature engineering pipeline
feature_pipe = @pipeline(
    Standardizer(),
    OneHotEncoder()
)

mach_feature = machine(feature_pipe, X)
fit!(mach_feature)
X_transformed = transform(mach_feature)

# Then model
model = RandomForestRegressor()
mach_model = machine(model, X_transformed, y)
fit!(mach_model, rows = train)
```

---

## 3. Model Comparison

### Compare Multiple Models
```julia
using MLJ, MLJModels

models = [
    LinearRegressor(),
    RidgeRegressor(),
    LassoRegressor(),
    RandomForestRegressor(),
    DecisionTreeRegressor()
]

results = DataFrame(model = String[], rms = Float64[], mae = Float64[], r2 = Float64[])

for model in models
    mach = machine(model, X, y)
    fit!(mach, rows = train)
    y_pred = predict(mach, rows = test)
    
    push!(results, (
        model = string(typeof(model)),
        rms = rms(y_pred, y[test]),
        mae = mae(y_pred, y[test]),
        r2 = r2(y_pred, y[test])
    ))
end

sort!(results, :rms)
```

### Cross-Validated Comparison
```julia
using MLJ

results = DataFrame(model = String[], rms_mean = Float64[], rms_std = Float64[])

for model in models
    ev = evaluate(model, X, y, resampling = CrossValidation(nfolds = 5), measure = rms)
    
    push!(results, (
        model = string(typeof(model)),
        rms_mean = mean(ev.measurement),
        rms_std = std(ev.measurement)
    ))
end

sort!(results, :rms_mean)
```

---

## 4. Model Ensembling

### Voting/Stacking
```julia
using MLJ

# Simple averaging ensemble
models = [
    LinearRegressor(),
    RandomForestRegressor(),
    DecisionTreeRegressor()
]

machines = [machine(m, X, y) for m in models]
fit!.(machines, rows = train)

# Ensemble prediction
y_preds = [predict(m, rows = test) for m in machines]
y_ensemble = mean(hcat(y_preds...), dims = 2)[:]

rms(y_ensemble, y[test])
```

### Stacking with MLJ
```julia
using MLJ

# Level 0 models
level0_models = [
    LinearRegressor(),
    RandomForestRegressor(),
    DecisionTreeRegressor()
]

# Level 1 model (meta-learner)
level1_model = LinearRegressor()

# Create stacking ensemble
stacked = StackedModel(
    models = level0_models,
    metagenerator = level1_model
)

mach = machine(stacked, X, y)
fit!(mach, rows = train)
y_pred = predict(mach, rows = test)
```

---

## 5. Model Interpretation

### Feature Importance
```julia
# Tree-based feature importance
model = RandomForestRegressor()
mach = machine(model, X, y)
fit!(mach, rows = train)

importance = fitted_params(mach).feature_importances
fi_df = DataFrame(
    feature = names(X),
    importance = importance
)
sort!(fi_df, :importance, rev = true)

# Permutation importance (model-agnostic)
using MLJ
pi = permutation_importance(mach, rows = test, measure = rms)
pi_df = DataFrame(
    feature = names(X),
    importance = pi.importance
)
sort!(pi_df, :importance, rev = true)
```

### Partial Dependence
```julia
using MLJ

# Partial dependence plot
pd = partial dependence(mach, :x1, grid = 20)
plot(pd.x, pd.avg)
```

---

## 5. Model Persistence

### Save & Load Models
```julia
using JLD2

# Save model
@save "model.jld2" mach

# Load model
mach_loaded = @load "model.jld2" mach

# Use loaded model
y_pred = predict(mach_loaded, rows = test)
```

---

## 5. Practice Exercises

### Exercise 1: Complete ML Pipeline
```julia
# 1. Load a tabular dataset
# 2. Preprocess (handle missing, encode categorical, scale)
# 3. Train/test split
# 4. Train 3 different models
# 5. Compare performance
# 6. Tune best model
# 7. Save best model
# 8. Load and predict on new data
```

### Exercise 2: Feature Selection
```julia
# 1. Load dataset with many features
# 2. Compute feature importance using RandomForest
# 3. Select top 10 features
# 4. Train model with selected features
# 5. Compare with full feature set
```

### Exercise 3: Ensembling
```julia
# 1. Train 3 different models
# 2. Create simple average ensemble
# 3. Create stacked ensemble
# 4. Compare single models vs ensembles
```

---

## Quick Reference Card

```
MLJ TABULAR ML:
  model = RandomForestRegressor()
  mach = machine(model, X, y)
  fit!(mach, rows = train)
  y_pred = predict(mach, rows = test)
  rms(y_pred, y[test])

FEATURE ENGINEERING:
  df.col = categorical(df.col)
  sc = Standardizer(); mach = machine(sc, X); fit!(mach); X_scaled = transform(mach, X)
  groupby(df, :col) | combine(...)

FEATURE IMPORTANCE:
  fitted_params(mach).feature_importances
  permutation_importance(mach, rows = test, measure = rms)

ENSEMBLING:
  y_preds = [predict(m, rows = test) for m in machines]
  y_ensemble = mean(hcat(y_preds...), dims = 2)[:]

PERSISTENCE:
  @save "model.jld2" mach
  mach = @load "model.jld2" mach
```