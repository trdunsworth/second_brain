# Quality Gates & Best Practices

> **Version**: 0.1  
> **Status**: Active Standard  
> **Mandatory**: All deliveries must pass all gates

---

## 🚦 The Three-Pillar QC Framework (Non-Negotiable)

### Pillar 1: UTILITY — "Does it work for the task?"

| Gate | Metric | Threshold | Tool | Automation |
|------|--------|-----------|------|------------|
| **U1** | Downstream ML AUC ratio (train-synth → test-real / train-real → test-real) | ≥ 0.95 | `sklearn`, `xgboost`, `lightgbm` | ✅ CI |
| **U2** | Downstream regression MAE ratio | ≤ 1.10 | `sklearn` | ✅ CI |
| **U3** | Query result overlap (aggregations, joins) | 95% CI overlap | `duckdb`, `polars` | ✅ CI |
| **U4** | Rare class representation (min 1% or 10 samples) | ≥ 90% of real classes | Custom | ✅ CI |

### Pillar 2: FIDELITY — "Does it look real?"

| Gate | Metric | Threshold | Tool | Automation |
|------|--------|-----------|------|------------|
| **F1** | Schema validation (types, nulls, constraints) | 100% pass | `pydantic` | ✅ CI |
| **F2** | Referential integrity (FK, uniqueness) | 100% pass | Custom SQL | ✅ CI |
| **F3** | Marginal distribution KS-test | p > 0.05 (all cols) | `scipy.stats` | ✅ CI |
| **F4** | Wasserstein distance (continuous) | < 0.1 | `scipy.stats` | ✅ CI |
| **F5** | Correlation matrix Frobenius diff | < 0.15 | `numpy` | ✅ CI |
| **F6** | Mutual information matrix diff | < 0.1 | `sklearn` | ✅ CI |
| **F7** | Edge case coverage (known rare events) | ≥ 90% present | Custom checklist | 🔄 Semi-auto |
| **F8** | Temporal/logical consistency (no time travel, valid lifecycles) | 100% pass | Custom rules | ✅ CI |
| **F9** | Domain expert plausibility score | ≥ 4/5 | Review form | 👤 Manual |

### Pillar 3: PRIVACY — "Is it safe?"

| Gate | Metric | Threshold | Tool | Automation |
|------|--------|-----------|------|------------|
| **P1** | k-anonymity (on quasi-identifiers) | k ≥ 5 | `sdmetrics`, custom | ✅ CI |
| **P2** | l-diversity (sensitive attrs) | l ≥ 3 | Custom | ✅ CI |
| **P3** | t-closeness (earth mover distance) | t ≤ 0.2 | Custom | ✅ CI |
| **P4** | Membership inference attack AUC | ≤ 0.55 | Shadow model attack | ✅ CI |
| **P5** | Attribute inference attack AUC | ≤ random + 0.05 | Shadow model attack | ✅ CI |
| **P6** | Exact match rate (real records in synthetic) | 0% | Deduplication | ✅ CI |
| **P7** | DP accounting (if DP used) | ε ≤ budget, δ ≤ 1e-5 | `OpenDP` | ✅ CI |

---

## 🎯 Gate Execution Protocol

### When Gates Run

| Trigger | Gates |
|---------|-------|
| **Every generation run** (sample) | U1–U4, F1–F6, P1–P6 |
| **Config freeze → First generation** | ALL gates (full volume sample) |
| **Scale test** (full volume) | ALL gates |
| **Pre-delivery** | ALL gates + F9 (expert review) |
| **Post-delivery audit** (30 days) | Spot-check F1–F3, P1–P3 |

### Gate Results Format (JSON)

```json
{
  "gate_id": "U1",
  "name": "Downstream ML AUC Ratio",
  "threshold": 0.95,
  "actual": 0.97,
  "pass": true,
  "details": {
    "model": "XGBoost",
    "target": "priority",
    "train_synth_auc": 0.92,
    "train_real_auc": 0.95,
    "ratio": 0.968
  },
  "timestamp": "2026-11-29T14:32:00Z",
  "generator_version": "synthccd-3.2.1",
  "config_hash": "a1b2c3d4"
}
```

### Failure Protocol

| Severity | Action |
|----------|--------|
| **Single gate fail** | Halt pipeline; investigate; fix config or generator; re-run |
| **Multiple pillar fail** | Root cause analysis; may require SCM revision |
| **Privacy gate fail (P1–P7)** | **Immediate stop**; engage privacy specialist; do not deliver |
| **Expert review fail (F9)** | Document gaps; iterate realism config; re-review |

---

## 📝 Best Practices by Phase

### Discovery

- [ ] **Decision-first**: No synthetic data without a decision it enables
- [ ] **Quantify success**: "Model AUC ≥ 0.92" not "good quality"
- [ ] **Access reality**: Get real data samples or explicit zero-data agreement
- [ ] **Constraint inventory**: Privacy, standards, scale, integration — all documented

### Modeling (SCM)

- [ ] **Draw the DAG**: Every project has a causal diagram (Mermaid/YAML)
- [ ] **Identify confounders**: What creates spurious correlations?
- [ ] **Intervention validity**: Document what `do(X=x)` is supported
- [ ] **Boundary conditions**: Where does the model break? (extrapolation limits)
- [ ] **Sensitivity analysis**: Which assumptions matter most?

### Generation

- [ ] **Config-driven everything**: No hardcoded params in Python
- [ ] **Reproducible seeds**: Seed + config + version = identical output
- [ ] **Streaming at scale**: Polars lazy + partitioned Parquet for >1M rows
- [ ] **Schema enforcement**: Pydantic models validate every row
- [ ] **Dependency order**: Geography → Incidents → Volumes → Simulation

### Validation

- [ ] **Automate everything possible**: CI runs gates on every config change
- [ ] **Sample smart**: Stratified by priority, agency, zone, time
- [ ] **Compare to real**: Always have real data reference (or expert proxy)
- [ ] **Track trends**: Gate metrics over time → detect drift early
- [ ] **Document failures**: Failed gates = learning; log in retrospective

### Delivery

- [ ] **Complete package**: Data + Config + Docs + QC + Lineage
- [ ] **Version everything**: Generator, config, data all versioned
- [ ] **Validation notebook**: Client can re-run QC themselves
- [ ] **Support window**: 30 days post-delivery included

---

## ⚡ Quick Reference: Common Pitfalls

| Pitfall | Symptom | Prevention |
|---------|---------|------------|
| **Level 1 generation** (marginal matching) | Correlations broken; downstream ML fails | Enforce Level 2+ (constraints + conditional) |
| **No causal model** | Can't explain why; interventions invalid | Require SCM before generation |
| **Privacy theater** | Claims DP but no ε accounting | Require OpenDP accounting + attack tests |
| **Scale surprise** | Works at 10K, fails at 1M | Scale test at 10× target in scoping |
| **Config drift** | Same config, different output over time | Pin versions; hash configs; immutable seeds |
| **Missing edge cases** | Rare but critical events absent | Explicit edge case checklist in QC |
| **Silent schema break** | Downstream pipeline crashes | Pydantic validation on every row |
| **Non-reproducible** | Can't regenerate exact delivery | Seed + config + version locked in delivery |

---

## 📋 QC Checklist Template (Per Delivery)

```
Project: ___________  Version: ___________  Date: ___________

UTILITY GATES
☐ U1  Downstream ML AUC ratio ≥ 0.95  | Actual: _____  Pass/Fail
☐ U2  Regression MAE ratio ≤ 1.10    | Actual: _____  Pass/Fail
☐ U3  Query overlap 95% CI           | Actual: _____  Pass/Fail
☐ U4  Rare class coverage ≥ 90%      | Actual: _____  Pass/Fail

FIDELITY GATES
☐ F1  Schema validation 100%         | Actual: _____  Pass/Fail
☐ F2  Referential integrity 100%     | Actual: _____  Pass/Fail
☐ F3  KS-test p > 0.05 (all cols)    | Actual: _____  Pass/Fail
☐ F4  Wasserstein < 0.1              | Actual: _____  Pass/Fail
☐ F5  Correlation diff < 0.15        | Actual: _____  Pass/Fail
☐ F6  MI matrix diff < 0.1           | Actual: _____  Pass/Fail
☐ F7  Edge cases ≥ 90% present       | Actual: _____  Pass/Fail
☐ F8  Temporal consistency 100%      | Actual: _____  Pass/Fail
☐ F9  Expert review ≥ 4/5            | Reviewer: _____  Pass/Fail

PRIVACY GATES
☐ P1  k-anonymity k ≥ 5              | Actual: _____  Pass/Fail
☐ P2  l-diversity l ≥ 3              | Actual: _____  Pass/Fail
☐ P3  t-closeness t ≤ 0.2            | Actual: _____  Pass/Fail
☐ P4  Membership inference AUC ≤ 0.55| Actual: _____  Pass/Fail
☐ P5  Attribute inference ≤ rand+5%  | Actual: _____  Pass/Fail
☐ P6  Exact match rate 0%            | Actual: _____  Pass/Fail
☐ P7  DP accounting (if applicable)  | ε=____ δ=____  Pass/Fail

OVERALL: ☐ ALL GATES PASS → READY FOR DELIVERY
         ☐ FAILURES EXIST → DO NOT DELIVER

Signed: _________________________  Date: ___________
```

---

*Standard version: 0.1 | Enforced: 2026-11-29 | Review: 2027-02-28*