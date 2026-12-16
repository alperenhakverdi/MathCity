# MathCity v2.1.0 — İlerleme ve test raporu

**16 Aralık 2026 · v2.1.0 doğrulandı. Önceki sürümler korundu.**

Kapsam [PLAN.md](PLAN.md), aşama koşulları [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md), çalışma kuralları [AGENTS.md](AGENTS.md). Son doğrulanan uygulama commit'i `6f22316`. Bu raporun kendi commit'i `git log -1 -- PROGRESS.md` ile bulunabilir.

## 16 Aralık 2026 · v2.1.0

Köy, Kasaba, Küçük Şehir ve Büyük Şehir için kalıcı seviye, türetilen nüfus ve hizmet ihtiyacı, tam bedelle yapı kaldırma, hedef önerileri, ilk zafer özeti ve serbest oyun tamamlandı. [Ekonomi, geçişler, doğrulama ve 69 ekran görüntüsü](docs/v2.1.0/REVIEW.md)

- `7827d64` şehir ve ilerleme kuralları, `f5bab69` merkezi kayıt ve işlem yönetimi, `071635d` arayüz ve öğretici, `940801d` testler ve üretim provası, `6f22316` iade, rozet ve kayıt sınırları.
- Kaynak değişiklikleri index.html, src/main.ts, src/style.css, domain/city ve progress, app/save ve store, ui/art, missionPanel ve yeni town modülü. Matematik, üretici ve uzman sistem korunuyor. Paket ve kilit dosyasında yalnız uygulama sürümü değişti.
- Yeni tests/integration/growth.test.ts, tests/e2e/growth.spec.ts ve tests/play.ts eklendi. Şehir, kayıt, öğretici ve sunum testleri, tests/rehearsal.ts ve tsconfig.json uyarlandı. PLAN, AGENTS, IMPLEMENTATION_PLAN, README, mimari, demo, sınırlar ve test raporları güncellendi.
- Üç eski sürümden geçiş ve yedek kurtarma kontrol edildi. 15 görevde 250 altın ve 750 XP ile zafer doğrulandı. 1200 saniyelik provada yeniden açılışla 62 görev, son kısa provada 22 görev tamamlandı. Uzun prova son rozet ve yerleşim düzeltmelerinden önceydi.
- Yerel teslim yolu `delivery/MathCity-v2.1.0.zip`. Önceki paketler ve geçmiş korundu. Harici yayın yok. Sonraki adım kullanıcı incelemesi.

### Nihai teknik kontrol

16 Aralık 2026'da uygulama değişiklikleri `6f22316` ile kaydedildi. Başlangıçta 983 Vitest ve 58 Playwright testi geçti. Yeni şehir kuralları için 9 Vitest ve 2 Playwright senaryosu eklendi. Eski yalnızca XP ile yükselme beklentileri yeni kurala uyarlandı. Tek konuyla 350 XP almanın yeni oyunda yeterli olmadığı ayrıca sınandı.

| npm.cmd run | Sonuç |
|---|---|
| typecheck | Strict TypeScript geçti |
| check:assets | 8 kimlik, 5 PNG doğrulandı |
| test | 11 dosyada 992/992 |
| test:coverage | 992/992, dallar %97,28 (681/700), ifadeler %95,95, fonksiyonlar %97,97, satırlar %96,75 |
| build | Üretim derlemesi geçti. Vite büyük paket uyarısı sürüyor. |
| test:e2e | Üretim Chromium 60/60, 3,4 dakika |
| check | Tip, varlık, 992 test ve derleme geçti |

Altı domain dosyasında dal kapsamı %100 (318/318). Şehir 96, matematik 128, görevler 16, ilerleme 19, kurallar 48 ve türler 11 dal. 900 sabit seed, 441 dikdörtgen, eş değer cevaplar, geçersiz girişler, ipucu, konuya özgü geçici destek ve son beş görev testleri korundu.

İlk kontrollerde eski seviye çağrıları, Node altında JSON içe aktaran test kurulumu, iki iptal düğmesinin aynı adı taşıması ve zaferi yeniden açma adımı düzeltildi. İlk tam tarayıcı koşusunda 59/60 geçti. Yol uyarısı 800×600 ekranda taşmıştı. Dar görünümdeki hedef paneliyle birlikte yerleşim düzeltildi. Kaldırma yoluyla seviye geçişinde hatalı rozet kazanımı ayrıca test edilip giderildi. Altı odaklı tarayıcı testi ve ardından tam seri geçti. Bilinen açık kritik veya yüksek öncelikli uygulama hatası yok.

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

### Uygulama ve dosyalar

- `d131e28` — `index.html`, `src/main.ts`, `src/game/BootScene.ts` ve `src/game/CityScene.ts` ile menü, öğretici, şehir, yerleştirme ve devam akışı bağlandı. Tek Phaser canvas menüde 320×160, şehirde 320×320. Harita 10×10 ve kamera sabit. Şehrin görsel ölçeği 1366×768'de 2×, diğer iki boyutta 1×. HTML düğmeler klavye, fare ve dokunma girişini alıyor. Modal açıkken arka plan etkin değil.
- `src/ui/art.ts`, `src/style.css`, `src/clouds.svg`, `src/hills.svg` özgün arayüz şekillerini ve dekoru içeriyor. Kenney PNG dosyaları, manifest, lisanslar ve bağımlılıklar korundu. Park ve market noktaları pasif. Ev, fiyatını `src/domain/city.ts` içindeki mevcut fiyat tablosundan alıyor. Değişiklik tablonun dışa açılmasıyla sınırlı.
- `src/ui/missionPanel.ts` dilim ve litre seçimini, ipucunu, gönderimi ve kapatmayı store üzerinden yürütüyor. Geçerli seçimi ve deneme bilgisini GameState sağlıyor. Ödül gösterimi geçişten önceki ve sonraki değerlerin farkını kullanıyor. `src/ui/report.ts` su görevlerinin yerel özetini ve kazanılan rozetleri gösteriyor.
- `019b88d` — `tests/e2e/city.spec.ts` kapsamı genişledi. Küçük ekranda görev etiketi alttaki kareye 15 piksel taşıyordu. İnşaat sırasında veya altta ev olduğunda taşan etiket gizleniyor. Kullanılamayan noktalarda kilit gösteriliyor. Dokunarak noktanın hemen altına ev yerleştirme testi geçti.
- `84e6693` — Şehir paneli ödül penceresi kapanana kadar eski XP değerini gösteriyordu. Artık doğru yanıt geçişinden hemen sonra yenileniyor. Yenilemede her zaman genel ipucunu açan panel için `src/app/store.ts` içindeki mevcut ipucu seçimi ortak bir fonksiyona çıkarıldı. Aynı görev, deneme ve seçim için aynı ipucu gösteriliyor. 844×390'da yanlış ve ipucu birlikteyken litre panelinin yüksekliği azaltıldı.
- `c49a02b` — 800×600'de uzun W3 sorusu ikinci satıra geçince ipuçlu panelde iç kaydırma oluşuyordu. Yeterli alanda panel genişletildi. Gözlemsiz raporda 0 / 0 yerine çizgi gösterildi. Farklı paydalı W2 ile yedek ve iki sekme testleri eklendi.
- `bbdf931` — `docs/stage2/` altında 37 ham PNG. Son koşudaki 37 dosyanın SHA-256 değerleri önceki incelenen çıktılarla eşleşti. Bu raporun commit'i `git log -1 -- PROGRESS.md` ile bulunabilir.

### Son kontroller

Windows, Node 24.11.1, npm 11.6.2, Phaser 3.90.0, Playwright Chromium 160.0.8195.19. Üretim build, localhost:4173, tek işçi, yeniden deneme yok. Sentetik test verisi. Son kontroller 13 Aralık 2026 tarihinde `c49a02b` uygulama sürümünde ayrı ayrı çalıştırıldı.

| Komut | Sonuç |
|---|---|
| `npm.cmd run typecheck` | Strict TypeScript geçti |
| `npm.cmd run check:assets` | 8 kimlik, 5 PNG doğrulandı |
| `npm.cmd run test` | 8 dosyada 972/972 geçti |
| `npm.cmd run test:coverage` | 972/972 geçti. Domain 253/253 dal, app 197/205, ölçülen tüm dosyalar 518/532 (%97,36) |
| `npm.cmd run build` | Üretim derlemesi geçti |
| `npm.cmd run test:e2e` | 5 önceki ve 11 yeni senaryo, 16/16 geçti (24,8 sn) |
| `npm.cmd run check` | Tür, asset, 972 Vitest ve üretim derlemesi geçti |

Altı domain modülünün her biri %100 dal kapsamına ulaştı. V8 dal sayıları city 34/34, math 128/128, missions 16/16, progress 16/16, rules 48/48, types 11/11. Ölçüm yapılandırması değişmedi. Arayüz ve Phaser, Playwright ile kontrol edildi. Eski testlerde, bağımlılıklarda, manifestte, doğrulanmış assetlerde ve kayıt şemasında değişiklik yok.

### Yeniden üretme ve kabul

Proje dizininde kurulum yoksa `npm.cmd ci` çalıştır. Ardından `npm.cmd run build` ve `npm.cmd run preview` ile [yerel oyunu](http://localhost:4173) aç. Kayıt aynı tarayıcı profili ve origin'e bağlı. Geliştirme sunucusu için `npm.cmd run dev` kullanılabilir. Playwright çalıştırmadan önce 4173 portunu serbest bırak.

1. Yeni oyun → Şehre git → Su. İlk görevde üç dilimden ikisini seçip kontrol et. Bir geçerli yanlış kaydedilir. İpucu al ve tek dilime dön. Doğru cevap +100 altın ve +50 XP verir.
2. Şehre dön → Ev inşa et → başlangıç evinin sağındaki boş kare. Yenile → Devam et → Gelişim raporu. Üç boyutta da **200 altın, 50 XP, bir yeni ev (toplam iki), İlk görev ve İlk inşaat rozetleri, bir destekli ve ipuçlu tamamlanma, 0/1 bağımsız** doğrulandı.
3. Diğer testlerde W1'de farklı dilim konumları, W2'de 1/2 + 3/8 = 7/8 ve W3'te 84 litrelik 2/3 dolu depoya 28 L ekleme sınandı. 315 L örneğinde 135 L seçimi, ilgili ipucu ve görev yenilemeden sonra korundu. İki yanlışın ardından 9. görev W2, 10. görev W3 oldu.
4. Boş gönderim ve litre sınır ihlali deneme sayılmadı. Çift gönderimde tek ödül, yeni pratikte yeni kimlik, açık ve kapalı yarım görev, ödül sonrası yenileme, yedek, sekme çakışması, yeni oyun onayı ve iptali doğrulandı. Dolu kare, yol, görev noktaları, sıfır bakiye, ücretsiz görev, klavye yön tuşları, dokunma ve öğretici arkasındaki haritaya tıklama sınandı.

### Görsel inceleme

Üç boyutta başlangıç, öğretici, şehir, su, ipucu, ödül, inşaat, devam ve rapor görüntüleri incelendi. Türkçe metin, seçim işaretleri, doluluk, hücre hizası ve kontrol alanları kontrol edildi. Son görüntülerde kırpılan kontrol veya eksik grafik görülmedi. Çekimlerde belge ve modal taşması da test edildi. W2 ve W3 örnekleri farklı görevlerden alınmıştır.

| Görüntü | 1366×768 | 800×600 | 844×390 |
|---|---|---|---|
| Başlangıç | [PNG](docs/stage2/1366-start.png) | [PNG](docs/stage2/800-start.png) | [PNG](docs/stage2/844-start.png) |
| Öğretici | [PNG](docs/stage2/1366-tutorial.png) | [PNG](docs/stage2/800-tutorial.png) | [PNG](docs/stage2/844-tutorial.png) |
| Şehir | [PNG](docs/stage2/1366-city.png) | [PNG](docs/stage2/800-city.png) | [PNG](docs/stage2/844-city.png) |
| Su seçimi (W1) | [PNG](docs/stage2/1366-water.png) | [PNG](docs/stage2/800-water.png) | [PNG](docs/stage2/844-water.png) |
| İpucu | [PNG](docs/stage2/1366-hint.png) | [PNG](docs/stage2/800-hint.png) | [PNG](docs/stage2/844-hint.png) |
| Ödül | [PNG](docs/stage2/1366-reward.png) | [PNG](docs/stage2/800-reward.png) | [PNG](docs/stage2/844-reward.png) |
| Yerleştirme | [PNG](docs/stage2/1366-build.png) | [PNG](docs/stage2/800-build.png) | [PNG](docs/stage2/844-build.png) |
| İnşa edilen ev | [PNG](docs/stage2/1366-built.png) | [PNG](docs/stage2/800-built.png) | [PNG](docs/stage2/844-built.png) |
| Yeniden açılış | [PNG](docs/stage2/1366-resume.png) | [PNG](docs/stage2/800-resume.png) | [PNG](docs/stage2/844-resume.png) |
| Gelişim raporu | [PNG](docs/stage2/1366-report.png) | [PNG](docs/stage2/800-report.png) | [PNG](docs/stage2/844-report.png) |
| Su toplamı (W2) | [PNG](docs/stage2/1366-w2.png) | [PNG](docs/stage2/800-w2-hint.png) | [PNG](docs/stage2/844-w2.png) |
| Litre (W3) | [PNG](docs/stage2/1366-w3.png) | [PNG](docs/stage2/800-w3-hint.png) | [PNG](docs/stage2/844-w3-hint.png) |

Ek [350 XP şehir görüntüsü](docs/stage2/844-level3.png).

### Açık konular ve sonraki aşama

Bilinen kritik veya yüksek öncelikli Aşama 2 hatası yok. Vite büyük paket uyarısı ve terminalin renk uyarısı sürüyor. Ölçekler Chromium'da kontrol edildi. Dokunma Playwright emülasyonuyla sınandı, fiziksel telefon veya tablet provası yapılmadı. Öğrenme etkisine dair çıkarım yok. Park ve market oyunları Aşama 3 onayı bekliyor. Ayrıntılı ses ve efekt çalışmaları Aşama 4 kapsamında.

## Aşama 3 — Park, market ve ilerleme

Başlangıç `a3bdeda`. Park ve ortak görev penceresi bağlandı. Temizleme denemeyi koruyor, kayıt denetimi yalnız parkta bu duruma izin veriyor. Izgaranın satırları seçimden etkileniyordu. Eşit satır ve sütun ölçüsüyle giderildi. İlk tam kontrolde `npm.cmd run check` 973/973 ve üretim E2E 18/18 geçti.

Park commit'i `8ebe263`. Marketin ürünleri, miktar kontrolü ve üç görevi bağlandı. 800×600'de üç ürünle oluşan 13 piksel taşma kasa düzeniyle giderildi. Üçüncü ve altıncı görevlerde destek kullanılan seride son beş kuralı gereği M3 dokuzuncu görevde açıldı. Test beklentisi buna göre düzeltildi. `npm.cmd run check` 973/973, `npm.cmd run test:e2e -- phase3.spec.ts` 5/5 geçti.

### Kabul raporu · 14 Aralık 2026

Aşama 3 kabul kontrolleri geçti. Harita, üç görev noktası, üç tek hücreli yapı, üç seviye ve dört rozet aynı GameState üzerinden çalışıyor. Yeni paket eklenmedi. Phaser 3.90.0, Node 24.11.1 ve npm 11.6.2 korundu. Git karşılaştırması paketler, lockfile, Kenney dosyaları, manifest, matematik motoru, görev üretimi, uzman sistemi, ödül hesaplaması ve test yapılandırmalarında değişiklik göstermedi.

#### Uygulama ve Git

| Commit | Dosyalar ve iş |
|---|---|
| `8ebe263` | `src/ui/park.ts`, `src/ui/missionPanel.ts`, `src/main.ts`, `src/style.css`, `src/app/store.ts`, `src/app/save.ts`, `tests/integration/save.test.ts` ve E2E dosyaları. Ortak görev penceresi, iki köşeli park seçimi, temizleme, konu değişimi ve kayıt |
| `b7c7fad` | `src/ui/market.ts`, ortak görev penceresi, şehir, stil ve E2E. Özgün SVG ürünler, fiyatlar, sepet, para üstü, indirim ve basılı tutma |
| `012801b` | `index.html`, `src/main.ts`, `src/game/CityScene.ts`, `src/domain/city.ts`, `src/ui/report.ts`, stil ve E2E. Üç yapı, XP kilitleri, konu bazlı rapor ve öneri |
| `a674347` | Şehir paneli ve domain aynı XP eşiklerini kullanıyor. G3, dokunma, 450 TL ve yanlış ürün miktarı regresyonları. Eski raporun kullanılmayan stilleri kaldırıldı |
| `a094d57` | `docs/stage3/` içinde 36 orijinal PNG. Üretim testi çıktılarıyla SHA-256 karşılaştırması 36/36 eşleşti |

E2E dosyaları `tests/e2e/city.spec.ts` ve `tests/e2e/phase3.spec.ts`. Önceki 16 senaryo korundu. Bir senaryonun Aşama 2'ye özgü pasif “Yakında” beklentisi iki etkin görev düğmesi ve doğru adlarıyla değiştirildi. Aynı noktalara inşaatın reddedilmesi kontrolü sürdü. 10 yeni Playwright senaryosu ve bir yeni Vitest kayıt testi eklendi. Rapor commit'i `git log -1 -- PROGRESS.md` ile bulunabilir.

#### Doğrulanan oyun akışları

- Su, park ve marketin dokuz şablonunda doğru ve yanlış gönderimler, boş veya geçersiz giriş ayrımı ve destek davranışı üretim arayüzünden sınandı. Seçim, ipucu, doğruluk, ödül ve rapor mevcut store ve domain kararlarına bağlı. Park temizlenince seçim boş kalabiliyor. Kayıt sürümü 1 olarak korundu.
- G1'de 1×2 ve 2×1 kabul edildi. G2'de 20 birim çit için 4×6 kabul edildi. G3'te alan 20 ve çevre 18 için 3×6 reddedildi, 4×5 kabul edildi. Tek kare, boş seçim, hatalı hücre dizileri, temizleme sonrası yenileme, ters köşeler, klavye ve dokunma sınandı. Önceki 441 dikdörtgen, 33.075 karşılaştırma ve 900 sabit seed kontrolü yeniden geçti.
- M1'de 4 × 28 + 2 × 11 + 3 × 27 = 215 TL. 214 TL ile hata, doğru tutarla başarı, başka bir sepette tutar doğru olsa da hatalı adetle ret doğrulandı. M2'de 50 − 2 × 11 = 28 TL. M3'te 20 TL'ye %50 indirimle 10 TL. Tutarlar tamsayı kuruş, kontrol adımı 1 TL. Fare, klavye ve Chromium dokunma olaylarında tekrar, bırakma, sınır, iptal ve odak değişimi sınandı. 450 TL sınırında tekrar durdu.
- Konu değiştirmeyi iptal edince görev 6, seçimi ve iki denemesi korundu. Onayla bırakılan görev ödül ve rapora eklenmedi. Market ve su arasında geçiş ve yenilemeden sonra park desteği görev 9'da G1 olarak bir kez tüketildi. Yarım göreve dönüşte aynı kimlik korundu, sonraki yeni park görevinde G2 geldi.
- Köyde üç görev de açıldı. Park inşaatı 150 XP, market inşaatı 350 XP'de açıldı. Yedi görev ve üç inşaat sonunda 200 + 700 − 100 − 150 − 250 = 400 altın, 350 XP ve 4/4 rozet görüldü. Yenileme sonrasında sekizinci görevin çift gönderimiyle bakiye 500 altın, XP 400 ve rozet sayısı 4 oldu.
- Raporda su 1/1, park 4/5, market 1/1 bağımsız başarı gözlendi. Parkta bir destekli ve ipuçlu görev vardı. Beş gözleme ulaşan park önerildi. Sonuçlar oyun içi gözlem olup öğrenme düzeyi teşhisi içermez.
- Dolu harita sınaması 84 su görevi tamamlanmış, 85 yeni evli, 100 altınlı sentetik bir önceki kayıtla başladı. Son kareye arayüzden ev yerleştirildi. Boş kare ve altın kalmadığında park görevi tamamlandı, 4.250 XP ve 100 altın görüldü. Sonra market açıldı. Üretime test erişimi eklenmedi.

#### Final komutları

| Komut | Gerçek sonuç |
|---|---|
| `npm.cmd run typecheck` | Strict TypeScript geçti |
| `npm.cmd run check:assets` | 8 kimlik ve 5 PNG doğrulandı |
| `npm.cmd run test` | 8 dosyada 973/973 |
| `npm.cmd run test:coverage` | 973/973. Domain 253/253 dal (%100), app 201/209 (%96,17), ölçülen tüm dosyalar 522/536 (%97,38) |
| `npm.cmd run build` | Üretim derlemesi geçti |
| `npm.cmd run test:e2e` | Chromium, localhost:4173, 26/26, 57,9 saniye. Tek işçi, sıfır tekrar, sıfır atlama |
| `npm.cmd run check` | Tür, asset, 973 test ve build geçti |

V8 dal sayaçları city 34/34, math 128/128, missions 16/16, progress 16/16, rules 48/48, types 11/11, save 105/106, store 96/103 ve asset kontrolü 68/74. UI ve Phaser davranışları Playwright ile sınandı.

#### Gerçek görüntüler

Üretim derlemesinden alınan görüntüler üç çözünürlükte yan yana incelendi. Seçim işaretleri, kare oranları, tek hücreli yapılar, fiyatlar, kilitler, ipuçları ve rapor kontrol edildi. Son örneklerde eksik grafik veya kesilen kontrol görülmedi. Testler ayrıca sayfa ve modal taşmasını, görsellerin yüklenmesini ve park hücrelerinin kare olmasını ölçüyor.

| Ekran | 1366×768 | 800×600 | 844×390 |
|---|---|---|---|
| Köy · 0 XP | [PNG](docs/stage3/1366-village.png) | [PNG](docs/stage3/800-village.png) | [PNG](docs/stage3/844-village.png) |
| Kasaba · 150 XP | [PNG](docs/stage3/1366-town.png) | [PNG](docs/stage3/800-town.png) | [PNG](docs/stage3/844-town.png) |
| Küçük şehir · 350 XP | [PNG](docs/stage3/1366-city.png) | [PNG](docs/stage3/800-city.png) | [PNG](docs/stage3/844-city.png) |
| Üç konu ve dört rozet | [PNG](docs/stage3/1366-report.png) | [PNG](docs/stage3/800-report.png) | [PNG](docs/stage3/844-report.png) |
| G1 · Alan | [PNG](docs/stage3/1366-G1-hint.png) | [PNG](docs/stage3/800-G1-hint.png) | [PNG](docs/stage3/844-G1-hint.png) |
| G2 · Çevre | [PNG](docs/stage3/1366-G2-hint.png) | [PNG](docs/stage3/800-G2-hint.png) | [PNG](docs/stage3/844-G2-hint.png) |
| G3 · Yalnız çevre uyuyor | [PNG](docs/stage3/1366-G3-hint.png) | [PNG](docs/stage3/800-G3-hint.png) | [PNG](docs/stage3/844-G3-hint.png) |
| G3 · İki koşul da sağlanıyor | [PNG](docs/stage3/1366-G3.png) | [PNG](docs/stage3/800-G3.png) | [PNG](docs/stage3/844-G3.png) |
| M1 · Üç ürünlü sepet | [PNG](docs/stage3/1366-M1.png) | [PNG](docs/stage3/800-M1.png) | [PNG](docs/stage3/844-M1.png) |
| M1 · Hatalı tutar | [PNG](docs/stage3/1366-M1-hint.png) | [PNG](docs/stage3/800-M1-hint.png) | [PNG](docs/stage3/844-M1-hint.png) |
| M2 · Para üstü | [PNG](docs/stage3/1366-M2-hint.png) | [PNG](docs/stage3/800-M2-hint.png) | [PNG](docs/stage3/844-M2-hint.png) |
| M3 · İndirim | [PNG](docs/stage3/1366-M3-hint.png) | [PNG](docs/stage3/800-M3-hint.png) | [PNG](docs/stage3/844-M3-hint.png) |

#### Çalıştırma ve kalan işler

Kurulum gerekiyorsa `npm.cmd ci`. Proje dizininde `npm.cmd run build` ve `npm.cmd run preview` çalıştırıp [yerel oyunu](http://localhost:4173) aç. E2E için önce 4173 portunu boşalt.

Aşama 3 için bilinen kritik veya yüksek öncelikli hata yok. Vite büyük JS parçası uyarısı (1.235,91 kB, gzip 335,13 kB) ve terminal renk uyarısı sürüyor. Dokunma Chromium emülasyonunda doğrulandı. Fiziksel cihaz ve ses provası yapılmadı. Aşama 4 için yeni onay gerekiyor.

## Aşama 4 — Görsel kalite ve erişim

Başlangıç `89c600a`. Üretim kontrolünde 26/26 Playwright geçti. [Geliştirme öncesi inceleme](docs/stage4/REVIEW.md) `d2611c5` ile kaydedildi. Yardım ve harita odağı, ses ayarları ve yeni şehir başlatırken tercihlerin korunması için regresyonlar eklendi. İlk ara kontrolde 974 Vitest ve ses/odak için 5 Playwright testi geçti. Kısa tıklama sesinin diğer efektleri kesmesi önlendi. Chromium'da her efekt için oynatma başlangıcı, ilerlemesi ve bitişi doğrulandı.

### Uygulama ve kanıtlar

- `4f79024` ile ses ve odak yönetimi eklendi. İlk güvenilir düğme etkileşiminden önce ses öğesi oluşturulmuyor. Kenney Interface Sounds arşivindeki `click_001.ogg`, `confirmation_002.ogg`, `drop_002.ogg` mevcut manifestten yükleniyor. Kısa tıklamalar sınırlandı. Aynı anda tek klip oynuyor. Hata durumunda uyarı verilip ses kapanıyor. Sessizlik ve ses düzeyi mevcut kayıt ve yedekle korunuyor.
- `6712864` ile açılış manzarası, şehir paneli, XP çubuğu, yapı ve kilit simgeleri, rozetler ve dört efekt eklendi. İnşaat 200 ms, altın ve XP sayımı 400 ms, seviye kutlaması 600 ms sürüyor. Görev simgeleri üç saniyede bir en fazla dört piksel yükseliyor. Hareket azaltma tercihinde efektler kapanıyor. Kayıt ve ödül görsel efektlerden önce tamamlanıyor. Efektler için Phaser tween veya bekleme zamanlayıcısı eklenmedi.
- `277a1f3` ile su dilimleri, park çiti, ölçüler, kasa, ürün kartları, ipucu ve yanlış mesajları düzenlendi. Öğretici ve başarı ekranı aynı görsel dili kullanıyor. 800×600 üzerinde ipucuyla birlikte W2 ve M1 pencereleri taşıyordu. M1'de 20 piksel taşma ölçüldü. Boşluk ve ikincil metin düzenlemesinden sonra önceki kontroller ve boş sepet ile W2 için yeni regresyonlar geçti. Ara koşu 30/32, düzeltme ve ek senaryo sonrasında 33/33 geçti.
- `88b47d4` ile tarayıcıdaki oynatma olayları, sekme görünürlüğü ve marketin basılı tutma zamanlayıcıları doğrudan izlendi. Yirmi görev ve menü döngüsünden sonra tek canvas, üç ses öğesi ve üç görev animasyonu kaldı. İzlenen dinleyiciler ve aralık zamanlayıcıları artmadı. Market tekrar zamanlayıcısı kalmadı. Yenileme sırasında yarıda kesilen inşaat ve ödül kayıtları doğru, hızlı tıklamada tek işlem var. Klavye odağı, modal arkası, kapatma, hareket azaltma ve dokunma kontrolleri geçti.
- [Görsel denetim ve galeri](docs/stage4/REVIEW.md) `0bb3e65` ile kaydedildi. Aşama 3 ile 16 ekran karşılaştırıldı. 97 yeni PNG'nin 32'si 1366×768, 33'ü 800×600 ve 32'si 844×390. Galerideki 129 görsel bağlantısı doğrulandı. Dokuz şablon, üç şehir seviyesi, boş ve dolu raporlar, dört rozet ve ses ayarları dahil.

### 14 Aralık 2026 · Son doğrulama

Windows 11, ASUS ROG Strix G614JU, 1920×1200 ekran, Node 24.11.1 ve npm 11.6.2. Playwright Chromium üretim sürümünde tek işçi, sıfır otomatik tekrar. Aşağıdaki komutlar PowerShell'de sırayla çalıştırıldı.

| Komut | Sonuç |
|---|---|
| `npm.cmd run typecheck` | Geçti. Strict TypeScript hatası yok. |
| `npm.cmd run check:assets` | Geçti. 8 kimlik, 5 PNG ve mevcut üç OGG. |
| `npm.cmd run test` | 8 dosya, 974/974. Önceki 973 korunup yeni şehirde ses ayarı ve yedek kontrolü eklendi. |
| `npm.cmd run test:coverage` | 974/974. Ölçülen dosyalarda ifadeler %95,99, dallar %97,39, fonksiyonlar %97,56 ve satırlar %96,23. |
| `npm.cmd run build` | Geçti. JS 1.242,00 kB, gzip 337,59 kB. |
| `npm.cmd run test:e2e` | 38/38, yaklaşık 1,3 dakika. Önceki 26 senaryo değişmedi. 12 yeni senaryo var. |
| `npm.cmd run check` | Tip, varlık, 974 test ve üretim derlemesi birlikte geçti. |

Kritik domain dalları 253/253 (%100). `city.ts` 34/34, `math.ts` 128/128, `missions.ts` 16/16, `progress.ts` 16/16, `rules.ts` 48/48 ve `types.ts` 11/11. Uygulama tarafında `store.ts` 98/105 ve `save.ts` 105/106. V8 kapsamı mevcut yapılandırmada domain, app ve varlık denetleyicisini ölçüyor. UI, Phaser ve ses davranışı tarayıcı testlerinde sınandı.

### Windows provası ve sınırlar

`npm.cmd run test:e2e -- presentation.spec.ts --headed` ilk denemede 11/12 geçti. İlk tıklama sesi için konsola aktarılan olay beş saniye içinde gözlenmedi. Ayrı ön plan tanılamasında oynatma 0,100023 saniyelik klibin sonuna ulaştı. İlk gecikmenin kesin nedeni doğrulanamadı. Test artık sekmeyi öne getirip görünürlüğünü kontrol ediyor ve olayları tarayıcı içinde topluyor. Süre sınırı korunarak görünür pencerede 12/12 geçti. Aynı ses senaryosu `--headed -g "ses ilk jestten" --repeat-each=3 --output=.work/audio-followup` ile üç ek koşuda 3/3 geçti. Üç klipte de playing, ilerleyen played süresi ve ended kontrol edildi. Eksik ve bozuk sesle inşaat, görev ve devam etme geçti.

Windows'taki görünür pencere provası Playwright ile yapıldı. Hoparlör çıkışını kulakla değerlendirmedim. Dokunma Chromium emülasyonunda sınandı. Fiziksel telefon veya tablet kullanılmadı. Bilinen kritik oyun hatası yok. Vite büyük JS parçası ile terminal NO_COLOR/FORCE_COLOR uyarıları sürüyor. Paketler, kilit dosyası, domain, varlıklar, test eşikleri ve saklama biçimi aynı kaldı.

### Değişen dosyalar ve çalıştırma

- Arayüz ve sahneler · `index.html`, `src/main.ts`, `src/style.css`, `src/game/BootScene.ts`, `src/game/CityScene.ts`, `src/game/audio.ts`, `src/ui/art.ts`, `src/ui/market.ts`, `src/ui/missionPanel.ts`, `src/ui/park.ts`, `src/ui/report.ts`.
- Ses tercihini yeni şehre aktarma · `src/app/store.ts`.
- Testler · `tests/integration/save.test.ts`, `tests/e2e/presentation.spec.ts`.
- Belgeler · `PROGRESS.md`, `docs/stage4/REVIEW.md`, `docs/stage4/before/` ve `docs/stage4/after/`.

Bağımlılıklar eksikse proje kökünde `npm.cmd ci` çalıştır. Ardından `npm.cmd run build` ve `npm.cmd run preview` ile [yerel oyunu](http://localhost:4173) aç. E2E öncesinde önizlemeyi Ctrl+C ile kapat.

Aşama 4 teknik kabul kontrolleri tamamlandı. Kullanıcı Aşama 4 sonuçlarını onayladı.

## Aşama 5 — Nihai denetim ve teslim

Başlangıç `0790cb4`. Uygulama, domain, Phaser ve HTML etkileşimleri, kayıt ve test kodu, bağımlılık kilidi, Kenney dosyaları ve lisanslar incelendi.

- `e3135ff` · Seçimden hemen önce ileri kayıt sürümü belirdiğinde veri korunuyor ancak uyarı aynı dialog içinde açılınca eski görev artık bulunmayan deneme alanına yazıyordu. Dört yeni tarayıcı kontrolünden biri bunu yeniden üretti. Engellenmiş geçişte çizim durduruldu. 974 Vitest ve 15 ilgili E2E geçti.
- `63ec61d` · Yanlış ve geçersiz girdiler, sentetik performans profilleri, görünürlük değişimi ve bağımsız kullanıcı arayüzü provası eklendi. 978 Vitest ve 17 ilgili E2E geçti. Kısa çevrim dışı provada 21 görevden sonra Chromium kapatıldı. Aynı profilde 22. görev tamamlandı. Dış istek ve tarayıcı hatası yoktu.
- İlk temiz final koşusunda başka provalar açıkken seviye kutlaması testinde 30 saniye sınırı aşıldı. 42/43 geçti. Aynı test tek başına 2,0 saniyede geçti. Sonuçlar ve kabul durumu [nihai raporda](docs/FINAL_TEST_REPORT.md) izlenir.

- `00a2547` · Kurulum ve çevrim dışı kullanım, mimari, lisans eşleştirmesi, bilinen sınırlar ve 270 saniyede sınanan sunum akışı belgelendi.
- Son yalıtılmış Windows kopyasında `npm ci`, `npm run typecheck`, `npm run check:assets`, `npm run test`, `npm run test:coverage`, `npm run build`, `npm run test:e2e` ve `npm run check` geçti. 978/978 Vitest ve 43/43 Playwright. İlk koşuda süreyi aşan test son seride 2,8 saniyede geçti. Tekrar ve atlama yok. Ölçülen dallar 524/538, domain dosyalarının her biri %100.
- Düzeltme öncesi ve sonrası ayrı 20 dakikalık gerçek zamanlı prova yapıldı. İkisinde de 61 görev ve tarayıcıyı açınca bir görev daha tamamlandı. Son durum 5.900 altın, 3.100 XP, dört rozet. Tarayıcıda dış bağlantı engelliyken harici istek ve beklenmeyen hata yoktu. Üç çözünürlükte 97 ekran karşılaştırıldı.
- Açık kritik ve yüksek öncelikli hata yok. İlk koşu zaman aşımının nedeni kanıtlanmadı. Önceki görünür tarayıcı ses zaman aşımı üç provada tekrar etmedi. Fiziksel ağ kesintisi, hoparlörden dinleme, fiziksel mobil donanım ve Linux sınanmadı. Vite boyut uyarısı sürüyor.

### Değişen dosyalar ve teslim

- Kod ve testler · `src/ui/missionPanel.ts`, `tests/e2e/recovery.spec.ts`, `tests/integration/audit.test.ts`, `tests/rehearsal.ts`.
- Belgeler ve paket · `.gitignore`, `PLAN.md`, `IMPLEMENTATION_PLAN.md`, `PROGRESS.md`, [README.md](README.md), [mimari](docs/ARCHITECTURE.md), [varlıklar](docs/ASSETS.md), [demo](docs/DEMO_GUIDE.md), [sınırlar](docs/KNOWN_LIMITATIONS.md), [nihai test raporu](docs/FINAL_TEST_REPORT.md).
- Yerel teslim yolu `delivery/MathCity-v2.0.0.zip`. Kaynak ve belgelere temiz üretim çıktısı eklenir. Doğrulama sonrası yerel etiket `v2.0.0` son rapor commit'ini gösterir. Harici yayınlama veya yeni bir geliştirme aşaması yok.

## 15 Aralık 2026 · v2.0.1 interaktif öğretici

Kullanıcı onaylı kapsam şehirde ve dokuz görev türünde kontrol yardımıdır. [Kayıt davranışı ve 90 gerçek ekran görüntüsü](docs/v2.0.1/REVIEW.md) birlikte belgelenmiştir.

### Değişiklikler

- `0c22282` · `src/app/store.ts`, `src/app/save.ts`, `tests/integration/guides.test.ts`. Şehir ve görev türleri için biten veya geçilen anlatımları mevcut kayıtta tutuyor. Eski ana kaydı ve yedeği doğrulayarak açıyor. İlk dört yeni testin üçü uygulama öncesi başarısızdı. Uygulama sonrasında 982 Vitest ve beş kurtarma senaryosu geçti.
- `840024b` · `src/ui/guide.ts`, `src/ui/missionPanel.ts`, `src/ui/park.ts`, `src/main.ts`, `index.html`, `src/style.css` ve `tests/e2e/guides.spec.ts`. Tek cümlelik giriş, seçimle değişen metin, sarı ok, çerçeve, geçme ve tekrar yardım. Sayfa yenilemesi ve konu değişimi, dokunma emülasyonu, klavye ve hareket azaltma sınandı. `package.json` ve `package-lock.json` içinde yalnız proje sürümü değişti. Matematik, uzman sistemi, görev üretimi, ekonomi ve eski testler değişmedi.
- `a416ac9` · `README.md`, `PLAN.md`, `docs/ARCHITECTURE.md` ve `docs/v2.0.1/`. Kontrol öğreticisinin davranışı ve görsel kanıtlar. Bu raporun commit'i `git log -1 -- PROGRESS.md` ile bulunur.

### Hata takibi

- İlk seçimde su deposunun konumu eski açıklamanın yeniden görünmesi nedeniyle değişiyordu. Yardım açıkken tekrarlanan metin kaldırıldı. Seçimden sonra etkinlik yüksekliği denetleniyor.
- İlk tam tarayıcı serisi 47/49 geçti. Marketin yardım, geçersiz giriş ve ipucu satırları birlikteyken 1366×768'de 15, 800×600'de 10 piksel dikey taşma ölçüldü. Ek incelemede yola inşaat uyarısı 844×390'da 15 piksel taşma üretti. Kasa düzeni ve uyarı boşlukları düzeltildi. Her iki durum için üç boyutta regresyon denetimi eklendi. Hedefli seri 8/8 geçti.
- Diğer ilk başarısızlık 844×390 şehir senaryosunun beş saniyelik açılış beklemesiydi. Ayrı koşuda açılış geçti ancak rapor karelerinden birinde görseller henüz hazır değildi. Dört yenilemenin birinde PNG öğelerinde `complete=false` gözlendi. Aynı öğeler sonrasında çözümlendi. İlk açılış gecikmesinin nedeni kesinleşmedi. Test süreleri ve beklentileri korundu. Senaryo hedefli koşuda 1,8 saniyede, temiz tam seride 3,2 saniyede geçti.
- Test geliştirilirken görev deposunu doğrudan içe aktarmak Playwright tarafında JSON modülü hatası üretti. İleri düzey başlangıçları için sentetik kayıt kullanıldı. Türkçe İ ve Ç içeren beklentiler görünen yazımla birebir eşleştirildi. Gerçek arayüz provası tüm düzeylere normal oyunla da ulaştı.

### Temiz doğrulama

Windows ve Chromium, Node 24.11.1, npm 11.6.2. `840024b` commit'inin bağımsız yerel kopyasında `npm ci` 57 paket kurdu. `npm run typecheck`, `npm run check:assets` (8 kimlik, 5 PNG), `npm run test`, `npm run test:coverage`, `npm run build`, `npm run check` ve `npm run test:e2e` geçti. Açık olan 4173 sunucusu korundu. Vite aynı proje için ikinci sunucuyu engellediğinden yerel test yapılandırması üretim önizlemesini 4197 üzerinden açtı. Tek işçi ve sıfır otomatik tekrar korundu.

| Ölçüm | Sonuç |
|---|---|
| Vitest | 982/982, 10 dosya, önceki 978 + 4 yeni |
| Playwright | 49/49, 6,7 dakika, önceki 43 + 6 yeni |
| V8 dallar | 557/574 (%97,03), altı domain dosyasının her biri %100 |
| Diğer V8 ölçümleri | İfade %95,76, fonksiyon %97,64, satır %96,38 |
| Görsel | 27 durumda üç çözünürlükte hedef, metin ve ok sınırları ölçüldü. 81 yönlendirme karesi ve 9 karşılama, ödül ve bitiş karesi incelendi. |
| Eski sürüm | ZIP ile 13 üretim dosyası eşleşen v2.0.0 sürümünde önce su görevi çözüldü, ev kuruldu, G1'de ilk köşe seçilip ipucu alındı. Aynı profilde ve adreste v2.0.1'e geçildi. Yeni öğretici alanı hariç kayıt birebir eşleşti. Görev #2, seçilen hücre 8, ipucu, 200 altın ve 50 XP korundu. |
| Kısa çevrim dışı prova | 4173 kullanımda olduğundan geçici kopyada 4188 kullanıldı. Tarayıcı kapatılıp açıldıktan sonra toplam 22 görev, 9 şablon, üç ses, 31 yerel istek, dış istek ve beklenmeyen hata yok. |
| Uzun prova | `node tests/rehearsal.ts --endurance` ile localhost 4186 üzerinde 1.201 saniye, 61 görev, 5.800 altın ve 3.050 XP. Chromium aynı profille tekrar açıldı. 62. görev sonunda 5.900 altın, 3.100 XP ve dört rozet doğrulandı. 31 yerel istek, dokuz şablon, üç ses. Beklenmeyen hata ve dış istek yok. |

**Açık gözlemler.** İlk açılışın ve uzun prova sonunda tarayıcının kapanıp açılmasının gecikme nedeni kanıtlanmadı. İkinci işlem birkaç dakika sürdü ve kendiliğinden başarıyla sonuçlandı. Vite paket boyutu uyarısı sürüyor. Çevrim dışı denemede dış istekler tarayıcıda engellendi. Fiziksel cihaz ve öğrenci denemesi yapılmadı.

**Korunan sürüm.** Yerel `v2.0.0` etiketi `3dc478e` üzerinde. Mevcut ZIP'in SHA-256 değeri değişmedi. Yeni etiket, teslim paketi veya yayın oluşturulmadı. Onay bekleyen başka bir geliştirme aşaması başlatılmadı.

## 15 Aralık 2026 · v2.0.2

**Kapsam.** Açılış, tek yerel arka plan müziği ve mevcut kontrol öğreticisi. Domain kuralları, üç efekt, kayıt şeması numarası, bağımlılıklar ve oyun kapsamı korundu. Başka bir aşama başlatılmadı.

**Denetim.** [Öncesi, sonrası, 70 kare ve doğrulama sınırları](docs/v2.0.2/REVIEW.md). Geliştirmede CSS'nin giriş modülüne bağlı olması düz HTML'e, üretimde menünün çizimden önce açık olması eksik panele yol açtı. İlk çizim ve hata durumu artık görünürlüğü belirliyor. CSS hatasından sonra Phaser'ın menüyü açması da düzeltildi. Görsel hata testinde ilk istekten sonraki Phaser tekrarları da engellendi.

**Öğretici.** Önceki sürümde tamamen kaybolmayı üç hedef boyutta yeniden üretemedik. Eski yan panel oku dar ekranda kısmen kadraj dışında kaldı. Yeni akış şehir hazır olduktan sonra başlıyor. Ok depo hücresine bağlı, yerleştirme okunun CSS kuralı yalnızca haritanın kendi okuna uygulanıyor. Ödül, boş hücreler ve park ölçüleri belirginleştirildi. Oyun içi yardım matematiksel ipuçlarından ayrı kaldı.

**Ses.** [Bobjt, peacefull ville](docs/ASSETS.md). Menüde izinle veya ilk etkileşimle başlar. Tek oynatıcı, görevde yarı düzey, genel sessizlik, ayrı müzik ve efekt ayarı. Eski kayıtlarda müzik %20. Tarayıcı zamanı, ses düzeyleri ve döngü gözlendi. Fiziksel ses, ağ kesintisi ve mobil donanım sınanmadı.

**Regresyonlar.** İlk tam koşuda 56/58 geçti. Otomasyonun etkinlik bayrağı engellenmiş oynatmayı güvenilir biçimde temsil etmedi. Test artık güvenilen işaretçi olayına kadar reddediyor. Market ipucu karesinde sekiz resmin genişliği sıfır ölçüldü. Görüntü almadan önce decode bekleniyor, bozuk dosya testi düşürür. Her iki hedefli senaryo düzeltmeden sonra geçti.

**Dosyalar.** index.html, src/game/BootScene.ts ve audio.ts, src/main.ts, src/style.css, src/ui altında guide, park ve missionPanel, src/app altında save ve store, src/data/assets.json, public/assets/ville.ogg, scripts/check-assets.mjs, paket sürüm dosyaları, .gitignore, tests/integration/guides.test.ts, tests/rehearsal.ts, tests/e2e altında city, guides, phase3, presentation, recovery ve experience, PLAN.md, README.md, docs altında ASSETS, DEMO_GUIDE, KNOWN_LIMITATIONS ve v2.0.2, PROGRESS.md.

**Son koşu.** npm run typecheck, check:assets, test, test:coverage, build, test:e2e ve check başarılı. 10 Vitest dosyasında 983/983 (982 + 1), üretim Chromium'da 58/58 (49 + 9, 2,1 dakika). Ayrıca görünür pencerede 15/15 öğretici ve deneyim senaryosu geçti. V8 dal kapsamı %96,95 (574/592), altı domain dosyasında %100 (253/253), ifade %95,61, fonksiyon %97,64, satır %96,17. Paket boyutu uyarısı sürüyor. Bilinen kritik açık hata yok. Önceki tam görünmezlik bildiriminin cihaz özelindeki nedeni belirsiz.

**Git.** `34442e7` ses ve kayıt, `2fbd2d4` açılış, öğretici ve testler, `8367aeb` görsel kanıtlar ve belgeler. Yerel v2.0.2 etiketi bu sonuç kaydını da içerir. Teslim yolu `delivery/MathCity-v2.0.2.zip`. Harici yayın yapılmadı. Sonraki adım kullanıcı incelemesi.
