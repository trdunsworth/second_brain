# Dimensionality Reduction & Factor Analysis

Dimensionality reduction and factor analysis are multivariate techniques that **simplify high-dimensional data** by identifying a smaller set of underlying components or factors that capture most of the information. They answer **"which underlying factors drive the data?"** and **"can we represent many variables with fewer variables without losing important structure?"**

## 1. Goal & Key Questions

- Can dozens of variables be summarized by a few components/factors?
- What latent constructs explain the correlations among observed variables?
- Which variables contribute most to each underlying dimension?
- Can we visualize high-dimensional data in 2 or 3 dimensions?
- How many components/factors should be retained?

---

## 2. Essential Methods

### A. Principal Component Analysis (PCA)
| Method | Description | When to use |
|--------|-------------|-------------|
| **PCA (uncorrelated components)** | Linear combinations of original variables capturing maximum variance; components are orthogonal | Data reduction, visualization, preprocessing before clustering/regression; no assumption about latent structure |
| **Kernel PCA** | Non-linear PCA using kernel trick | Non-linear manifold structure |
| **Sparse PCA** | PCA with sparsity constraint on loadings | Interpretable components with few non-zero weights |
| **Incremental PCA** | PCA for very large datasets (mini-batch) | Big data that doesn't fit in memory |

### B. Factor Analysis
| Method | Description | When to use |
|--------|-------------|-------------|
| **Exploratory Factor Analysis (EFA)** | Discovers latent factors without pre-specified structure | Theory development; discovering constructs from data |
| **Confirmatory Factor Analysis (CFA)** | Tests whether data fit a pre-specified factor structure | Theory validation; part of Structural Equation Modeling (SEM) |
| **Principal Axis Factoring (PAF)** | Extracts factors based on shared (common) variance | When unique variance/error should be excluded |
| **Maximum Likelihood Factor Analysis** | Estimates factors via ML; provides fit statistics and significance tests | When you want formal model-fit inference |
| **Principal Component Factoring** | Uses PCA to extract factors | Simpler extraction; common default |

### C. Non-Linear / Manifold Dimensionality Reduction (visualization-focused)
| Method | Description | When to use |
|--------|-------------|-------------|
| **t-SNE** | Non-linear; preserves local neighborhood structure | Visualizing high-dimensional data in 2D/3D; not for feature extraction |
| **UMAP** | Faster than t-SNE; preserves global and local structure | Large datasets; general-purpose non-linear reduction |
| **MDS (Multidimensional Scaling)** | Preserves pairwise distances in low dimensions | Dissimilarity/similarity data; perceptual mapping |
| **Isomap / LLE** | Manifold learning for non-linear structure | Non-linear manifolds |

### D. Supervised Dimensionality Reduction
| Method | Description | When to use |
|--------|-------------|-------------|
| **Linear Discriminant Analysis (LDA)** | Finds projections maximizing class separation | Classification preprocessing; supervised reduction |
| **Partial Least Squares (PLS)** | Finds components predicting both X and Y | Many collinear predictors; small n, large p |

---

## 3. Essential Statistical Tests & Criteria

### Deciding How Many Components/Factors to Retain
| Method | Description | Rule of Thumb |
|--------|-------------|-------------|
| **Kaiser criterion (Eigenvalue > 1)** | Retain components with eigenvalues greater than 1 | Common default; tends to overextract |
| **Scree plot** | Plot eigenvalues vs. component number; look for the "elbow" | Visual; retain components before the elbow |
| **Parallel analysis** | Compare observed eigenvalues to eigenvalues from random data | Retain components exceeding random; **most accurate** |
| **Velicer's MAP test** | Minimum Average Partial correlation | Retain until average squared partial correlation rises |
| **Kaiser-Meyer-Olkin (KMO)** | Measures sampling adequacy | KMO > 0.6 (acceptable), > 0.8 (meritorious) |
| **Bartlett's test of sphericity** | Tests whether correlation matrix is an identity matrix | Significant (p < 0.05) → factor analysis appropriate |
| **Hull method** | Compares observed to random data across multiple criteria | Robust number-of-components selection |

### Factor Rotation
| Method | Description | When to use |
|--------|-------------|-------------|
| **Orthogonal rotation (Varimax, Quartimax)** | Factors remain uncorrelated | When constructs are expected to be independent |
| **Oblique rotation (Promax, Oblimin)** | Factors allowed to correlate | When constructs are expected to relate (most psychological/social constructs) |

### Model Fit (for CFA / ML Factor Analysis)
| Index | Description | Acceptable Cutoff |
|-------|-------------|-------------------|
| **Chi-square test** | Exact fit test (sensitive to sample size) | Non-significant (rare with large n) |
| **RMSEA** | Root Mean Square Error of Approximation | < 0.08 (good: < 0.05) |
| **CFI** | Comparative Fit Index | > 0.90 (good: > 0.95) |
| **TLI** | Tucker-Lewis Index | > 0.90 (good: > 0.95) |
| **SRMR** | Standardized Root Mean Square Residual | < 0.08 |

---

## 4. Essential Outputs & Interpretation

| Output | Meaning |
|--------|---------|
| **Eigenvalue** | Amount of variance explained by a component/factor. |
| **Proportion of variance** | Percentage of total variance explained by each component; cumulative proportion shows total reduction. |
| **Component / Factor loadings** | Correlation between each original variable and each component/factor; indicates which variables define the dimension. |
| **Communality** | Proportion of each variable's variance explained by the retained factors. |
| **Uniqueness** | Variance specific to a variable or error (1 − communality). |
| **Factor score coefficients** | Weights to compute factor scores for each observation. |
| **Rotated component matrix** | Loadings after rotation for easier interpretation. |
| **Biplot / scree plot** | Visualizations of components and variable contributions. |

---

## 5. Typical Workflow

1. **Assess suitability** — KMO (> 0.6), Bartlett's test of sphericity (significant), correlation matrix with several r > 0.3.
2. **Choose PCA vs. Factor Analysis** — PCA for pure data reduction/prediction; Factor Analysis for discovering latent constructs/theory.
3. **Extract components/factors** — via PCA, PAF, or Maximum Likelihood.
4. **Decide how many to retain** — parallel analysis (preferred), scree plot, Kaiser criterion.
5. **Rotate** — Varimax (orthogonal) if factors independent; Promax/Oblimin (oblique) if related.
6. **Interpret** — name each factor based on variables with high loadings (typically |loading| > 0.4 or 0.5).
7. **Check reliability** — Cronbach's alpha for each factor scale (see [[Reliability Analysis]]).
8. **Compute factor scores** — use regression/Bartlett/Anderson-Rubin methods for downstream analysis.
9. **Validate** — split-sample EFA/CFA, cross-validation, fit indices (RMSEA, CFI, TLI) for CFA.

---

## 6. Example Scenario

A researcher administers a 20-item workplace satisfaction survey to 500 employees.
- **Suitability**: KMO = 0.87 (meritorious); Bartlett's test p < 0.001 → factor analysis appropriate.
- **Extraction**: PCA with oblique rotation (Promax; constructs expected to correlate).
- **Number of factors**: Parallel analysis suggests 4 factors; scree plot elbow at 4; cumulative variance = 62%.
- **Rotated loadings reveal 4 factors**:
  1. **Compensation & Benefits** — pay, bonus, benefits (loadings 0.68–0.84).
  2. **Work-Life Balance** — hours, flexibility, remote work (loadings 0.71–0.88).
  3. **Supervisor Support** — feedback, recognition, trust (loadings 0.66–0.82).
  4. **Career Growth** — training, promotion, learning (loadings 0.63–0.79).
- **Reliability**: Cronbach's alpha 0.79–0.89 for each factor (acceptable to good).
- **Use**: Factor scores computed per employee; used as predictors in a regression model predicting turnover intent.

---

## 7. Related Notes

- [[Multivariate Analysis]] — PCA/factor analysis are core multivariate structure methods.
- [[Cluster Analysis]] — both reduce complexity; PCA reduces variables, clustering reduces observations.
- [[Correlation Analysis]] — correlation matrices are the input to PCA/factor analysis.
- [[Reliability Analysis]] — Cronbach's alpha checks internal consistency of factor scales.
- [[Structural Equation Modeling]] — CFA is a component of SEM.
- [[Exploratory Data Analysis (EDA)]] — dimensionality reduction is an exploratory visualization tool.
