---
type: experiment
status: active
created: 2026-12-30
updated: 2026-12-30
tags:
  - time-series
  - forecasting
  - experiment
  - 9-1-1
  - staffing
  - nixtlaverse
  - timecopilot
  - synthetic-data
aliases:
  - 9-1-1 Staffing Forecast Experiment
  - 168-point vs 168-step linear
---
# 9-1-1 Predictive Staffing Guide — Experiment Protocol

A company sells a predictive staffing guide for 9-1-1 centers. It produces **hourly forecasts one week ahead** — 168 points, Sunday 00:00 through Saturday 23:00 — and the center staffs to them. We want to test whether that 168-point weekly-ahead forecast is more accurate than a **linear forecast projected 168 steps ahead**, across a range of center volumes from small to mega.

This note is the **master protocol** for the experiment series. Every build decision below is cross-referenced to the note where it is implemented.

---

## Research questions

| # | Question |
|---|---|
| RQ1 | Is the company's 168-point weekly-ahead forecast more accurate than a linear 168-step-ahead forecast? |
| RQ2 | Does the answer depend on center volume (small → mega)? |
| RQ3 | Is the advantage consistent across hours of the week, or concentrated (e.g. peak vs off-peak)? |
| RQ4 | Which Nixtlaverse / TimeCopilot models come closest to the company's 168-point output, and can they beat it? |

---

## Hypotheses

- **H1 (primary):** The 168-point weekly-ahead forecast beats the linear 168-step forecast on both adjusted R² and Sekitani–Murakami OWA, because it captures weekly/daily seasonality the linear projection misses.
- **H2:** The gap widens as center volume grows (mega centers have stronger, more stable weekly/daily patterns; small centers are noise-dominated).
- **H3:** The company's forecast is strongest on peak hours; the linear forecast may compete on flat overnight stretches.

> These are working hypotheses. Record actual results in `08 Analysis and Comparison Template.md` and mark each hypothesis supported/rejected/inconclusive.

---

## Experimental design — overview

| Element | Specification |
|---|---|
| **Unit of analysis** | One 9-1-1 center (one `unique_id`) |
| **History length** | 2+ years of hourly call volume → 104–106 weekly forecast origins per center |
| **Forecast horizon** | h = 168 hours (Sunday 00:00 → Saturday 23:00) |
| **Forecast cadence** | Weekly rolling origin: at end of week `w`, forecast week `w+1` |
| **Approach A (company)** | 168-point weekly-ahead forecast — the company's staffing guide output |
| **Approach B (baseline)** | Linear forecast projected 168 steps ahead |
| **Centers / volume tiers** | Small → medium → large → mega (defined in `01 Synthetic Call-Volume Data`) |
| **Data generator** | `generate_synthetic_911_panel.py` — sources: `synthccd` (SynthCCD phone counts), `synforecast` (offline, known labels), `hybrid` (both) |
| **Libraries** | Nixtlaverse (StatsForecast, MLForecast, NeuralForecast, ConformalForecast, UtilsForecast) + TimeCopilot (Forecaster, Agent, model hub, MedianEnsemble) |
| **Accuracy metrics** | adjusted R² ; Sekitani–Murakami Overall Weighted Average (OWA) |
| **Validation** | Rolling origin; 3-way train / calibrate / test; purge gap (see `07 Validation Protocol`) |
| **Reproducibility** | Fixed seeds, pinned library versions, held-out test set never touched during selection |

---

## How the notes map to build steps

| Note | Purpose | When to write |
|---|---|---|
| `01 Synthetic Call-Volume Data` | Generate 2+ years of hourly call volume per center tier; output `unique_id, ds, y` | Build the data first |
| `02 Forecast Specifications` | Define Approach A vs Approach B precisely; pick models from both hubs | Before any fitting |
| `03 Nixtlaverse Implementation` | Stats/ML/NeuralForecast pipelines, rolling origin, conformal intervals | Implement A & B in Nixtlaverse |
| `04 TimeCopilot Implementation` | TimeCopilot Forecaster vs Agent; MedianEnsemble GIFT-Eval core | Implement A & B in TimeCopilot |
| `05 Evaluation Metrics` | adjusted R² + Sekitani–Murakami OWA formulas and computation | Before scoring |
| `06 Validation Protocol` | Rolling origin, train/calibrate/test, purge gap, 104–106 origins | Before scoring |
| `07 Analysis and Comparison Template` | Result tables, volume-tier breakdown, hypothesis scoring | After scoring |
| `08 Execution Log and Checklist` | To-do list, decisions log, open questions | Throughout |
| `09 Data-Amount Recommendation` | How much history to use per center; 2-year minimum, 3–4 years preferred | Read during Phase 1 (before `01`) |
| `10 Literature Survey` | Extensive literature survey substantiating the research and methodology; 35 references | Read before building; cite when writing up |

> Suggested build order: 01 → 02 → 05 → 06 → 03 → 04 → 07 → 08. Write 00 last if you want to lock the protocol after seeing the data.

---

## Known constraints from the vault

- **Nixtlaverse** standardises on the long panel `[unique_id, ds, y]`; every engine emits the same keyed forecast frame, so cross-library comparison is one merge + one `evaluate()` (see `[[Nixtlaverse]]` §5–6).
- **TimeCopilot's** published SOTA (GIFT-Eval) comes from `MedianEnsemble([Chronos-2, TimesFM, TiRex])` + isotonic regression — **no LLM involved**. If you use the TimeCopilot Agent, log its selection path; it is stochastic (see `[[TimeCopilot]]` §2, §5).
- **Model Validation Strategies** §8: frozen splits, rolling origin, refit at every origin, HLN and Clark-West corrections, three-way train/calibrate/test. The agent's autonomous CV cannot be held to that standard — prefer driving evaluation yourself via the Forecaster.
- **SynForecast** (in Nixtlaverse) is the synthetic-data instrument: `RegimeSwitching`, `EnergyLoad`, `HawkesProcess` (self-exciting incidents), `INAR`/`PoissonProcess` (counts), `IntermittentDemand` (small centers). It emits `[unique_id, ds, y]`, seed-deterministic.

---

## Open questions (to resolve in the notes)

- [ ] What counts as "the company's forecast" — do we have their actual output, or are we reconstructing a plausible 168-point weekly-ahead forecast from the same data?
- [ ] Is Approach B a single linear trend extrapolated 168 hours, or recursive 168-step linear? Pin this in `02`.
- [ ] How many centers per volume tier, and how many random seeds per center?
- [ ] What is the forecast origin rule exactly (end of week w → week w+1; or origin at Sunday 00:00 of week w)?

---

## Cross-links

- `[[Nixtlaverse]]` — shared data contract, the nine libraries, ConformalForecast (§3), SynForecast (§4)
- `[[TimeCopilot]]` — Agent vs Forecaster, model hub, GIFT-Eval / MedianEnsemble
- `[[Model Validation Strategies]]` — §8 three-way split, rolling origin, HLN/Clark-West
- `[[time-series-forecasting-models]]` — model family context
- `[[Forecasting Libraries and Frameworks]]` — estimator-interface vs shared-contract design axes
- `[[Intermittent and Sparse Demand]]` — small-center behavior (Croston, TSB)

---

## References

- Sekitani, K. & Murakami, S. Framework for comparing accuracy of time-series forecasting methods (Overall Weighted Average: OWA = 0.5 × (MASE/MASEₙₐᵢᵥₑ₂ + sMAPE/sMAPEₙₐᵢᵥₑ₂)).
- Garza et al. StatsForecast / NeuralForecast / MLForecast (Nixtlaverse).
- Garza & Rosillo (2025) TimeCopilot (arXiv:2509.00616v3).
