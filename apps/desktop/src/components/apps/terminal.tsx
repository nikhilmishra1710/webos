'use client'

import { useCallback, useEffect, useRef, useState } from "react"
import { type DirectoryEntry, FileType } from "@nebula/kernel"
import { useKernel } from "@/app/providers/KernelProvider"
import { useOS } from "@/desktop/ApplicationProvider"
import { type AppId, apps, portfolio } from "@/data/portfolio"

const COMMANDS = [
  "help",
  "ls",
  "cd",
  "pwd",
  "cat",
  "mkdir",
  "touch",
  "rm",
  "echo",
  "whoami",
  "open",
  "resume",
  "clear",
]

function resolvePath(base: string, input: string) {
  const parts = (input.startsWith("/") ? [] : base.split("/").filter(Boolean))
  for (const part of input.split("/")) {
    if (part === "..") parts.pop()
    else if (part && part !== ".") parts.push(part)
  }
  return "/" + parts.join("/")
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Command failed."
}

function stripQuotes(value: string) {
  const trimmed = value.trim()
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")))
  ) {
    return trimmed.slice(1, -1)
  }
  return trimmed
}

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
      const trimmed = raw.trim()
      const [command, ...args] = trimmed.split(/\s+/)
      const arg = args.join(" ")
      let result: string | undefined
      if (!command) return

      const prompt = () => `visitor@portfolio:${cwd}$ ${raw}`
      const append = (output: string[]) => {
        setLines((l) => [...l, prompt(), ...output])
      }

      switch (command.toLowerCase()) {
        case "help":
          result =
            'Available commands:\n  help          Show this help\n  ls            List files\n  cd            Change directory\n  pwd           Print working directory\n  cat           Read a file\n  mkdir         Create a directory\n  touch         Create an empty file\n  rm            Remove a file or directory\n  echo text > file  Write text to a file\n  whoami        Meet the maker\n  open          Open an app\n  resume        Open resume\n  clear         Clear terminal'
          break
        case "ls": {
          void fs
            .list(cwd)
            .then((entries) => {
              const names = (entries as DirectoryEntry[])
                .map(
                  (e) => e.name + (e.type === FileType.Directory ? "/" : "")
                )
                .join("    ")
              append(names ? [names] : [])
            })
            .catch((err) => append([errorMessage(err)]))
          return
        }
        case "cd": {
          const path = resolvePath(cwd, arg || "/")
          void fs
            .list(path)
            .then(() => {
              setCwd(path)
              append([])
            })
            .catch(() => append([`cd: no such directory: ${arg}`]))
          return
        }
        case "pwd":
          result = cwd
          break
        case "cat": {
          const filePath = resolvePath(cwd, arg)
          void fs
            .readFile(filePath)
            .then((content) => append([content]))
            .catch(() => append([`cat: file not found: ${arg}`]))
          return
        }
        case "mkdir": {
          if (!arg) {
            result = "mkdir: missing directory operand"
            break
          }
          const target = resolvePath(cwd, arg)
          void fs
            .mkdir(target)
            .then(() => append([]))
            .catch((err) => append([`mkdir: ${errorMessage(err)}`]))
          return
        }
        case "touch": {
          if (!arg) {
            result = "touch: missing file operand"
            break
          }
          const target = resolvePath(cwd, arg)
          void fs
            .touch(target)
            .then(() => append([]))
            .catch((err) => append([`touch: ${errorMessage(err)}`]))
          return
        }
        case "rm": {
          if (!arg) {
            result = "rm: missing operand"
            break
          }
          const target = resolvePath(cwd, arg)
          void fs
            .remove(target)
            .then(() => append([]))
            .catch((err) => append([`rm: ${errorMessage(err)}`]))
          return
        }
        case "echo": {
          const redirect = /^echo(?:\s+(.*?))?\s*>\s*(\S+)\s*$/i.exec(trimmed)
          if (redirect) {
            const content = stripQuotes(redirect[1] ?? "")
            const target = resolvePath(cwd, redirect[2])
            void fs
              .writeFile(target, content)
              .then(() => append([]))
              .catch((err) => append([`echo: ${errorMessage(err)}`]))
            return
          }
          result = stripQuotes(arg)
          break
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

      append(result ? result.split("\n") : [])
    },
    [cwd, fs, kernel]
  )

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
                complete(COMMANDS)
              }
            }
          }}
        />
      </div>
    </div>
  )
}
