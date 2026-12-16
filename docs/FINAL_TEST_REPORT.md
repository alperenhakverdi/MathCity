# MathCity v2.0 · Nihai teknik denetim

Bu belge v2.0.0 arşividir. [v2.1.0 kabul provası ve görselleri](v2.1.0/REVIEW.md)

14 Aralık 2026 · Windows 11 x64, ASUS ROG Strix G614JU, 1920×1200 masaüstü. Node 24.11.1, npm 11.6.2, Phaser 3.90.0, Playwright 1.66.0 ve Chromium. İnceleme noktası `0790cb4`, uygulama düzeltmesi `e3135ff`, son test kodu `63ec61d`. [Kurulum ve komutlar](../README.md) · [Demo](DEMO_GUIDE.md) · [Sınırlar](KNOWN_LIMITATIONS.md).

## Denetimin kapsamı

Gerçek kaynaklar, testlerin beklenen değerleri ve Vite üretim çıktısı incelendi. Karşılaştırmada domain, kayıt biçimi, bağımlılıklar, varlıklar, önceki testler ve test eşikleri değişmedi. Tek oyun kodu değişikliği [görev penceresinde](../src/ui/missionPanel.ts) engellenen seçimin ardından eski ekranı yeniden çizmeyi önler. Testler sentetik verilerle yürütüldü. Gerçek öğrenci, gizli üretim menüsü veya üretimde açığa çıkarılmış oyun durumu kullanılmadı.

### Bulgular ve giderme

| Öncelik | Gözlem | Karar |
|---|---|---|
| Kritik | Yanlış matematik, yinelenen ödül, erişilemeyen görev, geçerli kayıt kaybı veya eksik zorunlu varlık saptanmadı. | Denenen senaryolarda açık bulgu yok. |
| Yüksek | Oyunu durduran veya kurtarmayı engelleyen açık sorun saptanmadı. | Açık bulgu yok. |
| Orta | Bir seçimden hemen önce daha yeni şema geldiğinde veri korunmasına rağmen tarayıcıda artık bulunmayan bir öğenin `textContent` alanına yazılırken hata oluştu. | Düzeltildi. Koruma uyarısı aynı iletişim kutusunda yeniden açılınca yalnızca açık olup olmadığını denetlemek yetersizdi. Engellenmiş seçimde işlem duruyor. |
| Orta | İlk temiz tarayıcı koşusunda seviye kutlaması testinde 30 saniye sınırı aşıldı. | Başka provalar açıkken 42/43 senaryo geçti. İlk ekran görüntüsü sonrasındaki sayfa ölçümünde süre doldu. Kasaba, 500 altın ve 150 XP görünüyordu. Aynı test tek başına 2,0 saniyede geçti. Kaynak yükü olası bir etken, kesin kök neden kanıtlanmadı. Süre ve beklentiler korunarak tam seri ayrıca çalıştırıldı. Bu senaryo son seride 2,8 saniyede geçti. |
| Düşük | Aşama 4'teki ilk görünür tarayıcı ses gözleminde zaman aşımı yaşanmıştı. | Ön plan zorlaması olmayan eski konsol gözlemcisi `277a1f3` sürümünden geçici test kopyasına alındı. Görünür Chromium'da üç bağımsız çalıştırmanın üçü de geçti. Eski zaman aşımı yeniden üretilemedi. |
| Düşük | Vite büyük JS parçası ve terminalde NO_COLOR/FORCE_COLOR uyarısı. | JS 1.242,02 kB, gzip 337,60 kB. Eşikler ve bağımlılıklar değişmedi. |

**İleri sürüm hatasının yeniden üretimi.** Yalıtılmış bir profilde yeni şehir ve su görevi açılır. Başka bir yazıcının bildirimi ulaşmadan önceki durum, testte yalnız ana kayda şema 2 yazılarak oluşturulur. Bir dilim seçilir. İlk koşuda dört yeni senaryodan biri hata verdi. Düzeltmeyle daha yeni veri aynı kaldı, ödül değişmedi, koruma penceresi göründü ve tarayıcı hata bildirmedi. [Yeniden üretim ve kurtarma testleri](../tests/e2e/recovery.spec.ts).

## Matematik ve uzman sistem

| Alan | Bağımsız kontrol |
|---|---|
| Üretim | 9 şablon × 100 sabit seed (0–99). Sınırlar, tekrarlanabilirlik, üreticiden ayrı çözüm, ayrıca her görevde geçerli yanlış ve geçersiz cevap. |
| W1, W2 | W1 için 15 pay-payda çifti. W2 için 784 aday, 166 geçerli çift, 1.408 dilim sayısı karşılaştırması. Ortak kat ardışık değerler denenerek bulundu, denkliğin beklenen sonucu çapraz çarpımla kontrol edildi. Sıfır payda, büyük güvenli sayılar ve yinelenen indisler de sınandı. |
| W3 | 1.148 kapasite örneğinde toplam litreden dolu miktarı çıkarıldı. Eksik, fazla ve adım dışı yanıtlar ayrıldı. |
| G1, G2, G3 | 6×6 düzlemde 441 dikdörtgen. İç hücreler ve dışarıya açık kenarlar sayıldı. Her biri 25 hedef çifti ve 3 şablonla karşılaştırıldı. Toplam 33.075 doğru veya yanlış kararı. Döndürülmüş ve altı birim kenarlı çözümler ile kopuk, eksik ve tekrarlı seçimler sınandı. |
| M1 | Tek üründe 130 fiyat-adet çifti, çoklu sepetler, yanlış adet, doğru tutar, 450 TL sınırı. Tüm çoklu sepetlerin Kartezyen çarpımı taranmadı. |
| M2, M3 | 2.028 ödeme-adet-fiyat kombinasyonu ve 20 indirim çifti. Tekrarlı çıkarma ve fiyatın uygun kesrini bulma ile para üstü ve indirimli fiyat doğrulandı. |

[Matematik testleri](../tests/unit/math.test.ts) · [Üretim testleri](../tests/unit/missions.test.ts) · [Bağımsız çözüm](../tests/solve.ts) · [Sentetik senaryolar](../tests/integration/audit.test.ts)

- 10'ar su, park ve market tamamlaması aynı oyuncuda birleştirildi. Su bağımsız doğru serisiyle 1→2→3 ilerledi. Her seferinde tekrar deneyen park ve ipucu alan market profilleri 1'de kaldı. Aynı ödül alındı.
- Hiç doğru verilmeden bir görevde 25 geçerli yanlış üretildi. Deneme ve bekleyen destek güncellendi. Tamamlanma, son beş ve ödül değişmedi.
- Karışık performansta beşten az gözlem, 0–2, 3 ve 4–5 başarı sınırları, alt ve üst düzey, tek kullanımlık destek, görev bırakma, başka konu, yenileme ve yarım göreve dönüş sınandı. Doğru ve geçersiz cevaplar hata ipucu üretmedi.
- 100 ardışık pratikte kimlik ve bakiye denetlendi. Hızlı çift gönderim, eski kimlik, yetersiz altın, dolu hücre ve dolu haritada ücretsiz pratik ayrıca sınandı.

Bu kontroller yazılım davranışını ölçer. Öğrenme etkisi, zekâ, kesin kavram yanılgısı veya yarışma uygunluğu sonucu çıkarılamaz.

## Yeniden üretilebilirlik ve testler

Ana çalışma dizinine dokunmadan `git clone --local --no-hardlinks` ile iki ayrı temiz kopya oluşturuldu. İlk koşu `63ec61d`, son koşu `00a2547` üzerinde yapıldı. Aradaki farklar belgeler ve teslim ZIP'i için Git dışlama kuralıdır. Son koşuda komutlar sırayla ve başka bir oyun provası çalıştırılmadan yürütüldü. Windows'ta npm komutları için `npm.cmd` kullanıldı. Chromium önceden kurulu idi.

| Komut | Son temiz koşu |
|---|---|
| `npm ci` | 57 paket kuruldu, 58 paket tarandı, bildirilen açık 0. package.json ve kilit dosyası değişmedi. |
| `npm run typecheck` | Strict TypeScript geçti. |
| `npm run check:assets` | 8 kimlik ve 5 PNG doğrulandı. |
| `npm run test` | 9 dosya, 978/978 geçti (4,19 saniye). |
| `npm run test:coverage` | 978/978 geçti (3,87 saniye), altı domain dosyasında ayrı ayrı %90 koşulu sağlandı. |
| `npm run build` | Varlık kontrolü ve Vite üretim derlemesi geçti. |
| `npm run test:e2e` | 43/43 geçti (2,9 dakika). Tek Chromium işçisi, otomatik tekrar yok, atlanan test yok. |
| `npm run check` | Tip, varlık, 978 test ve üretim derlemesi tekrar geçti. |

Önceki 974 Vitest ve 38 Playwright testi değiştirilmedi. Dört Vitest ve beş Playwright senaryosu eklendi. Tekrarlanan koşular toplama eklenmedi. Düzeltme sırasında ayrıca 15/15, görünürlük ve sentetik profil eklerinden sonra 17/17 ilgili tarayıcı testi geçti.

### V8 kapsamı

| Dosya | Çalışan dal / toplam | Dal oranı |
|---|---:|---:|
| domain/city.ts | 34/34 | %100 |
| domain/math.ts | 128/128 | %100 |
| domain/missions.ts | 16/16 | %100 |
| domain/progress.ts | 16/16 | %100 |
| domain/rules.ts | 48/48 | %100 |
| domain/types.ts | 11/11 | %100 |
| app/save.ts | 105/106 | %99,05 |
| app/store.ts | 98/105 | %93,33 |
| scripts/check-assets.mjs | 68/74 | %91,89 |
| **Ölçülen toplam** | **524/538** | **%97,39** |

V8 çıktısındaki `coverage-final.json` üzerinden dosya başına dallar sayıldı. İfade kapsamı %95,99 (455/474), fonksiyon %97,56 (80/82), satır %96,23 (358/372). [Ölçüm kapsamı](../vite.config.ts) domain, app ve varlık denetleyicisidir. Arayüz ve Phaser sahneleri bu yüzdeye dahil değildir. Bunlar üretim tarayıcısında sınandı.

## Çevrim dışı kullanım, dayanıklılık ve kayıt

[Prova betiği](../tests/rehearsal.ts) her çalıştırmada yeni bir geçici Chromium profili açar. Cevapları ekrandaki metinler, dilimler, ürünler ve fiyatlardan bağımsız olarak hesaplar. Yerel origin dışındaki tarayıcı isteklerini engeller, WebSocket girişimini hata sayar. Oturum boyunca tarayıcı hatalarını, işlenmemiş promise reddini, hata yanıtlarını ve konsol hatalarını izler.

- **Kısa koşu.** `node tests/rehearsal.ts` ile `http://localhost:4173` üzerinde 21 görev oynandı. Açılış, öğretici, ilk geçerli yanlış, ipucu, dokuz şablon, üç yapı türü, köy, kasaba, küçük şehir, dört rozet ve gelişim raporu görüldü. Chromium süreci kapatıldı, aynı profil yeniden açıldı. Ses düzeyi %10 olarak korundu. 22. görev sonunda 1.900 altın ve 1.100 XP vardı. 31 yerel istek ve sıfır dış istek. Üç ses de oynatıldı.
- **Uzun koşu.** `node tests/rehearsal.ts --endurance` hızlandırılmış saat kullanmaz. Her 20 saniyede bir gerçek üretim arayüzünde görev başlatır. 61. görev en erken 1.200. saniyede başlar. Oturum boyunca her tamamlamada altın, XP ve seviye, her yedi tamamlamada rapor kontrol edilir.
- **Ölçümler.** İlk sürümde localhost 4185 ve düzeltme sonrası localhost 4186 üzerinde iki ayrı 1.200 saniyelik koşu tamamlandı. Her birinde dokuz şablon görüldü. 61 görevde 5.800 altın ve 3.050 XP elde edildi. Tarayıcı kapatılıp aynı profille açıldıktan sonra yapılar, ses tercihi ve şehir korundu. 62. görevle 5.900 altın, 3.100 XP ve dört rozet doğrulandı. Her koşuda 31 yerel istek vardı. Üç sesin oynatması tamamlandı. Beklenmeyen konsol hatası, işlenmemiş hata, promise reddi veya dış istek görülmedi.
- **Ağ sınırı.** Dış bağlantılar tarayıcı düzeyinde engellendi. CDN, harici font, görsel, API veya WebSocket isteği görülmedi. Fiziksel kablo veya kablosuz bağlantı kesilmedi. npm ve Chromium ilk kurulumları ayrı bir hazırlık adımıdır.
- **Hata denemeleri.** Geçersiz ana kopya ve sağlam yedek, çift bozuk kayıt, sıfırlama iptali, ileri sürümlü ana kayıt ve yedek, ikinci sekme, yarım görev, yenileme, yetersiz bakiye ve tamamen dolu harita sınandı. Yalıtılmış Chromium profilinde kota gerçekten dolduruldu. Erişim engeli SecurityError ile benzetildi. Bellek uyarısı, o sayfada oynayabilme ve yenilemede önceki kalıcı kayda dönme doğrulandı.
- **Görünürlük ve temizlik.** Ayrı bir Chromium penceresinde gerçek sekme değişiminde visible → hidden → visible gözlendi. Market artışı 5 TL'de durdu, ses öğeleri durakladı, dönüşte sayı aynı kaldı. Otomatik test, yenilemede gizlenen belgenin tutarını ve sesin durmasını da doğruladı. Yirmi modal ve sahne döngüsünde izlenen dinleyici ve interval sayısı artmadı, bekleyen market tekrar zamanlayıcısı kalmadı. Tek canvas, üç ses ve üç görev noktası animasyonu gözlendi. Dört efekt CSS tabanlıdır. Uygulama ayrı Phaser tween üretmez.
- **Ses ve grafik hataları.** Eksik ve bozuk OGG ile oyun sessiz sürdü. Eksik zorunlu yol görseli başarı olarak bildirilmedi. Olumsuz testlerin özellikle engellediği dosya istekleri normal akış dışında değerlendirildi. Oynatma, sıfırdan büyük played süresi ve ended gözlendi. İşitsel kalite elle değerlendirilmedi.

### Görsel inceleme ve sunum

Üretim Chromium görüntüleri 1366×768, 800×600 ve 844×390 boyutlarında tekrar alındı. [Görsel arşiv](stage4/REVIEW.md) ile 97 kare karşılaştırıldı. İlk koşuda kutlama karesi ayrıca tamamlandı. Son temiz koşuda 97 kare tek seriden elde edildi. Her iki karşılaştırmada da aynı altı kare farklı çıktı. 91 dosyanın SHA-256 değeri aynıydı. Farklı olanlar üç boyuttaki yeni ev ve kasaba kareleriydi. Yerleştirme sırasında farklı bina ölçekleri görüldü. Kontrollerin kesildiği veya grafiklerin kaybolduğu bir kare saptanmadı.

Menü, öğretici, şehir seviyeleri, dokuz görev şablonu, yanlış ve ipucu satırları, ödül, kutlama, inşa ve ses penceresi incelendi. Küçük yatay ekranda üç ürün, kasa ve ipucu birlikte okunabiliyor. Park ölçüleri hücreleri örtmüyor. Raporun son beş işaretleri ve rozet adları görünüyor. Klavye odağı, modal arkası, hareket azaltma ve dokunma emülasyonu geçti. Fiziksel telefon ya da tablet provası yapılmadı.

[Sunum provası](DEMO_GUIDE.md) ayrı bir anonim profilde arayüzden zamanlanarak 270 saniyede tamamlandı. Dokuz görev ve üç yeni yapı sonunda 600 altın, 450 XP ve dört rozet vardı. Park önerisi ve 6/7 bağımsız park çözümü görüldü. Yenileme sonrası durum korundu.

### Varlık ve teslim denetimi

Yerel orijinal ZIP arşivlerindeki 12 Tiny City, 17 Tiny Town ve 3 Interface Sounds girdisi, arşiv özetleri ve üç özgün CC0 lisans metni [manifest](../src/data/assets.json) ile karşılaştırıldı. Beş PNG ve üç OGG üretim çıktısında aynı özetleri verdi. Phaser ve EventEmitter3 MIT metinleri, satır sonları ve dış boşluklar normalleştirilerek kurulu paketlerle eşleştirildi. [Seçim ve kaynak envanteri](ASSETS.md).

### Teknik kabul

Kullanıcının Aşama 5 için tanımladığı teknik kabul ölçütleri Windows ve Chromium üzerinde karşılandı. Bilinen açık kritik veya yüksek öncelikli hata yok. Denenen görevler erişilebilirdi ve görev başına yalnızca bir kez ödül alındı. Yukarıdaki zaman aşımı gözlemleri ve [sınırlamalar](KNOWN_LIMITATIONS.md) dikkate alınmalı.

- Temiz kopyada üretilen 13 çalışma dosyası `dist/` altında teslim edilir. Kaynak, testler, sürüm kilidi, lisanslar, görsel arşiv ve belgeler Git dosyalarından gelir. [Başka bilgisayarda çalıştırma](../README.md) ve [mimari](ARCHITECTURE.md) belgelenmiştir.
- Teslim için yerel ZIP yolu `delivery/MathCity-v2.0.0.zip`, sürüm etiketi `v2.0.0`. Git etiketi, paket doğrulandıktan sonra son belge commit'ine verilir. Dışarıya yükleme yapılmaz.
- Linux ortamı yoktu. Çalıştırılmayan Linux, fiziksel mobil cihaz ve hoparlörden dinleme kontrolleri bu teknik sonuca dahil değildir. Gerçek öğrencilerle deneme yapılmadı.
