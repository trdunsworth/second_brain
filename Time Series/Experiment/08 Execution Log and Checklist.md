---
type: experiment
status: active
created: 2026-12-30
updated: 2026-12-30
tags:
  - time-series
  - experiment
  - checklist
  - execution-log
  - decisions
aliases:
  - Experiment checklist
  - Decisions log
---
# 08 — Execution Log and Checklist

The working note for running the experiment end to end. Use it as a to-do list, a decisions log, and a place to park open questions. Check items off as you complete them.

---

## Build-order checklist

### Phase 1 — Data
- [ ] `01 Synthetic Call-Volume Data`: choose volume tiers, calls/hour per tier, centers per tier, seeds per center.
- [ ] `01`: generate panel; confirm 104–106 weekly origins per center.
- [ ] `01`: save panel + known regime-shift weeks / incident windows + holiday overlay.
- [ ] `01`: decide missingness — inject gaps (label them) or keep clean panel.

### Phase 2 — Spec
- [ ] `02`: lock Approach B flavor (recommendation: B2 recursive linear).
- [ ] `02`: lock exact origin cutover (e.g., Saturday 23:00 → Sunday 00:00).
- [ ] `02`: pick Nixtlaverse "company proxy" model for Approach A.
- [ ] `02`: pick TimeCopilot hub models for Approach A and B.
- [ ] `05`: lock adjusted R² `p` proxy for black-box models; sMAPE zero-handling; aggregation (mean vs median).
- [ ] `06`: lock train/calibrate/test week split; purge gap size.

### Phase 3 — Implement
- [ ] `03`: run StatsForecast / MLForecast / NeuralForecast; save keyed forecast frames.
- [ ] `03`: optional ConformalForecast arm — calibrate on calibrate segment only.
- [ ] `04`: run TimeCopilot Forecaster with pinned CV (not defaults).
- [ ] `04`: run MedianEnsemble([Chronos-2, TimesFM, TiRex]) baseline.
- [ ] `04`: optional Agent arm — log selection path, temperature, prompt, multiple trials.
- [ ] All frames share schema `unique_id, ds, origin, model, yhat`.

### Phase 4 — Score
- [ ] `05`: compute adjusted R² and OWA per center; Naive-2 denominators per center.
- [ ] `05`: stratify by hour-of-week for RQ3.
- [ ] `05`: save per-center + per-tier results to `results/`.

### Phase 5 — Analyze
- [ ] `07`: fill Tables 1–3; run Diebold–Mariano / Clark-West per tier.
- [ ] `07`: score H1/H2/H3 (supported / rejected / inconclusive).
- [ ] `07`: write the bottom-line decision (does the staffing guide beat linear?).

### Phase 6 — Close
- [ ] `00`: update verdicts and close open questions.
- [ ] `08`: record library versions and hashes of frozen test set.

---

## Decisions log

| Date | Decision | Where locked | Rationale |
|---|---|---|---|
| | | | |
| | | | |

---

## Open questions / blockers

- [ ] Do we have the company's actual 168-point output, or only a proxy? (blocks headline claim wording)
- [ ] How many centers per tier and seeds per center?
- [ ] ConformalForecast arm: include or out of scope (alpha library)?
- [ ] Agent arm: worth the stochastic noise, or Forecaster-only?
- [ ] Timezone handling for `ds` — UTC vs local, kept constant?

---

## Reproducibility record

| Item | Value |
|---|---|
| Nixtlaverse versions | |
| TimeCopilot version | |
| Python version | |
| Panel file hash | |
| Random seeds | |
| Test set frozen? (y/n + hash) | |
| Origin rule | |

---

## Cross-links

- `00 Experiment Index and Protocol` — RQs, hypotheses
- `01 Synthetic Call-Volume Data` — data generation
- `02 Forecast Specifications` — Approach A vs B
- `03 Nixtlaverse Implementation` — Nixtlaverse build
- `04 TimeCopilot Implementation` — TimeCopilot build
- `05 Evaluation Metrics` — scoring
- `06 Validation Protocol` — train/calibrate/test
- `07 Analysis and Comparison Template` — results tables
