---
type: learning-note
topic: DuckDB 2.0+ Advanced Features — VARIANT, Triggers, Sirius GPU, Quack, Extensible Parser
date: 2026-12-02
status: active
tags:
  - duckdb
  - duckdb-2.0
  - advanced
  - variant
  - triggers
  - sirius
  - gpu
  - quack
  - extensible-parser
  - agent-mode
---

# DuckDB 2.0+ Advanced Features

> Goal: master the **new capabilities in DuckDB 2.0 LTS (Cinnamon Teal, 2026-10-21)** and 2.0.1 (2026-11-20) that unlock advanced analytics, semi-structured data, GPU acceleration, distributed query, and AI-agent-friendly workflows.
> Builds on: [[duckdb_notes|duckdb_notes]] (EDA → advanced → time series foundation), [[ggsql_notes|ggsql_notes]] (visualization layer).
> Companion: [[duckdb_reporting_quarto_typst|Quarto + Typst Reporting Engine]] for end-to-end report automation.

---

## 1. Why 2.0 Matters for Your Workflow

| Feature | What It Enables | Your Use Case |
|---------|----------------|---------------|
| **VARIANT type** | First-class semi-structured data (JSON/logs) with shredded columnar storage | 9-1-1 CAD JSON payloads, nested event data, schema-on-read |
| **Triggers** | Audit tables, incremental materialized views, automated data quality | Compliance tracking, SLA breach logs, pipeline lineage |
| **Sirius (GPU)** | 10-100× speedup on large aggregations/joins (NVIDIA CUDA 12/13) | TPC-H scale analytics, massive rollups, forecast feature tables |
| **Quack + CONNECT** | DuckDB-as-a-server; share one instance across team/agents | Collaborative analytics, MotherDuck-style local sharing |
| **Async I/O** | 3-4× faster Parquet/HTTP reads over network | Cloud data lake queries (S3, Iceberg, Delta) |
| **Extensible PEG parser** | Custom SQL syntax via extensions (e.g., pipe `|>` operator) | Domain-specific query languages, cleaner pipelines |
| **Agent Mode CLI** | Compact Markdown, JSON errors, cost estimates for AI coding agents | Automated report generation pipelines, CI/CD integration |
| **Custom Extension Repositories** | Host/sign your own extensions (internal tooling) | Private analytics functions, org-specific extensions |

> **Version pinning**: DuckDB 2.x does not guarantee forward compatibility of database files. Pin per project: `pip install "duckdb==2.0.1"` / record `duckdb -version` in `pins.txt`.

---

## 2. VARIANT — Semi-Structured Data as a First-Class Column

### 2.1 Core Concept

```sql
-- VARIANT auto-shreds common structure into columnar layout
CREATE TABLE events (payload VARIANT);
INSERT INTO events VALUES
    ('{"user": {"id": 42, "tags": ["a", "b"]}}'::JSON::VARIANT),
    ('{"event": "click", "x": 10, "y": 20}'::JSON::VARIANT);

-- Introspection
SELECT variant_type(payload), variant_keys(payload) FROM events;
-- OBJECT | [user]
-- OBJECT | [event, x, y]

-- Path extraction (dot notation, bracket for arrays)
SELECT payload.user.id, payload.event, payload.x FROM events;
-- 42 | click | 10

-- Predicate pushdown into VARIANT (partition pruning works)
SELECT * FROM events WHERE variant_contains(payload, {'user': {'id': 42}}::VARIANT);
```

### 2.2 Practical Patterns for 9-1-1 Analytics

```sql
-- CAD incidents with nested JSON details
CREATE TABLE cad_raw (raw_payload VARIANT);
COPY cad_raw FROM 's3://bucket/cad/*.jsonl';

-- Flatten to analytical views
CREATE OR REPLACE VIEW cad_incidents AS
SELECT
    raw_payload.incident_id::INTEGER AS incident_id,
    raw_payload.timestamp::TIMESTAMP AS ts,
    raw_payload.location.lat::DOUBLE AS lat,
    raw_payload.location.lon::DOUBLE AS lon,
    raw_payload.unit_ids::INTEGER[] AS unit_ids,  -- fixed-size ARRAY for VSS
    raw_payload.dispatch_details::VARIANT AS dispatch,
    raw_payload.metadata::VARIANT AS meta
FROM cad_raw;

-- Query nested fields without full unnesting
SELECT
    COUNT(*) FILTER (WHERE dispatch.priority = 'E') AS emergency_count,
    AVG((dispatch.queue_seconds)::DOUBLE) AS avg_queue
FROM cad_incidents;
```

### 2.3 VARIANT in Parquet (Round-Trip)

```sql
-- Write shredded VARIANT to Parquet (preserves structure)
COPY (SELECT * FROM cad_incidents) TO 'data/cad.parquet' (FORMAT parquet);

-- Read back — VARIANT columns reconstruct automatically
CREATE TABLE cad_parquet AS SELECT * FROM read_parquet('data/cad.parquet');
```

---

## 3. Triggers — Automated Reactions to Data Changes

### 3.1 Syntax & Capabilities

```sql
-- Audit table pattern (classic use case)
CREATE TABLE target (id INTEGER, val INTEGER, updated_at TIMESTAMP DEFAULT now());
CREATE TABLE audit (id INTEGER, old_val INTEGER, new_val INTEGER, changed_at TIMESTAMP DEFAULT now());

CREATE TRIGGER trg_audit
    AFTER UPDATE ON target
    REFERENCING OLD TABLE AS o NEW TABLE AS n
    FOR EACH STATEMENT
    INSERT INTO audit
    SELECT n.id, o.val, n.val, now()
    FROM o JOIN n ON o.id = n.id;

-- Test
INSERT INTO target (id, val) VALUES (1, 100);
UPDATE target SET val = 200 WHERE id = 1;
SELECT * FROM audit;  -- 1 | 100 | 200 | <timestamp>
```

### 3.2 Incremental Materialized Views

```sql
-- Base table
CREATE TABLE hourly_calls (hour TIMESTAMP, agency VARCHAR, calls INTEGER);

-- Materialized view (daily rollup)
CREATE TABLE daily_calls AS
SELECT DATE_TRUNC('day', hour) AS day, agency, SUM(calls) AS calls
FROM hourly_calls GROUP BY 1, 2;

-- Trigger keeps it in sync
CREATE TRIGGER trg_daily_calls
    AFTER INSERT ON hourly_calls
    REFERENCING NEW TABLE AS n
    FOR EACH STATEMENT
    INSERT INTO daily_calls
    SELECT DATE_TRUNC('day', hour) AS day, agency, SUM(calls)
    FROM n GROUP BY 1, 2
    ON CONFLICT (day, agency) DO UPDATE SET calls = daily_calls.calls + EXCLUDED.calls;
```

### 3.3 Data Quality Gates

```sql
-- Block invalid inserts
CREATE TRIGGER trg_validate_queue
    BEFORE INSERT ON hourly_calls
    FOR EACH ROW
    WHEN (NEW.calls < 0 OR NEW.calls > 10000)
    BEGIN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'call volume out of range';
    END;
```

> **Limitations (2.0.1)**: `BEFORE ... FOR EACH ROW` + `UPDATE` not yet supported; no `INSTEAD OF` triggers on views.

---

## 4. Sirius — GPU-Accelerated Analytics (NVIDIA)

### 4.1 Setup (Linux, CUDA 12/13)

```bash
# DuckDB CLI or Python/R
duckdb
INSTALL httpfs; LOAD httpfs;  # for backend download
SET http_timeout = 900;
INSTALL sirius; LOAD sirius;
FROM sirius_status();  -- shows CUDA version, GPU name, backend status
```

### 4.2 Supported Operations (2.0.1)

| Category | Examples |
|----------|----------|
| **Aggregations** | `SUM`, `AVG`, `COUNT`, `MIN`, `MAX`, `STDDEV`, `QUANTILE` |
| **Joins** | Hash joins (inner, left, right, full) |
| **Filters** | `WHERE` predicates pushed to GPU |
| **Group By** | Single/multi-column, with `HAVING` |
| **Window Functions** | `ROW_NUMBER`, `RANK`, `LAG`, `LEAD`, rolling aggregates |
| **Sort** | `ORDER BY` with `LIMIT` |

### 4.3 Fallback Behavior

```sql
-- Unsupported features (e.g., complex UDFs, some window frames) silently fall back to CPU
-- Check execution path:
EXPLAIN ANALYZE SELECT ...;  -- look for "SIRIUS" vs "CPU" in plan
```

### 4.4 When to Use

- **Yes**: TPC-H style star-schema analytics, large fact-table rollups, feature-table generation for ML
- **No**: Small tables (<10M rows), heavy UDFs, transactional workloads, non-NVIDIA hardware

---

## 5. Quack Protocol + CONNECT — Distributed DuckDB

### 5.1 Server Mode

```sql
-- On server machine (persistent)
CALL quack_serve(token = 'team-token', port = 8080);
-- Runs until cancelled; serves attached databases
```

### 5.2 Client Mode

```sql
-- On analyst machine
ATTACH 'quack:server.example.com:8080' AS qk (TOKEN 'team-token');
CONNECT qk;
SELECT count(*) FROM qk.events;  -- executes on server, streams results
DISCONNECT;
```

### 5.3 Patterns for Your Lab

| Pattern | Use Case |
|---------|----------|
| **Single shared .duckdb** | Team reads same warehouse; no ETL duplication |
| **Agent + Human** | AI coding agent drives CLI on server; you query results locally |
| **Multi-tenant** | Separate `ATTACH` aliases per project (`qk_prod`, `qk_staging`) |

---

## 6. Extensible PEG Parser — Custom SQL Syntax

### 6.1 Pipe Operator (Community Extension Example)

```sql
-- Standard SQL
SELECT COUNT(*) FROM (SELECT * FROM events WHERE priority = 'E');

-- With pipe syntax extension (duckdb-extension-pipe)
FROM events
|> FILTER priority = 'E'
|> AGGREGATE COUNT(*) AS n;
```

### 6.2 Building Your Own Parser Extension (C++)

```cpp
// Register a new SELECT alternative
auto pipe_select = std::make_unique<ParserExtension>();
pipe_select->grammar = R"(
    PipeSelectAtom <- "FROM" Expression ("|>" PipeStep)* ;
    PipeStep <- "FILTER" Expression / "AGGREGATE" Expression ;
)";
pipe_select->transform = [](PEGTransformer&, ParseResult&) {
    // Convert to standard SelectStatement AST
};
ExtensionLoader::RegisterParserExtension(std::move(pipe_select));
```

> **Practical tip**: For most analytics, standard SQL + CTEs is clearer. Reserve custom syntax for repetitive DSL patterns (e.g., `FORECAST horizon=7 model=ets`).

---

## 7. Agent Mode — AI-Friendly CLI Output

```bash
# Enable manually
duckdb -agent -c "SELECT * FROM events LIMIT 3"

# Output: compact Markdown table, truncated notice, JSON errors
# | incident_id | ts                  | priority |
# |-------------|---------------------|----------|
# | 1           | 2026-01-01 00:00:00 | E        |
# | 2           | 2026-01-01 00:01:00 | 2        |
# (3 rows, 5 cols) — truncated after 3 rows
```

### 7.1 Integration with Automated Reporting

```python
# Python: run DuckDB in agent mode, parse JSON errors
import subprocess, json

result = subprocess.run(
    ["duckdb", "-agent", "-c", "INVALID SQL"],
    capture_output=True, text=True
)
if result.returncode != 0:
    # stderr contains JSON error object
    err = json.loads(result.stderr.strip())
    print(f"Agent error: {err['message']} at {err['position']}")
```

---

## 8. Core Extensions for Advanced Analytics (2.0.1)

| Extension | Status | Key Functions | Your Use Case |
|-----------|--------|---------------|---------------|
| **vss** | Experimental | `CREATE INDEX ... USING HNSW`, `array_distance`, `vss_join` | Embedding search, similar-incident lookup, anomaly detection |
| **spatial** | Experimental | `ST_Point`, `ST_Distance`, `ST_Contains`, `H3` integration | Hotspot maps, response-time polygons, station coverage |
| **h3** (community) | Active | `h3_latlng_to_cell`, `h3_cell_to_boundary`, `h3_k_ring` | Hexagonal binning for geospatial aggregation |
| **iceberg** | Experimental | `iceberg_scan`, `iceberg_metadata` | Lakehouse tables on S3 with time-travel |
| **delta** | Experimental | `delta_scan` | Databricks-compatible Delta Lake tables |
| **fts** | Experimental | `CREATE INDEX ... USING FTS`, `fts_match` | Full-text search on call notes, dispositions |
| **excel** | Experimental | `read_xlsx`, `COPY ... TO 'x.xlsx'` | Direct spreadsheet I/O without pandas |
| **sirius** | Core (2.0.1) | GPU execution (see §4) | Large-scale rollups, forecast feature tables |
| **ducklake** | Experimental | `ATTACH 'ducklake:...'` | Managed lakehouse with ACID, snapshots |
| **arrow** | Core | Zero-copy Arrow ↔ DuckDB | Polars/pandas/PyArrow interop |
| **postgres/mysql/sqlite** | Core | `postgres_scan`, `ATTACH ... TYPE postgres` | Federated queries across operational DBs |

### 8.1 VSS — Vector Similarity Search (Embeddings)

```sql
INSTALL vss; LOAD vss;

-- Table with fixed-size FLOAT[384] embeddings (e.g., sentence-transformers)
CREATE TABLE incident_embeddings (
    incident_id INTEGER,
    embedding FLOAT[384],
    metadata VARIANT
);

-- HNSW index for approximate nearest neighbor
CREATE INDEX idx_hnsw ON incident_embeddings USING HNSW (embedding)
    WITH (metric = 'cosine', ef_construction = 128, m = 16);

-- Similarity search
SELECT incident_id, metadata,
       array_cosine_distance(embedding, $query_vec) AS dist
FROM incident_embeddings
ORDER BY dist LIMIT 10;

-- Fuzzy join (brute-force, no index)
SELECT * FROM vss_join(needle, haystack, search_vec, vec, 5, metric := 'cosine');
```

### 8.2 Spatial + H3 — Geospatial Analytics

```sql
INSTALL spatial; LOAD spatial;
INSTALL h3 FROM community; LOAD h3;

-- Points from lat/lon
CREATE TABLE incidents_geo AS
SELECT incident_id,
       ST_Point(lon, lat) AS geom,
       h3_latlng_to_cell(lat, lon, 9) AS h3_9,
       h3_latlng_to_cell(lat, lon, 7) AS h3_7
FROM cad_incidents;

-- Hotspot: calls per H3 cell (resolution 9 ≈ 174m hexagons)
SELECT h3_9, COUNT(*) AS calls,
       h3_cell_to_boundary(h3_9) AS polygon
FROM incidents_geo
GROUP BY 1 ORDER BY 2 DESC LIMIT 50;

-- Station coverage: 5-min drive-time polygon (needs routing data)
-- ST_Buffer(ST_Point(station_lon, station_lat), 0.05) -- rough approx
```

### 8.3 Iceberg / Delta — Lakehouse Tables

```sql
-- Read Iceberg table from S3
INSTALL iceberg; LOAD iceberg;
SELECT * FROM iceberg_scan('s3://bucket/warehouse/incidents');

-- Time travel (Iceberg)
SELECT * FROM iceberg_scan('s3://bucket/warehouse/incidents', snapshot_id = 12345);

-- Delta Lake
INSTALL delta; LOAD delta;
SELECT * FROM delta_scan('s3://bucket/delta/incidents');
```

---

## 9. Community Extensions Worth Tracking

| Extension | Repo | Why It Matters |
|-----------|------|----------------|
| **cache_httpfs** | dentiny/cache_httpfs | Persistent S3 cache → 300× faster repeated queries |
| **query_condition_cache** | dentiny/... | Predicate cache → 29× faster repeated filters |
| **lance_conversion** | dentiny/... | `COPY ... TO 'x.lance'` — indexed columnar format for fast random access |
| **duckherder** | dentiny/... | Distributed query execution across remote DuckDB servers |
| **flockmtl** | flockmtl/flock | LLM/RAG in SQL — `SELECT flock_chat('summarize', notes)` |
| **ai** | community/ai | Call LLMs from SQL (classify, embed, extract) |
| **anofox_forecast** | anofox/... | Forecasting functions in SQL (ETS, ARIMA-like) |
| **anofox_statistics** | anofox/... | Statistical tests in SQL (t-test, chi-square, ADF) |
| **duckpgq** | duckpgq/... | SQL/PGQ graph algorithms (PageRank, shortest path) |
| **rapidfuzz** | community/rapidfuzz | Fast fuzzy string matching (deduplication, entity resolution) |
| **asubbarao/duckdb-pdf** | asubbarao/duckdb-pdf | Read PDF text/tables/metadata directly in SQL (Poppler + Tesseract) |

---

## 10. Migration Checklist: 1.x → 2.0

| Area | Change | Action |
|------|--------|--------|
| **Storage format** | New `.duckdb` file format (not backward compatible) | Rebuild all `.duckdb` files from `.sql` scripts |
| **JSON → VARIANT** | `JSON` type backed by `VARIANT` (future) | Audit `JSON` columns; plan migration to `VARIANT` |
| **Extensions** | New C API; community extensions rebuilt for 2.0 | Re-install all community extensions (`INSTALL ... FROM community`) |
| **CLI output** | Agent mode default for AI tools | Test scripts; add `-no-agent` if parsing CLI output |
| **Parser** | PEG parser default; old parser as extension | Run test suite; report parse regressions |
| **Window functions** | Now catalog entries (extensible) | No user action; extensions can add custom windows |

---

## 11. Project Layout Update (2.0+)

```
duckdb-lab/
  analytics.duckdb           # rebuilt from sql/ (gitignore)
  pins.txt                   # duckdb=2.0.1, ggsql=0.3.x, sirius=cuda12
  sql/
    00_preamble.sql          # INSTALL/LOAD extensions, VARIANT views
    01_variant_views.sql     # JSON → VARIANT shredding
    02_triggers.sql          # audit, incremental MVs, quality gates
    03_vss_embeddings.sql    # HNSW index, similarity search
    04_spatial_h3.sql        # geospatial hotspots, coverage
    05_iceberg_delta.sql     # lakehouse reads
    join_csvs.sql            # (unchanged)
    eda.sql                  # (unchanged)
    outliers.sql             # (unchanged)
    standards.sql            # (unchanged)
    audiences.sql            # (unchanged)
    timeseries.sql           # (unchanged)
    exports.sql              # (unchanged)
  visuals/                   # ggsql specs (unchanged)
  reports/
    weekly.qmd               # Quarto + ggsql + DuckDB
    monthly.typ              # Typst template for PDF
  run_lab.py                 # updated for 2.0 extensions
```

---

## 12. Resources (2.0+ Specific)

- **Release Announcements**: [2.0.0](https://duckdb.org/2026/10/21/announcing-duckdb-200) · [2.0.1](https://duckdb.org/2026/11/20/announcing-duckdb-201) · [Gems](https://duckdb.org/2026/10/26/gems-of-duckdb-200)
- **VARIANT Docs**: <https://duckdb.org/docs/stable/sql/types/variant.html>
- **Triggers**: <https://duckdb.org/docs/stable/sql/statements/create_trigger.html>
- **Sirius**: <https://duckdb.org/docs/stable/core_extensions/sirius.html> · [NVIDIA Blog](https://developer.nvidia.com/blog/get-started-with-gpu-accelerated-duckdb-analytics-using-the-sirius-core-extension)
- **Quack/CONNECT**: <https://duckdb.org/docs/stable/extensions/quack.html>
- **Extensible Parser**: <https://duckdb.org/2026/08/20/duckdb-20-peg-parser>
- **Core Extensions**: <https://duckdb.org/docs/stable/core_extensions/overview>
- **Community Extensions**: <https://duckdb.org/community_extensions/list_of_extensions> · [Extension Radar](https://mjboothaus.github.io/duckdb-extensions-analysis)

---

## 13. Open Questions for the Lab

- [ ] **VARIANT migration**: Which existing JSON columns become `VARIANT` first? (CAD payloads, disposition notes)
- [ ] **Trigger scope**: Audit on `hourly_calls` + incremental `daily_calls` — any other tables?
- [ ] **Sirius hardware**: Do we have Linux + NVIDIA CUDA 12/13 for testing? (CI/CD runner?)
- [ ] **Quack topology**: Single shared server, or per-analyst `ATTACH` to MotherDuck?
- [ ] **VSS embeddings**: Which model? `sentence-transformers/all-MiniLM-L6-v2` (384-d) or `bge-large-en-v1.5` (1024-d)?
- [ ] **Spatial resolution**: H3 level 9 (174m) or 8 (462m) for city-scale hotspots?
- [ ] **Iceberg vs Delta**: Which lakehouse format aligns with upstream data engineering?
- [ ] **Community extensions**: Pin `cache_httpfs`, `query_condition_cache`, `lance_conversion` in `pins.txt`?

*Created 2026-12-02. Update as 2.0.x patches land and community extensions mature.*