import Phaser from 'phaser'
import { createStore } from './app/store'
import { level, prices, unlocked, unlockXP, type Building } from './domain/city'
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
  message('Şehrine hoş geldin!', `<p class="goal">${tile('house')} Matematik görevlerini çözerek şehrini büyüt!</p>`,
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
button('progress').onclick = () => {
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
  render()
  const opener = document.activeElement
  if (!(opener instanceof HTMLButtonElement && opener.closest('#city'))) button(tasks[topic]).focus()
  missionPanel(dialog, store, earned => {
    render()
    audio.updateMusic()
    if (earned) audio.play('soundSuccess')
  }, notify)
  audio.updateMusic()
}

function pick(index: number) {
  if (dialog.open) return
  const cell = state().city.cells[index]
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
      : `${name} hazır! Şehrine yeni bir yapı ekledin.`)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const pop = document.createElement('div')
      pop.className = 'pop'
      pop.style.backgroundImage = `url("${import.meta.env.BASE_URL}assets/ground.png")`
      pop.innerHTML = tile(building)
      board.children[index]!.append(pop)
      pop.onanimationend = () => pop.remove()
      pop.addEventListener('animationcancel', () => pop.remove())
    }
    button(building).focus()
    audio.play('soundBuild')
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

function render(note = '') {
  const { city: map, active, guides } = state()
  const rank = level(map.xp)
  byId('level').textContent = levelNames[rank - 1]!
  const target = rank === 1 ? unlockXP.park : unlockXP.market
  const xp = byId('xp')
  xp.setAttribute('aria-valuemax', String(target))
  xp.setAttribute('aria-valuenow', String(Math.min(map.xp, target)))
  xp.querySelector('i')!.style.width = Math.min(100, map.xp / target * 100) + '%'
  byId('growth').querySelector('span')!.textContent = rank === 3 ? 'En yüksek seviye' :
    `${levelNames[rank]} için ${target - map.xp} XP`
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
    item.disabled = !unlocked(type, map.xp)
    const cost = item.disabled ? unlockXP[type] + ' XP' : prices[type] + ' altın'
    item.innerHTML = `${tile(type)}<span>${selected ? 'İptal' : labels[type]}</span>
      <small>${item.disabled ? icon('lock') : ''}${cost}</small>`
    item.setAttribute('aria-label', selected ? 'İnşaatı iptal et' : labels[type] + ' inşa et')
    item.setAttribute('aria-pressed', String(selected))
  }
  button('progress').innerHTML = icon('chart') + 'Gelişim raporu'
  const buildNext = map.xp > 0 && map.coins >= prices.house && map.cells.includes(null)
  const row = byId(buildNext || placing ? 'house' : 'water').parentElement!
  const bar = byId('cityGuide')
  if (bar.nextElementSibling !== row) row.before(bar)
  guide(byId('city'), guides.includes('city') || active?.open ? null :
    placing ? ['#board', 'Haritada boş bir kare seç. Ok tuşları ve Enter da çalışır.'] :
    buildNext ? ['#house', 'İnşaata başlamak için Ev düğmesine bas.'] :
    active ? ['.choices', '↩ işaretiyle yarım görevine dön.'] :
    ['#reservoir', 'İlk görevine başlamak için su deposuna tıkla!'], () => cityHelp(false))
  byId('notice').hidden = !bar.hidden && !note
  byId('notice').textContent = note || (placing ? `${labels[placing]} için boş bir kare seç. Oklar ve Enter ile de yerleştirebilirsin.`
    : active ? `${names[active.topic]} görevine ↩ ile dönebilirsin.` : 'Görev çöz, altın kazan, şehrini büyüt!')
  board.classList.toggle('placing', !!placing)
  if (!placing) cursor = 11
  const cellNames = { ...labels, road: 'Yol', W: 'Su görevi', G: 'Park görevi', M: 'Market görevi' }
  board.querySelectorAll('button').forEach((button, i) => {
    const value = map.cells[i]!
    const pin = value === 'G' || value === 'M' || value === 'W'
    const name = value ? cellNames[value] : 'Boş'
    button.tabIndex = (placing ? cursor === i : pin) ? 0 : -1
    button.disabled = !placing && !pin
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
    placing = placing === type ? null : type
    render()
    if (placing) focusCell(0)
  }
}
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && placing && !dialog.open && !byId('city').hidden) {
    const item = button(placing)
    placing = null
    render()
    item.focus()
  }
})
