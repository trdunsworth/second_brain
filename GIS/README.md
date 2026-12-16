# GIS for Public Safety — A Comprehensive QGIS Tutorial

**Free, open-source GIS training built around QGIS, with a focus on public safety and NENA (National Emergency Number Association) GIS standards for NG9-1-1.**

---

## About this tutorial

This tutorial takes you from GIS fundamentals through advanced public-safety applications. Every lesson uses **QGIS**, the free and open-source desktop GIS, so there is no software cost. The public-safety sections focus on 9-1-1 dispatch, computer-aided dispatch (CAD) support, response analysis, and NG9-1-1 data readiness. A dedicated section covers how to apply **NENA GIS standards** so your data is 9-1-1 ready.

## Who this is for

- 9-1-1 / PSAP staff and GIS coordinators
- Emergency management and first-responder agencies
- City/county GIS analysts supporting public safety
- Students learning GIS with a public-safety focus

No prior GIS experience is required. Work through the sections in order, or jump to the topic you need.

## Learning objectives

By the end of this tutorial you will be able to:

1. Explain what GIS is, the difference between vector and raster data, and why coordinate reference systems matter.
2. Install and navigate QGIS, load data, style and label maps, and compose print layouts.
3. Create, edit, and manage spatial data (address points, road centerlines, boundaries) using GeoPackage.
4. Run common geoprocessing tools (buffer, clip, dissolve, spatial join, selection by location/expression).
5. Apply GIS to public-safety tasks: incident mapping, response-time analysis, hot-spot analysis, pre-planning, and evacuation routing.
6. Build and validate GIS data to NENA NG9-1-1 standards (address points, road centerlines, ESN/PSAP boundaries, provisioning boundaries).
7. Automate tasks with PyQGIS and publish maps to the web.

## Tutorial outline

| Section | Folder | What you'll learn |
|---------|--------|-------------------|
| 1. GIS Basics | `01-basics` | GIS concepts, vector vs. raster, CRS and projections, scale and accuracy |
| 2. QGIS Fundamentals | `02-qgis` | Installing QGIS, interface, projects, layers, symbology, labeling, print layouts |
| 3. Spatial Data Management | `03-data-management` | Formats, digitizing, attributes, field calculator, joins, data validation |
| 4. Geoprocessing & Analysis | `04-analysis` | Buffer, clip, dissolve, spatial join, selection, network/routing basics, heatmaps, models |
| 5. GIS for Public Safety | `05-public-safety` | 9-1-1 and NG9-1-1, CAD integration, incident mapping, response analysis, pre-plans, evacuation |
| 6. NENA GIS Standards | `06-nena-standards` | NG9-1-1 data model, required layers, field domains, validation, MSAG/ALI sync |
| 7. Advanced Applications | `07-advanced` | PyQGIS scripting, plugins, web publishing, real-time data, mobile collection |
| 8. Practical Workflows | `08-workflows` | Step-by-step public-safety workflows and case studies |
| 9. SynthGIS — Synthetic City GIS | `09-synthgis` | Generating NENA-compliant synthetic cities for learning, testing, and NG9-1-1 simulation |
| Reference | `resources.md` | Data sources, documentation, further reading |

---

## About SynthGIS (synthetic data companion)

**SynthGIS** (https://github.com/trdunsworth/SynthGIS_test) is a free, open-source synthetic city generator that creates complete, fictional cities as GeoPackage (`.gpkg`) or PostGIS databases. It is designed to work hand-in-hand with this tutorial:

- It generates **NENA-STA-006.3-oriented layers** (RoadCenterLine, SiteStructureAddressPoint, PsapPolygon, Fire/Police/Ems polygons, stations, zones, run cards, schools) — the same layers you learn about in Sections 5 and 6.
- Output is **seed-locked and deterministic** — identical seed + spec produces identical output, ideal for reproducible training, CI/CD, and offline distribution.
- It includes a **routing graph** (NetworkX), **FastAPI routing + LoST (RFC 5222) services**, **PostGIS QC validation**, **3D buildings**, and an **interactive TUI**.
- Data is explicitly marked **SYNTHETIC — NOT FOR OPERATIONAL 9-1-1 USE**, making it safe for training, exercises, and software testing.

Use SynthGIS to generate practice datasets for the exercises in this tutorial, then open them in QGIS to apply what you learn.

## Prerequisites

- A Windows, macOS, or Linux computer
- About 2–4 GB of free disk space
- An internet connection to download QGIS and sample data
- Administrative rights to install software (or use the portable QGIS version)

## Software

**QGIS** (free, open source): https://qgis.org/en/site/

Download the **Long Term Release (LTR)** — it is the most stable version and is recommended for production public-safety work.

Optional companion tools:
- **QField** — mobile data collection in the field (free)
- **Mergin Maps** — data sync between QGIS and QField (free tier available)

## Data

The `data/` folder is provided for you to add sample layers (address points, road centerlines, boundaries, incident points). Sample public-safety data can be obtained from:

- Your county/city GIS open-data portal
- US Census Bureau (boundaries, roads)
- USGS (elevation, imagery, hydrography)
- NENA (NG9-1-1 GIS data model documentation)

## How to use this tutorial

1. Start with `01-basics/README.md` and work sequentially.
2. Open QGIS alongside each lesson and follow the steps on your own computer.
3. Complete the "Try it" exercises at the end of each section.
4. Use `08-workflows/` for end-to-end public-safety scenarios.
5. Refer to `resources.md` for links and data sources.

## Feedback and contributions

This tutorial is a living document. Suggest improvements, add local workflows, or share sample data by opening an issue or pull request in this repository.

---

**Next:** [Section 1 — GIS Basics](01-basics/README.md)
