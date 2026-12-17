/* ColoniX — Gerçek reklam (AdMob) ve satın alma (RevenueCat) bağlantısı.
   Yalnız yerel (Capacitor) uygulamada çalışır; tarayıcıda/PWA'da test akışı (js/31, js/15) kalır.
   • Reklam: UMP onayı (AB/İngiltere) + iOS ATT izni → AdMob başlatma → ara/ödüllü reklam (js/15 nativeAd).
     Kitle: genel / 13+ (kişiselleştirilmiş reklam onaya bağlı, içerik sınırı "Teen"). Çocuk modu için KOZMOS_ENTEG.kitle='cocuk'.
   • Satın alma: RevenueCat (@revenuecat/purchases-capacitor). Makbuz doğrulaması RevenueCat sunucusunda; abonelik durumu 'entitlement' ile gelir.
   • TÜM kimlikler tek yerde: aşağıdaki KOZMOS_ENTEG. Şu an Google'ın herkese açık TEST reklam kimlikleri ve boş RevenueCat anahtarı var → gerçek para/reklam yok.
   Rehber: tasarim/yayin-rehberi.md (hesap açma, kimlikleri doldurma, mağaza ürünleri). Test: tests/entegrasyon.js (sahte eklentilerle). */
(function () {
  'use strict';
  const CAP = () => window.Capacitor, native = () => { const c = CAP(); return !!(c && c.isNativePlatform && c.isNativePlatform()); };
  const platform = () => { const c = CAP(); return c && c.getPlatform ? c.getPlatform() : 'web'; };
  const eklenti = ad => { const c = CAP(); return native() && c.Plugins && c.Plugins[ad] ? c.Plugins[ad] : null; };

  const CFG = window.KOZMOS_ENTEG = {
    kitle: 'genel', // 'genel' (13+) | 'cocuk' (kişiselleştirme kapalı, çocuk işareti açık; Apple Kids / Google Aile politikaları ayrıca gerekir)
    admob: {
      test: true, // GERÇEK kimlikleri yazınca false yap
      // Google'ın herkese açık test kimlikleri (developers.google.com/admob). Gerçek: AdMob panelinde uygulama + 2 reklam birimi aç.
      android: { app: 'ca-app-pub-3940256099942544~3347511713', ara: 'ca-app-pub-3940256099942544/1033173712', odul: 'ca-app-pub-3940256099942544/5224354917' },
      ios: { app: 'ca-app-pub-3940256099942544~1458002511', ara: 'ca-app-pub-3940256099942544/4411468910', odul: 'ca-app-pub-3940256099942544/1712485313' }
    },
    rc: { android: '', ios: '' }, // RevenueCat genel SDK anahtarları: "goog_…" (Android) ve "appl_…" (iOS)
    // oyun ürün kimliği → mağaza ürün kimliği (Google Play / App Store Connect'te AYNI kimlikle oluşturulur)
    urunler: {
      altin_500: 'colonix_altin_500', altin_1200: 'colonix_altin_1200', altin_3000: 'colonix_altin_3000', altin_8000: 'colonix_altin_8000',
      kozmik_gecis: 'colonix_kozmik_gecis_haftalik', v11_starter: 'colonix_baslangic', v11_noads: 'colonix_reklamsiz'
    },
    abonelik: ['kozmik_gecis'],                                  // diğerleri tek seferlik (altın paketleri tüketilir)
    hak: { gecis: 'gecis', reklamsiz: 'noads' },                 // RevenueCat "entitlement" kimlikleri
    fiyat: {}                                                    // mağazadan okunan yerel fiyat metinleri (otomatik dolar)
  };
  const KA = window.KOZMOS_ADS = window.KOZMOS_ADS || {}; // js/15'te { test, odul, ara }; kimlikler platforma göre seçilir
  const kimlik = tur => (CFG.admob[platform() === 'ios' ? 'ios' : 'android'] || CFG.admob.android)[tur];
  Object.defineProperty(KA, 'odul', { get: () => kimlik('odul'), configurable: true });
  Object.defineProperty(KA, 'ara', { get: () => kimlik('ara'), configurable: true });
  Object.defineProperty(KA, 'test', { get: () => !!CFG.admob.test, set: v => { CFG.admob.test = !!v; }, configurable: true });

  /* ---------------- REKLAM: onay + izin + başlatma (bir kez) ---------------- */
  let adSoz = null;
  window.KOZMOS_ENTEG_HAZIR = function () { // js/15 nativeAd her reklamdan önce bekler; false → reklam istenmez
    if (adSoz) return adSoz; const A = eklenti('AdMob'); if (!A) return Promise.resolve(false);
    const cocuk = CFG.kitle === 'cocuk';
    adSoz = (async () => {
      try {
        if (platform() === 'ios' && !cocuk) { try { const d = await A.trackingAuthorizationStatus(); if (d && d.status === 'notDetermined') await A.requestTrackingAuthorization(); } catch (e) { hataKaydi(e, 'att'); } }
        let can = true;
        try { let ci = await A.requestConsentInfo({ tagForUnderAgeOfConsent: cocuk }); if (ci && ci.isConsentFormAvailable && ci.status === 'REQUIRED') ci = await A.showConsentForm(); can = !(ci && ci.canRequestAds === false); window.__adGizlilikSecenek = !!(ci && ci.privacyOptionsRequirementStatus === 'REQUIRED'); } catch (e) { hataKaydi(e, 'ump'); }
        await A.initialize({ initializeForTesting: !!CFG.admob.test, tagForChildDirectedTreatment: cocuk, tagForUnderAgeOfConsent: cocuk, maxAdContentRating: cocuk ? 'General' : 'Teen' });
        analitik('reklam', { tur: 'sdk', durum: can ? 'hazir' : 'onay_yok' }); return can;
      } catch (e) { hataKaydi(e, 'admob-baslat'); adSoz = null; return false; }
    })();
    return adSoz;
  };
  window.gizlilikSecenekleri = async function () { const A = eklenti('AdMob'); if (!A) return toastGoster('Yalnızca mobil uygulamada', 'amber'); try { await window.KOZMOS_ENTEG_HAZIR(); await A.showPrivacyOptionsForm(); } catch (e) { hataKaydi(e, 'gizlilik-formu'); toastGoster('Gizlilik seçenekleri açılamadı', 'rose'); } };

  /* ---------------- SATIN ALMA: RevenueCat ---------------- */
  let rcSoz = null, urunOnbellek = {};
  const P = () => eklenti('Purchases');
  function rcHazir() {
    if (rcSoz) return rcSoz; const p = P(); const anahtar = CFG.rc[platform() === 'ios' ? 'ios' : 'android'];
    if (!p || !anahtar) return Promise.resolve(false); // anahtar sonradan gelebilir: başarısızlığı önbelleğe alma
    rcSoz = (async () => {
      try {
        await p.configure({ apiKey: anahtar });
        try { await p.addCustomerInfoUpdateListener(bilgi => haklariIsle(bilgi && bilgi.customerInfo ? bilgi.customerInfo : bilgi)); } catch (e) { hataKaydi(e, 'rc-dinle'); }
        try { const r = await p.getCustomerInfo(); await haklariIsle(r.customerInfo); } catch (e) { hataKaydi(e, 'rc-bilgi'); }
        fiyatlariYukle(); return true;
      } catch (e) { hataKaydi(e, 'rc-baslat'); rcSoz = null; return false; }
    })();
    return rcSoz;
  }
  async function urunBul(oyunId) {
    const sid = CFG.urunler[oyunId], p = P(); if (!sid || !p) return null; if (urunOnbellek[sid]) return urunOnbellek[sid];
    const tur = CFG.abonelik.includes(oyunId) ? 'SUBSCRIPTION' : 'NON_SUBSCRIPTION';
    const r = await p.getProducts({ productIdentifiers: [sid], type: tur }); const u = r && r.products && r.products[0]; if (u) urunOnbellek[sid] = u; return u || null;
  }
  async function fiyatlariYukle() {
    const p = P(); if (!p) return;
    for (const grup of [false, true]) {
      const ids = Object.keys(CFG.urunler).filter(k => CFG.abonelik.includes(k) === grup); if (!ids.length) continue;
      try {
        const r = await p.getProducts({ productIdentifiers: ids.map(k => CFG.urunler[k]), type: grup ? 'SUBSCRIPTION' : 'NON_SUBSCRIPTION' });
        (r.products || []).forEach(u => { const k = ids.find(x => CFG.urunler[x] === u.identifier); if (k) { urunOnbellek[u.identifier] = u; CFG.fiyat[k] = u.priceString; } });
      } catch (e) { hataKaydi(e, 'rc-fiyat'); }
    }
    fiyatlariYaz();
  }
  function fiyatlariYaz() { // yerel fiyatları arayüze işler
    try { ['500', '1200', '3000', '8000'].forEach(n => { const i = PAKET.findIndex(x => String(x[1]) === n); if (i >= 0 && CFG.fiyat['altin_' + n]) PAKET[i][2] = CFG.fiyat['altin_' + n]; }); } catch (e) { hataKaydi(e, 'fiyat-paket'); }
    try { if (window.__URUN) { if (CFG.fiyat.v11_starter) window.__URUN.starter[1] = CFG.fiyat.v11_starter; if (CFG.fiyat.v11_noads) window.__URUN.noads[1] = CFG.fiyat.v11_noads; } } catch (e) { hataKaydi(e, 'fiyat-urun'); }
    try { menuYenile(); } catch (e) { /* menü henüz yok */ }
  }
  window.fiyat = (id, varsayilan) => CFG.fiyat[id] || varsayilan;

  // Mağaza haklarını oyun durumuna işler (RevenueCat müşteri bilgisi)
  async function haklariIsle(info) {
    if (!info || !info.entitlements) return; const act = info.entitlements.active || {}, g = act[CFG.hak.gecis], n = act[CFG.hak.reklamsiz]; let degisti = false;
    if (g) { const bit = g.expirationDateMillis || (Date.now() + 7 * 864e5); if (v3.gecis !== bit) { v3.gecis = bit; degisti = true; } v3.gecisRc = 1; }
    else if (v3.gecisRc && v3.gecis > Date.now()) { v3.gecis = 0; degisti = true; } // abonelik bitti/iptal edildi
    if (n) { const v = (v3.v11 = v3.v11 || {}); if (!v.na) { v.na = 1; degisti = true; } }
    if (degisti) { try { v3Yaz(); menuYenile(); } catch (e) { hataKaydi(e, 'hak-yaz'); } }
  }

  // js/31 odemeOnayla bu işlevi çağırır (üretimde zorunlu; geliştirmede test akışı kullanılır)
  window.KOZMOS_ODEME.satinAl = async function (oyunId) {
    const p = P(); if (!p) { toastGoster('Satın alma yalnızca mobil uygulamada', 'amber'); return false; }
    if (!(await rcHazir())) { toastGoster('Mağaza şu an hazır değil', 'rose'); return false; }
    try {
      const u = await urunBul(oyunId); if (!u) { toastGoster('Ürün bulunamadı', 'rose'); analitik('satin_alma', { urun: oyunId, durum: 'urun_yok' }); return false; }
      const r = await p.purchaseStoreProduct({ product: u });
      setTimeout(() => haklariIsle(r && r.customerInfo), 80); // oyun ödülü verildikten sonra gerçek bitiş tarihini uygula
      return true;
    } catch (e) {
      if (e && (e.userCancelled || e.code === '1' || e.code === 1)) return false;
      hataKaydi(e, 'satin-alma'); toastGoster('Satın alma tamamlanamadı', 'rose'); return false;
    }
  };
  window.satinAlimlariGeriYukle = async function () { // App Store kuralı: geri yükleme düğmesi şart
    const p = P(); if (!p) return toastGoster('Yalnızca mobil uygulamada', 'amber');
    if (!(await rcHazir())) return toastGoster('Mağaza şu an hazır değil', 'rose');
    try { const r = await p.restorePurchases(); await haklariIsle(r.customerInfo); const a = r.customerInfo && r.customerInfo.entitlements ? Object.keys(r.customerInfo.entitlements.active || {}).length : 0; toastGoster(a ? 'Satın alımların geri yüklendi' : 'Geri yüklenecek satın alım bulunamadı', a ? 'emerald' : 'amber'); }
    catch (e) { hataKaydi(e, 'geri-yukle'); toastGoster('Geri yükleme başarısız', 'rose'); }
  };

  // Uygulama açılışı / öne dönüş: abonelik durumunu tazele; ilk reklamdan önce onay akışını hazırla
  const basla = () => { if (!native()) return; rcHazir(); setTimeout(() => window.KOZMOS_ENTEG_HAZIR(), 1500); };
  if (document.readyState === 'complete') setTimeout(basla, 300); else window.addEventListener('load', () => setTimeout(basla, 300));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && P() && rcSoz) P().getCustomerInfo().then(r => haklariIsle(r.customerInfo)).catch(e => hataKaydi(e, 'rc-tazele')); });

  // Yayın denetimi: gerçek yayın için kalan işleri de listeler
  const _yd = window.yayinDenetimi;
  window.yayinDenetimi = function () {
    const e = _yd ? _yd() : [];
    if (!CFG.rc.android) e.push('KOZMOS_ENTEG.rc.android boş (RevenueCat Android SDK anahtarı)');
    if (!CFG.rc.ios) e.push('KOZMOS_ENTEG.rc.ios boş (RevenueCat iOS SDK anahtarı)');
    if (CFG.admob.test) e.push('KOZMOS_ENTEG.admob.test true: gerçek AdMob kimlikleri ve test:false gerekli');
    return e;
  };
  window.__entegTest = { CFG, haklariIsle, rcHazir, fiyatlariYukle, platform };
})();
