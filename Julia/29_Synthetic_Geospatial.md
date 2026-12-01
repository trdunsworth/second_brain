# 29. Synthetic Geospatial Data

> **Goal:** Generate synthetic geospatial data — points, polygons, trajectories, and spatial networks using Julia.
> **Prerequisite:** [25_Terrain.md](25_Terrain.md), [28_Synthetic_TimeSeries.md](28_Synthetic_TimeSeries.md)
> **Time:** 3-4 hours.

---

## 1. Spatial Points Generation

### Random Points
```julia
using Geometries, Random

# Random points in bounding box
function random_points(n::Int, xmin::Float64, xmax::Float64, ymin::Float64, ymax::Float64)
    points = [(rand() * (xmax - xmin) + xmin, rand() * (ymax - ymin) + ymin) for _ in 1:n]
    return points
end

# Usage
points = random_points(100, 0.0, 100.0, 0.0, 100.0)
```

### Clustered Points (Gaussian Mixture)
```julia
function clustered_points(n::Int, centers::Vector{Tuple{Float64, Float64}}, std::Float64=5.0)
    points = []
    k = length(centers)
    for i in 1:n
        center_idx = rand(1:k)
        cx, cy = centers[center_idx]
        x = randn() * std + cx
        y = randn() * std + cy
        push!(points, (x, y))
    end
    return points
end

# Usage
centers = [(20.0, 20.0), (80.0, 80.0), (20.0, 80.0), (80.0, 20.0)]
points = clustered_points(1000, centers, 10.0)
```

### Spatial Point Process (Poisson Point Process)
```julia
function poisson_point_process(lambda::Float64, xmin::Float64, xmax::Float64, ymin::Float64, ymax::Float64)
    area = (xmax - xmin) * (ymax - ymin)
    n = rand(Poisson(lambda * area))
    points = [(rand() * (xmax - xmin) + xmin, rand() * (ymax - ymin) + ymin) for _ in 1:n]
    return points
end

# Usage
points = poisson_point_process(0.01, 0.0, 100.0, 0.0, 100.0)  # ~100 points
```

### Inhibitory Point Process (Repulsion)
```julia
function inhibitory_point_process(n::Int, xmin::Float64, xmax::Float64, ymin::Float64, ymax::Float64, min_dist::Float64)
    points = []
    while length(points) < n
        x = rand() * (xmax - xmin) + xmin
        y = rand() * (ymax - ymin) + ymin
        
        # Check minimum distance
        if all(sqrt((x - px)^2 + (y - py)^2) >= min_dist for (px, py) in points)
            push!(points, (x, y))
        end
    end
    return points
end

# Usage
points = inhibitory_point_process(50, 0.0, 100.0, 0.0, 100.0, 10.0)
```

---

## 2. Spatial Polygons

### Generate Random Polygons
```julia
function random_polygon(center::Tuple{Float64, Float64}, radius::Float64, n_vertices::Int=6)
    angles = sort(rand(n_vertices) * 2π)
    radii = rand(n_vertices) * radius * 0.5 + radius * 0.5
    
    coords = [(center[1] + r * cos(a), center[2] + r * sin(a)) for (a, r) in zip(angles, radii)]
    return coords
end

# Usage
polygon = random_polygon((50.0, 50.0), 20.0, 8)
```

### Generate Multiple Polygons (Voronoi-like)
```julia
function voronoi_like_polygons(n_polygons::Int, xmin::Float64, xmax::Float64, ymin::Float64, ymax::Float64)
    centers = [(rand() * (xmax - xmin) + xmin, rand() * (ymax - ymin) + ymin) for _ in 1:n_polygons]
    polygons = [random_polygon(c, rand() * 20 + 5, rand(5:12)) for c in centers]
    return centers, polygons
end

# Usage
centers, polygons = voronoi_like_polygons(20, 0.0, 100.0, 0.0, 100.0)
```

---

## 3. Spatial Trajectories

### Random Walk Trajectory
```julia
function random_walk(n::Int, step_size::Float64=1.0)
    points = [(0.0, 0.0)]
    for i in 2:n
        angle = rand() * 2π
        dx = cos(angle) * step_size
        dy = sin(angle) * step_size
        push!(points, (points[i-1][1] + dx, points[i-1][2] + dy))
    end
    return points
end

# Usage
trajectory = random_walk(1000, 2.0)
```

### Correlated Random Walk (with persistence)
```julia
function correlated_random_walk(n::Int, step_size::Float64=1.0, persistence::Float64=0.5)
    points = [(0.0, 0.0)]
    angle = rand() * 2π
    
    for i in 2:n
        # Persistence: new angle correlated with previous
        angle += (rand() - 0.5) * (1 - persistence) * π
        dx = cos(angle) * step_size
        dy = sin(angle) * step_size
        push!(points, (points[i-1][1] + dx, points[i-1][2] + dy))
    end
    return points
end

# Usage
trajectory = correlated_random_walk(1000, 2.0, 0.7)
```

### Directed Movement (with destination)
```julia
function directed_movement(start::Tuple{Float64, Float64}, dest::Tuple{Float64, Float64}, n::Int, noise::Float64=0.5)
    points = [start]
    dx = (dest[1] - start[1]) / (n - 1)
    dy = (dest[2] - start[2]) / (n - 1)
    
    for i in 2:n
        x = start[1] + dx * (i - 1) + randn() * noise
        y = start[2] + dy * (i - 1) + randn() * noise
        push!(points, (x, y))
    end
    return points
end

# Usage
trajectory = directed_movement((10.0, 10.0), (90.0, 90.0), 100, 1.0)
```

---

## 5. Spatial Networks

### Road Network Generation
```julia
function road_network(n_nodes::Int, xmin::Float64, xmax::Float64, ymin::Float64, ymax::Float64, connection_prob::Float64=0.3)
    nodes = [(rand() * (xmax - xmin) + xmin, rand() * (ymax - ymin) + ymin) for _ in 1:n_nodes]
    edges = []
    
    for i in 1:n_nodes
        for j in (i+1):n_nodes
            if rand() < connection_prob
                dist = sqrt((nodes[i][1] - nodes[j][1])^2 + (nodes[i][2] - nodes[j][2])^2)
                push!(edges, (i, j, dist))
            end
        end
    end
    
    return nodes, edges
end

# Usage
nodes, edges = road_network(50, 0.0, 100.0, 0.0, 100.0, 0.15)
```

### Grid Network
```julia
function grid_network(rows::Int, cols::Int, spacing::Float64=10.0)
    nodes = [(j * spacing, i * spacing) for i in 1:rows, j in 1:cols]
    nodes = vec(nodes)  # Flatten
    
    edges = []
    for i in 1:rows
        for j in 1:cols
            idx = (i-1) * cols + j
            # Horizontal edges
            if j < cols
                push!(edges, (idx, idx + 1, spacing))
            end
            # Vertical edges
            if i < rows
                push!(edges, (idx, idx + cols, spacing))
            end
        end
    end
    
    return nodes, edges
end

# Usage
nodes, edges = grid_network(10, 10, 10.0)
```

---

## 5. Spatial Join & Operations

### Point-in-Polygon
```julia
function point_in_polygon(point::Tuple{Float64, Float64}, polygon::Vector{Tuple{Float64, Float64}})
    x, y = point
    n = length(polygon)
    inside = false
    
    j = n
    for i in 1:n
        xi, yi = polygon[i]
        xj, yj = polygon[j]
        if ((yi > y) != (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)
            inside = !inside
        end
        j = i
    end
    
    return inside
end

# Usage
point = (50.0, 50.0)
polygon = random_polygon((50.0, 50.0), 30.0, 6)
inside = point_in_polygon(point, polygon)
```

### Nearest Neighbor
```julia
function nearest_neighbor(point::Tuple{Float64, Float64}, points::Vector{Tuple{Float64, Float64}})
    distances = [sqrt((point[1] - p[1])^2 + (point[2] - p[2])^2) for p in points]
    nearest_idx = argmin(distances)
    return points[nearest_idx], distances[nearest_idx]
end

# Usage
nearest, dist = nearest_neighbor((50.0, 50.0), points)
```

### Distance Matrix
```julia
function distance_matrix(points1::Vector{Tuple{Float64, Float64}}, points2::Vector{Tuple{Float64, Float64}})
    n1 = length(points1)
    n2 = length(points2)
    D = zeros(n1, n2)
    
    for i in 1:n1
        for j in 1:n2
            D[i, j] = sqrt((points1[i][1] - points2[j][1])^2 + (points1[i][2] - points2[j][2])^2)
        end
    end
    
    return D
end
```

---

## 5. Practice Exercises

### Exercise 1: Spatial Point Generation
```julia
# 1. Generate 1000 random points in [0,100]x[0,100]
# 2. Generate clustered points around 5 centers
# 3. Generate Poisson point process with intensity 0.02
# 4. Generate inhibitory point process with minimum distance 5
```

### Exercise 2: Spatial Polygons
```julia
# 1. Generate 20 random polygons
# 2. Check which points fall inside which polygons
# 3. Calculate area of each polygon
```

### Exercise 3: Spatial Trajectories
```julia
# 1. Generate random walk trajectory
# 2. Generate correlated random walk
# 3. Generate directed movement between two points
# 4. Plot all three trajectories
```

### Exercise 4: Spatial Network
```julia
# 1. Generate road network with 50 nodes
# 2. Find shortest path between two nodes
# 3. Generate grid network
# 4. Compute distance matrix between nodes
```

---

## Quick Reference Card

```
SPATIAL POINTS:
  random_points(n, xmin, xmax, ymin, ymax)
  clustered_points(n, centers, std)
  poisson_point_process(lambda, xmin, xmax, ymin, ymax)
  inhibitory_point_process(n, xmin, xmax, ymin, ymax, min_dist)

POLYGONS:
  random_polygon(center, radius, n_vertices)
  voronoi_like_polygons(n_polygons, xmin, xmax, ymin, ymax)
  point_in_polygon(point, polygon)

TRAJECTORIES:
  random_walk(n, step_size)
  correlated_random_walk(n, step_size, persistence)
  directed_movement(start, dest, n, noise)

NETWORKS:
  road_network(n_nodes, xmin, xmax, ymin, ymax, connection_prob)
  grid_network(rows, cols, spacing)

DISTANCE:
  distance_matrix(points1, points2)
  nearest_neighbor(point, points)
```