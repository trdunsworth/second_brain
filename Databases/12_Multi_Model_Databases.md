# Multi-Model Databases

> **Audience:** Senior DBA / data architect  
> **Type:** Hybrid — one engine, multiple data models  
> **Consistency model:** Varies by model and engine  
> **Status:** Use when you genuinely need 2+ models and want to reduce operational sprawl — but don't let "one engine does all" hide the fact that each model still has its own trade-offs.

---

## 1. What it is

A multi-model database is a single engine that supports **two or more data models** (document, graph, key-value, wide-column, relational, vector, spatial) through multiple APIs or query languages, typically sharing one storage backend and one cluster. The promise is operational simplification: one backup, one monitoring stack, one patch cycle, one set of credentials, instead of running and operating five specialty databases.

The catch: a jack-of-all-trades is rarely best-of-breed at each model. Multi-model works when your needs are **moderate** across models and operational simplicity outweighs per-model optimization.

---

## 2. Core concepts & architecture

| Concept | What it means operationally |
|---------|-----------------------------|
| **Multiple APIs** | One cluster exposes e.g., SQL, document (JSON), graph (Gremlin/Cypher), key-value, vector endpoints |
| **Shared storage backend** | One storage engine persists all models (often document/KV under the hood) |
| **Single cluster/operations** | One install, one backup, one monitoring, one upgrade path |
| **Polyglot inside one engine** | Different data models for different workloads within the same database instance |
| **Consistency varies** | Relational model may be ACID; document model eventual; model choice drives behavior |
| **Index per model** | Each model maintains its own indexes on the shared storage |

---

## 3. Strengths

| Strength | Why it matters |
|----------|----------------|
| **Operational simplicity** | One engine to install, back up, monitor, patch, and secure |
| **Reduced infrastructure** | Fewer clusters, licenses, VPCs, and connection strings to manage |
| **Single governance plane** | One backup policy, one encryption setup, one access-control model |
| **Data co-location** | Document + graph + relational data can reference each other without cross-database ETL |
| **Good for moderate needs** | When no single workload is extreme enough to justify a dedicated specialty engine |

---

## 4. Weaknesses & pitfalls

| Weakness | Operational impact |
|----------|--------------------|
| **Not best-of-breed per model** | The graph, document, or SQL engine inside is usually weaker than a dedicated Neo4j, MongoDB, or PostgreSQL |
| **Shared resource contention** | A heavy graph traversal can starve the document workload on the same cluster |
| **Consistency confusion** | Different models offer different guarantees; developers must know which model gives ACID vs eventual |
| **Vendor lock-in** | Multi-model APIs are often proprietary; migrating off is harder than migrating one specialty store |
| **"One engine" fallacy** | It doesn't eliminate the need to understand each model's data modeling, tuning, and failure modes |
| **Limited ecosystem** | Fewer drivers, tools, and community per model than the dedicated equivalents |

**Common DBA traps:** assuming one backup strategy fits all models (graph backups differ from document), running heavy analytical queries on the same cluster as hot transactional workloads, treating all models as equally performant, under-provisioning for the combined workload.

---

## 5. Ideal use cases

- **Moderate polyglot needs:** an app that needs document + graph + key-value but none at extreme scale
- **Small-to-mid teams:** limited DBA/ops bandwidth; one engine is easier to staff and operate
- **Rapid prototyping:** try document, then graph, then vector without standing up new clusters
- **Edge / embedded deployments:** one binary to ship with multiple access patterns
- **Content platforms:** documents (articles) + graph (related content/tags) + KV (caching) in one engine

---

## 6. When to avoid it

- **One workload is extreme** (massive ingest, sub-ms KV at millions of ops, complex graph at scale) → Dedicated specialty engine
- **You need best-of-breed per model** → Polyglot persistence with dedicated stores
- **Regulatory/separation requirements** demand physically isolated stores → Separate databases
- **Team lacks multi-model expertise** → You'll under-tune every model

---

## 7. Implementations

| Product | License | Models | Notes |
|---------|---------|--------|-------|
| **ArangoDB** | Apache 2.0 / commercial | Document + graph + key-value | AQL query language; Foxx microservices; strong multi-model story; default multi-model recommendation. |
| **Azure Cosmos DB** | Proprietary (managed) | Document + KV + graph (Gremlin) + column-family + vector | Globally distributed, 5 consistency levels, multi-API; Azure-native. |
| **OrientDB** | Apache 2.0 | Graph + document + key-value + object | Java; older, smaller community than ArangoDB. |
| **Couchbase** | Community/Enterprise | Document + key-value + search + vector (via analytics) | Memory-first; N1QL (SQL for JSON). |
| **PostgreSQL** (with extensions) | PostgreSQL license | Relational + document (JSONB) + vector (pgvector) + spatial (PostGIS) + search (full-text) | The pragmatic "multi-model" if you already run Postgres — extensions add models without a new engine. |
| **FoundationDB** | Apache 2.0 | Key-value core with layers (document, etc.) | Distributed KV with ACID; layers build models on top. |

---

## 8. Typical patterns senior DBAs should teach

- **Model per workload, not per entity:** Use the right API for the query (document for catalog, graph for recommendations), but keep them in one cluster only if load is moderate.
- **Watch shared resources:** Isolate heavy analytical/ETL workloads (read replicas or separate cluster) from hot transactional traffic.
- **Know the consistency per model:** Don't assume the document API gives ACID just because the relational API does.
- **One backup, but test restores per model:** A graph restore may differ from a document restore; validate each.
- **Avoid cross-model joins at query speed:** Co-locating models doesn't mean joining them is fast; model your data so each query stays mostly in one model.
- **Plan the exit:** Multi-model lock-in is real; keep an export path and don't build business logic that only works in the proprietary query language.

---

## 9. Multi-model vs dedicated polyglot

| Factor | Multi-model (one engine) | Dedicated polyglot (separate stores) |
|--------|-------------------------|--------------------------------------|
| Operations | One cluster to manage | Multiple clusters/engines |
| Performance per model | Good enough for moderate loads | Best-of-breed per model |
| Resource isolation | Shared (contention risk) | Isolated |
| Lock-in | Higher (proprietary multi-model API) | Lower per store (standard APIs) |
| Team skills | One engine to learn | Multiple engines |
| Best when | Moderate needs, small ops team | Extreme or differentiated workloads |

---

## 10. Senior DBA decision checklist — "Choose multi-model when…"

- [ ] You genuinely need 2+ data models (e.g., document + graph + KV)
- [ ] No single workload is extreme enough to justify a dedicated specialty engine
- [ ] Operational simplicity (one backup, one cluster, one team) is a priority
- [ ] You understand each model's consistency, indexing, and failure behavior
- [ ] You have an exit strategy and aren't locked into proprietary queries for core logic

**Recommendation:** If you already run PostgreSQL, the most pragmatic "multi-model" is **PostgreSQL + JSONB + pgvector + PostGIS + full-text** — relational core with document, vector, spatial, and search extensions, no new engine. If you need a dedicated multi-model cluster, **ArangoDB** (self-managed) or **Azure Cosmos DB** (managed, Azure-native) are the leading options. For extreme workloads in any one model, break out a dedicated store instead.

---

## 11. Resources

- **[ArangoDB Documentation](https://www.arangodb.com/docs)** — AQL, data modeling, deployment
- **[Azure Cosmos DB Documentation](https://learn.microsoft.com/azure/cosmos-db)** — multi-model, consistency levels
- **[PostgreSQL Extensions](https://www.postgresql.org/docs)** — JSONB, pgvector, PostGIS, full-text search
- **[FoundationDB](https://foundationdb.org)** — distributed KV with layers
- **Reference sites:** Matillion "Types of Databases with Examples"; InterSystems "11 Types of Databases"; MongoDB "Types of Databases"; Medium "Choosing the Right Database" (Dinesh Arney)

---

## 12. Quick reference card

```
Multi-model databases — senior DBA one-liner
---------------------------------------------
Model:        One engine, 2+ data models (document/graph/KV/relational/etc.)
Consistency:  Varies by model — know which is ACID vs eventual
Scales:       Shared cluster; resource contention risk
Best for:   Moderate polyglot needs, small ops teams, rapid prototyping
Avoid for:    Extreme per-model workloads, best-of-breed requirements, strict isolation
Start here:   PostgreSQL + JSONB + pgvector + PostGIS (no new engine)
Golden rule:  One engine ≠ one-size-fits-all; each model keeps its trade-offs
```

*Last updated: 2026-12-23 | ArangoDB / Cosmos DB / PostgreSQL context*