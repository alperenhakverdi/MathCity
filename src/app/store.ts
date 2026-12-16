import { advance, build, remove, initialCity, type Building, type City } from '../domain/city'
import { check } from '../domain/math'
import { generate } from '../domain/missions'
import { develop, reward, type Badge } from '../domain/progress'
import { assess, basicHint, complete, initialTopics, takeLevel, topics, type Hint, type Topics } from '../domain/rules'
import { integer, type Answer, type Kind, type Task, type Topic, type Verdict } from '../domain/types'
import { backupKey, primaryKey, readSave, writeSave, type StoragePort } from './save'

export interface ActiveMission {
  id: number
  seed: number
  topic: Topic
  task: Task
  selection: Answer | null
  open: boolean
  wrong: number
  hinted: boolean
  easier: boolean
}

export interface GameState {
  schemaVersion: 2
  guides: ('city' | Kind)[]
  city: City
  rows: Topics
  badges: Badge[]
  active: ActiveMission | null
  nextId: number
  lastCompletedId: number
  settings: { mute: boolean; volume: number; music?: number }
}

export type GameAction =
  | { type: 'guide'; id?: number; show: boolean }
  | { type: 'open'; topic: Topic; replaceId?: number }
  | { type: 'select'; id: number; answer: unknown }
  | { type: 'submit'; id: number; attempt: number }
  | { type: 'close' | 'hint' | 'clearPark'; id: number }
  | { type: 'remove'; index: number; building: Building }
  | { type: 'build'; x: number; y: number; building: Building }
  | { type: 'settings'; mute: boolean; volume: number; music?: number }

interface Result {
  state: GameState
  outcome: Verdict | 'ok' | 'confirm' | 'limit'
  hint?: Hint
  suggestion?: Hint
}

export function initialState(): GameState {
  return { schemaVersion: 2, guides: [], city: initialCity(), rows: initialTopics(), badges: [],
    active: null, nextId: 1, lastCompletedId: 0, settings: { mute: false, volume: 100 } }
}

export function missionHint({ wrong, task, selection }: ActiveMission) {
  const candidate = wrong === 1 ? assess(task, selection).hint : undefined
  return candidate ?? basicHint(task.kind)
}

export function transition(state: GameState, action: GameAction): Result {
  const { active, rows, nextId } = state
  const reject: Result = { state, outcome: 'invalid' }
  if (!action || typeof action !== 'object') return reject
  const limit: Result = { state, outcome: 'limit' }
  const change = (patch: Partial<GameState>): Result => ({ state: { ...state, ...patch }, outcome: 'ok' })
  const finish = (key: 'city' | Kind) => state.guides.includes(key) ? state.guides : [...state.guides, key]

  switch (action.type) {
    case 'guide': {
      const mission = active?.open ? active : null
      if (action.id !== mission?.id || typeof action.show !== 'boolean') return reject
      const key = mission?.task.kind ?? 'city'
      return change({ guides: action.show ? state.guides.filter(k => k !== key) : finish(key) })
    }
    case 'settings': {
      const { mute, volume } = action
      if (typeof mute !== 'boolean' || !integer(volume, 0, 100)) return reject
      const music = action.music === undefined ? state.settings.music : action.music
      if (music !== undefined && !integer(music, 0, 100)) return reject
      return change({ settings: music === undefined ? { mute, volume } : { mute, volume, music } })
    }
    case 'remove': {
      if (active?.open) return reject
      const city = remove(state.city,action.index,action.building)
      return city === state.city ? reject : change({ city: advance(city,rows) })
    }
    case 'build': {
      if (active?.open) return reject
      const city = build(state.city, action.x, action.y, action.building)
      return city === state.city ? reject : change({ ...develop(city,rows,state.badges), guides: finish('city') })
    }
    case 'open': {
      const topic = action.topic
      if (!topics.includes(topic)) return reject
      if (active?.topic === topic) return change({ active: { ...active, open: true } })
      if (active && action.replaceId !== active.id) return { state, outcome: 'confirm' }
      if (!active && action.replaceId !== undefined) return reject
      if (!integer(nextId + 1)) return limit
      const { level, row } = takeLevel(rows[topic])
      const task = generate(`${topic}${level}`, nextId)
      return change({ nextId: nextId + 1, rows: { ...rows, [topic]: row },
        guides: active ? finish(active.task.kind) : state.guides,
        active: { topic, task, id: nextId, seed: nextId, open: true, selection: null,
          hinted: false, wrong: 0, easier: rows[topic].pending } })
    }
  }
  if (!active?.open || active.id !== action.id) return reject
  const { topic, task, wrong, hinted } = active
  switch (action.type) {
    case 'close': return change({ active: { ...active, open: false } })
    case 'clearPark':
      return topic === 'G' ? change({ active: { ...active, selection: null } }) : reject
    case 'select': {
      if (check(task, action.answer) === 'invalid') return reject
      return change({ active: { ...active, selection: structuredClone(action.answer as Answer) } })
    }
    case 'hint': {
      return { ...change({ active: { ...active, hinted: true } }), hint: missionHint(active) }
    }
    case 'submit': {
      // An input event carries the attempt count visible when it was created.
      if (action.attempt !== wrong) return reject
      const feedback = assess(task, active.selection)
      if (feedback.result === 'invalid') return reject
      if (feedback.result === 'wrong') {
        if (!integer(wrong + 1)) return limit
        const support = wrong + 1 >= 2
        return { outcome: 'wrong', ...(support ? { hint: basicHint(task.kind) } : { suggestion: feedback.hint }),
          state: { ...state, guides: finish(task.kind), active: { ...active, wrong: wrong + 1, hinted: hinted || support },
            rows: support ? { ...rows, [topic]: { ...rows[topic], pending: true } } : rows } }
      }
      try {
        const city = reward(state.city)
        const updated = { ...rows, [topic]: complete(rows[topic], wrong, hinted) }
        return { outcome: 'correct', state: { ...state, guides: finish(task.kind), rows: updated, ...develop(city,updated,state.badges),
          active: null, lastCompletedId: active.id } }
      } catch (error) {
        if (error instanceof RangeError) return limit
        throw error
      }
    }
    default: return reject
  }
}

const warnings = {
  empty: '', ready: '',
  backup: 'Ana kayıt okunamadı. Yedek geri yüklensin mi? Son işlemler eksik olabilir.',
  corrupt: 'Geçerli kayıt yok. Yeni oyun önceki kaydı değiştirir.',
  newer: 'Daha yeni kayıt sürümü bulundu. Yazma durduruldu.',
  memory: 'Yalnız bellekte oynuyorsunuz. Yenilemede kaydedilmemiş ilerleme kaybolur.',
  conflict: 'Diğer sekmede kayıt değişti. Tek sekmede yeniden yükleyin.',
}

export function createStore(
  getStorage: () => StoragePort = () => window.localStorage,
  events: EventTarget | undefined = typeof window === 'undefined' ? undefined : window,
) {
  let status: keyof typeof warnings
  let state: GameState | null = null
  let backup: GameState | null = null
  try {
    const loaded = readSave(getStorage())
    status = loaded.status
    if (loaded.status === 'ready') state = loaded.state
    if (loaded.status === 'backup') backup = loaded.backup
    if (loaded.status === 'empty') state = initialState()
  } catch {
    status = 'memory'
    state = initialState()
  }

  function onStorage(event: Event) {
    const { key } = event as StorageEvent
    if (key === null || key === primaryKey || key === backupKey) status = 'conflict'
  }
  events?.addEventListener('storage', onStorage)

  function commit(next: GameState, reset = false) {
    if (status === 'newer' || status === 'conflict') return false
    if (status !== 'memory') {
      try {
        status = writeSave(getStorage(), next, reset)
        if (status === 'newer') return false
      } catch {
        status = 'memory'
      }
    }
    state = next
    backup = null
    return true
  }

  return {
    get status() { return status },
    get warning() { return warnings[status] },
    snapshot: () => structuredClone(state),
    dispose: () => events?.removeEventListener('storage', onStorage),
    restore(confirmed: boolean) {
      if (confirmed === true && status === 'backup' && backup) commit(backup)
    },
    reset(confirmed: boolean) {
      if (confirmed === true) {
        const fresh = initialState()
        if (state) fresh.settings = state.settings
        commit(fresh, true)
      }
    },
    dispatch(action: GameAction) {
      if (!state || status === 'conflict' || status === 'newer') return { outcome: 'blocked' as const }
      const result = transition(state, action)
      if (result.state !== state && !commit(result.state)) return { outcome: 'blocked' as const }
      return { outcome: result.outcome, hint: result.hint, suggestion: result.suggestion }
    },
  }
}
