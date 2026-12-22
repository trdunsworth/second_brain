# Prescriptive Analytics

Prescriptive analytics goes beyond predicting what will happen to recommend **specific actions** that achieve the best possible outcome. It answers **"what should we do?"** by combining predictions, business rules, constraints, and optimization to identify optimal decisions under uncertainty.

## 1. Goal & Key Questions

- What decision or action maximizes (or minimizes) an objective (profit, cost, risk, time)?
- What are the constraints (budget, capacity, time, regulations)?
- What is the best course of action under different future scenarios?
- What trade-offs exist between competing objectives?

---

## 2. Essential Methods & Techniques

### A. Optimization
| Method | Description | When to use |
|--------|-------------|-------------|
| **Linear Programming (LP)** | Optimize a linear objective subject to linear constraints | Resource allocation, production planning, blending |
| **Integer Programming (IP) / Mixed-Integer Programming (MIP)** | LP where some or all variables must be integers | Scheduling, facility location, binary yes/no decisions |
| **Nonlinear Programming (NLP)** | Objective or constraints are nonlinear | Portfolio optimization, engineering design |
| **Quadratic Programming (QP)** | Quadratic objective, linear constraints | Markowitz portfolio optimization |
| **Dynamic Programming** | Breaks multi-stage problems into recursive subproblems | Inventory management, optimal stopping |
| **Stochastic Optimization** | Optimization under uncertain parameters (scenarios) | Supply chain with uncertain demand |

### B. Simulation
| Method | Description | When to use |
|--------|-------------|-------------|
| **Monte Carlo Simulation** | Repeated random sampling to model uncertainty | Risk analysis, project cost/schedule, financial forecasting |
| **Discrete-Event Simulation** | Models systems as sequences of events over time | Queuing, manufacturing, healthcare patient flow |
| **Agent-Based Modeling** | Simulates interacting autonomous agents | Markets, traffic, social behavior, ecosystems |

### C. Decision Analysis
| Method | Description | When to use |
|--------|-------------|-------------|
| **Decision Trees** | Maps decisions, chance events, and payoffs in a tree | Sequential decisions under risk |
| **Expected Monetary Value (EMV)** | Weighs outcomes by their probabilities | Comparing alternative decisions |
| **Sensitivity Analysis / What-If Analysis** | Tests how output changes as inputs vary | Identifying key drivers, robustness checking |
| **Scenario Analysis** | Evaluates decisions under best-case, base-case, worst-case | Strategic planning under uncertainty |

### D. Multi-Criteria Decision Analysis (MCDA)
| Method | Description | When to use |
|--------|-------------|-------------|
| **Analytic Hierarchy Process (AHP)** | Structures pairwise comparisons into a hierarchy | Choosing among alternatives with multiple criteria |
| **TOPSIS** | Ranks alternatives by distance to ideal and anti-ideal solutions | Multi-candidate ranking |
| **Goal Programming** | Satisfies multiple (often conflicting) goals to target levels | Resource allocation with several targets |

### E. Reinforcement Learning (RL)
| Method | Description | When to use |
|--------|-------------|-------------|
| **Markov Decision Process (MDP)** | Framework for sequential decision-making | Robotics, recommendations, dynamic pricing |
| **Q-Learning / Policy Gradient** | Learns optimal policy through interaction | Environments with delayed feedback |

---

## 3. Essential Supporting Statistics

Prescriptive models rely on inputs from other statistical analyses:

| Input | Source Analysis | Role in Prescription |
|-------|----------------|----------------------|
| **Demand forecast** | Predictive analytics / Time series | Objective coefficients or constraints |
| **Probability of outcomes** | Predictive / Classification | Scenario weights in decision trees |
| **Uncertainty distributions** | Bayesian / Monte Carlo | Simulation inputs |
| **Causal effects** | Causal inference / Experimental design | Estimating impact of a proposed action |
| **Parameter estimates** | Regression | Objective function and constraint coefficients |

---

## 4. Typical Workflow

1. **Define the objective** — maximize profit, minimize cost, minimize risk, minimize time, etc.
2. **Identify decision variables** — quantities, choices, timing, routing.
3. **Specify constraints** — budget, capacity, labor, regulatory, physical limits.
4. **Gather predictive inputs** — forecasts, probabilities, uncertainty distributions.
5. **Build the model** — LP/MIP, simulation, decision tree, or RL.
6. **Solve** — find the optimal (or near-optimal) decision.
7. **Sensitivity analysis** — test robustness to input changes.
8. **Implement and monitor** — deploy the recommendation, track outcomes, re-optimize as data arrives.

---

## 5. Example Scenario

A hospital must decide how many nurses to schedule each shift.
- **Objective**: Minimize total staffing cost while meeting patient-safety ratios.
- **Predictive input**: Forecasted patient admissions by time of day (from time-series analysis).
- **Constraints**: Minimum nurse-to-patient ratios, maximum shift length, union rules, budget cap.
- **Method**: Integer programming with stochastic demand (Monte Carlo simulation over admission scenarios).
- **Prescription**: Shift-specific nurse schedules that are feasible under 95% of demand scenarios at minimum expected cost.
- **Sensitivity**: If flu season raises admissions by 20%, re-optimize — the model flags which shifts become binding constraints.

---

## 6. Related Notes

- [[Predictive Analytics]] — provides the forecasts and probabilities that feed prescriptive models.
- [[Survival Analysis]] — time-to-event forecasts used in maintenance/scheduling prescriptions.
- [[Monte Carlo Simulation]] (under simulation) — uncertainty modeling for prescriptions under risk.
- [[Experimental Design & A/B Testing]] — test whether a prescribed action actually improves outcomes.
- [[Power Analysis & Sample Size]] — sizing experiments to validate prescriptions.
