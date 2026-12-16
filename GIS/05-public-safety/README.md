# Section 5 — GIS for Public Safety

**Goal:** Apply GIS to real public-safety workflows — 9-1-1 and NG9-1-1, CAD integration, incident mapping, response analysis, pre-incident planning, evacuation, and situational awareness.

---

## 5.1 The role of GIS in public safety

GIS supports every phase of emergency management:

| Phase | GIS use |
|-------|---------|
| **Preparedness** | Pre-incident plans, evacuation routes, shelter siting, resource staging |
| **Response** | Incident location, nearest unit, drive-time routing, hazard zones, mutual-aid boundaries |
| **Recovery** | Damage assessment, debris management, re-entry zones |
| **Mitigation** | Hazard analysis (flood, wildfire, seismic), risk mapping, community risk reduction |

GIS answers the questions first responders need in seconds: *Where is the caller? Which unit is closest? What hazards exist at that address? How do we evacuate this area?*

## 5.2 9-1-1 and NG9-1-1 overview

**Legacy 9-1-1:** Voice-centric; location often from phone company ALI (Automatic Location Identification) tables tied to street addresses.

**NG9-1-1 (Next Generation 9-1-1):** IP-based; supports text, photos, video, and data. Location is determined by **GIS** — the caller's coordinates are matched to GIS layers (address points, road centerlines, boundaries) to route the call to the correct PSAP and dispatch the correct responders.

This is why NENA GIS data quality matters: bad GIS data = misrouted calls and delayed response.

## 5.3 Computer-Aided Dispatch (CAD) integration

CAD systems use GIS to:

- Geocode the caller's address or coordinates to a map location.
- Recommend which fire/EMS/law units to dispatch based on proximity and availability.
- Display the incident on a map with response routes.
- Track unit locations (AVL — Automatic Vehicle Location) in real time.

**Typical data flow:**
```
9-1-1 Call / Text → Location (GPS or address) → GIS geocoding → CAD unit recommendation → Dispatch
```

Your QGIS work (clean address points, road centerlines, boundaries) feeds the GIS layer that CAD relies on.

## 5.4 Incident mapping

Map calls for service to see patterns:

1. Load incident points (from CAD/RMS export).
2. Symbolize by incident type (fire, EMS, law, accident).
3. Symbolize by priority or date.
4. Label with incident number or address.
5. Filter by date range using Select by Expression.

**Ask:** Where are incidents clustering? What time of day? Which stations respond most often? Are there repeat locations?

## 5.5 Response-time and coverage analysis

Use network analysis to model how fast units can reach incidents:

1. Build or obtain a routable road network (road centerlines with speed, one-way, and turn restrictions).
2. Create service areas (drive-time polygons) from each station (e.g., 4-minute, 6-minute, 8-minute drive time).
3. Overlay incident points to see which fall outside desired response times.
4. Identify coverage gaps where a new station or adjusted run card could help.

**Caution:** Straight-line buffers are not drive times. Use network analysis for accurate public-safety coverage modeling.

## 5.6 Hot-spot analysis

Identify statistically significant clusters of incidents:

- **Heatmap (kernel density):** Quick visualization of concentration (Section 4.4).
- **Hot-spot tools:** Use statistical methods (e.g., Getis-Ord Gi*) if available via plugins or external tools.

Uses: crime patterns, EMS frequent-callers, fire-prone areas, traffic-accident corridors.

## 5.7 Pre-incident planning

Build pre-plans for high-risk structures (schools, hospitals, hazmat facilities, large assemblies):

- Map the building footprint and address point.
- Attach photos, floor plans, hydrant locations, FDC (fire department connection), shutoffs, hazards, and contact info.
- Link to the incident location so arriving crews see the pre-plan instantly.

In QGIS, use attachments via the **Attachments** plugin or store hyperlinks in an attribute field, then open them from the map.

## 5.8 Evacuation routing and sheltering

1. Define evacuation zones (polygons).
2. Model evacuation routes along major roads away from the hazard.
3. Site shelters outside the hazard zone, with capacity attributes.
4. Map vulnerable populations (schools, nursing homes, mobility-limited residents) near the hazard.
5. Produce evacuation map books for field crews.

## 5.9 Mutual aid and boundaries

Maintain clean boundary layers so neighboring agencies know where their jurisdiction begins and ends:

- **PSAP boundary:** Which 9-1-1 center takes the call.
- **ESN (Emergency Service Number):** Which law/fire/EMS agencies respond.
- **Law beat, fire district, EMS zone:** First-due and second-due areas.
- **Provisioning boundary:** The area for which you maintain NG9-1-1 GIS data.

When boundaries overlap or gap, calls can be misrouted. Keep boundaries topologically clean (no gaps, no overlaps between adjacent polygons of the same type).

## 5.10 Situational awareness dashboards

Combine QGIS with web publishing (Section 7) to share live maps:

- Current incidents (from CAD feed).
- Unit locations (AVL).
- Weather overlays.
- Road closures and hazards.
- Open shelters and evacuation zones.

Maps can be published to a secure web map for dispatch, command staff, and field responders.

### Synthetic incident simulation with SynthGIS

SynthGIS pairs with **SynthCCD** (synthetic computer-aided dispatch) for incident generation and dispatch simulation. Because SynthGIS towns are seed-locked and NENA-aligned, you can:

- Generate address points, service boundaries, stations, zones, and run cards.
- Simulate incidents at address points using the SynthGIS routing graph for travel times.
- Dispatch units from stations based on service-boundary lookup and run-card rules.
- Reproduce the exact same scenario every time (same seed) for training exercises and regression testing.

This lets you build and test dispatch workflows in QGIS without touching real 9-1-1 data.

---

## Try it — Exercise 5

1. Load a set of incident points and your address point layer.
2. Symbolize incidents by type and address points by status.
3. Create a 1-mile buffer around a fire station and select incidents inside it.
4. Run a heatmap on the incident points to find clusters.
5. Make a Print Layout titled "Incident Hot Spots — [Your Agency]" with a legend, scale bar, and date. Export to PDF.

**Reflection:** How would you share this map with dispatchers during an active incident?

---

**Next:** [Section 6 — NENA GIS Standards](../06-nena-standards/README.md)
