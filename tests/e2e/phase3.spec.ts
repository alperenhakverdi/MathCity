import { expect, test, type Page } from '@playwright/test'

const btn = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const slot = (p: Page, index: number) => p.locator('#cells button').nth(index)
const park = (p: Page, index: number) => p.locator('#garden button').nth(index)
const check = (p: Page) => btn(p, 'Kontrol et').click()
const exit = (p: Page) => btn(p, 'Şehre dön').click()

async function start(p: Page) {
  await p.setViewportSize({ width: 1366, height: 768 })
  await p.goto('/')
  await btn(p, 'Yeni oyun').click()
  await btn(p, 'Şehre git').click()
  await expect(p.locator('#map canvas')).toHaveAttribute('height', '320')
}

async function reload(p: Page) {
  await p.reload()
  await btn(p, 'Devam et').click()
}

async function capture(p: Page, screen: string) {
  for (const [width, height] of [[1366, 768], [800, 600], [844, 390]] as const) {
    await p.setViewportSize({ width, height })
    await p.screenshot({ path: `test-results/stage3/${width}-${screen}.png` })
    const boxes = await p.locator('#garden button').evaluateAll(cells => cells.map(cell => cell.getBoundingClientRect()))
    expect(boxes.every(box => Math.abs(box.width - box.height) < 1)).toBe(true)
    const layout = await p.evaluate(() => {
      const root = document.documentElement
      const modal = document.querySelector('dialog[open]')
      return [root.scrollWidth, root.scrollHeight,
        modal ? modal.scrollHeight - modal.clientHeight : 0,
        modal ? modal.scrollWidth - modal.clientWidth : 0,
        [...document.images].filter(img => !img.naturalWidth).length]
    })
    expect(layout, screen + width).toEqual([width, height, 0, 0, 0])
  }
}

async function complete(p: Page) {
  await check(p)
  await expect(p.getByRole('dialog')).toContainText('Görev tamamlandı!')
  await exit(p)
}

async function draw(p: Page, width: number, height: number) {
  await btn(p, 'Temizle').click()
  await park(p, 35).click()
  await park(p, (6 - height) * 6 + 6 - width).click()
  await expect(p.locator('#garden [aria-pressed=true]')).toHaveCount(width * height)
}

async function solvePark(p: Page) {
  const question = await p.locator('#question').innerText()
  const area = question.match(/(\d+) birimkare/)
  const fence = question.match(/(\d+) birim çit/)
  expect(area || fence).toBeTruthy()
  for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) {
    if (area && x * y !== Number(area[1])) continue
    if (fence && x + x + y + y !== Number(fence[1])) continue
    await draw(p, x, y)
    return
  }
  throw Error(question)
}

test('G1 → G2 → G3, köşeler, temizleme, geçersiz ve yanlış, altı birimlik kenar', async ({ page: p }) => {
  await start(p)
  for (let id = 1; id <= 7; id++) {
    await slot(p, 14).click()
    const kind = id <= 5 ? 'G1' : id === 6 ? 'G2' : 'G3'
    await expect(p.locator('.meta')).toContainText(`#${id} · ${kind}`)
    await expect(p.locator('#garden button')).toHaveCount(36)
    if ([1, 6, 7].includes(id)) {
      await check(p)
      await expect(p.locator('#attempts')).toHaveText('Deneme: 0')
      await park(p, 0).press('Space')
      await park(p, 0).press('Enter')
      await expect(p.locator('#garden [aria-pressed=true]')).toHaveCount(1)
      await check(p)
      await expect(p.locator('#attempts')).toHaveText('Deneme: 1')
      await btn(p, 'İpucu').click()
      await expect(p.locator('#hint')).not.toBeEmpty()
      await capture(p, kind + '-hint')
      await btn(p, 'Temizle').click()
      await check(p)
      await expect(p.locator('#attempts')).toHaveText('Deneme: 1')
    }
    await solvePark(p)
    if (id === 6) await expect(p.locator('#dimensions')).toContainText('4 × 6')
    if (id === 7) {
      await reload(p)
      await expect(p.locator('#garden [aria-pressed=true]')).toHaveCount(20)
      await capture(p, 'G3')
    }
    await complete(p)
  }
  await expect(p.locator('#stats')).toContainText('350 XP')
})

test('aynı alan için döndürülmüş çözüm ve klavyeyle köşe seçimi', async ({ page: p }) => {
  await start(p)
  await slot(p, 14).press('Enter')
  await expect(p.locator('#question')).toContainText('2 birimkare')
  await park(p, 0).press('Enter')
  await p.keyboard.press('ArrowRight')
  await p.keyboard.press('Space')
  await expect(p.locator('#dimensions')).toContainText('2 × 1')
  await complete(p)
})
