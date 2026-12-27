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

# Domain-specific fake data via custom providers — see 🛠️ Building Custom Providers
# for a full guide on subclassing BaseProvider, weighted selection, correlated
# fields, unique values, locale-aware providers, and replace_provider.
```

> **Correlated data**: Faker generates independent columns by design. For correlated / relational synthetic data, pair Faker with SDV (`SDV.md`) or MOSTLY AI (`MOSTLY_AI.md`).

---

## 🛠️ Building Custom Providers

Faker's provider system lets you add domain-specific fake data so you're not limited to names, addresses, and companies. A provider is a Python class subclassing `faker.providers.BaseProvider`; each public method becomes a `fake.<method>()` call.

### 1. Minimal custom provider

```python
from faker import Faker
from faker.providers import BaseProvider

class ECommerceProvider(BaseProvider):
    def order_status(self):
        return self.random_element(
            ["pending", "paid", "shipped", "delivered", "cancelled"]
        )

    def order_total_usd(self):
        return round(self.pyfloat(min_value=5.0, max_value=5000.0, right_digits=2), 2)

fake = Faker("en_US")
Faker.seed(42)
fake.add_provider(ECommerceProvider)

print(fake.order_status())      # e.g. "shipped"
print(fake.order_total_usd())   # e.g. 1234.56
```

Key points:

- `self` inside a provider method is the `Faker` generator instance, so you get all of Faker's random helpers: `random_element`, `random_int`, `pyfloat`, `pybool`, `word`, `uuid4`, `date_time_between`, etc.
- Method names become the `fake.<method>()` entry point.
- Register with `fake.add_provider(MyProvider)`. Order matters: if two providers define the same method, the **last one added wins**.
- `Faker.seed(...)` makes output deterministic — pin Faker in `uv.lock` for stable fixtures.

### 2. Weighted probabilities

`random_element` accepts a `probabilities` list that must sum to 1.0:

```python
class SaaSProvider(BaseProvider):
    def subscription_plan(self):
        return self.random_element(
            ["starter", "growth", "enterprise"],
            probabilities=[0.6, 0.3, 0.1],
        )

    def churn_risk(self):
        return self.random_element(
            ["low", "medium", "high"],
            probabilities=[0.7, 0.2, 0.1],
        )
```

### 3. Correlated fields within one provider

Because provider methods share `self`, one method can call another — useful for loosely correlated domain data:

```python
class SaaSProvider(BaseProvider):
    PLANS = {"starter": 49, "growth": 199, "enterprise": 999}

    def subscription_plan(self):
        return self.random_element(
            list(self.PLANS),
            probabilities=[0.6, 0.3, 0.1],
        )

    def mrr_usd(self):
        plan = self.subscription_plan()
        base = self.PLANS[plan]
        return round(self.pyfloat(min_value=base * 0.8, max_value=base * 1.2, right_digits=2), 2)

    def churn_risk(self):
        # cheaper plans churn more
        plan = self.subscription_plan()
        if plan == "starter":
            probs = [0.4, 0.3, 0.3]
        elif plan == "growth":
            probs = [0.7, 0.2, 0.1]
        else:
            probs = [0.9, 0.08, 0.02]
        return self.random_element(["low", "medium", "high"], probabilities=probs)

fake = Faker("en_US")
Faker.seed(7)
fake.add_provider(SaaSProvider)

for _ in range(3):
    print(fake.subscription_plan(), fake.mrr_usd(), fake.churn_risk())
```

### 4. Methods that accept arguments

Provider methods can take parameters, making them reusable templates:

```python
class InventoryProvider(BaseProvider):
    def sku(self, prefix="SKU"):
        return f"{prefix}-{self.random_int(min=1000, max=9999)}"

    def price_usd(self):
        return round(self.pyfloat(min_value=5.0, max_value=500.0, right_digits=2), 2)

fake = Faker()
fake.add_provider(InventoryProvider)

print(fake.sku("INV"))   # e.g. INV-4829
print(fake.price_usd())
```

### 5. Unique values

`fake.unique.<method>()` works for custom providers too — Faker tracks which values have been returned and won't repeat until the space is exhausted (`UniqueExhausted` is raised otherwise):

```python
class AccountProvider(BaseProvider):
    def account_number(self):
        return f"ACC-{self.random_int(min=100000, max=999999)}"

fake = Faker()
fake.add_provider(AccountProvider)

numbers = [fake.unique.account_number() for _ in range(50)]
assert len(set(numbers)) == 50
```

Note: `unique` state is per `Faker` instance.

### 6. Locale-aware providers

To make a provider respect locales, create a provider subclass per locale and register the matching one for the active `Faker` instance:

```python
# providers/__init__.py  (your own package)
from faker.providers import BaseProvider


class BaseCityProvider(BaseProvider):
    pass


class en_USCityProvider(BaseCityProvider):
    def city(self):
        return self.random_element(["Springfield", "Shelbyville", "Ogdenville"])


class fr_FRCityProvider(BaseCityProvider):
    def city(self):
        return self.random_element(["Paris", "Lyon", "Marseille"])
```

```python
from faker import Faker
from providers import en_USCityProvider, fr_FRCityProvider

fake_en = Faker("en_US")
fake_en.add_provider(en_USCityProvider)

fake_fr = Faker("fr_FR")
fake_fr.add_provider(fr_FRCityProvider)

print(fake_en.city())   # Springfield / Shelbyville / Ogdenville
print(fake_fr.city())   # Paris / Lyon / Marseille
```

For built-in-style automatic locale resolution (Faker picks the provider class matching `fake.locales`), register provider classes per locale — see Faker's docs on "Custom providers per locale."

### 7. Replacing a built-in provider

Use `replace_provider` instead of `add_provider` to override a built-in formatter entirely:

```python
from faker import Faker
from faker.providers import BaseProvider

class CustomPersonProvider(BaseProvider):
    def name(self):
        return self.random_element(["Alice", "Bob", "Carol"])

fake = Faker()
fake.replace_provider(CustomPersonProvider)

print(fake.name())   # always one of Alice / Bob / Carol
```

### 8. Testing custom providers

Keep providers deterministic and testable by seeding:

```python
import pytest
from faker import Faker
from my_provider import SaaSProvider


def test_subscription_plan_values():
    fake = Faker()
    Faker.seed(1)
    fake.add_provider(SaaSProvider)
    plans = {fake.subscription_plan() for _ in range(200)}
    assert plans <= {"starter", "growth", "enterprise"}


def test_mrr_is_positive():
    fake = Faker()
    Faker.seed(2)
    fake.add_provider(SaaSProvider)
    assert fake.mrr_usd() > 0
```

### 9. Packaging and sharing

If a provider is useful across projects, publish it as a separate PyPI package (like `faker-vehicle` or `faker-healthcare-provider`) and install with `uv add <package>` / `pip install <package>`, then `fake.add_provider(<ProviderClass>)`. Faker's community-provider index requires tests, a PyPI release, an OSI-approved license, no duplication of built-ins, and no profanity/telemetry.

### Gotchas

| Issue | Fix |
|-------|-----|
| Method name collides with built-in | Last provider added wins; use `replace_provider` to override intentionally |
| Non-deterministic output | Call `Faker.seed(...)` before generating; pin Faker version |
| `unique` exhausted | The value space is finite; catch `UniqueExhausted` or widen the space |
| `self` is the generator | Use `self.random_element(...)`, not module-level `random` |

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
