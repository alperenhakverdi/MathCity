import { integer, type Kind, type Task } from './types'
import { lcm } from './math'

// A small finite table avoids retries, including for the whole-tank boundary.
const pairs: Extract<Task, { kind: 'W2' }>[] = []
for (let d1 = 2; d1 <= 8; d1++) {
  for (let d2 = 2; d2 <= 8; d2++) {
    const d = lcm(d1, d2)
    if (d > 12) continue
    for (let n1 = 1; n1 < d1; n1++) {
      for (let n2 = 1; n2 < d2; n2++) {
        if (n1 * (d / d1) + n2 * (d / d2) <= d) pairs.push({ kind: 'W2', n1, n2, d1, d2 })
      }
    }
  }
}

export function generate(kind: Kind, seed: number): Task {
  if (!integer(seed)) throw new RangeError('Geçersiz seed')
  // Local 32-bit stream. Keep the sequence stable for version 1 saves.
  let state = (seed ^ Math.floor(seed / 2 ** 32)) >>> 0
  function pick(min: number, max: number) {
    state = (state + 0x9e3779b9) >>> 0
    let z = Math.imul(state ^ (state >>> 16), 0x21f0aaad)
    z = Math.imul(z ^ (z >>> 15), 0x735a2d97)
    return min + ((z ^ (z >>> 15)) >>> 0) % (max - min + 1)
  }

  switch (kind) {
    case 'W1': {
      const d = pick(2, 6)
      return { kind, d, n: pick(1, d - 1) }
    }
    case 'W2': return { ...pairs[pick(0, pairs.length - 1)]! }
    case 'W3': {
      const d = pick(2, 8)
      return { kind, d, n: pick(1, d - 1), q: pick(10, 50) }
    }
    case 'G1': case 'G2': case 'G3': return { kind, a: pick(1, 5), b: pick(1, 5) }
    case 'M1': {
      const prices = Array.from({ length: pick(1, 3) }, () => pick(5, 30) * 100)
      return { kind, prices, targets: prices.map(() => pick(1, 5)) }
    }
    case 'M2': {
      const price = pick(5, 30) * 100
      const count = pick(1, 3)
      return { kind, price, count, paid: price * count + pick(5, 30) * 100 }
    }
    case 'M3': return { kind, price: pick(1, 5) * 2000, percent: [10, 20, 25, 50][pick(0, 3)]! }
    default: throw new RangeError('Geçersiz şablon')
  }
}
