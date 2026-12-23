'use client'

import { useEffect, useRef, useState } from "react"
import { X } from "lucide-react"

const quips = [
  "Have you tried explaining it to a duck?",
  "One bug at a time. We have got this.",
  "It works on my pond.",
  "A fresh pair of eyes never hurts.",
]

const appReactions: Record<string, string> = {
  terminal: "The terminal? Finally, a language I can quack in.",
  bytecode: "One instruction at a time. I am following along.",
  architecture: "Let us trace those connections.",
  projects: "A whole flock of good ideas in here.",
}

function Duck({
  active,
  onHide,
  setUI,
}: {
  active: string | null
  onHide: () => void
  setUI: (value: { showDuck?: boolean }) => void
}) {
  const [quip, setQuip] = useState<number | null>(null)
  const [reaction, setReaction] = useState<string | null>(null)
  const previousActive = useRef(active)
  const reactionTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (previousActive.current === active) return
    previousActive.current = active
    const nextReaction = active ? appReactions[active] : undefined
    if (!nextReaction) return

    reactionTimeout.current = window.setTimeout(() => {
      setReaction(nextReaction)
      reactionTimeout.current = window.setTimeout(() => {
        setReaction(null)
      }, 4200)
    }, 0)

    return () => {
      if (reactionTimeout.current) {
        window.clearTimeout(reactionTimeout.current)
      }
    }
  }, [active])

  const message = reaction ?? (quip === null ? null : quips[quip])

  return (
    <div className="companion companion-duck">
      {message && (
        <div className="companion-bubble">
          <p>{message}</p>
          <button
            aria-label="Close Duck's message"
            onClick={() => {
              setReaction(null)
              setQuip(null)
            }}
          >
            <X size={13} />
          </button>
        </div>
      )}
      <button
        className="companion-character duck-button"
        aria-label="Duck, tell me a debugging quip"
        onClick={() => {
          setReaction(null)
          setQuip((current) =>
            current === null ? 0 : (current + 1) % quips.length,
          )
        }}
      >
        <span
          className={`duck-art ${
            active === "terminal" || active === "bytecode"
              ? "duck-reacting"
              : ""
          }`}
          aria-hidden="true"
        >
          <span className="duck-head">
            <span className="duck-eye" />
            <span className="duck-beak" />
          </span>
          <span className="duck-body">
            <span className="duck-wing" />
          </span>
          <span className="duck-feet" />
        </span>
      </button>
      <span className="companion-name">DUCK</span>
      <button
        className="companion-hide"
        aria-label="Hide Duck"
        onClick={() => {
          onHide()
          setUI({ showDuck: false })
        }}
      >
        <X size={12} />
      </button>
    </div>
  )
}

export function DesktopCompanions({
  showByte,
  showDuck,
  active,
  setUI,
}: {
  showByte: boolean
  showDuck: boolean
  active: string | null
  setUI: (value: { showByte?: boolean; showDuck?: boolean }) => void
}) {
  const bothVisible = showByte && showDuck

  return (
    <aside
      className={`desktop-companions ${bothVisible ? "companions-paired" : ""}`}
      aria-label="Desktop companions"
    >
      {showByte && (
        <div
          className={`companion companion-byte ${
            active === "terminal" || active === "bytecode"
              ? "byte-awake"
              : ""
          }`}
        >
          <div
            className="companion-character byte-character"
            role="img"
            aria-label="Byte, a curious cursor"
          >
            <span className="byte-art" aria-hidden="true">
              <span className="byte-eyes">
                <i />
                <i />
              </span>
              <span className="byte-cursor" />
            </span>
          </div>
          <span className="companion-name">BYTE</span>
          <button
            className="companion-hide"
            aria-label="Hide Byte"
            onClick={() => {
              setUI({ showByte: false })
            }}
          >
            <X size={12} />
          </button>
        </div>
      )}
      {showDuck && (
        <Duck active={active} onHide={() => {}} setUI={setUI} />
      )}
    </aside>
  )
}
