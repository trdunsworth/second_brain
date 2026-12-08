---
type: reference
topic: Lisp testing patterns — Clojure (clojure.test, test.check), Common Lisp (FiveAM, Prove, Parachute), Racket (rackunit), property-based testing, REPL-driven TDD, CI integration
date: 2026-09-30
status: active
tags:
  - testing
  - tdd
  - clojure
  - common-lisp
  - racket
  - lisp
---

# Lisp Testing

> Goal: testing patterns that match the **REPL-driven workflow** — write a test, run it in the REPL, make it pass, repeat. Covers unit, integration, property-based, and snapshot testing across dialects.
> Related: [[Lisp_Data_Science_Snippets]] (data pipeline tests), [[Lisp_ML_Snippets]] (model validation tests), [[Lisp_Project_Ideas]] Tier 3 (CLI tools need tests), [[Lisp_Deployment.md]] (CI pipeline runs tests before deploy)

---

## 1. The REPL-Driven Testing Loop

```
1. Write failing test in editor
2. Eval test form → see failure in REPL
3. Write implementation in editor
4. Eval implementation form
5. Re-eval test → passes
6. Refactor → re-eval test → still passes
7. Commit
```

**Key principle**: Tests are *code you evaluate*, not a separate "test runner" phase. Keep the REPL alive.

---

## 2. Clojure — `clojure.test` (Built-in)

### Basic Syntax

```clojure
(ns my.core-test
  (:require [clojure.test :refer :all]
            [my.core :refer :all]))

(deftest addition-test
  (testing "basic arithmetic"
    (is (= 4 (+ 2 2)))
    (is (= 0 (+ -1 1)))))

(deftest string-test
  (testing "string operations"
    (is (= "hello world" (str "hello " "world")))
    (is (re-find #"hello" "hello world"))))

;; Run all tests in namespace
(run-tests 'my.core-test)

;; Run specific test
(test-var #'addition-test)
```

### Fixtures

```clojure
(use-fixtures
  :once   ; runs once per namespace
  (fn [f] (setup-db) (f) (teardown-db)))

(use-fixtures
  :each   ; runs before/after each test
  (fn [f] (with-redefs [config {:env :test}] (f))))
```

### Async Testing

```clojure
(deftest async-test
  (async done
    (go
      (let [result (<! (async-operation))]
        (is (= :expected result))
        (done)))))
```

---

## 3. Clojure — Property-Based Testing (`test.check`)

```clojure
(ns my.prop-test
  (:require [clojure.test :refer :all]
            [clojure.test.check :as tc]
            [clojure.test.check.generators :as gen]
            [clojure.test.check.properties :as prop]))

;; Generator for sorted vectors of ints
(def sorted-int-vec
  (gen/fmap sort (gen/vector gen/int)))

;; Property: reverse . reverse = identity
(def prop-reverse-involution
  (prop/for-all [v sorted-int-vec]
    (= v (-> v reverse reverse))))

;; Quick check (returns map with :result, :num-tests, :seed)
(tc/quick-check 100 prop-reverse-involution)

;; As a deftest (integrates with clojure.test)
(deftest reverse-involution
  (is (= true (:result (tc/quick-check 200 prop-reverse-involution)))))

;; Shrinking: on failure, test.check finds minimal counterexample
(def prop-sort-idempotent
  (prop/for-all [v (gen/vector gen/int)]
    (= (sort v) (sort (sort v)))))
```

### Custom Generators

```clojure
;; Domain-specific generators
(defn email-gen []
  (gen/fmap
    (fn [[local domain]] (str local "@" domain))
    (gen/tuple (gen/string-alphanumeric) (gen/string-alphanumeric))))

(defn user-gen []
  (gen/fmap
    (fn [[name email age]] {:name name :email email :age age})
    (gen/tuple (gen/string-alphanumeric) (email-gen) (gen/int 0 120))))

;; Use in property
(prop/for-all [u (user-gen)]
  (valid-user? u))
```

### Data Pipeline Property Tests

```clojure
;; Tablecloth pipeline properties
(defn pipeline-prop []
  (prop/for-all [df (tc-gen/dataset-gen {:rows (gen/int 1 100) :cols [:a :b :c]})]
    (let [result (-> df
                     (tc/select-columns [:a :b])
                     (tc/add-column :sum #(+ (:a %) (:b %)))
                     (tc/select-rows #(> (:sum %) 10)))]
      (every? #(> (:sum %) 10) (tc/rows result)))))

(tc/quick-check 100 (pipeline-prop))
```

---

## 4. Common Lisp — FiveAM (Standard)

### Basic Syntax

```lisp
(ql:quickload "fiveam")

(defpackage :my-tests
  (:use :cl :fiveam))

(in-package :my-tests)

(def-suite my-suite)
(in-suite my-suite)

(test arithmetic
  (is (= 4 (+ 2 2)))
  (is (= 0 (+ -1 1)))
  (is-true (evenp 4))
  (signals error (/ 1 0)))

(test strings
  (is (string= "hello world" (concatenate 'string "hello " "world")))
  (is (search "hello" "hello world")))

;; Run
(run! 'my-suite)
;; Or specific test
(run! 'arithmetic)
```

### Fixtures

```lisp
(def-fixture database-fixture ()
  (setup-db)
  (unwind-protect
      (&body)
    (teardown-db)))

(with-fixture database-fixture
  (test db-test
    (is (= 1 (count-users)))))
```

### Test Organization

```lisp
;; Parent suite with children
(def-suite core-suite)
(def-suite math-suite :in core-suite)
(def-suite io-suite :in core-suite)

(in-suite math-suite)
(test addition ...)
(test subtraction ...)

(in-suite io-suite)
(test read-file ...)
(test write-file ...)

;; Run all
(run! 'core-suite)
```

---

## 5. Common Lisp — Prove (Pretty Output)

```lisp
(ql:quickload "prove")

(plan 3)

(is (+ 1 1) 2)
(is (* 2 3) 6)
(ok (evenp 4) "4 is even")

(finalize)

;; Output:
;; .. .
;; ok 1 - (+ 1 1) = 2
;; ok 2 - (* 2 3) = 6
;; ok 3 - 4 is even
;; 1..3
```

### Subtests

```lisp
(subtest "arithmetic"
  (is (= 1 1))
  (is (= 2 (+ 1 1))))

(subtest "strings"
  (is (string= "a" "a")))
```

---

## 6. Common Lisp — Parachute (Modern, Extensible)

```lisp
(ql:quickload "parachute")

(defpackage :my-tests
  (:use :cl :parachute))

(in-package :my-tests)

(define-test addition
  (is (= 4 (+ 2 2))))

(define-test strings
  (is (string= "hello" "hello")))

;; Run with pretty output
(test 'my-tests)
```

---

## 7. Common Lisp — Property-Based (`cl-quickcheck`)

```lisp
(ql:quickload "cl-quickcheck")

(in-package :cl-quickcheck)

;; Define property
(defproperty reverse-involution ()
  ((v (list-of integer)))
  (equal v (reverse (reverse v))))

;; Run
(quickcheck 'reverse-involution)

;; With custom generator
(defgenerator user-gen ()
  (bind ((name (string-of alphanumeric-char))
         (age (integer-in-range 0 120)))
    (list :name name :age age)))

(defproperty user-valid ()
  ((u user-gen))
  (valid-user-p u))
```

---

## 8. Racket — `rackunit`

```racket
#lang racket

(require rackunit)

(define-suite my-suite)

(test-case "arithmetic"
  (check-equal? (+ 2 2) 4)
  (check-equal? (+ -1 1) 0)
  (check-true (even? 4))
  (check-exn exn:fail? (lambda () (/ 1 0))))

(test-case "strings"
  (check-equal? (string-append "hello " "world") "hello world")
  (check-match #rx"hello" "hello world"))

;; Run
(run-tests my-suite)
```

### Property-Based (`rackunit` + `quickcheck`)

```racket
#lang racket

(require rackunit
         quickcheck)

(define (reverse-involution-prop)
  (for-all ((v (listof integer)))
    (equal? v (reverse (reverse v)))))

(check-property reverse-involution-prop)
```

---

## 9. Testing Data Pipelines (Clojure + tablecloth)

```clojure
(ns my.data-test
  (:require [clojure.test :refer :all]
            [tablecloth.api :as tc]
            [tech.v3.datatype.functional :as dfn]
            [clojure.test.check :as tc]
            [clojure.test.check.generators :as gen]))

;; Test data generator
(defn test-dataset [rows]
  (tc/dataset {:id (range rows)
               :value (repeatedly rows #(rand-int 100))
               :category (repeatedly rows #(nth [:a :b :c] (rand-int 3)))}))

(deftest pipeline-shape-preserved
  (let [df (test-dataset 100)
        result (-> df
                   (tc/select-columns [:id :value])
                   (tc/add-column :doubled #(* 2 (:value %))))]
    (is (= 100 (tc/row-count result)))
    (is (= #{:id :value :doubled} (set (tc/columns result :as-map))))))

(deftest aggregation-correct
  (let [df (test-dataset 1000)
        agg (-> df
                (tc/group-by :category)
                (tc/aggregate {:mean-val #(dfn/mean (:value %))
                               :count tc/row-count})
                (tc/without-grouping->))]
    (is (= 3 (tc/row-count agg))) ; 3 categories
    (is (every? #(> (:mean-val %) 0) (tc/rows agg)))))

;; Property: group-by + aggregate = manual group + reduce
(def prop-group-aggregate-equiv
  (prop/for-all [df (tc-gen/dataset-gen {:rows (gen/int 1 50) :cols [:cat :val]})]
    (let [auto (-> df (tc/group-by :cat) (tc/aggregate {:sum #(dfn/sum (:val %))}) (tc/without-grouping->))
          manual (->> df
                      (tc/rows)
                      (group-by :cat)
                      (map (fn [[k rows]] {:cat k :sum (dfn/sum (map :val rows))}))
                      (into []))]
      (= (sort-by :cat (tc/rows auto))
         (sort-by :cat manual)))))

(tc/quick-check 100 prop-group-aggregate-equiv)
```

---

## 10. Testing ML Models

```clojure
(ns my.ml-test
  (:require [clojure.test :refer :all]
            [scicloj.ml.classification :as clf]
            [scicloj.ml.evaluation :as eval]
            [tablecloth.api :as tc]))

(deftest model-trains-without-error
  (let [df (tc/dataset {:x1 (repeatedly 100 #(rand))
                        :x2 (repeatedly 100 #(rand))
                        :y (repeatedly 100 #(rand-nth [0 1]))})
        X (tc/drop-columns df [:y])
        y (tc/select-columns df [:y])
        model (clf/logistic-regression :max-iter 100)]
    (is (nil? (clf/fit model X y)))))

(deftest model-predicts-correct-shape
  (let [df (tc/dataset {:x1 (repeatedly 50 #(rand))
                        :x2 (repeatedly 50 #(rand))
                        :y (repeatedly 50 #(rand-nth [0 1]))})
        X (tc/drop-columns df [:y])
        y (tc/select-columns df [:y])
        model (-> (clf/logistic-regression :max-iter 100)
                  (clf/fit X y))
        preds (clf/predict model X)]
    (is (= 50 (count preds)))))

(deftest model-better-than-random
  (let [df (tc/dataset {:x (repeatedly 200 #(rand))
                        :y (repeatedly 200 #(if (< (rand) 0.7) 1 0))}) ; imbalanced
        X (tc/drop-columns df [:y])
        y (tc/select-columns df [:y])
        model (-> (clf/random-forest :n-estimators 50)
                  (clf/fit X y))
        preds (clf/predict model X)
        acc (eval/accuracy y preds)]
    (is (> acc 0.7)))) ; should beat majority class baseline
```

---

## 11. Snapshot Testing

```clojure
;; Clojure: using `clojure.test` + `cheshire` for JSON snapshots
(ns my.snapshot-test
  (:require [clojure.test :refer :all]
            [cheshire.core :as json]))

(def snapshots (atom {}))

(defmacro defsnapshot [name form]
  `(deftest ~name
     (let [result# ~form
           expected# (get @snapshots '~name)]
       (if expected#
         (is (= expected# result#) (str "Snapshot mismatch for " '~name))
         (do
           (swap! snapshots assoc '~name result#)
           (println "Created snapshot:" '~name)
           (is true))))))

;; Usage:
(defsnapshot api-response
  (my-api/handle-request {:method :get :uri "/users"}))

;; Update snapshots: run with `UPDATE_SNAPSHOTS=true` env var
```

---

## 12. CI Integration

### GitHub Actions (Clojure)

```yaml
# .github/workflows/test.yml
name: Test
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '21'
      - name: Install Clojure
        run: |
          curl -L -O https://github.com/clojure/brew-install/releases/latest/download/linux-install.sh
          chmod +x linux-install.sh
          sudo ./linux-install.sh
      - name: Run tests
        run: clj -X:test
```

### GitHub Actions (Common Lisp)

```yaml
# .github/workflows/test.yml
name: Test
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        lisp: [sbcl, ccl]
    steps:
      - uses: actions/checkout@v4
      - name: Install Lisp
        uses: lisp-actions/setup-lisp@v1
        with:
          lisp: ${{ matrix.lisp }}
      - name: Run tests
        run: |
          sbcl --no-sysinit --no-userinit \
               --load quicklisp.lisp \
               --eval '(ql:quickload :my-system)' \
               --eval '(fiveam:run! :my-tests)' \
               --eval '(sb-ext:exit :code (if (fiveam:run! :my-tests) 0 1))'
```

### Roswell (CL CI helper)

```bash
# Install roswell
curl -L https://github.com/roswell/roswell/releases/latest/download/roswell-23.09.14.117-linux-x64.tar.gz | tar xz
export PATH=$PATH:~/roswell/bin

# Run tests
ros -Q -e "(ql:quickload :my-system)" -e "(fiveam:run! :my-tests)"
```

---

## 13. REPL-Driven TDD Workflow

### Clojure (Conjure/CIDER)

```clojure
;; 1. In test file, write failing test
(deftest new-feature-test
  (is (= :expected (my-fn :input))))

;; 2. C-c C-c (CIDER) / :ConjureEvalCurrentForm (Conjure) → see failure

;; 3. In src file, write implementation
(defn my-fn [x] :expected)

;; 4. C-c C-k (compile buffer) / :ConjureEvalBuf

;; 5. Re-run test: C-c C-t t (CIDER) / :ConjureRunCurrentTest (Conjure)
```

### Common Lisp (SLIME/SLY)

```lisp
;; 1. In test file
(in-package :my-tests)
(test new-feature
  (is (eq :expected (my-fn :input))))

;; 2. C-c C-c (compile test) → see failure in REPL

;; 3. In src file
(defun my-fn (x) :expected)

;; 4. C-c C-c (compile defun)

;; 5. C-c C-t (run test under point) or ,r (SLIME minibuffer)
```

---

## 14. Coverage

### Clojure (`clj-kondo` + `cloverage`)

```clojure
;; deps.edn
{:aliases {:test {:extra-deps {cloverage/cloverage {:mvn/version "1.3.0"}}
                  :main-opts ["-m" "cloverage.main"]}}}

;; Run
clj -X:test

;; Output: target/coverage/index.html
```

### Common Lisp (`cl-coveralls`, `sb-cover`)

```lisp
(ql:quickload "sb-cover")
(sb-cover:start)
;; Run tests
(sb-cover:report "/tmp/coverage/")
```

---

## 15. Quick Reference

| Task | Clojure | Common Lisp | Racket |
|------|---------|-------------|--------|
| Unit test framework | `clojure.test` | FiveAM / Prove / Parachute | `rackunit` |
| Property-based | `test.check` | `cl-quickcheck` | `quickcheck` |
| Run all tests | `(run-tests)` | `(run! 'suite)` | `(run-tests)` |
| Run one test | `(test-var #'name)` | `(run! 'name)` | N/A |
| Fixtures | `use-fixtures` | `def-fixture` | `test-case-around` |
| Async | `async` macro | `lparallel` futures | `async` |
| Coverage | `cloverage` | `sb-cover` | `raco cover` |
| Snapshot | custom + cheshire | custom + jonathan | custom |

---

## 16. Gotchas

| Issue | Fix |
|-------|-----|
| **Tests don't re-run after code change** | Re-eval the test *and* the implementation; in CIDER/Conjure, `C-c C-k` recompiles buffer |
| **Global state leaks between tests** | Use `:each` fixtures to reset atoms/refs/db; `with-redefs` for config |
| **Lazy seqs in tests** | Force with `doall`/`into []` before assertions |
| **Property tests too slow** | Reduce `:num-tests` for CI; use `gen/resize` to limit data size |
| **Random test failures** | Print `:seed` on failure; reproduce with `:seed 12345` |
| **CL test output too verbose** | `(setf fiveam:*print-failures* t fiveam:*print-errors* t)` |

---

## What's Next

- **`Lisp_Deployment.md`** — uberjars, GraalVM native-image, Docker, CI/CD pipelines that run these tests
- **`Lisp_Database_Access.md`** — testcontainers, in-memory DBs for integration tests
- **`Lisp_REPL_Workflows.md`** — deeper REPL-driven TDD patterns, inspector-driven debugging

---

## Resources

- [clojure.test docs](https://clojure.github.io/clojure/clojure.test-api.html)
- [test.check guide](https://github.com/clojure/test.check/blob/master/doc/intro.md)
- [FiveAM tutorial](https://common-lisp.net/project/fiveam/)
- [Prove README](https://github.com/fukamachi/prove)
- [Parachute](https://github.com/Parachute/parachute)
- [rackunit docs](https://docs.racket-lang.org/rackunit/)
- [cl-quickcheck](https://github.com/mkchend/cl-quickcheck)