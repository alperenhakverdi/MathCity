# MathCity v2.1.0 · Şehir gelişimi ve kabul provası

16 Aralık 2026 · Windows, Chromium, yerel üretim derlemesi · [Kurulum](../../README.md) · [Durum ve kayıt](../ARCHITECTURE.md) · [Kısa demo](../DEMO_GUIDE.md)

## Normal oyun

Görünür Chromium'da yeni profille başlandı. Kayıt düzenlenmeden öğretici, ilk destekli görev, ilk ev ve üç konu sırayla oynandı. Köydeki bir ev 10 kişi ve başlangıç bütçesi 200 altın. Her tamamlanan görev 100 altın ve 50 XP sağladı. Hedeflerin tamamı birlikte aranır. İlk ev toplama dahildir.

| Ulaşılacak seviye | XP | Her konudan görev | Toplam ev | Park | Market | Hizmet koşulu |
|---|---:|---:|---:|---:|---:|---|
| Kasaba | 150 | 1 | 2 | — | — | Yok |
| Küçük Şehir | 350 | 2 | 4 | 2 | — | Park kapasitesi tüm nüfusa yeter |
| Büyük Şehir | 750 | 5 | 6 | 3 | 2 | Her iki kapasite de tüm nüfusa yeter |

| Görev | Aşama | Nüfus | Harcama sonrası altın | XP |
|---:|---|---:|---:|---:|
| 3 | Kasaba, park açıldı | 20 | 400 | 150 |
| 7 | Küçük Şehir, market açıldı | 40 | 300 | 350 |
| 10 | İnşaat sonrası görevler sürdü | 60 | 0 | 500 |
| 15 | Büyük Şehir, her konuda 5 tamamlanma | 60 | 250 | 750 |

En az 15 görev gerekir. 200 + 15 × 100 − 5 × 100 − 3 × 150 − 2 × 250 = 250. Bir park 20, bir market 30 kişiye yeter. Yüzdeler yuvarlanır ve %100 ile sınırlandırılır. Geçişte doğrudan kapasite kontrol edilir. Bunlar oyuna özgü kurallardır.

Zaferdeki bina ve konu sayıları sabit kalır. Serbest oyunda güncel ihtiyaçlar değişir. Hedefler üzerinden zafer yeniden görülebilir. Ek ev kuruldu ve kaldırıldı. 21 görevden sonra tarayıcı kapatılıp aynı profille açıldı. 22. görev sonunda 950 altın ve 1100 XP vardı. Otomasyonun 72 saniyelik süresi öğrenci oyun süresini göstermez.

## Sınır durumları ve kayıtlar

- 70 kişiye 60 kişilik hizmet %86 gösterir ve zaferi engeller. Fazla evin kaldırılmasıyla hedef yeniden sağlanabilir. Alternatif planda 19 görev, 8 ev, 4 park ve 3 market de geçerlidir.
- Sentetik dolu şehirde 84 görevden sonra 87 ev ve sıfır altınla görevler erişilebilir kaldı. İki ev kaldırılarak park için alan ve bütçe sağlandı. Yol, görev noktası ve ilk ev korunur. İptal, tekrar gönderim ve yenileme ikinci iade üretmez.
- Kaldırma yalnızca maliyeti geri verir. Seviye kalıcıdır. Fazla evi kaldırınca Küçük Şehir koşulları tamamlanırsa seviye hemen açılır. Kaldırma rozet vermediği için ilgili rozet sonraki başarılı inşaatta veya görevde işlenir.
- Üç eski üretim sürümünde ayrı geçici profillerle kayıt oluşturuldu. v2.0.0 ve v2.0.2 paketleri ve v2.0.1 geçmişinden derlenen sürüm kullanıldı. Her birinde 7 su görevi, market, 350 XP, 650 altın, üç rozet, 8 numaralı yarım park görevi, seçim ve ipucu ile geçiş sınandı. Ses düzeyi 90, v2.0.2 müzik düzeyi 30 korundu.
- Şema 2 eski XP ile açılmış seviyeyi en çok Küçük Şehir'e kadar korur. Eski kayda zafer verilmez. Konu sayıları kayıtlı tamamlamalardan gelir. XP'den konu dağılımı tahmin edilmez. Uyuşmayan veriler için doğrulama ve yedek yolu kullanılır.

## Çevrim dışı çalışma

`node tests/rehearsal.ts --endurance` ile 1200 saniye boyunca gerçek zamanlı oynandı. 61 görev, aralıklı yenilemeler, şehir ve görev geçişleri, 12 inşaat ve iade döngüsü sonrasında tarayıcı yeniden açıldı. 62. görevle 4950 altın ve 3100 XP görüldü. 154 istek yereldi. Son dar ekran ve rozet düzeltmelerinden sonra `node tests/rehearsal.ts --shots` ile kısa prova tekrarlandı ve 37 yerel istek izlendi. İki koşuda da dokuz şablon ve dört ses dosyası çalıştı. Harici istek, beklenmeyen konsol hatası veya işlenmemiş hata gözlenmedi.

Ağ kısıtlaması tarayıcıdaydı. Fiziksel bağlantı kesme, telefon, tablet, hoparlör kalitesi, öğrenci başarısı veya yarışma şartlarına uygunluk sınanmadı. Uzun prova son iki düzeltmeden sonra tekrarlanmadı. [Sınırlar](../KNOWN_LIMITATIONS.md)

## Nihai teknik kontrol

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

## Görsel inceleme

Üretim ekranları üç boyutta incelendi. Önceki [öğreticiye](../v2.0.2/844-arrow.png) eklenen yönlendirmeler ilk evden sonra hedeflere götürüyor. Şehirde harita görünür kalıyor. Ayrıntılı koşullar panelde, kazanma özeti ayrı pencerede yer alıyor. Küçük boyutta hedef satırları ve geçersiz yol uyarısı için yer açıldı. Son görsellerde kontrollerin veya metnin kesildiği bir durum görülmedi.

| Görünüm | 1366×768 | 800×600 | 844×390 |
|---|---|---|---|
| Ana menü | [1366](1366-menu.png) | [800](800-menu.png) | [844](844-menu.png) |
| Öğretici | [1366](1366-intro.png) | [800](800-intro.png) | [844](844-intro.png) |
| Köy | [1366](1366-village.png) | [800](800-village.png) | [844](844-village.png) |
| Köy hedefleri | [1366](1366-village-goals.png) | [800](800-village-goals.png) | [844](844-village-goals.png) |
| İnşaat | [1366](1366-build.png) | [800](800-build.png) | [844](844-build.png) |
| İlk evden sonra | [1366](1366-guide.png) | [800](800-guide.png) | [844](844-guide.png) |
| İlk hedef | [1366](1366-house-goals.png) | [800](800-house-goals.png) | [844](844-house-goals.png) |
| Kasaba kutlaması | [1366](1366-level3.png) | [800](800-level3.png) | [844](844-level3.png) |
| Kasaba | [1366](1366-town.png) | [800](800-town.png) | [844](844-town.png) |
| Kasaba hedefleri | [1366](1366-town-goals.png) | [800](800-town-goals.png) | [844](844-town-goals.png) |
| Eksik park | [1366](1366-park-needed.png) | [800](800-park-needed.png) | [844](844-park-needed.png) |
| Küçük Şehir kutlaması | [1366](1366-level7.png) | [800](800-level7.png) | [844](844-level7.png) |
| Küçük Şehir | [1366](1366-small.png) | [800](800-small.png) | [844](844-small.png) |
| Küçük Şehir hedefleri | [1366](1366-small-goals.png) | [800](800-small-goals.png) | [844](844-small-goals.png) |
| Eksik market | [1366](1366-market-needed.png) | [800](800-market-needed.png) | [844](844-market-needed.png) |
| Tam hizmet | [1366](1366-balanced.png) | [800](800-balanced.png) | [844](844-balanced.png) |
| Zafer | [1366](1366-win.png) | [800](800-win.png) | [844](844-win.png) |
| Rapor | [1366](1366-report.png) | [800](800-report.png) | [844](844-report.png) |
| Büyük Şehir | [1366](1366-big.png) | [800](800-big.png) | [844](844-big.png) |
| İhtiyaçlar | [1366](1366-big-goals.png) | [800](800-big-goals.png) | [844](844-big-goals.png) |
| Serbest oyun | [1366](1366-free.png) | [800](800-free.png) | [844](844-free.png) |
| Kaldırma | [1366](1366-remove.png) | [800](800-remove.png) | [844](844-remove.png) |
| İade sonrası | [1366](1366-services.png) | [800](800-services.png) | [844](844-services.png) |
