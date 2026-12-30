---
type: experiment
status: active
created: 2026-12-30
updated: 2026-12-30
tags:
  - time-series
  - experiment
  - synthetic-data
  - 9-1-1
  - synforecast
  - nixtlaverse
  - data-generation
aliases:
  - Synthetic 9-1-1 Call Volume
---
# 01 — Synthetic Call-Volume Data

Generate **2+ years of hourly 9-1-1 call volume** for centers spanning small → mega. Output is the Nixtlaverse long panel `[unique_id, ds, y]`, seed-deterministic, built primarily with **SynForecast** generators plus a small amount of deterministic seasonality/trend that SynForecast does not encode directly.

This note is the **data specification**: tiers, components, schema, and generation code skeleton. Fill in the `TODO` parameters as you calibrate to real center profiles.

---

## Why synthetic

Real 9-1-1 volume has no trusted labels for peaks, regime boundaries, or incidents — exactly the blocker SynForecast exists to remove (see `[[Nixtlaverse]]` §4). With known ground truth we can test whether the 168-point forecast actually captures weekly/daily structure, and whether the linear forecast fails where it should.

---

## Center volume tiers

Define tiers by **typical calls per hour** (adjust after seeing real profiles):

| Tier | Calls/hour (typical) | Annual calls (approx.) | Character |
|---|---|---|---|
| Small | 3–10 | 25k–90k | Noise-dominated, many quiet hours; intermittent-like |
| Medium | 10–35 | 90k–300k | Clear daily/weekly rhythm |
| Large | 35–80 | 300k–700k | Strong seasonality, visible incident clustering |
| Mega | 80–250+ | 700k–2M+ | Stable patterns, self-exciting incident spikes |

**Per tier:** decide how many centers (e.g. 5 small, 5 medium, 3 large, 2 mega) and how many random seeds per center. Record choices in `08 Execution Log and Checklist`.

---

## Data components

Each synthetic series = baseline level + daily seasonality (24h) + weekly seasonality (168h) + slow trend + regime shifts + incident/self-exciting spikes + holiday effects + noise.

| Component | Source / method | Notes |
|---|---|---|
| Base level & scale | Set per tier (calls/hour) | Drives small vs mega separation |
| Daily seasonality | Deterministic 24h profile | Peak ~afternoon/evening, trough ~03:00–05:00 |
| Weekly seasonality | Deterministic 168h profile | Weekend vs weekday shape |
| Trend | Slow linear / sinusoidal | 2-year drift, small magnitude |
| Regime shifts | SynForecast `RegimeSwitching` | Known regime labels — mark shift weeks |
| Incident clustering | SynForecast `HawkesProcess` | Self-exciting: one incident → follow-on calls |
| Count discreteness | SynForecast `INAR` / `PoissonProcess` | Keeps y integer, especially small centers |
| Low-volume sparsity | SynForecast `IntermittentDemand` | For small centers; zero-inflated hours |
| Holiday / event days | Deterministic calendar overlay | Reduced/increased volume on known dates |
| Noise | Gaussian / Poisson around the mean | Seed-deterministic |

---

## History length & forecast origins

- **2 years** ≈ 17,520 hourly observations per center.
- Weekly rolling origins → **104–106 forecast points** per center (one 168-point forecast per origin).
- Hold out the final ~8–12 weeks as a **never-touched test set**; use the rest for train/calibrate (see `06 Validation Protocol`).

---

## Schema (Nixtlaverse contract)

### Univariate (default)

```
unique_id | ds        | y
<center>  | <timestamp> | <int calls>
```

- `unique_id`: e.g. `small-01`, `mega-03` (include tier in the id for easy stratification).
- `ds`: hourly timestamp, timezone-naive UTC or fixed local tz — state your choice and keep it constant.
- `y`: non-negative integer total call count.

All Nixtlaverse engines and TimeCopilot consume this frame directly.

### Multivariate (by ingestion method)

SynthCCD's phone-metrics generator produces multiple call-type columns per hour:

```
unique_id | ds        | y_911_received | y_non_emergency_received | y_911_abandoned | y_non_emergency_abandoned | y_outbound_placed | ...
<center>  | <timestamp> | <int>          | <int>                    | <int>           | <int>                     | <int>             | ...
```

For the multivariate experiment, treat each call-type column as a separate `y` series under its own `unique_id` (e.g. `small-01-911`, `small-01-non-emergency`, `small-01-abandoned`) — the Nixtlaverse long-panel contract still holds, just with more series per center. This lets you test whether Approach A vs B holds uniformly across ingestion types or breaks down for low-volume abandoned/outbound series.

**Staffing link:** abandonment and answer-rate columns are staffing-sensitive (see `02 Forecast Specifications` §Multivariate & staffing, `06 Validation Protocol` §Staffing in future work, and `10 Literature Survey` §13). Treat them as downstream indicators of staffing adequacy, not independent demand.

---

## Reference implementation

The concrete generator is `generate_synthetic_911_panel.py` in this folder. It implements the spec above end-to-end and supports three data **sources**:

| Source | Description | Regime/incident labels? | Internet needed? |
|---|---|---|---|
| `synthccd` (default) | **SynthCCD** (`synth911gen3`) `DatasetKind.PHONE` — one row per hour over `[start_date, end_date]`. Produces `nine_one_one_calls_received`, `non_emergency_calls_received`, abandonment, outbound, and answer-time columns. Use `nine_one_one_calls_received` for univariate; use all call-type columns for multivariate. | Empty placeholders (SynthCCD focuses on counts) | Yes (OSM address fetch, cached) |
| `synforecast` | Pure **SynForecast** generators (`RegimeSwitching`, `HawkesProcess`, `INAR`) + deterministic seasonality/trend. Fully deterministic, no internet. | ✅ Known regime labels + incident intensity | No |
| `hybrid` | **SynthCCD base 9-1-1 volume** overlaid with SynForecast regime shifts, Hawkes incident spikes, and holiday effects. Realistic volumes *and* known labels. | ✅ Known regime labels + incident intensity | Yes (for base volume) |

Run:

```bash
# SynthCCD base volume (requires synth911gen3 installed; OSM fetch on first run)
python generate_synthetic_911_panel.py --source synthccd

# SynForecast only — fully offline, known regime/incident labels
python generate_synthetic_911_panel.py --source synforecast

# Hybrid — SynthCCD base + SynForecast regime/injection layers
python generate_synthetic_911_panel.py --source hybrid --tiers small,medium,large,mega
```

The script writes:
- `data/synthetic_911_panel.parquet` — the Nixtlaverse long panel `[unique_id, ds, y]`
- `data/regime_labels.csv` — known regime label per hour (0/1/2)
- `data/incident_windows.csv` — incident intensity per hour (Hawkes-style)
- `data/holidays.csv` — holiday flag per hour

### SynthCCD setup

SynthCCD lives at https://github.com/trdunsworth/synth911gen3 (installs as `synth911gen3`, CLI command `SynthCCD`). Clone it, `uv sync`, then either install it or point the script at the checkout via `SYNTHCCD_REPO_DIR`. The phone-metrics generator (`DatasetKind.PHONE`) produces exactly one row per hour — the cadence this experiment needs — with columns `nine_one_one_calls_received`, `non_emergency_calls_received`, abandonment, and answer-time percentages.

See the script's `--help` for all options (`--source`, `--tiers`, `--start-date`, `--end-date`, `--area-query`).

> **Important:** Fit any augmentation/generator parameters on the **training split only**. Fitting on validation/test observations leaks data into model training (SynForecast docs, `[[Nixtlaverse]]` §4). `SynAugment` is not anonymisation — keep it away from any real public-safety data.

---

## What to record after generation

- [ ] Actual rows per center and per tier; confirm 104–106 weekly origins (consistent with the 2-year minimum in `09 Data-Amount Recommendation`).
- [ ] If running a history-length sensitivity check, also generate 1-year and 4-year panels per `09`.
- [ ] Weekly and daily seasonality strength (plot average profile by tier).
- [ ] Regime-shift weeks and incident-spike windows (known labels — save them).
- [ ] Missingness: decide whether to inject gaps (SynForecast missingness injection) or keep a clean panel. If you inject gaps, label them and use `UtilsForecast.fill_gaps` before modeling.
- [ ] Save the panel + a `regimes.csv` / `incidents.csv` of known labels for RQ3 (peak-hour analysis).

---

## Cross-links

- `[[Nixtlaverse]]` §4 — SynForecast generators, injection, augmentation; fit-on-train-only warning
- `[[Intermittent and Sparse Demand]]` — small-center behavior; Croston/TSB
- `[[Time Series Count Distributions and Kolassa Evaluation]]` — INAR/Poisson count modeling
- `00 Experiment Index and Protocol` — RQs, hypotheses
- `02 Forecast Specifications` — how this panel feeds Approach A vs B
- `06 Validation Protocol` — train/calibrate/test split of this panel
