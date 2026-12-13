import { expect, test } from '@playwright/test'
import manifest from '../../src/data/assets.json' with { type: 'json' }

for (const [width, height] of [[1366, 768], [800, 600], [844, 390]] as const) {
  test(`Açılış ${width}×${height}`, async ({ page, baseURL }) => {
    await page.setViewportSize({ width, height })
    const errors: string[] = []
    const loaded = new Set<string>()
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
    await page.route('**/*', route => {
      const url = new URL(route.request().url())
      if (url.origin === baseURL) return route.continue()
      errors.push(url.href)
      return route.abort()
    })
    page.on('response', res => {
      if (res.ok()) loaded.add(new URL(res.url()).pathname)
      else errors.push(res.url())
    })
    await page.goto('/')
    await expect(page.getByRole('status')).toHaveText('Görseller hazır')
    await expect(page.getByRole('heading', { name: 'MathCity' })).toBeVisible()
    const canvas = page.locator('canvas')
    await expect(canvas).toBeVisible()
    for (const image of manifest.assets.filter(a => a.required)) {
      expect(loaded.has('/assets/' + image.path)).toBe(true)
    }
    const bounds = await canvas.boundingBox()
    expect(bounds!.x).toBeGreaterThanOrEqual(0)
    expect(bounds!.width % 320).toBe(0)
    expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(height)
    const drawn = await canvas.evaluate(element => {
      const context = (element as HTMLCanvasElement).getContext('2d')!
      return [64, 160, 256].map(x => {
        const tile = context.getImageData(x - 16, 64, 32, 32)
        return new Set(new Uint32Array(tile.data.buffer)).size
      })
    })
    for (const colors of drawn) expect(colors).toBeGreaterThan(5)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await page.screenshot({ path: `test-results/boot-${width}.png` })
    expect(errors).toEqual([])
  })
}

test('zorunlu yol görseli yüklenemezse başarı bildirmez', async ({ page }) => {
  await page.route('**/assets/road.png', route => route.abort())
  await page.goto('/')
  await expect(page.getByRole('status')).toHaveText('Görseller yüklenemedi. Sayfayı yenileyin.')
})

test('üç seçili efekt yerel build üzerinden çözülebilir', async ({ page }) => {
  await page.goto('/')
  const paths = manifest.assets.filter(a => !a.required).map(a => a.path)
  const durations = await page.evaluate(async files => {
    const audio = new OfflineAudioContext(1, 44100, 44100)
    return Promise.all(files.map(async file => {
      const response = await fetch('./assets/' + file)
      return (await audio.decodeAudioData(await response.arrayBuffer())).duration
    }))
  }, paths)
  expect(durations).toHaveLength(3)
  for (const duration of durations) expect(duration).toBeGreaterThan(0)
})
