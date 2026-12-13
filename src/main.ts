import Phaser from 'phaser'
import { BootScene } from './game/BootScene'
import './style.css'

new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'preview',
  width: 320,
  height: 160,
  pixelArt: true,
  banner: false,
  audio: { noAudio: true },
  scene: BootScene,
})
