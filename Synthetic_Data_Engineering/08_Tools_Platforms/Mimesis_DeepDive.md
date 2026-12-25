# Mimesis — Deep Dive & Evaluation Examples

> **Version**: 0.1  
> **Status**: Draft  
> **Updated**: 2026-12-25  
> **Source**: https://mimesis.name/master/  
> **Package**: `mimesis` (PyPI) · MIT license  
> **Purpose**: Catalog every option (built-in providers, universal vs locale-dependent, Generic, custom providers, schema), then runnable examples to evaluate fit for future synthetic-data work.

---

## 1. Provider Options

Mimesis groups providers into two types:

- **Locale-dependent (localized)** — need a `Locale`; load JSON data per locale. Reuse instances (recreating many increases memory — see issue #968).
- **Locale-independent (universal)** — no locale argument; passing one raises `TypeError`.

### 1.1 Locale-dependent providers

| Provider | Key methods | Example output |
|----------|-------------|----------------|
| `Address` | `address()`, `city()`, `country()`, `postal_code()`, `street_name()`, `state()`, `latitude()`, `longitude()` | "123 Main St", "Springfield", "US" |
| `Person` | `name()`, `first_name()`, `last_name()`, `full_name(gender=)`, `email()`, `username()`, `birthdate()`, `gender()`, `age()`, `height()`, `weight()` | "Jane Doe", "jane@example.com" |
| `Datetime` | `date()`, `time()`, `datetime()`, `year()`, `month()`, `day_of_week()`, `month_name()` | "2024-01-15", "14:30:00" |
| `Text` | `word()`, `words(quantity=)`, `sentence()`, `text()`, `title()`, `quote()`, `color()`, `hex_color()`, `rgb_color()`, `emoji()`, `alphabet()`, `answer()`, `level()` | "lorem", "#a1b2c3", "😀" |
| `Food` | `fruit()`, `vegetable()`, `drink()`, `meal()`, `dish()`, `ingredient()` | "Limón" (es), "Apple" |

More localized providers exist; full list at https://mimesis.name/master/api.html (Localized Providers section) and https://mimesis.name/master/locales.html

**Supported locales (35)**: ar, az, cs, da, de (de_AT, de_CH), el, en (en_AU, en_CA, en_GB), es (es_ML, es_MX), et, fa, fi, fr, hr, hu, is, it, ja, kk, ko, nl (nl_BE), no, pl, pt (pt_BR), ru, sk, sv, tr, uk, zh (+ DEFAULT).

### 1.2 Universal (locale-independent) providers

| Provider | Key methods | Example output |
|----------|-------------|----------------|
| `BinaryFile` | `audio()`, `compressed()`, `document()`, `image()`, `video()` | bytes |
| `Code` | `ean()`, `imei()`, `isbn()`, `issn()`, `locale_code()`, `pin()` | "353918052107063", "978-0-123456-78-9" |
| `Choice` | `choice(seq)` | picked element |
| `Cryptographic` | `api_key()`, `certificate_fingerprint()`, `hash()`, `jwt()`, `mnemonic_phrase()`, `token_bytes()`, `token_hex()`, `token_urlsafe()`, `uuid()`, `uuid_object()` | "a1b2c3...", "eyJ..." |
| `Development` | `boolean()`, `calver()`, `ility()`, `os()`, `programming_language()`, `software_license()`, `stage()`, `system_quality_attribute()`, `version()` | "Python", "MIT", "1.2.3" |
| `File` | `extension()`, `file_name()`, `mime_type()`, `size()` | "report.pdf", "application/json" |
| `Hardware` | `cpu()`, `cpu_codename()`, `cpu_frequency()`, `generation()`, `graphics()`, `manufacturer()`, `phone_model()`, `ram_size()`, `ram_type()`, `resolution()`, `screen_size()`, `ssd_or_hdd()` | "Intel Core i7", "1920x1080" |
| `Internet` | `asn()`, `cloud_region()`, `content_type()`, `dsn()`, `hostname()`, `http_method()`, `http_request_headers()`, `http_response_headers()`, `http_status_code()`, `http_status_message()`, `ip_v4()`, `ip_v4_cidr()`, `ip_v4_object()`, `ip_v4_with_port()`, `ip_v6()`, `ip_v6_cidr()`, `ip_v6_object()`, `mac_address()`, `path()`, `port()`, `public_dns()`, `query_parameters()`, `query_string()`, `slug()`, `special_ip_v4()`, `tld()`, `top_level_domain()`, `uri()`, `url()`, `user_agent()` | "192.0.2.10", "https://example.com" |
| `Numeric` | `complex_number()`, `complexes()`, `decimal_number()`, `decimals()`, `float_number()`, `floats()`, `increment()`, `integer_number()`, `integers()`, `matrix()` | 3.14, [1,2,3] |
| `Path` | `dev_dir()`, `home()`, `project_dir()`, `root()`, `user()`, `users_folder()` | "/home/user" |
| `Payment` | `bitcoin_address()`, `cid()`, `credit_card_expiration_date()`, `credit_card_network()`, `credit_card_number()`, `credit_card_owner()`, `cvv()`, `ethereum_address()` | "4111-1111-1111-1111" |
| `Science` | `dna_sequence()`, `rna_sequence()` | "ATGC", "AUGC" |
| `Transport` | `airplane()`, `car()`, `manufacturer()`, `vehicle_registration_code()` | "Toyota", "ABC-1234" |

Full reference: https://mimesis.name/master/api.html

---

### 1.3 The `Generic` accessor

Access many providers through one object:

```python
from mimesis import Generic
from mimesis.locales import Locale

g = Generic(locale=Locale.ES)
g.datetime.month()      # 'Agosto'
g.code.imei()           # locale-independent
g.food.fruit()          # 'Limón'
```

Each provider is instantiated lazily on first access.

---

### 1.4 Custom providers

Two extension points:

1. **`BaseProvider`** — programmatic methods (no JSON data).
2. **`BaseDataProvider`** — locale-specific JSON files (same pattern as built-ins).

Registration modes via `Meta.auto_register`:
- `False` (recommended for apps/tests): attach explicitly with `generic.add_provider()`.
- `True` (default): auto-registers in `ProviderRegistry`; appears on every `Generic`/`Field` created after import.

See `Mimesis.md` for the short version; full step-by-step is in the official providers guide.

---

### 1.5 Schema / Field-based generation

Mimesis has a declarative schema system for structured records:

- `Field(locale)` — callable that generates one value per field name: `field("person.name")`
- `Fieldset` — group of fields
- `Schema(schema)` — list of field-callables; `.create(iterations=)`, `.to_csv()`, `.to_json()`, `.to_pickle()`, `.map()`, `.with_context()`
- `keys` module — post-transforms: `apply_if`, `base64_encode`, `camel_case`, `hash_with`, `join`, `kebab_case`, `maybe`, `pipe`, `prefix`, `redact`, `remove_whitespace`, `reverse`, `romanize`, `slugify`
- `SchemaBuilder` / `SchemaRef` — references between fields, nested schemas, weighted choices

---

### 1.6 Seeding / reproducibility

Mimesis uses a custom `mimesis.random.Random` (subclass of `random.Random`).

```python
from mimesis.random import seed

seed(42)                     # global seed
# or per-provider via Generic(seed=...)
```

Output is deterministic per (version, seed, call order). Pin `mimesis` in `uv.lock` for stable fixtures.

---

## 2. Evaluation Examples

Each block is copy-runnable. Targets realistic synthetic-data engineering tasks:
1. Basic record (locale-dependent + universal)
2. `Generic` accessor
3. Polars DataFrame at scale
4. Relational parent/child (with manual FK wiring)
5. Custom provider (`BaseProvider`, `auto_register=False`)
6. Custom data provider (`BaseDataProvider` + JSON)
7. Schema-based generation (`Field` + `Schema`)
8. Localization comparison
9. Timing benchmark

### 2.1 Setup

```bash
uv add mimesis polars
```

### 2.2 Example A — Basic record

```python
from mimesis import Person, Address, Datetime, Code, Internet
from mimesis.locales import Locale

person = Person(Locale.EN_US)
address = Address(Locale.EN_US)
dt = Datetime(Locale.EN_US)
code = Code()                    # universal — no locale
internet = Internet(Locale.EN_US)

record = {
    "customer_id": code.uuid(),
    "full_name": person.full_name(gender="female"),   # depends on provider signature
    "email": person.email(),
    "phone": person.telephone() if hasattr(person, "telephone") else internet.telephone() if hasattr(internet, "telephone") else "N/A",
    "street": address.street_name(),
    "city": address.city(),
    "country": address.country(),
    "postal_code": address.postal_code(),
    "created_at": dt.datetime().isoformat(),
    "ip": internet.ip_v4(),
    "imei": code.imei(),
}

print(record)
```

> Tip: method names vary slightly by version (e.g., `telephone` may live under `Person` or `Internet`). Check `dir(provider)` or the API reference.

### 2.3 Example B — Generic accessor (multiple locales in one object)

```python
from mimesis import Generic
from mimesis.locales import Locale

g = Generic(locale=Locale.FR_FR)

print(g.person.full_name())     # French name
print(g.address.city())         # French city
print(g.code.imei())            # locale-independent
print(g.datetime.month())       # French month name
```

### 2.4 Example C — Polars DataFrame at scale (100k rows)

```python
from mimesis import Person, Address, Code
from mimesis.locales import Locale
import polars as pl
import time

person = Person(Locale.EN_US)
address = Address(Locale.EN_US)
code = Code()

def make_row(_):
    return {
        "customer_id": code.uuid(),
        "full_name": person.full_name(),
        "email": person.email(),
        "city": address.city(),
        "country": address.country(),
        "job": person.occupation() if hasattr(person, "occupation") else "engineer",
        "created_at": person.birthdate().isoformat() if hasattr(person, "birthdate") else "2024-01-01",
    }

t0 = time.perf_counter()
rows = [make_row(i) for i in range(100_000)]
df = pl.DataFrame(rows)
t1 = time.perf_counter()

print(f"Rows: {len(df)} | Cols: {df.columns}")
print(f"Elapsed: {t1 - t0:.3f}s ({len(df)/(t1-t0):,.0f} rows/sec)")
print(df.head(3))
```

### 2.5 Example D — Relational parent/child (customers → orders)

Mimesis, like Faker, generates independent columns — wire FKs manually:

```python
from mimesis import Person, Address, Code, Numeric
from mimesis.locales import Locale
import polars as pl

person = Person(Locale.EN_US)
address = Address(Locale.EN_US)
code = Code()
numeric = Numeric()

n_customers = 1_000
n_orders = 5_000

customers = pl.DataFrame([
    {
        "customer_id": f"CUST-{i:06d}",
        "full_name": person.full_name(),
        "email": person.email(),
        "city": address.city(),
        "country": address.country(),
    }
    for i in range(1, n_customers + 1)
])

customer_ids = customers["customer_id"].to_list()
statuses = ["pending", "shipped", "delivered", "cancelled"]

orders = pl.DataFrame([
    {
        "order_id": f"ORD-{i:07d}",
        "customer_id": numeric.choice(customer_ids),   # FK → real customer
        "amount": round(numeric.float_number(5, 5000, precision=2), 2),
        "status": numeric.choice(statuses),
        "ordered_at": person.birthdate().isoformat() if hasattr(person, "birthdate") else "2024-01-01",
    }
    for i in range(1, n_orders + 1)
])

print(f"Customers: {len(customers)}, Orders: {len(orders)}")
print(orders.head(2))
```

> **Note**: `numeric.choice()` returns one element; use it for categorical/FK selection. For correlated data (e.g., amount by customer tier), post-process or pair with SDV/MOSTLY AI.

### 2.6 Example E — Custom provider (`BaseProvider`, explicit attach)

```python
from mimesis import Generic
from mimesis.locales import Locale
from mimesis.providers.base import BaseProvider

class SaaSProvider(BaseProvider):
    class Meta:
        name = "saas"
        auto_register = False   # recommended for app code

    def subscription_plan(self):
        return self.random.choice(["starter", "growth", "enterprise"])

    def mrr_usd(self):
        plan = self.subscription_plan()
        base = {"starter": 49, "growth": 199, "enterprise": 999}[plan]
        return round(self.random.uniform(base * 0.8, base * 1.2), 2)

    def churn_risk(self):
        return self.random.choice(["low", "medium", "high"])

generic = Generic(locale=Locale.DEFAULT)
generic.add_provider(SaaSProvider)

for _ in range(3):
    print(generic.saas.subscription_plan(),
          generic.saas.mrr_usd(),
          generic.saas.churn_risk())
```

### 2.7 Example F — Custom data provider (`BaseDataProvider` + JSON)

```python
import json
from pathlib import Path
from mimesis import BaseDataProvider
from mimesis.locales import Locale

# Step 1-2: data dir + JSON
datadir = Path("/tmp/mimesis_custom")
(datadir / "en").mkdir(parents=True, exist_ok=True)
(datadir / "en" / "tiers.json").write_text(json.dumps({
    "tiers": ["starter", "growth", "enterprise", "partner"]
}))

# Step 3: subclass
class TiersProvider(BaseDataProvider):
    class Meta:
        name = "tiers"
        datafile = "tiers.json"
        datadir = datadir
        auto_register = False

    def tier(self) -> str:
        return self.random.choice(self._extract(["tiers"]))

# Step 4: use directly
provider = TiersProvider(Locale.EN)
print(provider.tier())

# Or attach to Generic (pass locale explicitly — add_provider does NOT copy Generic.locale)
from mimesis import Generic
generic = Generic(locale=Locale.EN)
generic.add_provider(TiersProvider, locale=Locale.EN)
print(generic.tiers.tier())
```

### 2.8 Example G — Schema-based generation (`Field` + `Schema`)

```python
from mimesis import Field, Schema
from mimesis.locales import Locale
from mimesis.keys import slugify, lowercase

field = Field(locale=Locale.EN_US, seed=42)

schema = Schema(schema=lambda: {
    "customer_id": field("code.uuid"),
    "full_name": field("person.name"),
    "email": field("person.email"),
    "city": field("address.city"),
    "slug": field("text.word", key=slugify),   # post-transform
    "status": field("development.stage"),
})

data = schema.create(iterations=5)
import json
print(json.dumps(data, indent=2)[:800])
```

Other schema output: `.to_csv(path)`, `.to_json(path)`, `.to_pickle(path)`, `.map(func)`, `.with_context(ctx)`.

### 2.9 Example H — Localization comparison

```python
from mimesis import Person, Address
from mimesis.locales import Locale

for loc in [Locale.EN_US, Locale.FR_FR, Locale.DE_DE, Locale.JA_JA, Locale.ES_MX]:
    p = Person(loc)
    a = Address(loc)
    print(f"{str(loc):10} | {p.full_name():24} | {a.city()}")
```

### 2.10 Example I — Timing benchmark (1M simple values)

```python
from mimesis import Person
from mimesis.locales import Locale
import time

person = Person(Locale.EN_US)

t0 = time.perf_counter()
for _ in range(1_000_000):
    _ = person.name()
t1 = time.perf_counter()
print(f"1M person.name(): {t1-t0:.3f}s ({1_000_000/(t1-t0):,.0f} rows/sec)")
```

---

## 3. Evaluation Scorecard

| Criterion | Mimesis | Notes |
|-----------|---------|-------|
| **Data domain** | Demographic, address, internet, code, payment, hardware, science, transport | Broad, no ML modeling |
| **Correlations / relational integrity** | ❌ None (independent columns) | Wire FKs manually; pair with SDV/MOSTLY AI for correlated tabular |
| **Localization** | ✅ 35 locales | Good coverage, fewer than Faker's 100+ |
| **Seeding / reproducibility** | ✅ `mimesis.random.seed` + per-provider | Pin version for stable fixtures |
| **Unique constraints** | ⚠️ No built-in `unique.` | Implement dedupe yourself |
| **Custom providers** | ✅ `BaseProvider` + `BaseDataProvider` (JSON) | Flexible, registry-based |
| **Schema generation** | ✅ `Field`/`Fieldset`/`Schema` with key transforms | Declarative structured output (CSV/JSON/pickle) |
| **Performance** | ✅ Fast, zero dependencies, pure Python | Typically faster than Faker for simple values |
| **License** | MIT | Permissive |
| **Best fit** | Mock APIs, lookup seeding, demo data, high-volume simple fake data, schema-based fixtures | Not for ML-grade correlated synthesis |

**Verdict for DMA**: Strong candidate when **speed** and **zero dependencies** matter more than Faker's wider locale/community ecosystem. Use for demographic columns, mock APIs, and schema-based fixtures. Use SDV/MOSTLY AI when downstream utility/correlation matters.

---

## 4. Quick decision: Faker vs. Mimesis

| Situation | Choose |
|-----------|--------|
| Widest locale set (100+) + largest community provider ecosystem (healthcare, vehicle, CTI, observability, etc.) | **Faker** (`Faker_DeepDive.md`) |
| Maximum speed, zero dependencies, simpler API, built-in schema system | **Mimesis** (this note) |
| Correlated / relational / ML-grade synthetic data | Neither — use SDV / MOSTLY AI, with Faker/Mimesis only for base demographic columns |
| Domain-specific fake data via community plugins | **Faker** |
| Declarative schema + key-transform pipeline in one library | **Mimesis** |

---

*Companion: `Faker_DeepDive.md` for the ecosystem-rich alternative. Stack placement: `03_Tech_Stack/Stack.md`. Vendor context: `08_Tools_Platforms/Vendor_Evaluation.md`. Resources index: `10_Resources/Index.md`.*
