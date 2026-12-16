# Section 1 — GIS Basics

**Goal:** Understand what GIS is, the difference between vector and raster data, why coordinate reference systems (CRS) matter, and how accuracy and scale affect public-safety mapping.

---

## 1.1 What is GIS?

A **Geographic Information System (GIS)** is a system for creating, managing, analyzing, and mapping all types of data. GIS connects location data (where things are) with attribute data (what things are) so you can answer spatial questions:

- Where did this 9-1-1 call originate?
- Which fire station can reach this address fastest?
- How many structures are within a 1-mile evacuation zone?
- Which census blocks fall inside this police beat?

### GIS components

| Component | What it means |
|-----------|---------------|
| **Hardware** | Computers, GPS receivers, mobile devices, servers |
| **Software** | QGIS (desktop), QField (mobile), databases, web map servers |
| **Data** | Vector layers, rasters, tables, imagery, CAD/9-1-1 extracts |
| **People** | GIS analysts, 9-1-1 coordinators, dispatchers, first responders |
| **Methods** | Workflows, standards (NENA), quality-control procedures |

## 1.2 Vector vs. raster data

Most public-safety GIS work uses **vector** data for addresses, roads, and boundaries, and **raster** data for imagery and elevation.

### Vector data
Vector features are points, lines, or polygons, each with an attribute table.

| Geometry | Public-safety examples |
|----------|------------------------|
| **Point** | Address point, 9-1-1 call location, fire hydrant, AED, cell tower |
| **Line** | Road centerline, highway, rail, river centerline, patrol route |
| **Polygon** | Parcel, building footprint, PSAP boundary, ESN, police beat, fire district, evacuation zone |

Vector advantages: crisp at any scale, stores rich attributes, easy to edit.

### Raster data
Rasters are grids of cells (pixels), each with a value.

| Example | Public-safety use |
|---------|-------------------|
| Aerial/satellite imagery | Situational awareness, damage assessment |
| Elevation (DEM) | Flood modeling, line-of-sight for radio coverage |
| Land cover | Wildland-urban interface analysis |
| Heat/density raster | Incident hot spots |

Raster advantages: good for continuous phenomena; disadvantage: large files and quality degrades when zoomed in too far.

## 1.3 Coordinate Reference Systems (CRS)

A **CRS** tells the software where coordinates are on the earth. Mixing CRSs is the #1 cause of layers not lining up in QGIS.

### Key concepts

- **Datum:** The model of the earth (e.g., NAD83, WGS84).
- **Projection:** Flattening the round earth onto a flat map (distorts area, shape, distance, or direction).
- **Coordinate system:** The grid used to measure positions (e.g., State Plane, UTM, latitude/longitude).

### Common public-safety CRSs (U.S.)

| CRS | EPSG code | Typical use |
|-----|-----------|-------------|
| NAD83 / State Plane (varies by state zone) | Varies by zone | County/city mapping, parcels, addresses |
| NAD83 / UTM zone (e.g., UTM Zone 11N) | 26911 | Regional analysis |
| WGS 84 / lat-long | 4326 | GPS, web maps, data exchange |
| NAD83(2011) / State Plane | Varies | Newer survey-grade data |

**Rule:** Set one project CRS in QGIS and reproject all layers to match it before analysis. For NG9-1-1 data, use the CRS specified by your state 9-1-1 office (often State Plane NAD83).

### Why it matters for 9-1-1

If your address points are in WGS84 (lat-long) and your road centerlines are in State Plane feet, a caller's location will not snap to the correct road segment, and routing will fail. Always verify CRS before geocoding or routing.

## 1.4 Scale and accuracy

- **Scale:** The relationship between map distance and real-world distance (e.g., 1:24,000). Large-scale maps show small areas in detail; small-scale maps show large areas with less detail.
- **Accuracy:** How close a mapped feature is to its true real-world position.
- **Precision:** How finely a coordinate is recorded (number of decimal places).

For NG9-1-1, address points must be accurate enough to route a caller to the correct road segment and PSAP. NENA recommends sub-meter to a few meters accuracy for address points in many implementations — follow your state's requirement.

## 1.5 GIS in public safety

Common public-safety GIS use cases:

- **9-1-1 call routing:** Matching a caller's location to the correct PSAP and ESN.
- **Dispatch:** Showing responders the incident location, nearest units, and hazards.
- **Response analysis:** Measuring drive times and coverage from stations.
- **Incident mapping:** Visualizing crime, fire, or EMS clusters.
- **Pre-incident planning:** Building pre-plans with hydrants, hazards, floor plans, and access points.
- **Evacuation and sheltering:** Modeling evacuation routes and shelter capacity.

---

## Try it — Exercise 1

1. Install QGIS (Long Term Release).
2. Open QGIS and create a new project.
3. Note the project CRS (bottom-right of the screen, or Project > Properties > CRS).
4. Add any sample layer (e.g., a roads shapefile or GeoPackage from your county open-data portal).
5. Observe whether the layer aligns with the project CRS. If QGIS offers to reproject, accept it for this exercise.

**Reflection:** What CRS is your sample data in? Is it the same as your project CRS?

---

**Next:** [Section 2 — QGIS Fundamentals](../02-qgis/README.md)
