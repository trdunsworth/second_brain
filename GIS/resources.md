# Reference & Resources

Useful links, data sources, and further reading for the GIS for Public Safety tutorial.

## QGIS

- **QGIS home & download:** https://qgis.org/en/site/
- **QGIS documentation (user manual):** https://docs.qgis.org/
- **QGIS training manual:** https://docs.qgis.org/latest/en/docs/training_manual/
- **PyQGIS Developer Cookbook:** https://docs.qgis.org/latest/en/docs/pyqgis_developer_cookbook/
- **QGIS plugins repository:** https://plugins.qgis.org/

## NENA — National Emergency Number Association

- **NENA home:** https://www.nena.org/
- **NENA NG9-1-1 GIS Data Model** — the standard data model for NG9-1-1 GIS layers (address points, road centerlines, boundaries). Download from nena.org.
- **NENA Information Documents** on GIS data, validation, and MSAG/ALI synchronization — available through NENA.
- **NENA i3 / NG9-1-1 architecture** — overview of how GIS sits in the ESInet and call routing.

> **Tip:** NENA standards are updated periodically. Always download the current version from nena.org and confirm version numbers with your state 9-1-1 office or GIS coordinator before using data in production.

## Open spatial data sources (U.S.)

| Source | What it has | Link |
|--------|-------------|------|
| U.S. Census Bureau | Boundaries, roads, addresses (TIGER) | https://www.census.gov/ |
| USGS / The National Map | Elevation, imagery, hydrography, boundaries | https://www.usgs.gov/ |
| data.gov | Federal open data catalog | https://www.data.gov/ |
| USGS EarthExplorer | Imagery and elevation downloads | https://earthexplorer.usgs.gov/ |
| State GIS open-data portals | Local parcels, roads, addresses, boundaries | Varies by state |
| OpenStreetMap | Roads, buildings, points of interest | https://www.openstreetmap.org/ |

## Sample data for practice

Add your own layers to `GIS/data/`. Suggested practice layers:

- Address points (site/structure address points)
- Road centerlines with address ranges
- PSAP, ESN, law/fire/EMS boundary polygons
- Incident points (calls for service, fires, EMS runs)
- Fire station / EMS station locations
- Aerial imagery basemap

### SynthGIS — synthetic practice data (recommended)

Instead of collecting real data, generate a complete synthetic city with **SynthGIS** (https://github.com/trdunsworth/SynthGIS_test). It produces a ready-to-load GeoPackage with NENA-aligned layers:

```bash
# Generate a synthetic town (seed-locked, reproducible)
synthgis generate --config config/town_spec.yaml --output GIS/data/synthetic_town.gpkg

# Then open in QGIS
qgis GIS/data/synthetic_town.gpkg
```

Layers include: `RoadCenterLine`, `SiteStructureAddressPoint`, `PsapPolygon`, `Fire/Police/EmsPolygon`, station points, zones, run cards, schools, parcels, and building footprints — plus a `metadata` layer recording the seed and spec. See Section 9 for a full SynthGIS walkthrough.

## Tools referenced in this tutorial

| Tool | Purpose | Link |
|------|---------|------|
| **SynthGIS** | Synthetic NENA-aligned city generator (GeoPackage/PostGIS) | https://github.com/trdunsworth/SynthGIS_test |
| **QField** | Mobile data collection in the field | https://qfield.org/ |
| **Mergin Maps** | Data sync between QGIS and QField | https://merginmaps.com/ |

## Recommended further reading

- *GIS for Public Safety* — ESRI Press (concepts apply to QGIS)
- NENA NG9-1-1 GIS Data Model standard
- USGS National Map standards
- FGDC Content Standard for Digital Geospatial Metadata

## Keeping data current

GIS for public safety is only as good as its currency. Establish a maintenance schedule:

- Address points and road centerlines: review weekly/monthly against new permits and plats.
- Boundaries (PSAP/ESN/fire/EMS): review when annexations or jurisdiction changes occur.
- Incident data: sync daily or in near real-time from CAD/RMS.
- Run NENA validation checks after every bulk update.

---

*This reference page accompanies the GIS for Public Safety tutorial in this folder.*