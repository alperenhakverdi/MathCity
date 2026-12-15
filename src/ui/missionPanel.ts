import { missionHint, type ActiveMission, type createStore } from '../app/store'
import { lcm, sliceCount } from '../domain/math'
import { badgeNames, icon, levelNames, tile } from './art'
import { level } from '../domain/city'
import { park } from './park'
import { market } from './market'
import { guide, taskStep } from './guide'

function gauge(filled: number, divisions: number) {
  return `<div class="gauge" aria-hidden="true">${Array.from({ length: divisions },
    (_, i) => `<i class="${i < filled ? 'full' : ''}"></i>`).join('')}</div>`
}

function waterModel(t: ActiveMission['task']) {
  switch (t.kind) {
    case 'W1': return {
      question: `Deponun ${t.n}/${t.d} kadarını suyla doldur.`,
      info: 'Doldurmak istediğin dilimlere dokun. Boşaltmak için yeniden dokun.',
      count: t.d,
    }
    case 'W2': return {
      question: `${t.n1}/${t.d1} + ${t.n2}/${t.d2} kadar suyu tek depoda birleştir.`,
      info: `<div class="sources">${gauge(t.n1, t.d1)} + ${gauge(t.n2, t.d2)}</div>`,
      count: lcm(t.d1, t.d2),
    }
    case 'W3': return {
      question: `${t.d * t.q} litrelik deponun ${t.n}/${t.d} kadarı dolu. Kaç litre eklemelisin?`,
      info: `Her bölme ${t.q} L. Mavi bölmeler depodaki suyu gösteriyor.`,
      count: t.d,
    }
    default: throw new Error('Beklenmeyen su görevi')
  }
}

export interface Controls {
  root: HTMLElement
  current: () => ActiveMission
  select: (answer: unknown) => boolean
}

function water(task: ActiveMission['task'], { root, current, select }: Controls) {
  const model = waterModel(task)
  const litres = task.kind === 'W3'
  const parts = Array.from({ length: model.count }, (_, i) => litres
    ? '<i></i>' : `<button aria-label="Dilim ${i + 1}" aria-pressed="false"></button>`).join('')
  const controls = litres
    ? `<button class="small" id="less" aria-label="Su azalt">− ${task.q} L</button>
       <strong id="amount"></strong><button class="small" id="more" aria-label="Su ekle">+ ${task.q} L</button>`
    : '<strong id="amount"></strong>'
  root.innerHTML = `
    <h3 id="question">${model.question.replace(/\d+\/\d+/g, '<span class="fraction">$&</span>')}</h3>
    <div class="info">${model.info}</div>
    <div class="tankField"><div id="tank" role="group" aria-label="Su deposu">${parts}</div></div>
    <div class="amount">${controls}</div>`
  const el = (key: string) => root.querySelector<HTMLElement>('#' + key)!
  const tank = el('tank')
  const selected = (mission: ActiveMission) => {
    const answer = mission.selection
    if (answer && typeof answer === 'object' && 'slices' in answer) return answer.slices
    return Array.from({ length: sliceCount(answer, model.count) ?? 0 }, (_, i) => i)
  }
  function paint() {
    const mission = current()
    const n = typeof mission.selection === 'number' ? mission.selection : 0
    const filled = selected(mission)
    el('amount').textContent = litres ? `Eklenen: ${n} L` : `Seçilen: ${filled.length} / ${model.count}`
    Array.from(tank.children).forEach((part, i) => {
      if (litres) part.className = i < task.n ? 'full' : i < task.n + n / task.q ? 'added' : ''
      else part.setAttribute('aria-pressed', String(filled.includes(i)))
    })
  }
  if (litres) {
    const adjust = (step: number) => {
      const amount = current().selection
      select((typeof amount === 'number' ? amount : 0) + step)
    }
    el('less').onclick = () => adjust(-task.q)
    el('more').onclick = () => adjust(task.q)
  } else {
    tank.querySelectorAll('button').forEach((part, i) => {
      part.onclick = () => {
        const values = selected(current())
        select({ slices: values.includes(i) ? values.filter(v => v !== i) : [...values, i] })
      }
    })
  }
  return { paint, invalid: litres ? 'Önce eklenecek suyu ayarla.' : 'Önce bir dilim seç.' }
}

export function missionPanel(dialog: HTMLDialogElement, store: ReturnType<typeof createStore>, refresh: (earned: boolean) => void,
  notify: () => void) {
  const before = store.snapshot()!
  const { task, id } = before.active!
  const shopping = task.kind === 'M1' || task.kind === 'M2' || task.kind === 'M3'
  const heading = shopping ? tile('market') + ' Market yönetimi' :
    'a' in task ? tile('park') + ' Park tasarımı' : icon('water') + ' Su yönetimi'
  dialog.innerHTML = `
    <div class="bar"><h2 id="modal-title">${heading}</h2>
    <button id="taskHelp" class="small" aria-label="Görev yardımı">?</button>
    <button id="close" class="small" aria-label="Görevi kapat">×</button></div>
    <div class="meta"><span>Görev #${id} · ${task.kind}</span><span id="attempts"></span></div>
    <div id="activity"></div>
    <div class="guide" hidden></div>
    <p id="feedback" aria-live="polite"></p><p id="hint" aria-live="polite"></p>
    <div class="actions"><button id="clue">İpucu</button><button class="blue" id="check">Kontrol et</button></div>`
  const el = (key: string) => dialog.querySelector<HTMLElement>('#' + key)!
  const feedback = el('feedback')
  const hint = el('hint')
  const current = () => store.snapshot()!.active!
  const controls = { root: el('activity'), current, select }
  const panel = shopping ? market(task, controls) : 'a' in task ? park(task, controls) : water(task, controls)
  function help(show: boolean) {
    const result = store.dispatch({ type: 'guide', id, show })
    notify()
    if (result.outcome !== 'ok') return
    explain(show)
    el('taskHelp').focus()
  }
  el('taskHelp').onclick = () => help(true)
  function explain(replay = false) {
    const state = store.snapshot()!
    guide(dialog, state.guides.includes(task.kind) ? null : taskStep(state.active!, replay), () => help(false))
  }
  function paint() {
    el('attempts').textContent = `Deneme: ${current().wrong}`
    panel.paint()
    explain()
  }
  function select(answer: unknown) {
    const { outcome } = store.dispatch(answer === null ? { type: 'clearPark', id } : { type: 'select', id, answer })
    notify()
    // A blocked save replaces the task with a warning in the same open dialog.
    if (outcome === 'blocked' || !dialog.open) return false
    feedback.textContent = outcome === 'invalid' ? task.kind === 'W3' ? 'Depo sınırını aşamazsın.' : 'Miktar sınırına ulaştın.' : ''
    paint()
    return outcome === 'ok'
  }
  function close() {
    store.dispatch({ type: 'close', id })
    dialog.close()
    notify()
    if (!dialog.open) refresh(false)
  }
  dialog.oncancel = event => { event.preventDefault(); close() }
  el('close').onclick = close
  el('clue').onclick = () => {
    const result = store.dispatch({ type: 'hint', id })
    notify()
    if (result.hint) hint.textContent = result.hint.text
  }
  el('check').onclick = event => {
    if (event.detail > 1) return
    const result = store.dispatch({ type: 'submit', id, attempt: current().wrong })
    notify()
    if (!dialog.open) return
    switch (result.outcome) {
      case 'invalid':
        feedback.textContent = panel.invalid
        break
      case 'wrong':
        feedback.textContent = 'Tekrar dene. Seçimini gözden geçir.'
        if (result.hint) hint.textContent = result.hint.text
        paint()
        break
      case 'limit': feedback.textContent = 'Sayaç sınırına ulaşıldı. Ana menüden yeni oyun başlatabilirsin.'
        break
      case 'correct': {
        const after = store.snapshot()!
        const rank = level(after.city.xp)
        const promoted = rank > level(before.city.xp)
        const earned = after.badges.filter(key => !before.badges.includes(key))
        const reward = (n: number, unit: string) =>
          `<span class="sr-only">+${n} ${unit}</span><span aria-hidden="true" class="gain" style="--amount:${n}"> ${unit}</span>`
        dialog.innerHTML = `<div class="success">${icon('cup')}
          <h2 id="modal-title">Görev tamamlandı!</h2>
          ${promoted ? `<div class="celebrate">★ Yeni seviye · ${levelNames[rank - 1]} ★</div>` : ''}
          <div class="rewards"><strong>${icon('coin')} ${reward(after.city.coins - before.city.coins, 'altın')}</strong>
          <strong>${icon('star')} ${reward(after.city.xp - before.city.xp, 'XP')}</strong></div>
          ${!before.guides.includes('city') && !before.city.xp
            ? '<p class="rewardGuide">Altınla yapı kurarsın. XP arttıkça şehrin büyür.</p>' : ''}
          ${earned.length ? `<p>Rozet kazandın! ${earned.map(k => badgeNames[k]).join(' · ')}</p>` : ''}
          <button class="gold">Şehre dön</button></div>`
        refresh(true)
        const done = () => dialog.close()
        dialog.oncancel = event => { event.preventDefault(); done() }
        const button = dialog.querySelector('button')!
        button.onclick = done
        button.focus()
        break
      }
    }
  }
  if (current().hinted) hint.textContent = missionHint(current()).text
  paint()
  dialog.showModal()
}
