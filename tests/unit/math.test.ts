import { describe, it, expect } from 'vitest'
import { check, equal, gcd, lcm, missingLitres, rectangle, validTask } from '../../src/domain/math'
import type { Task } from '../../src/domain/types'

export const water = { kind: 'W2', n1: 1, d1: 2, n2: 1, d2: 4 } as const

describe('matematik sözleşmesi', () => {
  it('genel kapasite hesabı ve W3 üretim sınırı ayrıdır', () => {
    expect(missingLitres(8, 3, 100)).toBe(500)
    expect(missingLitres(8, 3, 50)).toBe(250)
    expect(() => missingLitres(2, 1, Number.MAX_SAFE_INTEGER)).toThrow()
    expect(() => missingLitres(2, 3, 10)).toThrow()
  })
  it('denkliği taşma ve sıfır payda olmadan kontrol eder', () => {
    const max = Number.MAX_SAFE_INTEGER
    expect(gcd(36, 24)).toBe(12)
    expect(lcm(4, 6)).toBe(12)
    expect(equal(1, 2, 4, 8)).toBe(true)
    expect(equal(max, max, 2, 2)).toBe(true)
    expect(equal(max - 1, max, max - 2, max - 1)).toBe(false)
    for (const f of [() => gcd(-1, 2), () => lcm(0, 2), () => lcm(max, 2),
      () => equal(1, 0, 1, 2), () => equal(1, 2, max + 1, 2)]) expect(f).toThrow()
  })

  it('eş dilimlerin konumunu, tekilliğini ve sınırını denetler', () => {
    expect(check(water, { slices: [0, 2, 3] })).toBe('correct')
    expect(check(water, { n: 6, d: 8 })).toBe('correct')
    for (const input of [null, '3', { n: 1, d: 0 }, { n: 5, d: 4 }, { n: 2, d: 6 },
      { slices: [0, 0] }, { slices: [4] }, { slices: [-1] }, { slices: new Array(2) }])
      expect(check(water, input)).toBe('invalid')
    expect(check(water, { slices: [0, 1] })).toBe('wrong')
  })

  it('W1 ve W3 için tüm parametreler ve dilim sayıları', () => {
    for (let d = 2; d <= 8; d++) for (let n = 1; n < d; n++) {
      if (d <= 6) for (let k = 0; k <= d; k++)
        expect(check({ kind: 'W1', n, d }, { n: k, d })).toBe(k === n ? 'correct' : 'wrong')
      for (let q = 10; q <= 50; q++) {
        const t = { kind: 'W3', n, d, q } as const
        const needed = d * q - n * q
        expect(check(t, needed)).toBe('correct')
        expect(check(t, needed - q)).toBe('wrong')
        expect(check(t, needed + q)).toBe('invalid')
        expect(check(t, 1)).toBe('invalid')
      }
    }
  })

  it('W2 tüm pay ve paydalar için bağımsız ortak kat ve çapraz çarpım', () => {
    for (let d1 = 2; d1 <= 8; d1++) for (let d2 = 2; d2 <= 8; d2++)
      for (let n1 = 1; n1 < d1; n1++) for (let n2 = 1; n2 < d2; n2++) {
        const t = { kind: 'W2', n1, d1, n2, d2 } as const
        let d = 1
        while (d % d1 || d % d2) d++
        const sum = n1 * d2 + n2 * d1
        expect(validTask(t)).toBe(d <= 12 && sum <= d1 * d2)
        if (d > 12 || sum > d1 * d2) continue
        for (let n = 0; n <= d; n++)
          expect(check(t, { n, d })).toBe(n * d1 * d2 === sum * d ? 'correct' : 'wrong')
      }
  })

  it('441 dikdörtgeni hücre ve açık kenar sayarak 75 hedefle karşılaştırır', () => {
    let count = 0
    for (let x = 0; x < 6; x++) for (let y = 0; y < 6; y++)
      for (let r = x; r < 6; r++) for (let b = y; b < 6; b++) {
        const cells: number[] = []
        for (let j = y; j <= b; j++) for (let i = x; i <= r; i++) cells.push(j * 6 + i)
        let edges = 0
        for (const i of cells) {
          if (i % 6 === 0 || !cells.includes(i - 1)) edges++
          if (i % 6 === 5 || !cells.includes(i + 1)) edges++
          if (!cells.includes(i - 6)) edges++
          if (!cells.includes(i + 6)) edges++
        }
        expect(rectangle(cells.reverse())).toEqual({ area: cells.length, perimeter: edges })
        for (let a = 1; a <= 5; a++) for (let h = 1; h <= 5; h++) {
          const area = cells.length === a * h
          const perimeter = edges === a + h + a + h
          for (const kind of ['G1', 'G2', 'G3'] as const) {
            const ok = kind === 'G1' ? area : kind === 'G2' ? perimeter : area && perimeter
            expect(check({ kind, a, b: h }, cells)).toBe(ok ? 'correct' : 'wrong')
          }
        }
        count++
      }
    expect(count).toBe(441)
  })

  it('delik, kopukluk, tekrar ve sınır dışı seçimleri reddeder', () => {
    for (const cells of [null, [], [5, 6], [0, 7], [0, 0], [36], [1.2], [-1], [0, 1, 6], new Array(37)])
      expect(check({ kind: 'G1', a: 1, b: 1 }, cells)).toBe('invalid')
  })

  it('M1 adet ve toplamı ayrı kontrol eder', () => {
    const t = { kind: 'M1', prices: [500, 3000], targets: [2, 1] } as const
    expect(check(t, { counts: [2, 1], total: 4000 })).toBe('correct')
    expect(check(t, { counts: [2, 1], total: 3900 })).toBe('wrong')
    expect(check(t, { counts: [1, 1], total: 4000 })).toBe('wrong')
    for (const counts of [[1], [1, -1], [6, 1], new Array(2)])
      expect(check(t, { counts, total: 4000 })).toBe('invalid')
    expect(check(t, { counts: [2, 1], total: 4001 })).toBe('invalid')
    for (let p = 5; p <= 30; p++) for (let n = 1; n <= 5; n++) {
      const task = { kind: 'M1', prices: [p * 100], targets: [n] } as const
      expect(check(task, { counts: [n], total: Array(n).fill(p).reduce((a: number, b: number) => a + b, 0) * 100 })).toBe('correct')
    }
    expect(check({ kind: 'M1', prices: [3000, 3000, 3000], targets: [5, 5, 5] },
      { counts: [5, 5, 5], total: 45000 })).toBe('correct')
  })

  it('M2 tüm 2028 kombinasyon ve M3 tüm 20 fiyat oran çifti', () => {
    for (let p = 5; p <= 30; p++) for (let count = 1; count <= 3; count++)
      for (let change = 5; change <= 30; change++) {
        const t = { kind: 'M2', price: p * 100, count, paid: (p * count + change) * 100 } as const
        expect(check(t, change * 100)).toBe('correct')
        expect(check(t, change * 100 - 100)).toBe('wrong')
        expect(check(t, t.paid + 100)).toBe('invalid')
      }
    for (const divisor of [10, 5, 4, 2]) for (let p = 20; p <= 100; p += 20) {
      const t = { kind: 'M3', price: p * 100, percent: 100 / divisor } as const
      expect(check(t, (p - p / divisor) * 100)).toBe('correct')
      expect(check(t, t.price)).toBe('wrong')
      for (const x of [NaN, Infinity, -100, 50, '100', t.price + 100, null])
        expect(check(t, x)).toBe('invalid')
    }
  })

  it('bozuk görevleri reddeder', () => {
    for (const bad of [null, {}, { kind: 'X' }, { ...water, d2: 0 }, { ...water, extra: 1 },
      { kind: 'W1', n: 0, d: 5 }, { kind: 'W3', n: 3, d: 8, q: 100 },
      { kind: 'G2', a: 6, b: 2 }, { kind: 'M3', price: 2100, percent: 25 },
      { kind: 'M1', prices: [], targets: [] }, { kind: 'M2', price: 500, count: 1, paid: 500 }])
      expect(check(bad as Task, 0)).toBe('invalid')
  })
})
