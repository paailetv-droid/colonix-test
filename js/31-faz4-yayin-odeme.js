/* ColoniX — Faz 4: yayın modu, ödeme/reklam güvenliği
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* =====================================================================
   Faz 4: Yayın modu ve ödeme güvenliği
   KOZMOS_YAYIN.surum: 'gelistirme' (varsayılan: test ödeme düğmesi ve test reklamı açık)
                       'uretim'     (test ödeme KAPALI; satın alma yalnız KOZMOS_ODEME.satinAl ile; sahte reklam ödülü KAPALI)
   Mağaza eklentisi bağlayınca: KOZMOS_ODEME.satinAl = (urunId) => Promise<boolean>
   ===================================================================== */
(function () {
  window.KOZMOS_YAYIN = window.KOZMOS_YAYIN || { surum: 'gelistirme' };
  window.KOZMOS_ODEME = window.KOZMOS_ODEME || { satinAl: null };
  const uretim = () => window.KOZMOS_YAYIN.surum === 'uretim';
  const admob = () => !!(window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.AdMob);
  window.odemeOnayla = function (urunId, ver) {
    analitik('satin_alma', { urun: urunId, durum: 'baslat' });
    if (!uretim()) { analitik('satin_alma', { urun: urunId, durum: 'test_verildi' }); return ver(); }
    const f = window.KOZMOS_ODEME.satinAl;
    if (typeof f !== 'function') { toastGoster('Satın alma şu an kullanılamıyor', 'rose'); analitik('satin_alma', { urun: urunId, durum: 'kullanilamiyor' }); return; }
    let sonuc; try { sonuc = Promise.resolve(f(urunId)); } catch (e) { hataKaydi(e, 'odeme'); sonuc = Promise.resolve(false); }
    sonuc.then(ok => { if (ok === true) { analitik('satin_alma', { urun: urunId, durum: 'tamam' }); ver(); } else { analitik('satin_alma', { urun: urunId, durum: 'iptal' }); toastGoster('Satın alma tamamlanmadı', 'amber'); } })
      .catch(e => { hataKaydi(e, 'odeme'); toastGoster('Satın alma tamamlanamadı', 'rose'); });
  };
  window.satinAlBas = function (i) { odemeOnayla(i < 0 ? 'kozmik_gecis' : 'altin_' + PAKET[i][1], () => testVer(i)); };
  window.v11SatinBas = function (id) { odemeOnayla('v11_' + id, () => v11Satin(id)); };
  // Üretimde AdMob eklentisi yoksa sahte (simüle) reklam ÖDÜL VERMEZ; ara reklam sessizce atlanır
  reklamOnce('analitik-istek', function (ctx) { analitik('reklam', { tur: ctx.ara ? 'ara' : 'odul', ad: String(ctx.baslik).slice(0, 24), durum: 'istek' }); }, 5);
  reklamOnce('uretim-korumasi', function (ctx) {
    if (!(uretim() && !admob())) return;
    if (ctx.ara) return 'atla';
    analitik('reklam', { tur: 'odul', durum: 'yok' }); toastGoster('Reklam şu an gösterilemiyor, ödül verilmedi', 'rose'); return 'iptal';
  }, 10);
  reklamAtlandi('analitik', function (ctx) { analitik('reklam', { tur: ctx.ara ? 'ara' : 'odul', durum: 'atlandi', kural: ctx.neden }); });
  reklamBitti('analitik', function (ctx) { analitik('reklam', { tur: ctx.ara ? 'ara' : 'odul', durum: 'bitti' }); });

  // Yayın denetimi: üretimde kalan engelleri listeler (konsolda ve yayinDenetimi())
  window.yayinDenetimi = function () {
    const e = [];
    if (!uretim()) e.push('KOZMOS_YAYIN.surum "gelistirme": üretim için "uretim" yapın');
    if (window.KOZMOS_ADS && window.KOZMOS_ADS.test) e.push('KOZMOS_ADS.test true: gerçek AdMob kimlikleri (odul/ara) ve test:false gerekli');
    if (window.KOZMOS_ADS && /ca-app-pub-3940256099942544/.test(window.KOZMOS_ADS.odul + window.KOZMOS_ADS.ara)) e.push('AdMob TEST kimlikleri kullanılıyor');
    if (typeof window.KOZMOS_ODEME.satinAl !== 'function') e.push('KOZMOS_ODEME.satinAl bağlı değil (üretimde satın alma kapalı kalır)');
    return e;
  };
  if (uretim()) { const e = window.yayinDenetimi(); if (e.length) console.error('[ColoniX yayın denetimi]', e); }
})();
