'use client'

import { useEffect, useMemo, useState } from "react"
import { Pause, Play, RotateCcw, SkipForward } from "lucide-react"
import {
  compileSource,
  createMachine,
  executeInstruction,
  formatValue,
  type CompiledProgram,
  type Instruction,
  type MachineState,
} from "./bytecode-vm"

const examples = [
  {
    name: "Precedence",
    source: "var total = 8 + 3 * 2;\nprint total;\nprint (total - 4) / 2;",
  },
  {
    name: "Parentheses",
    source: "print (2 + 3) * 4;\nprint 18 / (3 - 1);",
  },
  {
    name: "Negation",
    source: "var balance = 20;\nprint -(balance - 8) / 3;\nprint balance + 1;",
  },
]

function describeInstruction(instruction: Instruction, program: CompiledProgram) {
  const operand = instruction.operand
  if (instruction.op === "CONSTANT")
    return `CONSTANT  ${operand}  ·  ${formatValue(program.constants[operand ?? 0] ?? 0)}`
  if (instruction.op === "GET_LOCAL" || instruction.op === "DEFINE_LOCAL")
    return `${instruction.op}  ${operand}  ·  ${program.locals[operand ?? 0] ?? "local"}`
  return instruction.op
}

function PanelHeading({
  number,
  children,
  trailing,
}: {
  number: string
  children: React.ReactNode
  trailing?: React.ReactNode
}) {
  return (
    <div className="bytecode-panel-heading">
      <span>
        <span className="bytecode-panel-number">{number}</span>
        {children}
      </span>
      {trailing}
    </div>
  )
}

export function BytecodeRunner() {
  const [source, setSource] = useState(examples[0].source)
  const [machine, setMachine] = useState<MachineState>(createMachine())
  const [playing, setPlaying] = useState(false)
  const program = useMemo(() => compileSource(source), [source])
  const status = program.error
    ? "COMPILE ERROR"
    : playing
      ? "RUNNING"
      : machine.halted
        ? "HALTED"
        : machine.ip === 0
          ? "READY"
          : "PAUSED"

  useEffect(() => {
    if (!playing || program.error || machine.halted) return
    const timer = window.setInterval(() => {
      setMachine((current) => executeInstruction(current, program))
    }, 480)
    return () => window.clearInterval(timer)
  }, [playing, program, machine.halted])

  useEffect(() => {
    if (machine.halted) {
      window.setTimeout(() => setPlaying(false), 0)
    }
  }, [machine.halted])

  const reset = (nextSource = source) => {
    setPlaying(false)
    setSource(nextSource)
    setMachine(createMachine())
  }

  const step = () => {
    if (program.error || machine.halted) return
    setPlaying(false)
    setMachine((current) => executeInstruction(current, program))
  }

  const toggleRun = () => {
    if (program.error) return
    if (machine.halted) setMachine(createMachine())
    setPlaying((current) => !current)
  }

  const activeIndex = machine.halted ? -1 : machine.ip

  return (
    <div className="bytecode-runner" role="region" aria-label="Bytecode runner">
      <header className="bytecode-toolbar">
        <div className="bytecode-title-group">
          <span className="bytecode-mark" aria-hidden="true">λ</span>
          <div>
            <span className="bytecode-kicker">CLOX / INTERACTIVE VM</span>
            <h1>Bytecode runner</h1>
          </div>
        </div>
        <label className="bytecode-example-select">EXAMPLE
          <select
            aria-label="Choose a bytecode example"
            value={
              examples.find((example) => example.source === source)?.name ??
              "Custom"
            }
            onChange={(event) => {
              const selected = examples.find((example) => example.name === event.target.value)
              if (selected) reset(selected.source)
            }}
          >
            {examples.map((example) => (
              <option key={example.name} value={example.name}>
                {example.name}
              </option>
            ))}
            {!examples.some((example) => example.source === source) && (
              <option value="Custom">Custom</option>
            )}
          </select>
        </label>
      </header>

      <div className="bytecode-status-row">
        <span
          className={`bytecode-status ${
            program.error ? "has-error" : playing ? "is-running" : ""
          }`}
          aria-live="polite"
          aria-atomic="true"
        >
          <span className="status-dot" />
          {status}
        </span>
        <span className="bytecode-status-detail">
          {program.error
            ? "Fix the source to continue"
            : `${program.code.length} instructions · ${program.constants.length} constants`}
        </span>
        <div className="bytecode-controls" aria-label="Virtual machine controls">
          <button
            className="bytecode-control-button"
            onClick={() => reset()}
            aria-label="Reset virtual machine"
            title="Reset"
          >
            <RotateCcw />
            <span>Reset</span>
          </button>
          <button
            className="bytecode-control-button"
            onClick={step}
            disabled={!!program.error || machine.halted}
            aria-label="Execute next instruction"
            title="Step one instruction"
          >
            <SkipForward />
            <span>Step</span>
          </button>
          <button
            className="bytecode-run-button"
            onClick={toggleRun}
            disabled={!!program.error}
            aria-label={
              playing
                ? "Pause virtual machine"
                : machine.halted
                  ? "Run again from the beginning"
                  : "Run virtual machine"
            }
          >
            {playing ? <Pause /> : <Play />}
            <span>{playing ? "Pause" : machine.halted ? "Run again" : "Run"}</span>
          </button>
        </div>
      </div>

      <div className="bytecode-workbench">
        <section className="bytecode-panel bytecode-source-panel" aria-labelledby="bytecode-source-heading">
          <PanelHeading number="01" trailing={<span className="bytecode-file-label">main.lox</span>}>
            <span id="bytecode-source-heading">SOURCE</span>
          </PanelHeading>
          <label className="sr-only" htmlFor="bytecode-source">
            Edit the Lox source program
          </label>
          <textarea
            id="bytecode-source"
            className="bytecode-source"
            spellCheck={false}
            value={source}
            onChange={(event) => reset(event.target.value)}
            aria-describedby={program.error ? "bytecode-error" : undefined}
          />
          <div className="bytecode-source-footer">
            <span>NUMBERS · VARS · PRINT</span>
            <span>{source.length} CHARS</span>
          </div>
        </section>

        <section className="bytecode-panel bytecode-code-panel" aria-labelledby="bytecode-code-heading">
          <PanelHeading number="02" trailing={<span className="bytecode-file-label">STACK VM</span>}>
            <span id="bytecode-code-heading">DISASSEMBLY</span>
          </PanelHeading>
          <div className="bytecode-instructions" role="list" aria-label="Compiled bytecode instructions">
            {program.error ? (
              <div className="bytecode-compile-error" id="bytecode-error" role="alert">
                <span>!</span>
                <div>
                  <strong>Compile stopped</strong>
                  <p>{program.error}</p>
                </div>
              </div>
            ) : (
              program.code.map((instruction, index) => (
                <div
                  className={`bytecode-instruction ${
                    activeIndex === index ? "is-current" : ""
                  } ${machine.ip > index || machine.halted ? "is-executed" : ""}`}
                  key={`${index}-${instruction.op}`}
                  role="listitem"
                  aria-current={activeIndex === index ? "step" : undefined}
                >
                  <span className="bytecode-instruction-pointer">
                    {String(index).padStart(2, "0")}
                  </span>
                  <code>{describeInstruction(instruction, program)}</code>
                  <span className="bytecode-instruction-state">
                    {activeIndex === index
                      ? "NEXT"
                      : machine.ip > index || machine.halted
                        ? "DONE"
                        : ""}
                  </span>
                </div>
              ))
            )}
          </div>
          <div className="bytecode-code-footer">
            <span>IP</span>
            <strong>{String(machine.ip).padStart(2, "0")}</strong>
            <span className="bytecode-footer-divider" />
            <span>INSTRUCTIONS</span>
            <strong>{program.code.length.toString().padStart(2, "0")}</strong>
          </div>
        </section>

        <section className="bytecode-runtime" aria-label="Virtual machine state" aria-live="off">
          <div className="bytecode-runtime-section bytecode-stack-section">
            <PanelHeading number="03" trailing={<span className="bytecode-count">{machine.stack.length} VALUES</span>}>
              STACK
            </PanelHeading>
            <div className="bytecode-stack" aria-label={`Stack contains ${machine.stack.length} values`}>
              {machine.stack.length === 0 ? (
                <span className="bytecode-empty">EMPTY</span>
              ) : (
                machine.stack.map((value, index) => (
                  <div
                    className={`bytecode-stack-value ${
                      index === machine.stack.length - 1 ? "is-top" : ""
                    }`}
                    key={`${index}-${value}`}
                  >
                    <span>{formatValue(value)}</span>
                    <small>
                      {index === machine.stack.length - 1 ? "TOP" : `S${index}`}
                    </small>
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="bytecode-runtime-section bytecode-locals-section">
            <PanelHeading number="04" trailing={<span className="bytecode-count">{program.locals.length} SLOTS</span>}>
              LOCALS
            </PanelHeading>
            <div className="bytecode-local-list">
              {program.locals.length === 0 ? (
                <span className="bytecode-empty">NO LOCALS</span>
              ) : (
                program.locals.map((name, slot) => (
                  <div className="bytecode-local" key={name}>
                    <code>{name}</code>
                    <span>
                      {slot in machine.locals
                        ? formatValue(machine.locals[slot])
                        : "—"}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="bytecode-runtime-section bytecode-output-section">
            <PanelHeading number="05" trailing={<span className="bytecode-count">{machine.output.length} LINES</span>}>
              OUTPUT
            </PanelHeading>
            <div className="bytecode-output" aria-label="Program output">
              {machine.output.length === 0 ? (
                <span className="bytecode-empty">AWAITING PRINT</span>
              ) : (
                machine.output.map((value, index) => (
                  <div key={`${index}-${value}`}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <code>{formatValue(value)}</code>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
      <footer className="bytecode-footer">
        <span>STACK MACHINE / CLOX STUDY</span>
        <span>STEP THROUGH TO INSPECT</span>
      </footer>
    </div>
  )
}
