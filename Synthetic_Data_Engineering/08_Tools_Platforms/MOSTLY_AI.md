# MOSTLY AI — Synthetic Data SDK

> **Version**: 0.1  
> **Status**: Active  
> **Updated**: 2026-12-25  
> **Source**: [mostly-ai/mostlyai](https://github.com/mostly-ai/mostlyai) · [Synthetic Data SDK](https://mostly.ai/synthetic-data-sdk)  
> **Package**: `mostlyai` (PyPI)  
> **Best for**: Enterprise-grade tabular synthesis with strong utility and differential privacy

---

## 🎯 What It Is

MOSTLY AI's open-source **Synthetic Data SDK** is a Python toolkit for creating high-fidelity, privacy-safe synthetic tabular (and language) data. Tabular models are built on **TabularARGN** (arXiv:2501.12012), which claims best-in-class synthetic data quality at 1–2 orders of magnitude faster training than prior approaches.

Unlike density-estimation-only tools, MOSTLY AI bakes **differential privacy** into training and offers both cloud and on-prem deployment, making it a good fit when clients need a defensible privacy story plus high downstream ML utility.

---

## 📦 Installation

```bash
uv add mostlyai
# or
pip install mostlyai
```

Authentication is via the MOSTLY AI platform (cloud or self-hosted). Configure credentials through environment variables or the SDK client:

```python
import os
os.environ["MOSTLY_AI_TOKEN"] = "your-token"   # cloud
# For on-prem, point the client at your instance URL.
```

---

## 🚀 Quick Start

```python
from mostlyai.sdk import MostlyAI

client = MostlyAI()  # reads MOSTLY_AI_TOKEN / endpoint from env

# 1. Train a generator on your real tabular data
generator = client.create_generator(
    name="customer-crm",
    data="s3://bucket/customers.csv",   # or a local path / pandas DataFrame
    model_type="tabular",               # TabularARGN under the hood
)

# 2. Generate synthetic records
synthetic = client.create_synthetic_dataset(
    generator_id=generator.id,
    num_rows=100_000,
)

# 3. Download / inspect
df = synthetic.to_dataframe()
print(df.head())
```

**Key SDK resources**
| Resource | Purpose |
|----------|---------|
| **Generator** | Trained on real data; defines the synthetic data distribution |
| **Synthetic Dataset** | Output produced from a generator; exportable to CSV/Parquet/SQL |

---

## ⚙️ Common Patterns

```python
# Conditional generation (keep a column fixed, synthesize the rest)
synthetic = client.create_synthetic_dataset(
    generator_id=generator.id,
    num_rows=50_000,
    column_filters={"region": "EMEA"},   # generator-specific; verify in SDK version
)

# Privacy controls — enable DP and set a budget (SDK version dependent)
generator = client.create_generator(
    name="private-crm",
    data="customers.csv",
    differential_privacy=True,
    epsilon=1.0,
)
```

> **Tip**: Always run the utility + privacy QC checks from `09_Best_Practices/Quality_Gates.md` (KS / Wasserstein / correlation diff; membership & attribute inference) before delivering to a client.

---

## 🔍 Evaluation Checklist

- [ ] Utility: train-on-synthetic → test-on-real on benchmark datasets
- [ ] Privacy: DP accounting (ε/δ), membership inference resistance
- [ ] Fidelity: marginal/correlation preservation per column
- [ ] Scale: row count, column count, training time
- [ ] License: commercial-use terms differ between SDK and platform; confirm before client work

---

## 🧭 Where It Fits in Our Stack

| Dimension | Assessment |
|-----------|------------|
| **Core Tech** | TabularARGN (deep generative model) + optional differential privacy |
| **Strengths** | High utility claims, enterprise features, on-prem option, privacy baked in |
| **Weaknesses** | Closed-source platform components; cost; less flexible for niche/causal domains |
| **Best For** | Enterprise tabular synthesis with budget; clients wanting a privacy checkbox |
| **Our Position** | Compete on public-safety domain depth + causal grounding; partner when client wants managed service |

See `08_Tools_Platforms/Vendor_Evaluation.md` for the full MOSTLY AI competitor assessment.

---

## 🔗 Links

- GitHub: https://github.com/mostly-ai/mostlyai
- SDK docs: https://mostly-ai.github.io/mostlyai
- Product: https://mostly.ai/synthetic-data-sdk
- TabularARGN paper: https://arxiv.org/abs/2501.12012

---

*Note: This is a practical usage note. For the vendor/competitive assessment see `Vendor_Evaluation.md`; for the standard stack placement see `03_Tech_Stack/Stack.md`.*
