import { integer, keys, record, type Task, type Verdict } from './types'

export function gcd(a: number, b: number) {
  if (!integer(a) || !integer(b)) throw new RangeError('Geçersiz doğal sayı')
  while (b) [a, b] = [b, a % b]
  return a
}

export function lcm(a: number, b: number) {
  const value = a / gcd(a, b) * b
  if (!integer(value, 1)) throw new RangeError('Geçersiz ortak kat')
  return value
}

export function equal(a: number, b: number, c: number, d: number) {
  if (!integer(b, 1) || !integer(d, 1)) throw new RangeError('Geçersiz payda')
  // Reduce before comparing, so no cross-product can overflow.
  const left = gcd(a, b)
  const right = gcd(c, d)
  return a / left === c / right && b / left === d / right
}

function list(x: unknown, min: number, max: number, valid: (v: unknown) => boolean): x is number[] {
  return Array.isArray(x) && integer(x.length, min, max) && Array.from(x).every(valid)
}

const money = (x: unknown, max: number, min = 0): x is number => integer(x, min, max) && x % 100 === 0

export function validTask(t: unknown): t is Task {
  if (!record(t)) return false
  switch (t.kind) {
    case 'W1': return keys(t, 'kind', 'n', 'd') && integer(t.d, 2, 6) && integer(t.n, 1, t.d - 1)
    case 'W2': return keys(t, 'kind', 'n1', 'd1', 'n2', 'd2') &&
      integer(t.d1, 2, 8) && integer(t.d2, 2, 8) && integer(t.n1, 1, t.d1 - 1) &&
      integer(t.n2, 1, t.d2 - 1) && lcm(t.d1, t.d2) <= 12 &&
      t.n1 * t.d2 + t.n2 * t.d1 <= t.d1 * t.d2
    case 'W3': return keys(t, 'kind', 'n', 'd', 'q') && integer(t.d, 2, 8) &&
      integer(t.n, 1, t.d - 1) && integer(t.q, 10, 50)
    case 'G1': case 'G2': case 'G3':
      return keys(t, 'kind', 'a', 'b') && integer(t.a, 1, 5) && integer(t.b, 1, 5)
    case 'M1': return keys(t, 'kind', 'prices', 'targets') &&
      list(t.prices, 1, 3, p => money(p, 3000, 500)) &&
      list(t.targets, t.prices.length, t.prices.length, n => integer(n, 1, 5))
    case 'M2': return keys(t, 'kind', 'price', 'count', 'paid') && money(t.price, 3000, 500) &&
      integer(t.count, 1, 3) && integer(t.paid) && money(t.paid - t.price * t.count, 3000, 500)
    case 'M3': return keys(t, 'kind', 'price', 'percent') && integer(t.price, 2000, 10000) &&
      t.price % 2000 === 0 && integer(t.percent) && [10, 20, 25, 50].includes(t.percent)
    default: return false
  }
}

export function rectangle(cells: unknown) {
  if (!list(cells, 1, 36, c => integer(c, 0, 35)) || new Set(cells).size !== cells.length) return null
  const xs = cells.map(i => i % 6)
  const ys = cells.map(i => Math.floor(i / 6))
  const w = Math.max(...xs) - Math.min(...xs) + 1
  const h = Math.max(...ys) - Math.min(...ys) + 1
  // Unique cells fill the bounding box iff its area equals their count.
  return w * h === cells.length ? { area: w * h, perimeter: 2 * (w + h) } : null
}

export function sliceCount(input: unknown, divisions: number) {
  if (!record(input)) return null
  if (keys(input, 'slices') && list(input.slices, 0, divisions, i => integer(i, 0, divisions - 1)))
    return new Set(input.slices).size === input.slices.length ? input.slices.length : null
  if (!keys(input, 'n', 'd') || !integer(input.d, 1) || !integer(input.n, 0, input.d)) return null
  const factor = gcd(input.n, input.d)
  const denominator = input.d / factor
  return divisions % denominator === 0 ? input.n / factor * (divisions / denominator) : null
}

export function missingLitres(divisions: number, filled: number, unit: number) {
  if (!integer(divisions, 1) || !integer(filled, 0, divisions) ||
      !integer(unit, 1) || !integer(divisions * unit)) throw new RangeError('Geçersiz kapasite')
  return (divisions - filled) * unit
}

function verdict(ok: boolean): Verdict {
  return ok ? 'correct' : 'wrong'
}

export function check(task: Task, input: unknown): Verdict {
  if (!validTask(task)) return 'invalid'
  switch (task.kind) {
    case 'W1': case 'W2': {
      const d = task.kind === 'W1' ? task.d : lcm(task.d1, task.d2)
      const n = sliceCount(input, d)
      if (n === null) return 'invalid'
      const goal = task.kind === 'W1' ? task.n : task.n1 * (d / task.d1) + task.n2 * (d / task.d2)
      return verdict(n === goal)
    }
    case 'W3': {
      const needed = missingLitres(task.d, task.n, task.q)
      return integer(input, 0, needed) && input % task.q === 0 ? verdict(input === needed) : 'invalid'
    }
    case 'G1': case 'G2': case 'G3': {
      const shape = rectangle(input)
      if (!shape) return 'invalid'
      return verdict((task.kind === 'G2' || shape.area === task.a * task.b) &&
        (task.kind === 'G1' || shape.perimeter === 2 * (task.a + task.b)))
    }
    case 'M1': {
      const size = task.prices.length
      if (!record(input) || !keys(input, 'total', 'counts') || !money(input.total, 45000) ||
          !list(input.counts, size, size, n => integer(n, 0, 5))) return 'invalid'
      const sum = task.prices.reduce((total, p, i) => total + p * task.targets[i]!, 0)
      return verdict(input.total === sum && input.counts.every((n, i) => n === task.targets[i]))
    }
    case 'M2': return money(input, task.paid) ? verdict(input === task.paid - task.price * task.count) : 'invalid'
    case 'M3': return money(input, task.price) ? verdict(input === task.price * (100 - task.percent) / 100) : 'invalid'
  }
}
