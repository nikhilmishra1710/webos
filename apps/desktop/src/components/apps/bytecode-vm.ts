export type OpCode =
  | "CONSTANT"
  | "GET_LOCAL"
  | "DEFINE_LOCAL"
  | "ADD"
  | "SUBTRACT"
  | "MULTIPLY"
  | "DIVIDE"
  | "NEGATE"
  | "PRINT"
  | "POP"
  | "RETURN"

export type Instruction = { op: OpCode; operand?: number }
export type CompiledProgram = {
  code: Instruction[]
  constants: number[]
  locals: string[]
  error: string | null
}
export type MachineState = {
  ip: number
  stack: number[]
  locals: Record<number, number>
  output: number[]
  halted: boolean
}

type Token = {
  value: string
  type: "number" | "identifier" | "symbol" | "eof"
}

const tokenize = (source: string): Token[] => {
  const pieces = source.match(/\s+|\/\/[^\n]*|\d+(?:\.\d+)?|[A-Za-z_]\w*|[()+\-*/=;]|./g) ?? []
  const tokens: Token[] = []

  for (const value of pieces) {
    if (/^\s+$/.test(value) || value.startsWith("//")) continue
    if (/^\d/.test(value)) tokens.push({ value, type: "number" })
    else if (/^[A-Za-z_]/.test(value)) tokens.push({ value, type: "identifier" })
    else if (/^[()+\-*/=;]$/.test(value)) tokens.push({ value, type: "symbol" })
    else throw new Error(`Unexpected character “${value}”.`)
  }

  tokens.push({ value: "", type: "eof" })
  return tokens
}

class Compiler {
  private current = 0
  private readonly code: Instruction[] = []
  private readonly constants: number[] = []
  private readonly locals: string[] = []
  private readonly localSlots = new Map<string, number>()
  private readonly tokens: Token[]

  constructor(tokens: Token[]) {
    this.tokens = tokens
  }

  compile(): Omit<CompiledProgram, "error"> {
    while (!this.isAtEnd()) this.declaration()
    this.emit("RETURN")
    return { code: this.code, constants: this.constants, locals: this.locals }
  }

  private declaration() {
    if (this.match("var")) {
      const name = this.consumeIdentifier('Expected a variable name after “var”.')
      if (this.localSlots.has(name)) throw new Error(`“${name}” is already declared.`)
      this.consume("=", 'Expected “=” after the variable name.')
      this.expression()
      this.consume(";", 'Expected “;” after the declaration.')
      const slot = this.locals.length
      this.locals.push(name)
      this.localSlots.set(name, slot)
      this.emit("DEFINE_LOCAL", slot)
      return
    }

    if (this.match("print")) {
      this.expression()
      this.consume(";", 'Expected “;” after the value to print.')
      this.emit("PRINT")
      return
    }

    this.expression()
    this.consume(";", 'Expected “;” after the expression.')
    this.emit("POP")
  }

  private expression() {
    this.term()
  }

  private term() {
    this.factor()
    while (this.match("+", "-")) {
      const operator = this.previous().value
      this.factor()
      this.emit(operator === "+" ? "ADD" : "SUBTRACT")
    }
  }

  private factor() {
    this.unary()
    while (this.match("*", "/")) {
      const operator = this.previous().value
      this.unary()
      this.emit(operator === "*" ? "MULTIPLY" : "DIVIDE")
    }
  }

  private unary() {
    if (this.match("-")) {
      this.unary()
      this.emit("NEGATE")
      return
    }
    this.primary()
  }

  private primary() {
    if (this.match("number")) {
      this.emit("CONSTANT", this.addConstant(Number(this.previous().value)))
      return
    }

    if (this.match("(")) {
      this.expression()
      this.consume(")", 'Expected “)” after the expression.')
      return
    }

    if (this.peek().type === "identifier" && !["var", "print"].includes(this.peek().value)) {
      const name = this.advance().value
      const slot = this.localSlots.get(name)
      if (slot === undefined) throw new Error(`Unknown variable “${name}”.`)
      this.emit("GET_LOCAL", slot)
      return
    }

    throw new Error("Expected a number, variable, or parenthesized expression.")
  }

  private addConstant(value: number) {
    this.constants.push(value)
    return this.constants.length - 1
  }

  private emit(op: OpCode, operand?: number) {
    this.code.push({ op, ...(operand === undefined ? {} : { operand }) })
  }

  private match(...values: string[]) {
    if (!values.some((value) => this.check(value))) return false
    this.advance()
    return true
  }

  private consume(value: string, message: string) {
    if (this.check(value)) return this.advance()
    throw new Error(message)
  }

  private consumeIdentifier(message: string) {
    if (this.peek().type === "identifier" && !["var", "print"].includes(this.peek().value))
      return this.advance().value
    throw new Error(message)
  }

  private check(value: string) {
    if (this.isAtEnd()) return value === ""
    return value === "number" ? this.peek().type === "number" : this.peek().value === value
  }

  private advance() {
    if (!this.isAtEnd()) this.current += 1
    return this.previous()
  }

  private isAtEnd() {
    return this.peek().type === "eof"
  }

  private peek() {
    return this.tokens[this.current]
  }

  private previous() {
    return this.tokens[this.current - 1]
  }
}

export function compileSource(source: string): CompiledProgram {
  try {
    if (source.length > 4000) throw new Error("Keep the source under 4,000 characters.")
    const compiled = new Compiler(tokenize(source)).compile()
    return { ...compiled, error: null }
  } catch (error) {
    return {
      code: [],
      constants: [],
      locals: [],
      error: error instanceof Error ? error.message : "Could not compile this source.",
    }
  }
}

export const createMachine = (): MachineState => ({
  ip: 0,
  stack: [],
  locals: {},
  output: [],
  halted: false,
})

export function executeInstruction(machine: MachineState, program: CompiledProgram): MachineState {
  if (machine.halted || program.error || machine.ip >= program.code.length)
    return { ...machine, halted: true }

  const instruction = program.code[machine.ip]
  const stack = [...machine.stack]
  const locals = { ...machine.locals }
  const output = [...machine.output]
  const pop = () => stack.pop() ?? 0
  let halted = false

  switch (instruction.op) {
    case "CONSTANT":
      stack.push(program.constants[instruction.operand ?? 0] ?? 0)
      break
    case "GET_LOCAL":
      stack.push(locals[instruction.operand ?? 0] ?? 0)
      break
    case "DEFINE_LOCAL":
      locals[instruction.operand ?? 0] = pop()
      break
    case "ADD": {
      const right = pop()
      stack.push(pop() + right)
      break
    }
    case "SUBTRACT": {
      const right = pop()
      stack.push(pop() - right)
      break
    }
    case "MULTIPLY": {
      const right = pop()
      stack.push(pop() * right)
      break
    }
    case "DIVIDE": {
      const right = pop()
      stack.push(pop() / right)
      break
    }
    case "NEGATE":
      stack.push(-pop())
      break
    case "PRINT":
      output.push(pop())
      break
    case "POP":
      pop()
      break
    case "RETURN":
      halted = true
      break
  }

  return { ip: machine.ip + 1, stack, locals, output, halted }
}

export function formatValue(value: number) {
  if (Number.isNaN(value)) return "NaN"
  if (value === Infinity) return "Infinity"
  if (value === -Infinity) return "-Infinity"
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(6)))
}
