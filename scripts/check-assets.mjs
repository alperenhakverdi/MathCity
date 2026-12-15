import { createHash } from 'node:crypto'
import { lstatSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const root = fileURLToPath(new URL('../', import.meta.url))
const buildings = ['house', 'park', 'market']
const visuals = ['ground', 'road', ...buildings]
const effects = ['soundClick', 'soundSuccess', 'soundBuild']
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const digest = /^[a-f0-9]{64}$/

function readExact(path, optional = false) {
  let dir = root
  for (const name of path.split('/')) {
    if (!/^[\w-]+(?:\.[\w-]+)?$/.test(name)) throw Error('Geçersiz yol ' + path)
    const names = readdirSync(dir)
    if (!names.includes(name)) {
      if (optional && !names.some(n => n.toLowerCase() === name.toLowerCase())) return null
      throw Error('Dosya veya harf eşleşmesi bulunamadı ' + path)
    }
    dir = join(dir, name)
    if (lstatSync(dir).isSymbolicLink()) throw Error('Bağlantı kabul edilmiyor ' + path)
  }
  return readFileSync(dir)
}

export function checkFiles({ packs, assets, music }) {
  const song = readExact('public/assets/ville.ogg')
  if (music?.path !== 'ville.ogg' || music.license !== 'CC0-1.0' || song.length !== music.bytes ||
      hash(song) !== music.sha256 || song.toString('ascii',0,4) !== 'OggS') throw Error('Müzik doğrulanamadı')
  const images = []
  const warnings = []
  const pending = new Set([...visuals, ...effects])
  const files = new Set()
  for (const name of ['tiny-city', 'tiny-town', 'interface-sounds']) {
    const pack = packs[name]
    const license = readExact('docs/licenses/' + name + '.txt')
    if (pack?.sourceURL !== 'https://kenney.nl/assets/' + name ||
        pack.license !== 'CC0-1.0' || hash(license) !== pack.licenseSha256 ||
        !license.includes('Creative Commons Zero, CC0') || !digest.test(pack.archiveSha256)) {
      throw Error('Kaynak veya lisans hatası ' + name)
    }
  }
  for (const item of assets) {
    const { id, type, required, path, pack, sha256 } = item
    if (!pending.delete(id)) throw Error('Tekrarlı veya bilinmeyen kimlik ' + id)
    const image = visuals.includes(id)
    if (image !== required || type !== (image ? 'image' : 'audio')) throw Error('Tür hatası ' + id)
    if ('programmaticFallback' in item) {
      if (!buildings.includes(id) || item.programmaticFallback !== 'labelled-shape' || 'path' in item)
        throw Error('Geçersiz yedek ' + id)
      continue
    }
    if (!(image ? ['tiny-city', 'tiny-town'].includes(pack) : pack === 'interface-sounds') ||
        !digest.test(sha256) || !/^[\w-]+\.(png|ogg)$/.test(path) ||
        !path.endsWith(image ? '.png' : '.ogg')) throw Error('Geçersiz kaynak ' + id)
    if (files.has(path)) throw Error('Tekrarlı çıktı dosyası ' + path)
    files.add(path)
    const originals = Object.entries(item.originals)
    if (!originals.length) throw Error('Kaynak parçası yok ' + id)
    for (const [original, expected] of originals) {
      if (image ? !/^Tiles\/tile_\d{4}\.png$/.test(original) ||
          hash(readExact('docs/sources/' + pack + '/' + original)) !== expected
        : !/^Audio\/[\w-]+\.ogg$/.test(original) || expected !== sha256) {
        throw Error('Kaynak parçası uyuşmuyor ' + id)
      }
    }
    const bytes = readExact('public/assets/' + path, !required)
    if (!bytes) {
      warnings.push('Ses bulunamadı ' + id)
      continue
    }
    if (hash(bytes) !== sha256) throw Error('SHA-256 uyuşmuyor ' + id)
    if (image) {
      if (item.width !== 32 || item.height !== 32 ||
          bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') throw Error('PNG hatası ' + id)
      images.push({ id, bytes })
    }
  }
  if (pending.size) throw Error('Eksik kimlik ' + [...pending].join(', '))
  return { images, warnings }
}

export async function decodeImages(images) {
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    for (const { id, bytes } of images) {
      const valid = await page.evaluate(async base64 => {
        const image = new Image()
        image.src = 'data:image/png;base64,' + base64
        try {
          await image.decode()
        } catch {
          return false
        }
        return image.naturalWidth === 32 && image.naturalHeight === 32
      }, bytes.toString('base64'))
      if (!valid) throw Error('Bozuk PNG veya hatalı boyut ' + id)
    }
  } finally {
    await browser.close()
  }
}

if (import.meta.main) {
  const manifest = JSON.parse(readFileSync(join(root, 'src/data/assets.json'), 'utf8'))
  const { images, warnings } = checkFiles(manifest)
  for (const message of warnings) console.warn(message)
  await decodeImages(images)
  console.log(manifest.assets.length, 'kimlik,', images.length, 'PNG doğrulandı.')
}
