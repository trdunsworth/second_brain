# 25. Terrain & Synthetic Terrain Generation

> **Goal:** Master terrain generation for synthetic data — DEMs, slope/aspect, flow accumulation, and watershed delineation using Julia.
> **Prerequisite:** [05_Collections.md](05_Collections.md), [15_TimeSeries.md](15_TimeSeries.md)
> **Time:** 3-4 hours.

---

## 1. DEM (Digital Elevation Model) Handling

### Reading/Writing DEM Data
```julia
using GeoTIFF, Rasters, RasterData

# Read DEM GeoTIFF
dem = GeoTIFF.read("dem.tif")
dem_array = parent(dem.data)  # Get underlying array
dem_crs = crs(dem)            # Coordinate reference system
dem_transform = transform(dem) # Geotransform

# Write DEM
GeoTIFF.write("output_dem.tif", dem_array, crs=dem_crs, transform=dem_transform)

# Or using ArchGDAL
using ArchGDAL
ds = ArchGDAL.create("output_dem.tif", "GTiff")
band = createband(ds, Float64, ncols, nrows)
write!(band, dem_array)
```

---

## 2. Slope & Aspect Calculation

### Slope Calculation
```julia
using LinearAlgebra

function compute_slope(dem, cellsize)
    rows, cols = size(dem)
    slope = zeros(rows, cols)
    
    for i in 2:rows-1, j in 2:cols-1
        # 3x3 neighborhood
        dz_dx = (dem[i-1, j+1] + 2*dem[i, j+1] + dem[i+1, j+1] -
                 dem[i-1, j-1] - 2*dem[i, j-1] - dem[i+1, j-1]) / (8 * cellsize)
        dz_dy = (dem[i-1, j-1] + 2*dem[i-1, j] + dem[i-1, j+1] -
                 dem[i+1, j-1] - 2*dem[i+1, j] - dem[i+1, j+1]) / (8 * cellsize)
        
        slope[i, j] = atan(sqrt(dz_dx^2 + dz_dy^2))
    end
    
    return slope
end

# Usage
slope = compute_slope(dem_array, 30.0)  # 30m cellsize
```

### Aspect Calculation
```julia
function compute_aspect(dem, cellsize)
    rows, cols = size(dem)
    aspect = zeros(rows, cols)
    
    for i in 2:rows-1, j in 2:cols-1
        dz_dx = (dem[i-1, j+1] + 2*dem[i, j+1] + dem[i+1, j+1] -
                 dem[i-1, j-1] - 2*dem[i, j-1] - dem[i+1, j-1]) / (8 * cellsize)
        dz_dy = (dem[i-1, j-1] + 2*dem[i-1, j] + dem[i-1, j+1] -
                 dem[i+1, j-1] - 2*dem[i+1, j] - dem[i+1, j+1]) / (8 * cellsize)
        
        aspect[i, j] = atan2(dz_dy, -dz_dx)
    end
    
    return aspect
end
```

---

## 3. Flow Accumulation & Stream Derivation

### Flow Direction (D8 Method)
```julia
function compute_flow_direction(dem)
    rows, cols = size(dem)
    flow_dir = zeros(Int, rows, cols)  # 1-8 directions
    
    for i in 2:rows-1, j in 2:cols-1
        # 8 neighbors
        neighbors = [
            dem[i-1, j-1], dem[i-1, j], dem[i-1, j+1],
            dem[i, j-1],             dem[i, j+1],
            dem[i+1, j-1], dem[i+1, j], dem[i+1, j+1]
        ]
        
        # Find steepest downhill
        min_z = dem[i, j]
        min_dir = 0
        for k in 1:8
            if neighbors[k] < min_z
                min_z = neighbors[k]
                min_dir = k
            end
        end
        
        flow_dir[i, j] = min_dir
    end
    
    return flow_dir
end
```

### Flow Accumulation
```julia
function compute_flow_accumulation(flow_dir)
    rows, cols = size(flow_dir)
    accum = ones(Int, rows, cols)  # Each cell starts with 1
    
    # Process in order (topological sort needed for correctness)
    # Simplified: multiple passes
    for iter in 1:(rows * cols)
        changed = false
        for i in 1:rows, j in 1:cols
            dir = flow_dir[i, j]
            if dir > 0
                ni, nj = i, j
                if dir == 1    ni, nj = i-1, j-1
                elseif dir == 2  ni, nj = i-1, j
                elseif dir == 3  ni, nj = i-1, j+1
                elseif dir == 4  ni, nj = i, j-1
                elseif dir == 6  ni, nj = i, j+1
                elseif dir == 7  ni, nj = i+1, j-1
                elseif dir == 8  ni, nj = i+1, j
                elseif dir == 9  ni, nj = i+1, j+1
                end
                
                if 1 <= ni <= rows && 1 <= nj <= cols
                    if accum[ni, nj] + accum[i, j] > accum[ni, nj]
                        accum[ni, nj] += accum[i, j]
                        changed = true
                    end
                end
            end
        end
        if !changed
            break
        end
    end
    
    return accum
end
```

---

## 4. Stream Network Derivation

```julia
function derive_streams(flow_accumulation, threshold)
    streams = flow_accumulation .>= threshold
    return streams
end

# Stream order (Strahler method)
function strahler_order(flow_dir, streams)
    rows, cols = size(flow_dir)
    order = zeros(Int, rows, cols)
    
    # Process in topological order
    # Simplified implementation
    for iter in 1:(rows * cols)
        changed = false
        for i in 1:rows, j in 1:cols
            if streams[i, j]
                # Count incoming streams
                incoming = Int[]
                for (di, dj) in [(-1,-1), (-1,0), (-1,1), (0,-1), (0,1), (1,-1), (1,0), (1,1)]
                    ni, nj = i + di, j + dj
                    if 1 <= ni <= rows && 1 <= nj <= cols
                        if streams[ni, nj] && flow_dir[ni, nj] == direction_to(ni, nj, i, j)
                            push!(incoming, order[ni, nj])
                        end
                    end
                end
                
                if isempty(incoming)
                    order[i, j] = 1
                else
                    max_order = maximum(incoming)
                    count_max = count(==(max_order), incoming)
                    order[i, j] = count_max > 1 ? max_order + 1 : max_order
                end
                changed = true
            end
        end
        if !changed
            break
        end
    end
    
    return order
end

function direction_to(i1, j1, i2, j2)
    di = i2 - i1
    dj = j2 - j1
    if di == -1 && dj == -1 return 1 end
    if di == -1 && dj == 0  return 2 end
    if di == -1 && dj == 1  return 3 end
    if di == 0  && dj == -1 return 4 end
    if di == 0  && dj == 1  return 6 end
    if di == 1  && dj == -1 return 7 end
    if di == 1  && dj == 0  return 8 end
    if di == 1  && dj == 1  return 9 end
    return 0
end
```

---

## 5. Watershed Delineation

```julia
function delineate_watershed(flow_dir, pour_point)
    rows, cols = size(flow_dir)
    watershed = zeros(Bool, rows, cols)
    
    # Flood fill from pour point
    queue = [(pour_point[1], pour_point[2])]
    watershed[pour_point[1], pour_point[2]] = true
    
    while !isempty(queue)
        i, j = popfirst!(queue)
        
        # Find cells that flow into current cell
        for (di, dj) in [(-1,-1), (-1,0), (-1,1), (0,-1), (0,1), (1,-1), (1,0), (1,1)]
            ni, nj = i + di, j + dj
            if 1 <= ni <= rows && 1 <= nj <= cols
                if flow_dir[ni, nj] == direction_to(ni, nj, i, j) && !watershed[ni, nj]
                    watershed[ni, nj] = true
                    push!(queue, (ni, nj))
                end
            end
        end
    end
    
    return watershed
end
```

---

## 5. Practice Exercises

### Exercise 1: DEM Processing
```julia
# 1. Load a DEM GeoTIFF
# 2. Compute slope and aspect
# 3. Compute flow direction and accumulation
# 4. Derive stream network
# 5. Save results as GeoTIFF
```

### Exercise 2: Watershed Delineation
```julia
# 1. Load DEM
# 2. Compute flow direction
# 3. Select pour point
# 4. Delineate watershed
# 5. Visualize watershed boundary
```

---

## Quick Reference Card

```
TERRAIN:
  dem = GeoTIFF.read("dem.tif")
  slope = compute_slope(dem, cellsize)
  aspect = compute_aspect(dem, cellsize)
  flow_dir = compute_flow_direction(dem)
  flow_acc = compute_flow_accumulation(flow_dir)
  streams = flow_acc .>= threshold
  watershed = delineate_watershed(flow_dir, pour_point)

FLOW DIRECTION (D8):
  1  2  3
  8  x  6
  7  6  9
  (di, dj) offsets

WATERSHED:
  Flood fill from pour point
  Follow flow direction upstream
```
