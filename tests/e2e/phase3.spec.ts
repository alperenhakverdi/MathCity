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

async function cash(p: Page) {
  return Number.parseInt(await p.locator('#cash').innerText())
}

async function setCash(p: Page, target: number) {
  const diff = target - await cash(p)
  if (diff) {
    await btn(p, diff > 0 ? '1 TL ekle' : '1 TL çıkar').focus()
    for (let i = 0; i < Math.abs(diff); i++) await p.keyboard.press('Space')
  }
  expect(await cash(p)).toBe(target)
}

async function basket(p: Page) {
  let total = 0
  for (const product of await p.locator('.product').all()) {
    const cost = Number.parseInt(await product.locator('.price').innerText())
    const qty = Number.parseInt(await product.locator('.requested').innerText())
    for (let i = 0; i < qty; i++) await product.locator('button').last().click()
    await expect(product.locator('.quantity')).toHaveText(String(qty))
    for (let i = 0; i < qty; i++) total += cost
  }
  expect(total).toBeGreaterThan(0)
  return total
}

test('M1 sepet, M2 para üstü, M3 indirim ve hatalarda ilgili ipucu', async ({ page: p }) => {
  test.setTimeout(60000)
  await start(p)
  // Assisted at #3 and #6 leaves three independent hits in the window through #7.
  for (let id = 1; id <= 9; id++) {
    await slot(p, 17).click()
    const kind = id <= 5 ? 'M1' : id <= 8 ? 'M2' : 'M3'
    await expect(p.locator('.meta')).toContainText(`#${id} · ${kind}`)
    await check(p)
    await expect(p.locator('#attempts')).toHaveText('Deneme: 0')
    let target: number
    if (id <= 5) {
      target = await basket(p)
      if (id === 3) {
        await expect(p.locator('.product')).toHaveCount(3)
        await capture(p, 'M1')
        await setCash(p, target - 1)
        await reload(p)
        expect(await cash(p)).toBe(target - 1)
      }
    } else {
      const price = Number.parseInt(await p.locator('.price').innerText())
      if (id <= 8) {
        const qty = Number.parseInt(await p.locator('.requested').innerText())
        const paid = Number.parseInt(await p.locator('#paid').innerText())
        target = paid - price * qty
        if (id === 6) await setCash(p, paid)
      } else {
        const percent = Number.parseInt((await p.locator('#discount').innerText()).replace('%', ''))
        target = price - price / 100 * percent
        await setCash(p, target === price / 100 * percent ? 1 : price / 100 * percent)
      }
    }
    if ([3, 6, 9].includes(id)) {
      await check(p)
      await expect(p.locator('#attempts')).toHaveText('Deneme: 1')
      await btn(p, 'İpucu').click()
      await expect(p.locator('#hint')).toContainText(id === 3 ? 'Her ürün' : id === 6 ? 'Ödenen' : 'yüz eş')
      await capture(p, kind + '-hint')
    }
    await setCash(p, target)
    await complete(p)
    if (id === 7) await expect(p.locator('#stats')).toContainText('350 XP')
  }
  await expect(p.locator('#stats')).toContainText('450 XP')
})

async function stopped(p: Page) {
  const before = await cash(p)
  await p.waitForTimeout(450)
  expect(await cash(p)).toBe(before)
}

test('market basılı tutma, fare ve klavye bırakma, sınırlar ve odak kaybı', async ({ page: p }) => {
  await start(p)
  await slot(p, 17).click()
  const add = btn(p, '1 TL ekle')
  const sub = btn(p, '1 TL çıkar')
  await sub.click()
  await check(p)
  await expect(p.locator('#attempts')).toHaveText('Deneme: 0')
  await add.click()
  expect(await cash(p)).toBe(1)
  await add.hover()
  await p.mouse.down()
  await expect.poll(() => cash(p)).toBeGreaterThan(3)
  await p.mouse.up()
  await stopped(p)
  await sub.focus()
  await p.keyboard.down('Space')
  await expect.poll(() => cash(p)).toBe(0)
  await p.keyboard.up('Space')
  await stopped(p)
  await add.focus()
  await p.keyboard.down('Enter')
  await expect.poll(() => cash(p)).toBeGreaterThan(2)
  await btn(p, 'İpucu').focus()
  await p.keyboard.up('Enter')
  await stopped(p)
  await add.hover()
  await p.mouse.down()
  await p.mouse.move(2, 2)
  await stopped(p)
  await p.mouse.up()
  const count = p.locator('.quantity')
  await p.locator('.product button').last().hover()
  await p.mouse.down()
  await expect(count).toHaveText('5')
  await p.mouse.up()
  await expect(count).toHaveText('5')
  await p.locator('.product button').first().click()
  await expect(count).toHaveText('4')
  await add.hover()
  await p.mouse.down()
  await p.keyboard.press('Escape')
  await p.mouse.up()
  await btn(p, 'Göreve devam et').click()
  await stopped(p)
})

test.describe('dokunmatik market', () => {
  test.use({ hasTouch: true })
  test('dokunma bittiğinde ve iptal edildiğinde tekrar durur', async ({ page: p }) => {
    await start(p)
    await slot(p, 17).tap()
    const add = btn(p, '1 TL ekle')
    const cdp = await p.context().newCDPSession(p)
    for (const type of ['touchEnd', 'touchCancel'] as const) {
      const box = (await add.boundingBox())!
      const before = await cash(p)
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart',
        touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }] })
      await expect.poll(() => cash(p)).toBeGreaterThan(before + 1)
      await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [] })
      await stopped(p)
    }
    await cdp.detach()
  })
})
