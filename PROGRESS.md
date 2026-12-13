# MathCity v2.0 — İlerleme ve test raporu

**13 Aralık 2026 · Aşama 1 onaylandı. Aşama 2'nin ilk oyun döngüsü çalışıyor. Görsel ve ek etkileşim kontrolleri sürüyor.**

Kapsam [PLAN.md](PLAN.md), aşama koşulları [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md), çalışma kuralları [AGENTS.md](AGENTS.md). Son doğrulanan uygulama commit'i `4495702`. Bu raporun kendi commit'i `git log -1 -- PROGRESS.md` ile bulunabilir.

## Aşama 0 — Gerçekleştirilen işler

- Git deposu oluşturuldu, başlangıç belgeleri korundu. Görev bırakma, kimlikler, geçerli görsel seçimler, yanlış ve geçersiz ayrımı, konuya özel tek kullanımlık destek, müfredat ön koşulu ve market kontrolleri belgelendi.
- Mevcut Windows 11 Pro x64 (26300), Node 24.11.1, npm 11.6.2, Git 2.53.0.windows.2 korundu. Paketlerin yayımlanmış engines ve peerDependencies alanları incelendi. Phaser 3.90.0, TypeScript 7.0.2, Vite 8.4.2, Vitest ve @vitest/coverage-v8 5.1.2, @playwright/test 1.66.0, @types/node 24.19.5 kesin sürümlere sabitlendi.
- Üç Kenney ZIP'i indirildi. Arşiv özetleri, özgün CC0 metinleri, 132'şer karo ve 100 sesin envanteri incelendi. Büyütülmüş kontakt sayfalarından beş tek hücrelik görsel ve üç yerel ses seçildi. Üç yapının her biri 32×32. Programatik bina yedeğine ihtiyaç olmadı. [Envanter ve birleştirme tarifi](docs/ASSETS.md).
- Phaser Canvas açılış önizlemesi 320×160 mantıksal pikselde beş gerçek görseli yükler. Oynanabilir 320×320 şehir, görev, uzman sistem, ekonomi ve LocalStorage uygulanmadı. Önizlemede etkileşim veya ses oynatma bulunmuyor.
- Vitest, Playwright ve Linux için sağlayıcıdan bağımsız CI komut dizisi hazırlandı. E2E yerel üretim derlemesinde açılır, var olan sunucuyu devralmaz. Üretimde test state'i yok.

## Dosyalar ve Git geçmişi

| Commit | Dosyalar ve sonuç |
|---|---|
| `1c6f0da` | Başlangıç PLAN.md, AGENTS.md ve CLAUDE.md |
| `aac2de6` | PLAN.md ve AGENTS.md uyumu, IMPLEMENTATION_PLAN.md, .gitattributes ve .gitignore |
| `a34e0db` | .nvmrc, package.json ve lockfile, TypeScript/Vite/Playwright ayarları, index.html, src/main.ts, src/style.css, src/game/BootScene.ts, src/phaser-xml.d.ts, src/data/assets.json, public/assets, docs kaynakları, lisanslar, kontakt görselleri, scripts/check-assets.mjs ve tests |
| `8c22205` | Yol ve manifest düzenlemesi, dosya tekrarını önleme, tests/unit/assets.test.ts ve tests/e2e/boot.spec.ts regresyonları, scripts/ci.sh, MIT lisansları, docs/ASSETS.md, karolar ve üç ekran görüntüsü |

## Gerçek komutlar ve son sonuçlar

Windows PowerShell'de npm.cmd kullanıldı. Node ağ isteklerinde bu oturum için NODE_USE_SYSTEM_CA=1 etkinleştirildi. Sistem ayarları ve TLS doğrulaması korunuyor.

| Komut | Sonuç |
|---|---|
| `npm.cmd install --package-lock-only --engine-strict --no-fund` | Kilit dosyası oluşturuldu |
| `npm.cmd ci --engine-strict` | Temiz kurulum tekrarlandı. 57 paket kuruldu, 58 denetlendi, npm 0 bulgu bildirdi. Lockfile değişmedi |
| `npm.cmd ls --depth=0` | 7 doğrudan paket beklenen sürümlerde |
| `.\node_modules\.bin\playwright.cmd install chromium` | Chrome for Testing ve Headless Shell 160.0.8195.19, revizyon 1259 |
| `npm.cmd run typecheck` | Strict TypeScript geçti |
| `npm.cmd run check:assets` | 8 kimlik, 5 PNG, kaynaklar, hash ve lisanslar geçti |
| `npm.cmd test` | 19/19 geçti. Hatalı yol, harf büyüklüğü, kaynak, lisans, boyut, özet, kimlik, yedek, bozuk PNG ve eksik opsiyonel ses dahil |
| `npm.cmd run check` | Türler, asset, Vitest ve üretim derlemesi geçti |
| `npm.cmd run build` | Ayrı çalıştırma da geçti. dist çıktısı yerelde |
| `npm.cmd run test:coverage` | 19/19 geçti. Yalnız check-assets.mjs için dal %91,89 (68/74), satır %84,93. Domain ölçülmedi |
| `npm.cmd run test:e2e` | Chromium 5/5 geçti. Üç görünüm, eksik zorunlu yol bildirimi ve üç OGG çözümü |
| `git diff --cached --check` | Son uygulama commit'i öncesinde geçti |

Son tam koşuda atlanan test ve yeniden deneme yok. Açılış kontrolleri dış origin isteklerini engelleyip hata sayar. Normal açılışta dış istek ve konsol hatası görülmedi. OGG dosyaları OfflineAudioContext ile çözüldü. İşitsel prova yapılmadı.

### Görsel kontrol

[1366×768](docs/boot-1366.png) ve [800×600](docs/boot-800.png) görüntülerinde 2×, [844×390](docs/boot-844.png) görüntüsünde 1× ölçek görüldü. Üçünde de başlık, Türkçe durum yazısı, ev, park, market, zemin ve yol çerçeveye sığdı. İlk yol örneğindeki çapraz çizgi tekrarı düzeltildi. Kırmızı-beyaz tenteyle market evden ayrıldı. Bu görüntüler yalnız açılışı doğrular. Kullanıcı girdileri ilgili oynanabilir aşamalarda incelenecek.

### Yeniden üretim ve giderilen sorunlar

- İlk paket isteğinde güven zinciri hatası çıktı. Windows sertifika deposuyla tekrarlandı. Kenney sayfası ve Chromium indirmesindeki zaman aşımı yeniden denemeyle aşıldı. Ara doğrulamada .work içinde ayrı headless kurulum kullanıldı. Son temiz koşu varsayılan Playwright önbelleğiyle geçti.
- Kurulum bitmeden Vitest bulunamadı. Kurulumdan sonraki ilk test, henüz oluşturulmayan check-assets.mjs için beklendiği gibi başarısız oldu.
- `npm.cmd run typecheck` Phaser ParseXML bildirimindeki eksik ActiveXObject tipini gösterdi. Yalnız eski XML nesnesinin kullandığı loadXML üyesi bildirildi. Kütüphane tip kontrolü açık kaldı.
- İlk Playwright çalıştırması JSON içe aktarma niteliği eksik olduğundan testleri keşfedemedi. ESM içe aktarımı düzeltildi.
- Birim testinde yol dosyası zemin kimliği altında da kullanıldığında doğrulayıcı hatayı kaçırdı. Tekil çıktı yolu kontrolü eklendi. Yeni test önce başarısız oldu, düzeltmeden sonra geçti.

## Açık noktalar ve sonraki aşama

Aşama 0 kapsamında bilinen kritik veya yüksek hata yok. Vite, Phaser içeren 1 201,79 kB JS parçası için 500 kB uyarısı veriyor (gzip 322,21 kB). Eşik değiştirilmedi. Playwright alt süreçlerinde renk ortam değişkeni uyarıları görüldü. Linux CI çalıştırılmadı. Gerçek cihaz ses provası, tam çevrim dışı demo ve 20 dakikalık dayanıklılık testi ileriki aşamalardadır.

## Aşama 1

Kodlamadan önce [dokuz şablonun MEB eşleştirmesi](docs/MEB.md) kaydedildi. Eğitimsel etkinlik ve 2027 yarışma uygunluğu doğrulanmadı.
- **1A** Dokuz doğrulayıcı, güvenli kesirler ve geometri. 9 yeni test, check 28/28, E2E 5/5.
- **1B** Her şablonda 0–99 seed değerleriyle 900 ayrı üretim, bağımsız çözüm, kararlılık ve sınır kontrolleri. 910 yeni test, check 938/938, E2E 5/5.
- **1C** Önce matematik, sonra olası hata ipucu, konu önerisi, son beş ve tek kullanımlık destek. 6 yeni test, check 944/944, E2E 5/5.
- **1D** 86 boş hücre, atomik inşaat, XP eşikleri, dört rozet, dolu şehir ve taşma. 5 yeni test, check 949/949, E2E 5/5.
- **1E · geçişler** Kimlik, geçerli seçim, çift gönderim ve atomik tamamlama. 100 görevlik seri dahil 6 yeni test, check 955/955, E2E 5/5. Kayıt doğrulaması sırada.
- **1E · kayıt** Ana kayıt ve yedek, bozulma, sürüm, kota, sekmeler, onaylı sıfırlama, bekleyen desteğin saklanması ve tüketimi. 12 yeni test, check 967/967, E2E 5/5.
- **1E · tarayıcı** Yalıtılmış Chromium belgesinde gerçek yenileme ve sekmeler ile yazma anındaki ileri sürüm koruması. 2 yeni test, check 969/969, E2E 5/5. Kapsam app modüllerine genişletildi, domain dosyası başına %90 dal eşiği etkin.
- **1E · sınırlar** Boş komut, önerilen/açılmış ipucu ayrımı ve genel 800 L hesabı için regresyonlar. 24 hedefli test, check 972/972, E2E 5/5.

### Aşama 1 kabul raporu — 13 Aralık 2026

Windows 11 Pro, Node 24.11.1, npm 11.6.2 ve Chromium 160.0.8195.19 kullanıldı. Bağımlılıklar, lockfile, Phaser sahnesi, giriş noktası, arayüz, assetler ve Aşama 0 testleri değişmedi. Vitest kapsamına src/app eklendi. Her domain dosyasında dal eşiği %90. Kapsam dışında bırakılan yeni modül yok.

| Commit | Değişiklik |
|---|---|
| a434be6 | docs/MEB.md ve ilerleme kaydı |
| 043a28b | src/domain/types.ts, math.ts ve tests/unit/math.test.ts |
| 3a1060d | missions.ts, tests/solve.ts ve missions.test.ts |
| d3def25 | rules.ts, src/data/rules.json ve rules.test.ts |
| 4f4f003 | city.ts, progress.ts ve city.test.ts |
| 2bd37bf | src/app/store.ts ve tests/integration/store.test.ts |
| c5903c5 | src/app/save.ts, store bağlantısı ve save.test.ts |
| 5e83de9 | browser.test.ts, ileri sürüm regresyonu ve vite.config.ts kapsam ayarları |
| 4495702 | Komut güvenliği, ipucu, kapasite ve ilgili regresyonlar |

#### Matematik ve davranış kanıtları

- W1 için tüm 15 parametre çifti, W2 için 784 pozitif basit kesir çifti arasından geçerli 166 çift ve 1.408 dilim sayısı karşılaştırması, W3 için 1.148 parametre üçlüsü sınandı. 800 L örneği üretim alanı dışında yalnız genel hesap testinde kullanıldı.
- 6×6 içinde 441 farklı dikdörtgenin her biri 3 × 25 hedefle karşılaştırıldı. Beklenen alan hücre, çevre açık kenar sayımıyla bulundu. 33.075 karşılaştırmaya ek olarak kopuk, delikli, yinelenen ve sınır dışı seçimler reddedildi.
- M1 tek ürün için 130 fiyat-adet çifti, çoklu sepet örnekleri ve 450 TL üst sınırı, M2 için 2.028 ödeme kombinasyonu, M3 için 20 indirim kombinasyonu. M1 çok ürünlü sepetlerin tüm Kartezyen çarpımı taranmadı.
- 9 × 100 sabit seed bağımsız çözümle değerlendirildi. Son beş, ipucu, iki yanlış, aynı konuya dönüş, tek kullanımlık destek ve 100 ardışık pratikte benzersiz kimlik ve ödül sınandı.
- Kimlik yeni görev oluşturulurken ayrılır ve seed olarak kullanılır. Seçimler sıfır tabanlı dilim veya hücre indisleriyle, tutarlar kuruşla taşınır. Gönderim aktif kimlik ve görünür yanlış deneme sayısını içerir. İlk yanlışta öneri, ipucu açıldığında veya ikinci yanlışta destek kaydedilir. Kapanmış görev yeniden açılmadan gönderim kabul edilmez.
- Bellek içi depolama taklidiyle bozulma, kota, erişim engeli, yedek, ileri sürüm ve reset sınandı. Ayrıca izole Chromium belgesinde gerçek LocalStorage, sayfa yenileme, ikinci sekme olayı ve ödül sonrası yenileme doğrulandı. Test için Vite yalnız bellekte paket üretti, üretim kodunda durum açığa çıkarılmadı.

#### Son komutlar

| Komut | Sonuç |
|---|---|
| `npm.cmd run typecheck` | Strict TypeScript geçti |
| `npm.cmd run check:assets` | 8 kimlik, 5 PNG doğrulandı |
| `npm.cmd run test` | 8 dosya, 972/972. 19 eski ve 953 yeni test |
| `npm.cmd run test:coverage` | 972/972. Domain 253/253 dal, app 197/205, tüm ölçülen dosyalar 518/532 |
| `npm.cmd run build` | Üretim derlemesi geçti |
| `npm.cmd run test:e2e` | Üretim açılışı, eksik yol, ses çözümü 5/5 |
| `npm.cmd run check` | Tür, asset, Vitest ve üretim derlemesi geçti |

V8 dal sayaçları city 34/34, math 128/128, missions 16/16, progress 16/16, rules 48/48, types 11/11, save 104/105, store 93/100 ve asset kontrolü 68/74. Kapsam tüm olası girdilerin sınandığını göstermez. Son koşularda atlama veya yeniden deneme yok. Üç açılış ekran görüntüsünün SHA-256 değerleri önceki kanıtlarla eşleşti.

#### Giderilen ve açık konular

- Geçişten hemen önce ileri şemalı kayıt yazıldığında koruma çalışıyor fakat çağırana başarı dönüyordu. Yeni regresyon bunu yakaladı. İşlem artık engellendi sonucunu veriyor. Boş komutların hata fırlatması ve ilk yanlışta öneriyle gösterilen ipucunun karışması da giderildi.
- Tarayıcı testinin ilk yüklemesinde paket adı betik kapsamında kalıyordu. Teste özel izole belgede görünür kılındı. Aşama 0 üretim sayfasına test arayüzü eklenmedi.
- Bilinen kritik veya yüksek hata yok. Vite boyut ve terminal rengi uyarıları sürüyor. Linux CI çalıştırılmadı. Yedek önceki snapshot olduğundan son işlem kaybolabilir. RAM modunda yenileme kalıcılığı ve tamamen eşzamanlı sekmelerde atomiklik garanti edilmez.
- Aşama 1 sonunda görsel oyun akışı ve gerçek öğrenme etkisi doğrulanmadı.

## Aşama 2 — Şehir ve su yönetimi

Başlangıç noktası `720e69d`. İlk Playwright testi Aşama 1 ekranında Yeni oyun düğmesini bulamadı. Menü, öğretici, Phaser şehir sahnesi, su paneli, ev inşaatı ve rapor bağlandıktan sonra `npm.cmd run check` (972/972, 8 asset kimliği, 5 PNG, üretim derlemesi) ve `npm.cmd run test:e2e` (6/6) geçti. Zorunlu akışta yenilemeden sonra 200 altın, 50 XP, iki ev, iki rozet ve bir destekli görev doğrulandı.
