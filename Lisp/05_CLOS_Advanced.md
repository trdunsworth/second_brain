# Lisp Learning Path: Advanced CLOS and MOP

## CLOS Recap

CLOS (Common Lisp Object System) is a **multiple-dispatch** object system — methods are selected based on **all** argument types, not just the first (receiver).

```lisp
(defclass shape () ())
(defclass circle (shape) ((radius :initarg :radius :accessor radius)))
(defclass rectangle (shape) ((width :initarg :width :accessor width)
                            (height :initarg :height :accessor height)))

; Generic function
(defgeneric area (shape)
  (:documentation "Compute area of shape"))

; Methods specialize on different classes
(defmethod area ((c circle))
  (* pi (expt (radius c) 2)))

(defmethod area ((r rectangle))
  (* (width r) (height r)))

; Multiple dispatch: collide dispatches on BOTH arguments
(defgeneric collide (obj1 obj2))

(defmethod collide ((c1 circle) (c2 circle))
  (< (distance c1 c2) (+ (radius c1) (radius c2))))

(defmethod collide ((r rectangle) (c circle))
  ...)
```

---

## Method Combination Deep Dive

### Standard Method Combination
```lisp
; Order of execution:
; 1. :around methods (outermost)
; 2. :before methods (most specific first)
; 3. Primary methods (most specific first, call-next-method chains)
; 4. :after methods (least specific first)

(defclass base () ())
(defclass derived (base) ())

(defmethod foo :around ((b base)) (print :around-base) (call-next-method))
(defmethod foo :around ((d derived)) (print :around-derived) (call-next-method))

(defmethod foo :before ((b base)) (print :before-base))
(defmethod foo :before ((d derived)) (print :before-derived))

(defmethod foo ((b base)) (print :primary-base))
(defmethod foo ((d derived)) (print :primary-derived) (call-next-method))

(defmethod foo :after ((b base)) (print :after-base))
(defmethod foo :after ((d derived)) (print :after-derived))

(foo (make-instance 'derived))
; Output:
; :AROUND-DERIVED
; :AROUND-BASE
; :BEFORE-DERIVED
; :BEFORE-BASE
; :PRIMARY-DERIVED
; :PRIMARY-BASE
; :AFTER-BASE
; :AFTER-DERIVED
```

### Custom Method Combinations
```lisp
; Define a new combination type
(define-method-combination list-concat ()
  ((methods) ())  ; qualifiers, no predicate
  (:method-combination list-concat))

; All primary methods run, results collected into list
(defgeneric serialize (obj)
  (:method-combination list-concat))

(defmethod serialize list-concat ((obj string))
  (list "string" obj))

(defmethod serialize list-concat ((obj number))
  (list "number" obj))

(serialize "hello")  ; (("string" "hello"))
(serialize 42)       ; (("number" 42))

; More complex: progn (last value wins, all run)
(define-method-combination my-progn ()
  ((methods) ()))
```

### Built-in Method Combination Types
| Type | Behavior |
|------|----------|
| `standard` | Default (described above) |
| `progn` | All primary methods run, last value returned |
| `and` | All run, stops at first NIL |
| `or` | All run, stops at first non-NIL |
| `append` | All run, results appended |
| `nconc` | All run, results nconc'd |
| `list` | All run, results collected in list |
| `max` | Returns max of all primary values |
| `min` | Returns min |
| `+` | Sum of all primary values |

```lisp
(defgeneric score (player)
  (:method-combination +))

(defmethod score + ((p player)) (base-score p))
(defmethod score + ((p player)) (bonus-score p))
(defmethod score + ((p player)) (penalty p))
; Returns sum of all three
```

---

## Metaobject Protocol (MOP)

The MOP lets you **inspect and modify** the object system itself at runtime.

### Key MOP Classes
```lisp
; Standard classes
(clos:standard-class)           ; User-defined classes
(clos:funcallable-standard-class) ; Classes whose instances are functions

; Slots
(clos:standard-slot-definition) ; Normal slots
(clos:effective-slot-definition) ; Computed from all superclasses

; Generic functions
(clos:standard-generic-function)
(clos:method)
```

### Introspection
```lisp
; Class of an object
(class-of obj)

; All superclasses (in precedence order)
(class-precedence-list (find-class 'derived))

; Direct slots
(class-direct-slots (find-class 'circle))

; Effective slots (computed with inheritance)
(class-slots (find-class 'circle))

; Slot definition details
(slot-definition-name slot)
(slot-definition-allocation slot)  ; :instance or :class
(slot-definition-initargs slot)
(slot-definition-readers slot)
(slot-definition-writers slot)

; Generic function methods
(generic-function-methods #'area)

; Method specializers
(method-specializers method)  ; List of specializer objects
(method-qualifiers method)    ; (:before :after etc.)
(method-function method)      ; The actual function
```

### Modifying Classes at Runtime
```lisp
; Add a slot to existing class
(defclass person () ((name :initarg :name)))

(setf p (make-person :name "Alice"))

; Later: add age slot
(eval-when (:load-toplevel :execute)
  (clos:ensure-class 'person
    :direct-slots (append (class-direct-slots (find-class 'person))
                          '((:name age :initform 0 :accessor age)))))

; Reinitialize instance
(clos:reinitialize-instance p)
(age p)  ; 0
```

### Custom Metaclasses
```lisp
; Metaclass that logs slot access
(defclass traced-class (clos:standard-class) ())

(defmethod clos:validate-superclass ((class traced-class) (super clos:standard-class))
  t)

(defmethod clos:compute-effective-slot-definition ((class traced-class) name slots)
  (let ((effective (call-next-method)))
    (setf (slot-definition-readers effective)
          (mapcar (lambda (reader)
                    (intern (format nil "TRACED-~A" reader)))
                  (slot-definition-readers effective)))
    effective))

(defclass logged-object () ()
  (:metaclass traced-class))

; Or: singleton metaclass
(defclass singleton-class (clos:standard-class)
  ((instance :initform nil :accessor singleton-instance)))

(defmethod clos:make-instance ((class singleton-class) &rest initargs)
  (or (singleton-instance class)
      (setf (singleton-instance class)
            (call-next-method))))

(defclass config () ()
  (:metaclass singleton-class))

(make-instance 'config)  ; Same instance every time
```

---

## Generic Function Internals

### Method Selection Process
```lisp
; 1. Compute applicable methods (all specializers match)
; 2. Sort by precedence (class precedence list)
; 3. Apply method combination

; You can hook into this:
(defclass traced-generic (clos:standard-generic-function)
  ((call-count :initform 0 :accessor call-count)))

(defmethod clos:compute-applicable-methods ((gf traced-generic) args)
  (incf (call-count gf))
  (call-next-method))

(defgeneric traced-func (x)
  (:generic-function-class traced-generic))

(defmethod traced-func ((x integer)) x)
(defmethod traced-func ((x string)) (length x))

(traced-func 42)
(call-count #'traced-func)  ; 1
```

### Method Functions and Call-Next-Method
```lisp
; method-function returns a function that calls the method
; call-next-method calls the next less specific method

(defmethod foo ((x integer))
  (list :int (call-next-method)))

(defmethod foo ((x number))
  (list :number (call-next-method)))

(defmethod foo ((x t))
  :top)

(foo 5)
; (:INT (:NUMBER :TOP))

; Access next method directly
(defmethod bar ((x integer))
  (let ((next (clos:call-next-method)))  ; same as call-next-method
    (list :int next)))
```

---

## Advanced Patterns

### 1. Protocol-Based Design
```lisp
; Define a protocol (interface)
(defgeneric serialize (object stream)
  (:documentation "Write OBJECT to STREAM"))

(defgeneric deserialize (class stream)
  (:documentation "Read CLASS instance from STREAM"))

; Implement for various types
(defmethod serialize ((obj string) stream)
  (write-string obj stream))

(defmethod serialize ((obj number) stream)
  (princ obj stream))

(defmethod serialize ((obj list) stream)
  (format stream "(~{~A~^ ~})" (mapcar (lambda (x) (serialize-to-string x)) obj)))

; Helper
(defun serialize-to-string (obj)
  (with-output-to-string (s) (serialize obj s)))

; Deserialize
(defmethod deserialize ((class (eql 'string)) stream)
  (read-line stream))

(defmethod deserialize ((class (eql 'integer)) stream)
  (read stream))
```

### 2. Mixin Classes
```lisp
; Mixin for serialization
(defclass serializable-mixin ()
  ((version :initform 1 :accessor version)))

(defmethod serialize ((obj serializable-mixin) stream)
  (write (version obj) :stream stream)
  (call-next-method))

; Mixin for observation
(defclass observable-mixin ()
  ((observers :initform nil :accessor observers)))

(defmethod add-observer ((obj observable-mixin) fn)
  (push fn (observers obj)))

(defmethod notify ((obj observable-mixin) event)
  (dolist (fn (observers obj))
    (funcall fn obj event)))

; Combine
(defclass model (serializable-mixin observable-mixin)
  ((data :initarg :data :accessor data)))
```

### 3. Double Dispatch / Visitor Pattern
```lisp
; Visitor pattern via double dispatch
(defgeneric visit (visitor element))

(defclass element () ())
(defclass element-a (element) ((value :initarg :value :accessor value)))
(defclass element-b (element) ((name :initarg :name :accessor name)))

(defclass visitor () ())

(defmethod visit ((v visitor) (e element-a))
  (format t "Visiting A: ~A~%" (value e)))

(defmethod visit ((v visitor) (e element-b))
  (format t "Visiting B: ~A~%" (name e)))

; Element accepts visitor
(defgeneric accept (element visitor))
(defmethod accept ((e element) (v visitor))
  (visit v e))

; Concrete visitor
(defclass printing-visitor (visitor) ())
(defclass summing-visitor (visitor)
  ((sum :initform 0 :accessor sum)))

(defmethod visit ((v summing-visitor) (e element-a))
  (incf (sum v) (value e)))

; Usage
(let ((elements (list (make-instance 'element-a :value 10)
                      (make-instance 'element-b :name "test"))))
  (dolist (e elements)
    (accept e (make-instance 'printing-visitor))))
```

### 4. Aspect-Oriented Programming
```lisp
; Before/after/around as aspects
(defclass logging-aspect () ())

(defmethod log-before ((aspect logging-aspect) gf args)
  (format *trace-output* "~&ENTER: ~A with ~A~%" gf args))

(defmethod log-after ((aspect logging-aspect) gf args result)
  (format *trace-output* "~&EXIT: ~A => ~A~%" gf result)
  result)

; Weave aspects into generic functions
(defun weave-logging (gf-name)
  (let ((gf (fdefinition gf-name))
        (aspect (make-instance 'logging-aspect)))
    (setf (fdefinition gf-name)
          (lambda (&rest args)
            (log-before aspect gf args)
            (let ((result (apply gf args)))
              (log-after aspect gf args result))))))

(weave-logging 'area)
(area (make-instance 'circle :radius 5))
; Traces: ENTER: #<STANDARD-GENERIC-FUNCTION AREA> with (...)
;         EXIT: ... => 78.5398...
```

---

## Performance Optimization

### Inline Methods
```lisp
(declaim (inline radius))  ; Hint to compiler

(defclass circle ()
  ((radius :initarg :radius :accessor radius)))

; Or use compiler macro
(define-compiler-macro area ((c circle))
  `(* pi (expt (radius ,c) 2)))
```

### Sealing Classes (No More Subclasses)
```lisp
(defclass sealed-shape () ()
  (:metaclass sealed-class))  ; Custom metaclass preventing subclassing

; Or use declaration
(declaim (ftype (function (circle) single-float) area))
```

### Method Cache Control
```lisp
; PCL (Portable CLOS) caches method lookup
; Clear cache after dynamic changes:
(clos:compute-discriminating-function gf)  ; Recompute

; Or use:
(clos:generic-function-discriminating-function gf)
```

---

## MOP Utilities (Closer-MOP)

Most implementations provide MOP via `closer-mop`:
```lisp
(ql:quickload "closer-mop")

; Then use:
(closer-mop:class-precedence-list ...)
(closer-mop:slot-definition-name ...)
; etc.

; Cross-implementation compatibility layer
```

---

## Practice Exercises

1. **Implement a `singleton` metaclass** ensuring one instance per class
2. **Create a `validated-class` metaclass** that checks slot types on initialization
3. **Build a `memoized-generic-function`** that caches results per argument combination
4. **Write a `profile-class` metaclass** that counts method calls per slot accessor
5. **Implement multiple inheritance conflict resolution** with custom precedence

---

## Next: [06_Advanced_Topics.md](./06_Advanced_Topics.md)

Covers: Concurrency, performance tuning, FFI, delivery/deployment, and production patterns.