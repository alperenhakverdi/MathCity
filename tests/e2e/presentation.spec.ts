import { test, expect, type Page } from '@playwright/test'

const btn = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const field = (p: Page, index: number) => p.locator('#cells button').nth(index)
const sound = (p: Page) => btn(p, 'Ses ayarları')
const close = (p: Page) => p.keyboard.press('Escape')

async function start(p: Page) {
  await p.goto('/')
  await btn(p, 'Yeni oyun').click()
  await btn(p, 'Şehre git').click()
  await expect(p.locator('#map canvas')).toHaveAttribute('height', '320')
}
async function resume(p: Page) {
  await p.reload()
  await btn(p, 'Devam et').click()
}

async function earn(p: Page) {
  await btn(p, 'Su yönetimi').click()
  const [n] = (await p.locator('#question').innerText()).match(/\d+/g)!.map(Number)
  for (let i = 0; i < n!; i++) await p.locator('#tank button').nth(i).click()
  await btn(p, 'Kontrol et').click()
  await expect(p.locator('.success')).toBeVisible()
}

async function capture(p: Page, screen: string) {
  for (const [width, height] of [[1366,768], [800,600], [844,390]] as const) {
    await p.setViewportSize({ width, height })
    await p.screenshot({ path: `test-results/stage4/${width}-${screen}.png` })
    expect(await p.evaluate(() => {
      const d = document.querySelector('dialog[open]')
      return [document.documentElement.scrollWidth, document.documentElement.scrollHeight,
        d ? d.scrollHeight - d.clientHeight : 0, d ? d.scrollWidth - d.clientWidth : 0]
    })).toEqual([width, height, 0, 0])
  }
}

test('ses ilk jestten sonra başlar, üç dosya gerçekten oynar, sesler üst üste binmez', async ({ page: p }) => {
  const played: string[] = []
  await p.addInitScript(() => {
    document.addEventListener('playing', event => {
      const self = event.target
      if (self instanceof HTMLAudioElement) {
        const live = [...document.querySelectorAll('audio')].filter(a => !a.paused).length
        console.log('playing', self.src.split('/').pop(), live)
      }
    }, true)
  })
  p.on('console', msg => { if (msg.text().startsWith('playing ')) played.push(msg.text()) })
  await p.goto('/')
  await expect(btn(p, 'Yeni oyun')).toBeEnabled()
  expect(played).toEqual([])
  await btn(p, 'Yeni oyun').click()
  await expect.poll(() => played).toContain('playing soundClick.ogg 1')
  await expect(p.locator('audio[src$="soundClick.ogg"]')).toHaveJSProperty('ended', true)
  await btn(p, 'Şehre git').click()
  await btn(p, 'Ev inşa et').click()
  await field(p, 80).click()
  await expect.poll(() => played).toContain('playing soundBuild.ogg 1')
  await expect(p.locator('audio[src$="soundBuild.ogg"]')).toHaveJSProperty('ended', true)
  await earn(p)
  await expect.poll(() => played).toContain('playing soundSuccess.ogg 1')
  await expect(p.locator('audio[src$="soundSuccess.ogg"]')).toHaveJSProperty('ended', true)
  await expect.poll(() => p.locator('audio').evaluateAll(items => items.every(el => {
    const clip = el as HTMLAudioElement
    return clip.paused && clip.played.length > 0 && clip.played.end(0) > 0
  }))).toBe(true)
  expect(played.every(s => s.endsWith(' 1'))).toBe(true)
})

test('menü ve şehir ses ayarları, sessizlik, yeni oyun ve yeniden yükleme', async ({ page: p }) => {
  await p.goto('/')
  await sound(p).click()
  const slider = p.getByRole('slider', { name: 'Ses düzeyi' })
  await slider.press('Home')
  for (let i = 0; i < 4; i++) await slider.press('ArrowRight')
  await expect(slider).toHaveValue('40')
  await capture(p, 'settings')
  await btn(p, 'Sessize al').click()
  await close(p)
  await expect(sound(p)).toBeFocused()
  await btn(p, 'Yeni oyun').click()
  await btn(p, 'Şehre git').click()
  await earn(p)
  await expect(p.locator('audio')).toHaveCount(3)
  expect(await p.locator('audio').evaluateAll(items => items.every(el =>
    el instanceof HTMLAudioElement && el.muted && el.paused))).toBe(true)
  await resume(p)
  await sound(p).click()
  await expect(slider).toHaveValue('40')
  await btn(p, 'Sesi aç').press('Enter')
  await btn(p, 'Tamam').click()
  await expect(sound(p)).toBeFocused()
  await expect.poll(() => p.locator('audio').evaluateAll(items =>
    items.map(el => (el as HTMLAudioElement).volume))).toEqual([0.4, 0.4, 0.4])
})

for (const mode of ['eksik', 'bozuk']) {
  test(mode + ' sesle görev, inşaat ve yenileme', async ({ page: p }) => {
    const errors: string[] = []
    p.on('pageerror', e => errors.push(e.message))
    await p.route('**/*.ogg', route => mode === 'eksik' ? route.abort()
      : route.fulfill({ contentType: 'audio/ogg', body: 'bad-audio' }))
    await start(p)
    await expect(p.locator('#audioWarning')).toContainText('Ses')
    await earn(p)
    await btn(p, 'Şehre dön').click()
    await btn(p, 'Ev inşa et').click()
    await field(p, 33).click()
    await resume(p)
    await expect(p.locator('#stats')).toContainText('200 altın')
    await expect(p.locator('#stats')).toContainText('50 XP')
    await expect(field(p, 33)).toHaveAccessibleName(/^Ev/)
    expect(errors).toEqual([])
  })
}

test('klavye odağı yardım, ayarlar, harita görevi ve iptalden sonra kaynağa döner', async ({ page: p }) => {
  await start(p)
  for (const opener of [btn(p, 'Nasıl oynanır?'), sound(p), field(p, 14)]) {
    await opener.press('Enter')
    await expect(p.getByRole('dialog')).toBeVisible()
    expect(await p.evaluate(() => document.activeElement?.closest('dialog')?.open)).toBe(true)
    for (let i = 0; i < 8; i++) {
      await p.keyboard.press('Tab')
      expect(await p.evaluate(() => document.activeElement?.closest('main') === null)).toBe(true)
    }
    await close(p)
    await expect(opener).toBeFocused()
  }
  await field(p, 17).press('Enter')
  await expect(btn(p, 'Vazgeç')).toBeFocused()
  await close(p)
  await expect(field(p, 17)).toBeFocused()
})
