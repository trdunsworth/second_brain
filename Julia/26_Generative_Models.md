# 26. Generative Models for Synthetic Data

> **Goal:** Master generative models for synthetic data generation — VAEs, GANs, normalizing flows, and diffusion models in Julia.
> **Prerequisite:** [17_Deep_Learning.md](17_Deep_Learning.md)
> **Time:** 4-5 hours.

---

## 1. Variational Autoencoders (VAEs)

### VAE Architecture
```julia
using Flux, Flux.Losses

# Encoder
encoder = Chain(
    Dense(784, 128, relu),
    Dense(128, 64),
    Dense(128, 32)  # mu and log_var concatenated
)

# Decoder
decoder = Chain(
    Dense(16, 128, relu),
    Dense(128, 784, sigmoid)
)

# Reparameterization trick
function reparameterize(mu, log_var)
    std = exp.(0.5 .* log_var)
    eps = randn(size(std))
    return mu .+ std .* eps
end

# VAE forward pass
function vae_forward(x, encoder, decoder)
    h = encoder(x)
    mu = h[1:16]
    log_var = h[17:32]
    z = reparameterize(mu, log_var)
    x_reconstructed = decoder(z)
    return x_reconstructed, mu, log_var
end

# VAE loss
function vae_loss(x, x_reconstructed, mu, log_var)
    recon_loss = mse(x_reconstructed, x)
    kl_loss = -0.5 * sum(1 .+ log_var .- mu.^2 .- exp.(log_var))
    return recon_loss + 0.001 * kl_loss
end

# Training
opt = ADAM()
for epoch in 1:100
    for (x_batch,) in DataLoader((X_train,), batchsize=32, shuffle=true)
        grads = gradient(() -> vae_loss(x_batch, vae_forward(x_batch, encoder, decoder)...), 
                          params(encoder, decoder))
        update!(opt, params(encoder, decoder), grads)
    end
end

# Generate synthetic data
z = randn(16, 32)  # 16 samples, 32-dim latent
x_generated = decoder(z)
```

---

## 2. Generative Adversarial Networks (GANs)

### Basic GAN
```julia
using Flux

# Generator
generator = Chain(
    Dense(100, 256, relu),
    Dense(256, 512, relu),
    Dense(512, 784, sigmoid)
)

# Discriminator
discriminator = Chain(
    Dense(784, 512, relu),
    Dense(512, 256, relu),
    Dense(256, 1, sigmoid)
)

# Losses
function generator_loss(fake_output)
    return -mean(log.(fake_output .+ 1e-8))
end

function discriminator_loss(real_output, fake_output)
    real_loss = -mean(log.(real_output .+ 1e-8))
    fake_loss = -mean(log.(1 .- fake_output .+ 1e-8))
    return real_loss + fake_loss
end

# Training loop
opt_g = ADAM()
opt_d = ADAM()

for epoch in 1:100
    for (x_batch,) in DataLoader((X_train,), batchsize=32, shuffle=true)
        batch_size = size(x_batch, 2)
        
        # Train discriminator
        z = randn(100, batch_size)
        fake_images = generator(z)
        
        real_output = discriminator(x_batch)
        fake_output = discriminator(fake_images)
        
        d_loss = discriminator_loss(real_output, fake_output)
        grads_d = gradient(() -> discriminator_loss(real_output, fake_output), params(discriminator))
        update!(opt_d, params(discriminator), grads_d)
        
        # Train generator
        z = randn(100, batch_size)
        fake_output = discriminator(generator(z))
        g_loss = generator_loss(fake_output)
        grads_g = gradient(() -> generator_loss(discriminator(generator(z))), params(generator))
        update!(opt_g, params(generator), grads_g)
    end
end

# Generate synthetic data
z = randn(100, 32)
synthetic_data = generator(z)
```

---

## 3. Normalizing Flows

### Simple Normalizing Flow
```julia
using Flux, Distributions

# Invertible transformation
function affine_coupling(x, scale, translate)
    d = length(x) ÷ 2
    x1, x2 = x[1:d], x[d+1:end]
    s = scale(x1)
    t = translate(x1)
    y2 = x2 .* exp.(s) .+ t
    return [x1; y2]
end

# Inverse
function inverse_affine_coupling(y, scale, translate)
    d = length(y) ÷ 2
    y1, y2 = y[1:d], y[d+1:end]
    s = scale(y1)
    t = translate(y1)
    x2 = (y2 .- t) ./ exp.(s)
    return [y1; x2]
end

# Log-determinant Jacobian
function log_det_jacobian(scale, x)
    d = length(x) ÷ 2
    s = scale(x[1:d])
    return sum(s)
end

# Full flow (multiple coupling layers)
function flow_forward(x, scales, translates)
    z = x
    log_det = 0.0
    for (s, t) in zip(scales, translates)
        z, s_val = affine_coupling_forward(z, s, t)
        log_det += log_det_jacobian(s, z)
    end
    return z, log_det
end
```

---

## 5. Synthetic Data Generation Pipeline

### Complete Pipeline
```julia
using Flux, DataFrames, Distributions

# Train VAE
function train_vae(X_train, epochs=100)
    encoder = Chain(Dense(size(X, 1), 128, relu), Dense(128, 64), Dense(128, 32))
    decoder = Chain(Dense(16, 128, relu), Dense(128, size(X, 1), sigmoid))
    
    opt = ADAM()
    
    for epoch in 1:epochs
        for (x_batch,) in DataLoader((X_train,), batchsize=32, shuffle=true)
            grads = gradient(() -> begin
                x_recon, mu, log_var = vae_forward(x_batch, encoder, decoder)
                vae_loss(x_batch, x_recon, mu, log_var)
            end, params(encoder, decoder))
            update!(opt, params(encoder, decoder), grads)
        end
    end
    
    return encoder, decoder
end

# Generate synthetic data
function generate_synthetic(decoder, n_samples, latent_dim=16)
    z = randn(latent_dim, n_samples)
    synthetic = decoder(z)
    return synthetic
end

# Usage
encoder, decoder = train_vae(X_train)
synthetic_data = generate_synthetic(decoder, 1000)
```

---

## 5. Practice Exercises

### Exercise 1: VAE for Tabular Data
```julia
# 1. Load tabular dataset
# 2. Train VAE on tabular data
# 3. Generate synthetic samples
# 4. Compare distributions (real vs synthetic)
```

### Exercise 2: GAN for Images
```julia
# 1. Load image dataset (MNIST or similar)
# 2. Train GAN
# 3. Generate synthetic images
# 4. Visualize generated images
```

### Exercise 3: Synthetic Data Quality
```julia
# 1. Generate synthetic data using VAE
# 2. Compute statistical distances (KS test, Wasserstein)
# 3. Compare distributions
# 4. Tune model for better fidelity
```

---

## Quick Reference Card

```
VAE:
  encoder = Chain(Dense(784, 128, relu), Dense(128, 64), Dense(128, 32))
  decoder = Chain(Dense(16, 128, relu), Dense(128, 784, sigmoid))
  z = reparameterize(mu, log_var) = mu + exp(0.5*log_var) .* randn(size(mu))
  vae_loss = recon_loss + kl_loss

GAN:
  generator = Chain(Dense(100, 256, relu), Dense(256, 512, relu), Dense(512, 784, sigmoid))
  discriminator = Chain(Dense(784, 512, relu), Dense(512, 256, relu), Dense(256, 1, sigmoid))
  g_loss = -mean(log.(fake_output .+ 1e-8))
  d_loss = -mean(log.(real_output .+ 1e-8)) - mean(log.(1 .- fake_output .+ 1e-8))

GENERATION:
  z = randn(latent_dim, n_samples)
  synthetic = decoder(z)
  synthetic = generator(z)
```