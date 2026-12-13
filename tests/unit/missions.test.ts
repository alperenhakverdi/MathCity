import { expect, it } from 'vitest'
import { generate } from '../../src/domain/missions'
import { check } from '../../src/domain/math'
import type { Kind, Task } from '../../src/domain/types'
import { solve } from '../solve'

function bounds(t: Task) {
  const within = (n: number, lo: number, hi: number) => Number.isInteger(n) && n >= lo && n <= hi
  const price = (p: number) => within(p / 100, 5, 30)
  switch (t.kind) {
    case 'W1': return within(t.d, 2, 6) && within(t.n, 1, t.d - 1)
    case 'W2': return [t.d1, t.d2].every(d => within(d, 2, 8)) &&
      within(t.n1, 1, t.d1 - 1) && within(t.n2, 1, t.d2 - 1) &&
      Array.from({ length: 12 }, (_, i) => i + 1).some(d => d % t.d1 === 0 &&
        d % t.d2 === 0 && (d / t.d1) * t.n1 + (d / t.d2) * t.n2 <= d)
    case 'W3': return within(t.d, 2, 8) && within(t.n, 1, t.d - 1) && within(t.q, 10, 50)
    case 'G1': case 'G2': case 'G3': return within(t.a, 1, 5) && within(t.b, 1, 5)
    case 'M1': return within(t.prices.length, 1, 3) && t.targets.length === t.prices.length &&
      t.prices.every(price) && t.targets.every(n => within(n, 1, 5))
    case 'M2': return price(t.price) && within(t.count, 1, 3) && within((t.paid - t.count * t.price) / 100, 5, 30)
    case 'M3': return [2000, 4000, 6000, 8000, 10000].includes(t.price) && [10, 20, 25, 50].includes(t.percent)
  }
}

const kinds: Kind[] = ['W1','W2','W3','G1','G2','G3','M1','M2','M3']
const seeds = Array.from({ length: 100 }, (_, seed) => seed)
for (const kind of kinds) {
  it.each(seeds)(kind + ' seed %i', seed => {
    const t = generate(kind, seed)
    expect(t.kind).toBe(kind)
    expect(bounds(t)).toBe(true)
    expect(check(t, solve(t))).toBe('correct')
    expect(t).toEqual(generate(kind, seed))
  })
  it(kind + ' çeşitlilik ve büyük seed', () => {
    expect(new Set(seeds.map(s => JSON.stringify(generate(kind, s)))).size).toBeGreaterThan(1)
    expect(bounds(generate(kind, Number.MAX_SAFE_INTEGER))).toBe(true)
  })
}
it('geçersiz seed ve şablon', () => {
  for (const seed of [-1, NaN, 0.5, Infinity, 2 ** 53]) expect(() => generate('W1', seed)).toThrow()
  expect(() => generate('X' as Kind, 0)).toThrow()
})
