import { solve } from './play.ts'
// Run after npm run build. This uses a private browser profile and only visible UI controls.
import { strict as assert } from 'node:assert'
import { mkdir, mkdtemp } from 'node:fs/promises'
import { setTimeout as wait } from 'node:timers/promises'
import { chromium, expect, type Page } from '@playwright/test'
import { preview } from 'vite'

const long = process.argv.includes('--endurance')
const port = long ? 4186 : 4187
const shots = process.argv.includes('--shots')
const origin = 'http://localhost:' + port
const errors: string[] = []
const overflow: string[] = []
const sounds = new Set<string>()
const templates = new Set<string>()
let requests = 0
await mkdir('.work', { recursive: true })
const profile = await mkdtemp('.work/rehearsal-')
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const click = (p: Page, name: string) => button(p, name).click()

async function launch() {
  const context = await chromium.launchPersistentContext(profile, {
    headless: !shots, serviceWorkers: 'block', viewport: { width: 1366, height: 768 },
  })
  await context.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin) {
      errors.push('external ' + url.origin)
      return route.abort()
    }
    requests++
    return route.continue()
  })
  await context.routeWebSocket('**/*', socket => {
    errors.push('WebSocket ' + socket.url())
    return socket.close()
  })
  context.on('weberror', event => errors.push(String(event.error())))
  context.on('response', r => { if (!r.ok()) errors.push(r.status() + ' ' + r.url()) })
  context.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text())
    if (msg.text()==='music playing') sounds.add('ville.ogg')
    if (msg.text().startsWith('ended ')) sounds.add(msg.text().slice(6))
  })
  await context.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (this.loop) {
        const playing = () => {
          if (!this.currentTime) return
          console.log('music playing')
          this.removeEventListener('timeupdate',playing)
        }
        this.addEventListener('timeupdate',playing)
      }
      return play.call(this)
    }
    addEventListener('unhandledrejection', e => console.error(String(e.reason)))
    document.addEventListener('ended', e => {
      if (e.target instanceof HTMLAudioElement && e.target.played.length && e.target.played.end(0) > 0)
        console.log('ended ' + e.target.src.split('/').pop())
    }, true)
  })
  const p = context.pages()[0]!
  p.setDefaultTimeout(10000)
  await p.goto(origin)
  return p
}

async function shot(p:Page,key:string) {
  if(!shots) return
  for(const [width,height] of [[1366,768],[800,600],[844,390]] as const) {
    await p.setViewportSize({width,height})
    await p.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())))
    await p.screenshot({path:'.work/visual210/'+width+'-'+key+'.png'})
    const layout=await p.evaluate(()=>{
      const el=document.documentElement, d=document.querySelector('dialog[open]')
      return [el.scrollWidth-innerWidth,el.scrollHeight-innerHeight,d?d.scrollWidth-d.clientWidth:0,d?d.scrollHeight-d.clientHeight:0]
    })
    if(layout.some(x=>x>0)) overflow.push([key,width,...layout].join(' '))
  }
  await p.setViewportSize({width:1366,height:768})
}
async function panel(p:Page,key:string) {
  await click(p,'Şehir hedefleri')
  await shot(p,key)
  await click(p,'Tamam')
}
async function status(p: Page, n: number, spent: number) {
  await expect(p.locator('#stats span').first()).toHaveText((200 + n * 100 - spent) + ' altın')
  await expect(p.locator('#stats span').last()).toHaveText(n * 50 + ' XP')
  await expect(p.locator('#level')).toHaveText(n >= 15 ? 'Büyük Şehir' : n >= 7 ? 'Küçük Şehir' : n >= 3 ? 'Kasaba' : 'Köy')
  assert.deepEqual(errors, [])
}

async function round(p: Page, n: number) {
  await click(p, ['Su yönetimi', 'Park tasarımı', 'Market yönetimi'][(n - 1) % 3]!)
  const meta = await p.locator('.meta').innerText()
  assert(meta.includes('#' + n + ' ·'))
  const kind = meta.match(/[WGM][123]/)![0]
  templates.add(kind)
  if (n === 1) {
    await p.locator('#tank button').first().click()
    await p.locator('#tank button').nth(1).click()
    await click(p, 'Kontrol et')
    await expect(p.locator('#feedback')).toContainText('Tekrar dene')
    await click(p, 'İpucu')
    await expect(p.locator('#hint')).not.toBeEmpty()
  }
  await solve(p, kind)
  await click(p, 'Kontrol et')
  if (n===15) {
    await expect(p.locator('.victory')).toContainText('15 görev · 750 XP')
    await expect(p.locator('.victory')).toContainText('Su 5 · Park 5 · Market 5')
    await expect(p.locator('.victory')).toContainText('60 kişi')
    await p.locator('.victory').evaluate(el=>Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished)))
    await shot(p,'win')
    await click(p,'Gelişim Raporumu İncele')
    await expect(p.locator('.earned')).toHaveCount(4)
    await shot(p,'report')
    await click(p,'Şehre dön')
    await click(p,'Şehir hedefleri')
    await click(p,'Zaferi göster')
    await click(p,'Serbest Oyuna Devam Et')
    return kind
  }
  await expect(p.locator('.success')).toBeVisible()
  if(n===3 || n===7) {
    await expect(p.locator('.celebrate')).toContainText(n===3?'20 kişiye':'30 kişiye')
    await p.locator('.success').evaluate(el=>Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished)))
    await shot(p,'level'+n)
  }
  if (n === 1) await expect.poll(() => sounds.has('soundSuccess.ogg')).toBe(true)
  await click(p, 'Şehre dön')
  return kind
}

const server = await preview({ preview: { port, host: 'localhost', strictPort: true } })
let page: Page | undefined
try {
  page = await launch()
  const start = performance.now()
  await expect(button(page,'Yeni oyun')).toBeEnabled()
  await shot(page,'menu')
  await click(page, 'Yeni oyun')
  await expect(button(page,'Öğreticiyle Başla')).toBeVisible()
  await shot(page,'intro')
  await expect.poll(() => sounds.has('soundClick.ogg')).toBe(true)
  await click(page, 'Öğreticiyle Başla')
  await status(page, 0, 0)
  await shot(page,'village')
  await panel(page,'village-goals')
  await click(page, 'Ses ayarları')
  await page.locator('#volume').press('Home')
  await page.locator('#volume').press('ArrowRight')
  await click(page, 'Tamam')
  let spent = 0
  const count = long ? 61 : 21
  const elapsed = () => Math.floor((performance.now() - start) / 1000)
  for (let i = 1; i <= count; i++) {
    if (long) await wait(Math.max(0, start + (i - 1) * 20000 - performance.now()))
    const kind = await round(page, i)
    const build = async (name:string,index:number) => {
      const p=page!
      await click(p,name+' inşa et')
      if(i===1)await shot(p,'build')
      await p.locator('#cells button').nth(index).click()
      spent += name==='Ev'?100:name==='Park'?150:250
    }
    if(i===1){
      await build('Ev',64)
      await expect.poll(() => sounds.has('soundBuild.ogg')).toBe(true)
      await shot(page,'guide')
      await panel(page,'house-goals')
    }
    if(i===3 || i===7 || i===15){
      const name=i===3?'town':i===7?'small':'big'
      await shot(page,name)
      await panel(page,name+'-goals')
      assert.equal(200+i*100-spent,i===3?400:i===7?300:250)
    }
    if(i===4){ await build('Ev',66); await build('Ev',68) }
    if(i===5){ await build('Park',73); await panel(page,'park-needed') }
    if(i===6)await build('Park',77)
    if(i===8){ await build('Ev',31); await build('Ev',38) }
    if(i===9)await build('Park',34)
    if(i===10){ await build('Market',36); await panel(page,'market-needed') }
    if(i===14){ await build('Market',58); await panel(page,'balanced') }
    if(i===16 || (long && i>16 && i%4===0)){
      await build('Ev',88)
      if(i===16)await shot(page,'free')
      await click(page,'Yapı kaldır')
      await page.locator('#cells button').nth(88).click()
      if(i===16)await shot(page,'remove')
      await click(page,'Kaldır')
      spent-=100
      await panel(page,'services')
    }
    if(long && i%10===0){
      await click(page,'Ana menü')
      await page.reload()
      await click(page,'Devam et')
    }
    await status(page, i, spent)
    if (i % 7 === 0 || i === count) {
      await click(page, 'Gelişim raporu')
      await expect(page.locator('.earned')).toHaveCount(4)
      await expect(page.locator('#supported')).toHaveText('1')
      await expect(page.locator('#hinted')).toHaveText('1')
      const totals = await page.locator('[id$=completed]').allTextContents()
      assert.deepEqual(totals.map(Number), [0,1,2].map(j => Math.ceil((i - j) / 3)))
      await click(page, 'Şehre dön')
    }
    console.log(elapsed(), i, kind, await page.locator('#stats').innerText())
  }
  const seconds = elapsed()
  if (long) assert(seconds >= 1200)
  assert.equal(templates.size, 9)
  await page.context().close()
  page = await launch()
  await click(page, 'Devam et')
  await status(page, count, spent)
  for (const cls of ['house','park','market'])
    await expect(page.locator('#cells .' + cls)).toHaveCount(cls === 'house' ? 6 : cls==='park'?3:2)
  await click(page, 'Ses ayarları')
  await expect(page.locator('#volume')).toHaveValue('10')
  await click(page, 'Tamam')
  await round(page, count + 1)
  await status(page, count + 1, spent)
  await click(page, 'Gelişim raporu')
  await expect(page.locator('.earned')).toHaveCount(4)
  assert.deepEqual(overflow,[])
  assert.equal(sounds.size,4)
  assert.deepEqual(errors,[])
  console.log(JSON.stringify({ origin, seconds, completed: count + 1, requests, errors,
    sounds: [...sounds], templates: [...templates] }))
} finally {
  await page?.context().close()
  await server.close()
}
