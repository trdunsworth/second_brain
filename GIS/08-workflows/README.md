# Section 8 — Practical Workflows & Case Studies

**Goal:** End-to-end, step-by-step public-safety workflows using QGIS and NENA-aligned data.

---

## Workflow 1 — Build a 9-1-1 address point layer

**Objective:** Create and maintain address points ready for NG9-1-1 geocoding.

1. Create a GeoPackage layer `address_points` (point geometry, your state CRS).
2. Add NENA-aligned fields: `ADDR_NUM`, `STREET_NAME`, `CITY`, `STATE`, `ZIPCODE`, `ESN`, `PSAP`, `SOURCE`, `DATE_UPDATED`.
3. Digitize points at structure locations from aerial imagery or field GPS. Enable snapping.
4. Use Field Calculator to build `FULL_ADDR`.
5. Run Check Validity and confirm every point falls inside an ESN and PSAP polygon (Select by location).
6. Reconcile against MSAG: street names and address ranges must match.
7. Assign steward; set monthly update cycle.

## Workflow 2 — Build road centerlines for geocoding

**Objective:** Create a road network that supports address geocoding and routing.

1. Create `road_centerlines` (linestring).
2. Add fields: `STREET_NAME`, `L_FROM_ADDR`, `L_TO_ADDR`, `R_FROM_ADDR`, `R_TO_ADDR`, `L_ESN`, `R_ESN`, `ONE_WAY`, `SPEED_LIMIT`.
3. Digitize centerlines down the middle of roads; node at all intersections.
4. Assign address ranges by side (odd/even parity), continuous from from-node to to-node.
5. Validate topology: no duplicate nodes, no gaps at intersections, address ranges don't overlap.
6. Use for geocoding addresses that don't yet have points, and as input to network analysis.

## Workflow 3 — Response-time / coverage analysis

**Objective:** Find coverage gaps around fire/EMS stations.

1. Prepare a routable road network with speed attributes.
2. Use Network Analysis > Service Area (isochrones) from each station: 4, 6, and 8 minutes.
3. Overlay incident points from the last 12 months.
4. Select incidents outside the 6-minute service area.
5. Map gaps; consider station relocation, added units, or adjusted run cards.
6. Produce a coverage map for command staff.

## Workflow 4 — Incident hot-spot map

**Objective:** Show where incidents concentrate for prevention planning.

1. Load incident points (CAD export, last 12 months).
2. Filter to a type (e.g., structure fires) using Select by Expression.
3. Run Heatmap (Kernel Density Estimation) with an appropriate radius.
4. Style the raster with a diverging color ramp.
5. Overlay station locations and boundaries for context.
6. Export a print layout: "Structure Fire Hot Spots — Past 12 Months."

## Workflow 5 — NG9-1-1 data validation (QA/QC)

**Objective:** Verify data meets NENA standards before production use.

1. Check required fields are populated (no nulls in `ADDR_NUM`, `STREET_NAME`, `ESN`, `PSAP`).
2. Check Validity on all polygon and line layers; fix errors.
3. Topology Checker: gaps/overlaps in PSAP, ESN, fire, EMS boundaries.
4. Select address points outside ESN/PSAP boundaries → fix or investigate.
5. Verify road centerline address ranges are continuous and ordered.
6. Compare GIS street names to MSAG; fix spelling mismatches.
7. Document results; correct errors; re-run validation.

## Workflow 6 — Evacuation zone and shelter map

**Objective:** Prepare an evacuation product for emergency management.

1. Define hazard area (e.g., flood inundation polygon or wildfire perimeter).
2. Create evacuation zone buffer or use predefined zones.
3. Identify shelters outside the hazard area with capacity attributes.
4. Map evacuation routes along major roads away from the hazard.
5. Identify vulnerable facilities inside the hazard zone (schools, nursing homes).
6. Print map books for field crews and a summary map for the EOC.

---

## Case study examples (adapt to your agency)

| Scenario | Data needed | QGIS tools |
|----------|-------------|------------|
| Misrouted 9-1-1 call | Address points, ESN/PSAP boundaries, caller location | Select by location, topology check |
| Fire station coverage | Stations, road network, incidents | Network analysis service areas, heatmap |
| Repeat false alarms | Incident points, addresses | Heatmap, select by expression |
| Hazmat pre-plan | Building footprints, hydrants, contacts | Digitizing, attachments, labeling |
| Multi-agency incident | PSAP/ESN boundaries, mutual-aid zones | Boundary overlays, union/dissolve |
| Storm damage assessment | Pre-storm parcels, post-storm field points | QField collection, attribute forms |

---

## Try it — Exercise 8

Pick one workflow above and run it with your own (or sample) data:

1. Document each step you took (what layer, what tool, what parameters).
2. Save the output to your GeoPackage.
3. Create a print layout summarizing the result.
4. Note any data-quality problems you found (missing addresses, boundary gaps, wrong CRS).

**Reflection:** Which workflow is most urgent for your agency, and what data do you need to start?

---

**You've completed the tutorial.** Refer back to any section as needed, and keep `resources.md` handy for data sources and documentation. Remember: GIS for public safety is only as good as its currency — maintain your data, validate against NENA standards, and coordinate with your 9-1-1 coordinator.
