# Application Database Selection Guide

> **Audience:** Senior DBA / data architect  
> **Purpose:** Worked recommendation examples — how to pick (and combine) databases for real application archetypes, following the framework in `00_Database_Types_Overview_and_Decision_Framework.md`.  
> **Status:** Practical reference — the "recommending what would work for an application" layer.

---

## 1. How to use this guide

Each archetype below lists:
- **The workload** — what the application does
- **Recommended stack** — the database(s) and why
- **What lives where** — which store owns which data (system of record vs cache/derived)
- **Senior DBA notes** — operational gotchas, scaling, failure modes

Use these as **starting points**, not mandates. Run each through the 5-step framework in `00_Overview` before committing.

---

## 2. Application archetypes

### A. E-commerce platform
**Workload:** product catalog, inventory, orders, payments, cart, search, recommendations.

| Component | Recommended store | Role |
|-----------|-------------------|------|
| Orders, payments, inventory, balances | **Relational (PostgreSQL)** | System of record — ACID for money and stock |
| Product catalog | **Document (MongoDB)** | Flexible, evolving attributes per category |
| Product search & discovery | **Search (Elasticsearch/OpenSearch)** | Full-text + faceted filtering; derived from catalog |
| Shopping cart, sessions | **Key-Value (Redis)** | TTL ephemeral state, sub-ms reads |
| Recommendations | **Vector (pgvector / Weaviate)** or **Graph** | Similarity or relationship-based |

**Senior DBA notes:** PostgreSQL is the system of record; never let Redis or Elasticsearch be the only copy of order or inventory data. Use CDC (Debezium) to keep search and recommendations in sync. Inventory updates must be ACID — don't model stock as a Redis counter without reconciliation.

---

### B. SaaS multi-tenant B2B application
**Workload:** tenant data, subscriptions, users, workspace content, workspace search, rate limiting, caching.

| Component | Recommended store | Role |
|-----------|-------------------|------|
| Tenant data, subscriptions, billing | **Relational (PostgreSQL)** | System of record — strong consistency, per-tenant isolation |
| Workspace / document content | **Document (MongoDB)** | Flexible per-workspace schema |
| Workspace search | **Search (Elasticsearch)** | Full-text across workspace content |
| Caching, rate limits, feature flags | **Key-Value (Redis)** | Sub-ms lookups, TTL |
| Tenant metadata / config | **Key-Value (Redis)** | Fast read-by-key |

**Senior DBA notes:** Enforce tenant_id on every query (row-level security or application filter) to prevent cross-tenant data leaks. Scale reads with PostgreSQL read replicas per region. Use Redis for rate-limiting counters with Lua scripts to avoid race conditions.

---

### C. IoT / telemetry platform
**Workload:** millions of device readings per second, device registry, alerts, dashboards, historical analysis.

| Component | Recommended store | Role |
|-----------|-------------------|------|
| Device registry, metadata, provisioning | **Relational (PostgreSQL)** | System of record for devices |
| Sensor readings, metrics, events | **Time-Series (InfluxDB / TimescaleDB / Timestream)** | High ingest, time-range queries, downsampling |
| Device event log / audit | **Wide-Column (Cassandra/Scylla)** or Time-Series | Append-only event history |
| Alerts / dashboards | **Time-Series + Search** | Downsampled metrics; log search for diagnostics |

**Senior DBA notes:** Cardinality is the killer — don't tag with `device_id` if you have millions of devices as separate series; use fields for high-cardinality values, tags only for low-cardinality dimensions (region, device_type). Set retention + downsampling from day one (raw 30 days → 1h rollups for 2 years). Raw telemetry is not the system of record for device state.

---

### D. Fraud detection / recommendation engine
**Workload:** relationships between accounts/devices, embedding similarity, real-time scoring, transaction system of record.

| Component | Recommended store | Role |
|-----------|-------------------|------|
| Accounts, transactions, balances | **Relational (PostgreSQL)** or **Ledger** | System of record — ACID for money |
| Relationship graph (shared devices, addresses) | **Graph (Neo4j / Neptune)** | Fraud rings, identity graphs |
| Embedding similarity (behavior, devices) | **Vector (pgvector / Weaviate)** | "Similar behavior" detection |
| Real-time scoring cache | **Key-Value (Redis)** | Sub-ms feature lookup at decision time |

**Senior DBA notes:** Graph and vector are query layers; the balance/transaction ledger is relational. Run graph algorithms on replicas or snapshots, not the hot primary. Use Redis as the real-time feature store for the fraud model, refreshed from the system of record via CDC.

---

### E. Content / media platform
**Workload:** articles, videos, user profiles, comments, content search, recommendations, asset delivery.

| Component | Recommended store | Role |
|-----------|-------------------|------|
| Articles, videos, user profiles | **Document (MongoDB)** | Flexible, evolving content schema |
| Content search & discovery | **Search (Elasticsearch)** | Full-text + facets |
| User sessions, caching, rate limits | **Key-Value (Redis)** | Ephemeral state |
| Assets (video/image files) | **Object storage (S3)** | Not a database — store blobs here, paths in DB |
| Comments / activity feeds | **Wide-Column (Cassandra)** or Document | Write-heavy timelines |

**Senior DBA notes:** Never store large binary assets inside any database — object storage with a path/reference in the document store. Comments/feeds are write-heavy; wide-column fits, or document with bounded arrays. Search index is derived; reindex from the document store on mapping changes.

---

### F. Financial ledger / payments
**Workload:** balances, money movement, double-entry accounting, audit, compliance.

| Component | Recommended store | Role |
|-----------|-------------------|------|
| Ledger entries, balances, transactions | **Ledger / Immutable (QLDB or PostgreSQL append-only)** | Tamper-evident system of record |
| Operational account state (current balances) | **Relational (PostgreSQL)** | Fast current-state queries; sync from ledger |
| Audit / compliance queries | **Ledger + warehouse** | Time-travel from ledger; BI from warehouse |

**Senior DBA notes:** Immutability conflicts with GDPR right-to-erasure — plan redaction, not deletion. Verify hash chains periodically. Run analytics on a warehouse replica, not the ledger. If you don't have a legal immutability requirement, a PostgreSQL append-only audit pattern may be simpler than a dedicated ledger product.

---

## 3. Stack decision matrix (quick reference)

| Archetype | System of record | Cache/session | Search | Specialty |
|-----------|------------------|---------------|--------|-----------|
| E-commerce | Relational | Redis | Elasticsearch | Document (catalog), Vector (recs) |
| SaaS B2B | Relational | Redis | Elasticsearch | Document (content) |
| IoT / telemetry | Relational (registry) | Redis | Search (logs) | Time-Series (metrics) |
| Fraud / recs | Relational or Ledger | Redis | — | Graph, Vector |
| Content / media | Document | Redis | Elasticsearch | Object storage (assets) |
| Financial ledger | Ledger / Relational | Redis | — | — |

**Pattern:** Almost every production stack is **polyglot**: one system of record (relational or ledger) + one or more derived/specialty stores. Never make a cache or search index your only copy of data.

---

## 4. Anti-patterns to reject

| Anti-pattern | Why it fails | Correct approach |
|--------------|--------------|------------------|
| "One database for everything" | No single engine excels at all workloads; over- or under-engineered | Polyglot persistence, matched to access pattern |
| Search index as system of record | Not ACID, indexes are copies, can be lost | Relational system of record; reindex from it |
| Redis as the only copy of user data | Volatile, evictable, not durable | System of record behind the cache |
| Relational for millions of events/sec | Write ceiling, sharding pain | Time-series or wide-column for ingest |
| Graph for everything | Weak ad-hoc queries, limited horizontal write scale | Graph for relationships; relational for transactions |
| TSDB for business transactions | Not a system of record, no ACID | Relational or ledger for money/state |
| Storing blobs inside the database | Bloats backups, slows queries | Object storage + path reference |

---

## 5. Pre-commit checklist (for the senior DBA signing off)

- [ ] System of record identified and ACID requirements documented
- [ ] Access patterns mapped to store types (point lookup, range, join, text, graph, vector, spatial)
- [ ] Consistency model chosen per store (ACID vs eventual) and acceptable to the business
- [ ] Scaling story: read replicas, sharding, partitioning, multi-region
- [ ] Durability: backups, PITR, replication factor, RPO/RTO
- [ ] Observability: query latency, cache hit ratio, replication lag, connection pools
- [ ] Data sync: CDC / reindex plan between system of record and derived stores
- [ ] Security: encryption at rest/in transit, row-level/tenant isolation, secrets not in code
- [ ] Exit strategy: how to migrate off each store if it misses its SLA
- [ ] Cost: managed vs self-hosted, license, storage growth, DBA toil

---

## 6. Default recommendation

> **For a new application with no proven specialty requirement: start with PostgreSQL (managed).**  
> Add Redis for caching/sessions, Elasticsearch/OpenSearch for search, and specialty stores (time-series, graph, vector, spatial) **only when a workload demonstrably requires them**. Relational is the cheapest to operate, the easiest to staff, and the hardest to outgrow — specialty stores add operational complexity, so add them deliberately.

---

## Related notes

- `00_Database_Types_Overview_and_Decision_Framework.md` — the 5-step framework
- `01_Relational_Databases_RDBMS.md` through `14_Legacy_Hierarchical_Network_Object.md` — per-type details
- `README.md` — scope and conventions

*Last updated: 2026-12-23*