# Section 2 — QGIS Fundamentals

**Goal:** Install QGIS, navigate the interface, manage projects and layers, style and label maps, and produce print layouts.

---

## 2.1 Installing QGIS

1. Go to https://qgis.org/en/site/ and click **Download**.
2. Choose the **Long Term Release (LTR)** installer for your operating system.
   - LTR = most stable, recommended for public-safety production work.
   - "Latest Release" = newest features, but may change more often.
3. Run the installer and accept the defaults.
4. Launch QGIS.

> **Tip:** If you cannot install software, use the QGIS portable version or ask your IT department about the QGIS MSI for enterprise deployment.

## 2.2 The QGIS interface

When you open QGIS, you'll see these main areas:

| Panel | Purpose |
|-------|---------|
| **Menu bar** | Project, Layer, View, Processing, etc. |
| **Toolbars** | Quick access to common tools |
| **Browser panel** | Browse folders, databases, and data connections |
| **Layers panel** | Lists all layers in the project; controls visibility and order |
| **Main canvas** | Where the map is drawn |
| **Status bar** | Shows coordinates, scale, project CRS |
| **Processing Toolbox** | Geoprocessing and analysis tools (covered in Section 4) |
| **Log Messages panel** | Shows warnings and errors |

### Essential first steps

- **Set the project CRS:** Project > Properties > CRS. Search for your state's CRS (e.g., "NAD83 / State Plane" for your zone) and set it before adding data.
- **Save the project:** Project > Save As. QGIS project files end in `.qgs` or `.qgz` (zipped, includes embedded data).
- **Add data:** Layer > Add Layer > Add Vector Layer, or drag files from your file browser into the canvas.

## 2.3 Projects, layers, and data sources

A QGIS **project** is a map document — it stores layer paths, styles, labels, and layout settings, but not the actual data.

- Keep your project and data together in one folder (e.g., `GIS/`).
- Use **relative paths** when possible (Project > Properties > General > "Save paths" > relative) so the project moves with your data.
- Preferred format: **GeoPackage (`.gpkg`)** — a single file that can hold many vector and raster layers, with full attribute support. Better than shapefiles for public-safety work.

## 2.4 Styling layers (symbology)

Right-click a layer in the Layers panel > **Properties > Symbology**.

Common styles:

| Style | Best for | Example |
|-------|----------|---------|
| **Single symbol** | All features look the same | Fire station points |
| **Categorized** | Different colors by category | ESN, law beat, station assignment |
| **Graduated** | Colors by numeric range | Incident count per zone, response time |
| **Rule-based** | Custom logic (expressions) | High-priority incidents only |
| **Heatmap** | Point density | 9-1-1 call volume hot spots |

**Quick styling tip:** For address points, style by "Address Type" (residential, commercial, government) or by "MSAG community."

## 2.5 Labeling

Right-click a layer > **Properties > Labels**.

- Toggle labeling on with the green abc icon.
- Choose the field to label (e.g., "FullAddress" or "StreetName").
- Set font, size, color, buffer, and placement.
- Use **rule-based labeling** to show labels only at certain scales or for certain features (prevents clutter).

**Public-safety tip:** Label road centerlines with street name and address range; label address points with house number at large scales only.

## 2.6 The attribute table

Right-click a layer > **Open Attribute Table**.

- Each row = one feature; each column = one attribute.
- You can select rows, sort, and filter here.
- Use **Field Calculator** (abacus icon) to create or update fields with expressions.

Example expression: create a `FullAddress` field by combining house number and street:

```
"HOUSE_NUM" || ' ' || "STREET_NAME"
```

## 2.7 Selecting features

Use the **Select Features** toolbar or:

- **Select by expression:** Select features matching a condition (e.g., `"PRIORITY" = 1`).
- **Select by location:** Select features based on spatial relationship (e.g., incidents within 1 mile of a station).
- **Select by value:** Right-click field in attribute table.

Selected features are highlighted and can be exported, styled separately, or used as input to geoprocessing tools.

## 2.8 Print layouts (map composition)

Use print layouts to make map products for printing or PDF sharing:

1. Project > New Print Layout.
2. Add a map item, scale bar, north arrow, legend, title, and text box.
3. Set the map extent and scale.
4. Export as PDF or image.

**Public-safety products:** run maps for dispatch, pre-plan map books, evacuation zone maps, mutual-aid boundary maps.

## 2.9 Saving and exporting

- **Save project:** Project > Save (stores your map setup).
- **Export layer:** Right-click layer > Export > Save Features As… (choose GeoPackage, Shapefile, GeoJSON).
- **Export map:** Print Layout > Export as PDF.

---

## Try it — Exercise 2

1. Open QGIS and set the project CRS to your state/local CRS.
2. Add an address point layer and a road centerline layer.
3. Style address points by category (e.g., residential vs. commercial).
4. Label road centerlines with street name.
5. Open the attribute table of the address layer and use Field Calculator to build a `FullAddress` field.
6. Create a new Print Layout with a title, scale bar, north arrow, and legend. Export to PDF.

**Reflection:** Why is GeoPackage generally preferable to Shapefile for public-safety GIS?

---

**Next:** [Section 3 — Spatial Data Management](../03-data-management/README.md)
