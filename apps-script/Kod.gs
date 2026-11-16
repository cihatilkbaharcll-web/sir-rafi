/**
 * Rutubet Sır Rafı — Google Sheets arka ucu (Apps Script web uygulaması).
 * Site bu adresten listeyi okur (GET) ve durum değişikliklerini, yeni sırları yazar (POST).
 * Kurulum adımları: README.md.
 *
 * "Sırlar" sayfası tablonun kendisidir: elle de düzenlenebilir (durum hücresinde Var / Az kaldı / Bitti).
 * "Geçmiş" sayfası her değişikliği tarih ve kişiyle tutar.
 * "Kombinasyonlar" sayfası atölyede denenen sır kombinasyonlarını (kat kat sır kodları, çamur, pişirim, fotoğraf) tutar.
 * Değişiklikler için betik özelliklerine PIN eklenirse site her yazmada bu kodu ister.
 */

const SAYFA = 'Sırlar';
const GECMIS = 'Geçmiş';
const BASLIK = ['id', 'kod', 'ad', 'grup', 'pisirim', 'durum', 'not', 'guncelleyen', 'guncelleme', 'gorsel', 'baglanti'];
const GECMIS_BASLIK = ['tarih', 'id', 'kod', 'ad', 'durum', 'kim'];
const DURUMLAR = ['Var', 'Az kaldı', 'Bitti'];
const GRUPLAR = ['baz', 'artistik', 'mat', 'yuksek', 'boya'];
const KOMBI = 'Kombinasyonlar';
const KOMBI_BASLIK = ['id', 'sirlar', 'pisirim', 'uygulama', 'not', 'foto', 'kim', 'tarih', 'camur'];

// İlk kurulumda tabloya yazılan liste (katalog.js ile aynı).
const BASLANGIC = [
  ["s2260", "S 2260", "Transparan", "baz", "1020–1060", "s-2260---seramik-transparan--seffaf--sir"],
  ["s1007", "S 1007", "Yağ Yeşili", "artistik", "1020–1040", "s-1007---yag-yesili"],
  ["s1015", "S 1015", "Matcha", "artistik", "1030–1060", "s-1015-matcha"],
  ["s1054", "S 1054", "Su Yeşili", "artistik", "1020–1040", "s-1054---su-yesili"],
  ["s1055", "S 1055", "Antik Yeşil", "artistik", "1020–1040", "s-1055---antik-yesil"],
  ["s1056", "S 1056", "Metalik", "artistik", "1030–1050", "s-1056---metalik"],
  ["s1059", "S 1059", "Gömeç", "artistik", "1030–1060", "1059-gomec"],
  ["s1060", "S 1060", "Gemini", "artistik", "1030–1050", "s-1060---gemini"],
  ["s1080", "S 1080", "Vega", "artistik", "1030–1050", "s-1080---vega"],
  ["s1635", "S 1635", "Ladin", "artistik", "1020–1040", "s-1635---ladin"],
  ["s1714", "S 1714", "Kızıl Elmas", "artistik", "1020–1040", "s-1714---kizil-elmas"],
  ["s1748", "S 1748", "Soğuk Yıldız", "artistik", "1020–1040", "s-1748---soguk-yildiz"],
  ["s2000", "S 2000", "Zümrüt", "artistik", "1020–1040", "s-2000---zumrut"],
  ["s2006", "S 2006", "Yosun", "artistik", "1020–1040", "s-2006---yosun"],
  ["s2022", "S 2022", "Safir", "artistik", "1030–1060", "s-2022-safir"],
  ["s2035", "S 2035", "Çoruh", "artistik", "1020–1040", "s-2035---coruh"],
  ["s2045", "S 2045", "Kivi", "artistik", "1020–1040", "s-2045---kivi"],
  ["s2046", "S 2046", "Pasifik", "artistik", "1020–1040", "s-2046---pasifik"],
  ["s2050", "S 2050", "Lime", "artistik", "1020–1040", "s-2050---lime"],
  ["s2061", "S 2061", "Lavanta", "artistik", "1020–1040", "s-2061---lavanta"],
  ["s2071", "S 2071", "Milano", "artistik", "1020–1040", "s-2071---milano"],
  ["s2080", "S 2080", "Avşa", "artistik", "1020–1040", "s-2080---avsa"],
  ["s2084", "S 2084", "Krem", "artistik", "1020–1040", "s-2084---krem"],
  ["s2098", "S 2098", "Sakura", "artistik", "1020–1040", "s-2098---sakura"],
  ["gl702", "GL 702", "Glimmer Turuncu", "artistik", "1030–1050", "gl-702---glimmer-turuncu"],
  ["gl753", "GL 753", "Glimmer Kırmızı", "artistik", "1030–1050", "gl-753---glimmer-kirmizi"],
  ["av1614", "AV 1614", "Aventurin Sarı", "artistik", "1020–1040", "av-1614---aventurin-sari"],
  ["mt052", "MT 052", "Su Yeşili", "mat", "1020–1060", "mt-052---su-yesil"],
  ["mt588", "MT 588", "Kızıl Kahve", "mat", "1020–1060", "mt-588---kizil-kahve"],
  ["mt634", "MT 634", "Bej", "mat", "1020–1060", "mt-634---bej"],
  ["sp1128", "SP 1128", "Antik Mat Yeşil", "yuksek", "1200–1220", "sp-1128---eskitme-mat-yesil"],
  ["sp1129", "SP 1129", "Vişne Çürüğü", "yuksek", "1200–1220", "sp-1129---visne-curugu"],
  ["sp1209", "SP 1209", "Frutti", "yuksek", "1200–1220", "sp-1209---frutti"],
  ["sp1221", "SP 1221", "Hamsilos", "yuksek", "1200–1220", "sp-1221---hamsilos"],
  ["sp1335", "SP 1335", "Bitter Çikolata", "yuksek", "1200–1220", "sp-1335---bitter-cikolata"],
  ["sp1385", "SP 1385", "Tanzanit", "yuksek", "1200–1220", "sp-1385---tanzanit"],
  ["sp1387", "SP 1387", "Heliodor", "yuksek", "1200–1220", "sp-1387---heliodor"],
  ["sp1389", "SP 1389", "Bronzit", "yuksek", "1200–1220", "sp-1389---bronzit"],
  ["sp1464", "SP 1464", "Monet", "yuksek", "1200–1220", "sp-1464-monet"],
  ["sp1472", "SP 1472", "Egon", "yuksek", "1200–1220", "sp-1472-egon"],
  ["sp1478", "SP 1478", "Gogh", "yuksek", "1200–1220", "sp-1478---gogh"],
  ["sp1480", "SP 1480", "Gustav", "yuksek", "1200–1220", "sp-1480-gustav"],
  ["sp1486", "SP 1486", "Hibiscus", "yuksek", "1200–1220", "sp-1486---hibiscus"],
  ["sp1489", "SP 1489", "Bergamot", "yuksek", "1200–1220", "sp-1489---bergamot"],
  ["sp1505", "SP 1505", "Siena", "yuksek", "1200–1220", "sp-1505---siena"],
  ["sp1572", "SP 1572", "Lolita", "yuksek", "1180–1200", "sp-1572---lolita"],
  ["sp1580", "SP 1580", "Kraken", "yuksek", "1200–1220", "sp-1580---kraken"],
  ["ctk026", "CTK 026", "Mavi", "boya", "800–1300", "ctk-026---mavi"],
  ["ctk263", "CTK 263", "Siyah", "boya", "800–1300", "ctk-263---siyah"],
  ["ctk303", "CTK 303", "Krom Yeşil", "boya", "800–1300", "ctk-303---krom-yesil"],
  ["ctk308", "CTK 308", "Fıstık Yeşil", "boya", "800–1300", "ctk-308---fistik-yesil"],
  ["ctk588", "CTK 588", "Kızıl Kahve", "boya", "800–1300", "ctk-588---kizil-kahve"],
  ["ctk753", "CTK 753", "Kırmızı", "boya", "800–1300", "ctk-753---kirmizi"],
];

/** Bir kez çalıştır: sayfaları, başlıkları, ilk listeyi ve durum seçimini kurar. Tekrar çalıştırmak veriyi silmez. */
function kurulum() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SAYFA) || ss.insertSheet(SAYFA);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, BASLIK.length).setValues([BASLIK]).setFontWeight('bold');
    sh.setFrozenRows(1);
    const satirlar = BASLANGIC.map(([id, kod, ad, grup, pisirim, slug]) =>
      [id, kod, ad, grup, pisirim, 'Var', '', '', '', 'img/' + id + '.jpg', 'https://seramiksir.com/' + slug]);
    sh.getRange(2, 1, satirlar.length, BASLIK.length).setNumberFormat('@').setValues(satirlar);
    sh.getRange(2, 9, sh.getMaxRows() - 1, 1).setNumberFormat('dd.MM.yyyy HH:mm');
  }
  const kural = SpreadsheetApp.newDataValidation().requireValueInList(DURUMLAR, true).build();
  sh.getRange(2, 6, sh.getMaxRows() - 1, 1).setDataValidation(kural);
  const g = ss.getSheetByName(GECMIS) || ss.insertSheet(GECMIS);
  if (g.getLastRow() === 0) {
    g.getRange(1, 1, 1, GECMIS_BASLIK.length).setValues([GECMIS_BASLIK]).setFontWeight('bold');
    g.setFrozenRows(1);
    g.getRange(2, 1, g.getMaxRows() - 1, 1).setNumberFormat('dd.MM.yyyy HH:mm');
  }
  kombiSayfa();
  ['Sayfa1', 'Sheet1'].forEach(ad => {
    const bos = ss.getSheetByName(ad);
    if (bos && bos.getLastRow() === 0 && ss.getSheets().length > 2) ss.deleteSheet(bos);
  });
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    if (p.islem === 'bul') return cikti(bul(p.kod || ''));
    return cikti({ sirlar: sirlariOku(), gecmis: gecmisOku(300), kombiler: kombileriOku(), zaman: new Date().toISOString() });
  } catch (err) {
    return cikti({ hata: 'sunucu', mesaj: String(err && err.message || err) });
  }
}

function doPost(e) {
  let g;
  try { g = JSON.parse(e.postData.contents); } catch (err) { return cikti({ hata: 'istek' }); }
  const pin = PropertiesService.getScriptProperties().getProperty('PIN');
  if (pin && String(g.pin || '') !== pin) return cikti({ hata: 'pin' });
  const kilit = LockService.getScriptLock();
  kilit.waitLock(15000);
  try {
    const kim = String(g.kim || '').trim().slice(0, 40);
    if (g.islem === 'durum') durumYaz(String(g.id), g.durum, kim);
    else if (g.islem === 'ekle') sirEkle(g.sir || {}, g.foto, kim);
    else if (g.islem === 'sil') sirSil(String(g.id), kim);
    else if (g.islem === 'kombi_ekle') kombiEkle(g.kombi || {}, g.foto, kim);
    else if (g.islem === 'kombi_sil') kombiSil(String(g.id), kim);
    else return cikti({ hata: 'islem' });
    SpreadsheetApp.flush();
    return cikti({ tamam: true, sirlar: sirlariOku(), gecmis: gecmisOku(300), kombiler: kombileriOku() });
  } catch (err) {
    return cikti({ hata: err.kod || 'sunucu', mesaj: String(err && err.message || err) });
  } finally {
    kilit.releaseLock();
  }
}

function cikti(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function hata(kod) { const e = new Error(kod); e.kod = kod; return e; }

function sayfa() { return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SAYFA); }

function metin(v) { return v instanceof Date ? v.toISOString() : String(v); }

function sirlariOku() {
  const v = sayfa().getDataRange().getValues();
  const b = v.shift().map(String);
  return v.filter(r => r[0] !== '').map(r => Object.fromEntries(b.map((k, i) => [k, metin(r[i])])));
}

function gecmisOku(n) {
  const g = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(GECMIS);
  const son = g.getLastRow();
  if (son < 2) return [];
  const bas = Math.max(2, son - n + 1);
  return g.getRange(bas, 1, son - bas + 1, GECMIS_BASLIK.length).getValues().reverse()
    .map(r => ({ tarih: metin(r[0]), id: String(r[1]), kod: String(r[2]), ad: String(r[3]), durum: String(r[4]), kim: String(r[5]) }));
}

function gecmisEkle(satir) {
  SpreadsheetApp.getActiveSpreadsheet().getSheetByName(GECMIS).appendRow(satir);
}

function satirBul(sh, id) {
  const n = sh.getLastRow() - 1;
  if (n < 1) return -1;
  const i = sh.getRange(2, 1, n, 1).getValues().map(r => String(r[0])).indexOf(String(id));
  return i < 0 ? -1 : i + 2;
}

function durumYaz(id, durum, kim) {
  if (DURUMLAR.indexOf(durum) < 0) throw hata('durum');
  const sh = sayfa(), r = satirBul(sh, id);
  if (r < 0) throw hata('yok');
  const simdi = new Date();
  sh.getRange(r, 6).setValue(durum);
  sh.getRange(r, 8, 1, 2).setValues([[kim, simdi]]);
  const [kod, ad] = sh.getRange(r, 2, 1, 2).getValues()[0];
  gecmisEkle([simdi, id, kod, ad, durum, kim]);
}

function sirEkle(s, foto, kim) {
  const kod = String(s.kod || '').trim().toUpperCase().replace(/\s+/g, ' ');
  const ad = String(s.ad || '').trim().slice(0, 60);
  if (!kod || !ad) throw hata('eksik');
  const id = kod.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!id) throw hata('eksik');
  const sh = sayfa();
  if (satirBul(sh, id) > 0) throw hata('mevcut');
  const grup = GRUPLAR.indexOf(s.grup) >= 0 ? s.grup : 'artistik';
  const baglanti = /^https:\/\//.test(String(s.baglanti || '')) ? String(s.baglanti).trim() : '';
  let gorsel = '';
  if (foto && foto.veri) gorsel = fotoKaydet(foto, id);
  else if (/^https:\/\//.test(String(s.gorsel || ''))) gorsel = String(s.gorsel);
  const simdi = new Date();
  const pisirim = String(s.pisirim || '').trim().replace(/\s*-\s*/g, '–').slice(0, 20);  // tire tarih sanılmasın
  sh.appendRow([id, kod, ad, grup, pisirim, 'Var', '', kim, simdi, gorsel, baglanti]);
  gecmisEkle([simdi, id, kod, ad, 'Eklendi', kim]);
}

function sirSil(id, kim) {
  const sh = sayfa(), r = satirBul(sh, id);
  if (r < 0) throw hata('yok');
  const [kod, ad] = sh.getRange(r, 2, 1, 2).getValues()[0];
  sh.deleteRow(r);
  gecmisEkle([new Date(), id, kod, ad, 'Listeden kaldırıldı', kim]);
}

/** Kombinasyonlar sayfası yoksa oluşturur; varsa eksik sütunları (ör. sonradan gelen "camur") sona ekler. */
function kombiSayfa() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let k = ss.getSheetByName(KOMBI);
  if (!k) {
    k = ss.insertSheet(KOMBI);
    k.getRange(1, 1, 1, KOMBI_BASLIK.length).setValues([KOMBI_BASLIK]).setFontWeight('bold');
    k.setFrozenRows(1);
    k.getRange(2, 8, k.getMaxRows() - 1, 1).setNumberFormat('dd.MM.yyyy HH:mm');
    return k;
  }
  const mevcut = k.getRange(1, 1, 1, Math.max(k.getLastColumn(), 1)).getValues()[0].map(String);
  const eksik = KOMBI_BASLIK.filter(b => mevcut.indexOf(b) < 0);
  if (eksik.length) k.getRange(1, mevcut.filter(Boolean).length + 1, 1, eksik.length).setValues([eksik]).setFontWeight('bold');
  return k;
}

function kombileriOku() {
  const v = kombiSayfa().getDataRange().getValues();
  const b = v.shift().map(String);
  return v.filter(r => r[0] !== '').map(r => Object.fromEntries(b.map((k, i) => [k, metin(r[i])]))).reverse();
}

/** k.sirlar: 1., 2., 3. kat sır id'leri (sürülme sırasıyla; aynı sır birden çok kat olabilir, en az 1 kat).
 *  Sırlar sayfasında olmayan id kabul edilmez. k.camur: kullanılan çamur. */
function kombiEkle(k, foto, kim) {
  const sh = sayfa();
  const sirlar = (Array.isArray(k.sirlar) ? k.sirlar : []).map(String).filter(Boolean).slice(0, 3);
  if (sirlar.length < 1) throw hata('eksik');
  sirlar.forEach(id => { if (satirBul(sh, id) < 0) throw hata('yok'); });
  const id = 'k' + Date.now().toString(36);
  const fotoUrl = foto && foto.veri ? fotoKaydet(foto, id) : '';
  const simdi = new Date();
  const temiz = (v, n) => String(v || '').trim().slice(0, n);
  const deger = { id, sirlar: sirlar.join('+'), pisirim: temiz(k.pisirim, 40), uygulama: temiz(k.uygulama, 120), not: temiz(k.not, 300),
    foto: fotoUrl, kim, tarih: simdi, camur: temiz(k.camur, 40) };
  const ks = kombiSayfa();
  const baslik = ks.getRange(1, 1, 1, ks.getLastColumn()).getValues()[0].map(String);
  ks.appendRow(baslik.map(b => (b in deger ? deger[b] : '')));
  const adlar = sirlar.map(s => sh.getRange(satirBul(sh, s), 2).getValue()).join(' + ');
  gecmisEkle([simdi, id, adlar, '', 'Kombinasyon eklendi', kim]);
}

function kombiSil(id, kim) {
  const k = kombiSayfa(), r = satirBul(k, id);
  if (r < 0) throw hata('yok');
  const sirlar = String(k.getRange(r, 2).getValue());
  k.deleteRow(r);
  gecmisEkle([new Date(), id, sirlar.split('+').join(' + '), '', 'Kombinasyon kaldırıldı', kim]);
}

/** Sitede çekilen fotoğrafı Drive'daki "Rutubet Sır Rafı görselleri" klasörüne kaydeder, bağlantıyla görüntülenebilir yapar. */
function fotoKaydet(foto, id) {
  const ozellik = PropertiesService.getScriptProperties();
  let klasor = null;
  try { const kid = ozellik.getProperty('KLASOR'); if (kid) klasor = DriveApp.getFolderById(kid); } catch (e) {}
  if (!klasor) {
    klasor = DriveApp.createFolder('Rutubet Sır Rafı görselleri');
    ozellik.setProperty('KLASOR', klasor.getId());
  }
  const blob = Utilities.newBlob(Utilities.base64Decode(foto.veri), 'image/jpeg', id + '-' + Date.now() + '.jpg');
  const dosya = klasor.createFile(blob);
  dosya.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return 'https://drive.google.com/thumbnail?id=' + dosya.getId() + '&sz=w800';
}

/** Kodu seramiksir.com'da arar; ad, grup, pişirim aralığı, ürün adresi ve görseli döndürür. */
function bul(kodGirdi) {
  const kod = String(kodGirdi).trim().toUpperCase().replace(/\s+/g, ' ');
  const m = kod.match(/^([A-Z]*)\s*(\d{3,4})$/);
  if (!m) return { hata: 'kod' };
  const on = m[1].toLowerCase(), no = m[2];
  const sluglar = seramiksirSluglari();
  const tam = (on ? on + '-' : '') + no;
  const aday = sluglar.find(s => s === tam || s.startsWith(tam + '-')) || sluglar.find(s => s.startsWith(no + '-'));
  if (!aday) return { hata: 'bulunamadi' };
  const url = 'https://seramiksir.com/' + aday;
  const html = UrlFetchApp.fetch(url, { muteHttpExceptions: true, headers: { 'User-Agent': 'Mozilla/5.0' } }).getContentText();
  const urun = ldJson(html, 'Product') || {};
  const kirinti = ldJson(html, 'BreadcrumbList');
  const yol = kirinti ? (kirinti.itemListElement || []).map(x => x.name).join(' > ') : '';
  const og = (html.match(/property="og:image" content="([^"]+)"/) || [])[1] || '';
  const ad = String(urun.name || '').replace(/^[A-ZÇĞİÖŞÜ]+\s*\d+\s*[-–]?\s*/, '').trim();
  const isi = String(urun.description || '').match(/(\d{3,4})\s*[-–]\s*(\d{3,4})\s*°?\s*C/);
  let grup = 'artistik';
  if (/Ana Baz/i.test(yol)) grup = 'baz';
  else if (/Mat Sır/i.test(yol)) grup = 'mat';
  else if (/Yüksek/i.test(yol)) grup = 'yuksek';
  else if (/Boya|Pigment/i.test(yol)) grup = 'boya';
  return { kod, ad, grup, pisirim: isi ? isi[1] + '–' + isi[2] : '', baglanti: url, gorsel: og };
}

function ldJson(html, tur) {
  const re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  let m;
  while ((m = re.exec(html))) {
    try { const o = JSON.parse(m[1]); if (o['@type'] === tur) return o; } catch (e) {}
  }
  return null;
}

function seramiksirSluglari() {
  const c = CacheService.getScriptCache();
  const v = c.get('sluglar');
  if (v) return v.split('\n');
  const xml = UrlFetchApp.fetch('https://seramiksir.com/products.xml', { muteHttpExceptions: true }).getContentText();
  const sluglar = (xml.match(/<loc>https:\/\/seramiksir\.com\/[^<]+<\/loc>/g) || [])
    .map(x => x.replace(/<\/?loc>/g, '').replace('https://seramiksir.com/', ''));
  try { c.put('sluglar', sluglar.join('\n'), 21600); } catch (e) {}
  return sluglar;
}
