import { expect, it } from 'vitest'
import { initialState, transition, type GameState } from '../../src/app/store'
import { validSave } from '../../src/app/save'
import { check } from '../../src/domain/math'
import { generate } from '../../src/domain/missions'
import { recommend } from '../../src/domain/rules'
import type { Answer, Task, Topic } from '../../src/domain/types'
import { solve } from '../solve'

// A full 6×6 park exceeds every generated target. Zero is below every water and money target.
function wrong(t: Task): Answer {
  switch (t.kind) {
    case 'G1': case 'G2': case 'G3': return Array.from({ length: 36 }, (_, i) => i)
    case 'W1': case 'W2': return { slices: [] }
    case 'M1': return { counts: t.targets.map(() => 0), total: 0 }
    default: return 0
  }
}

it('900 sabit görevde geçerli yanlış ve geçersiz örnekler ayrı reddedilir', () => {
  for (const kind of ['W1','W2','W3','G1','G2','G3','M1','M2','M3'] as const) {
    for (let seed = 0; seed < 100; seed++) {
      const task = generate(kind, seed)
      expect(check(task, wrong(task))).toBe('wrong')
      expect(check(task, null)).toBe('invalid')
    }
  }
})

type Mode = 'independent' | 'hint' | 'retry' | 'twice'

function play(s: GameState, topic: Topic, mode: Mode) {
  let state = transition(s, { type: 'open', topic }).state
  const { task, id } = state.active!
  const errors = mode === 'twice' ? 2 : mode === 'retry' ? 1 : 0
  for (let attempt = 0; attempt < errors; attempt++) {
    state = transition(state, { type: 'select', id, answer: wrong(task) }).state
    const result = transition(state, { type: 'submit', id, attempt })
    expect(result.outcome).toBe('wrong')
    expect(result.state.city).toEqual(s.city)
    state = result.state
  }
  if (mode === 'hint') state = transition(state, { type: 'hint', id }).state
  state = transition(state, { type: 'select', id, answer: solve(task) }).state
  const result = transition(state, { type: 'submit', id, attempt: errors })
  expect(result.outcome).toBe('correct')
  expect(validSave(result.state)).toBe(true)
  return result.state
}

it('sentetik profillerde konu izolasyonu, düzey sınırları ve aynı ödül', () => {
  let state = initialState()
  for (let i = 1; i <= 10; i++) {
    state = play(state, 'W', 'independent')
    state = play(state, 'G', 'retry')
    state = play(state, 'M', 'hint')
    expect(state.rows.W.level).toBe(i < 5 ? 1 : i === 5 ? 2 : 3)
    expect(state.rows.G.level).toBe(1)
    expect(state.rows.M.level).toBe(1)
    expect(state.city).toMatchObject({ coins: 200 + i * 300, xp: i * 150 })
  }
  expect(state.rows.W.independent).toBe(10)
  expect(state.rows.G).toMatchObject({ independent: 0, hinted: 0 })
  expect(state.rows.M).toMatchObject({ independent: 0, hinted: 10 })
  expect(recommend(state.rows).topic).toBe('G')
})

it('karışık performansta son beş sonuç, iki yanlıştan sonra yalnız bir görevde destek', () => {
  let state = initialState()
  for (let i = 0; i < 6; i++) state = play(state, 'M', 'independent')
  expect(state.rows.M.level).toBe(3)
  state = play(state, 'M', 'retry')
  state = play(state, 'M', 'hint')
  expect(state.rows.M.recent).toEqual([true, true, true, false, false])
  expect(state.rows.M.level).toBe(3)
  state = play(state, 'M', 'twice')
  expect(state.rows.M).toMatchObject({ level: 3, pending: true, recent: [true, true, false, false, false] })
  state = play(state, 'G', 'independent')
  const easier = transition(state, { type: 'open', topic: 'M' }).state
  expect(easier.active).toMatchObject({ task: { kind: 'M2' }, easier: true })
  expect(easier.rows.M.pending).toBe(false)
  const closed = transition(easier, { type: 'close', id: easier.active!.id }).state
  const resumed = transition(closed, { type: 'open', topic: 'M' }).state
  expect(resumed).toEqual(easier)
  state = play(resumed, 'M', 'independent')
  expect(state.rows.M).toMatchObject({ level: 2, pending: false })
  expect(transition(state, { type: 'open', topic: 'M' }).state.active)
    .toMatchObject({ task: { kind: 'M2' }, easier: false })
})

it('hep yanlış yapılan yarım görevde denemeler artar, rapor ve ödül yerinde kalır', () => {
  const start = initialState()
  let state = transition(start, { type: 'open', topic: 'G' }).state
  state = transition(state, { type: 'select', id: 1, answer: wrong(state.active!.task) }).state
  for (let i = 0; i < 25; i++) {
    state = transition(state, { type: 'submit', id: 1, attempt: i }).state
    expect(state.active?.wrong).toBe(i + 1)
    expect(state.rows.G).toMatchObject({ completed: 0, recent: [], level: 1, pending: i >= 1 })
    expect(state.city).toEqual(start.city)
    expect(validSave(state)).toBe(true)
  }
})
