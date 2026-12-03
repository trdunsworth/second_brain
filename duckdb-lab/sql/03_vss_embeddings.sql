-- 03_vss_embeddings.sql — Vector Similarity Search with HNSW
-- Requires: vss extension (core, experimental)
-- Run after: 02_triggers.sql
-- Promoted from: duckdb_20_advanced.md §8.1

-- Load VSS extension
INSTALL vss; LOAD vss;

-- ============================================================
-- 1. EMBEDDING TABLE SETUP
-- ============================================================

-- Table for incident embeddings (384-dim for all-MiniLM-L6-v2)
-- Use fixed-size ARRAY for HNSW indexing
CREATE TABLE IF NOT EXISTS incident_embeddings (
    incident_id INTEGER PRIMARY KEY,
    embedding FLOAT[384],           -- Fixed-size array required for HNSW
    text_content VARCHAR,           -- Original text for reference
    metadata VARIANT,               -- Additional fields (agency, priority, etc.)
    created_at TIMESTAMP DEFAULT now()
);

-- ============================================================
-- 2. HNSW INDEX CREATION
-- ============================================================

-- Cosine similarity index (recommended for text embeddings)
-- ef_construction: higher = better recall, slower build (default 128)
-- m: max connections per node, higher = better recall, more memory (default 16)
CREATE INDEX IF NOT EXISTS idx_incident_embeddings_hnsw_cosine
    ON incident_embeddings USING HNSW (embedding)
    WITH (metric = 'cosine', ef_construction = 128, m = 16);

-- L2 (Euclidean) distance index (alternative)
-- CREATE INDEX idx_incident_embeddings_hnsw_l2
--     ON incident_embeddings USING HNSW (embedding)
--     WITH (metric = 'l2sq', ef_construction = 128, m = 16);

-- ============================================================
-- 3. SIMILARITY SEARCH QUERIES
-- ============================================================

-- Find similar incidents to a query vector
-- Parameter: $query_vec FLOAT[384]
-- Returns: top 10 most similar by cosine distance
-- SELECT
--     incident_id,
--     text_content,
--     metadata,
--     array_cosine_distance(embedding, $query_vec) AS distance
-- FROM incident_embeddings
-- ORDER BY distance
-- LIMIT 10;

-- Same with L2 distance
-- SELECT
--     incident_id,
--     array_distance(embedding, $query_vec) AS l2_distance
-- FROM incident_embeddings
-- ORDER BY l2_distance
-- LIMIT 10;

-- ============================================================
-- 4. FUZZY JOIN (Brute-force, no index)
-- ============================================================

-- Join needle vectors against haystack
-- Useful for batch similarity without index
-- SELECT * FROM vss_join(
--     needle_table,      -- table with search_vec FLOAT[384]
--     haystack_table,    -- table with embedding FLOAT[384]
--     'search_vec',      -- column in needle
--     'embedding',       -- column in haystack
--     5,                 -- top-k per needle
--     'cosine'           -- metric: 'cosine', 'l2sq', 'ip'
-- ) res;

-- ============================================================
-- 5. MIN_BY WITH HNSW (Fast 1-shot NN)
-- ============================================================

-- Find single nearest neighbor using index
-- SELECT min_by(incident_id, array_cosine_distance(embedding, $query_vec), 1)
-- FROM incident_embeddings;

-- ============================================================
-- 6. PRACTICAL: POPULATE FROM EXISTING DATA
-- ============================================================

-- Example: generate embeddings in Python, bulk insert
-- INSERT INTO incident_embeddings (incident_id, embedding, text_content, metadata)
-- SELECT
--     incident_id,
--     $embedding_array::FLOAT[384],  -- from sentence-transformers
--     call_disposition || ' ' || COALESCE(narrative, ''),
--     {'agency': agency, 'priority': priority, 'shift': shift_label}::VARIANT
-- FROM ev
-- WHERE incident_id IN (...);  -- batch

-- ============================================================
-- 7. INDEX MAINTENANCE NOTES
-- ============================================================

-- HNSW indexes are in-memory only by default
-- For persistence across restarts:
-- SET hnsw_enable_experimental_persistence = true;
-- (Requires DuckDB 2.0.1+; index saved with CHECKPOINT)

-- Index size does NOT count toward memory_limit
-- Monitor with: FROM duckdb_indexes();

-- Rebuild index after bulk loads:
-- DROP INDEX idx_incident_embeddings_hnsw_cosine;
-- CREATE INDEX ... (same as above);

-- ============================================================
-- CLEANUP
-- ============================================================
-- DROP INDEX IF EXISTS idx_incident_embeddings_hnsw_cosine;
-- DROP TABLE IF EXISTS incident_embeddings;

SELECT 'VSS embeddings template loaded — requires sentence-transformers embeddings' AS note;