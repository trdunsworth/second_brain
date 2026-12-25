# Mimesis — Fast Fake Data for Python

> **Version**: 0.1  
> **Status**: Active  
> **Updated**: 2026-12-25  
> **Source**: https://mimesis.name/master/  
> **Package**: `mimesis` (PyPI)  
> **Best for**: Programmatic fake data (names, addresses, text, codes, dates) with locale support; lightweight base layer

---

## 🎯 What It Is

Mimesis is a Python library for generating **fake/mock data** — names, addresses, phone numbers, text, dates, codes, credentials, and more — across many locales. It's conceptually similar to Faker but designed to be fast, dependency-free, and easy to extend.

Use it as a **base layer** for synthetic data: seeding lookup tables, generating realistic-looking names/addresses, or building hybrid pipelines (e.g., Mimesis for demographic columns + SDV for correlated numeric behavior).

---

## 📦 Installation

```bash
uv add mimesis
# or
pip install mimesis
```

No external dependencies; pure Python.

---

## 🚀 Quick Start

```python
from mimesis import Person, Address, Text, Datetime, Code
from mimesis.enums import Gender
from mimesis.locales import Locale

person = Person(Locale.EN_US)
address = Address(Locale.EN_US)
text = Text(Locale.EN_US)
dt = Datetime(Locale.EN_US)

# Single values
print(person.full_name(gender=Gender.FEMALE))   # e.g. "Maria Garcia"
print(address.city())                            # e.g. "Springfield"
print(address.address())                         # street address
print(person.email())                            # e.g. "maria@example.com"
print(text.word())                               # random word
print(text.sentence())                           # random sentence
print(dt.date())                                 # random date
print(person.birthdate())                        # random birthdate

# Identifiers / codes
print(Code().imei())                             # IMEI
print(Code().isbn())                             # ISBN
```

**Common providers**
| Provider | Example output |
|----------|----------------|
| `Person` | full_name, name, surname, email, username, birthdate, gender |
| `Address` | city, country, address, postal_code, state, street_name |
| `Text` | word, sentence, paragraph, title, quote |
| `Datetime` | date, time, datetime, year, century |
| `Code` | imei, ean, isbn, pin, password, custom_code |
| `Finance` | price, currency_code, bitcoin_address, iban |
| `Internet` | user_agent, ip_v4, mac_address, url, email |

---

## ⚙️ Common Patterns

```python
# Generate a DataFrame of fake users
from mimesis import Person, Address
import polars as pl

person = Person(Locale.EN_US)
address = Address(Locale.EN_US)

rows = [
    {
        "name": person.full_name(),
        "email": person.email(),
        "city": address.city(),
        "country": address.country(),
    }
    for _ in range(10_000)
]
df = pl.DataFrame(rows)

# Mix locales
person_fr = Person(Locale.FR_FR)
print(person_fr.full_name())   # French name

# Seeding for reproducibility (mimesis uses a seeded random under the hood)
from mimesis import random as mimesis_random
mimesis_random.seed(42)
```

---

## 🔍 Evaluation Checklist

- [ ] **Locale coverage**: Does the locale match your target market/dataset?
- [ ] **PII safety**: Output is fake by design, but still treat as synthetic — verify no collisions with real individuals.
- [ ] **Performance**: Mimesis is fast; benchmark if generating tens of millions of rows.
- [ ] **License**: MIT — permissive for commercial use (confirm at time of use).

---

## 🧭 Where It Fits in Our Stack

| Dimension        | Assessment                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------------ |
| **Core Tech**    | Deterministic/random fake-data providers, locale-aware, pure Python                              |
| **Strengths**    | Fast, zero dependencies, broad locale/provider coverage, simple API                              |
| **Weaknesses**   | No statistical modeling or correlations; not for ML-grade tabular synthesis                      |
| **Best For**     | Lookup/demographic seeding, mock APIs, test data, base layer in hybrid pipelines                 |
| **Our Position** | Listed as "Base layer" in `03_Tech_Stack/Stack.md`; pairs with SDV/MOSTLY AI for correlated data |

See `03_Tech_Stack/Stack.md` (Faker row — Mimesis is the lightweight alternative to Faker) and `08_Tools_Platforms/Vendor_Evaluation.md` (open-source table).

---

## 🔗 Links

- Home/docs: https://mimesis.name/master/
- GitHub: https://github.com/lkgege/mimesis
- PyPI: https://pypi.org/project/mimesis/

---

*Comparison: `Faker.md` covers the other leading fake-data library; choose Mimesis for speed/zero-deps, Faker for the largest provider/locale ecosystem and community.*
