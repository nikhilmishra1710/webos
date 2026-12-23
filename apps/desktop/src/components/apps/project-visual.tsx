import { useState } from "react"
import { portfolio } from "@/data/portfolio"

const visuals: Record<string, { label: string; stages: string[]; footer: string }> = {
  "online-ide": {
    label: "EXECUTION PIPELINE",
    stages: ["EDITOR", "GO CONTROL", "RUST WORKER"],
    footer: "SANDBOXED EXECUTION / LIVE OUTPUT",
  },
  tinyredis: {
    label: "REQUEST LIFECYCLE",
    stages: ["SOCKET", "RESP PARSER", "EVENT LOOP"],
    footer: "C++23 / SINGLE-THREADED I/O",
  },
  clox: {
    label: "LANGUAGE RUNTIME",
    stages: ["LOX SOURCE", "BYTECODE", "STACK VM"],
    footer: "COMPILER / VIRTUAL MACHINE",
  },
  "api-migration": {
    label: "API MIGRATION",
    stages: ["PYTHON APIS", "RUST", "PRODUCTION"],
    footer: "15 ENDPOINTS / 10M REQUESTS PER DAY",
  },
  "regional-health-checks": {
    label: "REGIONAL HEALTH",
    stages: ["GCP SERVICES", "DISTRIBUTED WORK", "10–20 SECONDS"],
    footer: "HEALTH CHECK CYCLE / IMPROVED",
  },
}

export function ProjectVisual({ id }: { id: string }) {
  const project = portfolio.projects.find((item) => item.id === id)
  const [shotFailed, setShotFailed] = useState(false)

  if (project?.screenshot && !shotFailed) {
    return (
      <span className="project-shot" aria-hidden="true">
        <img
          src={project.screenshot}
          alt=""
          width={1200}
          height={720}
          loading="lazy"
          onError={() => setShotFailed(true)}
        />
      </span>
    )
  }

  const visual = visuals[id]

  if (!visual)
    return (
      <span className="project-visual project-visual-fallback" aria-hidden="true">
        <span className="visual-prompt">&gt;_</span>
        <span>PROJECT / CASE STUDY</span>
      </span>
    )

  return (
    <span className="project-visual" aria-hidden="true">
      <span className="visual-header">
        <span className="visual-indicator" /> {visual.label}
        <span className="visual-header-end">SYS / {id.toUpperCase()}</span>
      </span>
      <span className="visual-flow">
        {visual.stages.map((stage, index) => (
          <span className="visual-step-wrap" key={stage}>
            <span className="visual-step">
              <span className="visual-step-index">0{index + 1}</span>
              <span>{stage}</span>
            </span>
            {index < visual.stages.length - 1 && (
              <span className="visual-connector">→</span>
            )}
          </span>
        ))}
      </span>
      <span className="visual-footer">
        <span>{visual.footer}</span>
        <span>● ● ●</span>
      </span>
    </span>
  )
}
