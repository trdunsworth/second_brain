---
type: experiment
status: active
created: 2026-12-30
updated: 2026-12-30
tags:
  - time-series
  - experiment
  - validation
  - rolling-origin
  - train-calibrate-test
  - purge-gap
aliases:
  - Rolling-origin validation
---
# 06 — Validation Protocol

How we split the 2+ year panel into train / calibrate / test, how rolling origins advance, and where the purge gap goes. The rule throughout: **the test set is never touched during model selection or calibration** — this is the three-way discipline from `[[Model Validation Strategies]] §8`, which the TimeCopilot Agent cannot be held to (use the TimeCopilot Forecaster and drive evaluation yourself).

---

## 1. The 3-way split (per center)

Given 2+ years ≈ 104–106 weekly origins:

| Segment | Weeks | Purpose |
|---|---|---|
| **Train** | Weeks 1 ~ 80 | Fit models |
| **Calibrate** | Weeks 81 ~ 92 | Fit conformal intervals / tune hyperparameters (ConformalForecast arm only) |
| **Test** | Weeks 93 ~ 104+ | Held-out scoring; never seen during selection |

- **Rolling origin within train+calibrate:** at each weekly origin, refit on all history up to that origin and forecast the next 168 hours.
- **Never refit on test data.** Test forecasts are produced once, from models fixed at the end of the calibrate segment.

### Concrete origin layout (example, 104 origins)

| Origin range | Data used | Forecast target |
|---|---|---|
| Rolling origins 1..~80 | expanding window from week 1 | weeks 2..~81 |
| Calibrate origins ~81..92 | expanding window through week 92 | weeks ~82..93 (for conformal calibration) |
| Test origins ~93..104 | models fixed after calibrate | weeks ~94..105 (scored) |

Adjust counts to match the actual 104–106 origins per center (`01` records the exact number).

---

## 2. Rolling-origin cadence

```
for origin in weekly_origins(train_end .. test_end):
    history = panel[panel.ds <= origin]
    yhat_168 = model.fit(history).predict(h=168)   # refit=True each origin
    store (unique_id, origin, ds=origin+1h..origin+168h, yhat)
```

- **Refit at every origin** — distinguishes "testing refitting vs testing the model" (`[[Model Validation Strategies]] §2`).
- **Step size = 1 week** (168 hours), matching the company's weekly cadence.
- Record total origins per center; must be 104–106.

---

## 3. Purge gap

Between the end of training data and the start of a forecast target, leave a **purge gap** (e.g., 0–24 hours) so that autocorrelated recent observations don't leak into the forecast target through feature lags. The TimeCopilot Agent's autonomous CV may not respect this (`[[TimeCopilot]]` §5) — another reason to drive evaluation via the Forecaster and pin the gap explicitly.

- **Gap size:** 0 hours for pure time-series models without exogenous lags; 24 hours if MLForecast uses lag features that reach into the target window. Decide and record.

---

## 4. Conformal calibration arm (optional)

If you run `ConformalForecast` (`[[Nixtlaverse]]` §3):
- **Calibrate on the calibrate segment only** — not on cross-validation output from `calibrate_cv`, which is a calibration-integrity trap (`[[Nixtlaverse]]` §9).
- Then score interval coverage on the test segment.

---

## 5. Reproducibility controls

| Control | Setting |
|---|---|
| Random seeds | Fixed per center & tier; record in `08` |
| Library versions | Pin Nixtlaverse + TimeCopilot versions (record in `08`) |
| Test set | Frozen file; hash it; do not re-generate |
| Origin rule | Written down in `02`; identical across libraries |
| Missingness | `fill_gaps` applied identically before every model (`[[Nixtlaverse]]` §5) |

---

## 6. What to record after validation

- [ ] Origins per center; confirm 104–106.
- [ ] Purge gap size and rationale.
- [ ] Calibrate segment used (if conformal arm).
- [ ] Confirm test set was not used in any fit/tune step (audit trail).
- [ ] Save origin→forecast mappings so `07` can reproduce the scoring table.

---

## Cross-links

- `[[Model Validation Strategies]]` §2, §5, §8 — refit distinction, purge gap, three-way split
- `[[TimeCopilot]]` §5 — Agent CV caution
- `[[Nixtlaverse]]` §3, §5 — ConformalForecast calibrate_cv trap; UtilsForecast fill_gaps/evaluate
- `01 Synthetic Call-Volume Data` — panel and origin counts
- `02 Forecast Specifications` — origin rule and horizon
- `05 Evaluation Metrics` — scoring the held-out test set
