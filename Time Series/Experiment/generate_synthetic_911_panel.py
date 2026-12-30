"""
generate_synthetic_911_panel.py
===============================

Synthetic 9-1-1 hourly call-volume panel for the staffing-guide experiment.

Output: the Nixtlaverse long panel  [unique_id, ds, y]
        plus sidecars with known regime labels, incident windows, and holidays.

Data sources (pick one with --source):

  synthccd   (default)  SynthCCD / synth911gen3 -- produces realistic hourly
                        9-1-1 phone-center call counts (nine_one_one_calls_received
                        plus non-emergency, abandoned, outbound).  One row per hour
                        over [start_date, end_date].  Maps directly to the Nixtlaverse
                        long panel.  Repo: https://github.com/trdunsworth/synth911gen3

  synforecast  Nixtlaverse SynForecast generators (RegimeSwitching, HawkesProcess,
               INAR, ...) plus deterministic seasonality/trend.  Falls back to a
               pure NumPy/Pandas implementation if synforecast isn't installed.

  hybrid       SynthCCD base 9-1-1 volume + SynForecast regime/injection layers
               layered on top (known regime labels + incident spikes preserved).

Design (see 01 Synthetic Call-Volume Data.md):
    volume tiers small -> mega, 2+ years of hourly history per center,
    base level + daily (24h) + weekly (168h) seasonality + slow trend +
    regime shifts + self-exciting incident spikes + holiday effects + count noise.

Run:
    python generate_synthetic_911_panel.py              # SynthCCD, 2 years, all tiers
    python generate_synthetic_911_panel.py --source synforecast
    python generate_synthetic_911_panel.py --source hybrid --tiers small,medium
"""

from __future__ import annotations

import hashlib
import os
from dataclasses import dataclass
from datetime import date, timedelta
from typing import Optional

import numpy as np
import pandas as pd

# ---------------------------------------------------------------------------
# Optional library availability
# ---------------------------------------------------------------------------
try:
    from synforecast import RegimeSwitching, HawkesProcess, INAR, IntermittentDemand

    HAS_SYNFORECAST = True
except Exception:  # pragma: no cover
    HAS_SYNFORECAST = False
    RegimeSwitching = HawkesProcess = INAR = IntermittentDemand = None  # type: ignore

try:
    from synth911gen3 import Synth911Application
    from synth911gen3.addresses import OpenStreetMapAddressProvider
    from synth911gen3.config import GenerationRequest, OutputFormat, DatasetKind

    HAS_SYNTHCCD = True
except Exception:  # pragma: no cover
    HAS_SYNTHCCD = False
    Synth911Application = OpenStreetMapAddressProvider = None  # type: ignore
    GenerationRequest = OutputFormat = DatasetKind = None  # type: ignore


# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
@dataclass(frozen=True)
class TierConfig:
    calls_per_hour: float      # typical level, drives small vs mega separation
    n_centers: int             # how many centers in this tier
    noise_scale: float         # Gaussian noise relative to level (synforecast path)
    # SynthCCD realism hints (maps to phone_metrics YAML keys)
    synthccd_min_hourly_volume: float
    synthccd_nine_one_one_fraction: float


TIERS: dict[str, TierConfig] = {
    "small":   TierConfig(calls_per_hour=7.0,   n_centers=5, noise_scale=0.30,
                          synthccd_min_hourly_volume=7.0,   synthccd_nine_one_one_fraction=0.60),
    "medium":  TierConfig(calls_per_hour=22.0,  n_centers=5, noise_scale=0.20,
                          synthccd_min_hourly_volume=22.0,  synthccd_nine_one_one_fraction=0.65),
    "large":   TierConfig(calls_per_hour=55.0,  n_centers=3, noise_scale=0.15,
                          synthccd_min_hourly_volume=55.0,  synthccd_nine_one_one_fraction=0.70),
    "mega":    TierConfig(calls_per_hour=140.0, n_centers=2, noise_scale=0.10,
                          synthccd_min_hourly_volume=140.0, synthccd_nine_one_one_fraction=0.75),
}

RNG_SEED = 42
START_DATE = date(2024, 1, 1)
END_DATE = date(2025, 12, 31)            # 2 years -> ~17,520 hours / ~104 weekly origins
HORIZON = 168                            # Sunday 00:00 -> Saturday 23:00

OUTPUT_PARQUET = "data/synthetic_911_panel.parquet"
OUTPUT_REGIMES = "data/regime_labels.csv"
OUTPUT_INCIDENTS = "data/incident_windows.csv"
OUTPUT_HOLIDAYS = "data/holidays.csv"

SYNTHCCD_REPO_DIR = os.environ.get(
    "SYNTHCCD_REPO_DIR",
    os.path.join(os.path.expanduser("~"), "projects", "synth911gen3"),
)


# ---------------------------------------------------------------------------
# Helpers shared by all sources
# ---------------------------------------------------------------------------
def _weekday_holiday_mask(dates: pd.DatetimeIndex) -> np.ndarray:
    """Simple US public-holiday proxy (fixed dates, no observance rules)."""
    fixed = {
        (1, 1), (7, 4), (12, 25),          # New Year, Independence, Christmas
        (11, 26), (12, 26),                # day-after-Thanksgiving proxy, etc.
    }
    return np.array([(d.month, d.day) in fixed for d in dates])


def seasonal_profile(hour_of_week: np.ndarray) -> np.ndarray:
    """Deterministic weekly call-volume shape, 0..167 hours, normalized to mean 1."""
    hour = hour_of_week % 24
    dow = hour_of_week // 24               # 0=Monday ... 6=Sunday
    daily = (
        0.40
        + 0.35 * np.sin(2 * np.pi * (hour - 6) / 24)
        + 0.15 * np.sin(4 * np.pi * (hour - 12) / 24)
    )
    daily = np.clip(daily, 0.05, None)
    weekly = np.where(dow < 5, 1.05, 0.85)
    profile = daily * weekly
    return profile / profile.mean()


def trend_component(n_hours: int, slope_per_hour: float = 1e-5) -> np.ndarray:
    """Very slow linear drift over the panel (2-year trend)."""
    return 1.0 + slope_per_hour * np.arange(n_hours)


def syn_regime_switching(n_hours: int, seed: int, n_regimes: int = 3) -> tuple[np.ndarray, np.ndarray]:
    """(regime_multiplier, regime_labels). SynForecast or Markov fallback."""
    rng = np.random.default_rng(seed)
    if HAS_SYNFORECAST and RegimeSwitching is not None:
        try:
            gen = RegimeSwitching(n_regimes=n_regimes, seed=seed)
            out = gen.generate(length=n_hours)  # type: ignore[attr-defined]
            labels = getattr(out, "regime", np.zeros(n_hours, dtype=int))
            mult = getattr(out, "y", np.ones(n_hours))
            return np.asarray(mult, dtype=float), np.asarray(labels, dtype=int)
        except Exception:
            pass
    trans = np.array([
        [0.97, 0.02, 0.01],
        [0.10, 0.85, 0.05],
        [0.10, 0.05, 0.85],
    ])
    labels = np.zeros(n_hours, dtype=int)
    mult = np.ones(n_hours)
    regime_mult = {0: 1.0, 1: 1.35, 2: 0.65}
    state = 0
    for t in range(n_hours):
        labels[t] = state
        mult[t] = regime_mult[state]
        state = rng.choice([0, 1, 2], p=trans[state])
    return mult, labels


def syn_hawkes_incidents(n_hours: int, seed: int, branching: float = 0.30) -> np.ndarray:
    """Incident intensity multiplier (>= 1). SynForecast Hawkes or discrete fallback."""
    rng = np.random.default_rng(seed)
    if HAS_SYNFORECAST and HawkesProcess is not None:
        try:
            gen = HawkesProcess(branching_ratio=branching, seed=seed)  # type: ignore[call-arg]
            out = gen.generate(length=n_hours)  # type: ignore[attr-defined]
            events = getattr(out, "events", np.zeros(n_hours, dtype=int))
            return np.asarray(events, dtype=float)
        except Exception:
            pass
    background = rng.poisson(lam=0.02, size=n_hours)
    kernel = np.exp(-np.arange(n_hours) / 24.0)
    intensity = np.zeros(n_hours)
    for t in range(n_hours):
        lookback = min(t + 1, 168)
        intensity[t] = background[t] + branching * np.sum(
            background[max(0, t - 167):t + 1] * kernel[lookback - 1::-1][:lookback]
        )
    return intensity


def syn_integer_counts(values: np.ndarray, seed: int) -> np.ndarray:
    """Round continuous volume to integer calls (INAR / Poisson fallback)."""
    rng = np.random.default_rng(seed)
    if HAS_SYNFORECAST and INAR is not None:
        try:
            gen = INAR(seed=seed)  # type: ignore[call-arg]
            out = gen.generate(values=values)  # type: ignore[attr-defined]
            return np.asarray(out, dtype=float)
        except Exception:
            pass
    return rng.poisson(lam=np.clip(values, 0, None)).astype(float)


def _seed_for_uid(uid: str, base_seed: int = RNG_SEED) -> int:
    return int(hashlib.sha256(f"{base_seed}:{uid}".encode()).hexdigest()[:8], 16) % (2**31)


# ---------------------------------------------------------------------------
# Source A: SynForecast-based (existing path, deterministic, no internet)
# ---------------------------------------------------------------------------
def build_center_panel_synforecast(
    uid: str,
    tier_cfg: TierConfig,
    start_date: str = "2024-01-01",
    n_hours: int = HORIZON * 104,   # ~2 years of weekly hours
    seed: int = RNG_SEED,
) -> tuple[pd.DataFrame, np.ndarray, np.ndarray, np.ndarray]:
    """One center's panel built from SynForecast generators + deterministic parts."""
    rng = np.random.default_rng(seed)
    dates = pd.date_range(start=start_date, periods=n_hours, freq="h")
    hour_of_week = (dates.day_of_week * 24 + dates.hour).values

    level = tier_cfg.calls_per_hour * seasonal_profile(hour_of_week)
    level = level * trend_component(n_hours)

    regime_mult, regime_labels = syn_regime_switching(n_hours, seed + 1)
    level = level * regime_mult

    incident_intensity = syn_hawkes_incidents(n_hours, seed + 2)
    level = level * (1.0 + 0.50 * incident_intensity)

    holiday_mask = _weekday_holiday_mask(dates)
    level = np.where(holiday_mask, level * 0.55, level)

    noise = rng.normal(loc=1.0, scale=tier_cfg.noise_scale, size=n_hours)
    level = level * noise
    y = syn_integer_counts(level, seed + 3)

    df = pd.DataFrame({
        "unique_id": uid,
        "ds": dates,
        "y": np.maximum(y, 0).astype(float),
    })
    return df, regime_labels, incident_intensity, holiday_mask


# ---------------------------------------------------------------------------
# Source B: SynthCCD / synth911gen3 (realistic 9-1-1 phone-center counts)
# ---------------------------------------------------------------------------
def _synthccd_tier_kwargs(tier_cfg: TierConfig) -> dict:
    """Map a TierConfig to SynthCCD phone-metrics realism knobs."""
    return {
        "min_hourly_volume": tier_cfg.synthccd_min_hourly_volume,
        "nine_one_one_received_fraction": tier_cfg.synthccd_nine_one_one_fraction,
        "non_emergency_received_fraction": 1.0 - tier_cfg.synthccd_nine_one_one_fraction,
        "outbound_calls_fraction": 0.15,
        "nine_one_one_abandonment_rate": 0.015,
        "non_emergency_abandonment_rate": 0.04,
        "weekend_multiplier": 1.10,
    }


def generate_center_panel_synthccd(
    uid: str,
    tier_cfg: TierConfig,
    start_date: date = START_DATE,
    end_date: date = END_DATE,
    seed: int = RNG_SEED,
    area_query: Optional[str] = None,
) -> tuple[pd.DataFrame, np.ndarray, np.ndarray, np.ndarray]:
    """
    Generate one center's hourly 9-1-1 panel via SynthCCD's Python API.

    Uses DatasetKind.PHONE -> one row per hour over [start_date, end_date],
    with column `nine_one_one_calls_received` as `y`.
    """
    if not HAS_SYNTHCCD:
        raise RuntimeError(
            "synth911gen3 (SynthCCD) is not installed. Clone it to "
            f"{SYNTHCCD_REPO_DIR}, `uv sync`, and either install it or set "
            "SYNTHCCD_REPO_DIR to its checkout, or use --source synforecast."
        )

    # Make the local synth911gen3 checkout importable if it isn't installed.
    if SYNTHCCD_REPO_DIR not in (os.environ.get("PYTHONPATH") or ""):
        import sys
        if os.path.isdir(SYNTHCCD_REPO_DIR) and SYNTHCCD_REPO_DIR not in sys.path:
            sys.path.insert(0, SYNTHCCD_REPO_DIR)

    from synth911gen3 import Synth911Application  # noqa: F811
    from synth911gen3.addresses import OpenStreetMapAddressProvider  # noqa: F811
    from synth911gen3.config import GenerationRequest, OutputFormat, DatasetKind  # noqa: F811

    area = area_query or f"{uid} 9-1-1 Center"
    app = Synth911Application(address_provider=OpenStreetMapAddressProvider())

    request = GenerationRequest(
        rows=int(round(tier_cfg.synthccd_min_hourly_volume)),
        area_query=area,
        output_format=OutputFormat.PANDAS,          # in-memory DataFrame, no files
        dataset=DatasetKind.PHONE,                   # hourly phone metrics only
        output_dir=None,
        output_stem=uid,
        start_date=start_date,
        end_date=end_date,
        seed=seed,
        shift_preset="2x12h-4shift-14day",
        max_memory_bytes=2 * 1024**3,
    )

    result = app.generate(request)
    df = result.hourly_call_counts

    # Normalize to Nixtlaverse long panel: unique_id, ds, y
    out = pd.DataFrame({
        "unique_id": uid,
        "ds": pd.to_datetime(df["hour_start"]),
        "y": df["nine_one_one_calls_received"].astype(float),
    }).sort_values("ds").reset_index(drop=True)

    # SynthCCD phone metrics focus on counts; regime/incident sidecars come from
    # the SynForecast path when hybrid mode is used.  Here they are empty placeholders.
    n_hours = len(out)
    regime_labels = np.zeros(n_hours, dtype=int)
    incident_intensity = np.zeros(n_hours, dtype=float)
    holiday_mask = _weekday_holiday_mask(out["ds"])
    return out, regime_labels, incident_intensity, holiday_mask


# ---------------------------------------------------------------------------
# Source C: Hybrid -- SynthCCD base volume + SynForecast regime/injection layers
# ---------------------------------------------------------------------------
def build_center_panel_hybrid(
    uid: str,
    tier_cfg: TierConfig,
    start_date: date = START_DATE,
    end_date: date = END_DATE,
    seed: int = RNG_SEED,
    area_query: Optional[str] = None,
) -> tuple[pd.DataFrame, np.ndarray, np.ndarray, np.ndarray]:
    """
    SynthCCD base 9-1-1 hourly volume, overlaid with SynForecast regime shifts,
    Hawkes incident spikes, and holiday effects.

    Gives realistic call-center volumes *and* known regime/incident labels for
    RQ3 (peak-hour) and changepoint/anomaly evaluation.

    Returns
    -------
    df, regime_labels, incident_intensity, holiday_mask
    """
    base, _, _, _ = generate_center_panel_synthccd(
        uid, tier_cfg, start_date=start_date, end_date=end_date,
        seed=seed, area_query=area_query,
    )
    dates = base["ds"]
    n_hours = len(dates)
    hour_of_week = (dates.dt.day_of_week * 24 + dates.dt.hour).values

    # Deterministic seasonality + trend as a multiplicative shaping layer
    # (SynthCCD already builds diurnal/weekly shape; we apply a gentle reshape
    #  so the tier's target calls_per_hour is respected.)
    shape = seasonal_profile(hour_of_week) * trend_component(n_hours)
    scale = tier_cfg.calls_per_hour / (shape.mean() + 1e-9)
    y = base["y"].to_numpy(float) * shape * scale

    # Regime shifts + incidents from SynForecast (known labels preserved)
    regime_mult, regime_labels = syn_regime_switching(n_hours, seed + 1)
    y = y * regime_mult

    incident_intensity = syn_hawkes_incidents(n_hours, seed + 2)
    y = y * (1.0 + 0.40 * incident_intensity)

    holiday_mask = _weekday_holiday_mask(dates)
    y = np.where(holiday_mask, y * 0.55, y)

    y = syn_integer_counts(y, seed + 3)

    out = pd.DataFrame({
        "unique_id": uid,
        "ds": dates,
        "y": np.maximum(y, 0).astype(float),
    })
    return out, regime_labels, incident_intensity, holiday_mask


# ---------------------------------------------------------------------------
# Panel assembly
# ---------------------------------------------------------------------------
def generate_panel(
    tiers: dict[str, TierConfig] = TIERS,
    start_date: date = START_DATE,
    end_date: date = END_DATE,
    base_seed: int = RNG_SEED,
    source: str = "synthccd",
    area_query: Optional[str] = None,
) -> tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    """
    Generate the full multi-center panel plus sidecars.

    Parameters
    ----------
    source : {"synthccd", "synforecast", "hybrid"}
        synthccd      -> SynthCCD phone metrics only (base volume, no regime labels)
        synforecast   -> pure SynForecast / deterministic components
        hybrid        -> SynthCCD base + SynForecast regime/injection layers

    Returns
    -------
    panel, regimes, incidents, holidays
    """
    frames, regime_rows, incident_rows, holiday_rows = [], [], [], []

    for tier, cfg in tiers.items():
        for i in range(cfg.n_centers):
            uid = f"{tier}-{i+1:02d}"
            seed = _seed_for_uid(uid, base_seed)

            if source == "synthccd":
                df, regime_labels, incident_intensity, holiday_mask = generate_center_panel_synthccd(
                    uid, cfg, start_date=start_date, end_date=end_date,
                    seed=seed, area_query=area_query,
                )
            elif source == "synforecast":
                n_hours = (pd.Timestamp(end_date) - pd.Timestamp(start_date)).days * 24 + 24
                df, regime_labels, incident_intensity, holiday_mask = build_center_panel_synforecast(
                    uid, cfg, start_date=start_date.isoformat(), n_hours=n_hours, seed=seed,
                )
            elif source == "hybrid":
                df, regime_labels, incident_intensity, holiday_mask = build_center_panel_hybrid(
                    uid, cfg, start_date=start_date, end_date=end_date,
                    seed=seed, area_query=area_query,
                )
            else:
                raise ValueError(f"unknown --source {source!r}; use synthccd/synforecast/hybrid")

            frames.append(df)

            regime_rows.append(pd.DataFrame({
                "unique_id": uid,
                "ds": df["ds"],
                "regime_label": regime_labels,
            }))
            incident_rows.append(pd.DataFrame({
                "unique_id": uid,
                "ds": df["ds"],
                "incident_intensity": incident_intensity,
            }))
            holiday_rows.append(pd.DataFrame({
                "unique_id": uid,
                "ds": df["ds"],
                "is_holiday": holiday_mask.astype(int),
            }))

    panel = pd.concat(frames, ignore_index=True)[["unique_id", "ds", "y"]]
    regimes = pd.concat(regime_rows, ignore_index=True)
    incidents = pd.concat(incident_rows, ignore_index=True)
    holidays = pd.concat(holiday_rows, ignore_index=True)
    return panel, regimes, incidents, holidays


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------
def main() -> None:
    import argparse

    parser = argparse.ArgumentParser(description="Generate synthetic 9-1-1 call-volume panel")
    parser.add_argument("--source", choices=["synthccd", "synforecast", "hybrid"],
                        default="synthccd", help="data source (default: synthccd)")
    parser.add_argument("--tiers", default="small,medium,large,mega",
                        help="comma-separated tiers to include")
    parser.add_argument("--start-date", default=START_DATE.isoformat())
    parser.add_argument("--end-date", default=END_DATE.isoformat())
    parser.add_argument("--area-query", default=None,
                        help="area query passed to SynthCCD (default: '<uid> 9-1-1 Center')")
    args = parser.parse_args()

    tiers = {t: TIERS[t] for t in args.tiers.split(",") if t in TIERS}
    if not tiers:
        parser.error("no valid tiers selected")

    start_date = date.fromisoformat(args.start_date)
    end_date = date.fromisoformat(args.end_date)

    panel, regimes, incidents, holidays = generate_panel(
        tiers=tiers,
        start_date=start_date,
        end_date=end_date,
        source=args.source,
        area_query=args.area_query,
    )

    # Sanity checks (see 01 Synthetic Call-Volume Data.md)
    n_centers = panel["unique_id"].nunique()
    expected = sum(c.n_centers for c in tiers.values())
    assert n_centers == expected, f"expected {expected} centers, got {n_centers}"
    assert (panel["y"] >= 0).all(), "negative call counts"
    assert panel["y"].notna().all(), "missing y values"

    origins_per_center = panel.groupby("unique_id").size().iloc[0] // HORIZON
    print(f"source={args.source}  centers={n_centers}  "
          f"hours/center={origins_per_center * HORIZON:,}  "
          f"weekly origins={origins_per_center}  rows={len(panel):,}")

    import os as _os
    _os.makedirs("data", exist_ok=True)
    panel.to_parquet(OUTPUT_PARQUET, index=False)
    regimes.to_csv(OUTPUT_REGIMES, index=False)
    incidents.to_csv(OUTPUT_INCIDENTS, index=False)
    holidays.to_csv(OUTPUT_HOLIDAYS, index=False)
    print(f"Wrote {OUTPUT_PARQUET} ({len(panel):,} rows)")
    print(f"Wrote {OUTPUT_REGIMES}, {OUTPUT_INCIDENTS}, {OUTPUT_HOLIDAYS}")


if __name__ == "__main__":
    main()
