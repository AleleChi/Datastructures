// ================================================================
//  DATA STRUCTURES — Queue & Priority Queue
//  Implementation Variations and Trade-offs
//  JavaScript
// ================================================================

const hr  = (c = "─", n = 62) => console.log(c.repeat(n));
const hdr = (title) => {
  console.log("\n" + "═".repeat(62));
  console.log(`  ${title}`);
  console.log("═".repeat(62));
};
const sec = (title) => {
  console.log(`\n  ── ${title}`);
  hr();
};

// ================================================================
//  PART 1A — ARRAY-BASED QUEUE (Fixed Size)
//
//  Uses a circular buffer to avoid O(n) shifts on dequeue.
//
//  enqueue  → O(1)
//  dequeue  → O(1)   circular indexing, no shifting
//  peek     → O(1)
//  isEmpty  → O(1)
//  Space    → O(capacity) — fixed allocation regardless of usage
//
//  Trade-off: Capacity must be declared upfront.
//             Overflow throws rather than resizes.
// ================================================================
class ArrayQueue {
  constructor(capacity = 10) {
    this.capacity = capacity;
    this.data     = new Array(capacity).fill(null);
    this.head     = 0;   // index of front element
    this.tail     = 0;   // index of next empty slot
    this.size     = 0;
  }

  enqueue(element) {
    if (this.size === this.capacity) {
      throw new Error(`ArrayQueue overflow — capacity ${this.capacity} reached`);
    }
    this.data[this.tail] = element;
    this.tail = (this.tail + 1) % this.capacity; // wrap around
    this.size++;
  }

  dequeue() {
    if (this.isEmpty()) throw new Error("ArrayQueue underflow — queue is empty");
    const value = this.data[this.head];
    this.data[this.head] = null;
    this.head = (this.head + 1) % this.capacity; // wrap around
    this.size--;
    return value;
  }

  peek() {
    if (this.isEmpty()) throw new Error("ArrayQueue is empty — nothing to peek");
    return this.data[this.head];
  }

  isEmpty() {
    return this.size === 0;
  }

  toString() {
    if (this.isEmpty()) return "[ empty ]";
    const items = [];
    for (let i = 0; i < this.size; i++) {
      items.push(this.data[(this.head + i) % this.capacity]);
    }
    return `[ ${items.join(" ← ")} ]  (front → rear)`;
  }
}

// ================================================================
//  PART 1B — LINKED LIST-BASED QUEUE (Dynamic Size)
//
//  Singly linked list with head (front) and tail (rear) pointers.
//  Both enqueue and dequeue are O(1) — no shifting, no wrapping.
//
//  enqueue  → O(1)  insert at tail
//  dequeue  → O(1)  remove at head
//  peek     → O(1)
//  isEmpty  → O(1)
//  Space    → O(n) — grows and shrinks with content
//
//  Trade-off: No capacity limit, but each node carries
//             pointer overhead (~extra 8 bytes per node).
// ================================================================
class ListNode {
  constructor(value) {
    this.value = value;
    this.next  = null;
  }
}

class LinkedListQueue {
  constructor() {
    this.head = null; // front — dequeue here
    this.tail = null; // rear  — enqueue here
    this.size = 0;
  }

  enqueue(element) {
    const node = new ListNode(element);
    if (this.tail) {
      this.tail.next = node;
    } else {
      this.head = node; // first element
    }
    this.tail = node;
    this.size++;
  }

  dequeue() {
    if (this.isEmpty()) throw new Error("LinkedListQueue underflow — queue is empty");
    const value   = this.head.value;
    this.head     = this.head.next;
    if (!this.head) this.tail = null; // queue is now empty
    this.size--;
    return value;
  }

  peek() {
    if (this.isEmpty()) throw new Error("LinkedListQueue is empty — nothing to peek");
    return this.head.value;
  }

  isEmpty() {
    return this.head === null;
  }

  toString() {
    if (this.isEmpty()) return "[ empty ]";
    const items = [];
    let curr = this.head;
    while (curr) { items.push(curr.value); curr = curr.next; }
    return `[ ${items.join(" ← ")} ]  (front → rear)`;
  }
}

// ================================================================
//  PART 2A — MIN-HEAP PRIORITY QUEUE
//
//  Binary min-heap stored in a flat array.
//  Parent of i  → Math.floor((i-1)/2)
//  Children of i → 2i+1 (left), 2i+2 (right)
//
//  insert      → O(log n)  bubble up
//  extractMin  → O(log n)  bubble down
//  peekMin     → O(1)      root is always minimum
//  isEmpty     → O(1)
//  Space       → O(n)
//
//  Trade-off: Fastest for repeated insertions + extractions.
//             Not efficient for arbitrary search/update.
// ================================================================
class MinHeapPriorityQueue {
  constructor() {
    this.heap = []; // index 0 = minimum element
  }

  // ─── Helpers ────────────────────────────────────────────────
  _parent(i)    { return Math.floor((i - 1) / 2); }
  _leftChild(i) { return 2 * i + 1; }
  _rightChild(i){ return 2 * i + 2; }

  _swap(i, j) {
    [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
  }

  // After insert: move new element up until heap property restored
  _bubbleUp(i) {
    while (i > 0) {
      const p = this._parent(i);
      if (this.heap[p].priority <= this.heap[i].priority) break;
      this._swap(i, p);
      i = p;
    }
  }

  // After extractMin: move root down until heap property restored
  _bubbleDown(i) {
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const l = this._leftChild(i);
      const r = this._rightChild(i);

      if (l < n && this.heap[l].priority < this.heap[smallest].priority)
        smallest = l;
      if (r < n && this.heap[r].priority < this.heap[smallest].priority)
        smallest = r;

      if (smallest === i) break;
      this._swap(i, smallest);
      i = smallest;
    }
  }

  // ─── Public API ─────────────────────────────────────────────
  insert(element) {
    this.heap.push(element);
    this._bubbleUp(this.heap.length - 1);
  }

  extractMin() {
    if (this.isEmpty()) throw new Error("MinHeap is empty — nothing to extract");
    const min  = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this._bubbleDown(0);
    }
    return min;
  }

  peekMin() {
    if (this.isEmpty()) throw new Error("MinHeap is empty — nothing to peek");
    return this.heap[0];
  }

  isEmpty() {
    return this.heap.length === 0;
  }

  toString() {
    if (this.isEmpty()) return "[ empty ]";
    return this.heap
      .map(e => `(${e.name}:${e.priority})`)
      .join(", ");
  }
}

// ================================================================
//  PART 2B — ORDERED ARRAY PRIORITY QUEUE
//
//  Maintains a sorted array (ascending by priority).
//  Minimum is always at index 0.
//
//  insert      → O(n)   binary search + splice to keep sorted
//  extractMin  → O(n)   splice at front shifts all elements
//  peekMin     → O(1)   index 0
//  isEmpty     → O(1)
//  Space       → O(n)
//
//  Trade-off: Simple to reason about and iterate over.
//             Costly inserts make it poor for large dynamic sets.
//             Good when reads dominate or n is small.
// ================================================================
class OrderedArrayPriorityQueue {
  constructor() {
    this.data = []; // sorted ascending by .priority
  }

  // Binary search for correct insertion index — O(log n)
  // Then splice — O(n) due to element shifting
  insert(element) {
    let lo = 0, hi = this.data.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.data[mid].priority <= element.priority) lo = mid + 1;
      else hi = mid;
    }
    this.data.splice(lo, 0, element); // O(n) shift
  }

  extractMin() {
    if (this.isEmpty()) throw new Error("OrderedArrayPQ is empty — nothing to extract");
    return this.data.shift(); // O(n) — shifts all remaining elements
  }

  peekMin() {
    if (this.isEmpty()) throw new Error("OrderedArrayPQ is empty — nothing to peek");
    return this.data[0];
  }

  isEmpty() {
    return this.data.length === 0;
  }

  toString() {
    if (this.isEmpty()) return "[ empty ]";
    return this.data
      .map(e => `(${e.name}:${e.priority})`)
      .join(", ");
  }
}

// ================================================================
//  TESTS
// ================================================================

// ── Queue Tests ─────────────────────────────────────────────────
hdr("PART 1 — QUEUE IMPLEMENTATIONS");

// -- Array Queue -------------------------------------------------
sec("Array-based Queue (circular buffer, capacity=5)");
const aq = new ArrayQueue(5);

console.log("  isEmpty():", aq.isEmpty());         // true
aq.enqueue("A"); aq.enqueue("B"); aq.enqueue("C");
console.log("  After enqueue A, B, C:", aq.toString());
console.log("  peek():", aq.peek());               // A
console.log("  dequeue():", aq.dequeue());         // A
console.log("  dequeue():", aq.dequeue());         // B
console.log("  After 2 dequeues:", aq.toString());
aq.enqueue("D"); aq.enqueue("E"); aq.enqueue("F");
console.log("  After enqueue D, E, F:", aq.toString());
console.log("  Size:", aq.size);

sec("  Edge cases — ArrayQueue");
try {
  const fullQ = new ArrayQueue(2);
  fullQ.enqueue("X"); fullQ.enqueue("Y");
  fullQ.enqueue("Z"); // overflow
} catch (e) { console.log("  Overflow caught ✓:", e.message); }

try {
  const emptyQ = new ArrayQueue(3);
  emptyQ.dequeue(); // underflow
} catch (e) { console.log("  Underflow caught ✓:", e.message); }

try {
  const emptyQ = new ArrayQueue(3);
  emptyQ.peek(); // empty peek
} catch (e) { console.log("  Empty peek caught ✓:", e.message); }

// -- Linked List Queue -------------------------------------------
sec("Linked List-based Queue (dynamic)");
const llq = new LinkedListQueue();

console.log("  isEmpty():", llq.isEmpty());        // true
llq.enqueue(10); llq.enqueue(20); llq.enqueue(30);
console.log("  After enqueue 10, 20, 30:", llq.toString());
console.log("  peek():", llq.peek());              // 10
console.log("  dequeue():", llq.dequeue());        // 10
console.log("  dequeue():", llq.dequeue());        // 20
console.log("  After 2 dequeues:", llq.toString());
llq.enqueue(40); llq.enqueue(50);
console.log("  After enqueue 40, 50:", llq.toString());
console.log("  Size:", llq.size);

sec("  Edge cases — LinkedListQueue");
try {
  const emptyQ = new LinkedListQueue();
  emptyQ.dequeue();
} catch (e) { console.log("  Underflow caught ✓:", e.message); }

try {
  const emptyQ = new LinkedListQueue();
  emptyQ.peek();
} catch (e) { console.log("  Empty peek caught ✓:", e.message); }

// drain to empty to verify tail reset
const drainQ = new LinkedListQueue();
drainQ.enqueue("only");
drainQ.dequeue();
console.log("  After draining to empty, isEmpty():", drainQ.isEmpty()); // true
drainQ.enqueue("reborn");
console.log("  Re-enqueue after drain, peek():", drainQ.peek()); // reborn

// ── Priority Queue Tests ────────────────────────────────────────
hdr("PART 2 — PRIORITY QUEUE IMPLEMENTATIONS");

const pqTasks = [
  { name: "Email",    priority: 3 },
  { name: "Deploy",   priority: 1 },
  { name: "Meeting",  priority: 2 },
  { name: "Hotfix",   priority: 1 },
  { name: "Docs",     priority: 5 },
  { name: "Review",   priority: 4 },
];

// -- Min-Heap ----------------------------------------------------
sec("Min-Heap Priority Queue");
const mhpq = new MinHeapPriorityQueue();

console.log("  isEmpty():", mhpq.isEmpty());       // true
pqTasks.forEach(t => mhpq.insert(t));
console.log("  Heap after inserts:", mhpq.toString());
console.log("  peekMin():", JSON.stringify(mhpq.peekMin()));
console.log("\n  Extracting in priority order:");
while (!mhpq.isEmpty()) {
  const e = mhpq.extractMin();
  console.log(`    priority=${e.priority}  name=${e.name}`);
}

sec("  Edge cases — MinHeapPQ");
try {
  const emptyH = new MinHeapPriorityQueue();
  emptyH.extractMin();
} catch (e) { console.log("  Empty extract caught ✓:", e.message); }

try {
  const emptyH = new MinHeapPriorityQueue();
  emptyH.peekMin();
} catch (e) { console.log("  Empty peek caught ✓:", e.message); }

// -- Ordered Array -----------------------------------------------
sec("Ordered Array Priority Queue");
const oapq = new OrderedArrayPriorityQueue();

console.log("  isEmpty():", oapq.isEmpty());       // true
pqTasks.forEach(t => oapq.insert(t));
console.log("  Array after inserts:", oapq.toString());
console.log("  peekMin():", JSON.stringify(oapq.peekMin()));
console.log("\n  Extracting in priority order:");
while (!oapq.isEmpty()) {
  const e = oapq.extractMin();
  console.log(`    priority=${e.priority}  name=${e.name}`);
}

sec("  Edge cases — OrderedArrayPQ");
try {
  const emptyPQ = new OrderedArrayPriorityQueue();
  emptyPQ.extractMin();
} catch (e) { console.log("  Empty extract caught ✓:", e.message); }

try {
  const emptyPQ = new OrderedArrayPriorityQueue();
  emptyPQ.peekMin();
} catch (e) { console.log("  Empty peek caught ✓:", e.message); }

// Same priority insertion
const samePQ = new OrderedArrayPriorityQueue();
samePQ.insert({ name: "Alpha", priority: 2 });
samePQ.insert({ name: "Beta",  priority: 2 });
samePQ.insert({ name: "Gamma", priority: 2 });
console.log("  Same-priority inserts:", samePQ.toString()); // all priority 2

// ── Complexity Summary ──────────────────────────────────────────
hdr("COMPLEXITY SUMMARY & TRADE-OFFS");

console.log(`
  QUEUES
  ${"─".repeat(60)}
  Operation     Array-based (circular)    Linked List-based
  ${"─".repeat(60)}
  enqueue       O(1)                      O(1)
  dequeue       O(1)  no shifting         O(1)
  peek          O(1)                      O(1)
  isEmpty       O(1)                      O(1)
  Space         O(capacity) fixed         O(n) dynamic
  ${"─".repeat(60)}
  ✔ Array:      Predictable memory, cache-friendly, no GC pressure
  ✔ LinkedList: Unbounded growth, no wasted slots, flexible

  PRIORITY QUEUES
  ${"─".repeat(60)}
  Operation     Min-Heap                  Ordered Array
  ${"─".repeat(60)}
  insert        O(log n)                  O(n)  splice + shift
  extractMin    O(log n)                  O(n)  shift
  peekMin       O(1)                      O(1)
  isEmpty       O(1)                      O(1)
  Space         O(n)                      O(n)
  ${"─".repeat(60)}
  ✔ MinHeap:    Best for high-throughput dynamic insert+extract
  ✔ OrderedArr: Best for small n or read-heavy, simple to iterate
`);