# OpenStreetMap Overpass API — Realistic Random Addresses

> **Version**: 0.1  
> **Status**: Draft  
> **Updated**: 2026-12-26  
> **Service**: OpenStreetMap Overpass API (https://overpass-api.de/)  
> **Package**: `requests` (stdlib alternative: `urllib`)  
> **Best for**: Generating realistic synthetic addresses (street, house number, city, postcode, country) grounded in real OSM data

---

## 🎯 What It Is

The Overpass API is a read-only API for querying OpenStreetMap (OSM) data using **Overpass QL** (a SQL-like query language). Instead of inventing fake street names and house numbers, you can sample real addresses that OSM contributors have mapped — giving you plausible-looking synthetic addresses for test/demo data.

Typical address tags in OSM:
- `addr:housenumber` — "42", "123A", "7b"
- `addr:street` — "Main Street", "Baker St"
- `addr:city` / `addr:town` / `addr:village` — "Springfield"
- `addr:postcode` — "90210", "SW1A 1AA"
- `addr:country` — "US", "GB", "DE"
- `addr:full` — sometimes a pre-formatted full address

---

## ⚠️ Important Caveats Before You Start

1. **Coverage is uneven.** OSM address mapping is dense in some countries (Germany, UK, parts of the US) and sparse or absent in others. A bounding box may return zero addresses.
2. **No personal data guarantee.** OSM addresses are real places, but do **not** assume they are unoccupied or safe to use as PII surrogates. Treat generated output as synthetic/test data only.
3. **API terms.** The public Overpass instance is a free, volunteer-run service. Add a descriptive `User-Agent`, respect rate limits (roughly one request at a time, avoid loops), and consider running your own instance for production loads: https://wiki.openstreetmap.org/wiki/Overpass_API#Policy
4. **No API key required** for the public endpoint, but it is rate-limited.

---

## 📦 Installation

```bash
uv add requests
# or
pip install requests
```

Optional convenience wrapper: `uv add overpy`

---

## 🚀 Quick Start

Fetch all address-bearing nodes/ways in a bounding box (downtown San Francisco), then pick one at random:

```python
import random
import requests

OVERPASS_URL = "https://overpass-api.de/api/interpreter"

# Overpass QL: find nodes and ways with addr tags inside a bounding box
QUERY = """
[out:json][timeout:25];
(
  node["addr:housenumber"]["addr:street"](37.77,-122.43,37.79,-122.40);
  way["addr:housenumber"]["addr:street"](37.77,-122.43,37.79,-122.40);
);
out center tags;
"""

def fetch_addresses(bbox, limit=200):
    south, west, north, east = bbox
    query = f"""
    [out:json][timeout:25];
    (
      node["addr:housenumber"]["addr:street"]({south},{west},{north},{east});
      way["addr:housenumber"]["addr:street"]({south},{west},{north},{east});
    );
    out center tags;
    """
    headers = {"User-Agent": "synthetic-data-engineering/1.0 (educational)"}
    resp = requests.post(OVERPASS_URL, data={"data": query}, headers=headers, timeout=30)
    resp.raise_for_status()
    return resp.json()["elements"]

elements = fetch_addresses((37.77, -122.43, 37.79, -122.40))
print(f"Found {len(elements)} address candidates")

if elements:
    choice = random.choice(elements)
    tags = choice["tags"]
    address = {
        "housenumber": tags.get("addr:housenumber", ""),
        "street": tags.get("addr:street", ""),
        "city": tags.get("addr:city") or tags.get("addr:town") or tags.get("addr:village", ""),
        "postcode": tags.get("addr:postcode", ""),
        "country": tags.get("addr:country", "US"),
        "lat": choice.get("lat") or choice.get("center", {}).get("lat"),
        "lon": choice.get("lon") or choice.get("center", {}).get("lon"),
    }
    print(address)
# Example output:
# {'housenumber': '450', 'street': 'Mission Street', 'city': 'San Francisco',
#  'postcode': '94105', 'country': 'US', 'lat': 37.7793, 'lon': -122.4031}
```

---

## 🛠️ Reusable Generator Function

Wrap it in a function that retries with a wider box if the first query comes back empty:

```python
import random
import time
import requests

OVERPASS_URL = "https://overpass-api.de/api/interpreter"
HEADERS = {"User-Agent": "synthetic-data-engineering/1.0 (educational)"}

def random_address(bbox, max_retries=3, expand_factor=1.5):
    """
    Return a random OSM address dict inside `bbox` = (south, west, north, east).
    Expands the box on empty results up to `max_retries` times.
    """
    south, west, north, east = bbox

    for attempt in range(max_retries):
        query = f"""
        [out:json][timeout:25];
        (
          node["addr:housenumber"]({south},{west},{north},{east});
          way["addr:housenumber"]({south},{west},{north},{east});
        );
        out center tags;
        """
        try:
            resp = requests.post(
                OVERPASS_URL,
                data={"data": query},
                headers=HEADERS,
                timeout=30,
            )
            resp.raise_for_status()
            elements = resp.json().get("elements", [])
        except requests.RequestException as exc:
            print(f"Overpass request failed (attempt {attempt + 1}): {exc}")
            time.sleep(2 ** attempt)
            continue

        if elements:
            el = random.choice(elements)
            tags = el.get("tags", {})
            center = el.get("center", {})
            return {
                "housenumber": tags.get("addr:housenumber", ""),
                "street": tags.get("addr:street", ""),
                "city": tags.get("addr:city") or tags.get("addr:town") or tags.get("addr:village", ""),
                "state": tags.get("addr:state", ""),
                "postcode": tags.get("addr:postcode", ""),
                "country": tags.get("addr:country", ""),
                "full": tags.get("addr:full", ""),
                "lat": el.get("lat") or center.get("lat"),
                "lon": el.get("lon") or center.get("lon"),
                "osm_type": el.get("type"),      # node / way
                "osm_id": el.get("id"),
            }

        # Expand bounding box and retry
        cx, cy = (west + east) / 2, (south + north) / 2
        hw, hh = (east - west) * expand_factor / 2, (north - south) * expand_factor / 2
        south, west, north, east = cy - hh, cx - hw, cy + hh, cx + hw
        time.sleep(1)  # be polite to the public instance

    return None  # no addresses found


# Example usage

## San Francisco (dense coverage)
```python
bbox_sf = (37.76, -122.45, 37.80, -122.40)   # San Francisco
addr = random_address(bbox_sf)
print(addr)
# {'housenumber': '450', 'street': 'Mission Street', 'city': 'San Francisco',
#  'postcode': '94105', 'country': 'US', 'lat': 37.7793, 'lon': -122.4031, ...}
```

## Osawatomie, KS (worked example — small town)
Osawatomie is at roughly `38.4988° N, 94.9464° W`. A tight downtown box may return
nothing if OSM address mapping is sparse there, so the example below starts small,
expands on empty results, and falls back to Faker if still empty:

```python
# Osawatomie, KS — downtown area (lat, lon bounds)
bbox_osawatomie = (38.49, -94.96, 38.51, -94.93)

addr = random_address(bbox_osawatomie)

if addr:
    print("OSM address:", addr)
else:
    print("No OSM addresses found — using Faker fallback")
    from faker import Faker
    fake = Faker("en_US")
    addr = {
        "housenumber": str(fake.building_number()),
        "street": fake.street_name(),
        "city": "Osawatomie",
        "state": "KS",
        "postcode": "66064",
        "country": "US",
        "lat": None,
        "lon": None,
        "address_source": "faker_fallback",
    }

# Combine into a full customer-style record
record = {
    "customer_id": fake.uuid4(),
    "name": fake.name(),
    "email": fake.email(),
    "address_line_1": f"{addr.get('housenumber','')} {addr.get('street','')}".strip(),
    "city": addr.get("city") or "Osawatomie",
    "state": addr.get("state") or "KS",
    "postal_code": addr.get("postcode") or "66064",
    "country": addr.get("country") or "US",
    "latitude": addr.get("lat"),
    "longitude": addr.get("lon"),
    "address_source": addr.get("address_source", "openstreetmap"),
}
print(record)
```

Typical OSM output for Osawatomie (when addresses are mapped):

```json
{
  "housenumber": "427",
  "street": "Main Street",
  "city": "Osawatomie",
  "state": "KS",
  "postcode": "66064",
  "country": "US",
  "full": "427 Main Street, Osawatomie, KS 66064",
  "lat": 38.4975,
  "lon": -94.9441,
  "osm_type": "node",
  "osm_id": 123456789
}
```

If the public Overpass instance returns no address nodes in the initial box, `random_address`
automatically expands the box up to `max_retries` times. Small Midwestern towns often
have limited `addr:*` coverage, so the Faker fallback keeps your pipeline moving.

---

## 🧩 Building a Full Address Record

Combine the Overpass result with synthetic fields you don't need to source from OSM:

```python
from faker import Faker
from datetime import date

fake = Faker("en_US")
addr = random_address(bbox_sf) or {}

record = {
    "customer_id": fake.uuid4(),
    "name": fake.name(),
    "email": fake.email(),
    # Realistic OSM-sourced address
    "address_line_1": f"{addr.get('housenumber','')} {addr.get('street','')}".strip(),
    "address_line_2": "",                      # OSM rarely has unit/apt numbers
    "city": addr.get("city") or fake.city(),
    "state": addr.get("state") or fake.state_abbr(),
    "postal_code": addr.get("postcode") or fake.postcode(),
    "country": addr.get("country") or fake.country_code(),
    "latitude": addr.get("lat"),
    "longitude": addr.get("lon"),
    # Metadata
    "address_source": "openstreetmap" if addr.get("osm_id") else "faker_fallback",
    "created_at": date.today().isoformat(),
}
```

> **Why fall back to Faker?** OSM address coverage is patchy. If Overpass returns nothing, fall back to `Faker` (`Faker.md`) so your pipeline doesn't break.

---

## 📐 Query Reference

Common Overpass QL patterns for addresses:

| Goal | Overpass QL snippet |
|------|---------------------|
| Address nodes in a box | `node["addr:housenumber"](south,west,north,east);` |
| Address ways (buildings) in a box | `way["addr:housenumber"](south,west,north,east);` |
| Specific city only | `node["addr:city"="Austin"](south,west,north,east);` |
| With postcode present | `node["addr:housenumber"]["addr:postcode"](...);` |
| Include geometry center | `out center tags;` (adds `center.lat`/`center.lon` for ways) |
| Limit result size | `out center tags;` + post-process in Python (Overpass has no `LIMIT`) |

Full language reference: https://wiki.openstreetmap.org/wiki/Overpass_API/Overpass_QL

---

## ✅ Best Practices

| Practice | Reason |
|----------|--------|
| Add a descriptive `User-Agent` | Helps Overpass admins contact you if your queries cause load |
| One request at a time; add `time.sleep` between retries | Public instance is shared and volunteer-run |
| Cache results per bounding box | Avoids re-querying the same area for every row |
| Pre-fetch a pool of addresses, then `random.choice()` in memory | Much faster than one API call per address row |
| Fall back to `Faker` when Overpass returns empty | OSM coverage is uneven |
| Store `osm_type`/`osm_id` if you need to re-look-up or attribute | Good provenance for test data |
| Don't geocode individuals' real addresses | OSM addresses are real places; output is synthetic only |

---

## 🔗 Links

- Overpass API: https://overpass-api.de/
- Overpass QL guide: https://wiki.openstreetmap.org/wiki/Overpass_API/Overpass_QL
- OSM address tagging: https://wiki.openstreetmap.org/wiki/Key:addr
- Overpass turbo (query builder UI): https://overpass-turbo.eu/
- API usage policy: https://wiki.openstreetmap.org/wiki/Overpass_API#Policy

---

## 🧭 Where It Fits in Our Stack

| Dimension | Assessment |
|-----------|------------|
| **Core Tech** | Overpass QL queries against OSM; returns real mapped addresses |
| **Strengths** | Plausible, real-world street names/postcodes; no API key |
| **Weaknesses** | Uneven geographic coverage; rate-limited public instance; no unit/apt numbers |
| **Best For** | Demo/test data needing realistic street addresses in well-mapped regions |
| **Our Position** | Complements `Faker.md` (free-form fake data) and `NumPy_Random_Generator.md` (statistical distributions) |

See `03_Tech_Stack/Stack.md` and `08_Tools_Platforms/Vendor_Evaluation.md`.
