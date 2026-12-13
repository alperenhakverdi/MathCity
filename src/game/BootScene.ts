import Phaser from 'phaser'
import manifest from '../data/assets.json'

const images = manifest.assets.filter(item => item.type === 'image')

export class BootScene extends Phaser.Scene {
  constructor(private ready: () => void) {
    super('boot')
  }

  preload() {
    for (const item of images) {
      if (item.path && !this.textures.exists(item.id)) this.load.image(item.id, import.meta.env.BASE_URL + 'assets/' + item.path)
    }
  }

  create() {
    this.scale.resize(320, 160)
    const status = document.querySelector('[role=status]')!
    if (images.some(item => item.path && !this.textures.exists(item.id))) {
      status.textContent = 'Görseller yüklenemedi. Sayfayı yenileyin.'
      return
    }

    // Fixed preview only. The playable city will own its own 320 × 320 canvas.
    const sky = this.add.graphics()
    sky.fillStyle(0x9bdcf3).fillRect(0, 0, 320, 64)
    sky.fillStyle(0xffed99).fillRect(238, 14, 24, 16).fillRect(242, 10, 16, 24)
    for (const [x, y] of [[28, 22], [143, 12], [272, 31]] as const) {
      sky.fillStyle(0xfffff1).fillRect(x, y, 38, 5).fillRect(x + 6, y - 5, 22, 5)
        .fillRect(x + 12, y - 9, 10, 4)
    }
    for (let x = 0; x < 320; x += 4) {
      const y = 44 + 4 * Math.round(2 * Math.sin(x / 18))
      sky.fillStyle(0x70b99b).fillRect(x, y, 4, 64 - y)
      const near = 52 + 4 * Math.round(1.5 * Math.cos(x / 23))
      sky.fillStyle(0x519b72).fillRect(x, near, 4, 64 - near)
    }
    for (let x = 0; x < 320; x += 32) {
      for (const y of [64, 96, 128]) {
        this.add.image(x, y, y === 96 ? 'road' : 'ground').setOrigin(0)
      }
    }
    for (const [x, id, label] of [[64, 'house', 'Ev'], [160, 'park', 'Park'], [256, 'market', 'Market']] as const) {
      if (this.textures.exists(id)) {
        this.add.image(x, 80, id)
      } else {
        this.add.rectangle(x, 80, 32, 32, 0x203747)
        this.add.text(x, 80, label, { font: '9px sans-serif' }).setOrigin(0.5)
      }
    }
    this.game.events.once(Phaser.Core.Events.POST_RENDER, () => {
      status.textContent = 'Görseller hazır'
      status.classList.add('sr-only')
      this.ready()
    })
  }
}
