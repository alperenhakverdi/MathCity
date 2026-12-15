import type { ActiveMission } from '../app/store'

type Step = [target: string, message: string]

// The pointer belongs to the control. CSS keeps it aligned on resize and scroll.
export function guide(root: HTMLElement, step: Step | null, skip: () => void) {
  const bar = root.querySelector<HTMLElement>('.guide')!
  const previous = root.querySelector('.guided')
  const target = step && root.querySelector<HTMLElement>(step[0])!
  if (previous !== target || (target && !target.querySelector('.pointer'))) {
    previous?.classList.remove('guided')
    previous?.querySelector('.pointer')?.remove()
    if (target) {
      const arrow = document.createElement('i')
      arrow.className = 'pointer'
      arrow.setAttribute('aria-hidden', 'true')
      target.classList.add('guided')
      target.append(arrow)
    }
  }
  bar.hidden = !step
  if (!step) return
  if (!bar.firstChild) {
    bar.innerHTML = '<span aria-live="polite"></span><button class="small">Geç</button>'
  }
  const text = bar.querySelector('span')!
  if (text.textContent !== step[1]) text.textContent = step[1]
  bar.querySelector('button')!.onclick = skip
}

export function taskStep({ task, selection }: ActiveMission, replay = false): Step {
  const submit: Step = ['#check', 'Hazır olduğunda Kontrol et düğmesine bas.']
  switch (task.kind) {
    case 'G1': case 'G2': case 'G3': {
      const count = Array.isArray(selection) ? selection.length : 0
      if (count === 1) return ['.parkField', 'Parkın karşı köşesini seç. Arası dolar. Tek kareyse Kontrol et’e bas.']
      if (count > 1) return ['#check', 'Alanı incele. Değiştirmek için Temizle’ye, hazırsan Kontrol et’e bas.']
      if (task.kind === 'G2') return ['.parkField', 'Çit dış kenarları çevreler. Parkının ilk köşesini seç.']
      if (task.kind === 'G3') return ['.parkField', 'Hem alanı hem çiti düşün. Parkının ilk köşesini seç.']
      return ['.parkField', 'Parkının ilk köşesini seç. Her kare bir birimkare.']
    }
    case 'W1': case 'W2': {
      const filled = selection && typeof selection === 'object' && 'slices' in selection
        ? selection.slices.length > 0 : selection !== null
      if (filled && !replay) return ['#check', 'Dilimleri değiştirebilirsin. Hazırsan Kontrol et’e bas.']
      return ['.tankField', task.kind === 'W1'
        ? 'Bir dilime dokun. Suyu boşaltmak için tekrar dokun.'
        : 'İki kaptaki suyu alttaki depoda birleştir. Dilimleri dokunarak seç.']
    }
    case 'W3':
      return selection && !replay ? submit : ['.amount', 'Ekleyeceğin litreyi + ile artır, − ile azalt.']
    case 'M1': {
      const basket = selection && typeof selection === 'object' && 'counts' in selection ? selection : null
      if (replay || !basket?.counts.some(n => n > 0))
        return ['.shelf', 'Ürünlerin + ve − düğmeleriyle sepetini hazırla. Basılı tutarak hızlan.']
      return basket.total ? submit : ['.till', 'Sepeti tamamla. Kasada + ve − ile toplam tutarı ayarla.']
    }
    case 'M2': case 'M3':
      if (selection && !replay) return submit
      return ['.till', task.kind === 'M2'
        ? 'Para üstünü kasada + ve − ile ayarla. Hızlanmak için basılı tut.'
        : 'İndirimli fiyatı kasada + ve − ile ayarla.']
  }
}
