# Lisp Learning Path: Functions and Control Flow

## Advanced Function Features

### Multiple Return Values
```lisp
(defun divide (numerator denominator)
  (values (floor numerator denominator)  ; quotient
          (mod numerator denominator)))  ; remainder

(multiple-value-bind (quot rem) (divide 10 3)
  (list quot rem))
; (3 1)

; Other ways to handle multiple values
(values 1 2 3)                    ; returns three values
(nth-value 1 (values 1 2 3))      ; 2 (0-indexed)
(multiple-value-list (values 1 2)) ; (1 2)
(values-list '(1 2 3))            ; returns 1, 2, 3 as separate values
```

### Function Return Types
```lisp
(deftype positive-integer () `(integer 1 *))

(defun safe-sqrt (x)
  (declare (type positive-integer x)
           (values single-float &optional))
  (sqrt x))
```

---

### Lambda Lists (Parameter Specifications)

```lisp
; Full lambda list syntax:
(required-vars
 &optional [optional-vars]
 &rest rest-var
 &key key-vars
 &aux aux-vars
 &allow-other-keys
 &whole whole-var
 &environment env-var)
```

#### Required Parameters
```lisp
(defun add (x y) (+ x y))
```

#### Optional Parameters
```lisp
(defun greet (name &optional (greeting "Hello") (punctuation "!"))
  (format t "~A, ~A~A~%" greeting name punctuation))

(greet "Alice")              ; "Hello, Alice!"
(greet "Bob" "Hi")           ; "Hi, Bob!"
(greet "Carol" "Hey" "??")   ; "Hey, Carol??"
```

#### Rest Parameters
```lisp
(defun sum (&rest numbers)
  (reduce #'+ numbers :initial-value 0))

(sum 1 2 3 4)  ; 10
(sum)          ; 0
```

#### Keyword Parameters
```lisp
(defun make-window (&key (width 800) (height 600) (title "Window") fullscreen)
  (list :width width :height height :title title :fullscreen fullscreen))

(make-window :width 1024 :fullscreen t)
; (:WIDTH 1024 :HEIGHT 600 :TITLE "Window" :FULLSCREEN T)

; Different keyword/parameter names
(defun foo (&key ((:input in)) ((:output out) "default"))
  (list in out))

(foo :input "data")  ; ("data" "default")
```

#### Auxiliary Variables (&aux)
```lisp
(defun process (data &aux (len (length data)) (result (make-array len)))
  (dotimes (i len)
    (setf (aref result i) (transform (aref data i))))
  result)
```

#### Whole Parameter
```lisp
(defmacro debug-print (&whole form &rest args)
  (format t "DEBUG: ~S~%" form)
  `(format t ,@args))
```

---

## Closures and Lexical Scope

### Creating Closures
```lisp
(defun make-counter ()
  (let ((count 0))
    (lambda ()
      (incf count))))

(setf c1 (make-counter))
(setf c2 (make-counter))

(funcall c1)  ; 1
(funcall c1)  ; 2
(funcall c2)  ; 1 (independent!)
```

### Closure Use Cases

#### Function Factories
```lisp
(defun make-adder (n)
  (lambda (x) (+ x n)))

(setf add5 (make-adder 5))
(add5 10)  ; 15
```

#### Private State
```lisp
(defun make-accumulator ()
  (let ((sum 0))
    (lambda (x)
      (incf sum x))))

(defun make-account (initial-balance)
  (let ((balance initial-balance))
    (lambda (message &optional amount)
      (ecase message
        (:deposit (incf balance amount))
        (:withdraw (decf balance amount))
        (:balance balance)))))

(setf acc (make-account 100))
(funcall acc :deposit 50)
(funcall acc :balance)  ; 150
```

#### Memoization
```lisp
(defun memoize (fn)
  (let ((cache (make-hash-table :test 'equal)))
    (lambda (&rest args)
      (or (gethash args cache)
          (setf (gethash args cache) (apply fn args))))))

(setf memo-fib (memoize (lambda (n)
                          (if (< n 2) n
                              (+ (funcall memo-fib (- n 1))
                                 (funcall memo-fib (- n 2)))))))
```

---

## Higher-Order Functions

### Function Designators
```lisp
; A function designator can be:
; - a symbol (function name)
; - a function object
; - a lambda expression

(funcall #'+ 1 2)           ; function object
(funcall '+ 1 2)            ; symbol
(funcall (lambda (x) (* x x)) 5)  ; lambda

; #' is shorthand for (function ...)
#'+        ; (function +)
#'my-fun   ; (function my-fun)
```

### Standard Higher-Order Functions

```lisp
; MAPCAR - map over lists
(mapcar #'1+ '(1 2 3))           ; (2 3 4)
(mapcar #'+ '(1 2 3) '(10 20 30)) ; (11 22 33)

; MAP - map over sequences (specify result type)
(map 'list #'1+ #(1 2 3))        ; (2 3 4)
(map 'vector #'1+ '(1 2 3))      ; #(2 3 4)
(map 'string #'char-upcase "abc") ; "ABC"

; REDUCE - fold
(reduce #'+ '(1 2 3 4))          ; 10
(reduce #'+ '(1 2 3 4) :initial-value 100) ; 110
(reduce #'- '(1 2 3) :from-end t) ; 1 - (2 - 3) = 2

; REMOVE-IF, REMOVE-IF-NOT
(remove-if-not #'evenp '(1 2 3 4 5 6))  ; (2 4 6)
(remove-if #'oddp '(1 2 3 4 5 6))       ; (2 4 6)

; FIND, POSITION, COUNT
(find 3 '(1 2 3 4))                  ; 3
(position 3 '(1 2 3 4))              ; 2
(count 1 '(1 2 1 3 1))               ; 3

; SUBSTITUTE, NSUBSTITUTE
(substitute 9 1 '(1 2 1 3))          ; (9 2 9 3)
(nsubstitute 9 1 '(1 2 1 3))         ; destructive version

; SORT, STABLE-SORT
(sort '(3 1 4 1 5) #'<)              ; (1 1 3 4 5)
(stable-sort vector #'>)             ; stable sort

; EVERY, SOME, NOTEVERY, NOTANY
(every #'evenp '(2 4 6))             ; T
(some #'oddp '(2 4 6))               ; NIL
(notany #'oddp '(2 4 6))             ; T
```

---

## Advanced Control Flow

### Iteration with LOOP (Deep Dive)

```lisp
; Basic iteration
(loop for i from 1 to 10
      collect i)                    ; (1 2 3 4 5 6 7 8 9 10)

(loop for i from 1 to 10 by 2
      collect i)                    ; (1 3 5 7 9)

(loop for i downfrom 10 to 1
      collect i)                    ; (10 9 8 7 6 5 4 3 2 1)

; Iterating over sequences
(loop for x in '(a b c)
      collect x)                    ; (A B C)

(loop for x across "hello"
      collect x)                    ; (#\h #\e #\l #\l #\o)

(loop for x being the elements of vector
      collect x)

; Multiple iteration variables
(loop for i from 1 to 5
      for j = (* i 2)
      collect (list i j))
; ((1 2) (2 4) (3 6) (4 8) (5 10))

; Destructuring in loop
(loop for (k v) in '((a 1) (b 2) (c 3))
      collect (list k v))
; ((A 1) (B 2) (C 3))

; Conditional execution
(loop for x in '(1 2 3 4 5 6 7 8 9 10)
      when (evenp x)
      collect x)                    ; (2 4 6 8 10)

(loop for x in '(1 2 3 4 5)
      if (evenp x)
      collect x into evens
      else
      collect x into odds
      finally (return (values evens odds)))
; (2 4), (1 3 5)

; Accumulation
(loop for i from 1 to 10
      sum i)                         ; 55

(loop for i from 1 to 10
      maximize i)                    ; 10

(loop for i from 1 to 10
      minimize i)                    ; 1

(loop for x in '(a b c d e)
      for i from 0
      collect (cons i x))            ; ((0 . A) (1 . B) ...)

; Early termination
(loop for i from 1
      when (> i 5)
      return i)                      ; 6

; Loop with hash tables
(loop for key being the hash-keys of *ht*
      using (hash-value value)
      collect (list key value))

; Loop with packages
(loop for sym being the external-symbols of :cl
      collect sym)

; Nested loops
(loop for i from 1 to 3
      append (loop for j from 1 to 3
                   collect (list i j)))
; ((1 1) (1 2) (1 3) (2 1) ... (3 3))
```

### DO and DO* (Classic Iteration)

```lisp
; DO: parallel binding
(do ((i 0 (1+ i))
     (j 10 (1- j)))
    ((>= i j) (list i j))
  (format t "i=~A, j=~A~%" i j))

; DO*: sequential binding
(do* ((x 1 (1+ x))
      (y (* x 2)))  ; y sees new x
    ((> x 5) y))

; Named DO for early exit
(do ((i 0 (1+ i)))
    ((> i 10) 'done)
  (when (= i 5)
    (return 'found-five)))
```

---

## Error Handling and Conditions

### Condition System Overview

Common Lisp has a **condition system** (not just exceptions):
- **Conditions** = objects representing situations
- **Handlers** = code that can handle conditions
- **Restarts** = recovery strategies

### Signaling Conditions
```lisp
; Error (enters debugger if unhandled)
(error "Something went wrong: ~A" reason)

; Warning (muffled by default)
(warn "Deprecated function called")

; Custom conditions
(define-condition my-error (error)
  ((message :initarg :message :reader message)
   (code :initarg :code :reader code)))

(error 'my-error :message "Failed" :code 42)
```

### Handling Conditions

```lisp
; handler-case: catch and handle (like try/catch)
(handler-case
    (risky-operation)
  (my-error (c)
    (format t "Caught: ~A~%" (message c))
    :recovered)
  (error (c)
    (format t "Other error: ~A~%" c)
    nil))

; handler-bind: dynamic handlers (can invoke restarts)
(handler-bind ((warning #'muffle-warning))
  (code-that-warns))

; ignore-errors: returns (values nil condition) on error
(ignore-errors
  (risky-operation))
; Returns result or (nil condition-object)

; ignore-warnings: suppresses warnings
(ignore-warnings
  (deprecated-function))
```

### Restarts (Recovery Protocols)

```lisp
(defun read-config (path)
  (restart-case
      (with-open-file (stream path)
        (read stream))
    (use-defaults ()
      :report "Use default configuration"
      (default-config))
    (retry-path (new-path)
      :report "Enter new path"
      :interactive (lambda ()
                     (format t "New path: ")
                     (list (read-line)))
      (read-config new-path))))

; Using restarts
(handler-bind ((file-error
                (lambda (c)
                  (invoke-restart 'use-defaults))))
  (read-config "missing.txt"))
```

### Defining Restarts
```lisp
(defun parse-number (string)
  (restart-case
      (parse-integer string)
    (use-value (value)
      :report "Supply a value"
      value)
    (reparse (new-string)
      :report "Enter new string"
      :interactive (lambda ()
                     (format t "New string: ")
                     (list (read-line)))
      (parse-number new-string))))
```

---

## Unwind Protection (Cleanup)

```lisp
(unwind-protect
    (progn
      (acquire-resource)
      (do-work))
  (release-resource))  ; Always runs

; With multiple cleanup forms
(unwind-protect
    (body)
  (cleanup-1)
  (cleanup-2))

; Standard pattern: with- macros
(defmacro with-resource ((var) &body body)
  `(let ((,var (acquire-resource)))
     (unwind-protect
         (progn ,@body)
       (release-resource ,var))))

(with-resource (conn)
  (use-connection conn))
```

---

## Non-Local Exits

```lisp
; block/return-from
(block outer
  (loop for i from 1
        do (when (> i 5)
             (return-from outer i))))
; Returns 6

; catch/throw
(catch 'done
  (loop for i from 1
        do (when (= i 5)
             (throw 'done i))))
; Returns 5

; tagbody/go (low-level, for implementing control structures)
(tagbody
  start
  (format t "At start~%")
  (go middle)
  middle
  (format t "At middle~%")
  (go end)
  end
  (format t "At end~%"))
```

---

## Function Composition and Currying

### Composition
```lisp
(defun compose (&rest fns)
  (lambda (&rest args)
    (reduce (lambda (acc fn) (funcall fn acc))
            fns
            :initial-value (apply (car (last fns)) args)
            :from-end t)))

(setf add1-mul2 (compose (lambda (x) (* x 2)) #'1+))
(funcall add1-mul2 5)  ; (5+1)*2 = 12
```

### Currying
```lisp
(defun curry (fn &rest args)
  (lambda (&rest more-args)
    (apply fn (append args more-args))))

(setf add5 (curry #'+ 5))
(add5 10)  ; 15
```

---

## Practice Exercises

1. **Implement `compose`** that composes functions right-to-left
2. **Write a `retry` macro** that retries an operation N times with delay
3. **Create a `with-logging` macro** that logs entry/exit of functions
4. **Build a simple promise/future** implementation using closures
5. **Write a `pipeline` macro** that threads value through functions

```lisp
; Example solutions

(defmacro retry (times delay &body body)
  `(loop repeat ,times
         for result = (handler-case (progn ,@body)
                        (error (c) (declare (ignore c)) :retry))
         unless (eq result :retry) return result
         do (sleep ,delay)
         finally (error "Failed after ~A retries" ,times)))

(defmacro pipeline (value &rest forms)
  (reduce (lambda (acc form)
            (if (listp form)
                `(,(car form) ,acc ,@(cdr form))
                `(,form ,acc)))
          forms
          :initial-value value))
```

---

## Next: [04_Macros_and_Metaprogramming.md](./04_Macros_and_Metaprogramming.md)

Covers: Macro basics, backquote, hygiene, macro writing patterns, code walking, and advanced metaprogramming.