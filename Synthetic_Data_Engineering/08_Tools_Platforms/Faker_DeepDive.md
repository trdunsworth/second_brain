# Faker — Deep Dive & Evaluation Examples

> **Version**: 0.1  
> **Status**: Draft  
> **Updated**: 2026-12-25  
> **Source**: https://faker.readthedocs.io/en/master/  
> **Package**: `Faker` (PyPI) · MIT-style license  
> **Purpose**: Catalog every option (built-in + community), then runnable examples to evaluate fit for future synthetic-data work.

---

## 1. Provider Options

### 1.1 Built-in providers (core)

Faker ships with ~40 built-in providers. The most-used categories:

| Provider | Entry point | Typical output |
|----------|-------------|----------------|
| `person` | `fake.name()`, `fake.first_name()`, `fake.last_name()`, `fake.email()`, `fake.username()`, `fake.birthdate()`, `fake.gender()` | "Jane Doe", "jane.doe@example.com" |
| `address` | `fake.address()`, `fake.city()`, `fake.country()`, `fake.postalcode()`, `fake.street_address()`, `fake.latitude()`, `fake.longitude()` | "123 Main St", "Springfield", "US" |
| `company` | `fake.company()`, `fake.bs()`, `fake.catch_phrase()`, `fake.job()` | "Acme Corp", "Leverage agile synergies" |
| `internet` | `fake.email()`, `fake.domain_name()`, `fake.url()`, `fake.user_agent()`, `fake.ip_v4()`, `fake.ip_v6()`, `fake.mac_address()` | "https://example.com", "192.0.2.10" |
| `date_time` | `fake.date()`, `fake.time()`, `fake.date_time_between()`, `fake.year()`, `fake.month_name()` | "2024-01-15", "2023-03-10 14:30:00" |
| `phone_number` | `fake.phone_number()`, `fake.msisdn()` | "+1-555-0199" |
| `misc` | `fake.uuid4()`, `fake.password()`, `fake.md5()`, `fake.sha1()`, `fake.boolean()`, `fake.null_boolean()` | "550e8400-e29b-41d4..." |
| `file` | `fake.file_name()`, `fake.file_extension()`, `fake.mime_type()`, `fake.file_path()` | "report.pdf", "application/json" |
| `lorem` | `fake.word()`, `fake.sentence()`, `fake.paragraph()`, `fake.text()` | "lorem ipsum dolor" |
| `color` | `fake.color_name()`, `fake.hex_color()`, `fake.rgb_color()` | "blue", "#a1b2c3" |
| `ssn` / `profile` | `fake.ssn()`, `fake.profile()` | SSN, full person dict |
| `credit_card` | `fake.credit_card_number()`, `fake.credit_card_provider()`, `fake.credit_card_expire()` | "4111-1111-1111-1111" |
| `currency` | `fake.currency_code()`, `fake.currency_name()`, `fake.cryptocurrency()` | "USD", "Bitcoin" |
| `geo` | `fake.local_latlng()`, `fake.location_on_land()` | coordinates |
| `python` | `fake.pybool()`, `fake.pyint()`, `fake.pyfloat()`, `fake.pydict()`, `fake.pylist()`, `fake.pytuple()` | Python-native structures |
| `barcode` | `fake.ean()`, `fake.ean13()`, `fake.isbn13()` | "5901234123457" |
| `automotive` | `fake.license_plate()`, `fake.vin()` | "VIN1234567890" |

Full reference: https://faker.readthedocs.io/en/master/providers/index.html

---

### 1.2 Community / third-party providers

Faker maintains an official community-provider index (https://faker.readthedocs.io/en/master/communityproviders.html). Install each separately via `uv add <package>` / `pip install <package>`.

| Community provider | Package (PyPI) | Best for |
|--------------------|----------------|----------|
| AI Provider | `faker-ai-provider` | Fake AI/ML models, companies, datasets |
| Airtravel | `faker_airtravel` | Airport names/codes, flights |
| Biology | `faker_biology` | Biology / life-science data |
| Credit Score | `faker-credit-score` | Credit-score test data |
| CTI | `faker-cti` | STIX 2.1, MITRE ATT&CK, TLP, CVE |
| Datasets | `faker-datasets` | Build providers from your own datasets |
| Ecommerce | `faker-ecommerce-provider` | Products, orders |
| Education | `faker_education` | School names/info |
| Faker File | `faker-file` | Files with fake content |
| Geoscience | `faker-geoscience` | Earth-science data |
| Healthcare | `faker-healthcare-provider` | Diseases, ICD-10, medications (multi-language) |
| Market Data | `faker-marketdata` | SEDOL, CUSIP, ISIN |
| Microservice | `faker-microservice` | Fake microservice names |
| Music | `faker_music` | Genres, subgenres, instruments |
| Observability | `faker-observability-provider` | Logs, OpenTelemetry traces, k8s metadata |
| Posts | `mdgen` | Markdown posts |
| PySpark | `faker_pyspark` | PySpark DataFrame + schema |
| Vehicle | `faker_vehicle` | Year / make / model |
| WebProvider | `faker_web` | Mime-types, server versions |
| Wi-Fi ESSID | `faker-wifi-essid` | Wi-Fi network names |
| Optional | `optional_faker` | Make any value optionally None |
| Presidio NER | `presidio-evaluator` | NER training datasets |
| Security | `faker-security` | CVSS, CVE |
| Scientific | `faker-researcher-ids` | Scopus, ORCID |
| Sci Fi | `faker-galactic` | Sci-fi universe data |
| Japanese (extended) | `faker-ja-extended` | Japanese postal addresses, 140k+ surnames |
| Vedic Astrology | `faker-vedic-astrology-birth-chart` | Birth charts, nakshatras |

**Community-provider inclusion requirements** (from Faker docs): tests, PyPI-published, OSI-approved license, no duplication of built-ins, no profanity/telemetry.

---

### 1.3 Localization

Faker supports 100+ locales. Pass one or more at construction:

```python
from faker import Faker

fake_en = Faker("en_US")
fake_fr = Faker("fr_FR")
fake_multi = Faker(["en_US", "de_DE", "fr_FR"])
```

Each `fake.X()` then draws from the active locale set. See https://faker.readthedocs.io/en/master/locales.html

---

### 1.4 Reproducibility (seeding)

```python
from faker import Faker

Faker.seed(12345)
fake = Faker()
print(fake.name())   # deterministic for this Faker version + seed
```

Note: output is deterministic per (Faker version, seed, call order). Pin Faker in `uv.lock` if you rely on reproducible fixtures.

---

## 2. Evaluation Examples

Each block below is copy-runnable. They target realistic synthetic-data engineering tasks:
1. Basic demographic row
2. Polars DataFrame at scale
3. Relational parent/child (customer → orders)
4. Unique constraint handling
5. Custom provider (domain-specific)
6. Community provider (vehicle)
7. Localization comparison
8. Timing benchmark

### 2.1 Setup

```bash
uv add Faker polars
```

### 2.2 Example A — Basic demographic record

```python
from faker import Faker

fake = Faker("en_US")
Faker.seed(42)

record = {
    "customer_id": fake.uuid4(),
    "full_name": fake.name(),
    "email": fake.email(),
    "phone": fake.phone_number(),
    "street": fake.street_address(),
    "city": fake.city(),
    "state": fake.state(),
    "postal_code": fake.postalcode(),
    "country": fake.country(),
    "job": fake.job(),
    "company": fake.company(),
    "birthdate": str(fake.date_of_birth(minimum_age=18, maximum_age=85)),
    "created_at": fake.iso8601(),
}

print(record)
```

### 2.3 Example B — Polars DataFrame at scale (100k rows)

```python
from faker import Faker
import polars as pl
import time

fake = Faker("en_US")
Faker.seed(7)

def make_row(_):
    return {
        "customer_id": fake.uuid4(),
        "full_name": fake.name(),
        "email": fake.email(),
        "city": fake.city(),
        "country": fake.country(),
        "job": fake.job(),
        "created_at": fake.date_time_between(start_date="-2y", end_date="now").isoformat(),
    }

t0 = time.perf_counter()
rows = [make_row(i) for i in range(100_000)]
df = pl.DataFrame(rows)
t1 = time.perf_counter()

print(f"Rows: {len(df)} | Columns: {df.columns}")
print(f"Elapsed: {t1 - t0:.3f}s ({len(df)/(t1-t0):,.0f} rows/sec)")
print(df.head(3))
```

### 2.4 Example C — Relational parent/child (customers → orders)

Faker columns are independent by design, so referential integrity must be wired manually:

```python
from faker import Faker
import polars as pl

fake = Faker("en_US")
Faker.seed(99)

n_customers = 1_000
n_orders = 5_000

customers = pl.DataFrame([
    {
        "customer_id": f"CUST-{i:06d}",
        "full_name": fake.name(),
        "email": fake.email(),
        "city": fake.city(),
        "country": fake.country(),
    }
    for i in range(1, n_customers + 1)
])

customer_ids = customers["customer_id"].to_list()

orders = pl.DataFrame([
    {
        "order_id": f"ORD-{i:07d}",
        "customer_id": fake.random_element(customer_ids),   # FK → real customer
        "amount": round(fake.pyfloat(min_value=5, max_value=5000, right_digits=2), 2),
        "status": fake.random_element(["pending", "shipped", "delivered", "cancelled"]),
        "ordered_at": fake.date_time_between(start_date="-1y", end_date="now").isoformat(),
    }
    for i in range(1, n_orders + 1)
])

print(customers.head(2))
print(orders.head(2))
print(f"Customers: {len(customers)}, Orders: {len(orders)}")
```

> **Note**: Faker generates independent columns. For correlated relational data (e.g., order amounts linked to customer tier), pair Faker with SDV (`SDV.md`) or post-process with logic.

### 2.5 Example D — Unique values

```python
from faker import Faker

fake = Faker("en_US")
Faker.seed(1)

emails = [fake.unique.email() for _ in range(100)]
assert len(set(emails)) == 100   # guaranteed unique within this Faker instance
print(emails[:5])
```

`fake.unique.` works for most providers; it throws `UniqueExhausted` if the space is depleted.

### 2.6 Example E — Custom providers (domain-specific fake data)

Faker lets you add your own providers by subclassing `faker.providers.BaseProvider`. Each public method becomes a `fake.<method>()` call, and `self` is the `Faker` generator, so you can use all of Faker's random helpers.

#### E1 — Minimal provider + weighted selection

```python
from faker import Faker
from faker.providers import BaseProvider

class SaaSProvider(BaseProvider):
    def subscription_plan(self):
        return self.random_element(
            ["starter", "growth", "enterprise"],
            probabilities=[0.6, 0.3, 0.1],
        )

    def mrr_usd(self):
        base = {"starter": 49, "growth": 199, "enterprise": 999}[self.subscription_plan()]
        return round(self.pyfloat(min_value=base * 0.8, max_value=base * 1.2, right_digits=2), 2)

    def churn_risk(self):
        return self.random_element(
            ["low", "medium", "high"],
            probabilities=[0.7, 0.2, 0.1],
        )

fake = Faker("en_US")
Faker.seed(11)
fake.add_provider(SaaSProvider)

for _ in range(3):
    print(fake.subscription_plan(), fake.mrr_usd(), fake.churn_risk())
# starter 44.10 low
# enterprise 1078.20 low
# growth 218.90 medium
```

#### E2 — Provider methods that accept arguments

```python
class InventoryProvider(BaseProvider):
    def sku(self, prefix="SKU"):
        return f"{prefix}-{self.random_int(min=1000, max=9999)}"

    def price_usd(self):
        return round(self.pyfloat(min_value=5.0, max_value=500.0, right_digits=2), 2)

fake = Faker()
fake.add_provider(InventoryProvider)

print(fake.sku("INV"))   # e.g. INV-4829
print(fake.price_usd())  # e.g. 123.45
```

#### E3 — Unique values for custom providers

`fake.unique.<method>()` tracks returned values and won't repeat until the space is exhausted (`UniqueExhausted` otherwise). State is per `Faker` instance.

```python
class AccountProvider(BaseProvider):
    def account_number(self):
        return f"ACC-{self.random_int(min=100000, max=999999)}"

fake = Faker()
fake.add_provider(AccountProvider)

numbers = [fake.unique.account_number() for _ in range(50)]
assert len(set(numbers)) == 50
```

#### E4 — Locale-aware providers

Register a matching provider subclass per locale:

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

#### E5 — Replacing a built-in provider

Use `replace_provider` to override a built-in formatter entirely:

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

#### Gotchas

| Issue | Fix |
|-------|-----|
| Method name collides with built-in | Last provider added wins; use `replace_provider` to override intentionally |
| Non-deterministic output | Call `Faker.seed(...)` before generating; pin Faker version |
| `unique` exhausted | The value space is finite; catch `UniqueExhausted` or widen the space |
| `self` is the generator | Use `self.random_element(...)`, not module-level `random` |

For a concise reference (installation, common providers, stack placement), see `Faker.md` — including its full "Building Custom Providers" section.

---

### 2.7 Example F — Community provider (vehicle)

```bash
uv add faker-vehicle
```

```python
from faker import Faker
from faker_vehicle import VehicleProvider

fake = Faker("en_US")
fake.add_provider(VehicleProvider)

for _ in range(3):
    print(fake.vehicle_year_make_model())   # e.g. "2019 Toyota Camry"
    print(fake.vehicle_vin())
```

### 2.8 Example G — Localization comparison

```python
from faker import Faker

for loc in ["en_US", "fr_FR", "de_DE", "ja_JP", "es_MX"]:
    fake = Faker(loc)
    print(f"{loc:8} | {fake.name():25} | {fake.address().replace(chr(10), ', ')}")
```

### 2.9 Example H — Timing benchmark (1M rows, lightweight providers only)

```python
from faker import Faker
import time

fake = Faker("en_US")
Faker.seed(5)

t0 = time.perf_counter()
for _ in range(1_000_000):
    _ = fake.name()
t1 = time.perf_counter()
print(f"1M fake.name(): {t1-t0:.3f}s ({1_000_000/(t1-t0):,.0f} rows/sec)")
```

---

## 3. Evaluation Scorecard

| Criterion | Faker | Notes |
|-----------|-------|-------|
| **Data domain** | Demographic / identity / contact / business | Excellent base layer |
| **Correlations / relational integrity** | ❌ None (independent columns) | Wire FKs manually; pair with SDV/MOSTLY AI for correlated tabular |
| **Localization** | ✅ 100+ locales | Strong |
| **Seeding / reproducibility** | ✅ Per-instance seed | Pin version for stable fixtures |
| **Unique constraints** | ✅ `fake.unique.` | Good |
| **Community ecosystem** | ✅ 25+ official community providers | Domain-specific extensions available |
| **Performance** | ⚠️ Moderate (~100k–1M simple rows/sec) | Fine for test data; benchmark for very large volumes |
| **License** | MIT-style | Permissive |
| **Best fit** | Mock APIs, lookup seeding, demo data, base fake layer | Not for ML-grade correlated synthesis |

**Verdict for DMA**: Keep Faker as the **base fake-data layer** (per `03_Tech_Stack/Stack.md`). Use for demographic columns, mock APIs, and seeding. Use SDV/MOSTLY AI when downstream utility/correlation matters. Consider Mimesis (`Mimesis.md`) when raw speed or zero dependencies matter more than locale breadth.

---

## 4. Quick decision: Faker vs. Mimesis

| Situation | Choose |
|-----------|--------|
| Need the widest locale set + largest community provider ecosystem | **Faker** |
| Need maximum speed, zero dependencies, simpler API | **Mimesis** |
| Need correlated / relational / ML-grade synthetic data | Neither — use SDV / MOSTLY AI, with Faker/Mimesis only for base columns |
| Need domain-specific fake data (healthcare, vehicle, CTI, observability) | **Faker** (community providers) |

---

*Companion: `Mimesis_DeepDive.md` for the lightweight alternative. Stack placement: `03_Tech_Stack/Stack.md`. Vendor context: `08_Tools_Platforms/Vendor_Evaluation.md`.*
