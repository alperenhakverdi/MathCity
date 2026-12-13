import type { GameState } from '../app/store'
import { recommend, report, topics } from '../domain/rules'
import { badgeNames, icon, tile } from './art'
import type { Badge } from '../domain/progress'

const badges = ['first', 'builder', 'all', 'city'] as const
const medals: Record<Badge, string> = {
  first: icon('star'), builder: tile('house'), all: icon('chart'), city: icon('cup'),
}
const names = { W: 'Su', G: 'Park', M: 'Market' }

export function showReport(container: HTMLElement, state: GameState, back: () => void) {
  const advice = recommend(state.rows)
  const rows = topics.map(topic => {
    const row = report(state.rows[topic])
    const prefix = topic === 'W' ? '' : topic + '-'
    const recent = row.recent.map(hit => hit
      ? '<span class="hit" title="Bağımsız">B</span>'
      : '<span class="assist" title="Destekli">D</span>').join('')
    const image = topic === 'W' ? icon('water') : tile(topic === 'G' ? 'park' : 'market')
    return `<tr>
      <th scope="row">${image} ${names[topic]}</th>
      <td id="${prefix}completed">${row.completed}</td>
      <td id="${prefix}independent">${row.completed ? row.independent + ' / ' + row.completed : '—'}</td>
      <td id="${prefix}supported">${row.completed - row.independent}</td>
      <td id="${prefix}hinted">${row.hinted}</td>
      <td><div class="recent">${recent || '—'}</div>
        ${row.enough ? '' : '<small>Veri az</small>'}</td></tr>`
  }).join('')
  container.innerHTML = `
    <div class="bar"><h2>Gelişim raporu</h2><button class="small">Şehre dön</button></div>
    <div class="results"><table>
      <thead><tr><th>Konu</th><th>Biten</th><th>Bağımsız<br> / toplam</th>
        <th>Destekli</th><th>İpuçlu</th><th>Son 5 görev</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <p><b>B</b> Bağımsız · İlk denemede ipucusuz doğru &nbsp; <b>D</b> Destekli · İpucu veya ek deneme</p>
    <p id="advice"><strong>Öneri · ${names[advice.topic]}</strong> ${advice.reason}</p>
    <h3>${icon('cup')} ${state.badges.length} / 4 rozet</h3>
    <div class="medals">${badges.map(key => {
      const earned = state.badges.includes(key)
      return `<div class="${earned ? 'earned' : 'locked'}">
        ${earned ? medals[key] : icon('lock')}
        <span class="sr-only">${earned ? 'Kazanıldı' : 'Kilitli'}</span>
        ${badgeNames[key]}</div>`
    }).join('')}</div>`
  const button = container.querySelector('button')!
  button.onclick = back
  button.focus()
}
