import { expect, it } from 'vitest'
import { build, initialCity, legacyRank, validCity } from '../../src/domain/city'
import { badges, reward } from '../../src/domain/progress'
import { initialTopics } from '../../src/domain/rules'

it('10×10 başlangıç yerleşimi, yol, görev noktaları, ev ve sınırlar', () => {
  const city = initialCity()
  expect(city.cells).toHaveLength(100)
  expect(city.cells.filter(c => c === null)).toHaveLength(86)
  expect(city.cells[62]).toBe('house')
  expect([11, 14, 17].map(i => city.cells[i])).toEqual(['W', 'G', 'M'])
  expect(city.cells.slice(40, 50)).toEqual(Array(10).fill('road'))
  for (const [x, y] of [[1, 1], [4, 1], [7, 1], [0, 4], [9, 4], [2, 6], [-1, 0], [0, 10],
    [10, 0], [0, -1], [1.1, 0], [NaN, 9]] as const)
    expect(build(city, x, y, 'house')).toBe(city)
  for (const x of [0, 9]) for (const y of [0, 9])
    expect(build(city, x, y, 'house').cells[y * 10 + x]).toBe('house')
  expect(build(city, 1, 2, 'other')).toBe(city)
})

it('tam ve yetersiz bakiye, dolu hücre ve seviye sınırları', () => {
  for (const [type, cost, xp] of [['house', 100, 0], ['park', 150, 150], ['market', 250, 350]] as const) {
    const city = { ...initialCity(), coins: cost, xp, rank:legacyRank(xp) }
    const built = build(city, 0, 0, type)
    expect(built.coins).toBe(0)
    expect(built.xp).toBe(xp)
    expect(built.cells[0]).toBe(type)
    expect(city.cells[0]).toBeNull()
    expect(build({ ...built, coins: 500 }, 0, 0, type).coins).toBe(500)
    expect(build({ ...city, coins: cost - 1 }, 0, 0, type).cells[0]).toBeNull()
    if (xp) expect(build({ ...city, xp: xp - 1, rank:legacyRank(xp-1) }, 0, 0, type).cells[0]).toBeNull()
  }
  expect([0, 149, 150, 349, 350, 400].map(legacyRank)).toEqual([1, 1, 2, 2, 3, 3])
})

it('yedi görev ve eksik yapılarla üç rozet, ek ödül yok', () => {
  const rows = initialTopics()
  let city = initialCity()
  expect(badges(city, rows)).toEqual([])
  city = build(city, 8, 0, 'house')
  expect(badges(city, rows)).toEqual(['builder'])
  rows.W.completed = 5
  rows.G.completed = rows.M.completed = 1
  for (let i = 0; i < 7; i++) city = reward(city)
  expect(city).toMatchObject({ coins: 800, xp: 350 })
  expect(badges(city, rows)).toEqual(['first', 'builder', 'all'])
  expect(badges(reward(city), rows)).toEqual(badges(city, rows))
  expect(validCity(city, 7)).toBe(true)
})

it('dolu harita ve güvenli sayaç sınırları', () => {
  let city = { ...initialCity(), coins: 8600, xp: 4200 }
  for (let i = 0; i < 100; i++) city = build(city, i % 10, Math.floor(i / 10), 'house')
  expect(city.cells.includes(null)).toBe(false)
  expect(city.coins).toBe(0)
  expect(validCity(city, 84)).toBe(true)
  expect(reward(city).coins).toBe(100)
  for (const key of ['coins', 'xp']) expect(() => reward({ ...city, [key]: Number.MAX_SAFE_INTEGER })).toThrow()
})

it('kayıtta sabit konum, fiyat, kilit ve toplam kontrolü', () => {
  const city = initialCity()
  expect(validCity(city, 0)).toBe(true)
  for (const bad of [null, {}, { ...city, coins: -1 }, { ...city, xp: 50 }, { ...city, cells: [] },
    { ...city, coins: 201 }, { ...city, cells: city.cells.map((c, i) => i === 14 ? null : c) },
    { ...city, cells: city.cells.map((c, i) => i === 0 ? 'pool' : c) },
    { ...city, coins: 50, cells: city.cells.map((c, i) => i === 0 ? 'park' : c) }])
    expect(validCity(bad, 0)).toBe(false)
})
