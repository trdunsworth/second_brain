-- 05_iceberg_delta.sql — Lakehouse table reads (Iceberg + Delta Lake)
-- Requires: iceberg (core, experimental), delta (core, experimental)
-- Run after: 04_spatial_h3.sql
-- Promoted from: duckdb_20_advanced.md §8.3
-- Note: Requires httpfs for S3 access (loaded in preamble)

-- Load extensions
INSTALL iceberg; LOAD iceberg;
INSTALL delta; LOAD delta;
-- INSTALL httpfs; LOAD httpfs;  -- already loaded in preamble

-- ============================================================
-- 1. ICEBERG TABLES (Template - configure your S3 paths)
-- ============================================================

-- Basic scan
-- SELECT * FROM iceberg_scan('s3://warehouse/incidents') LIMIT 10;

-- With specific snapshot (time travel)
-- SELECT * FROM iceberg_scan('s3://warehouse/incidents', snapshot_id = 123456789);

-- With timestamp time travel (as of specific time)
-- SELECT * FROM iceberg_scan('s3://warehouse/incidents', timestamp = '2026-01-15 12:00:00');

-- Partition pruning (if table partitioned by date)
-- SELECT * FROM iceberg_scan('s3://warehouse/incidents')
-- WHERE incident_date >= '2026-01-01' AND incident_date <= '2026-01-31';

-- Metadata queries
-- SELECT * FROM iceberg_metadata('s3://warehouse/incidents');
-- SELECT * FROM iceberg_snapshots('s3://warehouse/incidents');
-- SELECT * FROM iceberg_partitions('s3://warehouse/incidents');

-- ============================================================
-- 2. DELTA LAKE TABLES (Template - configure your S3 paths)
-- ============================================================

-- Read Delta table from S3
-- SELECT * FROM delta_scan('s3://delta/incidents') LIMIT 10;

-- Time travel by version
-- SELECT * FROM delta_scan('s3://delta/incidents', version = 42);

-- Time travel by timestamp
-- SELECT * FROM delta_scan('s3://delta/incidents', timestamp = '2026-01-15 12:00:00');

-- Delta history
-- SELECT * FROM delta_history('s3://delta/incidents');

-- ============================================================
-- 3. FEDERATED QUERIES (Iceberg + Local DuckDB)
-- ============================================================

-- Join Iceberg table with local reference data
-- CREATE OR REPLACE VIEW local_agency_ref AS
-- SELECT agency_code, agency_name, region FROM read_csv('data/agency_ref.csv');

-- SELECT
--     i.incident_id,
--     i.timestamp,
--     i.agency_code,
--     r.agency_name,
--     r.region
-- FROM iceberg_scan('s3://warehouse/incidents') i
-- LEFT JOIN local_agency_ref r ON i.agency_code = r.agency_code
-- WHERE i.incident_date >= '2026-01-01';

-- ============================================================
-- 4. MATERIALIZE TO LOCAL DUCKDB (Performance)
-- ============================================================

-- For repeated analysis, materialize locally
-- CREATE TABLE local_incidents_jan AS
-- SELECT * FROM iceberg_scan('s3://warehouse/incidents')
-- WHERE incident_date >= '2026-01-01' AND incident_date < '2026-02-01';

-- Then query local table (much faster for iterative work)
-- SELECT * FROM local_incidents_jan WHERE agency_code = 'FD01';

-- ============================================================
-- 5. ICEBERG MAINTENANCE (Run Periodically via Spark/Flink)
-- ============================================================

-- Rewrite data files (compaction)
-- CALL iceberg_rewrite_data_files('s3://warehouse/incidents');

-- Expire old snapshots (retention)
-- CALL iceberg_expire_snapshots('s3://warehouse/incidents', older_than => '2025-01-01');

-- Remove orphan files
-- CALL iceberg_remove_orphan_files('s3://warehouse/incidents');

-- ============================================================
-- 6. DUCKLAKE (Managed Lakehouse - Alternative)
-- ============================================================

-- DuckLake: managed catalog + storage (experimental)
-- INSTALL ducklake; LOAD ducklake;
-- ATTACH 'ducklake:metadata.duckdb' AS dl (DATA_PATH 's3://ducklake-data');
-- USE dl;
-- CREATE TABLE incidents AS SELECT * FROM read_parquet('s3://raw/incidents/*.parquet');
-- -- Automatic snapshots, time travel, ACID

-- ============================================================
-- CLEANUP
-- ============================================================
-- DROP TABLE IF EXISTS local_incidents_jan;
-- DROP VIEW IF EXISTS local_agency_ref;

SELECT 'Iceberg/Delta template loaded — configure S3 paths and credentials' AS note;