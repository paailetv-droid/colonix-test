/* ColoniX — Faz 2.6: Engel taşı bölümleri (bölüm 7, 12, 17, 22…)
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* Kurallar
   - Bölüm başında alt satırlara n taş konur: n = min(7, 3 + ⌊(b-7)/5⌋). İlk 5 taş alt satırda ayrı sütunlarda, fazlası taşın üstünde (hep desteklenir).
   - Taş dolu hücre sayılır: parça içinden geçemez, satır/sütun tamamlanmasına yardım eder; hedef/yabancı sayımına, sera hasarına, tepkimeye GİRMEZ.
   - Tamamlanan satır/sütun taşı kırar: taş başına +5 altın ve +3 sn. Kara delik taşı yutmaz; yardımcı meteor taşa dokunmaz.
   - Düello ve öğreticide yok. */
(function () {
  'use strict';
  window.__tasBolum = function (b) { const Z = ZORLUK.tas; if (!b || b < Z.ilkBolum || (b - Z.ilkBolum) % Z.periyot !== 0) return 0; return Math.min(Z.ust, Z.taban + Math.floor((b - Z.ilkBolum) / Z.artisPeriyot)); };
  const aktifMi = () => !window.__duel && !(window.__ogr && window.__ogr.on);
  const tasSay = () => { let n = 0; for (const s of oyunDurumu.izgara) for (const h of s) if (h === TAS) n++; return n; };
  window.__tasSay = tasSay;
  window.tasEngelCiz = function (ctx, x, y, b) {
    const p = Math.max(1, b * 0.06), s = b - p * 2; ctx.save(); ctx.translate(x + p, y + p);
    const g = ctx.createLinearGradient(0, 0, s, s); g.addColorStop(0, '#6b7280'); g.addColorStop(1, '#374151'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(0, 0, s, s, s * 0.18) : ctx.rect(0, 0, s, s); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = Math.max(1, s * 0.05); ctx.stroke();
    ctx.strokeStyle = 'rgba(15,23,42,.65)'; ctx.lineWidth = Math.max(1, s * 0.06); ctx.beginPath(); ctx.moveTo(s * .25, s * .2); ctx.lineTo(s * .45, s * .5); ctx.lineTo(s * .35, s * .8); ctx.moveTo(s * .45, s * .5); ctx.lineTo(s * .75, s * .6); ctx.stroke();
    ctx.restore();
  };
  window.__tasKoy = function (n) { // taşları yerleştirir (test için de çağrılabilir)
    const g = oyunDurumu.izgara, sut = [...Array(SUTUN).keys()];
    for (let i = sut.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [sut[i], sut[j]] = [sut[j], sut[i]]; }
    const alt = Math.min(n, ZORLUK.tas.altSatirMax); for (let i = 0; i < alt; i++) g[SATIR - 1][sut[i]] = TAS;
    for (let i = alt; i < n; i++) g[SATIR - 2][sut[i - alt]] = TAS;
    return tasSay();
  };
  baslatKanca('tas-engel', ic => function () {
    const r = ic.apply(this, arguments); const n = window.__tasBolum(oyunDurumu.bolumNo);
    if (n && aktifMi() && oyunDurumu.aktifEkran === 'game') {
      __tasKoy(n); toastGoster('🪨 Taş bölümü! Taşların üzerinden geçen satır/sütunu tamamla, kır', 'sky');
      if (window.analitik) analitik('tas_bolum', { bolum: oyunDurumu.bolumNo, tas: n });
    }
    return r;
  });
  satirOnce('tas-say', function (ctx) { ctx.tasOnce = tasSay(); });
  satirSonra('tas-kir', function (ctx) {
    const once = ctx.tasOnce, sonra = tasSay();
    if (once > sonra && oyunDurumu.aktifEkran !== 'blackhole') {
      const k = once - sonra; const T = ZORLUK.tas; oyunDurumu.altin += T.odulAltin * k; oyunDurumu.kalanSure += T.odulSn * k;
      toastGoster(`🪨 ${k} taş kırıldı  +${T.odulAltin * k} altın • +${T.odulSn * k} sn`, 'emerald');
      try { muzikMotoru.titret([20, 20, 40]); } catch (e) { hataKaydi(e); }
      if (window.analitik) analitik('tas_kirildi', { bolum: oyunDurumu.bolumNo, adet: k });
    }
  });
})();
