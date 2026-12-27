# Validation & QA — Proving Your Synthetic Data Looks Real

> **Version**: 0.1  
> **Status**: Draft  
> **Updated**: 2026-12-26  
> **Folder**: `09_Best_Practices/`  
> **Best for**: Programmatically validating that synthetic data passes statistical sanity checks, business rules, and privacy safe-harbor rules before it reaches a demo or pipeline

---

## 🎯 What It Is

Synthetic data can pass a visual glance but fail under the hood: distributions that are too uniform, foreign keys that don't resolve, correlations that are missing, or PII that slipped through. This note covers a validation layer you can run in CI or as a pre-flight check: statistical tests, business-rule assertions, referential-integrity checks, and privacy scans.

---

## 📦 Installation

```bash
uv add Faker polars numpy scipy pytest
# or
pip install Faker polars numpy scipy pytest
```

---

## 🚀 Quick Start — Validation Test Suite

```python
from scipy import stats
import polars as pl
import numpy as np
import pytest

# Assume df is your generated DataFrame
# df = pl.DataFrame(...)

def test_amount_is_positive(df):
    assert (df["amount"] > 0).all(), "Negative amounts found"

def test_credit_limit_correlates_with_income(df):
    corr = df.select(
        pl.col("annual_income").corr(pl.col("credit_limit"))
    ).item()
    assert 0.3 < corr < 0.9, f"Income/limit correlation {corr:.2f} outside expected range"

def test_no_null_foreign_keys(df):
    assert df["customer_id"].null_count() == 0, "Null customer_id breaks FKs"

def test_zipcode_generalized(df):
    # All zips should be 3-digit prefixes if safe-harbor applied
    bad = df.filter(~pl.col("zip3").str.len_eq(3))
    assert len(bad) == 0, f"{len(bad)} rows have non-3-digit zip3"

# Run with: pytest Validation_QA.md -v
```

> Save tests in a real test file (e.g., `tests/test_synthetic_qa.py`), not inside the markdown note. The snippet above shows the assertion patterns.

---

## 🧩 Validation Categories

### 1. Distributional tests (statistical sanity)

Compare your generated distribution against a reference using Kolmogorov–Smirnov:

```python
from scipy import stats

# Is your synthetic income lognormal-shaped?
synthetic_income = df["annual_income"].to_numpy()
reference_income = np.random.lognormal(10.8, 0.5, 10_000)

ks_stat, p_value = stats.ks_2samp(synthetic_income, reference_income)
assert p_value > 0.05, f"Distribution mismatch (KS p={p_value:.4f})"
```

### 2. Business-rule assertions

Rules that must always hold:

| Rule | Assertion |
|------|-----------|
| `order_date < ship_date` | `(df["ship_date"] > df["order_date"]).all()` |
| `age >= 18` for credit cards | `df.filter(pl.col("has_credit_card")).select(pl.col("age") >= 18).all()` |
| `order_total == sum(line_items)` | Group-by and compare |
| `status == "cancelled"` → no `shipped_at` | `df.filter(pl.col("status") == "cancelled").select(pl.col("shipped_at").is_null()).all()` |

```python
def test_order_date_before_ship_date(df):
    bad = df.filter(pl.col("ship_date") <= pl.col("order_date"))
    assert len(bad) == 0, f"{len(bad)} rows violate order_date < ship_date"
```

### 3. Referential integrity

Every child FK must resolve to a parent:

```python
def test_order_customer_fk_valid(df_orders, df_customers):
    valid_customers = set(df_customers["customer_id"].to_list())
    bad = df_orders.filter(~pl.col("customer_id").is_in(valid_customers))
    assert len(bad) == 0, f"{len(bad)} orders reference missing customers"
```

### 4. Privacy safe-harbor scan

Check that direct identifiers are gone and quasi-identifiers are generalized:

```python
def test_no_direct_identifiers(df):
    forbidden = ["ssn", "full_name", "email", "phone_number"]
    for col in forbidden:
        assert col not in df.columns, f"Direct identifier {col} still present"

def test_zipcode_is_3digit(df):
    bad = df.filter(~pl.col("zip3").str.len_eq(3))
    assert len(bad) == 0

def test_no_exact_birthdates(df):
    assert "birthdate" not in df.columns, "Exact birthdate is a re-identification risk"
```

---

## ✅ Validation Checklist

| Category | Check | Pass criterion |
|----------|-------|---------------|
| Schema | Expected columns present | `df.columns == expected` |
| Types | `amount` is float, `date` is date/datetime | `df.schema` matches |
| Nulls | Required fields non-null | `null_count() == 0` |
| Ranges | `age` between 18–100 | `min()` / `max()` in bounds |
| Distributions | KS test vs reference | `p > 0.05` |
| Correlations | `income` vs `credit_limit` | `|corr|` in [0.3, 0.9] |
| FK integrity | All order `customer_id` exist | 0 orphaned rows |
| Business rules | `ordered_at < shipped_at` | 0 violations |
| Privacy | No SSN/full_name/email | 0 matches |
| Privacy | Zipcodes truncated | All 3-digit |
| Uniqueness | `customer_id` unique | `is_duplicated().sum() == 0` |

---

## ⚠️ Gotchas

| Issue | Fix |
|-------|-----|
| KS test too strict on small samples | Use larger samples or relax `p > 0.01` |
| Correlations affected by outliers | Winsorize/clip before computing correlation |
| FK check fails after messiness | Apply messiness to values, not keys (`Data_Quality_Messiness.md`) |
| Tests slow on 10M rows | Validate on a 100k stratified sample, then run full checks on key constraints only |
| "Passes tests but looks fake" | Add visual QA: overlay histograms of real vs. synthetic (`Temporal_Realism.md`) |

---

## 🔗 Links

- `Data_Quality_Messiness.md` — inject messiness, then validate it stays bounded
- `Privacy_Compliance.md` — safe-harbor rules to test against
- `Relational_Integrity.md` — FK constraints to enforce
- `Temporal_Realism.md` — temporal constraints to validate
- SciPy stats: https://docs.scipy.org/doc/scipy/reference/stats.html
- Polars expressions: https://docs.pola.rs/

---

## 🧭 Where It Fits in Our Stack

| Dimension | Assessment |
|-----------|------------|
| **Core Tech** | Pytest assertions, SciPy statistical tests, Polars expressions |
| **Strengths** | Catches bad synthetic data before it reaches a demo or model |
| **Weaknesses** | Tests only check what you write; unanticipated issues slip through |
| **Best For** | CI pre-flight, pre-demo sign-off, data-quality gate |
| **Our Position** | Best-practices layer per `09_Best_Practices/Quality_Gates.md` |

See `03_Tech_Stack/Stack.md`.
