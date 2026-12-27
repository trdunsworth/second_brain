# Relational Integrity — Parent → Child Synthetic Data

> **Version**: 0.1  
> **Status**: Draft  
> **Updated**: 2026-12-26  
> **Folder**: `02_Methodology/`  
> **Best for**: Generating tables that reference each other (customers → orders → order_items) so your playground behaves like a real database

---

## 🎯 What It Is

Faker (`Faker.md`) and NumPy (`NumPy_Random_Generator.md`) generate independent columns by design. Real databases are **relational**: a row in `orders` points to a real row in `customers`, and `order_items` point to real `orders` and real `products`. This note covers patterns for generating related tables with valid foreign keys and enforced business rules.

---

## 📦 Installation

```bash
uv add Faker polars numpy
# or
pip install Faker polars numpy
```

---

## 🚀 Quick Start — Customers → Orders → Order Items

Generate parents first, capture their IDs, then sample child foreign keys from those ID pools.

```python
from faker import Faker
import polars as pl
import numpy as np

fake = Faker("en_US")
Faker.seed(42)
np.random.seed(42)

# ---- 1. Parents: customers ----
n_customers = 1_000
customers = pl.DataFrame([
    {
        "customer_id": f"CUST-{i:06d}",
        "full_name": fake.name(),
        "email": fake.email(),
        "city": fake.city(),
        "created_at": fake.date_time_between(start_date="-2y", end_date="now"),
    }
    for i in range(1, n_customers + 1)
])

customer_ids = customers["customer_id"].to_list()

# ---- 2. Children: orders (FK → customers) ----
n_orders = 5_000
orders = pl.DataFrame([
    {
        "order_id": f"ORD-{i:07d}",
        "customer_id": np.random.choice(customer_ids),   # valid FK
        "amount": round(np.random.uniform(5, 5000), 2),
        "status": fake.random_element(["pending", "shipped", "delivered", "cancelled"]),
        "ordered_at": fake.date_time_between(start_date="-1y", end_date="now"),
    }
    for i in range(1, n_orders + 1)
])

order_ids = orders["order_id"].to_list()

# ---- 3. Grandchildren: order_items (FK → orders + product catalog) ----
product_catalog = [
    {"sku": f"SKU-{i:05d}", "name": fake.word().capitalize(), "price": round(np.random.uniform(3, 300), 2)}
    for i in range(1, 101)
]
product_skus = [p["sku"] for p in product_catalog]

order_items = []
item_counter = 1
for order_id in order_ids:
    n_items = np.random.randint(1, 6)   # 1–5 items per order
    for _ in range(n_items):
        sku = np.random.choice(product_skus)
        price = next(p["price"] for p in product_catalog if p["sku"] == sku)
        qty = np.random.randint(1, 10)
        order_items.append({
            "item_id": f"ITM-{item_counter:08d}",
            "order_id": order_id,           # valid FK
            "sku": sku,
            "quantity": qty,
            "unit_price": price,
            "line_total": round(price * qty, 2),
        })
        item_counter += 1

order_items_df = pl.DataFrame(order_items)

print(customers.head(2))
print(orders.head(2))
print(order_items_df.head(2))
print(f"Customers: {len(customers)}, Orders: {len(orders)}, Items: {len(order_items_df)}")
```

**Output shape:**

| Table | Rows | Key | Foreign Key |
|-------|------|-----|-------------|
| `customers` | 1,000 | `customer_id` | — |
| `orders` | 5,000 | `order_id` | `customer_id` → `customers` |
| `order_items` | ~20,000 | `item_id` | `order_id` → `orders`, `sku` → `products` |

---

## 🧩 Core Patterns

### A. Generate parents first, then sample FKs

Always materialize the parent ID list before generating children. This guarantees every child references an existing parent.

```python
parent_ids = parent_df["id"].to_list()
child_df = pl.DataFrame([
    {"parent_id": np.random.choice(parent_ids), ...}
    for _ in range(n_children)
])
```

### B. Enforce domain constraints (business rules)

Related tables often carry implicit rules. Check or enforce them after generation:

| Rule | Enforcement |
|------|-------------|
| `ordered_at` < `shipped_at` | Generate `ordered_at` first, then `shipped_at = ordered_at + timedelta(days=X)` |
| `age >= 18` for credit-card holders | Derive `birthdate` from `created_at - age` |
| `order_total` == sum of `order_items.line_total` | Compute from line items, don’t generate independently |
| `status == "cancelled"` → no `shipped_at` | Null out shipment fields for cancelled rows |

```python
from datetime import timedelta

ordered = fake.date_time_between(start_date="-30d", end_date="now")
# shipping happens 1–5 days after ordering
shipped = ordered + timedelta(days=np.random.randint(1, 6))
```

### C. One-to-many vs. many-to-many

- **One-to-many**: `customers` → `orders` (sample customer IDs with replacement).
- **Many-to-many**: `orders` ↔ `products` via a junction table `order_items`. Generate combinations, then dedupe if an item shouldn't repeat within one order.

---

## ⚠️ Gotchas

| Issue | Fix |
|-------|-----|
| Orphaned FKs | Generate parents first; never generate child FKs from a range like `1..N` unless you know parents exist |
| Skewed parent popularity | Use `np.random.choice(parent_ids, p=weights)` if some customers should order more often |
| Circular references | Order your generation: A → B → C, never A → B → A |
| Performance at scale | Vectorize where possible; Python loops over 1M+ rows are slow (use NumPy/Polars) |

---

## 🔗 Links

- `Faker.md` — base fake-data layer (names, addresses, companies)
- `NumPy_Random_Generator.md` — statistical distributions for amounts, dates, quantities
- `SDV.md` — for ML-grade correlated tabular synthesis when rule-based generation isn't enough

---

## 🧭 Where It Fits in Our Stack

| Dimension | Assessment |
|-----------|------------|
| **Core Tech** | Parent-first generation, FK sampling, domain-constraint enforcement |
| **Strengths** | Produces databases that pass referential-integrity checks |
| **Weaknesses** | Manual rule-writing; doesn't capture complex statistical correlations |
| **Best For** | Test/demo databases, API backends, ETL playgrounds |
| **Our Position** | Methodology layer per `02_Methodology/Approach.md`; pairs with Faker + NumPy base layers |

See `03_Tech_Stack/Stack.md` and `08_Tools_Platforms/Vendor_Evaluation.md`.
