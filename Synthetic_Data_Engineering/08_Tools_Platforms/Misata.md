# Misata — Declarative Synthetic Data for Python

> **Version**: 0.1  
> **Status**: Active  
> **Updated**: 2026-12-25  
> **Source**: [rasinmuhammed/misata](https://github.com/rasinmuhammed/misata)  
> **Package**: `misata` (PyPI)  
> **Best for**: Declarative multi-table synthetic data — state what must be true (revenue curves, channel shares, balances, foreign keys, state machines) and get data that satisfies it exactly, with a verifiable DuckDB certificate

---

## 🎯 What It Is

Misata is a **declarative** synthetic data generator. Instead of training a model on real data, you declare the facts the dataset must hold — monthly revenue, channel shares, balanced ledgers, foreign keys, state machines — and Misata's engine solves for rows that satisfy them exactly, from scratch (no source data, no ML model).

Key differentiators:
- **Outcome-conformant generation**: declared aggregates hit their targets exactly.
- **Full referential integrity** across multi-table schemas.
- **Verifiable proof bundle**: every run emits a DuckDB "certificate" anyone can rerun to validate constraints.
- **Inputs**: a sentence, YAML/dict schema, SQL DDL, or an existing database.
- **Interfaces**: Python API, CLI (`misata`), and an MCP server for AI agents.
- **Performance**: ~250k rows/sec reported on consumer hardware.

Use it when you need **multi-table test data, database seeding, or scenario simulation** where business rules must hold exactly — rather than statistical fidelity to a real dataset.

---

## 📦 Installation

```bash
uv add misata
# or
pip install misata
```

CLI is available as the `misata` command after install.

---

## 🚀 Quick Start

### From a sentence (LLM-assisted intent → schema → data)
```python
from misata import generate

df = generate(
    "a SaaS subscription dataset with customers, plans, invoices, and payments;"
    " monthly recurring revenue of $100K; 3 plan tiers with 50/30/20 channel shares;"
    " every invoice references a real customer and a real plan",
    rows=10_000,
    output="saas_synthetic.parquet",
)
```

### From YAML
```yaml
# schema.yaml
tables:
  customers:
    columns:
      customer_id: uuid
      name: person.full_name
      tier: choice(["starter", "growth", "enterprise"], weights=[0.5, 0.3, 0.2])
  invoices:
    columns:
      invoice_id: uuid
      customer_id: foreign_key(customers.customer_id)
      amount: money(50, 5000)
      status: choice(["paid", "open", "overdue"])
constraints:
  monthly_revenue: 100000
  referential_integrity: true
```

```python
from misata import generate_from_yaml

generate_from_yaml("schema.yaml", rows=10_000, output="synthetic.parquet")
```

### From SQL DDL
```python
from misata import generate_from_ddl

ddl = """
CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  tier TEXT NOT NULL
);
CREATE TABLE invoices (
  invoice_id INTEGER PRIMARY KEY,
  customer_id INTEGER REFERENCES customers(customer_id),
  amount REAL NOT NULL
);
"""

generate_from_ddl(ddl, rows=50_000, output="synthetic.duckdb")
```

### CLI
```bash
misata generate --intent "saas subscription data, $100K MRR, 3 plan tiers" \
    --rows 10000 --output saas.parquet

misata validate --data saas.parquet --certificate cert.duckdb
```

*(Exact flags vary by release — see `misata --help` and the repo's `LANGUAGE.md`.)*

---

## ⚙️ Common Patterns

```python
# Reproducible, auditable run with certificate
from misata import generate

result = generate(
    "retail ledger: stores, products, transactions; balanced books; exact daily revenue",
    rows=250_000,
    certificate=True,           # emits verifiable DuckDB certificate
    output="retail.parquet",
)

# The certificate lets anyone rerun and verify constraints independently
print(result.certificate_path)  # e.g. "retail_certificate.duckdb"
```

---

## 🔍 Evaluation Checklist

- [ ] **Constraint satisfaction**: Do declared aggregates/revenue/channel shares hold exactly?
- [ ] **Referential integrity**: All foreign keys resolve across tables (Misata guarantees by design; verify on output).
- [ ] **Reproducibility**: Can the DuckDB certificate be rerun to regenerate/verify?
- [ ] **Scale**: Rows/sec and memory for your target volume.
- [ ] **Use-case fit**: Misata is rule-driven, not statistical — don't use it when you need ML-grade distributional fidelity to real data (use SDV/MOSTLY AI for that).
- [ ] **License**: Confirm commercial-use terms at time of use.

---

## 🧭 Where It Fits in Our Stack

| Dimension | Assessment |
|-----------|------------|
| **Core Tech** | Declarative constraint solving; declarative inputs (sentence/YAML/DDL/DB); DuckDB-backed verification |
| **Strengths** | Exact constraint satisfaction, referential integrity, auditable certificate, no real data needed, fast |
| **Weaknesses** | Not statistical/ML fidelity; best when business rules matter more than matching a real distribution |
| **Best For** | Database seeding, scenario simulation, rule-bound test data, auditable synthetic data |
| **Our Position** | Strong candidate for public-safety / dispatch scenario simulation where ledgers and state machines must balance exactly |

Complements `SDV.md` (statistical tabular) and `Faker.md`/`Mimesis.md` (programmatic fake data). See `10_Resources/Index.md` for related links.

---

## 🔗 Links

- GitHub: https://github.com/rasinmuhammed/misata
- PyPI: https://pypi.org/project/misata/
- Language spec: https://github.com/rasinmuhammed/misata/blob/main/LANGUAGE.md
- llms.txt: https://github.com/rasinmuhammed/misata/blob/main/llms.txt
- Show HN discussion: https://news.ycombinator.com/item?id=46289055

---
