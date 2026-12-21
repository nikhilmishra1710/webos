'use client'

import { BriefcaseBusiness, Check, GitBranch, Mail, Send } from "lucide-react"
import { useState, type FormEvent } from "react"
import { portfolio } from "@/data/portfolio"

export function ContactApp() {
  const [sent, setSent] = useState(false)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("")

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const subject = encodeURIComponent(`Hello from ${name}`)
    const body = encodeURIComponent(`${message}\n\nFrom: ${name} (${email})`)
    window.location.href = `mailto:${portfolio.email}?subject=${subject}&body=${body}`
    setSent(true)
  }

  return (
    <div className="app-page contact-page">
      <span className="eyebrow">CONTACT / SAY HELLO</span>
      <h2>Have a good<br />idea<span className="accent-text">?</span></h2>
      <p>
        Have a project in mind, or just want to say hello? My inbox is always
        open.
      </p>
      {sent ? (
        <div className="success-state">
          <Check size={24} />
          <strong>Your email draft is ready.</strong>
          <p>Finish sending it in your email app. Thanks for reaching out.</p>
          <button onClick={() => setSent(false)}>Write another message</button>
        </div>
      ) : (
        <form onSubmit={submit}>
          <label>
            Your name
            <input
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="What should I call you?"
            />
          </label>
          <label>
            Email address
            <input
              required
              type="email"
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>
          <label>
            Your message
            <textarea
              required
              maxLength={3000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell me a little about it..."
            />
          </label>
          <button className="primary-button" type="submit">
            Open email draft <Send size={15} />
          </button>
        </form>
      )}
      <div className="social-links">
        <a href={`mailto:${portfolio.email}`}>
          <Mail size={16} /> {portfolio.email}
        </a>
        <a href={portfolio.github} target="_blank" rel="noreferrer">
          <GitBranch size={16} /> GitHub
        </a>
        <a href={portfolio.linkedin} target="_blank" rel="noreferrer">
          <BriefcaseBusiness size={16} /> LinkedIn
        </a>
      </div>
    </div>
  )
}
