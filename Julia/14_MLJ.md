# 14. Machine Learning with MLJ.jl

> **Goal:** Master machine learning in Julia using MLJ.jl — the unified interface for ML models.
> **Prerequisite:** [13_Statistics.md](13_Statistics.md)
> **Time:** 3-4 hours.

---

## 1. MLJ Architecture

MLJ.jl provides a unified interface for machine learning models, similar to scikit-learn but more flexible.

### Core Concepts
| Concept | Description |
|---------|-------------|
| **Model** | Type that defines an algorithm (e.g., `DecisionTreeRegressor`) |
| **Model Instance** | Instantiated model with hyperparameters |
| **Machine** | Bound model + data + fit result |
| **Fit!** | Train the model |
| **Predict** | Make predictions |

---

## 2. Installation & Setup

```julia
using Pkg
Pkg.add(["MLJ", "MLJModels", "DataFrames", "Statistics"])

using MLJ
using MLJModels
using DataFrames
```

### Common Model Imports
```julia
# Linear models
using MLJModels: LinearRegressor, RidgeRegressor, LassoRegressor, LogisticRegressor

# Tree-based
using MLJModels: DecisionTreeRegressor, DecisionTreeClassifier, RandomForestRegressor

# SVM
using MLJModels: SVMRegressor, SVMClassifier

# KNN
using MLJModels: KNNRegressor, KNNClassifier

# Neural networks
using MLJModels: NeuralNetworkRegressor

# Clustering
using MLJModels: KMeans
```

---

## 3. Supervised Learning

### Regression Example
```julia
using MLJ, MLJModels, DataFrames

# Load data
df = DataFrame(
    x1 = rand(100),
    x2 = rand(100),
    y = [2.0 * x[1] + 3.0 * x[2] + randn() for x in zip(rand(100), rand(100))]
)

# Split data
train, test = partition(eachindex(df.y), 0.7, shuffle = true)

# Define model
model = LinearRegressor()

# Create machine
mach = machine(model, df, :y)

# Fit
fit!(mach, rows = train)

# Predict
y_pred = predict(mach, rows = test)

# Evaluate
rms = rms(y_pred, df.y[test])
mae = mae(y_pred, df.y[test])
r2 = r2(y_pred, df.y[test])

println("RMSE: $rms, MAE: $mae, R²: $r2")
```

### Classification Example
```julia
using MLJ, MLJModels, DataFrames

# Create classification data
df = DataFrame(
    x1 = rand(100),
    x2 = rand(100),
    y = [x[1] + x[2] > 1 ? "A" : "B" for x in zip(rand(100), rand(100))]
)

# Encode target
df.y = categorical(df.y)

# Split
train, test = partition(eachindex(df.y), 0.7, shuffle = true)

# Define model
model = LogisticRegressor()

# Fit
mach = machine(model, df, :y)
fit!(mach, rows = train)

# Predict classes
y_pred = predict(mach, rows = test)
y_pred_mode = mode.(y_pred)  # Get most probable class

# Evaluate
accuracy = mean(y_pred_mode .== df.y[test])
println("Accuracy: $accuracy")

# Confusion matrix
using MLJ
cm = confusion_matrix(df.y[test], y_pred_mode)
println(cm)
```

---

## 4. Model Tuning & Hyperparameter Optimization

### Grid Search
```julia
using MLJ, MLJModels

# Define model with tunable parameters
model = DecisionTreeRegressor(max_depth = 1, min_samples_leaf = 1)

# Define parameter range
r = range(model, :max_depth, lower = 1, upper = 10)

# Define tuning method
tm = GridSearch()

# Define evaluation method
ev = CrossValidation(nfolds = 5)

# Create tuning strategy
strategy = TunedModel(
    model = model,
    resampling = ev,
    tuning = tm,
    ranges = [r],
    measure = rms
)

# Fit
mach = machine(strategy, df, :y)
fit!(mach, rows = train)

# Best parameters
fitted_params(mach.best_model)
```

### Random Search
```julia
tm = RandomSearch()

strategy = TunedModel(
    model = model,
    resampling = ev,
    tuning = tm,
    ranges = [r],
    measure = rms,
    n_iter = 50  # Number of random iterations
)
```

---

## 5. Model Evaluation

### Regression Metrics
```julia
using MLJ

y_true = [1.0, 2.0, 3.0, 4.0, 5.0]
y_pred = [1.1, 2.1, 2.9, 4.2, 5.1]

rms(y_pred, y_true)          # Root mean squared error
mae(y_pred, y_true)          # Mean absolute error
r2(y_pred, y_true)           # R-squared
mape(y_pred, y_true)         # Mean absolute percentage error
```

### Classification Metrics
```julia
y_true = categorical(["A", "B", "A", "B", "A"])
y_pred = categorical(["A", "B", "B", "B", "A"])

accuracy(y_pred, y_true)
f1(y_pred, y_true)
precision(y_pred, y_true)
recall(y_pred, y_true)

# Confusion matrix
cm = confusion_matrix(y_true, y_pred)

# ROC curve (binary)
auc(y_pred_prob, y_true)
```

### Cross-Validation
```julia
using MLJ

# Simple CV
cv = CrossValidation(nfolds = 5)
ev = evaluate(model, df, :y, resampling = cv, measure = rms)

# With tuning
ev = evaluate(strategy, df, :y, resampling = cv, measure = rms)
```

---

## 5. Feature Engineering

### One-Hot Encoding
```julia
using MLJ

# One-hot encode categorical features
df = DataFrame(
    color = ["red", "blue", "green", "red", "blue"],
    size = ["S", "M", "L", "M", "S"],
    price = [10.0, 20.0, 30.0, 15.0, 25.0]
)

# Coerce categorical columns
df.color = categorical(df.color)
df.size = categorical(df.size)

# One-hot encode
enc = OneHotEncoder()
mach_enc = machine(enc, df)
fit!(mach_enc)
encoded = transform(mach_enc, df)
```

### Feature Selection
```julia
using MLJ

# Correlation-based selection
using Statistics
cor_matrix = cor(Matrix(df[:, [:x1, :x2, :x3]]))

# Remove highly correlated features
# Manual selection based on domain knowledge
```

### Feature Scaling
```julia
using MLJ

# Standard scaling
sc = Standardizer()
mach_sc = machine(sc, df)
fit!(mach_sc)
scaled = transform(mach_sc, df)

# Min-max scaling
mm = MinMaxScaler()
mach_mm = machine(mm, df)
fit!(mach_mm)
scaled = transform(mach_mm, df)
```

---

## 5. Pipelines

### Pipeline Construction
```julia
using MLJ

# Create pipeline
pipe = @pipeline(
    Standardizer(),
    LinearRegressor()
)

# Fit pipeline
mach = machine(pipe, df, :y)
fit!(mach, rows = train)

# Predict
y_pred = predict(mach, rows = test)

# Evaluate
rms(y_pred, df.y[test])
```

### Pipeline with Tuning
```julia
# Pipeline with tuned model
model = @pipeline(
    Standardizer(),
    DecisionTreeRegressor(max_depth = 1, min_samples_leaf = 1)
)

r = range(model, :(model_2.max_depth), lower = 1, upper = 10)

strategy = TunedModel(
    model = model,
    resampling = CrossValidation(nfolds = 5),
    tuning = GridSearch(),
    ranges = [r],
    measure = rms
)

mach = machine(strategy, df, :y)
fit!(mach, rows = train)
```

---

## 5. Practice Exercises

### Exercise 1: Classification Pipeline
```julia
# 1. Load a classification dataset
# 2. Preprocess (encode categorical, scale numeric)
# 3. Train/test split
# 4. Train multiple models (LogisticRegression, DecisionTree, RandomForest)
# 5. Compare accuracy
# 6. Tune best model
```

### Exercise 2: Regression Pipeline
```julia
# 1. Load a regression dataset
# 2. Preprocess
# 3. Train LinearRegressor, RandomForestRegressor
# 4. Compare RMSE/R²
# 5. Tune best model with GridSearch
```

### Exercise 3: Cross-Validation
```julia
# 1. Implement k-fold cross-validation manually
# 2. Compare with MLJ's CrossValidation
# 3. Evaluate stability of performance metrics
```

---

## Quick Reference Card

```
MLJ WORKFLOW:
  model = LinearRegressor()           # Define model
  mach = machine(model, X, y)         # Create machine
  fit!(mach, rows = train)            # Train
  y_pred = predict(mach, rows = test) # Predict
  rms(y_pred, y_true)                 # Evaluate

MODEL TYPES:
  LinearRegressor, RidgeRegressor, LassoRegressor
  DecisionTreeRegressor, RandomForestRegressor
  LogisticRegressor, DecisionTreeClassifier, RandomForestClassifier
  SVMRegressor, SVMClassifier
  KNNRegressor, KNNClassifier

TUNING:
  r = range(model, :param, lower = a, upper = b)
  tm = GridSearch() or RandomSearch()
  strategy = TunedModel(model, resampling, tuning, ranges, measure)
  mach = machine(strategy, X, y)
  fitted_params(mach.best_model)

CROSS-VALIDATION:
  ev = CrossValidation(nfolds = 5)
  ev = evaluate(model, X, y, resampling = ev, measure = rms)

PIPELINES:
  pipe = @pipeline(Standardizer(), LinearRegressor())
  mach = machine(pipe, X, y)
  fit!(mach, rows = train)
  y_pred = predict(mach, rows = test)

ENUMERATION:
  df.col = categorical(df.col)  # Make categorical
  y_pred_mode = mode.(y_pred)   # Get class from probabilities
```