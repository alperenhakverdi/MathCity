import hints from '../data/rules.json'
import { check, equal, lcm, rectangle, sliceCount } from './math'
import { integer, type Kind, type Level, type Task, type Topic } from './types'

type Candidate = keyof typeof hints.candidates
export type Hint = { id: Kind | Candidate; text: string }
export function basicHint(kind: Kind): Hint {
  return { id: kind, text: hints.basic[kind] }
}

export function chooseHint(kind: Kind, matches: Candidate[]): Hint {
  if (matches.length !== 1) return basicHint(kind)
  const id = matches[0]!
  return { id, text: hints.candidates[id] }
}

export function assess(t: Task, answer: unknown) {
  const result = check(t, answer)
  if (result !== 'wrong') return { result }
  const matches: Candidate[] = []
  switch (t.kind) {
    case 'W2': {
      const d = lcm(t.d1, t.d2)
      if (equal(sliceCount(answer, d)!, d, t.n1 + t.n2, t.d1 + t.d2)) matches.push('add-both')
      break
    }
    case 'W3':
      if (answer === t.n * t.q) matches.push('filled')
      break
    case 'G1':
      if (rectangle(answer)!.perimeter === t.a * t.b) matches.push('perimeter')
      break
    case 'G2':
      if (rectangle(answer)!.area === 2 * (t.a + t.b)) matches.push('area')
      break
    case 'M2':
      if (answer === t.price * t.count) matches.push('cost')
      if (answer === t.paid) matches.push('payment')
      break
    case 'M3':
      if (answer === t.price * t.percent / 100) matches.push('discount')
  }
  return { result, hint: chooseHint(t.kind, matches) }
}

export interface TopicProgress {
  level: Level
  completed: number
  independent: number
  hinted: number
  recent: boolean[]
  pending: boolean
}
export type Topics = Record<Topic, TopicProgress>
export const topics = ['W', 'G', 'M'] as const

export function initialTopics(): Topics {
  const empty = (): TopicProgress => ({
    level: 1, completed: 0, independent: 0, hinted: 0, recent: [], pending: false,
  })
  return { W: empty(), G: empty(), M: empty() }
}

function bounded(n: number): Level {
  return n < 2 ? 1 : n > 2 ? 3 : 2
}

// Called only when allocating a new mission, never on resume.
export function takeLevel(row: TopicProgress) {
  return { level: bounded(row.level - Number(row.pending)), row: { ...row, pending: false } }
}

export function complete(row: TopicProgress, wrong: number, hinted: boolean): TopicProgress {
  const first = wrong === 0 && !hinted
  const recent = [...row.recent.slice(-4), first]
  const hits = recent.filter(Boolean).length
  const level = recent.length < 5 || wrong >= 2 ? row.level
    : bounded(row.level + Math.sign(hits - 3))
  const completed = row.completed + 1
  const independent = row.independent + Number(first)
  const assisted = row.hinted + Number(hinted)
  if (![completed, independent, assisted].every(n => integer(n))) throw new RangeError('Sayaç sınırı')
  return { level, completed, independent, hinted: assisted, recent, pending: row.pending || wrong >= 2 }
}

export function report(row: TopicProgress) {
  return {
    ...row, recent: [...row.recent], enough: row.recent.length === 5,
    percent: row.completed ? Math.round(row.independent / row.completed * 100) : null,
  }
}

export function recommend(rows: Topics) {
  const eligible = topics.filter(k => rows[k].recent.length === 5)
  const pool = eligible.length ? eligible : topics
  const score = (k: Topic) => eligible.length ? rows[k].recent.filter(Boolean).length : rows[k].completed
  const topic = pool.reduce((best, k) => score(k) < score(best) ? k : best)
  return { topic, reason: eligible.length
    ? 'Son beş görevde ilk denemede ipucusuz doğru sayısı en düşük konulardan biri.'
    : 'Yeterli gözlem yok. En az görev tamamlanan konulardan biri.' }
}
