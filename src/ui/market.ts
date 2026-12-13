import type { Task } from '../domain/types'
import { icon } from './art'
import type { Controls } from './missionPanel'

const goods = [
  ['Elma', '<path fill="#2c9456" d="M7 5V2h2v1h2V1h4v2h-2v2z"/><path fill="#bc3d3f" d="M3 5h10v2h2v6h-2v2H3v-2H1V7h2z"/><path fill="#ff6751" d="M3 5h8v2h2v4h-2v2H3z"/><path fill="#ffdaac" d="M4 7h3v2H4z"/>'],
  ['Süt', '<path fill="#24639a" d="M5 1h7v2l2 2v10H2V6l3-3z"/><path fill="#fff" d="M3 6h7v8H3z"/><path fill="#67d3ed" d="M3 8h7v4H3zM5 3h4v2H4z"/>'],
  ['Ekmek', '<path fill="#a9552b" d="M1 7h2V5h2V3h8v2h2v7h-2v2H3v-2H1z"/><path fill="#eba038" d="M1 7h2V5h2V3h8v2h2v5h-2v2H3v-2H1z"/><path fill="#ffdf88" d="M4 5h2v4H4zM8 3h2v4H8zM12 4h2v3h-2z"/>'],
] as const

function product(i: number, price: number) {
  const [name, shape] = goods[i]!
  return `<div class="goods"><svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges">${shape}</svg>
    <span>${name}</span><b class="price">${price / 100} TL</b></div>`
}

// One change on press. Only the active press owns a timer and window listeners.
function repeat(button: HTMLButtonElement, change: () => boolean) {
  let timer = 0
  let active: AbortController | undefined
  function stop() {
    window.clearTimeout(timer)
    active?.abort()
    active = undefined
  }
  function begin() {
    if (active || !change()) return
    active = new AbortController()
    const { signal } = active
    window.addEventListener('blur', stop, { signal })
    document.addEventListener('visibilitychange', stop, { signal })
    button.closest('dialog')!.addEventListener('close', stop, { signal })
    let ticks = 0
    function tick() {
      if (!button.isConnected || !button.closest('dialog')?.open || !change()) return stop()
      timer = window.setTimeout(tick, ++ticks < 12 ? 80 : 24)
    }
    timer = window.setTimeout(tick, 360)
  }
  button.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return
    button.setPointerCapture(e.pointerId)
    begin()
  }
  button.onpointermove = e => {
    if (!active) return
    const r = button.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) stop()
  }
  button.onblur = button.onpointerup = button.onpointercancel = button.onlostpointercapture = stop
  button.onkeydown = e => {
    if (e.key !== ' ' && e.key !== 'Enter') return
    e.preventDefault()
    if (!e.repeat) begin()
  }
  button.onkeyup = e => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      stop()
    }
  }
  button.onclick = e => { if (!e.detail) change() }
  button.oncontextmenu = e => e.preventDefault()
}

export function market(t: Extract<Task, {kind: 'M1' | 'M2' | 'M3'}>, { root, select, current }: Controls) {
  const shopping = t.kind === 'M1'
  const question = shopping ? 'Listeyi sepete koy ve toplamı ayarla.'
    : t.kind === 'M2' ? 'Müşteriye para üstünü ver.' : 'İndirimli fiyatı ayarla.'
  const shelf = shopping ? t.prices.map((price, i) => `
    <div class="product">${product(i, price)}
      <span class="requested">${t.targets[i]} adet al</span>
      <div class="step"><button aria-label="${goods[i]![0]} azalt">−</button>
        <b class="quantity"></b><button aria-label="${goods[i]![0]} artır">+</button></div>
    </div>`).join('') :
    `<div class="receipt">${product(0, t.price)}
      ${t.kind === 'M2' ? `<span class="requested">${t.count} adet</span><b>Ödeme <span id="paid">${t.paid / 100} TL</span></b>`
        : `<b id="discount">%${t.percent} indirim</b>`}</div>`
  root.innerHTML = `<h3 id="question">${question}</h3>
    <div class="shelf">${shelf}</div>
    <div class="till">
      ${shopping ? '<div id="basket"></div>' : ''}
      <strong>${shopping ? 'Sepet toplamı' : t.kind === 'M2' ? 'Para üstü' : 'Ödenecek tutar'}</strong>
      <div class="step"><button aria-label="1 TL çıkar">−</button>
      ${icon('coin')}<b id="cash"></b><button aria-label="1 TL ekle">+</button></div>
      <small>1 TL adım • Hızlı ayarlamak için basılı tut.</small>
    </div>`
  const products = root.querySelectorAll<HTMLElement>('.product')
  function amounts() {
    const value = current().selection
    if (value && typeof value === 'object' && 'counts' in value) return value
    return { counts: Array<number>(products.length).fill(0), total: typeof value === 'number' ? value : 0 }
  }
  products.forEach((card, i) => {
    card.querySelectorAll('button').forEach((button, j) => repeat(button, () => {
      const answer = amounts()
      answer.counts[i] = answer.counts[i]! + (j ? 1 : -1)
      return select(answer)
    }))
  })
  root.querySelectorAll<HTMLButtonElement>('.till button').forEach((button, i) => repeat(button, () => {
    const { counts, total } = amounts()
    const next = total + (i ? 100 : -100)
    return select(shopping ? { counts, total: next } : next)
  }))
  return {
    invalid: shopping ? 'Önce sepetini hazırla.' : 'Önce tutarı ayarla.',
    paint() {
      const { counts, total } = amounts()
      products.forEach((card, i) => { card.querySelector('.quantity')!.textContent = String(counts[i]) })
      if (shopping) {
        const items = counts.map((n, i) => n ? `<span>${goods[i]![0]} × ${n}</span>` : '').join('')
        root.querySelector('#basket')!.innerHTML = `<i aria-hidden="true"></i>${items || 'Sepet boş'}`
      }
      root.querySelector('#cash')!.textContent = `${total / 100} TL`
    },
  }
}
