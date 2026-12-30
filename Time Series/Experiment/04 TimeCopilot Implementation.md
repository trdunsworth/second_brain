---
type: experiment
status: active
created: 2026-12-30
updated: 2026-12-30
tags:
  - time-series
  - experiment
  - implementation
  - timecopilot
  - agentic
  - medianensemble
aliases:
  - TimeCopilot build
---
# 04 — TimeCopilot Implementation

Build Approach A and Approach B through **TimeCopilot**. Use the **Forecaster** (not the Agent) as the primary path so you control the validation scheme, then optionally run the **Agent** as a stochastic arm and log its selection path. The reproducible GIFT-Eval core — `MedianEnsemble([Chronos-2, TimesFM, TiRex])` + isotonic regression — is a strong no-LLM baseline to include (`[[TimeCopilot]]` §2).

This note is the **implementation skeleton**. Lock model choices in `02` and follow the validation protocol in `06`.

---

## 0. Setup

```bash
uv add timecopilot   # or pip install timecopilot
# foundation models ship in a separate package:
# pip install foundationforecast   # if needed for direct foundation access
```

```python
from timecopilot import TimeCopilotForecaster
from timecopilot.models.foundation.timesfm import TimesFM
from timecopilot.models.foundation.chronos import Chronos
from timecopilot.models.foundation.tirex import TiRex
from timecopilot.models.stats import AutoARIMA, AutoETS, SeasonalNaive, CrostonClassic, ZeroModel
from timecopilot.models.ml import AutoLGBM, AutoCatboost
from timecopilot.models.neural import AutoNHITS, AutoNBEATS
from timecopilot.models.prophet import Prophet
from timecopilot.models.ensemble import MedianEnsemble  # path per hub docs
```

Load the panel (`01`): `unique_id, ds, y`.

> Confirm import paths against https://timecopilot.dev/model-hub/ before copying — the live hub has drifted from the paper (`[[TimeCopilot]]` "How to use this note").

---

## 1. TimeCopilot Forecaster — deterministic (primary path)

```python
tcf = TimeCopilotForecaster(models=[
    SeasonalNaive(),           # weekly-naive; also your Naive-2 OWA denominator
    AutoETS(),
    AutoARIMA(),
    AutoNHITS(),
    AutoLGBM(),
    TimesFM(),
])

fcst_df = tcf.forecast(df=panel, h=168)     # keyed forecast frame
cv_df   = tcf.cross_validation(df=panel, h=168)  # PIN the CV scheme — defaults won't match `06`
```

- `cross_validation()` defaults **will not** match your weekly rolling-origin protocol — drive it yourself per `06` (refit at every origin, purge gap, 104–106 origins).
- Each model emits the same keyed frame; concat across models and merge with actuals for scoring (`05`).

---

## 2. MedianEnsemble — the GIFT-Eval core (no LLM)

```python
ensemble = MedianEnsemble([Chronos(), TimesFM(), TiRex()])
fcst_ens = ensemble.forecast(df=panel, h=168)   # isotonic projection for monotonic quantiles
```

This is the fixed, hand-specified combination behind TimeCopilot's published result — **no LLM involved**. Include it as a model in the comparison: if Approach A beats MedianEnsemble on OWA/adjusted R², the seasonal staffing guide has real value beyond a foundation-model ensemble.

---

## 3. Approach mapping in TimeCopilot

| Approach | TimeCopilot realization |
|---|---|
| **A (seasonal 168-point)** | AutoETS, AutoNHITS, TimesFM, MedianEnsemble — anything carrying weekly/daily structure |
| **B (linear 168-step)** | A linear regressor from the hub (`AutoLGBM`/`AutoCatboost` restricted to trend lags, recursive), or a random-walk/drift extrapolation |

Make sure the same recursive/direct and origin rules from `02`/`06` are applied so A-vs-B is fair across libraries.

---

## 4. Optional — TimeCopilot Agent (stochastic arm)

```python
from timecopilot import TimeCopilot

tc = TimeCopilot(llm="openai:gpt-4o")   # or "ollama:llama3" for on-prem
result = tc.forecast(df=panel, query="expected 9-1-1 volume for the next 168 hours?")
```

- The Agent chooses models, CV scheme, and stopping point autonomously — **its selection path is stochastic** (`[[TimeCopilot]]` §1).
- If you run it, log `result.output.model_selected`, `result.output.explanation`, and the full candidate path; run multiple trials if you want a stable read.
- **Do not let the Agent choose the validation scheme for the scored comparison** — use the Forecaster output for the headline result (`[[Model Validation Strategies]] §8`, `[[TimeCopilot]]` §5).

---

## 5. Scoring

Bring TimeCopilot forecasts into the shared keyed frame:

```
unique_id | ds | origin | model | yhat
```

Concat with the Nixtlaverse frames (`03`) and run the same `evaluate()` + adjusted R² + OWA pipeline (`05`). Because both libraries share the Nixtlaverse contract, comparison is one merge.

---

## 6. What to record after this build

- [ ] Models run via Forecaster; hyperparameters pinned.
- [ ] MedianEnsemble included; its OWA vs Approach A/B.
- [ ] Agent arm run? (yes/no) — if yes, selection path logged, seeds/temperature/prompt pinned.
- [ ] CV scheme explicitly set (not defaults); purge gap applied.
- [ ] Output frames saved to `results/timecopilot/` for `07`.

---

## Cross-links

- `[[TimeCopilot]]` — Agent vs Forecaster, model hub, GIFT-Eval/MedianEnsemble, LLM-agnostic
- `[[Nixtlaverse]]` — shared contract so TimeCopilot frames merge with Nixtlaverse frames
- `02 Forecast Specifications` — Approach A vs B definitions
- `05 Evaluation Metrics` — adjusted R², OWA
- `06 Validation Protocol` — rolling origin, train/calibrate/test, no Agent-chosen CV for scoring
