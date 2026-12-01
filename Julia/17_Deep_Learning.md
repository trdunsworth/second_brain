# 17. Deep Learning with Flux.jl

> **Goal:** Master deep learning in Julia using Flux.jl/Lux.jl — neural networks, CNNs, RNNs, and transformers.
> **Prerequisite:** [14_MLJ.md](14_MLJ.md)
> **Time:** 3-4 hours.

---

## 1. Flux.jl Basics

Flux.jl is Julia's primary deep learning framework, similar to PyTorch in philosophy (dynamic computation graphs, eager execution).

### Installation
```julia
using Pkg
Pkg.add(["Flux", "MLDataUtils", "Statistics"])
```

### Basic Neural Network
```julia
using Flux

# Define model
model = Chain(
    Dense(10, 5, relu),
    Dense(5, 1)
)

# Loss function
loss(x, y) = mse(model(x), y)

# Optimizer
opt = ADAM()

# Training data
X = rand(10, 100)  # 10 features, 100 samples
y = rand(1, 100)   # 1 output, 100 samples

# Training loop
for epoch in 1:100
    grads = gradient(() -> loss(X, y), params(model))
    update!(opt, params(model), grads)
end

# Predict
y_pred = model(X)
```

---

## 2. Data Handling

### Data Loaders
```julia
using MLDataUtils

# Create batches
batch_size = 32
n = 1000

# Shuffle and batch
for batch in eachobs((X, y), batch_size)
    x_batch, y_batch = batch
    # Training step
end

# Or use Flux's DataLoader
using Flux: DataLoader

loader = DataLoader((X, y), batchsize = 32, shuffle = true)

for (x_batch, y_batch) in loader
    grads = gradient(() -> loss(x_batch, y_batch), params(model))
    update!(opt, params(model), grads)
end
```

### Train/Test Split
```julia
using MLDataUtils

n = size(X, 2)
idx = shuffle(1:n)
train_idx = idx[1:Int(0.7n)]
test_idx = idx[Int(0.7n)+1:end]

X_train, y_train = X[:, train_idx], y[:, train_idx]
X_test, y_test = X[:, test_idx], y[:, test_idx]
```

---

## 3. Model Architectures

### Multi-Layer Perceptron (MLP)
```julia
model = Chain(
    Dense(10, 32, relu),
    Dense(32, 32, relu),
    Dense(32, 1)
)
```

### Convolutional Neural Network (CNN)
```julia
using Flux

model = Chain(
    Conv((3, 3), 1 => 16, pad = (1, 1), relu),
    MaxPool((2, 2)),
    Conv((3, 3), 16 => 32, pad = (1, 1), relu),
    MaxPool((2, 2)),
    x -> reshape(x, :, size(x, 4)),
    Dense(32 * 7 * 7, 128, relu),
    Dense(128, 10),
    softmax
)

# For MNIST-like data (28x28 grayscale images)
X = rand(28, 28, 1, 1000)  # H, W, C, N
y = onehotbatch(rand(0:9, 1000), 0:9)
```

### Recurrent Neural Network (RNN/LSTM)
```julia
model = Chain(
    LSTM(10, 32),
    Dense(32, 1)
)

# For sequence data
X_seq = rand(10, 5, 100)  # features, sequence_length, samples
y_seq = rand(1, 100)

y_pred = model(X_seq)
```

---

## 4. Training Loop

### Basic Training Loop
```julia
using Flux, Statistics

# Setup
model = Chain(Dense(10, 32, relu), Dense(32, 1))
opt = ADAM()
loss(x, y) = mse(model(x), y)

# Training data
X_train = rand(10, 1000)
y_train = rand(1, 1000)

# Training loop
for epoch in 1:100
    total_loss = 0
    n_batches = 0
    
    for (x_batch, y_batch) in DataLoader((X_train, y_train), batchsize = 32, shuffle = true)
        grads = gradient(() -> loss(x_batch, y_batch), params(model))
        update!(opt, params(model), grads)
        total_loss += loss(x_batch, y_batch)
        n_batches += 1
    end
    
    println("Epoch $epoch: Loss = $(total_loss / n_batches)")
end
```

### With Validation
```julia
best_loss = Inf
best_model = nothing

for epoch in 1:100
    # Training
    for (x_batch, y_batch) in DataLoader((X_train, y_train), batchsize = 32, shuffle = true)
        grads = gradient(() -> loss(x_batch, y_batch), params(model))
        update!(opt, params(model), grads)
    end
    
    # Validation
    val_loss = loss(X_test, y_test)
    
    if val_loss < best_loss
        best_loss = val_loss
        best_model = deepcopy(model)
    end
    
    println("Epoch $epoch: Train Loss = $(loss(X_train, y_train)), Val Loss = $val_loss")
end
```

---

## 5. Lux.jl (Modern Alternative)

Lux.jl is a newer deep learning library in Julia with a more functional approach.

```julia
using Lux

# Define model
model = Chain(
    Dense(10, 32, relu),
    Dense(32, 1)
)

# Initialize parameters
model, st = Lux.setup(Random.default_rng(), model)

# Forward pass
y_pred, st = model(X, st)

# Loss and gradients
loss(x, y, model, st) = mse(model(x, st)[1], y)
grads = gradient(() -> loss(X_train, y_train, model, st), Lux.params(model))

# Update
opt = ADAM()
opt_state = Lux.setup(opt, model)
model, opt_state = Lux.apply!(opt, model, grads, opt_state)
```

---

## 5. Practice Exercises

### Exercise 1: Simple Regression
```julia
# 1. Generate synthetic regression data
# 2. Build MLP with 2 hidden layers
# 3. Train with MSE loss
# 4. Plot predictions vs actual
```

### Exercise 2: Image Classification
```julia
# 1. Load MNIST or similar dataset
# 2. Build CNN with 2 conv layers + dense
# 3. Train with cross-entropy loss
# 4. Evaluate accuracy
```

### Exercise 3: Time Series Forecasting
```julia
# 1. Generate time series data
# 2. Build LSTM model
# 3. Train to predict next value
# 4. Plot predictions
```

---

## Quick Reference Card

```
FLUX MODEL:
  model = Chain(
    Dense(10, 32, relu),
    Dense(32, 1)
  )
  y_pred = model(x)
  params(model)  # Get parameters

LOSS:
  mse(y_pred, y_true)
  crossentropy(y_pred, y_true)
  l1(y_pred, y_true)
  loss(x, y) = mse(model(x), y)

OPTIMIZER:
  opt = ADAM()
  opt = Descent(0.01)
  opt = Momentum()
  grads = gradient(() -> loss(x, y), params(model))
  update!(opt, params(model), grads)

TRAINING:
  for (x_batch, y_batch) in DataLoader((X, y), batchsize=32, shuffle=true)
    grads = gradient(() -> loss(x_batch, y_batch), params(model))
    update!(opt, params(model), grads)
  end

LUX:
  model, st = Lux.setup(rng, model)
  y_pred, st = model(x, st)
  grads = gradient(() -> loss(x, y, model, st), Lux.params(model))
  model, opt_state = Lux.apply!(opt, model, grads, opt_state)
```