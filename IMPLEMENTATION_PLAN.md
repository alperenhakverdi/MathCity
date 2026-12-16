# MathCity v2.1.0 — Uygulama planı

16 Aralık 2026. [Şehir kuralları](PLAN.md) bu sürüm için geçerlidir. Süreç aşağıdaki sırayla yürütülür.

1. Temiz Git durumunu, v2.0.x kayıtlarını ve önceki testleri doğrula.
2. Nüfus, kapasite, hedef ve önerileri saf fonksiyonlarla hesapla. Şehir seviyesini matematik zorluğundan ayrı tut.
3. Yapı kaldırma ve tam iadeyi tek işlemde uygula. Şema 2 ile seviye ve ilk zafer sayılarını koru.
4. Hedefleri, öğreticiyi, inşaat katkılarını ve kutlamaları mevcut üç ekrana bağla. Serbest oyunu aynı haritada sürdür.
5. Sınır kayıtlarını bağımsız test et. Gerçek arayüzle 15 görevde zaferi, üç çözünürlüğü ve en az 20 dakikalık çevrim dışı provayı doğrula. Kontroller geçerse yerel paket oluştur.

## v2.0 geliştirme geçmişi

Aşağıdaki altı aşama önceki sürümün tarihsel kabul koşullarını açıklar.

13 Aralık 2026. PLAN.md ürün ve matematik sözleşmesini, AGENTS.md çalışma kurallarını, PROGRESS.md gerçekleşen işleri ve kanıtları tutar. Bu plan onaylı altı aşamanın sırasını ve geçiş koşullarını tanımlar. Her sonraki aşama için kullanıcı onayı gerekir.

## Teknik kararlar

Hedef Türkçe, 5–6. sınıf öncelikli, tek oyunculu ve yerel bir tarayıcı oyunudur. Öncelik sırası matematik doğruluğu, kararlılık, geliştirme kolaylığı, sade mimari, oynanabilirlik, görsel tutarlılık ve sürdürülebilir testlerdir. 10×10 harita, 3 yapı, 3 mini oyun, 9 şablon, 3 seviye, 4 rozet, altın ve XP ile başlangıç, şehir, gelişim ekranları korunur. Görevler şehirde modal açılır. Ek mekanik, sunucu, hesap, telemetri, model eğitimi ve harici çalışma zamanı kaynağı yok.

- Phaser 3.90.0, strict TypeScript, Vite, HTML/CSS, LocalStorage, Vitest, Playwright Chromium ve Git/npm kullanılır. Uyumlu Node 24.11.1 ve npm 11.6.2 korunur. Doğrudan sürümler package.json içinde kesin, geçişli sürümler lockfile içinde kayıtlıdır. Yalnız onaylı @types/node ve @vitest/coverage-v8 yardımcı geliştirme paketleri kullanılır.
- src/domain altında math, missions, rules, city, progress ve types saf kalır. src/app içindeki store tek GameState ve doğrulanan GameAction üzerinden dispatch yönetir. save sürümlü kaydı yönetir. Phaser, DOM ve Storage domain içine girmez.
- src/game içinde BootScene yükler, CityScene çizer ve audio yerel sesleri yönetir. Dört görsel efekt src/style.css içindedir. Menü ve ayarlar src/main.ts içinde, görev ve rapor arayüzleri src/ui altında state okur ve komut yollar. Render tekrarlanabilir olur. Sahne kapanırken kalıcı olmayan dinleyiciler ve efektler temizlenir. src/data içindeki rules ve assets JSON verisi olarak tutulur.
- Görev noktası → etkileşim → kontrol ve ipucu → tamamlama → ödül → isteğe bağlı inşa → yeni görev. Yol, görevler ve başlangıç evi sonrası 86 boş hücre kalır. Başlangıç 200 altın ve 0 XP. İlk benzersiz tamamlama 100 altın ve 50 XP getirir. 150 ve 350 XP eşikleri 3. ve 7. görevde geçilir. Bina maliyetleri 100, 150 ve 250 altın. Sıfır bakiye ve dolu harita görevleri engellemez.
- Kritik riskler yanlış cevap değerlendirmesi, yinelenen ödül, kayıt kaybı ve kaynaksız görseldir. Bağımsız matematik beklentileri, atomik state geçişi, doğrulanmış yedek ve manifest kontrolü zorunludur. Erişilemeyen görev, çökme ve yanlış eğitsel çıkarım da kabulü engeller.

## Aşama 0 — Ortam, kaynaklar ve açılış

Ön koşul plan onayıdır. Git başlangıç kaydı, npm kilidi, .nvmrc, engines, TypeScript ve test yapılandırmaları hazırlanır. Paket gereksinimleri, tipler, yerel Chromium sürümü, temiz kurulum ve Phaser açılışı fiilen doğrulanır. Gereksiz sistem güncellemesi yapılmaz.

Kenney Tiny City, gerektiğinde Tiny Town ve Interface Sounds orijinal arşivlerinden alınır. Özgün lisans, kaynak adresi, arşiv özeti, kullanılan dosya adları, orijinal ve çıktı SHA-256 değerleri korunur. Büyütülmüş kontakt sayfasında seçim yapılır. Birleştirilen parçalar önceden tek 32×32 PNG olur. Hazır olmayan dosya adı veya indeks yazılmaz.

scripts/check-assets.mjs gerçek dosya, yol güvenliği ve harf büyüklüğü, tekil kimlik, kaynak, lisans, SHA-256, PNG çözümü ve boyutları doğrular. Zemin ve yol eksikse build durur. Yalnız ev, park ve market için manifestte açıkça belirtilmiş etiketli şekil kullanılabilir. Opsiyonel ses hatası uyarılır ve oynanış sürebilir. Üç seçili OGG tarayıcıda denetlenir. Açılış önizlemesi oynanabilir şehir içermez.

**Kabul** Temiz kurulum, tip kontrolü, olumsuz manifest testleri, üretim build ve gerçek Chromium açılışı geçer. Kontakt sayfaları ile gerçek ekran görüntüleri incelenir. Kritik eksik olmadan dosyalar ve lisanslar Git'e alınır.

## Aşama 1 — Matematik ve saf oyun mantığı

Aşama 0 kabulü ve ayrı onay gerekir. İlk iş W1–W3, G1–G3 ve M1–M3 için güncel resmî MEB 5–6. sınıf programından sınıf, kazanım, kaynak ve uyuşmayan noktaları belgelemektir. Uyuşmazlıkta içeriği değiştirmeden kullanıcıya bildir. Bu eşleştirmeden önce şablon kodu yazılmaz.

1. **Matematik** PLAN.md bölüm 4 esas alınır. invalid deneme, ipucu ya da performansı etkilemez. wrong geçerli denemeyi ve ipucu mekanizmasını günceller. correct hata analizine girmez. Tamsayı kuruş, güvenli çapraz çarpım, EKOK, kapasite, taşma ve sıfır payda sınanır. W3 için 400 L, 3/8 → 250 L. 800 L örneği yalnız genel hesap testidir.
2. **Görevler** Aynı seed ve şablon aynı parametreyi verir. Her yeni görevde monoton kimlik ayrılır. Tek aktif görev kapatılınca kimlik, parametreler, geçerli görsel seçimler, deneme sayısı ve ipucu korunur. Onaylı konu değişiminde eski görev raporsuz ve ödülsüz bırakılır. Tamamlanmış soruya özel tekrar ekranı yoktur.
3. **Kurallar** Doğruluğun ardından yalnız erişilebilir yanlışlar incelenir. Tek eşleşme olası hata, çakışma ve belirsizlik genel ipucu üretir. Son beş tamamlamada 4–5 bağımsız doğru düzeyi artırır, 0–2 azaltır, 3 korur. Beşten az gözlemde sabit, sınırlar 1–3. En düşük son beş bağımsız başarı önerilir. Yeterli gözlem yoksa en az gözlem, eşitlikte W, G, M sırası uygulanır.
4. **Destek** İki geçerli yanlışta temel görsel ipucu ve o konu için tek bekleyen destek oluşur. O görev tamamlandığında kalıcı düzey aynı kalır. Yenileme, konu değiştirme ve yarım göreve dönüş desteği tüketmez. Yalnız ilgili konuda yeni görev oluşturulurken düzey bir basamak kolaylaşır ve destek tüketilir. Her durum ve ikinci kez tüketilememe otomatik test edilir.
5. **Şehir ve kayıt** İnşaat ve ödül işlemleri atomiktir. Kimlik ve sayaç sınırları, hızlı çift gönderim, stale kimlik, kilitler ve rozetler sınanır. SaveDataV1 ana kayıt ve yedek taşır. Eski geçerli ana kayıt yedeklenmeden yeni ana kayıt yazılmaz. Bozuk kayıt, ileri sürüm, yedek, kota, devre dışı depolama, onaylı sıfırlama ve diğer sekme bildirimi PLAN.md bölüm 8'e göre test edilir. Başarısız kayıtta uyarı ve RAM'de devam sağlanır.

**Kabul** 9×100 sabit seed, bağımsız çözülebilirlik ve sınır testleri, 441 dikdörtgeni hücre ve dış kenar sayarak kontrol, 20 fiyat/indirim kombinasyonu, geçersiz girdiler ve kayıt regresyonları geçer. Kritik domain dal kapsamı en az %90 olur. Rapor yalnız gözlemlenen performansı gösterir.

## Aşama 2 — İlk çalışan döngü

Aşama 1 kabulü ve ayrı onay gerekir. Menü, öğretici, 320×320 sabit kamera, şehir, görev paneli, ev, W1–W3, kayıt ve rapor bağlanır. Yeni oyun → öğretici → yanlış su cevabı → ipucu → doğru cevap → ödül → ev → yenileme → devam → rapor üretim build üzerinde sınanır. Modal arkasına tıklama, kapatma ve geri dönme, yetersiz para ve çift gönderim denenir.

**Kabul** Sonuç 200 altın, 50 XP, bir yeni ev, iki rozet ve bir destekli tamamlamadır. Yenilemede durum aynıdır. Önceki kontroller geçer.

## Aşama 3 — Park, market ve ilerleme

Aşama 2 kabulü ve ayrı onay gerekir. G ve M panelleri, park ve market, tüm kilitler, rozetler ve öneriler bağlanır. Hedef üreten kenarlar 1–5, geçerli cevaplar 6×6 içine sığan tüm uygun dikdörtgenlerdir. Market tutarı 1 TL adımla, basılı tutarak tekrarlanır. Fare, dokunma ve klavyede bırakma, iptal, odak kaybı ve sınırda durma sınanır.

**Kabul** Dokuz görevde doğru ve yanlış akışları, konu değişimi, 150/350 XP, sıfır para, dolu harita ve üçüncü seviye sonrası pratik çalışır. Dört rozet yalnız birer kez kazanılır.

## Aşama 4 — Görsel kalite ve erişim

Aşama 3 kabulü ve ayrı onay gerekir. CSS, Türkçe karakterler, renk dışı işaretler, modal odak dönüşü, klavye ve dokunma kontrol edilir. Bina pop 200 ms, sayaç 400 ms, hafif pin hareketi ve seviye kutlaması 600 ms hedeflenir. Reduced motion anında son durumu gösterir. İlk jest, üç efekt sesi, mute, ses düzeyi ve ayarların kalıcılığı sınanır.

**Kabul** 1366×768, 800×600 ve 844×390 yatay gerçek ekran görüntüleri okunabilirlik, taşma, ölçek ve eksik grafik yönünden incelenir. Yirmi modal geçişi, kesilen animasyon ve bozuk ses oyun durumunu etkilemez. Gerçek cihaz provası yapılır.

## Aşama 5 — Teslim ve demo

Aşama 4 kabulü ve ayrı onay gerekir. Temiz kurulum, tüm kontroller ve Windows cihazında ağsız prova yapılır. build, lisans envanteri, test raporu ve demo yönergesi hazırlanır. Kabul edilen sürüm yerel Git etiketi alır. Harici yayın yapılmaz.

- localhost:4173 strictPort ve göreli Vite base kullanılır. İnternet kesikken yerel HTTP açık tutulur. Yeni oyun, görev, kayıt ve yeniden açma doğrulanır.
- 4–5 dakikalık sunum sırası şehir, su hatası ve ipucu, ödül ve ev, park ve market, uzman sistem ve rapor, devam ve çevrim dışı çalışmadır. Gerekirse normal oyunla hazırlanmış anonim kayıt kullanılır.
- TEKNOFEST güncel şartname ve kategori, geçmiş finalistlerden özgünlük ve öğretmen incelemesi ayrıca doğrulanır. Eğitimsel etkinlik veya kesin öğrenme düzeyi iddia edilmez.

**Kabul** PLAN.md bölüm 9 eksiksiz geçer. En az 100 domain işlemi, 20 modal geçişi ve 20 dakika gerçek demo. İşlenmemiş hata, dış origin isteği, artan listener sayısı, kritik/yüksek açık hata veya eksik lisans yoktur.

## Ortak geçiş koşulları

Önce başarısız olabilen test, sonra uygulama ve regresyon. Her değişiklikte npm run check ve ilgili üretim E2E, her aşama sonunda mevcut E2E'nin tamamı. npm run check sırasıyla typecheck, check:assets, test ve Vite üretim derlemesini çalıştırır. npm run build tek başına da asset kontrolünü zorunlu kılar. npm run test:coverage Aşama 1'den itibaren domain hedefini ölçer. Temiz Windows ve Linux koşusu için npm ci sonrasında yerel Playwright CLI ile chromium kurulur, npm run check ve npm run test:e2e çalıştırılır. Üretime test state'i açılmaz.

Hatalar yeniden üretilir ve küçük düzeltmeyle regresyon eklenir. İki başarısız düzeltmeden sonra durulur. Test atlamak veya tekrarlarla hatayı gizlemek yasaktır. Aşama sonunda küçük Git commit'i, gerçek komutlar, sonuçlar, dosyalar, sorunlar ve sonraki aşama PROGRESS.md içinde raporlanır.
