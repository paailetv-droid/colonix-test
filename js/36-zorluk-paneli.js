/* ColoniX — Zorluk paneli (yalnız geliştirme sürümü)
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil).
   Ayarlar ekranından açılır; telefonda konsol olmadan denge ayarı yapmak içindir. Değerler localStorage'da kalır (kozmos_zorluk).
   Bölüm başında hesaplanan değerler (hedef, süre) yeni bölümde geçerli olur; düşme hızı, rüzgâr ve taş ödülü anında. */
(function () {
  'use strict';
  zorlukYukle();
  const ALANLAR = [ // [başlık, yol, adım]
    ['Hedef eşiği', [['taban', 'hedef.taban', 1], ['artış/bölüm', 'hedef.artis', 0.1], ['üst', 'hedef.ust', 1]]],
    ['Süre', [['başlangıç sn', 'sure.bas', 5], ['artış sn/bölüm', 'sure.artis', 0.5], ['tavan sn', 'sure.tavan', 5], ['K üst', 'sure.carpanUst', 0.05], ['K artış', 'sure.carpanArtis', 0.01], ['parça sn başlangıç', 'sure.tppBas', 0.1], ['parça sn düşüş', 'sure.tppDusus', 0.01], ['parça sn taban', 'sure.tppTaban', 0.1], ['pay başlangıç', 'sure.payBas', 0.05], ['pay düşüş', 'sure.payDusus', 0.01], ['pay taban', 'sure.payTaban', 0.05], ['üst sınır', 'sure.ust', 5], ['alt (bölüm≤3)', 'sure.altIlk3', 5], ['alt', 'sure.alt', 5]]],
    ['Düşme hızı (ms/satır)', [['bölüm 1-2', 'dusme.ilk2', 10], ['sonra', 'dusme.sonra', 10], ['düşüş/bölüm', 'dusme.dusus', 1], ['taban', 'dusme.taban', 10], ['rahat kip ×', 'dusme.rahatCarpan', 0.05]]],
    ['Sera', [['yabancı başına', 'sera.yabanciBasina', 0.5]]],
    ['Özel bölüm (rüzgâr/sis)', [['periyot', 'ozel.periyot', 1], ['rüzgâr uyarı sn', 'ozel.ruzgarUyariSn', 0.1], ['sık rüzgâr k ≥', 'ozel.ruzgarSikK', 1]]],
    ['Taş bölümleri', [['ilk bölüm', 'tas.ilkBolum', 1], ['periyot', 'tas.periyot', 1], ['başlangıç taş', 'tas.taban', 1], ['üst', 'tas.ust', 1], ['artış her … bölüm', 'tas.artisPeriyot', 1], ['ödül altın/taş', 'tas.odulAltin', 1], ['ödül sn/taş', 'tas.odulSn', 1]]]
  ];
  const mmss = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  function tablo(n = 30) {
    const d = oyunDurumu, b0 = d.bolumNo, duel = window.__duel, rahat = muzikMotoru.ayarlar.rahat; window.__duel = null; muzikMotoru.ayarlar.rahat = false;
    let h = '<tr><th>B</th><th>hedef</th><th>süre</th><th>düşme</th><th>zorluk</th><th>özel</th></tr>';
    try { for (let b = 1; b <= n; b++) { d.bolumNo = b; const oz = __ozelBolum(b), ts = __tasBolum(b); const ozet = [oz && oz.ruzgar && '💨', oz && oz.sis && '🌫️', ts && '🪨×' + ts].filter(Boolean).join(' ');
      h += `<tr${ozet ? ' class="oz"' : ''}><td>${b}</td><td>${hedefEsigiHesapla(b)}</td><td>${mmss(__sureHesapla(b))}</td><td>${Math.round(__dusmeMs())}</td><td>${zorlukAd(b)}</td><td>${ozet}</td></tr>`; } }
    finally { d.bolumNo = b0; window.__duel = duel; muzikMotoru.ayarlar.rahat = rahat; }
    return h;
  }
  window.__zorlukTabloHtml = tablo;
  function ac() {
    let e = document.getElementById('zorlukPanel'); if (e) e.remove();
    e = document.createElement('div'); e.id = 'zorlukPanel';
    e.style.cssText = 'position:fixed;inset:0;z-index:95;background:#070614f2;color:#e5e7eb;overflow:auto;padding:12px 14px 40px;font:600 13px Figtree,system-ui,sans-serif';
    const farkli = Object.keys(zorlukFarklar()).length;
    e.innerHTML = `<style>#zorlukPanel input{width:74px;background:#0f172a;color:#fde68a;border:1px solid #334155;border-radius:8px;padding:5px 6px;font:700 13px system-ui}#zorlukPanel table{width:100%;border-collapse:collapse;margin-top:6px}#zorlukPanel td,#zorlukPanel th{padding:3px 6px;text-align:center;border-bottom:1px solid #1e293b;font-size:12px}#zorlukPanel tr.oz td{color:#7dd3fc}#zorlukPanel .sat{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:3px 0}#zorlukPanel h3{margin:14px 0 4px;color:#fcd34d;font:800 14px system-ui}#zorlukPanel button{padding:9px 14px;border-radius:12px;border:0;font-weight:900}</style>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:17px;color:#fcd34d">🎚 Zorluk (geliştirici)</b><button id="zpKapat" style="background:#2563eb;color:#fff">KAPAT</button></div>
      <div style="color:#93c5fd;font-size:12px;margin:4px 0 8px">Hedef ve süre yeni bölümde geçerli olur. Düşme hızı, rüzgâr, taş ödülü anında. Değişiklikler bu cihazda kalır.<br><span id="zpFark">${farkli ? farkli + ' ayar varsayılandan farklı' : 'tüm ayarlar varsayılan'}</span></div>
      <button id="zpSifir" style="background:#7f1d1d;color:#fff">VARSAYILANA DÖN</button>
      ${ALANLAR.map(([bas, al]) => `<h3>${bas}</h3>` + al.map(([ad, yol, adim]) => `<div class="sat"><span>${ad}</span><input type="number" step="${adim}" data-yol="${yol}" value="${zorlukOku(yol)}"></div>`).join('')).join('')}
      <h3>Bölüm tablosu (1–30)</h3><table id="zpTablo">${tablo()}</table>`;
    document.body.appendChild(e);
    const yenile = () => { document.getElementById('zpTablo').innerHTML = tablo(); const f = Object.keys(zorlukFarklar()).length; document.getElementById('zpFark').textContent = f ? f + ' ayar varsayılandan farklı' : 'tüm ayarlar varsayılan'; };
    e.querySelectorAll('input[data-yol]').forEach(i => i.addEventListener('input', () => { const v = parseFloat(i.value); if (isFinite(v)) { zorlukAyarla(i.dataset.yol, v); yenile(); } }));
    document.getElementById('zpKapat').onclick = () => e.remove();
    document.getElementById('zpSifir').onclick = () => { zorlukSifirla(); ac(); };
  }
  window.zorlukPaneliAc = ac;
  window.zorlukTablosu = function (n = 30) { const d = oyunDurumu, b0 = d.bolumNo, duel = window.__duel; window.__duel = null; const s = []; try { for (let b = 1; b <= n; b++) { d.bolumNo = b; s.push({ bolum: b, hedef: hedefEsigiHesapla(b), sure: mmss(__sureHesapla(b)), dusmeMs: Math.round(__dusmeMs()), zorluk: zorlukAd(b), ruzgar: !!(__ozelBolum(b) || {}).ruzgar, sis: !!(__ozelBolum(b) || {}).sis, tas: __tasBolum(b) }); } } finally { d.bolumNo = b0; window.__duel = duel; } if (console.table) console.table(s); return s; };
  // Ayarlar ekranına düğme (yalnız geliştirme sürümü)
  const as = document.getElementById('ekranAyarlar');
  if (as && zorlukDevMi()) { const kap = as.querySelector('div'); if (kap) kap.insertAdjacentHTML('beforeend', '<div style="padding:8px 14px"><button id="zorlukDugme" style="width:100%;padding:10px;border-radius:12px;font:800 12px Figtree;background:#1e293b;color:#fde68a;border:1px dashed #475569">🎚 Zorluk ayarları (geliştirici)</button></div>'); const b = document.getElementById('zorlukDugme'); if (b) b.onclick = ac; }
})();
