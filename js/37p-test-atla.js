/* ColoniX — TEST: adres sonuna ?bolum=25 yazılırsa oyun o bölümden başlar, o bölüme kadarki özellikler açılır.
   Yalnız test sitesinde (github.io / localhost) çalışır; mağaza paketinde (https://localhost Capacitor ve dosya) devre dışı kalır. */
(function () {
  'use strict';
  const m = /[?&]bolum=(\d{1,3})\b/.exec(location.search);
  if (!m || !/(github\.io|^localhost$|^127\.0\.0\.1$)/.test(location.hostname) || window.Capacitor) return;
  const n = Math.max(1, Math.min(200, +m[1])); let yapildi = false;
  menuSonra('test-atla', function () {
    if (yapildi) return; yapildi = true;
    v3.zirve = Math.max(v3.zirve || 0, n - 1); oyunDurumu.bolumNo = n; oyunDurumu.gezegenIdx = (n - 1) % GEZEGENLER.length;
    oyunDurumu.altin = Math.max(oyunDurumu.altin || 0, 5000);
    try { ayarlariYaz(muzikMotoru.ayarlar); } catch (e) { } v3Yaz(); try { menuYenile(); } catch (e) { }
    toastGoster('TEST: Bölüm ' + n + ' ile başlıyor', 'emerald');
  });
})();
/* TEST: ?koloni=1 → açılışta doğrudan koloni açılır (Bölüm 1, yalnız ev verilmiş) */
(function () {
  'use strict';
  if (!/[?&]koloni=1\b/.test(location.search) || !/(github\.io|^localhost$|^127\.0\.0\.1$)/.test(location.hostname) || window.Capacitor) return;
  let y = false;
  menuSonra('test-koloni', function () {
    if (y) return; y = true;
    try { v3.ad = v3.ad || 'test'; v3.egitim = 1; v3.kural = 1; v3.zirve = Math.max(v3.zirve || 0, 1); if (v3.kol3 && v3.kol3.avatar < 0) v3.kol3.avatar = 0; v3Yaz(); } catch (e) { }
    setTimeout(() => { try { kolonAc(); } catch (e) { hataKaydi(e); } }, 400);
  });
})();
