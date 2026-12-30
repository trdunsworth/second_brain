---
type: experiment
status: active
created: 2026-12-30
updated: 2026-12-30
tags:
  - time-series
  - experiment
  - metrics
  - adjusted-r2
  - OWA
  - evaluation
aliases:
  - adjusted R-squared
  - Overall Weighted Average
  - Sekitani-Murakami OWA
---
# 05 — Evaluation Metrics: adjusted R² and Sekitani–Murakami OWA

Score every model/approach on **two** metrics so accuracy is judged both absolutely (adjusted R²) and relatively to benchmarks (OWA). Compute metrics **per center, per origin**, then aggregate across origins and across volume tiers.

---

## 1. adjusted R²

Measures how much of the variance in actual call volume the forecast explains, penalised for the number of parameters (so a more complex model isn't rewarded just for overfitting).

For one center over all forecast-origin hours:

\[
R^2_{adj} = 1 - \frac{(1 - R^2)(n - 1)}{n - p - 1}
\]

where:
- \(n\) = total evaluated hours (168 × number of origins for that center),
- \(p\) = number of model parameters (use `df_residual`-aware proxy if the model doesn't report `p`; for ensemble / black-box models set `p = 1` and note it),
- \(R^2 = 1 - \frac{\sum (y - \hat{y})^2}{\sum (y - \bar{y})^2}\).

**Interpretation:** higher is better; 1 = perfect, 0 = predicts the mean, negative = worse than the mean.

**How we'll use it:** compare adjusted R² of Approach A vs Approach B per center; then average within each volume tier. A higher adjusted R² for A supports H1/H2.

> Caveat: adjusted R² assumes a linear-in-parameters framing. For neural/foundation models it is an approximate goodness-of-fit, not a formal model-selection statistic. Report it alongside OWA, never alone.

---

## 2. Sekitani–Murakami Overall Weighted Average (OWA)

OWA weights two scaled error measures against a **Naive-2** benchmark (seasonal naive, seasonality = 168 hours — the weekly repeat of the previous week). It is the M4/M5-style composite metric.

\[
\text{OWA} = 0.5 \times \left( \frac{\text{MASE}}{\text{MASE}_{\text{Naive-2}}} + \frac{\text{sMAPE}}{\text{sMAPE}_{\text{Naive-2}}} \right)
\]

where, per center:
- \(\text{MASE} = \frac{\text{mean}(|y - \hat{y}|)}{\text{mean}(|y_t - y_{t-168}|)}\) (scaled by in-sample seasonal-naive errors),
- \(\text{sMAPE} = \text{mean}\left(\frac{|y - \hat{y}|}{(|y| + |\hat{y}|)/2}\right)\),
- \(\text{MASE}_{\text{Naive-2}}\) and \(\text{sMAPE}_{\text{Naive-2}}\) are the same metrics computed for the Naive-2 forecast.

**Interpretation:** OWA = 1 means "as accurate as Naive-2"; OWA < 1 means better than Naive-2; lower is better.

**Implementation plan:**
- Naive-2 = the previous week's 168 hours repeated (season_length=168). Compute its MASE/sMAPE denominators per center on the same evaluation hours.
- Use `UtilsForecast.evaluate()` with losses `mase`, `smape` where available (`[[Nixtlaverse]]` §5); otherwise compute manually from the joined forecast frame.
- Report **mean OWA per tier**, plus the fraction of centers where OWA < 1.

> OWA's Naive-2 denominator is a strong seasonal benchmark — exactly what Approach A tries to beat. If Approach A's OWA < Approach B's OWA < 1, both beat weekly-naive but A is better. That pattern would strongly support H1.

---

## 3. Computation pipeline

```
joined = forecast_frame.merge(actuals, on=["unique_id","ds"])
joined = joined[joined.ds.isin(target_hours)]   # 168 h per origin

# per center
for uid, g in joined.groupby("unique_id"):
    r2_adj[uid]  = adjusted_r2(g.y, g.yhat, p=model_params)
    mase[uid]    = mase(g.y, g.yhat)
    smape[uid]   = smape(g.y, g.yhat)
    mase_naive2[uid] = mase(g.y, g.yhat_naive2)
    smape_naive2[uid] = smape(g.y, g.yhat_naive2)
    owa[uid] = 0.5 * (mase/mase_naive2 + smape/smape_naive2)

# aggregate
by_tier = df.assign(tier=uid_to_tier).groupby("tier").agg(
    mean_adj_r2=("r2_adj","mean"),
    mean_owa=("owa","mean"),
    pct_owa_below_1=("owa", lambda s: (s<1).mean()),
)
```

Save `by_tier` plus per-center results to `results/` for `07 Analysis and Comparison Template`.

---

## 4. Hour-of-week stratification (RQ3)

To test whether the advantage is concentrated in peak hours, compute adjusted R² and OWA **stratified by hour-of-week** (0–167) within each tier. Compare:
- Peak hours (e.g., 14:00–20:00 weekdays) vs overnight (00:00–05:00).
- Sunday vs Saturday.

This is where H3 (peak-hour strength) gets tested.

---

## 5. Decisions to lock

- [ ] adjusted R² `p` for black-box / ensemble models: proxy `p=1` or parameter count? Document choice.
- [ ] sMAPE denominator handling when `y = yhat = 0` (small centers have many zero hours): add small epsilon or use a variant? Note it.
- [ ] Aggregate across origins: simple mean, or median (robust to one bad origin)?
- [ ] Weight tiers equally or by call volume when reporting an overall number?

---

## Cross-links

- `[[Nixtlaverse]]` §5 — UtilsForecast `evaluate()` and losses
- `[[time_series_evaluation_metrics_benchmarks]]` — existing metric context in vault
- `02 Forecast Specifications` — output frame this metric consumes
- `06 Validation Protocol` — which hours are in the evaluation set
- `07 Analysis and Comparison Template` — where these results get tabled
