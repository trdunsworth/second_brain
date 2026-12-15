---
type: bibliography
topic: Game-centric queueing theories already developed — prior art for review before building anything new
date: 2026-12-15
status: active
tags:
  - staffing
  - game-theory
  - queueing
  - prior-art
  - bibliography
  - psap
---

# Game-Centric Queueing Theory — Prior Art

> **Goal:** review what game-theoretic queueing already exists, so nothing new is built on rediscovered ground. **Notes only — no calculator yet.** Related: [[Staffing_Game_Theory_Framing]] · [[Staffing_Model_Reference]] · [[Staffing_Sources]]

## Link status legend

🔗 verified open full text · 🔒 publisher/DOI (may need institutional access) · 📖 book

## A. Strategic servers — service rate is endogenous

This is the family closest to your call-taker and dispatcher pools: servers (people) choose how fast to work in response to staffing, routing, and payment.

### 1. Gopalakrishnan, Doroudi, Ward & Wierman (2016). "Routing and Staffing When Servers Are Strategic." *Operations Research* 64(4):1033–1050.

🔗 https://doi.org/10.1287/opre.2016.1506 · author copy: https://people.orie.cornell.edu/ragad3/papers/2016_servergame_or.pdf · arxiv: https://arxiv.org/abs/1402.3606

**The foundational paper.** M/M/N queue with strategic servers choosing service rate $\mu_i$ to trade off effort cost vs. value of idleness.

**Key results:**
- Symmetric Nash equilibrium service rate characterized under idle-time-based routing (e.g., Longest Idle Server First).
- Equilibrium exists **only if** staffing has a first-order term strictly above square-root staffing — i.e., the system must be quality-driven (servers have idle time). Square-root (QED) staffing admits no equilibrium with strategic servers.
- Cost-minimizing staffing is order-$\lambda$ larger than square-root staffing.
- Fastest-Server-First and Slowest-Server-First have **no symmetric equilibrium**; all idle-time-order-based routing policies collapse to the same equilibrium as random/LISF.
- Rate-based routing policies can admit unique equilibria and beat random.

**Relevance to you:** This is the direct antecedent of making $\mu$ endogenous in your Erlang C staffing. The "staff more than square-root says so servers have idle time" result is the headline to test against your SynthCCD panel.

### 2. Zhan & Ward (2019). "Staffing, Routing, and Payment to Trade off Speed and Quality in Large Service Systems." *Operations Research* 67(6):1738–1751.

🔗 https://doi.org/10.1287/opre.2018.1838 · author copy: https://discovery.ucl.ac.uk/id/eprint/10182872/1/FinalEdit.pdf · SSRN: https://papers.ssrn.com/sol3/papers.cfm?abstract_id=2568007

**Extends Game 1 with payment.** Four economically optimal operating regimes under fluid scaling: critically loaded, efficiency-driven, quality-driven, and **intentional idling** (simultaneous customer abandonment and server idling).

**Key results:**
- Servers paid piece-rate $p$ per completion plus value idle time $v$; each selfishly chooses service speed.
- A simple piece-rate payment scheme decentralizes the socially optimal service speed.
- Joint optimization over staffing, routing, **and** service rate.

**Relevance to you:** Payment design is your §5 candidate lift #2. If you want to ask "would piece-rate pay change 911 call-taker pace?", this is the model.

### 3. Zhong, Gopalakrishnan & Ward (2023/2025). "Behavior-Aware Queueing: The Finite-Buffer Setting with Many Strategic Servers." *Operations Research* 73(1):290–310.

🔗 https://doi.org/10.1287/opre.2023.2487 · SSRN preprint: https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3633435

**M/M/N/k with strategic servers.** Finite or infinite buffer; servers choose rate to maximize payment + idleness value − effort cost.

**Key results:**
- Symmetric equilibrium always exists in a loss system ($N = k$).
- Conditions for equilibrium existence in single-server ($N = 1$) case.
- General M/M/N/k: sufficient condition for first-order-condition solution; multiple local maxima make equilibrium proof hard, but in large-demand asymptotics the utility becomes concave, yielding underloaded, critically loaded, and overloaded equilibria.
- Two-sided joint equilibrium: strategic customers (threshold joining $k^\star(\mu)$) + strategic servers (rate $\mu^\star$).

**Relevance to you:** Your overload intervals ($\rho \ge 1$, where Erlang C is undefined) are exactly the loss-system / finite-buffer setting this paper handles. Also the closest prior art to a two-sided game (servers + customers).

### 4. Armony et al. (2021). Cited within Zhong et al. (2023) as using the same $p=0, v=1$ utility (fixed-wage / volunteer system).

Referenced but not independently verified here. Treat as "fixed-wage strategic server" baseline.

### 5. Kalai et al. (1992); Gilbert & Weng (1998); Christ & Avi-Itzhak (2002); Debo et al. (2008); Geng et al. (2015).

Referenced in Zhong et al. (2023) as exceptions allowing endogenous service rates, but **maximum two servers** in each. Not scalable to your N-dispatcher pools; note them as "two-server only" prior art.

## B. Strategic customers — joining, balking, timing

### 6. Naor (1969). Original threshold joining result.

Customers join iff queue length at or below threshold $k^\star(\mu)$. Foundation of observable queueing games.

### 7. Hassin & Haviv (2003); Hassin (2016).

📖 Books — the two standard surveys of queueing games. Cited by nearly every strategic-server paper above as the literature review. No legal open copy; get via library.

### 8. Strategic timing of arrivals (survey, 2021). Queueing Systems.

🔗 https://doi.org/10.1007/s11134-021-09717-8

Customers choose *when* to arrive during a fixed service window; Nash equilibrium arrival distribution; price of anarchy analysis.

**Relevance to you:** Low for 911 (callers don't time calls), but relevant for **non-emergency lines** and **callback scheduling** if your PSAP runs those.

## C. Staffing algorithms & asymptotics (context, not game theory per se)

Already in [[Staffing_Sources]] Tiers 2–3, but worth naming as the baseline the game layer must beat:

- Halfin & Whitt (1981) — square-root staffing, QED regime
- Whitt (2007) — staffing for time-varying demand
- Mandelbaum et al. — Erlang A, abandonment
- Whitt (2016) — why pointwise-stationary staffing on diurnal demand is a misuse

## D. What is NOT in the literature (research openings)

Based on the above, these are genuinely open for PSAP-scale systems:

| Gap | Why it matters to you |
|---|---|
| **Lognormal (non-exponential) service times** in strategic-server games | Your SynthCCD answer times are lognormal; game literature is Markovian throughout |
| **Two-sided game:** strategic servers + impatient abandoning customers at scale | Erlang A with both sides strategic is essentially unstudied |
| **Concurrency games:** multiple concurrent incidents per dispatcher | Dispatcher pool has no queueing backbone in the literature; $\sigma$ makes it novel |
| **Skill-based routing as incentive:** Law/Fire/EMS pools where dispatchers avoid high-effort disciplines | 17% of CA PSAPs dispatch all three disciplines; routing incentives are unstaffed in the models |
| **Endogenous $\mu$ in time-varying (diurnal) demand** | Your demand is strongly diurnal; game equilibria are derived for stationary $\lambda$ |

## E. How to use this list

1. Before writing any equation for a candidate lift from [[Staffing_Game_Theory_Framing]] §5, check it isn't already Gopalakrishnan et al. (2016) or Zhan & Ward (2019) with PSAP labels swapped.
2. The gaps in §D are where a new equation or staffing rule would actually be novel — prioritize those for research write-ups.
3. Everything here is $\mu$-endogenous / strategic-server. If your idea is about customers choosing whether to call, that's Game B (§B) — much thinner prior art for PSAPs.