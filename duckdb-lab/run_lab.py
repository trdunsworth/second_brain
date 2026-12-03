"""run_lab.py — smoke test for duckdb-lab. Stdlib only; uses the DuckDB CLI.

Usage (from duckdb-lab/):
    python run_lab.py

What it does:
    1. Executes CORE sql/ files in dependency order against :memory: DuckDB
       (seed -> preamble -> join_csvs -> eda -> outliers -> standards -> audiences
       -> timeseries -> exports), each step cumulative so ordering is validated.
       join_csvs.sql additionally asserts join grain + measure reconciliation
       against data/demo_*.csv.
    2. Executes 2.0+ ADVANCED sql/ files each in ISOLATED :memory: context
       (they are independent templates, not dependent on each other or core).
    3. Lints visuals/*.sql for required ggsql clauses (VISUALISE + DRAW + LABEL).
       Full rendering needs R ggsql (see ggsql_notes.md §2); the linter only
       checks structural conventions + pins.txt presence.
    4. (Optional) Tests Quarto render of weekly.qmd with minimal parameters.
       Requires Quarto CLI + R + ggsql + duckdb R package.

Exit code 0 = all green, 1 = failure (per-file PASS/FAIL printed).
"""
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path
from typing import List, Optional, Tuple

LAB = Path(__file__).resolve().parent
SQL = LAB / "sql"
VIS = LAB / "visuals"
REPORTS = LAB / "reports"
CLI = shutil.which("duckdb")
QUARTO = shutil.which("quarto")

# Core pipeline: dependency order matters (cumulative execution)
CORE_SQL_ORDER = [
    "seed_demo.sql",           # demo data (incidents, units)
    "00_preamble.sql",         # ev/ph views + derivations
    # Core analytics pipeline
    "join_csvs.sql",           # CSV combine + assertions
    "eda.sql",                 # EDA checklist queries
    "outliers.sql",            # ev_outliers view
    "standards.sql",           # Thresholds + compliance views
    "audiences.sql",           # Exec/Ops/Shift/QA-QI/Analyst blocks
    "timeseries.sql",          # Hourly grid + rollups + lags + baselines
    "exports.sql",             # COPY statements for handoff
]

# 2.0+ Advanced templates: run each in ISOLATED context (independent)
ADVANCED_SQL_FILES = [
    "01_variant_views.sql",    # VARIANT shredding (requires json extension)
    "02_triggers.sql",         # Triggers (audit, incremental MVs, quality gates)
    "03_vss_embeddings.sql",   # VSS HNSW index (requires vss extension)
    "04_spatial_h3.sql",       # Spatial + H3 (requires spatial; h3 on Linux only)
    "05_iceberg_delta.sql",    # Iceberg/Delta reads (requires extensions)
]

VISUAL_FILES = [
    "eda_01_12.sql",
    "distributions.sql",
    "exec_circadian.sql",
    "ops_heatmap.sql",
    "shift_faceted.sql",
    "forecast_overlay.sql",
]

# Extensions required for advanced SQL files (best-effort; skip gracefully)
EXTENSION_REQUIREMENTS = {
    "01_variant_views.sql": ["json"],
    "02_triggers.sql": [],  # core feature
    "03_vss_embeddings.sql": ["vss"],
    "04_spatial_h3.sql": ["spatial"],
    "05_iceberg_delta.sql": ["iceberg", "delta"],
}


def run_duckdb(script: str, extensions: Optional[List[str]] = None) -> subprocess.CompletedProcess:
    """Run script in DuckDB CLI with optional extension loads."""
    cmds = []
    if extensions:
        for ext in extensions:
            cmds.append(f"INSTALL {ext}; LOAD {ext};")
    cmds.append(script)
    full_script = "\n".join(cmds)
    return subprocess.run(
        [CLI, ":memory:", "-csv"],
        input=full_script,
        capture_output=True,
        encoding="utf-8",
        errors="replace",
        timeout=300,
        cwd=LAB,
    )


def failed(result: subprocess.CompletedProcess) -> bool:
    combined = (result.stdout + result.stderr).lower()
    return result.returncode != 0 or "error:" in combined


def check_extensions_available(exts: List[str]) -> Tuple[bool, List[str]]:
    """Check which extensions are available in current DuckDB build."""
    if not exts:
        return True, []
    result = subprocess.run(
        [CLI, ":memory:", "-c", "SELECT extension_name FROM duckdb_extensions()"],
        capture_output=True, text=True, cwd=LAB
    )
    if result.returncode != 0:
        return False, exts
    available = set(re.findall(r'(\w+)', result.stdout))
    missing = [e for e in exts if e not in available]
    return len(missing) == 0, missing


def main() -> int:
    if CLI is None:
        print("FAIL duckdb CLI not found on PATH (winget install DuckDB.cli)")
        return 1

    ok = True

    # 0. Check extension availability upfront
    print("=== Extension Availability ===")
    all_missing = set()
    for sql_file, req_exts in EXTENSION_REQUIREMENTS.items():
        avail, missing = check_extensions_available(req_exts)
        if not avail:
            all_missing.update(missing)
            print(f"WARN {sql_file} requires missing extensions: {missing} — will skip")
        else:
            print(f"OK   {sql_file} extensions available: {req_exts}")
    if all_missing:
        print(f"Note: Missing extensions can be installed with: INSTALL <ext>; LOAD <ext>;")

    # 1. CORE SQL Execution (Cumulative - validates dependency order)
    print("\n=== Core SQL Pipeline (Cumulative) ===")
    cumulative = ""
    for name in CORE_SQL_ORDER:
        path = SQL / name
        if not path.exists():
            print(f"FAIL {name} — file missing")
            ok = False
            continue

        # Core files don't need special extensions (json is autoloaded)
        cumulative += "\n" + path.read_text()
        result = run_duckdb(cumulative)
        if failed(result):
            ok = False
            print(f"FAIL {name}")
            print((result.stderr or result.stdout)[-2000:])
        else:
            print(f"PASS {name}")

    # 2. ADVANCED SQL Files (Isolated - each in fresh :memory:)
    print("\n=== Advanced 2.0+ Templates (Isolated) ===")
    for name in ADVANCED_SQL_FILES:
        path = SQL / name
        if not path.exists():
            print(f"SKIP {name} — file not found")
            continue

        req_exts = EXTENSION_REQUIREMENTS.get(name, [])
        avail, missing = check_extensions_available(req_exts)
        if not avail:
            print(f"SKIP {name} — missing extensions: {missing}")
            continue

        # Each advanced file runs in isolation (not cumulative)
        script = path.read_text()
        result = run_duckdb(script, req_exts)
        if failed(result):
            ok = False
            print(f"FAIL {name}")
            print((result.stderr or result.stdout)[-2000:])
        else:
            print(f"PASS {name}")

    # 3. ggsql structural lint.
    print("\n=== ggsql Visual Lint ===")
    for name in VISUAL_FILES:
        path = VIS / name
        if not path.exists():
            print(f"FAIL visuals/{name} — file missing")
            ok = False
            continue
        text = path.read_text()
        has_vis = bool(re.search(r"VISUALI[SZ]E", text))
        has_draw = "DRAW" in text
        has_label = "LABEL" in text
        if has_vis and has_draw and has_label:
            print(f"PASS visuals/{name} (lint)")
        else:
            ok = False
            print(
                f"FAIL visuals/{name} (lint) — "
                f"VISUALISE={has_vis} DRAW={has_draw} LABEL={has_label}"
            )

    if not (VIS / "pins.txt").exists():
        print("FAIL visuals/pins.txt — file missing")
        ok = False
    else:
        print("PASS visuals/pins.txt")

    # 4. pins.txt validation (basic format check)
    print("\n=== Version Pins ===")
    pins_path = LAB / "pins.txt"
    if pins_path.exists():
        pins_content = pins_path.read_text()
        required_keys = ["duckdb=", "ggsql=", "quarto=", "typst="]
        for key in required_keys:
            if key not in pins_content:
                print(f"WARN pins.txt missing key: {key}")
            else:
                print(f"OK   pins.txt has {key.strip('=')}")
    else:
        print("FAIL pins.txt — file missing")
        ok = False

    # 5. Optional Quarto render test (requires full environment)
    print("\n=== Quarto Render Test (Optional) ===")
    if QUARTO is None:
        print("SKIP Quarto CLI not found — install with: pip install quarto-cli")
    else:
        weekly_qmd = REPORTS / "weekly.qmd"
        if not weekly_qmd.exists():
            print("SKIP reports/weekly.qmd not found")
        else:
            # Test render to Typst (fastest, no LaTeX)
            test_output = REPORTS / "test_weekly_render.pdf"
            result = subprocess.run(
                [
                    QUARTO, "render", str(weekly_qmd),
                    "-P", "week_num:1", "-P", "region:All",
                    "--to", "typst",
                    "--output", str(test_output),
                    "--execute-daemon-restart",
                ],
                capture_output=True, text=True, cwd=LAB, timeout=300
            )
            if result.returncode == 0 and test_output.exists():
                print(f"PASS Quarto render -> {test_output.name}")
                test_output.unlink()  # clean up
            else:
                print("WARN Quarto render failed (expected if R/ggsql not configured)")
                print(f"     stderr: {result.stderr[-500:]}")
                # Don't fail the lab for this - it's an environment check

    print("\n" + ("OK - lab smoke test passed." if ok else "FAILED - see above."))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())