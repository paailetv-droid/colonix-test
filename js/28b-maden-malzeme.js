/* ColoniX — MADEN MALZEMELERİ: Kalkan, Kara delik, Soğutucu, Taş eritici, Zaman kapsülü.
   Madende kendiliğinden çıkmaz, satılmaz: kolonide element dolabında üretilir; tek istisna meteorlu bölümde kaybedince reklamla 1 kalkan (js/37zz9) (tarif: ZORLUK.malzeme, js/37y TARIF). Stok: v3.ek[tür], sınırsız depo. Bir bölümde her türden en çok ZORLUK.ekonomi.malzemeBolum (3) kullanılır (d.mlzKul). Düğmedeki sayı bu bölümde kullanılabilecek olandır. Kalkana bir kez dokunulur: açık kalır, her meteorda bir tane harcanır.
   Düğmeye stok yokken basınca ve malzeme ilk açıldığında kısa bilgi levhası çıkar (oyun durur). Düello kendi kurallarıyla sürer (js/22): bu dosya karışmaz.
   Klasik betik: ortak kapsam. Test: tests/malzeme.js */
(function () {
  'use strict';
  const M = ZORLUK.malzeme, G = id => document.getElementById(id), EN = () => !!(window.dilAl && dilAl() === 'en'), t = (tr, en) => EN() ? en : tr, d = () => oyunDurumu;
  const BILGI = { // ad, işi, simge, düğme, kademe anahtarı
    kalkan: { ad: ['Kalkan', 'Shield'], is: ['Meteoru durdurur.', 'Stops the meteor.'], ik: 'shield', btn: 'btnKalkan', kd: 'kalkan' },
    kara: { ad: ['Kara delik', 'Black hole'], is: ['6×6 alanı yutar.', 'Swallows a 6×6 area.'], ik: 'hole', btn: 'btnKaraDelik', kd: 'karaDelik' },
    soguk: { ad: ['Soğutucu', 'Coolant'], is: [`Parçalar ${M.soguk.sn} sn yavaş düşer.`, `Pieces fall slowly for ${M.soguk.sn} s.`], ik: 'snow', btn: 'btnSoguk', kd: 'soguk' },
    erit: { ad: ['Taş eritici', 'Stone melter'], is: ['Seçtiğin bir kareyi eritir.', 'Melts one square you pick.'], ik: 'flame', btn: 'btnErit', kd: 'erit' },
    zaman: { ad: ['Zaman kapsülü', 'Time capsule'], is: [`Süreyi ${M.zaman.sn} sn durdurur.`, `Stops the clock for ${M.zaman.sn} s.`], ik: 'clock', btn: 'btnZaman', kd: 'zaman' }
  };
  const TUR = Object.keys(BILGI), stok = k => (v3.ek && v3.ek[k]) || 0;
  window.MLZ = { BILGI, TUR, stok, ust: ZORLUK.ekonomi.malzemeUst, hak: ZORLUK.ekonomi.malzemeBolum, kul: k => (oyunDurumu.mlzKul || {})[k] || 0, kalan: k => Math.max(0, Math.min(stok(k), MLZ.hak - MLZ.kul(k))),
    harca: k => { const d = oyunDurumu; v3.ek[k]--; (d.mlzKul = d.mlzKul || {})[k] = MLZ.kul(k) + 1; v3Yaz(); }, // depodan 1 düşer, bölüm hakkına sayılır
    bitti: k => { if (stok(k) <= 0 || MLZ.kul(k) < MLZ.hak) return false; toastGoster(t(`Bu bölümde ${MLZ.hak} hakkın bitti.`, `All ${MLZ.hak} uses are spent this level.`), 'amber'); return true; }, ad: k => BILGI[k].ad[EN() ? 1 : 0], is: k => BILGI[k].is[EN() ? 1 : 0] };
  const oyunda = () => d().aktifEkran === 'game' && !d().duraklatildi && !window.__duel;

  /* ---------- bilgi levhası ---------- */
  const levhaKapat = () => { const l = G('mlzLevha'); if (l) l.remove(); DURUM.surdur('levha'); };
  DURUM.cikis('malzeme', () => { levhaKapat(); eritBitir(); });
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
    levhaKapat(); eritBitir(); d().sogukSn = 0; d().zamanSn = 0; d().mlzKul = {}; const r = _b.apply(this, arguments), b = d().bolumNo;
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
    if (k !== 'erit' && d()[k + 'Sn'] > 0) return toastGoster(t(`${MLZ.ad(k)} zaten açık`, `${MLZ.ad(k)} is already on`), 'sky');
    if (MLZ.bitti(k)) return; if (stok(k) <= 0) return mlzLevha(k);
    if (k === 'erit') return eritBasla();
    harca(k); d()[k + 'Sn'] = M[k].sn; try { muzikMotoru.efektCal('kalkan'); muzikMotoru.titret(30); } catch (e) { hataKaydi(e, 'mlz-ses'); }
    toastGoster(MLZ.is(k), 'sky'); hudYenile();
  };
  window.mlzTik = dt => { let s = 0; ['soguk', 'zaman'].forEach(k => { const a = k + 'Sn', e = d()[a] || 0; if (e > 0) { d()[a] = Math.max(0, e - dt); if (Math.ceil(e) !== Math.ceil(d()[a])) s = 1; } }); if (s) dugmeler(); };
  { const _d = window.__dusmeMs; window.__dusmeMs = function () { return _d.apply(this, arguments) * (d().sogukSn > 0 && !window.__duel ? M.soguk.kat : 1); }; }

  /* ---------- düğmeler: simge + ad + stok ---------- */
  function dugmeler() {
    TUR.forEach(k => {
      const e = G(BILGI[k].btn); if (!e) return; const acik = k === 'kalkan' ? d().kalkanAktif : d()[k + 'Sn'] > 0, sn = Math.ceil(d()[k + 'Sn'] || 0);
      const n = window.__duel ? (k === 'kalkan' || k === 'kara' ? gucHak(k === 'kara' ? 'karadelik' : k) : 0) : MLZ.kalan(k), rz = e.querySelector('.pwN'), yz = acik ? (sn ? sn + '' : '✓' + (k === 'kalkan' && n ? n : '')) : n + '';
      if (rz && rz.textContent !== yz) rz.textContent = yz; e.dataset.yok = !acik && n <= 0 ? 1 : 0; e.dataset.acik = acik ? 1 : 0; e.setAttribute('aria-label', MLZ.ad(k) + ' ' + yz);
      if (window.__duel && !['kalkan', 'kara'].includes(k)) e.style.display = 'none';
    });
    const c = G('tahtaCerceve'); if (c) c.classList.toggle('mlzSoguk', d().sogukSn > 0); const s = G('hudSure'); if (s) s.classList.toggle('mlzDonuk', d().zamanSn > 0);
  }
  window.mlzDugmeler = dugmeler;
  { const _h = hudYenile; hudYenile = function () { const r = _h.apply(this, arguments); try { dugmeler(); } catch (e) { hataKaydi(e, 'mlz-dugme'); } return r; }; }

  /* ---------- Taş eritici: kareyi seç (parmak üstündeyken parlar), bırakınca erir; üstündekiler bir iner ---------- */
  let er = null;
  function eritBasla() {
    const cer = G('tahtaCerceve'), kv = G('tahtaKanvas'); if (!cer || !kv || er) return; d().bdAim = true;
    const cv = document.createElement('canvas'), bar = document.createElement('div'); cv.id = 'erCv'; bar.id = 'erBar'; cv.width = kv.width; cv.height = kv.height; cv.style.cssText = `position:absolute;left:0;top:0;z-index:15;touch-action:none;width:${kv.clientWidth}px;height:${kv.clientHeight}px`;
    bar.innerHTML = `<span>${t('Eriyecek kareye dokun', 'Tap the square to melt')}</span><button type="button">${t('İptal', 'Cancel')}</button>`; bar.querySelector('button').onclick = e => { e.stopPropagation(); eritBitir(); };
    cer.appendChild(cv); cer.appendChild(bar); er = { cv, bar, h: null, t0: performance.now(), raf: 0 };
    const yer = e => { const r = cv.getBoundingClientRect(), c = Math.floor((e.clientX - r.left) / r.width * SUTUN), s = Math.floor((e.clientY - r.top) / r.height * SATIR); er.h = c >= 0 && c < SUTUN && s >= 0 && s < SATIR ? { r: s, c } : null; };
    cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId); } catch (x) { hataKaydi(x, 'erit-parmak'); } yer(e); }; cv.onpointermove = e => { if (er && er.h) yer(e); };
    cv.onpointerup = e => { if (!er) return; yer(e); const h = er.h; er.h = null; if (!h) return; if (!d().izgara[h.r][h.c]) return toastGoster(t('Boş kare: harcanmadı', 'Empty square: not used'), 'amber'); erit(h); };
    cv.onpointercancel = () => { if (er) er.h = null; };
    (function ciz() {
      if (!er) return; if (d().aktifEkran !== 'game' || performance.now() - er.t0 > 9000) return eritBitir();
      const x = cv.getContext('2d'), w = cv.width / SUTUN, y = cv.height / SATIR, p = .5 + .5 * Math.sin(performance.now() / 180); x.clearRect(0, 0, cv.width, cv.height); x.fillStyle = 'rgba(20,8,4,.35)'; x.fillRect(0, 0, cv.width, cv.height);
      for (let r = 0; r < SATIR; r++) for (let c = 0; c < SUTUN; c++) if (d().izgara[r][c]) { x.strokeStyle = `rgba(251,146,60,${.35 + .4 * p})`; x.lineWidth = 1.5; x.strokeRect(c * w + 1.5, r * y + 1.5, w - 3, y - 3); }
      if (er.h) { x.fillStyle = 'rgba(251,146,60,.6)'; x.fillRect(er.h.c * w, er.h.r * y, w, y); x.strokeStyle = '#fff'; x.lineWidth = 3; x.strokeRect(er.h.c * w + 1.5, er.h.r * y + 1.5, w - 3, y - 3); }
      er.raf = requestAnimationFrame(ciz);
    })();
  }
  function eritBitir() { if (!er) return; cancelAnimationFrame(er.raf); er.cv.remove(); er.bar.remove(); er = null; d().bdAim = false; try { hudYenile(); } catch (e) { hataKaydi(e, 'erit-bitir'); } }
  function erit(h) {
    const g = d().izgara, kv = G('tahtaKanvas'); harca('erit'); for (let r = h.r; r > 0; r--) g[r][h.c] = g[r - 1][h.c]; g[0][h.c] = null;
    try { parcacikUret((h.c + .5) * kv.width / SUTUN, (h.r + .5) * kv.height / SATIR, '#fb923c', 22); muzikMotoru.efektCal('kir'); muzikMotoru.titret([20, 20, 30]); } catch (e) { hataKaydi(e, 'erit-efekt'); }
    eritBitir(); try { satirVeSutunDegerlendir(); hudYenile(); } catch (e) { hataKaydi(e, 'erit-satir'); }
  }
  window.__mlzTest = { erit, aktif: () => !!er };
})();
