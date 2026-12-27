# Temporal Evolution — Data That Changes Over Time

> **Version**: 0.1  
> **Status**: Draft  
> **Updated**: 2026-12-26  
> **Folder**: `02_Methodology/`  
> **Best for**: Generating time-series snapshots, slowly changing dimensions (SCD), and historical state so your playground isn't just a single point-in-time snapshot

---

## 🎯 What It Is

Most synthetic data is generated as one static snapshot. Real business data evolves: customers change addresses, prices inflate, subscription tiers upgrade/downgrade, products get discontinued, and support tickets age from open to closed. This note covers how to generate temporal snapshots and SCD Type 2 history so you can query "what did the data look like on March 15?"

---

## 📦 Installation

```bash
uv add Faker polars numpy
# or
pip install Faker polars numpy
```

---

## 🚀 Quick Start — Monthly Customer Snapshots

Generate the same customers across multiple months with evolving attributes (tier, address, spend).

```python
from faker import Faker
import polars as pl
import numpy as np
from datetime import date, timedelta

fake = Faker("en_US")
Faker.seed(42)
np.random.seed(42)

customers = [f"CUST-{i:06d}" for i in range(1, 501)]
months = [date(2025, m, 1) for m in range(1, 13)]   # Jan–Dec 2025

snapshots = []
for cust in customers:
    tier = np.random.choice(["starter", "growth", "enterprise"], p=[0.6, 0.3, 0.1])
    base_spend = {"starter": 50, "growth": 200, "enterprise": 1000}[tier]
    
    for month in months:
        # Tier evolves: 5% chance to upgrade/downgrade each month
        if np.random.random() < 0.05:
            tier = np.random.choice(["starter", "growth", "enterprise"])
            base_spend = {"starter": 50, "growth": 200, "enterprise": 1000}[tier]
        
        spend = round(np.random.normal(base_spend, base_spend * 0.2), 2)
        snapshots.append({
            "customer_id": cust,
            "snapshot_month": month.isoformat(),
            "tier": tier,
            "monthly_spend_usd": max(0, spend),
            "city": fake.city(),          # could evolve too
        })

snapshots_df = pl.DataFrame(snapshots)
print(snapshots_df.filter(pl.col("customer_id") == "CUST-000001").head(6))
print(f"Total snapshot rows: {len(snapshots_df)}")
```

---

## 🧩 Temporal Evolution Patterns

### 1. Slowly Changing Dimension Type 2 (SCD-2)

Keep a history table with `effective_from` / `effective_to` dates so each row represents one version of a dimension member:

```python
scd_rows = []
for cust in customers[:100]:   # subset for demo
    tier = "starter"
    effective_from = date(2025, 1, 1)
    
    for month_idx in range(1, 12):
        if np.random.random() < 0.03:   # 3% chance of tier change
            effective_to = date(2025, month_idx + 1, 1) - timedelta(days=1)
            scd_rows.append({
                "customer_id": cust,
                "tier": tier,
                "effective_from": effective_from.isoformat(),
                "effective_to": effective_to.isoformat(),
                "is_current": False,
            })
            tier = np.random.choice(["growth", "enterprise"])
            effective_from = date(2025, month_idx + 1, 1)
    
    scd_rows.append({
        "customer_id": cust,
        "tier": tier,
        "effective_from": effective_from.isoformat(),
        "effective_to": None,   # current
        "is_current": True,
    })

scd_df = pl.DataFrame(scd_rows)
print(scd_df.head(10))
```

**Querying SCD-2:** To know a customer's tier on a specific date, join where `effective_from <= target_date` and (`effective_to` is null or `effective_to >= target_date`).

### 2. Price inflation over time

Prices don't stay constant. Apply a monthly inflation factor:

```python
base_prices = {"widget": 10.0, "gadget": 25.0, "thingamajig": 5.0}
inflation_rate = 0.003   # 0.3% per month

price_history = []
for product, base in base_prices.items():
    price = base
    for month in months:
        price_history.append({
            "product": product,
            "month": month.isoformat(),
            "price_usd": round(price, 2),
        })
        price *= (1 + inflation_rate + np.random.normal(0, 0.001))

price_df = pl.DataFrame(price_history)
```

### 3. Event lifecycle (open → resolved → closed)

Support tickets or orders move through states with realistic dwell times:

```python
status_flows = {
    "open": ["pending", "closed"],
    "pending": ["closed"],
    "closed": [],
}

def generate_ticket_lifecycle(ticket_id):
    created = fake.date_time_between(start_date="-90d", end_date="-30d")
    status = "open"
    current = created
    rows = []
    
    while status != "closed" and len(rows) < 5:
        rows.append({
            "ticket_id": ticket_id,
            "status": status,
            "timestamp": current.isoformat(),
        })
        next_statuses = status_flows[status]
        if not next_statuses:
            break
        status = np.random.choice(next_statuses, p=[0.7, 0.3] if len(next_statuses) == 2 else [1.0])
        # Dwell time in current status
        if status != "closed":
            current += timedelta(hours=np.random.exponential(24))
        else:
            current += timedelta(hours=np.random.exponential(48))
    
    return rows

ticket_history = []
for i in range(500):
    ticket_history.extend(generate_ticket_lifecycle(f"TKT-{i:07d}"))

lifecycle_df = pl.DataFrame(ticket_history)
```

### 4. Churn and reactivation

Customers don't just exist; they leave and sometimes come back:

```python
def customer_status(month, tenure_months, last_active_month):
    if month > last_active_month + 2:
        return "churned"
    if month == last_active_month:
        return "active"
    return "lapsed"

# Track last_active per customer, update each month
```

---

## 📊 Reference: Evolution Patterns

| Pattern | Use case | Key technique |
|---------|----------|---------------|
| Periodic snapshots | Monthly reporting, cohort analysis | Loop over months, regenerate per row |
| SCD Type 2 | "What was true on date X?" history | `effective_from` / `effective_to` columns |
| Price/cost inflation | Historical P&L, revenue trends | Compound multiplier per period |
| Status lifecycle | Ticket resolution, order fulfillment | State machine with dwell-time gaps |
| Churn/reactivation | Customer retention analysis | Track `last_active`, derive status |

---

## ⚠️ Gotchas

| Issue | Fix |
|-------|-----|
| Row explosion | 500 customers × 12 months = 6,000 rows; 1M customers × 36 months = 36M rows — use Parquet/DuckDB |
| Inconsistent history | A customer's `customer_id` must stay constant across snapshots; only attributes change |
| Future-dated current rows | `effective_to = NULL` for the current version; don't backfill it |
| Non-monotonic dates | Ensure `effective_from` < `effective_to` within a customer's history |
| Randomness drift | Seed per customer or per snapshot so reruns are reproducible |

---

## 🔗 Links

- `Relational_Integrity.md` — FKs remain valid across time snapshots
- `Temporal_Realism.md` — business-hours/seasonality within a snapshot
- `Validation_QA.md` — test that SCD rows don't overlap for the same key
- DuckDB time-travel: https://duckdb.org/docs/sql/statements/select.html#time-travel

---

## 🧭 Where It Fits in Our Stack

| Dimension | Assessment |
|-----------|------------|
| **Core Tech** | Periodic snapshots, SCD-2 history, lifecycle state machines, churn tracking |
| **Strengths** | Enables historical and time-series analysis on synthetic data |
| **Weaknesses** | Storage grows linearly with snapshots; more complex to query |
| **Best For** | Retention analysis, revenue trends, historical reporting, audit trails |
| **Our Position** | Methodology layer per `02_Methodology/Approach.md` |

See `03_Tech_Stack/Stack.md`.
