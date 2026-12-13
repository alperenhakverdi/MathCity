import { integer } from './types'
import { level, type City } from './city'
import { topics, type Topics } from './rules'

export function reward(city: City): City {
  const coins = city.coins + 100
  const xp = city.xp + 50
  if (!integer(coins) || !integer(xp)) throw new RangeError('Ödül sınırı')
  return { ...city, coins, xp }
}

export type Badge = 'first' | 'builder' | 'all' | 'city'

// All conditions are permanent because buildings cannot be sold or moved.
export function badges(city: City, rows: Topics): Badge[] {
  const earned: Badge[] = []
  if (city.xp > 0) earned.push('first')
  if (city.cells.some((c, i) => i !== 62 && (c === 'house' || c === 'park' || c === 'market')))
    earned.push('builder')
  if (topics.every(k => rows[k].completed > 0)) earned.push('all')
  if (level(city.xp) === 3) earned.push('city')
  return earned
}
