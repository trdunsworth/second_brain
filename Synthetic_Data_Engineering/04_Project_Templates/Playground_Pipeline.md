# Synthetic Data Playground Pipeline — End-to-End Reference

> **Version**: 0.1  
> **Status**: Draft  
> **Updated**: 2026-12-26  
> **Folder**: `04_Project_Templates/`  
> **Best for**: A complete, copyable project structure that generates, loads, QA-checks, and serves your synthetic data playground

---

## 🎯 What It Is

This is a reference project template tying together everything in your Synthetic_Data_Engineering stack:

- **Faker** (`Faker.md`) — names, addresses, companies
- **NumPy Generator** (`NumPy_Random_Generator.md`) — distributions, statistics
- **OSM Overpass** (`OSM_Overpass_Address.md`) — real addresses with coordinates
- **Relational integrity** (`02_Methodology/Relational_Integrity.md`) — FKs across tables
- **Temporal realism** (`02_Methodology/Temporal_Realism.md`) — business-hours/seasonality
- **Domain correlations** (`02_Methodology/Domain_Correlations.md`) — attributes that move together
- **Data quality messiness** (`09_Best_Practices/Data_Quality_Messiness.md`) — realistic imperfections
- **Privacy compliance** (`09_Best_Practices/Privacy_Compliance.md`) — safe-harbor de-identification
- **Validation QA** (`09_Best_Practices/Validation_QA.md`) — pre-flight test suite

---

## 📂 Suggested Project Structure

```
synthetic_playground/
├── data/
│   ├── raw/               # Generated CSVs/Parquet before loading
│   └── curated/           # QA-passed, loaded into database
├── src/
│   ├── generate_customers.py
│   ├── generate_orders.py
│   ├── generate_order_items.py
│   ├── messiness.py
│   └── load_to_duckdb.py
├── tests/
│   └── test_qa.py         # Validation_QA.md patterns
├── notebooks/
│   └── explore.ipynb
├── duckdb.ddl
├── Makefile
├── pyproject.toml
└── README.md
```

---

## 🚀 Step 1 — Generate Customers (with privacy-safe fields)

```python
# src/generate_customers.py
from faker import Faker
import polars as pl
import numpy as np

fake = Faker("en_US")
Faker.seed(42)
np.random.seed(42)

N = 10_000
df = pl.DataFrame([
    {
        "customer_id": fake.uuid4(),
        "first_name": fake.first_name(),
        "last_name": fake.last_name(),
        "email": fake.email(),
        "age_band": np.random.choice(
            ["18-24", "25-34", "35-44", "45-54", "55+"],
            p=[0.1, 0.25, 0.3, 0.2, 0.15],
        ),
        "zip3": fake.postcode()[:3],            # Privacy: 3-digit prefix only
        "tier": np.random.choice(["starter", "growth", "enterprise"], p=[0.6, 0.3, 0.1]),
        "created_at": fake.date_time_between(start_date="-2y", end_date="now"),
    }
    for _ in range(N)
])
df.write_parquet("data/raw/customers.parquet")
print(f"Wrote {len(df)} customers")
```

---

## 🚀 Step 2 — Generate Orders (relational FKs + temporal realism)

```python
# src/generate_orders.py
import polars as pl
import numpy as np
from faker import Faker
from datetime import datetime, timedelta

fake = Faker("en_US")
Faker.seed(42)
np.random.seed(42)

customers = pl.read_parquet("data/raw/customers.parquet")
customer_ids = customers["customer_id"].to_list()
N = 50_000

start = datetime(2025, 1, 1)
end = datetime(2025, 12, 31)

# Business-hours-weighted timestamps
base_seconds = np.random.uniform(0, (end - start).total_seconds(), N)
timestamps = [start + timedelta(seconds=int(s)) for s in base_seconds]
hours = np.array([t.hour for t in timestamps])
weekdays = np.array([t.weekday() for t in timestamps])
business = (hours >= 9) & (hours < 17) & (weekdays < 5)
weights = np.where(business, 3.0, 1.0)
weights = weights / weights.sum()
chosen = np.random.choice(N, size=N, replace=True, p=weights)
ordered = [timestamps[i] for i in chosen]

df = pl.DataFrame({
    "order_id": [f"ORD-{i:07d}" for i in range(1, N + 1)],
    "customer_id": np.random.choice(customer_ids, size=N),   # FK
    "ordered_at": ordered,
    "amount_usd": np.round(np.random.lognormal(mean=4.5, sigma=0.8, size=N), 2),
    "status": np.random.choice(["pending", "shipped", "delivered", "cancelled"],
                               p=[0.1, 0.3, 0.5, 0.1]),
})
df.write_parquet("data/raw/orders.parquet")
print(f"Wrote {len(df)} orders")
```

---

## 🚀 Step 3 — Apply messiness (post-generation)

```python
# src/messiness.py
import polars as pl
import numpy as np

df = pl.read_parquet("data/raw/customers.parquet")
np.random.seed(42)

# 10% null phone (if you had a phone column), 2% typo rate, 1% outliers
# ... apply patterns from Data_Quality_Messiness.md ...

df.write_parquet("data/curated/customers.parquet")
```

---

## 🚀 Step 4 — Load into DuckDB

```python
# src/load_to_duckdb.py
import duckdb
import glob

con = duckdb.connect("data/curated/playground.duckdb")

for parquet_file in glob.glob("data/curated/*.parquet"):
    table_name = parquet_file.split("/")[-1].replace(".parquet", "")
    con.execute(f"CREATE OR REPLACE TABLE {table_name} AS SELECT * FROM read_parquet('{parquet_file}')")
    print(f"Loaded {table_name}")

# Sample query
print(con.execute("SELECT tier, count(*), avg(amount_usd) FROM orders o JOIN customers c USING (customer_id) GROUP BY tier").fetchall())
con.close()
```

> DuckDB is ideal for playgrounds: serverless, single-file, fast analytical queries.

---

## 🧪 Step 5 — Run QA tests

```python
# tests/test_qa.py
import polars as pl
import pytest

customers = pl.read_parquet("data/curated/customers.parquet")
orders = pl.read_parquet("data/curated/orders.parquet")

def test_customer_ids_unique():
    assert customers["customer_id"].is_duplicated().sum() == 0

def test_no_null_fk():
    assert orders["customer_id"].null_count() == 0

def test_amount_positive():
    assert (orders["amount_usd"] > 0).all()

def test_no_direct_identifiers():
    forbidden = ["ssn", "full_name", "email"]
    for col in forbidden:
        assert col not in customers.columns

def test_zipcode_3digit():
    bad = customers.filter(~pl.col("zip3").str.len_eq(3))
    assert len(bad) == 0

def test_order_fk_resolves():
    valid = set(customers["customer_id"].to_list())
    bad = orders.filter(~pl.col("customer_id").is_in(valid))
    assert len(bad) == 0
```

Run with:

```bash
pytest tests/test_qa.py -v
```

---

## 🛠️ Makefile

```makefile
.PHONY: all gen load test clean

all: gen load test

gen:
	python src/generate_customers.py
	python src/generate_orders.py
	python src/messiness.py

load:
	python src/load_to_duckdb.py

test:
	pytest tests/test_qa.py -v

clean:
	rm -rf data/raw/*.parquet data/curated/*.parquet data/curated/playground.duckdb
```

---

## 📊 Reference: Pipeline Decisions

| Decision | Recommendation | Why |
|----------|---------------|-----|
| Storage format | Parquet | Columnar, fast, compresses well, Polars/DuckDB native |
| Database | DuckDB (single file) | Zero-server playground; easy to email the `.duckdb` file |
| Scale | Start at 10k–100k rows | Fast iteration; scale to millions later with NumPy vectorization |
| Regeneration | Deterministic seeds | Same `Faker.seed()` + `np.random.seed()` → identical output |
| Privacy | 3-digit zip, no SSN/email | Safe for demos and public sharing |

---

## ⚠️ Gotchas

| Issue | Fix |
|-------|-----|
| Parquet schema drift between runs | Pin column order/types; don't rely on dict key order |
| DuckDB file locked by another process | Close connections before re-running `load` |
| Overpass rate limits during address gen | Pool OSM addresses once, then sample in memory (`OSM_Overpass_Address.md`) |
| QA tests pass but data looks fake | Add visual QA overlays (`Validation_QA.md`) |
| Regeneration takes too long | Vectorize with NumPy; avoid Python row loops over >100k rows |

---

## 🔗 Links

- All method notes: `02_Methodology/`
- All best-practice notes: `09_Best_Practices/`
- All tools notes: `08_Tools_Platforms/`
- DuckDB: https://duckdb.org/
- Polars: https://docs.pola.rs/

---

## 🧭 Where It Fits in Our Stack

| Dimension | Assessment |
|-----------|------------|
| **Core Tech** | End-to-end template: generate → mess → load → QA → serve |
| **Strengths** | Copyable starting point; every stage has a corresponding method note |
| **Weaknesses** | Needs domain-specific business rules filled in |
| **Best For** | New synthetic data projects, demo environments, CI test fixtures |
| **Our Position** | Project template layer per `04_Project_Templates/` |

See `03_Tech_Stack/Stack.md` and `08_Tools_Platforms/Vendor_Evaluation.md`.
