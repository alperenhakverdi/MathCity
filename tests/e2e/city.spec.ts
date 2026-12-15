import { expect, test, type Page } from '@playwright/test'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const slot = (page: Page, x: number, y: number) => page.locator('#cells button').nth(y * 10 + x)
const slices = (page: Page) => page.locator('#tank button')
const stats = (page: Page) => page.locator('#stats')
const dialog = (page: Page) => page.getByRole('dialog')

async function capture(page: Page, screen: string) {
  const { width, height } = page.viewportSize()!
  await page.evaluate(() => Promise.all([...document.images].map(img => img.decode())))
  await page.screenshot({ path: `test-results/stage2/${width}-${screen}.png` })
  const layout = await page.evaluate(() => {
    const root = document.documentElement
    const modal = document.querySelector('dialog[open]')
    return {
      width: root.scrollWidth, height: root.scrollHeight,
      clipped: modal ? modal.scrollHeight > modal.clientHeight || modal.scrollWidth > modal.clientWidth : false,
      missing: [...document.images].some(img => img.naturalWidth === 0),
    }
  })
  expect(layout, screen).toEqual({ width, height, clipped: false, missing: false })
}

async function start(page: Page, record = false) {
  await page.goto('/')
  await expect(page.getByRole('status')).toHaveText('Görseller hazır')
  if (record) await capture(page, 'start')
  await button(page, 'Yeni oyun').click()
  await expect(page.locator('#map canvas')).toHaveAttribute('height', '320')
  if (record) await capture(page, 'tutorial')
  await button(page, 'Öğreticiyle Başla').click()
  await expect(page.locator('#cells button')).toHaveCount(100)
}

async function target(page: Page) {
  const text = await page.locator('#question').innerText()
  const fractions = [...text.matchAll(/(\d+)\/(\d+)/g)]
  const divisions = await slices(page).count()
  const denominators = fractions.map(match => Number(match[2]))
  let common = 1
  while (denominators.some(d => common % d !== 0)) common++
  expect(divisions).toBe(common)
  let filled = 0
  for (const [, n, d] of fractions) filled += (divisions / Number(d)) * Number(n)
  expect(fractions.length).toBeGreaterThan(0)
  expect(Number.isInteger(filled)).toBe(true)
  return filled
}

async function fill(page: Page, count: number) {
  const tank = slices(page)
  for (let i = 0; i < await tank.count(); i++) {
    const tile = tank.nth(i)
    if ((await tile.getAttribute('aria-pressed') === 'true') !== (i < count)) await tile.click()
  }
}

async function verify(page: Page, record = false) {
  await button(page, 'Kontrol et').click()
  await expect(dialog(page)).toContainText('Görev tamamlandı!')
  await expect(dialog(page)).toContainText('+100 altın')
  await expect(dialog(page)).toContainText('+50 XP')
  if (record) await capture(page, 'reward')
  await button(page, 'Şehre dön').click()
}

for (const [width, height] of [[1366, 768], [800, 600], [844, 390]] as const) {
  test(`${width}×${height} yeni oyun → ipuçlu su görevi → ev → yenileme → rapor`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', e => errors.push(e.message))
    await page.setViewportSize({ width, height })
    await start(page, true)
    await capture(page, 'city')
    await expect(stats(page)).toContainText('200 altın')
    await expect(slot(page, 2, 6)).toHaveAccessibleName(/Ev/)
    await slot(page, 1, 1).click()
    const n = await target(page)
    await fill(page, n + 1)
    await capture(page, 'water')
    await button(page, 'Kontrol et').click()
    await expect(dialog(page)).toContainText('Tekrar dene')
    await button(page, 'İpucu').click()
    await expect(page.locator('#hint')).toContainText('eş parçaya')
    await capture(page, 'hint')
    await fill(page, n)
    await verify(page, true)
    await expect(stats(page)).toContainText('300 altın')
    await button(page, 'Ev inşa et').click()
    await capture(page, 'build')
    await slot(page, 3, 6).click()
    await capture(page, 'built')
    await expect(stats(page)).toContainText('200 altın')
    await page.reload()
    await expect(button(page, 'Devam et')).toBeVisible()
    await capture(page, 'resume')
    await button(page, 'Devam et').click()
    await expect(stats(page)).toContainText('200 altın')
    await expect(stats(page)).toContainText('50 XP')
    await expect(page.locator('#cells button[aria-label^="Ev"]')).toHaveCount(2)
    await expect(slot(page, 3, 6)).toHaveAccessibleName(/Ev/)
    await button(page, 'Gelişim raporu').click()
    await expect(page.locator('#report')).toContainText('2 / 4 rozet')
    await expect(page.locator('#completed')).toHaveText('1')
    await expect(page.locator('#independent')).toHaveText('0 / 1')
    await expect(page.locator('#supported')).toHaveText('1')
    await expect(page.locator('#hinted')).toHaveText('1')
    await capture(page, 'report')
    expect(errors).toEqual([])
  })
}

test('bağımsız çözümlerle W1 → W2 ortak dilimler → W3 litre kontrolü', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  await start(page)
  for (let id = 1; id <= 6; id++) {
    await button(page, 'Su yönetimi').click()
    await expect(page.locator('.meta')).toContainText(`Görev #${id} · W${id === 6 ? 2 : 1}`)
    const n = await target(page)
    await fill(page, n)
    await expect(page.locator('#tank [aria-pressed=true]')).toHaveCount(n)
    if (id === 6) {
      await expect(page.locator('.gauge')).toHaveCount(2)
      await capture(page, 'w2')
    }
    await verify(page)
    if (id === 3) await expect(page.locator('#level')).toHaveText('Kasaba')
  }
  await button(page, 'Su yönetimi').click()
  await expect(page.locator('.meta')).toContainText('Görev #7 · W3')
  const [capacity, n, d] = (await page.locator('#question').innerText()).match(/\d+/g)!.map(Number) as [number, number, number]
  const step = capacity / d
  await expect(page.locator('#tank i')).toHaveCount(d)
  await expect(page.locator('#tank .full')).toHaveCount(n)
  const add = button(page, 'Su ekle')
  const less = button(page, 'Su azalt')
  await less.click()
  await expect(page.locator('#feedback')).toContainText('sınır')
  await expect(page.locator('#attempts')).toHaveText('Deneme: 0')
  await add.click()
  await expect(page.locator('#amount')).toHaveText(`Eklenen: ${step} L`)
  await less.click()
  await expect(page.locator('#amount')).toHaveText('Eklenen: 0 L')
  for (let i = n; i < d; i++) await add.click()
  await expect(page.locator('#tank .added')).toHaveCount(d - n)
  await capture(page, 'w3')
  await add.click()
  await expect(page.locator('#feedback')).toContainText('sınır')
  await expect(page.locator('#amount')).toHaveText(`Eklenen: ${capacity - n * step} L`)
  await verify(page)
  await expect(stats(page)).toContainText('900 altın')
  await expect(stats(page)).toContainText('350 XP')
  await expect(page.locator('#level')).toHaveText('Küçük şehir')
  await button(page, 'Gelişim raporu').click()
  await expect(page.locator('#independent')).toHaveText('7 / 7')
  await expect(page.locator('.recent .hit')).toHaveCount(5)
  await button(page, 'Şehre dön').click()
  await page.setViewportSize({ width: 844, height: 390 })
  await capture(page, 'level3')
  await button(page, 'Su yönetimi').click()
  const [size, full, total] = (await page.locator('#question').innerText()).match(/\d+/g)!.map(Number) as [number, number, number]
  expect(full * 2).toBeLessThan(total)
  for (let i = 0; i < full; i++) await add.click()
  await button(page, 'Kontrol et').click()
  await button(page, 'İpucu').click()
  await expect(page.locator('#hint')).toContainText('Dolu miktarı')
  await capture(page, 'w3-hint')
  await page.setViewportSize({ width: 800, height: 600 })
  await capture(page, 'w3-hint')
  await page.setViewportSize({ width: 844, height: 390 })
  await page.reload()
  await button(page, 'Devam et').click()
  await expect(page.locator('#hint')).toContainText('Dolu miktarı')
  await expect(page.locator('#amount')).toHaveText(`Eklenen: ${size * full / total} L`)
  await button(page, 'Kontrol et').click()
  await expect(page.locator('#hint')).toContainText('boş bölmeleri')
  for (let i = 2 * full; i < total; i++) await add.click()
  await verify(page)
  await button(page, 'Su yönetimi').click()
  await expect(page.locator('.meta')).toContainText('Görev #9 · W2')
  await fill(page, await target(page))
  await capture(page, 'w2')
  await verify(page)
  await button(page, 'Su yönetimi').click()
  await expect(page.locator('.meta')).toContainText('Görev #10 · W3')
})

test('geçersiz giriş, kapatma ve yenileme sırasında kimlik, seçim ve ipucu', async ({ page }) => {
  await start(page)
  await button(page, 'Su yönetimi').press('Enter')
  const question = await page.locator('#question').innerText()
  await button(page, 'Kontrol et').press('Enter')
  await expect(page.locator('#feedback')).toContainText('Önce bir dilim')
  await expect(page.locator('#attempts')).toHaveText('Deneme: 0')
  await expect(page.locator('#hint')).toBeEmpty()
  const tank = slices(page)
  await tank.first().press('Space')
  await tank.last().press('Space')
  await button(page, 'Kontrol et').press('Enter')
  await expect(page.locator('#attempts')).toHaveText('Deneme: 1')
  await expect(page.locator('#hint')).toBeEmpty()
  await button(page, 'İpucu').click()
  const hint = await page.locator('#hint').innerText()
  expect(hint).toContain('eş parçaya')
  await page.keyboard.press('Escape')
  await expect(button(page, 'Göreve devam et')).toBeFocused()
  await button(page, 'Gelişim raporu').click()
  await expect(page.locator('#completed')).toHaveText('0')
  await expect(page.locator('#independent')).toHaveText('—')
  await button(page, 'Şehre dön').click()
  for (const open of [false, true]) {
    await page.reload()
    await button(page, 'Devam et').click()
    if (!open) {
      await expect(dialog(page)).toHaveCount(0)
      await button(page, 'Göreve devam et').click()
    }
    await expect(page.locator('.meta')).toContainText('Görev #1 · W1')
    await expect(page.locator('#question')).toHaveText(question)
    await expect(page.locator('#attempts')).toHaveText('Deneme: 1')
    await expect(page.locator('#hint')).toHaveText(hint)
    await expect(tank.first()).toHaveAttribute('aria-pressed', 'true')
    await expect(tank.last()).toHaveAttribute('aria-pressed', 'true')
    await expect(tank.nth(1)).toHaveAttribute('aria-pressed', 'false')
  }
  await button(page, 'Görevi kapat').click()
  await slot(page, 1, 1).click()
  await tank.first().press('Space')
  await verify(page)
  await expect(stats(page)).toContainText('300 altın')
})

test('hızlı çift gönderimde tek ödül, yeni pratikte yeni kimlik', async ({ page }) => {
  await start(page)
  await button(page, 'Su yönetimi').click()
  await fill(page, await target(page))
  await button(page, 'Kontrol et').dblclick()
  await expect(dialog(page)).toContainText('Görev tamamlandı!')
  expect(await stats(page).innerText()).toContain('50 XP')
  await page.reload()
  await button(page, 'Devam et').click()
  await expect(stats(page)).toContainText('300 altın')
  await expect(stats(page)).toContainText('50 XP')
  await button(page, 'Gelişim raporu').click()
  await expect(page.locator('#independent')).toHaveText('1 / 1')
  await button(page, 'Şehre dön').click()
  await button(page, 'Su yönetimi').click()
  await expect(page.locator('.meta')).toContainText('Görev #2 · W1')
  await fill(page, await slices(page).count())
  await button(page, 'Kontrol et').click()
  await expect(page.locator('#hint')).toBeEmpty()
  await button(page, 'Kontrol et').press('Enter')
  await expect(page.locator('#attempts')).toHaveText('Deneme: 2')
  await expect(page.locator('#hint')).toContainText('eş parçaya')
})

test('modal, yasak hücre, klavye inşaatı, sıfır bakiye ve ücretsiz görev', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  await start(page)
  await expect(slot(page, 4, 1)).toBeEnabled()
  await expect(slot(page, 4, 1)).toContainText('Park')
  await expect(slot(page, 7, 1)).toBeEnabled()
  await expect(slot(page, 7, 1)).toContainText('Market')
  await expect(page.locator('#cells .road')).toHaveCount(10)
  await expect(page.locator('#cells .empty')).toHaveCount(86)
  await button(page, 'Ev inşa et').click()
  const box = (await slot(page, 0, 0).boundingBox())!
  await button(page, 'Nasıl oynanır?').click()
  await page.mouse.click(box.x + 10, box.y + 10)
  await expect(dialog(page)).toContainText('Şehrine hoş geldin')
  await button(page, 'Öğreticiyle Başla').click()
  await expect(slot(page, 0, 0)).toHaveAccessibleName(/^Boş/)
  for (const [x, y] of [[2, 6], [0, 4], [1, 1], [4, 1], [7, 1]] as const) {
    await slot(page, x, y).click()
    await expect(page.locator('#notice')).toContainText('Buraya ev yapılamaz')
    await expect(stats(page)).toContainText('200 altın')
  }
  await page.keyboard.press('Escape')
  await button(page, 'Ev inşa et').press('Enter')
  await expect(slot(page, 0, 0)).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Enter')
  await expect(slot(page, 1, 0)).toHaveAccessibleName(/^Ev/)
  await button(page, 'Ev inşa et').click()
  await slot(page, 1, 0).click()
  await expect(stats(page)).toContainText('100 altın')
  await slot(page, 0, 0).click()
  await expect(stats(page)).toContainText('0 altın')
  await button(page, 'Ev inşa et').click()
  await slot(page, 9, 9).click()
  await expect(page.locator('#notice')).toContainText('Altının yetersiz')
  await expect(slot(page, 9, 9)).toHaveAccessibleName(/^Boş/)
  await expect(page.locator('#cells .house')).toHaveCount(3)
  await button(page, 'Su yönetimi').click()
  await fill(page, await target(page))
  await verify(page)
  await expect(stats(page)).toContainText('100 altın')
})

test('ana menüde yeni oyun onayı ve iptali', async ({ page }) => {
  await start(page)
  await button(page, 'Ev inşa et').click()
  await slot(page, 0, 0).click()
  for (const confirm of [false, true]) {
    await button(page, 'Ana menü').click()
    await expect(page.locator('#preview canvas')).toHaveAttribute('height', '160')
    await button(page, 'Yeni oyun').click()
    await expect(dialog(page)).toContainText('silinecek')
    if (confirm) {
      await button(page, 'Yeni oyun başlat').click()
      await button(page, 'Öğreticiyle Başla').click()
    } else {
      await button(page, 'Vazgeç').click()
      await button(page, 'Devam et').click()
    }
    await expect(page.locator('#map canvas')).toHaveAttribute('height', '320')
    await expect(stats(page)).toContainText(confirm ? '200 altın' : '100 altın')
    await expect(page.locator('#cells .house')).toHaveCount(confirm ? 1 : 2)
  }
})

test.describe('yatay dokunmatik ekran', () => {
  test.use({ hasTouch: true, viewport: { width: 844, height: 390 } })
  test('dokunarak su ve görev noktasının altına tek hücreli ev', async ({ page }) => {
    await page.goto('/')
    await button(page, 'Yeni oyun').tap()
    await button(page, 'Öğreticiyle Başla').tap()
    await slot(page, 1, 1).tap()
    await slices(page).last().tap()
    await button(page, 'Kontrol et').tap()
    await button(page, 'Şehre dön').tap()
    await button(page, 'Ev inşa et').tap()
    const pinText = slot(page, 4, 1).locator('span')
    const house = slot(page, 4, 2)
    const top = (await house.boundingBox())!.y
    for (const placed of [false, true]) {
      if (placed) {
        await house.tap()
        await expect(house).toHaveAccessibleName(/^Ev/)
      }
      const label = await pinText.boundingBox()
      if (label) expect(label.y + label.height).toBeLessThanOrEqual(top)
    }
    await expect(stats(page)).toContainText('200 altın')
  })
})

test('farklı paydalı W2 görevinde eş büyüklükte dilimler ve bağımsız toplam', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 600 })
  await start(page)
  for (let id = 1; id <= 6; id++) {
    await button(page, 'Su yönetimi').click()
    if (id <= 2) await button(page, 'İpucu').click()
    await fill(page, await target(page))
    await verify(page)
  }
  await button(page, 'Su yönetimi').click()
  await expect(page.locator('.meta')).toContainText('Görev #7 · W2')
  const sources = page.locator('.gauge')
  await expect(sources.nth(0).locator('i')).toHaveCount(2)
  await expect(sources.nth(0).locator('.full')).toHaveCount(1)
  await expect(sources.nth(1).locator('i')).toHaveCount(8)
  await expect(sources.nth(1).locator('.full')).toHaveCount(3)
  const goal = await target(page)
  expect(goal).toBe(7)
  await fill(page, 4)
  await button(page, 'Kontrol et').click()
  await button(page, 'İpucu').click()
  await expect(page.locator('#hint')).toContainText('aynı büyüklükte')
  await capture(page, 'w2-hint')
  await fill(page, goal)
  await verify(page)
})

test('bozuk ana kayıt için onaylı yedek ve diğer sekmede yazmayı durdurma', async ({ page, context }) => {
  await start(page)
  await button(page, 'Ev inşa et').click()
  await slot(page, 0, 0).click()
  await button(page, 'Su yönetimi').click()
  // Corrupt just the current entry. The previous snapshot contains the new house.
  await page.evaluate(() => localStorage.setItem('mathcity.primary', '{'))
  await page.reload()
  await expect(page.getByRole('alert')).toContainText('Yedek geri yüklensin mi')
  await expect(button(page, 'Devam et')).toHaveCount(0)
  await button(page, 'Yedeği geri yükle').click()
  await expect(slot(page, 0, 0)).toHaveAccessibleName(/^Ev/)
  await expect(stats(page)).toContainText('100 altın')
  await button(page, 'Su yönetimi').click()
  const second = await context.newPage()
  await second.goto('/')
  await button(second, 'Devam et').click()
  await slices(second).last().click()
  await expect(dialog(page)).toContainText('Diğer sekmede kayıt değişti')
  await page.keyboard.press('Escape')
  await expect(button(page, 'Yeniden yükle')).toBeVisible()
  await second.close()
  await button(page, 'Yeniden yükle').click()
  await button(page, 'Devam et').click()
  await expect(slices(page).last()).toHaveAttribute('aria-pressed', 'true')
})
