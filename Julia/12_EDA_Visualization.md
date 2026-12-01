# 12. Exploratory Data Analysis & Visualization

> **Goal:** Master exploratory data analysis and visualization in Julia using DataFrames, StatsBase, and Makie.
> **Prerequisite:** [11_Data_Wrangling.md](11_Data_Wrangling.md)
> **Time:** 3-4 hours.

---

## 1. Descriptive Statistics

### Basic Statistics
```julia
using DataFrames, Statistics, StatsBase

df = DataFrame(
    age = [25, 30, 35, 40, 45, 50],
    salary = [50000, 60000, 70000, 80000, 90000, 100000],
    score = [85.5, 90.0, 78.5, 92.0, 88.0, 95.0]
)

# Basic statistics
mean(df.age)
median(df.age)
std(df.age)
var(df.age)
min(df.age)
max(df.age)
quantile(df.age, [0.25, 0.5, 0.75])
extrema(df.age)  # (min, max)

# All columns
describe(df)

# Specific column
describe(df, :age)
describe(df, [:age, :salary])

# Grouped statistics
using Statistics
combine(groupby(df, :department), :salary => mean => :avg_salary)
combine(groupby(df, :department), :salary => (mean, std, min, max) => (:avg, :std, :min, :max))
```

### Correlation & Covariance
```julia
# Correlation matrix
cor(Matrix(df[:, [:age, :salary, :score]]))

# Covariance matrix
cov(Matrix(df[:, [:age, :salary, :score]]))

# Correlation between two columns
cor(df.age, df.salary)

# Correlogram (visual)
using StatsPlots
corner((df.age, df.salary, df.score), labels = [:age, :salary, :score])
```

### Frequency Tables
```julia
# Count values
countmap(df.department)

# Frequency table
freqtable(df.department)

# Proportion table
prop.table(freqtable(df.department))

# Cross-tabulation
using StatsBase
countmap(df.department, df.region)
```

---

## 2. Visualization with Makie

### Makie Ecosystem
| Package | Purpose |
|---------|---------|
| `Makie` | Core plotting engine |
| `CairoMakie` | Static plots (PNG, PDF, SVG) |
| `GLMakie` | Interactive OpenGL plots |
| `WGLMakie` | WebGL plots (for browsers) |
| `AlgebraOfGraphics` | Grammar of Graphics (like ggplot2) |

### Installation
```julia
using Pkg
Pkg.add(["CairoMakie", "AlgebraOfGraphics", "StatsPlots"])
```

### Basic Plotting with CairoMakie
```julia
using CairoMakie

# Line plot
x = 1:10
y = x.^2
fig, ax, pl = lines(x, y)
save("line_plot.png", fig)

# Scatter plot
x = rand(100)
y = x .+ randn(100) * 0.1
fig, ax, pl = scatter(x, y)
save("scatter.png", fig)

# Histogram
data = randn(1000)
fig, ax, pl = hist(data, bins = 30)
save("histogram.png", fig)

# Bar plot
categories = ["A", "B", "C", "D"]
values = [10, 25, 15, 30]
fig, ax, pl = bar(categories, values)
save("bar.png", fig)

# Box plot
fig, ax, pl = boxplot([randn(100), randn(100) .+ 1])
save("boxplot.png", fig)

# Multiple subplots
fig = Figure(resolution = (800, 600))
ax1 = Axis(fig[1, 1])
ax2 = Axis(fig[1, 2])
lines!(ax1, x, y)
scatter!(ax2, x, y)
save("subplots.png", fig)
```

### Styling Plots
```julia
fig, ax, pl = lines(x, y;
    color = :red,
    linewidth = 2,
    linestyle = :dash,
    label = "My Line"
)

axis!(ax,
    xlabel = "X Axis",
    ylabel = "Y Axis",
    title = "My Plot",
    titlefontsize = 16,
    labelsize = 12
)

axislegend(ax)
save("styled_plot.png", fig)
```

---

## 3. AlgebraOfGraphics (Grammar of Graphics)

### Basic Usage
```julia
using AlgebraOfGraphics, CairoMakie, DataFrames

df = DataFrame(
    x = 1:10,
    y = [1, 4, 9, 16, 25, 36, 49, 64, 81, 100],
    category = ["A", "A", "B", "B", "C", "C", "D", "D", "E", "E"]
)

# Simple line plot
df |> @mapping(x = :x, y = :y) |> lines() |> draw()

# Scatter with color
df |> @mapping(x = :x, y = :y, color = :category) |> scatter() |> draw()

# With facets
df |> @mapping(x = :x, y = :y, color = :category) |> scatter() |> draw() |> facet(:category)

# Save
fig = df |> @mapping(x = :x, y = :y) |> lines() |> draw()
save("aog_plot.png", fig)
```

### Advanced AOG
```julia
# Histogram
df |> @mapping(x = :age) |> histogram() |> draw()

# Density plot
df |> @mapping(x = :age) |> density() |> draw()

# Box plot
df |> @mapping(x = :category, y = :salary) |> boxplot() |> draw()

# Bar plot
df |> @mapping(x = :category, y = :salary) |> bar() |> draw()

# Linear regression line
df |> @mapping(x = :x, y = :y) |> (scatter() + lines()) |> draw()

# With smoothing
df |> @mapping(x = :x, y = :y) |> (scatter() + lines(smooth)) |> draw()
```

---

## 4. Statistical Plots with StatsPlots

```julia
using StatsPlots

# Scatter plot
scatter(df.age, df.salary, label = "Data", color = :blue)

# Line plot
plot(df.age, df.salary, label = "Trend", linewidth = 2)

# Histogram
histogram(df.age, bins = 10, label = "Age Distribution")

# Box plot
boxplot([df.age, df.salary], labels = ["Age", "Salary"])

# Violin plot
violin([df.age, df.salary], labels = ["Age", "Salary"])

# Heatmap
heatmap(rand(10, 10))

# Contour plot
contour(rand(10, 10))

# Surface plot
surface(rand(10, 10))

# Save
savefig("stats_plot.png")
```

---

## 4. Exploratory Data Analysis Workflow

### Complete EDA Example
```julia
using DataFrames, Statistics, StatsBase, CairoMakie, AlgebraOfGraphics

# Load data
df = CSV.read("data.csv", DataFrame)

# 1. Basic info
println(size(df))
println(names(df))
println(describe(df))

# 2. Missing values
println(count.(ismissing, eachcol(df)))

# 3. Distributions
for col in names(df)
    if eltype(df[!, col]) <: Real
        fig, ax, pl = hist(df[!, col], bins = 20)
        title!(ax, "Distribution of $col")
        save("hist_$(col).png", fig)
    end
end

# 4. Correlations
cor_matrix = cor(Matrix(df[:, selectcols(df, :age, :salary, :score)]))
fig, ax, pl = heatmap(cor_matrix)
save("correlation.png", fig)

# 5. Group comparisons
for col in [:salary, :score]
    fig, ax, pl = boxplot(df.department, df[!, col])
    title!(ax, "$col by Department")
    save("boxplot_$(col).png", fig)
end
```

---

## 5. Interactive Visualizations

### GLMakie (Interactive)
```julia
using GLMakie

fig, ax, pl = scatter(randn(1000), randn(1000))
fig[1, 1] = ax

# Interactive features work automatically in GLMakie
# Zoom, pan, click to inspect points
```

### WGLMakie (Web)
```julia
using WGLMakie

fig, ax, pl = scatter(randn(100), randn(100))
# Can be embedded in HTML or Jupyter
```

---

## 6. Practice Exercises

### Exercise 1: EDA Pipeline
```julia
# Load a dataset
# 1. Print basic info (size, columns, types)
# 2. Check missing values
# 3. Create distribution plots for numeric columns
# 4. Create correlation heatmap
# 5. Create boxplots by category
# 6. Save all plots to a folder
```

### Exercise 2: Multi-panel Figure
```julia
# Create a figure with:
# - Histogram of age
# - Boxplot of salary by department
# - Scatter plot of age vs salary
# - Bar chart of count by region
# Arrange in 2x2 grid
```

---

## Quick Reference Card

```
STATISTICS:
  mean(x), median(x), std(x), var(x)
  min(x), max(x), extrema(x)
  quantile(x, [0.25, 0.5, 0.75])
  cor(x, y), cov(Matrix(df))
  countmap(df.col)
  freqtable(df.col)

CAIROMAKIE:
  lines(x, y)
  scatter(x, y)
  hist(data, bins = n)
  bar(cats, vals)
  boxplot([data1, data2])
  fig = Figure()
  ax = Axis(fig[1, 1])
  lines!(ax, x, y)
  save("plot.png", fig)

ALGEBRAOFGRAPHICS:
  df |> @mapping(x = :col1, y = :col2) |> lines() |> draw()
  df |> @mapping(x = :col1, y = :col2, color = :cat) |> scatter() |> draw()
  df |> @mapping(x = :col) |> histogram() |> draw()
  df |> @mapping(x = :cat, y = :col) |> boxplot() |> draw()
  save("plot.png", fig)

STATSPLOTS:
  scatter(x, y)
  plot(x, y)
  histogram(data, bins = n)
  boxplot([d1, d2])
  savefig("plot.png")
```