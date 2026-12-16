# Section 9 — SynthGIS: Synthetic City GIS for Learning & NG9-1-1 Testing

**Goal:** Generate a complete, fictional, NENA-aligned synthetic city with SynthGIS, load it in QGIS, and use it for learning, training, and NG9-1-1 simulation — all without touching real 9-1-1 data.

---

## 9.1 What is SynthGIS?

**SynthGIS** (https://github.com/trdunsworth/SynthGIS_test) is a free, open-source synthetic city generator. It creates a complete fictional town as a **GeoPackage (`.gpkg`)** or **PostGIS** database containing layers aligned to the **NENA-STA-006.3 NG9-1-1 GIS Data Model**.

**Why use it with this tutorial:**

| Tutorial concept | SynthGIS equivalent |
|------------------|---------------------|
| Address points, road centerlines, boundaries (Sections 3, 5, 6) | `SiteStructureAddressPoint`, `RoadCenterLine`, `PsapPolygon`, `Fire/Police/EmsPolygon` |
| NENA field names and NGUIDs (Section 6) | Every feature gets `NGUID = urn:emergency:uid:gid:{domain}:{id}` |
| Geocoding and address ranges (Section 4) | CLDXF-US address ranges on every centerline |
| Drive-time coverage analysis (Section 4) | Exported NetworkX routing graph + `/isochrone` API |
| 9-1-1 call routing (Section 5) | FastAPI routing service + LoST (RFC 5222) service |
| Topology validation (Section 6) | Offline topology/schema checks + PostGIS QC SQL |
| 3D buildings / pre-plans (Section 5) | `--3d` flag produces Z-enabled `Building3D` with height and roof type |
| Mobile data collection (Section 7) | Export to QField-compatible GeoPackage |

**Key properties:**
- **Seed-locked / deterministic:** identical seed + spec → identical output (great for reproducible training and CI/CD).
- **Single-file GeoPackage:** offline, portable, QGIS-native.
- **Synthetic safeguard:** every layer is tagged `DataSource=SYNTHETIC` and `Disclaimer=NOT FOR OPERATIONAL USE`.

> **Important:** SynthGIS data is for learning, testing, and software development only. Never use it for live 9-1-1 operations.

---

## 9.2 Installing SynthGIS

SynthGIS is a Python package installed with **uv** (recommended) or conda.

### With uv (recommended)

```bash
# 1. Install uv (Linux/macOS)
curl -LsSf https://astral.sh/uv/install.sh | sh

# 2. Clone the repo
git clone https://github.com/trdunsworth/SynthGIS_test.git
cd SynthGIS_test

# 3. Create environment and install
uv venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
uv sync --extra dev
uv pip install -e .

# 4. Verify
synthgis --help
synthgis version
python tui.py --check
```

### With conda/mamba

```bash
conda create -n synthgis python=3.11
conda activate synthgis
conda install -c conda-forge geopandas shapely networkx momepy pyproj pyogrio numpy pandas pydantic typer rich sqlalchemy geoalchemy2 libpysal scipy
pip install pysgn
pip install -e .
```

---

## 9.3 Generating your first town

1. Copy the example spec:
   ```bash
   cp config/town_spec.yaml my_town.yaml
   ```

2. Edit `my_town.yaml` — set your CRS, extent, seed, and zoning proportions (they must sum to 1.0). Use a **metre-based CRS** (e.g., your local UTM zone) so `spacing_m` means metres.

3. Generate:
   ```bash
   synthgis generate --config my_town.yaml --output GIS/data/synthetic_town.gpkg
   ```

4. Add 3D buildings and a routing graph (optional but recommended):
   ```bash
   synthgis generate --config my_town.yaml --output GIS/data/synthetic_town.gpkg \
       --3d --export-graph GIS/data/routing_graph.pkl
   ```

5. Validate:
   ```bash
   synthgis validate GIS/data/synthetic_town.gpkg --config my_town.yaml
   ```

Generation prints a per-layer feature-count summary and the master seed used.

---

## 9.4 Loading SynthGIS data in QGIS

Open QGIS and load the GeoPackage:

1. **Layer → Add Layer → Add Vector Layer**
2. Source type: `Directory` (or File)
3. Browse to `GIS/data/synthetic_town.gpkg`
4. Select the layers you want (or load all)

### Load all core layers at once (Python Console)

Open the Python Console (`Ctrl+Alt+P`) and run:

```python
gpkg = "GIS/data/synthetic_town.gpkg"
layers = [
    "RoadCenterLine", "SiteStructureAddressPoint", "PsapPolygon",
    "FirePolygon", "PolicePolygon", "EmsPolygon", "ProvisioningPolygon",
    "FireStationPoint", "PoliceStationPoint", "EmsStationPoint",
    "HospitalPoint", "FireZonePolygon", "PoliceZonePolygon", "EmsZonePolygon",
    "SchoolPolygon", "Parcel", "BuildingFootprint",
]
for name in layers:
    uri = f"{gpkg}|layername={name}"
    layer = QgsVectorLayer(uri, name, "ogr")
    if layer.isValid():
        QgsProject.instance().addMapLayer(layer)
    else:
        print(f"Failed to load {name}")
```

### Styling for NENA visualization

| Layer | Style by field | Suggested classes |
|-------|---------------|-------------------|
| `RoadCenterLine` | `RoadClass` | `I`=thick blue, `US`=thick red, `SH`=medium green, `CO`=orange, `LO`=thin gray, `PV`=dashed gray |
| `SiteStructureAddressPoint` | `PlaceType` | `ST`=red circle, `B`=blue square, `U`=green triangle, `S`=yellow diamond |
| Boundary polygons (`PsapPolygon`, `FirePolygon`, etc.) | `Name` | Transparent fill, 2pt stroke, distinct colors, labeled by `Name` |
| `Building3D` (if --3d) | `height_m` | 3D extrusion by height, in a 3D Map View |

---

## 9.5 SynthGIS layer reference (NENA-aligned)

| Group | Layers | Geometry | Purpose |
|-------|--------|----------|---------|
| **Required (NENA-STA-006.3)** | `RoadCenterLine`, `SiteStructureAddressPoint`, `PsapPolygon`, `FirePolygon`, `PolicePolygon`, `EmsPolygon`, `ProvisioningPolygon` | Line / Point / Polygon | Core NG9-1-1 geocoding, routing, and call-routing layers |
| **Strongly recommended / operational** | `FireStationPoint`, `PoliceStationPoint`, `EmsStationPoint`, `HospitalPoint`, `FireZonePolygon`, `PoliceZonePolygon`, `EmsZonePolygon`, `FireRunCard`, `PoliceRunCard`, `EmsRunCard`, `SchoolPolygon` | Point / Polygon | CAD/dispatch operational layers |
| **Recommended (when generated)** | `RailroadCenterLine`, `HydrologyLine`, `HydrologyPolygon`, `LocationMarkerPoint`, `DistanceMarkerPoint`, `SiteStructureAddressPolygon` | Line / Point / Polygon | Mapping and planning context |
| **Authoring (always)** | `Parcel`, `BuildingFootprint` | Polygon | Feed buildings-3d, DEM, and morphology workflows |
| **3D (`--3d`)** | `Building3D` | Point (Z-enabled) | Building height, roof type, 3D visualization |
| **Always** | `metadata` | Table | Seed, spec facts, feature counts, disclaimer |

Every feature carries a **NENA NGUID** (`urn:emergency:uid:gid:{domain}:{local-id}`) and a `DateUpdate` timestamp.

---

## 9.6 Validating SynthGIS output

SynthGIS runs validation automatically during generation. You can also validate standalone:

```bash
# Offline topology + schema checks
synthgis validate GIS/data/synthetic_town.gpkg --config my_town.yaml

# With PostGIS QC (requires a PostGIS database)
synthgis validate GIS/data/synthetic_town.gpkg \
    --postgis postgresql://user:pass@host/db --qc

# ESDA morphology (spatial statistics)
synthgis validate GIS/data/synthetic_town.gpkg --esda

# Raster/DEM consistency
synthgis validate GIS/data/synthetic_town.gpkg --raster-check --dem dem.tif
```

In QGIS, use **Vector → Topology Checker** to add NENA-style rules:
- No duplicate NGUIDs
- No invalid geometries
- No gaps/overlaps in boundaries
- Address points within provisioning boundary

---

## 9.7 Routing and LoST services

SynthGIS can run two network services:

```bash
# FastAPI routing service (port 8000)
synthgis serve-routing GIS/data/synthetic_town.gpkg \
    --graph-pickle GIS/data/routing_graph.pkl

# LoST location-to-service service (RFC 5222, port 8001)
synthgis serve-lost GIS/data/synthetic_town.gpkg
```

Test from QGIS Python Console or curl:

```bash
curl http://localhost:8000/health
curl -X POST http://localhost:8000/route -H "Content-Type: application/json" \
  -d '{"origin": {"x": 950000, "y": 200000}, "destination": {"x": 1000000, "y": 250000}}'
curl -X POST http://localhost:8000/isochrone -H "Content-Type: application/json" \
  -d '{"origin": {"x": 950000, "y": 200000}, "max_time_seconds": 300}'
```

Use these for drive-time coverage analysis (Section 4) and dispatch simulation (Section 5).

---

## 9.8 3D buildings

Generate Z-enabled buildings for 3D visualization and pre-plan exercises:

```bash
synthgis generate --config my_town.yaml --output GIS/data/synthetic_town.gpkg --3d
```

Or add 3D to an existing town:

```bash
synthgis buildings-3d GIS/data/synthetic_town.gpkg \
    -o GIS/data/synthetic_town_3d.gpkg --dem dem.tif
```

In QGIS, enable 3D View on `Building3D` with extrusion by `height_m`.

---

## 9.9 SynthGIS + SynthCCD (incident simulation)

SynthGIS pairs with **SynthCCD** (synthetic CAD) for end-to-end dispatch simulation:

- SynthGIS loads → address points, stations, zones, run cards, routing graph.
- SynthCCD generates incidents at address points, computes travel times via the routing graph, dispatches units from stations based on service boundaries and run cards.
- Because both are seed-locked, you can replay the exact same incident scenario for training and regression testing.

---

## Try it — Exercise 9

1. Install SynthGIS (uv or conda).
2. Generate a synthetic town with `--3d --export-graph`.
3. Load the GeoPackage in QGIS. Style roads by `RoadClass`, address points by `PlaceType`, and boundaries by `Name`.
4. Run `synthgis validate` and review the topology/schema summary.
5. Start the routing service and request an isochrone from a fire station.
6. Create a QGIS Print Layout titled "Synthetic Town — NG9-1-1 Layers" with all core layers, a legend, scale bar, and north arrow. Export to PDF.
7. (Optional) Load `Building3D` in a 3D Map View and extrude by `height_m`.

**Reflection:** How would you use a seed-locked synthetic town to train new dispatchers without risking real 9-1-1 data?

---

**You've completed the GIS tutorial.** Combine QGIS (the analysis/presentation layer) with SynthGIS (the synthetic data generator) for a complete, free, open-source NG9-1-1 GIS workflow. See `resources.md` for links to SynthGIS documentation (User Guide, Realism Guide, Architecture Design, NENA reference).
