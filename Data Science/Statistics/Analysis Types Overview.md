# Statistical Analysis Types — Overview

This page is a map of the different **types of statistical analysis** used in data science and research. Each linked note below explains:

- What the analysis type is and what question it answers
- When to use it (typical scenario)
- The **essential statistical tests and methods** for that type
- Key assumptions and diagnostics
- Related analysis types

Use this index to identify which type of analysis fits your project, then open the linked note for the specific tests and methods.

---

## Analysis Types

| Type | Core Question | Best For |
|------|---------------|----------|
| [Descriptive Statistics](Descriptive Statistics.md) | "What does the data look like?" | Summarizing a single dataset |
| [Inferential Statistics](Inferential Statistics.md) | "What can I generalize to the population?" | Drawing conclusions from a sample |
| [Exploratory Data Analysis (EDA)](Exploratory Data Analysis (EDA).md) | "What patterns, anomalies, and relationships exist?" | Initial data investigation |
| [Predictive Analytics](Predictive Analytics.md) | "What is likely to happen next?" | Forecasting future outcomes |
| [Prescriptive Analytics](Prescriptive Analytics.md) | "What should we do to get the best outcome?" | Recommending actions / optimization |
| [Survival Analysis](Survival Analysis.md) | "How long until an event occurs?" | Time-to-event / censored data |
| [Causal Inference](Causal Inference.md) | "Does X cause Y?" | Estimating cause-and-effect |
| [Time Series Analysis](Time Series Analysis.md) | "How does a variable evolve over time?" | Sequential temporal data |
| [Bayesian Statistics](Bayesian Statistics.md) | "What is the probability given the evidence?" | Updating beliefs with prior knowledge |
| [Regression Analysis](Regression Analysis.md) | "How does Y change as X changes?" | Modeling relationships between variables |
| [Classification Analysis](Classification Analysis.md) | "Which category does this belong to?" | Assigning observations to classes |
| [Cluster Analysis](Cluster Analysis.md) | "How do observations naturally group together?" | Unsupervised segmentation |
| [Correlation Analysis](Correlation Analysis.md) | "How strongly are variables related?" | Measuring association |
| [Multivariate Analysis](Multivariate Analysis.md) | "What is the structure across many variables?" | Analyzing multiple variables simultaneously |
| [Dimensionality Reduction & Factor Analysis](Dimensionality Reduction & Factor Analysis.md) | "Which underlying factors drive the data?" | Reducing variables, finding latent structure |
| [Meta-Analysis](Meta-Analysis.md) | "What is the overall effect across studies?" | Synthesizing multiple studies |
| [Spatial Statistics](Spatial Statistics.md) | "How does location influence the pattern?" | Geographically referenced data |
| [Longitudinal Data Analysis](Longitudinal Data Analysis.md) | "How do subjects change over repeated measures?" | Repeated observations on same units |
| [Diagnostic Test Statistics](Diagnostic Test Statistics.md) | "How well does a test detect a condition?" | Evaluating medical/screening tests |
| [Reliability Analysis](Reliability Analysis.md) | "How consistent/dependable is the measurement?" | Assessing measurement precision |
| [Power Analysis & Sample Size](Power Analysis & Sample Size.md) | "How much data do I need to detect an effect?" | Planning studies |
| [Experimental Design & A-B Testing](Experimental Design & A-B Testing.md) | "Can I run a valid experiment to test a change?" | Controlled experiments |
| [Sequential Analysis](Sequential Analysis.md) | "Can I stop early as data arrives?" | Interim monitoring / adaptive designs |

---

## How to Choose

1. **Start with EDA** — always explore the data first (distributions, missingness, outliers, relationships).
2. **Summarize with Descriptive Statistics** — central tendency, dispersion, shape.
3. **Decide your goal:**
   - Understand the current data only → Descriptive / EDA
   - Generalize to a population → Inferential
   - Forecast the future → Predictive
   - Recommend an action → Prescriptive
   - Time until an event → Survival
   - Cause-and-effect → Causal Inference / Experimental Design
   - Group or segment → Cluster / Classification
   - Many variables at once → Multivariate / Dimensionality Reduction
   - Repeated measures over time → Longitudinal / Time Series
   - Geographic data → Spatial
4. **Check assumptions** before applying any test (normality, independence, equal variance, censoring, etc.).
5. **Plan sample size / power** before data collection when possible.

> 💡 **Tip**: Many projects combine several types. For example, you might run EDA → Descriptive → Inferential → Predictive on the same dataset.
