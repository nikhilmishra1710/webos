'use client'

import { useState } from "react"
import {
  Cloud,
  CloudMoon,
  CloudSun,
  Crown,
  Droplets,
  Flower2,
  Glasses,
  Heart,
  RotateCcw,
  Sparkles,
  Sprout,
  Star,
  Sun,
} from "lucide-react"

type Activity = "garden" | "clouds" | "pet"
type Brush = "cloud" | "sun" | "star" | "moon"
type PaintedShape = { id: number; brush: Brush; x: number; y: number }
type Accessory = "none" | "flower" | "crown" | "glasses" | "heart"

const brushes: { id: Brush; label: string; icon: typeof Cloud }[] = [
  { id: "cloud", label: "Cloud", icon: Cloud },
  { id: "sun", label: "Sun", icon: Sun },
  { id: "star", label: "Star", icon: Star },
  { id: "moon", label: "Moon", icon: CloudMoon },
]

const accessories: { id: Accessory; label: string; icon: typeof Sparkles }[] = [
  { id: "none", label: "No accessory", icon: Sparkles },
  { id: "flower", label: "Flower", icon: Flower2 },
  { id: "crown", label: "Crown", icon: Crown },
  { id: "glasses", label: "Glasses", icon: Glasses },
  { id: "heart", label: "Heart", icon: Heart },
]

const brushIcons: Record<Brush, typeof Cloud> = {
  cloud: Cloud,
  sun: Sun,
  star: Star,
  moon: CloudMoon,
}
const accessoryIcons: Record<Exclude<Accessory, "none">, typeof Sparkles> = {
  flower: Flower2,
  crown: Crown,
  glasses: Glasses,
  heart: Heart,
}

function ActivityButton({
  active,
  children,
  onClick,
  label,
}: {
  active: boolean
  children: React.ReactNode
  onClick: () => void
  label: string
}) {
  return (
    <button
      className={`playground-tab ${active ? "selected" : ""}`}
      type="button"
      aria-pressed={active}
      onClick={onClick}
    >
      <span>{children}</span>{label}
    </button>
  )
}

function Garden() {
  const [growth, setGrowth] = useState(0)
  const isBlooming = growth === 3
  const PlantIcon = growth === 0 ? Sprout : isBlooming ? Flower2 : Sprout
  const message = [
    "A little seed is tucked in.",
    "A tiny sprout is stretching up.",
    "A bud is getting ready to open.",
    "Your little flower is in bloom.",
  ][growth]

  return (
    <section className="playground-activity garden-activity" aria-labelledby="garden-title">
      <div className="playground-copy">
        <span className="playground-eyebrow">A LITTLE PATCH OF CALM</span>
        <h2 id="garden-title">Tiny garden</h2>
        <p>Give your seed a little water and sunshine. See what grows.</p>
      </div>
      <div className={`garden-scene growth-${growth}`}>
        <div className="garden-sun">
          <Sun aria-hidden="true" />
        </div>
        <div className="garden-plant" aria-hidden="true">
          <PlantIcon className="garden-flower" strokeWidth={1.4} />
        </div>
        <div className="garden-pot" aria-hidden="true">
          <span />
        </div>
        <div className="garden-ground" aria-hidden="true" />
        <span className="garden-butterfly" aria-hidden="true">
          <Sparkles size={17} />
        </span>
      </div>
      <div className="garden-status" role="status">
        <span>{message}</span>
        <div className="garden-progress" role="progressbar" aria-label="Flower growth" aria-valuemin={0} aria-valuemax={3} aria-valuenow={growth}>
          {[0, 1, 2].map((step) => (
            <span className={growth > step ? "grown" : ""} key={step} />
          ))}
        </div>
      </div>
      <div className="playground-actions">
        <button
          className="playground-action primary"
          type="button"
          onClick={() => setGrowth((value) => Math.min(3, value + 1))}
          disabled={isBlooming}
        >
          <Droplets size={17} />
          {isBlooming ? "All grown up" : "Water it"}
        </button>
        {isBlooming ? (
          <button className="playground-action" type="button" onClick={() => setGrowth(0)}>
            <RotateCcw size={15} /> Plant another
          </button>
        ) : (
          <button className="playground-action" type="button" onClick={() => setGrowth((value) => Math.min(3, value + 1))}>
            <Sun size={16} /> A little sunshine
          </button>
        )}
      </div>
    </section>
  )
}

function CloudPainter() {
  const [brush, setBrush] = useState<Brush>("cloud")
  const [shapes, setShapes] = useState<PaintedShape[]>([])
  const placeShape = (event: React.MouseEvent<HTMLButtonElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = event.detail === 0 ? 50 : ((event.clientX - bounds.left) / bounds.width) * 100
    const y = event.detail === 0 ? 50 : ((event.clientY - bounds.top) / bounds.height) * 100
    setShapes((current) => [...current, { id: Date.now() + current.length, brush, x, y }].slice(-30))
  }

  return (
    <section className="playground-activity cloud-activity" aria-labelledby="cloud-title">
      <div className="playground-copy">
        <span className="playground-eyebrow">MAKE UP A SKY</span>
        <h2 id="cloud-title">Cloud painter</h2>
        <p>Pick a little sky sticker, then tap anywhere to place it.</p>
      </div>
      <div className="brush-picker" role="group" aria-label="Choose a sky sticker">
        {brushes.map(({ id, label, icon: Icon }) => (
          <button
            className={`brush-button ${brush === id ? "selected" : ""}`}
            key={id}
            type="button"
            aria-pressed={brush === id}
            onClick={() => setBrush(id)}
          >
            <Icon size={17} />
            <span>{label}</span>
          </button>
        ))}
        <button
          className="paint-reset"
          type="button"
          onClick={() => setShapes([])}
          disabled={shapes.length === 0}
          aria-label="Clear the sky"
        >
          <RotateCcw size={15} />
          <span>Clear</span>
        </button>
      </div>
      <button
        className="cloud-canvas"
        type="button"
        aria-label={`Paint the sky with a ${brush} sticker. ${shapes.length} stickers placed.`}
        onClick={placeShape}
      >
        <span className="cloud-canvas-hint">
          {shapes.length ? "Keep painting your sky" : "Tap the sky to start painting"}
        </span>
        {shapes.map(({ id, brush: shapeBrush, x, y }) => {
          const Icon = brushIcons[shapeBrush]
          return (
            <span
              className={`painted-shape painted-${shapeBrush}`}
              key={id}
              style={{ left: `${x}%`, top: `${y}%` }}
              aria-hidden="true"
            >
              <Icon size={shapeBrush === "cloud" ? 36 : 25} strokeWidth={1.5} />
            </span>
          )
        })}
        <span className="cloud-horizon" aria-hidden="true" />
      </button>
    </section>
  )
}

function PetDressUp() {
  const [accessory, setAccessory] = useState<Accessory>("none")
  const [name, setName] = useState("Marmalade")
  const AccessoryIcon = accessory === "none" ? null : accessoryIcons[accessory]

  return (
    <section className="playground-activity pet-activity" aria-labelledby="pet-title">
      <div className="playground-copy">
        <span className="playground-eyebrow">A FRIEND TO FUSS OVER</span>
        <h2 id="pet-title">Mini pet dress-up</h2>
        <p>Pick an accessory for your new little friend.</p>
      </div>
      <div className="pet-stage">
        <div className="pet-sparkles" aria-hidden="true">
          <Sparkles size={20} />
        </div>
        <img
          className="pet-cat pet-cat-dark"
          src={`${import.meta.env.BASE_URL}playground/cat-dark.webp`}
          alt={`A sitting ginger cat named ${name || "your pet"}`}
          width={250}
          height={250}
          decoding="async"
        />
        <img
          className="pet-cat pet-cat-light"
          src={`${import.meta.env.BASE_URL}playground/cat-light.webp`}
          alt=""
          aria-hidden="true"
          width={250}
          height={250}
          decoding="async"
        />
        {AccessoryIcon && (
          <span className={`pet-accessory accessory-${accessory}`} aria-hidden="true">
            <AccessoryIcon size={accessory === "glasses" ? 49 : 34} strokeWidth={1.7} />
          </span>
        )}
        <span className="pet-name">{name}</span>
      </div>
      <div className="pet-controls">
        <label className="pet-name-control">
          Give your pet a name
          <input
            aria-label="Pet name"
            maxLength={18}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <div className="accessory-picker" role="group" aria-label="Choose an accessory">
          {accessories.map(({ id, label, icon: Icon }) => (
            <button
              className={`accessory-button ${accessory === id ? "selected" : ""}`}
              key={id}
              type="button"
              aria-label={label}
              aria-pressed={accessory === id}
              onClick={() => setAccessory(id)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Playground() {
  const [activity, setActivity] = useState<Activity>("garden")
  const currentTab = activity === "garden" ? "Garden" : activity === "clouds" ? "Cloud painter" : "Pet dress-up"
  return (
    <div className="playground-app">
      <header className="playground-header">
        <div>
          <span className="playground-mark">
            <Sparkles size={16} />
          </span>
          <span className="playground-brand">LITTLE JOYS</span>
        </div>
        <span className="playground-header-note">A SMALL PLACE TO PLAY</span>
      </header>
      <nav className="playground-tabs" aria-label="Playground activities">
        <ActivityButton active={activity === "garden"} onClick={() => setActivity("garden")} label="Garden">
          <Flower2 size={16} />
        </ActivityButton>
        <ActivityButton active={activity === "clouds"} onClick={() => setActivity("clouds")} label="Cloud painter">
          <CloudSun size={17} />
        </ActivityButton>
        <ActivityButton active={activity === "pet"} onClick={() => setActivity("pet")} label="Pet dress-up">
          <Heart size={16} />
        </ActivityButton>
      </nav>
      <p className="playground-sr-only" aria-live="polite">
        {currentTab}
      </p>
      <div className="playground-panels">
        <div hidden={activity !== "garden"}>
          <Garden />
        </div>
        <div hidden={activity !== "clouds"}>
          <CloudPainter />
        </div>
        <div hidden={activity !== "pet"}>
          <PetDressUp />
        </div>
      </div>
    </div>
  )
}
