# Spatial Statistics

Spatial statistics analyzes data that has a **geographic or spatial component** (coordinates, areas, distances, or adjacency). It answers **"how does location influence the pattern?"** and explicitly accounts for the fact that nearby observations are often more similar than distant ones (**spatial autocorrelation**), which violates the independence assumption of standard statistics.

## 1. Goal & Key Questions

- Is there spatial clustering or dispersion (events near each other, or evenly spread)?
- Where are the hot spots and cold spots?
- How does a variable change across space (spatial trends/interpolation)?
- Do nearby locations influence each other (spatial dependence / spillovers)?
- What is the best prediction at unsampled locations?

---

## 2. Types of Spatial Data

| Data Type | Description | Example |
|-----------|-------------|---------|
| **Geostatistical (point-referenced)** | Observations at specific coordinates | Soil samples, weather stations, crime incidents |
| **Areal (lattice / aggregated)** | Data aggregated to regions | Census tracts, counties, ZIP codes, hospital admission rates by county |
| **Point pattern** | Locations of events in space | Tree locations, disease cases, retail store locations |
| **Spatial networks** | Data on roads, rivers, utility lines | Traffic flow, utility outages, shortest paths |

---

## 3. Essential Spatial Methods

### A. Spatial Autocorrelation (do nearby values resemble each other?)
| Method | Description | When to use |
|--------|-------------|-------------|
| **Moran's I** | Global measure of spatial autocorrelation (−1 to +1); positive = clustering, negative = dispersion | Overall spatial clustering in areal or point data |
| **Geary's C** | Alternative global autocorrelation measure; more sensitive to local differences | Complement to Moran's I |
| **Local Moran's I (LISA)** | Local indicator of spatial association; identifies hot spots and spatial outliers | Local clusters (high-high, low-low) and outliers (high-low, low-high) |
| **Getis-Ord Gi* / Gi** | Identifies statistically significant hot spots and cold spots | Hotspot analysis (e.g., crime, disease clusters) |
| **Join count statistic** | Spatial autocorrelation for binary variables | Adjacent presence/absence patterns |

### B. Spatial Interpolation (predicting at unsampled locations)
| Method | Description | When to use |
|--------|-------------|-------------|
| **Inverse Distance Weighting (IDW)** | Weighted average of nearby points; closer points weighted more | Simple interpolation; dense sampling |
| **Kriging** | Optimal interpolation based on spatial autocorrelation (variogram); provides prediction variance | Geostatistical data; when uncertainty estimates matter |
| **Ordinary / Universal / Indicator Kriging** | Kriging variants for different mean structures | Trend present (Universal), categorical thresholds (Indicator) |
| **Spline interpolation** | Smooth surface through points | Smooth continuous surfaces |

### C. Spatial Regression (modeling with spatial dependence)
| Method | Description | When to use |
|--------|-------------|-------------|
| **Spatial Lag Model (SLM / SAR)** | Includes a spatially lagged dependent variable ($W y$) | When outcomes at one location directly influence neighbors |
| **Spatial Error Model (SEM)** | Spatial correlation in the error term | When omitted spatially structured variables create correlated errors |
| **Geographically Weighted Regression (GWR)** | Local regression; coefficients vary by location | Non-stationary relationships (effects vary across space) |
| **Spatial Durbin Model (SDM)** | Includes spatial lags of both dependent and independent variables | Spatial spillovers in predictors |

### D. Point Pattern Analysis
| Method | Description | When to use |
|--------|-------------|-------------|
| **Nearest Neighbor Index (NNI)** | Compares observed mean nearest-neighbor distance to random (CSR) | Overall clustering vs. dispersion of points |
| **Ripley's K function / L function** | Examines clustering at multiple distance scales | Multi-scale point pattern analysis |
| **Quadrat analysis** | Divides region into quadrats; tests point counts against Poisson (CSR) | Simple CSR test |
| **Kernel Density Estimation (KDE)** | Smooth density surface of point locations | Visualizing intensity of events (e.g., crime hotspots) |

---

## 4. Essential Statistical Tests

| Test | Purpose | When to use |
|------|---------|-------------|
| **Moran's I test** | Significance of global spatial autocorrelation | Detecting overall clustering/dispersion |
| **Monte Carlo permutation test** | Significance of spatial statistics (Moran's I, LISA, Gi*) without normality assumptions | Small samples or non-normal spatial data |
| **Variogram modeling** | Fits theoretical model (spherical, exponential, Gaussian) to empirical semivariogram | Kriging; quantifies spatial range, sill, nugget |
| **Lagrange Multiplier (LM) tests** | Diagnose spatial lag vs. spatial error dependence in regression residuals | Choosing between SLM and SEM |
| **Likelihood Ratio Test** | Compare spatial vs. non-spatial models | Whether adding spatial terms improves fit |
| **Brunsdon / Fotheringham tests** | Test for parameter non-stationarity (GWR vs. global regression) | Whether local models outperform global |

---

## 5. Key Spatial Concepts

| Concept | Definition |
|---------|------------|
| **Spatial weights matrix (W)** | Encodes spatial relationships (neighbors, inverse distance, contiguity); rows standardized |
| **First law of geography** | "Everything is related to everything else, but near things are more related than distant things" (Tobler) |
| **Stationarity** | Spatial process has constant mean and covariance over space (geostatistics) |
| **Nugget** | Variance at zero distance (measurement error / microscale variation) |
| **Sill** | Variance at which semivariogram levels off (total spatial variance) |
| **Range** | Distance beyond which spatial correlation is negligible |
| **Modifiable Areal Unit Problem (MAUP)** | Results change depending on how spatial units are drawn/aggregated |
| **Ecological fallacy** | Inferring individual-level relationships from aggregated area-level data |
| **Edge effects** | Boundary locations have fewer neighbors, biasing spatial statistics |

---

## 6. Typical Workflow

1. **Map the data** — visualize points, areas, or rates on a map; inspect for obvious clusters/gaps.
2. **Define spatial weights** — choose contiguity (queen/rook), distance band, k-nearest neighbors, or inverse distance.
3. **Test for spatial autocorrelation** — Moran's I (global), LISA / Gi* (local).
4. **If autocorrelation present** — model it explicitly: spatial lag, spatial error, or GWR.
5. **If interpolating** — fit a variogram; choose ordinary/universal/indicator kriging; cross-validate predictions.
6. **If point pattern** — test CSR (nearest neighbor, Ripley's K); estimate intensity surface (KDE).
7. **Validate** — cross-validation, holdout locations, prediction error (RMSE, MAE), residual spatial autocorrelation check.
8. **Interpret & map** — map coefficients, predictions, residuals, and uncertainty.

---

## 7. Example Scenario

An epidemiologist studies asthma hospitalization rates across 200 census tracts.
- **Data**: areal data (tract-level hospitalization rates) with covariates (poverty %, pollution, smoking, age).
- **Global Moran's I** on rates = 0.34 (p < 0.001) → significant spatial clustering; high-rate tracts near high-rate tracts.
- **LISA map** identifies a "high-high" cluster in the industrial corridor and a "low-low" cluster in affluent suburbs.
- **Ordinary least squares (OLS)** regression shows significant residuals spatial autocorrelation (Moran's I on residuals = 0.21, p = 0.008) → OLS assumptions violated.
- **Spatial Error Model** selected (LM test significant for error, not lag) → poverty and pollution remain significant; spatial lambda = 0.42.
- **GWR** as sensitivity: effect of pollution varies across the city (stronger downwind).
- **Action**: target the industrial-corridor hot spot for air-quality intervention and mobile clinics.

---

## 8. Related Notes

- [[Cluster Analysis]] — both identify groups, but spatial clustering explicitly incorporates geographic proximity.
- [[Regression Analysis]] — spatial regression extends standard regression to spatially dependent data.
- [[Time Series Analysis]] — spatial statistics is the spatial analog of time series (dependence over distance instead of time).
- [[Multivariate Analysis]] — multivariate spatial methods exist (e.g., multivariate spatial regression).
- [[Predictive Analytics]] — kriging and spatial regression are spatial prediction tools.
- [[Experimental Design & A/B Testing]] — spatial designs (e.g., cluster-randomized by region) need spatial analysis to account for spatial correlation.
