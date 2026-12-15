# MathCity v2.0.2

MathCity, 5. ve 6. sınıf öğrencilerinin bir şehir kurarken kesirler, alan, çevre ve para işlemleriyle pratik yapabildiği Türkçe bir tarayıcı oyunudur. Tek oyunculudur. Hesap açılmaz, öğrenci adı istenmez. İlerleme kullanılan tarayıcıda kalır.

![Küçük şehir ve inşaat seçenekleri](docs/stage4/after/1366-city.png)

## Oyuna başla

**Yeni oyun** ve **Öğreticiyle Başla** düğmelerine bas. Sarı ok haritada su deposunu gösterir. İstersen haritadaki bir görev noktasını veya başka bir konuyu seçebilirsin. Görev açmak ücretsizdir ve bina gerektirmez. İlk ödülünden sonra **Ev** düğmesini seçip haritada boş bir kareye dokun.

**Öğreticiyi Geç** şehir turunu kapatır. Her yeni görev türünde kontroller bir kez tanıtılır. **Geç** o anki anlatımı kapatır. Şehirde veya görevde **?** ile tekrar yardım alabilirsin. Bu yardım ipucu sayılmaz. [Görseller ve eski kayıtlar](docs/v2.0.1/REVIEW.md)

| Görev | Ne yapacaksın? |
|---|---|
| Su | Depodaki dilimleri seç, iki kaptaki suyu birleştir veya eksik litreyi ekle. |
| Park | 6×6 alanda iki karşı köşe seç. Alan, çevre veya iki hedefi birden sağlayan bir dikdörtgen oluştur. |
| Market | Siparişe göre sepeti doldur. Toplamı, para üstünü veya indirimli fiyatı ayarla. Hızlı değiştirmek için + veya − düğmesini basılı tut. |

**Kontrol et** cevabını değerlendirir. Takılırsan **İpucu** kullan. Görevi kapatırsan aynı seçimlere dönebilirsin. Başka konuya geçişi onaylarsan yarım görev bırakılır ve rapora eklenmez.

Her tamamlanan yeni görev 100 altın ve 50 XP kazandırır. Başlangıçta 200 altın ve bir ev vardır. Ev 100 altın, park 150 altın, market 250 altındır. 150 XP ile kasaba ve park inşaatı, 350 XP ile küçük şehir ve market inşaatı açılır. Yapı seçip boş bir kareye yerleştir. Altın bitse veya harita dolsa da görevler sürer.

**Gelişim raporu** konu bazında gözlemleri, bir pratik önerisini ve dört rozeti gösterir. Menüdeki veya şehirdeki hoparlörle müzik ve efektleri ayrı ayarlayabilirsin. Müzik %20 ile başlar ve görevlerde yarıya iner. Tarayıcı otomatik çalmaya izin vermezse ilk etkileşimi bekler. Klavye için Tab, Enter ve Boşluk tuşlarını kullan. Park ve yapı yerleştirmede yön tuşları çalışır. Esc görev penceresini kapatır veya yerleştirmeyi iptal eder. Sistem hareket azaltma tercihi desteklenir.

## Kurulum

Doğrulanan sürümler Node.js 24.11.1 ve npm 11.6.2. [Kilit dosyası](package-lock.json) kullanılır. Komutları `package.json` bulunan klasörde çalıştır. Windows PowerShell'de aşağıdaki komutlar yürütme ilkesi değişikliği gerektirmez.

```powershell
npm.cmd ci
.\node_modules\.bin\playwright.cmd install chromium
npm.cmd run build
npm.cmd run preview
```

[http://localhost:4173](http://localhost:4173) adresini aç. Sunucu açık kalmalı. Durdurmak için Ctrl+C kullan. İlk kurulum ve tarayıcı indirmesi internet gerektirebilir. Varlık kontrolü Chromium'da PNG çözümlediği için yeniden derleme öncesinde Playwright tarayıcısı da hazır olmalı.

Linux üzerinde eşdeğer komutlar `npm ci`, `./node_modules/.bin/playwright install chromium`, `npm run build` ve `npm run preview`. Chromium'un sistem kütüphaneleri gerekir. Linux için [kontrol betiği](scripts/ci.sh) bulunur. Gerçekte sınanan ortamlar [sonuç raporunda](docs/FINAL_TEST_REPORT.md) belirtilir.

### Başka bir bilgisayarda ve çevrim dışı

Açılış, müzik ve öğretici iyileştirmeleri için v2.0.2 paketini kullan. [Görüntüler ve doğrulama](docs/v2.0.2/REVIEW.md)

1. Teslim ZIP'ini yeni bir klasöre çıkar. Node ve npm sürümlerini kontrol et. Bağlantı varken o bilgisayarda `npm.cmd ci` çalıştır. Başka işletim sisteminden `node_modules` taşıma.
2. Teslimdeki hazır `dist/` klasörü için yeniden derleme gerekmez. Yalnız Git kaynaklarını aldıysan yukarıdaki Chromium kurulumu ve derlemeyi de tamamla.
3. İnternete ihtiyaç duymadan `npm.cmd run preview` çalıştır ve aynı tarayıcı profilinde daima `http://localhost:4173` adresine git. `dist/index.html` dosyasına çift tıklamak desteklenmez. Port doluysa uygulamanın kendi önceki önizlemesini kapat.
4. **Devam et** aynı profildeki şehri açar. Farklı bilgisayar, farklı tarayıcı, başka port, `127.0.0.1` ve gizli pencere aynı kaydı paylaşmaz. Tarayıcı verilerini temizlemek ilerlemeyi silebilir. Tek sekme kullan.

## Teknik yapı

Phaser 3.90.0 haritayı ve açılış manzarasını çizer. HTML/CSS kontrolleri tek oyun durumuna komut gönderir. Strict TypeScript ile yazılan matematik, görev üretimi ve ekonomi modülleri tarayıcıdan bağımsızdır. Vite üretim dosyalarını hazırlar. Sürümlü LocalStorage kaydı ana kopya ve yedek tutar.

Kural tabanlı uzman sistem önce matematiksel doğruluğu denetler. İpucu ve bağımsız çözüm bilgilerini her konuda ayrı tutar. Son beş tamamlamayı kullanır. Bir görevde iki geçerli yanlış olduğunda o konunun sonraki yeni görevine bir defalık destek sağlar. Bu gözlemler öğrenme düzeyi veya kavram yanılgısı teşhisi değildir.

[Mimari ve kayıt kuralları](docs/ARCHITECTURE.md) · [Matematik sözleşmesi](PLAN.md) · [Müfredat eşleştirmesi](docs/MEB.md)

## Test ve geliştirme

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

E2E ve kısa prova kendi yerel sunucularını başlatır. Önce 4173 portunu serbest bırak. Uzun prova 4186 kullanır. Prova profilleri Git dışında `.work/` altında oluşturulur. Normal tarayıcı profiline yazılmaz.

## Kaynaklar ve sınırlar

Kenney Tiny City, Tiny Town ve Interface Sounds paketlerinden seçilen yerel dosyalar CC0 1.0 kapsamındadır. [Kaynaklar ve özgün lisanslar](docs/ASSETS.md) ile [manifest](src/data/assets.json) depoda bulunur. [Phaser](public/phaser-license.txt) ve [EventEmitter3](public/eventemitter3-license.txt) MIT bildirimleri üretim paketine dahildir.

Oyun çevrim içi hesap, bulut yedeği veya cihazlar arasında eşitleme sunmaz. Bellek uyarısı varken yenileme son işlemleri kaybettirebilir. Eğitimsel etki ve yarışma uygunluğu ayrıca değerlendirilmelidir.

[4–5 dakikalık demo](docs/DEMO_GUIDE.md) · [Bilinen sınırlamalar](docs/KNOWN_LIMITATIONS.md) · [Nihai test raporu](docs/FINAL_TEST_REPORT.md) · [Görsel karşılaştırmalar](docs/stage4/REVIEW.md)
