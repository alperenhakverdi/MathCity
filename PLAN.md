# MathCity — şehir gelişimi (v2.1.0)
16 Aralık 2026. Bu tasarım önceki v1.0 planının yerine geçer. Onaylı uygulama sırası IMPLEMENTATION_PLAN.md, aşama kanıtları PROGRESS.md içindedir. Kapsam değişikliği yalnız kullanıcı onayıyla.

## 1. Amaç
Türkçe, 5–6. sınıf öncelikli, tek oyunculu, tarayıcıda çalışan 2D şehir kurma ve matematik oyunu. Öğrenci görsel matematik problemlerini çözer, altın/XP kazanır ve şehrini büyütür. Kural tabanlı uzman sistem olası hata örüntülerini saptar, ipucu ve sonraki görev önerir. Matematiksel doğruluk ile eğitimsel etkinlik ayrı konudur; teknik test için gerçek öğrenci verisi gerekmez, öğrenme etkisi doğrulanmış değildir. 2025 Eğitim Teknolojileri şartnamesi 2.4.1/2.4.2 ve 2.2.1 ile konu ilişkisi vardır; 2027 uygunluğu, özgünlük ve güncel müfredat eşleştirmesi ayrıca incelenir.

## 2. Sabit kapsam (yeni özellik ekleme)
- 10×10 kare harita, sabit kamera, 3 inşa edilebilir tür (ev, park, market), 3 sabit görev noktası, başlangıç evi ve sabit yol. Tek grafik stili (2D top-down pixel art).
- 3 mini oyun, her biri 3 zorluk şablonu = 9 şablon; parametreler deterministik olarak değişir. 4 şehir seviyesi, 4 rozet, yalnız altın ve XP.
- 3 ana ekran: başlangıç (yeni oyun/devam/ayar), şehir (inşa, görev penceresi, mini öğretici, ayarlar), gelişim (yerel performans raporu). Görevler ayrı ekran değil modal/panel. Bir yerel anonim kayıt; tek kullanıcı, tek aktif sekme. Öğretmen raporu aynı cihazda okunur; merkezi sınıf paneli yok.
- Yok: Unity, 3D, Blender, izometrik, Tiled, fizik, karakter, trafik, kamera kaydırma/zoom, dinamik ekonomi, NPC, multiplayer, online hesap, React, backend, DB, LLM, BKT, API, reklam, telemetri, PWA, karmaşık sürükle-bırak, toplu yıkma/taşıma, dışa/içe aktarma, çoklu profil. Yeni varlık türü, oyun ekranı, sistem ekleme yok.
- Ana döngü: görev noktası seç → etkileşim → kontrol/ipucu → tamamla → altın/XP → isteğe bağlı inşa → sonraki görev. Görev erişimi bina sahipliğine, para miktarına veya şehir doluluğuna bağlı değil. Yanlış cevap cezasız; süre sınırı yok. Kapatınca görev, seçimler, denemeler ve ipucu korunur. Konu değişikliği onayla gerçekleşir. Bırakılan görev ödüle veya rapora girmez. Dördüncü seviyede oyun kazanılır ve serbest oyun açılır. Oyun seviyesi öğrenme seviyesi değildir.

## 3. Harita ve ekonomi
Koordinatlar sıfır tabanlı (x,y), 0..9. Sabit yol y=4, tüm x. Görev noktaları (1,1) su, (4,1) park/geometri, (7,1) market; tıklanabilir ve inşaya kapalı. Başlangıç evi (2,6), ücretsiz. Diğer 86 hücre başlangıçta boş. Görev noktaları grafik yoksa etiketli pin, şehir yapısı sayılmaz. Yapılar tek hücre. Haritadan bağımsız mini oyun grid'i. Görev noktaları her zaman erişilir; kilitli inşaat türleri görev açılmasını etkilemez.
Başlangıç 200 altın / 0 XP. Ev 100, park 150, market 250. Ev köyde, park kasabada, market küçük şehirde açılır. Başlangıç seviyesi Köy. XP yalnız ilk kez bitirilen benzersiz görevden +50; altın +100. İpucuyla çözüm aynı oyun ödülü, fakat raporda destekli. Tek aktif göreve dönüş aynı kimliği korur. Yinelenen gönderime ödül yok. Tamamlanan görevi tekrar açma yok. Yeni ücretsiz pratik oluşturulduğunda monoton sayaçtan kimlik ayrılır. Bırakılan kimlik yeniden kullanılmaz. Görev başlatmak para harcamaz. İnşaat atomik: boş, sınır içi, uygun ve kilitsiz hücre + yeterli altın. Geçersiz işlemde state değişmez. XP geri gitmez. Para ve sayaçlar güvenli tamsayı; güvenli üst sınırda yeni ödül verilmeden açık hata/oturum sıfırlama seçeneği. Rozetler: ilk görev, ilk yeni inşaat, üç mini oyunda en az bir tamamlanmış görev, Küçük Şehir. Bir defa, ek ödül yok. Sabit başlangıç evi inşaat rozeti kazandırmaz.

### Dört kalıcı seviye

Amaç matematik görevleriyle köyü Büyük Şehir'e dönüştürmek. Eşikler birikimli alt sınırlardır. Su, park ve market görevleri en baştan erişilebilir. Her tamamlanma, ipucu kullanımından bağımsız olarak kendi konusuna bir kez eklenir. Açık, bırakılmış veya yanlış cevaplanmış görev sayılmaz.

| Ulaşılacak seviye | XP | Her konudan görev | Toplam ev | Park | Market | Hizmet koşulu |
|---|---:|---:|---:|---:|---:|---|
| Kasaba | 150 | 1 | 2 | — | — | Yok |
| Küçük Şehir | 350 | 2 | 4 | 2 | — | Park kapasitesi tüm nüfusa yeter |
| Büyük Şehir | 750 | 5 | 6 | 3 | 2 | Her iki kapasite de tüm nüfusa yeter |

Başlangıç evi dahil her ev 10 kişi, park 20 ve market 30 kişilik hizmet sağlar. Eksik kapasite sıfırın altına inmez. Gereken ek bina sayısı açığın birim kapasiteye bölünüp yukarı yuvarlanmasıyla bulunur. Sıfır nüfusta oran sıfırdır. Diğer durumlarda yüzde en yakın tamsayıya yuvarlanır ve 100 ile sınırlanır. Geçişte gerçek kapasite karşılaştırılır. Nüfus evden hesaplandığından ikinci kez hedef sayılmaz. İlerleme göstergesi farklı koşulları sayar. Hedefler menüsü bir sonraki erişilebilir eylemi önerir.

Park Kasaba’da, market Küçük Şehir’de açılır. Yalnız sonradan yerleştirilen yapılar onayla kaldırılır. Tam fiyat aynı işlemde iade edilir. Görev, XP, rozet veya ek gelir üretilmez. İade sırasında Küçük Şehir açılırsa seviye hemen korunur, rozeti sonraki başarılı inşaat veya görev verir. Kazanılmış hiçbir seviye ya da rozet geri alınmaz.

İlk Büyük Şehir zaferi yapı sayıları ve üç tamamlanma sayısıyla saklanır. Zaferi tekrar görüntülemek serbest oyunun güncel verilerini değiştirmez. 15 görev ve 5 yeni ev, 3 park, 2 market ile 750 XP ve 250 altın kalır.

## 4. Mini oyunlar ve matematik sözleşmesi
Üç ekran şablonu, tıklama, +/- ve klavye erişimi; drag gerekmez. Görevleri tamamlamak için ekranda nesne/alan/miktar seçimi gerekir; salt çoktan seçmeli test değil. Aşağıdaki değerler eğitim tasarım önerisidir, şablonları uygulamadan önce güncel resmî 5–6. sınıf kazanımlarıyla kaynaklı eşleştirme zorunlu.

| ID | Görsel etkileşim | Parametre ve doğru koşul |
|---|---|---|
| W1 | Su kabında dilim seç | d=2..6, n=1..d-1. d eş bölme içinde n dolu parça seçilmesi. |
| W2 | İki kaptaki suyu ortak bölmeli depoda birleştir | d1,d2=2..8; EKOK L<=12; n1,n2 pozitif, n1/d1+n2/d2 <=1; L dilimden n1*L/d1+n2*L/d2 dilim seç. |
| W3 | Depoya eksik suyu ekle | d=2..8, n=1..d-1, birim q=10..50 tam litre; kapasite d*q, mevcut n*q; ekleme (d-n)*q. +/- q ve görsel doluluk. |
| G1 | 6×6 grid'de park dikdörtgeni seç | a,b=1..5; hedef alan a*b; benzersiz bitişik tek dolu dikdörtgen; her uygun boyut/orientasyon kabul. |
| G2 | Park çitini planla | a,b=1..5; hedef çevre 2*(a+b); 6×6'da her uygun tek dolu dikdörtgen kabul. |
| G3 | Hem alan hem çevre koşuluyla park yap | a,b=1..5; alan a*b ve çevre 2*(a+b); tüm geçerli yerleşimler kabul. |
| M1 | Ürünleri sepete yerleştir | 1..3 ürün türü, her fiyat 5..30 TL (tam TL), hedef adet 1..5/tür; adetler hedefe eşit ve toplam doğru; toplam ayrı +/- 1 TL. |
| M2 | Kasadan para üstü ver | 1 ürün, fiyat 5..30 TL, adet 1..3, ödeme toplam+5..30 TL; para üstü ödeme-toplam; +/- 1 TL ve görsel para. |
| M3 | İndirimli fiyatı oluştur | fiyat 20..100 TL, 20'nin katı; indirim %10,20,25,50; ödenecek tutar fiyat*(100-yüzde)/100, tam TL. |

G görevlerinde iki köşe seçimi (veya klavyeyle grid), hesaplanan boyut görünür, aynı köşe tek hücre. Seçili hücreler sınır içi, koordinat tekil; seçilen dikdörtgenin alanı/çevresi doğrudan hesaplanır. W görevleri eşit dilim, kapasite üst sınırı; M görevlerinde para tamsayı kuruş (ekranda TL), negatif/NaN/Infinity ve sınır dışı input geçersiz. Geçersiz girdi performansı ve denemeleri etkilemez. Geçerli yanlış deneme ve ipucu mekanizmasını günceller. Market miktar düğmeleri basılı tutmayı destekler. Hedef üretimi 1–5 olsa da 6×6 içinde her geçerli dikdörtgen kabul edilir. Kesir domain'i EBOB, EKOK ve güvenli tamsayı çapraz çarpım; eş değer kesirler matematikte aynı kabul, UI yalnız dilim/ölçü seçimi. Ondalık veya serbest metin giriş kapsam dışı. Her şablonun geçerli parametre seti sonlu, üretici yalnız geçerli setten seed ile seçim yapar. Aynı seed+şablon aynı görev parametresi; referans üretici ve doğrulayıcı ayrı. Örnekler: W2 1/2+1/4=3/4 (4 dilimden 3); W3 400L 3/8 için 250L, ayrıca 800L 3/8 için 500L (bu örnek üretim sınırı dışında; domain testi olarak kullanılabilir); G3 alan 12 çevre 14 → 3×4 veya 4×3; M3 80 TL %25 → 60 TL.

## 5. Kural tabanlı uzman sistem
Saf TS, öğrenci eğitimi veya veri seti yok. Bilgi tabanı: şablon id, konu, düzey (1..3), parametre, hata adayları, ipucu metinleri, kural id/öncelik/gerekçe. JSON yalnız veri; eval yok. Matematik kontrolü önce; geçersiz giriş ve doğru cevap hata analizi dışında. Yanlış sonuç birden çok kalıpla örtüşürse genel ipucu; tek eşleşme olsa da olası hata olarak ifade edilir. W2: (n1+n2)/(d1+d2) ile eşleşiyorsa pay/payda ayrı toplama adayı; 1/2+1/4 örneğinde 2/6 UI'daki 4 dilime çevrilemediğinden bu örüntü o görevde gözlenemez (sisteme tespit edilmiş gibi yazma). W3: mevcut miktarı tekrar ekleme → dolu/boş karışıklığı adayı. G1/G2: alan ve çevre hedefini karıştırma adayı (yalnız yanlış sonuç ve alternatif eşleşme); M2: ödeme yerine toplam/para üstü karışıklığı; M3: indirim miktarını son fiyat olarak seçme. Tanımlanmamış hatada konuya özgü genel görsel ipucu. Doğru cevaptan önce cevap gösterilmez; destek için örnek/çizim. Hatalar kesin kavram yanılgısı teşhisi değildir.
Her konuda ayrı seviye ve son 5 tamamlanmış görev özeti; başlangıç zorluk 1. İlk geçerli gönderim doğru ve ipucusuzsa bağımsız doğru. İlk gönderim yanlış veya herhangi bir ipucu kullanılmışsa destekli/bağımsız olmayan. Son 5'ten az gözlem → seviye sabit, raporda yetersiz gözlem; 5 gözlemde 4 veya 5 bağımsız doğru → +1, 0..2 → -1, 3 → aynı; 1..3 sınırı. Her tamamlamada en fazla bir seviye değişimi. Aynı görevde art arda iki geçerli yanlış → görsel temel ipucu ve konuya özel tek bekleyen destek. Bu görev tamamlandığında kalıcı düzey değişmez. Destek aynı konunun sonraki yeni görevi oluşturulurken bir kez tüketilir (kalıcı düzey −1, alt sınır 1). Konu değişimi, yenileme ve yarım göreve dönüş desteği silmez. Bir görevde doğru sonrası tamamlanır; yanlış serisi sıfırlanır. İpucu kullanımını state'e kaydet. Öğrenci istediği konuyu seçer; sistem öneri olarak konu seçebilir: en az 5 gözlemli konularda son beşte en düşük bağımsız başarı, eşitlikte W,G,M; yeterli veri yoksa en az gözlemli konu. İlk deneme ve toplam tamamlanma ayrı raporlanır; puanlar bilimsel ölçüm değil. Rapor: konu başına tamamlanma, ilk denemede bağımsız doğru/toplam, ipuçlu tamamlanma, son 5, öneri gerekçesi. Sıfır gözlemde yüzde yerine —. Takma ad bile zorunlu değil; kişisel veri yok. Tüm sayaçlar ve son 5 özet dışında geçmiş tutulmaz.

## 6. Görsel tasarım, asset sözleşmesi, ses
Ana paket Kenney Tiny City (https://kenney.nl/assets/tiny-city); tamamlayıcı Tiny Town yalnız stil uyumu ve gerçek dosya gereksinimi halinde (https://kenney.nl/assets/tiny-town). Efekt paketi Interface Sounds (https://kenney.nl/assets/interface-sounds). Arşivler incelendi. Doğrulanmış parçalar tek hücrelik 32×32 PNG olarak önceden birleştirilebilir. Kaynak ve çıktı hash değerleri ayrı tutulur. CC0 kaynak lisansı kurulumda orijinal arşivle doğrulanmalı; kaynak, lisans kopyası ve dosya hash kaydedilmeli. v2.0.2 ile [bir yerel CC0 parça](docs/ASSETS.md) eklendi. Kayıtta müzik düzeyi yoksa %20 kullanılır. Genel sessize alma müzik ve efektleri kapsar. HTML/CSS panel ve sistem fontu; Türkçe harfler görünür. 16×16 kaynak uygunsa 32×32 mantıksal tile, pixelArt true, nearest, sabit kamera. 10×10 grid 320×320 mantıksal canvas, panel CSS; masaüstünde tam sayı ölçek, dar ekranda okunabilir ve gerekirse scroll; 1366×768 birincil, 800×600 ve 844×390 yatay smoke. Dokunma/tıklama ve klavye alternatifleri (HTML grid düğmeleri veya eşdeğer klavye kontrollü koordinatlar). Renk tek gösterge değil. Metin/etiket/border ile seçim. Görsel gösterim, input ve doğrulama aynı state.
Zorunlu asset id'leri: ground, road, house, park, market, soundClick, soundSuccess, soundBuild (sesler opsiyonel graceful mute). Görev pinleri ve mini oyun su/ızgara/para göstergeleri CSS/SVG/Phaser Graphics; ayrı dosya gerektirmez. Bina eksikse önce aynı ana pakette uyumlu görsel ve etiket; yoksa önceden kabul edilmiş basit programatik şekil+etiket fallback; manifest bunu açıkça kaydeder. Bina görünümü karışıyorsa asset seçimini durdur, kontakt sayfasında incele. Gerçek dosya adı/sprite indeksini uydurma. Manifest: id, tür, path veya programmaticFallback, sourceURL, license, archive/originalFile, sha256, width/height, required. Script gerçek dosya, case-sensitive path, path traversal, duplicate id, PNG decode/boyut, referanslar ve kaynak/lisans alanı kontrolü yapar. Ses decode tarayıcı smoke; başarısızsa sessiz çalış ve uyarı, tekrar denemeyle kilitlenme yok. Kritik eksikte ve geçerli fallback yoksa build bloklanır. Tek origin, CDN yok.
Dört efekt: bina pop (scale), altın/XP kısa sayım, görev pin bounce, seviye kutlaması (basit fade/scale). Animasyon state'i değiştirmez, kesilirse son görünüm state'ten çizilir; reduced-motion ile anında geçiş. Tıklama, başarı ve inşaat efektleri ilk etkileşimle etkinleşir. Yanlış cevapta görsel geri bildirim verilir. v2.0.2 müziği tarayıcı izin verirse menüde, aksi halde ilk etkileşimle başlar. Yalnızca müzik döngüde çalar.

## 7. Teknik mimari
Phaser 3.90.0 sabit (4.x API yok), TypeScript strict, Vite, HTML/CSS, LocalStorage, Vitest, Playwright, Git/npm. Uyumlu Node ve npm sürümlerini koru. package.json, .nvmrc ve lockfile ile sabitle, npm ci ile doğrula. @types/node ve @vitest/coverage-v8 geliştirme için onaylı. Gereksiz paket ekleme. `base:'./'`, asset URL BASE_URL ile; yerel HTTP build, file:// ve PWA yok. İlk kurulum internet gerektirebilir; önceden hazırlanmış build ve sabit localhost origin/port ile ağsız demo. Dev/preview farklı origin kayıt paylaşmaz.
```
src/domain/{math,missions,rules,city,progress,types}.ts
src/app/{store,save}.ts
src/game/{BootScene,CityScene,audio}.ts
src/ui/{art,guide,missionPanel,park,market,report}.ts
src/main.ts (menü, ayarlar, şehir ve olay bağlantıları)
src/style.css (yerleşim ve dört görsel efekt)
src/data/{rules,assets}.json
scripts/check-assets.mjs
tests/{unit,integration,e2e}/
tests/rehearsal.ts
public/assets/
README.md PLAN.md AGENTS.md CLAUDE.md IMPLEMENTATION_PLAN.md PROGRESS.md docs/
```
Tek GameState, dispatch ile saf domain geçişleri, doğrulanmış action. UI sadece state okur ve komut yollar. Render idempotent, scene shutdown listener/tween temizliği. Ödül ve görev kapanışı tek state geçişi, aynı görev id iki kez tamamlanamaz; hızlı çift tıklama state kontrolünde reddedilir. Aktif görev id monoton sayaç, yalnız aktif id kabul; tamamlanmış son id/next id korunur; ayrı sınırsız ödül geçmişi gereksiz. Inşa, görev, ekonomi, kural, rapor domain bağımsız; Phaser/DOM/Storage import etmez. Kural önceliği ve gerekçeleri test edilebilir. JSON schema alanlarını runtime kontrol et; unknown/unsafe input reddedilir; kullanıcı metni innerHTML ile eklenmez.

## 8. Kayıt ve kurtarma
v2.0.1 kontrol öğreticisi için aynı kayıtta tamamlanan ve geçilen anlatımlar da tutulur. Eski kayıtlarda bu alan yükleme sırasında oluşturulur. [Yönlendirme davranışı](docs/v2.0.1/REVIEW.md)

Tek anonim profil, schemaVersion=2 (v2.0.x şema 1 kayıtlarını toplam sayaçlarla taşır, kazanılmış XP seviyesini korur), primary+backup LocalStorage; tam snapshot: city, coins, xp, activeMission (kimlik, seed, parametre, geçerli görsel seçim, deneme/ipucu ve iki yanlış durumu), next id, son biten id, konu özetleri ve bekleyen destekler, rozet, ayar. Yeni görev, geçerli seçim, ipucu, geçerli gönderim, kapatma, bırakma, başarı, inşa ve ayar sonrası kaydet. Geçerli seçimi yeniden yükle. İlk önce eski geçerli primary'yi backup'a yaz, ardından yeni primary'yi tek setItem; backup yazımı hatasında eski primary korunur, açık uyarı, RAM'de devam. Load: primary şema+invariant kontrolü, geçersizse geçerli backup'ı açık uyarıyla sun; ikisi geçersizse onaylı yeni oyun. İleri schema sürümü ezilmez. Reset onaylı; önceki kayıt silineceği açık. Storage disabled/quota hatasında bellekte devam, yenilemeden önce uyarı; kaydedilemeyen veriyi kurtaracağımızı iddia etme. Bir aktif sekme sözleşmesi: storage event ile ikinci sekmeden değişiklik algılanırsa yazmayı durdur ve yeniden yükleme iste; tam eşzamanlı sekmeler arası atomiklik kapsam dışı, kullanıcıya tek sekme uyarısı. Sabit origin korunmalı. Export/import yok. Testlerde bozuk kayıt, eski yedek, ileri sürüm ve başarısız yazma zorunlu.

## 9. Test sözleşmesi
Komutlar Aşama 0'da tanımlanır: `npm run typecheck`, `npm run check:assets`, `npm run test` (Vitest run), `npm run build`, `npm run test:e2e` (Playwright Chromium, üretim build üzerinde). `npm run check` ilk dört komutun tamamı. CI temiz npm ci + check + E2E; Linux case-sensitive kontrol, yerel Windows hedef smoke. Test fixture'ları anonim/sentetik, sabit seed. Matematik beklentileri elle veya bağımsız oracle ile; test edilen fonksiyonu beklenen sonucu üretmek için kullanma. Kritik domain branch coverage >=90% hedef; sayı tek başına kalite kanıtı değil.

| Alan | Zorunlu senaryolar |
|---|---|
| Matematik | 9 şablonda doğru/yanlış/sınır; eşdeğer kesir, sıfır payda, taşma, kapasite, farklı geçerli dikdörtgen, alan/çevre, doğru para üstü/indirim, geçersiz input |
| Üretim | 9×100 sabit seed=900 örnek, bağımsız doğrulama, çözülebilirlik, aynı seed aynı parametre, id benzersiz, ipucu uyumu; ek uç değerler |
| Kurallar | 0..5 gözlem, 4/5 yükselme, 2/5 düşme, 3/5 sabit, min/max, iki yanlışta sabit düzey, yenileme, konu değişimi ve yarım göreve dönüşte desteğin korunması ve ilgili yeni görevde tek tüketim, ipucu ayrımı, çakışan/bilinmeyen hata, doğru cevap önceliği, konu izolasyonu, yetersiz gözlem |
| Ekonomi | Tam/yetersiz bakiye, negatif engeli, kilit, XP 150/350, rozet tek, çift gönderim, yenileme sonrası eski id, ücretsiz görev, dolu harita |
| Harita | Köşe/sınır, yol ve görev pinine inşa reddi, dolu hücre, dokunma/klavye, modal haritayı kapatır, resize |
| Kayıt | Yeni/yenile, görev ortası ve geçerli seçim, ödül sonrası, bozuk JSON, yanlış şema, ileri sürüm, backup, quota/disabled, reset iptal, diğer sekme bildirimi |
| Asset/UI | Gerçek dosya/hash, path case, boyut, eksik zorunlu, fallback, bozuk ses, Türkçe, ekran boyutları, klavye/fokus, modal kapanışı, market basılı tutma ve bırakma (klavye, fare, dokunma), gerçek ekran incelemesi |
| Efekt/ses | İlk jest, mute, ayar kaydı, sahne tekrar açılması, animasyon kesintisi, reduced-motion, eksik ses |
| E2E | Yeni oyun→öğretici→su yanlış→ipucu→doğru→ödül→ev inşa→yenile→rapor; G ve M doğru/yanlış; XP kilitleri; sıfır para; çift tık; offline yerel build |
| Dayanıklılık | 20 dk gerçek demo, 100 otomatik domain işlemi, 20 modal geçişi; işlenmemiş exception/promise yok; dış origin isteği yok; listener sayısı artmamalı |

Yayın kapısı: zorunlu testlerin tümü yeşil, kritik/yüksek bilinen hata 0 (çökme, yanlış matematik, kayıt/ödül kaybı, erişilemeyen görev, zorunlu lisans eksikliği). Skip/fixme, flaky retry ile gizleme yok. Görsel kalite, ses, gerçek referans Windows cihazda elle prova; ölçümler raporda, kanıtlanmadan performans iddiası yok. Test raporu komut, tarih, sürüm, ortam, geçiş/başarısızlık, açık sorun ve yeniden üretim adımları. Öğrenciler üzerinde eğitim etkisi testi teknik kabul koşulu değil.

## 10. Tamamlanan v2.0 aşamaları ve geçiş kapıları
0. İskelet, uyumlu bağımlılıkların sabitlenmesi, test scripts, asset indir/manifest/kontakt sayfası, boot smoke. Gerçek asset görmeden kod yolu yazma.
1. Önce kazanım eşleştirmesi. Saf domain matematik 9 şablon, görev üretici, kurallar, ekonomi ve kayıt. Önce birim testleri, sonra uygulama.
2. Dikey dilim: şehir + ev inşa + W mini oyunu + ödül + kayıt + yerel rapor. İlk uçtan uca akış yeşil olmadan ek özellik yok.
3. G ve M mini oyunları, 3 matematik zorluğu/3 yapı/4 rozet; tüm görevleri test et.
4. CSS görsel düzen, dört efekt, üç ses, klavye/dokunma ve hata uyarıları. Yeni özellik ekleme.
5. Final check, E2E, offline prova, gerçek test raporu, kaynak/lisans listesi, build ve Git etiketi. Yalnız doğrulanmış özellikleri sun.
Her aşamada küçük değişiklik ve ilgili test, npm run check, ilgili E2E, Git commit. Her aşama sonunda açık sorun raporu. Kullanıcı onayı olmadan sonraki aşamaya geçme. Kritik engel çözülmeden devam etme. Son aşama öncesi görsel cilaya takılma; öncelik matematik doğruluğu ve çalışan döngü.

## 11. Açık işler
Bu dosya geliştirme ve test planını tamamlar, ürünün hazır olduğunu göstermez. Aşama sonuçları PROGRESS.md içinde. Güncel şartname, geçmiş finalist özgünlüğü, matematik öğretmeniyle içerik ve müfredat kontrolü açık. Teknik ve eğitimsel sonuçlar doğrulanmadan iddia edilmez.
