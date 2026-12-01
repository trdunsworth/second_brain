# 11. Data Wrangling & Cleaning

> **Goal:** Master data cleaning, reshaping, and transformation workflows in Julia.
> **Prerequisite:** [10_DataFrames.md](10_DataFrames.md)
> **Time:** 3-4 hours.

---

## 1. Data Import/Export

### CSV Files
```julia
using CSV, DataFrames

# Read CSV
df = CSV.read("data.csv", DataFrame)
df = CSV.read("data.csv", DataFrame; delim = ",")
df = CSV.read("data.csv", DataFrame; delim = "\t")  # TSV
df = CSV.read("data.csv", DataFrame; missingstring = "NA")
df = CSV.read("data.csv", DataFrame; types = Dict(:age => Int, :salary => Float64))
df = CSV.read("data.csv", DataFrame; nrows = 1000)  # Read only first 1000 rows
df = CSV.read("data.csv", DataFrame; skiprows = 5)

# Write CSV
CSV.write("output.csv", df)
CSV.write("output.csv", df; delimiter = ";")
CSV.write("output.csv", df; missing = "NA")
```

### Excel Files
```julia
using ExcelReaders, DataFrames

# Read Excel
df = ExcelReaders.readtable("data.xlsx", sheet = "Sheet1")
df = DataFrame(ExcelReaders.readtable("data.xlsx", sheet = "Sheet1"))

# Write Excel
using XLSX
XLSX.writedata("output.xlsx", df, sheetname = "Sheet1")
```

### JSON Files
```julia
using JSON, DataFrames

# Read JSON
data = JSON.parsefile("data.json")
df = DataFrame(data)

# Write JSON
JSON.print("output.json", df)
```

### Parquet / Feather / HDF5
```julia
using Parquet, DataFrames

# Parquet
df = Parquet.read("data.parquet")
Parquet.write("output.parquet", df)

using Feather, DataFrames

# Feather
df = Feather.read("data.feather")
Feather.write("output.feather", df)

using HDF5, DataFrames

# HDF5
h5open("data.h5", "r") do f
    df = DataFrame(f["data"])
end
```

---

## 2. Data Cleaning

### Handling Missing Values
```julia
using DataFrames

df = DataFrame(
    name = ["Alice", "Bob", missing, "David"],
    age = [25, missing, 35, 40],
    salary = [50000, 60000, missing, 70000]
)

# Check missing
ismissing.(df.age)
count(ismissing, df.age)
any(ismissing, df.age)
all(ismissing, df.age)

# Drop missing rows
dropmissing(df)
dropmissing(df, :age)           # Only drop if age is missing
dropmissing(df, [:age, :salary]) # Drop if any of these are missing

# Fill missing
coalesce.(df.age, 0)            # Replace missing with 0
df.age .= coalesce.(df.age, 0)  # In-place

# Forward fill / backward fill
using DataFrames
function forward_fill!(df, col)
    last_val = missing
    for i in eachindex(df[!, col])
        if ismissing(df[i, col])
            df[i, col] = last_val
        else
            last_val = df[i, col]
        end
    end
    return df
end

forward_fill!(df, :age)

# Interpolate missing values
using Interpolations
df.age .= [ismissing(x) ? NaN : x for x in df.age]
df.age .= [isnan(x) ? interpolate((1:length(df.age),), df.age)[i] : df.age[i] for i in 1:length(df.age)]
```

### Duplicate Handling
```julia
# Find duplicates
duplicates = df[duplicated(df), :]

# Remove duplicates (keep first)
unique(df)
unique(df, :id)  # Unique by specific column

# Remove duplicates in-place
unique!(df)
unique!(df, :id)
```

### Type Conversion
```julia
# Convert column types
df.age .= Int.(df.age)
df.salary .= Float64.(df.salary)
df.date .= Date.(df.date, "yyyy-mm-dd")

# Using parse
df.age .= parse.(Int, df.age)
df.date .= Date.(df.date, "yyyy-mm-dd")

# Using tryparse (safer)
safe_parse(s::String) = tryparse(Int, s)
df.age .= safe_parse.(df.age)
```

---

## 3. String Operations

```julia
using DataFrames

df = DataFrame(
    name = ["Alice Smith", "Bob Jones", "Charlie Brown"],
    email = ["alice@test.com", "bob@test.com", "charlie@test.com"]
)

# String operations
uppercase.(df.name)
lowercase.(df.name)
titlecase.(df.name)
strip.(df.name)

# Contains / startswith / endswith
contains.(df.name, "Smith")
startswith.(df.name, "A")
endswith.(df.name, "Smith")

# Replace
replace.(df.name, "Smith" => "Johnson")
replace.(df.email, "@test.com" => "@example.com")

# Split
split.(df.name, " ")       # Returns Vector of Vectors
first.(split.(df.name, " "))  # First name
last.(split.(df.name, " "))   # Last name

# Regex
match(r"@(.+)", df.email[1])  # Regex match
captures(match(r"@(.+)", df.email[1]))  # Capture groups

# Replace with regex
replace.(df.email, r"@(.+)" => s"@\1.example.com")
```

---

## 5. Date & Time Handling

```julia
using Dates

# Parse dates
df.date .= Date.(df.date, "yyyy-mm-dd")
df.date .= Date.(df.date, "mm/dd/yyyy")
df.date .= DateTime.(df.datetime, "yyyy-mm-dd HH:MM:SS")

# Date operations
df.date .+ Day(7)           # Add 7 days
df.date .- Day(30)          # Subtract 30 days
df.date .+ Month(1)         # Add 1 month

# Date differences
df.days_diff = df.date2 .- df.date1  # Returns Day objects

# Extract components
year.(df.date)
month.(df.date)
day.(df.date)
dayofweek.(df.date)
monthname.(df.date)

# Filter by date
df[df.date .> Date(2023, 1, 1), :]
df[month.(df.date) .== 12, :]  # December

# Group by month
groupby(df, month.(df.date))
```

---

## 5. Reshaping Data

### Wide to Long (Melt/Pivot Longer)
```julia
using DataFrames

df_wide = DataFrame(
    id = [1, 2, 3],
    jan = [10, 20, 30],
    feb = [15, 25, 35],
    mar = [12, 22, 32]
)

# Pivot longer
df_long = stack(df_wide, [:jan, :feb, :mar], variable_name = :month, value_name = :value)

# Result:
# id | month | value
# 1  | jan   | 10
# 1  | feb   | 15
# ...
```

### Long to Wide (Pivot Wider)
```julia
df_long = DataFrame(
    id = [1, 1, 1, 2, 2, 2],
    month = ["jan", "feb", "mar", "jan", "feb", "mar"],
    value = [10, 15, 12, 20, 25, 35]
)

# Pivot wider
df_wide = unstack(df_long, :id, :month, :value)

# Result:
# id | jan | feb | mar
# 1  | 10  | 15  | 12
# 2  | 20  | 25  | 35
```

---

## 5. Data Combining

### Vertical Concatenation
```julia
df1 = DataFrame(a = [1, 2], b = [3, 4])
df2 = DataFrame(a = [5, 6], b = [7, 8])

vcat(df1, df2)          # Stack vertically
```

### Horizontal Concatenation
```julia
hcat(df1, df2)          # Stack horizontally (by row alignment)
```

---

## 5. Practice Exercises

### Exercise 1: Data Cleaning Pipeline
```julia
# Load a messy CSV file:
# 1. Handle missing values (fill or drop)
# 2. Convert column types
# 3. Clean string columns (trim, standardize case)
# 4. Remove duplicates
# 5. Create derived columns
# 6. Save cleaned data
```

### Exercise 2: Data Reshaping
```julia
# 1. Create wide-format data (months as columns)
# 2. Pivot to long format
# 3. Aggregate by month
# 4. Pivot back to wide with aggregated values
```

### Exercise 3: Multi-file Processing
```julia
# 1. Read multiple CSV files from a directory
# 2. Combine into single DataFrame
# 3. Add source file column
# 4. Clean and standardize
# 5. Export combined dataset
```

---

## Quick Reference Card

```
IO:
  CSV.read("file.csv", DataFrame)
  CSV.write("file.csv", df)
  ExcelReaders.readtable("file.xlsx")
  XLSX.writedata("file.xlsx", df)
  JSON.parsefile("file.json")
  Parquet.read("file.parquet")

CLEANING:
  ismissing(x)
  dropmissing(df)
  dropmissing(df, :col)
  coalesce.(col, default)
  complete_cases(df)
  unique(df)
  unique(df, :col)

STRINGS:
  uppercase.(col)
  lowercase.(col)
  strip.(col)
  contains.(col, "pattern")
  replace.(col, "old" => "new")
  split.(col, " ")

DATES:
  Date.(col, "yyyy-mm-dd")
  DateTime.(col, "yyyy-mm-dd HH:MM:SS")
  col .+ Day(7)
  year.(col), month.(col), day.(col)
  df[col .> Date(2023, 1, 1), :]

RESHAPE:
  stack(df, [:col1, :col2], variable_name = :var, value_name = :val)
  unstack(df, :id, :var, :val)

JOINS:
  innerjoin(df1, df2, on = :id)
  leftjoin(df1, df2, on = :id)
  outerjoin(df1, df2, on = :id)

SORT:
  sort(df, :col)
  sort(df, [:col1, :col2])
  sort!(df, :col)
```