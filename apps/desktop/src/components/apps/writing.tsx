'use client'

import {
  ArrowLeft,
  ArrowRight,
  FilePlus2,
  PenLine,
  Save,
  Trash2,
} from "lucide-react"
import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react"
import {
  FileSystemEvents,
  FileType,
  type DirectoryEntry,
} from "@nebula/kernel"
import { useKernel } from "@/app/providers/useKernel"
import { useOS } from "@/desktop/useApplication"
import { findWritingPiece, writing, type WritingPiece } from "@/data/writing"

const NOTES_DIR = "/notes/writing"

type Block =
  | { type: "heading"; level: 1 | 2 | 3; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] }
  | { type: "quote"; text: string }

type NoteDraft = {
  originalPath: string | null
  fileName: string
  content: string
  savedContent: string
}

type ViewingNote = {
  path: string
  name: string
  content: string
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong."
}

function noteTitle(name: string) {
  return name.replace(/\.(md|txt)$/i, "").replace(/[-_]+/g, " ") || "Untitled"
}

function formatDate(date: Date) {
  const value = new Date(date)
  if (Number.isNaN(value.getTime())) return ""
  return value.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = []
  const lines = source.replace(/\r\n/g, "\n").split("\n")

  let paragraph: string[] = []
  let list: string[] = []
  let quote: string[] = []

  const flush = () => {
    if (paragraph.length) {
      blocks.push({ type: "paragraph", text: paragraph.join(" ") })
      paragraph = []
    }
    if (list.length) {
      blocks.push({ type: "list", items: list })
      list = []
    }
    if (quote.length) {
      blocks.push({ type: "quote", text: quote.join(" ") })
      quote = []
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.trim()

    if (!line) {
      flush()
      continue
    }

    const heading = /^(#{1,3})\s+(.*)$/.exec(line)
    if (heading) {
      flush()
      blocks.push({
        type: "heading",
        level: heading[1].length as 1 | 2 | 3,
        text: heading[2].trim(),
      })
      continue
    }

    if (line.startsWith("- ")) {
      if (paragraph.length || quote.length) flush()
      list.push(line.slice(2).trim())
      continue
    }

    if (line.startsWith("> ")) {
      if (paragraph.length || list.length) flush()
      quote.push(line.slice(2).trim())
      continue
    }

    if (list.length || quote.length) flush()
    paragraph.push(line)
  }

  flush()
  return blocks
}

function ArticleBody({ content }: { content: string }) {
  const blocks = parseMarkdown(content)
  const body =
    blocks[0]?.type === "heading" && blocks[0].level === 1
      ? blocks.slice(1)
      : blocks

  return (
    <div className="writing-article">
      {body.map((block, index) => {
        if (block.type === "heading") {
          if (block.level === 2) return <h2 key={index}>{block.text}</h2>
          if (block.level === 3) return <h3 key={index}>{block.text}</h3>
          return <h1 key={index}>{block.text}</h1>
        }
        if (block.type === "list") {
          return (
            <ul key={index}>
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{item}</li>
              ))}
            </ul>
          )
        }
        if (block.type === "quote") {
          return <blockquote key={index}>{block.text}</blockquote>
        }
        return <p key={index}>{block.text}</p>
      })}
    </div>
  )
}

function WritingMeta({ piece }: { piece: WritingPiece }) {
  return (
    <div className="writing-meta">
      <span>{piece.date}</span>
      <span>{piece.readingTime}</span>
      <span>BY NIKHIL MISHRA</span>
    </div>
  )
}

export function Writing() {
  const kernel = useKernel()
  const os = useOS()
  const [notes, setNotes] = useState<DirectoryEntry[]>([])
  const [draft, setDraft] = useState<NoteDraft | null>(null)
  const [viewing, setViewing] = useState<ViewingNote | null>(null)
  const [preview, setPreview] = useState(false)
  const [error, setError] = useState("")

  const refreshNotes = useCallback(async () => {
    try {
      const entries = await os.fs.list(NOTES_DIR)
      setNotes(
        entries.filter(
          (entry) => entry.type === FileType.File && !entry.readOnly,
        ),
      )
    } catch {
      setNotes([])
    }
  }, [os.fs])

  useEffect(() => {
    let active = true
    os.fs.list(NOTES_DIR).then(
      (entries) => {
        if (!active) return
        setNotes(
          entries.filter(
            (entry) => entry.type === FileType.File && !entry.readOnly,
          ),
        )
      },
      () => {
        if (active) setNotes([])
      },
    )
    return () => {
      active = false
    }
  }, [os.fs])

  useEffect(() => {
    return kernel.eventBus.subscribe(FileSystemEvents.Changed, () => {
      void refreshNotes()
    })
  }, [kernel, refreshNotes])

  const draftDirty =
    draft !== null &&
    (draft.content !== draft.savedContent ||
      (draft.originalPath === null &&
        (draft.fileName.trim() !== "" || draft.content !== "")))

  const confirmDiscard = () =>
    !draftDirty || window.confirm("Discard unsaved changes?")

  const startNewNote = () => {
    if (!confirmDiscard()) return
    setViewing(null)
    setDraft({
      originalPath: null,
      fileName: "",
      content: "",
      savedContent: "",
    })
    setPreview(false)
    setError("")
  }

  const cancelDraft = () => {
    if (!confirmDiscard()) return
    setDraft(null)
    setPreview(false)
    setError("")
  }

  const editViewing = () => {
    if (!viewing) return
    setDraft({
      originalPath: viewing.path,
      fileName: viewing.name,
      content: viewing.content,
      savedContent: viewing.content,
    })
    setViewing(null)
    setPreview(false)
    setError("")
  }

  const openNote = async (entry: DirectoryEntry) => {
    if (!confirmDiscard()) return
    try {
      const content = await os.fs.readFile(entry.path)
      setViewing({ path: entry.path, name: entry.name, content })
      setDraft(null)
      setError("")
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const saveDraft = async (event: FormEvent) => {
    event.preventDefault()
    if (!draft) return
    let name = draft.fileName.trim()
    if (!name) {
      setError("Give the note a file name.")
      return
    }
    if (name.includes("/") || name.includes("\\") || name === "." || name === "..") {
      setError("File names cannot include slashes or be . or ..")
      return
    }
    if (!/\.(md|txt)$/i.test(name)) name = `${name}.md`
    const target = `${NOTES_DIR}/${name}`

    try {
      if (!(await os.fs.exists(NOTES_DIR))) {
        await os.fs.mkdir(NOTES_DIR)
      }
      if (draft.originalPath !== target && (await os.fs.exists(target))) {
        setError(`"${name}" already exists.`)
        return
      }
      await os.fs.writeFile(target, draft.content)
      if (draft.originalPath && draft.originalPath !== target) {
        await os.fs.remove(draft.originalPath)
      }
      setViewing({ path: target, name, content: draft.content })
      setDraft(null)
      setPreview(false)
      setError("")
      await refreshNotes()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const deleteNote = async (target: { path: string; name: string }) => {
    if (!window.confirm(`Delete "${noteTitle(target.name)}"?`)) return
    try {
      await os.fs.remove(target.path)
      setViewing(null)
      setDraft(null)
      setError("")
      await refreshNotes()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <div className="app-page writing-page">
      {draft ? (
        <form className="writing-note-editor" onSubmit={saveDraft}>
          <button type="button" className="writing-back" onClick={cancelDraft}>
            <ArrowLeft size={14} /> All writing
          </button>
          <span className="eyebrow">
            FIELD NOTES / {draft.originalPath ? "EDIT NOTE" : "NEW NOTE"}
          </span>
          <h2 className="writing-note-heading">
            {draft.originalPath ? "Edit note" : "Write a note"}
            <span className="accent-text">.</span>
          </h2>

          <label className="writing-note-file">
            <span className="tiny-label">FILE NAME</span>
            <input
              autoFocus={draft.originalPath === null}
              aria-label="Note file name"
              placeholder="field-note.md"
              value={draft.fileName}
              onChange={(event) =>
                setDraft({ ...draft, fileName: event.target.value })
              }
            />
          </label>

          <div className="writing-note-toolbar">
            <div className="writing-note-tabs">
              <button
                type="button"
                className={!preview ? "selected" : ""}
                onClick={() => setPreview(false)}
              >
                Write
              </button>
              <button
                type="button"
                className={preview ? "selected" : ""}
                onClick={() => setPreview(true)}
              >
                Preview
              </button>
            </div>
            <div className="writing-note-actions">
              {draft.originalPath && (
                <button
                  type="button"
                  className="secondary-button danger-button"
                  onClick={() =>
                    void deleteNote({
                      path: draft.originalPath!,
                      name: draft.fileName,
                    })
                  }
                >
                  <Trash2 size={14} /> Delete
                </button>
              )}
              <button
                type="button"
                className="secondary-button"
                onClick={cancelDraft}
              >
                Cancel
              </button>
              <button type="submit" className="primary-button">
                <Save size={14} /> Save note
              </button>
            </div>
          </div>

          {error && (
            <p className="notepad-error" role="alert">
              {error}
            </p>
          )}

          {preview ? (
            <div className="writing-note-preview">
              {draft.content.trim() ? (
                <ArticleBody content={draft.content} />
              ) : (
                <p className="writing-notes-empty">
                  Nothing to preview yet. Switch to Write and start typing.
                </p>
              )}
            </div>
          ) : (
            <textarea
              className="writing-note-textarea"
              aria-label="Note content"
              placeholder="Start writing in Markdown. Use # headings, - lists, or > quotes."
              value={draft.content}
              onChange={(event) =>
                setDraft({ ...draft, content: event.target.value })
              }
            />
          )}
          <p className="writing-note-hint">
            Saved to {NOTES_DIR} in the workspace filesystem.
          </p>
        </form>
      ) : viewing ? (
        <div className="writing-note-view">
          <button
            className="writing-back"
            onClick={() => {
              setViewing(null)
              setError("")
            }}
          >
            <ArrowLeft size={14} /> All writing
          </button>
          <span className="eyebrow">FIELD NOTES / NOTE</span>
          <h1 className="writing-title">{noteTitle(viewing.name)}</h1>
          <div className="writing-meta">
            <span>{viewing.name}</span>
            <span>LOCAL FIELD NOTE</span>
          </div>
          {error && (
            <p className="notepad-error" role="alert">
              {error}
            </p>
          )}
          {viewing.content.trim() ? (
            <ArticleBody content={viewing.content} />
          ) : (
            <p className="writing-notes-empty">This note is empty.</p>
          )}
          <div className="writing-actions">
            <button
              className="primary-button"
              onClick={editViewing}
            >
              <PenLine size={14} /> Edit note
            </button>
            <button
              className="secondary-button danger-button"
              onClick={() => void deleteNote(viewing)}
            >
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="page-heading">
            <div>
              <span className="eyebrow">WRITING / FIELD NOTES</span>
              <h2>
                Notes from<br />
                the build<span className="accent-text">.</span>
              </h2>
              <p>
                Short essays on systems, performance, and the craft of making
                software.
              </p>
            </div>
            <span className="heading-count">
              {writing.length.toString().padStart(2, "0")} / ESSAYS
            </span>
          </div>
          <div className="writing-grid">
            {writing.map((piece, index) => (
              <article className="writing-card" key={piece.slug}>
                <button
                  className="writing-card-open"
                  onClick={() =>
                    kernel.runtime.launch(`writing:${piece.slug}`)
                  }
                  aria-label={`Read ${piece.title}`}
                >
                  <span className="writing-card-top">
                    <span className="writing-card-number">
                      {(index + 1).toString().padStart(2, "0")}
                    </span>
                    <span>{piece.date}</span>
                  </span>
                  <h3>{piece.title}</h3>
                  <p>{piece.subtitle}</p>
                  <div className="tags">
                    {piece.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                  <span className="writing-card-read">
                    Read essay <ArrowRight size={13} />
                  </span>
                </button>
              </article>
            ))}
          </div>

          <section className="writing-notes">
            <div className="writing-notes-head">
              <div>
                <span className="eyebrow">FIELD NOTES / YOUR WRITING</span>
                <h3>
                  Your field notes<span className="accent-text">.</span>
                </h3>
                <p>
                  Writable notes saved to {NOTES_DIR}. Published essays above
                  stay read-only.
                </p>
              </div>
              <button className="primary-button" onClick={startNewNote}>
                <FilePlus2 size={14} /> New note
              </button>
            </div>

            {error && (
              <p className="notepad-error" role="alert">
                {error}
              </p>
            )}

            {notes.length === 0 ? (
              <p className="writing-notes-empty">
                No field notes yet. Create one and it will appear here as a
                Markdown file in your workspace.
              </p>
            ) : (
              <div className="writing-notes-grid">
                {notes.map((note) => (
                  <article className="writing-note-card" key={note.path}>
                    <button
                      onClick={() => void openNote(note)}
                      aria-label={`Open ${noteTitle(note.name)}`}
                    >
                      <span className="writing-card-top">
                        <span className="writing-card-number">NOTE</span>
                        <span>{formatDate(note.modifiedAt)}</span>
                      </span>
                      <h4>{noteTitle(note.name)}</h4>
                      <small>{note.name}</small>
                      <span className="writing-card-read">
                        Read note <ArrowRight size={13} />
                      </span>
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}

export function WritingDetail({ slug }: { slug: string }) {
  const kernel = useKernel()
  const piece = findWritingPiece(slug)

  if (!piece) {
    return (
      <div className="app-page detail-page">
        <span className="eyebrow">WRITING / NOT FOUND</span>
        <h2>
          Essay not found<span className="accent-text">.</span>
        </h2>
        <p>This note may have moved, or the link is no longer valid.</p>
        <button
          onClick={() => kernel.runtime.launch("writing")}
          className="secondary-button"
          style={{ marginTop: 24 }}
        >
          <ArrowLeft size={15} /> Back to writing
        </button>
      </div>
    )
  }

  const others = writing.filter((entry) => entry.slug !== piece.slug)

  return (
     <div className="app-page detail-page writing-detail" style={{ overflow: "hidden" }}>
       <button
         className="writing-back"
         onClick={() => kernel.runtime.launch("writing")}
       >
         <ArrowLeft size={14} /> All writing
       </button>
       <span className="eyebrow">WRITING / {piece.tags[0]?.toUpperCase()}</span>
       <h1 className="writing-title">{piece.title}</h1>
       <p className="detail-lead">{piece.subtitle}</p>
       <WritingMeta piece={piece} />
       <div className="tags writing-tags">
         {piece.tags.map((tag) => (
           <span key={tag}>{tag}</span>
         ))}
       </div>
       <div className="writing-article-scroll" style={{
         flex: "1",
         overflowY: "auto",
         paddingBottom: "40px",
       }}>
         <ArticleBody content={piece.content} />
       </div>
       <div className="writing-more">
         <span className="section-label">MORE NOTES</span>
         {others.map((entry) => (
           <button
             key={entry.slug}
             onClick={() => kernel.runtime.launch(`writing:${entry.slug}`)}
           >
             <span>{entry.title}</span>
             <ArrowRight size={14} />
           </button>
         ))}
       </div>
     </div>
  )
}
