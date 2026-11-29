# Project Specification Template

> **Instructions**: Duplicate this file for each new engagement. Fill all sections. Store in `04_Project_Templates/<client>_<project>_<date>.md`

---

## 📋 Project Metadata

| Field | Value |
|-------|-------|
| **Project ID** | `SYN-<YYYY>-<NNN>` (e.g., `SYN-2026-001`) |
| **Client** |  |
| **Client Contact** | Name / Email / Phone |
| **DMA Lead** |  |
| **Engagement Model** | ☐ Project-Based ☐ Retainer ☐ Platform License ☐ Embedded Team |
| **Start Date** |  |
| **Target Delivery** |  |
| **Classification** | ☐ Public ☐ Confidential ☐ Restricted (CJIS/HIPAA) |

---

## 🎯 Decision Context (DISCOVER Phase)

### What Decisions Will This Synthetic Data Support?

| Decision | Stakeholder | Success Metric |
|----------|-------------|----------------|
| e.g., "Train fraud detection model" | ML Team | AUC ≥ 0.92 on real test set |
| e.g., "Test dispatch staffing policy" | Operations | Policy passes NFPA 1710 in sim |
| e.g., "Regulatory submission for data sharing" | Legal/Compliance | Re-id risk < threshold |

### What Real Data Is Available?

| Dataset | Schema Access? | Sample Rows? | Full Distributions? | Volume |
|---------|----------------|--------------|---------------------|--------|
| e.g., `cad_incidents` | ☐ Yes ☐ No | ☐ Yes ☐ No | ☐ Yes ☐ No | 2.3M rows |

### Constraints & Requirements

| Constraint | Detail | Verification Method |
|------------|--------|---------------------|
| **Privacy** | ε-differential privacy (ε=1.0) / k-anon (k=5) / HIPAA Safe Harbor | Automated QC gate |
| **Standards** | NENA NG911 / NFPA 1710 / CJIS / HIPAA / GDPR | Compliance checklist |
| **Scale** | 500K incidents + 10K geography features | Generation time < 2 hrs |
| **Refresh** | Monthly batch / Daily streaming / One-time | Pipeline design |
| **Integration** | Must load into PostGIS / Snowflake / Databricks | Load test in QC |

---

## 🧠 Causal Assumptions (MODEL Phase)

### Structural Causal Model (SCM)

```mermaid
graph TD
    A[Time of Day] --> B[Call Volume]
    B --> C[Queue Depth]
    C --> D[Dispatch Delay]
    D --> E[Travel Time]
    E --> F[On-Scene Time]
    F --> G[Clear Time]
    H[Agency] --> I[Priority Distribution]
    I --> D
    J[Geography Zone] --> E
```

*Attach full `scm.yaml` or Mermaid diagram*

### Key Causal Assumptions

| Assumption | Confidence | Sensitivity Test |
|------------|------------|------------------|
| Time-of-day → call volume (diurnal pattern) | High | Shift peak ±2 hrs |
| Priority → resource allocation (dispatch logic) | High | Swap priority weights |
| Zone → travel time multiplier | Medium | ±30% zone multipliers |

### Interventions Supported

| Intervention | Valid? | Notes |
|--------------|--------|-------|
| `do(call_volume = x)` | Yes | Scale generator |
| `do(priority_dist = y)` | Yes | Config override |
| `do(zone_multiplier = z)` | Yes | Config override |
| `do(dispatch_policy = new)` | **No** | Requires simulation engine |

### Extrapolation Boundaries

- **Temporal**: Valid for 2020–2030 patterns (calibration data range)
- **Geographic**: Valid for US municipal jurisdictions (NENA standards)
- **Volume**: Validated up to 1M incidents/day (linear scaling assumed beyond)

---

## ⚙️ Generation Config (GENERATE Phase)

### Realism Config (YAML)

```yaml
# config/realism/overrides/<project>.yaml
# Extends config/realism/base.yaml

agencies:
  - name: LAW
    display: POLICE
    priority_weights:
      1: 0.15
      2: 0.35
      3: 0.35
      4: 0.15
  - name: FIRE
    display: FIRE
    priority_weights:
      1: 0.25
      2: 0.40
      3: 0.25
      4: 0.10

diurnal_pattern:
  peak_hours: [11, 12, 13, 14, 15, 16, 17, 18]
  valley_hours: [2, 3, 4, 5]
  peak_multiplier: 2.3
  valley_multiplier: 0.4

zone_multipliers:
  URBAN: 0.8
  SUBURBAN: 1.0
  RURAL: 1.5

privacy:
  epsilon: 1.0
  delta: 1e-5
  mechanism: gaussian
```

### Scaling Config

| Parameter | Value |
|-----------|-------|
| **Target Rows** |  |
| **Partitions** |  |
| **Parallel Workers** |  |
| **Output Format** | ☐ Parquet ☐ CSV ☐ JSON ☐ GeoPackage ☐ PostGIS |
| **Compression** | ☐ Snappy ☐ Zstd ☐ None |

---

## ✅ Acceptance Criteria (VALIDATE Phase)

### Gate Definitions

| Gate | Metric | Threshold | Tool | Pass/Fail |
|------|--------|-----------|------|-----------|
| **Schema** | Pydantic validation | 100% pass | `pydantic` | ☐ |
| **Integrity** | FK/constraint satisfaction | 100% pass | Custom SQL | ☐ |
| **Utility** | Train-synth → test-real AUC ratio | ≥ 95% of real-real | `sklearn`/`xgb` | ☐ |
| **Fidelity** | KS-test p-value (marginals) | > 0.05 | `scipy.stats` | ☐ |
| **Fidelity** | Correlation matrix diff (Frobenius) | < 0.15 | Custom | ☐ |
| **Privacy** | k-anonymity | k ≥ 5 | `sdmetrics` | ☐ |
| **Privacy** | Membership inference AUC | ≤ 0.55 | Custom attack | ☐ |
| **Domain** | Expert plausibility score | ≥ 4/5 | Review checklist | ☐ |

### Custom Acceptance Criteria (Client-Specific)

| Criterion | Target | Measurement |
|-----------|--------|-------------|
| e.g., "Priority 1 incidents have realistic travel times" | Median within 10% of real | Statistical comparison |
| e.g., "No PII leakage in synthetic addresses" | 0 real addresses reproduced | Deduplication check |

---

## 📦 Deliverables Checklist

| Deliverable | Format | Due | Status |
|-------------|--------|-----|--------|
| **Synthetic Dataset** | Parquet/GeoPackage/etc. |  | ☐ |
| **Data Dictionary** | Markdown + JSON Schema |  | ☐ |
| **QC Report** | HTML + PDF |  | ☐ |
| **Generation Config** | YAML (versioned) |  | ☐ |
| **Lineage Document** | Markdown |  | ☐ |
| **Usage Guide** | Jupyter Notebook |  | ☐ |
| **Causal Assumptions** | Markdown + Mermaid |  | ☐ |
| **Compliance Evidence** | PDF checklist |  | ☐ |

---

## 📅 Timeline & Milestones

| Milestone | Target Date | Owner | Status |
|-----------|-------------|-------|--------|
| SDS Signed |  |  | ☐ |
| SCM Reviewed |  |  | ☐ |
| Config Frozen |  |  | ☐ |
| Generation Complete |  |  | ☐ |
| QC Gates Pass |  |  | ☐ |
| Delivery Package |  |  | ☐ |
| Client Acceptance |  |  | ☐ |
| Retrospective |  |  | ☐ |

---

## 💰 Budget & Billing

| Item | Rate | Units | Total |
|------|------|-------|-------|
| Discovery & SCM | $X/hr | Y hrs | $Z |
| Config & Generation | $X/hr | Y hrs | $Z |
| QC & Validation | $X/hr | Y hrs | $Z |
| Documentation | $X/hr | Y hrs | $Z |
| **Total** |  |  | **$** |

**Payment Terms**: Net 30 / Milestone-based / Retainer drawdown

---

## 🔒 Risk Register

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Real data not available for validation | Medium | High | Synthetic-to-synthetic + expert review |
| Privacy gate fails (re-id risk) | Low | Critical | DP fallback; reduce granularity |
| Utility below threshold | Medium | High | Iterate realism config; collect more real data |
| Scale exceeds capacity | Low | Medium | Partitioned streaming; cloud burst |

---

## 📝 Sign-Off

| Role | Name | Signature | Date |
|------|------|-----------|------|
| DMA Lead |  |  |  |
| Client Sponsor |  |  |  |
| Technical Reviewer |  |  |  |

---

*Template version: 0.1 | Part of Synthetic Data Engineering methodology*