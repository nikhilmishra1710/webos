'use client'

import {
  ArrowLeft,
  ArrowRight,
  Check,
  Cpu,
  Inbox,
  Network,
  Pause,
  Play,
  Route,
} from "lucide-react"
import { useEffect, useState } from "react"
import { useKernel } from "@/app/providers/KernelProvider"
import { useOSStore } from "@/components/os/store"
import { type AppId, portfolio } from "@/data/portfolio"

const stageIcons = [Inbox, Route, Cpu, Check]
const stageNames = [
  "Incoming request",
  "Execution path",
  "Engineering choice",
  "Response returned",
]

export function RequestFlow() {
  const kernel = useKernel()
  const uiSettings = useOSStore((s) => s)
  const [projectIndex, setProjectIndex] = useState(0)
  const [stageIndex, setStageIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const project = portfolio.projects[projectIndex]
  const stages = [
    project.problem,
    project.approach,
    project.decisions[0],
    project.result,
  ]
  const progress = stageIndex / (stageNames.length - 1)
  const trackPositions = [12, 37.5, 62.5, 88]

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setStageIndex((current) => {
        if (current >= stageNames.length - 1) {
          setPlaying(false)
          return current
        }
        return current + 1
      })
    }, 1500)
    return () => window.clearInterval(timer)
  }, [playing])

  const selectProject = (index: number) => {
    setProjectIndex(index)
    setStageIndex(0)
    setPlaying(false)
  }

  const step = (direction: number) => {
    setStageIndex((current) =>
      Math.max(0, Math.min(stageNames.length - 1, current + direction))
    )
    setPlaying(false)
  }

  return (
    <div className={`app-page request-flow ${uiSettings.motion ? "" : "reduce-motion"}`}>
      <div className="flow-heading">
        <div>
          <span className="eyebrow">SYSTEM / LIVE TRACE</span>
          <h2>Follow a request<span className="accent-text">.</span></h2>
        </div>
        <span className="flow-live">
          <span className="status-dot" /> INTERACTIVE
        </span>
      </div>
      <p className="flow-intro">
        Trace a real engineering challenge from the first request to its finished result.
      </p>

      <div className="flow-projects" role="group" aria-label="Choose a project">
        {portfolio.projects.map((item, index) => (
          <button
            key={item.id}
            className={projectIndex === index ? "selected" : ""}
            aria-pressed={projectIndex === index}
            onClick={() => selectProject(index)}
          >
            <span>{item.number}</span>{item.id === "online-ide" ? "Online IDE" : item.title}
          </button>
        ))}
      </div>

      <div className="flow-stage" aria-label={`Request stage ${stageIndex + 1} of ${stageNames.length}`}>
        <div
          className="flow-track"
          style={{
            "--flow-progress": `${progress * 100}%`,
            "--flow-position": `${trackPositions[stageIndex]}%`,
          } as React.CSSProperties}
        >
          <span className="flow-rail" aria-hidden="true" />
          <span className={`flow-packet ${playing ? "is-playing" : ""}`} aria-hidden="true" />
          {stageNames.map((name, index) => {
            const Icon = stageIcons[index]
            return (
              <button
                key={name}
                className={`flow-node ${index === stageIndex ? "current" : ""} ${index < stageIndex ? "visited" : ""}`}
                aria-label={`${index + 1}. ${name}`}
                aria-pressed={index === stageIndex}
                onClick={() => {
                  setStageIndex(index)
                  setPlaying(false)
                }}
              >
                <span className="flow-node-icon">
                  <Icon size={17} />
                </span>
                <span className="flow-node-name">{name}</span>
              </button>
            )
          })}
        </div>
        <section className="flow-detail" aria-live="polite" aria-atomic="true">
          <div className="flow-detail-top">
            <span className="tiny-label">
              TRACE {String(stageIndex + 1).padStart(2, "0")} / {stageNames.length}
            </span>
            <span className="flow-project-tag">{project.category}</span>
          </div>
          <h3>{stageNames[stageIndex]}</h3>
          <p>{stages[stageIndex]}</p>
          <span className="flow-project-name">{project.title}</span>
        </section>
      </div>

      <div className="flow-controls">
        <span className="flow-hint">
          <Network size={14} /> {playing ? "Packet in transit" : "Select a node or step through"}
        </span>
        <div className="flow-buttons">
          <button
            className="flow-step"
            aria-label="Previous stage"
            disabled={stageIndex === 0}
            onClick={() => step(-1)}
          >
            <ArrowLeft size={15} />
          </button>
          <button
            className="flow-play"
            aria-label={playing ? "Pause request trace" : "Play request trace"}
            onClick={() => {
              if (stageIndex === stageNames.length - 1) setStageIndex(0)
              setPlaying((value) => !value)
            }}
          >
            {playing ? <Pause size={15} /> : <Play size={15} />}
            <span>
              {playing ? "Pause" : stageIndex === stageNames.length - 1 ? "Replay" : "Play trace"}
            </span>
          </button>
          <button
            className="flow-step"
            aria-label="Next stage"
            disabled={stageIndex === stageNames.length - 1}
            onClick={() => step(1)}
          >
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
      <button
        className="flow-case-link"
        onClick={() => kernel.runtime.launch(`project:${project.id}` as AppId)}
      >
        Open full case study <ArrowRight size={14} />
      </button>
    </div>
  )
}
