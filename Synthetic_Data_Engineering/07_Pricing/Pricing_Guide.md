# Pricing & Engagement Models Guide

> **Version**: 0.1 (Internal — Confidential)  
> **Status**: Draft  
> **Effective**: 2026-Q4  
> **Review**: Quarterly

---

## 💰 Rate Card (2026–2027)

| Role | Hourly Rate | Daily Rate (8h) | Weekly Rate (40h) |
|------|-------------|-----------------|-------------------|
| **Principal / Technical Lead** (Dr. Tony Dunsworth) | $350 | $2,500 | $10,000 |
| **Senior Synthetic Data Engineer** | $250 | $1,800 | $7,000 |
| **Synthetic Data Engineer** | $175 | $1,200 | $4,500 |
| **ML/Privacy Specialist** | $275 | $2,000 | $7,500 |
| **Geospatial Engineer** | $225 | $1,600 | $6,000 |
| **Project Manager** | $150 | $1,000 | $4,000 |

> **Note**: Rates include overhead, tooling, QC infrastructure. Travel/expenses billed separately at cost.

---

## 📦 Service Packages (Fixed-Price Starting Points)

### Public Safety Core (SynthCCD + SynthGIS)

| Package | Scope | Deliverables | Price Range | Timeline |
|---------|-------|--------------|-------------|----------|
| **Starter** | Single jurisdiction, 10K incidents, base geography | Incidents + call volumes + QC | $25K–$35K | 3–4 weeks |
| **Standard** | 1–3 jurisdictions, 100K incidents, full geography | Incidents + volumes + geography + dispatch sim | $50K–$80K | 6–8 weeks |
| **Enterprise** | Regional (5+ jurisdictions), 1M+ incidents, 3D buildings | Full ecosystem + simulation scenarios | $150K–$300K | 12–16 weeks |

### Tabular / Relational Synthesis

| Package | Scope | Deliverables | Price Range | Timeline |
|---------|-------|--------------|-------------|----------|
| **Single Table** | 1 table, up to 50 cols, 100K rows | Synthetic table + QC | $15K–$25K | 2–3 weeks |
| **Schema Suite** | 5–20 tables, FK-aware, 500K rows | Synthetic DB + integrity report | $40K–$70K | 4–6 weeks |
| **Enterprise Replica** | Full production schema, 1M+ rows | Synthetic replica + pipeline | $100K–$200K | 8–12 weeks |

### Time Series & Sensor Data

| Package | Scope | Deliverables | Price Range | Timeline |
|---------|-------|--------------|-------------|----------|
| **Sensor Pilot** | 1–5 sensors, 1 year hourly | Time series + generator config | $20K–$35K | 3–4 weeks |
| **Fleet/Network** | 50–500 sensors, multi-year | Partitioned Parquet + generator | $60K–$100K | 6–8 weeks |

### Privacy & Compliance Add-Ons

| Add-On | Base Package + | Price |
|--------|----------------|-------|
| **Differential Privacy (ε=1.0)** | Any tabular/time-series | +25% |
| **CJIS Compliance Package** | Public safety | +15% |
| **HIPAA Safe Harbor** | Healthcare | +20% |
| **GDPR Anonymization** | Any | +15% |
| **Re-id Risk Assessment** | Standalone or add-on | $10K–$20K |

### Evaluation & QC (Standalone)

| Service | Scope | Price |
|---------|-------|-------|
| **Quality Audit** | Up to 10 tables / 1M rows | $15K–$25K |
| **Custom Metric Development** | 3–5 metrics + integration | $20K–$35K |
| **CI/CD QC Pipeline** | GitHub Actions/GitLab + dashboards | $25K–$40K |

---

## 📊 Estimation Framework

### Bottom-Up Estimation (For Scoping)

```
Total Effort = Σ(Phase Effort) × Complexity Multiplier × Risk Buffer

Phase Effort (person-weeks):
├── Discovery & SCM:        1–2 pw
├── Config Development:     1–3 pw
├── Generation & Scale:     1–4 pw
├── QC & Validation:        1–2 pw
├── Documentation:          0.5–1 pw
└── Project Management:     0.5–1 pw

Complexity Multiplier:
├── Standard Domain (public safety, standard tabular):  1.0x
├── Novel Domain (new causal mechanisms):                1.5x
├── High Privacy (ε < 0.5, CJIS, HIPAA):                1.3x
├── Large Scale (>10M rows, distributed):               1.4x
└── Integration Heavy (legacy, multiple targets):       1.2x

Risk Buffer: 20% (standard) / 30% (novel/high-risk)
```

### Example: Standard Public Safety Engagement

| Phase | Base Weeks | Multiplier | Adjusted |
|-------|------------|------------|----------|
| Discovery & SCM | 1.5 | 1.0 | 1.5 |
| Config Dev | 2.0 | 1.0 | 2.0 |
| Generation | 2.0 | 1.0 | 2.0 |
| QC | 1.5 | 1.0 | 1.5 |
| Docs | 0.5 | 1.0 | 0.5 |
| PM | 0.5 | 1.0 | 0.5 |
| **Subtotal** | | | **8.0 pw** |
| **+ 20% Buffer** | | | **9.6 pw** |
| **Team Mix** (Lead 30%, Senior 50%, Engineer 20%) | | | |
| **Cost** | 9.6 pw × ($350×0.3 + $250×0.5 + $175×0.2) × 40h | **≈ $78,000** |
| **Price** (1.5× margin) | | **≈ $117,000** |

---

## 🎯 Engagement Model Pricing

### 1. Fixed-Price Project
- **Best for**: Clear scope, standard domain, known data access
- **Pricing**: Bottom-up estimate × 1.3–1.5 margin
- **Payment**: 30% kickoff / 40% first generation gate / 30% delivery
- **Risk**: DMA absorbs overruns; client pays for scope changes

### 2. Time & Materials
- **Best for**: Exploratory, evolving scope, novel domain
- **Pricing**: Hourly rates × actual hours (weekly invoicing)
- **Cap**: Not-to-exceed agreed; 20% buffer in estimate
- **Risk**: Shared; weekly transparency on burn rate

### 3. Milestone-Based
- **Best for**: Multi-phase, client wants checkpoints
- **Pricing**: Fixed price per milestone (e.g., 30/40/30)
- **Milestones**: Config Freeze / First Generation / Delivery
- **Risk**: Clear gate criteria; no pay without gate pass

### 4. Retainer / Capacity
- **Best for**: Ongoing generation, ML team augmentation
- **Pricing**: Monthly hours × blended rate (discount 10–15%)
- **Example**: 80 hrs/mo × $200 blended = $16K/mo
- **Rollover**: Max 20% to next month; use-it-or-lose-it
- **Minimum**: 3-month commitment

### 5. Platform License (SynthCCD / SynthGIS)
- **Best for**: Client wants self-serve, internal team
- **Pricing**: Annual license + support tiers

| Tier | Annual | Includes |
|------|--------|----------|
| **Developer** | $25K | Source access, docs, community support |
| **Professional** | $75K | + 20 hrs support/qtr, priority bugs, updates |
| **Enterprise** | $150K | + Unlimited support, custom config help, SLA |

---

## 💡 Discounting Policy

| Situation | Discount | Approval |
|-----------|----------|----------|
| **Multi-project commitment** (3+) | 10% | Principal |
| **Academic / Non-profit** | 20% | Principal |
| **Early adopter / Design partner** | 15% | Principal |
| **Volume** (>$500K annual) | 10–15% | Principal |
| **Payment terms** (Net 15 / Prepay) | 3–5% | PM |

> **Never discount below 1.2× cost**. No "strategic" unpaid work.

---

## 📋 Proposal Template Structure

```
1. Executive Summary
2. Problem & Decisions
3. Our Approach (Methodology summary)
4. Scope (In/Out table)
5. Deliverables & Acceptance Criteria
6. Timeline & Milestones
7. Team & Roles
8. Pricing (Model + Total + Payment Schedule)
9. Assumptions & Dependencies
10. Terms & Conditions (IP, Confidentiality, Liability cap)
11. Next Steps
```

---

## 🔒 IP & Licensing Terms

| Asset | Ownership | Client License |
|-------|-----------|----------------|
| **Delivered Synthetic Data** | Client | Perpetual, unlimited internal use |
| **Generation Configs** | Client | Perpetual, unlimited internal use |
| **Documentation** | Client | Perpetual, unlimited internal use |
| **SynthCCD/SynthGIS Generators** | DMA LLC | License per tier (see Platform License) |
| **Methodology / QC Framework** | DMA LLC | Internal use only (no redistribution) |
| **Custom Code (project-specific)** | Client | Perpetual, unlimited (work for hire) |

**Liability Cap**: 1× project fees (excl. gross negligence/willful misconduct)

---

## 📈 Margin Targets

| Engagement Type | Target Gross Margin | Minimum |
|-----------------|---------------------|---------|
| Fixed-Price (Standard) | 50–60% | 40% |
| Fixed-Price (Novel) | 40–50% | 30% |
| T&M | 55–65% | 45% |
| Retainer | 50–60% | 40% |
| Platform License | 85–95% | 80% |

---

*Internal use only. Reviewed: 2026-11-29. Next review: 2027-02-28.*