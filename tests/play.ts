import { strict as assert } from 'node:assert'
import type { Page } from '@playwright/test'
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const click = (p: Page, name: string) => button(p, name).click()

export async function solve(p: Page, kind: string) {
  const text = await p.locator('#question').innerText()
  if (kind === 'W1' || kind === 'W2') {
    const parts = p.locator('#tank button')
    const d = await parts.count()
    let n = 0
    for (const [, a, b] of text.matchAll(/(\d+)\/(\d+)/g)) n += d * Number(a) / Number(b)
    assert(Number.isInteger(n) && n > 0)
    for (let i = 0; i < d; i++) {
      if ((await parts.nth(i).getAttribute('aria-pressed') === 'true') !== (i < n)) await parts.nth(i).click()
    }
  } else if (kind === 'W3') {
    const [, n, d] = text.match(/\d+/g)!.map(Number)
    for (let i = n!; i < d!; i++) await click(p, 'Su ekle')
  } else if (kind.startsWith('G')) {
    const area = text.match(/(\d+) birimkare/)
    const fence = text.match(/(\d+) birim çit/)
    assert(area || fence)
    for (let w = 1; w <= 6; w++) for (let h = 1; h <= 6; h++) {
      if (area && w * h !== Number(area[1])) continue
      if (fence && w + w + h + h !== Number(fence[1])) continue
      await p.locator('#garden button').first().click()
      await p.locator('#garden button').nth((h - 1) * 6 + w - 1).click()
      return
    }
    assert.fail(text)
  } else {
    const number = async (selector: string) => Number((await p.locator(selector).innerText()).match(/\d+/)![0])
    let due = 0
    if (kind === 'M1') {
      for (const card of await p.locator('.product').all()) {
        const qty = parseInt(await card.locator('.requested').innerText())
        const price = parseInt(await card.locator('.price').innerText())
        for (let i = 0; i < qty; i++) {
          await card.locator('button').last().click()
          due += price
        }
      }
    } else if (kind === 'M2') {
      due = await number('#paid') - await number('.price') * await number('.requested')
    } else {
      const price = await number('.price')
      due = price - price * await number('#discount') / 100
    }
    await button(p, '1 TL ekle').focus()
    for (let i = 0; i < due; i++) await p.keyboard.press('Space')
    assert.equal(await number('#cash'), due)
  }
}
