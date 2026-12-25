# Faker — The Standard Fake-Data Library for Python

> **Version**: 0.1  
> **Status**: Core (Base Layer)  
> **Updated**: 2026-12-25  
> **Source**: https://faker.readthedocs.io/en/master/  
> **Package**: `Faker` (PyPI)  
> **Best for**: Programmatic fake data (names, addresses, companies, dates, etc.); largest provider/locale ecosystem; base layer for all generators

---

## 🎯 What It Is

Faker is the most widely used Python library for generating **fake/mock data**. It covers names, addresses, phone numbers, companies, dates, text, internet data, jobs, colors, and much more, across hundreds of locales, with an extensible provider system.

It's listed as our **base layer** in `03_Tech_Stack/Stack.md` — use it for demographic columns, mock APIs, seeding lookup tables, and as the fake-data foundation beneath statistical generators like SDV.

---

## 📦 Installation

```bash
uv add Faker
# or
pip install Faker
```

Optional: `uv add "Faker[email]"` etc. for provider extras (most providers are built-in).

---

## 🚀 Quick Start

```python
from faker import Faker

fake = Faker()                      # default: en_US
fake = Faker("fr_FR")               # French locale
fake = Faker(["en_US", "de_DE"])    # multiple locales

# Basic providers
fake.name()                # 'John Doe'
fake.address()             # multi-line address
fake.email()               # 'johndoe@example.com'
fake.phone_number()
fake.company()
fake.job()
fake.date_between(start_date="-5y", end_date="today")
fake.text(max_nb_chars=200)
fake.uuid4()
fake.credit_card_number()

# Repeatable / seeded output
Faker.seed(42)
fake = Faker()
print(fake.name())   # deterministic across runs with same seed
```

**Common providers**
| Provider | Examples |
|----------|----------|
| `person` | name, first_name, last_name, email, username, birthdate, gender |
| `address` | address, city, country, state, postalcode, street_address |
| `company` | company, bs, catch_phrase, job |
| `internet` | email, domain_name, url, user_agent, ip_v4, mac_address |
| `date_time` | date, time, date_time, year, month_name, day_of_week |
| `phone_number` | phone_number, msisdn |
| `misc` | uuid4, password, md5, sha1, boolean |
| `file` | file_name, file_extension, mime_type |

---

## ⚙️ Common Patterns

```python
# Generate a Polars DataFrame of fake customers
from faker import Faker
import polars as pl

fake = Faker("en_US")
Faker.seed(123)  # reproducible

rows = [
    {
        "customer_id": fake.uuid4(),
        "name": fake.name(),
        "email": fake.email(),
        "city": fake.city(),
        "created_at": fake.date_time_between(start_date="-2y", end_date="now"),
    }
    for _ in range(100_000)
]
df = pl.DataFrame(rows)

# Custom provider (add domain-specific fake data)
from faker import Faker
from faker.providers import BaseProvider

class ECommerceProvider(BaseProvider:
    def order_status(self):
        return self.random_element(["pending", "shipped", "delivered", "cancelled"])

fake = Faker()
fake.add_provider(ECommerceProvider)
print(fake.order_status())
```

> **Correlated data**: Faker generates independent columns by design. For correlated / relational synthetic data, pair Faker with SDV (`SDV.md`) or MOSTLY AI (`MOSTLY_AI.md`).

---

## 🔍 Evaluation Checklist

- [ ] **Locale match**: Does the locale reflect your target market?
- [ ] **PII safety**: Output is fake by design; still verify no accidental collisions with real individuals before external sharing.
- [ ] **Performance**: Benchmark for very large volumes (millions of rows); consider Mimesis (`Mimesis.md`) if raw speed matters most.
- [ ] **License**: Faker is MIT-style — confirm at time of use for commercial projects.

---

## 🧭 Where It Fits in Our Stack

| Dimension | Assessment |
|-----------|------------|
| **Core Tech** | Provider-based fake-data generation, locale-aware, extensible provider system |
| **Strengths** | Largest provider/locale ecosystem, mature, huge community, simple API |
| **Weaknesses** | Independent columns only (no correlations), not ML-grade synthesis |
| **Best For** | Base fake-data layer, mocks, lookup seeding, test/demo data |
| **Our Position** | Core base layer per `03_Tech_Stack/Stack.md`; lightweight alternative: Mimesis (`Mimesis.md`) |

See `03_Tech_Stack/Stack.md` and `08_Tools_Platforms/Vendor_Evaluation.md`.

---

## 🔗 Links

- Docs: https://faker.readthedocs.io/en/master/
- GitHub: https://github.com/faker-python/faker
- PyPI: https://pypi.org/project/Faker/

---

*Comparison: `Mimesis.md` covers the fast, zero-dependency alternative — choose Mimesis for speed, Faker for ecosystem breadth.*
