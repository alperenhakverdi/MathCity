import type { Answer, Task } from '../src/domain/types'

// Only tests use this independent construction. It never calls the production generator or validator.
export function solve(t: Task): Answer {
  switch (t.kind) {
    case 'W1': return { slices: Array.from({ length: t.n }, (_, i) => i) }
    case 'W2': return { n: t.n1 * t.d2 + t.n2 * t.d1, d: t.d1 * t.d2 }
    case 'W3': return t.d * t.q - t.n * t.q
    case 'G1': case 'G2': case 'G3': {
      const cells = []
      for (let y = 0; y < t.a; y++) for (let x = 0; x < t.b; x++) cells.push(6 * y + x)
      return cells
    }
    case 'M1': {
      let total = 0
      for (const [i, n] of t.targets.entries()) for (let k = 0; k < n; k++) total += t.prices[i]!
      return { counts: [...t.targets], total }
    }
    case 'M2': {
      let change = t.paid
      for (let i = 0; i < t.count; i++) change -= t.price
      return change
    }
    case 'M3': return t.price - (t.price / 100) * t.percent
  }
}
