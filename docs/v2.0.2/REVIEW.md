# MathCity v2.0.2 oyun deneyimi

15 Aralık 2026 · Windows · Görünür Chromium · Ayrı test profilleri

## Açılış

Önceki sürümde JavaScript isteğini beklettik. [Geliştirme sunucusunda](before-dev.png) CSS, main.ts üzerinden geldiği için HTML önce çizildi. [Üretimde](before-prod.png) Vite ayrı stil bağlantısı üretti. Panel biçimliydi ama başlık ve Phaser manzarası henüz yoktu. Her ikisinde de menü HTML'i ilk çizimden itibaren açıktı. POST_RENDER yalnızca hazır durumunu ve kontrolleri yönetiyordu.

Artık index.html ilk stilleri içeriyor. Menü, Phaser ilk çizimi bitirene kadar gizli. Bekleme sayacı, sabit gecikme ve sahte yüzde yok. CSS, JavaScript veya zorunlu görsel yüklemesi başarısız olursa yeniden deneme sunuluyor. CSS hatasında sonradan gelen çizim bildiriminin hatayı örtmesi de önlendi.

Önbelleksiz iki ardışık erken karede yalnızca logo ve yükleme yazısı göründü. Bunlar ekran kaydı veya tarayıcının her karesinin dökümü değildir.

- [Geliştirme 1](dev1.png) ve [2](dev2.png)
- [Üretim 1](prod1.png) ve [2](prod2.png), 200 ms gecikme ve saniyede 350.000 bayt indirme sınırı
- Aşağıdaki ilk satırda ayrı bir deneyle işlemci üç kat yavaşlatıldı ve JavaScript isteği bekletildi.

## Öğretici

v2.0.1'de temiz başlangıçta ve kayıt varken yeniden oyun kurulduğunda üç hedef boyutta da [eski ok](../v2.0.1/844-start.png) yan paneldeydi. Şehre git düğmesi ilk turu tamamlanmış olarak işaretlemiyordu. Üç boyutta bütün yönlendirmelerin kaybolduğunu doğrulayamadık. Kayıt bozulması, katman altında kalma veya sahne zamanlaması için kesin kanıt yok. Haritadaki deponun işaretlenmediği ve 390×640 boyutuna geçince okun üst kenarının 636. piksele düştüğü doğrulandı.

Öğreticiyle Başla seçimi şehir hazırken turu açıkça etkinleştirir. [Dar ekranda](390-arrow.png) ilk metin üstte, ok haritadaki deponun yanında. Ok çerçeveye girmez ve tıklamaları yakalamaz. Yan panelden de başlanabilir. Ödül çerçevesi, ev oku ve boş hücrelerin sınırları aynı sırayı izler. Ev yerleştirildikten sonra tur biter. Geçilen şehir turu, yeni bir görev türünün tanıtımını kapatmaz. Görev ve şehir yardımı soru işaretinden tekrar açılır.

Yatay küçük ekranda görev açıklaması kontrollerin sağında, daha yüksek ekranlarda altında yer alıyor. Parkta ilk seçimden sonra karşı köşe mesajı, ikinci seçimden sonra genişlik ve yükseklik ile kontrol oku görünüyor. Markette ok ürünlerden kasaya geçiyor. Su görevlerinde depo ve litre kontrolleri ayrılıyor. Ok ve metin hedefleri örtmüyor. Azaltılmış harekette ok sabit kalıyor.

## Görünür üretim tarayıcısındaki kareler

| Adım | 1366×768 | 800×600 | 844×390 |
|---|---|---|---|
| JS beklerken | [1366](1366-first.png) | [800](800-first.png) | [844](844-first.png) |
| Hazır menü | [1366](1366-menu.png) | [800](800-menu.png) | [844](844-menu.png) |
| Öğretici seçimi | [1366](1366-welcome.png) | [800](800-welcome.png) | [844](844-welcome.png) |
| Depoya ilk ok | [1366](1366-arrow.png) | [800](800-arrow.png) | [844](844-arrow.png) |
| W1 dilimler | [1366](1366-water.png) | [800](800-water.png) | [844](844-water.png) |
| W2 kaplar | [1366](1366-W2.png) | [800](800-W2.png) | [844](844-W2.png) |
| W3 litre | [1366](1366-W3.png) | [800](800-W3.png) | [844](844-W3.png) |
| Ödül | [1366](1366-reward.png) | [800](800-reward.png) | [844](844-reward.png) |
| Ev seçimi | [1366](1366-house.png) | [800](800-house.png) | [844](844-house.png) |
| Boş hücreler | [1366](1366-place.png) | [800](800-place.png) | [844](844-place.png) |
| İlk evden sonra | [1366](1366-done.png) | [800](800-done.png) | [844](844-done.png) |
| G1 ilk köşe | [1366](1366-park.png) | [800](800-park.png) | [844](844-park.png) |
| Karşı köşe | [1366](1366-corner.png) | [800](800-corner.png) | [844](844-corner.png) |
| Ölçü ve kontrol | [1366](1366-measure.png) | [800](800-measure.png) | [844](844-measure.png) |
| G2 çit | [1366](1366-G2.png) | [800](800-G2.png) | [844](844-G2.png) |
| G3 iki hedef | [1366](1366-G3.png) | [800](800-G3.png) | [844](844-G3.png) |
| M1 ürünler | [1366](1366-market.png) | [800](800-market.png) | [844](844-market.png) |
| Kasa | [1366](1366-cash.png) | [800](800-cash.png) | [844](844-cash.png) |
| M2 para üstü | [1366](1366-M2.png) | [800](800-M2.png) | [844](844-M2.png) |
| M3 indirim | [1366](1366-M3.png) | [800](800-M3.png) | [844](844-M3.png) |
| Ses ayarları | [1366](1366-audio.png) | [800](800-audio.png) | [844](844-audio.png) |

## Ses

[Kaynak ve dosya özeti](../ASSETS.md) yerel parçayı tanımlar. Chromium süreyi 30,157 saniye olarak okudu. Yeni ses nesnesi yaratmadan menüden şehre geçildi. Görevde varsayılan %20 düzeyi %10 oldu. Döngü denemesinde sona 0,4 saniye kala oynatılıp zamanın başa döndüğü ölçüldü. Otomatik çalma engeli ayrıca kontrollü bir NotAllowedError ile sınandı. Sekme değişiminde deneme penceresi görünür kaldığından gizleme ve geri dönme olayları testte benzetildi. Fiziksel hoparlör, müziğin öznel niteliği, döngünün kulakla kesintisizliği, telefon, tablet ve fiziksel ağ kesintisi doğrulanmadı.

[Sürüm sonuçları](../../PROGRESS.md)
