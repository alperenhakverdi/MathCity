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
  await btn(p, 'Öğreticiyle Başla').click()
  await expect(p.locator('#map canvas')).toHaveAttribute('height', '320')
}

async function reload(p: Page) {
  await p.reload()
  await btn(p, 'Devam et').click()
}

async function capture(p: Page, screen: string) {
  for (const [width, height] of [[1366, 768], [800, 600], [844, 390]] as const) {
    await p.setViewportSize({ width, height })
    await p.evaluate(() => Promise.all([...document.images].map(img => img.decode())))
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
      if (id === 7) {
        // Equal perimeter (18), different area (18 instead of 20).
        await draw(p, 3, 6)
      } else {
        await park(p, 0).press('Space')
        await park(p, 0).press('Enter')
        await expect(p.locator('#garden [aria-pressed=true]')).toHaveCount(1)
      }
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

test.describe('dokunmatik park ve market', () => {
  test.use({ hasTouch: true })
  test('park köşelerini dokunarak seçme ve sepeti tek dokunuşla düzenleme', async ({ page: p }) => {
    await start(p)
    await p.setViewportSize({ width: 844, height: 390 })
    await btn(p, 'Park tasarımı').tap()
    await park(p, 12).tap()
    await park(p, 18).tap()
    await expect(p.locator('#dimensions')).toHaveText('1 × 2')
    await btn(p, 'Kontrol et').tap()
    await btn(p, 'Şehre dön').tap()
    await btn(p, 'Market yönetimi').tap()
    await btn(p, 'Elma artır').tap()
    await expect(p.locator('.quantity').first()).toHaveText('1')
    await btn(p, 'Elma azalt').tap()
    await expect(p.locator('.quantity').first()).toHaveText('0')
    await btn(p, '1 TL ekle').tap()
    expect(await cash(p)).toBe(1)
  })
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

async function build(p: Page, name: string, i: number) {
  await btn(p, name + ' inşa et').click()
  await slot(p, i).click()
  await expect(slot(p, i)).toHaveAccessibleName(new RegExp('^' + name + ','))
}

test('şehir kilitleri, üç yapı, dört rozet, öneri ve yenilemeden sonra serbest pratik', async ({ page: p }) => {
  test.setTimeout(60000)
  await start(p)
  const stats = p.locator('#stats')
  const level = p.locator('#level')
  const green = btn(p, 'Park inşa et')
  const shop = btn(p, 'Market inşa et')
  await expect(level).toHaveText('Köy')
  await expect(green).toBeDisabled()
  await expect(shop).toBeDisabled()
  await expect(green).toContainText('Kasaba')
  await expect(shop).toContainText('Küçük Şehir')
  await capture(p, 'village')
  await build(p, 'Ev', 63)
  await slot(p, 17).click()
  await setCash(p, await basket(p))
  await complete(p)
  await slot(p, 11).click()
  const [n] = (await p.locator('#question').innerText()).match(/\d+/g)!.map(Number)
  for (let i = 0; i < n!; i++) await p.locator('#tank button').nth(i).click()
  await complete(p)
  await expect(stats).toContainText('100 XP')
  await expect(green).toBeDisabled()
  for (let id = 3; id <= 7; id++) {
    await slot(p, 14).click()
    if (id === 3) await btn(p, 'İpucu').click()
    await solvePark(p)
    await complete(p)
    if (id === 3) {
      await expect(level).toHaveText('Kasaba')
      await expect(stats).toContainText('150 XP')
      await expect(green).toContainText('150 altın')
      await expect(green).toHaveCSS('outline-style','solid')
      await expect(shop).toBeDisabled()
      await build(p, 'Park', 65)
      await capture(p, 'town')
    }
    if (id === 6) await expect(shop).toBeDisabled()
  }
  await expect(level).toHaveText('Kasaba')
  await expect(stats).toContainText('350 XP')
  await expect(shop).toBeDisabled()
  await slot(p, 17).click()
  await setCash(p, await basket(p))
  await complete(p)
  await slot(p, 11).click()
  const [second] = (await p.locator('#question').innerText()).match(/\d+/g)!.map(Number)
  for (let i=0;i<second!;i++) await p.locator('#tank button').nth(i).click()
  await complete(p)
  await build(p,'Ev',61)
  await build(p,'Ev',60)
  await build(p,'Park',66)
  await expect(level).toHaveText('Küçük Şehir')
  await expect(shop).toContainText('250 altın')
  await expect(shop).toHaveCSS('outline-style','solid')
  await build(p, 'Market', 67)
  await expect(stats).toContainText('250 altın')
  await reload(p)
  await expect(p.locator('#map canvas')).toHaveAttribute('height', '320')
  await expect(p.locator('#cells .house')).toHaveCount(4)
  await expect(p.locator('#cells .market')).toHaveCount(1)
  await expect(p.locator('#cells .park')).toHaveCount(2)
  await capture(p, 'city')
  await btn(p, 'Gelişim raporu').click()
  await expect(p.locator('.earned')).toHaveCount(4)
  for (const title of ['İlk görev', 'İlk inşaat', 'Üç görev türü', 'Küçük şehir']) {
    await expect(p.locator('.earned').filter({ hasText: title })).toHaveCount(1)
  }
  await expect(p.locator('#completed')).toHaveText('2')
  await expect(p.locator('#G-completed')).toHaveText('5')
  await expect(p.locator('#G-independent')).toHaveText('4 / 5')
  await expect(p.locator('#G-hinted')).toHaveText('1')
  await expect(p.locator('#M-independent')).toHaveText('2 / 2')
  await expect(p.locator('#advice')).toContainText('Park')
  await capture(p, 'report')
  await exit(p)
  await slot(p, 14).click()
  await expect(p.locator('.meta')).toContainText('#10 · G2')
  await solvePark(p)
  await btn(p, 'Kontrol et').dblclick()
  await exit(p)
  await expect(stats).toContainText('500 XP')
  await expect(stats).toContainText('350 altın')
  await btn(p, 'Gelişim raporu').click()
  await expect(p.locator('.earned')).toHaveCount(4)
  await expect(p.locator('#G-completed')).toHaveText('6')
})

test('konu değişimi iptal ve onay, bekleyen destek ve konu izolasyonu', async ({ page: p }) => {
  await start(p)
  for (let id = 1; id <= 5; id++) {
    await slot(p, 14).click()
    await solvePark(p)
    await complete(p)
  }
  await slot(p, 14).click()
  await draw(p, 1, 1)
  await check(p)
  await check(p)
  await expect(p.locator('#attempts')).toHaveText('Deneme: 2')
  await btn(p, 'Görevi kapat').click()
  await slot(p, 17).click()
  await expect(p.getByRole('dialog')).toContainText('rapora eklenmez')
  await btn(p, 'Vazgeç').click()
  await reload(p)
  await btn(p, 'Göreve devam et').click()
  await expect(p.locator('.meta')).toContainText('#6 · G2')
  await expect(p.locator('#attempts')).toHaveText('Deneme: 2')
  await expect(p.locator('#garden [aria-pressed=true]')).toHaveCount(1)
  await expect(p.locator('#hint')).not.toBeEmpty()
  await btn(p, 'Görevi kapat').click()
  await slot(p, 17).click()
  await btn(p, 'Bırak ve geç').click()
  await expect(p.locator('.meta')).toContainText('#7 · M1')
  await btn(p, 'Görevi kapat').click()
  await slot(p, 11).click()
  await btn(p, 'Bırak ve geç').click()
  await expect(p.locator('.meta')).toContainText('#8 · W1')
  await btn(p, 'Görevi kapat').click()
  await expect(p.locator('#stats')).toContainText('250 XP')
  await btn(p, 'Gelişim raporu').click()
  await expect(p.locator('#G-completed')).toHaveText('5')
  await expect(p.locator('#G-hinted')).toHaveText('0')
  await expect(p.locator('#M-completed')).toHaveText('0')
  await exit(p)
  await reload(p)
  await slot(p, 14).click()
  await btn(p, 'Bırak ve geç').click()
  await expect(p.locator('.meta')).toContainText('#9 · G1')
  await reload(p)
  await expect(p.locator('.meta')).toContainText('#9 · G1')
  await btn(p, 'Görevi kapat').click()
  await slot(p, 17).click()
  await btn(p, 'Bırak ve geç').click()
  await btn(p, 'Görevi kapat').click()
  await slot(p, 14).click()
  await btn(p, 'Bırak ve geç').click()
  await expect(p.locator('.meta')).toContainText('#11 · G2')
})

test('son boş kareyi doldurunca sıfır altınla park görevi ve market erişimi', async ({ page: p }) => {
  await start(p)
  // Synthetic valid save with 84 completed water missions and one vacant lot.
  await p.evaluate(() => {
    const key = 'mathcity.primary'
    const state = JSON.parse(localStorage.getItem(key)!) as import('../../src/app/store').GameState
    state.city.cells = state.city.cells.map((v, i) => !v && i !== 99 ? 'house' : v)
    state.city.xp = 4200
    state.city.coins = 100
    state.rows.W = { completed: 84, independent: 84, hinted: 0, level: 3, pending: false, recent: Array(5).fill(true) }
    state.nextId = 85
    state.lastCompletedId = 84
    state.badges = ['first', 'builder']
    localStorage.setItem(key, JSON.stringify(state))
  })
  await reload(p)
  await build(p, 'Ev', 99)
  await expect(p.locator('#cells .empty')).toHaveCount(0)
  await expect(p.locator('#stats span').first()).toHaveText('0 altın')
  await slot(p, 14).click()
  await solvePark(p)
  await complete(p)
  await expect(p.locator('#stats')).toContainText('4250 XP')
  await expect(p.locator('#stats')).toContainText('100 altın')
  await slot(p, 17).click()
  await expect(p.locator('.meta')).toContainText('#86 · M1')
})

test('450 TL üst sınırı ve doğru tutara rağmen hatalı sepet', async ({ page: p }) => {
  await start(p)
  await slot(p, 17).click()
  const target = await basket(p)
  await btn(p, 'Elma azalt').click()
  await setCash(p, target)
  await check(p)
  await expect(p.locator('#attempts')).toHaveText('Deneme: 1')
  await btn(p, '1 TL ekle').focus()
  await p.keyboard.down('Space')
  await expect.poll(() => cash(p), { timeout: 22000 }).toBe(450)
  await stopped(p)
  await p.keyboard.up('Space')
  await expect(p.locator('#attempts')).toHaveText('Deneme: 1')
  await expect(p.locator('#feedback')).toContainText('sınır')
  await btn(p, '1 TL çıkar').click()
  expect(await cash(p)).toBe(449)
})
