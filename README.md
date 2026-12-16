# MathCity

**v2.1.0** · [Kurulum](#kurulum) · [Oynanış](#oyuna-başla) · [Ekran görüntüleri](docs/v2.1.0/REVIEW.md) · [Demo akışı](docs/DEMO_GUIDE.md) · [Test sonuçları](PROGRESS.md)

MathCity, 5. ve 6. sınıf öğrencilerinin bir şehir kurarken kesirler, alan, çevre ve para işlemleriyle pratik yapabildiği Türkçe bir tarayıcı oyunudur. Tek oyunculudur. Hesap açılmaz, öğrenci adı istenmez. İlerleme kullanılan tarayıcıda kalır.

**Amacın köyünü Büyük Şehir’e dönüştürmek.** Matematik görevleriyle altın ve XP kazan. Evlerle nüfusu artır, park ve marketlerle herkesin ihtiyacını karşıla.

![Küçük Şehir ve Büyük Şehir hedefi](docs/v2.1.0/1366-small.png)

| Su yönetimi | Park tasarımı | Market yönetimi |
|:---:|:---:|:---:|
| ![İki kaptaki suyu birleştirme](docs/v2.0.2/800-W2.png) | ![Dikdörtgenin genişliği ve yüksekliği](docs/v2.0.2/800-measure.png) | ![Ürünler ve kasa](docs/v2.0.2/800-cash.png) |
| Kesirler ve litre | Alan ve çevre | Toplam, para üstü ve indirim |

## Oyuna başla

**Yeni oyun** ve **Öğreticiyle Başla** düğmelerine bas. Sarı ok haritada su deposunu gösterir. İstersen haritadaki bir görev noktasını veya başka bir konuyu seçebilirsin. Görev açmak ücretsizdir ve bina gerektirmez. İlk ödülünden sonra **Ev** düğmesini seçip haritada boş bir kareye dokun.

**Öğreticiyi Geç** şehir turunu kapatır. Her yeni görev türünde kontroller bir kez tanıtılır. **Geç** o anki anlatımı kapatır. Şehirde veya görevde **?** ile tekrar yardım alabilirsin. Bu yardım ipucu sayılmaz. [Öğretici adımları](docs/v2.0.2/REVIEW.md)

| Görev | Ne yapacaksın? |
|---|---|
| Su | Depodaki dilimleri seç, iki kaptaki suyu birleştir veya eksik litreyi ekle. |
| Park | 6×6 alanda iki karşı köşe seç. Alan, çevre veya iki hedefi birden sağlayan bir dikdörtgen oluştur. |
| Market | Siparişe göre sepeti doldur. Toplamı, para üstünü veya indirimli fiyatı ayarla. Hızlı değiştirmek için + veya − düğmesini basılı tut. |

**Kontrol et** cevabını değerlendirir. Takılırsan **İpucu** kullan. Görevi kapatırsan aynı seçimlere dönebilirsin. Başka konuya geçişi onaylarsan yarım görev bırakılır ve rapora eklenmez.

### Şehrini büyüt

Köyde 200 altın, bir ev ve 10 kişiyle başlarsın. Her yeni görevi tamamladığında 100 altın ve 50 XP kazanırsın. İpucuyla bitirilen görevler de hedeflere sayılır. **Hedefler** düğmesi eksikleri ve sıradaki öneriyi gösterir.

| Ulaşılacak seviye | XP | Her konudan görev | Toplam ev | Park | Market | Hizmet koşulu |
|---|---:|---:|---:|---:|---:|---|
| Kasaba | 150 | 1 | 2 | — | — | Yok |
| Küçük Şehir | 350 | 2 | 4 | 2 | — | Park kapasitesi tüm nüfusa yeter |
| Büyük Şehir | 750 | 5 | 6 | 3 | 2 | Her iki kapasite de tüm nüfusa yeter |

Her satırdaki koşullar birlikte sağlanınca seviye kendiliğinden yükselir. Ev 100 altın ve 10 kişi, park 150 altın ve 20 kişilik hizmet, market 250 altın ve 30 kişilik hizmet sağlar. Park Kasaba’da, market Küçük Şehir’de açılır. Nüfus arttıkça daha fazla hizmet gerekebilir.

**Yapı kaldır** ile kendi eklediğin bir yapıyı seçip onayla. Bedelini geri alırsın. Başlangıç evi, yollar ve görev noktaları korunur. Harita doluyken ve altının yokken de görev çözebilirsin.

**Büyük Şehir** ilk zaferindir. En kısa yollardan biri her konudan beşer görev, beş yeni ev, üç park ve iki markettir. Sonunda 250 altın kalır. **Serbest Oyuna Devam Et** ile aynı haritada oynayabilirsin. Hedefler → **Zaferi göster** ilk başarı anını açar. Hizmet açığı oluşsa da seviye ve rozetler korunur.

**Gelişim raporu** konu bazında gözlemleri, bir pratik önerisini ve dört rozeti gösterir. Menüdeki veya şehirdeki hoparlörle müzik ve efektleri ayrı ayarlayabilirsin. Müzik %20 ile başlar ve görevlerde yarıya iner. Tarayıcı otomatik çalmaya izin vermezse ilk etkileşimi bekler. Klavye için Tab, Enter ve Boşluk tuşlarını kullan. Park ve yapı yerleştirmede yön tuşları çalışır. Esc görev penceresini kapatır veya yerleştirmeyi iptal eder. Sistem hareket azaltma tercihi desteklenir.

## Kurulum

Git, Node.js **24.11.1** ve npm **11.6.2** ile başlayabilirsin. Depoyu ilk kez indiriyorsan aşağıdaki komutları çalıştır.

```sh
git clone https://github.com/alperenhakverdi/MathCity.git
cd MathCity
```

### Windows

[Kilit dosyası](package-lock.json) kullanılır. Komutları `package.json` bulunan klasörde çalıştır. Windows PowerShell'de aşağıdaki komutlar yürütme ilkesi değişikliği gerektirmez.

```powershell
npm.cmd ci
.\node_modules\.bin\playwright.cmd install chromium
npm.cmd run build
npm.cmd run preview
```

[http://localhost:4173](http://localhost:4173) adresini aç. Sunucu açık kalmalı. Durdurmak için Ctrl+C kullan. İlk kurulum ve tarayıcı indirmesi internet gerektirebilir. Varlık kontrolü Chromium'da PNG çözümlediği için yeniden derleme öncesinde Playwright tarayıcısı da hazır olmalı.

### Linux

```sh
npm ci
./node_modules/.bin/playwright install chromium
npm run build
npm run preview
```

Chromium'un sistem kütüphaneleri gerekir. [Linux kontrol betiği](scripts/ci.sh) temiz kurulum ve testleri çalıştırır. [Doğrulanan ortamlar](PROGRESS.md) belgesinde sürüme göre sonuçlar yer alır.

### Başka bir bilgisayarda ve çevrim dışı

GitHub’ın **Download ZIP** seçeneği yalnızca kaynakları içerir. Bu durumda yukarıdaki kurulum ve derleme adımlarını uygula. Ayrı hazırlanan teslim ZIP’inde ise `dist/` hazır gelir.

1. Teslim ZIP'ini yeni bir klasöre çıkar. Node ve npm sürümlerini kontrol et. Bağlantı varken o bilgisayarda `npm.cmd ci` çalıştır. Başka işletim sisteminden `node_modules` taşıma.
2. Teslimdeki hazır `dist/` klasörü için yeniden derleme gerekmez. Yalnız Git kaynaklarını aldıysan yukarıdaki Chromium kurulumu ve derlemeyi de tamamla.
3. İnternete ihtiyaç duymadan `npm.cmd run preview` çalıştır ve aynı tarayıcı profilinde daima `http://localhost:4173` adresine git. `dist/index.html` dosyasına çift tıklamak desteklenmez. Port doluysa uygulamanın kendi önceki önizlemesini kapat.
4. **Devam et** aynı profildeki şehri açar. Farklı bilgisayar, farklı tarayıcı, başka port, `127.0.0.1` ve gizli pencere aynı kaydı paylaşmaz. Tarayıcı verilerini temizlemek ilerlemeyi silebilir. Tek sekme kullan.

## Teknik yapı

Phaser 3.90.0 haritayı ve açılış manzarasını çizer. HTML/CSS kontrolleri tek oyun durumuna komut gönderir. Strict TypeScript ile yazılan matematik, görev üretimi ve ekonomi modülleri tarayıcıdan bağımsızdır. Vite üretim dosyalarını hazırlar. Sürümlü LocalStorage kaydı ana kopya ve yedek tutar.

Kural tabanlı uzman sistem önce matematiksel doğruluğu denetler. İpucu ve bağımsız çözüm bilgilerini her konuda ayrı tutar. Son beş tamamlamayı kullanır. Bir görevde iki geçerli yanlış olduğunda o konunun sonraki yeni görevine bir defalık destek sağlar. Bu gözlemler öğrenme düzeyi veya kavram yanılgısı teşhisi değildir.

v2.0.x kayıtları eski seviye ve tercihlerini koruyarak şema 2’ye geçer. Yeni kaydı eski sürümle açma. [Mimari ve kayıt kuralları](docs/ARCHITECTURE.md) · [Matematik sözleşmesi](PLAN.md) · [Müfredat eşleştirmesi](docs/MEB.md)

## Depo düzeni

| Dizin | İçerik |
|---|---|
| [src/domain](src/domain) | Matematik, görev üretimi, uzman sistem ve şehir kuralları |
| [src/app](src/app) | Merkezi oyun durumu, kayıt ve kurtarma |
| [src/game](src/game) ve [src/ui](src/ui) | Phaser sahneleri, ses ve etkileşimler |
| [public/assets](public/assets) ve [src/data](src/data) | Yerel görseller, sesler, manifest ve kural verileri |
| [tests](tests) ve [scripts](scripts) | Birim, entegrasyon, tarayıcı ve dosya kontrolleri |

## Test ve geliştirme

Üretim derlemesini ve tüm testleri doğrulamak için önizleme sunucusunu kapatıp proje kökünde şu komutları sırayla çalıştır.

```powershell
npm.cmd run check
npm.cmd run test:coverage
npm.cmd run test:e2e
```

Linux'ta `npm.cmd` yerine `npm` kullan.

| Komut | İşlev |
|---|---|
| `npm.cmd run dev` | Yerel geliştirme sunucusu. Kayıt alanı önizlemeden ayrıdır. |
| `npm.cmd run typecheck` | Strict TypeScript kontrolü |
| `npm.cmd run check:assets` | Manifest, lisans, kaynak, dosya özeti, PNG ve boyut kontrolü |
| `npm.cmd run test` | Vitest birim ve entegrasyon testleri |
| `npm.cmd run test:coverage` | V8 kapsamı ve her domain dosyası için en az %90 dal koşulu |
| `npm.cmd run build` | Varlık kontrolü ve üretim derlemesi |
| `npm.cmd run test:e2e` | Önceden derlenmiş üretim sürümü üzerinde Playwright |
| `npm.cmd run check` | Tip, varlık, Vitest ve derleme |
| `node tests/rehearsal.ts` | Dış istekler engellenmiş yeni Chromium profilinde tüm şablonlar ve tarayıcıyı yeniden açma |
| `node tests/rehearsal.ts --endurance` | Gerçek zamanlı en az 20 dakikalık oyun provası |

E2E 4173, kısa prova 4187 ve uzun prova 4186 portunda kendi sunucusunu başlatır. Önce ilgili portu boşalt. `node tests/rehearsal.ts --shots` görünür Chromium ile üç boyutta görüntü alır. Prova profilleri Git dışında `.work/` altında oluşturulur. Normal tarayıcı profiline yazılmaz.

## Kaynaklar ve sınırlar

Kenney Tiny City, Tiny Town ve Interface Sounds paketlerinden seçilen dosyalar ile Bobjt'nin *peacefull ville* müziği CC0 1.0 kapsamındadır. Bu lisanslar ilgili varlıklara aittir. Projenin kendi kaynak kodu için ayrı bir lisans belirtilmemiştir. [Kaynaklar ve özgün lisanslar](docs/ASSETS.md) ile [manifest](src/data/assets.json) depoda bulunur. [Phaser](public/phaser-license.txt) ve [EventEmitter3](public/eventemitter3-license.txt) MIT bildirimleri üretim paketine dahildir.

Oyun çevrim içi hesap, bulut yedeği veya cihazlar arasında eşitleme sunmaz. Bellek uyarısı varken yenileme son işlemleri kaybettirebilir. Eğitimsel etki ve yarışma uygunluğu ayrıca değerlendirilmelidir.

[4–5 dakikalık demo](docs/DEMO_GUIDE.md) · [Bilinen sınırlamalar](docs/KNOWN_LIMITATIONS.md) · [v2.0.0 test raporu](docs/FINAL_TEST_REPORT.md) · [Görsel karşılaştırmalar](docs/stage4/REVIEW.md)
