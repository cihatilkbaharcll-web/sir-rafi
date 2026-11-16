# Rutubet Sır Rafı

Atölyedeki sırların kartelesi ve ortak stok takibi. Telefonda açılır, ana ekrana eklenebilir.

- **Site:** bu klasör, GitHub Pages'te yayınlanır.
- **Ortak tablo:** Google Sheets. Siteden yapılan her işaret ("Var / Az kaldı / Bitti") ve eklenen her sır tabloya yazılır. Tablo elle de düzenlenebilir; site 30 saniyede bir tazelenir.
- Tablo bağlanmadan da site açılır (demo modu). O zaman işaretler yalnızca o telefonda kalır.

Kurulum iki parça: önce Google tablosu, sonra GitHub. Toplam yaklaşık 15 dakika.

---

## 1. Google Sheets tablosu

1. Tarayıcıda **sheets.new** adresini aç; yeni tablonun adını `Rutubet Sır Rafı` yap.
2. Menüden **Uzantılar → Apps Script**. Açılan düzenleyicideki `Kod.gs` içeriğini sil, bu klasördeki `apps-script/Kod.gs` dosyasının tamamını yapıştır, **Kaydet**.
3. Soldaki dişli simgesi **Proje Ayarları → Komut dosyası özellikleri → Komut dosyası özelliği ekle**:
   - Özellik: `PIN`
   - Değer: atölye için seçtiğiniz kod (ör. dört haneli bir sayı)

   Kaydet. PIN tanımlıysa siteden değişiklik yapan herkes bir kez bu kodu girer.
4. Düzenleyiciye dön. Üstteki fonksiyon listesinden **kurulum**'u seç, **Çalıştır**.
   Google izin ister: hesabını seç → "Google bu uygulamayı doğrulamadı" ekranında **Gelişmiş → (güvenli değil) sayfasına git → İzin ver**. Betik sizin olduğu için bu uyarı normal.
   Tabloya dönünce **Sırlar** sayfasında 53 satır, ayrıca boş **Geçmiş** ve **Kombinasyonlar** sayfaları göreceksin.
5. **Dağıt → Yeni dağıtım** → tür olarak **Web uygulaması**:
   - Şu kullanıcı olarak yürüt: **Ben**
   - Erişimi olan kullanıcılar: **Herkes**

   **Dağıt**'a bas ve çıkan **Web uygulaması URL'sini** kopyala (`.../exec` ile biter).
6. Bu klasördeki `ayarlar.js` dosyasını aç:
   - `SHEETS_URL`: kopyaladığın web uygulaması adresi
   - `TABLO_URL`: Google tablosunun tarayıcıdaki adresi (sitede "tabloyu aç" düğmesi olur)

`Kod.gs`'yi ileride değiştirirsen: **Dağıt → Dağıtımları yönet → kalem → Sürüm: Yeni sürüm → Dağıt**. Adres değişmez.

## 2. GitHub Pages

Bu klasör yerel bir git deposu olarak hazır; ilk commit yapıldı.

1. **GitHub Desktop → File → Add local repository** → bu klasörü (`sir-rafi`) seç → **Add repository**.
2. Üstteki **Publish repository** → Name `sir-rafi`, **Keep this code private** işaretini **kaldır** (ücretsiz planda Pages için depo herkese açık olmalı) → **Publish repository**.
3. github.com'da depoyu aç → **Settings → Pages → Build and deployment**: Source **Deploy from a branch**, Branch **main** ve **/(root)** → **Save**.
4. 1–2 dakika sonra site şu adreste açılır: `https://KULLANICI-ADIN.github.io/sir-rafi/`
5. Sonraki değişikliklerde (ör. `ayarlar.js`'e adresleri yazınca): GitHub Desktop değişikliği gösterir → altta kısa bir açıklama yaz → **Commit to main** → **Push origin**. Site birkaç dakikada güncellenir.

GitHub Desktop yerine tarayıcıdan da olur: **+ → New repository** (`sir-rafi`, Public) → **uploading an existing file** → klasörün içindekileri sürükle → **Commit changes**, sonra 3. adım.

## 3. Telefonda

- Siteyi aç → iPhone'da **Paylaş → Ana Ekrana Ekle**, Android'de **⋮ → Ana ekrana ekle**.
- İlk değişiklikte site adını sorar. Sağ üstteki kişi simgesinden adını ve atölye PIN'ini gir; ikisi de yalnızca o telefonda saklanır.

## Kullanım

- **Düşük derece / Yüksek derece / Boyalar:** kartele görselleri. Karttaki **Var / Az / Bitti** ile stok işaretlenir. Görsele dokununca ayrıntı, geçmiş ve ürün sayfası açılır.
- **Sır ekle** (sağ alt): kodu yazıp **Seramiksir'den doldur**'a basınca ad, grup, pişirim ve görsel gelir. İstersen kendi fotoğrafını çek; Drive'daki "Rutubet Sır Rafı görselleri" klasörüne kaydedilir.
- **Kombinasyonlar:** atölyede denenen sır kombinasyonları. **Kombinasyon ekle** ile pişmiş parçanın fotoğrafını çek, sırları sürdüğün sırayla 1., 2. ve 3. kat olarak seç (yalnızca 1. kat zorunlu; aynı sır birden çok kat olabilir), kullanılan çamuru (beyaz, kırmızı, şamotlu, siyah ya da başka) ve pişirimi yaz. Düşük ve yüksek derece sırı karıştırırsan site uyarır. Aynı sekmede seramiksir.com'un uygulama fotoğrafları (bardak, kase, 1 kat / 3 kat test konileri) da var. Bir sırın ayrıntısında o sırla yapılmış denemeler listelenir.
- **Eksikler:** azalan ve biten sırlar; **Sipariş listesini kopyala** WhatsApp'a yapıştırılacak metni hazırlar.
- **Tablo:** tüm liste; **Excel indir** iki sayfalı bir .xlsx verir (Stok, Geçmiş).
- Bir sır yanlış eklendiyse ayrıntı penceresindeki **Listeden kaldır** ile çıkarılır; geçmişte kaydı kalır.

## Bilinmesi gerekenler

- Site herkese açıktır: adresi bilen listeyi görebilir. Değişiklik için PIN gerekir.
- Kartele görselleri seramiksir.com ürün sayfalarından alındı; atölye içi kullanım için.
- Tablonun **Sırlar** sayfasındaki sütun adlarını (ilk satır) değiştirmeyin; site bu adlarla okur. Satırların sırası, not sütunu ve durum hücreleri serbestçe düzenlenebilir.

## Dosyalar

| Dosya | Ne işe yarar |
|---|---|
| `index.html`, `stil.css`, `uygulama.js` | Site |
| `ayarlar.js` | Google tablo adresleri |
| `katalog.js` | İlk 53 sırın listesi (demo modu ve ilk kurulum) |
| `img/` | Kartele görselleri ve uygulama simgeleri |
| `manifest.webmanifest` | Ana ekrana ekleme bilgisi |
| `apps-script/Kod.gs` | Google Sheets arka ucu (Apps Script'e yapıştırılır) |
