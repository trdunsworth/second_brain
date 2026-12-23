# Spatial / Geospatial Databases

> **Audience:** Senior DBA / data architect  
> **Type:** Specialized — spatial / geospatial  
> **Consistency model:** ACID (usually relational underneath)  
> **Status:** The store for geometry/geography data — GIS, routing, proximity search, location-based services. PostGIS on PostgreSQL is the dominant pattern.

---

## 1. What it is

A spatial database extends a relational (or occasionally NoSQL) engine with **spatial data types** (points, lines, polygons, multi-geometries), **spatial indexes** (R-tree, GiST, SP-GiST, BKD), and **spatial functions** (distance, intersection, contains, within, buffering, transformation). It lets you answer "where" questions: find all customers within 5 km, which polygons contain this point, what is the shortest route, which assets are affected by this flood zone.

PostGIS (the spatial extension for PostgreSQL) is the de facto standard; most other spatial capabilities are either built on PostGIS or emulate it.

---

## 2. Core concepts & architecture

| Concept | What it means operationaly |
|---------|-----------------------------|
| **Geometry** | Planar (flat-earth) coordinates; good for local maps, CAD, floor plans |
| **Geography** | Spherical (WGS84 lat/lon) with great-circle math; correct for global distances |
| **SRID** | Spatial Reference System Identifier — defines the coordinate system; mixing SRIDs silently produces wrong results |
| **Spatial index** | R-tree / GiST (PostGIS), SP-GiST, BKD; indexes bounding boxes for fast `&&` (overlap) and distance queries |
| **Spatial functions** | `ST_Distance`, `ST_Contains`, `ST_Intersects`, `ST_Within`, `ST_Buffer`, `ST_Transform`, `ST_DWithin` (distance within) |
| **Well-Known Text / Binary** | WKT (`POINT(0 0)`) and WKB formats for exchanging geometry |
| **Tessellation / tiling** | Dividing space into tiles for indexing and rendering at scale |
| **PostGIS topology** | TopoGeo for shared edges/nodes (parcel fabric, routing networks) |

---

## 3. Strengths

| Strength | Why it matters |
|----------|----------------|
| **Relational + spatial** | ACID, SQL, joins, transactions, and spatial functions in one engine (PostGIS) |
| **Rich spatial function library** | Distance, containment, intersection, buffering, transformation, clustering |
| **Standard types** | OGC-compliant geometry/geography types and SQL/MM spatial SQL |
| **Mature ecosystem** | QGIS, ArcGIS, GeoServer, Mapbox, GDAL, FME all speak PostGIS |
| **Spatial indexes** | R-tree/GiST make proximity queries fast over millions of rows |
| **SRID handling** | Transform between coordinate systems on the fly |

---

## 4. Weaknesses & pitfalls

| Weakness | Operational impact |
|----------|--------------------|
| **SRID mistakes** | Mixing coordinate systems (e.g., Web Mercator vs WGS84) gives wrong distances; always set and check SRID |
| **Spatial index limits** | Great-circle (geography) distance queries are slower than planar (geometry); huge polygons degrade index efficiency |
| **Large geometries** | Massive polygons (e.g., country boundaries) bloat indexes and slow queries; simplify or tile them |
| **Not for high-volume event ingestion** | Not a time-series or wide-column store; don't ingest millions of GPS pings here raw |
| **Operational specialization** | Spatial SQL and tuning are niche skills; smaller DBA pool |
| **Raster support is heavy** | PostGIS raster exists but is operational weight; use tile servers/object storage for imagery |

**Common DBA traps:** forgetting SRID on insert, using `geometry` for global distances (use `geography`), huge unindexed polygons, no spatial index on the query column, storing imagery as raster in the DB, running `ST_Distance` without `ST_DWithin` index support.

---

## 5. Ideal use cases

- **Location-based services:** "find stores within 5 km," geofencing, proximity search
- **GIS & mapping:** parcel data, zoning, environmental layers, asset maps
- **Routing & logistics:** route optimization, fleet tracking, delivery zones, drive-time polygons
- **Telecom / network:** fiber network maps, coverage areas, network impact analysis
- **Real estate:** property search by map bounds, drive-time commute search
- **Environmental / climate:** flood zones, wildfire perimeters, weather polygons, climate grids
- **Urban planning:** land use, zoning, population density by area

---

## 6. When to avoid it

- **High-volume time-stamped GPS ingestion** → Time-Series or Wide-Column (store raw pings), then aggregate into spatial tables
- **No location component at all** → Relational (don't add spatial complexity you don't need)
- **Imagery / raster at scale** → Object storage + tile server; don't store large rasters in the DB
- **Simple "city/country" lookup without geometry** → Relational (string is enough; no spatial needed)

---

## 7. Implementations

### Relational + spatial (the dominant pattern)
| Product | Notes |
|---------|-------|
| **PostgreSQL + PostGIS** | The de facto standard; open-source, mature, rich function set; default recommendation |
| Microsoft SQL Server | Spatial types (geometry/geography) with spatial indexes; good Windows/Azure integration |
| Oracle Spatial | Enterprise spatial; strong in government/GIS; high cost |
| MySQL | Basic spatial types and functions; less mature than PostGIS |
| SQLite + SpatiaLite | Embedded spatial DB; single-file; good for mobile/edge GIS |

### Managed cloud
- **AWS:** Amazon RDS PostgreSQL with PostGIS; Amazon Aurora PostgreSQL with PostGIS
- **Google Cloud:** Cloud SQL PostgreSQL with PostGIS; BigQuery has GIS functions (geography)
- **Microsoft Azure:** Azure Database for PostgreSQL with PostGIS extension
- **CARTO / Felt / Mapbox** — geospatial platforms (SaaS) built on spatial backends

---

## 8. Typical patterns senior DBAs should teach

- **Always declare SRID:** Insert with `ST_SetSRID(ST_MakePoint(lon, lat), 4326)`; enforce SRID via constraints; never mix SRIDs in a query without `ST_Transform`.
- **Use `geography` for global distances:** `geometry` is planar (wrong over long distances); `geography` uses great-circle math for lat/lon.
- **Index proximity queries:** GiST index on the geometry column; `ST_DWithin` can use the index, `ST_Distance` ordering may not.
- **Filter with bounding boxes first:** `&&` (overlaps) operator uses the spatial index; combine with precise `ST_Intersects`/`ST_Contains` for final filter.
- **Simplify large geometries:** `ST_Simplify` / `ST_SnapToGrid` for big polygons; tile large areas for rendering.
- **Separate raw GPS pings from spatial tables:** Ingest pings into a time-series/wide-column store, then aggregate into spatial summaries (last-known position, geofence hits).
- **Don't store imagery in the DB:** Keep rasters in object storage (S3) and serve tiles; store only vector features in PostGIS.
- **Use `ST_DWithin` over `ST_Distance < X`:** `ST_DWithin` leverages the spatial index for "within distance" queries.

---

## 9. Spatial vs alternatives

| Scenario | Spatial DB | Better alternative |
|----------|------------|-------------------|
| Proximity / geofence search | ✅ Best fit | — |
| GIS layers, parcels, zoning | ✅ Best fit | — |
| Raw GPS pings at high volume | ⚠️ Overkill / wrong model | Time-Series / Wide-Column (ingest), then spatial aggregate |
| Imagery / raster at scale | ❌ No | Object storage + tile server |
| No geometry needed | ❌ No | Relational |
| Routing networks (topology) | ✅ PostGIS topology | Specialized routing engines (pgRouting, GraphHopper, OSRM) |

---

## 10. Senior DBA decision checklist — "Choose spatial when…"

- [ ] Queries involve "where," distance, containment, or intersection
- [ ] You need GIS data types and spatial functions in SQL
- [ ] You want ACID + spatial in one engine (PostGIS)
- [ ] Your team can manage SRIDs, spatial indexes, and geometry simplification
- [ ] Volume is feature data (not millions of raw GPS pings per second)

**Recommendation:** PostgreSQL + PostGIS is the default and safest spatial choice — it gives you a full relational system of record plus industry-standard spatial SQL. Use SQL Server Spatial or Oracle Spatial only if you're already standardized on those platforms. For raw high-frequency location pings, ingest into a time-series/wide-column store and aggregate into PostGIS. Never mix SRIDs, and index proximity queries with GiST + `ST_DWithin`.

---

## 11. Resources

- **[PostGIS Documentation](https://postgis.net/docs)** — spatial types, functions, indexing
- **[PostgreSQL Documentation](https://www.postgresql.org/docs)** — underlying relational engine
- **[OGC Simple Features](https://www.ogc.org/standards/sfs)** — spatial SQL standard
- **[GDAL](https://gdal.org)** — geospatial data translation library (essential tooling)
- **[QGIS](https://qgis.org)** — open-source desktop GIS for visualizing PostGIS data
- **Reference sites:** Matillion "Types of Databases with Examples"; InterSystems "11 Types of Databases"; MongoDB "Types of Databases"; Medium "Choosing the Right Database" (Dinesh Arney)

---

## 12. Quick reference card

```
Spatial databases — senior DBA one-liner
----------------------------------------
Model:        Relational tables + geometry/geography types + spatial indexes (R-tree/GiST)
Consistency:  ACID (PostgreSQL underneath)
Scales:       Like PostgreSQL; spatial index bounds proximity queries
Best for:     LBS, geofencing, GIS, routing, environmental layers, real estate
Avoid for:    High-rate GPS ingestion (use TSDB/Wide-column), imagery raster, non-spatial data
Start here:   PostgreSQL + PostGIS (managed RDS/Cloud SQL/Azure)
SRID rule:    Always set SRID; never mix coordinate systems without ST_Transform
Distance rule: geography for global lat/lon; ST_DWithin for indexed proximity queries
```

*Last updated: 2026-12-23 | PostGIS 3 / PostgreSQL 16 context*