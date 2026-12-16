import { test, expect, type Page } from '@playwright/test'

const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const primary = 'mathcity.primary'
const backup = 'mathcity.backup'

async function start(p: Page) {
  await p.goto('/')
  await button(p, 'Yeni oyun').click()
  await button(p, 'Öğreticiyle Başla').click()
}

test('seçimden hemen önce ileri sürüm yazılırsa eski görev yeniden çizilmez', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await start(page)
  await button(page, 'Su yönetimi').click()
  // Model a newer write before the storage notification reaches this document.
  const future = '{"schemaVersion":3}'
  await page.evaluate(([key, value]) => localStorage.setItem(key!, value!), [primary, future])
  await page.locator('#tank button').first().click()
  await expect(page.getByRole('dialog')).toContainText('Daha yeni kayıt')
  await expect(page.locator('#tank')).toHaveCount(0)
  await expect(page.locator('#stats')).toContainText('0 XP')
  expect(await page.evaluate(key => localStorage.getItem(key), primary)).toBe(future)
  expect(errors).toEqual([])
})

test('iki bozuk kayıtta sıfırlama onayı ve ileri sürümlü yedek koruması', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(keys => keys.forEach(key => localStorage.setItem(key, '{')), [primary, backup])
  await page.reload()
  await expect(page.getByRole('alert')).toContainText('Geçerli kayıt yok')
  await button(page, 'Yeni oyun').click()
  await button(page, 'Vazgeç').click()
  expect(await page.evaluate(key => localStorage.getItem(key), primary)).toBe('{')
  await button(page, 'Yeni oyun').click()
  await button(page, 'Yeni oyun başlat').click()
  await button(page, 'Öğreticiyle Başla').click()
  const before = await page.evaluate(key => localStorage.getItem(key), primary)
  await page.evaluate(key => localStorage.setItem(key, '{"schemaVersion":5}'), backup)
  await page.reload()
  await expect(page.getByRole('dialog')).toContainText('Daha yeni kayıt')
  await page.keyboard.press('Escape')
  await expect(button(page, 'Yeniden yükle')).toBeVisible()
  expect(await page.evaluate(key => localStorage.getItem(key), primary)).toBe(before)
  expect(await page.evaluate(key => localStorage.getItem(key), backup)).toBe('{"schemaVersion":5}')
})

for (const fault of ['erişim', 'kota']) {
  test('depolama ' + fault + ' hatasında uyarı ve bellekte devam', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    if (fault === 'erişim') {
      await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
        get() { throw new DOMException('disabled', 'SecurityError') },
      }))
    }
    await start(page)
    if (fault === 'kota') {
      // Fill only the temporary context. The next mission must grow the primary key.
      const exhausted = await page.evaluate(() => {
        let length = 0
        let full = false
        for (let step = 2 ** 22; step >= 1; step /= 2) {
          try {
            localStorage.setItem('test-padding', 'x'.repeat(length + step))
            length += step
          } catch (e) {
            if (!(e instanceof DOMException && e.name === 'QuotaExceededError')) throw e
            full = true
          }
        }
        return full
      })
      expect(exhausted).toBe(true)
    }
    await button(page, 'Su yönetimi').click()
    await page.locator('#tank button').first().click()
    await button(page, 'Kontrol et').click()
    await button(page, 'Şehre dön').click()
    await expect(page.getByRole('alert')).toContainText('Yalnız bellekte')
    await expect(page.locator('#stats')).toContainText('50 XP')
    await button(page, 'Ana menü').click()
    await button(page, 'Devam et').click()
    await expect(page.locator('#stats')).toContainText('300 altın')
    await page.reload()
    if (fault === 'kota') {
      await button(page, 'Devam et').click()
      await expect(page.locator('#stats')).toContainText('0 XP')
    } else {
      await expect(button(page, 'Devam et')).toHaveCount(0)
    }
    expect(errors).toEqual([])
  })
}

test('belge gizlendiğinde ses durur, yeniden açıldığında market miktarı kendiliğinden artmaz', async ({ page }) => {
  await start(page)
  await button(page, 'Market yönetimi').click()
  await page.evaluate(() => {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        sessionStorage.setItem('hidden-cash', document.querySelector('#cash')!.textContent)
        sessionStorage.setItem('hidden-muted', String([...document.querySelectorAll('audio')].every(a => a.paused)))
      }
    })
  })
  await button(page, '1 TL ekle').focus()
  await page.keyboard.down('Space')
  await expect.poll(async () => parseInt(await page.locator('#cash').innerText())).toBeGreaterThan(1)
  await page.reload()
  await page.keyboard.up('Space')
  const { amount, paused } = await page.evaluate(() => ({
    amount: sessionStorage.getItem('hidden-cash'), paused: sessionStorage.getItem('hidden-muted'),
  }))
  expect(paused).toBe('true')
  expect(amount).toMatch(/^\d+ TL$/)
  await button(page, 'Devam et').click()
  await expect(page.locator('#cash')).toHaveText(amount!)
  await page.waitForTimeout(450)
  await expect(page.locator('#cash')).toHaveText(amount!)
})
