# Lisp Learning Path: Advanced Topics

## Concurrency and Parallelism

### Threads (Bordeaux-Threads - Portable)
```lisp
(ql:quickload "bordeaux-threads")

; Create thread
(bt:make-thread (lambda () (print "Hello from thread")))

; Thread synchronization
(defvar *counter* 0)
(defvar *lock* (bt:make-lock))

(bt:with-lock-held (*lock*)
  (incf *counter*))

; Condition variables
(defvar *cv* (bt:make-condition-variable))
(defvar *ready* nil)

(bt:make-thread
  (lambda ()
    (bt:with-lock-held (*lock*)
      (setf *ready* t)
      (bt:condition-notify *cv*))))

(bt:with-lock-held (*lock*)
  (loop until *ready* do (bt:condition-wait *cv* *lock*)))
```

### Thread-Safe Data Structures
```lisp
; Lock-free queues (SBCL specific)
(sb-concurrency:make-queue)
(sb-concurrency:enqueue queue item)
(sb-concurrency:dequeue queue)

; Portable: lparallel
(ql:quickload "lparallel")
(setf lparallel:*kernel* (lparallel:make-kernel 4))

; Parallel map
(lparallel:pmapcar #'expensive-fn large-list)

; Futures
(lparallel:future (expensive-computation))
(lparallel:force future)

; Promises
(defvar *promise* (lparallel:promise))
(lparallel:fulfill *promise* value)
(lparallel:force *promise*)
```

### Actors Model (Cl-Actors)
```lisp
(ql:quickload "cl-actors")

(defactor counter ()
  ((count :initform 0))
  (:message (increment ()
    (incf count))
   (get-count ()
    (reply count))))

(let ((c (make-actor 'counter)))
  (send c 'increment)
  (send c 'increment)
  (print (call c 'get-count)))  ; 2
```

---

## Foreign Function Interface (FFI)

### CFFI - Portable C Interface
```lisp
(ql:quickload "cffi")

; Load library
(cffi:define-foreign-library libm
  (:unix "libm.so.6")
  (:windows "msvcrt.dll")
  (t (:default "m")))
(cffi:use-foreign-library libm)

; Define foreign function
(cffi:defcfun ("sin" c-sin) :double (x :double))

(c-sin 1.0)  ; 0.84147...

; Structs
(cffi:defcstruct point
  (x :double)
  (y :double))

(cffi:with-foreign-objects ((p 'point))
  (setf (cffi:foreign-slot-value p 'point 'x) 3.0
        (cffi:foreign-slot-value p 'point 'y) 4.0)
  (cffi:foreign-funcall "distance" :pointer p :double))

; Callbacks
(cffi:defcallback my-callback :int ((x :int) (y :int))
  (+ x y))

(cffi:foreign-funcall "register_callback" :pointer (cffi:callback my-callback) :int)
```

### UFFI (Alternative)
```lisp
; Similar to CFFI but different syntax
(uffi:def-function ("sqrt" c-sqrt) :double ((x :double)))
```

---

## Performance Tuning

### Declarations
```lisp
(defun fast-fib (n)
  (declare (type fixnum n)
           (optimize (speed 3) (safety 0) (debug 0)
                     (compilation-speed 0)))
  (if (< n 2)
      n
      (+ (fast-fib (- n 1))
         (fast-fib (- n 2)))))

; Type declarations for variables
(let ((x 0))
  (declare (type fixnum x))
  (dotimes (i 1000000)
    (incf x)))
```

### Compiler Optimization
```lisp
; Per-function
(declaim (optimize (speed 3) (safety 1) (space 0) (debug 1)))

; Per-file (at top)
(declaim (optimize (speed 3) (safety 0)))

; Inline hints
(declaim (inline small-fn))
(defun small-fn (x) (* x x))

; Notinline (prevent inlining)
(declaim (notinline big-fn))
```

### Profiling
```lisp
; SBCL
(sb-profile:profile my-function)
(my-function args)
(sb-profile:report)
(sb-profile:reset)

; Statistical profiler
(sb-sprof:start-profiling)
(run-workload)
(sb-sprof:report)
(sb-sprof:stop-profiling)

; CCL
(ccl:profile-function 'my-fn)
(ccl:report-profile)
```

### Memory Management
```lisp
; Check memory usage
(room)                    ; Basic
(room t)                  ; Detailed (SBCL)

; GC control
(sb-ext:gc)               ; Force GC
(sb-ext:gc :gen 0)        ; Minor GC
(sb-ext:gc :gen 3)        ; Full GC

; Weak references
(sb-ext:make-weak-hash-table :weakness :key)
```

### Disassembly
```lisp
(disassemble 'my-function)
; Shows assembly - check for boxing, generic calls, etc.

; Compiler notes
(declaim (sb-ext:muffle-conditions sb-ext:compiler-note))
; Or fix the issues shown in compiler notes
```

---

## Delivery and Deployment

### Save Core Image
```lisp
; SBCL
(sb-ext:save-lisp-and-die "my-app"
  :toplevel #'main
  :executable t
  :compression t
  :save-runtime-options t)

; CCL
(ccl:save-application "my-app"
  :toplevel-function #'main
  :prepend-kernel t)

; ECL (produces C code)
(ext:build-program "my-app" :lisp-files '("main.lisp"))
```

### ASDF Systems for Deployment
```lisp
; my-app.asd
(defsystem "my-app"
  :build-operation "program-op"
  :build-pathname "my-app"
  :entry-point "my-app:main"
  :depends-on ("alexandria" "str" "json")
  :components ((:module "src"
                :components ((:file "package")
                             (:file "main")))))

; Build
(asdf:make :my-app)
```

### Docker Deployment
```dockerfile
# Build stage
FROM sbcl/sbcl:latest AS builder
WORKDIR /app
COPY . .
RUN sbcl --script build.lisp

# Runtime stage (smaller)
FROM debian:stable-slim
COPY --from=builder /app/my-app /usr/local/bin/
CMD ["my-app"]
```

---

## Web Development

### Hunchentoot (Basic Server)
```lisp
(ql:quickload "hunchentoot")

(defvar *server* (make-instance 'hunchentoot:easy-acceptor :port 8080))

(hunchentoot:define-easy-handler (hello :uri "/") ()
  (setf (hunchentoot:content-type*) "text/plain")
  "Hello, Lisp!")

(hunchentoot:start *server*)
```

### Caveman2 (Framework)
```lisp
(ql:quickload "caveman2")

; Project structure generated by:
; (caveman2:make-project #P"my-web-app/")

; app.lisp
(defpackage :my-web-app
  (:use :cl :caveman2))

(in-package :my-web-app)

(defparameter *web* (make-instance '<app>))

(defroute "/" ()
  (render #P"index.html"))

(defroute "/api/users" (&key (page 1))
  (render-json (get-users page)))

(defroute "/api/users/:id" (&key id)
  (render-json (get-user id)))

; Templates (Djula)
; templates/index.html
; <html><body>Hello {{ name }}!</body></html>

(render #P"index.html" :name "Lisper")
```

### Clack (Middleware)
```lisp
(ql:quickload "clack")

; Middleware stack
(defvar *app*
  (clack:builder
    (clack:middleware.session)
    (clack:middleware.static :path "/public/" :root #P"static/")
    (clack:middleware.csrf)
    (lambda (env)
      (declare (ignore env))
      '(200 (:content-type "text/plain") ("Hello Clack!")))))

(clack:clackup *app* :port 5000)
```

---

## Database Access

### Postmodern (PostgreSQL)
```lisp
(ql:quickload "postmodern")

(postmodern:with-connection '("db" "user" "pass" "localhost")
  (postmodern:query "SELECT * FROM users" :plists)
  (postmodern:execute "INSERT INTO users (name) VALUES ($1)" "Alice")
  (postmodern:prepare "get-user" "SELECT * FROM users WHERE id = $1")
  (postmodern:exec-prepared "get-user" 42))

; S-SQL (SQL DSL)
(postmodern:sql (:select '* :from 'users :where (:= 'active true)))
; => "SELECT * FROM users WHERE active = true"
```

### SQLite (CLSQL or SQLite)
```lisp
(ql:quickload "cl-sql")

(cl-sql:connect '("test.db" :database-type :sqlite3))
(cl-sql:execute-command "CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT)")
(cl-sql:execute-command "INSERT INTO users (name) VALUES ('Bob')")
(cl-sql:query "SELECT * FROM users" :flatp t)
; ((1 "Bob"))
```

### Redis (cl-redis)
```lisp
(ql:quickload "cl-redis")

(cl-redis:with-connection ()
  (cl-redis:set "key" "value")
  (cl-redis:get "key")
  (cl-redis:incr "counter")
  (cl-redis:lpush "mylist" "a" "b" "c"))
```

---

## Testing

### FiveAM (Standard Testing)
```lisp
(ql:quickload "fiveam")

(defpackage :my-tests
  (:use :cl :fiveam))

(in-package :my-tests)

(def-suite my-suite)
(in-suite my-suite)

(test arithmetic
  (is (= (+ 1 1) 2))
  (is (= (* 2 3) 6))
  (is-true (evenp 4))
  (signals error (/ 1 0)))

(test floating-point
  (is (= 0.1 (+ 0.05 0.05) 0.001))  ; approximate equality)

(run! 'my-suite)
```

### Prove (Modern, Pretty)
```lisp
(ql:quickload "prove")

(plan 3)

(is (+ 1 1) 2)
(is (* 2 3) 6)
(ok (evenp 4) "4 is even")

(finalize)
```

### Quicklisp CI
```lisp
; .github/workflows/test.yml
; name: Test
; on: [push, pull_request]
; jobs:
;   test:
;     runs-on: ubuntu-latest
;     steps:
;       - uses: actions/checkout@v2
;       - name: Run tests
;         run: |
;           sbcl --script run-tests.lisp
```

---

## JSON and Data Formats

### JSON (Jonathan or JSONS)
```lisp
(ql:quickload "jonathan")

(jonathan:to-json '(:name "Alice" :age 30 :active t))
; "{\"name\":\"Alice\",\"age\":30,\"active\":true}"

(jonathan:parse "{\"name\":\"Bob\",\"age\":25}")
; ((:NAME . "Bob") (:AGE . 25))

; With custom encoder
(jonathan:to-json *my-object* :encoder my-encoder)
```

### YAML (cl-yaml)
```lisp
(ql:quickload "cl-yaml")

(cl-yaml:parse "# name: Alice\nage: 30")
; ((:NAME . "Alice") (:AGE . 30))
```

### MessagePack
```lisp
(ql:quickload "msgpack")

(msgpack:encode #(1 2 3))
(msgpack:decode data)
```

---

## Logging

### Log4CL
```lisp
(ql:quickload "log4cl")

(log4cl:log-info :my-system "Starting up...")
(log4cl:log-debug :my-system "Debug: x = ~A" x)
(log4cl:log-warn :my-system "Warning!")
(log4cl:log-error :my-system "Error: ~A" condition)

; Configure
(log4cl:configure '(:my-system :info))
(log4cl:configure-from-file "log-config.sexp")
```

---

## Configuration

### UCI (Universal Configuration Interface)
```lisp
(ql:quickload "uci")

(uci:define-config my-config
  (:server :port 8080 :host "localhost")
  (:database :url "postgres://..." :pool-size 10))

(uci:load-config my-config "config.ucil")
(uci:get my-config :server :port)
```

---

## Package Management (Quicklisp)

### Creating a System
```
my-lib/
├── my-lib.asd
├── src/
│   ├── package.lisp
│   └── core.lisp
├── test/
│   └── core-test.lisp
└── README.md
```

```lisp
; my-lib.asd
(defsystem "my-lib"
  :version "0.1.0"
  :author "Your Name"
  :license "MIT"
  :depends-on ("alexandria" "str")
  :components ((:module "src"
                :serial t
                :components ((:file "package")
                             (:file "core"))))
  :in-order-to ((test-op (test-op "my-lib/test"))))

(defsystem "my-lib/test"
  :depends-on ("my-lib" "fiveam")
  :components ((:module "test"
                :components ((:file "core-test"))))
  :perform (test-op (o c) (symbol-call :fiveam :run! :my-lib)))
```

### Local Projects
```bash
# Link local project to Quicklisp
ln -s /path/to/my-lib ~/quicklisp/local-projects/

# Or use ql:quickload with :local-projects
(ql:quickload "my-lib" :local-projects t)
```

---

## Editor/IDE Integration

### SLIME (Emacs) - Essential Commands
| Key | Command |
|-----|---------|
| `C-c C-c` | Compile defun |
| `C-c C-k` | Compile file |
| `C-c C-z` | Switch to REPL |
| `C-c C-d d` | Describe symbol |
| `C-c C-d a` | Apropos |
| `C-c C-d f` | Describe function |
| `C-c C-d v` | Describe variable |
| `M-.` | Jump to definition |
| `M-,` | Jump back |
| `C-c M-m` | Macroexpand |
| `C-c C-t` | Toggle trace |

### VS Code (Alive Extension)
- Start REPL: `Ctrl+Alt+L`
- Evaluate: `Ctrl+Enter`
- Inspector: `Ctrl+Shift+I`
- Debugger integration

### Lem (Native Lisp Editor)
```lisp
(ql:quickload "lem")
(lem:lem)
; Modern editor written in Common Lisp
```

---

## Practice Exercises

1. **Build a REST API** with Caveman2 + Postmodern + JSON
2. **Create a CLI tool** with command-line arguments (unix-opts)
3. **Write a background job processor** with lparallel + Redis
4. **Implement a WebSocket server** with hunchentoot + websocket-driver
5. **Deploy a Lisp app** to Docker + Kubernetes

---

## Next Steps & Resources

### Deep Dive Topics
- **Compiler Internals** — SBCL source, compiler transforms
- **Garbage Collection** — Generational GC, tuning
- **Distributed Systems** — Erlang-style actors, rpc
- **GPU Computing** — cl-cuda, opencl
- **Formal Verification** — ACL2, theorem proving

### Essential Libraries
| Category | Libraries |
|----------|-----------|
| Utilities | alexandria, uiop, serapeum |
| Strings | str, cl-ppcre |
| Dates | local-time, chronos |
| Config | uci, envy |
| CLI | unix-opts, clingon |
| Web | hunchentoot, caveman2, clack, lack |
| DB | postmodern, clsql, cl-redis, cl-mongo |
| Test | fiveam, prove, parachute |
| JSON | jonathan, jsonst, shasht |
| Logging | log4cl, cl-log |
| Deploy | asdf, roswell, docker |

### Community
- **Planet Lisp** — Blog aggregator
- **Common Lisp Cookbook** — Practical recipes
- **Awesome CL** — Curated library list
- **LispLang.org** — Getting started
- **#lisp on Libera.Chat** — IRC
- **Reddit** — r/lisp, r/CommonLisp

### Books (Advanced)
- *The Art of the Metaobject Protocol* — Kiczales et al.
- *Paradigms of AI Programming* — Norvig
- *Successful Lisp* — Lamkin
- *Let Over Lambda* — Hoyte (macros)
- *On Lisp* — Graham (macros)

---

## Complete Learning Path Summary

| File | Topic |
|------|-------|
| 00_Overview_and_Installation.md | Setup, dialects, first REPL |
| 01_Basics_and_Syntax.md | S-expressions, data types, evaluation |
| 02_Data_Types_and_Structures.md | Cons, vectors, hash tables, structs, CLOS basics |
| 03_Functions_and_Control_Flow.md | Advanced functions, closures, loops, conditions |
| 04_Macros_and_Metaprogramming.md | Macro writing, backquote, hygiene, code walking |
| 05_CLOS_Advanced.md | MOP, method combinations, metaobjects |
| 06_Advanced_Topics.md | Concurrency, FFI, performance, web, DB, deploy |

---

*Happy Lisping! 🎉*