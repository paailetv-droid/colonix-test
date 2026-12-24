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
  const AD = { robot: ['Robot dostu Pin', 'Robot friend Pin'], dus: ['Duşakabin', 'Shower'], koloni: ['Koloni', 'Colony'], yapi_ev: ['Ev', 'House'], yapi_bahce: ['Rüzgâr türbini', 'Wind turbine'], sir: ['Bugünün Sırrı', "Today's Secret"], yapi_panel: ['Güneş paneli', 'Solar panel'], kolonim: ['Bayrak ve fotoğraf', 'Flag and photo'], iletisim: ['İletişim Paneli', 'Comms Panel'], uzayli: ['Uzaylı ziyaretçiler', 'Alien visitors'], stil: ['Stil', 'Style'], arsiv: ['Su altı arşivi', 'Undersea archive'], etkinlik: ['Gökyüzü etkinliği', 'Sky events'], yapi_kule: ['Su deposu', 'Water tank'], yapi_sera: ['Sera', 'Greenhouse'], teleskop: ['Teleskop', 'Telescope'] };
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
      const eski = zirve(); v3.zirve = Math.max(eski, d.bolumNo || 1); v3.bitti = d.bolumNo || 1; const yeni = v3.zirve > eski ? Object.entries(ZORLUK.kilit).filter(([, n]) => n > eski && n <= v3.zirve).map(([k]) => k) : [];
      v3Yaz(); const b = $('kolBanner'); if (!b) return;
      if (!acik('koloni')) { b.innerHTML = `<div class="h2" style="margin:0 0 4px;font-size:16px">${t('Elementler saklandı', 'Elements stored')}</div><div class="sub">${t(`Koloni: Bölüm ${ZORLUK.kilit.koloni} bitince açılır.`, `Colony opens after Level ${ZORLUK.kilit.koloni}.`)}</div>`; b.style.display = 'block'; }
      const kartta = (b.querySelector('[data-yapi]') || { dataset: {} }).dataset.yapi, mt = b.querySelector('[data-meteor]'), gos = yeni.filter(k => ZORLUK.kilit[k] <= 1 && k !== 'yapi_' + kartta && !(mt && k.startsWith('yapi_'))); // sonraki açılışları kartın kendisi sırayla duyurur (js/25 YENI) // yeni yapı zaten kart başlığında
      if (yeni.length) {
        if (gos.length) b.insertAdjacentHTML('afterbegin', `<div data-noemoji="1" id="yeniAcildi" role="button" onclick="this.remove()" style="cursor:pointer;margin:0 0 8px;padding:8px 10px;border-radius:12px;border:2px solid #fde68a;background:rgba(253,230,138,.1)"><b style="color:#fde68a">${t('Yeni açıldı', 'Unlocked')}:</b> ${gos.map(ad).join(', ')}</div>`);
        try { muzikMotoru.efektCal('saf'); muzikMotoru.titret([20, 40, 20]); } catch (e) { hataKaydi(e, 'kilit-ses'); }
        if (window.analitik) analitik('kilit_acildi', { bolum: v3.zirve, n: yeni.length });
        if (yeni.includes('koloni')) koloniSirada();
      }
    } catch (e) { hataKaydi(e, 'kilit-zirve'); }
  });

  /* ---- Koloni açılış anı (Bölüm 5): kısa, tek kart ---- */
  /* Bölüm sonu kartı kapanmadan açılmaz: iki kart üst üste binmez. Oyuncu bu arada koloniye girdiyse gerek kalmaz. */
  function koloniSirada() {
    let bos = 0; const z = setInterval(() => {
      const kart = $('kzKart'), ek = oyunDurumu.aktifEkran, kol = $('kolEkran');
      if (kol && getComputedStyle(kol).display !== 'none') { clearInterval(z); return; }
      const dolu = (kart && !kart.classList.contains('kapali')) || $('odulEkran') || $('adEkran') || $('avSec') || (ek !== 'life' && ek !== 'splash');
      bos = dolu ? 0 : bos + 1; if (bos < 8) return; // 1,6 sn boş: sıradaki keşif kartı da bitmiştir
      clearInterval(z); koloniAcildi();
    }, 200);
  }
  function koloniAcildi() {
    if ($('kilitKutla')) return;
    const e = document.createElement('div'); e.id = 'kilitKutla'; e.setAttribute('data-noemoji', '1'); e.setAttribute('role', 'dialog');
    e.style.cssText = 'position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:rgba(5,4,20,.72);padding:24px';
    e.innerHTML = `<div class="card" style="max-width:320px;text-align:center;border:2px solid #fde68a;padding:22px"><div style="font:900 22px Unbounded,sans-serif;color:#fde68a">${t('Koloni açıldı!', 'Colony unlocked!')}</div><div class="sub" style="margin:10px 0 16px;font-size:15px">${t('Topladığın elementler artık koloniye gidiyor. İlk evini kur.', 'Your elements now go to the colony. Build your first house.')}</div><button class="btn-pri" id="kilitGit" style="width:100%;height:46px">${t('Koloniye git', 'Go to colony')}</button><button class="btn-sec" id="kilitSonra" style="width:100%;height:40px;margin-top:8px">${t('Sonra', 'Later')}</button></div>`;
    document.body.appendChild(e);
    const kapat = () => e.remove(); $('kilitSonra').onclick = kapat; $('kilitGit').onclick = () => { kapat(); try { kolonAc(); } catch (er) { hataKaydi(er, 'kilit-git'); } };
  }
  window.__kilitTest = window.__kilitTest || {};

  /* ---- koloni kapısı ---- */
  { const _k = window.kolonAc; window.kolonAc = function () { if (!acik('koloni')) { try { toastGoster(t(`Koloni: Bölüm ${ZORLUK.kilit.koloni} bitince açılır`, `Colony opens after Level ${ZORLUK.kilit.koloni}`), 'amber'); } catch (e) { hataKaydi(e); } return; } return _k.apply(this, arguments); }; }

  /* ---- ana ekran ---- */
  function menu() {
    const el = $('v11Ana'); if (!el || $('kilitSatir')) return; const kk = $('kolKart'), oy = (el.querySelector('.btn-pri') || {}).parentElement; if (!oy) return;
    if (!acik('koloni') && kk) {
      kk.onclick = () => toastGoster(t(`Koloni: Bölüm ${ZORLUK.kilit.koloni} bitince açılır`, `Colony opens after Level ${ZORLUK.kilit.koloni}`), 'amber'); kk.setAttribute('onclick', ''); kk.onclick = () => toastGoster(t(`Koloni: Bölüm ${ZORLUK.kilit.koloni} bitince açılır`, `Colony opens after Level ${ZORLUK.kilit.koloni}`), 'amber');
      const k0 = ZORLUK.kilit.koloni, z0 = Math.min(zirve(), k0); kk.insertAdjacentHTML('afterend', window.kolKartHtml(t('Koloni', 'Colony'), t(`Bölüm ${k0} bitince açılır`, `Opens after Level ${k0}`) + ` • ${z0}/${k0}`, { kilit: true, ilerleme: z0 / k0 })); kk.remove(); const k2 = $('kolKart'); if (k2) k2.onclick = () => toastGoster(t(`Koloni: Bölüm ${k0} bitince açılır`, `Colony opens after Level ${k0}`), 'amber');
    }
    const s = siradaki(); if (s && (kk || acik('koloni'))) oy.insertAdjacentHTML('beforebegin', `<div id="kilitSatir" class="sub" data-noemoji="1" style="display:flex;align-items:center;justify-content:center;gap:6px;margin:-2px 0 6px">${window.svgIk ? svgIk('lock', 13) : ''}<span>${t('Sıradaki', 'Next')}: ${grup(s[1]).map(ad).join(', ')} • ${t('Bölüm', 'Level')} ${s[1]}</span></div>`);
  }
  menuSonra('kilit-menu', menu);
  /* Biten bölüm: ana sayfaya ya da oyuna geçerken sıradaki bölüm gelir; bölüm sonundan girilen koloniden çıkınca ana sayfa açılır */
  ekranKanca('biten-bolum', _s => function (h) { if (h === 'splash') { try { bitenBolumuGec(); } catch (e) { hataKaydi(e, 'biten-bolum'); } } return _s.apply(this, arguments); });
  { const _o = oynaBasla; oynaBasla = function () { if (oyunDurumu.aktifEkran !== 'game') bitenBolumuGec(); return _o.apply(this, arguments); }; }
  { const _k = window.kolonKapat; window.kolonKapat = function () { if (oyunDurumu.aktifEkran === 'life' && !window.__duel) showScreen('splash'); return _k.apply(this, arguments); }; }
  try { bitenBolumuGec(); } catch (e) { hataKaydi(e, 'biten-bolum'); }

  /* ---- koloni listesi: sıradaki açılış ---- */
  window.kilitKart = function () {
    const s = siradaki(); if (!s) return '';
    return `<div class="card" style="margin-top:6px;opacity:.8" data-noemoji="1"><div style="display:flex;gap:8px;align-items:center">${window.svgIk ? svgIk('lock', 18) : ''}<span><b>${t('Sıradaki', 'Next')}:</b> ${grup(s[1]).map(ad).join(', ')} <span class="sub">• ${t('Bölüm', 'Level')} ${s[1]} ${t('bitince', 'cleared')}</span></span></div></div>`;
  };
  window.__kilitTest = { koloniSirada, siradaki, grup, acik, zirve, AD, koloniAcildi };
})();
