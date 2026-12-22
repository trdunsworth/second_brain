# Sequential Analysis

Sequential analysis is a family of methods where data are **evaluated as they are collected**, and the study may be **stopped early** once sufficient evidence has accumulated (for efficacy, futility, or safety). It answers **"can we make a decision now, or should we collect more data?"** rather than waiting for a fixed sample size.

## 1. Goal & Key Questions

- Can we stop the study early because the treatment is clearly effective or clearly futile?
- Can we monitor for safety signals as data accrue?
- How do we control the overall Type I error rate when looking at the data multiple times?
- What is the expected sample size (which is often smaller than fixed designs)?

---

## 2. Core Concepts

| Concept | Definition |
|---------|------------|
| **Sequential design** | Data analyzed at one or more interim looks before the planned maximum sample |
| **Interim analysis** | A formal look at accumulating data to decide continue/stop |
| **Stopping for efficacy** | Strong evidence of benefit → stop early, declare success |
| **Stopping for futility** | Evidence shows benefit is unlikely → stop early, save resources |
| **Stopping for safety/harm** | Evidence of adverse effects → stop early to protect participants |
| **Alpha spending** | Spending the overall Type I error (α) across interim looks so the cumulative false-positive rate stays at the target (e.g., 0.05) |
| **Conditional power** | Probability of eventual significance given current data and assumed true effect |
| **Predictive power** | Probability of eventual significance given current data and a predictive distribution of the effect |
| **Expected sample size** | Average number of participants across possible outcomes; usually lower than fixed designs |
| **Adaptive design** | Broader class where design features (sample size, allocation, arms) can change based on interim data |

---

## 3. Essential Sequential Methods

| Method | Description | When to use |
|--------|-------------|-------------|
| **Sequential Probability Ratio Test (SPRT)** | Wald's classic method; compares likelihood ratio to two boundaries (stop and accept H₀, stop and accept H₁, or continue) | Simple two-hypothesis problems; quality control; foundational method |
| **Group Sequential Design (GSD)** | Pre-specified interim looks at groups of participants; stop or continue at each look | Clinical trials; most common sequential approach |
| **Alpha spending functions** | Functions (O'Brien-Fleming, Pocock, Kim-DeMets) that determine how much α is spent at each look | Controlling overall Type I error across multiple looks |
| **O'Brien-Fleming boundaries** | Very conservative early, less conservative late; little α spent early | When early stopping should require overwhelming evidence |
| **Pocock boundaries** | Constant nominal α at each look; easier to stop early | When early stopping is a priority |
| **Wang-Tsiatis / Kim-DeMets** | Flexible alpha-spending family | Custom spending schedules |
| **Bayesian sequential methods** | Posterior probabilities updated as data arrive; stop based on posterior probability thresholds | Bayesian trials; adaptive randomization |
| **Sequential estimation** | Estimate a parameter with precision-based stopping (stop when CI width < target) | Estimation-focused studies |
| **Adaptive trial designs** | Sample-size re-estimation, dropping arms, changing allocation based on interim results | Efficient drug development; platform trials |

---

## 4. Essential Statistical Tests & Boundaries

| Test / Boundary | Description | When to use |
|-----------------|-------------|-------------|
| **Z-score boundaries** | Stop if test statistic crosses upper (efficacy) or lower (futility) boundary at a look | Group sequential trials with normal test statistics |
| **Log-rank test with sequential boundaries** | Sequential monitoring of survival difference | Time-to-event clinical trials |
| **Conditional power** | Recalculate at each look to guide stop/continue | Decision-making at interim analyses |
| **Predictive probability** | Bayesian predictive chance of success at final analysis | Bayesian adaptive trials |
| **Haybittle-Peto rule** | Stop for efficacy if interim p < 0.001 (roughly); final analysis at 0.05 | Simple rule preserving α approximately |

### Alpha-Spending Functions (common)
| Function | Shape | Early stopping ease | Typical use |
|----------|-------|---------------------|-------------|
| **O'Brien-Fleming** | Very little α early, more later | Hard to stop early | Confirmatory trials where early claims need strong evidence |
| **Pocock** | Equal α at each look | Easier to stop early | When early stopping for efficacy is desired |
| **Kim-DeMets** | Flexible / user-specified | Tunable | Custom spending schedules |
| **Hwang-Shih-DeCani** | Flexible family | Tunable | Asymmetric efficacy/futility spending |

---

## 5. Key Design Features

| Feature | Description |
|---------|-------------|
| **Information fraction** | Proportion of maximum information (sample size or events) at each look |
| **Number of looks** | More looks → more α spending complexity → more chances to stop early |
| **Efficacy boundary** | Cross to stop and declare success |
| **Futility boundary** | Cross to stop and declare no meaningful effect |
| **Non-binding futility** | Futility stop is advisory; continuing is allowed (common) |
| **Binding futility** | Futility stop is mandatory |
| **Safety monitoring** | Separate stopping rules for adverse events (often monitored by DSMB) |
| **Maximum sample size** | Cap if no boundary crossed |

---

## 6. Advantages & Trade-offs

| Advantages | Trade-offs / Cautions |
|------------|----------------------|
| Earlier effective treatments reach patients | More complex design and analysis |
| Fewer participants on average (lower expected sample size) | Requires pre-specified plan; ad hoc looks inflate Type I error |
| Early stopping for futility saves resources | Interim looks can introduce operational bias if not blinded |
| Fewer patients exposed to inferior or harmful treatments | Adjusted CIs and p-values are wider/more complex than fixed designs |
| Ethical: minimizes exposure to ineffective treatments | Regulatory scrutiny is higher; needs DSMB and statistical oversight |

---

## 7. Typical Workflow

1. **Define the primary hypothesis and test statistic** (e.g., z-test, log-rank).
2. **Choose the sequential framework** — group sequential vs. fully sequential (SPRT) vs. Bayesian.
3. **Set maximum sample size and number of looks** — e.g., 3 interim + 1 final.
4. **Choose alpha-spending function** — O'Brien-Fleming (conservative early) or Pocock (more even).
5. **Specify futility and safety rules** — binding or non-binding; who monitors (DSMB).
6. **Simulate operating characteristics** — power, Type I error, expected sample size, probability of early stop under various true effects.
7. **Conduct interim analyses per protocol** — independent statistician / DSMB reviews blinded or unblinded data per charter.
8. **Apply stopping rules** — stop for efficacy, futility, or safety, or continue.
9. **At final analysis** — use adjusted p-values and confidence intervals that account for sequential monitoring.
10. **Report** — number of looks, timing, boundaries used, stopping decision, adjusted estimates.

---

## 8. Example Scenario

A phase III oncology trial compares a new immunotherapy vs. standard chemotherapy for overall survival.
- **Design**: Group sequential, 3 interim analyses + final (4 looks total), maximum 500 events (deaths).
- **Alpha spending**: O'Brien-Fleming (overall α = 0.025 one-sided); early looks require very strong evidence.
- **Look 1 (125 events)**: HR = 0.72, p = 0.08 → does not cross efficacy boundary (needs p < ~0.003); continue.
- **Look 2 (250 events)**: HR = 0.65, p = 0.004 → crosses efficacy boundary → stop early for efficacy.
- **Expected sample size**: ~300 events instead of 500 (40% reduction).
- **Final reporting**: Adjusted CI for HR accounts for the sequential design (e.g., stage-wise ordering).
- **DSMB**: Independent board reviewed safety at each look; no safety concerns triggered stopping.

---

## 9. Related Notes

- [[Survival Analysis]] — log-rank tests are commonly monitored sequentially in time-to-event trials.
- [[Power Analysis & Sample Size]] — sequential designs have expected (not fixed) sample sizes; simulations determine them.
- [[Experimental Design & A/B Testing]] — A/B testing platforms often use sequential methods for early stopping.
- [[Bayesian Statistics]] — Bayesian sequential analysis uses posterior probabilities and predictive monitoring.
- [[Causal Inference]] — adaptive designs can estimate causal effects under sequential randomization.
- [[Meta-Analysis]] — cumulative meta-analysis is a related sequential idea (adding studies over time).
