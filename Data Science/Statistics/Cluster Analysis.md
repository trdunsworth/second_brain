# Cluster Analysis

Cluster analysis (or **clustering**) is an unsupervised learning technique that groups observations into clusters so that observations within the same cluster are similar to each other and dissimilar to observations in other clusters. It answers **"how do observations naturally group together?"** Unlike classification, there are **no predefined labels**.

## 1. Goal & Key Questions

- Do the observations form distinct groups?
- How many clusters exist?
- Which observations belong together?
- What characteristics define each cluster (cluster profiling)?
- Can clustering reveal segments for targeted action (marketing, treatment, anomaly detection)?

---

## 2. Essential Clustering Methods

### A. Centroid-Based Clustering
| Method | Description | When to use |
|--------|-------------|-------------|
| **k-Means** | Partitions data into k clusters by minimizing within-cluster sum of squares; assigns points to nearest centroid | Spherical clusters; large datasets; when k is known or can be estimated |
| **k-Medoids (PAM)** | Like k-means but uses actual data points as cluster centers (medoids) | Robust to outliers; non-Euclidean distances |
| **k-Means++** | Smart initialization for k-means to improve convergence and result quality | Default k-means initialization |

### B. Hierarchical Clustering
| Method | Description | When to use |
|--------|-------------|-------------|
| **Agglomerative (bottom-up)** | Starts with each point as its own cluster, merges closest pairs iteratively | Small-to-medium datasets; dendrogram visualization; no need to pre-specify k |
| **Divisive (top-down)** | Starts with one cluster, recursively splits | Less common; computationally expensive |
| **Linkage criteria**: Single, Complete, Average, Ward's | Determines distance between clusters | Ward's minimizes variance (good for compact clusters); single chaining risk |

### C. Density-Based Clustering
| Method | Description | When to use |
|--------|-------------|-------------|
| **DBSCAN** | Groups points in dense regions; marks low-density points as noise | Arbitrary-shaped clusters; automatic k detection; noise/outlier identification |
| **OPTICS** | Extension of DBSCAN that handles varying densities | Clusters with varying density |
| **HDBSCAN** | Hierarchical DBSCAN with cluster stability | Robust density-based clustering; good for varying cluster sizes |

### D. Distribution-Based Clustering
| Method | Description | When to use |
|--------|-------------|-------------|
| **Gaussian Mixture Models (GMM)** | Assumes data generated from a mixture of Gaussian distributions; soft clustering (probabilities) | Overlapping clusters; when you need cluster membership probabilities |
| **Expectation-Maximization (EM)** | Algorithm used to fit GMM parameters | Underlying GMM fitting |

### E. Spectral & Other Methods
| Method | Description | When to use |
|--------|-------------|-------------|
| **Spectral Clustering** | Uses eigenvalues of similarity matrix to partition graph | Non-convex cluster shapes; image segmentation |
| **Mean Shift** | Iteratively shifts points toward mode of density | No need to specify k; computer vision |
| **BIRCH / CLARANS** | Designed for very large datasets | Massive-scale clustering |

---

## 3. Essential Evaluation Methods (Internal & Relative)

Since no labels exist, validation relies on internal structure:

| Method | Description | When to use |
|--------|-------------|-------------|
| **Elbow method** | Plot within-cluster sum of squares (WCSS) vs. k; look for the "elbow" | Choosing k for k-means |
| **Silhouette score** | Measures how similar a point is to its own cluster vs. next nearest cluster (−1 to +1) | Comparing clusterings; validating k |
| **Calinski-Harabasz index** | Ratio of between-cluster to within-cluster dispersion | General-purpose cluster validity |
| **Davies-Bouldin index** | Average similarity between each cluster and its most similar counterpart (lower is better) | Cluster separation assessment |
| **Dendrogram** | Tree diagram showing hierarchical merges/splits | Choosing cut height in hierarchical clustering |
| **Gap statistic** | Compares WCSS to a null reference distribution | Choosing k; more rigorous than elbow |
| **Silhouette plot** | Visualizes silhouette scores per sample per cluster | Interpreting cluster quality |
| **Bootstrap cluster stability** | Resample data and check cluster reproducibility | Assessing reliability of clusters |

### External Validation (when true labels exist)
| Method | Description |
|--------|-------------|
| **Adjusted Rand Index (ARI)** | Similarity between predicted clusters and true labels, adjusted for chance |
| **Normalized Mutual Information (NMI)** | Information shared between predicted clusters and true labels |
| **Fowlkes-Mallows Index** | Geometric mean of precision and recall of cluster pairs |

---

## 4. Essential Preprocessing & Diagnostics

| Step | Purpose |
|------|---------|
| **Scaling / standardization** | Clustering is distance-based; standardize variables (z-score) so no variable dominates due to scale |
| **Distance metric** | Euclidean (default), Manhattan, cosine (text), Gower (mixed types), Mahalanobis (correlated variables) |
| **Dimensionality reduction** | PCA or t-SNE/UMAP before clustering to reduce noise and the "curse of dimensionality" |
| **Outlier handling** | Outliers can distort centroids and distances; consider robust methods (k-medoids, DBSCAN) |
| **Categorical variables** | Use Gower distance or encode appropriately; k-means assumes continuous variables |

---

## 5. Typical Workflow

1. **Prepare data** — handle missing values, encode categorical variables, standardize continuous variables, remove extreme outliers.
2. **Choose a distance metric** — Euclidean for continuous, Gower for mixed, cosine for text.
3. **Select a clustering algorithm** — k-means (spherical, known k), hierarchical (small data, dendrogram), DBSCAN/HDBSCAN (arbitrary shape, noise), GMM (soft assignments).
4. **Determine number of clusters k** — elbow method, silhouette score, gap statistic, dendrogram cut height.
5. **Run clustering** — assign cluster labels to each observation.
6. **Validate internally** — silhouette score, Calinski-Harabasz, Davies-Bouldin, stability via bootstrap.
7. **Profile clusters** — describe each cluster by variable means/medians; give clusters meaningful names.
8. **Interpret & act** — use segments for marketing, treatment tailoring, anomaly detection, or feature engineering.

---

## 6. Example Scenario

A retailer segments 50,000 customers using annual spend, purchase frequency, and product-category mix.
- **Preprocessing**: Standardize all three variables; handle 3% missing category data with mode imputation.
- **Method**: k-means with k = 4 (chosen via elbow method and silhouette score = 0.51).
- **Clusters found**:
  1. "High-Value Loyalists" — high spend, high frequency, diverse categories (18%).
  2. "Bargain Hunters" — low spend, high frequency, sale categories only (32%).
  3. "Occasional Big-Spenders" — high spend, low frequency, electronics/furniture (22%).
  4. "Inactive / At-Risk" — low spend, low frequency (28%).
- **Validation**: Silhouette = 0.51 (reasonable structure); bootstrap stability > 0.80 for all clusters.
- **Action**: Target "Inactive / At-Risk" with win-back campaigns; reward "High-Value Loyalists."

---

## 7. Related Notes

- [[Classification Analysis]] — supervised counterpart (labels known vs. unknown).
- [[Dimensionality Reduction & Factor Analysis]] — often used before clustering to reduce noise and dimensions.
- [[Exploratory Data Analysis (EDA)]] — clustering is an exploratory technique for finding structure.
- [[Predictive Analytics]] — cluster labels can be used as features in predictive models.
- [[Correlation Analysis]] — distance/similarity in clustering relies on variable relationships.
