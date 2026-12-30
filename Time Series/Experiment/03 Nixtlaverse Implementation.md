---
type: experiment
status: active
created: 2026-12-30
updated: 2026-12-30
tags:
  - time-series
  - experiment
  - implementation
  - nixtlaverse
  - statsforecast
  - mlforecast
  - neuralforecast
  - conformalforecast
aliases:
  - Nixtlaverse build
---
# 03 — Nixtlaverse Implementation

Build Approach A (seasonal 168-point) and Approach B (linear 168-step) with **StatsForecast, MLForecast, NeuralForecast**, optionally wrap with **ConformalForecast** intervals, and score with **UtilsForecast**. All engines consume the same long panel `[unique_id, ds, y]` from `01` and emit the same keyed forecast frame, so scoring is one merge + one `evaluate()` (`[[Nixtlaverse]]` §5–6).

This note is the **implementation skeleton**. Fill in model choices locked in `02` and run against the validation protocol in `06`.

---

## 0. Setup

```bash
pip install statsforecast mlforecast neuralforecast utilsforecast conformalforecast
# optional: lightgbm for MLForecast
pip install lightgbm
```

```python
import pandas as pd
from statsforecast import StatsForecast
from statsforecast.models import AutoETS, AutoARIMA, SeasonalNaive, Theta
from mlforecast import MLForecast
from mlforecast.models import LGBMRegressor  # or sklearn wrappers
from neuralforecast import NeuralForecast
from neuralforecast.models import NHITS, NBEATS
from utilsforecast.evaluation import evaluate
from utilsforecast.losses import mase, smape, rmse
from conformalforecast import SplitConformal
from conformalforecast.adapters import StatsForecastAdapter
```

Load the panel:
```python
panel = pd.read_parquet("data/synthetic_911_panel.parquet")  # unique_id, ds, y
HORIZON = 168
FREQ = "h"
```

---

## 1. Approach A — seasonal 168-point forecast (StatsForecast)

```python
sf = StatsForecast(
    models=[SeasonalNaive(season_length=168), AutoETS(season_length=168), Theta()],
    freq=FREQ,
)
# rolling-origin per `06`; refit=True each origin
cv_sf = sf.cross_validation(
    df=panel, h=HORIZON, step_size=168, n_windows=N_ORIGINS, refit=True
)
# cv_sf has unique_id, ds, cutoff, SeasonalNaive, AutoETS, Theta
```

`SeasonalNaive(season_length=168)` is the weekly repeat — it is also your **Naive-2** denominator for OWA (`05`).

---

## 2. Approach A / B — MLForecast (lagged regressors)

```python
mf = MLForecast(
    models=[LGBMRegressor(), LinearRegression()],
    freq=FREQ,
    lags=[24, 168, 2*168],
    date_features=["hour", "dayofweek"],
    # Difference of approaches here:
    # Approach A: seasonal lags capture weekly pattern -> 168-point output
    # Approach B: LinearRegression on trend lags only, recursive=True -> 168-step
)
cv_mf = mf.cross_validation(
    df=panel, h=HORIZON, step_size=168, n_windows=N_ORIGINS, refit=True
)
```

- **Recursive vs direct** must match across engines for a fair A-vs-B comparison (`[[Nixtlaverse]]` §9 warns this default differs per engine — pin it). Set `recursive=True` explicitly for the 168-step arm.

---

## 3. Approach A — NeuralForecast

```python
nf = NeuralForecast(
    models=[NHITS(h=HORIZON, input_size=2*HORIZON, max_steps=1000),
            NBEATS(h=HORIZON, input_size=2*HORIZON, max_steps=1000)],
    freq=FREQ,
)
nf.fit(df=panel)
fcst_nf = nf.predict()   # keyed frame, h rows per series
```

NeuralForecast `predict()` emits the standard frame; align `ds` to origins for scoring.

---

## 4. Optional — ConformalForecast interval arm

```python
from conformalforecast import AdaptiveConformalInference
from conformalforecast.adapters import StatsForecastAdapter

adapter = StatsForecastAdapter(sf=sf, train_df=train_df, horizon=HORIZON,
                               freq=FREQ, model_name="AutoETS")
method = AdaptiveConformalInference(alpha=0.1, gamma=0.01)
fitted = method.calibrate(adapter, calibrate_df)   # calibrate segment ONLY (06)
result = fitted.predict(test_panel)
# result.point, result.interval -> join with evaluate() without reshaping
```

> Use the calibrate segment from `06`, **not** `calibrate_cv` on training data — `calibrate_cv` is a calibration-integrity trap (`[[Nixtlaverse]]` §9).

---

## 5. Scoring — one frame, one evaluate()

Bring every library's forecast into the shared keyed frame:

```
unique_id | ds | origin | model | yhat
```

```python
all_fcst = pd.concat([cv_sf_long, cv_mf_long, fcst_nf_long], ignore_index=True)
scored = evaluate(
    all_fcst.merge(actuals, on=["unique_id", "ds"]),
    metrics=[mase, smape, rmse],
    groupby=["unique_id"],
)
```

Then compute adjusted R² and OWA per `05`, stratified by tier and hour-of-week.

---

## 6. What to record after this build

- [ ] Model list actually run (Stats/ML/Neural) and their hyperparameters.
- [ ] Recursive vs direct setting, pinned for all engines.
- [ ] Number of rolling origins per center; confirm 104–106.
- [ ] Whether ConformalForecast arm ran; calibrate segment used.
- [ ] Output frames saved to `results/nixtlaverse/` for `07`.

---

## Cross-links

- `[[Nixtlaverse]]` — shared contract, engines, ConformalForecast (§3), cautions (§9)
- `01 Synthetic Call-Volume Data` — input panel schema
- `02 Forecast Specifications` — Approach A vs B definitions, model menu
- `05 Evaluation Metrics` — adjusted R², OWA, Naive-2 denominator
- `06 Validation Protocol` — rolling origin, calibrate/test split, purge gap
- `04 TimeCopilot Implementation` — the other library; compare results there
