# MathCity v2.0 · Yazılım mimarisi

Uygulamanın üç ekranı başlangıç, şehir ve gelişim raporudur. Öğretici, görevler ve ayarlar yerleşik HTML dialog ile açılır. Katmanlar ve iş kuralları aşağıdaki dosyalarda bulunur.

| Sorumluluk | Kaynak | Sınır |
|---|---|---|
| Açılış ve şehir | [BootScene](../src/game/BootScene.ts), [CityScene](../src/game/CityScene.ts) | Phaser tek canvas kullanır. Şehir 320×320 mantıksal piksel, 10×10 hücredir. |
| Ekran ve komutlar | [main.ts](../src/main.ts), [index.html](../index.html) | Menü, ayarlar, modal geçişleri, harita düğmeleri ve ekran yenilemesi |
| Kontrol yardımı | [guide.ts](../src/ui/guide.ts) | Şehir ve görev için aynı açıklama alanı ve hedef işareti. Açık görevde adım mevcut görsel seçimden türetilir. |
| Görevler ve rapor | [missionPanel](../src/ui/missionPanel.ts), [park](../src/ui/park.ts), [market](../src/ui/market.ts), [report](../src/ui/report.ts) | Seçimleri ve özetleri gösterir, kullanıcı işlemlerini store'a iletir. |
| Tek durum | [store.ts](../src/app/store.ts) | GameState, GameAction, saf transition ve kalıcı yazmayı yöneten dispatch |
| Kalıcılık | [save.ts](../src/app/save.ts) | Şema, görev parametreleri, bütçe, konum ve ilerleme tutarlılığı |
| Matematik | [math](../src/domain/math.ts), [missions](../src/domain/missions.ts), [types](../src/domain/types.ts) | Deterministik üretim, girdi ve doğru cevap kontrolleri |
| Uyarlama | [rules.ts](../src/domain/rules.ts), [ipucu metinleri](../src/data/rules.json) | Hata adayları, destek, konu bazlı son beş gözlem ve öneri |
| Ekonomi | [city](../src/domain/city.ts), [progress](../src/domain/progress.ts) | Yerleşim kısıtları, tutarlar, XP, seviye ve rozetler |
| Sunum | [style.css](../src/style.css), [art](../src/ui/art.ts), [audio](../src/game/audio.ts) | CSS efektleri, arayüz simgeleri ve yerel sesler |

## Bir görevin yaşam döngüsü

1. Yeni görev, konu ve zorlukla birlikte monoton kimlik alır. Aynı şehirdeki kimlik aynı zamanda üretim seed'idir. Üretici aynı şablon ve seed için aynı parametreleri verir. Farklı kimliklerde benzer sorular çıkabilir.
2. Yarım görevi kapatmak `open` değerini değiştirir. Aynı konu kimliği, parametreleri, seçimleri, yanlış sayısını ve ipucu durumunu korur. Başka konuya geçişte mevcut kimlik için onay gerekir. Bırakılmış görev rapora ve ödüle girmez.
3. Görsel seçim bir komutla doğrulanır. Para tamsayı kuruş, su bölmeleri ve park hücreleri sıfır tabanlı indislerdir. Matematiksel geçerlilik ve doğruluk denetimi hata adayı aramasından önce gelir. Geçersiz giriş denemeyi değiştirmez. Geçerli yanlış sayılır. Belirsiz veya çakışan örüntülerde temel ipucu kullanılır.
4. Gönderim açık görev kimliğini ve deneme sayısını taşır. Doğru cevap, şehir ödülünü, rapor satırını, rozetleri ve görevin kapanışını tek geçişte üretir. Eski kimlik, kapalı görev ve eski deneme reddedilir. Yeni şehir başlatıldığında sayaçlar yeniden başlar.
5. Görüntü güncel durumdan çizilir. Başarı sesi veya animasyonun sona ermesi için beklenmez. Hareket azaltma tercihi efektleri kapatır. Marketin basılı tutma zamanlayıcısı bırakma, iptal, odak kaybı, görünürlük değişimi veya modal kapanışında durur.

## Konu bazında gözlemler

Her konu, tamamlanan görev sayısını, ilk denemede ipucusuz doğru sayısını, ipucu kullanılan tamamlamaları, en son beş bağımsızlık bayrağını, kalıcı oyun zorluğunu ve bekleyen desteği taşır. Yarım görevler gözlem sayısını artırmaz.

| Son beşte bağımsız çözüm | Yeni kalıcı düzey |
|---|---|
| Beş gözlem henüz yok | Sabit |
| 4–5 | Bir artır, üst sınır 3 |
| 3 | Sabit |
| 0–2 | Bir azalt, alt sınır 1 |

Aynı görevde iki geçerli yanlış olduğunda bu tur kalıcı düzey değişmez. Temel ipucu açılır. İlgili konuda bir sonraki yeni görev bir basamak kolaylaşır, alt sınır 1'dir. Desteğin kullanıldığı an yeni görevin oluşturulmasıdır. Konu değiştirmek, yenilemek ve aynı yarım göreve dönmek desteği tüketmez.

Öneri, beş gözlemi olan konulardan son beş bağımsız çözüm sayısı en düşük olanı seçer. Hiçbiri yeterli değilse en az gözlemli konu seçilir. Eşitlik sırası su, park, markettir. Öğrenci istediği konuyu oynayabilir.

## Açılış ve ses

[BootScene](../src/game/BootScene.ts) ilk çizimi tamamlayınca menü görünür. Zorunlu görsel, stil veya JavaScript yüklenemezse açılış ekranı yeniden deneme sunar. Şehir öğreticisi sahne hazır olduğunda haritadaki depoyu işaretler.

[Ses yöneticisi](../src/game/audio.ts) tek yerel müzik oynatıcısını sahneler arasında korur. Görev açıldığında müzik düzeyini yarıya indirir. Genel sessizlik iki kanalı da kapsar. Efektler `settings.volume`, müzik `settings.music` değerini kullanır. Müzik alanı olmayan kayıtlarda başlangıç değeri %20 olur. [v2.0.2 doğrulaması](v2.0.2/REVIEW.md)

## Şehir hedefleri ve zafer

[Şehir modülü](../src/domain/city.ts) hücreleri sayar. Ev başına 10 kişi, park başına 20, market başına 30 kişilik kapasite hesaplanır. Başlangıç evi 62. indiste korunur. Görev işaretleri, yol ve boş kareler katkı sağlamaz. [Hedef penceresi](../src/ui/town.ts) ile otomatik yükselme aynı koşulları kullanır. Gösterilen yüzde yükselme hesabına girmez. Öneri kuralları matematik uzman sisteminden ayrıdır.

| Ulaşılacak seviye | XP | Her konudan görev | Toplam ev | Park | Market | Hizmet koşulu |
|---|---:|---:|---:|---:|---:|---|
| Kasaba | 150 | 1 | 2 | — | — | Yok |
| Küçük Şehir | 350 | 2 | 4 | 2 | — | Park kapasitesi tüm nüfusa yeter |
| Büyük Şehir | 750 | 5 | 6 | 3 | 2 | Her iki kapasite de tüm nüfusa yeter |

Geçerli tamamlama, inşaat, iade ve yükleme sırasında seviye sırayla ilerler. Şehir seviyesi 1–4, konu zorluğu 1–3 aralığındadır. 100, 150 ve 250 altın olan maliyetler kaldırma sırasında tam olarak geri ödenir. Kalan bakiye ile haritadaki ücretli yapıların maliyet toplamı 200 + 100 × tamamlanan görev sayısıdır. Eski inşaat rozeti tüm yapılar kaldırılsa bile saklanır. İade yeni rozet üretmez. Yalnız ev kaldırarak Küçük Şehir’e geçilmişse bir sonraki başarılı inşaat veya görev rozet verir.

`city.rank` kazanılmış en yüksek seviyedir. Dördüncü seviyede `city.win` ilk zaferdeki üç yapı sayısını ve üç konu sayısını tutar. İlk zafer XP ve kapasiteleri bu sayılardan türetilir. Serbest oyunda rapor ve ihtiyaçlar güncel kalır. Kazanma penceresi geçiş anında açılır, daha sonra Hedefler üzerinden erişilir.

## Kayıt ve hata yönetimi

v2.0.1 ile eklenen `guides` dizisi, otomatik anlatımı kapatılmış şehir ve görev türlerini tutar. En fazla on benzersiz değer alır. `guide` komutu yalnız görünür ekranın kaydını değiştirir. Matematiksel `hint` komutunu çağırmaz. İlk geçerli gönderim, onaylı konu değişimi veya başarılı inşaat ilgili anlatımı aynı durum geçişinde bitirir. [Önceki sürümden geçiş ve örnekler](v2.0.1/REVIEW.md)

`mathcity.primary` ve `mathcity.backup` aynı origin'de, şema 2 anlık görüntülerini saklar. Şema 1 kayıtları doğrulanarak bellekte dönüştürülür ve ilk olağan yazmada yeni biçim kaydedilir. Eski XP eşikleri kazanılmış seviyeyi korur. Büyük Şehir yalnızca tam koşullarla açılır. Geçmiş için konu toplamları kullanılır. Eksik veya çelişkili sayaçlar uydurulmaz, kurtarma akışı çalışır. Normal yazmada önce önceki geçerli ana kayıt yedeklenir. Onaylı sıfırlama iki kopyayı yeni şehirle değiştirir ve ses tercihlerini korur. Açılışta iki kopyadan birinde ileri sürüm varsa yazma durur. Geçersiz ana kayıtta sağlam yedek onayla geri yüklenir. İki bozuk kopya için onaylı yeni oyun gerekir.

Yazma engellenirse eski görev penceresinin olay işleyicisi koruma penceresini değiştiremez. Kota veya erişim hatasında oyun uyarı vererek bellekte sürer. Diğer sekmeden depolama değişikliği gelirse yeniden yükleme istenir. Tarayıcı sekmeleri arasında tam eşzamanlı kilitleme garantisi yoktur.

Kesin görev sınırları ve ekonomi tablosu için [PLAN.md](../PLAN.md), ölçüm sonuçları için [nihai rapor](FINAL_TEST_REPORT.md).
