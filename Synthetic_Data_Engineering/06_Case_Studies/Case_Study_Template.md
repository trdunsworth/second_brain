# Case Study Template

> **Instructions**: Duplicate for each completed engagement. Anonymize client details. Store in `06_Case_Studies/<client-anon>_<domain>_<year>.md`

---

## 📋 Case Study Metadata

| Field | Value |
|-------|-------|
| **Case Study ID** | `CS-<YYYY>-<NNN>` |
| **Client (Anonymized)** | e.g., "Midwest Metro 911 Authority" / "Regional Health System" / "FinTech Scale-up" |
| **Domain** | ☐ Public Safety ☐ Healthcare ☐ Financial ☐ Telecom ☐ Other |
| **Engagement Model** | ☐ Fixed-Price ☐ T&M ☐ Retainer ☐ Platform License |
| **Project Duration** |  |
| **Team Size** |  |
| **Publication Status** | ☐ Internal Only ☐ Anonymized Public ☐ Client-Approved Named |

---

## 🎯 The Challenge

### Business Problem
*What decision(s) was the client unable to make reliably with real data?*

### Why Synthetic Data?
- [ ] Real data inaccessible (privacy, regulations, silos)
- [ ] Real data insufficient (rare events, edge cases, bias)
- [ ] Real data too risky (PII, CJIS, HIPAA)
- [ ] Need for controlled experimentation (counterfactuals, stress tests)
- [ ] Need for ML training data at scale

### Success Criteria (Quantitative)
| Metric | Target | Actual |
|--------|--------|--------|
| e.g., Model AUC on real test set | ≥ 0.92 | 0.94 |
| e.g., Policy compliance in simulation | 100% | 100% |
| e.g., Re-identification risk | k ≥ 5 | k = 12 |

---

## 🔬 Our Approach

### Causal Model (SCM)
*Brief description + link to diagram*

### Key Assumptions
| Assumption | Validation |
|------------|------------|
| e.g., Diurnal call pattern follows gamma mixture | Fit to 3 years real data; KS p=0.34 |

### Generation Config Highlights
- **Scale**: X incidents / Y geography features / Z time series points
- **Privacy**: ε-DP (ε=1.0) / k-anon (k=5) / HIPAA Safe Harbor
- **Standards**: NENA NG911 / NFPA 1710 / CJIS / HIPAA
- **Integration**: PostGIS / Snowflake / Databricks / Parquet lake

---

## 📊 Results

### Utility (Downstream Performance)
| Task | Real-Data Baseline | Synthetic-Only | Ratio | Notes |
|------|-------------------|----------------|-------|-------|
| e.g., Priority classification (XGB) | AUC 0.95 | AUC 0.93 | 0.98 |  |
| e.g., Staffing policy optimization | 92% compliance | 94% compliance | 1.02 | Synthetic found better policy |

### Fidelity (Statistical Quality)
| Metric | Result | Threshold | Pass |
|--------|--------|-----------|------|
| KS-test (all marginals) | p > 0.05: 94% of cols | > 90% | ✅ |
| Correlation Frobenius diff | 0.08 | < 0.15 | ✅ |
| Edge case coverage | 18/20 types present | ≥ 90% | ✅ |

### Privacy (Risk Assessment)
| Metric | Result | Threshold | Pass |
|--------|--------|-----------|------|
| k-anonymity (quasi-IDs) | k = 12 | k ≥ 5 | ✅ |
| Membership inference AUC | 0.52 | ≤ 0.55 | ✅ |
| Exact match rate | 0.0% | 0% | ✅ |

### Efficiency
| Metric | Value |
|--------|-------|
| Generation time (full scale) | 47 minutes |
| Config reusability | 85% (vs. from-scratch) |
| QC automation | 92% of gates automated |

---

## 💬 Client Impact

### Decisions Enabled
1. **Decision 1**: *e.g., Approved 3-unit peak overlay based on simulation showing 14% response time improvement*
2. **Decision 2**: *e.g., ML model deployed to production with synthetic pre-training + real fine-tuning*

### Quantified Value
| Value Type | Estimate | Basis |
|------------|----------|-------|
| Cost avoidance | $X | Avoided real data procurement / labeling |
| Risk reduction | $Y | Privacy compliance / breach risk |
| Revenue enablement | $Z | New product / model enabled |
| Time savings | N weeks | vs. traditional data prep |

### Testimonial (Anonymized)
> *"The synthetic data not only passed our privacy audit — it outperformed our real-data baseline on the staffing optimization task. We're expanding to three more regions."*
> — **Director of Operations, Anonymized Client**

---

## 🧠 Lessons Learned

### What Worked Well
- [ ] Causal grounding caught a priority-weighting bug early
- [ ] Automated QC gates prevented a scale-time regression
- [ ] Client engineer embedded in team accelerated config iteration

### What We'd Do Differently
- [ ] Earlier expert review on geographic zone multipliers
- [ ] More synthetic-to-synthetic validation before real data access
- [ ] Config versioning from day 1 (retro-fitted in week 3)

### Reusable Assets Created
- [ ] Realism config module: `config/realism/overrides/<domain>.yaml`
- [ ] QC gate: `qc/gates/edge_case_coverage.py`
- [ ] Validation notebook: `notebooks/validate_<domain>.ipynb`

---

## 📈 Follow-Up

| Item | Status |
|------|--------|
| 30-day post-delivery check | ☐ Complete |
| 90-day value realization | ☐ Scheduled |
| Expansion scope defined | ☐ In discussion |
| Case study publication approved | ☐ Yes / ☐ No |

---

*Template version: 0.1 | Part of Synthetic Data Engineering methodology*