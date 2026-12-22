---
type: guide
topic: Docker advanced — multi-stage builds, Compose, Swarm, private registries, security, rootless, resource limits, BuildKit/Buildx
date: 2026-12-22
status: active
tags:
  - linux
  - docker
  - containers
  - devops
  - advanced
---

# Docker Advanced

This note assumes you are comfortable with [[Docker Basics]] (images, containers, Dockerfile, networking, volumes, Docker Hub). It covers production-oriented Docker: smaller images, multi-container applications, orchestration with Swarm, private registries, and hardening.

## 1. Multi-stage builds

Use multiple `FROM` statements in one `Dockerfile` to compile/build in one stage and copy only the artifacts into a slim final stage. This keeps production images small and avoids shipping build tools (compilers, package caches, source).

Pattern:

```dockerfile
# Stage 1: build
FROM golang:1.22 AS builder
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /app/bin/myapp ./cmd/myapp

# Stage 2: run
FROM gcr.io/distroless/static-debian12
WORKDIR /
COPY --from=builder /app/bin/myapp /myapp
USER nonroot:nonroot
ENTRYPOINT ["/myapp"]
```

Benefits:
- Smaller attack surface (no shell, no package manager in distroless).
- Faster pulls and deployments.
- Build secrets and source stay out of the final image.

> [!note] `COPY --from=builder` can reference another stage by name or index; you can also copy from an external image with `COPY --from=nginx:alpine /etc/nginx/nginx.conf /tmp/`.

## 2. Docker Compose

Compose defines and runs **multi-container** applications with a single YAML file (`compose.yaml` or `docker-compose.yml`). Install the `docker-compose-plugin` (bundled with Docker Engine on Linux).

### Common Compose concepts

| Concept | Meaning |
|---------|---------|
| **service** | A container definition (image, ports, volumes, env, depends_on) |
| **network** | User-defined network created automatically for the project |
| **volume** | Named volume declared in `volumes:` and mounted into services |
| **profile** | Optional services enabled only with `--profile` |
| **override** | `compose.override.yml` merges into the base file for local tweaks |

### Example `compose.yaml`

```yaml
services:
  db:
    image: postgres:15
    environment:
      POSTGRES_DB: app
      POSTGRES_PASSWORD_FILE: /run/secrets/db_password
    volumes:
      - db_data:/var/lib/postgresql/data
    secrets:
      - db_password
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5
    deploy:
      resources:
        limits:
          cpus: "0.5"
          memory: 512M

  app:
    build: .
    depends_on:
      db:
        condition: service_healthy
    environment:
      DATABASE_URL: postgres://app:secret@db:5432/app
    ports:
      - "8080:8080"
    secrets:
      - db_password

secrets:
  db_password:
    file: ./db_password.txt

volumes:
  db_data:
```

Common commands:

```bash
docker compose up -d          # build/create/start all services
docker compose logs -f        # follow logs
docker compose ps             # list service containers
docker compose exec app sh    # shell into the app service
docker compose down           # stop and remove containers, network
docker compose down -v        # also remove named volumes
docker compose config         # validate and print the resolved config
```

`depends_on` with `condition: service_healthy` waits for a dependency's healthcheck before starting.

## 3. Image security and rootless Docker

### Security best practices

| Practice | Why |
|----------|-----|
| **Run as non-root** (`USER` in Dockerfile) | A container breakout runs with the container user's privileges, not root |
| **Use distroless or `scratch` base images** | Smaller attack surface; fewer tools for an attacker |
| **Pin images by digest** | `nginx@sha256:abc123...` guarantees the exact bytes |
| **Avoid `--privileged`** | Disables most isolation; only for special cases (e.g., Docker-in-Docker) |
| **Scan images** | Trivy, Grype, Docker Scout, Snyk — catch CVEs in base images and app deps |
| **Use secrets, not env vars**, for passwords | Env vars are visible via `docker inspect` and `/proc` |

### Rootless Docker

Runs the daemon and containers as a non-root user, using **user namespaces** to map the container root to an unprivileged host UID.

```bash
# Install (rootless mode, Debian/Ubuntu example)
curl -fsSL https://get.docker.com/rootless | sh

# Export environment (add to ~/.bashrc)
export PATH=/home/$USER/bin:$PATH
export DOCKER_HOST=unix:///run/user/1000/docker.sock
```

Trade-offs:
- Safer default (no root daemon).
- Some features limited: overlay networks, certain volume types, port binding below 1024 (needs `sysctl net.ipv4.ip_unprivileged_port_start=0`).

## 4. Docker Swarm (native orchestration)

Swarm is Docker's built-in cluster manager and orchestrator. Simpler than Kubernetes but less feature-rich.

### Key concepts

| Concept | Meaning |
|---------|---------|
| **manager node** | Runs the control plane; schedules tasks |
| **worker node** | Runs containers (tasks) |
| **service** | Declarative definition of desired container state (replicas, image, ports) |
| **task** | A single container instance scheduled on a node |
| **stack** | Group of services defined in a Compose-like file |
| **routing mesh** | Any node can forward a published port to the correct task |
| **secrets / configs** | Encrypted-at-rest secrets and non-sensitive configs |

### Basic Swarm workflow

```bash
docker swarm init --advertise-addr <manager-ip>        # on manager
docker swarm join --token <token> <manager-ip>          # on each worker
docker node ls                                          # list nodes

docker service create --name web --replicas 3 -p 8080:80 nginx:1.25
docker service ls
docker service ps web
docker service scale web=5
docker service update --image nginx:1.26 web            # rolling update

docker stack deploy -c compose.yaml mystack             # deploy a stack
docker stack rm mystack
```

Swarm performs rolling updates by default (`update-parallelism`, `update-delay`, `failure-action`).

## 5. Private registry

Use a private registry when you cannot (or should not) push images to Docker Hub — proprietary code, air-gapped environments, or compliance.

### Run a registry (dev/test)

```bash
docker run -d -p 5000:5000 --name registry \
  -v /opt/registry/data:/var/lib/registry \
  registry:2
```

### Push to it

```bash
docker tag myapp:1.0 localhost:5000/myapp:1.0
docker push localhost:5000/myapp:1.0
docker run localhost:5000/myapp:1.0
```

Production hardening:
- **TLS** — terminate HTTPS at a reverse proxy (nginx/Traefik) or use Let's Encrypt.
- **Authentication** — `htpasswd` or delegate to an OIDC provider.
- **Storage backend** — S3, Azure Blob, GCS, or filesystem (filesystem is fine for single-node).
- **Garbage collection** — run `registry garbage-collect` periodically to reclaim orphaned layers.
- **Mirror / proxy cache** — pull-through cache to Docker Hub reduces external bandwidth.

## 6. Resource limits and isolation

Limit what a container can consume so one misbehaving container cannot starve the host.

```bash
docker run -d \
  --cpus="1.5"                # CPU time (1.5 CPUs)
  --memory="512m"             # memory limit
  --memory-swap="1G"          # memory + swap
  --pids-limit=100            # max processes
  --blkio-weight=500          # relative I/O weight (10-1000)
  myapp:1.0
```

Inspect actual usage:

```bash
docker stats                    # live CPU/memory/IO/network per container
docker inspect -f '{{.HostConfig.CpuQuota}}' <container>
```

## 7. BuildKit and Buildx

BuildKit is the modern Docker image builder (default in recent Docker versions). It enables:

- Parallel layer processing (faster builds).
- Cache mounting (`RUN --mount=type=cache,target=/root/.cache`).
- Secret mounting without baking secrets into layers (`RUN --mount=type=secret,id=mysecret`).
- SSH forwarding for private Git deps (`RUN --mount=type=ssh`).
- Multi-platform builds (`linux/amd64`, `linux/arm64`).

Enable explicitly:

```bash
export DOCKER_BUILDKIT=1
```

Buildx extends `docker build` with multi-platform and builder-node support:

```bash
docker buildx create --use
docker buildx build --platform linux/amd64,linux/arm64 \
  -t myuser/myapp:1.0 --push .
```

## 8. Logging and debugging

| Command | Purpose |
|---------|---------|
| `docker logs -f <container>` | Follow stdout/stderr |
| `docker inspect <container>` | Full low-level config and state |
| `docker events` | Real-time daemon events (start, die, attach) |
| `docker top <container>` | Running processes inside a container |
| `docker exec -it <container> sh` | Interactive shell for debugging |
| `docker cp <container>:/path ./path` | Copy files out of a container |

Logging drivers (`--log-driver`): `json-file` (default), `syslog`, `journald`, `fluentd`, `awslogs`, `gcplogs`, `splunk`, `none`. Rotate `json-file` logs to prevent disk fill:

```bash
docker run --log-driver json-file \
  --log-opt max-size=10m --log-opt max-file=3 myapp:1.0
```

## 9. Sources

- Docker Docs — Develop with Docker: https://docs.docker.com/develop/
- Docker Docs — Dockerfile reference: https://docs.docker.com/reference/dockerfile/
- Docker Docs — Compose: https://docs.docker.com/compose/
- Docker Docs — Swarm: https://docs.docker.com/engine/swarm/
- Docker Docs — Deploy to a private registry: https://docs.docker.com/registry/
- Docker Docs — Rootless: https://docs.docker.com/engine/security/rootless/
- Docker Docs — Resource constraints: https://docs.docker.com/config/containers/resource_constraints/
- BuildKit: https://github.com/moby/buildkit
- Buildx: https://docs.docker.com/build/
- Open Container Initiative (OCI): https://opencontainers.org/
- Distroless base images: https://github.com/GoogleContainerTools/distroless
- Trivy (vulnerability scanner): https://github.com/aquasecurity/trivy

## Related notes

- [[Docker Basics]] — prerequisite concepts
- [[Kubernetes Basics]] — container orchestration beyond a single host
- [[Kubernetes Advanced]] — production-grade orchestration
- [[LinuxPlus_Cheatsheet]] §13 — container/Podman quick reference

## Status

- [ ] Multi-stage build used to shrink an image
- [ ] Compose file with healthchecks and secrets
- [ ] Swarm cluster with a scaled service
- [ ] Private registry running with TLS
- [ ] Rootless Docker tested
- [ ] Image scanned for vulnerabilities
