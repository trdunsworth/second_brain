# Temporal Realism — Time Isn't Uniform

> **Version**: 0.1  
> **Status**: Draft  
> **Updated**: 2026-12-26  
> **Folder**: `02_Methodology/`  
> **Best for**: Generating timestamps, event sequences, and seasonal patterns that behave like real business data

---

## 🎯 What It Is

`np.random.uniform` over a date range produces a flat line of activity. Real systems have rhythms: orders cluster during business hours, support tickets arrive Monday–Friday, retail spikes in November, and events follow sequences (created → paid → shipped → delivered). This note covers how to generate temporally realistic synthetic data using NumPy and Faker.

---

## 📦 Installation

```bash
uv add Faker polars numpy
# or
pip install Faker polars numpy
```

---

## 🚀 Quick Start — Business-Hours-Weighted Orders

```python
from faker import Faker
import polars as pl
import numpy as np
from datetime import datetime, timedelta

fake = Faker("en_US")
Faker.seed(42)
np.random.seed(42)

N = 10_000
start = datetime(2025, 1, 1)
end = datetime(2025, 12, 31)

# ---- 1. Base uniform timestamps ----
base_seconds = np.random.uniform(0, (end - start).total_seconds(), N)
timestamps = [start + timedelta(seconds=int(s)) for s in base_seconds]

# ---- 2. Weight toward business hours (09:00–17:00, Mon–Fri) ----
hours = np.array([t.hour for t in timestamps])
weekdays = np.array([t.weekday() for t in timestamps])   # 0=Mon ... 6=Sun

# Business-hours weight: 3× during 09-17 on weekdays
business_mask = (hours >= 9) & (hours < 17) & (weekdays < 5)
weights = np.where(business_mask, 3.0, 1.0)
weights = weights / weights.sum()

# Sample N timestamps with replacement according to weights
chosen_idx = np.random.choice(N, size=N, replace=True, p=weights)
ordered_timestamps = [timestamps[i] for i in chosen_idx]

df = pl.DataFrame({
    "order_id": [f"ORD-{i:07d}" for i in range(1, N + 1)],
    "ordered_at": ordered_timestamps,
})

print(df.head(5))
print(f"Sample hour distribution: {df['ordered_at'].dt.hour().value_counts().sort('ordered_at').head()}")
```

---

## 🧩 Temporal Patterns

### 1. Weighted hour-of-day

Use `np.random.choice` with custom probabilities instead of uniform sampling:

```python
hour_weights = np.array([0.01]*24)
hour_weights[9:17] = 0.06     # business hours more likely
hour_weights = hour_weights / hour_weights.sum()

hours = np.random.choice(24, size=N, p=hour_weights)
```

### 2. Seasonality (monthly multipliers)

Retail spikes in November/December; tax software peaks January–April:

```python
month_multipliers = np.array([
    0.8, 0.7, 0.9, 1.0, 1.0, 1.0,   # Jan–Jun
    0.9, 1.0, 1.1, 1.3, 1.5, 1.4,   # Jul–Dec (Nov/Dec spike)
])
month_multipliers = month_multipliers / month_multipliers.mean()

# Assign each event a month, then weight by multiplier
months = np.random.choice(12, size=N, p=month_multipliers / month_multipliers.sum()) + 1
```

### 3. Weekday vs. weekend

B2B systems: 80% of activity Mon–Fri. Consumer apps: more even, slight weekend bump.

```python
weekday_weights = np.array([0.18, 0.18, 0.18, 0.18, 0.18, 0.05, 0.05])  # Mon–Sun
weekdays = np.random.choice(7, size=N, p=weekday_weights)
```

### 4. Event sequences with realistic gaps

A customer journey: account created → first order → support ticket → churn. Gaps between events follow real distributions:

```python
# Exponential gap between events (time between orders, support response, etc.)
gap_days = np.random.exponential(scale=7.0, size=N)   # mean 1 week

created_at = fake.date_time_between(start_date="-2y", end_date="-6m")
first_order_at = created_at + timedelta(days=max(0, gap_days[0]))
support_ticket_at = first_order_at + timedelta(days=max(0, gap_days[1]))
```

### 5. Holiday suppression

Suppress activity on major holidays by post-filtering or reweighting:

```python
holidays = {
    "2025-12-25", "2025-07-04", "2025-11-27",   # Christmas, July 4, Thanksgiving
}
df = df.filter(~pl.col("ordered_at").dt.date().cast(pl.Utf8).is_in(holidays))
```

---

## 📊 Reference: When to Use Each

| Pattern | Best for | NumPy tool |
|---------|----------|------------|
| Flat time range | Sensor readings, log traffic | `np.random.uniform` over seconds |
| Business-hours clustering | Orders, support tickets, meetings | `np.random.choice` with hour weights |
| Seasonal spikes | Retail, ecommerce, tax software | Monthly multiplier array |
| Weekday/weekend split | B2B SaaS, gym check-ins, restaurants | `np.random.choice` with weekday weights |
| Event chains with gaps | Order fulfillment, patient visits | `np.random.exponential` for gaps |
| Holiday suppression | Retail, banking, government | Post-filter on holiday date set |

---

## ⚠️ Gotchas

| Issue | Fix |
|-------|-----|
| Timestamps drift outside range | Clamp after weighted sampling: `np.clip` or regenerate |
| `datetime` objects are slow in Polars loops | Generate as Unix seconds (int64), cast to `pl.Datetime` at the end |
| Weighted sampling changes reproducibility | Seed NumPy before `np.random.choice`; pin version |
| Overlapping events (shipped before ordered) | Generate `ordered_at` first, derive `shipped_at` = `ordered_at + gap` |

---

## 🔗 Links

- `NumPy_Random_Generator.md` — `choice`, `exponential`, `uniform` distributions
- `Relational_Integrity.md` — event sequences across parent/child tables
- `Temporal_Evolution.md` — how data changes over longer periods

---

## 🧭 Where It Fits in Our Stack

| Dimension | Assessment |
|-----------|------------|
| **Core Tech** | Weighted timestamp sampling, seasonality, event-chain gaps |
| **Strengths** | Makes activity logs, orders, and tickets look operationally real |
| **Weaknesses** | Requires domain knowledge of your specific business hours/seasons |
| **Best For** | Event logs, order tables, support tickets, user activity |
| **Our Position** | Methodology layer per `02_Methodology/Approach.md` |

See `03_Tech_Stack/Stack.md`.
