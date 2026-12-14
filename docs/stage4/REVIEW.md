# Aşama 4 · Üretim sürümünün görsel denetimi

14 Aralık 2026. Değişiklik öncesinde `89c600a` için `npm.cmd run build` ve `npm.cmd run test:e2e` çalıştırıldı. Gerçek Chromium üretim sayfasında 26/26 senaryo geçti. 1366×768, 800×600 ve 844×390 görselleri incelendi. Bu dizindeki `before` görüntüleri bu koşudan, diğer başlangıç örnekleri Aşama 3 arşivinden.

## Geliştirme öncesi bulgular

- **Ana menü** Piksel logo ve sarı düğme seçiliyor. Önizlemede üç bina boş bir çim şeridinde yalıtılmış duruyor. Ufuk ve ön plan tekdüze. Arka planla çerçeve arasındaki derinlik sınırlı.
- **Şehir** Yol ve tek kareli yapılar net. Aynı çim deseninin tekrarı belirgin. Görev ve inşaat satırlarında aynı adlar yineleniyor. Kilidi ve sonraki XP hedefini metinden çıkarmak gerekiyor. Büyük ekranda sağ panel haritadan çok kısa.
- **Yardım ve sonuç** Öğretici düz bir liste. Başarı kutusunda ödüller okunuyor, ancak seviye değişimi ve kazanılan rozetin kimliği görünmüyor. Ses ayarı yok.
- **Su** Seçimler artı ve onay işaretiyle ayırt ediliyor. Dolu bölmeler düz şerit gibi görünüyor. W2 kaynak kapları küçük. W3'te mevcut ve eklenen miktarların ayrımı güçlendirilebilir.
- **Park** Çit ve ölçüler ayrı. Düz yeşil yüzey ve onay işaretleri bahçe hissini sınırlıyor. Küçük yatay ekranda görev alanı ile kontroller arasında boşluk dengesiz.
- **Market** Fiyat ve adet okunuyor. Fiyat etiketleri, kasa ve ürün simgeleri özellikle tek ürünlü görevlerde zayıf kalıyor. Üç ürün, ipucu ve yanlış mesajının birlikte olduğu 800×600 görünümünde yükseklik sınırlı.
- **Rapor** Satırlar aynı renkte. B ve D işaretlerinin anlamı aşağıdaki açıklamaya bağlı. Henüz kazanılmamış rozetler görünmüyor. Küçük ekranda uzun başlıklar ve ikonlar için az yer var.
- **Etkileşim** Haritadan başlatılan görev kapandığında odak yan panele dönüyor. 844×390 ekranındaki küçük düğmeler ve sayı kontrolleri korunarak dokunma alanları gözden geçirilmeli. Yeni efektler mevcut tam sayı ölçeğini ve giriş alanlarını bozmamalı.

## Son görsel inceleme

- **Ana menü ve şehir.** Gökyüzü ve ağaçlar çerçevenin dışındaki tepelerle uyumlu. Açık renk logo konturu ve koyu şerit metni gökten ayırıyor. Altın düğme yeni oyuncuda yeni oyunu, kayıt varsa devam etmeyi vurguluyor. Kenney binaları aynı ölçekte. Ev, park ve market simgeleri inşaat seçenekleriyle eşleşiyor.
- **Okunabilirlik.** 1366×768 ekranında harita 640×640 piksel, iki küçük boyutta 320×320 piksel. Görev düğmeleri, inşa sırasında gizlenen taşan pin etiketlerine alternatif sunuyor. 844×390 ekranında dikey yer kazanmak için grup başlıkları gizli. Alt sırada fiyat veya kilit ve XP eşiği var. 800×600 üzerinde tek kat harita ile yan panelin yükseklikleri farklı, panelde fiyatları ve etiketleri korudum.
- **Su ve park.** Mevcut su, eklenen su ve seçimler dolgu desenleri ve işaretlerle ayrıldı. W2 kaplarındaki bölmeler ayrı okunuyor. Parkta onay işaretleri iç alanı, kahverengi kenarlık çiti belirtiyor. Cetvel ızgaranın dışında. Öğrencinin yerine alan, çevre veya hedef tutar hesaplanmıyor.
- **Market.** Ürün kartları, fiyat fişi ve kasa göstergesi ayrı. M2'de ödeme, M3'te indirim etiketi öne çıkıyor. Üç ürünlü yatay düzende geri bildirimler kasanın yanına taşındı. İlk denemede 800×600 W2 ve M1 ekranlarında ek satıra sarkan ipucu modalı büyüttü. M1'de ölçülen aşım 20 pikseldi. Dikey boşluklar ve ikincil satırlar düzenlendikten sonra iki durumda da kaydırma gerekmiyor.
- **Sonuç ve rapor.** Ödül sayımı bitince +100 altın ve +50 XP okunuyor. Seviye geçişi ayrı bir bantta. Kilitli rozetlerde kesik çerçeve ve kilit var. Kazanılanlar dolu altın zeminde kendi simgeleriyle gösteriliyor. B ve D harfleri altta açıklanıyor. Küçük yatay boyutta son beş gözlem ve dört rozet aynı ekranda.
- **Sınırlar.** İnceleme Playwright ile üretim sürümünden alınan ekran görüntülerine dayanıyor. Dokunma girdisi Chromium emülasyonu. Fiziksel mobil cihazda dokunma ergonomisi, ekran parlaklığı ve sesin kulakla algılanan kalitesi değerlendirilmedi.

## Önce ve sonra

Solda Aşama 3, sağda Aşama 4 üretim görüntüleri bulunuyor. Tam boyut için görseli aç. Ödül ekranında önceki koşunun destekli, yeni koşunun bağımsız çözümü gösteriliyor. Ödül iki durumda da aynı.

| Ekran | Aşama 3 | Aşama 4 |
|---|---|---|
| Ana menü | ![Ana menü önce](before/1366-start.png) | ![Ana menü sonra](after/1366-start.png) |
| Öğretici | ![Öğretici önce](before/800-tutorial.png) | ![Öğretici sonra](after/800-tutorial.png) |
| Köy | ![Köy önce](../stage3/1366-village.png) | ![Köy sonra](after/1366-village.png) |
| Kasaba | ![Kasaba önce](../stage3/800-town.png) | ![Kasaba sonra](after/800-town.png) |
| Küçük şehir | ![Küçük şehir önce](../stage3/844-city.png) | ![Küçük şehir sonra](after/844-city.png) |
| W1 | ![W1 önce](before/844-water.png) | ![W1 sonra](after/844-water.png) |
| W2 | ![W2 önce](before/800-w2-hint.png) | ![W2 sonra](after/800-w2-hint-detail.png) |
| W3 | ![W3 önce](before/1366-w3.png) | ![W3 sonra](after/1366-w3-detail.png) |
| G3 | ![G3 önce](../stage3/800-G3-hint.png) | ![G3 sonra](after/800-G3-hint.png) |
| M1 | ![M1 önce](../stage3/844-M1-hint.png) | ![M1 sonra](after/844-M1-hint.png) |
| M2 | ![M2 önce](../stage3/1366-M2-hint.png) | ![M2 sonra](after/1366-M2-hint.png) |
| M3 | ![M3 önce](../stage3/800-M3-hint.png) | ![M3 sonra](after/800-M3-hint.png) |
| Ödül | ![Ödül önce](before/1366-reward.png) | ![Ödül sonra](after/1366-reward.png) |
| İnşaat | ![İnşaat önce](before/800-build.png) | ![İnşaat sonra](after/800-build.png) |
| İki rozet | ![İki rozet önce](before/844-report.png) | ![İki rozet sonra](after/844-partial.png) |
| Dört rozet | ![Dört rozet önce](../stage3/1366-report.png) | ![Dört rozet sonra](after/1366-report.png) |

## Aşama 4 ekran arşivi

Üretim sürümü, Chromium, sentetik kayıt. İnşaat ve seviye kutlaması için test, tarayıcının gerçek CSS animasyonunu sürenin ortasında durdurdu. Ödül karesi sayım bittikten sonra alındı. Seçim, miktar ve geri bildirim öğrenci arayüzü üzerinden üretildi.

| Ekran | 1366×768 | 800×600 | 844×390 |
|---|---|---|---|
| Açılış | [PNG](after/1366-start.png) | [PNG](after/800-start.png) | [PNG](after/844-start.png) |
| Öğretici | [PNG](after/1366-tutorial.png) | [PNG](after/800-tutorial.png) | [PNG](after/844-tutorial.png) |
| Devam et | [PNG](after/1366-resume.png) | [PNG](after/800-resume.png) | [PNG](after/844-resume.png) |
| Ses düzeyi | [PNG](after/1366-settings.png) | [PNG](after/800-settings.png) | [PNG](after/844-settings.png) |
| Köy | [PNG](after/1366-village.png) | [PNG](after/800-village.png) | [PNG](after/844-village.png) |
| Kasaba | [PNG](after/1366-town.png) | [PNG](after/800-town.png) | [PNG](after/844-town.png) |
| Küçük şehir | [PNG](after/1366-city.png) | [PNG](after/800-city.png) | [PNG](after/844-city.png) |
| Yer seçimi | [PNG](after/1366-build.png) | [PNG](after/800-build.png) | [PNG](after/844-build.png) |
| Yeni ev | [PNG](after/1366-built.png) | [PNG](after/800-built.png) | [PNG](after/844-built.png) |
| Yerleşim animasyonu | [PNG](after/1366-placement.png) | [PNG](after/800-placement.png) | [PNG](after/844-placement.png) |
| W1 · Depoyu doldur | [PNG](after/1366-W1.png) | [PNG](after/800-W1.png) | [PNG](after/844-W1.png) |
| W2 · Suları birleştir | [PNG](after/1366-W2.png) | [PNG](after/800-W2.png) | [PNG](after/844-W2.png) |
| W2 · Hatalı seçim ve ipucu | [PNG](after/1366-W2-hint.png) | [PNG](after/800-W2-hint.png) | [PNG](after/844-W2-hint.png) |
| W3 · Litre ekle | [PNG](after/1366-W3.png) | [PNG](after/800-W3.png) | [PNG](after/844-W3.png) |
| Su · Gönderim öncesi | [PNG](after/1366-water.png) | [PNG](after/800-water.png) | [PNG](after/844-water.png) |
| Su · Yanlış ve ipucu | [PNG](after/1366-hint.png) | [PNG](after/800-hint.png) | [PNG](after/844-hint.png) |
| Park · Yanlış seçim | [PNG](after/1366-wrong.png) | [PNG](after/800-wrong.png) | [PNG](after/844-wrong.png) |
| G1 · Alan | [PNG](after/1366-G1-hint.png) | [PNG](after/800-G1-hint.png) | [PNG](after/844-G1-hint.png) |
| G2 · Çevre | [PNG](after/1366-G2-hint.png) | [PNG](after/800-G2-hint.png) | [PNG](after/844-G2-hint.png) |
| G3 · İki hedef | [PNG](after/1366-G3-hint.png) | [PNG](after/800-G3-hint.png) | [PNG](after/844-G3-hint.png) |
| G3 · Kaydedilen park | [PNG](after/1366-G3.png) | [PNG](after/800-G3.png) | [PNG](after/844-G3.png) |
| M1 · Boş sepet | [PNG](after/1366-basket.png) | [PNG](after/800-basket.png) | [PNG](after/844-basket.png) |
| M1 · Üç ürün | [PNG](after/1366-M1.png) | [PNG](after/800-M1.png) | [PNG](after/844-M1.png) |
| M1 · Hatalı tutar | [PNG](after/1366-M1-hint.png) | [PNG](after/800-M1-hint.png) | [PNG](after/844-M1-hint.png) |
| M2 · Para üstü | [PNG](after/1366-M2-hint.png) | [PNG](after/800-M2-hint.png) | [PNG](after/844-M2-hint.png) |
| M3 · İndirim | [PNG](after/1366-M3-hint.png) | [PNG](after/800-M3-hint.png) | [PNG](after/844-M3-hint.png) |
| Ödül ve ilk rozet | [PNG](after/1366-reward.png) | [PNG](after/800-reward.png) | [PNG](after/844-reward.png) |
| Seviye kutlaması | [PNG](after/1366-celebration.png) | [PNG](after/800-celebration.png) | [PNG](after/844-celebration.png) |
| Boş rapor | [PNG](after/1366-empty.png) | [PNG](after/800-empty.png) | [PNG](after/844-empty.png) |
| İki rozet | [PNG](after/1366-partial.png) | [PNG](after/800-partial.png) | [PNG](after/844-partial.png) |
| Dört rozet | [PNG](after/1366-report.png) | [PNG](after/800-report.png) | [PNG](after/844-report.png) |

Farklı paydalı [W2](after/800-w2-hint-detail.png), dolu ve eklenen suyun görüldüğü [W3](after/1366-w3-detail.png) ve W3 ipucu için [800×600](after/800-w3-hint-detail.png) ile [844×390](after/844-w3-hint-detail.png) ek kareleri de saklandı.
