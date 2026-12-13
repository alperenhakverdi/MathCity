import { describe, expect, it } from 'vitest'
import manifest from '../../src/data/assets.json'
import { checkFiles, decodeImages } from '../../scripts/check-assets.mjs'
import { createHash } from 'node:crypto'

function withGround(change: Record<string, unknown>) {
  const copy = structuredClone(manifest)
  Object.assign(copy.assets[0]!, change)
  return copy
}

describe('Kenney kaynak sözleşmesi', () => {
  it('beş görseli ve lisansları doğrular', () => {
    expect(checkFiles(manifest).images).toHaveLength(5)
  })

  it.each([
    ['dizin dışı', { path: '../ground.png' }],
    ['harici', { path: 'https://example.com/tile.png' }],
    ['büyük harf', { path: 'Ground.png' }],
    ['eksik', { path: 'absent.png' }],
    ['özet', { sha256: '0'.repeat(64) }],
    ['zorunluluk', { required: false }],
    ['boyut', { width: 16 }],
    ['arşiv', { pack: 'unknown' }],
    ['kaynak', { originals: {} }],
    ['sahte kaynak', { originals: { 'Tiles/missing.png': '0'.repeat(64) } }],
    ['geçersiz yedek', { programmaticFallback: 'shape' }],
  ])('%s hatasını engeller', (_, change) => {
    expect(() => checkFiles(withGround(change))).toThrow()
  })

  it('eksik ve tekrarlı kimlikleri reddeder', () => {
    const copy = structuredClone(manifest)
    copy.assets.pop()
    expect(() => checkFiles(copy)).toThrow()
    expect(() => checkFiles(withGround({ id: 'road' }))).toThrow()
  })

  it('farklı kimliklere aynı çıktı dosyasının bağlanmasını engeller', () => {
    const road = manifest.assets.find(a => a.id === 'road')!
    expect(() => checkFiles(withGround({ ...road, id: 'ground' }))).toThrow(/dosya/i)
  })

  it('kaynağı ve özgün lisansı zorunlu tutar', () => {
    const copy = structuredClone(manifest)
    const pack = copy.packs['tiny-city']
    pack.sourceURL = ''
    expect(() => checkFiles(copy)).toThrow()
    pack.sourceURL = manifest.packs['tiny-city'].sourceURL
    pack.licenseSha256 = '0'.repeat(64)
    expect(() => checkFiles(copy)).toThrow()
  })

  it('yalnız yapılar için etiketli çizim kabul eder', () => {
    const data = structuredClone(manifest)
    const fallback = { id: 'house', required: true, type: 'image', programmaticFallback: 'labelled-shape' }
    const assets = data.assets.map(a => a.id === 'house' ? fallback : a)
    expect(checkFiles({ ...data, assets }).images).toHaveLength(4)
    expect(() => checkFiles({ ...data, assets: data.assets.map(a =>
      a.id === 'ground' ? { ...fallback, id: 'ground' } : a) })).toThrow()
  })

  it('eksik isteğe bağlı seste uyarır', () => {
    const data = structuredClone(manifest)
    data.assets.find(a => a.id === 'soundBuild')!.path = 'unavailable.ogg'
    expect(checkFiles(data).warnings).toHaveLength(1)
  })

  it('PNG imzası olan bozuk veriyi tarayıcıda reddeder', async () => {
    const broken = Buffer.from('89504e470d0a1a0a00000000', 'hex')
    await expect(decodeImages([{ id: 'ground', bytes: broken }])).rejects.toThrow(/ground/)
  })

  it('SHA-256 ve gerçek dosya boyutu ayrı ayrı denetlenir', async () => {
    const bytes = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=', 'base64')
    const sha256 = createHash('sha256').update(bytes).digest('hex')
    expect(() => checkFiles(withGround({ sha256 }))).toThrow()
    await expect(decodeImages([{ id: 'tiny', bytes }])).rejects.toThrow(/tiny/)
  })
})
