'use client'

import { useCallback, useEffect, useRef, useState } from "react"
import { type DirectoryEntry, FileType } from "@nebula/kernel"
import { useKernel } from "@/app/providers/KernelProvider"
import { useOS } from "@/desktop/ApplicationProvider"
import { type AppId, apps, portfolio } from "@/data/portfolio"

export function Terminal() {
  const kernel = useKernel()
  const os = useOS()
  const [cwd, setCwd] = useState("/")
  const [input, setInput] = useState("")
  const [lines, setLines] = useState<string[]>([
    "Portfolio OS [Version 1.0.0]",
    "A little space to explore. Type “help” to get started.",
    "",
  ])
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const fs = os.fs

  const run = useCallback(
    (raw: string) => {
      const [command, ...args] = raw.trim().split(/\s+/)
      const arg = args.join(" ")
      let result = ""
      if (!command) return

      switch (command.toLowerCase()) {
        case "help":
          result =
            'Available commands:\n  help      Show this help\n  ls        List files\n  cd        Change directory\n  cat       Read a file\n  whoami    Meet the maker\n  open      Open an app\n  resume    Open resume\n  clear     Clear terminal'
          break
        case "ls": {
          void fs.list(cwd).then((entries) => {
            const names = (entries as DirectoryEntry[])
              .map(
                (e) => e.name + (e.type === FileType.Directory ? "/" : "")
              )
              .join("    ")
            setLines((l) => [
              ...l,
              `visitor@portfolio:${cwd}$ ${raw}`,
              ...(names ? [names] : []),
            ])
          })
          return
        }
        case "cd": {
          const path = resolvePath(cwd, arg || "/")
          void fs
            .list(path)
            .then(() => {
              setCwd(path)
              setLines((l) => [...l, `visitor@portfolio:${cwd}$ ${raw}`])
            })
            .catch(() => {
              setLines((l) => [
                ...l,
                `visitor@portfolio:${cwd}$ ${raw}`,
                `cd: no such directory: ${arg}`,
              ])
            })
          return
        }
        case "cat": {
          const filePath = resolvePath(cwd, arg)
          void fs
            .readFile(filePath)
            .then((content) => {
              setLines((l) => [
                ...l,
                `visitor@portfolio:${cwd}$ ${raw}`,
                content || `cat: file not found: ${arg}`,
              ])
            })
            .catch(() => {
              setLines((l) => [
                ...l,
                `visitor@portfolio:${cwd}$ ${raw}`,
                `cat: file not found: ${arg}`,
              ])
            })
          return
        }
        case "whoami":
          result = `${portfolio.name} — ${portfolio.role}`
          break
        case "open": {
          const match = apps.find(
            (a) => a.id === arg.toLowerCase() || a.label.toLowerCase() === arg.toLowerCase()
          )
          if (match) {
            kernel.runtime.launch(match.id as AppId)
            result = `Opening ${match.label}...`
          } else {
            result = `App not found: ${arg}. Try: ${apps.map((a) => a.id).join(", ")}`
          }
          break
        }
        case "resume":
          kernel.runtime.launch("resume")
          result = "Opening resume..."
          break
        case "clear":
          setLines([])
          return
        default:
          result = `Command not found: ${command}. Type help to see available commands.`
      }

      setLines((l) => [
        ...l,
        `visitor@portfolio:${cwd}$ ${raw}`,
        ...(result ? [result] : []),
      ])
    },
    [cwd, fs, kernel]
  )

  const resolvePath = (base: string, input: string) => {
    const parts = (input.startsWith("/") ? [] : base.split("/").filter(Boolean))
    for (const part of input.split("/")) {
      if (part === "..") parts.pop()
      else if (part && part !== ".") parts.push(part)
    }
    return "/" + parts.join("/")
  }

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  return (
    <div className="terminal">
      <div className="terminal-output" aria-live="polite">
        {lines.map((line, i) => (
          <div key={i}>{line || "\u00a0"}</div>
        ))}
      </div>
      <div className="terminal-input-line">
        <span>
          visitor@portfolio<span className="terminal-path">:{cwd}</span> $
        </span>
        <input
          ref={inputRef}
          autoFocus
          aria-label="Terminal command"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              run(input)
              setHistory((h) => [...h, input])
              setHistoryIndex(history.length + 1)
              setInput("")
            } else if (e.key === "ArrowUp") {
              e.preventDefault()
              const i = Math.max(0, historyIndex - 1)
              setHistoryIndex(i)
              setInput(history[i] || "")
            } else if (e.key === "ArrowDown") {
              e.preventDefault()
              const i = Math.min(history.length, historyIndex + 1)
              setHistoryIndex(i)
              setInput(history[i] || "")
            } else if (e.key === "Tab") {
              e.preventDefault()
              const chunks = input.split(" ")
              const last = chunks.pop() || ""
              const complete = (choices: string[]) => {
                const found = choices.find((choice) =>
                  choice.startsWith(last),
                )
                if (found) setInput([...chunks, found].join(" "))
              }
              if (chunks.length) {
                void fs
                  .list(cwd)
                  .then((entries) => {
                    const files = (entries as DirectoryEntry[]).map(
                      (entry) => entry.name,
                    )
                    complete([...files, ...apps.map((app) => app.id)])
                  })
                  .catch(() => {})
              } else {
                complete([
                  "help",
                  "ls",
                  "cd",
                  "cat",
                  "whoami",
                  "open",
                  "resume",
                  "clear",
                ])
              }
            }
          }}
        />
      </div>
    </div>
  )
}
