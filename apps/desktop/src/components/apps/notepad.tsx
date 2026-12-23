'use client'

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react"
import { FilePlus2, Lock, Save, X } from "lucide-react"
import {
  ApplicationEvents,
  FileSystemEvents,
  FileType,
  type ApplicationLaunchRequest,
  type DirectoryEntry,
} from "@nebula/kernel"
import { useKernel } from "@/app/providers/KernelProvider"
import { useApplication, useOS } from "@/desktop/ApplicationProvider"

const LEGACY_KEY = "portfolio-os-notepad"
const DEFAULT_PATH = "/notes/notes.txt"

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong."
}

export function Notepad() {
  const kernel = useKernel()
  const os = useOS()
  const context = useApplication()
  const initialPath =
    typeof context.args?.path === "string" ? context.args.path : DEFAULT_PATH

  const [path, setPath] = useState(initialPath)
  const [text, setText] = useState("")
  const [savedText, setSavedText] = useState("")
  const [onDisk, setOnDisk] = useState(true)
  const [readOnly, setReadOnly] = useState(false)
  const [files, setFiles] = useState<string[]>([])
  const [error, setError] = useState("")
  const [status, setStatus] = useState("")
  const [saveAsOpen, setSaveAsOpen] = useState(false)
  const [saveAsPath, setSaveAsPath] = useState(initialPath)
  const dirty = text !== savedText || !onDisk
  const dirtyRef = useRef(dirty)
  const initialized = useRef(false)

  useEffect(() => {
    dirtyRef.current = dirty
  }, [dirty])

  const confirmDiscard = () =>
    !dirtyRef.current || window.confirm("Discard unsaved changes?")

  const loadFiles = useCallback(async () => {
    const found: string[] = []

    const walk = async (directory: string) => {
      let entries: readonly DirectoryEntry[]
      try {
        entries = await os.fs.list(directory)
      } catch {
        return
      }

      for (const entry of entries) {
        if (entry.type === FileType.Directory) {
          await walk(entry.path)
        } else if (entry.path.endsWith(".txt") || entry.path.endsWith(".md")) {
          found.push(entry.path)
        }
      }
    }

    await walk("/")
    setFiles(found.sort((a, b) => a.localeCompare(b)))
  }, [os.fs])

  const readInto = useCallback(
    async (target: string) => {
      try {
        const content = await os.fs.readFile(target)
        let protectedFile = false
        try {
          protectedFile = await os.fs.isReadOnly(target)
        } catch {
          // Treat unreadable metadata as writable best-effort.
        }
        setPath(target)
        setText(content)
        setSavedText(content)
        setOnDisk(true)
        setReadOnly(protectedFile)
        setSaveAsPath(target)
        setError("")
        setStatus("Opened")
      } catch (err) {
        setError(errorMessage(err))
      }
    },
    [os.fs],
  )

  useEffect(() => {
    if (initialized.current) return
    initialized.current = true
    let cancelled = false

    const init = async () => {
      let target = initialPath

      try {
        const legacy = localStorage.getItem(LEGACY_KEY)
        if (legacy !== null) {
          localStorage.removeItem(LEGACY_KEY)
          if (legacy && !(await os.fs.exists("/notes/notes.txt"))) {
            await os.fs.writeFile("/notes/notes.txt", legacy)
          }
          if (target === DEFAULT_PATH && legacy) {
            target = "/notes/notes.txt"
          }
        }
      } catch {
        // Legacy migration is best-effort.
      }

      try {
        if (!(await os.fs.exists(target))) {
          await os.fs.writeFile(target, "")
        }
      } catch (err) {
        if (!cancelled) setError(errorMessage(err))
      }

      if (cancelled) return
      await readInto(target)
      await loadFiles()
    }

    void init()
    return () => {
      cancelled = true
    }
  }, [initialPath, loadFiles, os.fs, readInto])

  useEffect(() => {
    const unsubscribeFs = kernel.eventBus.subscribe(
      FileSystemEvents.Changed,
      () => {
        void loadFiles()
      },
    )

    const unsubscribeLaunch = kernel.eventBus.subscribe<ApplicationLaunchRequest>(
      ApplicationEvents.LaunchRequested,
      (request) => {
        if (request.applicationId !== "notepad") return
        const next = request.args?.path
        if (typeof next !== "string" || next === path) return
        if (!confirmDiscard()) return
        void readInto(next)
      },
    )

    return () => {
      unsubscribeFs()
      unsubscribeLaunch()
    }
  }, [kernel, loadFiles, path, readInto])

  const save = useCallback(async () => {
    if (readOnly) {
      setError(`"${path}" is read-only. Use Save as to make an editable copy.`)
      return false
    }
    try {
      await os.fs.writeFile(path, text)
      setSavedText(text)
      setOnDisk(true)
      setError("")
      setStatus("Saved")
      return true
    } catch (err) {
      setError(errorMessage(err))
      return false
    }
  }, [os.fs, path, readOnly, text])

  const switchTo = (next: string) => {
    if (!next || next === path) return true
    if (!confirmDiscard()) return false
    void readInto(next)
    return true
  }

  const newFile = async () => {
    if (!confirmDiscard()) return
    let candidate = "/notes/untitled.txt"
    let index = 2
    try {
      while (await os.fs.exists(candidate)) {
        candidate = `/notes/untitled-${index}.txt`
        index += 1
      }
    } catch {
      // Fall back to the first candidate.
    }
    setPath(candidate)
    setText("")
    setSavedText("")
    setOnDisk(false)
    setReadOnly(false)
    setSaveAsPath(candidate)
    setSaveAsOpen(false)
    setError("")
    setStatus("New file")
  }

  const submitSaveAs = async (event: FormEvent) => {
    event.preventDefault()
    let target = saveAsPath.trim()
    if (!target) return
    if (!target.startsWith("/")) target = `/${target}`
    try {
      await os.fs.writeFile(target, text)
      setPath(target)
      setSavedText(text)
      setOnDisk(true)
      setReadOnly(false)
      setSaveAsPath(target)
      setSaveAsOpen(false)
      setError("")
      setStatus("Saved")
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <div className="notepad">
      <div className="notepad-toolbar">
        <div className="notepad-file-group">
          <label className="notepad-file">
            <span className="tiny-label">FILE</span>
            <select
              aria-label="Open text file"
              value={path}
              onChange={(event) => {
                const next = event.target.value
                if (!switchTo(next)) event.target.value = path
              }}
            >
              {!files.includes(path) && <option value={path}>{path}</option>}
              {files.map((file) => (
                <option key={file} value={file}>
                  {file}
                </option>
              ))}
            </select>
          </label>
          {readOnly && (
            <span className="notepad-readonly">
              <Lock size={11} /> Read-only
            </span>
          )}
        </div>
        <div className="notepad-actions">
          <button type="button" onClick={() => void newFile()}>
            <FilePlus2 size={14} /> New
          </button>
          <button
            type="button"
            onClick={() => {
              setSaveAsPath(
                readOnly
                  ? `/notes/${path.split("/").pop() || "untitled.txt"}`
                  : path,
              )
              setSaveAsOpen((open) => !open)
            }}
          >
            Save as…
          </button>
          <button
            type="button"
            className="notepad-save"
            disabled={!dirty || readOnly}
            onClick={() => void save()}
          >
            <Save size={14} /> Save
          </button>
        </div>
      </div>

      {saveAsOpen && (
        <form className="notepad-save-as" onSubmit={submitSaveAs}>
          <span className="tiny-label">SAVE AS</span>
          <input
            autoFocus
            aria-label="File path"
            value={saveAsPath}
            onChange={(event) => setSaveAsPath(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setSaveAsOpen(false)
            }}
          />
          <button type="submit" className="primary-button">
            Save
          </button>
          <button
            type="button"
            className="secondary-button"
            aria-label="Cancel save as"
            onClick={() => setSaveAsOpen(false)}
          >
            <X size={15} />
          </button>
        </form>
      )}

      {error && (
        <p className="notepad-error" role="alert">
          {error}
        </p>
      )}

      <textarea
        aria-label="Notes"
        aria-readonly={readOnly}
        readOnly={readOnly}
        placeholder="A little space for your thoughts..."
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
            event.preventDefault()
            if (!readOnly) void save()
          }
        }}
      />
      <div className="utility-footer">
        <span>
          {path} ·{" "}
          {readOnly
            ? "READ-ONLY"
            : dirty
              ? "UNSAVED CHANGES"
              : "SAVED"}
          {status ? ` · ${status.toUpperCase()}` : ""}
        </span>
        <span>{text.length} CHARACTERS</span>
      </div>
    </div>
  )
}
