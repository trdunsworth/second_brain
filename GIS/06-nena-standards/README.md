# Section 6 — NENA GIS Standards

**Goal:** Understand how to apply NENA (National Emergency Number Association) GIS standards so your data is NG9-1-1 ready — the required layers, field structure, validation, and synchronization with MSAG/ALI.

---

## 6.1 What is NENA?

NENA (National Emergency Number Association) is the U.S. organization that develops standards for 9-1-1 and NG9-1-1. For GIS, NENA publishes the **NG9-1-1 GIS Data Model** and related Information Documents that define:

- Which layers are required
- Required attributes and field domains (valid values)
- Topology and quality rules
- How GIS data synchronizes with MSAG and ALI

> **Important:** NENA standards are updated periodically. Download the current NG9-1-1 GIS Data Model from https://www.nena.org/ and confirm requirements with your state 9-1-1 office before putting data into production.

## 6.2 Why NENA standards matter for public safety

In NG9-1-1, **GIS is the authoritative source for location**. When a call comes in:

1. The caller's location (coordinates or civic address) is matched to GIS layers.
2. The GIS determines which PSAP should receive the call.
3. The GIS determines which ESN and response agencies are responsible.
4. The call is routed accordingly.

If GIS data is wrong, outdated, or unvalidated:
- Calls route to the wrong PSAP.
- The wrong fire/EMS/law units are dispatched.
- Response is delayed.

**NENA-compliant GIS data is a public-safety requirement, not a nicety.**

## 6.3 Core NG9-1-1 GIS layers

The NENA NG9-1-1 GIS Data Model defines several required layers. The most commonly maintained are:

| Layer | Geometry | Purpose |
|-------|----------|---------|
| **Site/Structure Address Points** | Point | Authoritative address locations used to geocode callers and validate civic addresses |
| **Road Centerlines** | Line | Street network for geocoding, routing, and address-range interpolation |
| **PSAP Boundaries** | Polygon | Which 9-1-1 answering point takes the call |
| **ESN Boundaries** | Polygon | Emergency Service Number — which law/fire/EMS agencies respond |
| **Law Enforcement Boundaries** | Polygon | Law enforcement response area |
| **Fire Boundaries** | Polygon | Fire district / first-due area |
| **EMS Boundaries** | Polygon | EMS response area |
| **Provisioning Boundaries** | Polygon | The geographic area for which a GIS data steward maintains NG9-1-1 data |
| **Municipal / Place Boundaries** | Polygon | City/town names for MSAG community names |

Additional layers may include: highway exits, mile markers, emergency call boxes, cell sectors, and water/hydrant features.

## 6.4 Address points — what NENA expects

Site/Structure Address Points are the most critical NG9-1-1 layer. NENA-aligned attributes typically include:

| Field | Description |
|-------|-------------|
| `ADDR_NUM` | Street number |
| `STREET_NAME` | Street name |
| `STREET_TYPE` | St, Ave, Blvd, etc. |
| `CITY` / `MSAG_COMMUNITY` | Community name matching MSAG |
| `STATE` | State abbreviation |
| `ZIPCODE` | Postal code |
| `ESN` | Emergency Service Number |
| `PSAP` | PSAP identifier |
| `SOURCE` | Who created/last updated the point |
| `DATE_UPDATED` | Last modification date |
| `ADDRESS_TYPE` | Residential, commercial, government, etc. |

**Placement:** Points should sit at the structure (rooftop or driveway entrance) where possible — not in the middle of the street. Every address in your provisioning boundary should have a point, and points should not duplicate one another.

## 6.5 Road centerlines — what NENA expects

Road centerlines support geocoding (matching an address to a point along a street) and routing.

NENA-aligned attributes typically include:

| Field | Description |
|-------|-------------|
| `STREET_NAME` | Street name |
| `STREET_TYPE` | Type/street suffix |
| `L_FROM_ADDR`, `L_TO_ADDR` | Address range, left side |
| `R_FROM_ADDR`, `R_TO_ADDR` | Address range, right side |
| `L_ESN`, `R_ESN` | ESN for each side (can differ on divided roads) |
| `L_PSAP`, `R_PSAP` | PSAP for each side |
| `FROM_NODE`, `TO_NODE` | Connectivity nodes for routing |
| `ONE_WAY` | Direction of travel |
| `SPEED_LIMIT` | For drive-time analysis |
| `ROAD_CLASS` | Highway, arterial, local, etc. |

**Topology rules:**
- Centerlines must be noded at intersections (no overlapping lines without a shared node).
- Address ranges must be continuous and ordered (from-node to to-node).
- Left/right address parity should match (odd/even on correct sides).

## 6.6 Boundaries — what NENA expects

PSAP, ESN, law, fire, and EMS boundaries must be:

- **Polygon** layers with no gaps or overlaps between adjacent polygons of the same type.
- Complete across your provisioning boundary.
- Attributed with agency identifiers, names, and ESN/PSAP codes.

**Common validation checks:**
- No slivers or overlaps between adjacent ESN polygons.
- Every address point falls inside exactly one ESN polygon and one PSAP polygon.
- Road centerlines do not cross boundary polygons in ways that create ambiguous ESN assignments.

## 6.7 Data validation and quality assurance

NENA-aligned validation checks include:

| Check | What it catches |
|-------|-----------------|
| **Null required fields** | Missing address number, street name, ESN, PSAP |
| **Duplicate addresses** | Two points for the same structure |
| **Invalid geometry** | Self-intersecting polygons, bad line direction |
| **Topology errors** | Gaps/overlaps between boundaries |
| **Address-range continuity** | Gaps or overlaps in road centerline address ranges |
| **Boundary containment** | Address points outside any ESN/PSAP boundary |
| **MSAG agreement** | Street names in GIS match MSAG spellings exactly |

QGIS tools to help:
- **Check Validity** (Vector > Geoprocessing) — invalid geometries.
- **Topology Checker plugin** — gaps, overlaps, duplicate nodes.
- **Field Calculator** — find nulls and duplicates.
- **Select by location** — address points outside boundaries.

## 6.8 MSAG / ALI synchronization

NENA standards describe how GIS data must agree with:

- **MSAG (Master Street Address Guide):** The official list of valid street names, address ranges, and communities for a PSAP.
- **ALI (Automatic Location Information):** The database that maps phone numbers to addresses for legacy 9-1-1.

**Synchronization rule:** If an address exists in MSAG/ALI, it should exist as a GIS address point (with matching spelling and range). If a street name changes in MSAG, update GIS centerlines and address points to match. Mismatches cause misroutes.

Establish a regular reconciliation process (monthly or quarterly) between GIS, MSAG, and ALI.

## 6.9 Stewardship and maintenance

Assign a **GIS data steward** responsible for:

- Weekly/monthly review of new address points and road centerlines (from permits, plats, new developments).
- Immediate updates when annexations or boundary changes occur.
- Running NENA validation checks after every bulk update.
- Documenting changes (who, what, when) in `SOURCE` and `DATE_UPDATED` fields.
- Coordinating with the PSAP, 9-1-1 coordinator, and state GIS office.

## 6.10 NENA compliance checklist

Before marking a dataset NG9-1-1 ready:

- [ ] All required layers present (address points, road centerlines, PSAP, ESN boundaries).
- [ ] Project CRS matches state 9-1-1 requirement.
- [ ] Required fields populated with NENA-aligned names and domains.
- [ ] No gaps or overlaps in boundary polygons.
- [ ] Every address point inside one ESN and one PSAP polygon.
- [ ] Address ranges continuous on road centerlines.
- [ ] Street names match MSAG spellings.
- [ ] Validation errors resolved.
- [ ] Steward assigned and maintenance schedule in place.

### SynthGIS and NENA compliance

SynthGIS generates layers aligned to **NENA-STA-006.3** (Required, Strongly Recommended, Recommended, plus operational extensions). Every feature receives a **NENA NGUID** (`urn:emergency:uid:gid:{domain}:{local-id}`) and the output includes a `metadata` layer recording seed, spec, and counts. SynthGIS also runs offline topology/schema validation and optional PostGIS QC checks (geometry validity, duplicate NGUIDs, address-range direction/parity, boundary gaps/overlaps). Use SynthGIS output as a reference implementation when building your own NENA-compliant layers in QGIS.

> **Reminder:** SynthGIS data is explicitly marked `DataSource=SYNTHETIC` and `Disclaimer=NOT FOR OPERATIONAL USE`. Use it for training, testing, and software development — never for live 9-1-1 operations.

---

## Try it — Exercise 6

1. Open your address point and road centerline layers from earlier sections.
2. Add fields `ESN`, `PSAP`, `SOURCE`, and `DATE_UPDATED` if missing.
3. Run **Check Validity** on your polygon boundary layer and fix errors.
4. Use **Select by location** to find address points outside any ESN/PSAP boundary.
5. Use **Field Calculator** to find records where `ADDR_NUM` or `STREET_NAME` is null.
6. Document your findings in a short QA memo.

**Reflection:** What would happen during a 9-1-1 call if an address point sat outside every ESN boundary?

---

**Next:** [Section 7 — Advanced Applications](../07-advanced/README.md)
