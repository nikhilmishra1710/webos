'use client'

import { ArrowRight, ArrowUpRight } from "lucide-react"
import { useKernel } from "@/app/providers/KernelProvider"
import { portfolio } from "@/data/portfolio"
import { ProjectVisual } from "./project-visual"

export function Projects() {
  const kernel = useKernel()
  return (
    <div className="app-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">THE WORK / SELECTED PROJECTS</span>
          <h2>
            Things made<br />
            with purpose<span className="accent-text">.</span>
          </h2>
          <p>A selection of ideas brought to life, one detail at a time.</p>
        </div>
        <span className="heading-count">
          {portfolio.projects.length.toString().padStart(2, "0")} / PROJECTS
        </span>
      </div>
      <div className="projects-grid">
        {portfolio.projects.map((p, i) => (
          <article className="project-card" key={p.id}>
            <button
              className={`project-art art-${i}`}
              onClick={() => kernel.runtime.launch(`project:${p.id}` as any)}
              aria-label={`Open ${p.title} case study`}
            >
              <span className="art-top">
                <span>PROJECT / {p.number}</span>
                <ArrowUpRight size={16} />
              </span>
              <ProjectVisual id={p.id} />
              <span className="art-bottom">
                {p.category} <span>↗</span>
              </span>
            </button>
            <div className="project-meta">
              <span>{p.category}</span>
              <span>{p.metric}</span>
            </div>
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            <div className="tags">
              {p.tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <div className="project-links">
              {p.live && (
                <a href={p.live} target="_blank" rel="noreferrer">
                  Live demo <ArrowUpRight size={13} />
                </a>
              )}
              {p.repo && (
                <a href={p.repo} target="_blank" rel="noreferrer">
                  Repo <ArrowUpRight size={13} />
                </a>
              )}
              <button onClick={() => kernel.runtime.launch(`project:${p.id}` as any)}>
                Case study <ArrowRight size={13} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
