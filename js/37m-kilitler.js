/* ColoniX — Kademeli açılış (özellik kilitleri): koloni 5. bölümü bitirince; yapılar ve diğer özellikler sonraki bölümlerde.
   Takvim: js/00-zorluk.js ZORLUK.kilit (bölüm bitirilince v3.zirve ≥ eşik). Test bayrağı window.__kademeHepsi her şeyi açar.
   • Ana ekran: kilitli Koloni kartı "Bölüm 5'i bitirince açılır (x/5)"; altında "Sıradaki: … • Bölüm N" satırı (merak).
   • Bölüm sonu afişi: yeni açılanlar ("Yeni: Koloni, Ev") — koloni kilitliyken kısa "saklandı" notu (kaynaklar yine de birikir).
   • Koloni listesi: "Sıradaki" kartı. Yapı seçicide kilitli yapılar silik, "Bölüm N bitince açılır".
   Durum: v3.zirve (en yüksek bitirilen bölüm). Test: __kilitTest. */
(function () {
  'use strict';
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (tr, en) => EN() ? en : tr;
  const $ = id => document.getElementById(id);
  const AD = { koloni: ['Koloni', 'Colony'], yapi_ev: ['Ev', 'House'], yapi_bahce: ['Meyve bahçesi', 'Orchard'], gunluk: ['Günün Meydan Okuması', 'Daily Challenge'], sir: ['Bugünün Sırrı', "Today's Secret"], telsiz: ['Telsiz', 'Radio'], yapi_gol: ['Gölet', 'Pond'], yapi_panel: ['Güneş paneli', 'Solar panel'], kolonim: ['Bayrak ve fotoğraf', 'Flag and photo'], mekik: ['Mekik ziyareti', 'Shuttle visits'], stil: ['Stil', 'Style'], arsiv: ['Su altı arşivi', 'Undersea archive'], etkinlik: ['Gökyüzü etkinliği', 'Sky events'], yapi_kule: ['Su kulesi', 'Water tower'], yapi_sera: ['Sera', 'Greenhouse'], teleskop: ['Teleskop', 'Telescope'] };
  const ad = k => t(AD[k][0], AD[k][1]);
  const zirve = () => v3.zirve || 0;
  const acik = k => kilitAcik(k);
  const siradaki = () => Object.entries(ZORLUK.kilit).filter(([k, n]) => !acik(k) && n > 0).sort((a, b) => a[1] - b[1] || 0)[0] || null;
  const grup = n => Object.entries(ZORLUK.kilit).filter(([, x]) => x === n).map(([k]) => k);

  /* ---- bölüm sonu: zirve + yeni açılanlar ---- */
  yasamKanca('kilit-zirve', _y => function () {
    const once = oyunDurumu.aktifEkran === 'life', d = oyunDurumu;
    _y.apply(this, arguments); if (once || window.__duel || (window.__ogr && window.__ogr.on)) return;
    try {
      const eski = zirve(); v3.zirve = Math.max(eski, d.bolumNo || 1); const yeni = v3.zirve > eski ? Object.entries(ZORLUK.kilit).filter(([, n]) => n > eski && n <= v3.zirve).map(([k]) => k) : [];
      v3Yaz(); const b = $('kolBanner'); if (!b) return;
      if (!acik('koloni')) { b.innerHTML = `<div class="h2" style="margin:0 0 4px;font-size:16px">${t('Elementler saklandı', 'Elements stored')}</div><div class="sub">${t(`Koloni: Bölüm ${ZORLUK.kilit.koloni} bitince açılır.`, `Colony opens after Level ${ZORLUK.kilit.koloni}.`)}</div>`; b.style.display = 'block'; }
      if (yeni.length) {
        b.insertAdjacentHTML('afterbegin', `<div data-noemoji="1" style="margin:0 0 8px;padding:8px 10px;border-radius:12px;border:2px solid #fde68a;background:rgba(253,230,138,.1)"><b style="color:#fde68a">${t('Yeni açıldı', 'Unlocked')}:</b> ${yeni.map(ad).join(', ')}</div>`);
        try { muzikMotoru.efektCal('saf'); muzikMotoru.titret([20, 40, 20]); } catch (e) { hataKaydi(e, 'kilit-ses'); }
        if (window.analitik) analitik('kilit_acildi', { bolum: v3.zirve, n: yeni.length });
      }
    } catch (e) { hataKaydi(e, 'kilit-zirve'); }
  });

  /* ---- koloni kapısı ---- */
  { const _k = window.kolonAc; window.kolonAc = function () { if (!acik('koloni')) { try { toastGoster(t(`Koloni: Bölüm ${ZORLUK.kilit.koloni} bitince açılır`, `Colony opens after Level ${ZORLUK.kilit.koloni}`), 'amber'); } catch (e) { hataKaydi(e); } return; } return _k.apply(this, arguments); }; }

  /* ---- ana ekran ---- */
  function menu() {
    const el = $('v11Ana'); if (!el || $('kilitSatir')) return; const kk = $('kolKart'), oy = el.querySelector('.btn-pri'); if (!oy) return;
    if (!acik('koloni') && kk) {
      kk.onclick = () => toastGoster(t(`Koloni: Bölüm ${ZORLUK.kilit.koloni} bitince açılır`, `Colony opens after Level ${ZORLUK.kilit.koloni}`), 'amber'); kk.setAttribute('onclick', ''); kk.onclick = () => toastGoster(t(`Koloni: Bölüm ${ZORLUK.kilit.koloni} bitince açılır`, `Colony opens after Level ${ZORLUK.kilit.koloni}`), 'amber');
      kk.setAttribute('data-noemoji', '1'); kk.style.opacity = '.7';
      kk.innerHTML = `<span class="kol-ik">${window.svgIk ? svgIk('lock', 26) : ''}</span><span style="flex:1;text-align:left;min-width:0"><b style="display:block">${t('Koloni', 'Colony')}</b><span class="sub">${t(`Bölüm ${ZORLUK.kilit.koloni} bitince açılır`, `Opens after Level ${ZORLUK.kilit.koloni}`)} • ${Math.min(zirve(), ZORLUK.kilit.koloni)}/${ZORLUK.kilit.koloni}</span></span>`;
    }
    const s = siradaki(); if (s && (kk || acik('koloni'))) oy.insertAdjacentHTML('beforebegin', `<div id="kilitSatir" class="sub" data-noemoji="1" style="text-align:center;margin:-2px 0 6px">${window.svgIk ? svgIk('lock', 13) : ''} ${t('Sıradaki', 'Next')}: ${grup(s[1]).map(ad).join(', ')} • ${t('Bölüm', 'Level')} ${s[1]}</div>`);
  }
  menuSonra('kilit-menu', menu);

  /* ---- koloni listesi: sıradaki açılış ---- */
  window.kilitKart = function () {
    const s = siradaki(); if (!s) return '';
    return `<div class="card" style="margin-top:6px;opacity:.8" data-noemoji="1"><div style="display:flex;gap:8px;align-items:center">${window.svgIk ? svgIk('lock', 18) : ''}<span><b>${t('Sıradaki', 'Next')}:</b> ${grup(s[1]).map(ad).join(', ')} <span class="sub">• ${t('Bölüm', 'Level')} ${s[1]} ${t('bitince', 'cleared')}</span></span></div></div>`;
  };
  window.__kilitTest = { siradaki, grup, acik, zirve, AD };
})();
