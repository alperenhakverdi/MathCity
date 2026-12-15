# Bilinen sınırlar

| Durum | Kullanıcı için anlamı |
|---|---|
| Yerel anonim kayıt | Aynı bilgisayar, tarayıcı profili, adres ve port gerekir. Gizli pencere kapanınca veya tarayıcı verileri temizlenince kayıt kaybolabilir. Bulut, eşitleme ve dışa aktarma yoktur. |
| Yedek ve kota | Yedek bir önceki geçerli anı saklar. Son işlem eksik olabilir. Bellek uyarısında sayfa açık kaldığı sürece devam edilebilir. Kaydedilemeyen ilerleme yenilemede kaybolabilir. |
| Tek aktif sekme | İkinci sekme değişikliği algılanınca yazma durur. Tam eşzamanlı yazma garanti edilmez. Bir sekme bırakıp yeniden yükle. |
| İleri kayıt sürümü | Daha yeni bir sürümle kaydedilmiş şehirde eski uygulama yazmayı durdurur. Uyumlu sürümle aç. |
| Sınırlı harita | 86 inşa alanı vardır. Yerleştirilen yapılar taşınmaz ve satılmaz. Boş alan kalmadığında görevler oynanmaya devam eder. |
| Bağlantı | Kullanımdan önce paketler ve üretim dosyaları hazırlanmalıdır. Oyun sabit adreste yerel HTTP sunucusuyla çalışır. PWA ve dosyaya çift tıklayarak çalıştırma desteklenmez. |
| Tarayıcı ve ekran | Birincil sınama Windows üzerinde Chromium ile yapıldı. Telefon ve tablet girdisi emülasyonda sınandı. Küçük ve dikey ekranlarda kaydırma gerekebilir. Diğer tarayıcılar ve Linux için eşdeğer sonuç iddiası yoktur. |
| Ses | Tarayıcı izin verirse müzik menüde başlar. Aksi durumda ilk etkileşimi bekler. Efektler ilk düğme tıklamasından sonra çalışır. OGG oynatılamazsa oyun sessiz çalışır. Tarayıcı oynatma ölçümleri hoparlörün fiziksel çıkışını veya işitsel kaliteyi göstermez. |
| Uyarlama | Yalnızca oyun içi son beş tamamlama ve etkin görevdeki denemeler kullanılır. Sonuçlar öğrenme düzeyi, zekâ veya kavram yanılgısı teşhisi değildir. |
| İçerik | [Müfredat eşleştirmesi](MEB.md) tasarım yorumudur. Gerçek öğrencilerle öğrenme etkisi, öğretmen incelemesi, özgünlük ve yarışma uygunluğu ayrıca değerlendirilmelidir. |

Teknik uyarılar ve uygulanmış hata senaryoları [nihai test raporundadır](FINAL_TEST_REPORT.md).
