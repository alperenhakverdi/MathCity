import type { ActiveMission, createStore } from '../app/store'
import { lcm, sliceCount } from '../domain/math'
import { basicHint } from '../domain/rules'
import { icon } from './art'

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
      question: `${t.d * t.q} L deponun ${t.n}/${t.d} kadarı dolu. Kaç litre eklemelisin?`,
      info: `Her bölme ${t.q} L. Mavi bölmeler depodaki suyu gösteriyor.`,
      count: t.d,
    }
    default: throw new Error('Beklenmeyen su görevi')
  }
}

export function waterPanel(dialog: HTMLDialogElement, store: ReturnType<typeof createStore>, back: () => void,
  notify: () => void) {
  const before = store.snapshot()!
  const { task, id } = before.active!
  const model = waterModel(task)
  const litres = task.kind === 'W3'
  const parts = Array.from({ length: model.count }, (_, i) => litres
    ? '<i></i>' : `<button aria-label="Dilim ${i + 1}" aria-pressed="false"></button>`).join('')
  const controls = litres
    ? `<button class="small" id="less" aria-label="Su azalt">− ${task.q} L</button>
       <strong id="amount"></strong><button class="small" id="more" aria-label="Su ekle">+ ${task.q} L</button>`
    : '<strong id="amount"></strong>'
  dialog.innerHTML = `
    <div class="bar"><h2 id="modal-title">${icon('water')} Su yönetimi</h2>
    <button id="close" class="small" aria-label="Görevi kapat">×</button></div>
    <div class="meta"><span>Görev #${id} · ${task.kind}</span><span id="attempts"></span></div>
    <h3 id="question">${model.question}</h3>
    <div class="info">${model.info}</div>
    <div id="tank" role="group" aria-label="Su deposu">${parts}</div>
    <div class="amount">${controls}</div>
    <p id="feedback" aria-live="polite"></p><p id="hint" aria-live="polite"></p>
    <div class="actions"><button id="clue">İpucu</button><button class="blue" id="check">Kontrol et</button></div>`
  const el = (key: string) => dialog.querySelector<HTMLElement>('#' + key)!
  const tank = el('tank')
  const feedback = el('feedback')
  const hint = el('hint')
  const current = () => store.snapshot()!.active!
  const selected = (mission: ActiveMission) => {
    const answer = mission.selection
    if (answer && typeof answer === 'object' && 'slices' in answer) return answer.slices
    return Array.from({ length: sliceCount(answer, model.count) ?? 0 }, (_, i) => i)
  }
  function paint() {
    const mission = current()
    const n = typeof mission.selection === 'number' ? mission.selection : 0
    const filled = selected(mission)
    el('attempts').textContent = `Deneme: ${mission.wrong}`
    el('amount').textContent = litres ? `Eklenen: ${n} L` : `Seçilen: ${filled.length} / ${model.count}`
    Array.from(tank.children).forEach((part, i) => {
      if (litres) part.className = i < task.n ? 'full' : i < task.n + n / task.q ? 'added' : ''
      else part.setAttribute('aria-pressed', String(filled.includes(i)))
    })
  }
  function select(answer: unknown) {
    const { outcome } = store.dispatch({ type: 'select', id, answer })
    notify()
    if (!dialog.open) return
    feedback.textContent = outcome === 'invalid' ? 'Depo sınırını aşamazsın.' : ''
    paint()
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
  function close() {
    store.dispatch({ type: 'close', id })
    dialog.close()
    back()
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
        feedback.textContent = litres ? 'Önce eklenecek suyu ayarla.' : 'Önce bir dilim seç.'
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
        dialog.innerHTML = `<div class="success">${icon('cup')}
          <h2 id="modal-title">Görev tamamlandı!</h2>
          <div class="rewards"><strong>${icon('coin')} +${after.city.coins - before.city.coins} altın</strong>
          <strong>${icon('star')} +${after.city.xp - before.city.xp} XP</strong></div>
          ${after.badges.length > before.badges.length ? '<p>Yeni bir rozet kazandın!</p>' : ''}
          <button class="gold">Şehre dön</button></div>`
        const done = () => { dialog.close(); back() }
        dialog.oncancel = event => { event.preventDefault(); done() }
        const button = dialog.querySelector('button')!
        button.onclick = done
        button.focus()
        break
      }
    }
  }
  if (current().hinted) hint.textContent = basicHint(task.kind).text
  paint()
  dialog.showModal()
}
