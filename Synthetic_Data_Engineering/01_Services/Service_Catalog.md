# Service Catalog — Synthetic Data Engineering

> **Version**: 0.1 (Draft)  
> **Status**: Under Development  
> **Owner**: Dr. Tony Dunsworth

---

## 🎯 Service Categories

### 1. Public Safety Synthetic Data (Core IP)

| Service                                               | Description                                                                                                       | Deliverables                                               | Timeline  | Effort |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | --------- | ------ |
| **SynthCCD: CAD Incident Generation**                 | Synthetic 9-1-1 incidents with full lifecycle timestamps, realistic addresses, agency/priority distributions      | CSV/Parquet/JSON + data dictionary + QC report             | 1–5 days  | S–M    |
| **SynthCCD: Call Volume Generation**                  | Hourly 911/non-emergency/abandoned/outbound counts with diurnal/seasonal patterns                                 | Time series (CSV/Parquet) + pattern config                 | 1–2 days  | S      |
| **SynthGIS: Synthetic Geography**                     | NENA-compliant road network, parcels, address points, boundaries, 3D buildings                                    | GeoPackage, Shapefile, GraphML, PostGIS SQL                | 2–10 days | M–L    |
| **Integrated PSAP Dataset**                           | Linked geography + incidents + call volumes for a simulated jurisdiction                                          | Complete dataset bundle + integration guide                | 1–2 weeks | L      |
| **Dispatch Simulation Scenarios**                     | Staffing experiments, policy tests, equity analysis on synthetic workloads                                        | Experiment results, statistical comparison, visualizations | 2–4 weeks | L–XL   |
| **SynthEIDO: Synthetic Emergency Incident Data Object | NENA-compliant Emergency Incident Data Objects to use for testing communications, processing, and display of data | Valid, standards-compliant incident data objects           | 4-8 weeks | L-XL   |

---

### 2. Tabular & Relational Data Synthesis

| Service | Description | Deliverables | Timeline | Effort |
|---------|-------------|--------------|----------|--------|
| **Database Replication** | Synthetic clone of production schema with preserved referential integrity | Synthetic DB (same schema) + schema mapping doc | 1–3 weeks | M–L |
| **PII Replacement / De-identification** | Realistic synthetic substitutes for sensitive columns | Transformed dataset + privacy assessment | 1–2 weeks | M |
| **ML Training Set Augmentation** | Synthetic rows to balance classes, fill gaps, expand diversity | Augmented dataset + utility metrics | 1–2 weeks | M |
| **Multi-table Relational Synthesis** | Foreign-key-aware generation across schemas | Synthetic relational DB + integrity report | 2–4 weeks | L–XL |
| **Legacy System Test Data** | Synthetic data matching legacy formats (COBOL, mainframe, fixed-width) | Formatted files + parser/validator | 2–3 weeks | L |

---

### 3. Time Series & Sensor Data

| Service | Description | Deliverables | Timeline | Effort |
|---------|-------------|--------------|----------|--------|
| **Sensor Stream Simulation** | IoT/SCADA/telemetry with realistic noise, drift, seasonality | Time series (Parquet/InfluxDB) + generator config | 1–3 weeks | M–L |
| **Financial/Transactional Series** | Synthetic transactions, market data, risk factors | Time series + distributional fidelity report | 2–4 weeks | L |
| **Demand/Workload Forecasting Data** | Synthetic historicals for staffing, capacity, inventory models | Training + test splits + baseline forecasts | 2–3 weeks | L |

---

### 4. Geospatial & Graph Data

| Service | Description | Deliverables | Timeline | Effort |
|---------|-------------|--------------|----------|--------|
| **Road Network Generation** | Routable graphs with turn restrictions, speeds, hierarchy | GraphML, GeoPackage, pgRouting-ready SQL | 1–3 weeks | M–L |
| **Parcel & Address Fabric** | Cadastral parcels with zoning, subdivision, address points | GeoPackage + address lookup API | 2–4 weeks | L |
| **3D Building Models** | LOD1/LOD2 building footprints with heights, roofs | CityGML, 3D Tiles, OBJ | 3–6 weeks | XL |
| **Network Flow Simulation** | Traffic, pedestrian, utility flow on synthetic networks | Flow datasets + animation | 2–4 weeks | L–XL |

---

### 5. Privacy-Preserving & Compliance

| Service | Description | Deliverables | Timeline | Effort |
|---------|-------------|--------------|----------|--------|
| **Differential Privacy Synthesis** | DP-SGD, PATE, or synthetic DP with ε-guarantees | DP-synthetic data + privacy accounting | 2–4 weeks | L–XL |
| **Compliance Automation** | CJIS, HIPAA, GDPR, PCI-DSS synthetic data validation | Compliance report + evidence package | 1–2 weeks | M |
| **Re-identification Risk Assessment** | Attacker modeling, k-anonymity, l-diversity, t-closeness | Risk report + mitigation recommendations | 1–2 weeks | M |

---

### 6. Evaluation & Quality Assurance (Standalone)

| Service | Description | Deliverables | Timeline | Effort |
|---------|-------------|--------------|----------|--------|
| **Synthetic Data Quality Audit** | Utility, fidelity, privacy metrics on client's synthetic data | QC report with dashboards + pass/fail gates | 1–2 weeks | M |
| **Custom Metric Development** | Domain-specific evaluation metrics | Metric library + integration code | 2–3 weeks | L |
| **Continuous QC Pipeline** | Automated CI/CD for synthetic data quality | GitHub Actions / GitLab CI pipeline | 2–4 weeks | L |

---

## 📋 Standard Deliverables (Every Engagement)

| Artifact | Description | Format |
|----------|-------------|--------|
| **Data Dictionary** | Column definitions, types, constraints, value ranges | Markdown + JSON Schema |
| **QC Report** | Utility/fidelity/privacy metrics, distributions, anomalies | HTML dashboard + PDF summary |
| **Generator Config** | Reproducible YAML/JSON to regenerate exact dataset | Version-controlled config |
| **Lineage Document** | Source schemas, transformations, assumptions, limitations | Markdown |
| **Usage Guide** | How to load, query, join, validate the synthetic data | Jupyter Notebook + README |

---

## 🔧 Engagement Models

| Model | Description | Best For |
|-------|-------------|----------|
| **Project-Based** | Fixed scope, fixed price, defined deliverables | One-off dataset needs, pilots |
| **Retainer / Capacity** | Monthly hours for ongoing generation/iteration | ML teams needing continuous data |
| **Platform License** | Access to SynthCCD/SynthGIS generators + updates | Teams wanting self-serve generation |
| **Embedded Team** | DMA engineers work inside client sprints | Complex integration, co-development |

---

## 🚫 Out of Scope (Current)

- Synthetic image/video generation (partner referral)
- Synthetic audio/voice (partner referral)
- LLM training data curation (partner referral)
- Real data labeling/annotation
- Production data migration
- Operational 9-1-1 systems (synthetic only — explicit disclaimer)

---

## 📈 Service Maturity Levels

| Level | Criteria | Services |
|-------|----------|----------|
| **🟢 Production** | Hardened, documented, tested, multiple clients | SynthCCD, SynthGIS core |
| **🟡 Advanced R&D** | Working prototypes, research-backed, 1–2 pilots | Tabular, Time Series, Privacy |
| **🔴 Exploration** | Literature review, PoC only, no delivery commitment | Image/Video, Audio, LLM data |

---

*Next: Define methodology in `02_Methodology/Approach.md`*