// Atölyedeki ilk sır listesi (Kasım 2026, raf fotoğraflarından).
// Google Sheets bağlıyken asıl liste tablodan gelir; bu dosya yalnızca demo modunda ve tablonun ilk kurulumunda kullanılır.
// [id, kod, ad, grup, pişirim °C, seramiksir.com adresi]
window.KATALOG_TABAN = [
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

// seramiksir.com ürün sayfalarındaki uygulama fotoğrafları (bardak, kase, 1 kat / 3 kat test konileri)
window.ORNEKLER = {
 "av1614": [
  "img/ornek/av1614-1.jpg"
 ],
 "gl702": [
  "img/ornek/gl702-1.jpg",
  "img/ornek/gl702-2.jpg"
 ],
 "gl753": [
  "img/ornek/gl753-1.jpg",
  "img/ornek/gl753-2.jpg"
 ],
 "s1007": [
  "img/ornek/s1007-1.jpg",
  "img/ornek/s1007-2.jpg"
 ],
 "s1015": [
  "img/ornek/s1015-1.jpg"
 ],
 "s1054": [
  "img/ornek/s1054-1.jpg"
 ],
 "s1055": [
  "img/ornek/s1055-1.jpg"
 ],
 "s1056": [
  "img/ornek/s1056-1.jpg"
 ],
 "s1059": [
  "img/ornek/s1059-1.jpg"
 ],
 "s1060": [
  "img/ornek/s1060-1.jpg",
  "img/ornek/s1060-2.jpg"
 ],
 "s1080": [
  "img/ornek/s1080-1.jpg",
  "img/ornek/s1080-2.jpg"
 ],
 "s1714": [
  "img/ornek/s1714-1.jpg"
 ],
 "s2022": [
  "img/ornek/s2022-1.jpg"
 ],
 "sp1128": [
  "img/ornek/sp1128-1.jpg"
 ],
 "sp1129": [
  "img/ornek/sp1129-1.jpg"
 ],
 "sp1209": [
  "img/ornek/sp1209-1.jpg",
  "img/ornek/sp1209-2.jpg"
 ],
 "sp1335": [
  "img/ornek/sp1335-1.jpg",
  "img/ornek/sp1335-2.jpg"
 ],
 "sp1464": [
  "img/ornek/sp1464-1.jpg"
 ],
 "sp1486": [
  "img/ornek/sp1486-1.jpg"
 ],
 "sp1489": [
  "img/ornek/sp1489-1.jpg"
 ],
 "sp1580": [
  "img/ornek/sp1580-1.jpg",
  "img/ornek/sp1580-2.jpg"
 ]
};
