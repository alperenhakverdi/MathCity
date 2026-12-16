import { expect, it } from 'vitest'
import { initialState, transition, type GameState } from '../../src/app/store'
import { readSave, validSave, primaryKey } from '../../src/app/save'
import { advance, goals, needs, remove, suggestion, type Building } from '../../src/domain/city'
import { solve } from '../solve'

function play(n: number) {
  let s = initialState()
  for (let i = 0; i < n; i++) {
    const topic = (['W','G','M'] as const)[i % 3]!
    s = transition(s, { type: 'open', topic }).state
    const { task, id } = s.active!
    s = transition(s, { type: 'select', id, answer: solve(task) }).state
    s = transition(s, { type: 'submit', id, attempt: 0 }).state
  }
  return s
}
function add(s: GameState, ...types: Building[]) {
  for (const building of types) {
    const i = s.city.cells.indexOf(null)
    s = transition(s, {type:'build', building, x:i%10, y:Math.floor(i/10)}).state
    expect(validSave(s)).toBe(true)
  }
  return s
}
const load = (data: unknown) => readSave({getItem:k=>k===primaryKey?JSON.stringify(data):null,setItem:()=>{throw Error()}})

it('gerçek kapasite, açık, yuvarlama ve sıfır nüfus',()=>{
  const c = initialState().city
  expect(needs(c)).toMatchObject({house:1,population:10,park:0,market:0,green:{percent:0,missing:10,extra:1}})
  c.cells.fill(null)
  expect(needs(c).green).toEqual({capacity:0,percent:0,missing:0,extra:0})
  for(let h=1;h<=12;h++) for(let p=0;p<7;p++) for(let m=0;m<6;m++){
    c.cells.fill(null).fill('house',0,h).fill('park',h,h+p).fill('market',h+p,h+p+m)
    const t=needs(c)
    expect(t.population).toBe(h*10)
    for(const [info,n,k] of [[t.green,p,2],[t.shop,m,3]] as const){
      expect(info).toEqual({capacity:n*k*10,percent:Math.min(100,Math.round(100*n*k/h)),
        missing:Math.max(0,h-k*n)*10,extra:Math.max(0,Math.ceil(h/k)-n)})
    }
  }
})

it('15 görev, alternatif sıralama, tek kalıcı zafer ve geri ödemeler',()=>{
  const rich=play(15)
  expect(rich.city.rank).toBe(1)
  expect(goals(rich.city,rich.rows)).toHaveLength(5)
  const town=add(rich,'house')
  expect(town.city.rank).toBe(2)
  const small=add(town,'park','house','park','house')
  expect(small.city.rank).toBe(3)
  const almost=add(small,'house','house','park','market')
  expect(almost.city.rank).toBe(3)
  expect(suggestion(almost.city,almost.rows)).toContain('market')
  let s=add(almost,'market')
  expect(s.city).toMatchObject({rank:4,coins:250,xp:750,win:{house:6,park:3,market:2,W:5,G:5,M:5}})
  expect(suggestion(s.city,s.rows)).toContain('Büyük Şehir')
  const win=s.city.win
  expect(goals(s.city,s.rows)).toEqual([])
  expect(validSave({...s,city:{...s.city,win:{...win,M:4}}})).toBe(false)
  for(const [i,n] of [[0,100],[1,150],[8,250]] as const){
    const prev=s
    const action={type:'remove',index:i,building:prev.city.cells[i] as Building} as const
    s=transition(s,action).state
    expect(s.city).toMatchObject({rank:4,coins:prev.city.coins+n,xp:750,win})
    expect(s.badges).toEqual(prev.badges)
    expect(transition(s,action).state).toBe(s)
    expect(load(s).state).toEqual(s)
  }
  const big=add(small,'house','house','house','house','park','market','market','market')
  expect(big.city.rank).toBe(3)
  expect(suggestion(big.city,big.rows)).toContain('görev')
  const alternative=add(play(19),'house','house','house','house','house','house','house','park','park','park','park','market','market','market')
  expect(alternative.city.rank).toBe(4)
})

it('kaldırma doğrulanır, tam iade, rozet kalır, açık görev korunur',()=>{
  const s=add(initialState(),'house')
  for(const i of [-1,1,11,14,17,40,62,100,NaN]) expect(remove(s.city,i,'house')).toBe(s.city)
  expect(remove(s.city,0,'park')).toBe(s.city)
  const max={...s.city,coins:Number.MAX_SAFE_INTEGER}
  expect(remove(max,0,'house')).toBe(max)
  const open=transition(s,{type:'open',topic:'G'}).state
  const action={type:'remove',index:0,building:'house'} as const
  expect(transition(open,action).state).toBe(open)
  const back=transition(s,action).state
  expect(back.city).toEqual(initialState().city)
  expect(back.badges).toEqual(['builder'])
  expect(load(back).state).toEqual(back)
  expect(add(back,'house')).toEqual(s)
})

it('yüklemede kazanımlar sırayla, tek kez işlenir',()=>{
  const s=add(play(15),'house','house','house','park','park','house','house','market','market','park')
  const ready={...s,city:{...s.city,rank:3,win:null}}
  expect(load(ready).state).toEqual(s)
  expect(advance(s.city,s.rows)).toBe(s.city)
  const alt={...s.city,rank:1 as const,win:null}
  expect(advance(alt,s.rows).rank).toBe(4)
  for(const k of ['W','G','M'] as const) {
    const rows=structuredClone(s.rows)
    rows[k].completed=4
    expect(advance(alt,rows).rank).toBe(3)
    expect(suggestion({...alt,rank:3},rows)).toContain('görev')
  }
  expect(advance({...alt,xp:749},s.rows).rank).toBe(3)
  expect(suggestion({...alt,xp:749,rank:3},s.rows)).toContain('görev')
})

it('v2.0 kayıtlarında eski XP kilitleri ve tercihler korunur',()=>{
  for(const n of [0,3,7,15]){
    const s=play(n)
    const {coins,xp,cells}=s.city
    const old={...s,city:{coins,xp,cells},schemaVersion:1}
    if(n>=7)old.badges.push('city')
    for(const settings of [s.settings,{...s.settings,music:40}]){
      const migrated=load({...old,settings}).state!
      expect(migrated).toMatchObject({...old,schemaVersion:2,settings,city:{coins,xp,cells,rank:n>=7?3:n>=3?2:1,win:null}})
      expect(load(migrated).state).toEqual(migrated)
    }
  }
})

it('fazla evi kaldırma seviye açsa bile yalnızca maliyeti iade eder',()=>{
  const s=add(play(7),'house','house','house','house','park','park')
  expect(s.city.rank).toBe(2)
  expect(needs(s.city).green).toMatchObject({capacity:40,percent:80,extra:1})
  const result=transition(s,{type:'remove',index:3,building:'house'}).state
  expect(result.city).toMatchObject({rank:3,xp:350,coins:300})
  expect(result.rows).toEqual(s.rows)
  expect(result.badges).toEqual(s.badges)
  expect(load(result).state).toEqual(result)
  const next=add(result,'market')
  expect(next.badges).toEqual(['first','builder','all','city'])
  expect(next.city.coins).toBe(50)
})

it('erken seviye, bozuk zafer, yanlış bildirilmiş görev geçmişi ve kimlik reddedilir',()=>{
  const s=play(15)
  for(const rank of [0,5,2.5,4]) expect(validSave({...s,city:{...s.city,rank}})).toBe(false)
  const w=add(s,'house','house','house','park','park','house','house','market','market','park')
  for(const patch of [{park:2},{market:1},{market:99},{W:6},{house:7},{park:6},{other:1}])
    expect(load({...w,city:{...w.city,win:{...w.city.win,...patch}}}).status).toBe('corrupt')
  const {cells,coins,xp}=s.city
  const legacy={...s,city:{cells,coins,xp},schemaVersion:1,badges:['first','all','city']}
  expect(load({...legacy,rows:{W:s.rows.W}}).status).toBe('corrupt')
  expect(load({...legacy,badges:[...legacy.badges,'builder']}).status).toBe('corrupt')
  expect(load({...legacy,city:{...legacy.city,rank:4}}).status).toBe('corrupt')
  expect(load({...s,city:{...s.city,rank:2},nextId:0}).status).toBe('corrupt')
})

it('eski yedekten açık görev, bekleyen destek, rozet ve müzik aynen döner',()=>{
  let s=add(play(7),'house','park')
  s=transition(s,{type:'open',topic:'G'}).state
  const id=s.active!.id
  const answer=Array.from({length:36},(_,i)=>i)
  s=transition(s,{type:'select',id,answer}).state
  for(const attempt of [0,1])s=transition(s,{type:'submit',id,attempt}).state
  expect(s.rows.G.pending).toBe(true)
  const {cells,coins,xp}=s.city
  const old={...s,city:{cells,coins,xp},schemaVersion:1,badges:[...s.badges,'city'],settings:{mute:true,volume:30,music:10}}
  const backup=readSave({getItem:k=>k===primaryKey?'{':JSON.stringify(old),setItem:()=>{throw Error()}})
  expect(backup.status).toBe('backup')
  expect(backup.backup).toEqual({...old,schemaVersion:2,city:{cells,coins,xp,rank:3,win:null}})
})

it('öneri kilit, bütçe, boş hücre ve eksik hedefleri izler',()=>{
  const s=play(3)
  expect(suggestion(s.city,s.rows)).toContain('ev')
  s.city.cells.fill('house')
  s.city.rank=2
  expect(suggestion(s.city,s.rows)).toContain('yer aç')
  s.city.cells[0]=null
  expect(suggestion(s.city,s.rows)).toContain('park')
})
