'use client'

import {
  ArrowUpRight,
  AppWindow,
  Boxes,
  Code2,
  Cpu,
  Database,
  FolderTree,
  Layers,
  Radio,
  Workflow,
  type LucideIcon,
} from "lucide-react"
import { useState } from "react"

type Layer = "SHELL" | "KERNEL" | "PERSISTENCE"

interface ArchitectureNode {
  id: string
  label: string
  layer: Layer
  short: string
  icon: LucideIcon
  tagline: string
  responsibility: string
  decision: string
  tradeoff: string
  code: string
  files: string
}

const shellNode: ArchitectureNode = {
  id: "desktop-shell",
  label: "Desktop Shell",
  layer: "SHELL",
  short: "React UI",
  icon: AppWindow,
  tagline: "React renders the workspace; the kernel owns what is true.",
  responsibility:
    "KernelProvider exposes one kernel instance, while ApplicationProvider injects each window's scoped os API. BootLoader seeds content, runs kernel.initialize, then mounts Desktop. The shell renders windows, taskbar, command palette, shortcuts, and routing.",
  decision:
    "System state stays in the kernel and cosmetic preferences stay in Zustand. Deep links resolve to an app id, launch it after session restore, and keep the URL hash in sync with the focused app.",
  tradeoff:
    "The boundary keeps the kernel framework-agnostic and testable without a DOM, but the shell needs thin subscription hooks such as useWindows to turn kernel events into React renders.",
  code: "KernelProvider → kernel\ntheme / accent / wallpaper → Zustand\nrouteFromLocation() → runtime.launch(id)",
  files:
    "apps/desktop/src/app/providers/KernelProvider.tsx\napps/desktop/src/boot/BootLoader.tsx\napps/desktop/src/desktop/WindowHost.tsx",
}

const kernelNodes: ArchitectureNode[] = [
  {
    id: "application-runtime",
    label: "Application Runtime",
    layer: "KERNEL",
    short: "launch + context",
    icon: Workflow,
    tagline: "Turns an app id into a process, a window, and a scoped OS API.",
    responsibility:
      "Validates the app id against the registry, reuses an existing process for the same app, creates a window and ApplicationContext, and exposes only the filesystem and runtime capabilities an app needs.",
    decision:
      "One running instance per app id keeps behavior predictable: clicking an icon or opening a deep link focuses what is already open. Re-launching with args emits ApplicationEvents.LaunchRequested, so an existing Notepad can switch files without losing its window.",
    tradeoff:
      "Single-instance apps simplify identity and session restore, but they prevent side-by-side two-document workflows for apps like Notepad.",
    code: "launch(id, { args, session })\n  → reuse process → focus window\n  → or spawn + create window",
    files: "packages/kernel/src/runtime/ApplicationRuntime.ts",
  },
  {
    id: "window-manager",
    label: "Window Manager",
    layer: "KERNEL",
    short: "bounds + focus",
    icon: Layers,
    tagline: "One authority for geometry, focus, stacking, and lifecycle state.",
    responsibility:
      "Stores each window's bounds, restore snapshot, z-order, focus, and state (normal, minimized, maximized). New and restored geometry is clamped into the viewport and adapted for mobile.",
    decision:
      "Restore snapshots make minimize and maximize reversible. Every mutation publishes window.changed, which drives React subscribers and debounced session autosave.",
    tradeoff:
      "Keeping window rules in the kernel makes behavior declarative and testable without a browser, but interactions become explicit imperative calls instead of local component state.",
    code: "focus(id) → raise z-index + minimize state\nmove(id, bounds) → clamp → window.changed\nmaximize(id) → save restore snapshot",
    files: "packages/kernel/src/window/WindowManager.ts",
  },
  {
    id: "process-manager",
    label: "Process Manager",
    layer: "KERNEL",
    short: "pid lifecycle",
    icon: Cpu,
    tagline: "Gives every launch a stable pid and a lifecycle state.",
    responsibility:
      "Spawns processes with increasing pids, tracks running, suspended, and terminated state plus start time, and lets Task Manager inspect or end work.",
    decision:
      "Process identity is separate from windows so runtime bookkeeping, Task Manager rows, and session serialization share one key. Killing a process removes its windows through the runtime.",
    tradeoff:
      "It is intentionally lightweight—no scheduler or memory isolation—because browser apps do not need OS-level preemption; it supplies a clear mental model and reliable bookkeeping.",
    code: "spawn(applicationId) → { pid, state: Running }\nterminate(pid) → state: Terminated\nruntime.kill(pid) → remove windows",
    files: "packages/kernel/src/process/ProcessManager.ts",
  },
  {
    id: "file-system",
    label: "File System",
    layer: "KERNEL",
    short: "virtual tree",
    icon: FolderTree,
    tagline: "A real editable tree behind Files, Terminal, Notepad, and Writing.",
    responsibility:
      "Resolves path segments into nodes, enforces parent, type, duplicate, and read-only rules, and provides mkdir, touch, writeFile, readFile, rename, recursive remove, list, and read-only flags. Change events refresh every open view.",
    decision:
      "Seeded portfolio content is marked read-only in the kernel, while /notes and user field notes stay writable. Storage sits behind a driver interface so tests use memory and the browser uses validated localStorage.",
    tradeoff:
      "localStorage is offline, synchronous, and dependency-free, but string-based and size-limited; moving to IndexedDB later would implement the same StorageDriver contract.",
    code: "writeFile('/notes/today.md', text)\n  → validate node + writable\n  → persist → fs.changed",
    files: "packages/kernel/src/fileSystem/FileSystem.ts",
  },
  {
    id: "event-bus",
    label: "Event Bus",
    layer: "KERNEL",
    short: "pub / sub",
    icon: Radio,
    tagline: "Small pub/sub seam between kernel state and UI reactions.",
    responsibility:
      "Lets managers and the shell publish events such as window.changed, fs.changed, and app.launch.requested. Subscribers receive an unsubscribe function and listener failures are isolated.",
    decision:
      "Events let WindowHost, Explorer, Notepad, Writing, and session autosave react without holding references to each other. Launch arguments travel through the same mechanism.",
    tradeoff:
      "String event names are easy to add, but weaker than an end-to-end typed event map; the current diagnostic-friendly bus favors debuggability over minimal overhead.",
    code: "const stop = bus.subscribe('fs.changed', refresh)\nbus.publish('window.changed', null)\nreturn stop",
    files: "packages/kernel/src/eventManager/EventBus.ts",
  },
  {
    id: "application-registry",
    label: "Application Registry",
    layer: "KERNEL",
    short: "app manifests",
    icon: Boxes,
    tagline: "Manifest catalogue that makes app ids resolvable everywhere.",
    responsibility:
      "Registers each app once with id, name, version, component, and icon. Core apps plus parameterized entries such as project:<id> and writing:<slug> are registered at startup.",
    decision:
      "A synchronous registry lets launch, routing, deep-link validation, window titles, and session restore share the same app ids. Parameterized entries let detail pages open as first-class windows.",
    tradeoff:
      "Eager registration and programmatic detail entries are simple to reason about, but a new route must be added to both the registry and the route table.",
    code: "registerApplication({ id, name, component, icon })\nregistry.get('writing:designing-for-failure')\nregistry.has('project:clox')",
    files:
      "packages/kernel/src/applications/ApplicationRegistry.ts\napps/desktop/src/applications/registerApplications.tsx",
  },
  {
    id: "service-registry",
    label: "Service Registry",
    layer: "KERNEL",
    short: "boot hooks",
    icon: Layers,
    tagline: "Named services with async initialization during boot.",
    responsibility:
      "Stores services by name and runs their initialize() hooks sequentially when the kernel boots.",
    decision:
      "The boot sequence is explicit—kernel, services, filesystem, packages, login/session, desktop—so progress can be reported and instant or reduced-motion boot reaches the same state.",
    tradeoff:
      "This is a small extension point without dependency ordering; enough for a portfolio OS, while a larger kernel would add phases and dependency resolution.",
    code: "register({ name, initialize })\ninitializeAll() → await each initialize()",
    files: "packages/kernel/src/services/ServiceRegistry.ts",
  },
]

const storageNode: ArchitectureNode = {
  id: "storage",
  label: "Storage Drivers",
  layer: "PERSISTENCE",
  short: "local-first",
  icon: Database,
  tagline: "Versioned browser storage keeps the workspace local-first.",
  responsibility:
    "The filesystem driver serializes validated nodes, Kernel persists open windows and launch args, and Zustand persist stores UI preferences. MemoryStorageDriver mirrors the filesystem contract for tests.",
  decision:
    "Every read validates shape and version before hydration. Corrupt sessions are ignored, restored geometry is clamped to the viewport, and unknown apps are skipped. Reset workspace kills processes and clears the saved window list without erasing files.",
    tradeoff:
    "Everything works offline and survives reloads with no backend, but data is per-browser with no cross-device sync or multi-tab coordination.",
  code: "filesystem  → portfolio-os-filesystem\nsession     → portfolio-os-session\nui settings → portfolio-os-settings",
  files:
    "packages/kernel/src/fileSystem/storageDriver/LocalStorageStorageDriver.ts\napps/desktop/src/components/os/store.tsx",
}

const principles = [
  {
    number: "01",
    title: "Kernel owns system state",
    body: "Windows, processes, files, sessions, and launch rules live in @nebula/kernel. The shell renders and requests changes through public APIs.",
  },
  {
    number: "02",
    title: "Preferences stay in the shell",
    body: "Theme, accent, wallpaper, reduced motion, and desktop companions live in Zustand, persisted separately from kernel state.",
  },
  {
    number: "03",
    title: "Events, not tight coupling",
    body: "Window, filesystem, and launch notifications travel over the event bus so surfaces refresh without importing each other.",
  },
  {
    number: "04",
    title: "Resilient local-first defaults",
    body: "Storage is versioned and validated, bad sessions are ignored, geometry is clamped, and reset clears windows without deleting files.",
  },
]

export function Architecture() {
  const [selected, setSelected] = useState<ArchitectureNode>(kernelNodes[0])
  const SelectedIcon = selected.icon

  const nodeButton = (node: ArchitectureNode) => {
    const Icon = node.icon
    return (
      <button
        key={node.id}
        type="button"
        className={`arch-node ${selected.id === node.id ? "selected" : ""}`}
        aria-pressed={selected.id === node.id}
        onClick={() => setSelected(node)}
      >
        <Icon size={16} strokeWidth={1.7} />
        <span className="arch-node-label">
          <strong>{node.label}</strong>
          <small>{node.short}</small>
        </span>
        <ArrowUpRight size={13} />
      </button>
    )
  }

  return (
    <div className="app-page architecture">
      <span className="eyebrow">SYSTEM / UNDER THE HOOD</span>
      <h2>
        A small kernel<span className="accent-text">.</span>
        <br />
        A real desktop.
      </h2>
      <p className="arch-intro">
        nebulaOS is a portfolio desktop split into two clear layers: a plain
        TypeScript kernel that owns system state, and a React shell that renders
        it. Select a component to see its responsibility, design decision, and
        trade-off.
      </p>
      <div className="arch-stats" aria-label="Architecture summary">
        <span className="arch-stat">TypeScript kernel</span>
        <span className="arch-stat">React 19 shell</span>
        <span className="arch-stat">Event-driven</span>
        <span className="arch-stat">Local-first storage</span>
        <span className="arch-stat">Deep-linkable apps</span>
      </div>

      <div className="architecture-layout">
        <div className="architecture-map">
          <section className="arch-layer">
            <div className="arch-layer-head">
              <span>SHELL</span>
              <small>apps/desktop · React</small>
            </div>
            {nodeButton(shellNode)}
            <p className="arch-layer-note">
              Renders kernel state and translates input into runtime calls.
            </p>
          </section>

          <section className="arch-layer arch-layer-kernel">
            <div className="arch-layer-head">
              <span>KERNEL</span>
              <small>@nebula/kernel · plain TS</small>
            </div>
            <div className="arch-kernel-grid">
              {kernelNodes.map((node) => nodeButton(node))}
            </div>
            <p className="arch-layer-note">
              Owns windows, processes, files, sessions, and app lifecycle.
            </p>
          </section>

          <section className="arch-layer">
            <div className="arch-layer-head">
              <span>PERSISTENCE</span>
              <small>browser storage</small>
            </div>
            <div className="arch-storage-row">
              {nodeButton(storageNode)}
              <div className="arch-storage-keys">
                <code>portfolio-os-filesystem</code>
                <code>portfolio-os-session</code>
                <code>portfolio-os-settings</code>
              </div>
            </div>
          </section>
        </div>

        <aside className="node-detail arch-detail" aria-live="polite">
          <span className="eyebrow">
            {selected.layer} / COMPONENT
          </span>
          <div className="arch-detail-title">
            <SelectedIcon size={20} strokeWidth={1.7} />
            <h3>{selected.label}</h3>
          </div>
          <p className="arch-detail-summary">{selected.tagline}</p>

          <div className="arch-detail-block">
            <span className="tiny-label">RESPONSIBILITY</span>
            <p>{selected.responsibility}</p>
          </div>
          <div className="arch-detail-block">
            <span className="tiny-label">DESIGN DECISION</span>
            <p>{selected.decision}</p>
          </div>
          <div className="arch-detail-block">
            <span className="tiny-label">TRADE-OFF</span>
            <p>{selected.tradeoff}</p>
          </div>
          <div className="arch-detail-file">
            <span className="tiny-label">IN THE CODE</span>
            <code>{selected.files}</code>
          </div>
          <pre className="arch-snippet">
            <code>{selected.code}</code>
          </pre>
        </aside>
      </div>

      <div className="arch-flow">
        <span className="arch-flow-label">LAUNCH PATH</span>
        <div className="arch-flow-steps">
          <span>Deep link / icon / palette</span>
          <span aria-hidden="true">→</span>
          <code>runtime.launch(id, args)</code>
          <span aria-hidden="true">→</span>
          <span>process + window</span>
          <span aria-hidden="true">→</span>
          <span>WindowHost renders app</span>
          <span aria-hidden="true">→</span>
          <span>session autosave</span>
        </div>
      </div>

      <div className="arch-principles">
        {principles.map((principle) => (
          <div className="arch-principle" key={principle.number}>
            <div className="arch-principle-head">
              <span>{principle.number}</span>
              <strong>{principle.title}</strong>
            </div>
            <p>{principle.body}</p>
          </div>
        ))}
      </div>

      <p className="arch-footnote">
        <Code2 size={13} /> Storage is isolated behind a driver interface, so
        the same kernel can run against memory in tests or localStorage in the
        browser.
      </p>
    </div>
  )
}
