# Geospatial Coherence — Addresses That Match Their Coordinates

> **Version**: 0.1  
> **Status**: Draft  
> **Updated**: 2026-12-26  
> **Folder**: `08_Tools_Platforms/`  
> **Best for**: Generating addresses and lat/lon pairs that actually belong together, plus distance-aware business logic (customers near stores, delivery radius)

---

## 🎯 What It Is

Faker (`Faker.md`) can generate a street address and a latitude/longitude independently — but they won't match. A "Main Street, Osawatomie, KS" address paired with Seattle coordinates is an instant realism break. This note covers snapping coordinates to real OSM addresses (via `OSM_Overpass_Address.md`), computing great-circle distances, and distance-decay business logic.

---

## 📦 Installation

```bash
uv add Faker polars numpy requests
# or
pip install Faker polars numpy requests
```

---

## 🚀 Quick Start — OSM-Sourced Address with Matching Coordinates

Use the Overpass API to fetch a real address *with* its lat/lon, so they're coherent by construction.

```python
import requests
import random
from faker import Faker

OVERPASS_URL = "https://overpass-api.de/api/interpreter"
HEADERS = {"User-Agent": "synthetic-data-playground/1.0 (educational)"}

def random_osm_address(bbox):
    """
    bbox = (south, west, north, east). Returns a dict with matched address + lat/lon,
    or None if no addresses found in the box.
    """
    south, west, north, east = bbox
    query = f"""
    [out:json][timeout:25];
    (
      node["addr:housenumber"]["addr:street"]({south},{west},{north},{east});
      way["addr:housenumber"]["addr:street"]({south},{west},{north},{east});
    );
    out center tags;
    """
    resp = requests.post(OVERPASS_URL, data={"data": query}, headers=HEADERS, timeout=30)
    resp.raise_for_status()
    elements = resp.json().get("elements", [])
    if not elements:
        return None
    el = random.choice(elements)
    tags = el.get("tags", {})
    center = el.get("center", {})
    return {
        "housenumber": tags.get("addr:housenumber", ""),
        "street": tags.get("addr:street", ""),
        "city": tags.get("addr:city") or tags.get("addr:town") or tags.get("addr:village", ""),
        "state": tags.get("addr:state", ""),
        "postcode": tags.get("addr:postcode", ""),
        "country": tags.get("addr:country", "US"),
        "lat": el.get("lat") or center.get("lat"),
        "lon": el.get("lon") or center.get("lon"),
    }

# Osawatomie, KS area
bbox_osawatomie = (38.49, -94.96, 38.51, -94.93)
addr = random_osm_address(bbox_osawatomie)
print(addr)
# {'housenumber': '427', 'street': 'Main Street', 'city': 'Osawatomie',
#  'state': 'KS', 'postcode': '66064', 'lat': 38.4975, 'lon': -94.9441, ...}
```

> Full Overpass details and retry/fallback logic are in `OSM_Overpass_Address.md`.

---

## 🧩 Geospatial Patterns

### 1. Haversine great-circle distance

Compute real-world distance between two lat/lon pairs (useful for delivery radius, store proximity):

```python
from math import radians, sin, cos, sqrt, atan2

def haversine_km(lat1, lon1, lat2, lon2):
    R = 6371.0  # Earth radius in km
    dlat = radians(lat2 - lat1)
    dlon = radians(lon2 - lon1)
    a = sin(dlat / 2) ** 2 + cos(radians(lat1)) * cos(radians(lat2)) * sin(dlon / 2) ** 2
    c = 2 * atan2(sqrt(a), sqrt(1 - a))
    return R * c

# Example: customer to nearest store
customer = (38.4975, -94.9441)   # Osawatomie
store = (39.0997, -94.5786)      # Kansas City
print(f"Distance: {haversine_km(*customer, *store):.1f} km")
```

### 2. Distance-decay customer assignment

Customers are more likely to transact at nearby locations:

```python
import numpy as np

store_locations = [
    ("KC-Downtown", 39.0997, -94.5786),
    ("KC-Plaza", 39.0437, -94.5854),
    ("Topeka", 39.0558, -95.6890),
]

def assign_store(customer_lat, customer_lon, stores, decay_km=50.0):
    distances = np.array([haversine_km(customer_lat, customer_lon, sl[1], sl[2]) for sl in stores])
    weights = np.exp(-distances / decay_km)   # closer = higher weight
    weights = weights / weights.sum()
    return stores[np.random.choice(len(stores), p=weights)][0]

assigned = assign_store(38.4975, -94.9441, store_locations)
print(f"Assigned store: {assigned}")
```

### 3. Urban vs. rural address splits

Cities have apartment numbers; rural areas have PO boxes or route numbers:

```python
is_urban = np.random.random(N) < 0.7
df = pl.DataFrame({
    "is_urban": is_urban,
    "address_line_2": [
        f"Apt {np.random.randint(1, 500)}" if u else None
        for u in is_urban
    ],
})
```

### 4. Bounding-box constrained random points

Generate random lat/lon inside a real city's bounding box (not uniform over the globe):

```python
# Osawatomie bounding box
south, west, north, east = 38.49, -94.96, 38.51, -94.93
lats = np.random.uniform(south, north, N)
lons = np.random.uniform(west, east, N)
```

---

## 📊 Reference: Geospatial Tools

| Task | Tool | Notes |
|------|------|-------|
| Real address + matched coords | Overpass API (`OSM_Overpass_Address.md`) | Best coherence; rate-limited public instance |
| Distance between two points | Haversine formula | Good enough for city-level; use `geopy` for precision |
| Nearest-neighbor assignment | Distance-decay weighting | Exponential decay by km |
| Random point in region | `np.random.uniform` over bbox | Fast, no API needed |
| Urban vs. rural split | Bernoulli on `is_urban` | Drives apartment/PO-box logic |

---

## ⚠️ Gotchas

| Issue | Fix |
|-------|-----|
| Lat/lon doesn't match address | Source both from the same Overpass result; never generate independently |
| Coordinates outside bbox | Clamp with `np.clip` or regenerate |
| Earth curvature ignored at large scale | Haversine is fine < 1,000 km; use `geopy.distance.geodesic` for continental distances |
| Overpass rate limits | Cache results per bounding box; pool addresses in memory (`OSM_Overpass_Address.md`) |
| Address coverage sparse in small towns | Fall back to Faker + manually assigned regional coords (`Faker.md`) |

---

## 🔗 Links

- `OSM_Overpass_Address.md` — full Overpass API address generator with retry/fallback
- `Faker.md` — fallback fake addresses when OSM coverage is sparse
- `NumPy_Random_Generator.md` — distributions for distance decay
- Overpass Turbo (query builder): https://overpass-turbo.eu/

---

## 🧭 Where It Fits in Our Stack

| Dimension | Assessment |
|-----------|------------|
| **Core Tech** | Overpass-sourced address/coord pairs, Haversine distance, distance-decay assignment |
| **Strengths** | Geospatially coherent data; location-aware business logic |
| **Weaknesses** | Depends on OSM coverage; public Overpass is rate-limited |
| **Best For** | Retail, logistics, field services, any domain with physical locations |
| **Our Position** | Tools layer per `08_Tools_Platforms/`; extends `OSM_Overpass_Address.md` |

See `03_Tech_Stack/Stack.md`.
