# Resources & References Index

> **Version**: 0.1  
> **Curated**: 2026-11-29  
> **Maintained by**: DMA Synthetic Data Engineering Team

---

## 📚 Internal Knowledge Base (Second Brain)

### Core Methodology
- `02_Methodology/Approach.md` — Our causal grounding methodology
- `09_Best_Practices/Quality_Gates.md` — Mandatory QC framework
- `03_Tech_Stack/Stack.md` — Standard tech stack & project structure

### Synthetic Data Generators (Python)
- `../08_Tools_Platforms/SDV.md` — SDV (Synthetic Data Vault): relational + single-table, CTGAN/TVAE/Gaussian Copula — core tabular generator
- `../08_Tools_Platforms/MOSTLY_AI.md` — MOSTLY AI Synthetic Data SDK: enterprise tabular, TabularARGN, differential privacy
- `../08_Tools_Platforms/Faker.md` — Faker: programmatic fake data, base layer, largest locale/provider ecosystem
- `../08_Tools_Platforms/Faker_DeepDive.md` — Faker: full provider catalog (built-in + 25+ community), seeding, custom providers, runnable evaluation examples
- `../08_Tools_Platforms/Mimesis.md` — Mimesis: fast, zero-dependency fake data with locale support
- `../08_Tools_Platforms/Mimesis_DeepDive.md` — Mimesis: provider catalog (locale-dependent + universal), Generic, custom providers, schema system, runnable evaluation examples
- `../08_Tools_Platforms/Misata.md` — Misata: declarative multi-table synthetic data from YAML/SQL/sentence, verifiable DuckDB certificate
- `../08_Tools_Platforms/DataDreamer.md` — DataDreamer (Luxonis): synthetic image/CV datasets with generative AI & foundation vision models

### Service Delivery
- `01_Services/Service_Catalog.md` — All service offerings
- `04_Project_Templates/Project_Spec_Template.md` — SDS template
- `05_Client_Engagement/Engagement_Process.md` — End-to-end process
- `07_Pricing/Pricing_Guide.md` — Rate cards, packages, estimation

### Technical Assets (IP)
- `../../Synthetic_Data/SynthCCD/` — CAD incident generator (v3 production)
  - `USERSGUIDE.md`, `REALISMGUIDE.md`, `AGENTS.md`
- `../../Synthetic_Data/SynthGIS/` — NENA-compliant geography generator
  - `SynthGIS_Architecture_Design.md`, `EXTENDING.md`
- `../../Synthetic_Data/PSAP Research/` — Full simulation ecosystem
  - `PROJECT_PLAN.md`, `EXPERIMENT_DESIGN.md`, `SIMULATION_ECOSYSTEM.md`

### Technical Reference (15-Topic Survey)
| Topic | Note |
|-------|------|
| Fundamentals | `../../Synthetic_Data/01_Fundamentals.md` |
| Python Libraries | `../../Synthetic_Data/02_Python_Libraries.md` |
| Faker Deep Dive | `../../Synthetic_Data/03_Faker_Deep_Dive.md` |
| Tabular Generation | `../../Synthetic_Data/04_Tabular_Data.md` |
| Time Series | `../../Synthetic_Data/05_Time_Series.md` |
| Text/NLP | `../../Synthetic_Data/06_Text_NLP.md` |
| Images/Video | `../../Synthetic_Data/07_Images_Video.md` |
| Geospatial/Graph | `../../Synthetic_Data/08_Geo_Graph.md` |
| Audio/Speech | `../../Synthetic_Data/08_Audio_Speech.md` |
| Evaluation | `../../Synthetic_Data/08_Evaluation.md` |
| Privacy | `../../Synthetic_Data/09_Privacy.md` |
| Applications | `../../Synthetic_Data/10_Applications.md` |
| Tools/Platforms | `../../Synthetic_Data/11_Tools_Platforms.md` |
| Best Practices | `../../Synthetic_Data/12_Best_Practices.md` |
| Advanced Topics | `../../Synthetic_Data/12_Advanced_Topics.md` |

---

## 🔬 Key Papers (Must-Read)

### Foundational (Causal Grounding)
| Paper | Link | Why It Matters |
|-------|------|----------------|
| **TabFM** (arXiv:2609.37959) | [arXiv](https://arxiv.org/abs/2609.37959) | 400M model trained on SCM synthetic data → SOTA on 51 real datasets. Proof that causal synthesis transfers. |
| **TabFM-Auto** (arXiv:2609.37989) | [arXiv](https://arxiv.org/abs/2609.37989) | LLM agent evolves data pipelines; transfers across frozen FMs. |

### Synthetic Data Generation
| Paper | Link | Focus |
|-------|------|-------|
| **SDV** (Patki et al.) | [MLR](https://www.jmlr.org/papers/v18/17-630.html) | Gaussian Copula for relational data |
| **CTGAN** (Xu et al.) | [arXiv:1907.00503](https://arxiv.org/abs/1907.00503) | GAN for tabular with mode-specific normalization |
| **TVAE** (Xu et al.) | [ICLR 2019](https://openreview.net/forum?id=S1x3joC9F7) | VAE for tabular, better mode coverage |
| **TimeGAN** (Yoon et al.) | [ICLR 2019](https://openreview.net/forum?id=rkxXFhC9tX) | GAN for time series |
| **Diffusion TS** (Tashiro et al.) | [NeurIPS 2021](https://arxiv.org/abs/2107.03502) | Diffusion for time series imputation/synthesis |

### Privacy
| Paper | Link | Focus |
|-------|------|-------|
| **DP-SGD** (Abadi et al.) | [CCS 2016](https://arxiv.org/abs/1607.00133) | Differentially private deep learning |
| **PATE** (Papernot et al.) | [ICLR 2018](https://arxiv.org/abs/1610.05755) | Private aggregation of teacher ensembles |
| **Synthetic DP** (Jordon et al.) | [arXiv:1811.01522](https://arxiv.org/abs/1811.01522) | DP for synthetic data generation |

### Evaluation
| Paper | Link | Focus |
|-------|------|-------|
| **SDMetrics** (SDV team) | [GitHub](https://github.com/sdv-dev/SDMetrics) | Utility, fidelity, privacy metrics |
| **Privacy Metrics** (Stadler et al.) | [arXiv:2011.05127](https://arxiv.org/abs/2011.05127) | Comprehensive privacy evaluation |

---

## 🌐 Essential Links

### Libraries & Tools
| Tool | Link | Purpose |
|------|------|---------|
| **SDV** | [sdv.dev](https://sdv.dev) | Relational synthetic data |
| **Synthcity** | [github.com/vanderschaarlab/synthcity](https://github.com/vanderschaarlab/synthcity) | Benchmarking, diverse models |
| **Nixtla** | [nixtla.io](https://nixtla.io) | Time series foundation models |
| **OpenDP** | [opendp.org](https://opendp.org) | Differential privacy |
| **Faker** | [faker.readthedocs.io](https://faker.readthedocs.io) | Programmatic fake data |
| **MOSTLY AI** | [github.com/mostly-ai/mostlyai](https://github.com/mostly-ai/mostlyai) | Enterprise tabular synthesis, TabularARGN, DP |
| **Mimesis** | [mimesis.name](https://mimesis.name) | Fast fake data, locale-aware, zero dependencies |
| **Misata** | [github.com/rasinmuhammed/misata](https://github.com/rasinmuhammed/misata) | Declarative multi-table synthetic data, verifiable certificate |
| **DataDreamer** | [github.com/luxonis/datadreamer](https://github.com/luxonis/datadreamer) | Synthetic image/CV datasets, generative AI + foundation vision |
| **geopandas** | [geopandas.org](https://geopandas.org) | Geospatial pandas |
| **networkx** | [networkx.org](https://networkx.org) | Graph algorithms |
| **overpy** | [github.com/DinoTools/overpy](https://github.com/DinoTools/overpy) | Overpass API (OSM) |

### Standards (Public Safety)
| Standard | Link | Scope |
|----------|------|-------|
| **NENA NG911 GIS** | [nena.org](https://www.nena.org/page/NG911GISDataModel) | GIS data model for 911 |
| **NENA i3** | [nena.org](https://www.nena.org/page/NG911) | Next-gen 911 architecture |
| **NFPA 1710** | [nfpa.org](https://www.nfpa.org/codes-and-standards/all-codes-and-standards/list-of-codes-and-standards/detail?code=1710) | Fire/EMS deployment |
| **CJIS Security Policy** | [fbi.gov](https://www.fbi.gov/services/cjis) | Criminal justice info security |

### Conferences & Venues
| Venue | Focus | Cadence |
|-------|-------|---------|
| **NeurIPS / ICML / ICLR** | ML theory, generative models | Annual |
| **KDD / SIGMOD / VLDB** | Data mining, databases | Annual |
| **CCS / IEEE S&P / USENIX Security** | Privacy, security | Annual |
| **NENA Conference** | 911 industry | Annual |
| **APCO Conference** | Public safety comms | Annual |

---

## 📖 Recommended Books

| Book | Author | Relevance |
|------|--------|-----------|
| **Causal Inference in Statistics** | Pearl, Glymour, Jewell | SCM foundations |
| **The Book of Why** | Pearl, Mackenzie | Causal reasoning intuition |
| **Generative Deep Learning** | Foster | GANs, VAEs, Diffusion code |
| **Privacy-Preserving Machine Learning** | Bittau et al. | DP, federated, encryption |
| **Synthetic Data for Deep Learning** | (various, 2023+) | Emerging field surveys |

---

## 📝 Glossary

| Term | Definition |
|------|------------|
| **SCM** | Structural Causal Model — explicit DAG with functional relationships |
| **Do-calculus** | Rules for computing interventional distributions from observational data |
| **Level 1–4 Generation** | Hierarchy: marginal → constraints → conditional → structural causal |
| **Utility** | Downstream task performance (ML, analytics) on synthetic data |
| **Fidelity** | Statistical/structural similarity to real data |
| **Privacy** | Resistance to re-identification, inference attacks |
| **k-anonymity** | Each record indistinguishable from ≥ k-1 others on quasi-identifiers |
| **l-diversity** | Each equivalence class has ≥ l distinct sensitive values |
| **t-closeness** | EMD between sensitive dist in class and global ≤ t |
| **ε-DP** | Differential privacy with privacy budget ε |
| **Membership Inference** | Attack: determine if record was in training set |
| **Attribute Inference** | Attack: predict sensitive attribute from synthetic data |
| **NENA** | National Emergency Number Association — 911 standards body |
| **NG911** | Next Generation 911 — IP-based, multimedia 911 |
| **CAD** | Computer-Aided Dispatch — incident management system |
| **PSAP** | Public Safety Answering Point — 911 call center |

---

## 🏷️ Tags for Filtering

`#methodology` `#service-delivery` `#technical-assets` `#papers` `#tools` `#standards` `#glossary` `#internal` `#external`

---

*Index maintained by DMA Synthetic Data Engineering. Add resources as discovered. Review quarterly.*