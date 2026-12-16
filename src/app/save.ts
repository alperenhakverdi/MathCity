import { legacyRank, prices, targets, validCity, type City } from '../domain/city'
import { check, validTask } from '../domain/math'
import { generate } from '../domain/missions'
import { badges, develop, winningCounts } from '../domain/progress'
import { topics, type Topics, type TopicProgress } from '../domain/rules'
import { integer, keys, record } from '../domain/types'
import type { GameState } from './store'

export const primaryKey = 'mathcity.primary'
export const backupKey = 'mathcity.backup'
export type StoragePort = Pick<Storage, 'getItem' | 'setItem'>

function validRow(row: unknown): row is TopicProgress {
  if (!record(row) || !keys(row, 'level', 'completed', 'independent', 'hinted', 'recent', 'pending') ||
      !integer(row.completed) || !integer(row.independent, 0, row.completed) ||
      !integer(row.hinted, 0, row.completed - row.independent) || typeof row.pending !== 'boolean' ||
      !integer(row.level, 1, Math.min(3, Math.max(1, row.completed - 3))) ||
      !Array.isArray(row.recent) || row.recent.length !== Math.min(5, row.completed) ||
      !Array.from(row.recent).every(value => typeof value === 'boolean')) return false
  const hits = row.recent.filter(Boolean).length
  return hits <= row.independent && row.independent - hits <= row.completed - row.recent.length
}

function validTopics(rows: unknown): rows is Topics {
  return record(rows) && keys(rows, ...topics) && topics.every(k => validRow(rows[k]))
}

function validMission(m: unknown, rows: Topics, id: number): boolean {
  if (!record(m) || !keys(m, 'id', 'seed', 'topic', 'task', 'selection', 'wrong', 'hinted', 'open', 'easier') ||
      m.id !== id || m.seed !== id || typeof m.open !== 'boolean' || !integer(m.wrong) ||
      typeof m.hinted !== 'boolean' || typeof m.easier !== 'boolean' ||
      (m.topic !== 'W' && m.topic !== 'G' && m.topic !== 'M') || !validTask(m.task)) return false
  const row = rows[m.topic]
  if ((m.wrong >= 2) !== row.pending || (row.pending && !m.hinted) ||
      (m.topic !== 'G' && m.wrong > 0 && m.selection === null)) return false
  const level = m.easier && row.level > 1 ? (row.level === 3 ? 2 : 1) : row.level
  const expected = generate(`${m.topic}${level}`, id)
  const params = m.task
  return Object.entries(expected).every(([key, value]) =>
    JSON.stringify(Reflect.get(params, key)) === JSON.stringify(value)) &&
    (m.selection === null || check(params, m.selection) !== 'invalid')
}

function validWin(city: City, rows: Topics) {
  const w = city.win
  if (!w) return true
  const min = targets[3]
  if (!record(w) || !keys(w,'house','park','market','W','G','M') ||
      !integer(w.house,min.house,87) || !integer(w.park,min.park,87) || !integer(w.market,min.market,87) ||
      !topics.every(k=>integer(w[k],min.each,rows[k].completed))) return false
  const {tasks,population,green,shop}=winningCounts(w)
  return w.house+w.park+w.market<=87 && green>=population && shop>=population &&
    prices.house*(w.house-1)+prices.park*w.park+prices.market*w.market<=200+tasks*100
}

export function validSave(data: unknown): data is GameState {
  if (!record(data) || !keys(data, 'schemaVersion', 'city', 'rows', 'badges', 'active', 'nextId',
    'lastCompletedId', 'settings', 'guides') || data.schemaVersion !== 2 || !validTopics(data.rows) ||
    !Array.isArray(data.guides) || data.guides.length > 10 || new Set(data.guides).size !== data.guides.length ||
    !data.guides.every(k => k === 'city' || (typeof k === 'string' && /^[WGM][123]$/.test(k))) ||
    !integer(data.nextId, 1) || !integer(data.lastCompletedId, 0, data.nextId - 1) ||
    !record(data.settings) || !(keys(data.settings, 'mute', 'volume') ||
      (keys(data.settings, 'mute', 'volume', 'music') && integer(data.settings.music, 0, 100))) ||
    typeof data.settings.mute !== 'boolean' || !integer(data.settings.volume, 0, 100)) return false
  const { rows, nextId, lastCompletedId, active } = data
  const total = rows.W.completed + rows.G.completed + rows.M.completed
  if (lastCompletedId < total || (total === 0) !== (lastCompletedId === 0) ||
      !validCity(data.city, total) || !validWin(data.city,rows) || !Array.isArray(data.badges)) return false
  const expected = badges(data.city, rows, data.badges)
  // A refund can unlock rank 3. The next build or correct submission grants its badge.
  if (data.city.rank === 3 && !data.badges.includes('city') && !data.city.cells.includes('market') &&
      data.badges.includes('builder') && topics.every(k => rows[k].completed >= targets[2].each))
    expected.pop()
  if (JSON.stringify(data.badges) !== JSON.stringify(expected)) return false
  return active === null ? lastCompletedId === nextId - 1 :
    lastCompletedId < nextId - 1 && validMission(active, rows, nextId - 1)
}

function parse(raw: string | null) {
  if (raw === null) return null
  try {
    let value: unknown = JSON.parse(raw)
    if (!record(value)) return 'corrupt'
    if (typeof value.schemaVersion === 'number' && value.schemaVersion > 2) return 'newer'
    const legacy = value.schemaVersion === 1
    const infer = legacy && !Object.hasOwn(value,'guides')
    if (legacy) {
      const c = value.city
      if (!record(c) || !keys(c,'cells','coins','xp') || !integer(c.xp)) return 'corrupt'
      value = {...value,schemaVersion:2,city:{...c,rank:legacyRank(c.xp),win:null},
        guides:infer ? ['city'] : value.guides}
    }
    if (!validSave(value)) return 'corrupt'
    if (legacy && JSON.stringify(value.badges) !== JSON.stringify(badges(value.city,value.rows))) return 'corrupt'
    if (infer) {
      const old = value
      for (const topic of topics) {
        const row = old.rows[topic]
        if (row.completed) old.guides.push(`${topic}1`)
        if (row.level === 3) old.guides.push(`${topic}2`)
      }
      if (old.active && !old.guides.includes(old.active.task.kind)) old.guides.push(old.active.task.kind)
    }
    const next = develop(value.city, value.rows, value.badges)
    return next.city === value.city ? value : {...value,...next}
  } catch {
    return 'corrupt'
  }
}

export function readSave(storage: StoragePort) {
  const primary = parse(storage.getItem(primaryKey))
  const backup = parse(storage.getItem(backupKey))
  if (primary === 'newer' || backup === 'newer') return { status: 'newer' } as const
  if (primary && primary !== 'corrupt') return { status: 'ready', state: primary } as const
  if (backup && backup !== 'corrupt') return { status: 'backup', backup } as const
  return { status: primary === null && backup === null ? 'empty' : 'corrupt' } as const
}

export function writeSave(storage: StoragePort, next: GameState, reset: boolean) {
  const old = storage.getItem(primaryKey)
  const previous = parse(old)
  if (previous === 'newer' || parse(storage.getItem(backupKey)) === 'newer') return 'newer'
  const json = JSON.stringify(next)
  if (reset) storage.setItem(backupKey, json)
  else if (old && previous && previous !== 'corrupt') storage.setItem(backupKey, old)
  storage.setItem(primaryKey, json)
  return 'ready'
}
