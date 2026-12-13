import { integer, keys, record, type Level, type Topic } from './types'

export const prices = { house: 100, park: 150, market: 250 }
export const unlockXP = { house: 0, park: 150, market: 350 }
export type Building = keyof typeof prices
type Cell = Building | Topic | 'road' | null
export interface City {
  cells: Cell[]
  coins: number
  xp: number
}

export function initialCity(): City {
  const cells = Array<Cell>(100).fill(null)
  cells.fill('road', 40, 50)
  cells[11] = 'W'
  cells[14] = 'G'
  cells[17] = 'M'
  cells[62] = 'house'
  return { cells, coins: 200, xp: 0 }
}

export function level(xp: number): Level {
  return xp >= unlockXP.market ? 3 : xp >= unlockXP.park ? 2 : 1
}

export function unlocked(type: unknown, xp: number): type is Building {
  return type === 'house' || (type === 'park' && level(xp) >= 2) || (type === 'market' && level(xp) === 3)
}

export function build(city: City, x: unknown, y: unknown, type: unknown): City {
  if (!integer(x, 0, 9) || !integer(y, 0, 9) || !unlocked(type, city.xp)) return city
  const index = y * 10 + x
  if (city.cells[index] !== null || !integer(city.coins, prices[type])) return city
  const cells = city.cells.slice()
  cells[index] = type
  return { ...city, cells, coins: city.coins - prices[type] }
}

export function validCity(city: unknown, completed: number): city is City {
  if (!record(city) || !keys(city, 'coins', 'xp', 'cells') || !integer(city.coins) ||
      !integer(city.xp) || !integer(completed) || city.xp !== completed * 50 ||
      !Array.isArray(city.cells) || city.cells.length !== 100) return false
  const start = initialCity()
  let spent = 0
  for (const [index, base] of start.cells.entries()) {
    const cell: unknown = city.cells[index]
    if (cell === base) continue
    if (base !== null || !unlocked(cell, city.xp)) return false
    spent += prices[cell]
  }
  // Gross lifetime income can exceed MAX_SAFE_INTEGER even when the balance fits.
  return BigInt(city.coins) + BigInt(spent) === BigInt(start.coins) + BigInt(completed) * 100n
}
