/* ColoniX — Sıradaki iş: "Topla → Üret → Kullan" (kullanıcı kararı).
   Oyunun TEK yönlendireni. siradakiIs() o an yapılacak TEK işi verir: { id, m: Pin'in cümlesi, b: düğme yazısı, f: yap }.
   • Ana sayfa: yalnız bir düğme parlar (Oyna ya da Koloni).   • Koloni: Pin satırı + tek düğme (#sirBtn).
   • Evin içi: aynı motorun ev adımları (js/37u adim).
   Yeni özellik eklerken burada bir satır yeter; başka yerde hatırlatma, balon, parıltı açma. Test: tests/sira.js */
(function () {
  'use strict';
  const G = id => document.getElementById(id), EN = () => window.dilAl && dilAl() === 'en', t = (tr, en) => EN() ? en : tr;
  const yapiAd = q => { const a = { ev: ['Ev', 'House'], bahce: ['Rüzgâr türbini', 'Wind turbine'], panel: ['Güneş paneli', 'Solar panel'], kule: ['Su deposu', 'Water tank'], sera: ['Sera', 'Greenhouse'] }[q]; return t(a[0], a[1]); };
  const oyna = () => { try { kolonKapat(); } catch (e) { hataKaydi(e, 'sira-oyna'); } oynaBasla(); };
  const eve = q => () => { if (q) return bilDolabaGit(q); evGirBtn(); };

  window.siradakiIs = function () {
    const no = oyunDurumu.bolumNo || 1, oy = m => ({ id: 'oyna', m, b: t(`Bölüm ${no} oyna`, `Play Level ${no}`), f: oyna });
    try {
      const K = window.__kolIc; if (!K || !kilitAcik('koloni')) return oy(t('Element topla.', 'Collect elements.'));
      const h = K.hasarlar().find(q => q.gi === K.S().cur);
      if (h) return { id: 'hasar', m: t(`${yapiAd(h.t)} hasarlı. Onar.`, `${yapiAd(h.t)} is damaged. Repair it.`), b: t('Onar', 'Repair'), f: () => kolYapiAc(h.i) };
      const evi = K.GZ(K.S().cur).plots.some(q => q && q.t === 'ev' && q.born), a = evi && window.evAdim ? evAdim('genel') : null;
      if (a && a.id !== 'oyna' && a.f !== 'evIcKapat()') return { id: 'ev', adim: a.id, m: a.m, b: a.b === t('Kalkan üret', 'Make a shield') ? a.b : t('Eve gir', 'Enter house'), f: eve(a.id === 'kalkan' ? a.q : '') };
      if (kilitAcik('iletisim') && window.hkBekle && hkBekle()) return { id: 'mesaj', m: hkCagriMi() ? t('Yardım çağırma vakti.', 'Time to call for help.') : t('Yeni mesaj var.', 'New message.'), b: t('Öncü-1’e gir', 'Board Pioneer-1'), f: () => rkGir() };
      if (!K.ekipMesgul()) {
        const y = K.yapilabilir()[0]; if (y) return { id: 'kur', tur: y, m: t(`${yapiAd(y)} kurabilirsin.`, `You can build: ${yapiAd(y)}.`), b: t('Kur', 'Build'), f: () => kolPlotAc(K.SIRA.indexOf(y)) };
        const u = K.yukHazir(); if (u) return { id: 'yuk', tur: u.t, m: t(`${yapiAd(u.t)} yükselmeye hazır.`, `${yapiAd(u.t)} is ready to upgrade.`), b: t('Yükselt', 'Upgrade'), f: () => kolYapiAc(u.i) };
      }
      if (kilitAcik('sefer') && K.sefHazir()) return { id: 'sefer', m: t('Keşif ekibi döndü.', 'The scouts are back.'), b: t('Teslim al', 'Collect'), f: () => kartAc('sefer') };
      return oy(a && a.m && !/^(Her şey|All is)/.test(a.m) ? a.m : t('Her şey yolunda.', 'All is well.'));
    } catch (e) { hataKaydi(e, 'siradaki-is'); return oy(t('Her şey yolunda.', 'All is well.')); }
  };

  /* Ana sayfa: tek parlak düğme */
  window.sirAna = function () {
    const el = G('v11Ana'); if (!el) return; const k = G('kolKart'), o = el.querySelector('.btn-pri'), q = siradakiIs(), kol = !!k && q.id !== 'oyna';
    if (k) k.classList.toggle('sirIsik', kol); if (o) { o.classList.toggle('sirIsik', !kol); o.classList.toggle('sirSonuk', kol); }
  };
  /* Koloni: Pin satırının içinde tek düğme */
  let is = null;
  window.sirKoloni = function () {
    const b = G('kolBant'); if (!b) return; let d = G('sirBtn');
    if (!d) { d = document.createElement('button'); d.type = 'button'; d.id = 'sirBtn'; d.onclick = e => { e.stopPropagation(); try { muzikMotoru.titret(12); } catch (x) { hataKaydi(x, 'sir-btn'); } if (is) is.f(); }; b.insertBefore(d, b.querySelector('svg')); }
    is = siradakiIs(); const y = is.b + ' ›'; if (d.textContent !== y) d.textContent = y; const m = G('kolIp'); if (m && m.textContent !== is.m) m.textContent = is.m;
  };
  setInterval(() => { try { const e = G('kolEkran'); if (e && e.style.display !== 'none' && !document.hidden) sirKoloni(); } catch (x) { hataKaydi(x, 'sir-tazele'); } }, 1500);

  const st = document.createElement('style'); st.textContent = `@keyframes sirNefes{50%{box-shadow:0 0 26px rgba(255,205,90,.85),0 4px 0 #9a6a18}}
.btn-pri.sirIsik,#sirBtn{animation:sirNefes 1.8s ease-in-out infinite}.btn-pri.sirSonuk{background:rgba(255,255,255,.1)!important;color:#fff!important;box-shadow:none!important;border:1.5px solid rgba(255,255,255,.28)}
#kolBant{min-height:50px!important;padding:5px 6px 5px 12px!important;background:rgba(8,10,28,.82)!important}#kolBant #kolIp{white-space:normal!important;font-size:13.5px;line-height:1.25}
#sirBtn{flex:none;height:40px;padding:0 14px;border:0;border-radius:12px;background:linear-gradient(180deg,#ffd778,#f2b84b);color:#3a2204;font:800 14px Figtree,system-ui;white-space:nowrap;cursor:pointer}#sirBtn:active{filter:brightness(.85)}
#kolBar .kolKilit{opacity:.5}#altNav button{position:relative}#altNav .navKilit{color:rgba(214,220,255,.62)}#altNav .navKl{position:absolute;top:8px;left:calc(50% + 8px);width:17px;height:17px;border-radius:50%;background:#1a1250;color:#ffe3a3;display:flex;align-items:center;justify-content:center}.anaKilit{opacity:.62}.anaKl{display:flex;align-items:center;gap:5px;margin-top:6px;font:800 14px Figtree,system-ui;color:#ffe3a3}.anaKilit .anaKl{white-space:nowrap}#kolEkran.kolSade #kolBant>svg{display:none}
#v11Ana.anaDolu .cxTile,#v11Ana.anaDolu .anaLogo .sub{display:none}#v11Ana.anaDolu .anaGez{width:84px;height:84px}#v11Ana.anaDolu .kk-hero{min-height:92px;margin:0!important}#v11Ana.anaDolu .anaOyna{position:sticky;bottom:6px;z-index:5}
#v11Ana .anaOyna .btn-sec{background:rgba(255,255,255,.1)!important;color:#ffe3a3!important;box-shadow:none!important;border:1.5px solid rgba(255,214,120,.45)!important}
#v11Ana .anaOyna .btn-sec svg,#v11Ana .anaOyna .btn-sec svg *{color:#ffe3a3!important;stroke:#ffe3a3!important}
@media (prefers-reduced-motion:reduce){.btn-pri.sirIsik,#sirBtn{animation:none}}`;
  document.head.appendChild(st);
})();
