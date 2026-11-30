# SynthGIS — Library Evaluation & Integration Recommendations

> **Source:** Milan Janosov's LinkedIn post: "23 Python packages for geospatial data science" (Nov 2026)
> **Goal:** Evaluate each library for relevance to SynthGIS synthetic city generation and recommend integrations.

---

## Current SynthGIS Dependency Stack

### Core Dependencies (pyproject.toml)
| Package | Version | Status |
|---------|---------|--------|
| `geopandas` | ≥1.0 | ✅ Core |
| `shapely` | ≥2.0 | ✅ Core |
| `networkx` | ≥3.2 | ✅ Core |
| `momepy` | ≥0.11 | ✅ Core |
| `pyproj` | ≥3.6 | ✅ Core |
| `pyogrio` | ≥0.8 | ✅ Core |
| `numpy` | ≥1.26 | ✅ Core |
| `pysgn` | ≥0.2 | ✅ Core |
| `pydantic` | ≥2.0 | ✅ Core |
| `pydantic-yaml` | ≥0.1 | ✅ Core |
| `typer` | ≥0.9 | ✅ Core |
| `sqlalchemy` | ≥2.0 | ✅ Core |
| `geoalchemy2` | ≥0.14 | ✅ Core |
| `pyyaml` | ≥6.0 | ✅ Core |
| `rich` | ≥13.0 | ✅ Core |

### Optional Dependencies
| Package | Purpose | Status |
|---------|---------|--------|
| `fastapi`, `uvicorn`, `lxml` | REST APIs (routing, LoST) | ✅ Services |
| `osmnx` | Reference morphology stats | ✅ Dev |
| `pandana`, `igraph` | Faster routing backends | ✅ Dev |
| `matplotlib`, `contextily` | Visualization/basemaps | ✅ Dev |
| `pytest`, `ruff`, `mypy` | Testing/linting | ✅ Dev |

---

## LinkedIn Post: 23 Libraries Evaluation

### ✅ Already in SynthGIS (Direct or Transitive)

| Library | In SynthGIS? | Notes |
|---------|--------------|-------|
| **pandas** | ✅ (via geopandas) | Tabular data backbone |
| **shapely** | ✅ Core | Geometry operations |
| **geopandas** | ✅ Core | Spatial DataFrames |
| **numpy** | ✅ Core | Seeded RNG, arrays |
| **networkx** | ✅ Core | Graph topology, routing |
| **pyproj** | ✅ Core | CRS handling |
| **osmnx** | ✅ Dev extra | Morphology reference (not generation) |
| **libpysal** | ✅ (via momepy) | Spatial weights, autocorrelation |
| **scipy** | ✅ (transitive) | Scientific computing |
| **matplotlib** | ✅ Dev extra | Visualization |

---

### 🔴 High Priority — Missing but Highly Relevant

| Library | Category | Why SynthGIS Needs It | Integration Point |
|---------|----------|----------------------|-------------------|
| **rasterio** | Raster I/O | Read/write elevation models (DEM), land cover, satellite imagery for terrain-constrained generation; write synthetic rasters (population density, travel-time surfaces) | `hydrology.py`, `streets/generator.py` (terrain constraints), `export/geopackage.py` (raster bands in GPKG) |
| **rasterstats** | Raster analysis | Zonal statistics: mean elevation per parcel, slope stats for street grading, land cover proportions per zone | `parcels/zoning.py`, `buildings/footprints.py`, `validation/topology.py` |
| **h3** | Spatial indexing | Uber's hexagonal hierarchy — perfect for: spatial partitioning of large towns, efficient spatial joins, isochrone aggregation, multi-resolution indexing for regional assembly | `routing.py` (isochrones), `operational.py` (response zones), `expansion` (M16+), `assemble-region` (M17+) |
| **xarray** | N-D arrays | Climate data (temperature, precipitation time series), multi-band rasters, spatiotemporal data cubes for synthetic environment simulation | Future: temporal simulation, climate-informed zoning |
| **rioxarray** | Raster + xarray bridge | Seamless rasterio↔xarray workflow; lazy loading of large rasters; CRS-aware operations | Bridge for rasterio + xarray integration above |
| **h5netcdf** | NetCDF/HDF5 | Weather/climate model outputs (WRF, ERA5), large spatiotemporal datasets for calibration | Calibration from real climate data |
| **geopy** | Geocoding | Validate synthetic addresses against real geocoders; reverse-geocode for QA; nominatim/Photon integration for reference data | `validation/schema.py`, CLI `validate` command, notebooks |
| **cartopy** | Cartographic viz | Publication-quality maps with projections, coastlines, Natural Earth data; better than matplotlib+contextily for projected CRS | `docs/`, notebooks, CLI `export-map` command |
| **esda** | Exploratory Spatial Data Analysis | Moran's I, Geary's C, LISA, Getis-Ord — validate synthetic morphology matches real spatial autocorrelation patterns | `validation/topology.py`, calibration notebooks |
| **spreg** | Spatial regression | Model relationships: parcel size ~ street access + zone + elevation; calibrate generation parameters from real data | Calibration pipeline, parameter estimation |
| **statsmodels** | Statistical modeling | Advanced regression, time series, hypothesis testing for synthetic data validation | Calibration, synthetic population validation |
| **xgboost** | Gradient boosting | ML-based calibration: predict generation parameters from target morphology metrics; feature importance for parameter sensitivity | Inverse problem: calibrate SynthGIS params from real city stats |

---

### 🟡 Medium Priority — Niche but Valuable

| Library | Category | Potential Use |
|---------|----------|---------------|
| **scikit-learn** | ML (transitive) | Already available via osmnx/momepy deps; clustering for urban typologies, classification for land use |

---

## Detailed Integration Recommendations

### 1. Raster Support Stack (rasterio + rasterstats + rioxarray)

**Why:** SynthGIS currently generates vector-only output. Real cities are shaped by terrain, hydrology, and land cover. Adding raster support enables:

- **Terrain-constrained street generation** — streets follow contours, avoid steep slopes
- **Hydrology from DEM** — derive streams/watersheds from elevation (replaces procedural hydrology)
- **Realistic zoning** — slope/aspect/elevation drive land use suitability
- **3D building extrusion** — ground elevation from DEM + building height = true 3D
- **Synthetic raster outputs** — population density, travel-time, service coverage surfaces

**Implementation:**
```python
# New module: src/synthgis/terrain.py
import rasterio
from rasterio.warp import reproject, Resampling
import rasterstats
import rioxarray as rxr

class TerrainModel:
    def __init__(self, dem_path: str, target_crs: str):
        self.dem = rxr.open_rasterio(dem_path).rio.reproject(target_crs)
    
    def slope_aspect(self) -> tuple[xr.DataArray, xr.DataArray]:
        # Compute slope/aspect from DEM
        pass
    
    def zonal_stats(self, zones: gpd.GeoDataFrame, stats: list[str]) -> gpd.GeoDataFrame:
        # rasterstats.zonal_stats for each zone/parcel
        pass
    
    def constrain_streets(self, streets: gpd.GeoDataFrame, max_grade: float) -> gpd.GeoDataFrame:
        # Snap/adjust street grades to terrain
        pass
```

**Add to pyproject.toml:**
```toml
dependencies = [
    # ... existing ...
    "rasterio>=1.3",
    "rasterstats>=0.19",
    "rioxarray>=0.15",
    "xarray>=2024.0",
    "h5netcdf>=1.3",  # for NetCDF climate data
]
```

---

### 2. H3 Spatial Indexing

**Why:** H3's hexagonal hierarchy is ideal for:
- **Multi-resolution spatial partitioning** — town → neighborhood → block → parcel
- **Efficient isochrones** — aggregate routing results to hex rings
- **Regional assembly** — harmonize multiple towns at common resolution
- **Spatial joins** — faster than STRtree for large datasets
- **SynthCCD integration** — dispatch zones as H3 cells

**Implementation:**
```python
# New module: src/synthgis/h3_index.py
import h3
import geopandas as gpd
from shapely.geometry import Polygon

class H3Indexer:
    def __init__(self, resolution: int = 9):  # ~174m edge length
        self.resolution = resolution
    
    def polyfill(self, geometry: Polygon) -> list[str]:
        return h3.polyfill(geojson, self.resolution)
    
    def to_geodataframe(self, hex_ids: list[str]) -> gpd.GeoDataFrame:
        polys = [Polygon(h3.h3_to_geo_boundary(h)) for h in hex_ids]
        return gpd.GeoDataFrame({"h3_index": hex_ids, "geometry": polys}, crs="EPSG:4326")
    
    def isochrone_to_h3(self, origins: list[Point], max_time: float, graph: nx.Graph) -> gpd.GeoDataFrame:
        # Compute network isochrone, aggregate to H3
        pass
    
    def zones_to_h3(self, zones: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
        # Convert service zones to H3 for SynthCCD dispatch
        pass
```

**Add to pyproject.toml:**
```toml
dependencies = [
    # ... existing ...
    "h3>=4.1",
]
```

---

### 3. Spatial Statistics Validation (esda + libpysal + spreg)

**Why:** SynthGIS needs to *prove* its synthetic cities are morphologically realistic. ESDA provides:

- **Global autocorrelation** (Moran's I) — street length, parcel size, building area
- **Local autocorrelation** (LISA) — hotspots/coldspots of density
- **Spatial regression** (spreg) — calibrate generation parameters from real data

**Implementation:**
```python
# Enhanced: src/synthgis/validation/morphology.py
import libpysal as lps
import esda
import spreg

class MorphologyValidator:
    def __init__(self, gdf: gpd.GeoDataFrame, variable: str):
        self.gdf = gdf
        self.variable = variable
        self.weights = lps.weights.Queen.from_dataframe(gdf)
    
    def global_moran(self) -> dict:
        mi = esda.moran.Moran(self.gdf[self.variable], self.weights)
        return {"I": mi.I, "p_value": mi.p_sim, "z_score": mi.z_sim}
    
    def local_lisa(self) -> gpd.GeoDataFrame:
        lisa = esda.moran.Moran_Local(self.gdf[self.variable], self.weights)
        self.gdf["lisa_quadrant"] = lisa.q
        self.gdf["lisa_p"] = lisa.p_sim
        return self.gdf
    
    def calibrate_params(self, target_stats: dict) -> dict:
        # Use spreg to estimate generation params from target morphology
        pass
```

---

### 4. ML-Based Calibration (xgboost + statsmodels + scikit-learn)

**Why:** The "inverse problem" — given target morphology metrics (from real cities via OSMnx/momepy), find SynthGIS generation parameters that produce matching output.

**Implementation:**
```python
# New: scripts/calibrate.py or src/synthgis/calibration/
import xgboost as xgb
import statsmodels.api as sm
from sklearn.model_selection import train_test_split

class ParameterCalibrator:
    """Learn mapping: morphology_metrics → generation_parameters"""
    
    def __init__(self):
        self.model = xgb.XGBRegressor()
    
    def generate_training_data(self, param_ranges: dict, n_samples: int = 1000):
        # Latin hypercube sampling of parameter space
        # Run SynthGIS for each sample
        # Compute morphology metrics (momepy)
        pass
    
    def train(self, X: np.ndarray, y: np.ndarray):
        self.model.fit(X, y)
    
    def predict_params(self, target_metrics: dict) -> dict:
        # Inverse prediction
        pass
```

---

### 5. Cartopy for Publication-Quality Maps

**Why:** Current visualization uses matplotlib+contextily. Cartopy adds:
- Proper projection handling (critical for State Plane/UTM)
- Natural Earth vector data (coastlines, boundaries, rivers)
- Cartographic styling (graticules, scale bars, north arrows)

**Implementation:**
```python
# New: src/synthgis/viz/mapping.py
import cartopy.crs as ccrs
import cartopy.feature as cfeature
import matplotlib.pyplot as plt

def plot_town(town_gpkg: str, output_png: str, crs: ccrs.Projection):
    fig = plt.figure(figsize=(12, 10))
    ax = fig.add_subplot(1, 1, 1, projection=crs)
    
    # Read layers
    rcl = gpd.read_file(town_gpkg, layer="RoadCenterLine")
    ssap = gpd.read_file(town_gpkg, layer="SiteStructureAddressPoint")
    
    # Plot with proper projection
    rcl.to_crs(crs.proj4_init).plot(ax=ax, column="RoadClass", linewidth=0.5)
    ssap.to_crs(crs.proj4_init).plot(ax=ax, markersize=1, alpha=0.6)
    
    # Cartographic elements
    ax.add_feature(cfeature.BORDERS, linestyle=':')
    ax.add_feature(cfeature.STATES, linestyle='--')
    ax.gridlines(draw_labels=True)
    
    plt.savefig(output_png, dpi=300, bbox_inches='tight')
```

---

## Updated Dependency Matrix

### Core Dependencies (Required)
```toml
dependencies = [
    "geopandas>=1.0",
    "shapely>=2.0",
    "networkx>=3.2",
    "momepy>=0.11",
    "pyproj>=3.6",
    "pyogrio>=0.8",
    "numpy>=1.26",
    "pysgn>=0.2",
    "pydantic>=2.0",
    "pydantic-yaml>=0.1",
    "typer>=0.9",
    "sqlalchemy>=2.0",
    "geoalchemy2>=0.14",
    "pyyaml>=6.0",
    "rich>=13.0",
    # NEW: Raster stack
    "rasterio>=1.3",
    "rasterstats>=0.19",
    "rioxarray>=0.15",
    "xarray>=2024.0",
    "h5netcdf>=1.3",
    # NEW: H3 spatial indexing
    "h3>=4.1",
    # NEW: Spatial statistics
    "libpysal>=4.9",  # already transitive via momepy, make explicit
    "esda>=2.7",
    "spreg>=1.2",
    # NEW: ML calibration
    "xgboost>=2.1",
    "statsmodels>=0.14",
    "scikit-learn>=1.5",  # make explicit
    # NEW: Geocoding
    "geopy>=2.4",
    # NEW: Cartographic viz
    "cartopy>=0.23",
]
```

### Dev/Optional Dependencies
```toml
[project.optional-dependencies]
dev = [
    "pytest>=8.0",
    "pytest-cov>=4.0",
    "ruff>=0.3",
    "mypy>=1.8",
    "jupyter>=1.0",
    "matplotlib>=3.8",
    "contextily>=1.6",
    "osmnx>=2.0",
    "pandana>=0.3",
    "igraph>=0.11",
    # NEW: Calibration notebooks
    "seaborn>=0.13",
    "plotly>=5.20",
]
services = ["fastapi>=0.110", "uvicorn>=0.29", "lxml>=4.9"]
postgis = ["psycopg2-binary>=2.9"]
calibration = ["xgboost>=2.1", "statsmodels>=0.14", "scikit-learn>=1.5", "seaborn>=0.13"]
raster = ["rasterio>=1.3", "rasterstats>=0.19", "rioxarray>=0.15", "xarray>=2024.0", "h5netcdf>=1.3"]
```

---

## Architecture Updates

### New Modules to Add

```
src/synthgis/
├── terrain.py           # DEM handling, slope/aspect, terrain constraints
├── h3_index.py          # H3 spatial indexing, isochrones, zones
├── calibration/         # ML-based parameter calibration
│   ├── __init__.py
│   ├── sampler.py       # Latin hypercube parameter sampling
│   ├── metrics.py       # Morphology metric computation (momepy)
│   ├── trainer.py       # XGBoost/statsmodels training
│   └── inverse.py       # Inverse prediction: target metrics → params
├── validation/
│   ├── morphology.py    # ESDA validation (Moran's I, LISA)
│   └── raster.py        # Raster-based validation (elevation consistency)
├── viz/
│   ├── __init__.py
│   └── mapping.py       # Cartopy-based map production
└── geocoding.py         # Geopy integration for address validation
```

### Updated Generation Pipeline

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. SEED & CONFIG (+ optional DEM input)                         │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│ 2. TERRAIN & HYDROLOGY (NEW)                                    │
│    - Load/derive DEM (rasterio/rioxarray)                       │
│    - Compute slope, aspect, flow accumulation                   │
│    - Derive stream network from DEM (replaces procedural)       │
│    - Watershed boundaries for zoning                            │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│ 3. BOUNDARIES (terrain-informed)                                │
│    - Provisioning follows watershed/ridge lines                 │
│    - PSAP/ESB aligned to terrain features                       │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│ 4. STREET NETWORK (terrain-constrained)                         │
│    - Arterials follow ridges/valleys, avoid steep slopes        │
│    - Grade constraints from DEM (max_grade config)              │
│    - Bridges at stream crossings (from derived hydrology)       │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│ 5. BLOCKS & PARCELS (H3-indexed)                                │
│    - H3 partitioning for multi-resolution operations            │
│    - Slope/aspect zoning suitability (rasterstats)              │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│ 6. BUILDINGS & ADDRESS POINTS (elevation-aware)                 │
│    - Ground elevation from DEM + building height = true Z       │
│    - 3D footprints with correct base elevation                  │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│ 7. OPERATIONAL LAYERS (H3 zones for SynthCCD)                   │
│    - Response zones as H3 cells                                 │
│    - Travel-time isochrones → H3 aggregation                    │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│ 8. VALIDATION (ESDA + Raster)                                   │
│    - Morphology: Moran's I, LISA vs. real city benchmarks       │
│    - Terrain consistency: building elevation ≈ DEM + height     │
│    - Spatial regression: validate param→morphology relationships│
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│ 9. EXPORT (GeoPackage + optional rasters)                       │
│    - Vector layers (NENA)                                       │
│    - Raster bands: DEM, slope, population density, travel time │
│    - H3 index tables for SynthCCD                               │
└─────────────────────────────────────────────────────────────────┘
```

---

## CLI Enhancements

```bash
# New commands
synthgis generate --config config/town_spec.yaml --output out.gpkg --dem input/dem.tif
synthgis validate out.gpkg --esda --raster-check
synthgis calibrate --target-city "Boston, MA" --n-samples 500 --output calibration_model.pkl
synthgis export-map out.gpkg --output map.png --projection "EPSG:2263" --style cartographic
synthgis h3-export out.gpkg --resolution 9 --output out_h3.gpkg
```

---

## Priority Phasing

### Phase 1: Foundation (Immediate)
- [ ] Add `rasterio`, `rasterstats`, `rioxarray`, `xarray`, `h5netcdf` to deps
- [ ] Add `h3` to deps
- [ ] Create `terrain.py` module with DEM loading, slope/aspect
- [ ] Create `h3_index.py` module with basic polyfill/geodataframe conversion
- [ ] Update street generator to accept optional terrain constraints

### Phase 2: Validation & Visualization (Short-term)
- [ ] Add `esda`, `spreg`, `libpysal` (explicit), `geopy`, `cartopy`
- [ ] Create `validation/morphology.py` with Moran's I, LISA
- [ ] Create `viz/mapping.py` with Cartopy cartographic output
- [ ] Add `--esda` flag to `validate` command

### Phase 3: Calibration Pipeline (Medium-term)
- [ ] Add `xgboost`, `statsmodels`, `scikit-learn` (explicit)
- [ ] Build `calibration/` package with sampler, metrics, trainer, inverse
- [ ] Create `scripts/calibrate.py` for automated parameter tuning
- [ ] Notebook: `notebooks/04_calibrate_from_osm.ipynb`

### Phase 4: Advanced Integration (Long-term)
- [ ] H3-based regional assembly (M17)
- [ ] H3-based isochrones for SynthCCD dispatch
- [ ] Raster bands in GeoPackage export (population, travel-time surfaces)
- [ ] Full DEM-derived hydrology replacing procedural streams

---

## Migration Notes

### Breaking Changes
- `town_spec.yaml` gains optional `dem_path` and `terrain_constraints` sections
- GeoPackage output may include raster bands (requires GDAL 3.5+ for reading)
- H3 resolution becomes a config parameter for operational layers

### Backward Compatibility
- All new features are optional (guarded by config flags)
- Existing `town_spec.yaml` works without modification
- Pure vector output still supported (no DEM required)

---

## References

- **H3:** https://h3geo.org/ | `pip install h3`
- **rasterio:** https://rasterio.readthedocs.io/ | `pip install rasterio`
- **rasterstats:** https://github.com/perrygeo/python-raster-stats | `pip install rasterstats`
- **rioxarray:** https://corteva.github.io/rioxarray/ | `pip install rioxarray`
- **xarray:** https://docs.xarray.dev/ | `pip install xarray`
- **ESDA:** https://pysal.org/esda/ | `pip install esda`
- **spreg:** https://pysal.org/spreg/ | `pip install spreg`
- **Cartopy:** https://scitools.org.uk/cartopy/ | `pip install cartopy`
- **XGBoost:** https://xgboost.readthedocs.io/ | `pip install xgboost`
- **Geopy:** https://geopy.readthedocs.io/ | `pip install geopy`