import { BootState, BootStateNames } from "./bootStore"
import { useEffect, useState } from "react"
import { Code2 } from "lucide-react"

const bootMessages = [
  "WARMING UP THE CACHE",
  "NEGOTIATING WITH THE LOAD BALANCER",
  "ASKING THE DATABASE NICELY",
]

interface Props {
  state: BootState
  onSkip?: () => void
}

export function BootScreen({ state, onSkip }: Props) {
  const [bootMessage, setBootMessage] = useState(0)
  const [dots, setDots] = useState("")

  useEffect(() => {
    const msgInterval = setInterval(
      () => setBootMessage((i) => Math.min(i + 1, bootMessages.length - 1)),
      900,
    )
    const dotInterval = setInterval(() => {
      setDots((d) => (d.length >= 3 ? "" : d + "."))
    }, 500)
    return () => {
      clearInterval(msgInterval)
      clearInterval(dotInterval)
    }
  }, [])

  return (
    <main className="boot-screen">
      <div className="boot-brand">
        <span className="brand-mark">
          <Code2 size={23} />
        </span>
        <span>
          PORTFOLIO<span className="accent-text">.OS</span>
        </span>
      </div>
      <div className="boot-copy">
        {bootMessages[bootMessage]}
        <span className="boot-dots" aria-hidden="true">
          {dots || "..."}
        </span>
      </div>
      <div className="boot-progress">
        <span />
      </div>
      <p className="boot-status">{BootStateNames[state]}...</p>
      {onSkip && (
        <button type="button" onClick={onSkip}>
          Skip boot sequence <span>→</span>
        </button>
      )}
    </main>
  )
}
