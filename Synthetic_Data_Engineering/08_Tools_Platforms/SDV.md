# SDV — Synthetic Data Vault (Tabular & Relational)

> **Version**: 0.1  
> **Status**: Core (Production)  
> **Updated**: 2026-12-25  
> **Source**: [sdv-dev/sdv](https://github.com/sdv-dev/sdv) · https://sdv.dev  
> **Package**: `sdv` (PyPI)  
> **Best for**: Relational and single-table synthetic data; CTGAN, TVAE, Gaussian Copula; multi-table synthesis with referential integrity

---

## 🎯 What It Is

SDV (Synthetic Data Vault) is the standard open-source Python library for **relational synthetic data**. It learns the statistical structure of real tables and generates new data that preserves distributions, correlations, and — for multi-table datasets — foreign-key integrity.

It's our **core tabular generator** per `03_Tech_Stack/Stack.md` and `08_Tools_Platforms/Vendor_Evaluation.md`. Use it when you need realistic synthetic databases (customers, orders, incidents, etc.) without exposing real PII.

---

## 📦 Installation

```bash
uv add sdv
# or
pip install sdv
```

Optional extras for specific models:
```bash
uv add "sdv[category_encoders]"   # if needed for certain encodings
```

---

## 🚀 Quick Start — Single Table

```python
from sdv.single_table import GaussianCopulaSynthesizer, CTGANSynthesizer, TVAESynthesizer
from sdv.metadata import SingleTableMetadata
import pandas as pd

# Load real data
real_data = pd.read_csv("customers.csv")

# 1. Detect metadata (column types, primary keys)
metadata = SingleTableMetadata()
metadata.detect_from_dataframe(real_data)

# 2. Fit a synthesizer
synthesizer = GaussianCopulaSynthesizer(metadata)
# alternatives: CTGANSynthesizer(metadata), TVAESynthesizer(metadata)
synthesizer.fit(real_data)

# 3. Generate synthetic data
synthetic_data = synthesizer.sample(num_rows=100_000)
synthetic_data.to_csv("synthetic_customers.csv", index=False)
```

**Single-table models**
| Model | Best For |
|-------|----------|
| `GaussianCopulaSynthesizer` | Fast, interpretable, good baseline; small/medium tabular |
| `CTGANSynthesizer` | Multi-modal, mixed discrete/continuous; mode-specific normalization |
| `TVAESynthesizer` | VAE-based, better mode coverage than CTGAN |
| `CopulaGANSynthesizer` | Copula + GAN hybrid |

---

## 🚀 Quick Start — Multi-Table (Relational)

```python
from sdv.multi_table import HMASynthesizer
from sdv.metadata import MultiTableMetadata
import pandas as pd

# Load related tables
customers = pd.read_csv("customers.csv")
orders = pd.read_csv("orders.csv")

# 1. Detect relational metadata (tables + foreign keys)
metadata = MultiTableMetadata()
metadata.detect_from_dataframe(
    {"customers": customers, "orders": orders},
    relationships=[("customers", "customer_id", "orders", "customer_id")],
)

# 2. Fit hierarchical synthesizer (learns each table + relationships)
synthesizer = HMASynthesizer(metadata)
synthesizer.fit({
    "customers": customers,
    "orders": orders,
})

# 3. Generate a consistent synthetic database
synthetic_db = synthesizer.sample(scale=1.0)   # scale: 1.0 = same row counts as real
synthetic_db["customers"].to_csv("synthetic_customers.csv", index=False)
synthetic_db["orders"].to_csv("synthetic_orders.csv", index=False)
```

> Foreign keys resolve automatically — every synthetic order references a synthetic customer that actually exists.

---

## ⚙️ Common Patterns

```python
# Save / reload a trained synthesizer (avoid retraining)
synthesizer.save("models/customer_synthesizer.pkl")
loaded = GaussianCopulaSynthesizer.load("models/customer_synthesizer.pkl")

# Generate in chunks for large outputs
chunks = synthesizer.sample_in_chunks(num_rows=1_000_000, batch_size=100_000)

# Use with our pipeline stack
import polars as pl
synthetic = pl.from_pandas(synthesizer.sample(50_000))
```

---

## 🔍 Evaluation Checklist

- [ ] **Utility**: train-on-synthetic → test-on-real ML performance
- [ ] **Fidelity**: KS, Wasserstein, column correlation diffs vs real data
- [ ] **Privacy**: membership / attribute inference resistance; no exact record duplication
- [ ] **Referential integrity**: multi-table foreign keys all resolve (SDV handles this by design; still verify)
- [ ] **Scale**: 1M+ rows, multi-table, runtime
- [ ] **Metrics**: consider `sdv-dev/SDMetrics` (linked in `10_Resources/Index.md`) for standardized utility/fidelity/privacy scores

---

## 🧭 Where It Fits in Our Stack

| Dimension | Assessment |
|-----------|------------|
| **Core Tech** | Gaussian Copula, CTGAN, TVAE, CopulaGAN; HMASynthesizer for relational |
| **Strengths** | Mature, well-documented, relational integrity, active MIT-licensed OSS |
| **Weaknesses** | Density estimation only (not causal); deep models can be slow on very wide tables |
| **Best For** | Core tabular/relational synthesis; dev/test databases; ML training sets |
| **Our Position** | Primary open-source tabular generator; MOSTLY AI / Gretel are the commercial alternatives |

See `03_Tech_Stack/Stack.md` (stack table) and `08_Tools_Platforms/Vendor_Evaluation.md` (open-source table + build-vs-buy).

---

## 🔗 Links

- GitHub: https://github.com/sdv-dev/sdv
- Docs: https://sdv.dev
- SDMetrics (evaluation): https://github.com/sdv-dev/SDMetrics
- SDV paper (JMLR): https://www.jmlr.org/papers/v18/17-630.html
- CTGAN: https://arxiv.org/abs/1907.00503 · TVAE: https://openreview.net/forum?id=S1x3joC9F7

---

*Companion notes: `MOSTLY_AI.md` (commercial alternative), `Faker.md` (base fake-data layer).*
