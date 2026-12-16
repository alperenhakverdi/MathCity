import { expect, test, type Page } from '@playwright/test'

const click = (p: Page, name: string) => p.getByRole('button', {name, exact:true}).click()
const ready = (p: Page) => expect(p.getByRole('status')).toHaveText('Görseller hazır')
const launch = async (p: Page) => {
  await click(p, 'Yeni oyun')
  await click(p, 'Öğreticiyle Başla')
}

for (const [width,height] of [[1366,768],[800,600],[844,390]] as const) {
  test(width + ' ilk kare, öğretici, inşaat ve görev yardımları', async ({page:p}) => {
    test.setTimeout(60000)
    await p.setViewportSize({width,height})
    const shot = async (key: string) => {
      await p.evaluate(() => Promise.all([...document.images].map(img => img.decode())))
      await p.screenshot({path: 'test-results/experience/' + width + '-' + key + '.png'})
    }
    const cdp = await p.context().newCDPSession(p)
    await cdp.send('Network.enable')
    await cdp.send('Network.setCacheDisabled',{cacheDisabled:true})
    await cdp.send('Emulation.setCPUThrottlingRate',{rate:3})
    let release!: () => void
    const wait = new Promise<void>(done => { release = done })
    await p.route('**/assets/*.js',async r=>{await wait; await r.continue()})
    await p.goto('/',{waitUntil:'commit'})
    await expect(p.locator('#splash')).toBeVisible()
    await expect(p.locator('main')).toBeHidden()
    await shot('first')
    release()
    await ready(p)
    await expect(p.locator('#splash')).toBeHidden()
    await expect(p).toHaveTitle('MathCity')
    await cdp.send('Emulation.setCPUThrottlingRate',{rate:1})
    await shot('menu')
    await click(p,'Yeni oyun')
    await shot('welcome')
    await click(p,'Öğreticiyle Başla')
    const arrow=p.locator('#city .pointer')
    await expect(arrow).toBeInViewport({ratio:1})
    await expect(p.locator('#cityGuide')).toContainText('İlk görevine başlamak için su deposuna tıkla!')
    expect(await arrow.evaluate(el=>{
      const r=el.getBoundingClientRect(), pin=document.querySelector('#cells .W')!.getBoundingClientRect()
      return r.right<=pin.left && pin.left-r.right<17 && r.top>=pin.top && r.bottom<=pin.bottom &&
        getComputedStyle(el).visibility==='visible' && getComputedStyle(el,'::after').backgroundColor!=='transparent'
    })).toBe(true)
    await shot('arrow')
    await p.locator('#cells .W').click()
    await shot('water')
    await p.locator('#tank button').first().click()
    await click(p,'Kontrol et')
    await expect(p.locator('.success .rewards')).toHaveCSS('outline-style','solid')
    await p.locator('.rewards').evaluate(el=>Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished)))
    await shot('reward')
    await click(p,'Şehre dön')
    await shot('house')
    await click(p,'Ev inşa et')
    await shot('place')
    await p.locator('#cells button').nth(73).click()
    await expect(p.locator('#notice')).toContainText('Harika! Artık şehrini kendi başına geliştirebilirsin.')
    await expect(p.locator('#goals')).toContainText('Hedeflerini buradan takip et')
    await expect(p.locator('#goals')).toHaveCSS('outline-style','solid')
    await shot('done')
    await click(p,'Park tasarımı')
    await shot('park')
    await p.locator('#garden button').first().click()
    await shot('corner')
    await p.locator('#garden button').nth(8).click()
    await shot('measure')
    await click(p,'Görevi kapat')
    await click(p,'Market yönetimi')
    await click(p,'Bırak ve geç')
    await shot('market')
    await click(p,'Elma artır')
    await shot('cash')
    await click(p,'Görevi kapat')
    await click(p,'Ses ayarları')
    await shot('audio')
    await p.reload()
    await ready(p)
  })
}

test('hatalı görselde yeniden deneme',async ({page:p})=>{
  await p.route('**/assets/road.png',r=>r.abort())
  await p.goto('/')
  await expect(p.getByRole('status')).toContainText('Görseller yüklenemedi')
  await p.unroute('**/assets/road.png')
  await click(p,'Yeniden dene')
  await ready(p)
})

for (const ext of ['js','css']) test(ext+' yüklenmezse menü gizli kalır ve yeniden denenir',async({page:p})=>{
  await p.route('**/assets/*.'+ext,r=>r.abort())
  await p.goto('/')
  await expect(p.getByRole('status')).toHaveText('Şehrin yüklenemedi.')
  if(ext==='css') await p.waitForFunction(()=>document.body.classList.contains('ready') ||
    document.documentElement.hasAttribute('data-load-error'))
  await expect(p.locator('#retry')).toBeVisible()
  await expect(p.locator('main')).toBeHidden()
  await p.unroute('**/assets/*.'+ext)
  await click(p,'Yeniden dene')
  await ready(p)
})

async function observe(p:Page, block=false) {
  await p.addInitScript(block=>{
    const play=HTMLMediaElement.prototype.play
    // Browser automation can grant transient activation before a real input arrives.
    let interacted=false
    document.addEventListener('pointerdown', e=>{ if(e.isTrusted) interacted=true },true)
    const songs=new Set<HTMLMediaElement>()
    Object.defineProperty(window,'songs',{get:()=>[...songs]})
    HTMLMediaElement.prototype.play=function(){
      if(this.loop){
        songs.add(this)
        if(block && !interacted)
          return Promise.reject(new DOMException('blocked','NotAllowedError'))
      }
      return play.call(this)
    }
  },block)
  await p.goto('/')
  await ready(p)
}
const sound=(p:Page)=>p.evaluate(()=>{
  const songs=(window as unknown as Window & {songs:HTMLMediaElement[]}).songs
  const a=songs[0]!
  return {n:songs.length, volume:a.volume, paused:a.paused, time:a.currentTime, mute:a.muted}
})

test('müzik engellendiğinde jest, tek döngü, efektler ve kalıcı ayarlar',async({page:p})=>{
  await observe(p,true)
  expect((await sound(p)).paused).toBe(true)
  await click(p,'Ses ayarları')
  await expect.poll(async()=>(await sound(p)).time).toBeGreaterThan(0)
  for (const hidden of [true,false]) {
    await p.evaluate(hidden=>{
      Object.defineProperty(document,'hidden',{value:hidden,configurable:true})
      document.dispatchEvent(new Event('visibilitychange'))
    },hidden)
    expect((await sound(p)).paused).toBe(hidden)
  }
  await p.locator('#music').press('ArrowRight')
  await p.locator('#volume').press('ArrowLeft')
  await click(p,'Sessize al')
  expect((await sound(p)).mute).toBe(true)
  await click(p,'Sesi aç')
  await click(p,'Tamam')
  await launch(p)
  expect(await sound(p)).toMatchObject({n:1,volume:0.3,paused:false})
  await click(p,'Su yönetimi')
  expect(await sound(p)).toMatchObject({n:1,volume:0.15,paused:false})
  await click(p,'Görevi kapat')
  expect((await sound(p)).volume).toBe(0.3)
  await p.evaluate(()=>{
    const a=(window as unknown as Window & {songs:HTMLMediaElement[]}).songs[0]!
    a.currentTime=a.duration-0.4
  })
  await expect.poll(async()=> (await sound(p)).time).toBeGreaterThan(1)
  await expect.poll(async()=> (await sound(p)).time).toBeLessThan(1)
  await p.reload()
  await click(p,'Ses ayarları')
  await expect(p.locator('#music')).toHaveValue('30')
  await expect(p.locator('#volume')).toHaveValue('90')
  await p.locator('#music').press('Home')
  expect((await sound(p)).paused).toBe(true)
})
test('izin varsa menüde otomatik oynatma, aksi halde ilk jest',async({page:p,baseURL})=>{
  const outside:string[]=[]
  p.on('request',r=>{if(new URL(r.url()).origin!==baseURL)outside.push(r.url())})
  await observe(p)
  if((await sound(p)).paused)await click(p,'Yeni oyun')
  await expect.poll(async()=>(await sound(p)).time).toBeGreaterThan(0.2)
  expect(await sound(p)).toMatchObject({volume:0.2,n:1})
  expect(outside).toEqual([])
})
test('eksik müzikle oyun ve efekt sesi çalışır',async({page:p})=>{
  await p.route('**/assets/ville.ogg',r=>r.abort())
  await p.goto('/')
  await launch(p)
  await click(p,'Su yönetimi')
  await expect(p.locator('#tank')).toBeVisible()
  await expect.poll(()=>p.locator('audio').first().evaluate(el=>(el as HTMLAudioElement).played.length)).toBe(1)
})
