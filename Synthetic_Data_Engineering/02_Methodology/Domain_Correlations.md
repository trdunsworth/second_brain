# Domain Correlations — Attributes That Move Together

> **Version**: 0.1  
> **Status**: Draft  
> **Updated**: 2026-12-26  
> **Folder**: `02_Methodology/`  
> **Best for**: Generating synthetic data where related attributes correlate (income → credit limit, tier → churn risk, age → product category)

---

## 🎯 What It Is

Faker and NumPy generate independent columns by design (`Faker.md`, `NumPy_Random_Generator.md`). Real business data has **domain correlations**: high-income customers get higher credit limits, premium subscription tiers have higher MRR and lower churn, and older customers buy different product categories than teenagers. This note covers how to generate correlated synthetic attributes using conditional sampling and rule-based post-processing.

---

## 📦 Installation

```bash
uv add Faker polars numpy
# or
pip install Faker polars numpy
```

---

## 🚀 Quick Start — Conditional Generation

Generate a driver attribute first, then derive dependent attributes from it.

```python
from faker import Faker
import polars as pl
import numpy as np

fake = Faker("en_US")
Faker.seed(42)
np.random.seed(42)

N = 5_000

# ---- Driver attribute: annual income ----
income = np.random.lognormal(mean=10.8, sigma=0.5, size=N)   # ~$45k–$120k typical
income = np.clip(income, 20_000, 500_000)

# ---- Correlated attribute: credit limit (20–40% of income, more for higher income) ----
credit_limit_ratio = np.clip(0.15 + 0.10 * np.log(income / 40_000), 0.10, 0.45)
credit_limit = income * credit_limit_ratio * np.random.uniform(0.8, 1.2, N)

# ---- Correlated attribute: avg order value (positively tied to income) ----
aov = np.exp(np.log(income) * 0.3 + np.random.normal(3.5, 0.4, N))
aov = np.clip(aov, 10, 5000)

df = pl.DataFrame({
    "customer_id": [f"CUST-{i:06d}" for i in range(1, N + 1)],
    "annual_income": np.round(income, 0),
    "credit_limit": np.round(credit_limit, 2),
    "avg_order_value": np.round(aov, 2),
})

print(df.head(5))
print(df.select([
    pl.col("annual_income").corr(pl.col("credit_limit")).alias("income_vs_limit"),
    pl.col("annual_income").corr(pl.col("avg_order_value")).alias("income_vs_aov"),
]))
```

---

## 🧩 Correlation Patterns

### 1. Conditional distributions (driver → dependent)

Sample the independent variable first, then condition the dependent variable:

| Driver | Dependent | Real-world logic |
|--------|-----------|------------------|
| `customer_tier` | `mrr_usd`, `churn_risk` | Premium tier → higher MRR, lower churn |
| `age` | `product_category` | Younger → electronics; older → home goods |
| `income` | `credit_limit`, `car_value` | Higher income → higher limits |
| `account_age_days` | `support_ticket_count` | Older accounts → fewer tickets (learned the product) |

```python
TIER_CONFIG = {
    "starter":   {"mrr_base": 49,  "churn": [0.7, 0.2, 0.1], "weight": 0.6},
    "growth":    {"mrr_base": 199, "churn": [0.5, 0.3, 0.2], "weight": 0.3},
    "enterprise":{"mrr_base": 999, "churn": [0.9, 0.08, 0.02],"weight": 0.1},
}

tiers = np.random.choice(
    list(TIER_CONFIG),
    size=N,
    p=[TIER_CONFIG[t]["weight"] for t in TIER_CONFIG],
)

mrr = []
churn = []
for tier in tiers:
    cfg = TIER_CONFIG[tier]
    mrr.append(round(np.random.uniform(cfg["mrr_base"] * 0.8, cfg["mrr_base"] * 1.2), 2))
    churn.append(np.random.choice(["low", "medium", "high"], p=cfg["churn"]))

df = pl.DataFrame({
    "customer_id": [f"CUST-{i:06d}" for i in range(1, N + 1)],
    "tier": tiers,
    "mrr_usd": mrr,
    "churn_risk": churn,
})
```

### 2. Multivariate normal for correlated continuous fields

When two or more numeric fields should move together (e.g., height & weight, temperature & energy use):

```python
mean = [0, 0]
cov = [[1.0, 0.8], [0.8, 1.0]]   # strong positive correlation
samples = np.random.multivariate_normal(mean, cov, size=N)

df = pl.DataFrame({
    "feature_a": samples[:, 0],
    "feature_b": samples[:, 1],
})
print(df.select([pl.col("feature_a").corr(pl.col("feature_b"))]))   # ~0.8
```

> See `NumPy_Random_Generator.md` — `multivariate_normal`.

### 3. Rule-based post-processing

Generate independent values, then adjust to satisfy business rules:

```python
# Rule: order_total must equal sum of line items, not an independent draw
line_items = np.random.uniform(5, 200, size=(N, 3))
order_totals = line_items.sum(axis=1)
df = pl.DataFrame({
    "item_1": line_items[:, 0],
    "item_2": line_items[:, 1],
    "item_3": line_items[:, 2],
    "order_total": np.round(order_totals, 2),
})

# Rule: shipping_address == billing_address 70% of the time
same_address = np.random.random(N) < 0.7
```

### 4. Negative correlations

Higher price → lower conversion rate:

```python
price = np.random.uniform(10, 1000, N)
# Conversion drops as price rises (logistic-ish)
conversion_prob = 1 / (1 + np.exp((price - 200) / 100))
converted = np.random.random(N) < conversion_prob
```

---

## 📊 Reference: Correlation Strategies

| Strategy | Tool | Best for |
|----------|------|----------|
| Conditional sampling (driver first) | `np.random.choice` + config dict | Categorical driver → numeric/string dependent |
| Multivariate normal | `np.random.multivariate_normal` | Correlated continuous pairs |
| Deterministic derivation | Arithmetic on driver column | `total = qty × price`, `limit = income × ratio` |
| Post-processing rules | `pl.when().then().otherwise()` | Business-rule enforcement after generation |
| Logistic/decay functions | `1 / (1 + exp(...))` | Price → conversion, age → churn probability |

---

## ⚠️ Gotchas

| Issue | Fix |
|-------|-----|
| Correlation looks too perfect | Add noise: `value = base * np.random.uniform(0.8, 1.2, N)` |
| Impossible combinations | Guard with `np.clip` or `pl.when()` (e.g., age can't be negative) |
| Over-correction destroys signal | Validate final correlation coefficient against target (±0.1 tolerance) |
| Categorical + continuous mismatch | Encode categories numerically or use group-wise conditional distributions |

---

## 🔗 Links

- `Faker.md` — base providers (use custom providers for domain logic)
- `NumPy_Random_Generator.md` — `multivariate_normal`, `lognormal`, `choice`
- `Relational_Integrity.md` — correlations across tables (FKs)
- `SDV.md` — when you need ML-grade statistical correlation beyond rule-based generation

---

## 🧭 Where It Fits in Our Stack

| Dimension | Assessment |
|-----------|------------|
| **Core Tech** | Conditional sampling, multivariate normal, rule-based post-processing |
| **Strengths** | Produces business-logic-consistent data without ML models |
| **Weaknesses** | Requires manually specified domain rules; doesn't discover correlations from real data |
| **Best For** | SaaS metrics, ecommerce, financial services, any domain with known business rules |
| **Our Position** | Methodology layer per `02_Methodology/Approach.md`; pairs with Faker + NumPy base layers |

See `03_Tech_Stack/Stack.md`.
