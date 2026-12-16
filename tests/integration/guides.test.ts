import { expect, it } from 'vitest'
import { initialState, transition } from '../../src/app/store'
import { backupKey, primaryKey, readSave, validSave } from '../../src/app/save'
import { solve } from '../solve'

it('eski ses ayarları geçerlidir ve müzik düzeyi doğrulanır', () => {
  const old = initialState()
  expect(validSave(old)).toBe(true)
  const settings = { ...old.settings, music: 30 }
  const next = transition(old, { type: 'settings', ...settings }).state
  expect(next).toEqual({ ...old, settings })
  expect(validSave(next)).toBe(true)
  for (const music of [-1, 0.5, 101]) {
    expect(validSave({ ...next, settings: { ...settings, music } })).toBe(false)
    expect(transition(next, { type: 'settings', ...settings, music }).state).toBe(next)
  }
})

const start = () => transition(initialState(), { type: 'open', topic: 'W' }).state

it('yardımı geçme ve yeniden açma yalnızca ilgili öğreticiyi değiştirir', () => {
  const mission = start()
  const hide = transition(mission, { type: 'guide', id: 1, show: false }).state
  expect(hide).toEqual({ ...mission, guides: ['W1'] })
  expect(transition(hide, { type: 'guide', id: 2, show: true }).state).toBe(hide)
  expect(transition(hide, { type: 'guide', show: true }).state).toBe(hide)
  expect(transition(hide, { type: 'guide', id: 1, show: true }).state).toEqual(mission)
  const closed = transition(hide, { type: 'close', id: 1 }).state
  const skipped = transition(closed, { type: 'guide', show: false }).state
  expect(skipped).toEqual({ ...closed, guides: ['W1','city'] })
  expect(transition(skipped, { type: 'guide', show: true }).state).toEqual(closed)
})

it('geçersiz gönderim anlatımı sürdürür, ilk geçerli gönderim veya onaylı bırakma bitirir', () => {
  const s = start()
  const submit = { type: 'submit', id: 1, attempt: 0 } as const
  expect(transition(s, submit).state.guides).toEqual([])
  const selected = (answer: unknown) => transition(s, { type: 'select', id: 1, answer }).state
  const wrong = transition(selected({ slices: [] }), submit).state
  expect(wrong.guides).toEqual(['W1'])
  expect(wrong.active?.hinted).toBe(false)
  const done = transition(selected(solve(s.active!.task)), submit).state
  expect(done.guides).toEqual(['W1'])
  expect(done.rows.W.independent).toBe(1)
  expect(transition(s, { type: 'open', topic: 'M' }).state.guides).toEqual([])
  expect(transition(s, { type: 'open', topic: 'M', replaceId: 1 }).state.guides).toEqual(['W1'])
  const build = { type: 'build', building: 'house', x: 0, y: 4 } as const
  expect(transition(done, build).state.guides).toEqual(['W1'])
  expect(transition(done, { ...build, y: 0 }).state.guides).toEqual(['W1','city'])
})

it('v2.0.0 ana kayıt ve yedeği, yarım görev ile ses tercihlerini koruyarak açılır', () => {
  const old = { ...start(), settings: { mute: true, volume: 40 } }
  const json = JSON.stringify({...old,schemaVersion:1}, (key, value) => ['guides','rank','win'].includes(key) ? undefined : value)
  for (const key of [primaryKey, backupKey]) {
    const result = readSave({ getItem: k => k === key ? json : null, setItem: () => { throw Error('write') } })
    expect(result.status).toBe(key === primaryKey ? 'ready' : 'backup')
    expect(result.state ?? result.backup).toEqual({ ...old, guides: ['city','W1'] })
  }
})

it('bilinmeyen veya çift öğretici kimliklerini reddeder', () => {
  for (const guides of [null, 'W1', ['X'], ['W1','W1'], ['city','city'], ['M0'], [2]]) {
    expect(validSave({ ...initialState(), guides })).toBe(false)
  }
})
