import { test, expect, type Page } from '@playwright/test'

import { solve } from '../play'
async function basic(p:Page, topic:'G'|'M') {
  await btn(p,topic==='G'?'Park tasarımı':'Market yönetimi').click()
  await solve(p,topic+'1')
  await btn(p,'Kontrol et').click()
  await expect(p.locator('.success')).toBeVisible()
}

const btn = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const field = (p: Page, index: number) => p.locator('#cells button').nth(index)
const sound = (p: Page) => btn(p, 'Ses ayarları')
const close = (p: Page) => p.keyboard.press('Escape')

async function start(p: Page) {
  await p.goto('/')
  await btn(p, 'Yeni oyun').click()
  await btn(p, 'Öğreticiyle Başla').click()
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
  await p.addInitScript(() => {
    const events: string[] = []
    Object.defineProperty(window, 'playback', { get: () => events })
    document.addEventListener('playing', event => {
      const self = event.target
      if (self instanceof HTMLAudioElement) {
        const live = [...document.querySelectorAll('audio')].filter(a => !a.paused).length
        events.push([document.visibilityState, self.src.split('/').pop(), live].join(' '))
      }
    }, true)
  })
  const played = () => p.evaluate(() => {
    const host: Window & { playback?: string[] } = window
    if (!host.playback) throw Error('Ses gözlemcisi kurulmadı')
    return host.playback
  })
  await p.goto('/')
  await p.bringToFront()
  await expect(btn(p, 'Yeni oyun')).toBeEnabled()
  await expect.poll(() => p.evaluate(() => document.visibilityState)).toBe('visible')
  expect(await played()).toEqual([])
  await expect(p.locator('audio')).toHaveCount(0)
  await btn(p, 'Yeni oyun').click()
  await expect.poll(played).toContain('visible soundClick.ogg 1')
  await expect(p.locator('audio[src$="soundClick.ogg"]')).toHaveJSProperty('ended', true)
  await btn(p, 'Öğreticiyle Başla').click()
  await btn(p, 'Ev inşa et').click()
  await field(p, 80).click()
  await expect.poll(played).toContain('visible soundBuild.ogg 1')
  await expect(p.locator('audio[src$="soundBuild.ogg"]')).toHaveJSProperty('ended', true)
  await earn(p)
  await expect.poll(played).toContain('visible soundSuccess.ogg 1')
  await expect(p.locator('audio[src$="soundSuccess.ogg"]')).toHaveJSProperty('ended', true)
  await expect.poll(() => p.locator('audio').evaluateAll(items => items.every(el => {
    const clip = el as HTMLAudioElement
    return clip.paused && clip.played.length > 0 && clip.played.end(0) > 0
  }))).toBe(true)
  expect((await played()).every(s => s.endsWith(' 1'))).toBe(true)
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
  await btn(p, 'Öğreticiyle Başla').click()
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

async function freezeEffect(p: Page, selector: string, duration: number) {
  // Observe and pause an actual browser animation before checking persistence mid-effect.
  const effect = await p.evaluate(({ selector, duration }) => new Promise<boolean>(resolve => {
    const end = performance.now() + 1000
    function find() {
      const animation = document.querySelector(selector)?.getAnimations({ subtree: true })
        .find(a => a.effect?.getTiming().duration === duration)
      if (animation) {
        animation.pause()
        animation.currentTime = duration / 2
        resolve(true)
      } else if (performance.now() > end) resolve(false)
      else requestAnimationFrame(find)
    }
    find()
  }), { selector, duration })
  expect(effect, selector + ' ' + duration).toBe(true)
}

test('inşaat sırasında yenileme ve hızlı yeniden tıklama', async ({ page: p }) => {
  await start(p)
  await expect(p.locator('#house img')).toHaveCount(1)
  await expect(p.locator('#park .lock')).toBeVisible()
  await btn(p, 'Ev inşa et').click()
  await field(p, 66).dblclick()
  await freezeEffect(p, '#cells .pop', 200)
  await capture(p, 'placement')
  await resume(p)
  await expect(field(p, 66)).toHaveAccessibleName(/^Ev/)
  await expect(p.locator('#stats')).toContainText('100 altın')
  await expect(p.locator('#cells .house')).toHaveCount(2)
  await expect(p.locator('.pop')).toHaveCount(0)
})

test('ödül sayımı sırasında yenileme ve kesilen kutlamada gerçek seviye', async ({ page: p }) => {
  await start(p)
  await earn(p)
  await freezeEffect(p, '.success', 400)
  await resume(p)
  await expect(p.locator('#stats')).toContainText('300 altın')
  await expect(p.locator('#xp')).toHaveAttribute('aria-valuenow', '50')
  await btn(p,'Ev inşa et').click()
  await field(p,68).click()
  await basic(p,'G')
  await btn(p, 'Şehre dön').click()
  await basic(p,'M')
  await freezeEffect(p, '.celebrate', 600)
  await expect(p.locator('.celebrate')).toContainText('Kasaba')
  await settleReward(p)
  await capture(p, 'celebration')
  await close(p)
  await expect(p.locator('#level')).toHaveText('Kasaba')
  await expect(p.locator('#stats')).toContainText('400 altın')
  await expect(btn(p, 'Park inşa et')).toBeEnabled()
  await btn(p, 'Gelişim raporu').click()
  await expect(p.locator('.earned')).toHaveCount(3)
  await expect(p.locator('.locked')).toHaveCount(1)
})

test('hareket azaltma, dokunma ve inşaatın kesilmesi', async ({ browser }) => {
  const p = await browser.newPage({ hasTouch: true, viewport: { width: 844, height: 390 }, reducedMotion: 'no-preference' })
  try {
    await start(p)
    const pins = () => p.locator('#cells').evaluate(el => el.getAnimations({ subtree: true }).length)
    expect(await pins()).toBe(3)
    await btn(p, 'Ev inşa et').tap()
    await field(p, 72).tap()
    await freezeEffect(p, '#cells .pop', 200)
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await expect.poll(pins).toBe(0)
    await expect(field(p, 72)).toHaveAccessibleName(/^Ev/)
    await btn(p, 'Ev inşa et').tap()
    await field(p, 73).tap()
    await expect(p.locator('#stats span').first()).toHaveText('0 altın')
    expect(await pins()).toBe(0)
    for (let i = 0; i < 3; i++) {
      if (!i) await earn(p)
      else await basic(p,i===1?'G':'M')
      expect(await p.evaluate(() => document.getAnimations().length)).toBe(0)
      await btn(p, 'Şehre dön').tap()
    }
    await expect(p.locator('#level')).toHaveText('Kasaba')
    await sound(p).tap()
    await btn(p, 'Sessize al').tap()
    await btn(p, 'Tamam').tap()
    await expect(sound(p)).toBeFocused()
  } finally {
    await p.close()
  }
})

test('20 görev penceresi ve sahne dönüşlerinde tek canvas, sabit dinleyici ve zamanlayıcılar', async ({ page: p }) => {
  test.setTimeout(60000)
  await p.addInitScript(() => {
    const active = new Set<number>()
    const repeats = new Set<number>()
    const host: Window = window
    const schedule = host.setTimeout.bind(host)
    const cancel = host.clearTimeout.bind(host)
    // Market holds use one timeout at a time, including the initial delay.
    host.setTimeout = (fn, delay, ...args) => {
      if (typeof fn !== 'function' || ![360, 80, 24].includes(delay ?? 0)) return schedule(fn, delay, ...args)
      const id = schedule(() => {
        repeats.delete(id)
        fn(...args)
      }, delay)
      repeats.add(id)
      return id
    }
    host.clearTimeout = id => { if (id !== undefined) repeats.delete(id); cancel(id) }
    Object.defineProperty(window, 'pendingRepeats', { get: () => repeats.size })
    const start = host.setInterval.bind(host)
    const stop = host.clearInterval.bind(host)
    host.setInterval = (fn, delay, ...args) => {
      const id = start(fn, delay, ...args)
      active.add(id)
      return id
    }
    host.clearInterval = id => { if (id !== undefined) active.delete(id); stop(id) }
    Object.defineProperty(window, 'activeIntervals', { get: () => active.size })
  })
  const cdp = await p.context().newCDPSession(p)
  async function counts() {
    const { result } = await cdp.send('Runtime.evaluate', {
      includeCommandLineAPI: true, returnByValue: true,
      expression: `[window.pendingRepeats, window.activeIntervals, ...[window,document,document.querySelector('dialog'),document.querySelector('canvas')]
        .map(o=>Object.values(getEventListeners(o)).flat().length)]`,
    })
    expect(result.type).toBe('object')
    return result.value
  }
  await start(p)
  async function cycle() {
    await btn(p, 'Market yönetimi').or(btn(p, 'Göreve devam et')).click()
    await btn(p, '1 TL ekle').press('Space')
    await close(p)
    await btn(p, 'Ana menü').click()
    await expect(p.locator('#preview canvas')).toHaveAttribute('height', '160')
    expect(await p.evaluate(() => document.getAnimations().length)).toBe(0)
    await btn(p, 'Devam et').click()
    await expect(p.locator('#map canvas')).toHaveAttribute('height', '320')
  }
  await cycle()
  const baseline = await counts()
  expect(baseline[0]).toBe(0)
  for (let i = 0; i < 20; i++) await cycle()
  expect(await counts()).toEqual(baseline)
  await expect(p.locator('canvas')).toHaveCount(1)
  await expect(p.locator('audio')).toHaveCount(3)
  expect(await p.evaluate(() => document.getAnimations().length)).toBe(3)
  await btn(p, 'Göreve devam et').click()
  await expect(p.locator('#cash')).toHaveText('21 TL')
  await cdp.detach()
})

async function settleReward(p: Page) {
  await p.locator('.rewards').evaluate(async el => {
    await Promise.all(el.getAnimations({ subtree: true }).map(animation => animation.finished))
  })
}

test('boş rapor ve üç su görevi farklı ekranlarda okunur', async ({ page: p }) => {
  await start(p)
  await btn(p, 'Gelişim raporu').click()
  await expect(p.locator('.locked')).toHaveCount(4)
  await capture(p, 'empty')
  await btn(p, 'Şehre dön').click()
  for (let i = 1; i <= 7; i++) {
    await btn(p, 'Su yönetimi').click()
    const fractions = p.locator('#question .fraction')
    await expect(fractions).toHaveCount(i === 6 ? 2 : 1)
    if (i === 7) {
      await expect(p.locator('.meta')).toContainText('W3')
      await btn(p, 'Su ekle').click()
      await expect(p.locator('#tank .added')).toHaveCount(1)
      await capture(p, 'W3')
      break
    }
    const parts = p.locator('#tank button')
    const count = await parts.count()
    const targets = (await fractions.allTextContents()).map(text => text.split('/').map(Number))
    const n = targets.reduce((sum, [a,b]) => sum + count * a! / b!, 0)
    for (let j = 0; j < n; j++) await parts.nth(j).click()
    if (i === 1 || i === 6) await capture(p, i === 1 ? 'W1' : 'W2')
    await btn(p, 'Kontrol et').click()
    await expect(p.locator('.success')).toBeVisible()
    if (i === 1) {
      await settleReward(p)
      await capture(p, 'reward')
    }
    await btn(p, 'Şehre dön').click()
  }
})

test('parkın ölçüsü, market sepeti ve yanlış geri bildirimi', async ({ page: p }) => {
  await start(p)
  await btn(p, 'Park tasarımı').click()
  await p.locator('#garden button').first().click()
  await expect(p.locator('.gardenTools .ruler')).toBeVisible()
  await expect(p.locator('#dimensions')).toHaveText('1 × 1')
  await p.locator('#garden button').nth(35).click()
  const goal = (await p.locator('#question').innerText()).match(/\d+/)![0]
  if (Number(goal) === 36) await p.locator('#garden button').first().click()
  await btn(p, 'Kontrol et').click()
  await expect(p.locator('#feedback')).toContainText('Tekrar dene')
  await capture(p, 'wrong')
  await close(p)
  await btn(p, 'Market yönetimi').click()
  await btn(p, 'Bırak ve geç').click()
  await expect(p.locator('#basket svg')).toBeVisible()
  await btn(p, 'Kontrol et').click()
  await btn(p, 'İpucu').click()
  await expect(p.locator('#attempts')).toHaveText('Deneme: 0')
  await capture(p, 'basket')
  await btn(p, 'Elma artır').click()
  await expect(p.locator('#basket')).toContainText('Elma × 1')
})

test('W2 yanlış cevap ve ipucu aynı anda ekrana sığar', async ({ page: p }) => {
  await start(p)
  for (let j = 0; j < 5; j++) {
    await earn(p)
    await btn(p, 'Şehre dön').click()
  }
  await btn(p, 'Su yönetimi').click()
  await expect(p.locator('.meta')).toContainText('W2')
  await p.locator('#tank button').first().click()
  await btn(p, 'Kontrol et').click()
  await btn(p, 'İpucu').click()
  await expect(p.locator('#attempts')).toHaveText('Deneme: 1')
  await expect(p.locator('#hint')).not.toBeEmpty()
  await capture(p, 'W2-hint')
})
