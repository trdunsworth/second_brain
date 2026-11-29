# Tools & Platforms — Vendor Evaluation

> **Version**: 0.1  
> **Status**: Living Document  
> **Updated**: 2026-11-29  
> **Purpose**: Build vs. Buy decisions; partner referrals; competitive positioning

---

## 🎯 Evaluation Framework

| Dimension | Weight | Notes |
|-----------|--------|-------|
| **Utility Preservation** | 30% | Downstream ML performance on synthetic vs. real |
| **Fidelity/Realism** | 25% | Statistical, structural, domain plausibility |
| **Privacy Guarantees** | 20% | DP, k-anon, attack resistance, certifications |
| **Scalability** | 10% | Rows, tables, refresh speed, distributed |
| **Integration** | 10% | APIs, formats, CI/CD, cloud/on-prem |
| **Cost/Value** | 5% | License + compute + expertise needed |

---

## 🏢 Commercial Platforms (Primary Competitors)

### 1. Gretel.ai

| Aspect | Assessment |
|--------|------------|
| **Core Tech** | Transformers (GReaT), DP-SDK, relational, time-series |
| **Strengths** | Easy API, strong privacy (DP), good docs, cloud + hybrid |
| **Weaknesses** | Black-box; limited causal control; expensive at scale |
| **Best For** | Teams wanting quick API, privacy checkbox, less domain depth |
| **Pricing** | ~$3K–$50K+/mo (usage-based) |
| **Our Position** | Partner for clients wanting managed service; we do custom/causal |

### 2. MOSTLY AI

| Aspect | Assessment |
|--------|------------|
| **Core Tech** | Proprietary GAN/VAE, strong tabular focus |
| **Strengths** | High utility claims, enterprise features, on-prem option |
| **Weaknesses** | Closed source; expensive; less flexible for niche domains |
| **Best For** | Enterprise tabular synthesis with budget, less customization |
| **Pricing** | Enterprise: $100K–$500K+/yr |
| **Our Position** | Compete on public safety domain depth + causal grounding |

### 3. Hazy

| Aspect | Assessment |
|--------|------------|
| **Core Tech** | GAN-based, strong on privacy metrics |
| **Strengths** | Good privacy tooling, banking/telecom focus |
| **Weaknesses** | Narrower domain; less geospatial/time-series |
| **Best For** | Financial services, telco, compliance-heavy |
| **Pricing** | Enterprise |
| **Our Position** | Differentiate on public safety + geospatial + simulation |

### 4. Syntheticus

| Aspect | Assessment |
|--------|------------|
| **Core Tech** | GAN/VAE, focus on structured data |
| **Strengths** | EU-based (GDPR), good eval metrics |
| **Weaknesses** | Smaller; less proven at scale |
| **Best For** | EU companies needing GDPR alignment |
| **Our Position** | Watch; potential EU partner |

### 5. Tonic.ai

| Aspect | Assessment |
|--------|------------|
| **Core Tech** | Database subsetting + synthesis, strong on relational integrity |
| **Strengths** | Excellent for dev/test data from production DBs |
| **Weaknesses** | Less ML-focused; more dev/test oriented |
| **Best For** | Engineering teams needing realistic test databases |
| **Our Position** | Complementary — they do subsetting; we do generation from scratch |

---

## 🔧 Open Source Libraries (Our Stack)

| Library | Role | Maturity | Our Use |
|---------|------|----------|---------|
| **SDV** | Relational, Copula, CTGAN, TVAE | 🟢 High | Core tabular generator |
| **Synthcity** | Benchmarking, diverse models, DP | 🟢 High | Comparison, research |
| **ydata-synthetic** | CTGAN, WGAN, TimeGAN | 🟡 Medium | Time-series GANs |
| **Faker** | Programmatic fake data | 🟢 High | Base layer, names, addresses |
| **Nixtla (synforecast, TimeGPT)** | Time series foundation models | 🟢 High | Time series synthesis |
| **OpenDP** | Differential privacy | 🟢 High | DP guarantees |
| **geopandas + networkx** | Geospatial, routing | 🟢 High | SynthGIS core |

---

## 📊 Build vs. Buy Decision Matrix

| Scenario | Recommendation | Rationale |
|----------|----------------|-----------|
| **Standard tabular, privacy needed, no domain depth** | Buy (Gretel/MOSTLY) | Fastest time-to-value |
| **Public safety / NENA / dispatch simulation** | **Build (SynthCCD/SynthGIS)** | Only we have this IP |
| **Geospatial + routing + 3D buildings** | **Build (SynthGIS)** | No commercial equivalent |
| **Time series + forecasting synthetic data** | Hybrid (Nixtla + custom) | Foundation model + domain config |
| **High-stakes privacy (ε < 0.5, medical)** | Hybrid (OpenDP + custom) | Need custom DP accounting |
| **Dev/test data from prod DB** | Buy (Tonic) or subset | Different use case |
| **Client wants self-serve platform** | License our generators | Recurring revenue |

---

## 🤝 Partnership Strategy

| Partner Type | Target | Value Exchange |
|--------------|--------|----------------|
| **Cloud Platforms** (AWS, Azure, GCP) | Marketplace listing | They get synthetic data capability; we get distribution |
| **Data Platforms** (Databricks, Snowflake) | Native integration | They get data quality; we get compute |
| **Consultancies** (Deloitte, Accenture, Booz) | Subcontract / white-label | They get domain IP; we get scale |
| **Academic Labs** (MIT, Stanford, CMU) | Research collaboration | They get real problems; we get SOTA access |
| **Privacy Tool Vendors** (OpenDP, Antigranular) | Integration partner | We get certified DP; they get use cases |

---

## 📈 Competitive Positioning

```
                    HIGH UTILITY / CAUSAL
                           ↑
                           │
              DMA LLC  ●───┤───●  MOSTLY AI
         (Public Safety   │     (Enterprise
          + Geospatial)   │      Tabular)
                           │
                           │
              Gretel  ●───┤───●  Hazy
            (API + DP)     │     (Privacy Metrics)
                           │
              ─────────────┼──────────────→
              LOW DOMAIN    │      HIGH DOMAIN
              DEPTH         │      DEPTH
```

**Our Moat**: 
1. **Only** synthetic data shop with **NENA/NG911 + dispatch simulation** IP
2. **Causal grounding** as methodology (not marketing)
3. **End-to-end**: Geography → Incidents → Simulation → Staffing Experiments
4. **Standards-first**: NENA, NFPA, CJIS baked in

---

## 🔍 Evaluation Checklist (For New Tools)

When evaluating any new tool/platform:

- [ ] **Utility test**: Train-on-synthetic → test-on-real on our benchmark datasets
- [ ] **Privacy test**: Run membership/attribute inference attacks
- [ ] **Fidelity test**: KS, Wasserstein, correlation diff on our schemas
- [ ] **Scale test**: 1M+ rows, multi-table, streaming
- [ ] **Integration test**: CLI, API, Python SDK, CI/CD compatible
- [ ] **License check**: Permissive for commercial use? No copyleft contamination?
- [ ] **Maintenance**: Active? Recent releases? Issue response?
- [ ] **Lock-in risk**: Can we export models/configs? Vendor dependency?

---

## 📋 Current Recommendations (2026-Q4)

| Need | Primary | Backup | Research |
|------|---------|--------|----------|
| **Relational Tabular** | SDV (Enterprise) | Synthcity | RTVAE, TabDDPM |
| **Time Series** | Nixtla synforecast | ydata-synthetic TimeGAN | TimeGPT, Chronos, Moirai |
| **Privacy/DP** | OpenDP | SmartNoise | Antigranular |
| **Geospatial** | **SynthGIS (ours)** | — | — |
| **Public Safety** | **SynthCCD (ours)** | — | — |
| **Benchmarking** | Synthcity | SDMetrics | — |

---

*Living document. Updated per evaluation cycle. Next review: 2027-02-28.*