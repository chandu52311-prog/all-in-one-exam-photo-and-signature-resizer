# GATE CS review · 14 December 2026

Scope is local editorial verification. No endorsement by the examination authority, independent faculty sign-off, candidate timings or percentile calibration is implied.

[2027 pattern](https://gate2027.iitm.ac.in/question_paper_pattern) and [CS syllabus](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf) checked against the [2026 first paper](https://gate2026.iitg.ac.in/doc/download/2026/QPs/CS1.pdf) and [second paper](https://gate2026.iitg.ac.in/doc/download/2026/QPs/CS2.pdf). Both reference papers put 1-mark subject items at 11–35 and 2-mark items at 36–65. The [first key](https://gate2026.iitg.ac.in/doc/download/2026/Keys/CS1_Keys.pdf) has 28 MCQ, 24 MSQ and 13 NAT. The [second key](https://gate2026.iitg.ac.in/doc/download/2026/Keys/CS2_Keys.pdf) has 35, 11 and 19. Type counts are reference points, not mandatory quotas.

GA occupies 1–10. Engineering mathematics occupies 11–15 and 36–39. The other 46 questions cover the technical syllabus. All questions are available without optional sections. A wrong MCQ costs one third of the item value. Blank, incorrect NAT and nonexact MSQ responses earn zero. One 180-minute clock is used. The timer applies to standard candidates.

## Papers 06–20

Three groups of five forms cover 975 questions. Each has 33 MCQ, 17 MSQ and 15 NAT. This mix sits between the two reference keys for each type. It gives no evidence of matching difficulty. The new forms share problem families and positions. Before acceptance, compare the operations needed to solve similar items across forms and replace variants that change only the inputs.

### 16 December 2026 · local answer checks and revisions

Run cs_forms.py without write flags to compare all forms to the authoring source. This is a consistency check only. tests/test_cs_forms.py checks 225 numerical responses. tests/test_cs_choices.py solves 345 choice questions. tests/test_cs_extra.py adds an initial second pass over 405 choices (255 computed from the prompts and 150 editorial selections made before inspecting the keys). For Q56 the full expression list was checked against the explanation and only offered choices counted. Five original questions had valid lines outside the offered list.

Keep CS 06 Q56. Replace the other fourteen variants with individual compiler cases on scanning, predictive parsing, translation, static links, constant propagation, basic blocks, liveness, register allocation, loop invariants, reaching definitions, aliasing, LR closure, strength reduction and availability. The current 750 choices have 600 algorithmic checks and 150 editorial answer comparisons. The 14 new compiler checks use separate small models of the stated cases in compiler_choices, including Python AST postorder, live sets, graph colouring and LR closure. They encode assumptions manually and cannot certify the wording or prove general compiler behaviour. CS 07–20 use a fresh saved-session version to prevent stale responses.

The 72% vocabulary screen initially found 1,382 same-slot CS pairs plus six others. Replacing one repeated family removed 105 flagged pairs. The 1,277 remaining same-slot matches require reasoning review. Shared terminology can overstate similarity (for example product and chain rule differentiation). Different inputs can also conceal the same method. The six outside this group comprise four pairs of factual prompts about distinct places, events or institutions, the CH/EC derivative pair and the CS/ME variance pair. The variance pair uses different distributions but shares the second-moment method. Keep it flagged. No complete semantic clearance or independent review of every worked explanation has been established.

## Review method for papers 01–05

The original first paper mixed the mark bands, relied on many short recall prompts and had 44 numerical responses. Replaced simple items with questions including queue behaviour, constrained spanning trees, external sorting and pipeline stage partitioning. In the second paper clarified the alphabet, the conveyor frame of reference and the Boolean expression. Reduced concentration of numerical entries across all forms by using choice items with plausible calculation or reasoning errors. Historical working copies of 01 and 02 were saved to a temporary local backup. Old CS attempts use a different session key because the questions and grading changed.

The comparison uses the kind of work required. Examples include CS-1 Q36–37 on representation and sequential behaviour, CS-1 Q61–63 on code and trees, and CS-2 Q36–39 on graph and algorithm reasoning. Each paper includes short recognition, numerical work, tracing, and several cases requiring comparison of multiple valid statements. The references also use visual questions. These forms use textual descriptions and have fewer diagram tasks. No question text was imported.

The first-pass estimate for a prepared candidate includes reading and entering the answer. Use one minute for direct recognition, two for a short application, three for a multi-step computation or trace, four for several interacting constraints, and five for a longer proof, optimization or enumeration. This is editorial judgment about the work, without a claim about observed completion times. Each row below preserves the estimates by item so the owner can revise them after trials. The official duration stays fixed.

| Paper | MCQ / MSQ / NAT | Direct (1) | Application (2) | Multi-step (3) | Extended (4–5) | First pass | Review reserve |
|---|---|---:|---:|---:|---:|---:|---:|
| 01 | 35 / 11 / 19 | 11 | 24 | 20 | 10 | 160 min | 20 min |
| 02 | 32 / 14 / 19 | 13 | 22 | 20 | 10 | 159 min | 21 min |
| 03 | 33 / 14 / 18 | 7 | 25 | 20 | 13 | 170 min | 10 min |
| 04 | 29 / 18 / 18 | 10 | 27 | 21 | 7 | 156 min | 24 min |
| 05 | 29 / 19 / 17 | 8 | 30 | 20 | 7 | 156 min | 24 min |

Answer reasoning is in each data file. tests/cs-review.test.js checks the complete key lists, order and alternative responses. Computations in tests/paper.test.js, tests/cs02.test.js and tests/cs-review.test.js supplement the manual checks. Matching a key alone does not establish its correctness.

### CS 01

| Question | Topic | Format | Marks | Expected minutes |
|---:|---|---|---:|---:|
| 1 | Language | MCQ | 1 | 1 |
| 2 | Vocabulary | MCQ | 1 | 1 |
| 3 | Percentages | MCQ | 1 | 1 |
| 4 | Reasoning | MCQ | 1 | 1 |
| 5 | Counting | MCQ | 1 | 1 |
| 6 | Geometry | MCQ | 2 | 3 |
| 7 | Rates | MCQ | 2 | 3 |
| 8 | Inference | MCQ | 2 | 3 |
| 9 | Paths | MCQ | 2 | 4 |
| 10 | Work | MCQ | 2 | 3 |
| 11 | Sets | MCQ | 1 | 3 |
| 12 | Graph theory | MSQ | 1 | 2 |
| 13 | Logic | MSQ | 1 | 2 |
| 14 | Combinatorics | MCQ | 1 | 2 |
| 15 | Linear algebra | MCQ | 1 | 2 |
| 16 | Architecture | MCQ | 1 | 1 |
| 17 | Boolean logic | MCQ | 1 | 2 |
| 18 | Data structures | MCQ | 1 | 1 |
| 19 | Algorithms | MSQ | 1 | 2 |
| 20 | C programming | MCQ | 1 | 2 |
| 21 | Scheduling | MCQ | 1 | 2 |
| 22 | SQL | MCQ | 1 | 2 |
| 23 | Networks | MCQ | 1 | 1 |
| 24 | Language classes | MCQ | 1 | 3 |
| 25 | Scanning | MCQ | 1 | 2 |
| 26 | Algorithms | MCQ | 1 | 1 |
| 27 | Memory | MCQ | 1 | 2 |
| 28 | Arithmetic circuits | MCQ | 1 | 2 |
| 29 | Transport | MSQ | 1 | 2 |
| 30 | Data structures | NAT | 1 | 2 |
| 31 | Deadlock | MSQ | 1 | 2 |
| 32 | Relational algebra | MCQ | 1 | 3 |
| 33 | Automata | MCQ | 1 | 2 |
| 34 | C arrays | MCQ | 1 | 3 |
| 35 | Algorithms | MSQ | 1 | 2 |
| 36 | Planarity | MCQ | 2 | 3 |
| 37 | Probability | NAT | 2 | 3 |
| 38 | Calculus | NAT | 2 | 3 |
| 39 | Relations | MSQ | 2 | 4 |
| 40 | Pipelining | NAT | 2 | 4 |
| 41 | Cache tags | MCQ | 2 | 3 |
| 42 | Paging | MSQ | 2 | 4 |
| 43 | Paging | NAT | 2 | 3 |
| 44 | Scheduling | NAT | 2 | 4 |
| 45 | Concurrency | MSQ | 2 | 3 |
| 46 | Loop analysis | NAT | 2 | 3 |
| 47 | Recurrences | NAT | 2 | 2 |
| 48 | Spanning trees | MCQ | 2 | 3 |
| 49 | Hashing | NAT | 2 | 2 |
| 50 | Heaps | NAT | 2 | 1 |
| 51 | Recursion | NAT | 2 | 4 |
| 52 | Automata | MCQ | 2 | 3 |
| 53 | Grammars | MSQ | 2 | 3 |
| 54 | Parsing | MSQ | 2 | 4 |
| 55 | Dependencies | NAT | 2 | 3 |
| 56 | Databases | NAT | 2 | 2 |
| 57 | External sorting | NAT | 2 | 4 |
| 58 | Networks | NAT | 2 | 2 |
| 59 | Networks | NAT | 2 | 2 |
| 60 | Networks | MCQ | 2 | 2 |
| 61 | Logic synthesis | MCQ | 2 | 3 |
| 62 | Performance | NAT | 2 | 2 |
| 63 | Algorithms | MCQ | 2 | 1 |
| 64 | File allocation | NAT | 2 | 4 |
| 65 | Stacks | NAT | 2 | 5 |

### CS 02

| Question | Topic | Format | Marks | Expected minutes |
|---:|---|---|---:|---:|
| 1 | Usage | MCQ | 1 | 1 |
| 2 | Analogy | MCQ | 1 | 1 |
| 3 | Inference | MCQ | 1 | 1 |
| 4 | Spatial reasoning | MCQ | 1 | 1 |
| 5 | Estimation | MCQ | 1 | 1 |
| 6 | Data interpretation | MCQ | 2 | 3 |
| 7 | Ordering | MCQ | 2 | 2 |
| 8 | Geometry | MCQ | 2 | 2 |
| 9 | Reading | MCQ | 2 | 2 |
| 10 | Rates | MCQ | 2 | 3 |
| 11 | Logic | MCQ | 1 | 1 |
| 12 | Graph theory | MCQ | 1 | 2 |
| 13 | Linear algebra | MSQ | 1 | 2 |
| 14 | Calculus | MCQ | 1 | 2 |
| 15 | Probability | MCQ | 1 | 2 |
| 16 | Logic gates | MCQ | 1 | 1 |
| 17 | Representation | MCQ | 1 | 2 |
| 18 | Branch addressing | MCQ | 1 | 2 |
| 19 | C semantics | MCQ | 1 | 2 |
| 20 | Circular buffers | MCQ | 1 | 2 |
| 21 | Trees | MSQ | 1 | 2 |
| 22 | Sorting | MSQ | 1 | 2 |
| 23 | Recurrences | MCQ | 1 | 3 |
| 24 | Automata | MSQ | 1 | 3 |
| 25 | Compiler optimization | MCQ | 1 | 2 |
| 26 | Virtual memory | MCQ | 1 | 1 |
| 27 | Synchronization | MCQ | 1 | 1 |
| 28 | Scheduling | MSQ | 1 | 2 |
| 29 | Relational algebra | NAT | 1 | 2 |
| 30 | SQL | NAT | 1 | 1 |
| 31 | Networking | MSQ | 1 | 2 |
| 32 | Transport | NAT | 1 | 1 |
| 33 | Compiler design | MCQ | 1 | 1 |
| 34 | Asymptotics | MCQ | 1 | 2 |
| 35 | File systems | NAT | 1 | 1 |
| 36 | Combinatorics | NAT | 2 | 4 |
| 37 | Conditional probability | MCQ | 2 | 3 |
| 38 | Linear algebra | MCQ | 2 | 3 |
| 39 | Graph colouring | NAT | 2 | 5 |
| 40 | Boolean minimization | MSQ | 2 | 4 |
| 41 | Sequential circuits | NAT | 2 | 3 |
| 42 | Cache mapping | NAT | 2 | 3 |
| 43 | Pipelining | NAT | 2 | 2 |
| 44 | Floating point | MCQ | 2 | 4 |
| 45 | Recursion | NAT | 2 | 3 |
| 46 | Pointer arithmetic | NAT | 2 | 2 |
| 47 | Binary search trees | MCQ | 2 | 2 |
| 48 | Hashing | NAT | 2 | 3 |
| 49 | Dynamic programming | NAT | 2 | 5 |
| 50 | Shortest paths | MSQ | 2 | 4 |
| 51 | Spanning trees | MCQ | 2 | 3 |
| 52 | Greedy algorithms | NAT | 2 | 3 |
| 53 | Finite automata | MSQ | 2 | 4 |
| 54 | Context-free grammars | NAT | 2 | 3 |
| 55 | Decidability | MSQ | 2 | 4 |
| 56 | Predictive parsing | MSQ | 2 | 3 |
| 57 | Data flow | MSQ | 2 | 4 |
| 58 | Page replacement | NAT | 2 | 3 |
| 59 | CPU scheduling | NAT | 2 | 4 |
| 60 | Deadlock avoidance | MSQ | 2 | 3 |
| 61 | Normalization | MSQ | 2 | 3 |
| 62 | Transactions | MCQ | 2 | 3 |
| 63 | SQL joins | MCQ | 2 | 2 |
| 64 | IP fragmentation | NAT | 2 | 3 |
| 65 | Sliding windows | NAT | 2 | 3 |

### CS 03

| Question | Topic | Format | Marks | Expected minutes |
|---:|---|---|---:|---:|
| 1 | Grammar | MCQ | 1 | 1 |
| 2 | Vocabulary | MCQ | 1 | 1 |
| 3 | Ratio | MCQ | 1 | 1 |
| 4 | Logic | MCQ | 1 | 1 |
| 5 | Arithmetic | MCQ | 1 | 1 |
| 6 | Data interpretation | MCQ | 2 | 3 |
| 7 | Geometric reasoning | MCQ | 2 | 3 |
| 8 | Counting | MCQ | 2 | 2 |
| 9 | Reading | MCQ | 2 | 2 |
| 10 | Motion | MCQ | 2 | 3 |
| 11 | Propositional logic | MCQ | 1 | 2 |
| 12 | Order theory | MSQ | 1 | 2 |
| 13 | Probability | MCQ | 1 | 2 |
| 14 | Linear algebra | MSQ | 1 | 2 |
| 15 | Calculus | MCQ | 1 | 2 |
| 16 | Digital logic | MCQ | 1 | 2 |
| 17 | Arithmetic circuits | MSQ | 1 | 2 |
| 18 | Memory organization | MCQ | 1 | 1 |
| 19 | C control flow | MCQ | 1 | 2 |
| 20 | Data structures | MSQ | 1 | 2 |
| 21 | Sorting | MCQ | 1 | 2 |
| 22 | Algorithms | MCQ | 1 | 3 |
| 23 | Regular expressions | MSQ | 1 | 2 |
| 24 | Computability | MCQ | 1 | 3 |
| 25 | Optimization | MCQ | 1 | 2 |
| 26 | Operating systems | MSQ | 1 | 2 |
| 27 | Synchronization | MCQ | 1 | 2 |
| 28 | Database indexing | NAT | 1 | 2 |
| 29 | SQL | MCQ | 1 | 2 |
| 30 | Networking | MSQ | 1 | 2 |
| 31 | Addressing | MCQ | 1 | 1 |
| 32 | Compiler parsing | NAT | 1 | 2 |
| 33 | Cache locality | NAT | 1 | 2 |
| 34 | Graph algorithms | MSQ | 1 | 2 |
| 35 | Complexity | MCQ | 1 | 2 |
| 36 | Discrete probability | MCQ | 2 | 4 |
| 37 | Linear algebra | MCQ | 2 | 3 |
| 38 | Graph theory | MCQ | 2 | 4 |
| 39 | Calculus | NAT | 2 | 4 |
| 40 | Digital circuits | MSQ | 2 | 4 |
| 41 | Logic minimization | NAT | 2 | 4 |
| 42 | Instruction scheduling | NAT | 2 | 3 |
| 43 | Cache design | MCQ | 2 | 4 |
| 44 | Memory hierarchy | NAT | 2 | 2 |
| 45 | C recursion | NAT | 2 | 3 |
| 46 | Tree traversal | MCQ | 2 | 3 |
| 47 | Heaps | NAT | 2 | 4 |
| 48 | Algorithm design | MCQ | 2 | 4 |
| 49 | Dynamic programming | NAT | 2 | 4 |
| 50 | Divide and conquer | NAT | 2 | 3 |
| 51 | Graph algorithms | MCQ | 2 | 3 |
| 52 | Automata | NAT | 2 | 3 |
| 53 | Formal languages | MSQ | 2 | 3 |
| 54 | Compiler design | MSQ | 2 | 5 |
| 55 | Code generation | MCQ | 2 | 3 |
| 56 | Data flow | NAT | 2 | 2 |
| 57 | Concurrency | MSQ | 2 | 3 |
| 58 | Virtual memory | NAT | 2 | 4 |
| 59 | Scheduling | NAT | 2 | 3 |
| 60 | Transactions | MSQ | 2 | 4 |
| 61 | Relational design | MSQ | 2 | 4 |
| 62 | SQL grouping | NAT | 2 | 3 |
| 63 | Networks | MCQ | 2 | 3 |
| 64 | Error detection | NAT | 2 | 3 |
| 65 | Transport | NAT | 2 | 3 |

### CS 04

This form adds matching, LU elimination, DMA, microinstruction encoding, deferred updates and distance-vector routing. Merge comparisons and heap sorting replace preliminary items that overlapped earlier binary search and recurrence tasks.

| Question | Topic | Format | Marks | Expected minutes |
|---:|---|---|---:|---:|
| 1 | Usage | MCQ | 1 | 1 |
| 2 | Comparison | MCQ | 1 | 1 |
| 3 | Fractions | MCQ | 1 | 1 |
| 4 | Spatial reasoning | MCQ | 1 | 1 |
| 5 | Sequences | MCQ | 1 | 2 |
| 6 | Data sufficiency | MCQ | 2 | 4 |
| 7 | Sets | MCQ | 2 | 3 |
| 8 | Optimization | MCQ | 2 | 3 |
| 9 | Inference | MCQ | 2 | 2 |
| 10 | Scheduling | MCQ | 2 | 3 |
| 11 | Algebra | MSQ | 1 | 3 |
| 12 | Matching | MCQ | 1 | 2 |
| 13 | Matrices | MCQ | 1 | 2 |
| 14 | Statistics | MSQ | 1 | 2 |
| 15 | Calculus | MCQ | 1 | 2 |
| 16 | Encoding | MCQ | 1 | 1 |
| 17 | Logic circuits | MSQ | 1 | 2 |
| 18 | I/O | MCQ | 1 | 2 |
| 19 | Control unit | MCQ | 1 | 2 |
| 20 | Programming | MSQ | 1 | 2 |
| 21 | Linked lists | NAT | 1 | 1 |
| 22 | Algorithms | MCQ | 1 | 2 |
| 23 | Merging | NAT | 1 | 2 |
| 24 | Automata | MSQ | 1 | 2 |
| 25 | Parsing | MCQ | 1 | 2 |
| 26 | Memory | MCQ | 1 | 1 |
| 27 | Operating systems | MSQ | 1 | 2 |
| 28 | Transactions | MSQ | 1 | 1 |
| 29 | ER model | MCQ | 1 | 2 |
| 30 | SQL | NAT | 1 | 2 |
| 31 | Network performance | MCQ | 1 | 1 |
| 32 | Web protocols | MSQ | 1 | 2 |
| 33 | Hashing | MSQ | 1 | 2 |
| 34 | Compiler design | NAT | 1 | 2 |
| 35 | File systems | MCQ | 1 | 1 |
| 36 | Generating functions | MCQ | 2 | 2 |
| 37 | LU factorization | NAT | 2 | 4 |
| 38 | Conditional probability | NAT | 2 | 3 |
| 39 | Graph theory | NAT | 2 | 4 |
| 40 | Sequential circuits | MSQ | 2 | 3 |
| 41 | Arithmetic | MSQ | 2 | 3 |
| 42 | Architecture | NAT | 2 | 3 |
| 43 | Cache mapping | MCQ | 2 | 2 |
| 44 | Pipelining | NAT | 2 | 3 |
| 45 | C arrays | MCQ | 2 | 2 |
| 46 | Programming | MSQ | 2 | 3 |
| 47 | Trees | NAT | 2 | 2 |
| 48 | Dynamic programming | NAT | 2 | 3 |
| 49 | Greedy algorithms | MSQ | 2 | 3 |
| 50 | Algorithms | MCQ | 2 | 2 |
| 51 | Graph algorithms | NAT | 2 | 3 |
| 52 | Regular languages | MSQ | 2 | 3 |
| 53 | Pushdown automata | MSQ | 2 | 4 |
| 54 | Compiler design | MSQ | 2 | 5 |
| 55 | Data flow | MSQ | 2 | 4 |
| 56 | Operating systems | NAT | 2 | 3 |
| 57 | Deadlock | NAT | 2 | 3 |
| 58 | Page replacement | MCQ | 2 | 3 |
| 59 | File systems | NAT | 2 | 2 |
| 60 | Database recovery | MCQ | 2 | 3 |
| 61 | Database theory | MSQ | 2 | 4 |
| 62 | Indexing | NAT | 2 | 3 |
| 63 | Routing | NAT | 2 | 2 |
| 64 | CIDR | MCQ | 2 | 3 |
| 65 | Network performance | NAT | 2 | 3 |

### CS 05

This form includes pairwise independence, circuit states, a write-back cache trace, knapsack selection, transaction isolation and block nested-loop costs. Q37 expects a three-decimal result.

| Question | Topic | Format | Marks | Expected minutes |
|---:|---|---|---:|---:|
| 1 | Usage | MCQ | 1 | 1 |
| 2 | Vocabulary | MCQ | 1 | 1 |
| 3 | Arithmetic | MCQ | 1 | 1 |
| 4 | Ordering | MCQ | 1 | 1 |
| 5 | Divisibility | MCQ | 1 | 2 |
| 6 | Rates | MCQ | 2 | 3 |
| 7 | Data analysis | MCQ | 2 | 2 |
| 8 | Geometry | MCQ | 2 | 3 |
| 9 | Deduction | MCQ | 2 | 2 |
| 10 | Reasoning | MCQ | 2 | 2 |
| 11 | Probability | MSQ | 1 | 3 |
| 12 | Sets | MSQ | 1 | 2 |
| 13 | Graph theory | MCQ | 1 | 2 |
| 14 | Linear algebra | MCQ | 1 | 2 |
| 15 | Limits | MCQ | 1 | 2 |
| 16 | Digital logic | MSQ | 1 | 2 |
| 17 | Number representation | MCQ | 1 | 2 |
| 18 | Architecture | MCQ | 1 | 2 |
| 19 | I/O | MCQ | 1 | 2 |
| 20 | C semantics | MSQ | 1 | 2 |
| 21 | Trees | MSQ | 1 | 3 |
| 22 | Complexity | MCQ | 1 | 2 |
| 23 | Algorithms | MSQ | 1 | 2 |
| 24 | Formal languages | MCQ | 1 | 1 |
| 25 | Compiler design | MCQ | 1 | 2 |
| 26 | Processes | NAT | 1 | 1 |
| 27 | CPU scheduling | MCQ | 1 | 2 |
| 28 | Relational algebra | MSQ | 1 | 2 |
| 29 | SQL | MCQ | 1 | 2 |
| 30 | Transactions | MSQ | 1 | 2 |
| 31 | Network layering | MCQ | 1 | 1 |
| 32 | Switching | NAT | 1 | 2 |
| 33 | Routing | MSQ | 1 | 2 |
| 34 | Parsing | NAT | 1 | 2 |
| 35 | Memory allocation | MCQ | 1 | 1 |
| 36 | Combinatorics | NAT | 2 | 3 |
| 37 | Probability | NAT | 2 | 2 |
| 38 | Relations | NAT | 2 | 3 |
| 39 | Linear algebra | MSQ | 2 | 4 |
| 40 | Boolean circuits | NAT | 2 | 3 |
| 41 | Sequential circuits | NAT | 2 | 3 |
| 42 | Addressing | MCQ | 2 | 2 |
| 43 | Cache writes | NAT | 2 | 4 |
| 44 | Performance | MCQ | 2 | 2 |
| 45 | C control flow | NAT | 2 | 3 |
| 46 | Linked lists | NAT | 2 | 2 |
| 47 | Binary search trees | MSQ | 2 | 3 |
| 48 | Hashing | MSQ | 2 | 3 |
| 49 | Dynamic programming | MSQ | 2 | 3 |
| 50 | Algorithms | NAT | 2 | 2 |
| 51 | Graphs | MSQ | 2 | 3 |
| 52 | Automata | MCQ | 2 | 3 |
| 53 | Language theory | MSQ | 2 | 4 |
| 54 | Parsing | NAT | 2 | 3 |
| 55 | Translation | MSQ | 2 | 4 |
| 56 | Scheduling | NAT | 2 | 3 |
| 57 | Synchronization | MSQ | 2 | 4 |
| 58 | Memory management | MCQ | 2 | 3 |
| 59 | Disk scheduling | NAT | 2 | 2 |
| 60 | Database design | MSQ | 2 | 4 |
| 61 | Query evaluation | NAT | 2 | 4 |
| 62 | Transactions | MSQ | 2 | 3 |
| 63 | Networks | MCQ | 2 | 3 |
| 64 | Network delays | NAT | 2 | 3 |
| 65 | Transport | MCQ | 2 | 2 |


## 16 December · network revision

CS 06 keeps the forwarding problem. CS 07–20 Q63 now use distinct [CS 2027 section 10](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf) problems with separate computational checks in tests/test_cs_choices.py. The topics include fragmentation, CIDR aggregation, flow control, caching, Ethernet learning, distance vectors, overhead, HTTP timing, congestion windows, collision timing, subnet allocation, socket identification, switching and link state. The new version uses v6 for these 14 forms. Earlier responses remain isolated under their previous keys and cannot resume against changed items. History is preserved.

Current counts supersede the preceding compiler checkpoint. The 1,278 vocabulary pairs include 1,272 same-slot CS pairs. The stricter identifier and arithmetic structure scan also identified 25 groups. Prioritize Q47 tree traversal, Q51 weighted scheduling, Q57 safety checks and the remaining Q42 variations. Neither structural signatures nor option matches alone establish reasoning equivalence.

## Data structures review · 16 December 2026

The [CS syllabus §4](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf) anchors this revision. Q47 in forms 06–20 required the same BST insertion and traversal reasoning. Retained 06. Replaced 07–20 respectively with stack permutation feasibility, heap repair, ring storage, link aliasing, recursion depth, array offsets, graph representation, successor deletion, postfix execution, tree reconstruction, queue cost, partition stability, parent compression and sparse matrix multiplication. All remain two-mark MSQs. Session v7 isolates the revised papers from v6. Separate option checks in tests/test_cs_extra.py passed. Academic review remains pending.

Raw vocabulary flags fell from 1,278 to 1,273 (1,267 same-slot CS and six others), structure groups from 25 to 24. There are 76 option groups. A retained raw pair is CH01-11 vs EC01-11, cleared editorially because product differentiation and chain differentiation test different rules. CS11-14 vs ME01-19 both compute variance, so keep for revision. Four APPSC mini pairs (10/11, 29/30, 61/62, 148/149) repeat recall structures. Exclude from full-paper reuse. Next CS families include Q51 and Q57.
