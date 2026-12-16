import { integer } from './types'
import { advance, contribution, type City, type Victory } from './city'
import { topics, type Topics } from './rules'

export function reward(city: City): City {
  const coins = city.coins + 100
  const xp = city.xp + 50
  if (!integer(coins) || !integer(xp)) throw new RangeError('Ödül sınırı')
  return { ...city, coins, xp }
}

export type Badge = 'first' | 'builder' | 'all' | 'city'

// The builder badge survives a full refund of every construction.
export function badges(city: City, rows: Topics, previous: Badge[] = []): Badge[] {
  const earned: Badge[] = []
  if (city.xp > 0) earned.push('first')
  if (previous.includes('builder') || city.cells.some((c, i) => i !== 62 && (c === 'house' || c === 'park' || c === 'market')))
    earned.push('builder')
  if (topics.every(k => rows[k].completed > 0)) earned.push('all')
  if (city.rank >= 3) earned.push('city')
  return earned
}

export function develop(city: City, rows: Topics, previous: Badge[]) {
  const next = advance(city, rows)
  return {city:next, badges:badges(next,rows,previous)}
}

export function winningCounts(w: Victory) {
  return { tasks:w.W+w.G+w.M, population:w.house*contribution.house, green:w.park*contribution.park, shop:w.market*contribution.market }
}
