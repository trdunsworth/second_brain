---
type: framing
topic: How to approach modern game theory in staffing models — conceptual framing only, no calculator yet
date: 2026-12-15
status: active
tags:
  - staffing
  - game-theory
  - queueing
  - framing
  - psap
  - 911
  - research-candidate
---

# Game Theory in Staffing Models — Framing Notes

> **Goal:** decide how to add modern game theory to the staffing models in this folder, then judge whether any resulting lift is worth pursuing as research/equations. **Notes only — no calculator yet.** Related: [[Staffing_Model_Reference]] · [[Staffing_Dispatcher_Feasibility]] · [[Staffing_Workflow_Feasibility]] · [[Staffing/Game Theory Prior Art]]

## 1. The gap this addresses

Traditional staffing (Erlang B/C/A, square-root staffing, marginal analysis) assumes servers work at a **fixed, exogenous** service rate $\mu$. The person behind the headset is treated like a machine.

The game-theoretic reframing says: staffing, routing, and payment policies create incentives, and human servers respond. Service rate $\mu_i$ becomes an **endogenous choice** — each server selfishly picks the rate that maximizes her own utility, given what everyone else is doing. The system outcome is then a Nash equilibrium, not a parameter you set directly.

This matters for PSAP staffing because:
- **Call-takers** are paid staff on shifts; their pace is observable (talk time, wrap time, hold time) and responsive to workload.
- **Dispatchers** carry multiple concurrent incidents (concurrency $\sigma$); context-switching means one dispatcher's speed affects everyone else's load.
- Both roles exhibit **call avoidance / call selection** behavior — taking easier calls, delaying harder ones, letting calls queue — which fixed-rate models cannot express.

## 2. The two distinct games

Do not collapse these. They need separate notes, separate models, and separate equilibrium checks.

### Game A — Strategic Servers (server chooses service rate)

Each dispatcher/call-taker $i$ picks her service rate $\mu_i$ to maximize:

$$U_i(\boldsymbol\mu) = p \cdot \mu_i B_i(\boldsymbol\mu) + v \cdot I_i(\boldsymbol\mu) - c(\mu_i)$$

- $p$ = piece-rate payment per service completion (or $0$ for fixed wage)
- $\mu_i B_i(\boldsymbol\mu)$ = completions per unit time $\times$ probability a completion is attributed to server $i$ (throughput share)
- $I_i(\boldsymbol\mu)$ = idle time fraction
- $v$ = value of idleness per unit time
- $c(\mu_i)$ = effort cost, increasing and convex in rate

**The equilibrium:** server $i$ best-responds to $\mu_{-i}$. A pure-strategy Nash equilibrium is $\boldsymbol\mu^\star$ where no server can unilaterally improve by changing her own rate.

**Prior art:** Gopalakrishnan et al. (2016), Zhan & Ward (2019), Zhong, Gopalakrishnan & Ward (2023/2025). See [[Staffing/Game Theory Prior Art]] for the full annotated list.

### Game B — Strategic Customers (arrival/joining/balking choice)

Each potential caller/caller-in-crisis chooses whether to join, balk, renege, or time their arrival, trading off service value against waiting cost.

**Prior art:** Naor (1969) threshold joining; Hassin & Haviv (2003); Hassin (2016); strategic timing-of-arrivals literature. For PSAPs this is less natural — 911 callers don't usually choose *whether* to call — but it matters for **non-emergency lines**, **callback queues**, and **abandonment behavior** (Robbins 2019).

## 3. What changes in the staffing math

Three things you already track become endogenous:

| Traditional assumption | Game-theoretic replacement | Staffing consequence |
|---|---|---|
| Fixed $\mu$ per server | $\mu_i(\boldsymbol\mu_{-i}, N, \text{routing}, \text{payment})$ chosen strategically | Offered load $a = \lambda/\mu$ is no longer a primitive — it's an equilibrium outcome |
| Square-root staffing $s = a + \beta\sqrt{a}$ optimal | Equilibrium only exists if $s$ strictly exceeds square-root staffing (quality-driven regime) | You may need **more** servers than square-root says, precisely so servers have idle time to value |
| Routing = operational detail | Routing = incentive mechanism (idle-time-order policies collapse to random/LISF equilibria; rate-based routing can do better) | How you route calls between call-takers changes how fast they choose to work |
| Payment = fixed cost input | Payment = lever (piece-rate vs. fixed wage) that shifts equilibrium | A simple piece-rate scheme can decentralize the socially optimal service speed |

Key result to carry forward: **under strategic servers, cost-minimizing staffing is order-$\lambda$ larger than square-root staffing.** The system must operate in a quality-driven regime (servers have idle time) for an equilibrium to exist. If you staff at Halfin–Whitt ($\rho \to 1$), servers have no idle time, value-of-idleness vanishes, and the equilibrium unravels.

## 4. How this maps onto your two staffing pools

### Call-takers (Step 1 — queueing)
Closest to the literature. M/M/$N$ with strategic servers, Erlang C regime, abandonment (Erlang A) as the patience mechanism.

Open questions worth noting:
- Does the equilibrium service rate exist when $\rho \ge 1$ (your peak intervals)? Gopalakrishnan et al. require stability; Zhong et al. show loss-system ($N=k$) equilibria always exist but general buffers are harder.
- Lognormal service times (your finding: not exponential). The game-theory literature is almost all Markovian (exponential). Whether equilibrium results carry to lognormal is an open empirical question.
- Abandonment $\theta$: customers renege while servers choose rates. Two-sided game (strategic servers + impatient customers) is barely studied — good research opening.

### Dispatchers (Step 2 — capacity, not queue)
Weaker fit for classical queueing games because dispatch has no waiting line and one dispatcher serves many concurrent incidents. But the **incentive structure** still applies:
- A dispatcher choosing how fast to clear/assign incidents trades effort against idle time — same utility shape, different queueing backbone.
- Concurrency $\sigma$ is your centrepiece; a strategic dispatcher's $\mu_i$ changes $\sigma$ for everyone.
- Pooling vs. skill-based routing (only 17% of CA PSAPs dispatch all three disciplines) becomes a routing-incentive question.

## 5. Candidate research lifts (ranked by promise, unvetted)

1. **Endogenous $\mu$ in Erlang C staffing.** Replace fixed $\mu$ with Nash equilibrium $\mu^\star(N, \lambda, p, v)$ and re-derive recommended staff $s(t)$. Does the $\beta$ knob in square-root staffing absorb the strategic effect, or do you need a new staffing rule?
2. **Payment design for PSAPs.** Piece-rate vs. fixed wage: can a simple payment scheme induce call-takers to work at the socially optimal speed without gaming (cherry-picking easy calls, delaying hard ones)?
3. **Routing as incentive mechanism.** LISF vs. fastest-server-first vs. random under strategic servers. For PSAPs: does skills-based routing (Law/Fire/EMS pools) degrade equilibrium service speed because dispatchers avoid high-effort disciplines?
4. **Two-sided game.** Strategic servers (choose rate) + strategic customers (join/balk/renege). Erlang A with both sides strategic is essentially untouched for PSAP-scale systems.
5. **Concurrency game for dispatchers.** Multiple concurrent incidents per dispatcher; each dispatcher's clearing speed affects context-switching cost for others. Not in the literature — would be novel.

## 6. What "worth pursuing" looks like here

A lift is worth writing up as research/equations if it clears **all** of:

- **Expresses a cost trade-off your current models can't.** Marginal analysis already does cost-vs-delay; the game layer must add something marginal analysis can't (e.g., endogenous service speed, payment incentives, routing-as-incentive).
- **Maps to SynthCCD parameters.** $\lambda$, $E[S]$, $s$, $\theta$, $\sigma$ must be estimable from your panel; the game needs parameters you can actually get (or bound).
- **Survives the synthetic-data caveat.** You can only claim relative model performance, not real-world validation (your folder's standing limitation #6).
- **Produces a staffing rule, not just an equilibrium.** An equilibrium existence theorem is a paper; a staffing rule $s(t)$ that you can replay against the same event list is a study.

If a candidate fails any of these, keep it as a note, not a build.

## 7. Immediate next steps (notes phase)

1. Read [[Staffing/Game Theory Prior Art]] — the annotated list of what already exists.
2. Pick one candidate lift from §5 and write its model as equations (no code).
3. Check whether the needed parameters are in your Phase 1 panel spec (or would need new SynthCCD fields).
4. Decide build vs. note per §6.