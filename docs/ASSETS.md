# MathCity görsel ve ses envanteri

## v2.0.2 müziği

Bobjt imzalı [peacefull ville](https://opengameart.org/content/peacefull-ville) sayfasında [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) olarak sunulan [peaceful_ville_2023.ogg](https://opengameart.org/sites/default/files/peaceful_ville_2023_0.ogg) dosyası kullanıldı. Yalnızca adı değişti. [Yerel kopya](../public/assets/ville.ogg) 1.129.545 bayt. SHA-256 değeri `605d3dc2f3beec1c157e1ec7b0283a70a0976b15f04b18918f8b3f8fd9da5d07`. Paket kontrolü dosyanın Ogg imzasını, boyutunu ve özetini [manifest](../src/data/assets.json) ile karşılaştırır.

## Kenney

13 Aralık 2026. Kenney paketleri doğrudan resmî indirme sayfalarından alındı. Geçici bağlantılar yerine kalıcı kaynak sayfaları kaydedildi.

| Kaynak | Sürüm | Arşiv boyutu | İçerik | Kanıt |
|---|---|---:|---|---|
| [Tiny City](https://kenney.nl/assets/tiny-city) | 1.0 | 89 484 B | 132 ayrı 16×16 PNG | [Kontakt](tiny-city.png) · [Lisans](licenses/tiny-city.txt) |
| [Tiny Town](https://kenney.nl/assets/tiny-town) | 1.1 | 182 243 B | 132 ayrı 16×16 PNG | [Kontakt](tiny-town.png) · [Lisans](licenses/tiny-town.txt) |
| [Interface Sounds](https://kenney.nl/assets/interface-sounds) | 1.0 | 834 536 B | 100 OGG | [Lisans](licenses/interface-sounds.txt) |

Üç özgün License.txt metni CC0 1.0 bildiriyor. Arşivlerin SHA-256 değerleri planlama denetimindeki kopyalarla eşleşti. Sayfalardaki yaklaşık adet yerine gerçek arşivlerdeki adlar esas alındı. Kontakt sayfalarındaki numaralar dosya adlarının son dört hanesidir. Görseller 4× en yakın komşu yöntemiyle büyütüldü.

[Manifest](../src/data/assets.json) arşiv, lisans, seçilmiş özgün dosya ve çıktıların ayrı SHA-256 değerlerini içerir. Ham ZIP arşivleri yerel .work klasöründe kalır. Bir arşiv yenilenirse önce ZIP özetini yeniden karşılaştırın. Seçilen orijinal karolar [sources](sources) altında tutulur. Gönderilen sesler orijinal dosyaların birebir kopyasıdır. Otomatik doğrulayıcı her çalışmada Git içindeki kaynakları, lisansları ve yerel çıktıları denetler. ZIP indirme veya internet gerekmez.

## Tek hücrelik görseller

[Piksel önizlemesi](tiles.png) soldan sağa zemin, yol, ev, park ve marketi gösterir. Her biri ayrı 32×32 PNG. Tiny City içinde yeterli çim ve tek hücrelik konut görünümü bulunmadığından aynı çözünürlük ve benzer palete sahip Tiny Town tamamlayıcı olarak kullanıldı.

Aşağıdaki yerleşimler geliştirme sırasında kaynak piksellerin kesilip sırayla saydam 32×32 zemine aktarılmasıyla üretildi. Her grup dosya numarası, hedef x/y, varsa kaynak x/y ve genişlik/yükseklik sırasındadır. Son dört alan yoksa tüm 16×16 karo kullanılır. Koordinatlar sıfırdan başlar.

```text
ground / tiny-town
0 0 0 | 0 16 0 | 0 0 16 | 1 16 16

road / tiny-city
63 0 0 0 0 16 12 | 63 16 0 0 0 16 12
75 0 20 0 4 16 12 | 75 16 20 0 4 16 12
63 0 12 0 4 16 8 | 63 16 12 0 4 16 8 | 64 8 14 0 6 16 4

house / tiny-town
52 2 2 0 0 14 8 | 54 16 2 2 0 14 8
64 2 10 0 8 14 8 | 66 16 10 2 8 14 8
72 2 18 0 0 3 12 | 84 5 18 2 2 11 12
85 16 18 1 4 11 12 | 75 27 18 13 0 3 12

park / tiny-town
12 0 0 | 14 16 0 | 36 0 16 | 38 16 16
4 1 1 | 5 15 6 | 29 4 15

market / tiny-city
6 1 2 0 0 15 12 | 8 16 2 1 0 15 12
54 1 14 0 0 5 16 | 56 6 14 6 0 10 16
57 16 14 0 0 10 16 | 59 26 14 11 0 5 16
91 6 10 6 0 10 12 | 92 16 10 0 0 10 12
38 4 12 0 0 4 6 | 38 12 12 0 0 4 6 | 38 20 12 0 0 4 6 | 38 28 12 0 0 2 6
91 6 22 6 6 10 8 | 92 16 22 0 6 10 8
```

## Sesler

Tıklama için click_001.ogg, başarı için confirmation_002.ogg, inşa için drop_002.ogg seçildi. Playwright üretim sunucusundan okuyarak OfflineAudioContext ile çözümü denetler. Oynatma, sessiz mod ve ayarların korunması ayrıca tarayıcıda sınanır.

Phaser ve EventEmitter3 MIT lisansları public altında üretim çıktısına dahil edilir.
