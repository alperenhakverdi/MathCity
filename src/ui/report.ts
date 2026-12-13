import type { GameState } from '../app/store'
import { report } from '../domain/rules'
import { icon } from './art'

const names = { first: 'İlk görev', builder: 'İlk inşaat', all: 'Üç görev türü', city: 'Küçük şehir' }

export function showReport(container: HTMLElement, state: GameState, back: () => void) {
  const w = report(state.rows.W)
  const recent = w.recent.map(hit => `<span class="${hit ? 'hit' : 'assist'}">${hit ? 'Bağımsız' : 'Destekli'}</span>`).join('')
  container.innerHTML = `
    <div class="bar"><h2>Gelişim raporu</h2><button class="small">Şehre dön</button></div>
    <h3>${icon('water')} Su yönetimi</h3>
    <dl>
      <div><dt>Tamamlanan</dt><dd id="completed">${w.completed}</dd></div>
      <div><dt>İlk denemede ipucusuz</dt><dd id="independent">${w.completed ? w.independent + ' / ' + w.completed : '—'}</dd></div>
      <div><dt>Destekli</dt><dd id="supported">${w.completed - w.independent}</dd></div>
      <div><dt>İpucu kullanılan</dt><dd id="hinted">${w.hinted}</dd></div>
    </dl>
    <p>Destekli görevlerde ipucu kullanıldı veya birden fazla deneme yapıldı.</p>
    <h3>Son 5 görev</h3>
    <div class="recent">${recent || 'Henüz görev tamamlanmadı.'}</div>
    <p>${w.enough ? 'İlk denemede ipucusuz doğru oranı %' + w.percent + ' (tüm görevler).' : 'Düzey önerisi için henüz beş görev tamamlanmadı.'}</p>
    <h3>${icon('cup')} ${state.badges.length} / 4 rozet</h3>
    <div class="recent">${state.badges.map(key => `<span class="earned">${names[key]}</span>`).join('') || 'İlk rozetin için bir görev tamamla.'}</div>
    <p>Bu cihazdaki oyun sonuçlarını gösterir.</p>`
  const button = container.querySelector('button')!
  button.onclick = back
  button.focus()
}
