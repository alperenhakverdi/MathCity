import manifest from '../data/assets.json'
import type { GameState } from '../app/store'

type Cue = 'soundClick' | 'soundSuccess' | 'soundBuild'
type Settings = GameState['settings']

export function createAudio(warning: HTMLElement) {
  const clips = new Map<string, HTMLAudioElement>()
  let enabled = false
  let failed = false
  let last = -Infinity

  function silence() {
    for (const clip of clips.values()) clip.pause()
  }

  function unavailable() {
    failed = true
    silence()
    warning.textContent = 'Ses yüklenemedi. Oyun sessiz devam ediyor.'
    warning.hidden = false
  }

  function configure(settings: Settings) {
    for (const clip of clips.values()) {
      clip.volume = settings.volume / 100
      clip.muted = settings.mute
      if (settings.mute || !settings.volume) clip.pause()
    }
  }

  function enable(settings: Settings) {
    if (enabled) return
    enabled = true
    for (const item of manifest.assets) {
      if (item.type !== 'audio') continue
      if (!item.path) return unavailable()
      const clip = document.createElement('audio')
      clip.onerror = unavailable
      clip.preload = 'auto'
      clip.src = import.meta.env.BASE_URL + 'assets/' + item.path
      clips.set(item.id, clip)
      document.body.append(clip)
    }
    configure(settings)
  }

  function play(cue: Cue) {
    const clip = clips.get(cue)
    if (failed || !clip || clip.muted || !clip.volume) return
    const now = performance.now()
    if (cue === 'soundClick' && (now - last < 110 || [...clips.values()].some(item => !item.paused))) return
    last = now
    silence()
    clip.currentTime = 0
    void clip.play().catch((error: unknown) => {
      // A new cue or mute can cancel a play request before data arrives.
      if (!(error instanceof DOMException && error.name === 'AbortError')) unavailable()
    })
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) silence() })
  return { enable, configure, play }
}
