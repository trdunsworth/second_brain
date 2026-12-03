-- 02_triggers.sql — Triggers for audit, incremental MVs, quality gates
-- Requires: core DuckDB 2.0+ (no extension load needed)
-- Run after: 01_variant_views.sql
-- Promoted from: duckdb_20_advanced.md §3
-- Note: DuckDB 2.0 trigger syntax - no BEGIN/END, use single statement or compound

-- ============================================================
-- 1. AUDIT TABLE PATTERN
-- ============================================================

-- Base table (example: hourly call volumes) with constraint
CREATE TABLE IF NOT EXISTS hourly_calls_audit_target (
    hour TIMESTAMP,
    agency VARCHAR,
    calls INTEGER CHECK (calls >= 0 AND calls <= 10000),
    updated_at TIMESTAMP DEFAULT now()
);

-- Audit log
CREATE TABLE IF NOT EXISTS hourly_calls_audit (
    hour TIMESTAMP,
    agency VARCHAR,
    old_calls INTEGER,
    new_calls INTEGER,
    changed_at TIMESTAMP DEFAULT now(),
    changed_by VARCHAR DEFAULT current_user()
);

-- Trigger: record changes (AFTER UPDATE, FOR EACH STATEMENT)
CREATE TRIGGER IF NOT EXISTS trg_hourly_calls_audit
    AFTER UPDATE ON hourly_calls_audit_target
    REFERENCING OLD TABLE AS o NEW TABLE AS n
    FOR EACH STATEMENT
    INSERT INTO hourly_calls_audit
    SELECT n.hour, n.agency, o.calls, n.calls, now(), current_user()
    FROM o JOIN n ON o.hour = n.hour AND o.agency = n.agency;

-- ============================================================
-- 2. INCREMENTAL MATERIALIZED VIEW (Daily Rollup)
-- ============================================================

-- Materialized daily rollup table with unique constraint
CREATE TABLE IF NOT EXISTS daily_calls_mv (
    day DATE,
    agency VARCHAR,
    calls INTEGER,
    PRIMARY KEY (day, agency)
);

-- Initial load
INSERT INTO daily_calls_mv
SELECT DATE_TRUNC('day', hour)::DATE AS day, agency, SUM(calls) AS calls
FROM hourly_calls_audit_target
GROUP BY 1, 2
ON CONFLICT (day, agency) DO UPDATE SET calls = EXCLUDED.calls;

-- Trigger: keep daily rollup in sync (AFTER INSERT, FOR EACH STATEMENT)
CREATE TRIGGER IF NOT EXISTS trg_daily_calls_mv
    AFTER INSERT ON hourly_calls_audit_target
    REFERENCING NEW TABLE AS n
    FOR EACH STATEMENT
    INSERT INTO daily_calls_mv
    SELECT
        DATE_TRUNC('day', hour)::DATE AS day,
        agency,
        SUM(calls)
    FROM n
    GROUP BY 1, 2
    ON CONFLICT (day, agency) DO UPDATE SET
        calls = daily_calls_mv.calls + EXCLUDED.calls;

-- ============================================================
-- 3. DATA QUALITY GATE (Check Constraint)
-- ============================================================

-- The CHECK constraint is defined in the CREATE TABLE above:
-- calls INTEGER CHECK (calls >= 0 AND calls <= 10000)
-- This is the recommended approach for simple validation in DuckDB.

-- For complex validation, use a trigger with a function:
-- CREATE FUNCTION validate_calls() RETURNS TRIGGER AS $$
--     BEGIN
--         IF NEW.calls < 0 OR NEW.calls > 10000 THEN
--             RAISE EXCEPTION 'Call volume out of valid range (0-10000)';
--         END IF;
--         RETURN NEW;
--     END;
-- $$ LANGUAGE plpgsql;
-- 
-- CREATE TRIGGER trg_validate_hourly_calls
--     BEFORE INSERT ON hourly_calls_audit_target
--     FOR EACH ROW EXECUTE FUNCTION validate_calls();

-- ============================================================
-- 4. SCHEMA EVOLUTION TRIGGER (Auto-populate derived column)
-- ============================================================

-- Example: auto-populate derived column on insert
-- ALTER TABLE hourly_calls_audit_target ADD COLUMN calls_per_minute DOUBLE;
-- CREATE TRIGGER trg_calls_per_minute
--     BEFORE INSERT ON hourly_calls_audit_target
--     FOR EACH ROW EXECUTE FUNCTION ...

-- ============================================================
-- CLEANUP (for testing)
-- ============================================================
-- DROP TRIGGER IF EXISTS trg_hourly_calls_audit;
-- DROP TRIGGER IF EXISTS trg_daily_calls_mv;
-- DROP TABLE IF EXISTS hourly_calls_audit;
-- DROP TABLE IF EXISTS daily_calls_mv;
-- DROP TABLE IF EXISTS hourly_calls_audit_target;

SELECT 'Triggers template loaded — adapt table names for your schema' AS note;