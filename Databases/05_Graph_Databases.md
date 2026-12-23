# Graph Databases

> **Audience:** Senior DBA / data architect  
> **Type:** NoSQL — graph  
> **Consistency model:** Usually ACID (single-node or clustered), varies by engine  
> **Status:** The right tool when relationships are the data — recommendations, fraud detection, identity graphs, network and supply-chain mapping.

---

## 1. What it is

A graph database stores data as **nodes (entities)**, **edges (relationships)**, and **properties (key-value on both nodes and edges)**, and treats relationships as first-class citizens stored directly rather than computed via joins. Queries traverse edges natively — following a relationship is a pointer chase, not a join — making multi-hop relationship queries orders of magnitude faster than equivalent relational queries.

Graph is the correct choice when **the answer depends on connections**, not just attributes: "who knows whom," "what is the shortest path," "which accounts share devices," "recommend items based on similar users."

---

## 2. Core concepts & architecture

| Concept | What it means operationally |
|---------|-----------------------------|
| **Node** | Entity (person, account, product, device); carries properties |
| **Edge / Relationship** | Named, directed connection between two nodes; carries properties (weight, timestamp, type) |
| **Property** | Key-value attribute on a node or edge |
| **Label** | Node type/category (like a table; a node can have multiple labels) |
| **Index-free adjacency** | Nodes point directly to connected nodes; traversal cost is proportional to nodes visited, not total database size |
| **Graph query language** | Cypher (Neo4j), Gremlin (Apache TinkerPop), SPARQL (RDF triplestores), SQL extensions (PGQL, openCypher in Postgres via extensions) |
| **Pattern matching** | Find subgraphs matching a template (e.g., `(a:Person)-[:KNOWS*2..5]->(b:Person)`) |
| **Traversal** | Walk from a starting node along edges of certain types/direction |
| **Global graph operations** | PageRank, community detection, centrality, shortest path — often built-in graph algorithms |

---

## 3. Strengths

| Strength | Why it matters |
|----------|----------------|
| **Relationship traversal speed** | Multi-hop queries (friends-of-friends) stay fast regardless of graph size; no join explosion |
| **Schema flexibility** | Add node/edge types and properties without global migrations |
| **Expressive pattern queries** | Declarative graph patterns are far more readable than recursive SQL |
| **Graph algorithms built-in** | PageRank, betweenness, community detection, similarity — for fraud, recommendations, influence |
| **Natural fit for networks** | Supply chains, org charts, social graphs, dependency maps, knowledge graphs |

---

## 4. Weaknesses & pitfalls

| Weakness | Operational impact |
|----------|--------------------|
| **Not for bulk attribute queries** | "Find all users over 30" is slow unless indexed; graph stores aren't columnar/relational for analytics |
| **No ad-hoc SQL** | BI tooling is weak; export to a warehouse for reporting |
| **Horizontal write scaling is limited** | Most graph databases scale reads via replicas; writes often go to a single primary or sharded graph with cross-partition traversal cost |
| **Traversal can explode** | Unbounded recursive traversals (`*` without depth limits) can scan the whole graph; always bound hops |
| **Data modeling is different** | Requires thinking in graphs, not tables; DBA and developer retraining needed |
| **Operational maturity** | Smaller DBA talent pool, fewer managed options, backup/recovery tooling less mature than RDBMS |
| **Large property payloads** | Storing big blobs on nodes/edges degrades traversal; keep properties small, store blobs in object storage |

**Common DBA traps:** unbounded recursive queries, modeling everything as a graph when a relational model suffices, storing large documents as properties, ignoring index selectivity on starting nodes, no depth limits on variable-length paths, trying to use graph for high-volume event ingestion.

---

## 5. Ideal use cases

- **Recommendation engines:** "people like you bought," content-based and collaborative filtering
- **Fraud detection:** shared devices, addresses, phone numbers, synthetic identity rings, money-laundering paths
- **Identity & access management:** permission inheritance, role graphs, "who can access what"
- **Social & professional networks:** connections, degrees of separation, influence
- **Supply chain & logistics:** bill of materials, routing, dependency graphs, impact analysis ("if this part changes, what breaks?")
- **Knowledge graphs:** entities and relationships for search, semantic layers, RAG grounding
- **Network & IT infrastructure:** dependency mapping, root-cause analysis, blast-radius assessment

---

## 6. When to avoid it

- **Primary workload is simple key lookups** → Key-Value
- **Primary workload is time-ordered high-volume ingestion** → Wide-Column / Time-Series
- **Primary workload is full-text search or log analytics** → Search & Analytics
- **You need complex multi-row transactions and ad-hoc SQL reporting** → Relational (recursive CTEs can handle shallow hierarchies)
- **Dataset is small and relationships are shallow** → Relational with recursive CTEs is cheaper to operate

---

## 7. Implementations

### Native graph (property graph)
| Product | License | Notes |
|---------|---------|-------|
| Neo4j | GPL / commercial | The dominant native graph DB; Cypher query language, rich graph algorithms, causal clustering, AuraDB managed service. The default recommendation for this category. |
| Amazon Neptune | Proprietary (managed) | Multi-model graph (property graph + RDF); supports Gremlin, openCypher, SPARQL; serverless and provisioned; AWS-native. |
| Apache TinkerPop / Gremlin | Apache | Graph computing framework; Gremlin is a traversal language implemented by many engines (Neptune, JanusGraph, etc.). |
| JanusGraph | Apache | Scalable graph backed by Cassandra/HBase/Bigtable; for very large graphs needing the wide-column backend. |

### RDF / triplestore (semantic graph)
| Product | Notes |
|---------|-------|
| Apache Jena Fuseki | SPARQL endpoint, RDF store; open-source semantic web stack |
| GraphDB (Ontotext) | RDF triple store, SHACL, reasoning; commercial/free editions |
| Blazegraph | RDF store; used by Wikidata historically |
| Stardog | Enterprise knowledge graph, reasoning, virtualization |

### Multi-model with graph
| Product | Notes |
|---------|-------|
| ArangoDB | Document + graph + key-value; AQL query language; good if you want graph alongside document |
| OrientDB | Multi-model (graph, document, key-value) |
| Cosmos DB (Gremlin API) | Graph on Cosmos DB's globally distributed backend |
| Neo4j + relational | Common hybrid: Neo4j for relationships, RDBMS for system of record |

---

## 8. Typical patterns senior DBAs should teach

- **Start traversal from an indexed node:** Use an index or unique constraint to find starting nodes, then traverse — never start a graph scan without an entry point.
- **Bound variable-length paths:** Always cap `*` or `+..n` traversals; unbounded paths are denial-of-service in graph form.
- **Direction matters:** Traverse outgoing vs incoming edges deliberately; model relationship direction to match your queries.
- **Properties on edges:** Store relationship metadata (when, weight, confidence) on the edge, not as separate nodes.
- **Keep traversals local:** Design queries that touch a small subgraph; cross-partition traversals in distributed graphs are slow.
- **Graph algorithms offline:** Run PageRank/community detection on replicas or snapshots, not the hot primary.
- **Hybrid architecture:** Graph for relationship queries; relational for transactions/account balances; search for full-text; sync via CDC.

---

## 9. Graph vs relational (the join comparison)

| Task | Relational (recursive CTE / joins) | Graph |
|------|-----------------------------------|-------|
| 2-hop friend-of-friend | 2+ joins; gets expensive | Native pointer chase; fast |
| 5+ hop path | Painful, unreadable SQL | `~1..5` traversal; readable |
| "Find all users > 30" | Fast with index | Slow unless indexed |
| Ad-hoc reporting | Strong | Weak |
| Multi-row ACID | Strong | Varies; usually weaker |

**Rule of thumb:** If your query needs more than 2–3 joins to answer a relationship question, consider a graph. If relationships are incidental, stay relational.

---

## 10. Senior DBA decision checklist — "Choose graph when…"

- [ ] Relationships between entities are a primary query dimension
- [ ] Queries traverse multiple hops (friends-of-friends, chains, rings)
- [ ] You need graph algorithms (PageRank, community detection, centrality)
- [ ] The schema of connections evolves (new relationship types frequently)
- [ ] You do **not** need heavy ad-hoc SQL analytics on graph data
- [ ] Write volume is moderate (not millions of events/sec)

**Recommendation:** Neo4j (AuraDB or self-managed) is the default property-graph choice; Amazon Neptune if you are AWS-native and want multi-model (Gremlin/openCypher/SPARQL) with managed operations. Pair with a relational system of record for transactions and a search index for full-text — graph is a specialty store, not your entire stack.

---

## 11. Resources

- **[Neo4j Documentation](https://neo4j.com/docs)** — Cypher, data modeling, graph algorithms
- **[Amazon Neptune Documentation](https://docs.aws.amazon.com/neptune/)** — Gremlin, openCypher, SPARQL
- **[Apache TinkerPop](https://tinkerpop.apache.org)** — Gremlin graph traversal framework
- **[Graph Algorithms (Neo4j)](https://neo4j.com/docs/graph-data-science/current/)** — PageRank, community detection
- **[RDF / SPARQL](https://www.w3.org/TR/rdf-sparql-query/)** — semantic graph standard
- **Reference sites:** InterSystems "11 Types of Databases"; MongoDB "Types of Databases"; Matillion "Types of Databases with Examples"; Medium "Choosing the Right Database" (Dinesh Arney)

---

## 12. Quick reference card

```
Graph databases — senior DBA one-liner
--------------------------------------
Model:        Nodes, edges (relationships), properties; relationships are first-class
Consistency:  Usually ACID (engine-dependent)
Scales:       Reads via replicas; writes often primary-led; sharding hard
Best for:     Recommendations, fraud, identity/access, supply chain, knowledge graphs
Avoid for:    Bulk attribute scans, high-volume event ingestion, ad-hoc SQL reporting
Start here:   Neo4j (property graph), Amazon Neptune (managed, multi-API)
Golden rule:  Index the starting node, bound traversal depth, keep properties small
Pair with:    Relational (system of record), Search (full-text), KV (cache)
```

*Last updated: 2026-12-23 | Neo4j 5 / Neptune context*