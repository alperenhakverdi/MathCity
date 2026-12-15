# MathCity v2.0.1 · İnteraktif öğretici

15 Aralık 2026 · Windows, Chromium, üretim derlemesi `840024b`

## İlk oyunda ne olur?

**Yeni oyun** kısa bir karşılama gösterir. Sarı ok Su düğmesini işaret eder. Öğrenci başka bir görev açabilir veya önce inşaat yapabilir. Ödül penceresi altının ve XP'nin ne işe yaradığını açıklar. Ardından şehirde Ev seçimi ve boş kareye yerleştirme gösterilir. İlk başarılı inşaat şehir turunu bitirir. Yola dokunmak turu bitirmez.

![İlk görev](800-start.png)

**Öğreticiyi geç** şehir turunu kapatır. Her görev türü kendi anlatımını ilk kullanımda gösterir. Görevdeki **Geç** yalnızca o türün kontrol anlatımını kapatır. **?** bulunduğun ekranda yardımı yeniden açar. Okun **Kontrol et** düğmesine geçmesi, öğrencinin seçiminin doğru olduğunu göstermez. Öğrenci seçimini değiştirebilir. Matematiksel yardım almak için ayrıca **İpucu** kullanılır.

![İlk kareden sonra tüm ızgara işaretli kalır](844-corner.png)

## Kayıt ve yeniden açma

- Yeni şehir önceki ses tercihini korur ve anlatımları sıfırlar.
- Görevi kapatmak veya sayfayı yenilemek, ilk kullanım anlatımını bitirmez. Aynı göreve dönüldüğünde adım seçimden belirlenir. Haritada bekleyen bir yerleştirme işlemi yenilemede iptal edilir. Gerekirse öğrenci yapı seçimine geri döner.
- İlk geçerli gönderim doğru veya yanlış olduğunda o şablonun kontrol anlatımı biter. Geçersiz giriş onu sonlandırmaz. Konu değiştirme iptal edilirse adım korunur. Onaylanırsa bırakılan görevin anlatımı da kapanır.
- v2.0.0 kayıtlarında anlatım geçmişi bulunmaz. Açılışta hem ana kayıt hem yedek doğrulanır. Eski şehrin turu ve varsa yarım görevin türü otomatik açılmaz. Tamamlaması olan konularda ilk tür, düzeyi üç olan konularda ayrıca ikinci tür görülmüş sayılır. Önceki kullanımın belirlenemediği türlerde anlatım ilk karşılaşmada görünebilir. Bu çıkarım matematiksel performans kaydına yazılmaz.
- Geçiş v2.0.0'dan v2.0.1'e doğru sınandı. Yeni kayıtta ek alan olduğu için eski uygulamanın aynı kaydı açabileceği varsayılmamalı. Eski teslim sürümünü denemek için ayrı bir tarayıcı profili kullan.

## Görsel kontrol

[Tarayıcı testleri](../../tests/e2e/guides.spec.ts) 27 durumda pencere boyutunu sırayla değiştirir. Her boyutta tek görünür yardım alanı, hedef ve ok hizası, çakışma, görüntü sınırları ve kaydırma kontrol edilir. Aşağıdaki 90 ekran görüntüsünün 81'i bu akışlardan, kalan dokuzu mevcut şehir ve sunum testlerinden alındı. Seçimler arayüzü göstermek için yapılmıştır ve bazıları kasıtlı olarak yanlıştır.

- Parkta çerçeve tüm ızgarayı kapsar. Karşı köşe olarak belirli bir hücre önerilmez. Seçimden sonra ölçüler, **Temizle** ve **Kontrol et** görünür.
- Su görevinde iki kaynak kap ve hedef depo ayırt edilebilir. Litre kontrolü ayrı gösterilir. İlk seçimde depo konumu değişmez.
- Marketin ürün ve kasa adımlarında artı ve eksi düğmeleri açıktır. Yatay ekranda yardım, uyarı ve ipucu sağ sütunda ayrı görünür. 800×600 ekranda üçü de düğmelerin üzerinde kalır.
- Ok hedefe CSS ile bağlıdır. Hareket azaltma açıkken sabit kalır. Yeni pencere dinleyicisi veya zamanlayıcı gerekmez. Dokunma testi Chromium emülasyonu ile yapıldı. Fiziksel mobil cihaz veya öğrencilerle kullanılabilirlik testi yapılmadı.

| Ekran | Masaüstü | Küçük pencere | Yatay |
|---|---|---|---|
| Karşılama ve geçme | [1366×768](1366-tutorial.png) | [800×600](800-tutorial.png) | [844×390](844-tutorial.png) |
| İlk görev | [1366×768](1366-start.png) | [800×600](800-start.png) | [844×390](844-start.png) |
| Altın ve XP | [1366×768](1366-reward.png) | [800×600](800-reward.png) | [844×390](844-reward.png) |
| Ev seçimi | [1366×768](1366-house.png) | [800×600](800-house.png) | [844×390](844-house.png) |
| Haritaya yerleştirme | [1366×768](1366-place.png) | [800×600](800-place.png) | [844×390](844-place.png) |
| Yasak hücre uyarısı | [1366×768](1366-road.png) | [800×600](800-road.png) | [844×390](844-road.png) |
| İlk inşaatın tamamlanması | [1366×768](1366-built.png) | [800×600](800-built.png) | [844×390](844-built.png) |
| W1 · Dilimleri seçme | [1366×768](1366-W1.png) | [800×600](800-W1.png) | [844×390](844-W1.png) |
| W1 · Dilim değişikliği ve kontrol | [1366×768](1366-W1-submit.png) | [800×600](800-W1-submit.png) | [844×390](844-W1-submit.png) |
| W1 · Yenilemeden sonra | [1366×768](1366-check.png) | [800×600](800-check.png) | [844×390](844-check.png) |
| W2 · Kapları birleştirme | [1366×768](1366-W2.png) | [800×600](800-W2.png) | [844×390](844-W2.png) |
| W2 · Gönderme | [1366×768](1366-W2-submit.png) | [800×600](800-W2-submit.png) | [844×390](844-W2-submit.png) |
| W3 · Litre ayarı | [1366×768](1366-W3.png) | [800×600](800-W3.png) | [844×390](844-W3.png) |
| W3 · Gönderme | [1366×768](1366-W3-submit.png) | [800×600](800-W3-submit.png) | [844×390](844-W3-submit.png) |
| G1 · İlk köşe | [1366×768](1366-G1.png) | [800×600](800-G1.png) | [844×390](844-G1.png) |
| İkinci köşe | [1366×768](1366-corner.png) | [800×600](800-corner.png) | [844×390](844-corner.png) |
| İnceleme ve temizleme | [1366×768](1366-rectangle.png) | [800×600](800-rectangle.png) | [844×390](844-rectangle.png) |
| G1 · Gönderme | [1366×768](1366-G1-submit.png) | [800×600](800-G1-submit.png) | [844×390](844-G1-submit.png) |
| G2 · Çit | [1366×768](1366-G2.png) | [800×600](800-G2.png) | [844×390](844-G2.png) |
| G2 · Gönderme | [1366×768](1366-G2-submit.png) | [800×600](800-G2-submit.png) | [844×390](844-G2-submit.png) |
| G3 · Alan ve çit | [1366×768](1366-G3.png) | [800×600](800-G3.png) | [844×390](844-G3.png) |
| G3 · Gönderme | [1366×768](1366-G3-submit.png) | [800×600](800-G3-submit.png) | [844×390](844-G3-submit.png) |
| M1 · Ürün adedi | [1366×768](1366-M1.png) | [800×600](800-M1.png) | [844×390](844-M1.png) |
| Kasada sepet toplamı | [1366×768](1366-till.png) | [800×600](800-till.png) | [844×390](844-till.png) |
| M1 · Gönderme | [1366×768](1366-M1-submit.png) | [800×600](800-M1-submit.png) | [844×390](844-M1-submit.png) |
| M1 · Uyarı, yardım ve matematik ipucu | [1366×768](1366-basket-hint.png) | [800×600](800-basket-hint.png) | [844×390](844-basket-hint.png) |
| M2 · Para üstü | [1366×768](1366-M2.png) | [800×600](800-M2.png) | [844×390](844-M2.png) |
| M2 · Gönderme | [1366×768](1366-M2-submit.png) | [800×600](800-M2-submit.png) | [844×390](844-M2-submit.png) |
| M3 · İndirimli fiyat | [1366×768](1366-M3.png) | [800×600](800-M3.png) | [844×390](844-M3.png) |
| M3 · Gönderme | [1366×768](1366-M3-submit.png) | [800×600](800-M3-submit.png) | [844×390](844-M3-submit.png) |

Test sonuçları ve açık gözlemler [ilerleme kaydında](../../PROGRESS.md) yer alır.
