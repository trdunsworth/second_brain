# Synthetic Data Engineering — DMA LLC Service Line

> **Status**: Active Development  
> **Owner**: Dr. Tony Dunsworth  
> **Last Updated**: 2026-11-29  
> **Classification**: Internal — Business Development

---

## 🎯 Vision Statement

**DMA LLC Synthetic Data Engineering** provides synthetic data generation, validation, and integration services for organizations that need realistic, privacy-preserving, standards-compliant test and training data — with deep expertise in **public safety (9-1-1/NG911)**, **geospatial**, **time series**, and **tabular** domains.

---

## 📦 Service Portfolio

| Service Line | Description | Maturity | Primary Tools |
|--------------|-------------|----------|---------------|
| **Public Safety Synthetic Data** | NENA/NG911-compliant CAD incidents, call volumes, GIS geometries | 🟢 Production (SynthCCD + SynthGIS) | SynthCCD, SynthGIS, overpy, geopandas |
| **Tabular & Relational Synthesis** | Enterprise databases, PII replacement, ML training sets | 🟡 Advanced R&D | SDV, Synthcity, Gretel, MOSTLY AI, ydata-synthetic |
| **Time Series & Forecasting Data** | Synthetic sensor streams, financial series, demand signals | 🟡 Advanced R&D | synforecast, N-BEATS, Diffusion TS, GANs |
| **Geospatial & Graph Synthesis** | Road networks, parcels, address points, routing graphs | 🟢 Production (SynthGIS) | SynthGIS, OSM, NetworkX, PyROS |
| **Privacy-Preserving Generation** | Differential privacy, k-anonymity, synthetic DP | 🟡 Advanced R&D | OpenDP, SmartNoise, DP-SGD, PATE |
| **Evaluation & Quality Assurance** | Utility, fidelity, privacy metrics, compliance reporting | 🟡 Advanced R&D | Custom metrics, SDMetrics, SynthEval |

---

## 🏗️ Core Assets (IP)

| Asset | Description | Location | Status |
|-------|-------------|----------|--------|
| **SynthCCD** | Synthetic 9-1-1 CAD incident & call volume generator | `Synthetic_Data/SynthCCD/` | 🟢 v3 Production |
| **SynthGIS** | NENA-compliant synthetic geography generator | `Synthetic_Data/SynthGIS/` | 🟢 Core Complete |
| **PSAP Research** | Full simulation ecosystem (dispatch, staffing, experiments) | `Synthetic_Data/PSAP Research/` | 🟡 In Design |
| **Synthetic Data Knowledge Base** | 15-topic technical reference (fundamentals → advanced) | `Synthetic_Data/00_Index.md` | 🟢 Complete |

---

## 📁 Folder Structure

```
Synthetic_Data_Engineering/
├── 00_Overview/           # This index, vision, roadmap
├── 01_Services/           # Service definitions, deliverables, SLAs
├── 02_Methodology/        # Our approach: causal vs. statistical, validation loops
├── 03_Tech_Stack/         # Tools, libraries, infrastructure, environments
├── 04_Project_Templates/  # Project plans, specs, configs, checklists
├── 05_Client_Engagement/  # Discovery, scoping, onboarding, delivery process
├── 06_Case_Studies/       # Anonymized project summaries, results
├── 07_Pricing/            # Engagement models, rate cards, estimation
├── 08_Tools_Platforms/    # Vendor evals, build vs. buy decisions
├── 09_Best_Practices/     # Patterns, pitfalls, quality gates
└── 10_Resources/          # Papers, links, glossary, references
```

---

## 🗺️ Roadmap (2026–2027)

| Quarter | Focus | Milestones |
|---------|-------|------------|
| **Q4 2026** | Foundation | Package SynthCCD/SynthGIS as products; define service packages; create first case study |
| **Q1 2027** | Market Entry | Website/landing page; 3 pilot clients; pricing validated |
| **Q2 2027** | Scale | Tabular/time-series service packages; hire/partner for delivery capacity |
| **Q3 2027** | Differentiate | Privacy-preserving offering; compliance automation (CJIS, HIPAA, GDPR) |
| **Q4 2027** | Platform | Self-serve synthetic data portal; recurring revenue stream |

---

## 🔑 Key Differentiators

1. **Causal Grounding** — We generate from structural causal models (SCMs), not just density estimation. *See: TabFM evidence (arXiv:2609.37959)*
2. **Domain Depth** — Only synthetic data shop with production-grade **NENA/NG911** and **public safety dispatch simulation** IP
3. **End-to-End** — Geography → Incidents → Dispatch Simulation → Staffing Experiments — all integrated
4. **Standards-First** — NENA, NFPA, NIMS, CJIS baked into generators, not bolted on
5. **Evaluation Rigor** — Utility, privacy, fidelity metrics on every delivery; automated QC pipelines

---

## 📚 Knowledge Base Cross-Reference

| Topic | Reference Note |
|-------|----------------|
| Fundamentals & Terminology | `Synthetic_Data/01_Fundamentals.md` |
| Python Libraries (SDV, Synthcity, Gretel, etc.) | `Synthetic_Data/02_Python_Libraries.md` |
| Faker Deep Dive | `Synthetic_Data/03_Faker_Deep_Dive.md` |
| Tabular Generation | `Synthetic_Data/04_Tabular_Data.md` |
| Time Series | `Synthetic_Data/05_Time_Series.md` |
| Text/NLP | `Synthetic_Data/06_Text_NLP.md` |
| Images/Video | `Synthetic_Data/07_Images_Video.md` |
| Geospatial/Graph | `Synthetic_Data/08_Geo_Graph.md` |
| Audio/Speech | `Synthetic_Data/08_Audio_Speech.md` |
| Evaluation & Metrics | `Synthetic_Data/08_Evaluation.md` |
| Privacy-Preserving | `Synthetic_Data/09_Privacy.md` |
| Applications & Use Cases | `Synthetic_Data/10_Applications.md` |
| Tools & Platforms | `Synthetic_Data/11_Tools_Platforms.md` |
| Best Practices | `Synthetic_Data/12_Best_Practices.md` |
| Advanced Topics | `Synthetic_Data/12_Advanced_Topics.md` |
| SynthCCD Docs | `Synthetic_Data/SynthCCD/` (USERSGUIDE, REALISMGUIDE, etc.) |
| SynthGIS Docs | `Synthetic_Data/SynthGIS/` (Architecture, API, Extending) |
| PSAP Research | `Synthetic_Data/PSAP Research/` (Ecosystem, Experiments, Standards) |

---

## 🚀 Quick Start for New Team Members

1. **Read**: This index + `01_Services/Service_Catalog.md` + `02_Methodology/Approach.md`
2. **Run**: `cd Synthetic_Data/SynthCCD && uv run SynthCCD generate --rows 100`
3. **Run**: `cd Synthetic_Data/SynthGIS && uv run synthgis generate --help`
4. **Explore**: PSAP Research `CODE_SKELETON/` for simulation engine architecture
5. **Review**: `09_Best_Practices/Quality_Gates.md` for delivery standards

---

## 📞 Contact & Escalation

| Role               | Person             | Channel         |
| ------------------ | ------------------ | --------------- |
| Technical Lead     | Dr. Tony Dunsworth | Signal / Direct |
| Project Management | Dr. Tony Dunsworth | Direct          |
| Legal/Compliance   | External Counsel   | —               |
| Infrastructure     | TBD                | —               |

---

*Part of DMA LLC Second Brain — Synthetic Data Engineering Service Line*