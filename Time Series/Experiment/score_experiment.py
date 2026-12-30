"""
score_experiment.py
===================

Scoring pipeline for the 9-1-1 staffing-guide experiment (notes 00-09).

Loads the synthetic panel from generate_synthetic_911_panel.py, builds
Approach A (seasonal 168-point weekly-ahead) and Approach B (linear
168-step-ahead) forecasts via rolling origin, and scores them with:

  * adjusted R^2                        (note 05)
  * Sekitani-Murakami Overall Weighted Average (OWA)   (note 05)
  * Diebold-Mariano test per tier       (note 07)
  * Paired per-origin tests (Wilcoxon / t-test)        (note 07)
  * Benjamini-Hochberg FDR correction   (note 07)

Outputs Tables 1-3 from note 07 to results/.

Run:
    python score_experiment.py
"""

from __future__ import annotations

import os
from dataclasses import dataclass
from datetime import date
from pathlib import Path

import numpy as np
import pandas as pd

# Optional Nixtlaverse / stats libraries - graceful fallback to pure implementations.
try:
    from statsforecast import StatsForecast
    from statsforecast.models import SeasonalNaive, AutoETS, AutoARIMA, Theta

    HAS_STATSFORECAST = True
except Exception:  # pragma: no cover
    HAS_STATSFORECAST = False

try:
    from statsmodels.tsa.stattools import diebold_mariano_test

    HAS_STATSMODELS_DM = True
except Exception:  # pragma: no cover
    HAS_STATSMODELS_DM = False

try:
    from scipy import stats as scipy_stats

    HAS_SCIPY = True
except Exception:  # pragma: no cover
    HAS_SCIPY = False

try:
    from statsmodels.stats.multitest import multipletests

    HAS_MULTITEST = True
except Exception:  # pragma: no cover
    HAS_MULTITEST = False


# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------
ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
RESULTS_DIR = ROOT / "results"

PANEL_PATH = DATA_DIR / "synthetic_911_panel.parquet"


# ---------------------------------------------------------------------------
# Experiment constants (locked in notes 01, 02, 06, 09)
# ---------------------------------------------------------------------------
HORIZON = 168              # Sunday 00:00 -> Saturday 23:00
FREQ = "h"
SEASON_LENGTH = 168        # weekly seasonality in hours
START_DATE = date(2024, 1, 1)
END_DATE = date(2025, 12, 31)

# Rolling-origin validation (note 06): train on weeks 1..80, calibrate 81..92,
# score on the final test weeks.  We use all but the last TEST_WEEKS for fitting.
TEST_WEEKS = 10            # held-out test origins (never touched during fitting)
PURGE_GAP_HOURS = 0        # no exogenous lags -> no purge needed; set >0 if using lag features

# Volume tiers (must match generate_synthetic_911_panel.py TIERS)
TIER_ORDER = ["small", "medium", "large", "mega"]
TIER_OF = {
    **{f"small-{i:02d}": "small" for i in range(1, 6)},
    **{f"medium-{i:02d}": "medium" for i in range(1, 6)},
    **{f"large-{i:02d}": "large" for i in range(1, 4)},
    **{f"mega-{i:02d}": "mega" for i in range(1, 3)},
}


# ---------------------------------------------------------------------------
# 1. Load panel
# ---------------------------------------------------------------------------
def load_panel(path: Path = PANEL_PATH) -> pd.DataFrame:
    df = pd.read_parquet(path)
    df["tier"] = df["unique_id"].map(TIER_OF)
    assert df["tier"].notna().all(), "every center must map to a tier"
    return df


# ---------------------------------------------------------------------------
# 2. Forecast builders
# ---------------------------------------------------------------------------
def _split_by_centers(panel: pd.DataFrame):
    """Yield (unique_id, sub_df) per center, sorted by ds."""
    for uid, g in panel.sort_values(["unique_id", "ds"]).groupby("unique_id"):
        yield uid, g.reset_index(drop=True)


def forecast_seasonal_naive(history: pd.DataFrame, h: int = HORIZON) -> np.ndarray:
    """
    Approach A anchor: SeasonalNaive(season_length=168) - the weekly repeat.
    This is also the Naive-2 benchmark used as the OWA denominator.
    Pure implementation (no library required).
    """
    y = history["y"].to_numpy(float)
    if len(y) < SEASON_LENGTH:
        # Not enough history for a full weekly cycle; fall back to mean.
        return np.full(h, np.nanmean(y))
    last_week = y[-SEASON_LENGTH:]
    # Tile the last week enough times to cover h, then slice.
    reps = int(np.ceil(h / SEASON_LENGTH))
    fcst = np.tile(last_week, reps)[:h]
    return fcst


def forecast_autoets_like(history: pd.DataFrame, h: int = HORIZON) -> np.ndarray:
    """
    Approach A: ETS-like seasonal forecast.
    Uses statsforecast AutoETS if available; otherwise a Holt-Winters additive
    seasonal exponential smoothing implemented with statsmodels if available,
    else a damped-trend seasonal naive fallback.
    """
    y = history["y"].to_numpy(float)

    if HAS_STATSFORECAST:
        try:
            sf = StatsForecast(models=[AutoETS(season_length=SEASON_LENGTH)], freq=FREQ)
            return sf.forecast(df=history, h=h).iloc[:, 1].to_numpy(float)[:h]
        except Exception:
            pass

    # Fallback: statsmodels ExponentialSmoothing (additive seasonality).
    try:
        from statsmodels.tsa.holtwinters import ExponentialSmoothing

        model = ExponentialSmoothing(
            y,
            seasonal_periods=SEASON_LENGTH,
            trend="add",
            seasonal="add",
            damped_trend=True,
            initialization_method="estimated",
        )
        fit = model.fit(optimized=True)
        return fit.forecast(h).to_numpy(float)
    except Exception:
        pass

    # Last-resort fallback: plain seasonal naive.
    return forecast_seasonal_naive(history, h=h)


def forecast_linear_trend(history: pd.DataFrame, h: int = HORIZON) -> np.ndarray:
    """
    Approach B: linear trend extrapolated h steps ahead (B2 recursive-linear flavor).
    Fit y = a + b*t on history; project forward.  Constant forecast beyond origin
    (= last fitted value repeated) is the linear-extrapolation equivalent when no
    seasonality is modeled.
    """
    y = history["y"].to_numpy(float)
    t = np.arange(len(y), dtype=float)
    # Ordinary least squares for slope/intercept.
    t_mean = t.mean()
    y_mean = y.mean()
    denom = np.sum((t - t_mean) ** 2)
    if denom == 0:
        return np.full(h, y_mean)
    slope = np.sum((t - t_mean) * (y - y_mean)) / denom
    intercept = y_mean - slope * t_mean
    future_t = np.arange(len(y), len(y) + h, dtype=float)
    return intercept + slope * future_t


# ---------------------------------------------------------------------------
# 3. Rolling-origin forecast generation
# ---------------------------------------------------------------------------
def build_forecast_frame(
    panel: pd.DataFrame,
    test_weeks: int = TEST_WEEKS,
    purge_gap_hours: int = PURGE_GAP_HOURS,
    approach_a_model: str = "seasonal_naive",   # "autoets" | "seasonal_naive"
) -> pd.DataFrame:
    """
    Generate Approach A and Approach B forecasts for every center at every
    rolling origin in the test period.

    Returns a long frame:
        unique_id | ds | origin | model | yhat
    where ds ranges over the 168 target hours of each origin's week.
    """
    records = []

    for uid, g in _split_by_centers(panel):
        n = len(g)
        # Train+calibrate = everything before the final test_weeks * HORIZON hours.
        test_start_idx = n - test_weeks * HORIZON
        if test_start_idx <= SEASON_LENGTH + 24:
            continue  # not enough history for this center

        # Origin rule: forecast produced at end of week w, for week w+1.
        # Origins advance by HORIZON hours through the test period.
        origin_end_idx = test_start_idx  # first origin trains on [0, origin_end_idx)
        while origin_end_idx + HORIZON <= n:
            origin_ts = g.loc[origin_end_idx - 1, "ds"]
            history = g.iloc[: origin_end_idx - purge_gap_hours] if purge_gap_hours > 0 else g.iloc[:origin_end_idx]
            target = g.iloc[origin_end_idx : origin_end_idx + HORIZON]

            if len(target) < HORIZON:
                break

            # Approach A (seasonal 168-point)
            if approach_a_model == "seasonal_naive":
                yhat_a = forecast_seasonal_naive(history, h=HORIZON)
            else:
                yhat_a = forecast_autoets_like(history, h=HORIZON)

            # Approach B (linear 168-step)
            yhat_b = forecast_linear_trend(history, h=HORIZON)

            for j in range(HORIZON):
                target_ts = target.iloc[j]["ds"]
                records.append(
                    {
                        "unique_id": uid,
                        "ds": target_ts,
                        "origin": origin_ts,
                        "y": float(target.iloc[j]["y"]),
                        "yhat_A": float(yhat_a[j]),
                        "yhat_B": float(yhat_b[j]),
                    }
                )

            origin_end_idx += HORIZON  # advance one week

    fcst = pd.DataFrame(records)
    fcst["tier"] = fcst["unique_id"].map(TIER_OF)
    return fcst


# ---------------------------------------------------------------------------
# 4. Metrics (note 05)
# ---------------------------------------------------------------------------
def adjusted_r2(y: np.ndarray, yhat: np.ndarray, p: int = 1) -> float:
    """
    Adjusted R^2 = 1 - (1 - R^2) * (n - 1) / (n - p - 1)
    p = number of parameters; use p=1 proxy for black-box / ensemble models.
    """
    y = np.asarray(y, dtype=float)
    yhat = np.asarray(yhat, dtype=float)
    mask = ~(np.isnan(y) | np.isnan(yhat))
    y, yhat = y[mask], yhat[mask]
    n = len(y)
    if n <= p + 1:
        return np.nan
    ss_res = np.sum((y - yhat) ** 2)
    ss_tot = np.sum((y - y.mean()) ** 2)
    if ss_tot == 0:
        return 0.0
    r2 = 1 - ss_res / ss_tot
    return float(1 - (1 - r2) * (n - 1) / (n - p - 1))


def mase(y: np.ndarray, yhat: np.ndarray, y_insample: np.ndarray, season: int = SEASON_LENGTH) -> float:
    """MASE = mean(|y - yhat|) / mean(|y_t - y_{t-season}|)."""
    y = np.asarray(y, dtype=float)
    yhat = np.asarray(yhat, dtype=float)
    y_insample = np.asarray(y_insample, dtype=float)
    mask = ~(np.isnan(y) | np.isnan(yhat))
    y, yhat = y[mask], yhat[mask]
    n = len(y)
    if n == 0:
        return np.nan
    mae = np.mean(np.abs(y - yhat))
    if len(y_insample) <= season:
        return np.nan
    seasonal_naive_errors = np.abs(y_insample[season:] - y_insample[:-season])
    denom = np.mean(seasonal_naive_errors)
    if denom == 0:
        return np.nan
    return float(mae / denom)


def smape(y: np.ndarray, yhat: np.ndarray) -> float:
    """sMAPE = mean(|y - yhat| / ((|y| + |yhat|) / 2))."""
    y = np.asarray(y, dtype=float)
    yhat = np.asarray(yhat, dtype=float)
    mask = ~(np.isnan(y) | np.isnan(yhat))
    y, yhat = y[mask], yhat[mask]
    n = len(y)
    if n == 0:
        return np.nan
    denom = (np.abs(y) + np.abs(yhat)) / 2.0
    # Guard against y = yhat = 0 (small centers have many zero hours).
    denom = np.where(denom == 0, 1e-9, denom)
    return float(np.mean(np.abs(y - yhat) / denom))


def owa(y: np.ndarray, yhat: np.ndarray, y_naive2: np.ndarray, y_insample: np.ndarray) -> float:
    """
    Sekitani-Murakami Overall Weighted Average:
    OWA = 0.5 * (MASE/MASE_Naive2 + sMAPE/sMAPE_Naive2)
    OWA = 1 means 'as accurate as Naive-2'; < 1 is better.
    """
    mase_m = mase(y, yhat, y_insample)
    mase_n = mase(y, y_naive2, y_insample)
    smape_m = smape(y, yhat)
    smape_n = smape(y, y_naive2)
    if np.isnan(mase_m) or np.isnan(mase_n) or np.isnan(smape_m) or np.isnan(smape_n):
        return np.nan
    if mase_n == 0 or smape_n == 0:
        return np.nan
    return float(0.5 * (mase_m / mase_n + smape_m / smape_n))


# ---------------------------------------------------------------------------
# 5. Per-center scoring
# ---------------------------------------------------------------------------
def score_center(
    center_df: pd.DataFrame,
    y_insample_by_center: dict[str, np.ndarray],
) -> dict:
    """
    Score one center across all its test origins. Returns a dict with adjusted R^2
    and OWA for Approach A and Approach B, plus Naive-2 reference.
    """
    uid = center_df["unique_id"].iloc[0]
    tier = center_df["tier"].iloc[0]
    y = center_df["y"].to_numpy(float)
    yhat_a = center_df["yhat_A"].to_numpy(float)
    yhat_b = center_df["yhat_B"].to_numpy(float)
    y_insample = y_insample_by_center.get(uid, y)

    # Naive-2 forecast per origin: repeat the previous week (season_length=168).
    # We reconstruct it here by shifting y back one week within each origin's history.
    # Simpler: use the seasonal-naive forecast as the Naive-2 proxy for scoring.
    yhat_naive2 = forecast_seasonal_naive(
        pd.DataFrame({"y": y_insample}), h=len(y)
    )[: len(y)]

    res = {
        "unique_id": uid,
        "tier": tier,
        "n_obs": int(len(y)),
        "adj_r2_A": adjusted_r2(y, yhat_a, p=1),
        "adj_r2_B": adjusted_r2(y, yhat_b, p=1),
        "adj_r2_naive2": adjusted_r2(y, yhat_naive2, p=1),
        "owa_A": owa(y, yhat_a, yhat_naive2, y_insample),
        "owa_B": owa(y, yhat_b, yhat_naive2, y_insample),
        "owa_naive2": 1.0,  # by construction
        "mase_A": mase(y, yhat_a, y_insample),
        "mase_B": mase(y, yhat_b, y_insample),
        "smape_A": smape(y, yhat_a),
        "smape_B": smape(y, yhat_b),
    }
    res["adj_r2_A_minus_B"] = res["adj_r2_A"] - res["adj_r2_B"]
    res["owa_B_minus_A"] = res["owa_B"] - res["owa_A"]  # positive => A better (lower OWA)
    return res


# ---------------------------------------------------------------------------
# 6. Statistical tests (note 07)
# ---------------------------------------------------------------------------
def dm_test_per_tier(results_df: pd.DataFrame) -> pd.DataFrame:
    """
    Diebold-Mariano test per tier comparing Approach A vs Approach B
    on squared-error loss.  Null: equal predictive accuracy.
    """
    rows = []
    for tier, g in results_df.groupby("tier"):
        e_a = (g["y"] - g["yhat_A"]) ** 2
        e_b = (g["y"] - g["yhat_B"]) ** 2
        n = len(e_a)
        if HAS_STATSMODELS_DM:
            try:
                dm = diebold_mariano_test(e_a.values, e_b.values, h=1, alternative="two-sided")
                stat, pval = float(dm.statistic), float(dm.pvalue)
            except Exception:
                stat, pval = np.nan, np.nan
        else:
            # Manual DM: d = e_A - e_B; test mean(d) = 0 with Newey-West variance.
            d = e_a.values - e_b.values
            d_mean = d.mean()
            # Simple (non-HAC) standard error as approximation.
            se = d.std(ddof=1) / np.sqrt(n) if n > 1 else np.nan
            stat = d_mean / se if se and se > 0 else np.nan
            pval = 2 * (1 - scipy_stats.norm.cdf(abs(stat))) if HAS_SCIPY and not np.isnan(stat) else np.nan
        rows.append(
            {
                "tier": tier,
                "n_obs": int(n),
                "dm_stat": stat,
                "dm_pvalue": pval,
                "mean_loss_A": float(e_a.mean()),
                "mean_loss_B": float(e_b.mean()),
                "a_better": float(e_a.mean()) < float(e_b.mean()),
            }
        )
    return pd.DataFrame(rows)


def paired_tests(results_df: pd.DataFrame) -> dict:
    """
    Paired tests on per-center x per-origin mean absolute error.
    Origins within a center are correlated; this treats each (center, origin)
    as one paired observation.
    """
    g = (
        results_df.assign(
            abs_err_A=lambda d: np.abs(d.y - d.yhat_A),
            abs_err_B=lambda d: np.abs(d.y - d.yhat_B),
        )
        .groupby(["unique_id", "origin"])[["abs_err_A", "abs_err_B"]]
        .mean()
        .reset_index()
    )
    a = g["abs_err_A"].to_numpy(float)
    b = g["abs_err_B"].to_numpy(float)
    out = {"n_pairs": int(len(g)), "mean_ae_A": float(a.mean()), "mean_ae_B": float(b.mean())}
    if HAS_SCIPY:
        try:
            w = scipy_stats.wilcoxon(a, b)
            out["wilcoxon_stat"] = float(w.statistic)
            out["wilcoxon_pvalue"] = float(w.pvalue)
        except Exception:
            out["wilcoxon_stat"], out["wilcoxon_pvalue"] = np.nan, np.nan
        try:
            t = scipy_stats.ttest_rel(a, b)
            out["ttest_stat"] = float(t.statistic)
            out["ttest_pvalue"] = float(t.pvalue)
        except Exception:
            out["ttest_stat"], out["ttest_pvalue"] = np.nan, np.nan
    return out


def fdr_adjust(pvals: np.ndarray, alpha: float = 0.05):
    """Benjamini-Hochberg FDR adjustment (note 07 §2.4)."""
    if HAS_MULTITEST:
        reject, p_adj, _, _ = multipletests(pvals, method="fdr_bh", alpha=alpha)
        return reject, p_adj
    # Fallback: Bonferroni.
    p_adj = np.minimum(pvals * len(pvals), 1.0)
    reject = p_adj <= alpha
    return reject, p_adj


# ---------------------------------------------------------------------------
# 7. Table builders (note 07)
# ---------------------------------------------------------------------------
def build_table1(results: pd.DataFrame) -> pd.DataFrame:
    """Tier-level headline: adjusted R^2 and OWA by model/approach."""
    rows = []
    for tier in TIER_ORDER:
        g = results[results["tier"] == tier]
        if len(g) == 0:
            continue
        rows.append(
            {
                "tier": tier,
                "model": "Approach A (seasonal 168-point)",
                "n_centers": int(g["unique_id"].nunique()),
                "mean_adj_r2": float(g["adj_r2_A"].mean()),
                "mean_owa": float(g["owa_A"].mean()),
                "owa_below_1_share": float((g["owa_A"] < 1).mean()),
            }
        )
        rows.append(
            {
                "tier": tier,
                "model": "Approach B (linear 168-step)",
                "n_centers": int(g["unique_id"].nunique()),
                "mean_adj_r2": float(g["adj_r2_B"].mean()),
                "mean_owa": float(g["owa_B"].mean()),
                "owa_below_1_share": float((g["owa_B"] < 1).mean()),
            }
        )
        rows.append(
            {
                "tier": tier,
                "model": "Naive-2 (weekly repeat)",
                "n_centers": int(g["unique_id"].nunique()),
                "mean_adj_r2": float(g["adj_r2_naive2"].mean()),
                "mean_owa": 1.0,
                "owa_below_1_share": 0.0,
            }
        )
    return pd.DataFrame(rows)


def build_table2(results: pd.DataFrame) -> pd.DataFrame:
    """Paired A vs B by tier."""
    rows = []
    for tier in TIER_ORDER:
        g = results[results["tier"] == tier]
        if len(g) == 0:
            continue
        rows.append(
            {
                "tier": tier,
                "adj_r2_A_minus_B": float(g["adj_r2_A_minus_B"].mean()),
                "owa_B_minus_A": float(g["owa_B_minus_A"].mean()),
                "n_centers": int(g["unique_id"].nunique()),
                "n_centers_A_better_adj_r2": int((g["adj_r2_A"] > g["adj_r2_B"]).sum()),
                "n_centers_A_better_owa": int((g["owa_A"] < g["owa_B"]).sum()),
            }
        )
    return pd.DataFrame(rows)


# ---------------------------------------------------------------------------
# 8. Main
# ---------------------------------------------------------------------------
def main():
    RESULTS_DIR.mkdir(exist_ok=True)

    print("Loading panel...")
    panel = load_panel()
    print(f"  {len(panel):,} rows, {panel['unique_id'].nunique()} centers, "
          f"{panel['ds'].min()} to {panel['ds'].max()}")

    # Insample history per center (for MASE denominators) = everything before test period.
    test_hours = TEST_WEEKS * HORIZON
    y_insample_by_center = {}
    for uid, g in panel.sort_values(["unique_id", "ds"]).groupby("unique_id"):
        y_insample_by_center[uid] = g.iloc[: -test_hours]["y"].to_numpy(float)

    print("Generating rolling-origin forecasts (Approach A vs B)...")
    fcst = build_forecast_frame(panel, test_weeks=TEST_WEEKS, approach_a_model="seasonal_naive")
    print(f"  {len(fcst):,} forecast hours across {fcst['unique_id'].nunique()} centers")

    print("Scoring per center (adjusted R^2, OWA)...")
    center_rows = []
    for uid, g in fcst.groupby("unique_id"):
        center_rows.append(score_center(g, y_insample_by_center))
    results = pd.DataFrame(center_rows)

    # Merge tier info back (already in score_center).
    results.to_csv(RESULTS_DIR / "per_center_results.csv", index=False)

    print("\n=== Table 1: Tier-level headline ===")
    table1 = build_table1(results)
    print(table1.round(4).to_string(index=False))
    table1.to_csv(RESULTS_DIR / "table1_tier_headline.csv", index=False)

    print("\n=== Table 2: Paired A vs B by tier ===")
    table2 = build_table2(results)
    print(table2.round(4).to_string(index=False))
    table2.to_csv(RESULTS_DIR / "table2_paired_ab.csv", index=False)

    print("\n=== Statistical tests (note 07) ===")
    dm = dm_test_per_tier(fcst)
    print(dm.round(4).to_string(index=False))
    dm.to_csv(RESULTS_DIR / "dm_test_per_tier.csv", index=False)

    # FDR adjustment on DM p-values.
    pvals = dm["dm_pvalue"].to_numpy(float)
    valid = ~np.isnan(pvals)
    if valid.any():
        reject, p_adj = fdr_adjust(pvals[valid])
        dm.loc[valid, "dm_pvalue_fdr"] = p_adj
        dm.loc[valid, "dm_significant_fdr"] = reject
    print("\nDM with FDR adjustment:")
    print(dm.round(4).to_string(index=False))

    paired = paired_tests(fcst)
    print("\nPaired per-origin tests:")
    for k, v in paired.items():
        print(f"  {k}: {v:.4f}" if isinstance(v, float) else f"  {k}: {v}")
    pd.DataFrame([paired]).to_csv(RESULTS_DIR / "paired_tests.csv", index=False)

    # Hypothesis scoring summary (note 07 §3).
    print("\n=== Hypothesis scoring (working verdicts) ===")
    h1_support = bool((table2["owa_B_minus_A"] > 0).all() and (table2["adj_r2_A_minus_B"] > 0).all())
    h2_support = bool(
        table2.loc[table2["tier"] == "mega", "owa_B_minus_A"].iloc[0]
        > table2.loc[table2["tier"] == "small", "owa_B_minus_A"].iloc[0]
    )
    print(f"  H1 (168-point beats linear 168-step): {'SUPPORTED' if h1_support else 'not supported'}")
    print(f"  H2 (gap widens with volume): {'SUPPORTED' if h2_support else 'not supported'}")
    print("  H3 (peak-hour strength): see hour-of-week stratification (not computed here)")

    print(f"\nAll outputs written to {RESULTS_DIR}/")


if __name__ == "__main__":
    main()
