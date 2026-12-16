# TODO.md — Next Steps for Building & Improving SynthGIS

**Purpose:** This roadmap recommends the next steps for developing SynthGIS (https://github.com/trdunsworth/SynthGIS_test), informed by the GIS tutorial in this folder. It bridges what the tutorial teaches (GIS basics → QGIS → public safety → NENA standards → advanced applications → workflows) with concrete SynthGIS capabilities to build, improve, and integrate.

**Audience:** SynthGIS maintainer/contributors, GIS analysts learning SynthGIS, public-safety agencies adopting synthetic NG9-1-1 data.

**Guiding principle:** Every new capability should (a) be demonstrable in QGIS, (b) support NENA-STA-006.3 alignment, and (c) remain explicitly synthetic (`DataSource=SYNTHETIC`, `Disclaimer=NOT FOR OPERATIONAL USE`).

---

## Phase 0 — Foundation (complete in SynthGIS today)

These are already implemented. Use them as the baseline for everything below:

- Deterministic, seed-locked town generation (NumPy PCG64, per-module substreams)
- NENA-STA-006.3-oriented layers: RoadCenterLine, SiteStructureAddressPoint, Psap/Fire/Police/Ems Polygons, ProvisioningPolygon
- Operational layers: stations, zones, run cards, schools, hospitals
- CLDXF-US address structure and NENA NGUIDs
- Single-file GeoPackage output + `metadata` layer (seed, spec, counts)
- PostGIS authoring/validation pipeline with automated NENA QC checks
- Routing graph (NetworkX) + FastAPI routing + LoST (RFC 5222) services
- Interactive TUI (`tui.py`) wrapping every CLI command
- 3D buildings scaffold (`--3d`, `Building3D`)
- Offline topology/schema validation + ESDA morphology
- Documentation: User Guide, Realism Guide, Architecture Design, NENA reference, QGIS Training Guide

---

## Phase 1 — Tie SynthGIS directly to the GIS tutorial (highest priority)

Make SynthGIS the practice-data engine for every section of this tutorial.

| Tutorial section | SynthGIS capability to build | Why |
|------------------|------------------------------|-----|
| **01 — GIS Basics** | Add a `--teach-crs` mode that generates a tiny town with a known CRS and prints a CRS cheat-sheet (projected vs. geographic, units, EPSG codes) | Learners can see CRS effects immediately in QGIS |
| **02 — QGIS Fundamentals** | Ship a default QGIS project file (`.qgs/.qgz`) styled for NENA (roads by `RoadClass`, addresses by `PlaceType`, boundaries labeled) alongside each generated town | Learners open QGIS and see a publication-ready map instantly |
| **03 — Data Management** | Add a `synthgis export-qfield` command that packages a town + forms/value-maps for QField mobile collection | Demonstrates field data collection on synthetic addresses |
| **04 — Analysis** | Add a `synthgis analyze-coverage` CLI that computes drive-time service areas from all stations and writes coverage-gap polygons to the GeoPackage | Directly supports Section 4 response-time analysis |
| **05 — Public Safety** | Add a `synthgis simulate-incidents N` command that generates N synthetic incidents at address points with timestamps, priorities, and nearest-station assignment | Supports Section 5 incident mapping and dispatch |
| **06 — NENA Standards** | Add a `synthgis nena-compliance-report` that outputs an Excel/HTML scorecard mapping each SynthGIS layer to NENA-STA-006.3 required/strongly-recommended/recommended layers and fields | Turns Section 6 checklist into an automated report |
| **07 — Advanced** | Add PyQGIS plugin scaffold (`synthgis-qgis-plugin`) that loads SynthGIS towns directly from the QGIS Plugin Manager | Brings SynthGIS into QGIS as a native plugin |
| **08 — Workflows** | Add curated workflow recipes (pre-plan, evacuation, hot-spot) as Python scripts that consume SynthGIS output | Learners copy-paste working public-safety workflows |

**Phase 1 success metric:** A new user can run `synthgis generate`, open the result in QGIS, and complete every exercise in Sections 1–8 without finding or cleaning real data.

---

## Phase 2 — Improve NENA standards alignment (Section 6 focus)

Deepen SynthGIS's fidelity to NENA-STA-006.3 so its output is a stronger reference implementation.

- [ ] **Full CLDXF-US field coverage:** Ensure every CLDXF-US PIDF-LO element has a corresponding SynthGIS field (street pre/post modifier, directional, type, separator; house number suffix; building/floor/unit/room/seat; place type; placement method).
- [ ] **NGUID domain registry:** Allow operators to register synthetic NGUID domains (e.g., `synthetown.example.org`) and validate uniqueness across layers.
- [ ] **Temporal validity:** Add `Effective`/`Expire` fields to all layers and support versioned snapshots (a town at time T).
- [ ] **MSAG/ALI sync simulation:** Add a `synthgis msag-sync` mode that compares generated street names/address ranges against a synthetic MSAG and reports mismatches (Section 6.8).
- [ ] **Boundary topology hardening:** Guarantee zero gaps/overlaps within ProvisioningPolygon and service boundaries; guarantee centerlines split cleanly at boundary intersections.
- [ ] **Address-range parity consistency:** Enforce even/odd parity on both sides of every centerline segment; detect and report range overlaps.
- [ ] **QC SQL expansion:** Expand `synthgis/validation/qc_sql.py` to cover all checks in NENA_NG911_GIS_Standards_Reference.md (Section 5 of this tutorial's resources).

**Phase 2 success metric:** `synthgis validate` produces a pass/fail scorecard where every NENA-STA-006.3 Required layer and field is checked automatically.

---

## Phase 3 — Expand analysis and public-safety capabilities (Sections 4–5 focus)

Add capabilities that public-safety analysts need, usable from QGIS and the CLI.

- [ ] **Coverage-gap analysis:** `synthgis analyze-coverage` — drive-time isochrones (4/6/8 min) from all stations; identify address points outside target response times; output gap polygons.
- [ ] **Hot-spot analysis:** `synthgis hotspots` — kernel density / Getis-Ord G* on synthetic incidents; output hot-spot rasters for QGIS.
- [ ] **Pre-plan data model:** Add `PrePlanPolygon` + `HydrantPoint` + `HazmatPoint` layers with attachment fields (photo/floor-plan paths) for Section 5.7 pre-incident planning.
- [ ] **Evacuation modeling:** `synthgis evacuate` — hazard polygon input → evacuation-zone buffer → shelter siting outside hazard → route mapping.
- [ ] **Multi-agency mutual aid:** `synthgis mutual-aid` — overlay neighboring towns' PSAP/ESN boundaries; identify gaps and overlaps at jurisdictional seams.
- [ ] **Unit status / AVL simulation:** Add synthetic unit locations with timestamps; support `synthgis simulate-avl` for real-time dashboard mockups.

**Phase 3 success metric:** A public-safety analyst can run one SynthGIS command and get coverage gaps, hot spots, and pre-plan-ready data loaded in QGIS.

---

## Phase 4 — Advanced applications (Section 7 focus)

Production-grade automation, publishing, and mobile integration.

- [ ] **QGIS plugin:** `synthgis-qgis-plugin` — "Add SynthGIS Town" button in QGIS; opens generation dialog; loads styled layers; runs validation from within QGIS.
- [ ] **PyQGIS automation scripts:** Ship standalone scripts in `scripts/` for batch validation, batch styling, and atlas generation (one map per response zone — Section 2.8).
- [ ] **Web publishing:** `synthgis publish-web` — export a town to a lightweight web map (GeoJSON + Leaflet or QGIS Server project) for sharing with non-GIS staff.
- [ ] **QField / Mergin Maps integration:** `synthgis export-qfield` — package layers with value-mapped forms (`ESN` dropdowns, `RoadClass` domains) for field verification of synthetic addresses.
- [ ] **Real-time data mock:** `synthgis serve-incidents` — a mock CAD feed that streams synthetic incidents to the routing/LoST services for live dashboard testing.
- [ ] **Headless CI validation:** GitHub Action that generates a town, runs validation, and fails on NENA QC errors (regression testing for SynthGIS itself).

**Phase 4 success metric:** SynthGIS can be driven entirely from QGIS (plugin + PyQGIS) and its output can be published to the web or synced to QField.

---

## Phase 5 — 3D, terrain, and regional scale (Sections 7 & 9 focus)

- [ ] **Complete 3D buildings:** Finish gabled/hipped roof geometry, CityJSON export, DEM-derived base elevation (Section 9.8).
- [ ] **Terrain/DEM integration:** `terrain.py` module — load DEM (rasterio/rioxarray), constrain street grades (`max_grade_pct`), derive hydrology from DEM instead of procedural streams, terrain-informed zoning suitability (Section 6 of existing SynthGIS TODO).
- [ ] **H3 spatial indexing:** Partition towns into H3 cells for response zones, isochrone aggregation, and regional assembly (Section 7 of existing SynthGIS TODO).
- [ ] **Regional assembly:** `synthgis assemble-region` — merge multiple towns with connector infrastructure (highways, rail); harmonize PSAP/mutual-aid boundaries across towns.
- [ ] **Growth simulation:** Cellular automata / agent-based growth; time-travel queries (town at version T); scenario branching (what-if analysis).
- [ ] **ML calibration:** `synthgis calibrate` — sample real-city morphology (OSMnx + momepy), fit an inverse model (XGBoost) from target metrics → generation parameters.

**Phase 5 success metric:** SynthGIS can model a multi-jurisdiction region with terrain, 3D buildings, H3-indexed response zones, and calibrated realism.

---

## Phase 6 — Documentation, testing, and community (all sections)

- [ ] **Notebooks:** `notebooks/01_explore_morphology.ipynb`, `02_design_town.ipynb`, `03_validate_output.ipynb`, `04_calibrate_from_osm.ipynb`, `05_qgis_workflows.ipynb` — one per tutorial section.
- [ ] **CI/CD:** GitHub Actions workflow that installs SynthGIS, generates a town, runs QGIS-compatible validation, and reports NENA compliance.
- [ ] **Pre-commit hooks:** ruff lint/format, mypy type-check on `src/`.
- [ ] **PyPI publish:** Optional — publish SynthGIS to PyPI for `pip install synthgis`.
- [ ] **Dockerfile:** Reproducible containerized runs (`docker run synthgis generate ...`).
- [ ] **Contributing guide:** `CONTRIBUTING.md` with the extension patterns from `EXTENDING.md` (adding NENA layers, custom streets, parcels, validation, exports).
- [ ] **Worked examples:** A "SynthGIS for a county 9-1-1 office" case study walking through data generation → QGIS mapping → NENA validation → dispatch simulation.

---

## How to use this TODO

1. **Pick a phase.** Phase 1 is recommended for first-time contributors; it ties SynthGIS directly to the tutorial.
2. **Pick a task.** Each checkbox is a discrete, testable improvement.
3. **Build it in QGIS.** Every new SynthGIS output should open cleanly in QGIS and be stylable per Sections 2–5.
4. **Validate against NENA.** Use Section 6 and the existing `NENA_NG911_GIS_Standards_Reference.md` as the acceptance criteria.
5. **Mark complete.** Update this file when a task is done; add new tasks as they arise.

---

## Cross-reference: SynthGIS repo TODO

The SynthGIS repository itself (`https://github.com/trdunsworth/SynthGIS_test`) maintains its own `TODO.md` with milestones M1–M22 (persistence, expansion, regional assembly, raster/terrain, H3, ESDA/ML, cartography/geocoding, SynthCCD integration). This GIS-tutorial TODO complements that one by prioritizing work through the lens of teaching and public-safety GIS workflows. Where they overlap, prefer the more specific, QGIS-demo-able formulation here.

---

*Generated for the GIS for Public Safety tutorial (QGIS + NENA + SynthGIS). Update as SynthGIS evolves.*