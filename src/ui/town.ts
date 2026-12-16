import type { GameState } from '../app/store'
import { goals, needs, suggestion, type Rank } from '../domain/city'
import { winningCounts } from '../domain/progress'
import { badgeNames, icon, levelNames, tile } from './art'

export function promotion(rank: Rank) {
  return rank === 2 ? 'Kasaba oldun! Park inşaatı açıldı. Her park 20 kişiye hizmet eder.' :
    'Küçük Şehir oldun! Market inşaatı açıldı. Her market 30 kişiye hizmet eder.'
}

export function goalSummary({city, rows}: GameState) {
  const list = goals(city,rows)
  const heading = city.rank === 4 ? 'Serbest oyun' : levelNames[city.rank] + ' · ' + list.filter(g=>g.done).length + '/' + list.length
  return icon('star') + '<span>Hedefler · ' + heading + '</span><b>· ' + needs(city).population + ' kişi ›</b>'
}

export function goalPanel({city,rows}:GameState) {
  const n = needs(city)
  const list = goals(city,rows)
  const done = list.filter(g=>g.done).length
  function service(name:string, s:typeof n.green, open:boolean) {
    return open ? `<div><b>${name} · ${s.capacity}/${n.population} kişi · %${s.percent}</b>
      <small>${s.extra ? s.extra + ' ' + name.toLowerCase() + ' daha gerekli' : '✓ İhtiyaç karşılandı'}</small></div>` : ''
  }
  return `<section class="goals">
    <h3>${levelNames[city.rank-1]} · ${n.population ? n.population+' kişi' : 'Henüz nüfus yok'}</h3>
    ${city.rank === 4 ? '<button id="again" class="gold">Zaferi göster</button>' :
    `<strong>${levelNames[city.rank]} için ${done}/${list.length} hedef</strong>
    <progress value="${done}" max="${list.length}" aria-label="Tamamlanan hedefler"></progress>
    <div class="goalList">${list.map(g=>`<span class="${g.done?'met':''}">${g.done?'✓':'○'} ${g.label} <b>${g.value}/${g.target}</b></span>`).join('')}</div>`}
    <div class="services">${service('Park',n.green,city.rank>=2)}${service('Market',n.shop,city.rank>=3)}</div>
    <b>${suggestion(city,rows)}</b>
    <small>${city.rank===1?'Park Kasaba’da, market Küçük Şehir’de açılır.':
      city.rank===2?'Market Küçük Şehir’de açılır.':'Yapı kaldır ile yer açıp altınını geri alabilirsin.'}</small>
  </section>`
}

export function victory({city,badges}:GameState, first:boolean) {
  const w=city.win!
  const n=winningCounts(w)
  return `<section class="victory">
    <h2 id="modal-title">${icon('cup')} Tebrikler, Belediye Başkanı!</h2>
    <h3 class="${first?'celebrate':''}">Büyük Şehir seviyesine ulaştın!</h3>
    <p>Matematik görevlerini çözerek şehrini büyüttün ve vatandaşlarının ihtiyaçlarını karşıladın.</p>
    <div class="services">
      <div>${tile('house')}${w.house} ev<small>${n.population} kişi</small></div>
      <div>${tile('park')}${w.park} park<small>✓ ${n.green} kişilik</small></div>
      <div>${tile('market')}${w.market} market<small>✓ ${n.shop} kişilik</small></div>
    </div>
    <strong>Zafer anı · ${n.tasks} görev · ${n.tasks*50} XP</strong>
    <p>Su ${w.W} · Park ${w.G} · Market ${w.M}</p>
    <small>${badges.map(b=>'★ '+badgeNames[b]).join(' ')}</small>
    <div class="actions"><button id="free" class="gold">Serbest Oyuna Devam Et</button>
    <button id="review">Gelişim Raporumu İncele</button></div>
  </section>`
}
