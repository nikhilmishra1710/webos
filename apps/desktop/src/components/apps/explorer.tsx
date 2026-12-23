'use client'

import {
  Check,
  ChevronRight,
  FilePlus2,
  FileText,
  Folder,
  FolderPlus,
  Grid2X2,
  List,
  Lock,
  MoreVertical,
  Pencil,
  TerminalSquare,
  Trash2,
  X,
} from "lucide-react"
import { useCallback, useEffect, useState, type FormEvent } from "react"
import {
  FileSystemEvents,
  FileType,
  type DirectoryEntry,
} from "@nebula/kernel"
import { useKernel } from "@/app/providers/KernelProvider"
import { useOS } from "@/desktop/ApplicationProvider"
import { downloadResume } from "@/lib/resume"
import { appForFilePath } from "@/lib/files"
import { type AppId } from "@/data/portfolio"

type Entry = {
  name: string
  type: "folder" | "file"
  path: string
  readOnly: boolean
}

type ContextMenuState = {
  x: number
  y: number
  entry: Entry
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong."
}

export function Explorer() {
  const kernel = useKernel()
  const os = useOS()
  const [path, setPath] = useState("/")
  const [list, setList] = useState(false)
  const [entries, setEntries] = useState<Entry[]>([])
  const [creating, setCreating] = useState<"file" | "folder" | null>(null)
  const [newName, setNewName] = useState("")
  const [renaming, setRenaming] = useState<Entry | null>(null)
  const [renameValue, setRenameValue] = useState("")
  const [menu, setMenu] = useState<ContextMenuState | null>(null)
  const [error, setError] = useState("")

  const fetchEntries = useCallback(async () => {
    const items = await os.fs.list(path)
    return (items as DirectoryEntry[]).map((e) => ({
      name: e.name,
      type: e.type === FileType.Directory ? "folder" : "file",
      path: e.path,
      readOnly: Boolean(e.readOnly),
    })) as Entry[]
  }, [os.fs, path])

  const loadEntries = useCallback(async () => {
    try {
      setEntries(await fetchEntries())
    } catch (err) {
      setError(errorMessage(err))
    }
  }, [fetchEntries])

  useEffect(() => {
    let active = true
    fetchEntries().then(
      (items) => {
        if (active) setEntries(items)
      },
      (err) => {
        if (active) setError(errorMessage(err))
      },
    )
    return () => {
      active = false
    }
  }, [fetchEntries])

  useEffect(() => {
    return kernel.eventBus.subscribe(FileSystemEvents.Changed, () => {
      void loadEntries()
    })
  }, [kernel, loadEntries])

  useEffect(() => {
    if (!menu) return
    const close = (event: PointerEvent) => {
      if (!(event.target as HTMLElement).closest(".context-menu")) {
        setMenu(null)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenu(null)
    }
    window.addEventListener("pointerdown", close)
    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.removeEventListener("pointerdown", close)
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [menu])

  const openContextMenu = (
    event: React.MouseEvent,
    entry: Entry,
  ) => {
    event.preventDefault()
    event.stopPropagation()
    const windowElement = (event.currentTarget as HTMLElement).closest(
      ".os-window",
    ) as HTMLElement | null
    const rect = windowElement?.getBoundingClientRect()
    setMenu({
      x: event.clientX - (rect?.left ?? 0),
      y: event.clientY - (rect?.top ?? 0),
      entry,
    })
  }

  const openMenuAtButton = (event: React.MouseEvent, entry: Entry) => {
    event.stopPropagation()
    const windowElement = (event.currentTarget as HTMLElement).closest(
      ".os-window",
    ) as HTMLElement | null
    const rect = windowElement?.getBoundingClientRect()
    const buttonRect = (event.currentTarget as HTMLElement).getBoundingClientRect()
    setMenu({
      x: buttonRect.left - (rect?.left ?? 0),
      y: buttonRect.bottom - (rect?.top ?? 0) + 4,
      entry,
    })
  }

  const launch = (id: string) => {
    kernel.runtime.launch(id as AppId)
  }

  const enter = (entry: Entry) => {
    setMenu(null)
    if (entry.type === "folder") {
      setPath(entry.path)
      setError("")
      return
    }
    const appId = appForFilePath(entry.path)
    if (appId) {
      kernel.runtime.launch(
        appId as AppId,
        appId === "notepad" ? { args: { path: entry.path } } : undefined,
      )
    }
  }

  const createEntry = async (event: FormEvent) => {
    event.preventDefault()
    const name = newName.trim()
    if (!name || !creating) return
    const target = `${path === "/" ? "" : path}/${name}`
    try {
      if (creating === "folder") {
        await os.fs.mkdir(target)
      } else {
        await os.fs.touch(target)
      }
      setNewName("")
      setCreating(null)
      setError("")
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const submitRename = async (event: FormEvent) => {
    event.preventDefault()
    if (!renaming) return
    try {
      await os.fs.rename(renaming.path, renameValue)
      setRenaming(null)
      setRenameValue("")
      setError("")
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const deleteEntry = async (entry: Entry) => {
    setMenu(null)
    if (entry.readOnly) {
      setError(`"${entry.name}" is read-only.`)
      return
    }
    if (!window.confirm(`Delete "${entry.name}"?`)) return
    try {
      await os.fs.remove(entry.path)
      setError("")
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const startRename = (entry: Entry) => {
    if (entry.readOnly) {
      setMenu(null)
      setError(`"${entry.name}" is read-only.`)
      return
    }
    setRenaming(entry)
    setRenameValue(entry.name)
    setMenu(null)
    setError("")
  }

  const startCreating = (type: "file" | "folder") => {
    setCreating(type)
    setNewName("")
    setRenaming(null)
    setError("")
  }

  const goTo = (next: string) => {
    setPath(next)
    setCreating(null)
    setMenu(null)
    setRenaming(null)
    setRenameValue("")
    setError("")
  }

  return (
    <div
      className="explorer"
      onPointerDown={(event) => {
        if (!(event.target as HTMLElement).closest(".context-menu")) {
          setMenu(null)
        }
      }}
    >
      <aside className="explorer-sidebar">
        <span className="tiny-label">WORKSPACE</span>
        <button
          className={path === "/" ? "selected" : ""}
          onClick={() => goTo("/")}
        >
          <Folder size={16} /> Home
        </button>
        <button
          className={path === "/projects" ? "selected" : ""}
          onClick={() => goTo("/projects")}
        >
          <Folder size={16} /> Projects
        </button>
        <button
          className={path === "/writing" ? "selected" : ""}
          onClick={() => goTo("/writing")}
        >
          <Folder size={16} /> Writing
        </button>
        <button
          className={path === "/notes" ? "selected" : ""}
          onClick={() => goTo("/notes")}
        >
          <Folder size={16} /> Notes
        </button>
        <span className="tiny-label sidebar-lower">QUICK ACCESS</span>
        <button onClick={() => launch("terminal")}>
          <TerminalSquare size={16} /> Terminal
        </button>
        <button onClick={downloadResume}>
          <FileText size={16} /> Download resume
        </button>
      </aside>
      <div className="explorer-main">
        <div className="explorer-toolbar">
          <div>
            <button onClick={() => goTo("/")}>Home</button>
            {path !== "/" && (
              <>
                <ChevronRight size={14} />
                <span>{path.slice(1)}</span>
              </>
            )}
          </div>
          <div>
            <button
              className="explorer-new"
              onClick={() => startCreating("file")}
              aria-label="New file"
            >
              <FilePlus2 size={16} /> <span>New file</span>
            </button>
            <button
              className="explorer-new"
              onClick={() => startCreating("folder")}
              aria-label="New folder"
            >
              <FolderPlus size={16} /> <span>Folder</span>
            </button>
            <button
              aria-label="Grid view"
              className={!list ? "selected" : ""}
              onClick={() => setList(false)}
            >
              <Grid2X2 size={16} />
            </button>
            <button
              aria-label="List view"
              className={list ? "selected" : ""}
              onClick={() => setList(true)}
            >
              <List size={16} />
            </button>
          </div>
        </div>
        <div className="explorer-content">
          <span className="eyebrow">
            {path === "/" ? "YOUR FILES" : path.slice(1).toUpperCase()} /{" "}
            {entries.length} ITEMS
          </span>
          <h2>
            {path === "/" ? "Home" : path.slice(1)}
            <span className="accent-text">.</span>
          </h2>

          {creating && (
            <form className="explorer-create" onSubmit={createEntry}>
              <span className="tiny-label">
                {creating === "file" ? "NEW FILE" : "NEW FOLDER"}
              </span>
              <input
                autoFocus
                aria-label={creating === "file" ? "File name" : "Folder name"}
                placeholder={creating === "file" ? "notes.txt" : "ideas"}
                value={newName}
                onChange={(event) => setNewName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    setCreating(null)
                    setNewName("")
                  }
                }}
              />
              <button type="submit" className="primary-button">
                Create
              </button>
              <button
                type="button"
                className="secondary-button"
                aria-label="Cancel"
                onClick={() => {
                  setCreating(null)
                  setNewName("")
                }}
              >
                <X size={15} />
              </button>
            </form>
          )}

          {error && (
            <p className="explorer-error" role="alert">
              {error}
            </p>
          )}

          <div className={list ? "file-list" : "file-grid"}>
            {entries.map((entry) => (
              <div className="file-entry" key={entry.path}>
                {renaming?.path === entry.path ? (
                  <form className="file-entry-rename" onSubmit={submitRename}>
                    <input
                      autoFocus
                      aria-label={`Rename ${entry.name}`}
                      value={renameValue}
                      onChange={(event) => setRenameValue(event.target.value)}
                      onFocus={(event) => event.currentTarget.select()}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") {
                          setRenaming(null)
                          setRenameValue("")
                        }
                      }}
                    />
                    <button type="submit" aria-label="Confirm rename">
                      <Check size={14} />
                    </button>
                    <button
                      type="button"
                      aria-label="Cancel rename"
                      onClick={() => {
                        setRenaming(null)
                        setRenameValue("")
                      }}
                    >
                      <X size={14} />
                    </button>
                  </form>
                ) : (
                  <>
                    <button
                      className="file-entry-open"
                      aria-label={`${entry.name}${entry.readOnly ? " (read-only)" : ""}`}
                      onDoubleClick={() => enter(entry)}
                      onContextMenu={(event) => openContextMenu(event, entry)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") enter(entry)
                      }}
                      onClick={() => {
                        if (window.innerWidth < 768) enter(entry)
                      }}
                    >
                      <span className="file-icon">
                        {entry.type === "folder" ? (
                          <Folder size={25} />
                        ) : entry.readOnly ? (
                          <Lock size={25} />
                        ) : (
                          <FileText size={25} />
                        )}
                      </span>
                      <span>
                        <strong>{entry.name}</strong>
                        <small>
                          {entry.type === "folder"
                            ? "Folder"
                            : entry.readOnly
                              ? "Read-only"
                              : "Document"}
                        </small>
                      </span>
                    </button>
                    <button
                      className="file-entry-more"
                      aria-label={`Actions for ${entry.name}`}
                      onClick={(event) => openMenuAtButton(event, entry)}
                    >
                      <MoreVertical size={14} />
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
          <p className="explorer-hint">
            Double-click a file to open it. Right-click writable files for
            rename and delete; locked files are read-only.
          </p>
        </div>
      </div>
      {menu && (
        <div
          className="context-menu explorer-context-menu"
          role="menu"
          style={{ left: menu.x, top: menu.y }}
        >
          <span>{menu.entry.readOnly ? "READ-ONLY FILE" : "FILE ACTIONS"}</span>
          <button
            role="menuitem"
            onClick={() => {
              setMenu(null)
              enter(menu.entry)
            }}
          >
            {menu.entry.type === "folder" ? (
              <Folder size={15} />
            ) : (
              <FileText size={15} />
            )}{" "}
            Open
          </button>
          {!menu.entry.readOnly && (
            <>
              <button role="menuitem" onClick={() => startRename(menu.entry)}>
                <Pencil size={15} /> Rename
              </button>
              <button
                role="menuitem"
                onClick={() => void deleteEntry(menu.entry)}
              >
                <Trash2 size={15} /> Delete
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
