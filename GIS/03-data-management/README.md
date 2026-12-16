# Section 3 — Spatial Data Management

**Goal:** Create, edit, and manage spatial data in QGIS. Learn the best formats for public-safety GIS, how to digitize features, manage attributes, and join tables.

---

## 3.1 Choosing a data format

For public-safety and NG9-1-1 work, prefer **GeoPackage (`.gpkg`)** — a single-file, SQLite-based format that stores vector, raster, attributes, and spatial indexes. It is QGIS-native and the primary output format of SynthGIS.

| Format | Pros | Cons |
|--------|------|------|
| **GeoPackage (.gpkg)** | Single file, stores vector + raster + attributes, no 2GB limit, Unicode support, open standard | Less universally legacy-supported than shapefile |
| **Shapefile (.shp)** | Widely supported by old software | 2GB limit, 10-char field name limit, multiple files required, weak Unicode support |
| **GeoJSON (.geojson)** | Web-friendly, text-based | Large files, less efficient editing, not ideal for large production datasets |
| **File Geodatabase (.gdb)** | Enterprise Esri format | Proprietary, harder to use in QGIS |

**Recommendation:** Store master public-safety layers in GeoPackage. Export to shapefile or GeoJSON only when sharing with partners who require it.

## 3.2 Creating a new vector layer

1. Layer > Create Layer > New GeoPackage Layer.
2. Choose the `.gpkg` file and layer name.
3. Set geometry type (Point, LineString, Polygon) and CRS.
4. Add fields (attributes) in the "New Field" section:
   - Name, Type (Text, Whole number, Decimal number, Date), Length.
5. Click OK.

**Example address point fields:**
- `ADDR_NUM` (Whole number)
- `STREET_NAME` (Text, 50)
- `STREET_TYPE` (Text, 10)
- `CITY` (Text, 30)
- `STATE` (Text, 2)
- `ZIPCODE` (Text, 10)
- `FULL_ADDR` (Text, 100)
- `SOURCE` (Text, 30)
- `DATE_UPDATED` (Date)

## 3.3 Editing and digitizing

Toggle editing on a layer: Layer > Toggle Editing (or the pencil icon in the toolbar).

| Tool | Use |
|------|-----|
| Add Feature | Draw a new point/line/polygon |
| Move Feature | Relocate an existing feature |
| Node Tool | Edit individual vertices |
| Delete Selected | Remove selected features |
| Save Layer Edits | Commit your changes |

**Snapping:** Settings > Options > Digitizing > Snapping. Enable snapping so new vertices snap to existing features (critical for road centerlines and shared boundary edges).

**Public-safety tip:** When digitizing address points, place the point at the structure entrance or centroid of the building footprint — not in the middle of the street. NENA guidance prefers structure/rooftop placement where available.

## 3.4 Field Calculator and expressions

Open the attribute table > click **Field Calculator** (abacus icon).

Useful expressions for public safety:

- Combine address fields:
  ```
  "ADDR_NUM" || ' ' || "STREET_NAME" || ' ' || "STREET_TYPE"
  ```
- Calculate line length (in project CRS units):
  ```
  length($geometry)
  ```
- Find centroid of a polygon:
  ```
  centroid($geometry)
  ```
- Conditional label/priority:
  ```
  case when "PRIORITY" = 1 then 'High' else 'Standard' end
  ```

## 3.5 Joins and relates

### Attribute join
Join a table to a layer by a common field (e.g., join incident data to address points by `ADDRESS_ID`).

1. Right-click layer > Properties > Joins.
2. Add a join: choose join layer, join field, and target field.

**Limitation:** Attribute joins are not permanent — export the layer to make the join permanent.

### Spatial join
Transfer attributes from one layer to another based on location (e.g., assign each address point its containing PSAP or ESN).

Vector > Data Management > Join Attributes by Location.

## 3.6 Data validation

Before using public-safety data in production:

- **Check for nulls:** Required fields (address number, street name) must not be empty.
- **Check duplicates:** No duplicate address points for the same structure.
- **Check geometry validity:** Vector > Geoprocessing > Fix Geometries, or check validity with the Check Validity tool.
- **Check topology:** No gaps or overlaps between adjacent boundary polygons (PSAP, ESN, fire/EMS districts).
- **Check coordinate range:** Confirm features fall within your expected county/city extent.

## 3.7 NENA-aligned field naming

When building layers for NG9-1-1, use field names consistent with the NENA NG9-1-1 GIS Data Model (Section 6). This makes validation and data exchange easier. Common conventions:

- Address points: `ADDR_NUM`, `STREET_NAME`, `CITY`, `STATE`, `ZIP`, `ESN`, `PSAP`, `MSAGCOMM`
- Road centerlines: `FROM_NODE`, `TO_NODE`, `L_FROM_ADDR`, `L_TO_ADDR`, `R_FROM_ADDR`, `R_TO_ADDR`, `STREET_NAME`, `ESN_LEFT`, `ESN_RIGHT`
- Boundaries: `PSAP_NAME`, `ESN`, `JURISDICTION`, `AGENCY`

---

## Try it — Exercise 3

1. Create a new GeoPackage and add three layers: address points (point), road centerlines (line), and a PSAP boundary (polygon).
2. Define fields matching the examples above.
3. Toggle editing and digitize 3–5 address points, 2 road centerlines, and 1 boundary polygon. Use snapping.
4. Save edits.
5. Open the attribute table and use Field Calculator to create a `FULL_ADDR` field.
6. Run Check Validity on the polygon layer and fix any invalid geometries.

**Reflection:** Why is snapping important when editing road centerlines and boundaries?

---

**Next:** [Section 4 — Geoprocessing & Analysis](../04-analysis/README.md)
