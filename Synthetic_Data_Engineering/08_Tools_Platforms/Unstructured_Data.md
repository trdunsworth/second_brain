# Unstructured Data — Text, JSON, and Logs Beyond CSVs

> **Version**: 0.1  
> **Status**: Draft  
> **Updated**: 2026-12-26  
> **Folder**: `08_Tools_Platforms/`  
> **Best for**: Generating product descriptions, support tickets, reviews, JSON blobs, and log lines so your playground isn't just tabular

---

## 🎯 What It Is

A synthetic data playground feels more real when it includes unstructured and semi-structured artifacts: marketing copy, customer support tickets, product reviews, device metadata JSON, and application logs. This note covers copy-runnable patterns for generating each, using Faker (`Faker.md`) and NumPy (`NumPy_Random_Generator.md`) as the base.

---

## 📦 Installation

```bash
uv add Faker polars numpy
# or
pip install Faker polars numpy
```

---

## 🚀 Quick Start — Product Catalog with Descriptions

```python
from faker import Faker
import polars as pl
import numpy as np

fake = Faker("en_US")
Faker.seed(42)
np.random.seed(42)

N = 500

categories = ["Electronics", "Home", "Apparel", "Sports", "Books"]
products = []
for i in range(1, N + 1):
    cat = np.random.choice(categories, p=[0.3, 0.25, 0.2, 0.15, 0.1])
    price = round(np.random.uniform(5, 500), 2)
    products.append({
        "sku": f"SKU-{i:06d}",
        "name": f"{fake.word().capitalize()} {fake.word().capitalize()}",
        "category": cat,
        "price_usd": price,
        "description": (
            f"A {cat.lower()} essential. {fake.sentence(nb_words=12)} "
            f"{fake.sentence(nb_words=10)}"
        ),
        "rating": round(np.random.uniform(1.0, 5.0), 1),
        "review_count": np.random.randint(0, 500),
    })

df = pl.DataFrame(products)
print(df.head(3))
print(df["description"][0])
# e.g. "An electronics essential. Quietly reliable for everyday use. Designed with care."
```

---

## 🧩 Unstructured Patterns

### 1. Product descriptions & marketing copy

Combine structured fields with Faker text:

```python
def product_description(category, price):
    templates = [
        f"A {category.lower()} essential. {{}} {{}}",
        f"Premium {category.lower()} for discerning customers. {{}} {{}}",
        f"Discover our {category.lower()} collection. {{}} {{}}",
    ]
    t = np.random.choice(templates)
    return t.format(fake.sentence(nb_words=8), fake.sentence(nb_words=8))
```

### 2. Support tickets (free text + metadata)

```python
issue_templates = [
    "I can't log in to my account. {detail}",
    "My order #{order_id} hasn't arrived. {detail}",
    "I was charged twice for {item}. {detail}",
    "The {feature} feature is broken. {detail}",
]

def support_ticket(order_id, item, feature):
    template = np.random.choice(issue_templates)
    return template.format(
        detail=fake.sentence(nb_words=10),
        order_id=order_id,
        item=item,
        feature=feature,
    )

tickets = pl.DataFrame([
    {
        "ticket_id": f"TKT-{i:07d}",
        "customer_id": f"CUST-{np.random.randint(1, 1000):06d}",
        "subject": support_ticket(f"ORD-{np.random.randint(1,5000):07d}", "widget", "checkout"),
        "status": np.random.choice(["open", "pending", "closed"], p=[0.4, 0.3, 0.3]),
        "created_at": fake.date_time_between(start_date="-90d", end_date="now"),
    }
    for i in range(1_000)
])
```

### 3. Product reviews

```python
review_starters = [
    "Loved it!", "Not what I expected.", "Good value for the price.",
    "Broke after two weeks.", "Highly recommend.", "Average quality.",
]
reviews = pl.DataFrame([
    {
        "review_id": f"RVW-{i:08d}",
        "sku": f"SKU-{np.random.randint(1, 500):06d}",
        "customer_id": f"CUST-{np.random.randint(1, 1000):06d}",
        "rating": np.random.choice([1, 2, 3, 4, 5], p=[0.05, 0.1, 0.15, 0.35, 0.35]),
        "title": np.random.choice(review_starters),
        "body": fake.paragraph(nb_sentences=3),
        "verified_purchase": np.random.random() < 0.8,
        "created_at": fake.date_time_between(start_date="-6m", end_date="now"),
    }
    for i in range(2_000)
])
```

### 4. JSON blobs (user preferences, device metadata)

```python
def user_preferences():
    return {
        "theme": np.random.choice(["light", "dark", "system"], p=[0.4, 0.5, 0.1]),
        "notifications": {
            "email": np.random.random() < 0.7,
            "push": np.random.random() < 0.6,
            "sms": np.random.random() < 0.2,
        },
        "language": np.random.choice(["en", "es", "fr", "de"], p=[0.7, 0.15, 0.1, 0.05]),
        "timezone": fake.timezone(),
    }

df = pl.DataFrame([
    {
        "customer_id": f"CUST-{i:06d}",
        "preferences_json": user_preferences(),
    }
    for i in range(500)
])
```

### 5. Application log lines

```python
log_levels = ["INFO", "WARN", "ERROR", "DEBUG"]
log_messages = [
    "GET /api/v1/orders 200 45ms",
    "POST /api/v1/payments 500 1200ms timeout",
    "GET /api/v1/users/{id} 200 12ms",
    "DB connection pool exhausted",
    "Cache miss for key 'user:12345'",
]

logs = pl.DataFrame([
    {
        "timestamp": fake.date_time_between(start_date="-7d", end_date="now"),
        "level": np.random.choice(log_levels, p=[0.7, 0.2, 0.08, 0.02]),
        "service": np.random.choice(["api", "worker", "scheduler"]),
        "message": np.random.choice(log_messages),
        "trace_id": fake.uuid4(),
    }
    for _ in range(10_000)
])
```

---

## 📊 Reference: Unstructured Data Types

| Type | Faker tool | NumPy tool | Realism tip |
|------|-----------|------------|-------------|
| Product descriptions | `sentence()`, `paragraph()` | Category-weighted choice | Tie description to category + price |
| Support tickets | `sentence()`, `date_time_between()` | Status, priority weights | Include order_id/SKU for relational trace |
| Reviews | `paragraph()` | Rating distribution (skewed 4–5) | Verified purchase flag |
| JSON preferences | `timezone()`, `word()` | Boolean flags, categorical choices | Nest objects for realism |
| Log lines | `uuid4()`, `date_time_between()` | Level weights, service names | Include trace_id for correlation across services |

---

## ⚠️ Gotchas

| Issue | Fix |
|-------|-----|
| Text mentions real people/brands | Avoid `fake.company()` in customer-facing text; use invented brand names |
| Unstructured data not linkable to tables | Include `customer_id`, `sku`, `order_id`, or `trace_id` as foreign keys |
| JSON not valid in CSV/Parquet | Store as stringified JSON or use native JSON/struct columns (Polars/DuckDB) |
| Log volume explodes | Sample at 1–10% of real traffic; generate only what you need to test |

---

## 🔗 Links

- `Faker.md` — text providers (`sentence`, `paragraph`, `word`, `uuid4`)
- `NumPy_Random_Generator.md` — weighted choice for categories, ratings, log levels
- `Relational_Integrity.md` — keep foreign keys valid across unstructured and tabular data
- Polars struct/JSON docs: https://docs.pola.rs/

---

## 🧭 Where It Fits in Our Stack

| Dimension | Assessment |
|-----------|------------|
| **Core Tech** | Free text, JSON blobs, log lines with relational foreign keys |
| **Strengths** | Makes the playground feel like a real application, not just a database dump |
| **Weaknesses** | Text quality limited to Faker templates; consider LLMs for higher-fidelity copy |
| **Best For** | Ecommerce, SaaS, support dashboards, observability demos |
| **Our Position** | Tools layer per `08_Tools_Platforms/`; pairs with tabular generators |

See `03_Tech_Stack/Stack.md`.
