/* ColoniX — Denge: Tetris ↔ Koloni karşılıklı bağ, dönemler (ASAMA), reklam kancası (adHooks), combo nefesi.
   Durum: v3.dg = { g (gün), satir (bugünkü satır), kap (dolap ek kapasite), ad: {kanca: gün}, asama (son görülen dönem) }.
   Yeni dönem/ödül eklemek için yalnız ASAMA tablosuna satır ekle. */
(function () {
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (tr, en) => EN() ? en : tr;
  const gunNo = () => Math.floor(Date.now() / 864e5), HEDEF = 8, KAP0 = 30;
  const DG = () => { const d = v3.dg = (v3.dg && typeof v3.dg === 'object') ? v3.dg : {}; if (d.g !== gunNo()) { d.g = gunNo(); d.satir = 0; d.ad = {}; } d.satir = d.satir || 0; d.kap = d.kap || 0; d.ad = d.ad || {}; return d; };
  /* Dönemler: zirve = bitirilen en yüksek bölüm. vent = metan bacası sayısı, sandik = günlük sandık element sayısı. */
  const ASAMA = [
    { id: 'iz', zirve: 0, ad: ['İlk İz', 'First Trace'], vent: 5, sandik: 3, odul: ['Gölette 5 metan bacası.', '5 methane vents in the pond.'] },
    { id: 'siginak', zirve: 8, ad: ['Sığınak', 'Shelter'], vent: 6, sandik: 3, odul: ['Gölette 6. baca açıldı.', 'A 6th vent opened in the pond.'] },
    { id: 'cekirdek', zirve: 20, ad: ['Çekirdek Üs', 'Core Base'], vent: 7, sandik: 4, odul: ['7 baca ve sandıkta 4 element.', '7 vents and 4 elements in the chest.'] },
    { id: 'yankı', zirve: 40, ad: ['Yörünge Yankısı', 'Orbital Echo'], vent: 8, sandik: 5, odul: ['8 baca ve sandıkta 5 element.', '8 vents and 5 elements in the chest.'] }
  ];
  const asama = () => { const z = v3.zirve || 0; let a = ASAMA[0]; ASAMA.forEach(s => { if (z >= s.zirve) a = s; }); return a; };
  const ev = () => { try { return window.__evIc && __evIc.E(); } catch (e) { return null; } };
  /* Tetris verimi: bugün 8 satır temizlenince 1.0; hiç oynanmadıysa 0.5 (koloni yavaşlar, durmaz). */
  const verim = () => .5 + .5 * Math.min(1, DG().satir / HEDEF);
  const kap = () => KAP0 + DG().kap;
  satirOnce('denge-say', function (ctx) { const n = ctx.satirlar.length + ctx.sutunlar.length; if (n) { DG().satir += n; } });

  /* Dolap kapasitesi: taşan fazlalık altına çevrilir (kayıp yok). */
  yasamKanca('denge-kap', _y => function () {
    _y.apply(this, arguments);
    try { const e = ev(); if (!e || !e.dolap) return; let fazla = 0; Object.keys(e.dolap).forEach(s => { const n = e.dolap[s] || 0; if (n > kap()) { fazla += n - kap(); e.dolap[s] = kap(); } });
      if (fazla > 0) { const a = Math.max(1, Math.floor(fazla / 2)); oyunDurumu.altin += a; setTimeout(() => { try { toastGoster(t(`Dolap dolu: fazla element ${a} altına döndü.`, `Locker full: surplus became ${a} gold.`), 'sky'); } catch (x) { } }, 1500); v3Yaz(); }
    } catch (e) { hataKaydi(e, 'denge-kap'); }
  });
  /* Dönem atlama: tek kısa mesaj. */
  const donemKontrol = () => { const d = DG(), a = asama(); if (d.asama == null) { d.asama = a.id; return; } if (d.asama !== a.id) { d.asama = a.id; try { v3Yaz(); toastGoster(t(`Yeni dönem: ${a.ad[0]}. ${a.odul[0]}`, `New era: ${a.ad[1]}. ${a.odul[1]}`), 'emerald'); } catch (e) { } } };

  /* Denge durumu: taraf 'koloni' (koloni bir şey bekliyor: turkuaz) | 'tetris' (Tetris gerekli: amber) | null */
  function dengeDurum() {
    try {
      const e = ev(); if (!e) return { taraf: null, metin: '' };
      const g = window.gazDurum ? gazDurum() : { pct: 100, seviye: 'normal' };
      if (g.seviye !== 'normal') return { taraf: 'koloni', metin: t(`Gaz %${g.pct}: gölette metan dalışı.`, `Gas ${g.pct}%: methane dive in the pond.`) };
      const tam = Object.values(e.dolap || {}).some(n => n >= kap());
      if (tam) return { taraf: 'koloni', metin: t('Element dolabı dolu: elementleri kullan.', 'Element locker is full: use your elements.') };
      if ((e.enerji || 0) < 25 && !(e.icecek === gunNo())) return { taraf: 'koloni', metin: t('Enerji düşük: laboratuvarda içecek hazırla.', 'Low energy: brew a drink in the lab.') };
      if (verim() < 1) return { taraf: 'tetris', metin: t(`Tetris bekleniyor: bugün ${DG().satir}/${HEDEF} satır.`, `Tetris needed: ${DG().satir}/${HEDEF} lines today.`) };
      return { taraf: null, metin: '' };
    } catch (x) { return { taraf: null, metin: '' }; }
  }
  const css = document.createElement('style'); css.id = 'dgStil';
  css.textContent = `#kolBant[data-dg]::before{content:'';position:absolute;left:8px;top:50%;width:8px;height:8px;margin-top:-4px;border-radius:50%}
#kolBant[data-dg=tetris]::before{background:#fbbf24;box-shadow:0 0 8px #fbbf24}#kolBant[data-dg=koloni]::before{background:#2dd4bf;box-shadow:0 0 8px #2dd4bf}
#kolBant[data-dg] #kolIp{padding-left:14px}
#kolKart[data-dg=tetris] .kk-nokta{background:#fbbf24!important;box-shadow:0 0 0 3px rgba(18,13,51,.8),0 0 12px #fbbf24!important}
#kolKart[data-dg=koloni] .kk-nokta{background:#2dd4bf!important;box-shadow:0 0 0 3px rgba(18,13,51,.8),0 0 12px #2dd4bf!important}
@keyframes dgNefes{0%,100%{box-shadow:0 0 0 rgba(255,214,120,0)}50%{box-shadow:0 0 26px rgba(255,214,120,.55)}}
.dgNefes{animation:dgNefes 1.4s ease-in-out 2}`;
  document.head.appendChild(css);
  const tazele = () => {
    try {
      donemKontrol(); const d = dengeDurum(), b = document.getElementById('kolBant'), ip = document.getElementById('kolIp'), k = document.getElementById('kolKart');
      if (b) { if (d.taraf) b.dataset.dg = d.taraf; else delete b.dataset.dg; }
      if (ip && d.metin && /^(Koloni Tetris ile yaşar|Kaynak yeterli|Sıradaki yapı|Tüm arsalar dolu)/.test(ip.textContent)) ip.textContent = d.metin;
      if (k) { if (d.taraf) { k.dataset.dg = d.taraf; if (!k.querySelector('.kk-nokta')) k.insertAdjacentHTML('beforeend', '<i class="kk-nokta"></i>'); const al = k.querySelector('.kk-alt'); if (al && d.metin && /^(Koloni Tetris ile yaşar|Bir ziyaretçi|Koloni Tetris bekliyor|)$/.test(al.textContent.trim()) ) al.textContent = d.metin; } else delete k.dataset.dg; }
    } catch (e) { hataKaydi(e, 'denge-tazele'); }
  };
  setInterval(tazele, 700);

  /* Combo nefesi: kombo ≥2 → tahta çerçevesi iki kez yumuşak parlar. */
  { const _j = window.__komboJuice; window.__komboJuice = function (k) { try { if (_j) _j.apply(this, arguments); const c = document.getElementById('tahtaCerceve'); if (c && k >= 2 && !(window.azHareket && azHareket())) { c.classList.remove('dgNefes'); void c.offsetWidth; c.classList.add('dgNefes'); setTimeout(() => c.classList.remove('dgNefes'), 3000); } } catch (e) { hataKaydi(e, 'nefes'); } }; }

  /* Reklam kancası: isteğe bağlı, günde en çok 1 kez kanca başına, oyunu hiç kesmez. */
  const kanca = (ad, f) => { const d = DG(); if (d.ad[ad]) return toastGoster(t('Bugün kullanıldı.', 'Used today.'), 'sky'); reklamGoster('ÖDÜL', () => { try { f(); DG().ad[ad] = 1; v3Yaz(); } catch (e) { hataKaydi(e, 'adHooks:' + ad); } }, 15); };
  window.adHooks = {
    acilGaz() { kanca('acilGaz', () => { const g = __evIc.gaz(); g.depo = Math.min(100, g.depo + 30); toastGoster(t('Acil gaz: +%30', 'Emergency gas: +30%'), 'emerald'); if (window.evSheetKapat) evSheetKapat(); }); },
    dolapGenislet() { kanca('dolap', () => { DG().kap += 10; toastGoster(t(`Dolap kapasitesi: ${kap()}`, `Locker capacity: ${kap()}`), 'emerald'); }); },
    cekirdek() { kanca('cekirdek', () => { const e = ev(), s = ['C', 'H', 'O', 'N', 'P', 'K'][Math.floor(Math.random() * 6)]; e.dolap[s] = (e.dolap[s] || 0) + 2; toastGoster(t(`Çekirdek: +2 ${s}`, `Core: +2 ${s}`), 'emerald'); }); }
  };
  window.__denge = { ASAMA, asama, verim, kap, HEDEF, DG, dengeDurum, tazele };
  window.dgVerim = verim; window.dgVent = () => asama().vent; window.dgSandik = () => asama().sandik;
})();
