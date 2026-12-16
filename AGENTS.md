# MathCity v2 — kodlama asistanı çalışma kuralları
PLAN.md dosyasını tamamıyla oku. Bu dosya v2.1.0 kapsamına bağlıdır; önceki v1.0 geçerli değildir. Onaylı sıra IMPLEMENTATION_PLAN.md, aşama ve test sonuçları PROGRESS.md içindedir.

## Değişmez kurallar
- Phaser 3.90.0, strict TypeScript, Vite, HTML/CSS, LocalStorage, Vitest, Playwright, Git/npm. Diğer paketleri Aşama 0'da uyumluluğunu kontrol edip kesin sürüme sabitle; npm ci ve lockfile kullan. Kullanıcı onayı olmadan yeni paket/sürüm/mimari yok. Phaser 4 örnekleri yok.
- 10×10 harita, 3 inşa türü, 3 mini oyun/9 şablon, 4 kalıcı şehir seviyesi, 3 matematik zorluğu, 4 rozet, altın/XP, 3 ekran. LLM/BKT/backend/React/3D/multiplayer/karmaşık ekonomi yok. Plan dışı özellik ekleme.
- Şehir hedefleri PLAN.md bölüm 3’e göre değerlendirilir. XP tek başına yetmez. Kapasiteleri doğrudan haritadan hesapla. Yapı kaldırma onaylı ve tek iadeli olmalı. Eski kayıtları ve ilk zaferi koru. Büyük Şehir’den sonra serbest oyun sürer.
- Domain saf fonksiyon, tek state ve dispatch. Render/animasyon/ses state değiştirmez. Matematik deterministik, güvenli tamsayı. Doğru cevap kontrolü önce; hata adayı kesin teşhis değil. Ödül idempotent, kayıt sürümlü.
- Asset fiziksel olarak mevcut değilse dosya adı veya indeks uydurma. Manifest, lisans ve kaynak doğrula. Kritik eksik ve tanımlı fallback yoksa dur; opsiyonel ses yoksa sessiz çalış. Ağ üzerinden runtime asset/API yok.
- Önce ilgili kodu ve testleri oku. Küçük değişiklik planı hazırla. Yeni işlev için başarısız olabilen test yaz, sonra uygulama, ardından regresyon. Başka çalışan modülleri gereksiz değiştirme. `any`, `ts-ignore`, boş catch, test skip/fixme, sahte log, doğruluk için sabit cevap veya test zayıflatma yok. Gerçek öğrenci verisi yok.
- Her değişiklikten sonra npm run check ve ilgili E2E. Çalışmayan komutu çalışmış gibi söyleme. Hata varsa yeniden üret, kök nedeni bul, küçük düzeltme ve regresyon testi ekle. Test geçmiyorsa ilerleme; iki başarısız düzeltme denemesinden sonra mevcut durumu ve seçenekleri raporla, rastgele refactor yapma.
- Çalışan her aşamada küçük Git commit. Destructive git/reset, kullanıcı dosyası silme, yayınlama veya harici işlem kullanıcı onayı olmadan yok. Testler, rapor ve kaynak lisansı sürüm kontrolünde.
- Her aşama sonunda: değişen dosyalar, uygulanan iş, gerçekten çalıştırılan komutlar ve sonuçlar, açık hatalar, commit, sonraki önerilen aşama. Kullanıcı onayı olmadan sonraki aşamaya geçme.
- E2E üretim build üzerinde; sabit seed, sentetik veri; state'i test kolaylığı için production'da açığa çıkarma. Matematik beklentisini bağımsız hesapla. Son kabul kriterleri PLAN.md bölüm 9'dadır.

## İlk prompt (yalnız Aşama 0 için)
AGENTS.md ve PLAN.md dosyalarını tamamen oku. Yalnız Aşama 0'ı uygula. Phaser 3.90.0 kullan, uyumlu bağımlılıkları doğrulayıp sabitle, gerekli komutları ve test altyapısını kur. Kenney asset arşivlerini ve orijinal lisansları gerçekten kontrol et; mevcut değilse eksik listesini çıkar, uydurma dosya kullanma. Manifest doğrulayıcı ve minimal boot smoke hazırla. Gerçek testleri çalıştır, sonuçları ve açık sorunları raporla. Aşama 1'e onaysız geçme.
