# 31. Synthetic Relational Data

> **Goal:** Generate synthetic relational databases with referential integrity, foreign keys, and complex relationships using Julia.
> **Prerequisite:** [27_Synthetic_Tabular.md](27_Synthetic_Tabular.md), [30_Synthetic_Networks.md](30_Synthetic_Networks.md)
> **Time:** 3-4 hours.

---

## 1. Relational Data Concepts

### Key Concepts
| Concept | Description |
|---------|-------------|
| **Entity** | Real-world object (customer, order, product) |
| **Relation** | Table representing entity |
| **Primary Key** | Unique identifier for each row |
| **Foreign Key** | Reference to primary key in another table |
| **Referential Integrity** | Foreign keys must reference existing primary keys |
| **Cardinality** | 1:1, 1:M, M:N relationships |

### Relational Schema Example
```
Customers(customer_id, name, email, city, join_date)
Orders(order_id, customer_id, order_date, total_amount)
OrderItems(order_id, product_id, quantity, price)
Products(product_id, name, category, price)
Suppliers(supplier_id, name, contact_info)
ProductSuppliers(product_id, supplier_id)
```

---

## 2. Relational Data Generation

### Simple Relational Schema
```julia
using DataFrames, Random, Distributions

function generate_customers(n::Int)
    df = DataFrame(
        customer_id = 1:n,
        name = ["Customer_$i" for i in 1:n],
        email = ["customer$i@example.com" for i in 1:n],
        city = rand(["NYC", "LA", "Chicago", "Houston", "Phoenix"], n),
        join_date = Date(2020, 1, 1) .+ Day.(rand(1:1000, n)),
        customer_segment = rand(["Bronze", "Silver", "Gold", "Platinum"], n)
    )
    return df
end

function generate_products(n::Int)
    categories = ["Electronics", "Clothing", "Books", "Home", "Sports"]
    df = DataFrame(
        product_id = 1:n,
        name = ["Product_$i" for i in 1:n],
        category = rand(categories, n),
        price = rand(LogNormal(3, 1), n) .|> x -> round(x, 2),
        stock_quantity = rand(Poisson(100), n)
    )
    return df
end

function generate_orders(n_customers::Int, n_orders::Int)
    df = DataFrame(
        order_id = 1:n_orders,
        customer_id = rand(1:n_customers, n_orders),
        order_date = Date(2020, 1, 1) .+ Day.(rand(1:1000, n_orders)),
        total_amount = zeros(n_orders)  # Will be filled after order items
    )
    return df
end

function generate_order_items(n_orders::Int, n_products::Int, max_items_per_order::Int=5)
    order_items = []
    order_id = 1
    
    for oid in 1:n_orders
        n_items = rand(1:max_items_per_order)
        selected_products = sample(1:n_products, n_items, replace=false)
        
        for pid in selected_products
            quantity = rand(Poisson(2)) + 1
            price = round(rand(LogNormal(3, 0.5)), 2)
            push!(order_items, (oid, pid, quantity, price))
        end
    end
    
    df = DataFrame(order_id = [x[1] for x in order_items],
                   product_id = [x[2] for x in order_items],
                   quantity = [x[3] for x in order_items],
                   price = [x[4] for x in order_items])
    return df
end

# Usage
customers = generate_customers(1000)
products = generate_products(500)
orders = generate_orders(1000, 5000)
order_items = generate_order_items(5000, 500, 5)
```

---

## 2. Referential Integrity

### Foreign Key Constraints
```julia
function enforce_referential_integrity(df::DataFrame, fk_column::Symbol, ref_df::DataFrame, ref_column::Symbol)
    valid_keys = Set(ref_df[!, ref_column])
    valid_mask = [x in valid_keys for x in df[!, fk_column]]
    return df[valid_mask, :]
end

# Usage
orders = generate_orders(1000, 5000)
customers = generate_customers(1000)
orders = enforce_referential_integrity(orders, :customer_id, customers, :customer_id)
```

### Cascading Deletes
```julia
function cascade_delete(df::DataFrame, fk_column::Symbol, deleted_ids::Set)
    return df[.!(df[!, fk_column] .∈ Ref(deleted_ids)), :]
end

# Usage
deleted_customers = Set([1, 5, 10])
orders = cascade_delete(orders, :customer_id, deleted_customers)
```

---

## 3. Complex Relational Schemas

### Multi-Table Schema Generation
```julia
function generate_complete_ecommerce_dataset(
    n_customers::Int,
    n_products::Int,
    n_orders::Int,
    max_items_per_order::Int=5
)
    # Generate core entities
    customers = generate_customers(n_customers)
    products = generate_products(n_products)
    
    # Generate orders with referential integrity
    orders = generate_orders(n_customers, n_orders)
    orders = enforce_referential_integrity(orders, :customer_id, customers, :customer_id)
    
    # Generate order items
    order_items = generate_order_items(n_orders, n_products, max_items_per_order)
    order_items = enforce_referential_integrity(order_items, :order_id, orders, :order_id)
    order_items = enforce_referential_integrity(order_items, :product_id, products, :product_id)
    
    # Calculate order totals
    order_totals = combine(groupby(order_items, :order_id), :price => sum => :total_amount)
    order_totals.total_amount .= round.(order_totals.total_sum, 2)
    order_totals = select(order_totals, :order_id, :total_amount)
    
    # Join order totals back to orders
    orders = leftjoin(orders, order_totals, on = :order_id)
    
    return customers, products, orders, order_items
end

# Usage
customers, products, orders, order_items = generate_complete_ecommerce_dataset(1000, 500, 5000, 5)
```

---

## 4. Referential Integrity Validation

```julia
function validate_referential_integrity(
    df::DataFrame,
    fk_column::Symbol,
    ref_df::DataFrame,
    ref_column::Symbol
)
    valid_keys = Set(ref_df[!, ref_column])
    invalid_rows = df[.!(df[!, fk_column] .∈ Ref(valid_keys)), :]
    return invalid_rows
end

# Usage
invalid_orders = validate_referential_integrity(orders, :customer_id, customers, :customer_id)
invalid_items = validate_referential_integrity(order_items, :order_id, orders, :order_id)
invalid_items = validate_referential_integrity(order_items, :product_id, products, :product_id)

println("Invalid orders: ", nrow(invalid_orders))
println("Invalid order items: ", nrow(invalid_items))
```

---

## 5. Synthetic Relational Data Quality

### Referential Integrity Metrics
```julia
function referential_integrity_rate(
    df::DataFrame,
    fk_column::Symbol,
    ref_df::DataFrame,
    ref_column::Symbol
)
    valid_keys = Set(ref_df[!, ref_column])
    valid_count = count(x -> x in valid_keys, df[!, fk_column])
    return valid_count / nrow(df)
end

# Usage
ri_customers = referential_integrity_rate(orders, :customer_id, customers, :customer_id)
ri_products = referential_integrity_rate(order_items, :product_id, products, :product_id)
ri_orders = referential_integrity_rate(order_items, :order_id, orders, :order_id)

println("Referential integrity:")
println("  Orders -> Customers: $(ri_customers)")
println("  OrderItems -> Products: $(ri_products)")
println("  OrderItems -> Orders: $(ri_orders)")
```

### Cardinality Validation
```julia
function cardinality_check(df::DataFrame, fk_column::Symbol)
    counts = countmap(df[!, fk_column])
    return counts
end

# Usage
order_counts = cardinality_check(order_items, :order_id)
product_counts = cardinality_check(order_items, :product_id)

println("Orders with most items: ", sort(collect(order_counts), by=x->x[2], rev=true)[1:5])
println("Products in most orders: ", sort(collect(product_counts), by=x->x[2], rev=true)[1:5])
```

---

## 6. Practice Exercises

### Exercise 1: Basic Relational Generation
```julia
# 1. Generate customers, products, orders, order_items
# 2. Enforce referential integrity
# 3. Calculate order totals
# 4. Validate referential integrity
```

### Exercise 2: Complex Schema
```julia
# 1. Add suppliers table
# 2. Add product_suppliers junction table (many-to-many)
# 3. Generate data with referential integrity
# 4. Validate all foreign keys
```

### Exercise 3: Data Quality
```julia
# 1. Generate relational data
# 2. Introduce referential integrity violations
# 3. Detect and fix violations
# 4. Measure integrity before and after
```

---

## Quick Reference Card

```
RELATIONAL GENERATION:
  generate_customers(n)           # Customer table
  generate_products(n)            # Product table
  generate_orders(n_customers, n_orders)  # Order table
  generate_order_items(n_orders, n_products, max_items)  # Order items table

REFERENTIAL INTEGRITY:
  enforce_referential_integrity(df, fk_col, ref_df, ref_col)
  cascade_delete(df, fk_col, deleted_ids)
  validate_referential_integrity(df, fk_col, ref_df, ref_col)
  referential_integrity_rate(df, fk_col, ref_df, ref_col)

CARDINALITY:
  cardinality_check(df, fk_column)  # Count references per foreign key

COMPLETE SCHEMA:
  generate_complete_ecommerce_dataset(n_customers, n_products, n_orders, max_items)
```