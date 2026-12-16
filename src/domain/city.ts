import { integer, keys, record, type Topic } from './types'

import type { Topics } from './rules'

export const prices = { house: 100, park: 150, market: 250 }
export type Building = keyof typeof prices
type Cell = Building | Topic | 'road' | null
export interface City {
  cells: Cell[]
  coins: number
  xp: number
  rank: Rank
  win: Victory | null
}

export function initialCity(): City {
  const cells = Array<Cell>(100).fill(null)
  cells.fill('road', 40, 50)
  cells[11] = 'W'
  cells[14] = 'G'
  cells[17] = 'M'
  cells[62] = 'house'
  return { cells, coins: 200, xp: 0, rank: 1, win: null }
}

export type Rank = 1 | 2 | 3 | 4
export type Victory = Record<Building | Topic, number>
export const contribution = { house:10, park:20, market:30 }
export const requiredRank = { house:1, park:2, market:3 } as const
export const targets = {
  1: { house:2, park:0, market:0, xp:150, each:1 },
  2: { house:4, park:2, market:0, xp:350, each:2 },
  3: { house:6, park:3, market:2, xp:750, each:5 },
} as const

export function legacyRank(xp: number): Rank {
  return xp >= 350 ? 3 : xp >= 150 ? 2 : 1
}

export function needs(city: City) {
  const counts = {house:0,park:0,market:0}
  for (const c of city.cells) if (c==='house'||c==='park'||c==='market') counts[c]++
  const population = counts.house * contribution.house
  function service(type: 'park'|'market') {
    const capacity = counts[type] * contribution[type]
    const missing = Math.max(0, population - capacity)
    return { capacity, missing, extra: Math.ceil(missing / contribution[type]),
      percent: population ? Math.min(100, Math.round(100 * capacity / population)) : 0 }
  }
  return {...counts, population, green: service('park'), shop: service('market')}
}

export function goals(city: City, rows: Topics) {
  if (city.rank === 4) return []
  const t = targets[city.rank]
  const n = needs(city)
  const goal = (label: string, value: number, target: number) => ({label,value,target,done:value >= target})
  const list = [goal('Ev',n.house,t.house)]
  if (t.park) list.push(goal('Park',n.park,t.park))
  if (t.market) list.push(goal('Market',n.market,t.market))
  list.push(goal('Su görevi',rows.W.completed,t.each),goal('Park görevi',rows.G.completed,t.each),
    goal('Market görevi',rows.M.completed,t.each),goal('XP',city.xp,t.xp))
  if (t.park) list.push(goal('Park hizmeti',n.green.capacity,n.population))
  if (t.market) list.push(goal('Alışveriş',n.shop.capacity,n.population))
  return list
}

export function suggestion(city: City, rows: Topics) {
  if (city.rank === 4) return 'Büyük Şehir seviyesine ulaştın!'
  const t = targets[city.rank]
  const n = needs(city)
  const build = t.park && n.green.extra ? 'park' : t.market && n.shop.extra ? 'market' :
    n.house < t.house ? 'house' : null
  if (build) {
    if (!city.cells.includes(null)) return 'Bir yapıyı kaldırıp yer aç.'
    if (city.coins >= prices[build]) return 'Bir ' + (build==='house'?'ev':build) + ' inşa et.'
  }
  for (const k of ['W','G','M'] as const) {
    const left = t.each - rows[k].completed
    if (left > 0) return left + ' ' + ({W:'su',G:'park',M:'market'})[k] + ' görevi daha çöz.'
  }
  return build ? 'Altın için bir görev çöz.' : 'XP için bir görev çöz.'
}

export function advance(city: City, rows: Topics): City {
  while (city.rank < 4 && goals(city,rows).every(g=>g.done)) {
    const rank = city.rank + 1 as Rank
    const {house,park,market} = needs(city)
    const win = rank === 4 ? {house,park,market,W:rows.W.completed,G:rows.G.completed,M:rows.M.completed} : null
    city = {...city,rank,win}
  }
  return city
}

export function removable(city: City, index: number) {
  const c = city.cells[index]
  return index !== 62 && (c === 'house' || c === 'park' || c === 'market') ? c : null
}

export function remove(city: City, index: number, type: Building): City {
  if (!integer(index,0,99) || !type || removable(city,index) !== type) return city
  const coins = city.coins + prices[type]
  if (!integer(coins)) return city
  const cells = city.cells.slice()
  cells[index] = null
  return {...city,coins,cells}
}

export function unlocked(type: unknown, rank: Rank): type is Building {
  return (type === 'house' || type === 'park' || type === 'market') && rank >= requiredRank[type]
}

export function build(city: City, x: unknown, y: unknown, type: unknown): City {
  if (!integer(x, 0, 9) || !integer(y, 0, 9) || !unlocked(type, city.rank)) return city
  const index = y * 10 + x
  if (city.cells[index] !== null || !integer(city.coins, prices[type])) return city
  const cells = city.cells.slice()
  cells[index] = type
  return { ...city, cells, coins: city.coins - prices[type] }
}

export function validCity(city: unknown, completed: number): city is City {
  if (!record(city) || !keys(city, 'coins', 'xp', 'cells', 'rank', 'win') || !integer(city.coins) ||
      !integer(city.xp) || !integer(completed) || city.xp !== completed * 50 ||
      !integer(city.rank,1,4) || city.xp < [0,0,150,350,750][city.rank]! ||
      (city.rank === 4 ? !record(city.win) : city.win !== null) ||
      !Array.isArray(city.cells) || city.cells.length !== 100) return false
  const start = initialCity()
  let spent = 0
  for (const [index, base] of start.cells.entries()) {
    const cell: unknown = city.cells[index]
    if (cell === base) continue
    if (base !== null || !unlocked(cell, city.rank as Rank)) return false
    spent += prices[cell]
  }
  // Gross lifetime income can exceed MAX_SAFE_INTEGER even when the balance fits.
  return BigInt(city.coins) + BigInt(spent) === BigInt(start.coins) + BigInt(completed) * 100n
}
