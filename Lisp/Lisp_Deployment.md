---
type: reference
topic: Lisp deployment — uberjars, GraalVM native-image, Docker, systemd, AWS Lambda, Kubernetes, tools.build, ASDF, binary delivery for Clojure and Common Lisp
date: 2026-09-30
status: active
tags:
  - deployment
  - devops
  - clojure
  - common-lisp
  - docker
  - graalvm
  - lisp
---

# Lisp Deployment

> Goal: take a REPL-developed Lisp system and ship it — as a **JVM uberjar**, **native binary**, **Docker image**, **systemd service**, or **cloud function**. Covers Clojure (tools.build, GraalVM) and Common Lisp (ASDF, SBCL core images).
> Related: [[Lisp_Testing.md]] (CI runs tests before deploy), [[Lisp_Project_Ideas]] Tier 3/4 (CLI tools, model registry), [[Lisp_Editor_Integrations]] (REPL-driven dev → production parity)

---

## 1. Deployment Targets Overview

| Target | Clojure | Common Lisp | Best For |
|--------|---------|-------------|----------|
| **Uberjar** | ✅ `tools.build` | ❌ | JVM servers, Hadoop/Spark, any JVM host |
| **Native binary (GraalVM)** | ✅ `native-image` | ❌ | Fast startup, CLI tools, Lambda, containers |
| **SBCL core image** | ❌ | ✅ `save-lisp-and-die` | Long-running servers, max performance |
| **Docker** | ✅ Both | ✅ Both | Consistent deployment, orchestration |
| **systemd service** | ✅ (via jar/native) | ✅ (via binary) | Linux VMs, bare metal |
| **AWS Lambda** | ✅ (native-image) | ✅ (static binary) | Event-driven, pay-per-use |
| **Kubernetes** | ✅ | ✅ | Scaling, self-healing, GitOps |

---

## 2. Clojure — `tools.build` (Modern Standard)

### Project Setup

```clojure
;; build.clj (at repo root)
(ns build
  (:require [clojure.tools.build.api :as b]
            [clojure.tools.build.tasks.uber :as uber]
            [clojure.tools.build.tasks.test :as test]
            [clojure.tools.build.tasks.jar :as jar]))

(def lib 'my-project)
(def version "0.1.0")
(def class-dir "target/classes")
(def basis (b/get-basis))
(def compile-opts {:main 'my-project.core})

(defn clean [_]
  (b/delete {:path "target"}))

(defn compile-clj [_]
  (b/compile-clj {:basis basis :src-dirs ["src"] :class-dir class-dir}))

(defn uberjar [_]
  (let [uber-file (str "target/" lib "-" version "-standalone.jar")]
    (uber/uberjar {:class-dir class-dir
                   :uber-file uber-file
                   :basis basis
                   :main 'my-project.core
                   :manifest {"Main-Class" "my_project.core"}})
    uber-file))

(defn jar [_]
  (jar/jar {:class-dir class-dir
            :jar-file (str "target/" lib "-" version ".jar")
            :basis basis
            :manifest {"Main-Class" "my_project.core"}}))

(defn test [_]
  (test/test {:basis basis :ns-regex ".*-test$"}))

(defn build-all [_]
  (clean nil)
  (compile-clj nil)
  (test nil)
  (uberjar nil))
```

### deps.edn Aliases

```clojure
{:paths ["src" "resources"]
 :deps {org.clojure/clojure {:mvn/version "1.11.3"}
        scicloj/tablecloth {:mvn/version "8.024"}}
 :aliases
 {:build {:replace-deps {io.github.clojure/tools.build {:mvn/version "0.10.2"}}
          :ns-default build}
  :test {:extra-paths ["test"]
         :extra-deps {org.clojure/test.check {:mvn/version "1.1.1"}}}
  :uberjar {:main-opts ["-m" "build/build-all"]}
  :native-image {:main-opts ["-m" "build/native-image"]}}}
```

### Run Build

```bash
# Build uberjar
clj -T:build build-all
# → target/my-project-0.1.0-standalone.jar

# Run tests
clj -X:test

# Run uberjar
java -jar target/my-project-0.1.0-standalone.jar
```

---

## 3. Clojure — GraalVM Native Image

### Prerequisites

```bash
# Install GraalVM (via SDKMAN or direct download)
sdk install java 21.0.2-graal
sdk use java 21.0.2-graal
gu install native-image

# Or: use GitHub Actions `graalvm/setup-graalvm@v1`
```

### Build Config (`resources/META-INF/native-image/reflect-config.json`)

```json
[
  {
    "name": "clojure.lang.Var",
    "allDeclaredFields": true,
    "allPublicFields": true,
    "allDeclaredMethods": true,
    "allPublicMethods": true
  },
  {
    "name": "my_project.core",
    "allDeclaredMethods": true,
    "allPublicMethods": true
  }
]
```

### Build Script Addition

```clojure
;; In build.clj
(defn native-image [_]
  (let [uber (uberjar nil)
        native-out (str "target/" lib)]
    (b/process
      {:command-args ["native-image"
                      "--no-fallback"
                      "--enable-url-protocols=http,https"
                      "--initialize-at-build-time=clojure.lang.Var"
                      "-J-Xmx4g"
                      "-jar" uber
                      native-out]
       :inherit-io true})
    native-out))

;; Add to build-all
(defn build-all [_]
  (clean nil)
  (compile-clj nil)
  (test nil)
  (uberjar nil)
  (native-image nil))
```

### Build & Run

```bash
clj -T:build build-all
# → target/my-project (native binary, ~10-50MB)

./target/my-project
# Starts in ~50ms vs ~2-5s for JVM
```

### Reflection/Serialization Config (Automated)

```bash
# Generate config by running with agent
java -agentlib:native-image-agent=config-output-dir=resources/META-INF/native-image \
     -jar target/my-project-0.1.0-standalone.jar
# Exercise all code paths, then Ctrl+C
# Config files written to resources/META-INF/native-image/
```

---

## 4. Common Lisp — SBCL Core Image (`save-lisp-and-die`)

### ASDF System (`my-project.asd`)

```lisp
(defsystem "my-project"
  :version "0.1.0"
  :author "Your Name"
  :license "MIT"
  :depends-on ("alexandria" "str" "jonathan" "hunchentoot" "postmodern")
  :build-operation "program-op"
  :build-pathname "my-project"
  :entry-point "my-project:main"
  :components ((:module "src"
                :serial t
                :components ((:file "package")
                             (:file "config")
                             (:file "db")
                             (:file "api")
                             (:file "main")))))
```

### Entry Point (`src/main.lisp`)

```lisp
(in-package :my-project)

(defun main ()
  ;; Disable debugger, enable backtraces
  (sb-ext:disable-debugger)
  (setf sb-impl::*default-external-format* :utf-8)
  
  ;; Your startup logic
  (start-server :port (config :server :port)))
```

### Build Script (`build.lisp`)

```lisp
;; build.lisp
(load "~/quicklisp/setup.lisp")
(ql:quickload :my-project)

(sb-ext:save-lisp-and-die "my-project"
  :toplevel #'my-project:main
  :executable t
  :compression t
  :save-runtime-options t
  :purify t)  ; Move read-only data to read-only memory
```

### Build & Run

```bash
sbcl --script build.lisp
# → my-project (native binary, ~30-80MB)

./my-project
# Starts in ~10-50ms, no JVM
```

### Advanced: Compression + Purify

```lisp
(sb-ext:save-lisp-and-die "my-project"
  :toplevel #'my-project:main
  :executable t
  :compression 9          ; Maximum compression
  :purify t               ; Separate read-only/read-write
  :save-runtime-options t ; Preserve --dynamic-space-size etc.
  :executable-prefix "")  ; No shebang
```

---

## 5. Docker

### Clojure — Multi-stage (JVM)

```dockerfile
# Dockerfile
# Build stage
FROM eclipse-temurin:21-jdk AS builder
WORKDIR /app
COPY deps.edn build.clj ./
COPY src ./src
COPY resources ./resources
RUN clj -T:build build-all

# Runtime stage (smaller)
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=builder /app/target/my-project-0.1.0-standalone.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
```

### Clojure — Multi-stage (Native)

```dockerfile
# Dockerfile.native
# Build stage (needs GraalVM)
FROM ghcr.io/graalvm/native-image:21 AS builder
WORKDIR /app
COPY deps.edn build.clj ./
COPY src ./src
COPY resources ./resources
RUN clj -T:build build-all

# Runtime stage (distroless / scratch)
FROM gcr.io/distroless/cc
WORKDIR /app
COPY --from=builder /app/target/my-project /app/my-project
ENTRYPOINT ["/app/my-project"]
```

### Common Lisp — SBCL

```dockerfile
# Dockerfile
# Build stage
FROM sbcl/sbcl:latest AS builder
WORKDIR /app
COPY . .
RUN sbcl --script build.lisp

# Runtime stage (smaller)
FROM debian:stable-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates libssl3 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=builder /app/my-project .
ENTRYPOINT ["./my-project"]
```

### Build & Run

```bash
# JVM
docker build -t my-clojure-app .
docker run -p 8080:8080 my-clojure-app

# Native
docker build -f Dockerfile.native -t my-clojure-native .
docker run -p 8080:8080 my-clojure-native

# CL
docker build -t my-cl-app .
docker run -p 8080:8080 my-cl-app
```

---

## 6. systemd Service

### Service File (`/etc/systemd/system/my-app.service`)

```ini
[Unit]
Description=My Lisp Application
After=network.target postgresql.service
Wants=postgresql.service

[Service]
Type=simple
User=appuser
Group=appuser
WorkingDirectory=/opt/my-app
ExecStart=/opt/my-app/my-project
# For JVM uberjar:
# ExecStart=/usr/bin/java -XX:+UseContainerSupport -XX:MaxRAMPercentage=75 -jar /opt/my-app/app.jar
Restart=on-failure
RestartSec=5
StandardOutput=journal
StandardError=journal
SyslogIdentifier=my-app

# Environment
EnvironmentFile=/opt/my-app/.env
# Or inline:
# Environment=DATABASE_URL=postgresql://...
# Environment=JVM_OPTS=-Xmx512m

# Security
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ReadWritePaths=/opt/my-app/data /opt/my-app/logs

[Install]
WantedBy=multi-user.target
```

### Deploy Script

```bash
#!/bin/bash
# deploy.sh
set -euo pipefail

APP_NAME="my-app"
VERSION="0.1.0"
TARGET_DIR="/opt/$APP_NAME"

# Build (adapt for your language)
# clj -T:build build-all
# sbcl --script build.lisp

# Copy artifacts
sudo mkdir -p "$TARGET_DIR"
sudo cp target/my-project "$TARGET_DIR/"
# or: sudo cp target/my-project-0.1.0-standalone.jar "$TARGET_DIR/app.jar"

# Copy config
sudo cp .env "$TARGET_DIR/"

# Install service
sudo cp my-app.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable "$APP_NAME"
sudo systemctl restart "$APP_NAME"

# Verify
sudo systemctl status "$APP_NAME"
journalctl -u "$APP_NAME" -f
```

---

## 7. AWS Lambda

### Clojure — Native Image (Recommended)

```clojure
;; src/my_project/lambda.clj
(ns my-project.lambda
  (:gen-class
   :name my_project.lambda.Handler
   :implements [com.amazonaws.services.lambda.runtime.RequestStreamHandler])
  (:require [cheshire.core :as json]
            [clojure.java.io :as io]))

(defn -handleRequest [this input output context]
  (let [request (json/parse-string (slurp (io/reader input)) true)
        response (my-project.core/handle-request request)]
    (.write output (json/generate-string response))))
```

```clojure
;; build.clj addition
(defn lambda-zip [_]
  (let [native (native-image nil)
        zip-file (str "target/" lib "-" version "-lambda.zip")]
    (b/write-file {:file zip-file
                   :content (b/zip {:files {native "bootstrap"}})}
    zip-file))
```

```bash
# Build
clj -T:build lambda-zip
# Upload target/my-project-0.1.0-lambda.zip to Lambda
# Runtime: "provided.al2" (Amazon Linux 2)
# Handler: "bootstrap" (native binary name)
```

### Common Lisp — Static Binary

```lisp
;; Build with static linking (if possible)
(sb-ext:save-lisp-and-die "bootstrap"
  :toplevel #'my-project:lambda-handler
  :executable t
  :compression t)
```

```bash
# Package
zip lambda.zip bootstrap
# Upload to Lambda, Runtime: "provided.al2", Handler: "bootstrap"
```

---

## 8. Kubernetes

### Deployment Manifest

```yaml
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-lisp-app
  labels:
    app: my-lisp-app
spec:
  replicas: 3
  selector:
    matchLabels:
      app: my-lisp-app
  template:
    metadata:
      labels:
        app: my-lisp-app
    spec:
      containers:
      - name: app
        image: my-registry/my-lisp-app:0.1.0
        ports:
        - containerPort: 8080
        envFrom:
        - secretRef:
            name: my-app-secrets
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 8080
          initialDelaySeconds: 10
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: 8080
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: my-lisp-app
spec:
  selector:
    app: my-lisp-app
  ports:
  - port: 80
    targetPort: 8080
  type: ClusterIP
```

### Helm Chart (values.yaml)

```yaml
# helm/my-app/values.yaml
image:
  repository: my-registry/my-lisp-app
  tag: "0.1.0"
  pullPolicy: IfNotPresent

replicaCount: 3

resources:
  limits:
    cpu: 500m
    memory: 512Mi
  requests:
    cpu: 250m
    memory: 256Mi

env:
  DATABASE_URL: "postgresql://..."
  LOG_LEVEL: "info"

healthCheckPath: "/health"
```

---

## 9. CI/CD Pipeline (GitHub Actions)

### Clojure

```yaml
# .github/workflows/ci-cd.yml
name: CI/CD
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '21'
      - name: Install Clojure
        run: |
          curl -L -O https://github.com/clojure/brew-install/releases/latest/download/linux-install.sh
          chmod +x linux-install.sh
          sudo ./linux-install.sh
      - name: Run tests
        run: clj -X:test
      - name: Build uberjar
        run: clj -T:build build-all
      - name: Upload artifact
        uses: actions/upload-artifact@v4
        with:
          name: uberjar
          path: target/*.jar

  native-image:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: graalvm/setup-graalvm@v1
        with:
          version: '21.0.2'
          java-version: '21'
      - name: Install Clojure
        run: |
          curl -L -O https://github.com/clojure/brew-install/releases/latest/download/linux-install.sh
          chmod +x linux-install.sh
          sudo ./linux-install.sh
      - name: Build native
        run: clj -T:build build-all
      - name: Upload native binary
        uses: actions/upload-artifact@v4
        with:
          name: native-binary
          path: target/my-project

  docker:
    needs: [test, native-image]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      - name: Download native binary
        uses: actions/download-artifact@v4
        with:
          name: native-binary
          path: target/
      - name: Build & push Docker
        uses: docker/build-push-action@v5
        with:
          context: .
          file: Dockerfile.native
          push: true
          tags: my-registry/my-lisp-app:${{ github.sha }}

  deploy:
    needs: docker
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - name: Deploy to Kubernetes
        run: |
          kubectl set image deployment/my-lisp-app app=my-registry/my-lisp-app:${{ github.sha }}
          kubectl rollout status deployment/my-lisp-app
```

### Common Lisp

```yaml
# .github/workflows/ci-cd.yml
name: CI/CD
on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        lisp: [sbcl, ccl]
    steps:
      - uses: actions/checkout@v4
      - uses: lisp-actions/setup-lisp@v1
        with:
          lisp: ${{ matrix.lisp }}
      - name: Run tests
        run: |
          sbcl --no-sysinit --no-userinit \
               --load ~/quicklisp/setup.lisp \
               --eval '(ql:quickload :my-project)' \
               --eval '(fiveam:run! :my-tests)' \
               --quit

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: lisp-actions/setup-lisp@v1
        with:
          lisp: sbcl
      - name: Build binary
        run: |
          sbcl --load ~/quicklisp/setup.lisp \
               --eval '(ql:quickload :my-project)' \
               --load build.lisp
      - name: Upload binary
        uses: actions/upload-artifact@v4
        with:
          name: binary
          path: my-project

  docker:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Download binary
        uses: actions/download-artifact@v4
        with:
          name: binary
          path: .
      - name: Build & push
        uses: docker/build-push-action@v5
        with:
          push: true
          tags: my-registry/my-cl-app:${{ github.sha }}
```

---

## 10. Configuration Management

### Environment-Based Config (Clojure)

```clojure
;; src/my_project/config.clj
(ns my-project.config
  (:require [clojure.java.io :as io]
            [cheshire.core :as json]))

(defn read-env [key & [default]]
  (or (System/getenv key) default))

(def config
  {:server {:port (Integer/parseInt (read-env "PORT" "8080"))
            :host (read-env "HOST" "0.0.0.0")}
   :database {:url (read-env "DATABASE_URL")
              :pool-size (Integer/parseInt (read-env "DB_POOL" "10"))}
   :logging {:level (read-env "LOG_LEVEL" "info")}})

(defn get-config [& path]
  (get-in config path))
```

### Environment-Based Config (Common Lisp)

```lisp
;; src/config.lisp
(in-package :my-project)

(defparameter *config*
  '(:server (:port 8080 :host "0.0.0.0")
    :database (:url "" :pool-size 10)
    :logging (:level :info)))

(defun getenv (key &optional default)
  (or (uiop:getenv key) default))

(defun load-config-from-env ()
  (setf (getf (getf *config* :server) :port)
        (parse-integer (getenv "PORT" "8080")))
  (setf (getf (getf *config* :server) :host)
        (getenv "HOST" "0.0.0.0"))
  (setf (getf (getf *config* :database) :url)
        (getenv "DATABASE_URL"))
  (setf (getf (getf *config* :database) :pool-size)
        (parse-integer (getenv "DB_POOL" "10")))
  (setf (getf (getf *config* :logging) :level)
        (intern (string-upcase (getenv "LOG_LEVEL" "INFO")) :keyword))
  *config*)

(defun config (&rest path)
  (load-config-from-env)
  (get-in *config* path))
```

---

## 11. Health Checks & Observability

### Health Endpoint (Clojure)

```clojure
;; src/my_project/health.clj
(ns my-project.health
  (:require [my-project.db :as db]
            [my-project.config :as config]))

(defn health-check []
  {:status :healthy
   :checks {:database (if (db/connected?) :healthy :unhealthy)
            :config (if (config/get-config :database :url) :healthy :unhealthy)}
   :timestamp (java.time.Instant/now)})

(defn ready-check []
  {:status (if (and (db/connected?) (config/get-config :database :url))
             :ready :not-ready)})
```

### Health Endpoint (Common Lisp)

```lisp
;; src/health.lisp
(in-package :my-project)

(defun health-check ()
  (list :status :healthy
        :checks (list :database (if (db:connected-p) :healthy :unhealthy)
                      :config (if (config :database :url) :healthy :unhealthy))
        :timestamp (local-time:now)))

(defun ready-check ()
  (list :status (if (and (db:connected-p) (config :database :url))
                    :ready :not-ready)))
```

---

## 12. Logs & Metrics

### Structured Logging (Clojure)

```clojure
;; deps.edn add: com.github.lambdaisland/glog {:mvn/version "0.1.0"}
(ns my-project.logging
  (:require [glog.core :as log]))

(log/info "Server started" {:port 8080 :version "0.1.0"})
(log/warn "Slow query" {:query "SELECT *" :duration-ms 1500})
(log/error "DB connection failed" {:error (.getMessage e) :attempt 3})
```

### Prometheus Metrics (Clojure)

```clojure
;; deps.edn add: io.prometheus/simpleclient {:mvn/version "0.16.0"}
(ns my-project.metrics
  (:import [io.prometheus.client Counter Gauge Histogram CollectorRegistry]))

(def request-counter (Counter/build
                       :name "http_requests_total"
                       :help "Total HTTP requests"
                       :label-names ["method" "path" "status"]
                       :register (CollectorRegistry/defaultRegistry)))

(def request-duration (Histogram/build
                        :name "http_request_duration_seconds"
                        :help "Request latency"
                        :label-names ["method" "path"]
                        :register (CollectorRegistry/defaultRegistry)))

(defn record-request [method path status duration]
  (.labels request-counter method path (str status))
  (.inc request-counter)
  (.observe request-duration duration))
```

---

## 13. Rollback Strategy

```bash
# Docker/K8s rollback
kubectl rollout undo deployment/my-lisp-app

# Or specific revision
kubectl rollout undo deployment/my-lisp-app --to-revision=3

# systemd rollback (keep previous binary)
sudo mv /opt/my-app/my-project /opt/my-app/my-project.failed
sudo mv /opt/my-app/my-project.prev /opt/my-app/my-project
sudo systemctl restart my-app
```

---

## 14. Quick Reference

| Task | Clojure | Common Lisp |
|------|---------|-------------|
| Build tool | `tools.build` | ASDF `:build-operation` |
| Uberjar | `uber/uberjar` | N/A |
| Native binary | GraalVM `native-image` | `sb-ext:save-lisp-and-die` |
| Startup time | ~2-5s (JVM), ~50ms (native) | ~10-50ms |
| Binary size | ~50-100MB (native) | ~30-80MB |
| Docker base | `eclipse-temurin` / `distroless` | `debian:slim` / `sbcl/sbcl` |
| Lambda | Native image (provided.al2) | Static binary (provided.al2) |
| Config | `environ` / `System/getenv` | `uiop:getenv` |
| Logging | `glog` / `timbre` | `log4cl` |
| Metrics | `prometheus-client` | `prometheus.client` |

---

## 15. Gotchas

| Issue | Fix |
|-------|-----|
| **Native image: class not found at runtime** | Add to `reflect-config.json` or use agent to generate |
| **Native image: `NoClassDefFoundError` for Clojure internals** | `--initialize-at-build-time=clojure.lang.Var` |
| **SBCL: `save-lisp-and-die` fails with threads** | Stop all threads before saving; use `sb-thread:join-all` |
| **Docker: binary not found** | Check `COPY --from=builder` path matches build output |
| **Lambda: timeout on cold start** | Increase memory (more CPU); use provisioned concurrency |
| **K8s: crash loop** | Check liveness/readiness probe paths match your health endpoints |
| **systemd: service won't start** | `journalctl -u my-app -n 50`; check `WorkingDirectory` and `ExecStart` path |

---

## What's Next

- **`Lisp_Database_Access.md`** — connection pooling, migrations, testcontainers for CI
- **`Lisp_REPL_Workflows.md`** — remote REPL into production, hot code reload, debugger
- **`Lisp_Security.md`** — TLS, secrets management, dependency scanning, SBOM

---

## Resources

- [tools.build guide](https://github.com/clojure/tools.build/blob/master/doc/getting-started.md)
- [GraalVM native-image reference](https://www.graalvm.org/latest/reference-manual/native-image/)
- [SBCL save-lisp-and-die](https://www.sbcl.org/manual/#Saving-a-Core-Image)
- [ASDF manual — Building](https://common-lisp.net/project/asdf/asdf.html#Building)
- [Clojure on AWS Lambda](https://github.com/clojure/tools.build/blob/master/doc/cookbook.md#aws-lambda)
- [Distroless images](https://github.com/GoogleContainerTools/distroless)
- [systemd service docs](https://www.freedesktop.org/software/systemd/man/systemd.service.html)