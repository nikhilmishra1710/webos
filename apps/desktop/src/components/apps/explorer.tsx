'use client'

import { ChevronRight, FileText, Folder, Grid2X2, List, TerminalSquare } from "lucide-react"
import { useCallback, useEffect, useState } from "react"
import { type DirectoryEntry, FileType } from "@nebula/kernel"
import { useKernel } from "@/app/providers/KernelProvider"
import { useOS } from "@/desktop/ApplicationProvider"
import { downloadResume } from "@/lib/resume"

type Entry = {
  name: string
  type: "folder" | "file"
  path: string
}

export function Explorer() {
  const kernel = useKernel()
  const os = useOS()
  const [path, setPath] = useState("/")
  const [list, setList] = useState(false)
  const [entries, setEntries] = useState<Entry[]>([])

  const loadEntries = useCallback(async () => {
    try {
      const items = await os.fs.list(path)
      setEntries(
        (items as DirectoryEntry[]).map((e) => ({
          name: e.name,
          type: e.type === FileType.Directory ? "folder" : "file",
          path: e.path,
        }))
      )
    } catch {}
  }, [os.fs, path])

  useEffect(() => {
    loadEntries()
  }, [loadEntries])

  const launch = (id: string) => {
    kernel.runtime.launch(id)
  }

  const enter = (entry: Entry) => {
    if (entry.type === "folder") {
      setPath(entry.path)
      return
    }
    if (entry.path === "/about.md") launch("welcome")
    else if (entry.path === "/resume.pdf") launch("resume")
    else if (entry.path === "/contact.txt") launch("contact")
    else if (entry.path === "/notes/readme.txt") launch("notepad")
    else if (entry.path.startsWith("/projects/")) {
      const id = entry.name.replace(/\.md$/, "")
      launch(`project:${id}`)
    }
  }

  return (
    <div className="explorer">
      <aside className="explorer-sidebar">
        <span className="tiny-label">WORKSPACE</span>
        <button
          className={path === "/" ? "selected" : ""}
          onClick={() => setPath("/")}
        >
          <Folder size={16} /> Home
        </button>
        <button
          className={path === "/projects" ? "selected" : ""}
          onClick={() => setPath("/projects")}
        >
          <Folder size={16} /> Projects
        </button>
        <button
          className={path === "/notes" ? "selected" : ""}
          onClick={() => setPath("/notes")}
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
            <button onClick={() => setPath("/")}>Home</button>
            {path !== "/" && (
              <>
                <ChevronRight size={14} />
                <span>{path.slice(1)}</span>
              </>
            )}
          </div>
          <div>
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
          <h2>{path === "/" ? "Home" : path.slice(1)}<span className="accent-text">.</span></h2>
          <div className={list ? "file-list" : "file-grid"}>
            {entries.map((entry) => (
              <button
                key={entry.name}
                onDoubleClick={() => enter(entry)}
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
                  ) : (
                    <FileText size={25} />
                  )}
                </span>
                <span>
                  <strong>{entry.name}</strong>
                  <small>{entry.type === "folder" ? "Folder" : "Document"}</small>
                </span>
              </button>
            ))}
          </div>
          <p className="explorer-hint">Double-click a file to open it.</p>
        </div>
      </div>
    </div>
  )
}
