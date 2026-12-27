# Privacy & Compliance — Safe Synthetic Data

> **Version**: 0.1  
> **Status**: Draft  
> **Updated**: 2026-12-26  
> **Folder**: `09_Best_Practices/`  
> **Best for**: Ensuring synthetic playground data doesn't accidentally re-identify real people or violate HIPAA/GDPR/CCPA when shared externally

---

## 🎯 What It Is

Synthetic data is fake by design, but **synthetic ≠ safe**. Combining quasi-identifiers (zipcode + birthdate + gender) can re-identify real individuals even when names are replaced. This note covers a practical safe-harbor checklist, re-identification risk factors, and generation patterns that keep your playground compliant.

---

## 📦 Installation

```bash
uv add Faker polars numpy
# or
pip install Faker polars numpy
```

---

## 🚀 Quick Start — PII-Safe Customer Record

```python
from faker import Faker
import polars as pl
import numpy as np

fake = Faker("en_US")
Faker.seed(42)
np.random.seed(42)

N = 1_000

# ---- Generate, then strip/generalize quasi-identifiers ----
df = pl.DataFrame([
    {
        "customer_id": fake.uuid4(),                      # synthetic ID, never real SSN
        "full_name": fake.name(),
        "email": fake.email(),
        "birthdate": str(fake.date_of_birth(minimum_age=18, maximum_age=90)),
        "zipcode": fake.postcode(),
        "gender": fake.random_element(["M", "F", "Other"]),
        "income": round(np.random.uniform(30_000, 150_000), 0),
    }
    for _ in range(N)
])

# ---- Safe-harbor transformations ----
# 1. Remove direct identifiers
df = df.drop(["full_name", "email"])

# 2. Generalize zipcode to 3-digit prefix (HIPAA safe harbor)
df = df.with_columns(
    pl.col("zipcode").str.slice(0, 3).alias("zip3")
)

# 3. Generalize birthdate to age bucket (not exact date)
df = df.with_columns(
    pl.col("birthdate").map_elements(
        lambda d: (pl.date(2026, 1, 1) - pl.strptime(pl.Datetime, "%Y-%m-%d").alias("tmp")) if False else None,
        return_dtype=pl.Int32
    ).alias("placeholder")
)

# Simpler age-bucket approach:
df = df.with_columns(
    pl.col("birthdate")
    .map_elements(
        lambda d: (2026 - int(str(d)[:4])),
        return_dtype=pl.Int16
    )
    .map_elements(
        lambda age: "18-24" if age < 25 else "25-34" if age < 35 else "35-44" if age < 45 else "45-54" if age < 55 else "55+",
        return_dtype=pl.Utf8
    )
    .alias("age_band")
)
df = df.drop("birthdate")

print(df.head(5))
```

---

## 🧩 Re-Identification Risk Factors

| Quasi-identifier combination | Risk | Why |
|------------------------------|------|-----|
| Full DOB + gender + 5-digit zip | 🔴 High | ~87% of US population re-identifiable (Sweeney, 2000) |
| Age band + gender + 3-digit zip | 🟡 Medium | Much larger equivalence classes |
| Age band + gender + state | 🟢 Low | Broad groups, hard to single out |
| Income + occupation + zip | 🟡 Medium | Narrow profession + location can isolate |
| Customer ID (sequential) | 🟡 Medium | Sequential IDs leak count/ordering |

**Rule of thumb**: If a combination of fields could narrow a person down to fewer than ~20 individuals in your population, generalize or suppress it before sharing.

---

## ✅ Safe-Harbor Checklist

| Check | Action |
|-------|--------|
| Direct identifiers | Remove or replace: name, email, SSN, phone, driver's license, passport |
| Exact dates | Generalize birthdates to age bands; use `date_of_birth` → `age_band` |
| Full zipcodes | Truncate to 3-digit prefix or use Faker `postcode_in_state()` for broad regions |
| Sequential IDs | Use `fake.uuid4()` or hashed IDs, not `1, 2, 3...` |
| Rare combinations | Suppress cells with < 5–10 individuals (k-anonymity) |
| Free text | Scan for names, addresses, phone numbers before release |
| SSN format | Never generate real-format SSNs; if needed, use clearly fake `000-00-0000` |

---

## 🛠️ Generation Patterns for Privacy

### A. Synthetic IDs instead of real identifiers

```python
# Bad: sequential, leaks ordering and count
customer_id = i

# Good: UUID, unguessable
customer_id = fake.uuid4()

# Good: hashed surrogate (deterministic but not reversible without key)
import hashlib
customer_id = hashlib.sha256(f"cust-{i}-salt".encode()).hexdigest()[:16]
```

### B. Age bands instead of birthdates

```python
def age_band(birthdate_str, reference_year=2026):
    birth_year = int(str(birthdate_str)[:4])
    age = reference_year - birth_year
    if age < 18: return "<18"
    if age < 25: return "18-24"
    if age < 35: return "25-34"
    if age < 45: return "35-44"
    if age < 55: return "45-54"
    if age < 65: return "55-64"
    return "65+"
```

### C. 3-digit zip prefixes

```python
zip3 = fake.postcode()[:3]   # "902" instead of "90210"
```

---

## ⚠️ Gotchas

| Issue | Fix |
|-------|-----|
| "Fake" SSN matches a real person | Use `000-00-0000` or omit SSN entirely; never generate `123-45-6789` |
| Free-text fields leak PII | Run a regex scan for emails, phones, addresses before sharing |
| Combining multiple datasets re-identifies | Treat the *joined* dataset as the unit of risk, not individual tables |
| Small population sizes | k-anonymity breaks faster in small towns; generalize more aggressively |
| Synthetic data used for model training | Membership inference attacks can still leak whether a real person was in training data |

---

## 🔗 Links

- HIPAA Safe Harbor (18 identifiers): https://www.hhs.gov/hipaa/for-professionals/privacy/special-topics/de-identification/index.html
- GDPR anonymization guidance: https://edpb.europa.eu/
- Faker PII providers: `Faker.md` (see PII safety checklist)
- `Validation_QA.md` — test that your de-identified output passes safe-harbor rules

---

## 🧭 Where It Fits in Our Stack

| Dimension | Assessment |
|-----------|------------|
| **Core Tech** | Direct-identifier removal, quasi-identifier generalization, k-anonymity awareness |
| **Strengths** | Makes synthetic data safe to share externally and use in demos |
| **Weaknesses** | Generalization reduces analytical fidelity; not a substitute for legal review |
| **Best For** | Public demos, client workshops, open-source examples, training data |
| **Our Position** | Best-practices layer per `09_Best_Practices/Quality_Gates.md` |

See `03_Tech_Stack/Stack.md` and `08_Tools_Platforms/Vendor_Evaluation.md`.
