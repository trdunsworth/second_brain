# Section 4 — Geoprocessing & Analysis

**Goal:** Run the core geoprocessing tools public-safety analysts use most: buffer, clip, dissolve, spatial join, selection by location/expression, network routing basics, heatmaps, and models.

Access tools via: **Processing Toolbox** (Processing > Toolbox) or the **Vector** menu.

---

## 4.1 Core vector tools

| Tool | What it does | Public-safety example |
|------|--------------|-----------------------|
| **Buffer** | Creates a zone around features at a set distance | 1-mile response zone around a fire station; 500-ft evacuation radius |
| **Clip** | Cuts one layer to the boundary of another | Limit incidents to your county boundary |
| **Dissolve** | Merges features sharing an attribute | Merge police beats into precincts |
| **Intersect** | Keeps overlapping areas of two layers | Find parcels inside a flood zone |
| **Union** | Combines all features from two layers | Combine fire and EMS districts into one layer |
| **Difference** | Removes overlap of one layer from another | Area inside city but outside fire district |
| **Select by location** | Selects features by spatial relationship | Select all addresses within 1 mile of a station |
| **Select by expression** | Selects by attribute condition | Select all high-priority incidents |
| **Spatial join** | Transfers attributes by location | Assign each address its PSAP/ESN |

### Buffer example (response zone)
1. Processing Toolbox > Vector geometry > Buffer.
2. Input: fire stations layer.
3. Distance: 5280 feet (1 mile) — use your project CRS units.
4. Run. The output polygon shows the theoretical 1-mile driving "as-the-crow-flies" zone.

> **Note:** Buffer distance is a straight-line radius, not drive time. For real response zones, use network analysis (Section 4.5).

## 4.2 Selection examples

Open the attribute table or use the Select toolbar.

**Select by expression** (Select Features by Expression):

- All incidents in the last 30 days:
  ```
  "INCIDENT_DATE" >= now() - interval '30 days'
  ```
- All structure fires:
  ```
  "INCIDENT_TYPE" = 'Structure Fire'
  ```
- Addresses missing a ZIP code:
  ```
  "ZIPCODE" IS NULL OR "ZIPCODE" = ''
  ```

**Select by location** (Select Features by Location):

- Select all addresses within 1 mile of Station 3 (use a 1-mile buffer of the station as the reference layer).

## 4.3 Distance and nearest-neighbor analysis

- **Distance Matrix:** Compute distances from each point in one layer to points in another (e.g., each incident to nearest hospital).
- **Distance to nearest hub:** Find the nearest facility for each point (e.g., nearest fire station to each address).

Vector analysis tools in the Processing Toolbox include "Distance matrix" and "Join attributes by nearest."

## 4.4 Heatmaps and density

Use heatmaps to visualize incident concentration:

1. Processing Toolbox > Raster analysis > Heatmap (Kernel Density Estimation).
2. Input: incident points.
3. Radius: choose based on your analysis area (e.g., 500 meters).
4. Output: a density raster where brighter areas = more incidents.

Use for: crime hot spots, EMS call clusters, repeated false-alarm locations.

## 4.5 Network analysis (routing and drive time)

QGIS includes basic network analysis tools. For production public-safety routing (drive time from station to incident), consider:

- **QGIS Network Analysis tools** (Processing Toolbox > Network analysis): shortest path, service area (isochronoes).
- **Road Graph plugin** (built-in): point-to-point shortest path on a road network.
- **Third-party:** OpenRouteService, Valhalla, or OSMnx for advanced drive-time modeling.

**Requirements:** Road centerlines must be topologically correct (nodes at intersections, correct one-way fields, speed attributes).

**Public-safety use:** Compute actual drive-time service areas from fire/EMS stations to identify coverage gaps.

### SynthGIS routing graph export

SynthGIS generates a routable street network and exports it as a routing-graph pickle (NetworkX `MultiDiGraph` with travel-time weights). Use it directly in QGIS Python console or the FastAPI routing service (`synthgis serve-routing`) instead of rebuilding a graph from centerlines:

```bash
synthgis generate --config my_town.yaml --output town.gpkg --export-graph routing_graph.pkl
synthgis serve-routing town.gpkg --graph-pickle routing_graph.pkl
```

Endpoints include `/route`, `/isochrone`, `/nearest`, and `/stats`. This gives you drive-time isochrones for coverage analysis without writing routing code from scratch.

## 4.6 The Graphical Modeler

Chain tools together into a reusable workflow:

1. Processing > Graphical Modeler.
2. Drag inputs (layers, parameters) and tools onto the canvas.
3. Connect outputs of one tool to the next.
4. Save and run the model whenever you need it.

**Example model:** Buffer stations > Clip to county > Calculate area > Export PDF map.

---

## Try it — Exercise 4

Using your Section 3 data (address points, road centerlines, PSAP boundary):

1. Create a 1-mile buffer around a fire station point.
2. Clip the address point layer to that buffer.
3. Select all addresses within the buffer using Select by Location.
4. Create a heatmap of your incident points (or address points if you don't have incidents).
5. Save the buffered zone and clipped addresses to your GeoPackage.

**Reflection:** When would you use a straight-line buffer versus a drive-time service area for public safety?

---

**Next:** [Section 5 — GIS for Public Safety](../05-public-safety/README.md)
