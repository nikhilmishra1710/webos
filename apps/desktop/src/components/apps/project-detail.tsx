'use client'

import { ExternalLink } from "lucide-react"
import { useKernel } from "@/app/providers/KernelProvider"
import { portfolio } from "@/data/portfolio"

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="section-label">
      <span>{children}</span>
      <span className="section-line" />
    </div>
  )
}

export function ProjectDetail({ id }: { id: string }) {
  const kernel = useKernel()
  const p = portfolio.projects.find((proj) => proj.id === id)
  if (!p) return <div className="app-page">Project not found.</div>

  return (
    <div className="app-page detail-page">
      <span className="eyebrow">CASE STUDY / {p.number}</span>
      <h2>{p.title}<span className="accent-text">.</span></h2>
      <p className="detail-lead">{p.description}</p>
      <div className="tags">
        {p.tags.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      {p.screenshot && (
        <figure className="detail-shot">
          <img
            src={p.screenshot}
            alt={`${p.title} project preview`}
            width={1200}
            height={720}
            loading="lazy"
          />
        </figure>
      )}
      <SectionLabel>THE CHALLENGE</SectionLabel>
      <p>{p.problem}</p>
      <SectionLabel>THE APPROACH</SectionLabel>
      <p>{p.approach}</p>
      <SectionLabel>IMPLEMENTATION DETAILS</SectionLabel>
      <ul>
        {p.decisions.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
      <SectionLabel>THE RESULT</SectionLabel>
      <p>{p.result}</p>
      <div className="project-links">
        {p.live && (
          <a href={p.live} target="_blank" rel="noreferrer">
            Live demo <ExternalLink size={14} />
          </a>
        )}
        {p.repo && (
          <a href={p.repo} target="_blank" rel="noreferrer">
            Repository <ExternalLink size={14} />
          </a>
        )}
      </div>
      <button
        onClick={() => kernel.runtime.launch("welcome")}
        className="glass"
        style={{ marginTop: 30 }}
      >
        Back to welcome
      </button>
    </div>
  )
}
