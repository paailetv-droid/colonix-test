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
  const kap = () => { let n = 0; try { n = evOzellik(__evIc.evLv()).dolap; } catch (e) { } return KAP0 + n + DG().kap; }; // ev seviyesi dolabı büyütür (js/37t2)
  satirOnce('denge-say', function (ctx) { const n = ctx.satirlar.length + ctx.sutunlar.length; if (n) { DG().satir += n; } });

  /* Dolap kapasitesi: taşan fazlalık altına çevrilir (kayıp yok). */
  yasamKanca('denge-kap', _y => function () {
    _y.apply(this, arguments);
    try { const e = ev(); if (!e || !e.dolap) return; let fazla = 0; Object.keys(e.dolap).forEach(s => { const n = e.dolap[s] || 0; if (n > kap()) { fazla += n - kap(); e.dolap[s] = kap(); } });
      if (fazla > 0) { const a = Math.max(1, Math.floor(fazla / ZORLUK.ekonomi.tasmaBol)); oyunDurumu.altin += a; setTimeout(() => { try { toastGoster(t(`Dolap dolu: fazla element ${a} altına döndü.`, `Locker full: surplus became ${a} gold.`), 'sky'); } catch (x) { } }, 1500); v3Yaz(); }
    } catch (e) { hataKaydi(e, 'denge-kap'); }
  });
  /* Dönem atlama: tek kısa mesaj. */
  const donemKontrol = () => { const d = DG(), a = asama(); if (d.asama == null) { d.asama = a.id; return; } if (d.asama !== a.id) { d.asama = a.id; try { v3Yaz(); toastGoster(t(`Yeni dönem: ${a.ad[0]}. ${a.odul[0]}`, `New era: ${a.ad[1]}. ${a.odul[1]}`), 'emerald'); } catch (e) { } } };

  /* Denge durumu: taraf 'koloni' (koloni bir şey bekliyor: turkuaz) | 'tetris' (Tetris gerekli: amber) | null */
  function dengeDurum() {
    try {
      const e = ev(); if (!e) return { taraf: null, metin: '' };
      if (window.hkBekle && hkBekle()) return { taraf: 'koloni', metin: t('📡 Yeni mesaj: Öncü-1’e gir.', '📡 New message: board Pioneer-1.') };
      const g = window.gazDurum ? gazDurum() : { pct: 100, seviye: 'normal' };
      if (g.seviye !== 'normal') return { taraf: 'koloni', metin: t(`Ev gazı %${g.pct}: metan dalışı.`, `House gas ${g.pct}%: methane dive.`) };
      const tamS = Object.keys(e.dolap || {}).filter(k => ['H','C','O','N','P','K','Na','Cl'].includes(k)).find(k => (e.dolap[k] || 0) >= kap()), tam = !!tamS;
      if (tam) { const EA = { H: ['Hidrojen', 'Hydrogen'], C: ['Karbon', 'Carbon'], O: ['Oksijen', 'Oxygen'], N: ['Azot', 'Nitrogen'], P: ['Fosfor', 'Phosphorus'], K: ['Potasyum', 'Potassium'], Na: ['Sodyum', 'Sodium'], Cl: ['Klor', 'Chlorine'] }[tamS] || [tamS, tamS]; return { taraf: 'koloni', metin: t(`${EA[0]} dolabı dolu (${kap()}): evde kullan.`, `${EA[1]} locker full (${kap()}): use it at home.`) }; }
      if ((e.enerji || 0) < 25 && !(e.icecek === gunNo())) return { taraf: 'koloni', metin: t('Enerji düşük: dolapta içecek hazırla.', 'Low energy: brew a drink in the lab.') };
      if (verim() < 1) return { taraf: 'tetris', metin: t(`Tetris bekleniyor: bugün ${DG().satir}/${HEDEF} satır.`, `Tetris needed: ${DG().satir}/${HEDEF} lines today.`) };
      return { taraf: null, metin: '' };
    } catch (x) { return { taraf: null, metin: '' }; }
  }
  const css = document.createElement('style'); css.id = 'dgStil';
  css.textContent = `#kolModal .kol-yapi button[onclick^="kolonYukselt"],#kolModal .kol-yapi button[onclick^="kolonOnar"]{width:100%!important;max-width:none!important}
#kolBant[data-dg]::before{content:'';position:absolute;left:8px;top:50%;width:8px;height:8px;margin-top:-4px;border-radius:50%}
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
      if (ip) { const bayat = ip.dataset.dgM && ip.textContent === ip.dataset.dgM;
        if (d.metin && (bayat || /^(Koloni Tetris ile yaşar|Tetris oyna: koloni|Yapı kurabilirsin|Kaynak yeterli|Sıradaki|Arsalar dolu|Sıradaki yapı|Tüm arsalar dolu|Koloni güçlendi)/.test(ip.textContent))) { ip.textContent = d.metin; ip.dataset.dgM = d.metin; }
        else if (!d.metin && bayat) { ip.textContent = t('Koloni Tetris ile yaşar.', 'The colony lives on Tetris.'); delete ip.dataset.dgM; } }
      if (k) { if (d.taraf) { k.dataset.dg = d.taraf; if (!k.querySelector('.kk-nokta')) k.insertAdjacentHTML('beforeend', '<i class="kk-nokta"></i>'); const al = k.querySelector('.kk-alt'); if (al && d.metin && /^(Koloni Tetris ile yaşar|Bir ziyaretçi|Koloni Tetris bekliyor|)$/.test(al.textContent.trim()) ) al.textContent = d.metin; } else delete k.dataset.dg; }
    } catch (e) { hataKaydi(e, 'denge-tazele'); }
  };
  setInterval(tazele, 700);

  /* Combo nefesi: kombo ≥2 → tahta çerçevesi iki kez yumuşak parlar. */
  { const _j = window.__komboJuice; window.__komboJuice = function (k) { try { if (_j) _j.apply(this, arguments); const c = document.getElementById('tahtaCerceve'); if (c && k >= 2 && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { c.classList.remove('dgNefes'); void c.offsetWidth; c.classList.add('dgNefes'); setTimeout(() => c.classList.remove('dgNefes'), 3000); } } catch (e) { hataKaydi(e, 'nefes'); } }; }

  /* Reklam kancası: isteğe bağlı, günde en çok 1 kez kanca başına, oyunu hiç kesmez. */
  const kanca = (ad, f) => { const d = DG(); if (d.ad[ad]) return toastGoster(t('Bugün kullanıldı.', 'Used today.'), 'sky'); reklamGoster('ÖDÜL', () => { try { f(); DG().ad[ad] = 1; v3Yaz(); } catch (e) { hataKaydi(e, 'adHooks:' + ad); } }, 15); };
  /* Tek reklam kancası: Acil Reaktör Desteği (gaz +%30, enerji +40). İsteğe bağlı, günde 1, oyunu kilitlemez. */
  window.adHooks = { acilReaktor() { kanca('acilReaktor', () => { const g = __evIc.gaz(), e = ev(); g.depo = Math.min(100, g.depo + 30); e.enerji = Math.min(100, (e.enerji || 0) + 40); toastGoster(t('Reaktör desteği: gaz +%30, enerji +40', 'Reactor support: gas +30%, energy +40'), 'emerald'); }); } };


  /* Yankı günü (Yörünge Yankısı): her 3 günde bir Öncü-1 sinyali yüksek bantta (530–630 Hz). */
  window.dgYanki = () => asama().zirve >= 40 && gunNo() % 3 === 0;
  /* Yapı tepkisi: yapıya dokununca kısa ses + yumuşak ışık halkası. */
  { const _g = window.kolEylemGoster; if (_g) window.kolEylemGoster = function () { _g.apply(this, arguments); try { if (window.muzikMotoru) muzikMotoru.efektCal('kaydir'); const el = document.getElementById('kolEylem'); if (el) { el.classList.remove('dgIsik'); void el.offsetWidth; el.classList.add('dgIsik'); } } catch (e) { hataKaydi(e, 'yapi-tepki'); } }; }
  const css2 = document.createElement('style'); css2.textContent = `@keyframes dgHalka{0%{box-shadow:0 0 0 0 rgba(255,214,120,.55)}100%{box-shadow:0 0 0 26px rgba(255,214,120,0)}}#kolEylem.dgIsik{animation:dgHalka .9s ease-out 1;border-radius:18px}
#dgGorev{margin:0 0 8px;padding:10px 12px;border-radius:14px;background:rgba(20,16,50,.72);border:1px solid rgba(255,255,255,.12);font:600 12.5px Figtree,system-ui;color:#dfe3f5}
#dgGorev .s{display:flex;align-items:center;gap:8px;min-height:24px}#dgGorev .s+.s{margin-top:4px}#dgGorev i{width:8px;height:8px;border-radius:50%;flex:none}
#dgGorev .b{height:4px;border-radius:2px;background:rgba(255,255,255,.12);overflow:hidden;margin-top:2px}#dgGorev .b b{display:block;height:100%;background:#fbbf24}
#dgGorev button{margin-left:auto;border:0;border-radius:10px;padding:5px 10px;font:700 12px Figtree,system-ui;background:#fbbf24;color:#1b1426}`;
  document.head.appendChild(css2);
  /* Görev kartı: 1 ana (Tetris satırı) + 1 yan hedef. Acil mod: enerji 0 → Tetris açık, kart acil enerji sunar. */
  function yanHedef() {
    const e = ev() || {}, g = window.gazDurum ? gazDurum() : { seviye: 'normal', pct: 100 }, gn = gunNo();
    if ((e.enerji || 0) <= 0) return { m: t('Enerji bitti. Tetris açık; içecek hazırla.', 'Out of energy. Tetris stays open; brew a drink.'), r: '#f87171', ad: 'acilReaktor' };
    if (window.hkBekle && hkBekle()) return { m: t('📡 Yeni mesaj: Öncü-1’e gir.', '📡 New message: board Pioneer-1.'), r: '#5eead4' };
    if (g.seviye !== 'normal') return { m: t(`Ev gazı %${g.pct}: metan dalışı.`, `House gas ${g.pct}%: methane dive.`), r: '#2dd4bf' };
    if (Object.values(e.dolap || {}).some(n => n >= kap())) return { m: t('Dolap dolu: elementleri kullan.', 'Locker full: use elements.'), r: '#2dd4bf' };
    if ((v3.rk || {}).tarGun !== gn) return { m: t('Öncü-1: yörüngeyi tara.', 'Pioneer-1: scan the orbit.'), r: '#2dd4bf' };
    if ((v3.su || {}).sandik !== gn) return { m: t('Derin sandığı aç.', 'Open the deep chest.'), r: '#2dd4bf' };
    return { m: t('Yan hedef tamam.', 'Side goal done.'), r: '#86efac', ok: 1 };
  }
  const hdf = () => { try { const h = __kolIc.altinHedef(); if (!h) return ''; const a = oyunDurumu.altin, en = EN(), ad = en ? (DIL_EN.tam[h.ad] || h.ad) : h.ad; return `<div class="s" data-hedef="1"><i style="background:#fde047"></i><span>${t('Hedef', 'Goal')}: ${ad}${h.sv ? ' ' + t('Sv', 'Lv') + ' ' + h.sv : ''} • ${Math.min(a, h.uc)}/${h.uc} ${t('altın', 'gold')}</span></div><div class="b"><b style="width:${Math.round(Math.min(1, a / h.uc) * 100)}%"></b></div>`; } catch (e) { return ''; } }; // birikecek altın hedefi
  function gorevKart() {
    const l = document.getElementById('kolListe'); if (!l) return; const d = DG(), y = yanHedef(), p = Math.min(1, d.satir / HEDEF);
    const h = `${hdf()}<div class="s"><i style="background:#fbbf24"></i><span>${t('Ana', 'Main')}: ${t(`Tetris ${Math.min(d.satir, HEDEF)}/${HEDEF} satır`, `Tetris ${Math.min(d.satir, HEDEF)}/${HEDEF} lines`)}</span></div><div class="b"><b style="width:${Math.round(p * 100)}%"></b></div><div class="s"><i style="background:${y.r}"></i><span>${t('Yan', 'Side')}: ${y.m}</span>${y.ad ? `<button type="button" onclick="adHooks.acilReaktor()">${t('Reaktör (reklam)', 'Reactor (ad)')}</button>` : ''}</div>`;
    let c = document.getElementById('dgGorev'); if (!c) { c = document.createElement('div'); c.id = 'dgGorev'; l.insertBefore(c, l.firstChild); } if (c.dataset.h !== h) { c.innerHTML = h; c.dataset.h = h; }
  }
  setInterval(gorevKart, 700);
  baslatKanca('denge-acil', _b => function () { _b.apply(this, arguments); try { const e = ev(); if (e && (e.enerji || 0) <= 0 && !window.__duel) setTimeout(() => toastGoster(t('Enerji bitti: Tetris açık. Fosfor+potasyumla içecek yap.', 'Out of energy: Tetris stays open. Brew a P+K drink.'), 'amber'), 900); } catch (x) { hataKaydi(x, 'denge-acil'); } });
  window.__denge = { ASAMA, asama, verim, kap, HEDEF, DG, dengeDurum, tazele };
  window.dgVerim = verim; window.dgVent = () => asama().vent; window.dgSandik = () => asama().sandik;
})();
