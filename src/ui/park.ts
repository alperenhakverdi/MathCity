import type { Task } from '../domain/types'
import type { Controls } from './missionPanel'
import { icon } from './art'

export function park(t: Extract<Task, { a: number }>, { root, select, current }: Controls) {
  const area = `${t.a * t.b} birimkare`
  const fence = `${2 * (t.a + t.b)} birim çit`
  const goal = t.kind === 'G1' ? area : t.kind === 'G2' ? fence : area + ' ve ' + fence
  root.innerHTML = `<h3 id="question">Park hedefin · ${goal}</h3>
    <div class="plot">
      <div class="parkField"><div id="garden" role="group" aria-label="6 × 6 park alanı"></div></div>
      <div class="gardenTools"><p>İki karşı köşeyi seç. Her kare bir birimkare.</p>
        <div class="measure">${icon('ruler')}<strong id="dimensions" aria-live="polite"></strong></div>
        <small>Genişlik × yükseklik</small>
        <button class="small" id="clear">Temizle</button>
      </div>
    </div>`
  const garden = root.querySelector('#garden')!
  const cells = () => {
    const answer = current().selection
    return Array.isArray(answer) ? answer : []
  }
  root.querySelector<HTMLButtonElement>('#clear')!.onclick = () => select(null)
  const buttons = Array.from({ length: 36 }, (_, i) => {
    const button = document.createElement('button')
    const x = i % 6, y = Math.floor(i / 6)
    button.setAttribute('aria-label', `Sütun ${x + 1}, satır ${y + 1}`)
    button.tabIndex = i === 0 ? 0 : -1
    button.onfocus = () => {
      for (const b of buttons) b.tabIndex = b === button ? 0 : -1
    }
    button.onkeydown = event => {
      const next = { ArrowLeft: x > 0 && i - 1, ArrowRight: x < 5 && i + 1,
        ArrowUp: i - 6, ArrowDown: i + 6 }[event.key]
      if (next === undefined) return
      event.preventDefault()
      if (typeof next === 'number') buttons[next]?.focus()
    }
    button.onclick = () => {
      const selected = cells()
      if (selected.length !== 1) return select([i])
      const first = selected[0]!
      const a = first % 6, b = Math.floor(first / 6)
      const box: number[] = []
      for (let row = Math.min(y, b); row <= Math.max(y, b); row++) {
        for (let col = Math.min(x, a); col <= Math.max(x, a); col++) box.push(row * 6 + col)
      }
      select(box)
    }
    garden.append(button)
    return button
  })
  return {
    invalid: 'Önce park alanını seç.',
    paint() {
      const selected = cells()
      const width = new Set(selected.map(i => i % 6)).size
      const height = new Set(selected.map(i => Math.floor(i / 6))).size
      root.querySelector('#dimensions')!.textContent = width ? `${width} × ${height}` : 'Alan seç'
      buttons.forEach((button, i) => {
        const active = selected.includes(i)
        button.setAttribute('aria-pressed', String(active))
        button.textContent = active ? '✓' : ''
        button.className = ''
        if (!active) return
        if (!selected.includes(i - 6)) button.classList.add('north')
        if (!selected.includes(i + 6)) button.classList.add('south')
        if (i % 6 === 0 || !selected.includes(i - 1)) button.classList.add('west')
        if (i % 6 === 5 || !selected.includes(i + 1)) button.classList.add('east')
      })
    },
  }
}
