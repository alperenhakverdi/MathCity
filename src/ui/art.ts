// Tiny inline glyphs for the title and controls. Game textures come from the manifest.
const shapes = {
  ruler: '<path fill="#7f4725" d="M0 3h16v10H0z"/><path fill="#ffcc4a" d="M1 4h14v8H1z"/><path fill="#87441d" d="M3 4h1v5H3zm3 0h1v3H6zm3 0h1v5H9zm3 0h1v3h-1z"/>',
  basket: '<path fill="#803e24" d="M3 5V3h2V1h6v2h2v2h3v4h-1v4h-1v2H2v-2H1V9H0V5zm2 0h6V3H5z" fill-rule="evenodd"/><path fill="#ffa238" d="M2 8h12v4h-1v1H3v-1H2z"/><path fill="#ffe181" d="M1 6h14v2H1zm3 3h1v3H4zm3 0h2v3H7zm4 0h1v3h-1z"/>',
  lock: '<path fill="#3b5066" d="M4 7V3h2V1h4v2h2v4h2v8H2V7zm2 0h4V4H6z" fill-rule="evenodd"/><path fill="#ffed99" d="M7 9h2v4H7z"/>',
  speaker: '<path fill="#194763" d="M1 6h3V4h2V2h3v12H6v-2H4v-2H1zM11 5h2v6h-2zM14 3h2v10h-2z"/>',
  muted: '<path fill="#194763" d="M1 6h3V4h2V2h3v12H6v-2H4v-2H1z"/><path stroke="#bb3824" stroke-width="2" d="M11 6l4 4m-4 0 4-4"/>',
  home: '<path fill="#16425d" d="M1 7h2V5h2V3h2V1h2v2h2v2h2v2h2v2h-2v6H9v-5H7v5H3V9H1z"/>',
  water: '<path fill="#2194db" d="M7 1h2v2h2v3h2v3h1v4h-2v2H4v-2H2V9h1V6h2V3h2z"/><path fill="#92eeff" d="M7 4h2v2H7v2H6v3h2v2H5v-2H4V8h1V6h2z"/>',
  coin: '<path fill="#eb9417" d="M5 1h6v2h2v2h2v6h-2v2h-2v2H5v-2H3v-2H1V5h2V3h2z"/><path fill="#ffdc47" d="M5 2h6v2h2v7h-2v2H5v-2H3V4h2z"/><path fill="#fffaad" d="M5 3h5v2H6v2H4V4h1z"/><path fill="#ed951d" d="M7 6h2v5H7z"/>',
  star: '<path fill="#ffcc3a" d="M7 1h2v2h1v3h5v2h-2v2h-2v2h1v3h-2v-1H8v-1H7v1H5v1H3v-3h1v-2H2V8H1V6h5V3h1z"/><path fill="#fff4a9" d="M7 4h1v4H4V7h3z"/>',
  chart: '<path fill="#4fbd8f" d="M1 9h4v6H1z"/><path fill="#56b5ee" d="M6 5h4v10H6z"/><path fill="#ffbf4a" d="M11 1h4v14h-4z"/>',
  cup: '<path fill="#f7a323" d="M1 2h14v5h-2v2h-3v1H9v3h3v2H4v-2h3v-3H6V9H3V7H1z"/><path fill="#ffe060" d="M4 1h8v7h-2v2H6V8H4z"/><path fill="white" d="M5 2h2v5H5z"/>',
}

export function icon(name: keyof typeof shapes) {
  return `<svg class="icon ${name}" aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges">${shapes[name]}</svg>`
}

export const levelNames = ['Köy', 'Kasaba', 'Küçük Şehir', 'Büyük Şehir'] as const
export const badgeNames = { first: 'İlk görev', builder: 'İlk inşaat', all: 'Üç görev türü', city: 'Küçük şehir' }

export function tile(name: 'house' | 'park' | 'market') {
  return `<img class="sprite" src="${import.meta.env.BASE_URL}assets/${name}.png" alt="">`
}

export function title() {
  const letters = [
    ['10001','11011','11111','10101','10001','10001','10001'],
    ['00000','00000','01110','00011','01111','11011','01111'],
    ['00000','01100','11111','01100','01100','01101','00110'],
    ['11000','11000','11110','11011','11011','11011','11011'],
    ['01110','11011','11000','11000','11000','11011','01110'],
    ['11','00','11','11','11','11','11'],
    ['00000','01100','11111','01100','01100','01101','00110'],
    ['00000','00000','11011','11011','11011','01111','00011','11110'],
  ]
  let x = 1
  const paths = letters.map((letter, i) => {
    const path = letter.map((row, y) => [...row].map((bit, j) =>
      bit === '1' ? `M${x+j} ${y+1}h1v1h-1z` : '').join('')).join('')
    x += letter[0]!.length + 1
    return `<path d="${path}" fill="${i < 4 ? '#fffef3' : '#ffda50'}"/>`
  }).join('')
  return `<svg aria-hidden="true" viewBox="0 0 ${x} 11" shape-rendering="crispEdges">
    <g stroke="#18354b" stroke-width="1.2" transform="translate(0 0.65)">${paths}</g>
    <g stroke="#18354b" stroke-width="1.2">${paths}</g>${paths}</svg>`
}
