// Run after npm run build. This uses a private browser profile and only visible UI controls.
import { strict as assert } from 'node:assert'
import { mkdir, mkdtemp } from 'node:fs/promises'
import { setTimeout as wait } from 'node:timers/promises'
import { chromium, expect, type Page } from '@playwright/test'
import { preview } from 'vite'

const long = process.argv.includes('--endurance')
const port = long ? 4186 : 4173
const origin = 'http://localhost:' + port
const errors: string[] = []
const sounds = new Set<string>()
const templates = new Set<string>()
let requests = 0
await mkdir('.work', { recursive: true })
const profile = await mkdtemp('.work/rehearsal-')
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const click = (p: Page, name: string) => button(p, name).click()

async function launch() {
  const context = await chromium.launchPersistentContext(profile, {
    serviceWorkers: 'block', viewport: { width: 1366, height: 768 },
  })
  await context.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin) {
      errors.push('external ' + url.origin)
      return route.abort()
    }
    requests++
    return route.continue()
  })
  await context.routeWebSocket('**/*', socket => {
    errors.push('WebSocket ' + socket.url())
    return socket.close()
  })
  context.on('weberror', event => errors.push(String(event.error())))
  context.on('response', r => { if (!r.ok()) errors.push(r.status() + ' ' + r.url()) })
  context.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text())
    if (msg.text().startsWith('ended ')) sounds.add(msg.text().slice(6))
  })
  await context.addInitScript(() => {
    addEventListener('unhandledrejection', e => console.error(String(e.reason)))
    document.addEventListener('ended', e => {
      if (e.target instanceof HTMLAudioElement && e.target.played.length && e.target.played.end(0) > 0)
        console.log('ended ' + e.target.src.split('/').pop())
    }, true)
  })
  const p = context.pages()[0]!
  p.setDefaultTimeout(10000)
  await p.goto(origin)
  return p
}

async function solve(p: Page, kind: string) {
  const text = await p.locator('#question').innerText()
  if (kind === 'W1' || kind === 'W2') {
    const parts = p.locator('#tank button')
    const d = await parts.count()
    let n = 0
    for (const [, a, b] of text.matchAll(/(\d+)\/(\d+)/g)) n += d * Number(a) / Number(b)
    assert(Number.isInteger(n) && n > 0)
    for (let i = 0; i < d; i++) {
      if ((await parts.nth(i).getAttribute('aria-pressed') === 'true') !== (i < n)) await parts.nth(i).click()
    }
  } else if (kind === 'W3') {
    const [, n, d] = text.match(/\d+/g)!.map(Number)
    for (let i = n!; i < d!; i++) await click(p, 'Su ekle')
  } else if (kind.startsWith('G')) {
    const area = text.match(/(\d+) birimkare/)
    const fence = text.match(/(\d+) birim çit/)
    assert(area || fence)
    for (let w = 1; w <= 6; w++) for (let h = 1; h <= 6; h++) {
      if (area && w * h !== Number(area[1])) continue
      if (fence && w + w + h + h !== Number(fence[1])) continue
      await p.locator('#garden button').first().click()
      await p.locator('#garden button').nth((h - 1) * 6 + w - 1).click()
      return
    }
    assert.fail(text)
  } else {
    const number = async (selector: string) => Number((await p.locator(selector).innerText()).match(/\d+/)![0])
    let due = 0
    if (kind === 'M1') {
      for (const card of await p.locator('.product').all()) {
        const qty = parseInt(await card.locator('.requested').innerText())
        const price = parseInt(await card.locator('.price').innerText())
        for (let i = 0; i < qty; i++) {
          await card.locator('button').last().click()
          due += price
        }
      }
    } else if (kind === 'M2') {
      due = await number('#paid') - await number('.price') * await number('.requested')
    } else {
      const price = await number('.price')
      due = price - price * await number('#discount') / 100
    }
    await button(p, '1 TL ekle').focus()
    for (let i = 0; i < due; i++) await p.keyboard.press('Space')
    assert.equal(await number('#cash'), due)
  }
}

async function status(p: Page, n: number, spent: number) {
  await expect(p.locator('#stats span').first()).toHaveText((200 + n * 100 - spent) + ' altın')
  await expect(p.locator('#stats span').last()).toHaveText(n * 50 + ' XP')
  await expect(p.locator('#level')).toHaveText(n >= 7 ? 'Küçük şehir' : n >= 3 ? 'Kasaba' : 'Köy')
  assert.deepEqual(errors, [])
}

async function round(p: Page, n: number) {
  await click(p, ['Su yönetimi', 'Park tasarımı', 'Market yönetimi'][(n - 1) % 3]!)
  const meta = await p.locator('.meta').innerText()
  assert(meta.includes('#' + n + ' ·'))
  const kind = meta.match(/[WGM][123]/)![0]
  templates.add(kind)
  if (n === 1) {
    await p.locator('#tank button').first().click()
    await p.locator('#tank button').nth(1).click()
    await click(p, 'Kontrol et')
    await expect(p.locator('#feedback')).toContainText('Tekrar dene')
    await click(p, 'İpucu')
    await expect(p.locator('#hint')).not.toBeEmpty()
  }
  await solve(p, kind)
  await click(p, 'Kontrol et')
  await expect(p.locator('.success')).toBeVisible()
  if (n === 1) await expect.poll(() => sounds.has('soundSuccess.ogg')).toBe(true)
  await click(p, 'Şehre dön')
  return kind
}

const server = await preview({ preview: { port, host: 'localhost', strictPort: true } })
let page: Page | undefined
try {
  page = await launch()
  const start = performance.now()
  await click(page, 'Yeni oyun')
  await expect.poll(() => sounds.has('soundClick.ogg')).toBe(true)
  await click(page, 'Öğreticiyle Başla')
  await status(page, 0, 0)
  await click(page, 'Ses ayarları')
  await page.locator('#volume').press('Home')
  await page.locator('#volume').press('ArrowRight')
  await click(page, 'Tamam')
  let spent = 0
  const count = long ? 61 : 21
  const elapsed = () => Math.floor((performance.now() - start) / 1000)
  for (let i = 1; i <= count; i++) {
    if (long) await wait(Math.max(0, start + (i - 1) * 20000 - performance.now()))
    const kind = await round(page, i)
    if (i === 1 || i === 3 || i === 7) {
      const name = i === 1 ? 'Ev' : i === 3 ? 'Park' : 'Market'
      await click(page, name + ' inşa et')
      await page.locator('#cells button').nth(70 + i).click()
      spent += i === 1 ? 100 : i === 3 ? 150 : 250
      if (i === 1) await expect.poll(() => sounds.has('soundBuild.ogg')).toBe(true)
    }
    await status(page, i, spent)
    if (i % 7 === 0 || i === count) {
      await click(page, 'Gelişim raporu')
      await expect(page.locator('.earned')).toHaveCount(4)
      await expect(page.locator('#supported')).toHaveText('1')
      await expect(page.locator('#hinted')).toHaveText('1')
      const totals = await page.locator('[id$=completed]').allTextContents()
      assert.deepEqual(totals.map(Number), [0,1,2].map(j => Math.ceil((i - j) / 3)))
      await click(page, 'Şehre dön')
    }
    console.log(elapsed(), i, kind, await page.locator('#stats').innerText())
  }
  const seconds = elapsed()
  if (long) assert(seconds >= 1200)
  assert.equal(templates.size, 9)
  await page.context().close()
  page = await launch()
  await click(page, 'Devam et')
  await status(page, count, spent)
  for (const cls of ['house','park','market'])
    await expect(page.locator('#cells .' + cls)).toHaveCount(cls === 'house' ? 2 : 1)
  await click(page, 'Ses ayarları')
  await expect(page.locator('#volume')).toHaveValue('10')
  await click(page, 'Tamam')
  await round(page, count + 1)
  await status(page, count + 1, spent)
  await click(page, 'Gelişim raporu')
  await expect(page.locator('.earned')).toHaveCount(4)
  console.log(JSON.stringify({ origin, seconds, completed: count + 1, requests, errors,
    sounds: [...sounds], templates: [...templates] }))
} finally {
  await page?.context().close()
  await server.close()
}
