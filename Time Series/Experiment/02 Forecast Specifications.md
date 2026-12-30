---
type: experiment
status: active
created: 2026-12-30
updated: 2026-12-30
tags:
  - time-series
  - experiment
  - forecast-spec
  - 168-point
  - linear-forecast
  - nixtlaverse
  - timecopilot
aliases:
  - Approach A vs Approach B
  - 168-point weekly-ahead vs 168-step linear
---
# 02 — Forecast Specifications: 168-point vs 168-step linear

Define the two forecast approaches precisely so they are **comparable on the same data, same origins, same horizon**. This note pins Approach A (the company's 168-point weekly-ahead staffing guide) and Approach B (a linear forecast 168 steps ahead), and lists the models from Nixtlaverse and TimeCopilot we will run under each.

---

## Shared experimental frame

| Element | Specification |
|---|---|
| **Data** | Synthetic panel from `01 Synthetic Call-Volume Data` (`unique_id, ds, y`, hourly) |
| **History** | 2+ years per center → 104–106 weekly rolling origins |
| **Horizon** | h = 168 hours = Sunday 00:00 → Saturday 23:00 |
| **Origin rule** | Forecast produced at end of week `w`, for week `w+1` (confirm exact cutover time) |
| **Evaluation set** | All 168 hours of each origin's target week; never used in fitting |
| **Unit of comparison** | Per center, per origin, per hour-of-week |

---

## Univariate vs multivariate experiment options

The panel from `01` supports two experiment modes. Decide before scoring (`05`, `07`).

### Univariate — total calls per hour (default)

One series per center: `y = nine_one_one_calls_received` (total 9-1-1 calls received per hour). This is the primary experiment — it matches the staffing guide's use case (staffing to total inbound call volume).

- `unique_id`: one per center (e.g. `small-01`)
- Forecast: Approach A (seasonal 168-point) vs Approach B (linear 168-step)
- Score: adjusted R² + OWA per center, aggregated by tier (`07 Table 1–2`)

### Multivariate — by ingestion method / call type

SynthCCD produces multiple call-type columns per hour (see `01 Schema — Multivariate`):

- `nine_one_one_calls_received`
- `non_emergency_calls_received`
- `nine_one_one_calls_abandoned`
- `non_emergency_calls_abandoned`
- `outbound_calls_placed`
- answer-time percentages

Treat each call-type column as a separate `y` series under its own `unique_id` (e.g. `small-01-911`, `small-01-non-emergency`, `small-01-abandoned`). The Nixtlaverse long-panel contract still holds — just more series per center.

**Multivariate experiment design:**
- Run Approach A vs B independently per call-type series.
- Compare whether the A–B advantage holds uniformly across ingestion types or breaks down for low-volume series (abandoned, outbound).
- Abandoned/outbound series are sparse and intermittent-like — see `[[Intermittent and Sparse Demand]]` for interpretation cautions (Croston/TSB may be more appropriate than AutoETS/NHITS).

**Why multivariate matters:** The staffing guide forecasts total volume, but staffing decisions also depend on call mix (911 vs non-emergency) and downstream outcomes (abandonment, answer time). A univariate total-calls forecast can mask divergence across call types.

---

### Staffing considerations (future work)

Answer rates and abandonment rates change depending on staffing levels — more staff → shorter queues → less abandonment/reneging → different observed call outcomes. This creates a feedback loop:

- **Staffing → queue length → abandonment → observed call volume** (partial observation of true demand)
- The staffing guide's volume forecast implicitly assumes a staffing policy; Approach B ignores this feedback.

**For this experiment:** treat abandonment/answer-rate columns as *downstream indicators* of staffing adequacy, not independent demand. Score them in the multivariate arm but interpret cautiously.

**Future work (not in this experiment):** model staffing as an exogenous covariate or as a scenario variable — e.g., forecast volume under alternative staffing levels, then propagate to expected abandonment via queueing relations (Erlang C / many-server queue with abandonment; see `10 Literature Survey` §13).

---

## Approach A — 168-point weekly-ahead forecast (company's staffing guide)

**Definition.** One forecast vector of length 168 covering the coming week, produced once per weekly origin. The vector is expected to carry weekly/daily seasonality (Sunday 00:00 differs from Friday 17:00).

**How to build it (two flavors):**

| Flavor | Construction | Library |
|---|---|---|
| A1 — Reconstructed from data | Fit a seasonal model per center on history; emit 168 hourly points for week w+1 | Nixtlaverse: StatsForecast (AutoETS/SeasonalNaive/Theta), NeuralForecast (NHITS/NBEATS), MLForecast (lagged regressor, recursive) |
| A2 — TimeCopilot hub | TimeCopilotForecaster over foundation + statistical + ML models; or `MedianEnsemble([Chronos-2, TimesFM, TiRex])` | TimeCopilot |

**The "company forecast" proxy.** If you do not have the company's actual output, build A1 with the best seasonal model as a stand-in, and label it clearly as a *proxy*. The experiment then tests: *does a seasonally-aware 168-point forecast beat a linear 168-step forecast?*

---

## Approach B — linear forecast 168 steps ahead (baseline)

**Definition.** A single linear projection extended 168 hours from the forecast origin. Two sub-definitions — **pick one and state it explicitly**:

| Flavor | Construction | Caveat |
|---|---|---|
| B1 — Direct linear | Fit `y ~ trend` on history; predict one value at `t + 168`; repeat (or broadcast) | Ignores seasonality entirely; not really "168 points" |
| B2 — Recursive linear | Fit an AR/linear model; forecast iteratively 168 steps, feeding predictions back | Compounding error; closer to a real 168-step forecast |

**Recommendation:** Use **B2 (recursive linear)** so Approach B is an honest 168-step-ahead forecast, not a single point. Implement with `MLForecast` (a linear regressor on lags, `recursive=True`) or `StatsForecast` (a simple exponential smoothing / random-walk-with-drift extrapolated 168 steps).

> The core claim being tested: **seasonal structure (Approach A) beats pure trend extrapolation (Approach B)** over a full 168-hour week.

---

## Model menu

Run both approaches across libraries so the comparison is library-agnostic where possible.

### Nixtlaverse (shared contract `[unique_id, ds, y]`)

| Library | Models to try | Role |
|---|---|---|
| StatsForecast | `SeasonalNaive(season_length=168)`, `AutoETS`, `AutoARIMA`, `Theta`, `Croston` (small centers) | Seasonal baseline; Approach A flavor |
| MLForecast | `LGBMRegressor`, `ElasticNet`, `LinearRegression`, `RandomForest` | Lagged regressors; Approach A (recursive) or B (linear) |
| NeuralForecast | `NHITS`, `NBEATS` | Global seasonal neural; Approach A |
| ConformalForecast | Wrap any of the above | Calibrated intervals on the 168-point output (optional arm) |
| UtilsForecast | `evaluate()`, `fill_gaps()` | Scoring and preprocessing |

### TimeCopilot (model hub)

| Family | Models (hub) | Role |
|---|---|---|
| Foundation | `Chronos`, `TimesFM`, `TiRex` | Zero-shot/foundation; `MedianEnsemble` core |
| Statistical | `AutoARIMA`, `AutoETS`, `SeasonalNaive`, `CrostonClassic`, `ZeroModel` | Baselines; Approach A |
| ML | `AutoLGBM`, `AutoCatboost`, `AutoElasticNet`, … | MLForecast-tuned per series |
| Neural | `AutoNHITS`, `AutoNBEATS`, `AutoDeepAR`, `AutoTFT`, `AutoPatchTST` | Approach A |
| Combination | `MedianEnsemble` | Reproducible GIFT-Eval core (no LLM) |

**Critical split:** `AutoPatchTST` (supervised, via NeuralForecast) ≠ `PatchTST-FM` (foundation, via `foundationforecast`). Do not benchmark the wrong one.

**Entry points:**
- **TimeCopilot Forecaster** — deterministic, drives evaluation yourself. Preferred for this experiment (see `[[TimeCopilot]]` §5).
- **TimeCopilot Agent** — LLM chooses models/CV; stochastic. Only as an optional arm; log its selection path.

---

## Forecast origin cadence (rolling weekly)

For each center:
```
origin_1: train on weeks 1..k        -> predict week k+1   (hours 1..168)
origin_2: train on weeks 1..k+1      -> predict week k+2
...
origin_104: train on weeks 1..103    -> predict week 104
```
- Refit at every origin (refit=True) — this tests "testing refitting vs testing the model" (`[[Model Validation Strategies]] §2`).
- Keep the final test weeks untouched until scoring.

---

## Output frame (both libraries)

Each run emits the same keyed frame so scoring is one merge:

```
unique_id | ds          | origin      | model   | yhat
<center>  | <timestamp> | <timestamp> | <name>  | <float>
```

Join with actuals `y` on `(unique_id, ds)`, filter to the 168 target hours per origin, then score with adjusted R² and OWA (`05 Evaluation Metrics`).

---

## Decisions to lock before coding

- [ ] Approach B flavor: B1 (direct linear) or B2 (recursive linear)? Recommendation: B2.
- [ ] Exact origin cutover (e.g., Saturday 23:00 → Sunday 00:00).
- [ ] Which Nixtlaverse model is the "company proxy" for Approach A?
- [ ] How many centers per tier and how many seeds (from `01`)?
- [ ] Do we include a conformal-interval arm (ConformalForecast)? Optional.

---

## Cross-links

- `[[Nixtlaverse]]` §5–6 — shared data contract, cross-family evaluation
- `[[TimeCopilot]]` §2–3 — Agent vs Forecaster, MedianEnsemble, hub models
- `[[Model Validation Strategies]]` §2, §8 — refit distinction; three-way split
- `01 Synthetic Call-Volume Data` — panel schema and tiers
- `05 Evaluation Metrics` — adjusted R² and OWA computation
- `06 Validation Protocol` — rolling-origin details
