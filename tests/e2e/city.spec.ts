import { expect, test, type Page } from '@playwright/test'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const slot = (page: Page, x: number, y: number) => page.locator('#cells button').nth(y * 10 + x)
const slices = (page: Page) => page.locator('#tank button')
const stats = (page: Page) => page.locator('#stats')
const dialog = (page: Page) => page.getByRole('dialog')

async function start(page: Page) {
  await page.goto('/')
  await button(page, 'Yeni oyun').click()
  await button(page, 'Şehre git').click()
  await expect(page.locator('#cells button')).toHaveCount(100)
}

async function target(page: Page) {
  const text = await page.locator('#question').innerText()
  const fractions = [...text.matchAll(/(\d+)\/(\d+)/g)]
  const divisions = await slices(page).count()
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

async function verify(page: Page) {
  await button(page, 'Kontrol et').click()
  await expect(dialog(page)).toContainText('Görev tamamlandı!')
  await button(page, 'Şehre dön').click()
}

test('yeni oyun → ipuçlu su görevi → ev → yenileme → rapor', async ({ page }) => {
  await start(page)
  await expect(stats(page)).toContainText('200 altın')
  await expect(slot(page, 2, 6)).toHaveAccessibleName(/Ev/)
  await slot(page, 1, 1).click()
  const n = await target(page)
  await fill(page, n + 1)
  await button(page, 'Kontrol et').click()
  await expect(dialog(page)).toContainText('Tekrar dene')
  await button(page, 'İpucu').click()
  await expect(page.locator('#hint')).toContainText('eş parçaya')
  await fill(page, n)
  await verify(page)
  await expect(stats(page)).toContainText('300 altın')
  await button(page, 'Ev inşa et').click()
  await slot(page, 3, 6).click()
  await expect(stats(page)).toContainText('200 altın')
  await page.reload()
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
})
