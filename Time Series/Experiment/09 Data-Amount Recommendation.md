---
type: experiment
status: active
created: 2026-12-30
updated: 2026-12-30
tags:
  - time-series
  - experiment
  - methodology
  - training-data-size
  - history-length
  - sample-size
aliases:
  - How much history do we need
  - Data-amount recommendation
---
# 09 — Data-Amount and History-Length Recommendation

**Question:** How much historical call-volume data should be used to build each 168-hour point forecast?

This note reviews the relevant evidence and gives a concrete recommendation for the 9-1-1 staffing-guide experiment: **use at least 2 years (≈104–106 weekly rolling origins) of hourly history per center**, with 3–4 years preferred where available. Read this **before** generating the synthetic panel in `01` and before locking the train/calibrate/test split in `06`.

---

## What the evidence says

| Source | Finding | Relevance to this experiment |
|---|---|---|
| **M4 Competition** (Makridakis et al.) | Minimum training observations: **700 for hourly series**, 93 for daily, 80 for weekly, 42 for monthly, 16 for quarterly, 13 for yearly. | 700 hourly points ≈ 29 days — that is the *absolute floor to run a model*, not enough to learn weekly+yearly seasonality. |
| **Rule of thumb** (Stats SE, forecasting practice) | For forecasts weeks ahead, use **more than 2 years** (104+ seasonal points); a 4-year history lets you extract multiple annual cycles. | Directly applicable: weekly seasonality (168h) needs multiple full years to separate from trend and noise. |
| **Pediatric asthma clinic-visits study** (Europe PMC) | XGBoost and Bi-LSTM accuracy **peaked at 2 years of training data**; performance did not keep improving with more. | Suggests 2 years is a practical optimum, not just a floor — diminishing returns beyond. |
| **Prophet methodological guide** (arXiv:2601.05929) | Used a **730-day (2-year)** initial training period to estimate trend and seasonal components. | Independent convergence on 2 years as a standard training window. |
| **"Size Matters" literature** (multiple studies) | Forecast accuracy improves with training size as a learning curve; machine-learning methods benefit more than statistical baselines at larger samples; foundation models can do well with little data (2%–100% fractions). | ML/NeuralForecast models in this experiment will gain more from extra history than StatsForecast; TimeCopilot foundation models may need less. |

### Key takeaways

1. **2 years is the minimum defensible history** for hourly data with weekly seasonality. It gives you ~17,520 hourly observations and ~104–106 weekly rolling origins — enough to estimate daily (24h) and weekly (168h) seasonality and to run a meaningful rolling-origin evaluation.
2. **More history (3–4 years) helps separate trend from seasonality** and gives more origins, but accuracy gains taper off (the asthma study plateaued at 2 years).
3. **700 hourly points (M4 minimum) is nowhere near enough** — it cannot capture a full weekly cycle reliably, let alone yearly patterns or holiday effects.
4. **Method interacts with data size:** StatsForecast/ETS/ARIMA need less history than MLForecast/NeuralForecast; TimeCopilot foundation models can be competitive with little data but are not a substitute for learning your center's own weekly pattern.

---

## Recommendation for this experiment

| Element | Recommendation |
|---|---|
| **Minimum history per center** | 2 years of hourly call volume (≈17,520 observations). |
| **Preferred history** | 3–4 years if available (more rolling origins, better seasonality estimation). |
| **Weekly rolling origins** | ≈104–106 per center at 2 years; ≈156–178 at 3 years; ≈208–212 at 4 years. |
| **Hold-out test set** | Final 8–12 weeks (≈8–12 origins) never touched during fitting/calibration. |
| **Calibrate segment** | If using ConformalForecast, add ~6–12 weeks between train and test. |
| **Small centers** | Still use 2 years of history; low counts add noise but the weekly pattern is still estimable — do not shorten history to compensate. |
| **Mega centers** | 2 years is sufficient; extra years give diminishing returns (per the asthma-study plateau). |

### Why not less than 2 years?

- **Weekly seasonality (168h):** One year = 52 weekly cycles. Two years = 104 cycles — enough for StatsForecast's AutoETS/SeasonalNaive and MLForecast's lag features to learn the Sunday-vs-Friday shape that the staffing guide relies on.
- **Rolling-origin evaluation:** You need enough origins to get a stable accuracy estimate. At 2 years you get ~104 weekly origins; at 6 months you'd get ~26, which is too few to distinguish Approach A from Approach B reliably (see `07` statistical testing).
- **Holiday/annual effects:** 9-1-1 volume has annual patterns (e.g., New Year's, summer). One year gives you one observation per holiday; two years gives you two — barely enough. Three to four is better.

### Why not indefinitely more?

- **Diminishing returns:** The asthma/ML study found accuracy peaked at 2 years of training.
- **Concept drift:** Call-volume patterns, staffing, and center protocols change over years. Very old data may reflect a different center and hurt more than help.
- **Compute:** NeuralForecast training time scales with history; no accuracy gain to justify doubling from 2 to 4 years if the curve has plateaued.

---

## How this maps into the experiment notes

| Note | What to set based on this recommendation |
|---|---|
| `01 Synthetic Call-Volume Data` | Generate 2 years (default) per center; optionally 3–4 years for the "more history" sensitivity check. Confirm 104–106 origins. |
| `02 Forecast Specifications` | State history length used by each model; note that StatsForecast and NeuralForecast may use different effective windows. |
| `06 Validation Protocol` | Train segment = most of the 2 years (e.g., first ~80 weeks); calibrate ≈6–12 weeks; test ≈8–12 final weeks. |
| `07 Analysis and Comparison Template` | If you run a sensitivity check with 1 vs 2 vs 4 years, tabulate accuracy by history length here. |

---

## Sensitivity check to run (optional, recommended)

Run the full A-vs-B comparison with **three history lengths** per center:
- 1 year (~52 origins)
- 2 years (~104 origins) ← primary
- 4 years (~208 origins)

If accuracy plateaus between 2 and 4 years (as the literature suggests), you can defend 2 years as the cost-effective choice. If 4 years is clearly better, extend the primary history.

Record results in `07` Table 1 with an added "history length" dimension.

---

## Cross-links

- `00 Experiment Index and Protocol` — experiment overview and hypotheses
- `01 Synthetic Call-Volume Data` — panel generation; set history length here
- `02 Forecast Specifications` — Approach A vs B definitions
- `06 Validation Protocol` — train/calibrate/test split of the history
- `07 Analysis and Comparison Template` — where to tabulate any history-length sensitivity check
- `[[Model Validation Strategies]]` — rolling-origin and split guidance
- `[[Intermittent and Sparse Demand]]` — small-center interpretation (do not shorten history for small centers)

## References (pointers, to be formalized)

- Makridakis, S. et al. (2020). The M4 Competition. *IJF* — minimum training observations by frequency (hourly: 700).
- Europe PMC — pediatric asthma clinic visits: training-set-size comparison; accuracy peaked at 2 years.
- arXiv:2601.05929 — Prophet reproducibility guide; 730-day (2-year) initial training.
- Multiple "size matters" studies — training-data size as a learning-curve factor; ML methods benefit more than statistical baselines.
