# 21. Distributed & Parallel Computing

> **Goal:** Master distributed computing in Julia using Distributed.jl, MPI.jl, and related packages.
> **Prerequisite:** [06_Memory_Performance.md](06_Memory_Performance.md)
> **Time:** 3-4 hours.

---

## 1. Distributed Computing Basics

Julia's built-in distributed computing uses message passing between processes.

### Starting Workers
```julia
# Add workers
using Distributed

addprocs(4)              # Add 4 workers
addprocs(("localhost", "worker1", "worker2"))  # Add specific hosts

# Check workers
nworkers()               # Number of workers
workers()                # List worker IDs
myid()                   # Current worker ID
nprocs()                 # Total number of processes

# Remove workers
rmprocs(2)               # Remove worker 2
rmprocs(workers())       # Remove all workers
```

### Remote Execution
```julia
using Distributed

# Execute on remote worker
r = @spawnat 2 sum(rand(1000))
fetch(r)                 # Get result

# Remote call
r = remotecall(sin, 2, 1.0)
fetch(r)

# Execute on all workers
@everywhere begin
    x = rand(1000)
    my_result = sum(x)
end
```

### Remote References
```julia
r = @spawnat 2 begin
    x = rand(1000)
    sum(x)
end

# Check if ready
isfetched(r)

# Fetch result
result = fetch(r)

# Wait for result
wait(r)
```

---

## 2. Distributed Arrays

### DistributedArrays.jl
```julia
using DistributedArrays

# Create distributed array
da = distribute(ones(1000, 1000))

# Operations
s = sum(da)
m = mean(da)
m2 = maximum(da)

# Indexing
da[1:100, 1:100]  # Returns local portion

# Map
result = pmap(sin, da)
```

---

## 3. Parallel Map & Reduce

### pmap (Parallel Map)
```julia
using Distributed

# Parallel map
results = pmap(sin, 1:1000)
results = pmap(my_function, 1:1000)

# With custom function
function my_func(x)
    sleep(0.01)
    return x^2
end
results = pmap(my_func, 1:100)
```

### Parallel Reduce
```julia
# Parallel reduce
result = pmapreduce(sin, +, 1:1000)
result = pmapreduce(sin, +, 1:1000; init = 0.0)

# Map-reduce
result = pmapreduce(x -> x^2, +, 1:1000)
```

### Parallel For Loop
```julia
using Distributed

results = zeros(1000)
@distributed for i in 1:1000
    results[i] = sin(i)
end
```

---

## 4. MPI.jl (Message Passing Interface)

```julia
using MPI

# Initialize MPI
MPI.Init()

# Get rank and size
comm = MPI.COMM_WORLD
rank = MPI.Comm_rank(comm)
size = MPI.Comm_size(comm)

# Send/Receive
if rank == 0
    data = [1.0, 2.0, 3.0]
    MPI.Send(data, 1, 0, comm)
elseif rank == 1
    data = zeros(3)
    MPI.Recv!(data, 0, 0, comm)
end

# Broadcast
data = rand(10)
MPI.Bcast!(data, 0, comm)

# Reduce
local_sum = sum(rand(100))
global_sum = MPI.Allreduce(local_sum, +, comm)

# Gather
local_data = rand(10)
all_data = zeros(10 * size)
MPI.Gather!(local_data, all_data, 0, comm)

# Finalize
MPI.Finalize()
```

---

## 5. Dagger.jl (Task Parallelism)

```julia
using Dagger

# Create futures
@spawn begin
    sleep(1)
    42
end

# Get result
fetch(@spawn(42))

# Map over collection
results = pmap(sin, 1:1000)

# Compose tasks
t1 = @spawn begin
    sleep(1)
    10
end

t2 = @spawn begin
    sleep(1)
    20
end

t3 = @spawn begin
    fetch(t1) + fetch(t2)
end

fetch(t3)  # 30
```

### Dagger Scheduler
```julia
using Dagger

# Use multiple workers
Dagger.scheduler(Threads())  # Multi-threaded
Dagger.scheduler(Distributed())  # Distributed
Dagger.scheduler(Serial())  # Single-threaded
```

---

## 6. Distributed ML

### Distributed MLJ
```julia
using MLJ, Distributed

# Distributed training
model = RandomForestRegressor()
mach = machine(model, X, y)

# Fit on distributed data
fit!(mach, rows = train)

# Predict on distributed data
y_pred = predict(mach, rows = test)
```

---

## 6. Practice Exercises

### Exercise 1: Distributed Computation
```julia
# 1. Add workers
# 2. Distribute computation across workers
# 3. Collect results
# 4. Compare with serial execution
```

### Exercise 2: Distributed Arrays
```julia
# 1. Create large distributed array
# 2. Perform operations (sum, mean, etc.)
# 3. Compare with local array
```

### Exercise 3: MPI Communication
```julia
# 1. Write MPI send/receive code
# 2. Implement broadcast
# 3. Implement reduce
```

---

## Quick Reference Card

```
DISTRIBUTED:
  addprocs(n)              # Add workers
  rmprocs(ids)             # Remove workers
  nworkers()               # Number of workers
  myid()                   # Current worker ID
  @spawnat w expr          # Execute on worker
  remotecall(f, w, args...) # Remote call
  fetch(r)                 # Get remote result
  @everywhere expr         # Execute on all workers

DISTRIBUTED ARRAYS:
  da = distribute(arr)     # Distributed array
  sum(da), mean(da)        # Operations
  pmap(f, da)              # Parallel map

PARALLEL MAP:
  pmap(f, collection)      # Parallel map
  pmapreduce(f, op, coll)  # Map-reduce
  @distributed for i in 1:n  # Parallel loop

MPI:
  MPI.Init()
  MPI.Comm_rank(comm)      # Rank
  MPI.Comm_size(comm)      # Size
  MPI.Send(data, dest, tag, comm)
  MPI.Recv!(data, src, tag, comm)
  MPI.Bcast!(data, root, comm)
  MPI.Reduce(data, op, comm)
  MPI.Finalize()

DAGGER:
  @spawn expr              # Create future
  fetch(future)            # Get result
  pmap(f, coll)            # Parallel map
```
