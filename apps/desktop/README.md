# nebulaOS

A browser desktop portfolio built as a tiny operating system.

nebulaOS is not a mockup of a desktop: it is a small, real system split into a plain TypeScript kernel and a React shell. Applications open as managed windows, a virtual filesystem backs the Files app, Notepad, Terminal, and Writing, workspace sessions restore across reloads, and every screen has a shareable deep link.

```text
┌─────────────────────────────────────────────────────────────┐
│ Shell — React 19 · apps/desktop                             │
│ Desktop · windows · taskbar · palette · routing · prefs     │
└───────────────────────────┬─────────────────────────────────┘
                            │ launch / focus / fs API + events
┌───────────────────────────▼─────────────────────────────────┐
│ Kernel — plain TypeScript · @nebula/kernel                  │
│ Application runtime · Registry · ProcessManager ·           │
│ WindowManager · FileSystemManager · EventBus · Services     │
└───────────────────────────┬─────────────────────────────────┘
                            │ StorageDriver / localStorage
┌───────────────────────────▼─────────────────────────────────┐
│ Persistence — local-first, versioned                        │
│ portfolio-os-filesystem · portfolio-os-session ·            │
│ portfolio-os-settings                                       │
└─────────────────────────────────────────────────────────────┘
```

## Highlights

- **Real kernel boundary** — windows, processes, files, launch rules, and sessions live in `@nebula/kernel`, not in React components.
- **Workspace session restore** — open apps, window bounds, z-index, focus order, minimized/maximized state, and launch args persist and restore on reload.
- **Editable virtual filesystem** — Explorer, Terminal, Notepad, and Writing share a path-based tree with create, rename, recursive delete, read/write, and read-only enforcement.
- **Read-only published content** — seeded portfolio and essay files are locked at the kernel layer; user notes stay writable.
- **Writing studio** — published essays with `#/writing/<slug>` deep links, plus a writable field-notes editor backed by `/notes/writing/*.md`.
- **Deep links everywhere** — applications, projects, and essays resolve from hash paths or query parameters, taking precedence over the restored session.
- **Command palette & keyboard control** — `Cmd/Ctrl+K` indexes apps, projects, writing, files, and actions.
- **Personalization without polluting the kernel** — theme, accent, wallpaper, reduced motion, and desktop companions live in Zustand.
- **Local-first resilience** — versioned storage schemas, validated reads, clamped window geometry, and a Reset workspace action.

## Quick start

Prerequisites: Node.js compatible with Vite 8 and pnpm.

```bash
pnpm install
pnpm dev          # start the desktop app at the Vite URL
pnpm build        # type-check and build the production bundle
pnpm --filter desktop lint
pnpm --filter @nebula/kernel test:run
```

The web app lives in `apps/desktop`; the kernel package is in `packages/kernel`.

## Repository layout

```text
.
├── apps/desktop/
│   └── src/
│       ├── app/                 # providers, boot seeding, global styles
│       ├── applications/        # app registration + Task Manager app
│       ├── boot/                # BootLoader, boot screen, boot state
│       ├── components/
│       │   ├── apps/            # Welcome, Projects, Writing, Files, etc.
│       │   └── os/              # Desktop, taskbar, palette, shortcuts, UI store
│       ├── data/                # portfolio content + published essays
│       ├── desktop/             # WindowHost, WindowFrame, hooks, context bridge
│       └── lib/                 # routes, file mapping, resume, platform helpers
└── packages/kernel/
    └── src/
        ├── applications/        # manifests, registry, scoped SDK/context
        ├── fileSystem/          # tree manager, storage driver interface + impls
        ├── eventManager/        # EventBus pub/sub
        ├── process/             # ProcessManager
        ├── runtime/             # ApplicationRuntime, events, running apps
        ├── services/            # boot-time service registry
        └── window/              # WindowManager, window models/events
```

## Architecture

### Design principles

1. **The kernel owns system state.** Windows, processes, files, sessions, and launch behavior are managed by `@nebula/kernel`. The React shell renders that state and requests changes through public methods.
2. **The shell owns presentation and preferences.** Theme, accent, wallpaper, reduced motion, and desktop companions are UI settings in Zustand, persisted separately under `portfolio-os-settings`.
3. **Events decouple surfaces.** Kernel mutations publish events on the `EventBus`; subscribers refresh independently rather than importing each other.
4. **Local-first, validated persistence.** Every browser-storage read checks shape and schema version. Corrupt data is ignored rather than crashing boot.
5. **Explicit, testable boundaries.** The kernel has no React rendering dependency, so its behavior can be tested with Vitest and a `MemoryStorageDriver`.

### Kernel subsystems

| Subsystem | Responsibility | Location |
| --- | --- | --- |
| `ApplicationRuntime` | Launches apps, creates processes/windows/contexts, reuses running instances, publishes launch events for argument updates, kills processes and windows. | `packages/kernel/src/runtime/ApplicationRuntime.ts` |
| `ApplicationRegistry` | Maps app ids (including `project:<id>` and `writing:<slug>`) to manifests containing component, icon, name, and version. | `packages/kernel/src/applications/ApplicationRegistry.ts` |
| `ProcessManager` | Allocates pids and tracks running/suspended/terminated state and start times. | `packages/kernel/src/process/ProcessManager.ts` |
| `WindowManager` | Owns window geometry, restore snapshots, z-index, focus, minimized/maximized state, viewport clamping, and mobile layout rules. | `packages/kernel/src/window/WindowManager.ts` |
| `FileSystemManager` | Path resolution, create/read/write/rename/remove/list, duplicate checks, read-only enforcement, and change events. | `packages/kernel/src/fileSystem/FileSystem.ts` |
| `EventBus` | Small pub/sub bus used for window, filesystem, and launch notifications. Listener failures are isolated. | `packages/kernel/src/eventManager/EventBus.ts` |
| `ServiceRegistry` | Named services with async initialization hooks run during boot. | `packages/kernel/src/services/ServiceRegistry.ts` |

### Shell composition

- `main.tsx` creates one `Kernel`, registers applications, and mounts `KernelProvider`.
- `BootLoader` seeds the filesystem, runs `kernel.initialize()` with boot progress, respects `prefers-reduced-motion` with instant boot, and mounts the desktop when state reaches `Desktop`.
- `Desktop` uses `useWindows()` (which subscribes to `window.changed`) to render `WindowHost` frames, plus taskbar, launcher, command palette, shortcuts, and context menus.
- `WindowHost` looks up the running application for a window's `processId` and wraps its component in `ApplicationProvider`, which exposes the per-process `ApplicationContext` and scoped `os` SDK.
- `apps/desktop/src/lib/routes.ts` maps hash paths and query params to app ids and back.
- `apps/desktop/src/components/os/store.tsx` persists shell-only preferences with Zustand.

### Launch lifecycle

```text
deep link / desktop icon / palette / session restore
        │
        ▼
runtime.launch(appId, { args?, session? })
        │
        ├─ app already running?
        │    ├─ args provided → update context.args + publish app.launch.requested
        │    └─ focus existing window(s)
        │
        └─ otherwise
             ├─ spawn process in ProcessManager
             ├─ create window in WindowManager (restoring session bounds/state if given)
             ├─ build ApplicationContext { processId, windowId, os, args }
             ├─ publish window.changed
             └─ WindowHost renders the registered component
```

Single-instance apps keep window identity predictable. Passing `args` to an already running app is how Files and the command palette tell an existing Notepad to open another path.

### State ownership

| State | Owner | Storage key | Notes |
| --- | --- | --- | --- |
| Open windows, geometry, focus, z-order, states, launch args | `Kernel` / `WindowManager` | `portfolio-os-session` | Debounced save on window changes, flushed on `beforeunload`, restored before the desktop appears. |
| Filesystem nodes and file contents | `FileSystemManager` | `portfolio-os-filesystem` | Serialized with schema version; `MemoryStorageDriver` for tests. |
| Theme, accent, wallpaper, motion, companions | Zustand `useOSStore` | `portfolio-os-settings` | UI-only; never enters the kernel. |
| Seeded portfolio content | `apps/desktop/src/data/` | — | Written into the filesystem at boot if missing, then marked read-only. |
| User field notes | Filesystem | `portfolio-os-filesystem` | Stored as `/notes/writing/<name>.md`. |

### Session restore and reset

- `Kernel` subscribes to `window.changed` and schedules a 120 ms debounced save.
- Serialized windows include `applicationId`, bounds, restore snapshot, state, `focused`, `zIndex`, `minimizedFrom`, and `args`.
- Restore runs inside `kernel.initialize()` after application registration. Unknown apps are skipped, corrupt JSON/schema is ignored, and off-screen or oversized geometry is clamped to the current viewport.
- Deep links are applied by the desktop after boot, so an explicit link focuses or opens its target on top of restored windows.
- **Reset workspace** (Settings, Task Manager, command palette) kills running processes and writes an empty session without deleting files or UI settings.

### Filesystem model

Paths are slash-separated segments resolved against a root directory node. The manager enforces:

- Parent must exist and be a directory.
- Duplicate names fail in the same directory.
- Reads/writes validate node type (file vs directory).
- `writeFile` upserts existing writable files or creates missing files.
- `remove` is recursive, but checks the whole subtree for read-only nodes before deleting anything.
- `rename` validates names, duplicate targets, and read-only status.
- `setReadOnly(path, value)` and `isReadOnly(path)` are kernel APIs.

Seeded files (`/about.md`, `/resume.pdf`, `/contact.txt`, `/notes/readme.txt`, `/projects/*.md`, `/writing/*.md`) are created when missing and marked read-only. User files (Notepad's default `/notes/notes.txt`, field notes, files created in Files or Terminal) remain writable.

- **Files** shows lock icons and hides rename/delete for read-only entries.
- **Notepad** shows a read-only badge, disables editing/saving for protected files, and allows Save As to create an editable copy.
- **Terminal** mirrors the same API with `ls`, `cd`, `pwd`, `cat`, `mkdir`, `touch`, `rm`, and `echo text > file`; read-only errors surface from the kernel.
- **Writing** publishes static essays as read-only reading views and provides a writable field-notes studio for `/notes/writing`. Field notes support Markdown writing, preview, reading, editing, and deletion.
- **Command palette and Files** map paths to apps: `/writing/<slug>.md` opens Writing detail, while other `.txt`/`.md` files open in Notepad with a `path` argument.

### Routing and deep links

Hash routes take precedence over query parameters, which take precedence over the restored session.

| Link | Target |
| --- | --- |
| `#/about` | About / Welcome |
| `#/projects` · `#/projects/<id>` | Projects list / project detail |
| `#/writing` · `#/writing/<slug>` | Writing studio / published essay |
| `#/files` | Files (Explorer) |
| `#/notepad` | Notepad |
| `#/terminal` | Terminal |
| `#/architecture` | Architecture (this system view) |
| `#/resume` | Resume |
| `#/contact` | Contact |
| `#/settings` | Settings |
| `#/tasks` | Task Manager |
| `#/request-flow` · `#/bytecode` · `#/playground` | Interactive demos |
| `?app=<alias>` · `?project=<id>` · `?writing=<slug>` | Query-parameter deep links |

The focused app is kept in sync with the URL hash so browser history and copying the address bar work naturally. App titles also update `document.title`.

### Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `Cmd/Ctrl + K` | Open command palette |
| `Cmd/Ctrl + Space` | Toggle app launcher |
| `Alt + Tab` | Switch open windows |
| `?` | Show shortcut reference |
| `Esc` | Close overlays, menus, dialogs |
| `Cmd/Ctrl + S` | Save in Notepad (writable files) |

## Adding an application

1. Build a component under `apps/desktop/src/components/apps/`.
2. Add its app id/label/icon to `apps/desktop/src/data/portfolio.ts` and `components/os/app-icons.ts`.
3. Register the manifest in `apps/desktop/src/applications/registerApplications.tsx`.
4. Add route mappings/aliases in `apps/desktop/src/lib/routes.ts` if it should be deep-linkable.
5. Use `useKernel()` for system actions and `useOS()` / `useApplication()` for the scoped app SDK and launch args.

## Testing

Kernel tests use Vitest. They cover filesystem editing and read-only rules, plus session persistence, restore, clamping, corrupt-data handling, and workspace reset.

```bash
pnpm --filter @nebula/kernel test:run
cd apps/desktop && npx tsc -b && npx vite build
```

## Design trade-offs

- **localStorage instead of IndexedDB**: simple, synchronous, offline, and dependency-free for a portfolio-scale workspace. The `StorageDriver` interface keeps the door open for IndexedDB or remote sync.
- **Single instance per app id**: makes focus, window identity, and session restore deterministic, at the cost of not supporting multiple side-by-side instances of the same app.
- **String-keyed event bus**: lightweight and easy to log/debug, but less type-safe than a formal event map.
- **Published content is static and read-only**: essays and project docs cannot drift between a visitor's local copy and the source of truth. Personal writing lives in a clearly separate writable notes area.
- **No backend**: the entire experience works from static files and browser storage, which keeps the portfolio fast and self-contained but per-browser.
