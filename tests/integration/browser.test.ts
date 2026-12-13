import { it, expect } from 'vitest'
import { chromium } from '@playwright/test'
import { build } from 'vite'

// This name exists only in the isolated in-memory test document.
declare const TestStore: typeof import('../../src/app/store')

it('Chromium LocalStorage sürekliliği ve gerçek sekme bildirimi', async () => {
  const output = await build({
    configFile: false, logLevel: 'silent', publicDir: false,
    build: { write: false, lib: { entry: 'src/app/store.ts', name: 'TestStore', formats: ['iife'] } },
  })
  const bundle = Array.isArray(output) ? output[0] : output
  if (!bundle || !('output' in bundle)) throw Error('Test paketi oluşturulamadı')
  const script = bundle.output[0].code
  const browser = await chromium.launch()
  try {
    const context = await browser.newContext()
    const url = 'http://localhost:4173/storage-test'
    await context.route(url, route => route.fulfill({ contentType: 'text/html', body: '<title>Test</title>' }))
    await context.addInitScript({ content: script + '\nglobalThis.TestStore = TestStore' })
    const page = await context.newPage()
    await page.goto(url)
    const saved = await page.evaluate(() => {
      const s = TestStore.createStore()
      s.dispatch({ type: 'open', topic: 'W' })
      s.dispatch({ type: 'select', id: 1, answer: { slices: [0] } })
      s.dispatch({ type: 'hint', id: 1 })
      s.dispatch({ type: 'close', id: 1 })
      return s.snapshot()
    })
    expect(saved?.active?.selection).toEqual({ slices: [0] })
    await page.reload()
    expect(await page.evaluate(() => TestStore.createStore().snapshot())).toEqual(saved)
    const watcher = await page.evaluateHandle(() => TestStore.createStore())
    const other = await context.newPage()
    await other.goto(url)
    await other.evaluate(() => {
      const s = TestStore.createStore()
      s.dispatch({ type: 'open', topic: 'W' })
      const task = s.snapshot()!.active!.task
      if (task.kind !== 'W1') throw Error('Beklenmeyen şablon')
      s.dispatch({ type: 'select', id: 1, answer: { n: task.n * 2, d: task.d * 2 } })
      s.dispatch({ type: 'submit', id: 1, attempt: 0 })
    })
    await expect.poll(() => watcher.evaluate(s => s.status)).toBe('conflict')
    expect(await watcher.evaluate(s => s.dispatch({ type: 'open', topic: 'G' }).outcome)).toBe('blocked')
    await page.reload()
    expect(await page.evaluate(() => TestStore.createStore().snapshot())).toMatchObject({
      active: null, city: { coins: 300, xp: 50 }, rows: { W: { completed: 1, independent: 0, hinted: 1 } },
    })
  } finally {
    await browser.close()
  }
}, 20000)
