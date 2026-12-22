---
type: index
topic: Docker and Kubernetes — container and container-orchestration learning path, basics to advanced deployment
date: 2026-12-22
status: active
tags:
  - linux
  - docker
  - kubernetes
  - containers
  - devops
  - index
---

# Docker and Kubernetes — Learning Path

This index is the entry point to container and container-orchestration notes, arranged **from basics to advanced deployment**. Work through them in order if you are new to containers; jump to the advanced notes if you already know the fundamentals.

## The notes

| Note | Level | What it covers |
|------|-------|----------------|
| [[Docker Basics]] | Beginner | Containers vs VMs, Docker Engine, images, containers, Dockerfile, networking, volumes, Docker Hub |
| [[Docker Advanced]] | Intermediate→Advanced | Multi-stage builds, Compose, Swarm, private registries, security & rootless, resource limits, BuildKit/Buildx |
| [[Kubernetes Basics]] | Beginner | Architecture (control plane + nodes), kubectl, Pods, Deployments, Services, Namespaces, ConfigMaps, Secrets, probes, resource requests/limits |
| [[Kubernetes Advanced]] | Intermediate→Advanced | Ingress, HPA/VPA/Cluster Autoscaler, RBAC, NetworkPolicy, storage (PV/PVC/StorageClass/CSI), StatefulSets/DaemonSets/Jobs/CronJobs, Helm, deployment strategies, init/sidecar containers, monitoring, troubleshooting |

## Suggested order

```
Docker Basics
   └─ Docker Advanced
         └─ Kubernetes Basics
               └─ Kubernetes Advanced
```

Kubernetes assumes you understand container images and registries, so finish **Docker Basics** before **Kubernetes Basics**. Kubernetes Advanced assumes the Kubernetes Basics concepts (Pods, Deployments, Services) are comfortable.

## Related notes in this vault

- [[LinuxPlus_2_Services_User_Management]] — domain 2.0 includes basic containers (Docker/Podman CLI) and systemd, useful context before Docker.
- [[LinuxPlus_4_Automation_Scripting]] — Ansible, OpenTofu, CI/CD, GitOps; containers are the unit these tools deploy.
- [[LinuxPlus_Cheatsheet]] §13 — quick container/Podman reference (pull, run, build, networks, volumes, namespaces/cgroups).

## Status

- [x] Folder index created
- [ ] Docker Basics
- [ ] Docker Advanced
- [ ] Kubernetes Basics
- [ ] Kubernetes Advanced
