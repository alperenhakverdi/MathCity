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
      document.getElementById('retry')!.hidden = false
      return
    }

    // The menu and city reuse one canvas at different logical sizes.
    const sky = this.add.graphics()
    for (const [i, color] of [0x6bc6f0, 0x85d8fa, 0xa0e6fa, 0xc8f3fe, 0xfbf1cf].entries()) {
      sky.fillStyle(color).fillRect(0, i * 13, 320, 13)
    }
    sky.fillStyle(0xffdf7a).fillRect(236, 12, 28, 18).fillRect(241, 7, 18, 28)
    sky.fillStyle(0xfffaad).fillRect(238, 14, 24, 14).fillRect(243, 9, 14, 24)
    for (const [x, y] of [[28, 22], [143, 12], [272, 31]] as const) {
      sky.fillStyle(0xfffff1).fillRect(x, y, 38, 5).fillRect(x + 6, y - 5, 22, 5)
        .fillRect(x + 12, y - 9, 10, 4)
    }
    for (let x = 0; x < 320; x += 4) {
      const y = 39 + 4 * Math.round(2 * Math.sin(x / 18))
      sky.fillStyle(0x65bac4).fillRect(x, y, 4, 64 - y)
      const near = 52 + 4 * Math.round(1.5 * Math.cos(x / 23))
      sky.fillStyle(0x45957d).fillRect(x, near, 4, 64 - near)
    }
    for (let x = 0; x < 320; x += 8) {
      const y = 42 + (x * 7 % 13)
      sky.fillStyle(0x257b71).fillRect(x, y, 4, 22).fillRect(x-2, y+5, 8, 18).fillRect(x-4, y+10, 12, 12)
    }
    for (let x = 0; x < 320; x += 32) {
      for (const y of [64, 96, 128]) {
        this.add.image(x, y, y === 96 ? 'road' : 'ground').setOrigin(0)
      }
    }
    const town = this.add.graphics()
    // Walkways, the riverside and a little wooden footbridge.
    town.fillStyle(0xe7cc93).fillRect(0, 88, 320, 8).fillRect(0, 128, 320, 6)
    town.fillStyle(0x97553b).fillRect(0, 144, 320, 16)
    town.fillStyle(0x36add9).fillRect(0, 148, 320, 12)
    town.fillStyle(0x8fe5eb).fillRect(0, 148, 320, 2)
    for (let x = 0; x < 320; x += 18) {
      town.fillStyle(0x87dcef).fillRect(x, 151 + x % 7, 8, 2)
      town.fillStyle(0x63ae60).fillRect(x, 143, 10, 3)
      town.fillStyle(0xffef93).fillRect(x+3, 138, 3, 3)
    }
    for (const x of [144, 150, 156, 162, 168, 174]) town.fillStyle(0xfff4d6).fillRect(x, 99, 3, 26)
    town.fillStyle(0x6c443d).fillRect(140, 134, 40, 26)
    for (let y = 134; y < 160; y += 5) town.fillStyle(0xdf9552).fillRect(144, y, 32, 4)
    for (const x of [140, 176]) town.fillStyle(0xffcd7b).fillRect(x, 132, 4, 25)
    for (const x of [5, 23, 94, 125, 195, 214, 289, 310]) {
      const y = 58 + x % 7
      town.fillStyle(0x804f36).fillRect(x-2, y+11, 5, 15)
      town.fillStyle(0x25614e).fillRect(x-10,y+3,20,14).fillRect(x-7,y-3,14,23)
      town.fillStyle(0x399853).fillRect(x-8,y+2,16,12).fillRect(x-5,y-4,10,20)
      town.fillStyle(0x8dd34b).fillRect(x-6,y,9,8).fillRect(x-4,y-5,8,8)
    }
    for (const x of [37, 114, 201, 280]) {
      town.fillStyle(0x254451).fillRect(x, 73, 2, 19).fillRect(x-3,69,8,9)
      town.fillStyle(0xffed80).fillRect(x-1,71,4,5)
    }
    for (const [x, id, label] of [[64, 'house', 'Ev'], [160, 'park', 'Park'], [256, 'market', 'Market']] as const) {
      town.fillStyle(0x88603a, .35).fillRect(x-15, 90, 32, 4)
      if (this.textures.exists(id)) {
        this.add.image(x, 80, id)
      } else {
        this.add.rectangle(x, 80, 32, 32, 0x203747)
        this.add.text(x, 80, label, { font: '9px sans-serif' }).setOrigin(0.5)
      }
    }
    this.game.events.once(Phaser.Core.Events.POST_RENDER, () => {
      if (!document.getElementById('retry')!.hidden) {
        document.documentElement.setAttribute('data-load-error', '')
        return
      }
      status.textContent = 'Görseller hazır'
      status.classList.add('sr-only')
      document.getElementById('start')!.append(status)
      document.getElementById('splash')!.hidden = true
      document.body.classList.add('ready')
      this.ready()
    })
  }
}
