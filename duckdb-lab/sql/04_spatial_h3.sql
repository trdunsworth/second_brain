-- 04_spatial_h3.sql — Geospatial analytics with Spatial + H3
-- Requires: spatial (core, experimental), h3 (community, Linux only)
-- Run after: 03_vss_embeddings.sql
-- Promoted from: duckdb_20_advanced.md §8.2
-- Note: H3 extension not available on macOS (osx_amd64) - skip on this platform

-- Load extensions (spatial is core, h3 is community)
INSTALL spatial; LOAD spatial;

-- Try to load h3 (will fail on macOS, that's OK)
-- INSTALL h3 FROM community; LOAD h3;

-- ============================================================
-- 1. INCIDENT POINTS FROM LAT/LON
-- ============================================================

-- The ev view from 00_preamble.sql doesn't have lat/lon by default
-- This is a template - add lat/lon columns to your source data first
-- ALTER TABLE ev ADD COLUMN lat DOUBLE;
-- ALTER TABLE ev ADD COLUMN lon DOUBLE;
-- UPDATE ev SET lat = ..., lon = ... FROM geocoding_source WHERE ...;

-- Create geospatial view (template - requires lat/lon in ev)
-- CREATE OR REPLACE VIEW incidents_geo AS
-- SELECT
--     incident_id,
--     call_start_time,
--     agency,
--     priority,
--     ST_Point(lon, lat) AS geom,
--     -- H3 hexagonal indexes (resolution 9 ≈ 174m, resolution 8 ≈ 462m)
--     h3_latlng_to_cell(lat, lon, 9) AS h3_9,
--     h3_latlng_to_cell(lat, lon, 8) AS h3_8,
--     h3_latlng_to_cell(lat, lon, 7) AS h3_7
-- FROM ev
-- WHERE lat IS NOT NULL AND lon IS NOT NULL;

-- ============================================================
-- 2. HOTSPOT ANALYSIS (H3 Hexagonal Binning) - Template
-- ============================================================

-- Calls per H3 cell (resolution 9) - requires h3 extension
-- CREATE OR REPLACE VIEW hotspots_h3_9 AS
-- SELECT
--     h3_9,
--     COUNT(*) AS call_count,
--     h3_cell_to_boundary(h3_9) AS polygon_wkt,
--     h3_cell_to_boundary_wkb(h3_9) AS polygon_wkb
-- FROM incidents_geo
-- GROUP BY 1
-- ORDER BY 2 DESC;

-- Top 50 hotspots
-- SELECT * FROM hotspots_h3_9 LIMIT 50;

-- Aggregated by resolution 8 (larger hexagons, smoother)
-- CREATE OR REPLACE VIEW hotspots_h3_8 AS
-- SELECT
--     h3_8,
--     COUNT(*) AS call_count,
--     h3_cell_to_boundary(h3_8) AS polygon_wkt
-- FROM incidents_geo
-- GROUP BY 1
-- ORDER BY 2 DESC;

-- ============================================================
-- 3. SPATIAL ONLY (No H3) - Works on all platforms
-- ============================================================

-- Basic spatial functions work with just the spatial extension
-- Example: distance calculations, bounding boxes, WKT/WKB

-- Create geometry column from existing lat/lon (when available)
-- ALTER TABLE ev ADD COLUMN geom GEOMETRY;
-- UPDATE ev SET geom = ST_Point(lon, lat) WHERE lat IS NOT NULL AND lon IS NOT NULL;

-- Bounding box of all incidents
-- SELECT ST_Extent(geom) FROM ev WHERE geom IS NOT NULL;

-- Distance between two points (in degrees, convert to meters)
-- SELECT ST_Distance(ST_Point(-77.0, 38.0), ST_Point(-77.1, 38.1)) * 111000 AS distance_meters;

-- Buffer around a point (approximate meters at mid-latitudes)
-- SELECT ST_Buffer(ST_Point(-77.0, 38.0), 0.01) AS buffer_1km;

-- ============================================================
-- 4. STATION COVERAGE (Spatial only)
-- ============================================================

-- Fire/EMS station locations
CREATE TABLE IF NOT EXISTS stations (
    station_id INTEGER PRIMARY KEY,
    name VARCHAR,
    lat DOUBLE,
    lon DOUBLE,
    station_type VARCHAR  -- 'fire', 'ems', 'police'
);

-- Insert your stations (example)
-- INSERT INTO stations VALUES (1, 'Station 1', 38.123, -77.456, 'fire');

-- Station coverage using spatial buffer (approximate)
-- CREATE OR REPLACE VIEW station_coverage AS
-- SELECT
--     s.station_id,
--     s.name,
--     ST_Buffer(ST_Point(s.lon, s.lat), 0.05) AS coverage_area  -- ~5km
-- FROM stations s;

-- Incidents within coverage
-- SELECT i.incident_id, s.name AS nearest_station
-- FROM ev i
-- JOIN station_coverage s ON ST_Contains(s.coverage_area, i.geom)
-- WHERE i.geom IS NOT NULL;

-- Incidents outside coverage (gap analysis)
-- SELECT i.incident_id
-- FROM ev i
-- WHERE i.geom IS NOT NULL
--   AND NOT EXISTS (
--     SELECT 1 FROM station_coverage s
--     WHERE ST_Contains(s.coverage_area, i.geom)
--   );

-- ============================================================
-- 5. SPATIAL JOINS (Polygon containment)
-- ============================================================

-- Assume you have boundary polygons (neighborhoods, districts)
-- CREATE TABLE boundaries (name VARCHAR, geom GEOMETRY);
-- INSERT INTO boundaries VALUES ('Downtown', ST_GeomFromText('POLYGON((...))'));

-- Incidents per boundary
-- SELECT b.name, COUNT(i.incident_id) AS calls
-- FROM boundaries b
-- JOIN ev i ON ST_Contains(b.geom, i.geom)
-- WHERE i.geom IS NOT NULL
-- GROUP BY 1;

-- ============================================================
-- 6. EXPORT FOR VISUALIZATION
-- ============================================================

-- Export as GeoJSON (requires spatial extension)
-- COPY (
--     SELECT incident_id, geom
--     FROM ev
--     WHERE geom IS NOT NULL
-- ) TO 'data/incidents.geojson' (FORMAT geojson);

-- Export as Parquet for downstream
-- COPY (SELECT * FROM ev WHERE geom IS NOT NULL) TO 'data/incidents_geo.parquet' (FORMAT parquet);

-- ============================================================
-- CLEANUP
-- ============================================================
-- DROP VIEW IF EXISTS incidents_geo, hotspots_h3_9, hotspots_h3_8, station_coverage;
-- DROP TABLE IF EXISTS stations, boundaries;

SELECT 'Spatial template loaded — add lat/lon to ev and install h3 on Linux for hex binning' AS note;