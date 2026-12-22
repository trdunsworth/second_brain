---
type: guide
topic: Kubernetes advanced — Ingress, autoscaling, RBAC, NetworkPolicy, storage, Helm, deployment strategies, monitoring, troubleshooting
date: 2026-12-22
status: active
tags:
  - linux
  - kubernetes
  - containers
  - devops
  - advanced
---

# Kubernetes Advanced

This note assumes you are comfortable with [[Kubernetes Basics]] (architecture, kubectl, Pods, Deployments, Services, Namespaces, ConfigMaps, Secrets, probes, resource requests/limits). It covers production-grade Kubernetes: traffic entry, autoscaling, security, state, packaging, rollout strategies, and observability.

## 1. Ingress and Ingress Controllers

A **Service** (ClusterIP/NodePort/LoadBalancer) is the basic network abstraction. An **Ingress** is an API object that manages external access (usually HTTP/HTTPS) to Services, typically via a single load-balancer IP with name-/path-based routing.

### Key resources

| Resource | Meaning |
|----------|---------|
| **Ingress** | Rules mapping hostnames/paths to backend Services |
| **IngressClass** | Identifies which Ingress controller should handle an Ingress |
| **Ingress Controller** | The implementation (nginx, Traefik, HAProxy, cloud GLB/ALB) — must be installed separately |

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: app-ingress
spec:
  ingressClassName: nginx
  rules:
  - host: app.example.com
    http:
      paths:
      - path: /api
        pathType: Prefix
        backend:
          service:
            name: api
            port:
              number: 8080
      - path: /
        pathType: Prefix
        backend:
          service:
            name: web
            port:
              number: 80
```

TLS termination at the Ingress uses a `Secret` of type `kubernetes.io/tls`.

> [!note] Without an Ingress controller installed, Ingress resources do nothing. Popular choices: ingress-nginx, Traefik, Kong, AWS ALB Ingress Controller, GCE Ingress.

## 2. Autoscaling

| Autoscaler | What it scales | Metric | Typical use |
|------------|----------------|--------|-------------|
| **HPA** (HorizontalPodAutoscaler) | Pod replicas | CPU, memory, custom metrics | Handle load spikes |
| **VPA** (VerticalPodAutoscaler) | Container requests/limits per Pod | Observed usage | Right-size Pods |
| **Cluster Autoscaler** | Nodes in the cluster | Pending Pods due to resources | Add/remove nodes |

HPA example:

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: web-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: web
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
```

Prerequisite: `metrics-server` must be running for CPU/memory metrics.

## 3. RBAC (Role-Based Access Control)

RBAC controls who can do what to which resources.

| Resource | Scope | Use |
|----------|-------|-----|
| **Role** | Namespace | Permissions within a namespace |
| **ClusterRole** | Cluster | Cluster-wide or all-namespaces permissions |
| **RoleBinding** | Namespace | Bind a Role to a user/group/service account |
| **ClusterRoleBinding** | Cluster | Bind a ClusterRole cluster-wide |
| **ServiceAccount** | Namespace | Identity for Pods (not humans) |

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  namespace: default
  name: pod-reader
rules:
- apiGroups: [""]
  resources: ["pods", "pods/log"]
  verbs: ["get", "list", "watch"]

---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: read-pods
  namespace: default
subjects:
- kind: User
  name: alice
  apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: Role
  name: pod-reader
  apiGroup: rbac.authorization.k8s.io
```

Best practice: **least privilege** — give Pods only the permissions they need via their ServiceAccount; never mount a cluster-admin token into a Pod.

## 4. NetworkPolicy

By default, all Pods can talk to all other Pods. **NetworkPolicy** restricts traffic at the IP/port level (requires a CNI plugin that supports it, e.g., Calico, Cilium, Weave, Antrea).

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-frontend
spec:
  podSelector:
    matchLabels:
      app: backend
  policyTypes:
  - Ingress
  ingress:
  - from:
    - podSelector:
        matchLabels:
          app: frontend
    ports:
    - protocol: TCP
      port: 8080
```

Empty `podSelector` with `policyTypes: [Ingress]` denies all ingress to matching Pods — a good default-deny pattern.

## 5. Storage (stateful applications)

| Resource | Scope | Meaning |
|----------|-------|---------|
| **PV** (PersistentVolume) | Cluster | A piece of storage in the cluster (EBS, PD, NFS, iSCSI, local) |
| **PVC** (PersistentVolumeClaim) | Namespace | A user's request for storage; binds to a PV |
| **StorageClass** | Cluster | Describes a class of storage (provisioner, parameters, reclaim policy) |
| **CSI** | — | Container Storage Interface — standard for plugging in storage drivers |

```yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: fast
provisioner: pd.csi.storage.gke.io
parameters:
  type: pd-ssd
reclaimPolicy: Retain
volumeBindingMode: WaitForFirstConsumer
```

A PVC:

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: db-storage
spec:
  storageClassName: fast
  accessModes:
  - ReadWriteOnce
  resources:
    requests:
      storage: 10Gi
```

Mount into a Pod via `volumes:` and `volumeMounts:`.

> [!note] `ReadWriteOnce` = one node; `ReadWriteMany` = many nodes (requires a shared filesystem like NFS or a CSI driver that supports it).

## 6. Workload controllers beyond Deployments

| Controller | Use |
|------------|-----|
| **StatefulSet** | Stable network IDs, ordered deployment/scaling, stable storage (databases) |
| **DaemonSet** | One Pod on every (or selected) node (logging, monitoring agents) |
| **Job** | Run a Pod to completion (batch tasks) |
| **CronJob** | Jobs on a schedule |
| **ReplicaSet** | Used by Deployments; rarely managed directly |

StatefulSet gives each Pod a stable hostname (`web-0`, `web-1`) and a stable PVC per Pod.

## 7. Helm — package manager for Kubernetes

**Helm** packages Kubernetes manifests into **charts**. A chart is a collection of templates plus default values (`values.yaml`); you install a **release** by overriding values.

| Concept | Meaning |
|---------|---------|
| **Chart** | Package of templates, values, metadata |
| **Release** | An installed instance of a chart |
| **Values** | `values.yaml` — defaults; override with `--set` or `-f myvalues.yaml` |
| **Hooks** | Lifecycle actions (pre-install, post-upgrade) |
| **Repo** | Repository of charts (add with `helm repo add`) |

Common commands:

```bash
helm repo add bitnami https://charts.bitnami.com/bitnami
helm repo update
helm search repo bitnami/nginx
helm install my-nginx bitnami/nginx --set replicaCount=3
helm upgrade my-nginx bitnami/nginx -f custom-values.yaml
helm rollback my-nginx 1
helm uninstall my-nginx
helm lint mychart/                # validate a chart
helm template mychart/            # render manifests without installing
```

> [!note] Helm 3 removed Tiller (server-side component); Helm now runs client-side against the API server. Always inspect `helm template` output before installing charts from public repos.

## 8. Deployment strategies

| Strategy | Behavior | Risk | Use |
|----------|----------|------|-----|
| **Recreate** | Kill all old, then start all new | Downtime | Dev/test, single-replica, no DB migration issues |
| **RollingUpdate** (default) | Replace Pods gradually, respecting maxSurge/maxUnavailable | Low | Production stateless apps |
| **Blue/Green** | Deploy new version alongside, flip traffic at the edge | Low, but needs two environments | Zero-downtime cuts, easy instant rollback |
| **Canary** | Route a small % of traffic to the new version, then increase | Lowest | Validating with real traffic before full rollout |

RollingUpdate tuning:

```yaml
strategy:
  type: RollingUpdate
  rollingUpdate:
    maxSurge: 25%        # extra Pods above desired during update
    maxUnavailable: 25%  # Pods that may be unavailable during update
```

Blue/green and canary are usually implemented with **two Deployments + a Service/Ingress** that shifts traffic, or with service meshes (Istio, Linkerd) or Argo Rollouts / Flagger.

## 9. Sidecar and init containers

| Pattern | Purpose |
|---------|---------|
| **initContainer** | Runs to completion before app containers start (wait for DB, fetch config, run migrations) |
| **sidecar** | Runs alongside the app container for the Pod's lifetime (log shipper, service mesh proxy, metrics exporter) |

Init containers run sequentially; app containers start only after all init containers succeed.

## 10. Monitoring and observability

| Layer | Tool (examples) | What it provides |
|-------|-----------------|------------------|
| **Cluster metrics** | metrics-server | CPU/memory for HPA |
| **Monitoring/alerting** | Prometheus + Alertmanager | Time-series metrics, alerts |
| **Visualization** | Grafana | Dashboards |
| **Logging** | Loki, Elasticsearch/Fluentd (EFK) | Log aggregation and search |
| **Tracing** | Tempo, Jaeger | Distributed traces |

Essential dashboards: cluster capacity, node pressure, Pod restart rate, pending Pods, OOMKills, API server latency.

## 11. Troubleshooting cheat sheet

| Symptom | Likely cause | First commands |
|---------|--------------|----------------|
| `CrashLoopBackOff` | Container exits repeatedly | `kubectl logs <pod>`, `kubectl describe pod <pod>` |
| `ImagePullBackOff` | Wrong image/tag, registry auth, network | `kubectl describe pod`, check `imagePullSecrets` |
| `Pending` | No node fits (resources, taints, nodeSelector) | `kubectl describe pod`, check events, node capacity |
| `OOMKilled` | Memory limit exceeded | Raise `limits.memory`, inspect app memory |
| `Evicted` | Node pressure (disk/memory/inodes) | `kubectl describe node`, clear disk, add capacity |
| Service returns 502/empty | Backend Pods not ready, wrong targetPort | `kubectl get endpoints svc/<name>`, probe status |

General debug pattern:

```bash
kubectl get pods -o wide
kubectl describe pod <pod>
kubectl logs <pod> --previous          # previous crashed container
kubectl exec -it <pod> -- sh
kubectl get events --sort-by=.lastTimestamp
kubectl top pod / kubectl top node
```

## 12. Sources

- Kubernetes Docs — Concepts: https://kubernetes.io/docs/concepts/
- Kubernetes Docs — Ingress: https://kubernetes.io/docs/concepts/services-networking/ingress/
- Kubernetes Docs — Autoscaling: https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/
- Kubernetes Docs — RBAC: https://kubernetes.io/docs/reference/access-authn-authz/rbac/
- Kubernetes Docs — NetworkPolicy: https://kubernetes.io/docs/concepts/services-networking/network-policies/
- Kubernetes Docs — Storage: https://kubernetes.io/docs/concepts/storage/
- Kubernetes Docs — Jobs/CronJobs: https://kubernetes.io/docs/concepts/workloads/controllers/job/
- Helm Docs: https://helm.sh/docs/
- Prometheus Docs: https://prometheus.io/docs/
- Cloud Native Computing Foundation (CNCF): https://www.cncf.io/
- CNCF Cloud Native Definition: https://github.com/cncf/toc/blob/main/DEFINITION.md

## Related notes

- [[Kubernetes Basics]] — prerequisite concepts
- [[Docker Basics]] / [[Docker Advanced]] — container images and registries
- [[LinuxPlus_4_Automation_Scripting]] — GitOps, CI/CD, IaC context for deploying Kubernetes

## Status

- [ ] Ingress controller installed and routing traffic
- [ ] HPA configured and tested under load
- [ ] RBAC Role/ServiceAccount for a Pod
- [ ] Default-deny NetworkPolicy applied
- [ ] StatefulSet with stable PVC
- [ ] Helm release installed and upgraded
- [ ] Blue/green or canary rollout tested
- [ ] Prometheus + Grafana dashboard for cluster health
