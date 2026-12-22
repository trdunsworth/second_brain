---
type: guide
topic: Docker fundamentals — containers vs VMs, Docker Engine, images, containers, Dockerfile, networking, volumes, Docker Hub
date: 2026-12-22
status: active
tags:
  - linux
  - docker
  - containers
  - devops
  - basics
---

# Docker Basics

Docker is a platform for building, shipping, and running **containers**: lightweight, portable, isolated processes that package an application with its dependencies. Containers share the host OS kernel, unlike virtual machines (VMs), which each run a full guest OS through a hypervisor.

## 1. Core concepts

| Concept | Meaning |
|---------|---------|
| **Image** | Read-only template with instructions for creating a container. Built in layers; each `Dockerfile` instruction adds a layer. |
| **Container** | A runnable instance of an image. Isolated filesystem, network, and process namespace; writable top layer. |
| **Registry** | Service that stores and distributes images (e.g., Docker Hub, a private registry). |
| **Repository** | A named collection of related images, often with multiple tags (e.g., `nginx:1.25`, `nginx:alpine`). |
| **Tag** | A label pointing to a specific image version. `latest` is a tag, not a guarantee of "newest stable." |
| **Dockerfile** | Text file with instructions to assemble an image. |
| **Docker Engine** | The runtime (daemon `dockerd` + CLI `docker`) that builds and runs containers. |

### Containers vs VMs

| | Container | VM |
|---|-----------|----|
| OS sharing | Shares host kernel | Each VM has its own guest kernel |
| Startup | Seconds | Minutes |
| Overhead | Low (MBs of RAM) | High (GBs of RAM) |
| Isolation | Process/namespace-level | Hypervisor-level (stronger) |

> [!note] **Namespaces and cgroups** are the Linux primitives Docker uses. Namespaces isolate what a container sees (PID, network, mount, UTS, IPC, user); cgroups limit how much it uses (CPU, memory, I/O). See [[LinuxPlus_Cheatsheet]] §13.

## 2. Installing Docker

| Option | When to use |
|--------|-------------|
| **Docker Engine** (Community Edition) | Linux servers; install via the official Docker repo (`docker-ce`, `docker-ce-cli`, `containerd.io`) |
| **Docker Desktop** | Windows/macOS; includes Engine, CLI, Compose, and a lightweight VM |
| **Rootless Docker** | Running the daemon as a non-root user; better security, some networking/storage limitations |

On Debian/Ubuntu (official method):

```bash
# Add Docker's official GPG key and repository
sudo apt-get update
sudo apt-get install -y ca-certificates curl gnupg
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
  https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Allow your user to run docker without sudo (optional)
sudo usermod -aG docker $USER   # log out and back in
```

### Fedora 45

Fedora uses `dnf`. Docker publishes an official Fedora repository.

```bash
# Install dnf-plugins-core (provides dnf config-manager)
sudo dnf -y install dnf-plugins-core

# Add Docker's official Fedora repository
sudo dnf config-manager --add-repo https://download.docker.com/linux/fedora/docker-ce.repo

# Install Docker Engine
sudo dnf install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Start and enable Docker
sudo systemctl enable --now docker

# Allow your user to run docker without sudo (optional)
sudo usermod -aG docker $USER   # log out and back in
```

Verify:

```bash
docker --version
docker run hello-world
```

> [!warning] The `docker` group grants root-equivalent privileges. Only add trusted users (see Docker security notes in [[Docker Advanced]]).

## 3. Essential commands

| Command | Purpose |
|---------|---------|
| `docker pull <image>` | Download an image from a registry |
| `docker run <image>` | Create and start a container from an image |
| `docker ps` / `docker ps -a` | List running (or all) containers |
| `docker stop <container>` | Gracefully stop a container |
| `docker start <container>` | Start a stopped container |
| `docker rm <container>` | Remove a stopped container |
| `docker rmi <image>` | Remove an image |
| `docker images` | List local images |
| `docker exec -it <container> <cmd>` | Run a command inside a running container |
| `docker logs <container>` | Show container stdout/stderr |
| `docker inspect <container\|image>` | Low-level JSON details |
| `docker prune` / `docker system prune` | Remove unused containers, images, networks, volumes |

### Common `docker run` flags

| Flag | Meaning |
|------|---------|
| `-d` | Detached mode (run in background) |
| `-it` | Interactive TTY (combine `-i` + `-t`) |
| `--name` | Assign a friendly name |
| `-p HOST:CONTAINER` | Publish a container port to the host |
| `-v HOST:CONTAINER` | Bind-mount a host directory |
| `-e KEY=value` | Set an environment variable |
| `--rm` | Auto-remove container on exit |
| `--network` | Attach to a network |
| `--cpus` / `--memory` | Resource limits (see [[Docker Advanced]]) |

Example:

```bash
docker run -d --name web -p 8080:80 -e NGINX_PORT=80 nginx:1.25
```

## 4. Images and Dockerfile

### Dockerfile instruction reference

| Instruction | Purpose | Notes |
|-------------|---------|-------|
| `FROM` | Base image | Always first; can appear multiple times for multi-stage builds |
| `RUN` | Execute a command during build | Creates a layer; use `&&` to combine and reduce layers |
| `CMD` | Default command/args at runtime | Overridable at `docker run`; only one effective `CMD` |
| `ENTRYPOINT` | Fixed executable at runtime | Not overridden by `docker run` args (those become args to entrypoint) |
| `COPY` | Copy files from build context | Preferred over `ADD` for plain file copies |
| `ADD` | Copy + auto-extract tar / fetch URLs | Use only when you need tar extraction or remote URLs |
| `EXPOSE` | Document intended port | Does not publish; metadata only |
| `ENV` | Set environment variable | Persists in the container |
| `WORKDIR` | Set working directory | Created if missing |
| `USER` | Switch to non-root user | Best practice; avoid running as root |
| `HEALTHCHECK` | Define a container health check | Used by orchestrators and `docker inspect` |
| `LABEL` | Add metadata | Arbitrary key/value |

### Example Dockerfile

```dockerfile
FROM python:3.12-slim AS builder
WORKDIR /app
COPY requirements.txt .
RUN pip install --user -r requirements.txt

FROM python:3.12-slim
WORKDIR /app
# Copy only installed packages from builder
COPY --from=builder /root/.local /root/.local
COPY app.py .
ENV PATH=/root/.local/bin:$PATH
ENV PORT=8080
USER nobody
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s \
  CMD curl -f http://localhost:8080/health || exit 1
CMD ["python", "app.py"]
```

### Build and tag

```bash
docker build -t myapp:1.0 .
docker build -t registry.example.com/myapp:1.0 .
docker push registry.example.com/myapp:1.0
docker tag myapp:1.0 myapp:latest
```

> [!note] **Multi-stage builds** (`FROM ... AS builder ... FROM ... COPY --from=builder`) keep final images small by copying only build artifacts, not build tools. Covered in depth in [[Docker Advanced]].

## 5. Container networking

| Network driver | Use |
|----------------|-----|
| **bridge** (default) | Containers on the same host communicate via an internal bridge; port publish with `-p` |
| **host** | Container shares the host's network namespace (no isolation) |
| **none** | No network interface |
| **overlay** | Multi-host networking (Swarm) |
| **macvlan** | Container gets its own MAC address and LAN IP |

Inspect a container's IP:

```bash
docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' <container>
```

Containers on the same user-defined bridge network can reach each other by container name (DNS is automatic). On the default `bridge` network, name resolution does not work — use a custom network:

```bash
docker network create app-net
docker run -d --name db --network app-net postgres:15
docker run -d --name app --network app-net -p 8080:8080 myapp:1.0
# app can now reach db at hostname "db"
```

## 6. Volumes and data persistence

Containers are ephemeral; data written inside is lost when the container is removed unless you use a volume.

| Type | Description | Use |
|------|-------------|-----|
| **Bind mount** | `-v /host/path:/container/path` | Any host directory; dev work, config files |
| **Named volume** | `-v volumename:/container/path` | Managed by Docker; persists across container removal; best for databases |
| **tmpfs mount** | `--tmpfs /container/path` | In-memory only; sensitive data that must not hit disk |

```bash
# Named volume for a database
docker volume create db-data
docker run -d --name db -v db-data:/var/lib/postgresql/data postgres:15

# Bind mount for config
docker run -d --name web -v /home/user/nginx.conf:/etc/nginx/nginx.conf:ro nginx:1.25
```

> [!warning] Bind mounts with SELinux may need `:z` or `:Z` to relabel; see [[LinuxPlus_Cheatsheet]] §13 and [[Docker Advanced]].

## 7. Docker Hub and registries

```bash
docker login                      # authenticate to Docker Hub
docker pull nginx:1.25            # pull an image
docker tag nginx:1.25 myuser/nginx:1.25
docker push myuser/nginx:1.25     # push to your repository
docker logout
```

Best practices:
- **Pin by digest** (`nginx@sha256:...`) or a specific tag, not `latest`, for reproducible deployments.
- Scan images for vulnerabilities (Docker Scan / Trivy / Snyk) before pushing to production.
- Use `.dockerignore` to exclude files (e.g., `.git`, `node_modules`, secrets) from the build context.

## 8. Your first end-to-end flow

1. `docker pull` a base image.
2. Write a `Dockerfile`; `docker build -t myapp:1.0 .`
3. `docker run -d --name myapp -p 8080:8080 myapp:1.0`
4. `docker logs myapp` to verify it started.
5. `docker exec -it myapp sh` to inspect.
6. `docker stop myapp && docker rm myapp` to clean up.
7. `docker tag` and `docker push` to a registry for deployment.

## 9. Sources

- Docker Docs — Get Started: https://docs.docker.com/get-started/
- Docker Docs — Dockerfile reference: https://docs.docker.com/reference/dockerfile/
- Docker Docs — Networking: https://docs.docker.com/network/
- Docker Docs — Volumes: https://docs.docker.com/storage/volumes/
- Docker Hub: https://hub.docker.com/
- Open Container Initiative (OCI) image spec: https://github.com/opencontainers/image-spec

## Related notes

- [[Docker Advanced]] — Compose, multi-stage builds, Swarm, registries, security
- [[Kubernetes Basics]] — orchestrating containers at scale
- [[LinuxPlus_Cheatsheet]] §13 — container/Podman quick reference

## Status

- [x] Concepts and install
- [ ] Essential commands practiced
- [ ] Custom image built and pushed
- [ ] Multi-container network tested
- [ ] Named volume used with a database
