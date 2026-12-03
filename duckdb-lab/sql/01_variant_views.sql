-- 01_variant_views.sql — VARIANT shredding for semi-structured data
-- Requires: json extension (core, autoloaded)
-- Run after: 00_preamble.sql
-- Promoted from: duckdb_20_advanced.md §2

-- Example: CAD incident JSON payloads with nested structure
-- CREATE TABLE cad_raw (payload VARIANT);
-- COPY cad_raw FROM 's3://bucket/cad/*.jsonl';

-- Flatten to analytical views
-- CREATE OR REPLACE VIEW cad_incidents AS
-- SELECT
--     payload.incident_id::INTEGER AS incident_id,
--     payload.timestamp::TIMESTAMP AS ts,
--     payload.location.lat::DOUBLE AS lat,
--     payload.location.lon::DOUBLE AS lon,
--     payload.unit_ids::INTEGER[] AS unit_ids,
--     payload.dispatch_details::VARIANT AS dispatch,
--     payload.metadata::VARIANT AS meta
-- FROM cad_raw;

-- Query nested fields without full unnesting
-- SELECT
--     COUNT(*) FILTER (WHERE dispatch.priority = 'E') AS emergency_count,
--     AVG((dispatch.queue_seconds)::DOUBLE) AS avg_queue
-- FROM cad_incidents;

-- VARIANT in Parquet (round-trip)
-- COPY (SELECT * FROM cad_incidents) TO 'data/cad.parquet' (FORMAT parquet);
-- CREATE TABLE cad_parquet AS SELECT * FROM read_parquet('data/cad.parquet');

-- Demo: shred the existing ev view if it had JSON columns
-- (Currently ev is flat CSV — this is a template for when you have JSON payloads)

-- Introspection helpers
-- SELECT variant_type(payload), variant_keys(payload) FROM cad_raw LIMIT 5;
-- SELECT payload.user.id, payload.event FROM cad_raw LIMIT 5;

-- Predicate pushdown into VARIANT
-- SELECT * FROM cad_raw WHERE variant_contains(payload, {'user': {'id': 42}}::VARIANT);

-- Note: Uncomment and adapt when you have semi-structured JSON data sources.
-- For now, this file exists to validate the extension load order in run_lab.py.
SELECT 'VARIANT views template loaded — adapt for your JSON sources' AS note;