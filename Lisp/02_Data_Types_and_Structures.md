# Lisp Learning Path: Data Types and Structures

## Cons Cells and Lists

### The Cons Cell
```lisp
(cons 'a 'b)        ; (A . B) - a dotted pair
(cons 'a nil)       ; (A) - a list of one element
(cons 'a (cons 'b nil))  ; (A B) - a proper list
```

### List Construction
```lisp
(list 1 2 3)        ; (1 2 3)
(list* 1 2 3)       ; (1 2 . 3) - last arg becomes cdr
(append '(1 2) '(3 4))  ; (1 2 3 4) - concatenates lists
```

### List Accessors
```lisp
(car '(a b c))      ; A - first element
(cdr '(a b c))      ; (B C) - rest of list
(first '(a b c))    ; A
(second '(a b c))   ; B
(third '(a b c))    ; C
(rest '(a b c))     ; (B C)
(nth 2 '(a b c))    ; C (0-indexed)
(last '(a b c))     ; (C) - last cons cell
```

### List Predicates
```lisp
(listp '(1 2))      ; T
(listp 'foo)        ; NIL
(null '())          ; T
(endp '())          ; T
(consp '(1))        ; T
```

### List Modification (Destructive!)
```lisp
(setf *my-list* '(1 2 3))
(nconc *my-list* '(4 5))     ; destructive append - MODIFIES *my-list*
(rplaca *my-list* 99)        ; replace car
(rplacd *my-list* '(9 8))    ; replace cdr

; Safer: use functional style
(append *my-list* '(4 5))    ; returns new list
```

---

## Vectors and Arrays

### Vectors (1-D Arrays)
```lisp
#(1 2 3 4)              ; simple vector
(vector 1 2 3 4)        ; same
(make-array 5)          ; #(NIL NIL NIL NIL NIL)
(make-array 5 :initial-element 0)  ; #(0 0 0 0 0)
(make-array 5 :fill-pointer 0)     ; extensible vector
```

### Vector Operations
```lisp
(length #(a b c))       ; 3
(aref #(a b c) 1)       ; B (0-indexed)
(setf (aref vec 0) 'x)  ; mutable

(svref #(1 2 3) 1)      ; simple-vector specific (faster)
(vector-push 'x *extensible-vec*)  ; add to fill-pointer vector
(vector-pop *extensible-vec*)      ; remove last
```

### Multi-Dimensional Arrays
```lisp
(make-array '(3 4))                    ; 3x4 matrix
(make-array '(2 3 4) :initial-element 0)

(aref matrix 1 2)                      ; row 1, col 2
(row-major-aref matrix 5)              ; linear index

; Array properties
(array-rank array)                     ; number of dimensions
(array-dimensions array)               ; list of dimensions
(array-total-size array)               ; total elements
```

### Specialized Arrays (Performance)
```lisp
(make-array 1000 :element-type '(signed-byte 32))  ; int32 array
(make-array 1000 :element-type 'double-float)      ; double-float array
(make-array 1000 :element-type 'bit)               ; bit vector
(make-array 1000 :element-type 'character)         ; string (specialized vector)
```

---

## Strings (Specialized Vectors)

```lisp
"hello"                    ; simple string
(make-string 10 :initial-element #\x)  ; "xxxxxxxxxx"
(format nil "~A ~D" "score" 100)       ; "score 100"

; String operations
(length "hello")           ; 5
(char "hello" 1)           ; #\e
(schar "hello" 1)          ; #\e (simple string only)
(subseq "hello" 1 4)       ; "ell"

(string= "foo" "FOO")      ; NIL (case-sensitive)
(string-equal "foo" "FOO") ; T (case-insensitive)

; String building
(with-output-to-string (stream)
  (format stream "Building ")
  (format stream "strings ")
  (format stream "efficiently"))
; "Building strings efficiently"
```

---

## Hash Tables

### Creation
```lisp
(make-hash-table)                    ; default: eql test
(make-hash-table :test 'equal)       ; for string/keys
(make-hash-table :test 'eq)          ; for symbols/objects
(make-hash-table :test 'equalp)      ; case-insensitive strings
(make-hash-table :size 1000 :rehash-size 1.5 :rehash-threshold 0.7)
```

### Basic Operations
```lisp
(setf *ht* (make-hash-table :test 'equal))

(gethash "key" *ht*)                 ; NIL, NIL (not found)
(setf (gethash "key" *ht*) "value")  ; set value
(gethash "key" *ht*)                 ; "value", T (found)

(gethash "missing" *ht* "default")   ; "default", NIL
(remhash "key" *ht*)                 ; remove entry
(clrhash *ht*)                       ; clear all
```

### Iteration
```lisp
(maphash (lambda (k v) (format t "~A -> ~A~%" k v)) *ht*)

(loop for k being the hash-keys of *ht*
      using (hash-value v)
      collect (list k v))

(loop for (k v) in (alexandria:hash-table-alist *ht*)
      collect (list k v))
```

---

## Structures (defstruct)

### Definition
```lisp
(defstruct person
  name
  (age 0 :type integer)
  (email "" :type string)
  (address nil :type (or null string)))

; Creates:
; - make-person constructor
; - person-p predicate
; - person-name, person-age, person-email, person-address accessors
; - copy-person copier
```

### Usage
```lisp
(setf p (make-person :name "Alice" :age 30 :email "alice@example.com"))
(person-name p)          ; "Alice"
(person-age p)           ; 30

(setf (person-age p) 31) ; mutable by default
(copy-person p)          ; shallow copy

; :conc-name defaults to structure-name-
; :print-object for custom printing
; :include for inheritance
```

### Advanced Structure Options
```lisp
(defstruct (point (:constructor make-point (x y))
                  (:conc-name p-)
                  (:print-object print-point))
  x y)

(defun print-point (p stream)
  (format stream "#<POINT ~A,~A>" (p-x p) (p-y p)))

(make-point 3 4)  ; #<POINT 3,4>
```

---

## Classes and CLOS (Common Lisp Object System)

### Basic Class Definition
```lisp
(defclass person ()
  ((name :initarg :name :accessor name :type string)
   (age :initarg :age :accessor age :initform 0 :type integer)
   (email :initarg :email :accessor email :initform "" :type string)))
```

### Creating Instances
```lisp
(make-instance 'person :name "Bob" :age 25 :email "bob@example.com")
```

### Inheritance
```lisp
(defclass employee (person)
  ((employee-id :initarg :employee-id :accessor employee-id :type integer)
   (department :initarg :department :accessor department :type string)))

(defclass manager (employee)
  ((reports :initarg :reports :accessor reports :initform '())))
```

### Slot Options
```lisp
(defclass example ()
  ((required-slot :initarg :required-slot :reader required-slot)  ; no writer
   (initform-slot :initform "default" :accessor initform-slot)
   (allocation-slot :allocation :class :accessor allocation-slot) ; shared
   (typed-slot :type integer :accessor typed-slot)
   (documented-slot :documentation "This slot does X" :accessor documented-slot)))
```

---

## Generic Functions and Methods

### Defining Generic Functions
```lisp
(defgeneric greet (object)
  (:documentation "Greet an object"))

(defgeneric area (shape)
  (:documentation "Calculate area of shape"))
```

### Defining Methods
```lisp
(defmethod greet ((p person))
  (format t "Hello, ~A!~%" (name p)))

(defmethod greet ((e employee))
  (format t "Hello, ~A (Employee #~D)!~%" (name e) (employee-id e)))

(defmethod greet :around ((p person))
  (format t "[Greeting] ")
  (call-next-method))  ; calls the primary method

(defmethod greet :before ((m manager))
  (format t "Manager alert! "))

(defmethod greet :after ((m manager))
  (format t " Have a good day!~%"))
```

### Method Combination
```lisp
; Standard: :around -> :before -> primary -> :after

; Custom: progn (all methods run, last value returned)
(defgeneric compute-bonus (employee)
  (:method-combination progn))

(defmethod compute-bonus progn ((e employee))
  (* (salary e) 0.05))

(defmethod compute-bonus progn ((m manager))
  (* (salary m) 0.10))
; Both run, values combined with progn
```

---

## Specialized Data Structures

### Property Lists (Plists)
```lisp
(:name "Alice" :age 30 :city "NYC")

(getf plist :name)        ; "Alice"
(setf (getf plist :age) 31)
(remf plist :city)
```

### Association Lists (Alists)
```lisp
((:name . "Alice") (:age . 30) (:city . "NYC"))

(assoc :name alist)       ; (:NAME . "Alice")
(cdr (assoc :name alist)) ; "Alice"
(rassoc "Alice" alist)    ; reverse lookup
(pairlis keys values)     ; create alist
```

### Bit Vectors
```lisp
#*101010                 ; bit vector literal
(make-array 10 :element-type 'bit)  ; bit vector
(bit-and #*1100 #*1010)  ; #*1000
(bit-ior #*1100 #*1010)  ; #*1110
(bit-xor #*1100 #*1010)  ; #*0110
```

### Weak Hash Tables (for caches)
```lisp
(make-hash-table :weakness :key)      ; keys can be GC'd
(make-hash-table :weakness :value)    ; values can be GC'd
(make-hash-table :weakness :key-or-value)
(make-hash-table :weakness :key-and-value)
```

---

## Sequences: Unified Interface

Common Lisp provides a **sequence protocol** that works on lists, vectors, strings:

```lisp
; Length
(length '(1 2 3))      ; 3
(length #(1 2 3))      ; 3
(length "abc")         ; 3

; Access
(elt '(1 2 3) 1)       ; 2
(elt #(1 2 3) 1)       ; 2
(elt "abc" 1)          ; #\b

; Subsequences
(subseq '(1 2 3 4) 1 3) ; (2 3)
(subseq "hello" 1 4)    ; "ell"

; Search
(find 3 '(1 2 3 4))           ; 3
(position 3 '(1 2 3 4))       ; 2
(count 1 '(1 2 1 3 1))        ; 3
(remove 1 '(1 2 1 3 1))       ; (2 3)
(substitute 9 1 '(1 2 1 3 1)) ; (9 2 9 3 9)

; Mapping
(map 'list #'1+ '(1 2 3))     ; (2 3 4)
(map 'vector #'1+ #(1 2 3))   ; #(2 3 4)
(mapcar #'1+ '(1 2 3))        ; (2 3 4) - list only
(map-into vector #'1+ vector) ; destructive

; Reduction
(reduce #'+ '(1 2 3 4))       ; 10
(reduce #'+ '(1 2 3 4) :initial-value 10) ; 20
(reduce #'max '(1 5 3 9 2))   ; 9

; Sorting
(sort '(3 1 4 1 5) #'<)       ; (1 1 3 4 5) - DESTRUCTIVE
(stable-sort vector #'>)      ; stable sort
```

---

## Performance Considerations

### Type Declarations
```lisp
(defun fast-sum (numbers)
  (declare (type (simple-array fixnum (*)) numbers)
           (optimize (speed 3) (safety 0) (debug 0)))
  (loop for n of-type fixnum across numbers
        sum n of-type fixnum))
```

### Choosing the Right Structure

| Use Case | Best Choice |
|----------|-------------|
| Sequential access, unknown size | List |
| Random access, fixed size | Vector |
| Key-value lookup | Hash table |
| Fixed schema, performance | Structure |
| Polymorphism, inheritance | Class |
| Sparse arrays | Hash table or alist |
| Bitsets/flags | Bit vector |
| Text processing | String |
| Stack/queue | List or extensible vector |

---

## Practice Exercises

1. **Implement a stack** using a list with push/pop/peek
2. **Create a queue** using two lists (amortized O(1))
3. **Build a simple cache** with LRU eviction using hash table + list
4. **Define a `point` class** with x, y and distance method
5. **Create a `shape` hierarchy** (circle, rectangle) with area generic function

---

## Next: [03_Functions_and_Control_Flow.md](./03_Functions_and_Control_Flow.md)

Covers: Advanced function features, multiple values, closures, iteration patterns, error handling, and more.