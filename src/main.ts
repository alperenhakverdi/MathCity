import Phaser from 'phaser'
import { createStore } from './app/store'
import { goalPanel, goalSummary, promotion, victory } from './ui/town'
import { contribution, prices, removable, requiredRank, suggestion, targets, unlocked, type Building } from './domain/city'
import { BootScene } from './game/BootScene'
import { CityScene } from './game/CityScene'
import { createAudio } from './game/audio'
import { icon, levelNames, tile, title } from './ui/art'
import { topics } from './domain/rules'
import type { Topic } from './domain/types'
import { missionPanel } from './ui/missionPanel'
import { guide } from './ui/guide'
import { showReport } from './ui/report'
import './style.css'

const store = createStore()
const state = () => store.snapshot()!
const byId = (id: string) => document.getElementById(id)!
const button = (id: string) => byId(id) as HTMLButtonElement
const dialog = document.querySelector('dialog')!
const board = byId('cells')
const audio = createAudio(byId('audioWarning'))
const soundButtons = document.querySelectorAll<HTMLButtonElement>('button.sound')
let freshVisit = store.status === 'empty'
const city = new CityScene(() => state().city)
const buildings = ['house', 'park', 'market'] as const
const labels = { house: 'Ev', park: 'Park', market: 'Market' }
const tasks = { W: 'water', G: 'gardenTask', M: 'shopTask' }
const names = { W: 'Su', G: 'Park', M: 'Market' }
let placing: Building | null = null
let removing = false
let playing = false
let cursor = 11

byId('start').querySelector('h1')!.innerHTML = title()
button('home').innerHTML = icon('home')
document.addEventListener('click', event => {
  if (!event.isTrusted || !(event.target instanceof Element)) return
  const item = event.target.closest('button')
  const settings = store.snapshot()?.settings
  if (!settings || !item || item.disabled) return
  audio.enable(settings)
  if (!item.matches('#check,#mute,.placing .empty')) audio.play('soundClick')
}, true)

function syncSound() {
  const settings = store.snapshot()?.settings
  if (settings) audio.configure(settings)
  for (const b of soundButtons) {
    b.disabled = !settings
    b.innerHTML = icon(settings?.mute || (settings?.volume === 0 && settings.music === 0) ? 'muted' : 'speaker')
    b.title = 'Ses ayarları'
  }
}

for (const opener of soundButtons) opener.onclick = () => {
  const settings = state().settings
  message('Ses ayarları', `<div class="mix">
    <button id="mute"></button>
    <div><label for="music">Müzik</label> <b id="musicPercent"></b></div>
    <input id="music" type="range" min="0" max="100" step="10" value="${settings.music ?? 20}">
    <div><label for="volume">Efekt ses düzeyi</label> <b id="percent"></b></div>
    <input id="volume" type="range" min="0" max="100" step="10" value="${settings.volume}">
  </div>`, 'Tamam', () => opener.focus())
  const slider = byId('volume') as HTMLInputElement
  const music = byId('music') as HTMLInputElement
  function paintSound() {
    const { mute, volume } = state().settings
    button('mute').innerHTML = icon(mute ? 'muted' : 'speaker') + (mute ? 'Sesi aç' : 'Sessize al')
    button('mute').setAttribute('aria-pressed', String(mute))
    byId('musicPercent').textContent = '%' + music.value
    byId('percent').textContent = '%' + volume
  }
  function save(mute: boolean) {
    store.dispatch({ type: 'settings', mute, volume: slider.valueAsNumber, music: music.valueAsNumber })
    notify()
    if (slider.isConnected) {
      syncSound()
      paintSound()
      audio.play('soundClick')
    }
  }
  music.oninput = slider.oninput = () => save(state().settings.mute)
  button('mute').onclick = () => save(!state().settings.mute)
  paintSound()
}
const game = new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'preview',
  width: 320, height: 160,
  pixelArt: true, banner: false,
  audio: { noAudio: true },
  scene: [new BootScene(menuReady), city],
})

function screen(id: string) {
  board.querySelector('.pop')?.remove()
  for (const name of ['start', 'city', 'report']) byId(name).hidden = id !== name
}

function notify() {
  const warning = byId('warning')
  warning.textContent = store.warning
  warning.hidden = !store.warning
  if (store.status === 'conflict' || store.status === 'newer') {
    if (dialog.open) dialog.close()
    document.querySelector('main')!.inert = true
    dialog.innerHTML = '<h2 id="modal-title">Kayıt korunuyor</h2><p></p><button>Yeniden yükle</button>'
    dialog.querySelector('p')!.textContent = store.warning
    dialog.querySelector('button')!.onclick = () => location.reload()
    dialog.oncancel = event => event.preventDefault()
    dialog.showModal()
    audio.updateMusic()
  }
}
window.addEventListener('storage', () => { if (store.status === 'conflict') notify() })

function menuReady() {
  syncSound()
  const resume = button('resume')
  resume.hidden = !['ready', 'backup'].includes(store.status) && !(store.status === 'memory' && playing)
  resume.textContent = store.status === 'backup' ? 'Yedeği geri yükle' : 'Devam et'
  button('new').disabled = store.status === 'newer'
  button('new').classList.toggle('gold', resume.hidden)
  notify()
}

function message(heading: string, content: string, label: string, accept: () => void, cancel = false) {
  dialog.innerHTML = `<h2 id="modal-title">${heading}</h2>${content}
    <div class="actions">${cancel ? '<button id="cancel">Vazgeç</button>' : ''}
      <button class="gold" id="accept">${label}</button></div>`
  const done = () => { dialog.close(); accept() }
  button('accept').onclick = done
  if (cancel) button('cancel').onclick = () => dialog.close()
  dialog.oncancel = event => { event.preventDefault(); if (cancel) dialog.close(); else done() }
  dialog.showModal()
}

function cityHelp(show: boolean) {
  const result = store.dispatch({ type: 'guide', show })
  notify()
  if (result.outcome === 'ok') {
    render()
    button('help').focus()
  }
}

function tutorial(first: boolean) {
  message('Şehrine hoş geldin!', `<p class="goal">${tile('house')} Matematik görevlerini çözerek şehrini büyüt!</p>${first?'':'<p>Yapı kaldır ile yer açıp harcadığın altını geri alabilirsin.</p>'}`,
    'Öğreticiyle Başla', () => {
      cityHelp(true)
      if (!dialog.open) (first ? board.querySelector<HTMLButtonElement>('.W')! : button('help')).focus()
    })
  if (first) {
    const skip = document.createElement('button')
    skip.textContent = 'Öğreticiyi Geç'
    skip.onclick = () => { dialog.close(); cityHelp(false) }
    button('accept').after(skip)
  } else {
    dialog.oncancel = event => { event.preventDefault(); dialog.close() }
  }
}

function enter(fresh: boolean) {
  notify()
  if (dialog.open) return
  playing = true
  freshVisit = false
  syncSound()
  screen('city')
  game.scene.stop('boot')
  byId('map').append(game.canvas)
  cursor = 11
  placing = null
  removing = false
  city.events.once(Phaser.Scenes.Events.CREATE, () => {
    render()
    if (fresh) tutorial(true)
    else if (state().active?.open) openTask(state().active!.topic)
    else button('water').focus()
  })
  game.scene.start('city')
}

button('new').onclick = () => {
  const begin = () => { store.reset(true); enter(true) }
  if (freshVisit || (store.status === 'memory' && !playing)) begin()
  else message('Yeni oyun başlatılsın mı?', '<p>Önceki şehir ve ilerlemen silinecek.</p>', 'Yeni oyun başlat', begin, true)
}
button('resume').onclick = () => {
  if (store.status === 'backup') store.restore(true)
  enter(false)
}
button('home').onclick = () => {
  screen('start')
  game.scene.stop('city')
  byId('preview').append(game.canvas)
  game.scene.start('boot')
  menuReady()
  button('resume').focus()
}
button('help').onclick = () => tutorial(false)
button('goals').onclick = () => {
  if (button('goals').classList.contains('intro')) render()
  message('Şehir hedefleri',goalPanel(state()),'Tamam',()=>button('goals').focus())
  const again = document.getElementById('again')
  if (again) again.onclick = () => celebrate(false)
}
function celebrate(first: boolean) {
  dialog.innerHTML = victory(state(),first)
  if (!dialog.open) dialog.showModal()
  const done = () => { dialog.close(); button('goals').focus() }
  dialog.oncancel = e => { e.preventDefault(); done() }
  button('free').onclick = done
  button('review').onclick = () => { done(); showProgress() }
  button('free').focus()
}

button('remove').onclick = () => {
  placing = null
  removing = !removing
  render()
  if (removing) board.querySelector<HTMLButtonElement>('button:enabled')!.focus()
}

button('progress').onclick = showProgress
function showProgress() {
  screen('report')
  showReport(byId('report'), state(), () => {
    screen('city')
    button('progress').focus()
  })
}

function openTask(topic: Topic, replaceId?: number) {
  const result = store.dispatch({ type: 'open', topic, replaceId })
  if (result.outcome === 'confirm') {
    const id = state().active!.id
    message('Konu değiştirilsin mi?', '<p>Yarım görevini bırakırsan ödül alamazsın. Bu görev rapora eklenmez.</p>',
      'Bırak ve geç', () => openTask(topic, id), true)
    return
  }
  notify()
  if (result.outcome !== 'ok') {
    byId('notice').textContent = 'Görev açılamadı. Ana menüden kaydını kontrol et.'
    return
  }
  placing = null
  removing = false
  render()
  const rank = state().city.rank
  const opener = document.activeElement
  if (!(opener instanceof HTMLButtonElement && opener.closest('#city'))) button(tasks[topic]).focus()
  missionPanel(dialog, store, earned => {
    render()
    audio.updateMusic()
    if (earned) {
      audio.play('soundSuccess')
      const next = state().city.rank
      if (next > rank) highlight(next)
    }
  }, notify)
  audio.updateMusic()
}

function highlight(rank: 1|2|3|4) {
  if (rank === 4) celebrate(true)
  else button(rank===2?'park':'market').classList.add('unlocked')
}

function pick(index: number) {
  if (dialog.open) return
  const before = state().city
  const cell = before.cells[index]
  if (removing) {
    const building = removable(before,index)
    if (!building) return
    message('Yapıyı kaldır?', `<p class="goal">${tile(building)} ${labels[building]} · ${prices[building]} altın geri alacaksın.</p>`,
      'Kaldır', () => {
        if (!removing) return
        removing = false
        const result = store.dispatch({type:'remove',index,building})
        notify()
        if (result.outcome !== 'ok') return render('Yapı kaldırılamadı.')
        city.draw()
        render(prices[building]+' altın geri aldın.',before.rank)
        if (!dialog.open) button('goals').focus()
        if (state().city.rank > before.rank) audio.play('soundSuccess')
      },true)
    return
  }
  if (!placing) {
    if (cell === 'W' || cell === 'G' || cell === 'M') openTask(cell)
    return
  }
  const guided = !state().guides.includes('city')
  const result = store.dispatch({ type: 'build', x: index % 10, y: Math.floor(index / 10), building: placing })
  notify()
  const building = placing
  const name = labels[building]
  if (result.outcome === 'ok') {
    placing = null
    city.draw()
    render(guided ? `${name} hazır! Harika! Artık şehrini kendi başına geliştirebilirsin.`
      : `${name} hazır! ${suggestion(state().city,state().rows)}`,before.rank)
    if (guided && before.rank===state().city.rank) {
      button('goals').classList.add('intro')
      button('goals').querySelector('span')!.textContent = 'Hedeflerini buradan takip et'
      button('goals').title = 'Şehrini büyütmek için sıradaki hedeflerini buradan takip et.'
    }
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const pop = document.createElement('div')
      pop.className = 'pop'
      pop.style.backgroundImage = `url("${import.meta.env.BASE_URL}assets/ground.png")`
      pop.innerHTML = tile(building)
      board.children[index]!.append(pop)
      pop.onanimationend = () => pop.remove()
      pop.addEventListener('animationcancel', () => pop.remove())
    }
    if (!dialog.open) button(building).focus()
    audio.play(state().city.rank > before.rank ? 'soundSuccess' : 'soundBuild')
  } else {
    render(cell === null ? 'Altının yetersiz. Bir görev çözerek altın kazan.' : `Buraya ${name.toLowerCase()} yapılamaz. Boş bir kare seç.`)
  }
}

function focusCell(index: number) {
  const items = board.querySelectorAll('button')
  items[cursor]!.tabIndex = -1
  cursor = index
  items[cursor]!.tabIndex = 0
  items[cursor]!.focus()
}

for (let i = 0; i < 100; i++) {
  const cell = document.createElement('button')
  cell.onclick = () => pick(i)
  cell.onkeydown = event => {
    if (!placing) return
    const step: Record<string, number> = { ArrowUp: -10, ArrowDown: 10, ArrowLeft: -1, ArrowRight: 1 }
    const delta = step[event.key]
    if (!delta) return
    event.preventDefault()
    const next = i + delta
    if (next >= 0 && next < 100 && (Math.abs(delta) === 10 || Math.floor(next / 10) === Math.floor(i / 10))) focusCell(next)
  }
  board.append(cell)
}

function render(note = '', previous?: number) {
  const current = state()
  const {city:map,active,guides,rows} = current
  const rank = map.rank
  const promoted = previous !== undefined && previous < rank
  byId('level').textContent = levelNames[rank-1]!
  const target = rank === 4 ? targets[3].xp : targets[rank].xp
  const overview = button('goals')
  overview.classList.remove('intro')
  overview.innerHTML = goalSummary(current)
  overview.title = 'Şehir hedefleri ve hizmetler'
  const remove = button('remove')
  remove.disabled = !map.cells.some((_,i)=>removable(map,i))
  remove.setAttribute('aria-pressed',String(removing))
  remove.textContent = removing ? 'İptal et' : 'Yapı kaldır'
  board.classList.toggle('removing',removing)
  const xp = byId('xp')
  xp.setAttribute('aria-valuemax', String(target))
  xp.setAttribute('aria-valuenow', String(Math.min(map.xp, target)))
  xp.querySelector('i')!.style.width = Math.min(100, map.xp / target * 100) + '%'
  byId('growth').querySelector('span')!.textContent = rank===4 ? 'Büyük Şehir' :
    Math.min(map.xp,target)+'/'+target+' XP'
  byId('stats').innerHTML = `<span>${icon('coin')} ${map.coins} altın</span><span>${icon('star')} ${map.xp} XP</span>`
  for (const topic of topics) {
    const item = button(tasks[topic])
    const resume = active?.topic === topic
    const glyph = topic === 'W' ? icon('water') : tile(topic === 'G' ? 'park' : 'market')
    item.innerHTML = glyph + '<span>' + names[topic] + (resume ? ' ↩' : '') + '</span>'
    item.setAttribute('aria-label', resume ? 'Göreve devam et' : { W: 'Su yönetimi', G: 'Park tasarımı', M: 'Market yönetimi' }[topic])
    item.classList.toggle('resume', resume)
  }
  for (const type of buildings) {
    const item = button(type)
    const selected = placing === type
    item.classList.remove('unlocked')
    item.disabled = !unlocked(type,map.rank)
    const benefit = '+' + contribution[type] + (type==='house'?' nüfus':' kişilik')
    const lock = levelNames[requiredRank[type]-1]!
    item.title = item.disabled ? lock+' gerekli. Şehir hedeflerine bak.' : benefit
    item.innerHTML = `${tile(type)}<span>${selected?'İptal':labels[type]}</span>
      <small>${prices[type]} altın</small><small>${benefit}</small>
      ${item.disabled ? '<small>'+icon('lock')+lock+'</small>' : ''}`
    item.setAttribute('aria-label', selected ? 'İnşaatı iptal et' : labels[type] + ' inşa et')
    item.setAttribute('aria-pressed', String(selected))
  }
  button('progress').innerHTML = icon('chart') + 'Gelişim raporu'
  const buildNext = map.xp > 0 && map.coins >= prices.house && map.cells.includes(null)
  const row = byId(buildNext || placing ? 'house' : 'water').parentElement!
  const bar = byId('cityGuide')
  if (bar.nextElementSibling !== row) row.before(bar)
  guide(byId('city'), guides.includes('city') || removing || active?.open ? null :
    placing ? ['#board', 'Haritada boş bir kare seç. Ok tuşları ve Enter da çalışır.'] :
    buildNext ? ['#house', 'İnşaata başlamak için Ev düğmesine bas.'] :
    active ? ['.choices', '↩ işaretiyle yarım görevine dön.'] :
    ['#reservoir', 'İlk görevine başlamak için su deposuna tıkla!'], () => cityHelp(false))
  const notice = byId('notice')
  notice.hidden = !bar.hidden && !note
  notice.classList.toggle('celebrate',promoted && rank!==4)
  notice.textContent = promoted && rank!==4 ? promotion(rank) :
    note || (removing ? 'Kaldırmak için işaretli bir yapı seç.' :
    placing ? 'Boş bir kare seç. Oklar ve Enter da çalışır.' :
    active ? names[active.topic]+' görevine ↩ ile dönebilirsin.' : suggestion(map,rows))
  if (promoted) highlight(rank)
  board.classList.toggle('placing', !!placing)
  if (!placing) cursor = 11
  const cellNames = { ...labels, road: 'Yol', W: 'Su görevi', G: 'Park görevi', M: 'Market görevi' }
  board.querySelectorAll('button').forEach((button, i) => {
    const value = map.cells[i]!
    const pin = value === 'G' || value === 'M' || value === 'W'
    const name = value ? cellNames[value] : 'Boş'
    const canRemove = !!removable(map,i)
    button.tabIndex = (removing ? canRemove : placing ? cursor === i : pin) ? 0 : -1
    button.disabled = removing ? !canRemove : !placing && !pin
    button.className = value === null ? 'empty' : value
    if (pin) {
      // Pin labels extend below the cell and can span three columns at 1×.
      button.classList.toggle('compact', !!placing || map.cells.slice(i + 9, i + 12).some(Boolean))
    }
    button.setAttribute('aria-label', `${name}, sütun ${i % 10 + 1}, satır ${Math.floor(i / 10) + 1}`)
    button.innerHTML = value === 'W' ? icon('water') + '<span>Su</span>' :
      pin ? tile(value === 'G' ? 'park' : 'market') + (value === 'G' ? '<span>Park</span>' : '<span>Market</span>') : ''
  })
}

for (const topic of topics) button(tasks[topic]).onclick = () => openTask(topic)
for (const type of buildings) {
  button(type).onclick = () => {
    removing = false
    placing = placing === type ? null : type
    render()
    if (placing) focusCell(0)
  }
}
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && removing && !dialog.open && !byId('city').hidden) {
    removing = false
    render()
    button('remove').focus()
  }
  if (event.key === 'Escape' && placing && !dialog.open && !byId('city').hidden) {
    const item = button(placing)
    placing = null
    render()
    item.focus()
  }
})
