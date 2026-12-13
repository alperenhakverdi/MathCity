import { expect, it } from 'vitest'
import { createStore, initialState, type GameState } from '../../src/app/store'
import { primaryKey, backupKey, validSave } from '../../src/app/save'
import { solve } from '../solve'

function fixture() {
  const data = new Map<string, string>()
  const events = new EventTarget()
  let failedKey = ''
  const port = {
    getItem(key: string) { return data.get(key) ?? null },
    setItem(key: string, value: string) {
      if (key === failedKey) throw new Error('quota')
      data.set(key, value)
    },
  }
  const load = () => createStore(() => port, events)
  return { data, load, events, fail: (key: string) => { failedKey = key } }
}
type Store = ReturnType<typeof createStore>

function answer(store: Store, input?: unknown) {
  const { task, id, wrong } = store.snapshot()!.active!
  store.dispatch({ type: 'select', id, answer: input ?? solve(task) })
  return store.dispatch({ type: 'submit', id, attempt: wrong }).outcome
}

function reachTwo(store: Store) {
  for (let i = 0; i < 5; i++) {
    store.dispatch({ type: 'open', topic: 'W' })
    expect(answer(store)).toBe('correct')
  }
  expect(store.snapshot()!.rows.W.level).toBe(2)
}

it('ilk kullanım, kapatma, seçim, ipucu, kimlik ve ödül sonrası yenileme', () => {
  const f = fixture()
  const s = f.load()
  expect(s.status).toBe('empty')
  s.dispatch({ type: 'settings', mute: true, volume: 15 })
  s.dispatch({ type: 'open', topic: 'G' })
  expect(answer(s, Array.from({ length: 36 }, (_, i) => i))).toBe('wrong')
  s.dispatch({ type: 'hint', id: 1 })
  s.dispatch({ type: 'close', id: 1 })
  const saved = s.snapshot()!
  s.dispose()
  const next = f.load()
  expect(next.snapshot()).toEqual(saved)
  next.dispatch({ type: 'open', topic: 'G' })
  expect(next.snapshot()!.active).toEqual({ ...saved.active, open: true })
  expect(answer(next)).toBe('correct')
  const last = f.load()
  expect(last.snapshot()).toMatchObject({ active: null, lastCompletedId: 1, nextId: 2,
    settings: { mute: true, volume: 15 }, city: { coins: 300, xp: 50 }, rows: { G: { hinted: 1 } } })
  expect(last.dispatch({ type: 'submit', id: 1, attempt: 1 }).outcome).toBe('invalid')
  last.dispatch({ type: 'build', x: 3, y: 0, building: 'house' })
  expect(f.load().snapshot()!.city.coins).toBe(200)
})

it('iki yanlış desteği yenileme, yarım görev ve diğer konu boyunca saklanır, yalnız bir kez tüketilir', () => {
  const f = fixture()
  const s = f.load()
  reachTwo(s)
  s.dispatch({ type: 'open', topic: 'W' })
  expect(answer(s, { slices: [] })).toBe('wrong')
  expect(answer(s, { slices: [] })).toBe('wrong')
  s.dispatch({ type: 'close', id: 6 })
  const next = f.load()
  next.dispatch({ type: 'open', topic: 'W' })
  expect(next.snapshot()!.active).toMatchObject({ wrong: 2, hinted: true, id: 6, task: { kind: 'W2' } })
  expect(next.snapshot()!.rows.W.pending).toBe(true)
  expect(answer(next)).toBe('correct')
  expect(next.snapshot()!.rows.W).toMatchObject({ level: 2, pending: true, completed: 6 })
  next.dispatch({ type: 'open', topic: 'M' })
  expect(answer(next)).toBe('correct')
  const again = f.load()
  expect(again.snapshot()!.rows.W.pending).toBe(true)
  again.dispatch({ type: 'open', topic: 'W' })
  expect(again.snapshot()!.active!.task.kind).toBe('W1')
  expect(again.snapshot()!.rows.W.pending).toBe(false)
  again.dispatch({ type: 'close', id: 8 })
  const resumed = f.load()
  resumed.dispatch({ type: 'open', topic: 'W' })
  expect(resumed.snapshot()!.active!.task.kind).toBe('W1')
  resumed.dispatch({ type: 'open', topic: 'G', replaceId: 8 })
  resumed.dispatch({ type: 'open', topic: 'W', replaceId: 9 })
  expect(resumed.snapshot()!.active).toMatchObject({ id: 10, task: { kind: 'W2' } })
})

it('iki yanlış sonrası görevi bırakmak desteği silmez veya rapora girmez', () => {
  const f = fixture()
  const s = f.load()
  reachTwo(s)
  s.dispatch({ type: 'open', topic: 'W' })
  answer(s, { slices: [] })
  answer(s, { slices: [] })
  s.dispatch({ type: 'open', topic: 'M', replaceId: 6 })
  const again = f.load()
  expect(again.snapshot()!.rows.W).toMatchObject({ pending: true, completed: 5 })
  again.dispatch({ type: 'open', topic: 'W', replaceId: 7 })
  expect(again.snapshot()!.active).toMatchObject({ id: 8, task: { kind: 'W1' } })
  expect(again.snapshot()!.rows.W.pending).toBe(false)
})

it('bozuk ana kayıt sağlam yedeği ezmez, açık onay olmadan yüklemez', () => {
  const f = fixture()
  const s = f.load()
  s.dispatch({ type: 'open', topic: 'M' })
  const old = f.data.get(primaryKey)!
  s.dispatch({ type: 'hint', id: 1 })
  expect(f.data.get(backupKey)).toBe(old)
  f.data.set(primaryKey, '{')
  const next = f.load()
  expect(next.status).toBe('backup')
  expect(next.snapshot()).toBeNull()
  expect(next.warning).toBeTruthy()
  next.restore(false)
  expect(next.status).toBe('backup')
  next.restore(true)
  expect(next.snapshot()).toEqual(JSON.parse(old))
  expect(f.data.get(backupKey)).toBe(old)
  expect(f.data.get(primaryKey)).toBe(old)
  expect(f.load().status).toBe('ready')
})

it('iki bozuk kayıt, sıfırlama iptal ve onay, eski oyun geri dönmez', () => {
  const f = fixture()
  f.data.set(primaryKey, '{"schemaVersion":0}')
  f.data.set(backupKey, '{')
  const s = f.load()
  expect(s.status).toBe('corrupt')
  expect(s.dispatch({ type: 'open', topic: 'M' }).outcome).toBe('blocked')
  s.reset(false)
  expect(s.snapshot()).toBeNull()
  s.reset(true)
  expect(s.snapshot()).toEqual(initialState())
  s.dispatch({ type: 'open', topic: 'G' })
  s.reset(false)
  expect(s.snapshot()!.active).toBeTruthy()
  s.reset(true)
  for (const key of [primaryKey, backupKey]) expect(JSON.parse(f.data.get(key)!)).toEqual(initialState())
})

it.each([primaryKey, backupKey])('ileri sürümü korur %s', key => {
  const f = fixture()
  f.data.set(key, '{"schemaVersion":2}')
  const s = f.load()
  expect(s.status).toBe('newer')
  s.reset(true)
  s.restore(true)
  expect(s.dispatch({ type: 'open', topic: 'W' }).outcome).toBe('blocked')
  expect(f.data.get(key)).toBe('{"schemaVersion":2}')
})

it.each([primaryKey, backupKey])('yazma hatasında önceki ana kayıt ve RAM korunur %s', key => {
  const f = fixture()
  const s = f.load()
  s.dispatch({ type: 'open', topic: 'W' })
  const old = f.data.get(primaryKey)
  f.fail(key)
  expect(answer(s)).toBe('correct')
  expect(s.status).toBe('memory')
  expect(s.warning).toBeTruthy()
  expect(s.snapshot()!.city.coins).toBe(300)
  expect(f.data.get(primaryKey)).toBe(old)
  expect(f.load().snapshot()!.city.coins).toBe(200)
})

it('yazmadan hemen önce ileri sürüm belirirse yanlış başarı bildirimi üretmez', () => {
  const f = fixture()
  const s = f.load()
  f.data.set(primaryKey, '{"schemaVersion":9}')
  expect(s.dispatch({ type: 'open', topic: 'M' }).outcome).toBe('blocked')
  expect(s.status).toBe('newer')
  expect(f.data.get(primaryKey)).toBe('{"schemaVersion":9}')
})

it('depolama erişimi engelliyken bellekten oynanır', () => {
  const s = createStore(() => { throw new Error('disabled') })
  expect(s.status).toBe('memory')
  s.dispatch({ type: 'open', topic: 'G' })
  expect(answer(s)).toBe('correct')
  expect(s.snapshot()!.city.xp).toBe(50)
})

it('ikinci sekme değişikliği yazmayı durdurur, dispose dinleyiciyi kaldırır', () => {
  const f = fixture()
  const s = f.load()
  const disposed = f.load()
  disposed.dispose()
  const event = (key: string | null) => f.events.dispatchEvent(Object.assign(new Event('storage'), { key }))
  event('other')
  expect(s.status).toBe('empty')
  event(primaryKey)
  expect(s.status).toBe('conflict')
  expect(s.warning).toBeTruthy()
  s.reset(true)
  expect(s.dispatch({ type: 'open', topic: 'M' }).outcome).toBe('blocked')
  expect(f.data.size).toBe(0)
  expect(disposed.status).toBe('empty')
  const other = f.load()
  event(null)
  expect(other.status).toBe('conflict')
})

it('sahte ve tutarsız snapshot alanlarını reddeder, çağıran store durumunu değiştiremez', () => {
  const s = fixture().load()
  s.dispatch({ type: 'open', topic: 'W' })
  const state = s.snapshot()!
  expect(validSave(state)).toBe(true)
  const mutate: ((v: GameState) => void)[] = [
    v => { v.active!.id = 0 }, v => { v.nextId = 1 }, v => { v.lastCompletedId = 1 },
    v => { v.active!.selection = { slices: [-1] } }, v => { v.active!.wrong = 2 },
    v => { v.active!.seed++ }, v => { v.active!.task = { kind: 'W3', d: 3, n: 2, q: 10 } },
    v => { v.rows.W.recent = [true] }, v => { v.rows.G.independent++ },
    v => { v.settings.volume = 102 }, v => { v.city.coins++ }, v => { v.badges.push('all') },
    v => { v.active = null }, v => { v.rows.M.level = 3 },
  ]
  for (const fn of mutate) {
    const copy = structuredClone(state)
    fn(copy)
    expect(validSave(copy)).toBe(false)
  }
  expect(validSave({ ...state, extra: 1 })).toBe(false)
  state.city.coins = 0
  expect(s.snapshot()!.city.coins).toBe(200)
})

it('parkı temizlemek denemeyi silmez, boş seçim yenilemede de geçersizdir', () => {
  const f = fixture()
  const s = f.load()
  s.dispatch({ type: 'open', topic: 'G' })
  expect(answer(s, [0])).toBe('wrong')
  expect(s.dispatch({ type: 'clearPark', id: 1 }).outcome).toBe('ok')
  const reloaded = f.load()
  expect(reloaded.snapshot()!.active).toMatchObject({ wrong: 1, selection: null })
  expect(reloaded.dispatch({ type: 'submit', id: 1, attempt: 1 }).outcome).toBe('invalid')
  for (const cells of [[-1], [0, 1, 7], [2, 2], [36]]) {
    expect(reloaded.dispatch({ type: 'select', id: 1, answer: cells }).outcome).toBe('invalid')
  }
  expect(reloaded.snapshot()!.active).toMatchObject({ wrong: 1, selection: null })
  reloaded.dispatch({ type: 'open', topic: 'M', replaceId: 1 })
  expect(reloaded.dispatch({ type: 'clearPark', id: 2 }).outcome).toBe('invalid')
})

it('yeni şehir önceki ses tercihini hem ana kayıtta hem yedekte korur', () => {
  const f = fixture()
  const store = f.load()
  store.dispatch({ type: 'settings', mute: true, volume: 40 })
  store.dispatch({ type: 'open', topic: 'G' })
  store.reset(true)
  const expected = { ...initialState(), settings: { mute: true, volume: 40 } }
  expect(f.load().snapshot()).toEqual(expected)
  expect(JSON.parse(f.data.get(backupKey)!)).toEqual(expected)
})
