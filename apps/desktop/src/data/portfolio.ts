import { writing } from "./writing";

export const portfolio = {
  name: "Nikhil Mishra",
  role: "Software engineer",
  focus: "Backend & systems engineering",
  education: {
    institution: "Indian Institute of Information Technology, Nagpur",
    degree: "B.Tech in Computer Science Engineering",
    period: "2022 — 2026",
    detail: "CGPA: 9.59 / 10",
  },
  email: "nikhilmishra1710@gmail.com",
  github: "https://github.com/nikhilmishra1710",
  linkedin: "https://www.linkedin.com/in/nikhil-mishra-1274b3394",
  resume: "/webos/nikhil-mishra-resume.pdf",
  bio:
    "I build backend services and systems software, from latency-critical APIs and distributed workloads to sandboxed code execution and bytecode virtual machines. At BlueStacks / now.gg, I worked on production infrastructure serving millions of requests a day.",
  skills: {
    Languages: ["Rust", "Go", "C", "C++", "Python", "TypeScript", "JavaScript", "SQL"],
    "Frameworks & libraries": [
      "Tokio",
      "gRPC / Protobuf",
      "React",
      "Node.js",
      "Flask",
      "Django",
      "Express.js",
    ],
    "Cloud & infrastructure": ["GCP", "PostgreSQL", "Redis", "Docker", "Linux", "GitHub Actions"],
  },
  experience: [
    {
      role: "MTS - Development",
      company: "BlueStacks / now.gg",
      period: "Jul 2026 — Nov 2026",
      description:
        "Led the migration of 15 latency-critical APIs from Python to Rust, serving 10M requests per day and improving p99 latency by 2–3×. Built BlueAI balance APIs and a unified LLM gateway.",
    },
    {
      role: "Engineering Intern",
      company: "BlueStacks / now.gg",
      period: "Jun 2025 — Jun 2026",
      description:
        "Built GCP microservices and distributed workflows, reduced regional health checks from about a minute to 10–20 seconds, and automated offline conversion attribution.",
    },
  ],
  projects: [
    {
      id: "online-ide",
      screenshot: "${import.meta.env.BASE_URL}projects/online-ide.png",
      number: "01",
      title: "Online IDE & Code Execution Platform",
      category: "DEVELOPER TOOLS",
      description: "A sandboxed code execution platform with live output.",
      tags: ["Rust", "Go", "gRPC", "Redis", "PostgreSQL"],
      metric: "80+ Rust tests",
      live: null,
      repo: null,
      problem:
        "Run user-submitted Python and C++ code in an isolated environment while streaming output to an IDE.",
      approach:
        "A Rust execution worker uses Linux isolation primitives, while a Go control plane coordinates jobs and streams output to a React / Monaco IDE.",
      decisions: [
        "Linux namespaces, cgroups v2, and seccomp profiles isolate compilation and execution.",
        "A Redis FIFO queue coordinates jobs while PostgreSQL serves as the source of truth.",
        "gRPC and WebSockets deliver live output; the Docker Compose worker runs on an internal network.",
      ],
      result:
        "A containerized platform backed by more than 80 Rust tests, with CI checks for formatting and linting.",
    },
    {
      id: "tinyredis",
      screenshot: "${import.meta.env.BASE_URL}projects/tinyredis.png",
      number: "02",
      title: "TinyRedis",
      category: "SYSTEMS / DATABASE",
      description: "A Redis-compatible server built from the socket up.",
      tags: ["C++23", "POSIX sockets", "CMake", "GoogleTest"],
      metric: "2.7× SET throughput",
      live: null,
      repo: "https://github.com/nikhilmishra1710/tinyredis",
      problem:
        "Build a Redis-compatible server supporting a broad set of data structures and commands.",
      approach:
        "Implemented a RESP parser and a single-threaded select() event loop, with persistence, authentication, transactions, and pub/sub.",
      decisions: [
        "A single-threaded event loop handles socket I/O.",
        "Profiling with perf identified hot-path logging as a throughput bottleneck.",
        "More than 125 unit and integration tests run in GitHub Actions.",
      ],
      result:
        "Removing hot-path logging increased SET throughput from approximately 14k to 38k requests per second in redis-benchmark.",
    },
    {
      id: "clox",
      screenshot: "${import.meta.env.BASE_URL}projects/clox.png",
      number: "03",
      title: "clox",
      category: "LANGUAGES / RUNTIME",
      description: "A bytecode compiler and stack-based virtual machine for Lox.",
      tags: ["C", "Bytecode VM", "Make", "GitHub Actions"],
      metric: "240+ automated tests",
      live: null,
      repo: "https://github.com/nikhilmishra1710/clox",
      problem:
        "Implement a language runtime that supports more than the fundamentals of Lox.",
      approach:
        "Built a bytecode compiler and stack-based VM with Pratt parsing, closures, classes, inheritance, exception handling, modules, and mark-and-sweep garbage collection.",
      decisions: [
        "A bytecode compiler targets a stack-based virtual machine.",
        "Mark-and-sweep garbage collection manages runtime memory.",
        "A custom YAML-driven test harness covers 26 language feature suites.",
      ],
      result:
        "More than 240 automated tests and over 90% line coverage, with tests running in GitHub Actions.",
    },
    {
      id: "api-migration",
      screenshot: "${import.meta.env.BASE_URL}projects/api-migration.png",
      number: "04",
      title: "Latency-Critical API Migration",
      category: "BACKEND / PERFORMANCE",
      description: "Migrated 15 latency-critical APIs from Python to Rust for production-scale traffic.",
      tags: ["Rust", "Python", "APIs"],
      metric: "10M requests / day",
      live: null,
      repo: null,
      problem:
        "15 latency-critical APIs in Python needed a faster implementation while serving production traffic.",
      approach: "Led the migration of all 15 APIs from Python to Rust.",
      decisions: [
        "Rust was selected as the destination language for the latency-critical APIs.",
      ],
      result:
        "The APIs serve 10 million requests per day, with p99 latency improving by 2–3×.",
    },
    {
      id: "regional-health-checks",
      screenshot: "${import.meta.env.BASE_URL}projects/regional-health-checks.png",
      number: "05",
      title: "Regional Health Checks",
      category: "CLOUD / DISTRIBUTED SYSTEMS",
      description:
        "Improved regional health-check timing as part of GCP microservices and distributed-workflow work.",
      tags: ["GCP", "Microservices", "Distributed workflows"],
      metric: "10–20 second checks",
      live: null,
      repo: null,
      problem: "Regional health checks took about a minute to complete.",
      approach:
        "Built GCP microservices and distributed workflows while improving regional health-check timing.",
      decisions: [
        "The documented work focused on GCP microservices and distributed workflows; implementation details for the health-check change were not included.",
      ],
      result:
        "Regional health checks were reduced from about a minute to 10–20 seconds.",
    },
  ],
};

export type AppId =
  | "welcome"
  | "projects"
  | "terminal"
  | "explorer"
  | "architecture"
  | "resume"
  | "notepad"
  | "writing"
  | "settings"
  | "contact"
  | "taskmanager"
  | "request-flow"
  | "bytecode"
  | "playground"
  | `project:${string}`
  | `writing:${string}`;

export const apps: {
  id: AppId;
  label: string;
  description: string;
}[] = [
  { id: "welcome", label: "About me", description: "A little introduction" },
  { id: "projects", label: "Projects", description: "Selected work" },
  { id: "explorer", label: "Files", description: "Explore the filesystem" },
  { id: "terminal", label: "Terminal", description: "For the curious" },
  { id: "architecture", label: "Architecture", description: "Under the hood" },
  { id: "resume", label: "Resume", description: "Experience & skills" },
  { id: "notepad", label: "Notepad", description: "A place for thoughts" },
  { id: "writing", label: "Writing", description: "Field notes & essays" },
  { id: "contact", label: "Contact", description: "Say hello" },
  { id: "settings", label: "Settings", description: "Make it yours" },
  { id: "taskmanager", label: "Task Manager", description: "Running processes" },
  { id: "request-flow", label: "Request Flow", description: "Trace a request through a system" },
  { id: "bytecode", label: "Bytecode Runner", description: "Step through a tiny stack VM" },
  { id: "playground", label: "Little Joys", description: "A tiny garden, sky painter, and pet" },
];

export const appLabel = (id: AppId) =>
  id.startsWith("project:")
    ? portfolio.projects.find((p) => p.id === id.slice(8))?.title ||
      "Project detail"
    : id.startsWith("writing:")
      ? writing.find((piece) => piece.slug === id.slice(8))?.title ||
        "Writing"
      : apps.find((a) => a.id === id)?.label || id;

