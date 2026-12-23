# NewSQL Databases

> **Audience:** Senior DBA / data architect  
> **Type:** Hybrid — relational SQL with horizontal scale + ACID  
> **Consistency model:** Strong ACID, distributed  
> **Status:** For when you outgrow a single relational primary but can't give up SQL, joins, or ACID — the "scale-out SQL" category.

---

## 1. What it is

NewSQL is a class of relational databases that provide **the SQL interface and ACID guarantees of a traditional RDBMS** while scaling **horizontally** across multiple nodes like a NoSQL system. The goal: no more sharding the application manually to escape a single write primary. NewSQL engines distribute data, transactions, and query execution across a cluster while preserving serializability and relational semantics.

NewSQL sits between classic RDBMS (strong consistency, vertical scale) and NoSQL (horizontal scale, eventual consistency). It is the answer to "we need PostgreSQL semantics at Google/Facebook scale."

---

## 2. Core concepts & architecture

| Concept | What it means operationally |
|---------|-----------------------------|
| **Distributed SQL** | SQL layer over a distributed storage and transaction layer |
| **Distributed transactions** | Two-phase commit (2PC), Paxos/Raft consensus, or timestamp oracle for cross-node ACID |
| **Synchronous replication** | Replicas acknowledge before commit (strong consistency, higher latency) |
| **Automatic sharding / partitioning** | Data distributed across nodes transparently; rebalancing as nodes join/leave |
| **Shared-nothing** | Each node owns its CPU, memory, and disk; no shared storage bottleneck |
| **SQL interface** | Standard SQL, joins, ACID transactions — applications connect with normal JDBC/ODBC drivers |
| **NewSQL vs sharded RDBMS** | Sharding is automatic and transparent to the app, not application-managed |

---

## 3. Strengths

| Strength | Why it matters |
|----------|----------------|
| **Horizontal write scale** | Writes scale by adding nodes; no single write primary bottleneck |
| **ACID + SQL** | Joins, transactions, referential integrity — the full relational model |
| **Transparent sharding** | Application doesn't manage shard keys or cross-shard joins manually |
| **Strong consistency** | Linearizable/serializable across the cluster; no eventual-consistency surprises |
| **OLTP + HTAP** | Some engines support hybrid transactional/analytical processing on the same data |
| **Cloud-native options** | Serverless and auto-scaling variants available |

---

## 4. Weaknesses & pitfalls

| Weakness | Operational impact |
|----------|--------------------|
| **Cross-partition transaction cost** | Transactions spanning nodes incur 2PC/consensus latency; hotspots on a shard hurt |
| **Complexity** | Distributed consensus, replica management, rebalancing — more ops surface than a single Postgres |
| **Latency** | Cross-region strong consistency is expensive (speed of light); multi-region needs careful topology |
| **Ecosystem maturity** | Smaller DBA talent pool, fewer tools, less community than PostgreSQL/MySQL |
| **Vendor risk** | Some NewSQL products are niche or have been acquired/sunset; check longevity |
| **Not always "drop-in" SQL** | Some SQL features unsupported or slower distributed (some joins, some window functions) |
| **Cost** | Distributed clusters cost more than a single managed RDS instance |

**Common DBA traps:** underestimating cross-partition latency, ignoring hot shards, treating NewSQL like a single-node RDBMS (no connection pooling/read-replica tuning), not testing failover/rebalance, choosing a product with shaky vendor longevity, running heavy analytics on the OLTP cluster without HTAP design.

---

## 5. Ideal use cases

- **Outgrown single primary:** relational workload where write volume exceeds one primary but you can't drop SQL/ACID
- **Replacing manual sharding:** applications currently sharded by customer/tenant in the app layer
- **Global applications needing strong consistency:** financial, inventory, booking at multi-region scale
- **HTAP workloads:** transactional + real-time analytics on the same data (some engines)
- **SaaS multi-tenant at scale:** per-tenant data distributed, strong consistency per tenant

---

## 6. When to avoid it

- **Workload fits on one primary** → Classic RDBMS (PostgreSQL/RDS) is simpler and cheaper
- **You need eventual consistency & massive simple-key throughput** → Key-Value / Wide-Column
- **You need graph or full-text as primary** → Graph / Search
- **Budget-constrained small workload** → Don't pay for distributed SQL you don't need
- **Vendor longevity uncertain** → Verify product roadmap and exit path

---

## 7. Implementations

| Product | License / model | Notes |
|---------|-----------------|-------|
| **Google Cloud Spanner** | Proprietary (managed) | The canonical NewSQL; globally distributed, strong consistency (TrueTime), SQL, horizontal scale; expensive, AWS/GCP latency considerations. |
| **CockroachDB** | BSL / community | Open-core distributed SQL; PostgreSQL-compatible; Raft consensus; multi-region; self-managed and cloud (CockroachDB Cloud). Leading open-source NewSQL. |
| **YugabyteDB** | Apache 2 / commercial | PostgreSQL-compatible distributed SQL; two storage layers (DocDB for NoSQL-like, PostgreSQL layer for SQL); multi-region. |
| **TiDB** | Apache 2 / commercial | PingCAP; MySQL-compatible; HTAP (TiKV row + TiFlash columnar); widely used in Asia; complex ops. |
| **VoltDB** | Proprietary | In-memory, ACID, partitioned SQL; high-velocity decisioning (fraud, ad-tech). |
| **Google AlloyDB** | Proprietary (managed) | PostgreSQL-compatible with a distributed storage layer; more "enhanced PostgreSQL" than pure NewSQL. |

---

## 8. Typical patterns senior DBAs should teach

- **Design for locality:** Keep related rows on the same node (tenant/shard locality) to avoid cross-partition transactions; use tenant_id or region as a leading shard column.
- **Avoid cross-shard joins and transactions where possible:** They're supported but slow; model data so most transactions are single-partition.
- **Connection pooling is still required:** Distributed SQL doesn't remove connection overhead; use PgBouncer/connection pools.
- **Read replicas / follower reads:** Scale reads with follower reads (stale-ok) vs strongly consistent reads; choose per query.
- **Multi-region topology:** Place voters/leaders near users; strong consistency across regions incurs latency; use follower reads for local latency.
- **Monitor rebalancing:** Node add/remove triggers data rebalancing; throttle and monitor during ops events.
- **Test failover hard:** Kill nodes, partitions, regions; verify automatic failover and no data loss at your consistency level.

---

## 9. NewSQL vs alternatives

| Scenario | NewSQL | Better alternative |
|----------|--------|-------------------|
| Single primary fits the workload | ⚠️ Overkill | Classic RDBMS (PostgreSQL/RDS) |
| SQL + ACID at horizontal scale | ✅ Best fit | — |
| Massive simple-key throughput | ❌ No | Key-Value / Wide-Column |
| Graph / full-text primary | ❌ No | Graph / Search |
| Replacing manual app sharding | ✅ Best fit | — |
| Multi-region strong consistency | ✅ Good (Spanner/Cockroach) | — |
| Budget-sensitive small app | ❌ No | Managed RDS |

---

## 10. Senior DBA decision checklist — "Choose NewSQL when…"

- [ ] You need SQL, joins, and ACID transactions
- [ ] Write volume exceeds a single relational primary (or you're already sharding in the app)
- [ ] You want horizontal scale without application-managed sharding
- [ ] Strong consistency across the cluster is required
- [ ] You can operate distributed consensus/replication (or pay for managed)
- [ ] You've verified vendor longevity and an exit path

**Recommendation:** If you've outgrown a single PostgreSQL primary and need to keep SQL/ACID, **CockroachDB** is the leading open-source distributed SQL option; **Google Cloud Spanner** if you're GCP-native and need global strong consistency; **YugabyteDB** or **TiDB** for MySQL/PostgreSQL-compatible alternatives. For most teams, though, first exhaust vertical scaling, read replicas, and partitioning on a classic RDBMS — NewSQL is for when that ceiling is real.

---

## 11. Resources

- **[CockroachDB Documentation](https://www.cockroachlabs.com/docs)** — distributed SQL, transactions, multi-region
- **[Google Cloud Spanner Documentation](https://cloud.google.com/spanner/docs)** — TrueTime, distributed SQL
- **[YugabyteDB Documentation](https://docs.yugabyte.com)** — PostgreSQL-compatible distributed SQL
- **[TiDB Documentation](https://docs.pingcap.com)** — HTAP, MySQL-compatible
- **[The NewSQL landscape (Martin Fowler / industry)](https://martinfowler.com/articles/)** — conceptual grounding
- **Reference sites:** InterSystems "11 Types of Databases"; Matillion "Types of Databases with Examples"; MongoDB "Types of Databases"; Medium "Choosing the Right Database" (Dinesh Arney)

---

## 12. Quick reference card

```
NewSQL databases — senior DBA one-liner
---------------------------------------
Model:        Relational tables + SQL + ACID, distributed across nodes
Consistency:  Strong ACID (distributed consensus / 2PC)
Scales:       Horizontal reads AND writes by adding nodes
Best for:     Outgrown single primary, replacing app sharding, SQL+ACID at scale
Avoid for:    Fits on one primary (use RDS), simple KV throughput, graph/full-text primary
Start here:   CockroachDB (open-source), Cloud Spanner (GCP), YugabyteDB/TiDB (alternatives)
Locality rule: Keep related data on the same node; avoid cross-partition transactions
Golden rule:  Exhaust vertical scaling + read replicas on Postgres before NewSQL
```

*Last updated: 2026-12-23 | CockroachDB 23 / Spanner / YugabyteDB / TiDB context*