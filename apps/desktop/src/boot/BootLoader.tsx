import { useEffect, useRef } from "react"
import { BootScreen } from "./BootScreen"
import { BootState, useBootStore } from "./bootStore"
import { Desktop } from "../desktop/Desktop"
import { useKernel } from "../app/providers/useKernel"
import { seedFileSystem } from "../app/seedFileSystem"

export function BootLoader() {
  const kernel = useKernel()
  const state = useBootStore((s) => s.state)
  const setState = useBootStore((s) => s.setState)
  const skipRequested = useRef(false)
  const hasLaunchedWelcome = useRef(false)

  useEffect(() => {
    let cancelled = false
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches

    const run = async () => {
      await seedFileSystem(kernel)
      if (cancelled) return

      if (reducedMotion) {
        await kernel.initialize(
          (next) => {
            if (!cancelled) setState(next)
          },
          { instant: true },
        )
        return
      }

      await kernel.initialize(
        (next) => {
          if (!cancelled) setState(next)
        },
        { skipDelays: () => skipRequested.current },
      )

      // Auto-launch the welcome/about app after boot completes
      if (!cancelled && !hasLaunchedWelcome.current) {
        hasLaunchedWelcome.current = true
        kernel.runtime.launch("welcome")
      }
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
        skipRequested.current = true
      }}
    />
  )
}
