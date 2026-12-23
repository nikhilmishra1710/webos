# nebulaOS

A browser desktop portfolio built as a tiny operating system.

nebulaOS pairs a plain TypeScript kernel (`@nebula/kernel`) with a React 19 desktop shell. Applications run as managed windows with real lifecycle state, share an editable virtual filesystem, restore their workspace session across reloads, and expose deep-linkable routes.

## Why it exists

Most portfolio sites are static pages. nebulaOS explores a different idea: present work inside a small desktop environment where the interaction model itself demonstrates systems thinking.

The central design rule is a strict boundary between **system state** and **presentation**:

- **Kernel**: windows, processes, app registry, virtual filesystem, events, and session restore
- **Shell**: React rendering, desktop interactions, routing, command palette, and UI preferences
- **Persistence**: versioned local-first storage for files, sessions, and settings

## Highlights

- Workspace session restore for open apps, window bounds, focus order, stacking, states, and launch args
- Editable virtual filesystem shared by Files, Terminal, Notepad, and Writing
- Read-only enforcement for seeded portfolio and essay content
- Writing studio with published essays and writable Markdown field notes
- Deep links for apps, projects, and essays via hash routes or query parameters
- Command palette and keyboard navigation
- Local-first persistence with schema validation and safe fallbacks

## Architecture at a glance

```text
apps/desktop  (React shell)
  Desktop · WindowHost · routes · command palette · Zustand UI settings
        │
        │ runtime.launch(id, { args, session })
        │ os.fs.* + EventBus notifications
        ▼
packages/kernel  (@nebula/kernel, plain TypeScript)
  ApplicationRuntime · ApplicationRegistry · ProcessManager
  WindowManager · FileSystemManager · EventBus · ServiceRegistry
        │
        │ StorageDriver interface
        ▼
Browser storage  (local-first, versioned)
  portfolio-os-filesystem · portfolio-os-session · portfolio-os-settings
```

For the full explanation—including launch lifecycle, filesystem rules, routing, state ownership, and trade-offs—see [`apps/desktop/README.md`](apps/desktop/README.md).

## Repository layout

```text
.
├── apps/
│   └── desktop/               # React + Vite shell and portfolio applications
│       └── README.md          # Detailed architecture and feature documentation
├── packages/
│   └── kernel/                # Framework-agnostic OS kernel and Vitest suite
├── package.json               # Workspace scripts
└── pnpm-workspace.yaml
```

## Quick start

Prerequisites: Node.js compatible with Vite 8 and pnpm.

```bash
pnpm install
pnpm dev
```

Other workspace commands:

```bash
pnpm build                              # type-check and build the desktop app
pnpm --filter desktop lint              # lint the desktop app
pnpm --filter @nebula/kernel test:run   # run kernel tests once
```

## Workspace packages

| Package | Role |
| --- | --- |
| `apps/desktop` | React desktop shell, all portfolio applications, routing, styling, and UI preferences |
| `packages/kernel` | Window/process/runtime/filesystem managers, event bus, storage drivers, and tests |

## State ownership

| Concern | Owner | Persistence |
| --- | --- | --- |
| Windows, processes, focus, geometry, session args | Kernel | `portfolio-os-session` |
| Virtual filesystem nodes and contents | Kernel | `portfolio-os-filesystem` |
| Theme, accent, wallpaper, motion, companions | Shell (`useOSStore`) | `portfolio-os-settings` |
| Published essays and portfolio content | Static data | Seeded into the filesystem as read-only files |

## Testing and verification

```bash
pnpm --filter @nebula/kernel test:run
pnpm build
pnpm --filter desktop lint
```

Kernel tests cover filesystem editing, read-only enforcement, recursive removal, session persistence/restore, geometry clamping, corrupt session handling, and workspace reset.
