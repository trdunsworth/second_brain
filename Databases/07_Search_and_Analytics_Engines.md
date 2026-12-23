# Search & Analytics Engines

> **Audience:** Senior DBA / data architect  
> **Type:** Specialized — search / analytics (inverted index)  
> **Consistency model:** Usually eventual (near real-time), refresh-based  
> **Status:** The default for full-text search, log/observability, and "find everything about X" — usually a derived layer, not the system of record.

---

## 1. What it is

Search & analytics engines store documents and build **inverted indexes** mapping terms to the documents that contain them. They excel at **full-text search**, faceted filtering, fuzzy matching, and aggregating over unstructured/semi-structured data at scale. Data is written once, indexed, and then searched — updates are handled as delete-and-reindex or partial document updates, which is more expensive than in a relational store.

These are **derived data stores**: you index a copy of data that lives elsewhere (relational, document, logs) so users can search it. They are not typically ACID systems of record.

---

## 2. Core concepts & architecture

| Concept | What it means operationally |
|---------|-----------------------------|
| **Document** | JSON document indexed; analogous to a row |
| **Index** | Logical namespace; physically one or more shards |
| **Shard** | A Lucene index slice; shards distribute data and parallelize search |
| **Replica** | Copy of a shard for read scale and failover |
| **Inverted index** | Term → list of documents containing it; enables fast full-text search |
| **Analyzer** | Tokenizer + filters that turn text into searchable tokens (lowercase, stopwords, stemming, synonyms) |
| **Mapping / schema** | Field types (text, keyword, date, numeric, geo, dense_vector); `text` is analyzed, `keyword` is not |
| **Refresh** | Makes recent writes searchable (near real-time, default ~1s); not the same as durable commit |
| **Flush / commit** | Durably writes index to disk |
| **Aggregations** | Bucketing, metrics, histograms — the analytics side (Elasticsearch aggregations) |
| **Coordinate / shard allocation** | Master/coordinator nodes route queries; data nodes store shards |

---

## 3. Strengths

| Strength | Why it matters |
|----------|----------------|
| **Full-text search** | Relevance scoring (BM25), fuzzy matching, phrase search, autocomplete |
| **Faceted filtering** | "Narrow results by category, date range, price" — sub-second over millions of docs |
| **Near real-time** | Searchable within ~1 second of write (refresh interval) |
| **Horizontal scale** | Shard across nodes; add nodes to increase index and query capacity |
| **Aggregations / analytics** | Dashboards, histograms, percentiles over log and event data |
| **Schema flexibility** | Dynamic mapping (schema-on-write relaxed); explicit mappings for production |
| **Rich ecosystem** | Kibana/Grafana visualizations, Beats/Logstash/Fluentd ingestion, APM, security |

---

## 4. Weaknesses & pitfalls

| Weakness | Operational impact |
|----------|--------------------|
| **Not a system of record** | Indexes are copies; rebuild from source of truth if corrupted |
| **Updates are expensive** | Document update = delete old doc + index new doc; version conflicts possible |
| **No multi-record ACID transactions** | Eventual consistency; partial failures possible during bulk indexing |
| **Heap pressure** | JVM heap is critical; `mmap` for indices; OOM kills are common |
| **Shard sprawl** | Too many small shards (one per day per index) kill cluster performance ("shard size problem") |
| **Disk I/O on merges** | Segment merges are I/O and CPU intensive; can spike latency |
| **Query complexity ceiling** | Complex joins don't exist; denormalize or use application-side joins |
| **Cost at scale** | RAM and SSD-heavy; expensive to run self-managed at petabyte scale |

**Common DBA traps:** one index per day with tiny shards (shard sprawl), heap sized incorrectly (should be ≤50% RAM, ≤31GB for compressed OOPs), no index lifecycle management (ILM) → infinite retention, querying without filters (matches_all on huge indices), not setting explicit mappings (dynamic mapping creates unwanted `text` fields), ignoring replica/shard balance during node failures.

---

## 5. Ideal use cases

- **Full-text search:** product search, document search, site search, e-commerce discovery
- **Log & event analytics:** application logs, security events, audit trails (ELK/EFK stack)
- **Observability:** error tracking, trace search, SLO dashboards
- **E-commerce product discovery:** faceted navigation, filtering, sorting by relevance
- **Customer support:** search tickets, knowledge base, conversation history
- **Security / SIEM:** search security logs, threat hunting
- **Content search:** media assets, legal discovery, compliance search

---

## 6. When to avoid it

- **System of record / transactions** → Relational
- **Simple key-value lookups** → Key-Value
- **Time-series metrics at massive ingest** → Time-Series (Prometheus, InfluxDB, Timestream)
- **Relationship traversal** → Graph
- **Primary analytics warehouse** → Relational warehouse (Snowflake, BigQuery, Redshift); search engines are not columnar analytical warehouses

---

## 7. Implementations

### Open source
| Product | License | Notes |
|---------|---------|-------|
| Elasticsearch | Elastic License / AGPL (OpenSearch fork) | The dominant search/analytics engine; Lucene-based; JSON REST API; aggregations; Kibana; ELK stack. |
| OpenSearch | Apache 2.0 | Open-source fork of Elasticsearch 7.10; OpenSearch Dashboards; AWS-managed option. |
| Apache Solr | Apache 2.0 | Lucene-based; strong in enterprise search, faceted search; SolrCloud for scale. |
| Meilisearch | MIT | Lightweight, instant-search oriented; easier ops than Elasticsearch; smaller scale. |
| Typesense | AGPL | Typo-tolerant, instant search; simpler than Elasticsearch; good for e-commerce search. |

### Managed cloud
| Product | Notes |
|---------|-------|
| Amazon OpenSearch Service | Managed Elasticsearch/OpenSearch; deprecated Elasticsearch 7.10+ support in favor of OpenSearch. |
| Elastic Cloud | Managed Elasticsearch by Elastic; Serverless option. |
| Algolia | Proprietary hosted search; instant search, e-commerce focus; you don't operate infra. |
| Pinecone / etc. | Vector-focused (see note 09); some overlap with search for hybrid search. |

---

## 8. Typical patterns senior DBAs should teach

- **Index lifecycle management (ILM):** Hot → warm → cold → frozen → delete. Automate rollover by size/age, not just time (one shard ~20–50 GB target).
- **Shard sizing:** Target shards in the tens of GB; avoid hundreds of tiny shards; number of shards = nodes × data per node / target shard size.
- **Heap sizing:** ≤50% of RAM and ≤30–31 GB (compressed OOPs threshold); give the rest to the filesystem cache (Lucene relies on it).
- **Explicit mappings:** Define `keyword` for fields you filter/sort/aggregate on; `text` only for full-text search fields. Disable dynamic mapping in production.
- **Routing:** Use custom routing (e.g., by `customer_id`) so related docs live on the same shard — faster queries, fewer shards hit.
- **Pipeline ingestion:** Ingest via Logstash/Fluentd/Beats or vector; transform at ingest, not at query time.
- **Source-of-truth reindex:** Treat the search index as derived; have a job to reindex from the relational/document store on schema or mapping changes.
- **Warmers / aliases:** Use index aliases for zero-downtime reindexing (blue/green index swaps).

---

## 9. Search vs alternatives

| Scenario | Search engine | Better alternative |
|----------|---------------|-------------------|
| Product full-text search | ✅ Best fit | — |
| Log analysis / observability | ✅ Best fit | — |
| Simple key lookup | ⚠️ Overkill | Key-Value |
| Time-series metrics | ⚠️ Works (logs) | Time-Series DB (metrics) |
| ACID transactions | ❌ No | Relational |
| Joins / relational analytics | ❌ No | Relational warehouse |
| Graph traversal | ❌ No | Graph |

---

## 10. Senior DBA decision checklist — "Choose search when…"

- [ ] Users need full-text search, fuzzy matching, or relevance-ranked results
- [ ] Faceted filtering (category, date range, price) is required
- [ ] Data is write-once / append-heavy with rare updates
- [ ] Near real-time (~1s) search freshness is acceptable
- [ ] You have a source of truth to index from (this is a derived layer)
- [ ] You can operate shard/heap/ILM hygiene (or use a managed service)

**Recommendation:** Elasticsearch (Elastic Cloud or self-managed) is the default for general search/analytics; OpenSearch is the open-source alternative (and AWS's managed path). Meilisearch/Typesense are excellent if you need lightweight instant search without operating a cluster. Always pair with a relational system of record — never make the search index your only copy of data.

---

## 11. Resources

- **[Elasticsearch Documentation](https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html)** — indexing, mappings, aggregations, ILM
- **[OpenSearch Documentation](https://opensearch.org/docs)** — open-source fork
- **[Elasticsearch: The Definitive Guide](https://www.elastic.co/guide/en/elasticsearch/guide/current/index.html)** — conceptual grounding (somewhat dated but still valuable)
- **[Lucene](https://lucene.apache.org)** — underlying search library
- **Reference sites:** Matillion "Types of Databases with Examples"; InterSystems "11 Types of Databases"; MongoDB "Types of Databases"; Medium "Choosing the Right Database" (Dinesh Arney)

---

## 12. Quick reference card

```
Search & analytics engines — senior DBA one-liner
-------------------------------------------------
Model:        JSON documents + inverted index; sharded, replicated
Consistency:  Near real-time (refresh-based); eventual
Scales:       Horizontal by shards; reads via replicas
Best for:     Full-text search, faceted filtering, log/observability, relevance ranking
Avoid for:    System of record, transactions, time-series metrics at scale, relational joins
Start here:   Elasticsearch (Elastic Cloud) or OpenSearch (managed)
Heap rule:    ≤50% RAM, ≤31 GB; rest to filesystem cache
Shard rule:   ~20–50 GB per shard; use ILM rollover, not one-index-per-day
Golden rule:  It's a derived layer — reindex from the system of record
```

*Last updated: 2026-12-23 | Elasticsearch 8 / OpenSearch 2 context*