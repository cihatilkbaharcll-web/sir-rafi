// Rutubet Sır Rafı — istemci. Veri kaynağı: ayarlar.js'teki Google Sheets web uygulaması; yoksa demo modu (bu cihazda saklanır).
(() => {
"use strict";

const AYAR = window.AYARLAR || {};
const SHEETS = (AYAR.SHEETS_URL || "").trim();
const ETIKET = { var: "Var", az: "Az kaldı", yok: "Bitti" };
const KISA = { var: "Var", az: "Az", yok: "Bitti" };
const GRUP_AD = { baz: "Transparan", artistik: "Artistik", mat: "Mat", yuksek: "Yüksek derece", boya: "Pigment boya" };
// Seramiksir dışındaki markalar ve atölye karışımları: kodu marka adıyla başlar (ör. "OPAL YT-32"), düşük derecede ayrı bölümde durur
const DIGER = /^(OPAL|REFSAN|DUNCAN|KARISIM)\b/;
const MARKA = { OPAL: "Opal", REFSAN: "Refsan", DUNCAN: "Duncan", KARISIM: "Atölye karışımı" };
const grubu = s => s.grup === "artistik" && DIGER.test(s.kod) ? "diger" : s.grup;
const SEKMELER = [
  { id: "dusuk", ad: "Düşük derece", gruplar: [
      ["baz", "Transparan sırlar", "Renksiz ve renkli transparanlar · altına ya da üstüne"],
      ["artistik", "Artistik sırlar", "1020–1060 °C · parlak, efektli"],
      ["mat", "Mat sırlar", "1020–1060 °C"],
      ["diger", "Diğer markalar ve karışımlar", "Opal, Refsan, Duncan · atölye karışımları"]] },
  { id: "yuksek", ad: "Yüksek derece", gruplar: [["yuksek", "Yüksek derece sırlar", "1180–1220 °C · stoneware pişirimi"]] },
  { id: "boya", ad: "Boyalar", gruplar: [["boya", "Pigment boyalar", "800–1300 °C · her iki pişirimde de kullanılır"]] },
  { id: "kombi", ad: "Kombinasyonlar" },
  { id: "eksik", ad: "Eksikler" },
  { id: "tablo", ad: "Tablo" },
];

const $ = id => document.getElementById(id);
const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const kimlik = kod => String(kod).toLowerCase().replace(/[^a-z0-9]/g, "");
const anahtar = e => { const s = String(e || "").toLocaleLowerCase("tr").trim(); return s.startsWith("az") ? "az" : (s.startsWith("bit") || s.startsWith("yok")) ? "yok" : "var"; };
const zaman = iso => { if (!iso) return ""; const t = new Date(iso); return isNaN(t) ? "" : t.toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); };
const tur = s => grubu(s) === "diger" ? MARKA[s.kod.match(DIGER)[1]] : s.grup === "artistik" ? (s.kod.startsWith("GL") ? "Glimmer" : s.kod.startsWith("AV") ? "Aventurin" : "Artistik") : (GRUP_AD[s.grup] || "Artistik");
const oku = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } };
const yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

const S = {
  sirlar: [], gecmis: [], sekme: "dusuk", ara: "", suz: oku("sirRafi.suz", "hepsi"),
  ayar: oku("sirRafi.ayar", { ad: "", pin: "" }), mod: SHEETS ? "sheets" : "demo",
  kombiler: [], bekleyen: 0, sonGuncelleme: null, hata: null, ekleFoto: null, ekleGorsel: "", kombiFoto: null,
};

// ---------- veri kaynakları
function satirdan(r) {
  return { id: String(r.id), kod: String(r.kod || r.id), ad: String(r.ad || ""), grup: GRUP_AD[r.grup] ? r.grup : "artistik",
    sic: String(r.pisirim || ""), d: anahtar(r.durum), not: String(r.not || ""), kim: String(r.guncelleyen || ""),
    at: r.guncelleme || "", gorsel: String(r.gorsel || ""), url: String(r.baglanti || "") };
}
function gecmistan(g) { return { at: g.tarih, id: g.id, kod: g.kod, ad: g.ad, durum: g.durum, kim: g.kim }; }
function kombidan(k) {
  return { id: String(k.id), sirlar: String(k.sirlar || "").split("+").filter(Boolean), pisirim: String(k.pisirim || ""),
    uygulama: String(k.uygulama || ""), not: String(k.not || ""), foto: String(k.foto || ""), kim: String(k.kim || ""), at: k.tarih || "",
    camur: String(k.camur || "") };
}
const veriden = j => ({ sirlar: (j.sirlar || []).map(satirdan), gecmis: (j.gecmis || []).map(gecmistan), kombiler: (j.kombiler || []).map(kombidan) });

const SheetsDepo = {
  async yukle() {
    const r = await fetch(SHEETS + (SHEETS.includes("?") ? "&" : "?") + "islem=liste&t=" + Date.now(), { cache: "no-store" });
    const j = await r.json();
    if (j.hata) throw Object.assign(new Error(j.mesaj || j.hata), { kod: j.hata });
    return veriden(j);
  },
  async gonder(govde) {
    const r = await fetch(SHEETS, { method: "POST", body: JSON.stringify({ ...govde, pin: S.ayar.pin, kim: S.ayar.ad }) });
    const j = await r.json();
    if (j.hata) throw Object.assign(new Error(j.mesaj || j.hata), { kod: j.hata });
    return veriden(j);
  },
  durum(id, d) { return this.gonder({ islem: "durum", id, durum: ETIKET[d] }); },
  ekle(sir, foto) { return this.gonder({ islem: "ekle", sir, foto }); },
  sil(id) { return this.gonder({ islem: "sil", id }); },
  kombiEkle(kombi, foto) { return this.gonder({ islem: "kombi_ekle", kombi, foto }); },
  kombiSil(id) { return this.gonder({ islem: "kombi_sil", id }); },
  async bul(kod) {
    const r = await fetch(SHEETS + (SHEETS.includes("?") ? "&" : "?") + "islem=bul&kod=" + encodeURIComponent(kod));
    return r.json();
  },
};

const DemoDepo = {
  durumu() { return { durum: {}, eklenen: [], silinen: [], gecmis: [], kombiler: [], ...oku("sirRafi.demo", {}) }; },
  async yukle() {
    const v = this.durumu();
    const taban = (window.KATALOG_TABAN || []).map(([id, kod, ad, grup, sic, slug]) =>
      ({ id, kod, ad, grup, sic, d: "var", not: "", kim: "", at: "", gorsel: "img/" + id + ".jpg", url: "https://seramiksir.com/" + slug }));
    const hepsi = [...taban, ...v.eklenen].filter(s => !v.silinen.includes(s.id))
      .map(s => v.durum[s.id] ? { ...s, ...v.durum[s.id] } : s);
    return { sirlar: hepsi, gecmis: v.gecmis, kombiler: v.kombiler };
  },
  kaydet(f) { const v = this.durumu(); f(v); v.gecmis = v.gecmis.slice(0, 300); yaz("sirRafi.demo", v); return this.yukle(); },
  durum(id, d) {
    const at = new Date().toISOString(), s = S.sirlar.find(x => x.id === id) || {};
    return this.kaydet(v => { v.durum[id] = { d, kim: S.ayar.ad, at }; v.gecmis.unshift({ at, id, kod: s.kod, ad: s.ad, durum: ETIKET[d], kim: S.ayar.ad }); });
  },
  ekle(sir, foto) {
    const at = new Date().toISOString(), id = kimlik(sir.kod);
    const gorsel = foto ? "data:image/jpeg;base64," + foto.veri : (sir.gorsel || "");
    return this.kaydet(v => {
      v.eklenen.push({ id, kod: sir.kod, ad: sir.ad, grup: sir.grup, sic: sir.pisirim, d: "var", not: "", kim: S.ayar.ad, at, gorsel, url: sir.baglanti });
      v.silinen = v.silinen.filter(x => x !== id);
      v.gecmis.unshift({ at, id, kod: sir.kod, ad: sir.ad, durum: "Eklendi", kim: S.ayar.ad });
    });
  },
  sil(id) {
    const at = new Date().toISOString(), s = S.sirlar.find(x => x.id === id) || {};
    return this.kaydet(v => { v.silinen.push(id); v.eklenen = v.eklenen.filter(x => x.id !== id); v.gecmis.unshift({ at, id, kod: s.kod, ad: s.ad, durum: "Listeden kaldırıldı", kim: S.ayar.ad }); });
  },
  kombiEkle(k, foto) {
    const at = new Date().toISOString(), id = "k" + Date.now().toString(36);
    return this.kaydet(v => {
      v.kombiler.unshift({ id, sirlar: k.sirlar, pisirim: k.pisirim, uygulama: k.uygulama, not: k.not, camur: k.camur, foto: foto ? "data:image/jpeg;base64," + foto.veri : "", kim: S.ayar.ad, at });
      v.gecmis.unshift({ at, id, kod: k.sirlar.map(x => (bul(x) || {}).kod || x).join(" + "), ad: "", durum: "Kombinasyon eklendi", kim: S.ayar.ad });
    });
  },
  kombiSil(id) {
    const at = new Date().toISOString();
    return this.kaydet(v => { v.kombiler = v.kombiler.filter(k => k.id !== id); v.gecmis.unshift({ at, id, kod: "", ad: "", durum: "Kombinasyon kaldırıldı", kim: S.ayar.ad }); });
  },
  async bul() { return { hata: "demo" }; },
};
const Depo = S.mod === "sheets" ? SheetsDepo : DemoDepo;

// ---------- görünüm
function tost(m) { const t = $("tost"); t.textContent = m; t.hidden = false; clearTimeout(tost.z); tost.z = setTimeout(() => t.hidden = true, 2800); }
const bul = id => S.sirlar.find(s => s.id === id);

function gorselHTML(s, sinif = "") {
  const resim = s.gorsel ? `<img src="${esc(s.gorsel)}" alt="${esc(s.kod + " " + s.ad)} test plakası" loading="lazy" width="420" height="420">`
    : `<span class="harf" aria-hidden="true">${esc((s.ad || s.kod).slice(0, 1))}</span>`;
  return `<button class="gorsel ${sinif}" data-ac="detay" data-id="${esc(s.id)}" aria-label="${esc(s.kod + " " + s.ad)} ayrıntıları">${resim}
    ${s.d !== "var" ? `<span class="etiket ${s.d}">${ETIKET[s.d]}</span>` : ""}</button>`;
}
function durumHTML(s) {
  return `<div class="durum" role="group" aria-label="${esc(s.kod)} stok durumu">${["var", "az", "yok"].map(k =>
    `<button data-ac="set" data-id="${esc(s.id)}" data-d="${k}" aria-pressed="${s.d === k}">${KISA[k]}</button>`).join("")}</div>`;
}
function kart(s) {
  return `<article class="kart" data-d="${s.d}">${gorselHTML(s)}
    <div class="bilgi"><span class="kod">${esc(s.kod)}</span><h3 class="ad">${esc(s.ad)}</h3><span class="ek">${s.sic ? esc(s.sic) + " °C · " : ""}${tur(s)}</span></div>
    ${durumHTML(s)}</article>`;
}
function uyan(s) {
  const q = S.ara.trim().toLocaleLowerCase("tr").replace(/\s+/g, "");
  if (q && !(s.ad.toLocaleLowerCase("tr").replace(/\s+/g, "").includes(q) || s.kod.toLocaleLowerCase("tr").replace(/\s+/g, "").includes(q))) return false;
  return S.suz === "hepsi" || s.d === S.suz;
}
const sirala = (a, b) => a.kod.localeCompare(b.kod, "tr", { numeric: true });

function render() {
  const say = { var: 0, az: 0, yok: 0 };
  S.sirlar.forEach(s => say[s.d]++);
  const bagDurum = S.mod === "demo" ? null : S.hata ? ["hata", "bağlantı yok"] : S.sonGuncelleme ? ["canli", "canlı"] : ["", "bağlanıyor"];
  $("ozet").innerHTML = `<button data-ac="git" data-s="dusuk"><span class="nokta var"></span><b>${say.var}</b> var</button>` +
    `<button data-ac="git" data-s="eksik"><span class="nokta az"></span><b>${say.az}</b> az kaldı</button>` +
    `<button data-ac="git" data-s="eksik"><span class="nokta yok"></span><b>${say.yok}</b> bitti</button>` +
    (bagDurum ? `<span class="bag" data-s="${bagDurum[0]}"><i></i>${bagDurum[1]}</span>` : "");
  const adet = id => id === "eksik" ? say.az + say.yok : id === "tablo" ? S.sirlar.length : id === "kombi" ? S.kombiler.length
    : S.sirlar.filter(s => SEKMELER.find(t => t.id === id).gruplar.some(g => g[0] === grubu(s))).length;
  $("raylar").innerHTML = SEKMELER.map(t => `<a href="#${t.id}" ${t.id === S.sekme ? 'aria-current="page"' : ""} class="${t.id === "eksik" && say.az + say.yok ? "uyari" : ""}">${t.ad}<span>${adet(t.id)}</span></a>`).join("");

  $("serit").innerHTML = S.hata ? `<p class="serit hata">${esc(S.hata)}</p>` : "";
  $("arac").hidden = !S.ara && (S.sekme === "eksik" || S.sekme === "tablo");
  $("suzgec").hidden = S.sekme === "kombi";
  $("ekleDugme").lastChild.textContent = S.sekme === "kombi" ? "Kombinasyon ekle" : "Sır ekle";
  $("ara").placeholder = S.sekme === "kombi" ? "Kombinasyonda sır ara" : "Sır adı ya da kod ara";
  document.querySelectorAll("#suzgec button").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === S.suz));

  let h;
  if (!S.sirlar.length) h = `<p class="bos">${S.hata ? "Liste yüklenemedi." : "Sırlar yükleniyor…"}</p>`;
  else if (S.sekme === "kombi") h = kombiler();
  else if (S.ara.trim()) {
    const ls = S.sirlar.filter(uyan).sort(sirala);
    h = `<section class="bolum"><header><h2>Arama</h2><p>${ls.length} sonuç · tüm bölümler</p></header>` +
      (ls.length ? `<div class="izgara">${ls.map(kart).join("")}</div>` : `<p class="bos">“${esc(S.ara)}” ile eşleşen sır yok. Rafta yoksa <b>Sır ekle</b> ile ekleyebilirsin.</p>`) + `</section>`;
  } else if (S.sekme === "eksik") h = eksikler();
  else if (S.sekme === "tablo") h = tablo();
  else {
    const t = SEKMELER.find(x => x.id === S.sekme);
    h = t.gruplar.map(([g, ad, alt]) => {
      const ls = S.sirlar.filter(s => grubu(s) === g && uyan(s)).sort(sirala);
      return ls.length ? `<section class="bolum"><header><h2>${ad}</h2><p>${alt}</p></header><div class="izgara">${ls.map(kart).join("")}</div></section>` : "";
    }).join("") || `<p class="bos">Bu süzgeçte gösterilecek sır yok.</p>`;
  }
  $("icerik").innerHTML = h;
  if ($("detay").open) detayDoldur($("detay").dataset.id);
}

// ---------- kombinasyonlar
const kucukGorsel = s => s && s.gorsel ? `<img src="${esc(s.gorsel)}" alt="" loading="lazy">` : `<span class="harf">${esc(s ? (s.ad || s.kod).slice(0, 1) : "?")}</span>`;
function kombiBaslik(k) {
  const parca = [];
  k.sirlar.forEach(id => { const son = parca[parca.length - 1]; if (son && son.id === id) son.n++; else parca.push({ id, n: 1 }); });
  return parca.map(({ id, n }) => { const s = bul(id); return (s ? s.ad : id) + (n > 1 ? " ×" + n : ""); }).join(" + ");
}
function kombiKart(k) {
  const sirlar = k.sirlar.map(bul), tekil = [...new Set(k.sirlar)].map(bul);
  const ust = k.foto ? `<img src="${esc(k.foto)}" alt="${esc(kombiBaslik(k))} denemesi" loading="lazy">`
    : `<div class="kolaj" style="--n:${tekil.length}">${tekil.map(kucukGorsel).join("")}</div>`;
  const katlar = sirlar.map((s, i) => `<li><span class="kat">${i + 1}. kat</span>
      <button class="mini" data-ac="detay" data-id="${esc(k.sirlar[i])}" aria-label="${esc(s ? s.kod + " " + s.ad : k.sirlar[i])} ayrıntıları">${kucukGorsel(s)}</button>
      <span><span class="kod">${esc(s ? s.kod : k.sirlar[i])}</span> ${esc(s ? s.ad : "listede yok")}</span></li>`).join("");
  return `<article class="kart kombi">
    <div class="kombi-gorsel">${ust}</div>
    <div class="bilgi"><h3 class="ad">${esc(kombiBaslik(k))}</h3>
      <span class="ek">${[k.camur && k.camur + " çamur", k.pisirim, k.uygulama].filter(Boolean).map(esc).join(" · ")}</span></div>
    <ol class="katlar">${katlar}</ol>
    ${k.not ? `<p class="kombi-not">${esc(k.not)}</p>` : ""}
    <div class="kombi-alt"><span>${esc([k.kim, zaman(k.at)].filter(Boolean).join(" · "))}</span>
      <button class="sil-kucuk" data-ac="kombi-sil" data-id="${esc(k.id)}">Kaldır</button></div></article>`;
}
function kombiler() {
  const q = S.ara.trim().toLocaleLowerCase("tr").replace(/\s+/g, "");
  const esle = id => { const s = bul(id); return !q || (s && (s.ad + s.kod).toLocaleLowerCase("tr").replace(/\s+/g, "").includes(q)); };
  const ks = S.kombiler.filter(k => !q || k.sirlar.some(esle) || k.camur.toLocaleLowerCase("tr").replace(/\s+/g, "").includes(q));
  const ornek = Object.entries(window.ORNEKLER || {}).filter(([id]) => bul(id) && esle(id))
    .sort((a, b) => sirala(bul(a[0]), bul(b[0])))
    .flatMap(([id, ls]) => ls.map(src => ({ id, src })));
  const deneme = ks.length ? `<div class="izgara genis">${ks.map(kombiKart).join("")}</div>`
    : `<div class="bos-kutu"><p>${q ? "Bu sırla kaydedilmiş bir deneme yok." : "Henüz kombinasyon eklenmedi. Pişen bir denemenin fotoğrafını çekip hangi sırların alttan üste sürüldüğünü kaydet; zamanla burası atölyenin test kartelesi olur."}</p>
       <div class="siparis"><button class="dugme ana" data-ac="kombi-ac">Kombinasyon ekle</button></div></div>`;
  return `<section class="bolum"><header><h2>Atölye denemeleri</h2><p>Kat kat sürülen sırlar, çamur ve pişmiş sonuç</p></header>
      ${deneme}</section>
    <section class="bolum"><header><h2>Seramiksir örnekleri</h2><p>Üretici fotoğrafları · bardak, kase ve 1 kat / 3 kat test konileri</p></header>
      ${ornek.length ? `<div class="izgara ornekler">${ornek.map(o => { const s = bul(o.id); return `<figure class="ornek"><button class="gorsel" data-ac="detay" data-id="${esc(o.id)}" aria-label="${esc(s.kod + " " + s.ad)} ayrıntıları"><img src="${esc(o.src)}" alt="${esc(s.ad)} uygulama örneği" loading="lazy"></button><figcaption><span class="kod">${esc(s.kod)}</span> ${esc(s.ad)}</figcaption></figure>`; }).join("")}</div>`
        : `<p class="bos">Bu aramayla eşleşen örnek fotoğraf yok.</p>`}</section>`;
}

function eksikler() {
  const satir = s => `<div class="satir">${gorselHTML(s)}
    <div class="metin"><span class="kod">${esc(s.kod)} · ${tur(s)}</span><br><b>${esc(s.ad)}</b><small>${s.at ? esc((s.kim || "Biri") + " · " + zaman(s.at)) : ""}</small></div>${durumHTML(s)}</div>`;
  const yok = S.sirlar.filter(s => s.d === "yok").sort(sirala), az = S.sirlar.filter(s => s.d === "az").sort(sirala);
  if (!yok.length && !az.length) return `<section class="bolum"><header><h2>Eksik yok</h2></header><p class="bos">Rafta biten ya da azalan sır işaretlenmemiş. Bir kavanoz azaldığında kartındaki <b>Az</b> ya da <b>Bitti</b> düğmesine dokun; burada sipariş listesi olarak toplanır.</p></section>`;
  return (yok.length ? `<section class="bolum"><header><h2>Bitti</h2><p>${yok.length} kalem · önce bunlar</p></header><div class="liste">${yok.map(satir).join("")}</div></section>` : "") +
    (az.length ? `<section class="bolum"><header><h2>Az kaldı</h2><p>${az.length} kalem</p></header><div class="liste">${az.map(satir).join("")}</div></section>` : "") +
    `<div class="siparis"><button class="dugme ana" data-ac="kopyala">Sipariş listesini kopyala</button><button class="dugme" data-ac="excel">Excel indir</button></div>`;
}

function tablo() {
  const r = [...S.sirlar].sort(sirala).map(s => `<tr><td class="kodh">${esc(s.kod)}</td><td>${esc(s.ad)}</td><td>${tur(s)}</td><td class="sayi">${esc(s.sic)}</td>
    <td><select data-ac="sec" data-id="${esc(s.id)}" data-d="${s.d}" aria-label="${esc(s.kod)} durumu">${["var", "az", "yok"].map(x => `<option value="${x}"${x === s.d ? " selected" : ""}>${ETIKET[x]}</option>`).join("")}</select></td>
    <td class="sayi">${s.at ? zaman(s.at) : "—"}</td><td>${esc(s.kim)}</td><td>${esc(s.not)}</td></tr>`).join("");
  const tabloLink = AYAR.TABLO_URL ? `<a class="dugme" href="${esc(AYAR.TABLO_URL)}" target="_blank" rel="noopener">Google Sheets'te aç</a>` : "";
  return `<section class="bolum"><header><h2>Stok tablosu</h2><p>${S.sirlar.length} kalem · durum hücresinden değiştirilebilir</p></header>
    <div class="tablo-kap"><table><thead><tr><th>Kod</th><th>Ad</th><th>Tür</th><th>Pişirim °C</th><th>Durum</th><th>Son değişiklik</th><th>Kim</th><th>Not</th></tr></thead><tbody>${r}</tbody></table></div>
    <div class="siparis"><button class="dugme ana" data-ac="excel">Excel indir</button>${tabloLink}</div></section>`;
}

function kombiOzet(id) {
  const ks = S.kombiler.filter(k => k.sirlar.includes(id));
  if (!ks.length) return "";
  return `<div><h3 class="ara-baslik">Bu sırla denemeler</h3><ul class="gecmis">${ks.map(k => `<li>${esc(kombiBaslik(k))}${k.pisirim ? " · " + esc(k.pisirim) : ""}</li>`).join("")}</ul>
    <a class="dis" href="#kombi" data-ac="kapat">Kombinasyonlara git</a></div>`;
}
function detayDoldur(id) {
  const s = bul(id);
  if (!s) { $("detay").close(); return; }
  const g = S.gecmis.filter(x => x.id === id).slice(0, 8);
  $("detayIc").innerHTML = `<button class="kapat" data-ac="kapat" aria-label="Kapat">×</button>
    ${gorselHTML(s).replace('data-ac="detay"', 'tabindex="-1"')}
    <div class="govde"><div><span class="kod">${esc(s.kod)}</span><h2>${esc(s.ad)}</h2></div>
      <dl><dt>Tür</dt><dd>${tur(s)}</dd>${s.sic ? `<dt>Pişirim</dt><dd>${esc(s.sic)} °C</dd>` : ""}
        <dt>Durum</dt><dd>${ETIKET[s.d]}${s.at ? " · " + esc((s.kim || "Biri") + ", " + zaman(s.at)) : ""}</dd>${s.not ? `<dt>Not</dt><dd>${esc(s.not)}</dd>` : ""}</dl>
      ${durumHTML(s)}
      ${(window.ORNEKLER || {})[id] ? `<div><h3 class="ara-baslik">Seramiksir örnekleri</h3><div class="serit-gorsel">${window.ORNEKLER[id].map(src => `<a href="${esc(src)}" target="_blank" rel="noopener"><img src="${esc(src)}" alt="${esc(s.ad)} uygulama örneği" loading="lazy"></a>`).join("")}</div></div>` : ""}
      ${kombiOzet(id)}
      ${g.length ? `<div><h3 class="ara-baslik">Geçmiş</h3><ul class="gecmis">${g.map(x => `<li>${zaman(x.at)} · ${esc(x.kim || "Biri")} → ${esc(x.durum)}</li>`).join("")}</ul></div>` : ""}
      <div class="alt-dugmeler">${s.url ? `<a class="dis" href="${esc(s.url)}" target="_blank" rel="noopener">Ürün sayfasını aç ↗</a>` : "<span></span>"}
        <button class="dugme tehlike" data-ac="sil" data-id="${esc(s.id)}">Listeden kaldır</button></div></div>`;
}

// ---------- yazma işlemleri
function hataMesaji(e) {
  if (e && e.kod === "pin") return "PIN yanlış ya da girilmemiş. Ayarlar'dan atölye PIN'ini gir.";
  if (e && e.kod === "mevcut") return "Bu kod zaten rafta.";
  if (e && e.kod === "eksik") return "Eksik bilgi var; gerekli alanları doldur.";
  if (e && e.kod === "yok") return "Bu kayıt tabloda bulunamadı; sayfa tazelendi.";
  return "Kaydedilemedi. İnternet bağlantını kontrol edip tekrar dene.";
}
async function islem(f, basari) {
  S.bekleyen++;
  let tamam = false;
  try {
    const v = await f();
    S.sirlar = v.sirlar; S.gecmis = v.gecmis; S.kombiler = v.kombiler || []; S.hata = null; S.sonGuncelleme = new Date();
    if (basari) tost(basari);
    tamam = true;
  } catch (e) {
    tost(hataMesaji(e));
    if (e && e.kod === "pin") ayarAc();
  } finally { S.bekleyen--; }
  if (tamam) render(); else await yenile();  // başarısızsa iyimser değişikliği kaynaktan geri al
  return tamam;
}
function adGerekli() {
  if (S.ayar.ad) return false;
  ayarAc("Değişikliklerde görünmesi için önce adını yaz.");
  return true;
}
async function durumYaz(id, d) {
  const s = bul(id);
  if (!s || s.d === d) return;
  if (adGerekli()) return;
  S.sirlar = S.sirlar.map(x => x.id === id ? { ...x, d, kim: S.ayar.ad, at: new Date().toISOString() } : x);
  render();
  await islem(() => Depo.durum(id, d), `${s.kod} ${s.ad} · ${ETIKET[d]}`);
}
async function sirSil(id, dugme) {
  if (dugme.dataset.onay !== "1") {
    dugme.dataset.onay = "1"; dugme.textContent = "Emin misin? Kaldır";
    setTimeout(() => { if (dugme.isConnected) { dugme.dataset.onay = ""; dugme.textContent = "Listeden kaldır"; } }, 4000);
    return;
  }
  if (adGerekli()) return;
  const s = bul(id);
  $("detay").close();
  await islem(() => Depo.sil(id), `${s.kod} ${s.ad} listeden kaldırıldı`);
}

// ---------- yeni sır
function ekleAc() {
  $("ekleForm").reset(); S.ekleFoto = null; S.ekleGorsel = "";
  $("eOnizleme").hidden = true; $("eHata").hidden = true;
  const grup = { yuksek: "yuksek", boya: "boya" }[S.sekme];
  if (grup) $("eGrup").value = grup;
  $("eBul").disabled = S.mod !== "sheets";
  $("eBulNot").textContent = S.mod === "sheets"
    ? "Kodu yazıp doldur'a basarsan ad, grup, pişirim ve görsel seramiksir.com'dan gelir."
    : "Seramiksir'den doldurma Google Sheets bağlantısıyla çalışır; şimdilik bilgileri elle gir.";
  $("ekle").showModal(); $("eKod").focus();
}
function onizle(src, not) { $("eOnizlemeImg").src = src; $("eGorselNot").textContent = not; $("eOnizleme").hidden = false; }
async function seramiksirdenDoldur() {
  const kod = $("eKod").value.trim();
  if (!kod) { $("eKod").focus(); return; }
  const b = $("eBul"); b.disabled = true; b.textContent = "Aranıyor…"; $("eHata").hidden = true;
  try {
    const j = await Depo.bul(kod);
    if (j.hata) {
      $("eHata").textContent = j.hata === "bulunamadi" ? "Bu kod seramiksir.com'da bulunamadı; bilgileri elle girebilirsin." : "Kod biçimi anlaşılamadı (ör. S 2003, SP 1450, CTK 026).";
      $("eHata").hidden = false; return;
    }
    $("eKod").value = j.kod; if (j.ad) $("eAd").value = j.ad; $("eGrup").value = j.grup; if (j.pisirim) $("eSic").value = j.pisirim; $("eUrl").value = j.baglanti;
    S.ekleGorsel = j.gorsel || "";
    if (S.ekleGorsel && !S.ekleFoto) onizle(S.ekleGorsel, "Seramiksir görseli kullanılacak. Kendi fotoğrafını seçersen o geçer.");
  } catch { $("eHata").textContent = "Seramiksir'e ulaşılamadı; bilgileri elle girebilirsin."; $("eHata").hidden = false; }
  finally { b.disabled = false; b.textContent = "Seramiksir'den doldur"; }
}
function fotoKucult(dosya) {
  return new Promise((ok, red) => {
    const img = new Image(), url = URL.createObjectURL(dosya);
    img.onload = () => {
      const o = Math.min(1, 900 / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * o); c.height = Math.round(img.height * o);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      ok(c.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); red(new Error("görsel")); };
    img.src = url;
  });
}
async function ekleGonder(e) {
  e.preventDefault();
  const sir = { kod: $("eKod").value.trim().toUpperCase().replace(/\s+/g, " "), ad: $("eAd").value.trim(), grup: $("eGrup").value,
    pisirim: $("eSic").value.trim(), baglanti: $("eUrl").value.trim(), gorsel: S.ekleGorsel };
  const hata = !sir.kod || !sir.ad ? "Kod ve ad gerekli." : !kimlik(sir.kod) ? "Kod harf ya da rakam içermeli." : bul(kimlik(sir.kod)) ? "Bu kod zaten rafta." : "";
  if (hata) { $("eHata").textContent = hata; $("eHata").hidden = false; return; }
  if (adGerekli()) return;
  const b = $("eGonder"); b.disabled = true; b.textContent = "Ekleniyor…";
  const tamam = await islem(() => Depo.ekle(sir, S.ekleFoto ? { veri: S.ekleFoto } : null), `${sir.kod} ${sir.ad} rafa eklendi`);
  b.disabled = false; b.textContent = "Rafa ekle";
  if (tamam) { $("ekle").close(); const sek = SEKMELER.find(t => t.gruplar && t.gruplar.some(g => g[0] === sir.grup)); location.hash = sek ? sek.id : "dusuk"; }
}

// ---------- yeni kombinasyon
const DERECE = s => !s ? null : s.grup === "yuksek" ? "yuksek" : s.grup === "boya" ? null : "dusuk";
function sirSecenekleri(bos) {
  const gruplar = [["Düşük derece", ["baz", "artistik", "mat"]], ["Yüksek derece", ["yuksek"]], ["Boyalar", ["boya"]]];
  return `<option value="">${bos}</option>` + gruplar.map(([ad, gs]) => {
    const ls = S.sirlar.filter(s => gs.includes(s.grup)).sort(sirala);
    return ls.length ? `<optgroup label="${ad}">${ls.map(s => `<option value="${esc(s.id)}">${esc(s.kod + " · " + s.ad)}</option>`).join("")}</optgroup>` : "";
  }).join("");
}
function kombiAc() {
  $("kombiForm").reset(); S.kombiFoto = null; $("kOnizleme").hidden = true; $("kHata").hidden = true; $("kUyari").hidden = true;
  $("kCamurDigerAlan").hidden = true;
  $("k1").innerHTML = sirSecenekleri("Sır seç"); $("k2").innerHTML = sirSecenekleri("Boş"); $("k3").innerHTML = sirSecenekleri("Boş");
  $("kombi").showModal();
}
function kombiKontrol() {
  const ss = [$("k1").value, $("k2").value, $("k3").value].filter(Boolean).map(bul);
  const d = new Set(ss.map(DERECE).filter(Boolean));
  $("kUyari").hidden = d.size < 2;
  if (!$("kPis").value && d.size === 1) $("kPis").placeholder = d.has("yuksek") ? "ör. 1220 °C" : "ör. 1040 °C";
}
async function kombiGonder(e) {
  e.preventDefault();
  const sirlar = [$("k1").value, $("k2").value, $("k3").value].filter(Boolean);
  if (!sirlar.length) { $("kHata").textContent = "En az bir kat sır seç."; $("kHata").hidden = false; return; }
  if (adGerekli()) return;
  const camur = $("kCamur").value === "diger" ? $("kCamurDiger").value.trim() : $("kCamur").value;
  const kombi = { sirlar, camur, pisirim: $("kPis").value.trim(), uygulama: $("kUyg").value.trim(), not: $("kNot").value.trim() };
  const b = $("kGonder"); b.disabled = true; b.textContent = "Kaydediliyor…";
  const tamam = await islem(() => Depo.kombiEkle(kombi, S.kombiFoto ? { veri: S.kombiFoto } : null), "Kombinasyon kaydedildi");
  b.disabled = false; b.textContent = "Kaydet";
  if (tamam) { $("kombi").close(); if (location.hash !== "#kombi") location.hash = "kombi"; }
}
async function kombiSil(id, dugme) {
  if (dugme.dataset.onay !== "1") {
    dugme.dataset.onay = "1"; dugme.textContent = "Emin misin?";
    setTimeout(() => { if (dugme.isConnected) { dugme.dataset.onay = ""; dugme.textContent = "Kaldır"; } }, 4000);
    return;
  }
  if (adGerekli()) return;
  await islem(() => Depo.kombiSil(id), "Kombinasyon kaldırıldı");
}

// ---------- ayarlar, dışa aktarma
function ayarAc(not) {
  $("aAd").value = S.ayar.ad; $("aPin").value = S.ayar.pin;
  if (not) tost(not);
  if (!$("ayar").open) $("ayar").showModal();
}
async function excel() {
  if (!window.XLSX) { tost("Excel kütüphanesi yüklenemedi; internet bağlantını kontrol et."); return; }
  const stok = [["Kod", "Ad", "Tür", "Pişirim °C", "Durum", "Son değişiklik", "Kim", "Not", "Bağlantı"],
    ...[...S.sirlar].sort(sirala).map(s => [s.kod, s.ad, tur(s), s.sic, ETIKET[s.d], s.at ? new Date(s.at).toLocaleString("tr-TR") : "", s.kim, s.not, s.url])];
  const gec = [["Tarih", "Kod", "Ad", "Durum", "Kim"], ...S.gecmis.map(x => [x.at ? new Date(x.at).toLocaleString("tr-TR") : "", x.kod, x.ad, x.durum, x.kim])];
  const wb = XLSX.utils.book_new();
  const w1 = XLSX.utils.aoa_to_sheet(stok); w1["!cols"] = [10, 18, 14, 11, 10, 18, 14, 20, 44].map(w => ({ wch: w }));
  const w2 = XLSX.utils.aoa_to_sheet(gec); w2["!cols"] = [18, 10, 18, 18, 14].map(w => ({ wch: w }));
  XLSX.utils.book_append_sheet(wb, w1, "Stok"); XLSX.utils.book_append_sheet(wb, w2, "Geçmiş");
  XLSX.writeFile(wb, `rutubet-sir-stok-${new Date().toLocaleDateString("tr-TR").replace(/\./g, "-")}.xlsx`);
}
async function kopyala() {
  const yok = S.sirlar.filter(s => s.d === "yok").sort(sirala), az = S.sirlar.filter(s => s.d === "az").sort(sirala);
  const m = [`Rutubet Stüdyo · sır siparişi (${new Date().toLocaleDateString("tr-TR")})`];
  if (yok.length) m.push("", "Bitti:", ...yok.map(s => `• ${s.kod} ${s.ad}`));
  if (az.length) m.push("", "Az kaldı:", ...az.map(s => `• ${s.kod} ${s.ad}`));
  const metin = m.join("\n");
  try { await navigator.clipboard.writeText(metin); tost("Sipariş listesi kopyalandı."); }
  catch {
    $("icerik").insertAdjacentHTML("beforeend", `<textarea class="kopya" id="kopyaAlan" readonly>${esc(metin)}</textarea>`);
    const a = $("kopyaAlan"); a.focus(); a.select(); tost("Listeyi seçtim; kopyalayabilirsin.");
  }
}

// ---------- olaylar
document.addEventListener("click", e => {
  const b = e.target.closest("[data-ac]"); if (!b) return;
  const ac = b.dataset.ac;
  if (ac === "set") durumYaz(b.dataset.id, b.dataset.d);
  else if (ac === "detay") { const d = $("detay"); d.dataset.id = b.dataset.id; detayDoldur(b.dataset.id); if (!d.open) d.showModal(); }
  else if (ac === "kapat") b.closest("dialog").close();
  else if (ac === "git") location.hash = b.dataset.s;
  else if (ac === "excel") excel();
  else if (ac === "kopyala") kopyala();
  else if (ac === "sil") sirSil(b.dataset.id, b);
  else if (ac === "kombi-ac") kombiAc();
  else if (ac === "kombi-sil") kombiSil(b.dataset.id, b);
});
document.addEventListener("change", e => { const s = e.target.closest('[data-ac="sec"]'); if (s) durumYaz(s.dataset.id, s.value); });
document.querySelectorAll("dialog").forEach(d => d.addEventListener("click", e => { if (e.target === d) d.close(); }));
$("ara").addEventListener("input", e => { S.ara = e.target.value; render(); });
$("suzgec").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { S.suz = b.dataset.f; yaz("sirRafi.suz", S.suz); render(); } });
$("ekleDugme").addEventListener("click", () => S.sekme === "kombi" ? kombiAc() : ekleAc());
$("eBul").addEventListener("click", seramiksirdenDoldur);
$("eKod").addEventListener("keydown", e => { if (e.key === "Enter" && S.mod === "sheets") { e.preventDefault(); seramiksirdenDoldur(); } });
$("eFoto").addEventListener("change", async e => {
  const f = e.target.files && e.target.files[0]; if (!f) return;
  try { const url = await fotoKucult(f); S.ekleFoto = url.split(",")[1]; onizle(url, "Kendi fotoğrafın kullanılacak."); }
  catch { $("eHata").textContent = "Bu fotoğraf açılamadı; başka bir tane dene."; $("eHata").hidden = false; }
});
$("ekleForm").addEventListener("submit", ekleGonder);
$("kombiForm").addEventListener("submit", kombiGonder);
["k1", "k2", "k3"].forEach(id => $(id).addEventListener("change", kombiKontrol));
$("kCamur").addEventListener("change", () => { $("kCamurDigerAlan").hidden = $("kCamur").value !== "diger"; if ($("kCamur").value === "diger") $("kCamurDiger").focus(); });
$("kFoto").addEventListener("change", async e => {
  const f = e.target.files && e.target.files[0]; if (!f) return;
  try { const url = await fotoKucult(f); S.kombiFoto = url.split(",")[1]; $("kOnizlemeImg").src = url; $("kOnizleme").hidden = false; }
  catch { $("kHata").textContent = "Bu fotoğraf açılamadı; başka bir tane dene."; $("kHata").hidden = false; }
});
$("ayarDugme").addEventListener("click", () => ayarAc());
$("ayarForm").addEventListener("submit", e => {
  e.preventDefault();
  S.ayar = { ad: $("aAd").value.trim().slice(0, 40), pin: $("aPin").value.trim() };
  yaz("sirRafi.ayar", S.ayar); $("ayar").close(); tost("Ayarlar kaydedildi.");
});
if (AYAR.TABLO_URL) { $("tabloLink").href = AYAR.TABLO_URL; $("tabloLink").hidden = false; }

function rota() {
  const h = location.hash.slice(1);
  S.sekme = SEKMELER.some(t => t.id === h) ? h : "dusuk";
  if (S.ara) { S.ara = ""; $("ara").value = ""; }
  render(); window.scrollTo(0, 0);
}
window.addEventListener("hashchange", rota);

// ---------- yükleme ve canlı tutma
async function yenile(sessiz) {
  if (S.bekleyen > 0 && sessiz) return;
  try {
    const v = await Depo.yukle();
    if (S.bekleyen > 0) return;
    S.sirlar = v.sirlar; S.gecmis = v.gecmis; S.kombiler = v.kombiler || []; S.hata = null; S.sonGuncelleme = new Date();
  } catch (e) {
    S.hata = "Tabloya ulaşılamadı. İnternet bağlantını ya da ayarlar.js'teki adresi kontrol et.";
  }
  render();
}
rota();
yenile();
if (S.mod === "sheets") {
  setInterval(() => { if (document.visibilityState === "visible") yenile(true); }, 30000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") yenile(true); });
}
})();
