/* ColoniX — Faz 2.5: özel bölümler (rüzgâr, sis)
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* ===== Faz 2.5: Özel bölümler — her 5. bölümde yeni mekanik =====
   k = bölüm/5.  Rüzgâr: düşen parçayı ara sıra 1 sütun iter (önce uyarı oku çıkar).
   Sis: "Sıradaki" önizlemesi gizlenir.  k tek -> rüzgâr, k çift -> sis, k=4,8.. -> ikisi; k>=3 rüzgâr sıklaşır.
   Düello, öğretici ve 1-4. bölümler etkilenmez. */
(function () {
  'use strict';
  window.__ozelBolum = function (b) {
    const Z = ZORLUK.ozel; if (!b || b < Z.ilk || b % Z.periyot !== 0) return null;
    const k = b / Z.periyot; const ruzgar = (k % 2 === 1) || (k % 8 === 0), sis = (k % 2 === 0); // k=3 (b15) rüzgâr, k=4 (b20) sis, k=8 (b40) ikisi
    return { k, ruzgar, sis, aralik: k >= Z.ruzgarSikK ? Z.ruzgarSikAralik : Z.ruzgarAralik };
  };
  const aktif = () => { const d = oyunDurumu; if (window.__duel || (window.__ogr && window.__ogr.on)) return null; return window.__ozelBolum(d.bolumNo); };
  let oz = null, sayac = 0, uyari = null;
  const rastgele = a => a[0] + Math.random() * (a[1] - a[0]);
  function ok(yon) {
    let e = document.getElementById('ruzgarOk');
    if (!e) { e = document.createElement('div'); e.id = 'ruzgarOk'; e.style.cssText = 'position:fixed;z-index:60;pointer-events:none;font:900 34px system-ui;color:#7dd3fc;text-shadow:0 0 12px #0ea5e9;opacity:0;transition:opacity .15s'; document.body.appendChild(e); }
    const r = tahtaKanvas.getBoundingClientRect();
    e.textContent = yon > 0 ? '💨 ›››' : '‹‹‹ 💨'; e.style.top = (r.top + 14) + 'px'; e.style.left = (r.left + r.width / 2 - 60) + 'px'; e.style.opacity = 1; return e;
  }
  function kapat() { const e = document.getElementById('ruzgarOk'); if (e) e.remove(); }
  baslatKanca('ozel-bolum', ic => function () {
    const r = ic.apply(this, arguments); oz = aktif(); uyari = null; kapat();
    if (oz && oyunDurumu.aktifEkran === 'game') {
      sayac = rastgele(oz.aralik) + 3;
      const m = [oz.ruzgar && '💨 Rüzgâr parçayı iter', oz.sis && '🌫️ Sis: sıradaki parça gizli'].filter(Boolean).join(' • ');
      toastGoster('Özel bölüm! ' + m, 'sky'); if (window.analitik) analitik('ozel_bolum', { bolum: oyunDurumu.bolumNo, ruzgar: oz.ruzgar, sis: oz.sis });
    }
    try { siradakiParcaCiz(); } catch (e) { hataKaydi(e); } return r;
  });
  const _sc = siradakiParcaCiz;
  siradakiParcaCiz = function () {
    const r = _sc.apply(this, arguments);
    if (aktif() && aktif().sis && oyunDurumu.aktifEkran === 'game') {
      siradakiCtx.clearRect(0, 0, siradakiTuval.width, siradakiTuval.height); siradakiCtx.fillStyle = '#94a3b8'; siradakiCtx.font = '900 22px system-ui'; siradakiCtx.textAlign = 'center'; siradakiCtx.textBaseline = 'middle'; siradakiCtx.fillText('?', siradakiTuval.width / 2, siradakiTuval.height / 2);
    }
    return r;
  };
  window.__ruzgarEstir = function (yon) { // test için: rüzgârı hemen uygula
    const d = oyunDurumu; if (!d.aktifParca) return false;
    const g = yon || (Math.random() < 0.5 ? -1 : 1), s = parcaKaydir(g, 0); if (!s) parcaKaydir(-g, 0); return s ? g : -g;
  };
  setInterval(() => {
    const d = oyunDurumu; if (d.aktifEkran !== 'game') { if (uyari) uyari = null; kapat(); return; } /* ok yalnız madende: bölüm ok ekrandayken biterse kolonide asılı kalmasın */ if (d.duraklatildi || !oz) return;
    if (!aktif()) { oz = null; kapat(); return; }
    if (!oz.ruzgar) return;
    if (uyari) { uyari.kalan -= 0.1; if (uyari.kalan <= 0) { const y = uyari.yon; uyari = null; kapat(); if (!parcaKaydir(y, 0)) parcaKaydir(-y, 0); } return; }
    sayac -= 0.1; if (sayac <= 0) { sayac = rastgele(oz.aralik); const yon = Math.random() < 0.5 ? -1 : 1; uyari = { yon, kalan: ZORLUK.ozel.ruzgarUyariSn }; ok(yon); try { muzikMotoru.efektCal('meteor'); } catch (e) {} }
  }, 100);
})();
