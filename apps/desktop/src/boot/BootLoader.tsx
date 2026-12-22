import { useEffect, useRef } from "react"
import { BootScreen } from "./BootScreen"
import { BootState, useBootStore } from "./bootStore"
import { Desktop } from "../desktop/Desktop"
import { useKernel } from "../app/providers"
import { seedFileSystem } from "../app/seedFileSystem"

export function BootLoader() {
  const kernel = useKernel()
  const state = useBootStore((s) => s.state)
  const setState = useBootStore((s) => s.setState)
  const skipped = useRef(false)

  useEffect(() => {
    let cancelled = false

    const run = async () => {
      await seedFileSystem(kernel)
      if (cancelled) return

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        skipped.current = true
        setState(BootState.Desktop)
        return
      }

      await kernel.initialize((next) => {
        if (!skipped.current) setState(next)
      })
    }

    void run()
    return () => {
      cancelled = true
    }
  }, [kernel, setState])

  if (state === BootState.Desktop) {
    return <Desktop />
  }

  return (
    <BootScreen
      state={state}
      onSkip={() => {
        skipped.current = true
        setState(BootState.Desktop)
      }}
    />
  )
}
