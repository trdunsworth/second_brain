# 34. SynthGIS Integration

> **Goal:** Integrate SynthGIS synthetic city generation with SynthCCD incident simulation using Julia.
> **Prerequisite:** [30_Synthetic_Networks.md](30_Synthetic_Networks.md), [28_Synthetic_TimeSeries.md](28_Synthetic_TimeSeries.md), [31_Synthetic_Relational.md](31_Synthetic_Relational.md)
> **Time:** 4-5 hours.

---

## 1. SynthGIS Data Model

### NENA Layers
| Layer | Description |
|-------|-------------|
| RoadCenterLine | Street centerlines with CLDXF address ranges |
| SiteStructureAddressPoint | Address points with sub-addresses |
| PsapPolygon | PSAP service boundaries |
| FirePolygon | Fire service boundaries |
| PolicePolygon | Law enforcement boundaries |
| EmsPolygon | EMS boundaries |
| ProvisioningPolygon | Data authority extent |
| Building3D | 3D building footprints |

### Data Contract
SynthGIS produces a GeoPackage that SynthCCD reads directly:
- RoadCenterLine → Street network for routing
- SiteStructureAddressPoint → Incident locations
- PsapPolygon/FirePolygon/PolicePolygon/EmsPolygon → Dispatch jurisdiction
- ProvisioningPolygon → Data extent boundary

---

## 2. Reading SynthGIS GeoPackage

```julia
using GeoData, GeoIO, DataFrames

# Read SynthGIS GeoPackage
function load_synthgis_town(gpkg_path::String)
    layers = Dict{String, Any}()
    
    for layer in ["RoadCenterLine", "SiteStructureAddressPoint", 
                  "PsapPolygon", "FirePolygon", "PolicePolygon", "EmsPolygon"]
        try
            layers[layer] = GeoData.read(gpkg_path, layer)
        catch
            @warn "Layer $layer not found in GeoPackage"
        end
    end
    
    return layers
end

# Access road network
road_centerline = layers["RoadCenterLine"]
address_points = layers["SiteStructureAddressPoint"]
provisioning = layers["ProvisioningPolygon"]
```

---

## 3. Converting to SynthCCD Format

### Road Network Conversion
```julia
function road_centerline_to_synthccd(rcl::GeoDataFrame)
    # Convert RoadCenterLine to SynthCCD road network format
    roads = DataFrame(
        road_id = rcl.RCL_ID,
        street_name = rcl.St_Name,
        from_address_left = rcl.FromAddressLeft,
        to_address_left = rcl.ToAddressLeft,
        from_address_right = rcl.FromAddressRight,
        to_address_right = rcl.ToAddressRight,
        parity_left = rcl.ParityLeft,
        parity_right = rcl.ParityRight,
        road_class = rcl.RoadClass,
        length_m = rcl.Length,
        geometry = rcl.geometry
    )
    
    return roads
end
```

### Address Points Conversion
```julia
function ssap_to_synthccd(ssap::GeoDataFrame)
    # Convert SiteStructureAddressPoint to SynthCCD address format
    addresses = DataFrame(
        address_id = ssap.Point_ID,
        street_number = ssap.AddNum,
        street_name = ssap.St_Name,
        street_type = ssap.St_PosTyp,
        city = ssap.Inc_Muni,
        state = ssap.State,
        zipcode = ssap.PostCode,
        latitude = ssap.geometry.y,
        longitude = ssap.geometry.x,
        building = ssap.Building,
        floor = ssap.Floor,
        unit = ssap.Unit,
        room = ssap.Room,
        seat = ssap.Seat
    )
    
    return addresses
end
```

### Service Boundaries Conversion
```julia
function service_boundaries_to_synthccd(boundaries::Dict{String, GeoDataFrame})
    zones = Dict{String, DataFrame}()
    
    for (service, gdf) in boundaries
        zones[service] = DataFrame(
            zone_id = gdf.Polygon_ID,
            service_type = service,
            zone_name = gdf.DisplayName,
            geometry = gdf.geometry
        )
    end
    
    return zones
end
```

---

## 3. SynthGIS Generation Pipeline

### Complete Pipeline
```julia
using GeoData, GeoIO, DataFrames, Dates

function synthgis_pipeline(
    town_spec::Dict,
    output_path::String
)
    # 1. Generate terrain (DEM)
    dem = generate_dem(town_spec)
    
    # 2. Generate street network
    streets = generate_street_network(dem, town_spec)
    
    # 3. Generate parcels
    parcels = generate_parcels(streets, town_spec)
    
    # 4. Generate buildings
    buildings = generate_buildings(parcels, town_spec)
    
    # 5. Generate address points
    ssap = generate_address_points(buildings, streets, town_spec)
    
    # 6. Generate operational layers
    operational = generate_operational_layers(streets, parcels, town_spec)
    
    # 7. Export to GeoPackage
    export_to_geopackage(
        streets, parcels, buildings, ssap, operational,
        output_path
    )
    
    return output_path
end
```

### Export to GeoPackage
```julia
function export_to_geopackage(
    streets::GeoDataFrame,
    parcels::GeoDataFrame,
    buildings::GeoDataFrame,
    ssap::GeoDataFrame,
    operational::Dict{String, GeoDataFrame},
    output_path::String
)
    # Write each layer to GeoPackage
    GeoData.write(output_path, streets, layer="RoadCenterLine")
    GeoData.write(output_path, parcels, layer="Parcels")
    GeoData.write(output_path, buildings, layer="Buildings")
    GeoData.write(output_path, ssap, layer="SiteStructureAddressPoint")
    
    for (service, gdf) in operational
        GeoData.write(output_path, gdf, layer=$(service)_Polygon)
    end
    
    # Write metadata
    metadata = Dict(
        "standard" => "NENA-STA-006.3-2026",
        "generation_date" => Dates.now(),
        "seed" => town_spec.seed,
        "layer_count" => 7 + length(operational)
    )
    
    # Write metadata table
    write_metadata(output_path, metadata)
end
```

---

## 4. SynthCCD Integration

### Loading SynthGIS Data into SynthCCD
```julia
using SynthCCD

# Load SynthGIS GeoPackage
synthgis_data = load_synthgis_town("synthetic_town.gpkg")

# Create SynthCCD data contract
synthccd_data = SynthCCDData(
    road_network = road_centerline_to_synthccd(synthgis_data["RoadCenterLine"]),
    address_points = ssap_to_synthccd(synthgis_data["SiteStructureAddressPoint"]),
    service_boundaries = service_boundaries_to_synthccd(
        filter(k -> endswith(k, "Polygon"), synthgis_data)
    ),
    provisioning_polygon = synthgis_data["ProvisioningPolygon"]
)

# Initialize SynthCCD simulation
synthccd = SynthCCD.Simulation(synthccd_data)

# Run incident simulation
incidents = run_incident_simulation(synthccd, n_incidents=1000)
```

### Routing Between Address Points
```julia
function route_between_addresses(
    synthccd::SynthCCD.Simulation,
    origin_id::Int,
    destination_id::Int
)
    # Get address points
    origin = synthccd.address_points[synthccd.address_points.address_id .== origin_id, :]
    destination = synthccd.address_points[synthccd.address_points.address_id .== destination_id, :]
    
    # Route on road network
    route = route_on_network(
        synthccd.road_network,
        origin.geometry,
        destination.geometry
    )
    
    return route
end
```

### Service Dispatch Simulation
```julia
function simulate_dispatch(
    synthccd::SynthCCD.Simulation,
    incident_location::Tuple{Float64, Float64},
    service_type::Symbol
)
    # Find nearest station
    zones = synthccd.service_boundaries[service_type]
    nearest_zone = find_nearest_zone(incident_location, zones)
    
    # Get stations in zone
    stations_in_zone = filter_stations_by_zone(synthccd.stations, nearest_zone)
    
    # Select nearest station
    nearest_station = nearest_station_to_location(incident_location, stations_in_zone)
    
    # Calculate route
    route = route_on_network(
        synthccd.road_network,
        nearest_station.geometry,
        incident_location
    )
    
    return DispatchRecord(
        station = nearest_station,
        zone = nearest_zone,
        route = route,
        travel_time = estimate_travel_time(route)
    )
end
```

---

## 5. Complete End-to-End Pipeline

```julia
function synthgis_to_synthccd_pipeline(
    town_spec::Dict,
    synthgis_output::String,
    synthccd_output::String
)
    # Step 1: Generate synthetic town with SynthGIS
    synthgis_pipeline(town_spec, synthgis_output)
    
    # Step 2: Load SynthGIS output
    synthgis_data = load_synthgis_town(synthgis_output)
    
    # Step 3: Convert to SynthCCD format
    synthccd_data = SynthCCDData(
        road_network = road_centerline_to_synthccd(synthgis_data["RoadCenterLine"]),
        address_points = ssap_to_synthccd(synthgis_data["SiteStructureAddressPoint"]),
        service_boundaries = service_boundaries_to_synthccd(
            filter(k -> endswith(k, "Polygon"), synthgis_data)
        ),
        provisioning_polygon = synthgis_data["ProvisioningPolygon"]
    )
    
    # Step 4: Save SynthCCD-compatible data
    save_synthccd_data(synthccd_data, synthccd_output)
    
    return synthccd_output
end
```

---

## 5. Practice Exercises

### Exercise 1: Basic Integration
```julia
# 1. Generate a synthetic town with SynthGIS
# 2. Load the GeoPackage
# 3. Convert to SynthCCD format
# 4. Run a simple incident simulation
```

### Exercise 2: Routing
```julia
# 1. Load SynthGIS data
# 2. Select two address points
# 3. Route between them
# 4. Calculate travel time
```

### Exercise 3: Dispatch Simulation
```julia
# 1. Generate synthetic town
# 2. Simulate emergency incidents
# 3. Dispatch nearest stations
# 4. Analyze response times
```

---

## Quick Reference Card

```
SYNTHGIS LAYERS:
  RoadCenterLine     → Street network
  SiteStructureAddressPoint → Address points
  PsapPolygon        → PSAP boundaries
  FirePolygon        → Fire boundaries
  PolicePolygon      → Police boundaries
  EmsPolygon         → EMS boundaries
  ProvisioningPolygon → Data extent

CONVERSION:
  road_centerline_to_synthccd(rcl)
  ssap_to_synthccd(ssap)
  service_boundaries_to_synthccd(boundaries)

PIPELINE:
  synthgis_pipeline(config, output_path)
  export_to_geopackage(layers, output_path)

INTEGRATION:
  load_synthgis_town(gpkg_path)
  synthgis_to_synthccd_pipeline(config, synthgis_out, synthccd_out)
  run_incident_simulation(synthccd, n_incidents)
```