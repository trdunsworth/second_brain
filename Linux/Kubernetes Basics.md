---
type: guide
topic: Kubernetes fundamentals — architecture, kubectl, Pods, Deployments, Services, Namespaces, ConfigMaps, Secrets, probes, resource requests/limits
date: 2026-12-22
status: active
tags:
  - linux
  - kubernetes
  - containers
  - devops
  - basics
---

# Kubernetes Basics

Kubernetes (K8s) is an open-source platform for automating deployment, scaling, and management of containerized applications. It schedules containers across a cluster, self-heals failures, and declaratively maintains the desired state you define.

Prerequisite: you should understand container images, registries, and Dockerfiles from [[Docker Basics]].

## Installing kubectl

kubectl is the command-line client for Kubernetes. You do not need a running cluster to install it — you use it to talk to any cluster you have access to.

### Fedora 45

**Option A — Fedora's own package (simplest):**

```bash
sudo dnf install -y kubectl
kubectl version --client
```

**Option B — Official Kubernetes repo (latest stable):**

```bash
sudo dnf install -y dnf-plugins-core

cat <<EOF | sudo tee /etc/yum.repos.d/kubernetes.repo
[kubernetes]
name=Kubernetes
baseurl=https://pkgs.k8s.io/core:/stable:/v1.34/rpm/
enabled=1
gpgcheck=1
gpgkey=https://pkgs.k8s.io/core:/stable:/v1.34/rpm/repodata/repomd.xml.key
EOF

sudo dnf install -y kubectl
kubectl version --client
```

> [!note] Check https://pkgs.k8s.io/ for the latest stable version and substitute it for `v1.34`. Fedora's packaged kubectl may trail the newest release; use Option B when you need a specific version.

## 1. Architecture

A Kubernetes cluster has a **control plane** and one or more **nodes** (worker machines).

### Control plane components

| Component | Responsibility |
|-----------|----------------|
| **kube-apiserver** | Front end for the Kubernetes API; all clients and components talk to it |
| **etcd** | Consistent, highly-available key-value store for all cluster state |
| **kube-scheduler** | Assigns new Pods to nodes based on resources, constraints, policies |
| **kube-controller-manager** | Runs controllers that reconcile observed state with desired state |
| **cloud-controller-manager** | Interacts with cloud providers (load balancers, routes, disks) |

### Node components

| Component | Responsibility |
|-----------|----------------|
| **kubelet** | Agent on each node; ensures Pods and containers are running and healthy |
| **kube-proxy** | Network proxy; implements Service VIPs and load balancing on the node |
| **Container runtime** | Runs containers (containerd, CRI-O, Docker via cri-dockerd, etc.) |
| **CNI plugin** | Container Network Interface; assigns Pod IPs and handles pod-to-pod networking |

> [!note] **The Pod is the smallest deployable unit** in Kubernetes — never a bare container. A Pod is one or more tightly coupled containers sharing a network namespace and storage, scheduled together on one node.

## 2. kubectl essentials

| Command | Purpose |
|---------|---------|
| `kubectl get <type> [name]` | List resources |
| `kubectl describe <type> <name>` | Detailed info and recent events |
| `kubectl apply -f file.yaml` | Create or update resources declaratively |
| `kubectl delete -f file.yaml` | Delete resources |
| `kubectl logs <pod>` | View container logs |
| `kubectl exec -it <pod> -- <cmd>` | Run a command in a Pod |
| `kubectl port-forward <pod> <local>:<remote>` | Forward a local port to a Pod |
| `kubectl run <name> --image=img` | Imperatively create a Deployment/Pod (imperative) |
| `kubectl get events --sort-by=.lastTimestamp` | Recent cluster events |
| `kubectl version` / `kubectl cluster-info` | Client/server versions and cluster endpoints |

### Imperative vs declarative

- **Imperative:** `kubectl run nginx --image=nginx` — quick, ad-hoc, not reproducible.
- **Declarative:** `kubectl apply -f deployment.yaml` — version-controlled, reproducible, preferred for production.

## 3. Core objects

### Pod

The atomic unit. A Pod wraps one or more containers, shared network (one IP per Pod), and shared volumes.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: web
  labels:
    app: web
spec:
  containers:
  - name: nginx
    image: nginx:1.25
    ports:
    - containerPort: 80
```

### Deployment

Manages a set of identical Pods via a **ReplicaSet**. Provides declarative updates (rolling updates), rollbacks, and self-healing (restarts failed Pods, replaces deleted nodes' Pods).

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
      - name: nginx
        image: nginx:1.25
        ports:
        - containerPort: 80
```

Key fields:
- `replicas` — desired number of Pods.
- `selector.matchLabels` — which Pods this Deployment manages.
- `template` — the Pod template; labels here must match `selector.matchLabels`.

### Service

A stable network endpoint for a set of Pods (Pods are ephemeral; their IPs change). Services use **label selectors** to find target Pods.

| Service type | Meaning |
|--------------|---------|
| **ClusterIP** | Internal cluster-only IP (default) |
| **NodePort** | Exposes the Service on each node's IP at a static port |
| **LoadBalancer** | Provisions an external cloud load balancer |
| **ExternalName** | Maps to a DNS name outside the cluster |

```yaml
apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector:
    app: web
  ports:
  - protocol: TCP
    port: 80          # Service port
    targetPort: 80    # Container port
  type: ClusterIP
```

### Namespace

Virtual clusters within a physical cluster. Scope names, resource quotas, and access control.

```bash
kubectl get namespaces          # default, kube-system, kube-public, kube-node-lease
kubectl run web --image=nginx -n production
kubectl get pods -n production
kubectl config set-context --current --namespace production
```

### ConfigMap and Secret

Decouple configuration from container images.

- **ConfigMap** — non-sensitive config (key/value pairs), consumed as env vars or volume-mounted files.
- **Secret** — sensitive data (passwords, tokens, keys), base64-encoded (not encrypted at rest by default; enable encryption at rest for production).

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  LOG_LEVEL: "info"
  APP_PORT: "8080"

---
apiVersion: v1
kind: Secret
metadata:
  name: db-secret
type: Opaque
stringData:
  password: "supersecret"    # stored base64-encoded
```

### Labels, selectors, annotations

- **Labels** — key/value attributes used to select and organize objects (e.g., `app: web`, `env: prod`).
- **Selectors** — equality-based (`app=web`) or set-based (`app in (web, api)`) queries over labels.
- **Annotations** — non-identifying metadata (e.g., build info, contact) not used for selection.

## 4. Probes (container health)

Kubernetes probes determine whether a container is alive and ready to serve traffic.

| Probe | Purpose | Failure action |
|-------|---------|----------------|
| **liveness** | Is the container alive? | Restart the container |
| **readiness** | Is it ready to receive traffic? | Remove from Service endpoints |
| **startup** | Is the application still starting? | Disable liveness/readiness until it succeeds |

```yaml
livenessProbe:
  httpGet:
    path: /healthz
    port: 8080
  initialDelaySeconds: 15
  periodSeconds: 10
  failureThreshold: 3
readinessProbe:
  httpGet:
    path: /ready
    port: 8080
  initialDelaySeconds: 5
  periodSeconds: 5
```

Probe types: `httpGet`, `exec` (run a command), `tcpSocket`.

## 5. Resource requests and limits

| Field | Meaning |
|-------|---------|
| **requests** | Guaranteed resources; used for scheduling (the node must have this free) |
| **limits** | Hard ceiling; container is throttled/killed if exceeded |

```yaml
resources:
  requests:
    cpu: "250m"      # 0.25 CPU
    memory: "128Mi"
  limits:
    cpu: "500m"
    memory: "256Mi"
```

CPU is compressible (throttled); memory is not (OOMKilled if exceeded).

### Quality of Service (QoS) classes

| Class | Criteria | OOM priority |
|-------|----------|--------------|
| **Guaranteed** | requests == limits for all containers | Highest (killed last) |
| **Burstable** | requests < limits, or only requests set | Medium |
| **BestEffort** | no requests or limits set | Lowest (killed first) |

## 6. Namespaces in practice

```bash
kubectl create namespace staging
kubectl apply -f app.yaml -n staging
kubectl get all -n staging
kubectl delete namespace staging   # deletes all namespaced resources in it
```

Some resources are **cluster-scoped** (not namespaced): Nodes, PersistentVolumes, ClusterRoles, StorageClasses.

## 7. Your first end-to-end flow

1. `kubectl apply -f deployment.yaml` (3 replicas).
2. `kubectl apply -f service.yaml` (ClusterIP exposing the Deployment).
3. `kubectl get pods -l app=web` (label selector).
4. `kubectl port-forward svc/web 8080:80` to test locally.
5. `kubectl rollout status deployment/web` to confirm rollout.
6. `kubectl rollout undo deployment/web` to roll back a bad change.

## 8. Sources

- Kubernetes Docs — Concepts: https://kubernetes.io/docs/concepts/
- Kubernetes Docs — kubectl: https://kubernetes.io/docs/reference/kubectl/
- Kubernetes Docs — Pods: https://kubernetes.io/docs/concepts/workloads/pods/
- Kubernetes Docs — Deployments: https://kubernetes.io/docs/concepts/workloads/controllers/deployment/
- Kubernetes Docs — Services: https://kubernetes.io/docs/concepts/services-networking/service/
- Kubernetes Docs — ConfigMap/Secret: https://kubernetes.io/docs/concepts/configuration/
- Kubernetes Docs — Probes: https://kubernetes.io/docs/concepts/workloads/pods/container-probes/
- Kubernetes Docs — Resource requests/limits: https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/
- Kubernetes Docs — Install kubectl on Linux: https://kubernetes.io/docs/tasks/tools/install-kubectl-linux/
- Kubernetes package repository: https://pkgs.k8s.io/
- Cloud Native Computing Foundation (CNCF): https://www.cncf.io/

## Related notes

- [[Docker Basics]] — container images and registries (prerequisite)
- [[Kubernetes Advanced]] — Ingress, autoscaling, RBAC, storage, Helm, deployment strategies
- [[LinuxPlus_Cheatsheet]] §13 — container/Podman quick reference

## Status

- [ ] A multi-replica Deployment created and rolled out
- [ ] A Service exposing the Deployment verified
- [ ] ConfigMap and Secret consumed by a Pod
- [ ] Liveness/readiness probes tested
- [ ] Resource requests/limits and QoS class confirmed
