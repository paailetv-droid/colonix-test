/* =====================================================================
   BÖLÜM DÜĞMESİ (kullanıcı onayı 26 Ara): kolonide, evde, serada ve Öncü-1'de AYNI yerde (en altta) "Bölüm N Oyna".
   • Altında tek satır sebep: oyuncunun en yakın kazancı (bolumNeden). Kazanç yoksa satır boş kalmaz.
   • Yapılacak iş varken (yemek hazır, karın aç, kalkan kartı…) düğme SÖNÜK durur ama basılır: ekranda tek parlak düğme.
   • Panellerde ayrı "Bölüm oyna" düğmesi yoktur. İstisna: kalkan üretince dolapta çıkan rehber düğmesi (o sırada çubuk gizlenir).
   ===================================================================== */
(function () {
  const G = id => document.getElementById(id), T = (a, b) => window.dilAl && dilAl() === 'en' ? b : a;
  const AD = { ev: ['Ev', 'House'], bahce: ['Türbin', 'Turbine'], panel: ['Güneş paneli', 'Solar panel'], kule: ['Su deposu', 'Water tank'], sera: ['Sera', 'Greenhouse'] };
  const OZEL = { iletisim: ['İletişim Paneli', 'Comms Panel'], dus: ['Duşakabin', 'Shower'], stil: ['Stil', 'Style'] };
  const ILERI = 5; // en çok bu kadar bölüm ilerisi söylenir
  window.siradakiBolum = () => Math.min(ZORLUK.sonBolum || 60, oyunDurumu.bolumNo + (v3.bitti === oyunDurumu.bolumNo ? 1 : 0));

  /* n. bölümden başlayarak en yakın kazanç → {l: hangi bölümün sonunda, s: ad}. Aynı bölümde birden çoksa listedeki ilk sıra kazanır. */
  function kazanc(n) {
    const L = [], ek = (l, s) => { if (l >= n && l - n < ILERI) L.push({ l, s }); }, son = ZORLUK.sonBolum || 60;
    const pl = __kolIc.GZ(v3.kol3.cur).plots, bul = t => pl.find(p => p && p.t === t && p.born), e = __evIc.E(), Y = ZORLUK.yukselt, V = __evIc.TOHUM;
    const yuk = t => { const p = bul(t); if (p && (p.lv || 1) < 5) ek(Y[t].b[(p.lv || 1) - 1], T(`${AD[t][0]} yükseltme`, `${AD[t][1]} upgrade`)); };
    { const z = window.olBuzBolum && olBuzBolum(); if (z) ek(z, T('Buz madeni', 'Ice mine')); }
    yuk('ev');
    ['bahce', 'panel', 'kule', 'sera'].forEach(t => { if (!bul(t)) ek(ZORLUK.kilit['yapi_' + t], T(AD[t][0], AD[t][1])); });
    { const y = __evIc.SIRA.filter(id => !e.rec[id] && !(e.frm || {})[id])[0]; if (y) ek(Math.max(n, V[y].bolum), T('Yeni formül', 'New formula')); }
    ['bahce', 'panel', 'kule', 'sera'].forEach(yuk);
    Object.keys(ZORLUK.malzeme).forEach(k => ek(ZORLUK.malzeme[k].b, MLZ.ad(k)));
    Object.keys(OZEL).forEach(k => ek(ZORLUK.kilit[k], T(OZEL[k][0], OZEL[k][1])));
    { const g = Math.ceil(n / 10) * 10; if (g < son) ek(g, T('Yeni gezegen', 'New planet')); }
    if ((v3.zirve || 0) < son && !(v3.hk || {}).bit) ek(son, T('119. Kapı', 'The 119th Gate'));
    if (window.ETB && bul('sera')) { const q = ETB.enYakin(), v = q && ETB.BX().y.some(k => k && k.v && ETB.kalan(k) === q); if (q) ek(n + q - 1, v ? T('Sera hasadı', 'Greenhouse harvest') : T('Koza çatlar', 'A pod cracks')); }
    { const k = e.kutu && e.kutu[0], q = k ? k.gerek - k.buy : 0; if (q > 0) ek(n + q - 1, T(`${V[k.id].sebze} hazır olur`, `${(window.DIL_EN && DIL_EN.tam[V[k.id].sebze]) || V[k.id].sebze} is ready`)); }
    return L.filter(q => q.l <= son).sort((a, b) => a.l - b.l)[0] || null; // sort kararlı: eşitlikte liste sırası
  }
  window.bolumNeden = (n = siradakiBolum()) => {
    try { const k = v3.kol3 && kazanc(n); if (k) { const d = k.l - n + 1; return d === 1 ? T(`Bu bölümde: ${k.s}`, `This level: ${k.s}`) : T(`${d} bölüm sonra: ${k.s}`, `In ${d} levels: ${k.s}`); } } catch (x) { hataKaydi(x, 'bolum-neden'); }
    return T('Altın ve element topla', 'Collect gold and elements');
  };
  window.bolumDugmeIc = () => { const n = siradakiBolum(); return `${ik('play', 22)}<span class="blY"><b>${T(`Bölüm ${n} Oyna`, `Play Level ${n}`)}</b><small>${bolumNeden(n)}</small></span>`; };

  /* yapılacak bir iş var mı → Bölüm düğmesi görünmez, ekranda yalnız o işin düğmesi kalır */
  const panelIs = () => [...document.querySelectorAll('#evSheet .evB:not([disabled]):not(.rcSoluk):not(.evSoluk)')].some(b => b.offsetWidth > 0);
  const YER = {
    evIc: { is: () => { const s = G('evSheet'), e_ = G('evIc'); /* dolap, minibar, laboratuvar tam ekran: Bölüm düğmesi yer kaplamaz */ return e_.classList.contains('dlAcik') || !!(s && s.querySelector('.evAdim,#evYap')) || (evAdim('genel') || {}).id !== 'oyna' || (window.__evSahne && __evSahne()); }, oyna: () => evOyna() },
    seraIc: { is: () => !!G('seraTop') || !!G('seraSu') || __seraDurum().top, oyna: () => seraOyna() },
    rkIc: { is: () => !!(window.hkBekle && hkBekle()) || !!(window.cxIs && cxIs()), oyna: () => { rkIcKapat(); if (__rkTest.durum().acik) return; kolonKapat(); oynaBasla(); } }
  };
  const kartVar = () => { const k = G('itKart'); return !!k && k.offsetWidth > 0; }, acikMi = e => !!e && e.style.display === 'flex';
  window.bolumBas = id => { try { YER[id].oyna(); } catch (x) { hataKaydi(x, 'bolum-cubuk'); } };
  function tazele() {
    try {
      for (const id in YER) {
        const e = G(id); if (!acikMi(e)) continue; let c = e.querySelector('.blCub');
        if (!c) { c = document.createElement('div'); c.className = 'blCub'; c.innerHTML = `<button type="button" class="blB" data-noemoji="1" onclick="bolumBas('${id}')"></button>`; e.appendChild(c); }
        const b = c.firstChild, h = bolumDugmeIc(); if (b.dataset.h !== h) { b.dataset.h = h; b.innerHTML = h; }
        c.hidden = !!(kartVar() || (G('kalkanOyna') || {}).offsetWidth || YER[id].is() || (id === 'evIc' && panelIs())); // tek düğme: yapılacak iş varken Bölüm düğmesi çekilir
      }
    } catch (x) { hataKaydi(x, 'bolum-cubuk'); }
  }
  window.bolumCubuk = tazele; setInterval(tazele, 300);

  const st = document.createElement('style'); st.id = 'blStil';
  st.textContent = `.blCub{flex:none;position:relative;z-index:3;padding:8px 10px calc(env(safe-area-inset-bottom,0px) + 10px);background:inherit;border-top:1px solid rgba(255,255,255,.1)}.blCub[hidden]{display:none}
.blB{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:58px;padding:0 12px;border-radius:16px;cursor:pointer;border:2px solid #ffe08a;background:linear-gradient(180deg,#6ff08f,#1fa34a);color:#06230f}
.blB:active{filter:brightness(.88)}.blB svg,.blB .ic,#kolOyna .ic{flex:none}
.blY{display:flex;flex-direction:column;align-items:flex-start;min-width:0;line-height:1.15;text-align:left}.blY b{font:800 17px/1.15 Unbounded,Figtree,sans-serif;white-space:nowrap}.blY small{max-width:100%;margin-top:2px;font:700 13px/1.2 Figtree,system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.92}
@media (max-height:640px){.blCub{padding-top:5px;padding-bottom:calc(env(safe-area-inset-bottom,0px) + 6px)}.blB{height:50px}}@media (max-width:350px){.blY b{font-size:14px}.blY small{font-size:12px}}`;
  document.head.appendChild(st);
})();
