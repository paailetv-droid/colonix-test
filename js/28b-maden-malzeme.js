/* ColoniX — MADEN MALZEMELERİ: Kalkan, Kara delik, Soğutucu, Zaman kapsülü.
   Madende kendiliğinden çıkmaz, mağazada satılmaz: kolonide element dolabında üretilir; element yetmezse aynı satırdan 3'lü paket alınır, 40 altın ya da 1 reklam (js/37y bilPaket) (tarif: ZORLUK.malzeme, js/37y TARIF). Stok: v3.ek[tür], sınırsız depo. Bir bölümde her türden en çok ZORLUK.ekonomi.malzemeBolum (3) kullanılır (d.mlzKul). Düğmedeki sayı bu bölümde kullanılabilecek olandır. Kalkana bir kez dokunulur: açık kalır, her meteorda bir tane harcanır.
   Malzeme ilk açıldığında kısa bilgi levhası çıkar (oyun durur). Stok ya da bölüm hakkı bitince düğme altınla (ZORLUK.ekonomi.malzemeTek) ya da reklamla +1 verir; altın yetmezse yalnız reklam çıkar (d.mlzRek; bölümde her türden en çok ZORLUK.ekonomi.malzemeReklam). Reklamla gelen o bölümde kullanılır, depoya girmez. Düello kendi kurallarıyla sürer (js/22): bu dosya karışmaz.
   Klasik betik: ortak kapsam. Test: tests/malzeme.js */
(function () {
  'use strict';
  const M = ZORLUK.malzeme, G = id => document.getElementById(id), EN = () => !!(window.dilAl && dilAl() === 'en'), t = (tr, en) => EN() ? en : tr, d = () => oyunDurumu;
  const BILGI = { // ad, işi, simge, düğme, kademe anahtarı
    kalkan: { ad: ['Kalkan', 'Shield'], is: ['Meteoru durdurur.', 'Stops the meteor.'], ik: 'shield', btn: 'btnKalkan', kd: 'kalkan' },
    kara: { ad: ['Kara delik', 'Black hole'], is: ['6×6 alanı yutar.', 'Swallows a 6×6 area.'], ik: 'hole', btn: 'btnKaraDelik', kd: 'karaDelik' },
    soguk: { ad: ['Soğutucu', 'Coolant'], is: [`Parçalar ${M.soguk.sn} sn yavaş düşer.`, `Pieces fall slowly for ${M.soguk.sn} s.`], ik: 'snow', btn: 'btnSoguk', kd: 'soguk' },
    zaman: { ad: ['Zaman kapsülü', 'Time capsule'], is: [`Süreyi ${M.zaman.sn} sn durdurur.`, `Stops the clock for ${M.zaman.sn} s.`], ik: 'clock', btn: 'btnZaman', kd: 'zaman' }
  };
  const TUR = Object.keys(BILGI), stok = k => (v3.ek && v3.ek[k]) || 0;
  window.MLZ = { BILGI, TUR, stok, ust: ZORLUK.ekonomi.malzemeUst, hak: ZORLUK.ekonomi.malzemeBolum, kul: k => (oyunDurumu.mlzKul || {})[k] || 0, rek: k => (oyunDurumu.mlzRek || {})[k] || 0, kalan: k => Math.max(0, Math.min(stok(k), MLZ.hak - MLZ.kul(k))) + MLZ.rek(k),
    harca: k => { const d = oyunDurumu; if (MLZ.rek(k) > 0) { d.mlzRek[k]--; return; } v3.ek[k]--; (d.mlzKul = d.mlzKul || {})[k] = MLZ.kul(k) + 1; v3Yaz(); }, // depodan 1 düşer, bölüm hakkına sayılır
    rekVar: k => ((oyunDurumu.mlzRekN || {})[k] || 0) < ZORLUK.ekonomi.malzemeReklam,
    /* elde kullanılacak kalmadı: altınla ya da reklamla +1 (gönüllü). Bu hak da bittiyse neden bittiği yazar */
    yok: k => { const d = oyunDurumu, A = MLZ.ad(k); if (!MLZ.rekVar(k)) return stok(k) <= 0 ? mlzLevha(k) : void toastGoster(t(`Bu bölümde ${A} hakkın bitti.`, `No more ${A} this level.`), 'amber');
      reklamTeklif({ baslik: '+1 ' + A, metin: MLZ.is(k), altin: ZORLUK.ekonomi.malzemeTek, reklam: '+1 ' + A.toLocaleUpperCase(EN() ? 'en' : 'tr'), odul() { (d.mlzRek = d.mlzRek || {})[k] = MLZ.rek(k) + 1; (d.mlzRekN = d.mlzRekN || {})[k] = ((d.mlzRekN || {})[k] || 0) + 1; toastGoster('+1 ' + A, 'emerald'); } }); }, ad: k => BILGI[k].ad[EN() ? 1 : 0], is: k => BILGI[k].is[EN() ? 1 : 0] };
  const oyunda = () => d().aktifEkran === 'game' && !d().duraklatildi && !window.__duel;

  /* ---------- bilgi levhası ---------- */
  const levhaKapat = () => { const l = G('mlzLevha'); if (l) l.remove(); DURUM.surdur('levha'); };
  DURUM.cikis('malzeme', () => { levhaKapat(); });
  window.mlzLevha = function (k) {
    const b = BILGI[k], kasa = G('ekranGame'); if (!b || !kasa || G('mlzLevha')) return; DURUM.durakla('levha');
    const o = document.createElement('div'); o.id = 'mlzLevha'; o.setAttribute('role', 'dialog'); o.setAttribute('data-noemoji', '1');
    const kare = s => `<i style="${blokStil(s)}"></i>`;
    o.innerHTML = `<div class="mlzK"><span class="mlzIk">${ik(b.ik, 34)}</span><b class="mlzAd">${MLZ.ad(k)}</b><p>${MLZ.is(k)}</p><div class="mlzEl">${kare(M[k].el[0])}<em>+</em>${kare(M[k].el[1])}</div><p class="mlzYer">${k === 'kalkan' ? t('Kolonide üretilir:', 'Made in the colony:') : t('Yalnız kolonide üretilir:', 'Made only in the colony:')}<br><b>${t('Element dolabı', 'Element locker')}</b></p><button type="button" class="btn-pri">${t('Tamam', 'OK')}</button></div>`;
    o.querySelector('button').onclick = () => { levhaKapat(); try { muzikMotoru.efektCal('kaydir'); } catch (e) { hataKaydi(e, 'mlz-levha'); } };
    kasa.appendChild(o); v3.mlzG = v3.mlzG || {}; v3.mlzG[k] = 1; v3Yaz();
  };
  /* ilk açılışta kendiliğinden, bölüm başına en çok bir levha */
  baslatKanca('malzeme-bolum', _b => function () {
    levhaKapat(); d().sogukSn = 0; d().zamanSn = 0; d().mlzKul = {}; d().mlzRek = {}; d().mlzRekN = {}; const r = _b.apply(this, arguments), b = d().bolumNo;
    if (!window.__duel && !window.__kademeHepsi) {
      const k = TUR.find(k => kademeAcik(BILGI[k].kd, b) && !(v3.mlzG && v3.mlzG[k])); let n = 0;
      if (k) { const iv = setInterval(() => { if (d().bolumNo !== b || d().aktifEkran !== 'game' || ++n > 60) return clearInterval(iv); if (oyunda() && !(window.__ogr && window.__ogr.on)) { clearInterval(iv); mlzLevha(k); } }, 700); }
    }
    return r;
  });

  /* ---------- kullanma ---------- */
  const harca = k => MLZ.harca(k);
  window.mlzKullan = function (k) {
    muzikMotoru.kilidiAcVeCal(); if (!oyunda() || d().bdAim) return;
    if (d()[k + 'Sn'] > 0) return toastGoster(t(`${MLZ.ad(k)} zaten açık`, `${MLZ.ad(k)} is already on`), 'sky');
    if (MLZ.kalan(k) <= 0) return MLZ.yok(k);
    harca(k); d()[k + 'Sn'] = M[k].sn; try { muzikMotoru.efektCal('kalkan'); muzikMotoru.titret(30); } catch (e) { hataKaydi(e, 'mlz-ses'); }
    toastGoster(MLZ.is(k), 'sky'); hudYenile();
  };
  window.mlzTik = dt => { let s = 0; ['soguk', 'zaman'].forEach(k => { const a = k + 'Sn', e = d()[a] || 0; if (e > 0) { d()[a] = Math.max(0, e - dt); if (Math.ceil(e) !== Math.ceil(d()[a])) s = 1; } }); if (s) dugmeler(); };
  { const _d = window.__dusmeMs; window.__dusmeMs = function () { return _d.apply(this, arguments) * (d().sogukSn > 0 && !window.__duel ? M.soguk.kat : 1); }; }

  /* ---------- düğmeler: simge + ad + stok ---------- */
  function dugmeler() {
    TUR.forEach(k => {
      const e = G(BILGI[k].btn); if (!e) return; const acik = k === 'kalkan' ? d().kalkanAktif : d()[k + 'Sn'] > 0, sn = Math.ceil(d()[k + 'Sn'] || 0);
      const n = window.__duel ? (k === 'kalkan' || k === 'kara' ? gucHak(k === 'kara' ? 'karadelik' : k) : 0) : MLZ.kalan(k), rz = e.querySelector('.pwN'), rk = !window.__duel && !acik && n <= 0 && MLZ.rekVar(k), yz = acik ? (sn ? sn + '' : '✓' + (k === 'kalkan' && n ? n : '')) : rk ? '+' : n + '';
      if (rz && rz.textContent !== yz) rz.textContent = yz; e.dataset.yok = !acik && n <= 0 ? 1 : 0; e.dataset.rek = rk ? 1 : 0; e.dataset.acik = acik ? 1 : 0; e.setAttribute('aria-label', MLZ.ad(k) + ' ' + (rk ? t('1 tane al', 'get one') : yz));
      if (window.__duel && !['kalkan', 'kara'].includes(k)) e.style.display = 'none';
    });
    const c = G('tahtaCerceve'); if (c) c.classList.toggle('mlzSoguk', d().sogukSn > 0); const s = G('hudSure'); if (s) s.classList.toggle('mlzDonuk', d().zamanSn > 0);
  }
  window.mlzDugmeler = dugmeler;
  { const _h = hudYenile; hudYenile = function () { const r = _h.apply(this, arguments); try { dugmeler(); } catch (e) { hataKaydi(e, 'mlz-dugme'); } return r; }; }

  /* Taş eritici kaldırıldı (kullanıcı kararı, 27 Ara): depoda kalanlar kara deliğe çevrilir */
  if (v3.ek && v3.ek.erit != null) { v3.ek.kara = (v3.ek.kara || 0) + (v3.ek.erit || 0); delete v3.ek.erit; v3Yaz(); }
})();
