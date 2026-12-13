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
