'use client'

import { useEffect, useState } from "react"

export function Notepad() {
  const [text, setText] = useState("")
  useEffect(() => {
    try {
      setText(localStorage.getItem("portfolio-os-notepad") || "")
    } catch {}
  }, [])

  return (
    <div className="notepad">
      <div className="utility-bar">
        UNTITLED.TXT <span>Saved locally on this device</span>
      </div>
      <textarea
        aria-label="Notes"
        placeholder="A little space for your thoughts..."
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          try {
            localStorage.setItem("portfolio-os-notepad", e.target.value)
          } catch {}
        }}
      />
      <div className="utility-footer">
        PLAIN TEXT <span>{text.length} CHARACTERS</span>
      </div>
    </div>
  )
}
