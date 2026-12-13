export type Topic = 'W' | 'G' | 'M'
export type Level = 1 | 2 | 3
export type Kind = `${Topic}${Level}`
export type Task =
  | { kind: 'W1'; n: number; d: number }
  | { kind: 'W2'; n1: number; d1: number; n2: number; d2: number }
  | { kind: 'W3'; n: number; d: number; q: number }
  | { kind: 'G1' | 'G2' | 'G3'; a: number; b: number }
  | { kind: 'M1'; prices: readonly number[]; targets: readonly number[] }
  | { kind: 'M2'; price: number; count: number; paid: number }
  | { kind: 'M3'; price: number; percent: number }

// Water slice indices and park cells are zero-based. Money is always in kuruş.
export type Answer = number | number[] | { slices: number[] } |
  { n: number; d: number } | { counts: number[]; total: number }
export type Verdict = 'invalid' | 'wrong' | 'correct'

export function integer(x: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): x is number {
  return typeof x === 'number' && Number.isSafeInteger(x) && x >= min && x <= max
}

export function record(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x)
}

export function keys(x: Record<string, unknown>, ...names: string[]) {
  return Object.keys(x).length === names.length && names.every(name => Object.hasOwn(x, name))
}
