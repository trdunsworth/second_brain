# Lisp Learning Path: Macros and Metaprogramming

## Why Macros Matter

Macros are Lisp's most distinctive feature — they let you **extend the language itself**. Unlike functions (which operate on values), macros operate on **code** at compile time, transforming syntax before evaluation.

> **Key insight**: In Lisp, code *is* data (lists). Macros are just functions that take code as input and return transformed code as output.

---

## Macro Basics

### defmacro

```lisp
(defmacro when (test &body body)
  `(if ,test
       (progn ,@body)))

;; Usage:
(when (> x 0)
  (format t "Positive~%")
  (do-something))
;; Expands to:
(IF (> X 0)
    (PROGN
      (FORMAT T "Positive~%")
      (DO-SOMETHING)))
```

### Macro Expansion

```lisp
;; See what a macro expands to
(macroexpand-1 '(when (> x 0) (print x)))
;; (IF (> X 0) (PROGN (PRINT X)))

(macroexpand '(when (> x 0) (print x)))
;; Fully expanded (recursively)
```

### quote, backquote, comma, comma-at

```lisp
;; quote - returns literal data
'(a b c)          ; (A B C)

;; backquote (quasiquote) - template with holes
`(a b c)          ; (A B C)

;; comma - unquote: evaluate and splice in
`(a ,(+ 1 2) c)   ; (A 3 C)

;; comma-at - splice a list into the surrounding list
`(a ,@(list 1 2 3) b)  ; (A 1 2 3 B)
```

---

## Backquote Deep Dive

### Building Code Templates

```lisp
(defmacro defun-trace (name args &body body)
  `(defun ,name ,args
     (format t "Entering ~A with args: ~A~%" ',name (list ,@args))
     (let ((result (progn ,@body)))
       (format t "Leaving ~A with result: ~A~%" ',name result)
       result)))
```

### Nested Backquotes

```lisp
;; For generating code that generates code
`(list ,(list 'quote x))   ; (LIST 'X)
```

---

## Macro Writing Patterns

### 1. Control Flow Abstractions

```lisp
;; unless - opposite of when
(defmacro unless (test &body body)
  `(if (not ,test)
       (progn ,@body)))

;; while - loop while condition holds
(defmacro while (test &body body)
  `(loop while ,test do ,@body))

;; until - loop until condition holds
(defmacro until (test &body body)
  `(loop until ,test do ,@body))

;; do-while - execute at least once
(defmacro do-while (test &body body)
  `(loop do ,@body while ,test))
```

### 2. Binding Macros (let variants)

```lisp
;; let* but with destructuring
(defmacro let* ((&rest bindings) &body body)
  (if (null bindings)
      `(progn ,@body)
      `(let (,(car bindings))
         (let* ,(cdr bindings) ,@body))))

;; with-gensyms - generate unique symbols for hygiene
(defmacro with-gensyms (syms &body body)
  `(let ,(mapcar (lambda (s) `(,s (gensym ,(symbol-name s)))) syms)
     ,@body))

;; aif - anaphoric if (exposes test result as 'it')
(defmacro aif (test then &optional else)
  `(let ((it ,test))
     (if it ,then ,else)))
```

### 3. Iteration Macros

```lisp
;; dostring - iterate over string characters
(defmacro dostring ((var string) &body body)
  `(loop for ,var across ,string do ,@body))

;; dohash - iterate over hash table
(defmacro dohash ((key-var value-var hash-table) &body body)
  `(maphash (lambda (,key-var ,value-var) ,@body) ,hash-table))

;; doplist - iterate over property list
(defmacro doplist ((key-var value-var plist) &body body)
  `(loop for (,key-var ,value-var) on ,plist by #'cddr do ,@body))
```

### 4. Definition Macros

```lisp
;; define multiple similar functions
(defmacro define-ops (name &rest ops)
  `(progn
     ,@(loop for (op-name op-form) in ops
             collect `(defun ,(intern (format nil "~A-~A" name op-name)) (x y)
                        ,op-form))))

(define-ops math
  (add (+ x y))
  (sub (- x y))
  (mul (* x y))
  (div (/ x y)))
;; Creates: math-add, math-sub, math-mul, math-div
```

### 5. With- Macros (Resource Management)

```lisp
;; with-open-file is built-in, but pattern:
(defmacro with-database ((var connection-spec) &body body)
  `(let ((,var (connect ,connection-spec)))
     (unwind-protect
         (progn ,@body)
       (disconnect ,var))))

;; Usage:
(with-database (db "postgresql://localhost/mydb")
  (query db "SELECT * FROM users"))
```

---

## Macro Hygiene

### The Problem: Variable Capture

```lisp
;; DANGEROUS - captures 'result' from caller's scope
(defmacro bad-swap (a b)
  `(let ((temp ,a))
     (setf ,a ,b)
     (setf ,b temp)))

(let ((result 42))
  (bad-swap x result))  ; Oops! 'result' in macro shadows the outer 'result'
```

### Solution 1: gensym

```lisp
(defmacro safe-swap (a b)
  (let ((temp (gensym "TEMP-")))
    `(let ((,temp ,a))
       (setf ,a ,b)
       (setf ,b ,temp))))
```

### Solution 2: with-gensyms

```lisp
(defmacro with-gensyms (syms &body body)
  `(let ,(mapcar (lambda (s)
                   `(,s (gensym ,(symbol-name s))))
                 syms)
     ,@body))

(defmacro safe-swap (a b)
  (with-gensyms (temp)
    `(let ((,temp ,a))
       (setf ,a ,b)
       (setf ,b ,temp))))
```

### Solution 3: Package-qualified symbols

```lisp
;; Use unique package prefixes
(defmacro my-swap (a b)
  (let ((temp (intern "TEMP" :keyword)))  ; :TEMP
    `(let ((,temp ,a))
       (setf ,a ,b)
       (setf ,b ,temp))))
```

---

## Advanced Macro Techniques

### 1. Code Walking

```lisp
;; Walk a form and transform it
(defun walk-form (form transformer)
  (cond
    ((atom form) (funcall transformer form))
    (t (funcall transformer
                (cons (walk-form (car form) transformer)
                      (walk-form (cdr form) transformer))))))

;; Example: replace all 'old-fn with 'new-fn
(defmacro replace-fn (old-fn new-fn &body body)
  `(progn
     ,@(mapcar (lambda (form)
                 (walk-form form
                   (lambda (x) (if (eq x old-fn) new-fn x))))
               body)))
```

### 2. Macro Defining Macros

```lisp
;; Define a family of macros
(defmacro define-with-macro (resource acquire release &body body-forms)
  `(defmacro ,(intern (format nil "WITH-~A" (string-upcase resource))) (var &body body)
     `(let ((,var ,',acquire))
        (unwind-protect
            (progn ,@body)
          ,',release))))

(define-with-macro file (open-file name) (close-file var)
  (read-file var)
  (write-file var data))
```

### 3. Compile-time Computation

```lisp
;; Compute at macro-expansion time
(defmacro fast-power (base exp)
  (if (and (integerp exp) (>= exp 0))
      ;; Compute at compile time!
      (expt base exp)
      ;; Fall back to runtime
      `(expt ,base ,exp)))

;; (fast-power 2 10) -> expands to 1024 (constant!)
;; (fast-power 2 x) -> expands to (EXPT 2 X)
```

### 4. Reader Macros (Advanced)

```lisp
;; Define #[...] as vector literal (like CL's #(...))
(set-dispatch-macro-character #\# #\[
  (lambda (stream char1 char2)
    (declare (ignore char1 char2))
    (let ((items (read-delimited-list #\] stream t)))
      `(vector ,@items))))

;; Now #[1 2 3] reads as (vector 1 2 3)
```

---

## Practical Macro Examples

### 1. Pattern Matching Macro

```lisp
(defmacro match (value &rest clauses)
  (let ((var (gensym "MATCH-")))
    `(let ((,var ,value))
       (cond
         ,@(loop for (pattern &rest body) in clauses
                 collect `((match-pattern ,var ',pattern) ,@body))))))

;; Helper for pattern matching
(defun match-pattern (value pattern)
  (cond
    ((eq pattern '_) t)
    ((atom pattern) (eql value pattern))
    ((eq (car pattern) 'quote) (equal value (cadr pattern)))
    (t (and (listp value)
            (match-pattern (car value) (car pattern))
            (match-pattern (cdr value) (cdr pattern))))))

;; Usage:
(match x
  ((a b c) (list a b c))
  ((a b)   (list a b))
  (_        "no match"))
```

### 2. SQL-like Query DSL

```lisp
(defmacro select (columns from &optional where)
  `(loop for row in ,from
         ,@(when where `((when ,where)))
         collect (list ,@columns)))

;; Usage:
(select (name age) users (>= age 18))
;; Expands to loop with when clause
```

### 3. HTML Generation DSL

```lisp
(defmacro html (&body body)
  `(with-output-to-string (*standard-output*)
     (write-html ,@body)))

(defmacro write-html (&rest tags)
  (loop for tag in tags
        collect (if (listp tag)
                    (destructuring-bind (name &rest attrs-content) tag
                      (let ((attrs (loop while (keywordp (car attrs-content))
                                         collect (pop attrs-content)))
                            (content attrs-content))
                        `(format t "<~A~{ ~A=\"~A\"~}>~{~A~}</~A>"
                                 ',name
                                 ,@(mapcan (lambda (a) (list (string-downcase (symbol-name (car a))) (cdr a))) attrs)
                                 ,@(mapcar (lambda (c) `(write-html ,c)) content)
                                 ',name)))
                    `(format t "~A" ,tag))))

;; Usage:
(html
  (:div :class "container"
    (:h1 "Title")
    (:p "Hello, " (:strong "world") "!")))
```

### 4. Memoization Macro

```lisp
(defmacro defmemo (name args &body body)
  (let ((cache (gensym "CACHE-")))
    `(let ((,cache (make-hash-table :test 'equal)))
       (defun ,name ,args
         (or (gethash (list ,@args) ,cache)
             (setf (gethash (list ,@args) ,cache)
                   (progn ,@body)))))))

;; Usage:
(defmemo fib (n)
  (if (< n 2) n
      (+ (fib (- n 1)) (fib (- n 2)))))
```

---

## Macro Debugging

### 1. macroexpand / macroexpand-1

```lisp
(macroexpand-1 '(when (> x 0) (print x)))
(macroexpand '(when (> x 0) (print x)))
```

### 2. macroexpand-all (from alexandria)

```lisp
(alexandria:macroexpand-all '(when (> x 0) (print x)))
```

### 3. Trace Macro Expansion

```lisp
;; In SLIME: C-c M-m on a macro call shows expansion
;; Or use:
(trace macroexpand-1)
```

### 4. Print Expansion at Compile Time

```lisp
(defmacro debug-macro (name &body body)
  `(eval-when (:compile-toplevel :load-toplevel :execute)
     (format t "~&Expanding ~A: ~S~%" ',name '(progn ,@body))
     (progn ,@body)))
```

---

## When NOT to Use Macros

| Use Function When | Use Macro When |
|-------------------|----------------|
| Operating on runtime values | Need to control evaluation |
| Simple abstraction | New syntactic constructs |
| Higher-order functions work | Need compile-time computation |
| Clear, testable units | Binding/control flow patterns |

**Rule of thumb**: "Functions first, macros last." Most things people think need macros can be done with functions, `funcall`, `apply`, and higher-order functions.

---

## Practice Exercises

1. **Define `cond-let`**: like `cond` but each clause can have bindings
   ```lisp
   (cond-let
     ((x (find-user id)) (process x))
     ((y (find-admin id)) (process y)))
   ```

2. **Create `with-retry`**: retry a form N times with exponential backoff
   ```lisp
   (with-retry (3 :delay 1 :backoff 2)
     (unreliable-network-call))
   ```

3. **Build `defstruct-reader`**: generates a `read-<type>` function from a defstruct
   ```lisp
   (defstruct-reader person (stream) ...)
   ```

4. **Implement `case-on`**: `case` that evaluates the key form once
   ```lisp
   (case-on (expensive-computation)
     (1 "one")
     (2 "two"))
   ```

5. **Write `do-let`**: like `do` but with `let`-style bindings
   ```lisp
   (do-let ((x 0 (1+ x))
            (y 10))
       ((> x 10) y)
     (print (+ x y)))
   ```

---

## Next Steps

Macros are the gateway to **language-oriented programming**. From here:

- **[05_CLOS_Advanced.md](./05_CLOS_Advanced.md)** — MOP, method combinations, metaobjects (covers DSL patterns via protocols)
- **[06_Advanced_Topics.md](./06_Advanced_Topics.md)** — Concurrency, FFI, performance, web, DB, deploy
- **DSL Construction** — See `05_CLOS_Advanced.md` §3 (Protocol-Based Design, Mixins, Visitor Pattern)
- **Performance/Compiler** — See `06_Advanced_Topics.md` §2 (FFI) + §3 (Performance Tuning) + §4 (Delivery)

---

## Resources

- [On Lisp](https://www.paulgraham.com/onlisp.html) — Paul Graham (chapters on macros)
- [Let Over Lambda](https://letoverlambda.com/) — Doug Hoyte (advanced macros)
- [Practical Common Lisp](https://gigamonkeys.com/book/) — Ch. 8, 9, 24
- [Common Lisp HyperSpec](http://www.lispworks.com/documentation/HyperSpec/Front/) — Macro section
- [Macro writing style guide](https://lisp-lang.org/style-guide/#macros)