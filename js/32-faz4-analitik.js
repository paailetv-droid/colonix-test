/* ColoniX — Faz 4: yerel analitik
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* =====================================================================
   Faz 4: Yerel analitik (kişisel veri YOK: ad, e-posta, cihaz kimliği kaydedilmez)
   Olaylar localStorage'ta (en çok 300) tutulur; KOZMOS_ANALITIK_SINK(olay) tanımlanırsa oraya da gönderilir.
   analitikOzet(): bölüm başarı oranları, öğretici tamamlanma, reklam izleme, satın alma hunisi.
   ===================================================================== */
(function () {
  const KEY = 'kozmos_analitik', MAX = 300; let kuyruk = [], yaz = 0;
  try { kuyruk = JSON.parse(localStorage.getItem(KEY) || '[]'); if (!Array.isArray(kuyruk)) kuyruk = []; } catch (e) { kuyruk = []; }
  const kaydet = () => { try { localStorage.setItem(KEY, JSON.stringify(kuyruk)); } catch (e) { hataKaydi(e, 'analitik'); } };
  window.analitik = function (ad, veri) {
    try {
      const o = Object.assign({ t: Date.now(), o: ad }, veri || {});
      kuyruk.push(o); if (kuyruk.length > MAX) kuyruk.splice(0, kuyruk.length - MAX);
      clearTimeout(yaz); yaz = setTimeout(kaydet, 800);
      if (typeof window.KOZMOS_ANALITIK_SINK === 'function') window.KOZMOS_ANALITIK_SINK(o);
    } catch (e) { hataKaydi(e, 'analitik'); }
  };
  window.analitikOlaylar = () => kuyruk.slice();
  window.analitikTemizle = () => { kuyruk = []; kaydet(); };
  window.analitikOzet = function () {
    const say = (ad, f) => kuyruk.filter(o => o.o === ad && (!f || f(o))).length, bolum = {};
    kuyruk.forEach(o => { if (o.bolum != null) { const b = bolum[o.bolum] = bolum[o.bolum] || { basla: 0, kazan: 0, kayip: 0 }; if (o.o === 'oyun_basla') b.basla++; else if (o.o === 'bolum_kazan') b.kazan++; else if (o.o === 'bolum_kayip') b.kayip++; } });
    Object.values(bolum).forEach(b => { b.basari = b.kazan + b.kayip ? Math.round(100 * b.kazan / (b.kazan + b.kayip)) + '%' : '-'; });
    const og = { basla: say('ogretici_adim', o => o.adim === 1), bitti: say('ogretici_bitti', o => !o.atla), atla: say('ogretici_bitti', o => o.atla) };
    const rk = { istek: say('reklam', o => o.durum === 'istek'), bitti: say('reklam', o => o.durum === 'bitti'), odul: say('reklam', o => o.tur === 'odul' && o.durum === 'bitti') };
    const sa = { baslat: say('satin_alma', o => o.durum === 'baslat'), tamam: say('satin_alma', o => o.durum === 'tamam' || o.durum === 'test_verildi') };
    return { olay: kuyruk.length, bolum, ogretici: og, reklam: rk, satinAlma: sa, tepkime: say('tepkime') };
  };
  analitik('oturum', { v: 'faz4', ekran: innerWidth + 'x' + innerHeight });
  // --- kancalar ---
  baslatKanca('analitik', ic => function () {
    const r = ic.apply(this, arguments); if (oyunDurumu.aktifEkran === 'game') analitik('oyun_basla', { bolum: oyunDurumu.bolumNo, duel: !!window.__duel }); return r;
  });
  yasamKanca('analitik', ic => function () {
    const once = oyunDurumu.aktifEkran === 'life', d = oyunDurumu, r = ic.apply(this, arguments);
    if (!once && !window.__duel) analitik('bolum_kazan', { bolum: d.bolumNo, kalan: Math.round(d.kalanSure), kombo: d.maxKombo || 0 }); return r;
  });
  kayipOnce('analitik', function () {
    const d = oyunDurumu, ilk = d.aktifEkran === 'game';
    if (ilk && !window.__duel) { let top = 0, say = 0; try { const h = aktifGezegenVeHedefleriAl().hedefler; Object.keys(h).forEach(k => { top += h[k]; say += Math.min(h[k], d.ilerleme[k] || 0); }); } catch (e) { hataKaydi(e); }
      analitik('bolum_kayip', { bolum: d.bolumNo, neden: d.kalanSure <= 0 ? 'sure' : 'tavan', ilerleme: top ? Math.round(100 * say / top) : 0 }); }
  }, 10);
})();
