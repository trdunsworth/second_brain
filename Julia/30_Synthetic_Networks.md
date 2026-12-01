# 30. Synthetic Network Generation

> **Goal:** Generate synthetic network/graph data using Graphs.jl and related packages — Erdős-Rényi, Barabási-Albert, Watts-Strogatz, and other network models.
> **Prerequisite:** [05_Collections.md](05_Collections.md)
> **Time:** 3-4 hours.

---

## 1. Network Generation Basics

### Graph Types
```julia
using Graphs, GraphPlot

# Undirected graph
g = Graph(10)  # 10 nodes, no edges
add_edge!(g, 1, 2)
add_edge!(g, 1, 3)
add_edge!(g, 2, 3)

# Directed graph
g = DiGraph(10)
add_edge!(g, 1, 2)  # Directed edge 1 -> 2

# Weighted graph
g = Graph(10)
add_edge!(g, 1, 2, 5.0)  # Weighted edge
```

### Graph Properties
```julia
nv(g)  # Number of vertices
ne(g)  # Number of edges
degree(g, 1)  # Degree of node 1
neighbors(g, 1)  # Neighbors of node 1
is_connected(g)  # Is graph connected?
```

---

## 2. Random Graph Models

### Erdős-Rényi (G(n,p))
```julia
using Graphs

# G(n,p): n nodes, each edge exists with probability p
g = erdos_renyi(100, 0.05)  # 100 nodes, 5% connection probability

# Properties
nv(g)  # 100
ne(g)  # ~2475 (100*99/2 * 0.05)
degree_distribution = [degree(g, i) for i in 1:nv(g)]
```

### Barabási-Albert (Preferential Attachment)
```julia
# G(n,m): n nodes, each new node connects to m existing nodes
g = barabasi_albert(1000, 3)  # 1000 nodes, each new node connects to 3 existing

# Properties - scale-free, power-law degree distribution
degree_dist = [degree(g, i) for i in 1:nv(g)]
```

### Watts-Strogatz (Small World)
```julia
# G(n,k,p): n nodes, each connected to k nearest neighbors, rewired with probability p
g = watts_strogatz(1000, 10, 0.1)  # 1000 nodes, each connected to 10 neighbors, 10% rewired

# Properties - high clustering, short path length
```

### Random Geometric Graph
```julia
using GeoStats

# G(n,r): n nodes in unit square, edge if distance < r
g = random_geometric_graph(100, 0.15)  # 100 nodes, connection radius 0.15
```

### Configuration Model
```julia
# Given degree sequence
degrees = [3, 3, 2, 2, 2, 2, 1, 1]
g = configuration_model(degrees)
```

---

## 3. Community Structure

### Stochastic Block Model (SBM)
```julia
using Graphs

# SBM: communities with intra-community probability p_in, inter-community p_out
function stochastic_block_model(community_sizes::Vector{Int}, p_in::Float64, p_out::Float64)
    n = sum(community_sizes)
    g = Graph(n)
    
    node = 1
    for community_size in community_sizes
        # Intra-community edges
        for i in 1:community_size
            for j in (i+1):community_size
                if rand() < p_in
                    add_edge!(g, node + i - 1, node + j - 1)
                end
            end
        end
        node += community_size
    end
    
    # Inter-community edges
    node1 = 1
    for community_size1 in community_sizes
        node2 = node1 + community_size1
        for community_size2 in community_sizes[node1+1:end]
            for i in 1:community_size1
                for j in 1:community_size2
                    if rand() < p_out
                        add_edge!(g, node1 + i - 1, node2 + j - 1)
                    end
                end
            end
            node2 += community_size2
        end
        node1 += community_size1
    end
    
    return g
end

# Usage
g = stochastic_block_model([100, 100, 100], 0.3, 0.05)  # 3 communities of 100, 30% intra, 5% inter
```

### Planted Partition Model
```julia
# Special case of SBM with equal-sized communities
function planted_partition(n_communities::Int, community_size::Int, p_in::Float64, p_out::Float64)
    return stochastic_block_model(fill(community_size, n_communities), p_in, p_out)
end

# Usage
g = planted_partition(5, 50, 0.4, 0.02)  # 5 communities of 50
```

---

## 4. Temporal Networks

### Temporal Graph
```julia
using Graphs

# Temporal graph: sequence of graphs over time
struct TemporalGraph
    graphs::Vector{Graph}
    timestamps::Vector{Float64}
end

function generate_temporal_graph(n::Int, t_steps::Int, edge_prob::Float64)
    graphs = [erdos_renyi(n, edge_prob) for _ in 1:t_steps]
    timestamps = collect(1:t_steps)
    return TemporalGraph(graphs, timestamps)
end

# Usage
tg = temporal_graph(100, 10, 0.05)
```

### Temporal Event Graph
```julia
# Events: (source, target, time)
struct TemporalEvent
    source::Int
    target::Int
    time::Float64
end

function generate_temporal_events(n::Int, n_events::Int, time_span::Float64)
    events = TemporalEvent[]
    for _ in 1:n_events
        s = rand(1:n)
        t = rand(1:n)
        while s == t
            t = rand(1:n)
        end
        time = rand() * time_span
        push!(events, TemporalEvent(s, t, time))
    end
    return sort(events, by = e -> e.time)
end

# Usage
events = generate_temporal_events(100, 1000, 100.0)
```

---

## 5. Network Analysis Metrics

### Centrality Measures
```julia
using Graphs

# Degree centrality
degree_centrality = degree.(g) ./ (nv(g) - 1)

# Betweenness centrality
betweenness = betweenness_centrality(g)

# Closeness centrality
closeness = closeness_centrality(g)

# Eigenvector centrality
eigenvector = evcent(g)
```

### Community Detection
```julia
# Louvain community detection
communities = louvain(g)

# Modularity
mod = modularity(g, communities)

# Number of communities
n_communities = length(unique(communities))
```

### Network Motifs
```julia
# Triangle count
triangles = count_triangles(g)

# Clustering coefficient
clust_coeff = clustering_coefficient(g)
```

---

## 6. Practice Exercises

### Exercise 1: Network Generation
```julia
# 1. Generate Erdős-Rényi graph with 1000 nodes, p=0.01
# 2. Generate Barabási-Albert graph with 1000 nodes, m=3
# 3. Generate Watts-Strogatz graph with 1000 nodes, k=10, p=0.1
# 4. Compare degree distributions
```

### Exercise 2: Community Detection
```julia
# 1. Generate SBM with 3 communities of 100 nodes
# 2. Run Louvain community detection
# 3. Compute modularity
# 4. Compare detected vs true communities
```

### Exercise 3: Temporal Network
```julia
# 1. Generate temporal network with 100 nodes over 50 time steps
# 2. Track degree evolution over time
# 3. Detect communities at each time step
# 4. Track community evolution
```

---

## Quick Reference Card

```
GRAPH TYPES:
  Graph(n)                    # Undirected
  DiGraph(n)                  # Directed
  erdos_renyi(n, p)           # Erdős-Rényi
  barabasi_albert(n, m)       # Barabási-Albert
  watts_strogatz(n, k, p)     # Watts-Strogatz
  random_geometric_graph(n, r)# Random geometric

COMMUNITY:
  stochastic_block_model(sizes, p_in, p_out)
  planted_partition(n_comms, comm_size, p_in, p_out)
  louvain(g)                  # Community detection
  modularity(g, communities)  # Modularity score

METRICS:
  degree(g, i)                # Node degree
  betweenness_centrality(g)   # Betweenness
  closeness_centrality(g)     # Closeness
  evcent(g)                   # Eigenvector centrality
  count_triangles(g)          # Triangle count
  clustering_coefficient(g)   # Clustering coefficient

TEMPORAL:
  generate_temporal_graph(n, t_steps, edge_prob)
  generate_temporal_events(n, n_events, time_span)
```