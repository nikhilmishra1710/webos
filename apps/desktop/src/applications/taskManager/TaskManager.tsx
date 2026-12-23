import { Code2 } from "lucide-react"
import { WindowState } from "@nebula/kernel"
import { useKernel } from "../../app/providers/KernelProvider"
import { useWindows } from "../../desktop/hooks"
import { closeWindow } from "../../lib/closeWindow"

function windowStatus(state: WindowState) {
  if (state === WindowState.Minimized) return "Minimized"
  if (state === WindowState.Maximized) return "Maximized"
  return "Running"
}

export function TaskManager() {
  const kernel = useKernel()
  const windows = useWindows()

  return (
    <div className="app-page">
      <span className="eyebrow">SYSTEM / ACTIVITY</span>
      <h2>
        Running processes<span className="accent-text">.</span>
      </h2>
      <p>A live look at what&apos;s open in your workspace.</p>
      <div className="section-actions">
        <button
          className="secondary-button"
          onClick={() => kernel.resetWorkspace()}
        >
          Reset workspace
        </button>
      </div>
      <div className="process-header">
        <span>APPLICATION</span>
        <span>STATUS</span>
        <span>ACTION</span>
      </div>
      {windows.map((w) => {
        const Icon =
          (w.icon as
            | React.ComponentType<{ size?: number; strokeWidth?: number }>
            | undefined) ?? Code2
        return (
          <div className="process-row" key={w.id}>
            <button onClick={() => kernel.windowManager.focus(w.id)}>
              <span className="process-icon">
                <Icon size={15} strokeWidth={1.6} />
              </span>
              {w.title}
            </button>
            <span>
              <span className="status-dot" /> {windowStatus(w.state)}
            </span>
            <button
              onClick={() => closeWindow(kernel, w.id, w.processId)}
            >
              End task
            </button>
          </div>
        )
      })}
    </div>
  )
}
