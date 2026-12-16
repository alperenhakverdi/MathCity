import {test, expect, type Page} from '@playwright/test'
import type { GameState } from '../../src/app/store'
import {solve as play} from '../play'

const click = (p:Page,name:string)=>p.getByRole('button',{name,exact:true}).click()
const cell = (p:Page,i:number)=>p.locator('#cells button').nth(i)
function fixture(n:number){
  const cells:GameState['city']['cells']=Array(100).fill(null)
  cells.fill('road',40,50)
  cells[11]='W'
  cells[14]='G'
  cells[17]='M'
  cells[62]='house'
  const count=n/3
  const row={completed:count,independent:count,hinted:0,recent:Array(5).fill(true),pending:false,level:count===5?2 as const:3 as const}
  const s:GameState={schemaVersion:2,city:{cells,xp:n*50,coins:200+n*100,rank:3,win:null},
    rows:{W:row,G:row,M:row},guides:['city'],badges:['first','builder','all','city'],settings:{mute:false,volume:100},
    active:null,nextId:n+1,lastCompletedId:n}
  return s
}
async function start(p:Page,s:ReturnType<typeof fixture>){
  await p.goto('/')
  await p.evaluate(s=>localStorage.setItem('mathcity.primary',JSON.stringify(s)),s)
  await p.reload()
  await click(p,'Devam et')
}
test('fazla ev, yetersiz hizmet, kaldırma iptali ve tek iade ile zafer',async({page:p})=>{
  const s=fixture(15)
  s.city.cells.splice(0,11,'house','house','house','park','park','house','house','house','park','market','market')
  s.city.coins=150
  await start(p,s)
  await expect(p.locator('#level')).toHaveText('Küçük Şehir')
  await click(p,'Şehir hedefleri')
  await expect(p.locator('dialog')).toContainText('60/70')
  await expect(p.locator('dialog')).toContainText('%86')
  for (const [width,height] of [[844,390],[800,600],[1366,768]] as const) {
    await p.setViewportSize({width,height})
    expect(await p.locator('dialog').evaluate(d=>[d.scrollHeight-d.clientHeight,d.scrollWidth-d.clientWidth])).toEqual([0,0])
  }
  await click(p,'Tamam')
  await click(p,'Yapı kaldır')
  await expect(cell(p,62)).toBeDisabled()
  await expect(cell(p,11)).toBeDisabled()
  await cell(p,0).click()
  await click(p,'Vazgeç')
  await expect(p.locator('#stats')).toContainText('150 altın')
  await cell(p,0).press('Enter')
  await p.locator('#accept').dblclick()
  await expect(p.locator('dialog')).toContainText('Belediye Başkanı')
  await expect(p.locator('#stats')).toContainText('250 altın')
  await p.reload()
  await click(p,'Devam et')
  await expect(p.locator('#level')).toHaveText('Büyük Şehir')
  await expect(p.locator('dialog')).toBeHidden()
  await click(p,'Şehir hedefleri')
  await click(p,'Zaferi göster')
  await click(p,'Gelişim Raporumu İncele')
  await expect(p.locator('.earned')).toHaveCount(4)
  await click(p,'Şehre dön')
  await click(p,'Yapı kaldır')
  await cell(p,9).click()
  await click(p,'Kaldır')
  await expect(p.locator('#level')).toHaveText('Büyük Şehir')
  await expect(p.locator('#stats')).toContainText('500 altın')
  await click(p,'Şehir hedefleri')
  await click(p,'Zaferi göster')
  await expect(p.locator('dialog')).toContainText('2 market')
  await click(p,'Serbest Oyuna Devam Et')
})

test('dolu şehirde dokunarak yer açma, park, görev ve ihtiyaç güncellemesi',async({browser})=>{
  const p=await browser.newPage({hasTouch:true,viewport:{width:844,height:390}})
  try{
    const s=fixture(84)
    s.city.cells=s.city.cells.map(c=>c??'house')
    s.city.coins=0
    await start(p,s)
    await expect(p.locator('#notice')).toContainText('yer aç')
    for(const i of [0,1]){
      await p.locator('#remove').tap()
      await cell(p,i).tap()
      await p.locator('#accept').tap()
    }
    await p.locator('#park').tap()
    await cell(p,0).tap()
    await expect(p.locator('#stats')).toContainText('50 altın')
    await click(p,'Şehir hedefleri')
    await expect(p.locator('dialog')).toContainText('20/850')
    await expect(p.locator('dialog')).toContainText('görev çöz')
    await click(p,'Tamam')
    await click(p,'Su yönetimi')
    await play(p,'W3')
    await click(p,'Kontrol et')
    await click(p,'Şehre dön')
    await expect(p.locator('#stats')).toContainText('150 altın')
  }finally{await p.close()}
})
