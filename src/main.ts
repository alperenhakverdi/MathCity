import Phaser from 'phaser'
import { createStore } from './app/store'
import { level, prices } from './domain/city'
import { BootScene } from './game/BootScene'
import { CityScene } from './game/CityScene'
import { icon, tile, title } from './ui/art'
import type { Topic } from './domain/types'
import { missionPanel } from './ui/missionPanel'
import { showReport } from './ui/report'
import './style.css'

const store = createStore()
const state = () => store.snapshot()!
const byId = (id: string) => document.getElementById(id)!
const button = (id: string) => byId(id) as HTMLButtonElement
const dialog = document.querySelector('dialog')!
const board = byId('cells')
const city = new CityScene(() => state().city)
let placing = false
let playing = false
let cursor = 11

byId('start').querySelector('h1')!.innerHTML = title()
const game = new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'preview',
  width: 320, height: 160,
  pixelArt: true, banner: false,
  audio: { noAudio: true },
  scene: [new BootScene(menuReady), city],
})

function screen(id: string) {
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
  }
}
window.addEventListener('storage', () => { if (store.status === 'conflict') notify() })

function menuReady() {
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

function tutorial() {
  message('Şehrine hoş geldin!', `<div class="steps">
    <p>${icon('water')} Su damlasını seç ve depoyu doldur.</p>
    <p>${icon('coin')} Görevleri çözerek altın ve XP kazan.</p>
    <p>${tile('house')} Ev inşa etmek için boş bir kare seç.</p></div>`, 'Şehre git', () => button('water').focus())
}

function enter(fresh: boolean) {
  notify()
  if (dialog.open) return
  playing = true
  screen('city')
  game.scene.stop('boot')
  byId('map').append(game.canvas)
  game.scene.start('city')
  cursor = 11
  placing = false
  render()
  if (fresh) tutorial()
  else if (state().active?.open) openTask(state().active!.topic)
  else button('water').focus()
}

button('new').onclick = () => {
  const begin = () => { store.reset(true); enter(true) }
  if (store.status === 'empty' || (store.status === 'memory' && !playing)) begin()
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
button('help').onclick = tutorial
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
  placing = false
  render()
  missionPanel(dialog, store, render, notify)
  dialog.addEventListener('close', () => button('water').focus(), { once: true })
}

function pick(index: number) {
  if (dialog.open) return
  const cell = state().city.cells[index]
  if (!placing) {
    if (cell === 'W' || cell === 'G' || cell === 'M') openTask(cell)
    return
  }
  const result = store.dispatch({ type: 'build', x: index % 10, y: Math.floor(index / 10), building: 'house' })
  notify()
  if (result.outcome === 'ok') {
    placing = false
    city.draw()
    render('Evin hazır! Yeni evini haritada görebilirsin.')
  } else {
    render(cell === null ? 'Altının yetersiz. Su göreviyle altın kazan.' : 'Buraya ev yapılamaz. Boş bir kare seç.')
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
  const { city: map, active } = state()
  byId('level').textContent = ['Köy', 'Kasaba', 'Küçük şehir'][level(map.xp) - 1]!
  byId('stats').innerHTML = `<span>${icon('coin')} ${map.coins} altın</span><span>${icon('star')} ${map.xp} XP</span>`
  button('water').innerHTML = (active?.topic === 'G' ? tile('park') : active?.topic === 'M' ? tile('market') : icon('water')) + (active ? 'Göreve devam et' : 'Su yönetimi')
  button('build').innerHTML = placing ? 'İnşaatı iptal et' : `${tile('house')} Ev inşa et <b>${prices.house} altın</b>`
  button('build').setAttribute('aria-label', placing ? 'İnşaatı iptal et' : 'Ev inşa et')
  button('build').setAttribute('aria-pressed', String(placing))
  button('progress').innerHTML = icon('chart') + 'Gelişim raporu'
  byId('notice').textContent = note || (placing ? 'Boş bir kare seç. Klavyede okları ve Enter tuşunu kullan.'
    : 'Su görevini çöz, altın kazan ve şehrini büyüt.')
  board.classList.toggle('placing', placing)
  if (!placing) cursor = 11
  const names = { house: 'Ev', road: 'Yol', W: 'Su görevi', G: 'Park görevi', M: 'Market görevi', park: 'Park', market: 'Market' }
  board.querySelectorAll('button').forEach((button, i) => {
    const value = map.cells[i]!
    const pin = value === 'G' || value === 'M' || value === 'W'
    const name = value ? names[value] : 'Boş'
    button.tabIndex = (placing ? cursor === i : pin) ? 0 : -1
    button.disabled = !placing && !pin
    button.className = value === null ? 'empty' : value
    if (pin) {
      // Pin labels extend below the cell and can span three columns at 1×.
      button.classList.toggle('compact', placing || map.cells.slice(i + 9, i + 12).includes('house'))
    }
    button.setAttribute('aria-label', `${name}, sütun ${i % 10 + 1}, satır ${Math.floor(i / 10) + 1}`)
    button.innerHTML = value === 'W' ? icon('water') + '<span>Su</span>' :
      pin ? tile(value === 'G' ? 'park' : 'market') + (value === 'G' ? '<span>Park</span>' : '<span>Market</span>') : ''
  })
}

button('water').onclick = () => openTask(state().active?.topic ?? 'W')
button('build').onclick = () => {
  placing = !placing
  render()
  if (placing) focusCell(0)
}
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && placing && !dialog.open && !byId('city').hidden) {
    placing = false
    render()
    button('build').focus()
  }
})
