import { expect, it } from 'vitest'
import { initialState, transition, type GameAction, type GameState } from '../../src/app/store'
import type { Topic } from '../../src/domain/types'
import { solve } from '../solve'

function open(state: GameState, topic: Topic = 'W') {
  return transition(state, { type: 'open', topic }).state
}

function select(s: GameState, answer: unknown) {
  return transition(s, { type: 'select', id: s.active!.id, answer }).state
}

function submit(s: GameState) {
  return transition(s, { type: 'submit', id: s.active!.id, attempt: s.active!.wrong })
}

function finish(s: GameState) {
  return submit(select(s, solve(s.active!.task))).state
}

it('geçersiz girdi sayılmaz, geçerli yanlış ve çift tıklama ayrılır', () => {
  const s = open(initialState())
  expect(submit(s)).toMatchObject({ outcome: 'invalid', state: s })
  expect(select(s, { slices: [-1] })).toBe(s)
  const selected = select(s, { slices: [] })
  const first = submit(selected)
  expect(first).toMatchObject({ outcome: 'wrong', state: { active: { wrong: 1, hinted: false } } })
  const duplicate = transition(first.state, { type: 'submit', id: 1, attempt: 0 })
  expect(duplicate.state).toBe(first.state)
  const bad = select(first.state, { n: 7, d: 0 })
  expect(bad).toBe(first.state)
  const second = submit(bad)
  expect(second).toMatchObject({ outcome: 'wrong', hint: { id: 'W1' },
    state: { active: { wrong: 2, hinted: true }, rows: { W: { pending: true } } } })
  expect(second.state.city).toEqual(s.city)
  expect(second.state.rows.W.completed).toBe(0)
})

it('yarım görev korunur, konu değişimi mevcut kimliğin onayını gerektirir', () => {
  const slices: number[] = [0]
  const a = select(open(initialState()), { slices })
  slices.push(1)
  const b = transition(a, { type: 'hint', id: 1 }).state
  const closed = transition(b, { type: 'close', id: 1 }).state
  expect(closed.active!.selection).toEqual({ slices: [0] })
  expect(submit(closed).state).toBe(closed)
  expect(open(closed)).toEqual(b)
  expect(transition(b, { type: 'open', topic: 'G' }).outcome).toBe('confirm')
  expect(transition(b, { type: 'open', topic: 'G', replaceId: 2 }).state).toBe(b)
  const g = transition(b, { type: 'open', topic: 'G', replaceId: 1 }).state
  expect(g.active).toMatchObject({ id: 2, topic: 'G', wrong: 0, hinted: false })
  expect(g.city).toEqual(initialState().city)
  expect(g.rows.W.completed).toBe(0)
  expect(transition(g, { type: 'hint', id: 1 }).state).toBe(g)
})

it('tek geçişte tamamlama, ödül, ipucu, rapor ve rozet', () => {
  const hinted = transition(open(initialState()), { type: 'hint', id: 1 }).state
  const s = finish(hinted)
  expect(s).toMatchObject({ city: { coins: 300, xp: 50 }, lastCompletedId: 1, nextId: 2,
    active: null, badges: ['first'], rows: { W: { independent: 0, hinted: 1, completed: 1 } } })
  expect(hinted.city.coins).toBe(200)
  expect(transition(s, { type: 'submit', id: 1, attempt: 0 }).state).toBe(s)
  const next = open(s)
  expect(next.active!.id).toBe(2)
  expect(transition(next, { type: 'submit', id: 1, attempt: 0 }).state).toBe(next)
  expect(finish(next).city.coins).toBe(400)
})

it('100 pratikte benzersiz kimlik, tek ödül, dört rozet ve üç konu', () => {
  let s = initialState()
  for (const x of [0, 1]) s = transition(s, { type: 'build', x, y: 0, building: 'house' }).state
  expect(s.city.coins).toBe(0)
  for (let i = 1; i <= 100; i++) {
    const started = open(s, (['W', 'G', 'M'] as const)[i % 3]!)
    expect(started.active!.id).toBe(i)
    expect(started.city.coins).toBe(s.city.coins)
    s = finish(started)
    expect(s.city).toMatchObject({ coins: i * 100, xp: i * 50 })
  }
  expect(s.city.rank).toBe(2)
  for (const [x,building] of [[2,'house'],[3,'park'],[4,'park']] as const)
    s=transition(s,{type:'build',building,x,y:0}).state
  expect(s.city.rank).toBe(3)
  expect(s.badges).toEqual(['first', 'builder', 'all', 'city'])
  expect(s.rows.M.recent).toHaveLength(5)
})

it('sınır aşımında yarım ödül, kimlik veya rapor oluşmaz', () => {
  const max = Number.MAX_SAFE_INTEGER
  const state = { ...initialState(), nextId: max }
  expect(transition(state, { type: 'open', topic: 'M' })).toMatchObject({ state, outcome: 'limit' })
  const a = open(initialState())
  const s = select(a, solve(a.active!.task))
  const rich = { ...s, city: { ...s.city, coins: max } }
  expect(submit(rich)).toMatchObject({ state: rich, outcome: 'limit' })
})

it('görev açıkken inşa ve hatalı ayar reddedilir', () => {
  const s = open(initialState())
  for (const invalid of [null, undefined, {}, { type: 'start' }])
    expect(transition(s, invalid as GameAction).state).toBe(s)
  expect(transition(s, { type: 'build', x: 0, y: 0, building: 'house' }).state).toBe(s)
  expect(transition(s, { type: 'settings', mute: true, volume: 101 }).state).toBe(s)
  expect(transition(s, { type: 'open', topic: 'X' as Topic }).state).toBe(s)
})

it('önerilen ipucu ancak açılınca kullanılmış sayılır', () => {
  const s = open(initialState())
  const first = submit(select(s, { slices: [] }))
  expect(first.suggestion?.id).toBe('W1')
  expect(first.hint).toBeUndefined()
  expect(first.state.active!.hinted).toBe(false)
  const shown = transition(first.state, { type: 'hint', id: 1 })
  expect(shown.hint).toEqual(first.suggestion)
  expect(shown.state.active!.hinted).toBe(true)
})
