# Synthetic Data Engineering Methodology

> **Version**: 0.1  
> **Status**: Draft  
> **Core Principle**: *Causal structure transfers; density mimicry does not.*

---

## 🧭 Guiding Philosophy

### The Causal Grounding Thesis

> **Synthesis grounded in an explicit causal mechanism transfers to downstream tasks; synthesis that mimics a marginal density mostly does not.**

Evidence: [TabFM (arXiv:2609.37959)](https://arxiv.org/abs/2609.37959) — a 400M foundation model trained *entirely on synthetic tables from structural causal models* reached SOTA on 51 real datasets. The causal generator taught *structure*; density-matching generators teach a model its own assumptions.

### Our Commitment

Every synthetic dataset we deliver must:
1. **Encode known causal mechanisms** (not just correlations)
2. **Preserve structural invariants** (referential integrity, physical laws, domain constraints)
3. **Fail visibly** when assumptions are violated (not silently degrade)
4. **Be auditable** — every column traceable to a generator parameter or source distribution

---

## 🔄 The Synthetic Data Lifecycle

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  DISCOVER   │───▶│   MODEL     │───▶│  GENERATE   │───▶│  VALIDATE   │
│  (Why?     ) │    │  (What?    ) │    │  (How?     ) │    │  (So what?) │
│  What real  │    │  SCM +      │    │  Config-    │    │  Utility,   │
│  decisions  │    │  Distributions│   │  driven     │    │  fidelity,  │
│  will this  │    │  Constraints │    │  generation │    │  privacy    │
│  support?   │    │              │    │              │    │             │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
       ▲                                        │               │
       │                                        ▼               ▼
       │                                 ┌─────────────┐ ┌─────────────┐
       └─────────────────────────────────│  DELIVER    │ │  ITERATE    │
                                         │  (Package,  │ │  (Learn,    │
                                         │   Document, │ │   Improve)  │
                                         │   Config)   │ │             │
                                         └─────────────┘ └─────────────┘
```

---

## Phase 1: DISCOVER — Decision-First Scoping

### Questions We Ask

| Category | Questions |
|----------|-----------|
| **Decision Context** | What specific decisions will this synthetic data inform? (Model training? System testing? Staffing policy? Regulatory submission?) |
| **Success Criteria** | How will we know the synthetic data worked? (Model AUC? Test coverage? Policy compliance? Audit pass?) |
| **Real Data Access** | What real data exists? Can we see schema? Distributions? Sample rows? Or is this zero-real-data? |
| **Constraints** | Privacy requirements (ε, k-anon)? Standards (NENA, CJIS, HIPAA)? Scale (rows, tables, refresh rate)? |
| **Failure Modes** | What would "looks real but fails in production" look like? (e.g., missing rare but critical edge cases) |

### Output: **Synthetic Data Specification (SDS)**

A living document capturing:
- Target decisions & success metrics
- Source schema + available real data profile
- Causal assumptions (SCM diagram)
- Privacy/standards constraints
- Scale & refresh requirements
- Acceptance criteria (quantitative gates)

---

## Phase 2: MODEL — Structural Causal Modeling

### Our Modeling Hierarchy

```
Level 4: Structural Causal Model (SCM)          ← PREFERRED
         Explicit DAG: X → Y, confounders, interventions
         Do-calculus valid; counterfactuals possible
         
Level 3: Conditional Generative Model           ← FALLBACK
         p(Y|X) with known causal ordering
         Interventions on X valid; Y counterfactuals limited
         
Level 2: Joint Density with Constraints         ← MINIMUM
         Copula / VAE / GAN + hard constraints
         No causal claims; correlations + invariants only
         
Level 1: Marginal Matching                      ← AVOID
         Column-wise distribution matching
         Correlations broken; structure lost
```

### Modeling Standards

| Requirement | Standard |
|-------------|----------|
| **Causal Diagram** | Every project has a `causal_diagram.mmd` (Mermaid) or `scm.yaml` |
| **Confounder Identification** | Known confounders explicit; sensitivity analysis documented |
| **Constraint Encoding** | Hard constraints (FK, physical laws) in generator; soft constraints (distributions) in config |
| **Intervention Validity** | Document which interventions are supported (do(X=x)) |
| **Extrapolation Boundaries** | Explicit domain of validity for each generator |

### Domain-Specific SCMs

| Domain | Key Causal Mechanisms |
|--------|----------------------|
| **9-1-1 CAD** | Time-of-day → call volume → queue → dispatch → travel → on-scene → clear; Agency → priority → resource needs |
| **Geography** | Topology → connectivity → address assignment → routing → response time |
| **Tabular (Enterprise)** | Business process → entity creation → attribute assignment → relationship formation → event logging |
| **Time Series** | Regime → latent state → emissions → observations; interventions shift regime |

---

## Phase 3: GENERATE — Config-Driven Production

### Configuration Philosophy

**All generation is config-driven.** No hardcoded parameters in code.

```
config/
├── realism/
│   ├── base.yaml           # Default distributions (priority-weighted, diurnal, etc.)
│   ├── overrides/
│   │   ├── client_A.yaml   # Client-specific adjustments
│   │   └── domain_B.yaml   # Domain-specific overrides
│   └── schemas/
│       ├── incidents.yaml  # Output schema definition
│       └── geography.yaml
├── scaling/
│   ├── small.yaml          # 1K–10K rows
│   ├── medium.yaml         # 100K–1M rows
│   └── large.yaml          # 10M+ rows (partitioned, streaming)
└── privacy/
    ├── dp_epsilon_1.yaml   # ε=1.0 DP config
    └── hipaa_safe.yaml     # HIPAA Safe Harbor config
```

### Generation Principles

| Principle | Implementation |
|-----------|----------------|
| **Reproducibility** | Every run: seed + config + version = identical output |
| **Streaming at Scale** | Partitioned Parquet + Polars streaming for >1M rows |
| **Schema Enforcement** | Pydantic models validate every row at generation time |
| **Incremental Build** | Geography → Incidents → Call Volumes → Simulation (dependency order) |
| **Parallelism** | `ray`/`dask` for embarrassingly parallel partitions; single-process for causal chains |

---

## Phase 4: VALIDATE — The Three-Pillar QC Framework

### Pillar 1: Utility (Does it work for the task?)

| Metric Category | Metrics | Threshold |
|-----------------|---------|-----------|
| **Downstream ML** | Train-on-synthetic → test-on-real AUC/F1 vs. real-real baseline | ≥ 95% of real-real |
| **Statistical Fidelity** | KS-test, Wasserstein distance, MMD on marginals | p > 0.05 (KS) / W < 0.1 |
| **Correlation Preservation** | Correlation matrix Frobenius norm diff | < 0.15 |
| **Downstream Analytics** | Query results (aggregations, joins) match real within CI | 95% CI overlap |

### Pillar 2: Fidelity (Does it look real?)

| Metric Category | Metrics | Threshold |
|-----------------|---------|-----------|
| **Structural Validity** | FK integrity, constraint satisfaction, type conformance | 100% pass |
| **Domain Plausibility** | Expert review score, business rule compliance | ≥ 4/5 expert rating |
| **Edge Case Coverage** | Rare events (priority 1, multi-agency, geographic outliers) present | ≥ 90% of known edge types |
| **Temporal Consistency** | Timestamp ordering, lifecycle logic, no time travel | 100% pass |

### Pillar 3: Privacy (Is it safe?)

| Metric Category | Metrics | Threshold |
|-----------------|---------|-----------|
| **Re-identification Risk** | k-anonymity, l-diversity, t-closeness | k ≥ 5, l ≥ 3 |
| **Attribute Inference** | Attacker success rate on sensitive attrs | ≤ random guess + 5% |
| **Differential Privacy** | ε, δ accounting (if DP used) | ε ≤ 1.0 (typical) |
| **Membership Inference** | Train/test shadow model attack AUC | ≤ 0.55 |

### Automated QC Pipeline

```yaml
# .github/workflows/synthetic-qc.yml
qc_gates:
  - gate: schema_validation
    tool: pydantic
    threshold: 100% pass
  - gate: structural_integrity
    tool: custom_sql
    threshold: 100% FK/constraint pass
  - gate: statistical_fidelity
    tool: sdmetrics / custom
    threshold: KS p>0.05, corr_diff<0.15
  - gate: downstream_utility
    tool: sklearn / xgboost
    threshold: ≥95% real-real baseline
  - gate: privacy
    tool: sdmetrics / custom_attack
    threshold: k≥5, MI_AUC≤0.55
  - gate: domain_plausibility
    tool: expert_review_checklist
    threshold: ≥4/5
```

**No delivery passes without all gates green.**

---

## Phase 5: DELIVER — Packaging for Trust

### Delivery Package Structure

```
delivery_<project>_<version>_<date>/
├── data/
│   ├── incidents.parquet
│   ├── geography.gpkg
│   └── call_volumes.parquet
├── config/
│   ├── generation_config.yaml    # Exact config to reproduce
│   ├── realism_overrides.yaml
│   └── seeds.txt
├── docs/
│   ├── data_dictionary.md
│   ├── lineage.md
│   ├── causal_assumptions.md
│   ├── qc_report.html
│   └── usage_guide.ipynb
├── qc/
│   ├── utility_metrics.json
│   ├── fidelity_metrics.json
│   ├── privacy_metrics.json
│   └── gate_results.json
└── metadata.yaml                 # Project, version, date, generator hash
```

### Versioning

- **Generator Version**: SemVer in `pyproject.toml` (e.g., `synthccd-3.2.1`)
- **Config Version**: Git commit SHA of config repo
- **Data Version**: `v<gen>.<config>.<date>` (e.g., `v3.2.1.a1b2c3d.20261129`)

---

## Phase 6: ITERATE — Learning Loop

### Feedback Channels

| Channel | Frequency | Action |
|---------|-----------|--------|
| **Client Retrospective** | Per delivery | Update SDS, adjust realism config, log lessons |
| **QC Trend Analysis** | Monthly | Detect drift, improve generators |
| **Literature Scan** | Quarterly | Incorporate new methods (diffusion, flow matching, etc.) |
| **Competitive Review** | Semi-annual | Benchmark vs. Gretel, MOSTLY AI, Hazy, Syntheticus |

### Continuous Improvement Targets

| Metric | Current | Target (6mo) |
|--------|---------|--------------|
| Downstream utility (AUC ratio) | ~92% | ≥ 97% |
| Generation speed (1M rows) | ~8 min | < 2 min |
| Config reusability | ~60% | ≥ 90% |
| Privacy audit pass rate | 100% | 100% |

---

## 🎯 Decision Rules (When to Escalate)

| Situation | Rule |
|-----------|------|
| Client wants Level 1 (marginal matching) only | **Decline** — explain why it fails; offer Level 2 minimum |
| Real data unavailable for validation | **Require** synthetic-to-synthetic validation + expert review |
| Privacy requirement ε < 0.5 | **Escalate** to privacy specialist; may need DP-SGD research |
| Scale > 100M rows | **Architect** partitioned streaming; estimate separately |
| New domain (no SCM) | **Invest** 2-week SCM elicitation before generation |

---

## 📚 References

- **TabFM**: *Foundation Models for Tabular Data* (arXiv:2609.37959) — causal synthesis transfers
- **SynthCCD REALISMGUIDE** — priority-weighted, diurnal, zone-based realism config
- **SynthGIS Architecture** — NENA-compliant geography generation pipeline
- **PSAP Research EXPERIMENT_DESIGN** — controlled experiment methodology on synthetic data
- **Privacy Literature**: DP-SGD (Abadi et al.), PATE (Papernot et al.), Synthetic DP (Jordon et al.)

---

*Methodology evolves. Last review: 2026-11-29. Next: 2027-02-28.*