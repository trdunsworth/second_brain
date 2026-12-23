# Time-Series Databases

> **Audience:** Senior DBA / data architect  
> **Type:** Specialized — time-series  
> **Consistency model:** Eventual to strong depending on engine; usually write-optimized  
> **Status:** Purpose-built for timestamped metrics and events — monitoring, IoT, financial ticks, and observability.

---

## 1. What it is

A time-series database (TSDB) is optimized for **timestamped data points** — metrics, events, sensor readings, trades — where every record has a time dimension and workloads are dominated by **time-range scans**, **downsampling/aggregation**, and **retention-based deletion**. TSDBs trade general-purpose querying for high ingest throughput, efficient storage of numeric time series, and built-in retention policies.

Data is typically stored as `(metric, timestamp, value, tags/dimensions)`. Writes are append-heavy; updates are rare; deletes happen by time bucket (retention), not by individual row.

---

## 2. Core concepts & architecture

| Concept | What it means operationally |
|---------|-----------------------------|
| **Time series** | A sequence of (timestamp, value) pairs for a given metric + tag set |
| **Metric name** | What is being measured (`cpu_usage`, `temperature`, `trade_price`) |
| **Tags / dimensions** | Indexed metadata (`host=web-01`, `region=us-east`, `symbol=AAPL`) — low cardinality |
| **Fields** | Unindexed measured values (`value=72.4`) — high cardinality is fine |
| **Timestamp** | Primary sort key; data stored in time order within a series |
| **Downsampling / retention policies** | Automatic rollup (raw → 1m → 1h → 1d) and expiry of old data |
| **Continuous queries / tasks** | Scheduled aggregations that write downsampled data back into the DB |
| **Write path** | Append-optimized; often out-of-order tolerance (late-arriving data) |
| **Cardinality** | Number of unique series (metric × tag combinations); high cardinality is the #1 TSDB scalability killer |

---

## 3. Strengths

| Strength | Why it matters |
|----------|----------------|
| **High ingest throughput** | Millions of points/sec; write-optimized storage engine (TSM, LSM, or columnar) |
| **Efficient time-range queries** | Data physically ordered by time; `WHERE time > X AND time < Y` is fast |
| **Built-in downsampling & retention** | Auto-rollup and auto-expire; storage stays bounded without manual jobs |
| **Compression** | Time-series compresses extremely well (delta-of-delta, gorilla, etc.) |
| **Tag-based indexing** | Fast filtering by dimensions; grouping and aggregation by tag |
| **Continuous aggregation** | Pre-compute rollups so dashboards don't scan raw data |

---

## 4. Weaknesses & pitfalls

| Weakness | Operational impact |
|----------|--------------------|
| **High cardinality is the enemy** | Too many unique series (e.g., per-customer, per-request-id tags) explodes memory and storage; the #1 cause of TSDB outages |
| **Not for ad-hoc relational queries** | No joins, limited SQL, poor for non-time access patterns |
| **Updates are awkward** | Designed for append; correcting a past point is expensive or unsupported |
| **Deletes by time bucket only** | Cannot efficiently delete individual points; use retention policies |
| **Not a system of record** | Use for telemetry; keep transactions and state in relational |
| **Query language variety** | InfluxQL, Flux, PromQL, SQL-like — each engine different; skills don't transfer perfectly |
| **Backup/restore at scale** | Large volumes of time-ordered data make PITR and restore slow; plan retention and downsampling |

**Common DBA traps:** tagging with unbounded values (user IDs, request IDs, UUIDs) → cardinality explosion; no retention policy → unbounded disk growth; querying raw data for long ranges instead of downsampled; using TSDB as a relational DB for transactions; ignoring out-of-order data handling.

---

## 5. Ideal use cases

- **Infrastructure monitoring:** CPU, memory, disk, network metrics (Prometheus stack)
- **IoT & sensor data:** temperature, pressure, vibration from devices at scale
- **Application performance monitoring (APM):** request latency, error rates, traces
- **Financial ticks:** stock prices, trades, order book snapshots
- **Observability / logs-as-metrics:** error rates, duration histograms (metrics side of observability)
- **Energy / smart grid:** meter readings, consumption over time
- **DevOps / SLO dashboards:** availability, latency percentiles over time windows

---

## 6. When to avoid it

- **You need relational transactions or ACID** → Relational
- **You need ad-hoc joins across arbitrary dimensions** → Relational warehouse or Wide-Column
- **You need full-text search** → Search & Analytics
- **High-cardinality dimensions are unavoidable and central** → Consider Wide-Column or relational (cardinality will kill a TSDB)
- **The data isn't time-dominated** → Don't force a TSDB on non-time-series data

---

## 7. Implementations

### Open source
| Product | License | Notes |
|---------|---------|-------|
| InfluxDB | MIT (1.x) / AGPL (2.x+) / InfluxDB 3 (Apache 2) | Purpose-built TSDB; InfluxQL and Flux query languages; downsampling, retention policies, tasks. InfluxDB 3 (IOx) is columnar (Apache Arrow/Parquet) and SQL-friendly. |
| Prometheus | Apache 2.0 | Pull-based monitoring TSDB; PromQL; built for Kubernetes/infra alerting; local storage, remote write for long-term storage. Not a general app DB. |
| TimescaleDB | PostgreSQL license / Apache 2 | **Time-series extension for PostgreSQL** — hypertables, automatic partitioning by time, continuous aggregates, full SQL + relational. Best of both worlds if you need SQL + time series. |
| VictoriaMetrics | Apache 2 | Prometheus-compatible, efficient storage, clustering; drop-in Prometheus replacement with better scale/cost. |

### Managed cloud
| Product | Notes |
|---------|-------|
| Amazon Timestream | Serverless TSDB; tiered storage (memory + magnetic), built-in downsampling, SQL-like query. AWS-native. |
| Google Cloud Managed Prometheus / Metrics | Prometheus-compatible managed monitoring. |
| Azure Data Explorer (Kusto) | Log/analytics with time-series strengths; KQL query language. |
| InfluxDB Cloud | Managed InfluxDB. |
| Timescale Cloud | Managed TimescaleDB (PostgreSQL). |
| Datadog / New Relic / Dynatrace | Observability TSDB platforms (SaaS; you don't operate the DB). |

---

## 8. Typical patterns senior DBAs should teach

- **Separate tags from fields:** Tags = indexed dimensions (low cardinality); Fields = values. Never tag with high-cardinality values.
- **Cardinality guardrails:** Limit tag values; monitor series count; alert on cardinality growth; consider relabeling/dropping high-cardinality labels at ingest.
- **Retention & downsampling:** Raw data short (7–30 days), downsampled long (1–2 years). Automate with retention policies and continuous queries/tasks.
- **Out-of-order data:** Configure late-data tolerance; know your engine's window for late-arriving points (Prometheus is strict; InfluxDB is tolerant).
- **Don't store transactions here:** TSDB is telemetry, not the system of record; keep balances/orders in relational.
- **Query downsampled for dashboards:** Dashboards should query 1m/1h rollups, not raw points over months.
- **Compression & storage tiering:** Hot (recent, memory/SSD) → cold (older, object storage) — e.g., Timestream tiered storage, InfluxDB 3 object storage.

---

## 9. Time-series vs alternatives

| Scenario | Time-series | Better alternative |
|----------|-------------|-------------------|
| Infrastructure metrics | ✅ Best fit | — |
| IoT sensor readings | ✅ Best fit | — |
| Financial trade ticks | ✅ Good | Wide-column (Cassandra) for huge tick volume |
| User event timeline | ⚠️ Works | Wide-column (Cassandra/Scylla) if not time-dominated |
| Business transactions (orders) | ❌ Not a system of record | Relational |
| Full-text log search | ❌ No | Search & Analytics |
| Ad-hoc BI on time data | ⚠️ TimescaleDB SQL helps | Relational warehouse |

**Note:** TimescaleDB blurs the line — PostgreSQL + time-series — and is the best choice when you need **both** time-series efficiency and relational SQL/transactions.

---

## 10. Senior DBA decision checklist — "Choose time-series when…"

- [ ] Every record is dominated by a timestamp
- [ ] Workload is write-heavy ingest + time-range reads
- [ ] You need automatic downsampling and retention-based expiry
- [ ] Dimensions/tags are low-cardinality (host, region, sensor_id)
- [ ] You do **not** need joins, multi-row transactions, or ad-hoc SQL on this data
- [ ] High cardinality is under control (or you use TimescaleDB for SQL fallback)

**Recommendation:** Prometheus (pull-based infra monitoring) or InfluxDB (push-based general TSDB) for open-source; TimescaleDB if you want PostgreSQL + time series in one engine (the safest "default" when relational + time-series needs overlap); Amazon Timestream for managed serverless on AWS. Enforce cardinality guardrails from day one — it is easier to prevent than to fix.

---

## 11. Resources

- **[InfluxDB Documentation](https://docs.influxdata.com)** — InfluxQL, Flux, retention, downsampling
- **[Prometheus Documentation](https://prometheus.io/docs)** — PromQL, architecture, alerting
- **[TimescaleDB Documentation](https://docs.timescale.com)** — hypertables, continuous aggregates, PostgreSQL
- **[Amazon Timestream Developer Guide](https://docs.aws.amazon.com/timestream/latest/developerguide/)** — serverless TSDB
- **[VictoriaMetrics](https://victoriametrics.com)** — Prometheus-compatible, efficient at scale
- **Reference sites:** Matillion "Types of Databases with Examples"; InterSystems "11 Types of Databases"; MongoDB "Types of Databases"; Medium "Choosing the Right Database" (Dinesh Arney)

---

## 12. Quick reference card

```
Time-series databases — senior DBA one-liner
--------------------------------------------
Model:        (metric, timestamp, value, tags/dimensions); append-optimized, time-ordered
Consistency:  Eventual to strong; write-optimized
Scales:       High ingest via time-ordered storage; cardinality-bound
Best for:     Metrics, IoT, monitoring, ticks, observability, downsampled dashboards
Avoid for:    Transactions, ad-hoc joins, full-text, high-cardinality dimensions
Start here:   Prometheus (infra), InfluxDB (general), TimescaleDB (SQL + time series)
Cardinality rule: Tags = low-cardinality dimensions only; never tag with IDs/UUIDs
Retention rule: Raw short → downsampled long → auto-expire
```

*Last updated: 2026-12-23 | InfluxDB 3 / TimescaleDB 2 / Prometheus 2 context*