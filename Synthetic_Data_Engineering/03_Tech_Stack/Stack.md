# Tech Stack — Synthetic Data Engineering

> **Version**: 0.1  
> **Status**: Active  
> **Environment**: Python 3.12+, uv package manager

---

## 🐍 Core Language & Runtime

| Component | Choice | Rationale |
|-----------|--------|-----------|
| **Language** | Python 3.12+ | Ecosystem, type hints, performance |
| **Package Manager** | `uv` | 10–100x faster than pip; lockfile reproducibility |
| **Virtual Env** | `uv venv` | Fast, isolated, works with `uv run` |
| **Type Checking** | `ty` (or `mypy`/`pyright`) | Fast, incremental, catches bugs early |
| **Linting/Formatting** | `ruff` | Extremely fast, replaces flake8/black/isort |
| **Testing** | `pytest` + `pytest-cov` | Standard, fixtures, parametrize, 80%+ coverage |

---

## 📊 Data Generation Libraries

### Tabular / Relational (Primary)

| Library | Use Case | Status | Notes |
|---------|----------|--------|-------|
| **SDV** | Gaussian Copula, CTGAN, TVAE for relational DBs | 🟢 Core | `sdv.single_table`, `sdv.relational` |
| **Synthcity** | Benchmarking, diverse generators (GReaT, DP, etc.) | 🟢 Core | Unified API, good for comparison |
| **ydata-synthetic** | CTGAN, WGAN, TimeGAN, regularization | 🟡 Eval | Good for time-series GANs |
| **Gretel SDK** | Cloud API, transformers, privacy | 🟡 Partner | Commercial; evaluate per client |
| **MOSTLY AI** | Enterprise synthetic data platform | 🟡 Partner | Commercial; high utility claims |
| **Faker** | Programmatic fake data (names, addresses, etc.) | 🟢 Core | Base layer for all generators |

### Time Series

| Library | Use Case | Status |
|---------|----------|--------|
| **Nixtla (synforecast, TimeGPT)** | Foundation models for forecasting/synthesis | 🟢 Core (synforecast) |
| **N-BEATS / NHITS** | Deep learning forecasting backbones | 🟡 Eval |
| **Diffusion TS (DiffWave, TimeGrad)** | Diffusion models for time series | 🟡 Research |
| **GluonTS** | Probabilistic forecasting, evaluation | 🟡 Eval |

### Geospatial

| Library | Use Case | Status |
|---------|----------|--------|
| **geopandas** | Vector data manipulation | 🟢 Core |
| **shapely** | Geometry operations | 🟢 Core |
| **pyproj** | CRS transformations | 🟢 Core |
| **networkx / pyros** | Routing, graph algorithms | 🟢 Core |
| **overpy / osmnx** | OpenStreetMap queries | 🟢 Core |
| **rasterio / rioxarray** | Raster data (if needed) | 🟡 Optional |
| **pgrouting** | PostGIS routing (production) | 🟢 Core |

### Privacy

| Library | Use Case | Status |
|---------|----------|--------|
| **OpenDP** | Differential privacy primitives | 🟢 Core |
| **SmartNoise** | DP SQL, synthetic data | 🟡 Eval |
| **Opacus** | DP-SGD for PyTorch | 🟡 Research |
| **TensorFlow Privacy** | DP for TF/Keras | 🟡 Research |

---

## 🔧 Data Processing & Compute

| Component | Choice | Rationale |
|-----------|--------|-----------|
| **DataFrames** | `polars` (primary), `pandas` (compat) | Polars: fast, streaming, lazy, no GIL |
| **SQL/OLAP** | `duckdb` (local), `PostgreSQL` (prod) | DuckDB: embedded, Parquet-native, fast |
| **Distributed** | `ray` (task parallel), `dask` (chunked) | Ray for actor-based; Dask for array/frame |
| **Streaming** | `polars` lazy + `pyarrow` dataset | Partitioned Parquet, out-of-core |
| **Serialization** | `pyarrow` (Parquet), `msgpack`, `orjson` | Fast, interop, schema evolution |

---

## 🖥️ Interfaces & APIs

| Layer | Technology | Purpose |
|-------|------------|---------|
| **CLI** | `typer` + `rich` | Modern, typed, auto-complete, pretty |
| **TUI** | `textual` | Rich terminal UI for interactive generation |
| **API** | `fastapi` + `uvicorn` | Async, OpenAPI, Pydantic validation |
| **SDK** | Python package (`synthccd`, `synthgis`) | `pip install` / `uv add` |
| **Notebooks** | `jupyter` + `marimo` | Exploration, demos, client delivery |

---

## 📦 Infrastructure & Deployment

| Need | Choice | Notes |
|------|--------|-------|
| **CI/CD** | GitHub Actions | Matrix testing, QC gates, release automation |
| **Container** | `Docker` + `docker-compose` | Multi-stage builds; distroless runtime |
| **Orchestration** | `prefect` or `dagster` (future) | Pipeline scheduling, observability |
| **Secrets** | `sops` + `age` / GitHub Secrets | Encrypted config in repo |
| **Monitoring** | `prometheus` + `grafana` (future) | Generation metrics, QC trends |
| **Artifact Store** | GitHub Packages / S3 | Wheel, Docker, Parquet datasets |

---

## 🔒 Security & Compliance

| Requirement | Implementation |
|-------------|----------------|
| **TLS/Proxy** | `UV_SYSTEM_CERTS=true` for uv; `truststore` for runtime OSM |
| **Secrets** | Never in code; `sops`-encrypted `.env.sops.yaml` |
| **Supply Chain** | `uv lock` → commit `uv.lock`; `pip-audit` in CI |
| **SBOM** | `cyclonedx-bom` generated in CI |
| **License Compliance** | `pip-licenses` check in CI (MIT/Apache/BSD only) |

---

## 📁 Project Structure (Standard)

```
<project>/
├── pyproject.toml           # uv config: deps, scripts, build, tool config
├── uv.lock                  # Committed lockfile
├── .python-version          # 3.12+
├── src/
│   └── <package>/
│       ├── __init__.py
│       ├── cli.py           # typer entrypoint
│       ├── tui.py           # textual entrypoint
│       ├── api.py           # fastapi entrypoint
│       ├── generators/      # Core generation logic
│       ├── models/          # Pydantic schemas
│       ├── config/          # Config loading (YAML + Pydantic)
│       ├── qc/              # Quality gates
│       └── utils/
├── config/
│   ├── realism/
│   ├── scaling/
│   └── privacy/
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── fixtures/
│   └── conftest.py
├── scripts/                 # Dev/CI helpers (audit, build docs, etc.)
├── docs/
│   ├── adr/                 # Architecture Decision Records
│   └── api/                 # Sphinx-generated
├── output/                  # Generated data (gitignored)
├── .github/
│   └── workflows/
│       ├── ci.yml
│       ├── qc.yml
│       └── release.yml
├── .ruff.toml
├── .ty.toml
├── pytest.ini
├── Dockerfile
├── docker-compose.yml
├── README.md
├── USERSGUIDE.md
├── REALISMGUIDE.md
├── TODO.md
└── CHANGELOG.md
```

---

## 🛠️ Developer Commands (Standard)

```bash
# Setup
uv venv && uv sync

# Daily
uv run pytest tests/ -x -q          # Fast test
uv run ruff check .                 # Lint
uv run ty check src/                # Type check
uv run <package> generate --help    # CLI test

# CI Simulation
uv run pytest --cov=src --cov-report=term-missing
uv run ruff check --output-format=github .
uv run ty check --output-format=github .

# Release
uv build
uv publish  # to GitHub Packages or PyPI
```

---

## 📋 Dependency Policy

| Category | Policy |
|----------|--------|
| **Runtime** | Minimal, well-maintained, permissive license |
| **Dev** | Latest stable; pinned in `uv.lock` |
| **Optional** | Extras in `pyproject.toml` (`[project.optional-dependencies]`) |
| **Updates** | Monthly `uv lock --upgrade`; test before commit |
| **Vulnerabilities** | `pip-audit` in CI; auto-PR for fixes |

---

## 🔄 Evaluation / Migration Watchlist

| Area | Current | Watching | Migration Trigger |
|------|---------|----------|-------------------|
| **Tabular SOTA** | SDV/Synthcity | TabPFN, TabDDPM, RTVAE | Clear benchmark win |
| **Time Series** | synforecast | TimeGPT, Chronos, Moirai | Foundation model access |
| **Privacy** | OpenDP | PyDP, Antigranular | Ecosystem maturity |
| **Geospatial** | geopandas + networkx | GeoPandas 1.0, PyGEOS removal | Performance/breaking |
| **Distributed** | ray | Dask, Polars GPU | Scale requirement |
| **TUI** | textual | ratatui (Rust), bubbletea (Go) | Performance/dependency |

---

*Stack reviewed: 2026-11-29. Next review: 2027-02-28.*