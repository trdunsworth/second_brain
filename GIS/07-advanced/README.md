# Section 7 — Advanced Applications

**Goal:** Move beyond desktop QGIS — automate with PyQGIS, extend with plugins, publish maps to the web, work with real-time data, and collect data in the field.

---

## 7.1 PyQGIS — scripting and automation

QGIS has a built-in Python console (Plugins > Python Console) and a full PyQGIS API for automating tasks.

Common uses:
- Batch-load and style dozens of layers.
- Run the same geoprocessing workflow every morning on new CAD data.
- Create custom tools for other staff (non-GIS users).
- Validate NG9-1-1 data programmatically.

**Example (run in the Python Console):**

```python
# Load a GeoPackage layer
layer = QgsVectorLayer("C:/GIS/data/public_safety.gpkg|layername=address_points", "Address Points", "ogr")
QgsProject.instance().addMapLayer(layer)

# Symbolize address points by category (address type)
from qgis.core import QgsCategorizedSymbolRenderer, QgsSymbol, QgsRendererCategory
# ... (renderer setup omitted for brevity)
```

**Tip:** Save scripts in the Processing Toolbox as custom scripts so they appear as regular QGIS tools.

## 7.2 Useful QGIS plugins

Manage plugins via Plugins > Manage and Install Plugins.

| Plugin | What it does | Public-safety use |
|--------|--------------|-------------------|
| **Topology Checker** | Finds gaps, overlaps, duplicate nodes | Boundary QA for NENA compliance |
| **QuickMapServices / OpenLayers** | Adds basemaps (OSM, ESRI, etc.) | Context for incident maps |
| **QuickOSM** | Downloads OpenStreetMap data | Roads, buildings where local data is missing |
| **LTRRtools / Miscellaneous** | Extra analysis tools | Additional geoprocessing |
| **Attachments** | Links photos/documents to features | Pre-plan photos, floor plans |
| **Time Manager** | Animates temporal data | Incident activity over time |
| **Road Graph** | Point-to-point shortest path | Basic response routing |
| **mmqgis** | Attribute/geometry editing helpers | Bulk edits, joins, statistics |

Only install plugins you need — too many can slow QGIS down.

## 7.3 Publishing to the web

QGIS desktop is for authoring. To share maps online:

- **QGIS Server:** Serve QGIS projects as web map services (WMS/WMTS/WFS). Requires server setup.
- **Lizmap Web Client:** Web application built on QGIS Server (editable forms, printing, user roles).
- **QGIS Cloud / Mergin Maps:** Cloud hosting for QGIS projects and data sync (free tiers available).
- **Web publishing from QGIS:** Export layers to GeoJSON and view in simple web viewers.

**Public-safety use:** Publish current incidents, evacuation zones, and unit locations to a secure web map for command staff and field responders.

## 7.4 Real-time data feeds

Public-safety GIS increasingly uses live data:

- **CAD/RMS exports:** New incidents every few minutes.
- **AVL (Automatic Vehicle Location):** Current unit positions.
- **Weather feeds:** NWS warnings, radar, storm tracks.
- **Traffic and road closures:** DOT feeds.
- **Social media / crowdsourced reports:** Verified situational reports.

In QGIS, use the **Time Manager** plugin for temporal layers, or reload layers on a schedule using PyQGIS. For true real-time dashboards, web-publish layers that update from a live database or feature service.

## 7.5 Mobile data collection (QField)

For field verification of address points, hydrants, damage, etc.:

1. Prepare your QGIS project (layers, forms, value maps).
2. Package it for QField (QFieldSync plugin or Mergin Maps).
3. Sync to a tablet/phone.
4. Collect/edit features in the field (GPS capture, photos).
5. Sync changes back to QGIS.

**NG9-1-1 use:** Field crews verify new address points in new subdivisions before they go live in the 9-1-1 database.

## 7.6 Integration with CAD, RMS, and MDT

- **CAD:** Consumes your GIS geocoding and boundary layers.
- **RMS (Records Management System):** Source of incident data to map and analyze.
- **MDT (Mobile Data Terminal):** Displays maps and pre-plans to responders in vehicles.

Keep data formats consistent (GeoPackage or shared database) and synchronize on a defined schedule.

---

## Try it — Exercise 7

1. Install the **Topology Checker** plugin and run it on your boundary layer. Fix any gaps or overlaps.
2. Install **QuickMapServices** and add a basemap for context behind your data.
3. Use the **Python Console** to load a layer and print its feature count:

   ```python
   layer = QgsProject.instance().mapLayersByName("address_points")[0]
   print(layer.featureCount())
   ```
4. Create an attribute form with value maps for `ESN` (a dropdown of valid ESN numbers) to standardize data entry.
5. (Optional) Package a small project for QField and capture one field point.

**Reflection:** Which advanced capability would save your agency the most time right now?

---

**Next:** [Section 8 — Practical Workflows & Case Studies](../08-workflows/README.md)
