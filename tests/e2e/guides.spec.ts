import { expect, test, type Page } from '@playwright/test'
import type { Topic } from '../../src/domain/types'

const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const click = (p: Page, name: string) => button(p, name).click()
const guide = (p: Page) => p.locator('.guide:visible')
const resume = async (p: Page) => { await p.reload(); await click(p, 'Devam et') }
const saved = (p: Page) => p.evaluate(() => JSON.parse(localStorage.getItem('mathcity.primary')!) as import('../../src/app/store').GameState)

async function start(p: Page) {
  await p.goto('/')
  await click(p, 'Yeni oyun')
  await click(p, 'Öğreticiyle Başla')
}

async function inspect(p: Page, name: string) {
  for (const [width, height] of [[1366,768], [800,600], [844,390]] as const) {
    await p.setViewportSize({ width, height })
    await expect(guide(p)).toHaveCount(1)
    await p.screenshot({ path: `test-results/guides/${width}-${name}.png` })
    const layout = await p.evaluate(() => {
      const dialog = document.querySelector('dialog[open]')
      const scope = dialog ?? document.querySelector('#city')!
      const rect = (k: string) => scope.querySelector(k)!.getBoundingClientRect()
      const target = rect('.guided'), arrow = rect('.pointer'), label = rect('.guide')
      const overlap = (a: DOMRect, b: DOMRect) =>
        a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
      return {
        outside: [label, arrow, target].some(b => b.left < 0 || b.top < 0 || b.bottom > innerHeight ||
          b.right > innerWidth || !b.width || !b.height),
        collision: overlap(target, label) || overlap(arrow, target) || overlap(arrow, label),
        aligned: arrow.top < target.bottom && arrow.bottom > target.top &&
          Math.min(Math.abs(arrow.right - target.left), Math.abs(target.right - arrow.left)) < 16,
        overflow: [document.documentElement, ...(dialog ? [dialog] : [])]
          .some(el => el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth),
      }
    })
    expect(layout, width + name).toEqual({ outside: false, collision: false, aligned: true, overflow: false })
  }
}

test('şehir turu ve su yardımı, ödül, ev, yenileme ve bağımsız çözüm', async ({ page: p }) => {
  await start(p)
  await expect(guide(p)).toContainText('su deposuna')
  await inspect(p, 'start')
  await button(p, 'Su yönetimi').press('Enter')
  await expect(guide(p)).toContainText('dilim')
  const old = await saved(p)
  await click(p, 'Geç')
  await expect(guide(p)).toHaveCount(0)
  await click(p, 'Görev yardımı')
  expect(await saved(p)).toEqual(old)
  await p.locator('#tank button').first().press('Space')
  await expect(guide(p)).toContainText('Kontrol et')
  await resume(p)
  await inspect(p, 'check')
  await click(p, 'Kontrol et')
  await expect(p.locator('.success')).toContainText('XP')
  await expect(p.locator('.success')).toContainText('Altınla')
  await click(p, 'Şehre dön')
  await resume(p)
  await expect(guide(p)).toContainText('Ev')
  await inspect(p, 'house')
  await click(p, 'Ev inşa et')
  await inspect(p, 'place')
  await p.locator('#cells button').nth(40).click()
  await expect(guide(p)).toContainText('boş')
  await expect(p.locator('#notice')).toBeVisible()
  await inspect(p, 'road')
  await p.locator('#cells button').nth(60).click()
  await expect(guide(p)).toHaveCount(0)
  await expect(p.locator('#notice')).toContainText('Ev hazır')
  await resume(p)
  await expect(guide(p)).toHaveCount(0)
  const s = await saved(p)
  expect(s.city).toMatchObject({ coins: 200, xp: 50 })
  expect(s.rows.W).toMatchObject({ independent: 1, hinted: 0, completed: 1 })
  await click(p, 'Su yönetimi')
  await expect(guide(p)).toHaveCount(0)
  await click(p, 'Görev yardımı')
  await expect(guide(p)).toContainText('dilim')
  await click(p, 'Görevi kapat')
  await click(p, 'Nasıl oynanır?')
  await click(p, 'Öğreticiyle Başla')
  await expect(guide(p)).toHaveCount(1)
})

test('geçme, konu onayı, ilk köşeyi koruma ve parkı temizleme', async ({ page: p }) => {
  await p.goto('/')
  await click(p, 'Yeni oyun')
  await click(p, 'Öğreticiyi Geç')
  await resume(p)
  await expect(guide(p)).toHaveCount(0)
  await click(p, 'Park tasarımı')
  await expect(guide(p)).toContainText('ilk köşesini')
  const cells = p.locator('#garden button')
  await cells.nth(8).press('Enter')
  await expect(guide(p)).toContainText('karşı köşesini')
  await inspect(p, 'corner')
  await p.keyboard.press('Escape')
  await click(p, 'Market yönetimi')
  await expect(guide(p)).toHaveCount(0)
  await click(p, 'Vazgeç')
  await click(p, 'Göreve devam et')
  await resume(p)
  await expect(guide(p)).toContainText('karşı köşesini')
  await expect(cells.nth(8)).toHaveAttribute('aria-pressed', 'true')
  await cells.nth(23).click()
  await expect(guide(p)).toContainText('Temizle')
  await inspect(p, 'rectangle')
  await click(p, 'Temizle')
  await expect(guide(p)).toContainText('ilk köşesini')
  await click(p, 'Geç')
  await resume(p)
  await expect(guide(p)).toHaveCount(0)
  await click(p, 'Görevi kapat')
  await click(p, 'Market yönetimi')
  await click(p, 'Bırak ve geç')
  await expect(guide(p)).toContainText('sepet')
  await click(p, 'Kontrol et')
  await click(p, 'İpucu')
  await expect(p.locator('#feedback')).not.toBeEmpty()
  await expect(p.locator('#hint')).not.toBeEmpty()
  await inspect(p, 'basket-hint')
  await click(p, 'Görevi kapat')
  await click(p, 'Park tasarımı')
  await click(p, 'Bırak ve geç')
  await expect(guide(p)).toHaveCount(0)
  expect((await saved(p)).city.xp).toBe(0)
})

test('v2.0.0 kaydındaki yarım göreve dokunarak yardım açılır ve yeni şehir turu sıfırlar', async ({ browser }) => {
  const p = await browser.newPage({ hasTouch: true, reducedMotion: 'reduce', viewport: { width: 844, height: 390 } })
  try {
    await start(p)
    await button(p, 'Park tasarımı').tap()
    await p.locator('#garden button').first().tap()
    await p.evaluate(() => {
      const old = JSON.parse(localStorage.getItem('mathcity.primary')!)
      old.schemaVersion = 1
      delete old.city.rank
      delete old.city.win
      delete old.guides
      localStorage.setItem('mathcity.primary', JSON.stringify(old))
    })
    await resume(p)
    await expect(guide(p)).toHaveCount(0)
    await button(p, 'Görev yardımı').tap()
    await expect(guide(p)).toContainText('karşı köşesini')
    expect(await p.evaluate(() => document.getAnimations().length)).toBe(0)
    await button(p, 'Geç').tap()
    await button(p, 'Görevi kapat').tap()
    await button(p, 'Ana menü').tap()
    await button(p, 'Yeni oyun').tap()
    await button(p, 'Yeni oyun başlat').tap()
    await button(p, 'Öğreticiyle Başla').tap()
    await expect(guide(p)).toContainText('su deposuna')
  } finally { await p.close() }
})

const topics = { W: 'Su yönetimi', G: 'Park tasarımı', M: 'Market yönetimi' }
for (const topic of ['W','G','M'] as Topic[]) {
  test(topic + ' üç düzeyin ilk kullanımında doğru kontrol vurgulanır', async ({ page: p }) => {
    await start(p)
    const s = await saved(p)
    for (const i of [0, 5, 6] as const) {
      if (i > 0) {
        s.city.coins = 200 + i * 100
        s.city.xp = i * 50
        s.nextId = i + 1
        s.lastCompletedId = i
        s.badges = ['first']
        s.guides.push(i === 5 ? `${topic}1` : `${topic}2`)
        s.rows[topic] = { completed: i, independent: i, hinted: 0, recent: Array(5).fill(true),
          level: i === 5 ? 2 : 3, pending: false }
      }
      // Seed the preceding completed tasks, open the next one through the real UI.
      await p.evaluate(data => localStorage.setItem('mathcity.primary', JSON.stringify(data)), s)
      await resume(p)
      await click(p, topics[topic])
      const kind = topic + (i === 0 ? 1 : i - 3)
      await expect(p.locator('.meta')).toContainText(kind)
      const copy: Record<string, string> = { W1:'dilim', W2:'İki kap', W3:'litre', G1:'ilk köşesini',
        G2:'Çit', G3:'alan', M1:'sepet', M2:'Para üstü', M3:'İndirimli' }
      await expect(guide(p)).toContainText(copy[kind]!)
      const target = topic === 'G' ? '.parkField' : topic === 'W' ? (i === 6 ? '.amount' : '.tankField')
        : i === 0 ? '.shelf' : '.till'
      await expect(p.locator('dialog .guided')).toHaveClass(new RegExp(target.slice(1)))
      await inspect(p, kind)
      const area = p.locator('#activity')
      const height = (await area.boundingBox())!.height
      if (topic === 'M') {
        if (i === 0) {
          await click(p, 'Elma artır')
          await expect(guide(p)).toContainText('toplam')
          await inspect(p, 'till')
        }
        await button(p, '1 TL ekle').press('Space')
      } else if (topic === 'W') {
        if (i === 6) await click(p, 'Su ekle')
        else await p.locator('#tank button').first().click()
      } else {
        await p.locator('#garden button').first().click()
        await p.locator('#garden button').nth(7).click()
      }
      await expect(guide(p)).toContainText('Kontrol et')
      await expect(p.locator('dialog .guided')).toHaveId('check')
      expect((await area.boundingBox())!.height).toBe(height)
      await inspect(p, kind + '-submit')
      await click(p, 'Geç')
      await resume(p)
      await expect(guide(p)).toHaveCount(0)
    }
  })
}
