# 10. DataFrames.jl — The tidyverse of Julia

> **Goal:** Master DataFrames.jl for tabular data manipulation — Julia's equivalent to pandas/dplyr.
> **Prerequisite:** [05_Collections.md](05_Collections.md)
> **Time:** 3-4 hours.

---

## 1. DataFrames Basics

### Creating DataFrames
```julia
using DataFrames

# From vectors
df = DataFrame(
    name = ["Alice", "Bob", "Charlie"],
    age = [25, 30, 35],
    salary = [50000, 60000, 70000]
)

# From matrix
df = DataFrame(rand(5, 3), :auto)

# From dictionary of vectors
df = DataFrame(Dict("a" => [1,2,3], "b" => [4,5,6]))

# Empty DataFrame
df = DataFrame()

# With column types
df = DataFrame(
    id = Int[1, 2, 3],
    name = String["Alice", "Bob", "Charlie"],
    score = Float64[85.5, 90.0, 78.5]
)
```

### Inspecting DataFrames
```julia
size(df)           # (rows, columns)
nrow(df)           # Number of rows
ncol(df)           # Number of columns
names(df)          # Column names
eltype(df)         # Element type
eltype(df, :name)  # Type of specific column
propertynames(df)  # All property names
first(df, 5)       # First 5 rows
last(df, 5)        # Last 5 rows
head(df, 10)       # First 10 rows
tail(df, 10)       # Last 10 rows
describe(df)       # Summary statistics
```

---

## 2. Selecting & Subsetting

### Column Selection
```julia
df.name           # Single column (returns Vector)
df[:, :name]      # Column as vector
df[!, :name]      # Column as vector (copy)
df[:, [:name, :age]]  # Multiple columns (new DataFrame)
df[:, Not(:salary)]   # All except salary
df[:, r"name"]      # Columns matching regex
df[:, 1:3]          # First 3 columns
df[:, 2:end]        # All but first column
```

### Row Selection
```julia
df[1, :]            # First row (as DataFrame row)
df[1, :name]        # Single cell
df[1:3, :]          # First 3 rows
df[end-2:end, :]    # Last 3 rows
df[[1, 3, 5], :]    # Specific rows
df[[true, false, true, false, true], :]  # Boolean indexing
df[findall(x -> x > 30, df.age), :]  # Conditional selection
```

### Combined Row & Column Selection
```julia
df[1:3, [:name, :age]]      # Rows 1-3, columns name & age
df[df.age .> 30, :name]     # Names where age > 30
df[df.age .> 30 .&& df.salary .> 55000, :]  # Multiple conditions
```

---

## 3. Adding & Removing Columns

```julia
# Add column
df[:new_col] = [1, 2, 3]
df[!, :new_col2] = [4, 5, 6]
insertcols!(df, 2 => :new_col => [7, 8, 9])

# Remove column
select!(df, Not(:new_col))      # In-place
df = select(df, Not(:new_col))  # New DataFrame
select!(df, :name, :age)        # Keep only these columns
select!(df, :name, :age => :new_name)  # Rename while selecting

# Rename column
rename!(df, :old_name => :new_name)
rename!(df, lowercase)        # Rename all to lowercase
rename!(df, uppercase)        # Rename all to uppercase
```

---

## 4. Filtering & Filtering Conditions

```julia
# Basic filtering
df[df.age .> 30, :]                 # Rows where age > 30
filter(row -> row.age > 30, df)     # Using function
@df(df) df.age .> 30               # Using @df macro (DataFramesMeta)

# Multiple conditions
df[(df.age .> 30) .& (df.salary .> 55000), :]
df[(df.age .> 30) .| (df.salary .> 65000), :]

# Filter in-place
filter!(row -> row.age > 30, df)

# Filter! with columns
filter!(:age => x -> x > 30, df)
filter!(:age => >(30), df)          # Shorthand
filter!(:age => (30, 40), df)       # Range filter
```

---

## 5. Transforming & Mutating Columns

```julia
# Add computed column
df[:age_next_year] = df.age .+ 1
df[!, :salary_k] = df.salary ./ 1000

# Transform existing column
df.age .= df.age .+ 1
transform!(df, :age => (x -> x .+ 1) => :age_next_year)
transform!(df, :age => (x -> x .+ 1))  # Overwrite existing

# Multiple transformations
transform!(df,
    :age => (x -> x .+ 1) => :age_next,
    :salary => (x -> x ./ 1000) => :salary_k
)

# Select + transform
select(df, :name, :age, :age .+ 1 => :age_next)
select(df, :name, :age => (x -> x .+ 1) => :age_next)

# Combine columns
transform!(df, [:age, :salary] => (a, s) -> a .+ s ./ 1000 => :age_salary_ratio)
```

---

## 5. GroupBy & Aggregation

### GroupBy
```julia
# Group by single column
gdf = groupby(df, :department)

# Group by multiple columns
gdf = groupby(df, [:department, :region])

# Apply function to each group
result = combine(gdf, :salary => mean => :avg_salary)
result = combine(gdf, :salary => (mean, std, length) => (:avg, :std, :count))

# Apply to multiple columns
result = combine(gdf, [:age, :salary] => mean)

# Combine with name transformation
combine(gdf,
    :age => mean => :avg_age,
    :salary => (mean, std) => (:avg_salary, :std_salary)
)

# First/last per group
combine(gdf, :name => first => :first_name)
combine(gdf, :salary => last => :last_salary)
```

### Combine vs Select
```julia
# combine - returns one row per group
combine(gdf, :salary => mean)

# select - returns same number of rows, adds group columns
select(gdf, :salary => mean)
```

---

## 5. Joins & Merges

```julia
df1 = DataFrame(id = [1, 2, 3], name = ["A", "B", "C"])
df2 = DataFrame(id = [1, 2, 4], score = [80, 90, 70])

# Inner join
innerjoin(df1, df2, on = :id)

# Left join
leftjoin(df1, df2, on = :id)

# Right join
rightjoin(df1, df2, on = :id)

# Outer join
outerjoin(df1, df2, on = :id)

# Left join with suffixes
leftjoin(df1, df2, on = :id, suffix = ("_df1", "_df2"))

# Cross join
crossjoin(df1, df2)

# Anti join (rows in df1 not in df2)
leftjoin(df1, df2, on = :id) .= (isnothing, :score)

# Semi join (rows in df1 that have match in df2)
innerjoin(df1, df2, on = :id)[:, [:id, :name]]
```

---

## 5. Sorting & Ordering

```julia
# Sort by single column
sort(df, :age)
sort(df, :age, rev = true)

# Sort by multiple columns
sort(df, [:department, :age])
sort(df, [:department, :age], rev = (true, false))

# Sort in-place
sort!(df, :age)

# Sort by custom function
sort(df, by = x -> abs(x))
sort(df, by = row -> row.age + row.salary)
```

---

## 5. Missing Data

```julia
# Create DataFrame with missing values
df = DataFrame(
    name = ["Alice", "Bob", missing],
    age = [25, missing, 35]
)

# Check for missing
ismissing(df.age)
any(ismissing, df.age)
count(ismissing, df.age)

# Drop missing
dropmissing(df)
dropmissing(df, :age)  # Only drop missing in specific column

# Coalesce (fill missing)
coalesce.(df.age, 0)       # Replace missing with 0
df.age .= coalesce.(df.age, 0)  # In-place

# Skip missing in operations
mean(skipmissing(df.age))
sum(skipmissing(df.salary))

# Complete cases
complete_cases(df)  # Rows with no missing values
df[complete_cases(df), :]
```

---

## 5. Practice Exercises

### Exercise 1: Basic Operations
```julia
# 1. Create a DataFrame with employee data (name, department, salary, hire_date)
# 2. Add a column for years_of_service
# 3. Filter to employees with salary > 60000
# 4. Group by department and compute average salary
# 5. Join with another DataFrame containing department budgets
```

### Exercise 2: Data Wrangling
```julia
# 1. Load a CSV file
# 2. Handle missing values
# 3. Create derived columns
# 4. Group and aggregate
# 5. Join with reference data
```

### Exercise 3: Complex Joins
```julia
# 1. Create three related DataFrames (employees, departments, salaries)
# 2. Join all three
# 3. Filter and aggregate
# 4. Export to CSV
```

---

## Quick Reference Card

```
CREATING:
  DataFrame(a=[1,2,3], b=[4,5,6])
  DataFrame(vec)
  DataFrame(Dict("a"=>[1,2], "b"=>[3,4]))
  zeros(DataFrame, 3, 3)

INSPECTING:
  size(df), nrow(df), ncol(df)
  names(df), propertynames(df)
  first(df, n), last(df, n)
  describe(df)

SELECTION:
  df[:, :col]           # Column
  df[!, :col]           # Column (copy)
  df[1:3, :]            # Rows 1-3
  df[:, [:a, :b]]       # Multiple columns
  df[df.age .> 30, :]   # Filter rows

ADD/REMOVE:
  df[:new] = values     # Add column
  select!(df, Not(:col))  # Remove column
  rename!(df, :old => :new)  # Rename

TRANSFORM:
  transform!(df, :age => (x -> x .+ 1) => :age_next)
  select(df, :name, :age .+ 1 => :age_next)

GROUPBY:
  gdf = groupby(df, :dept)
  combine(gdf, :salary => mean => :avg_salary)
  combine(gdf, :salary => (mean, std) => (:avg, :std))

JOINS:
  innerjoin(df1, df2, on = :id)
  leftjoin(df1, df2, on = :id)
  rightjoin(df1, df2, on = :id)
  outerjoin(df1, df2, on = :id)
  crossjoin(df1, df2)

SORT:
  sort(df, :age)
  sort(df, [:dept, :age])
  sort!(df, :age)

MISSING:
  ismissing(x)
  dropmissing(df)
  coalesce.(col, default)
  skipmissing(col)
  complete_cases(df)
```