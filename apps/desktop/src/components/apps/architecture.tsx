'use client'

import { ArrowUpRight, Code2 } from "lucide-react"
import { useState } from "react"

const nodes = [
  {
    id: "Window manager",
    decision:
      "A single shared store keeps geometry, focus, and window lifecycle in sync.",
    rejected:
      "Independent window state would make focus and stacking difficult to coordinate.",
    code: "focus(id) → update z-order",
  },
  {
    id: "Process list",
    decision:
      "Each app has one stable identity, so reopening focuses its existing window.",
    rejected:
      "Multiple instances would make state and navigation harder to follow.",
    code: "open(id) → focus or create",
  },
  {
    id: "Filesystem",
    decision:
      "A small virtual filesystem is shared by Terminal and Files.",
    rejected:
      "Separate app data would quickly drift out of sync.",
    code: "read(path) → virtualFile",
  },
  {
    id: "Event bus",
    decision:
      "Apps communicate through a small set of shared shell actions.",
    rejected:
      "Direct references between apps would create unnecessary coupling.",
    code: 'open("projects") → dispatch',
  },
]

export function Architecture() {
  const [selected, setSelected] = useState(nodes[0])
  return (
    <div className="app-page architecture">
      <span className="eyebrow">SYSTEM / UNDER THE HOOD</span>
      <h2>A closer look<span className="accent-text">.</span></h2>
      <p>
        A tiny desktop, built from a few thoughtful parts. Select a node to
        learn more.
      </p>
      <div className="architecture-layout">
        <div className="architecture-map">
          <div className="kernel">
            <Code2 size={22} />
            <strong>PORTFOLIO.OS</strong>
            <span>THE KERNEL</span>
          </div>
          <div className="node-grid">
            {nodes.map((n) => (
              <button
                className={selected.id === n.id ? "selected" : ""}
                key={n.id}
                onClick={() => setSelected(n)}
              >
                <span>◇</span>
                {n.id}
                <ArrowUpRight size={14} />
              </button>
            ))}
          </div>
        </div>
        <aside className="node-detail">
          <span className="eyebrow">SYSTEM COMPONENT</span>
          <h3>{selected.id}</h3>
          <span className="tiny-label">THE DECISION</span>
          <p>{selected.decision}</p>
          <span className="tiny-label">THE ALTERNATIVE</span>
          <p>{selected.rejected}</p>
          <code>{selected.code}</code>
        </aside>
      </div>
    </div>
  )
}
