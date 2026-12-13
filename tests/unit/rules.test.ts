import { expect, it } from 'vitest'
import { assess, basicHint, chooseHint, complete, initialTopics, recommend, takeLevel, report } from '../../src/domain/rules'
import { generate } from '../../src/domain/missions'
import type { Kind, Task } from '../../src/domain/types'
import { solve } from '../solve'

it('doğru ve geçersiz cevaplar için hata adayı üretmez', () => {
  const samples: [Task, number][] = [
    [{ kind: 'M3', price: 8000, percent: 50 }, 4000],
    [{ kind: 'M2', price: 500, count: 2, paid: 2000 }, 1000],
    [{ kind: 'W3', d: 4, n: 2, q: 20 }, 40],
  ]
  for (const [t, input] of samples) expect(assess(t, input)).toEqual({ result: 'correct' })
  expect(assess({ kind: 'W2', n1: 1, n2: 1, d1: 2, d2: 4 }, { n: 2, d: 6 })).toEqual({ result: 'invalid' })
})

it('yalnız gözlenebilir yanlışlar için koşullu ipucu', () => {
  const samples: [Task, unknown, string][] = [
    [{ kind: 'W2', n1: 1, n2: 1, d1: 4, d2: 4 }, { slices: [2] }, 'add-both'],
    [{ kind: 'W3', d: 4, n: 1, q: 20 }, 20, 'filled'],
    [{ kind: 'G1', a: 2, b: 3 }, [0, 1], 'perimeter'],
    [{ kind: 'G2', a: 1, b: 2 }, [0, 1, 2, 3, 4, 5], 'area'],
    [{ kind: 'M2', price: 500, count: 2, paid: 1500 }, 1000, 'cost'],
    [{ kind: 'M2', price: 500, count: 2, paid: 1500 }, 1500, 'payment'],
    [{ kind: 'M3', price: 8000, percent: 25 }, 2000, 'discount'],
  ]
  for (const [task, input, id] of samples) {
    const feedback = assess(task, input)
    expect(feedback).toMatchObject({ result: 'wrong', hint: { id, text: expect.stringContaining('olabilir') } })
  }
  expect(chooseHint('M2', ['cost', 'payment'])).toEqual(basicHint('M2'))
  expect(assess(samples[0]![0], { slices: [] })).toMatchObject({ hint: basicHint('W2') })
})

it('kalıba uymayan yanlışta konuya özel genel yönlendirme', () => {
  const cases: [Task, unknown][] = [
    [{ kind: 'W3', d: 6, n: 2, q: 10 }, 10],
    [{ kind: 'G1', a: 3, b: 3 }, [0]],
    [{ kind: 'G2', a: 3, b: 3 }, [0]],
    [{ kind: 'M3', price: 4000, percent: 25 }, 100],
  ]
  for (const [task, answer] of cases) {
    expect(assess(task, answer)).toEqual({ result: 'wrong', hint: basicHint(task.kind) })
  }
})

it('900 soruda cevap önceliği ve şablonla uyumlu temel destek', () => {
  for (const kind of ['W1','W2','W3','G1','G2','G3','M1','M2','M3'] as const satisfies Kind[]) {
    expect(basicHint(kind).text.length).toBeGreaterThan(15)
    for (let seed = 0; seed < 100; seed++) {
      const task = generate(kind, seed)
      expect(assess(task, solve(task))).toEqual({ result: 'correct' })
      expect(basicHint(task.kind).id).toBe(kind)
    }
  }
})

it('0–5 gözlem, kayan pencere, alt ve üst düzeyler', () => {
  for (let hits = 0; hits <= 5; hits++) {
    let row = { ...initialTopics().W, level: 2 as const } as ReturnType<typeof initialTopics>['W']
    for (let i = 0; i < 5; i++) {
      expect(row.level).toBe(2)
      row = complete(row, i < hits ? 0 : 1, false)
    }
    expect(row.level).toBe(hits >= 4 ? 3 : hits <= 2 ? 1 : 2)
    expect(row.independent).toBe(hits)
    expect(row.hinted).toBe(0)
    const next = complete(row, 1, false)
    expect(next.recent).toEqual([...row.recent.slice(1), false])
    if (hits === 5) expect(next.level).toBe(3)
    if (hits === 0) expect(next.level).toBe(1)
  }
})

it('iki yanlış yükseltmeyi ve düşüşü engeller, bekleyen destek bir kez kullanılır', () => {
  for (const hit of [false, true]) {
    const row = { ...initialTopics().W, level: 2 as const, recent: [hit, hit, hit, hit], pending: true }
    const end = complete(row, 2, true)
    expect(end.level).toBe(2)
    const easier = takeLevel(end)
    expect(easier.level).toBe(1)
    expect(takeLevel(easier.row).level).toBe(2)
  }
  expect(takeLevel({ ...initialTopics().G, pending: true }).level).toBe(1)
})

it('rapor ve öneri gözleme dayanır, ilk hata ile ipucu ayrı sayılır', () => {
  const rows = initialTopics()
  expect(report(rows.W)).toMatchObject({ percent: null, enough: false })
  expect(recommend(rows).topic).toBe('W')
  rows.W = complete(rows.W, 0, true)
  expect(rows.W).toMatchObject({ independent: 0, hinted: 1, completed: 1 })
  expect(recommend(rows).topic).toBe('G')
  for (let i = 0; i < 5; i++) {
    rows.W = complete(rows.W, 0, false)
    rows.G = complete(rows.G, 0, false)
  }
  expect(recommend(rows).topic).toBe('W')
  rows.G = complete(rows.G, 1, false)
  expect(recommend(rows).topic).toBe('G')
  expect(report(rows.G)).toMatchObject({ enough: true, percent: 83, hinted: 0 })
  expect(rows.M.completed).toBe(0)
  expect(() => complete({ ...rows.G, completed: Number.MAX_SAFE_INTEGER }, 0, false)).toThrow()
})
