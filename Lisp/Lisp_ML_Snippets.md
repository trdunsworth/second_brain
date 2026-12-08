---
type: reference
topic: Lisp machine-learning snippets — verified scicloj.ml, Axon, Cortex, fastmath, and Common Lisp ML recipes for classification, regression, clustering, neural nets, and model persistence
date: 2026-09-30
status: active
tags:
  - machine-learning
  - data-science
  - clojure
  - scicloj
  - lisp
---

# Lisp Machine-Learning Snippets

> Goal: copy-paste recipes for **modeling** — the step after [[Lisp_Data_Science_Snippets]] (wrangle) and [[Lisp_Data_Science_Snippets]] §9 (viz). Covers the scicloj stack (scicloj.ml, Axon, fastmath), Cortex, and Common Lisp alternatives.
> Related: [[Lisp_Data_Science_Snippets]] (load/wrangle first), [[Lisp_Resources]] §2 (library docs), [[Lisp_Project_Ideas]] Tier 2/3 (ports to try), [[Lisp_Testing.md]] §10 (model validation tests), [[Lisp_Deployment.md]] §7 (Lambda/container deployment)

---

## How to use this note

1. **§1 once** — dependency setup per dialect.
2. **§2–§5** — standard workflow: split → train → evaluate → persist.
3. **§6–§8** — specific model families (traditional, deep, probabilistic).
4. **§9** — model serving / deployment patterns.
5. Examples use **virtual data**; point at real `tc/dataset` frames from §2 of [[Lisp_Data_Science_Snippets]].

---

## 1. Dependencies

### Clojure — `deps.edn`

```clojure
{:paths ["src"]
 :deps {scicloj/tablecloth        {:mvn/version "8.024"}
        scicloj/scicloj.ml       {:mvn/version "0.1.0"}   ;; traditional ML
        org.cortex-ai/cortex     {:mvn/version "0.2.0"}   ;; neural nets (older, stable)
        io.github.axoni/axn      {:mvn/version "0.1.0"}   ;; Axon (new, ONNX, GPU)
        tech.v3.datatype/tech.v3.datatype {:mvn/version "0.2.0"} ; ndarray backend
        clojure2d/fastmath       {:mvn/version "0.3.0"}}}  ;; stats, distributions, linalg
```

```clojure
;; REPL bootstrap
(require '[tablecloth.api :as tc]
         '[tech.v3.datatype.functional :as dfn]
         '[scicloj.ml.classification :as clf]
         '[scicloj.ml.regression :as reg]
         '[scicloj.ml.clustering :as clust]
         '[scicloj.ml.preprocessing :as prep]
         '[scicloj.ml.evaluation :as eval]
         '[fastmath.core :as fm]
         '[fastmath.stats.distribution :as dist])
```

### Common Lisp — Quicklisp

```lisp
(ql:quickload :mgl)              ; MGL (neural nets, Boltzmann machines)
(ql:quickload :clml)             ; CLML (classification, regression, clustering)
(ql:quickload :cl-random-forest) ; Random forest
(ql:quickload :fastmath)         ; fastmath CL port (if available) / use lla + alexandria
(ql:quickload :mgl-pax)          ; documentation generator (for model introspection)
```

---

## 2. Train/Test Split & Preprocessing

### Clojure (scicloj.ml)

```clojure
;; Assume df is a tablecloth dataset with :target column
(def df (tc/dataset "data/your_data.csv" {:key-fn keyword}))

;; Split features / target
(def X (tc/drop-columns df [:target]))
(def y (tc/select-columns df [:target]))

;; Train/test split (stratified for classification)
(def splits (prep/train-test-split X y :test-size 0.2 :stratify y :seed 42))
(def X-train (get splits :X-train))
(def X-test  (get splits :X-test))
(def y-train (get splits :y-train))
(def y-test  (get splits :y-test))

;; Preprocessing pipeline (fit on train, transform both)
(def scaler (prep/standard-scaler))
(def scaler (prep/fit scaler X-train))
(def X-train-scaled (prep/transform scaler X-train))
(def X-test-scaled  (prep/transform scaler X-test))

;; Or: min-max, robust, one-hot encoder, label encoder, PCA
(def pca (prep/pca :n-components 10))
(def pca (prep/fit pca X-train-scaled))
(def X-train-pca (prep/transform pca X-train-scaled))
```

### Common Lisp (CLML)

```lisp
;; CLML uses data frames directly
(defparameter *data* (dfio:read-csv "data/your_data.csv"))
;; Manual split:
(defparameter *split-idx* (floor (* 0.8 (rows *data*))))
(defparameter *train* (subset *data* (range 0 *split-idx*)))
(defparameter *test*  (subset *data* (range *split-idx* (rows *data*))))

;; Standardize:
(defparameter *scaler* (clml.preprocessing:make-standard-scaler))
(clml.preprocessing:fit *scaler* (select *train* 'features))
(defparameter *train-scaled* (clml.preprocessing:transform *scaler* (select *train* 'features)))
```

---

## 3. Traditional ML (scicloj.ml)

### Classification

```clojure
;; Logistic Regression
(def lr (clf/logistic-regression :max-iter 1000 :C 1.0 :solver :lbfgs))
(def lr (clf/fit lr X-train-scaled y-train))
(def y-pred (clf/predict lr X-test-scaled))
(def y-proba (clf/predict-proba lr X-test-scaled)) ; probabilities

;; Random Forest
(def rf (clf/random-forest :n-estimators 200 :max-depth 10 :seed 42))
(def rf (clf/fit rf X-train-scaled y-train))
(def y-pred (clf/predict rf X-test-scaled))
(def importances (clf/feature-importances rf)) ; vector of importances

;; Gradient Boosting (XGBoost-style via scicloj.ml)
(def gb (clf/gradient-boosting :n-estimators 100 :learning-rate 0.1 :max-depth 5))
(def gb (clf/fit gb X-train-scaled y-train))

;; SVM
(def svm (clf/svc :C 1.0 :kernel :rbf :gamma :scale))
(def svm (clf/fit svm X-train-scaled y-train))

;; k-NN
(def knn (clf/knn :n-neighbors 5 :weights :distance))
(def knn (clf/fit knn X-train-scaled y-train))
```

### Regression

```clojure
;; Linear Regression
(def lin (reg/linear-regression :fit-intercept true))
(def lin (reg/fit lin X-train-scaled y-train))
(def y-pred (reg/predict lin X-test-scaled))

;; Ridge / Lasso / ElasticNet
(def ridge (reg/ridge :alpha 1.0))
(def lasso (reg/lasso :alpha 0.1))
(def enet  (reg/elastic-net :alpha 0.5 :l1-ratio 0.5))

;; Random Forest Regressor
(def rf-reg (reg/random-forest-regressor :n-estimators 200 :max-depth 10))
(def rf-reg (reg/fit rf-reg X-train-scaled y-train))

;; Gradient Boosting Regressor
(def gb-reg (reg/gradient-boosting-regressor :n-estimators 100 :learning-rate 0.1))
```

### Clustering

```clojure
;; K-Means
(def kmeans (clust/kmeans :n-clusters 4 :init :k-means++ :max-iter 300 :seed 42))
(def kmeans (clust/fit kmeans X-train-scaled))
(def labels (clust/predict kmeans X-test-scaled))
(def centers (clust/cluster-centers kmeans))
(def inertia (clust/inertia kmeans)) ; sum of squared distances

;; DBSCAN
(def dbscan (clust/dbscan :eps 0.5 :min-samples 5))
(def dbscan (clust/fit dbscan X-train-scaled))
(def labels (clust/labels dbscan))

;; Hierarchical / Agglomerative
(def agg (clust/agglomerative :n-clusters 4 :linkage :ward))
(def agg (clust/fit agg X-train-scaled))

;; Gaussian Mixture Model
(def gmm (clust/gaussian-mixture :n-components 4 :covariance-type :full :seed 42))
(def gmm (clust/fit gmm X-train-scaled))
(def labels (clust/predict gmm X-test-scaled))
(def proba (clust/predict-proba gmm X-test-scaled))
```

### Evaluation

```clojure
;; Classification metrics
(eval/accuracy y-test y-pred)
(eval/precision y-test y-pred :average :macro) ; :micro :weighted :binary
(eval/recall y-test y-pred :average :macro)
(eval/f1-score y-test y-pred :average :macro)
(eval/roc-auc y-test y-proba) ; needs probabilities
(eval/confusion-matrix y-test y-pred)
(eval/classification-report y-test y-pred)

;; Regression metrics
(eval/mean-squared-error y-test y-pred)
(eval/root-mean-squared-error y-test y-pred)
(eval/mean-absolute-error y-test y-pred)
(eval/r2-score y-test y-pred)
(eval/explained-variance-score y-test y-pred)

;; Clustering metrics (unsupervised)
(eval/silhouette-score X-test-scaled labels)
(eval/calinski-harabasz-score X-test-scaled labels)
(eval/davies-bouldin-score X-test-scaled labels)
```

### Cross-Validation & Hyperparameter Tuning

```clojure
;; k-fold CV
(def cv-scores (eval/cross-val-score lr X-train-scaled y-train :cv 5 :scoring :accuracy))
;; cv-scores is a vector of 5 scores

;; Grid Search (scicloj.ml 0.1.0+)
(def param-grid {:C [0.01 0.1 1 10 100]
                 :solver [:lbfgs :liblinear]})
(def grid (eval/grid-search (clf/logistic-regression) param-grid X-train-scaled y-train :cv 5))
(def best-model (get grid :best-estimator))
(def best-params (get grid :best-params))
(def best-score (get grid :best-score))

;; Random Search
(def param-dist {:C (dist/log-uniform 0.01 100)
                 :solver [:lbfgs :liblinear]})
(def rand (eval/random-search (clf/logistic-regression) param-dist X-train-scaled y-train
                              :n-iter 20 :cv 5 :seed 42))
```

---

## 4. Deep Learning

### Axon (Modern, ONNX, GPU via neanderthal/cuda)

```clojure
;; deps: {io.github.axoni/axn {:mvn/version "0.1.0"}
;;        tech.v3.datatype/tech.v3.datatype {:mvn/version "0.2.0"}}

(require '[axn.core :as axn]
         '[axn.layers :as layers]
         '[axn.losses :as losses]
         '[axn.optimizers :as opt]
         '[tech.v3.datatype :as dt])

;; Data: convert tablecloth → ndarray (tech.v3.datatype)
(def X-arr (dt/from-vec (mapv vec (tc/rows X-train-scaled)))) ; shape [n d]
(def y-arr (dt/from-vec (vec (tc/rows y-train))))             ; shape [n] or [n 1]

;; Model definition (functional, like PyTorch nn.Module)
(defn mlp-model [input-dim hidden-dim output-dim]
  (axn/sequential
    (layers/linear input-dim hidden-dim)
    (layers/relu)
    (layers/dropout 0.2)
    (layers/linear hidden-dim hidden-dim)
    (layers/relu)
    (layers/dropout 0.2)
    (layers/linear hidden-dim output-dim)))

(def model (mlp-model (dt/shape X-arr 1) 64 1)) ; regression: output-dim=1

;; Loss & optimizer
(def loss-fn losses/mse-loss)           ; or losses/cross-entropy-loss for classification
(def optimizer (opt/adam {:learning-rate 1e-3 :weight-decay 1e-4}))

;; Training loop
(defn train-step [model X y]
  (let [pred (axn/forward model X)
        loss (loss-fn pred y)
        grads (axn/gradients model loss)]
    (axn/update! optimizer model grads)
    loss))

;; Mini-batch training
(def batch-size 32)
(def n-epochs 50)
(dotimes [epoch n-epochs]
  (let [perm (shuffle (range (dt/shape X-arr 0)))]
    (doseq [start (range 0 (dt/shape X-arr 0) batch-size)]
      (let [idx (subvec perm start (min (+ start batch-size) (count perm)))
            X-batch (dt/get X-arr idx)
            y-batch (dt/get y-arr idx)]
        (train-step model X-batch y-batch))))
  (when (zero? (mod epoch 10))
    (println "Epoch" epoch "loss" (loss-fn (axn/forward model X-arr) y-arr))))

;; Evaluation
(def y-pred (axn/forward model (dt/from-vec (mapv vec (tc/rows X-test-scaled)))))

;; Save/load (ONNX-compatible)
(axn/save-model model "model.axn")
(def loaded-model (axn/load-model "model.axn" (mlp-model 10 64 1)))
```

### Cortex (Classic, Pure Clojure)

```clojure
;; deps: {org.cortex-ai/cortex {:mvn/version "0.2.0"}}

(require '[cortex.nn.layers :as layers]
         '[cortex.nn.network :as network]
         '[cortex.optimize :as optimize]
         '[cortex.loss :as loss])

;; Define network topology
(def topology
  [(layers/input 10)
   (layers/linear 64)
   (layers/relu)
   (layers/dropout 0.2)
   (layers/linear 64)
   (layers/relu)
   (layers/linear 1)
   (layers/identity)])

(def model (network/create-network topology))

;; Training
(def optimizer (optimize/adam {:learning-rate 0.001}))
(def loss-fn loss/mean-squared-error)

(def trained (network/train model
                            {:X X-train-arr :y y-train-arr}
                            {:X X-test-arr :y y-test-arr}
                            :optimizer optimizer
                            :loss-fn loss-fn
                            :batch-size 32
                            :epochs 50
                            :verbose true))

;; Predict
(def predictions (network/predict trained X-test-arr))
```

### Common Lisp (MGL)

```lisp
(ql:quickload :mgl)

;; Simple feedforward net
(defparameter *net*
  (mgl:make-bpn
   :inputs (mgl:make-input *n-features*)
   :hidden (list (mgl:make-hidden 64 :activation 'mgl:relu)
                 (mgl:make-hidden 64 :activation 'mgl:relu))
   :outputs (mgl:make-output 1 :activation 'mgl:identity)
   :loss 'mgl:mse))

;; Train
(mgl:train *net* *train-data* :epochs 50 :batch-size 32
           :optimizer (mgl:make-adam-optimizer :learning-rate 0.001))

;; Predict
(mgl:predict *net* *test-inputs*)
```

---

## 5. Probabilistic / Bayesian (fastmath + custom)

```clojure
;; Bayesian Linear Regression (fastmath distributions)
(require '[fastmath.stats.distribution :as dist]
         '[fastmath.core :as fm])

(defn bayesian-linear-regression [X y & {:keys [prior-mean prior-prec likelihood-prec] :or {prior-mean 0 prior-prec 1 likelihood-prec 1}}]
  ;; X: [n d], y: [n]
  (let [XTX (fm/mm (fm/transpose X) X)
        XTy (fm/mv (fm/transpose X) y)
        post-prec (fm/add (fm/scale prior-prec (fm/eye (count (first X)))) (fm/scale likelihood-prec XTX))
        post-cov (fm/inv post-prec)
        post-mean (fm/mv post-cov (fm/add (fm/scale prior-prec prior-mean) (fm/scale likelihood-prec XTy)))]
    {:mean post-mean :cov post-cov :precision post-prec}))

;; Posterior predictive
(defn posterior-predict [model X-new]
  (let [pred-mean (fm/mv X-new (:mean model))
        pred-var (fm/vadd (fm/mv (fm/mv X-new (:cov model)) (fm/transpose X-new))
                          (fm/scale (1/likelihood-prec) (fm/eye (count X-new))))]
    {:mean pred-mean :var pred-var}))

;; Gaussian Process (sketch - use fastmath.kernel)
(require '[fastmath.kernel :as kern])
(defn gp-predict [X-train y-train X-test & {:keys [length-scale noise] :or {length-scale 1.0 noise 1e-3}}]
  (let [K (kern/rbf X-train X-train :length-scale length-scale)
        K-s (kern/rbf X-test X-train :length-scale length-scale)
        K-ss (kern/rbf X-test X-test :length-scale length-scale)
        K-noise (fm/add K (fm/scale noise (fm/eye (count X-train))))
        alpha (fm/solve K-noise y-train)
        mean (fm/mv (fm/transpose K-s) alpha)
        cov (fm/sub K-ss (fm/mv (fm/mv K-s (fm/inv K-noise)) (fm/transpose K-s)))]
    {:mean mean :cov cov}))
```

---

## 6. Model Persistence & Deployment

### Clojure — scicloj.ml (joblib-style)

```clojure
;; Save/load traditional models
(require '[scicloj.ml.persistence :as persist])

(persist/save-model rf "models/random_forest.edn")
(def loaded-rf (persist/load-model "models/random_forest.edn"))

;; Axon: ONNX export (interoperable with Python, C#, etc.)
(axn/export-onnx model "model.onnx" {:input-shape [1 10]}) ; batch=1, features=10

;; Cortex: EDN serialization
(spit "model.edn" (pr-str trained))
(def loaded (read-string (slurp "model.edn")))

;; MGL (CL): save weights
(mgl:save-weights *net* "weights.lisp")
(mgl:load-weights *net* "weights.lisp")
```

### Serving Patterns

```clojure
;; 1. HTTP API (Ring + Jetty)
(ns ml-api.core
  (:require [ring.adapter.jetty :as jetty]
            [ring.util.response :as resp]
            [cheshire.core :as json]
            [scicloj.ml.persistence :as persist]))

(def model (persist/load-model "models/random_forest.edn"))

(defn predict-handler [request]
  (let [input (json/parse-string (:body request) true)
        X (tc/dataset {:features [(:features input)]}) ; single row
        pred (clf/predict model X)]
    (resp/response (json/generate-string {:prediction pred}))))

(defn -main []
  (jetty/run-jetty predict-handler {:port 3000 :join? false}))

;; 2. CLI tool (tools.build uberjar)
;; deps.edn :aliases {:uberjar {:main-opts ["-m" "ml-api.core"]}}
;; clj -T:build uberjar
;; java -jar target/ml-api.jar

;; 3. AWS Lambda (GraalVM native-image)
;; clj -P -A:native-image
;; native-image --no-fallback -jar target/ml-api.jar
```

---

## 7. Common Lisp Alternatives

| Library | Strength | Status |
|---------|----------|--------|
| **CLML** | Classic ML (trees, SVM, k-NN, NB, clustering) | Mature, pure CL |
| **MGL** | Neural nets, Boltzmann machines, RNNs | GPU via CUDA (MGL-MAT) |
| **CL-RANDOM-FOREST** | Fast random forest | Single-purpose |
| **LLA/BLAS** | Linear algebra backbone | Needed for performance |
| **ANTIMONY** | Probabilistic programming | Early stage |

```lisp
;; CLML example: Decision Tree
(ql:quickload :clml)
(defparameter *dt* (clml.decision-tree:make-decision-tree-classifier :max-depth 5))
(clml:train *dt* *train-features* *train-labels*)
(clml:predict *dt* *test-features*)

;; CLML: Naive Bayes
(defparameter *nb* (clml.naive-bayes:make-gaussian-naive-bayes))
(clml:train *nb* *train-features* *train-labels*)
```

---

## 8. Experiment Tracking & Reproducibility

```clojure
;; Minimal experiment log (append to file)
(defn log-experiment [{:keys [model-name params metrics timestamp git-sha]}]
  (spit "experiments.log"
        (str (json/generate-string
              (assoc params :model model-name :metrics metrics :timestamp timestamp :git-sha git-sha))
             "\n")
        :append true))

;; Usage:
(log-experiment {:model-name "rf"
                 :params {:n-estimators 200 :max-depth 10}
                 :metrics {:accuracy 0.92 :f1 0.91}
                 :timestamp (java.time.Instant/now)
                 :git-sha (sh "git" "rev-parse" "HEAD")})
```

```clojure
;; MLflow-style tracking (use python MLflow server, log from Clojure via HTTP)
;; Or: use `scicloj.ml.tracking` when available (roadmap item)
```

---

## 9. Gotchas

| Issue | Fix |
|-------|-----|
| **Class imbalance** | Use `:class-weight :balanced` in classifiers; `eval/balanced-accuracy-score` |
| **Categorical features** | `prep/one-hot-encoder` or `prep/ordinal-encoder` before modeling |
| **Data leakage** | Fit preprocessors **only on train**; `prep/fit` on train, `prep/transform` on test |
| **Lazy seqs in training** | Convert to ndarray/vec with `dt/from-vec` or `into []` before passing to Axon/Cortex |
| **GPU not detected** | Axon needs `tech.v3.datatype` with `neanderthal` backend; add `uncomplicate/neanderthal {:mvn/version "0.38.0"}` and CUDA drivers |
| **ONNX export fails** | Model must be static shape; avoid dynamic control flow in Axon model fn |
| **Random seeds** | Set `:seed` in all stochastic models; Clojure `rand` is not seeded globally — use `fastmath.random` for reproducible RNG |

---

## 10. Quick Reference Card

| Task | scicloj.ml | Axon | Cortex | CLML/MGL |
|------|------------|------|--------|----------|
| Linear/Logistic | `clf/logistic-regression` | custom layer | `layers/linear` | `clml.linear-model` |
| Tree/Forest | `clf/random-forest` | — | — | `clml.decision-tree` |
| Boosting | `clf/gradient-boosting` | — | — | — |
| SVM | `clf/svc` | — | — | `clml.svm` |
| k-NN | `clf/knn` | — | — | `clml.knn` |
| K-Means | `clust/kmeans` | — | — | `clml.kmeans` |
| DBSCAN | `clust/dbscan` | — | — | — |
| MLP | — | `axn/sequential` + `layers/linear` | `layers/linear` + `layers/relu` | `mgl:make-bpn` |
| CNN/RNN | — | `layers/conv2d` `layers/lstm` | `layers/conv2d` | `mgl:make-convolution` |
| Save model | `persist/save-model` | `axn/save-model` / ONNX | `spit` EDN | `mgl:save-weights` |
| GPU | — | ✅ (neanderthal) | ❌ | ✅ (MGL-MAT) |

---

## What's Next

- **`Lisp_Testing.md`** — property-based testing for ML pipelines, `test.check` generators for synthetic data
- **`Lisp_Deployment.md`** — uberjars, GraalVM native-image, Docker, `tools.build`, systemd, Lambda
- **`Lisp_Database_Access.md`** — feature stores, DuckDB/PostgreSQL for training data, model registry tables
- **`Lisp_Python_Interop.md`** — `libpython-clj2` for scikit-learn/PyTorch escape hatch

---

## Resources

- [scicloj.ml docs](https://github.com/scicloj/scicloj.ml) — API reference
- [Axon docs](https://github.com/axoni/axn) — ONNX, GPU, deployment
- [Cortex docs](https://github.com/originrose/cortex) — pure CLJ neural nets
- [fastmath](https://github.com/clojure2d/fastmath) — stats, distributions, linalg, kernels
- [clojure-data-scrapbook ML chapter](https://scicloj.github.io/clojure-data-scrapbook/) — end-to-end examples
- [MGL manual](https://melisgl.github.io/mgl/) — CL neural nets
- [CLML docs](https://github.com/melisgl/clml) — CL traditional ML