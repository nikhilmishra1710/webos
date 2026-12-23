import type { Kernel } from "@nebula/kernel"

const closing = new Set<string>()

export function closeWindow(
  kernel: Kernel,
  windowId: string,
  processId: number,
) {
  if (closing.has(windowId)) return
  closing.add(windowId)

  const finish = () => {
    if (document.querySelector(`[data-window-id="${windowId}"]`)) {
      kernel.runtime.kill(processId)
    }
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    kernel.runtime.kill(processId)
    return
  }

  const element = document.querySelector(
    `[data-window-id="${windowId}"]`,
  ) as HTMLElement | null

  if (!element) {
    kernel.runtime.kill(processId)
    return
  }

  element.setAttribute("aria-hidden", "true")
  element.inert = true
  element.classList.add("is-closing")
  let done = false
  const cleanup = () => {
    if (done) return
    done = true
    finish()
  }
  element.addEventListener("animationend", cleanup, { once: true })
  window.setTimeout(cleanup, 260)
}
