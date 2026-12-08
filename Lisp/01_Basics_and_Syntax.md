# Lisp Learning Path: Basics and Syntax

## S-Expressions: The Heart of Lisp

Everything in Lisp is an **S-expression** (Symbolic Expression), which is either:
- An **atom**: numbers, symbols, strings
- A **cons cell**: a pair of S-expressions `(a . b)`
- A **list**: a chain of cons cells ending in `NIL`

```lisp
; Atoms
42              ; integer
3.14            ; float
"hello"         ; string
foo             ; symbol
:keyword        ; keyword symbol

; Lists (cons cells)
(1 2 3)         ; list of three integers
(+ 1 2)         ; list: symbol +, integer 1, integer 2
(a (b c) d)     ; nested lists
()              ; empty list = NIL
```

### The Golden Rule: Code = Data

```lisp
; This is both code AND data
(+ 1 2)

; As data, it's a list of three elements:
; 1. The symbol +
; 2. The integer 1
; 3. The integer 2

; As code, it means "apply + to 1 and 2"
```

---

## Basic Syntax Rules

### 1. Prefix Notation
Operator comes **first**, then arguments:
```lisp
(+ 1 2 3)       ; 6
(* 2 3 4)       ; 24
(/ 10 2)        ; 5
(- 10 3 2)      ; 5 (10 - 3 - 2)
```

### 2. Parentheses Are Mandatory
```lisp
; WRONG
+ 1 2

; CORRECT
(+ 1 2)
```

### 3. Whitespace Is Flexible
```lisp
(+ 1 2)
(+ 
  1 
  2)
(+ 1
   2)
```
All equivalent. Style guide: **2-space indentation**, keep related things on same line when short.

### 4. Comments
```lisp
; Single line comment (semicolon)
;; Two semicolons for section comments
;;; Three for file-level comments

#| 
  Block comment
  (can span multiple lines)
|#
```

---

## Basic Data Types

### Numbers
```lisp
; Integers (arbitrary precision)
42
-17
#b101010      ; binary
#o52          ; octal
#x2A          ; hexadecimal

; Ratios (exact fractions)
1/3
22/7

; Floats
3.14
1.0e-5
1.0d0         ; double-float
1.0l0         ; long-float

; Complex
#C(3 4)       ; 3 + 4i
```

### Characters
```lisp
#\a           ; lowercase a
#\A           ; uppercase A
#\Space       ; space character
#\Newline     ; newline
#\Tab         ; tab
```

### Strings
```lisp
"hello world"
"line 1\nline 2"     ; escape sequences work
"She said \"hi\""    ; escaped quotes

; String operations
(length "hello")     ; 5
(char "hello" 0)     ; #\h
(subseq "hello" 1 4) ; "ell"
```

### Symbols
```lisp
foo                    ; symbol named FOO (case-insensitive by default)
|case sensitive|       ; vertical bars preserve case
:keyword               ; keyword symbol (self-evaluating)
'foo                   ; quoted symbol (same as (quote foo))
```

### Booleans
```lisp
T          ; true (also :true)
NIL        ; false AND empty list (also ())
; In conditionals: anything non-NIL is true
```

---

## Evaluation Model

### The REPL Loop: **R**ead → **E**val → **P**rint → **L**oop

```lisp
* (+ 1 2)
; READ: parses "(+ 1 2)" into a list structure
; EVAL: evaluates the list as a function call
; PRINT: prints "3"
; LOOP: waits for next input
3
```

### Quote: Prevent Evaluation
```lisp
* '(+ 1 2)
(+ 1 2)           ; returns the LIST, doesn't evaluate

* 'foo
FOO               ; returns the SYMBOL foo

* ''foo
(QUOTE FOO)       ; quote of quote
```

### Quasiquote and Unquote (Backquote)
```lisp
* `(a b c)
(A B C)

* `(a ,(+ 1 2) c)
(A 3 C)           ; , evaluates the expression

* `(a ,@(list 1 2 3) b)
(A 1 2 3 B)       ; ,@ splices the list
```

---

## Variables and Binding

### Global Variables (Dynamic Scope)
```lisp
(defparameter *global-var* 42
  "A global variable with documentation")
; *EARMUFFS* convention for special variables

(defvar *config* nil
  "Only sets if unbound")

(setf *global-var* 100)  ; Change value
```

### Local Variables (Lexical Scope)
```lisp
(let ((x 10)
      (y 20)
      (z (+ x y)))   ; Can reference earlier bindings
  (+ x y z))
; Returns 60

(let* ((x 10)
       (y (+ x 5)))  ; let* allows sequential binding
  (+ x y))
; Returns 25
```

### Constants
```lisp
(defconstant +pi+ 3.141592653589793
  "Pi approximation")
; +PLUS-SIGNS+ convention
```

---

## Basic Functions

### Defining Functions
```lisp
(defun square (x)
  "Return the square of X."
  (* x x))

(defun greet (name &optional (greeting "Hello"))
  "Greet NAME with GREETING."
  (format t "~A, ~A!~%" greeting name))

(defun sum (&rest numbers)
  "Sum any number of arguments."
  (reduce #'+ numbers :initial-value 0))

(defun make-person (&key name (age 0) (city "Unknown"))
  "Keyword arguments with defaults."
  (list :name name :age age :city city))
```

### Calling Functions
```lisp
(square 5)                    ; 25
(greet "Alice")               ; "Hello, Alice!"
(greet "Bob" "Hi")            ; "Hi, Bob!"
(sum 1 2 3 4 5)               ; 15
(make-person :name "Carol" :age 30)
; (:NAME "Carol" :AGE 30 :CITY "Unknown")
```

### Lambda (Anonymous Functions)
```lisp
(lambda (x) (* x x))          ; function that squares

(funcall (lambda (x) (* x x)) 5)  ; 25
(apply #'+ '(1 2 3))              ; 6

; Higher-order functions
(mapcar (lambda (x) (* x 2)) '(1 2 3))  ; (2 4 6)
(remove-if (lambda (x) (evenp x)) '(1 2 3 4 5))  ; (1 3 5)
```

---

## Control Flow

### Conditionals
```lisp
; IF: (if test then [else])
(if (> x 0)
    "positive"
    "non-positive")

; WHEN: (when test &body body) - only executes if true
(when (> x 0)
  (format t "Positive~%")
  (do-something))

; UNLESS: (unless test &body body) - only executes if false
(unless (null list)
  (process list))

; COND: multiple branches
(cond
  ((> x 0) "positive")
  ((< x 0) "negative")
  (t "zero"))

; CASE: dispatch on value
(case fruit
  ((apple pear) "pome")
  ((banana) "berry")
  (otherwise "unknown"))
```

### Loops

#### DO Loop (Classic)
```lisp
(do ((i 0 (1+ i))
     (sum 0 (+ sum i)))
    ((> i 10) sum)  ; exit condition and return value
  (format t "i=~A, sum=~A~%" i sum))
```

#### DOTIMES / DOLIST (Simple Iteration)
```lisp
(dotimes (i 5)
  (format t "~A " i))
; 0 1 2 3 4

(dolist (item '(a b c))
  (format t "~A " item))
; A B C
```

#### LOOP Macro (Powerful, DSL-like)
```lisp
; Simple iteration
(loop for i from 1 to 10
      sum i)                    ; 55

; With conditionals
(loop for x in '(1 2 3 4 5 6 7 8 9 10)
      when (evenp x)
      collect x)                ; (2 4 6 8 10)

; Multiple clauses
(loop for i from 1 to 10
      for j = (* i 2)
      collect (list i j))
; ((1 2) (2 4) (3 6) ... (10 20))

; Iterating hash tables, packages, etc.
(loop for key being the hash-keys of *my-hash*
      using (hash-value value)
      collect (list key value))
```

### Block and Return
```lisp
(block outer
  (loop for i from 1 to 10
        do (when (= i 5)
             (return-from outer i))))
; Returns 5 immediately
```

---

## Basic I/O

### Printing
```lisp
(format t "Hello, ~A!~%" "world")   ; t = *standard-output*
(princ "No formatting")             ; human-readable
(prin1 "With escaping")             ; readable by READ
(print "With newline")              ; prin1 + newline
```

### Reading
```lisp
(read)              ; reads one S-expression from *standard-input*
(read-line)         ; reads a line as string
(read-char)         ; reads single character
```

### File I/O
```lisp
(with-open-file (stream "file.txt" :direction :output)
  (format stream "Hello, file!"))

(with-open-file (stream "file.txt" :direction :input)
  (read-line stream))
```

---

## Predicates (Functions Returning T/NIL)

```lisp
; Type predicates
(typep 42 'integer)       ; T
(integerp 42)             ; T
(floatp 3.14)             ; T
(stringp "hi")            ; T
(symbolp 'foo)            ; T
(keywordp :foo)           ; T
(listp '(1 2))            ; T
(consp '(1 2))            ; T
(atom 'foo)               ; T
(null nil)                ; T

; Equality
(eq 'a 'a)                ; T (same object)
(eql 1 1)                 ; T (same number/char)
(eql 1 1.0)               ; NIL (different types)
(equal '(1 2) '(1 2))     ; T (structural equality)
(equalp "FOO" "foo")      ; T (case-insensitive)

; Logic
(not nil)                 ; T
(and (> x 0) (< x 10))    ; short-circuit
(or (null x) (zerop x))   ; short-circuit
```

---

## Practice Exercises

1. **Define a function** `factorial` (recursive and iterative)
2. **Write a function** `fibonacci` that returns the nth Fibonacci number
3. **Create** `my-length` that computes list length without using `length`
4. **Implement** `my-reverse` to reverse a list
5. **Write** a function that takes a list and returns only the even numbers

```lisp
; Solutions (try first!)

(defun factorial-rec (n)
  (if (<= n 1) 1 (* n (factorial-rec (1- n)))))

(defun factorial-iter (n)
  (loop for i from 1 to n
        for result = 1 then (* result i)
        finally (return result)))

(defun fibonacci (n)
  (labels ((fib (a b count)
             (if (zerop count)
                 a
                 (fib b (+ a b) (1- count)))))
    (fib 0 1 n)))

(defun my-length (list)
  (loop for _ in list count t))

(defun my-reverse (list)
  (loop for x in list
        collect x into result
        finally (return (nreverse result))))

(defun evens-only (list)
  (remove-if-not #'evenp list))
```

---

## Next: [02_Data_Types_and_Structures.md](./02_Data_Types_and_Structures.md)

Covers: Cons cells, lists, arrays, vectors, hash tables, structures, classes, and more.