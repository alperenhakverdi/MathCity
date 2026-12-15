import manifest from '../data/assets.json'
import type { GameState } from '../app/store'

type Cue = 'soundClick' | 'soundSuccess' | 'soundBuild'
type Settings = GameState['settings']

export function createAudio(warning: HTMLElement) {
  const clips = new Map<string, HTMLAudioElement>()
  let enabled = false
  let failed = false
  let last = -Infinity
  const music = new Audio()
  music.loop = true
  let started = false
  let unavailableMusic = false
  let level = 0.2

  function updateMusic() {
    music.volume = level * (document.querySelector('dialog[open] #activity') ? 0.5 : 1)
    if (document.hidden || music.muted || !level) return music.pause()
    if (unavailableMusic || !music.paused) return
    if (!started) {
      started = true
      music.src = import.meta.env.BASE_URL + 'assets/' + manifest.music.path
    }
    void music.play().catch((error: unknown) => {
      if (error instanceof DOMException && ['NotAllowedError','AbortError'].includes(error.name)) return
      unavailableMusic = true
    })
  }

  function silence() {
    for (const clip of clips.values()) clip.pause()
  }

  function unavailable() {
    failed = true
    silence()
    warning.textContent = 'Ses efektleri yüklenemedi. Oyuna devam edebilirsin.'
    warning.hidden = false
  }

  function configure(settings: Settings) {
    level = (settings.music ?? 20) / 100
    music.muted = settings.mute
    updateMusic()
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
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) silence()
    if (started) updateMusic()
  })
  for (const event of ['pointerdown', 'keydown', 'click']) {
    document.addEventListener(event, e => { if (e.isTrusted && started && music.paused) updateMusic() }, true)
  }
  return { enable, configure, play, updateMusic }
}
