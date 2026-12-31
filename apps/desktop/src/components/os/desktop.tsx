'use client'

import { useCallback, useEffect, useRef, useState } from "react"
import {
  Activity,
  ArrowDownToLine,
  ChevronDown,
  Code2,
  LayoutGrid,
  Maximize2,
  Minus,
  Moon,
  MoreHorizontal,
  Search,
  Settings,
  SquareTerminal,
  Sun,
  X,
} from "lucide-react"
import { WindowState } from "@nebula/kernel"
import type { Window } from "@nebula/kernel"
import { apps, portfolio } from "@/data/portfolio"
import { useKernel } from "@/app/providers/useKernel"
import { useWindows } from "@/desktop/hooks"
import { useOSStore } from "./store"
import { DesktopCompanions } from "./desktop-companions"
import { WindowHost } from "@/desktop/WindowHost"
import { downloadResume } from "@/lib/resume"
import { closeWindow } from "@/lib/closeWindow"
import { appIdToHash, routeFromLocation } from "@/lib/routes"
import { modKeyLabel } from "@/lib/platform"
import { AppIcon } from "./app-icon"
import { CommandPalette } from "./CommandPalette"
import { ShortcutsOverlay } from "./ShortcutsOverlay"

export function Desktop() {
  const kernel = useKernel()
  const windows: readonly Window[] = useWindows()
  const uiSettings = useOSStore((s) => s)
  const setUI = useOSStore((s) => s.setSettings)

  const [menu, setMenu] = useState(false)
  const [search, setSearch] = useState("")
  const [context, setContext] = useState<{ x: number; y: number } | null>(null)
  const [windowContext, setWindowContext] = useState<{ x: number; y: number; windowId: string } | null>(null)
  const [switcher, setSwitcher] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [time, setTime] = useState("")
  const skipInitialHashSync = useRef(false)
  const [showDblClickHint, setShowDblClickHint] = useState(false)

  const active = windows.find((w: Window) => w.focused)
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null)
  const activeAppId = active
    ? kernel.runtime.getRunningApplication(active.processId)?.application.id ?? null
    : null

  const closePalette = useCallback(() => setPaletteOpen(false), [])
  const closeShortcuts = useCallback(() => setShortcutsOpen(false), [])
  const openPalette = useCallback(() => {
    setShortcutsOpen(false)
    setPaletteOpen(true)
    setMenu(false)
    setContext(null)
    setWindowContext(null)
    setSwitcher(false)
  }, [])
  const openShortcuts = useCallback(() => {
    setPaletteOpen(false)
    setShortcutsOpen(true)
  }, [])
  const paletteKeyShortcut = modKeyLabel === "⌘" ? "Meta+K" : "Control+K"

  useEffect(() => {
    const target = routeFromLocation()
    if (!target) return

    skipInitialHashSync.current = true
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${appIdToHash(target)}`,
    )
    kernel.runtime.launch(target)
  }, [kernel])

  useEffect(() => {
    const onHashChange = () => {
      const target = routeFromLocation()
      if (!target || target === activeAppId) return
      kernel.runtime.launch(target)
    }

    window.addEventListener("hashchange", onHashChange)
    return () => window.removeEventListener("hashchange", onHashChange)
  }, [kernel, activeAppId])

  useEffect(() => {
    document.title = active
      ? `${active.title} — Nikhil Mishra`
      : "Nikhil Mishra — Software Engineer"

    if (skipInitialHashSync.current) {
      skipInitialHashSync.current = false
      return
    }

    const targetHash = activeAppId ? appIdToHash(activeAppId) : "#/"
    if (
      window.location.hash !== targetHash &&
      (activeAppId || window.location.hash)
    ) {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}${
          activeAppId ? targetHash : ""
        }`,
      )
    }
  }, [active, activeAppId])

  useEffect(() => {
    const tick = () =>
      setTime(
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      )
    tick()
    const clock = setInterval(tick, 30000)
    return () => clearInterval(clock)
  }, [])

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const editable =
        !!target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setShortcutsOpen(false)
        setPaletteOpen((open) => !open)
        setMenu(false)
        setContext(null)
        setWindowContext(null)
        setSwitcher(false)
        return
      }

      if (e.key === "Escape") {
        setMenu(false)
        setContext(null)
        setWindowContext(null)
        setSwitcher(false)
        setPaletteOpen(false)
        setShortcutsOpen(false)
        return
      }

      if (paletteOpen || shortcutsOpen) return

      if (
        !editable &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        (e.key === "?" || (e.key === "/" && e.shiftKey))
      ) {
        e.preventDefault()
        setShortcutsOpen(true)
        setMenu(false)
        setContext(null)
        setWindowContext(null)
        return
      }

      if ((e.ctrlKey || e.metaKey) && e.code === "Space") {
        e.preventDefault()
        setMenu((m) => !m)
        setContext(null)
      } else if (e.altKey && e.key === "Tab") {
        e.preventDefault()
        setSwitcher(true)
        const list = [...windows].sort((a: Window, b: Window) => b.zIndex - a.zIndex)
        if (list.length) {
          const i = list.findIndex((w: Window) => w.id === active?.id)
          kernel.windowManager.focus(list[(i + 1) % list.length].id)
        }
      }
    }
    const up = (e: KeyboardEvent) => {
      if (e.key === "Alt") setSwitcher(false)
    }
    window.addEventListener("keydown", down)
    window.addEventListener("keyup", up)
    return () => {
      window.removeEventListener("keydown", down)
      window.removeEventListener("keyup", up)
    }
  }, [windows, active, kernel, paletteOpen, shortcutsOpen])

  useEffect(() => {
    const resize = () => {
      if (window.innerWidth < 768) return
      windows.forEach((w: Window) => {
        if (w.state === WindowState.Maximized) return
        const maxH = window.innerHeight - 64
        const width = Math.min(w.width, window.innerWidth)
        const height = Math.min(w.height, maxH)
        const x = Math.max(0, Math.min(w.x, window.innerWidth - width))
        const y = Math.max(0, Math.min(w.y, maxH - height))
        if (
          x !== w.x ||
          y !== w.y ||
          width !== w.width ||
          height !== w.height
        ) {
          kernel.windowManager.move(w.id, { x, y, width, height })
        }
      })
    }
    resize()
    window.addEventListener("resize", resize)
    return () => window.removeEventListener("resize", resize)
  }, [windows, kernel])

  // First-visit double-click hint
  useEffect(() => {
    const hasSeenHint = localStorage.getItem('desktop-dblclick-hint')
    if (!hasSeenHint) {
      setShowDblClickHint(true)
      localStorage.setItem('desktop-dblclick-hint', 'true')
      // Auto-hide after 8 seconds
      const timer = setTimeout(() => setShowDblClickHint(false), 8000)
      return () => clearTimeout(timer)
    }
  }, [])

  const launch = (id: string) => {
    kernel.runtime.launch(id)
    setMenu(false)
    setContext(null)
    setSearch("")
  }

  const onWindowContextMenu = (e: React.MouseEvent, windowId: string) => {
    e.preventDefault()
    e.stopPropagation()
    setWindowContext({
      x: Math.min(e.clientX, window.innerWidth - 210),
      y: Math.min(e.clientY, window.innerHeight - 190),
      windowId,
    })
  }

  const themeClass = uiSettings.theme === "dark" ? "theme-dark" : "theme-light"
  const accentClass = `accent-${uiSettings.accent}`
  const wallpaperClass = `wallpaper-${uiSettings.wallpaper}`
  const motionClass = !uiSettings.motion ? "reduce-motion" : ""

  useEffect(() => {
    document.documentElement.dataset.theme = uiSettings.theme
  }, [uiSettings.theme])

  return (
    <main
      className={`desktop font-sans antialiased ${themeClass} ${accentClass} ${wallpaperClass} ${motionClass}`}
      onContextMenu={(e) => {
        if (paletteOpen || shortcutsOpen) {
          e.preventDefault()
          return
        }
        if (
          (e.target as HTMLElement).closest(
            ".os-window, .taskbar, .start-menu",
          )
        )
          return
        e.preventDefault()
        setContext({
          x: Math.min(e.clientX, window.innerWidth - 210),
          y: Math.min(e.clientY, window.innerHeight - 190),
        })
      }}
      onPointerDown={(e) => {
        if (!(e.target as HTMLElement).closest(".desktop-icon"))
          setSelectedIcon(null)
        if (!(e.target as HTMLElement).closest(".context-menu")) {
          setContext(null)
          setWindowContext(null)
        }
        if (
          menu &&
          window.innerWidth < 768 &&
          !(e.target as HTMLElement).closest(".start-menu") &&
          !(e.target as HTMLElement).closest(".mobile-launcher")
        ) {
          setMenu(false)
        }
      }}
    >
      <div className="desktop-top">
        <div className="top-brand">
          <span className="brand-mark small">
            <Code2 size={16} />
          </span>
          <strong>
            PORTFOLIO<span className="accent-text">.OS</span>
          </strong>
          <span className="top-divider" />
          <span className="top-subtitle">A DEVELOPER WORKSPACE</span>
        </div>
        <div className="top-right">
          <span className="status-dot" /> SYSTEM ONLINE{" "}
          <span className="top-divider" />
          <span>{portfolio.name.toUpperCase()}</span>
          <button
            className="mobile-palette-trigger"
            aria-label="Open command palette"
            aria-haspopup="dialog"
            aria-keyshortcuts={paletteKeyShortcut}
            onClick={openPalette}
          >
            <Search size={16} />
          </button>
        </div>
      </div>
      <div className="wallpaper-word" aria-hidden="true" onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        const x = ((e.clientX - rect.left) / rect.width - 0.5) * 20
        const y = ((e.clientY - rect.top) / rect.height - 0.5) * 20
        e.currentTarget.style.setProperty('--wallpaper-x', `${x}px`)
        e.currentTarget.style.setProperty('--wallpaper-y', `${y}px`)
      }}>
        <span>BUILD<br/><span className="accent-text">WITH</span><br/>INTENT</span>
      </div>
      <div className="desktop-icons" aria-label="Desktop apps">
        {apps.slice(0, 8).map((app, index: number) => (
          <button
            key={app.id}
            className={`desktop-icon ${selectedIcon === app.id ? "is-selected" : ""}`}
            onDoubleClick={() => {
              setSelectedIcon(null)
              launch(app.id)
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                setSelectedIcon(null)
                launch(app.id)
              }
            }}
            onClick={() => {
              if (window.innerWidth < 768) {
                setSelectedIcon(null)
                launch(app.id)
              } else {
                setSelectedIcon(app.id)
              }
            }}
          >
            <span className={`desktop-icon-art icon-${index}`}>
              <AppIcon id={app.id} size={24} />
            </span>
            <span>{app.label}</span>
          </button>
        ))}
        {showDblClickHint && (
          <div className="dblclick-hint" role="status" aria-live="polite">
            Double-click to open
          </div>
        )}
      </div>
      <aside className="workspace-widget" aria-label="Workspace status">
        <div className="widget-header">
          <span className="tiny-label">WORKSPACE / STATUS</span>
          <Activity size={15} aria-hidden="true" />
        </div>
        <div className="widget-state">
          <span className="status-dot" />
          <strong>Workspace ready</strong>
        </div>
        <div className="widget-rows">
          <div>
            <span>Open apps</span>
            <strong>{windows.length.toString().padStart(2, "0")}</strong>
          </div>
          <div>
            <span>Appearance</span>
            <strong>{uiSettings.theme}</strong>
          </div>
        </div>
        <div className="widget-footer">
          LOCAL SESSION <span>●</span>
        </div>
      </aside>
      <DesktopCompanions
        showByte={uiSettings.showByte}
        showDuck={uiSettings.showDuck}
        active={activeAppId}
        setUI={setUI}
      />
      {windows.map((w: Window) => (
        <WindowHost key={w.id} window={w} onWindowContextMenu={onWindowContextMenu} />
      ))}
      {menu && (
        <div className="start-menu" role="dialog" aria-label="App launcher">
          <div className="menu-head">
            <div>
              <span className="tiny-label">YOUR WORKSPACE</span>
              <h2>
                Explore apps<span className="accent-text">.</span>
              </h2>
            </div>
            <button
              aria-label="Close app launcher"
              onClick={() => setMenu(false)}
            >
              <X size={18} />
            </button>
          </div>
          <label className="search-box">
            <Search size={17} />
            <input
              autoFocus
              aria-label="Search applications"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search applications..."
            />
            <kbd>ESC</kbd>
          </label>
          <button
            type="button"
            className="menu-command"
            onClick={() => {
              setMenu(false)
              openPalette()
            }}
          >
            <Search size={14} />
            <span>Search everything — apps, projects, files &amp; actions</span>
            <kbd>{modKeyLabel}K</kbd>
          </button>
          <div className="menu-label">
            ALL APPLICATIONS
            <span>
              {apps.filter((a) =>
                a.label.toLowerCase().includes(search.toLowerCase()),
              ).length}
              APPS
            </span>
          </div>
          <div className="app-grid">
            {apps
              .filter((a) =>
                a.label.toLowerCase().includes(search.toLowerCase()),
              )
              .map((app) => (
                <button key={app.id} onClick={() => launch(app.id)}>
                  <span className="menu-app-icon">
                    <AppIcon id={app.id} />
                  </span>
                  <span>
                    <strong>{app.label}</strong>
                    <small>{app.description}</small>
                  </span>
                </button>
              ))}
          </div>
          <div className="menu-footer">
            <span>
              <span className="status-dot" /> All systems operational
            </span>
            <span>v 1.0.0</span>
          </div>
        </div>
      )}
      {context && (
        <div
          className="context-menu"
          role="menu"
          style={{ left: context.x, top: context.y }}
        >
          <span>DESKTOP</span>
          <button role="menuitem" onClick={() => launch("projects")}>
            <LayoutGrid size={16} /> Open projects
          </button>
          <button role="menuitem" onClick={() => launch("terminal")}>
            <SquareTerminal size={16} /> Open terminal
          </button>
          <button role="menuitem" onClick={() => launch("settings")}>
            <Settings size={16} /> Personalize
          </button>
        </div>
      )}
      {windowContext && (
        <div
          className="context-menu"
          role="menu"
          style={{ left: windowContext.x, top: windowContext.y }}
        >
          <span>WINDOW</span>
          <button
            role="menuitem"
            onClick={() => {
              kernel.windowManager.minimize(windowContext.windowId)
              setWindowContext(null)
            }}
          >
            <Minus size={16} /> Minimize
          </button>
          <button
            role="menuitem"
            onClick={() => {
              const win = windows.find((w) => w.id === windowContext.windowId)
              if (win) {
                if (win.state === WindowState.Maximized) {
                  kernel.windowManager.restore(win.id)
                } else {
                  kernel.windowManager.maximize(win.id)
                }
              }
              setWindowContext(null)
            }}
          >
            <Maximize2 size={16} /> Maximize
          </button>
          <button
            role="menuitem"
            onClick={() => {
              const win = windows.find((w) => w.id === windowContext.windowId)
              if (win) {
                closeWindow(kernel, win.id, win.processId)
              }
              setWindowContext(null)
            }}
          >
            <X size={16} /> Close
          </button>
        </div>
      )}
      {switcher && (
        <div className="switcher" role="status">
          <span className="tiny-label">SWITCH APPLICATION</span>
          <div>
            {[...windows]
              .sort((a: Window, b: Window) => b.zIndex - a.zIndex)
              .map((w: Window) => {
                const WinIcon = w.icon as React.ComponentType<{ size?: number; strokeWidth?: number }> | undefined
                return (
                  <span
                    className={w.id === active?.id ? "selected" : ""}
                    key={w.id}
                  >
                    {WinIcon ? <WinIcon size={16} strokeWidth={1.6} /> : <span className="accent-text">&#9632;</span>}
                    {w.title}
                  </span>
                )
              })}
          </div>
        </div>
      )}
      {paletteOpen && (
        <CommandPalette
          onClose={closePalette}
          onOpenShortcuts={openShortcuts}
        />
      )}
      <ShortcutsOverlay open={shortcutsOpen} onClose={closeShortcuts} />
      <button
        className="mobile-launcher"
        aria-label="Open app launcher"
        onClick={() => setMenu((m) => !m)}
      >
        <LayoutGrid size={22} />
      </button>
      <footer className="taskbar">
        <button
          className={`start-button ${menu ? "selected" : ""}`}
          onClick={() => setMenu(!menu)}
          aria-expanded={menu}
        >
          <span className="start-logo">
            <LayoutGrid size={17} />
          </span>
          <strong>Start</strong>
          <ChevronDown size={13} />
        </button>
        <span className="task-divider" />
        <div className="task-apps">
          {windows.map((w: Window) => {
            const WinIcon = w.icon as React.ComponentType<{ size?: number; strokeWidth?: number }> | undefined
            return (
              <button
                key={w.id}
                className={`task-app ${
                  active?.id === w.id && w.state !== "Minimized" ? "active" : ""
                }`}
                onClick={() =>
                  active?.id === w.id && w.state !== "Minimized"
                    ? kernel.windowManager.minimize(w.id)
                    : kernel.windowManager.focus(w.id)
                }
              >
                <span className="task-app-icon">
                  {WinIcon ? <WinIcon size={16} strokeWidth={1.4} /> : <span className="accent-text">&#9632;</span>}
                </span>
                <span>{w.title}</span>
              </button>
            )
          })}
        </div>
        <div className="tray">
          <button
            className="palette-trigger"
            aria-label="Open command palette"
            aria-haspopup="dialog"
            aria-keyshortcuts={paletteKeyShortcut}
            onClick={openPalette}
          >
            <Search size={15} />
            <span>Command</span>
            <kbd>{modKeyLabel}K</kbd>
          </button>
          <button className="resume-download" onClick={downloadResume}>
            <ArrowDownToLine size={15} />
            <span>Download resume</span>
          </button>
          <span className="task-divider" />
          <button
            aria-label={`Switch to ${
              uiSettings.theme === "dark" ? "light" : "dark"
            } theme`}
            onClick={() =>
              setUI({
                theme: uiSettings.theme === "dark" ? "light" : "dark",
              })
            }
          >
            {uiSettings.theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <span className="tray-status">
            <span className="status-dot" />
          </span>
          <span className="clock">
            {time}
            <small>LOCAL TIME</small>
          </span>
          <MoreHorizontal size={16} />
        </div>
      </footer>
    </main>
  )
}
