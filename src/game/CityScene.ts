import Phaser from 'phaser'
import type { City } from '../domain/city'

export class CityScene extends Phaser.Scene {
  constructor(private current: () => City) {
    super('city')
  }

  create() {
    this.scale.resize(320, 320)
    this.draw()
  }

  draw() {
    this.children.removeAll(true)
    this.current().cells.forEach((cell, i) => {
      const x = i % 10 * 32
      const y = Math.floor(i / 10) * 32
      this.add.image(x, y, cell === 'road' ? 'road' : 'ground').setOrigin(0)
      if (cell === 'house' || cell === 'park' || cell === 'market') {
        if (this.textures.exists(cell)) this.add.image(x, y, cell).setOrigin(0)
        else this.add.text(x + 16, y + 16, { house: 'Ev', park: 'Park', market: 'Market' }[cell],
          { font: '9px sans-serif', backgroundColor: '#17384d' }).setOrigin(0.5)
      }
    })
  }
}
