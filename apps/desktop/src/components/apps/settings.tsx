'use client'

import { useOSStore } from "@/components/os/store"
import { useKernel } from "@/app/providers/KernelProvider"

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="section-label">
      <span>{children}</span>
      <span className="section-line" />
    </div>
  )
}

export function SettingsApp() {
  const kernel = useKernel()
  const uiSettings = useOSStore((s) => s)
  const setUI = useOSStore((s) => s.setSettings)

  return (
    <div className="app-page settings-page">
      <span className="eyebrow">PREFERENCES / PERSONALIZE</span>
      <h2>Make yourself<br/>at home<span className="accent-text">.</span></h2>
      <p>A few ways to make this workspace yours.</p>

      <SectionLabel>APPEARANCE</SectionLabel>
      <div className="setting-row">
        <div>
          <strong>Color theme</strong>
          <p>Choose your preferred environment.</p>
        </div>
        <div className="segmented">
          <button className={uiSettings.theme === "dark" ? "selected" : ""} onClick={() => setUI({ theme: "dark" })}>
            Dark
          </button>
          <button className={uiSettings.theme === "light" ? "selected" : ""} onClick={() => setUI({ theme: "light" })}>
            Light
          </button>
        </div>
      </div>
      <div className="setting-row">
        <div>
          <strong>Accent color</strong>
          <p>A little color goes a long way.</p>
        </div>
        <div className="segmented">
          <button className={uiSettings.accent === "teal" ? "selected" : ""} onClick={() => setUI({ accent: "teal" })}>
            Teal
          </button>
          <button className={uiSettings.accent === "blue" ? "selected" : ""} onClick={() => setUI({ accent: "blue" })}>
            Blue
          </button>
        </div>
      </div>
      <div className="setting-row">
        <div>
          <strong>Wallpaper</strong>
          <p>Grid shows BUILD WITH INTENT; plain shows the desktop image.</p>
        </div>
        <div className="segmented">
          <button className={uiSettings.wallpaper === "grid" ? "selected" : ""} onClick={() => setUI({ wallpaper: "grid" })}>
            Grid
          </button>
          <button className={uiSettings.wallpaper === "plain" ? "selected" : ""} onClick={() => setUI({ wallpaper: "plain" })}>
            Plain
          </button>
        </div>
      </div>

      <SectionLabel>DESKTOP COMPANIONS</SectionLabel>
      <div className="setting-row">
        <div>
          <strong>Byte</strong>
          <p>A curious little cursor.</p>
        </div>
        <button
          role="switch"
          aria-label="Show Byte"
          aria-checked={uiSettings.showByte}
          className={`toggle ${uiSettings.showByte ? "on" : ""}`}
          onClick={() => setUI({ showByte: !uiSettings.showByte })}
        >
          <span />
        </button>
      </div>
      <div className="setting-row">
        <div>
          <strong>Duck</strong>
          <p>A friend for debugging.</p>
        </div>
        <button
          role="switch"
          aria-label="Show Duck"
          aria-checked={uiSettings.showDuck}
          className={`toggle ${uiSettings.showDuck ? "on" : ""}`}
          onClick={() => setUI({ showDuck: !uiSettings.showDuck })}
        >
          <span />
        </button>
      </div>

      <SectionLabel>WORKSPACE</SectionLabel>
      <div className="setting-row">
        <div>
          <strong>Reset workspace</strong>
          <p>Close all open apps and clear the saved window session.</p>
        </div>
        <button
          className="secondary-button danger-button"
          onClick={() => kernel.resetWorkspace()}
        >
          Reset workspace
        </button>
      </div>

      <SectionLabel>ACCESSIBILITY</SectionLabel>
      <div className="setting-row">
        <div>
          <strong>Reduce motion</strong>
          <p>Minimize transitions and animation.</p>
        </div>
        <button
          role="switch"
          aria-label="Reduce motion"
          aria-checked={!uiSettings.motion}
          className={`toggle ${!uiSettings.motion ? "on" : ""}`}
          onClick={() => setUI({ motion: !uiSettings.motion })}
        >
          <span />
        </button>
      </div>
    </div>
  )
}
