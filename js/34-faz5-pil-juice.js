/* ColoniX — Faz 5: pil/performans, kombo juice, PWA kaydı
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* ===== Faz 5: pil/performans + dokunsal "juice" =====
   - Nebula arka planı: bulutlar bir kez çizilip önbelleğe alınır, yıldız/gezegen 30 fps (pil azken 15 fps) çizilir.
   - Arka plan sekmesinde çizim durur (tarayıcı zaten rAF'i durdurur; ayrıca düşük güç kipi için pil API'si dinlenir).
   - prefers-reduced-motion: ekran sarsıntısı ve ek animasyonlar kapanır.
   - Kombo ≥3: kombo ile ölçeklenen tahta sarsıntısı + titreşim. */
(function () {
  'use strict';
  const azHareket = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let dusukGuc = false;
  // Oyun ekranında arka plan tahtanın arkasında kalır: 15 fps yeter (pil azken 10); diğer ekranlarda 30 (pil azken 15)
  const aralik = () => { const oyun = oyunDurumu.aktifEkran === 'game'; return 1000 / (dusukGuc ? (oyun ? 10 : 15) : (oyun ? 15 : 30)); };
  window.__nebulaFps = () => Math.round(1000 / aralik());
  try { if (navigator.getBattery) navigator.getBattery().then(b => { const g = () => { dusukGuc = !b.charging && b.level <= 0.2; }; g(); b.addEventListener('levelchange', g); b.addEventListener('chargingchange', g); }).catch(e => hataKaydi(e)); } catch (e) { hataKaydi(e); }
  let bulutKanvas = null, bw = 0, bh = 0, sonCizim = -1e9;
  function bulutlar(w, h) {
    bulutKanvas = document.createElement('canvas'); bulutKanvas.width = bw = w; bulutKanvas.height = bh = h; const c = bulutKanvas.getContext('2d');
    const b1 = c.createRadialGradient(w * 0.22, h * 0.24, 10, w * 0.22, h * 0.24, w * 0.65);
    b1.addColorStop(0, 'rgba(139, 92, 246, 0.22)'); b1.addColorStop(0.5, 'rgba(245, 158, 11, 0.08)'); b1.addColorStop(1, 'rgba(9, 7, 22, 0)'); c.fillStyle = b1; c.fillRect(0, 0, w, h);
    const b2 = c.createRadialGradient(w * 0.82, h * 0.68, 10, w * 0.82, h * 0.68, w * 0.6);
    b2.addColorStop(0, 'rgba(251, 146, 60, 0.14)'); b2.addColorStop(0.55, 'rgba(79, 70, 229, 0.12)'); b2.addColorStop(1, 'rgba(9, 7, 22, 0)'); c.fillStyle = b2; c.fillRect(0, 0, w, h);
  }
  window.__nebulaCizimSayisi = 0;
  nebulaArkaPlaniCiz = function (sn) {
    const t = performance.now(); if (t - sonCizim < aralik() - 2) return; sonCizim = t; window.__nebulaCizimSayisi++;
    const w = nebulaKanvas.width, h = nebulaKanvas.height, c = nebulaCtx; if (!bulutKanvas || bw !== w || bh !== h) bulutlar(w, h);
    const g = GEZEGENLER[oyunDurumu.gezegenIdx] || GEZEGENLER[0];
    c.clearRect(0, 0, w, h); c.drawImage(bulutKanvas, 0, 0);
    for (const y of yildizlar) { c.fillStyle = `rgba(254, 249, 195, ${0.25 + 0.55 * Math.sin(sn * 1.5 + y.faz)})`; c.beginPath(); c.arc(y.x * w, y.y * h, y.r, 0, Math.PI * 2); c.fill(); }
    const px = w * 0.80, py = h * 0.26 + Math.sin(sn * 0.6) * 5;
    c.fillStyle = g.anaRenk; c.globalAlpha = 0.36; c.beginPath(); c.arc(px, py, 34, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(253, 230, 138, 0.35)'; c.lineWidth = 2; c.beginPath(); c.ellipse(px, py, 52, 14, -0.25, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1;
  };
  // kombo juice (komboGoster 3. katmanda yerel olduğundan oradan çağrılır)
  window.__komboJuice = function (k) {
    try {
      if (k >= 3 && !azHareket() && tahtaCerceve.animate) {
        const a = Math.min(7, 2 + k); tahtaCerceve.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${a}px,${-a / 2}px)` }, { transform: `translate(${-a}px,${a / 2}px)` }, { transform: `translate(${a / 2}px,0)` }, { transform: 'translate(0,0)' }], { duration: 260 + k * 20, easing: 'ease-out' });
      }
      if (k >= 3) muzikMotoru.titret([20, 15, 30 + Math.min(k, 8) * 8]);
    } catch (e) { hataKaydi(e); }
  };
  // PWA / çevrimdışı (yalnız http/https; file:// ve Capacitor'da gerekmez)
  try { if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && location.hostname !== 'localhost') navigator.serviceWorker.register('sw.js').catch(e => hataKaydi(e)); } catch (e) { hataKaydi(e); }
})();

/* Faz 5.1: taş sprite önbelleği — tahtadaki her hücre için gradyan/yol/yazı çizmek yerine (element, boyut, renk) başına bir kez
   çizilip drawImage ile basılır. Telefon benzetiminde (CPU x6) dolu tahta 32 fps → hedef ≥50 fps. Konum tam piksele yuvarlanır. */
(function () {
  'use strict';
  const _kt = kristalTasCiz, onbellek = new Map(); let sayac = 0; window.__spriteIstatistik = () => ({ boyut: onbellek.size, cizim: sayac });
  const temizle = () => onbellek.clear();
  try { document.fonts && document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', temizle); } catch (e) { hataKaydi(e); }
  window.__spriteTemizle = temizle;
  kristalTasCiz = function (ctx, x, y, boyut, el, alfa = 1) {
    if (alfa !== 1 || boyut < 8 || boyut > 120) return _kt.apply(this, arguments);
    let sc = 1; try { sc = Math.min(3, Math.max(1, ctx.getTransform().a)); } catch (e) { sc = 1; } sc = Math.round(sc * 2) / 2; // yüksek çözünürlüklü tuvalde sprite de o çözünürlükte
    const def = ELEMENTLER[el] || ELEMENTLER.O, anahtar = ((window.v3 || (typeof v3 !== 'undefined' && v3) || {}).kuf || {}).tema + '|' + el + '|' + boyut.toFixed(1) + '|' + sc + '|' + def.ust + def.alt + def.yazi + def.simge;
    let sp = onbellek.get(anahtar);
    if (!sp) {
      if (onbellek.size > 400) onbellek.clear();
      const w = Math.ceil(boyut) + 2; sp = document.createElement('canvas'); sp.width = sp.height = Math.ceil(w * sc); sp.__w = w; const sx = sp.getContext('2d'); sx.scale(sc, sc); _kt(sx, 0, 0, boyut, el, 1); onbellek.set(anahtar, sp);
    }
    sayac++; if (sc > 1) ctx.drawImage(sp, Math.round(x * sc) / sc, Math.round(y * sc) / sc, sp.__w, sp.__w); else ctx.drawImage(sp, Math.round(x), Math.round(y));
  };
})();
