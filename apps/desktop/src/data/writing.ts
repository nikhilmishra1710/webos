export interface WritingPiece {
  slug: string;
  title: string;
  subtitle: string;
  date: string;
  readingTime: string;
  tags: string[];
  content: string;
}

export const writing: WritingPiece[] = [
  {
    slug: "designing-for-failure",
    title: "Designing for failure",
    subtitle:
      "Notes from building a sandboxed code execution platform that has to stay calm when user code does not.",
    date: "Nov 2026",
    readingTime: "4 min read",
    tags: ["Systems", "Rust", "Containers", "gRPC"],
    content: `# Designing for failure

Running someone else's code is an exercise in expecting the worst. A submitted program can loop forever, exhaust memory, fork too many processes, or simply crash in a way the caller never sees. The interesting part of the platform is not the happy path; it is everything around it.

## Isolation is a boundary, not a feature

The execution worker leans on Linux primitives: namespaces keep the process tree contained, cgroups v2 cap resources, and seccomp narrows the system calls a submission can make. None of these are individually novel. The value comes from treating them as layered defaults instead of optional hardening.

- Compilation and execution run in separate phases so a compiler crash cannot take the worker with it.
- The worker container sits on an internal network, which keeps user code away from anything it has no reason to reach.
- Resource limits are applied before the first instruction runs, not after a timeout fires.

## Queues make failure ordinary

A Redis FIFO queue sits in front of the worker pool, while PostgreSQL remains the source of truth for submissions. That split matters more than it sounds.

When a worker disappears mid-job, the queue can hand the work to another worker. When the API process restarts, it can rebuild what happened from the database. gRPC and WebSockets carry live output back to the IDE, but the stream is treated as a convenience, not the record of truth.

> Durable state first, live updates second. If the WebSocket drops, the submission should still be there when you reconnect.

## Tests are part of the runtime

The worker carries more than eighty Rust tests, with CI checking formatting and linting on every change. That investment is what makes it practical to touch low-level code without guessing. The tests cover the pieces that are hardest to debug in production: parsers, status transitions, and cleanup after a killed process.

Building this changed how I think about reliability. A system does not become robust because it never fails. It becomes robust because failure has a small, predictable shape.`,
  },
  {
    slug: "latency-is-a-product-feature",
    title: "Latency is a product feature",
    subtitle:
      "What moving fifteen latency-critical APIs from Python to Rust taught me about rewriting with intent.",
    date: "Oct 2026",
    readingTime: "3 min read",
    tags: ["Rust", "Python", "Performance", "APIs"],
    content: `# Latency is a product feature

Most API migrations are framed as language changes. In practice they are product decisions. Every millisecond on the p99 path is a user waiting, a retry that might happen, or a request that might time out during a traffic spike.

At BlueStacks / now.gg I worked on moving fifteen latency-critical APIs from Python to Rust. The services collectively handle around ten million requests per day. The rewrite improved p99 latency by roughly two to three times, but the numbers are the result, not the method.

## Start with the critical path

Not every endpoint deserves the same treatment. The first question is always the same: which requests sit on the path a user actually feels? That list becomes the migration order.

- Measure before rewriting. Guessing where the time goes is how migrations become rewrites without wins.
- Migrate one service at a time so behavior can be compared against production traffic.
- Keep contracts stable. Callers should not need to know which language sits behind an endpoint.

## Rust rewards explicit choices

Rust is not magic. It makes certain costs visible: allocations, cloning, locking, and error paths. On the latency-critical APIs, that visibility was the point. Once a hot path is written down clearly, the compiler is a strict reviewer that refuses to let you forget where data moves.

The other lesson is less glamorous. A migration succeeds because of the boring parts: clear interfaces, careful parity checks, and observability that proves the new service behaves like the old one under load.

The work also connected to a unified LLM gateway and the BlueAI balance APIs. Different products, but the same principle: keep the critical path short, make state explicit, and treat p99 as a feature.`,
  },
  {
    slug: "what-clox-taught-me",
    title: "What building a VM taught me about debugging",
    subtitle:
      "A bytecode compiler, mark-and-sweep collection, and the discipline of knowing exactly what your machine is doing.",
    date: "Sep 2026",
    readingTime: "5 min read",
    tags: ["C", "Compilers", "Bytecode", "Testing"],
    content: `# What building a VM taught me about debugging

clox is a bytecode compiler and stack-based virtual machine for Lox. On paper it is a tutorial project. In practice it is a series of small machines layered on top of each other, each one with its own idea of what is valid.

## The stack is the whole story

Once you implement a stack VM, bugs stop looking mysterious. A wrong value is almost always a value that was pushed in the wrong order, a slot that was not popped, or an instruction that assumed the wrong shape on the stack.

> The stack is the whole story; instructions are just ways of editing it.

Building the compiler alongside the VM made that concrete. Pratt parsing decides precedence, the compiler emits bytes, and the VM executes exactly those bytes. When something goes wrong, there are only so many places it can have happened.

## Garbage collection is about roots

The mark-and-sweep collector was the part I expected to be hardest. The hard part was not the traversal. It was knowing which references count as roots: the stack, call frames, open upvalues, globals, and compiler state.

Missing one root produces an intermittent crash that appears far from its cause. That is a familiar feeling in systems work. The fix is usually less code, not more: make the set of roots explicit and keep the invariant close to where objects are created.

- Closures make the relationship between stack slots and heap objects visible.
- Upvalues force you to separate a variable from the stack slot it came from.
- Classes and inheritance exercise method dispatch and initialization order.

The project ended with more than two hundred forty automated tests and over ninety percent line coverage across twenty-six language feature suites. The tests are not the point by themselves. They are what let you change the VM and trust the result.`,
  },
  {
    slug: "small-systems-that-stay-small",
    title: "Small systems that stay small",
    subtitle:
      "TinyRedis, select(), and the surprising cost of logging on a hot path.",
    date: "Aug 2026",
    readingTime: "3 min read",
    tags: ["C++", "Networking", "Profiling", "Redis"],
    content: `# Small systems that stay small

TinyRedis began with a constraint: build a Redis-compatible server from the socket up. A single-threaded event loop, a RESP parser, and the familiar data-structure commands. The project grew to include persistence, authentication, transactions, and pub/sub, but the core stayed deliberately small.

## One thread, one loop

A single-threaded select() loop removes a whole category of problems. There are no locks around command execution, no races between clients mutating the same key, and the order of events has one clear owner.

The trade-off is that everything shares the same path. One slow command blocks everyone. That is exactly what makes profiling such a useful exercise.

## Measure before you optimize

Perf showed hot-path logging consuming time that should have gone to sending responses. It is an easy thing to leave in a server because it feels harmless during development. Under a benchmark it becomes the bottleneck.

> Measurement turns a vague feeling of "this seems slow" into a specific line of code.

Removing the logging on the hot path took SET throughput from around fourteen thousand to roughly thirty-eight thousand requests per second in redis-benchmark, a 2.7x improvement. The code became simpler at the same time.

## Tests keep the surface honest

More than one hundred twenty-five unit and integration tests run in GitHub Actions. For a protocol server, that is how the surface stays usable. The test suite is the contract, and the implementation is free to evolve underneath it.

The lesson from TinyRedis is not that single-threaded servers are always right. It is that simplicity is an engineering choice: you spend your complexity budget on the pieces that actually need it.`,
  },
];

export function findWritingPiece(slug: string): WritingPiece | undefined {
  return writing.find((piece) => piece.slug === slug);
}
