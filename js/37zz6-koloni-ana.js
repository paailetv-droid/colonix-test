/* ColoniX — ANA SAYFA ↔ KOLONİ geçişi (kullanıcı kararı: ana sayfa oyunun giriş kapısıdır, silinmez).
   • Oyun hep ana sayfadan (js/18) açılır; bölümden "Ana menü", düello ve paneller de oraya döner. Koloniye ana sayfadaki Koloni kartından ya da bölüm sonu kartından girilir.
   • Alt menü (js/17) kolonide de durur: "Ana sayfa" koloniden çıkarır. Koloniden açılan panelde/kurallarda "Geri" koloniye döner.
   • Kolonide alt satır: Günlük (Sefer, Hatıralar, Kayıt, Kurallar) | Oyna: koloniden madene doğrudan inilir. Düello yalnız ana sayfadadır.
   Test: tests/koloni_ana.js, tests/koloni_cubuk.js */
(function () {
  'use strict';
  const G = id => document.getElementById(id), t = (a, b) => (window.dilAl && dilAl() === 'en' ? b : a);
  const gor = id => { const e = G(id); return !!e && getComputedStyle(e).display !== 'none'; };
  const acikMi = () => gor('kolEkran'), secili = () => !!(v3.kol3 && v3.kol3.avatar >= 0);
  /* koloni açılabilir mi? (1. bölüm bitti, karakter seçildi, düello/tanıtım yok). evGit: karakter seçiminden sonra koloniye */
  const uygun = () => (v3.zirve || 0) >= ZORLUK.kilit.koloni && secili() && !window.__duel && !gor('ekranIntro');
  window.evGit = () => { if (uygun() && oyunDurumu.aktifEkran === 'splash' && !acikMi()) kolonAc(); };

  /* ekran geçişi: başka ekrana geçince koloni kapanır; koloniden açılan Kurallar'dan dönünce geri gelir */
  let donus = 0;
  ekranKanca('koloni-ana', _s => function (h) {
    if (h !== 'splash') { donus = acikMi() && /^rules/.test(h) ? 1 : /^rules/.test(h) ? donus : 0; if (acikMi()) { try { kolonKapat(); } catch (e) { hataKaydi(e, 'koloni-ana-kapat'); } } }
    const r = _s.apply(this, arguments); if (h === 'splash' && donus) { donus = 0; try { evGit(); } catch (e) { hataKaydi(e, 'koloni-ana'); } } return r;
  });
  /* bölüm sonundan koloniye: önce biten bölüm kapanır, sonra koloni açılır. Adı olmayan oyuncuya karakterden hemen sonra sorulur */
  { const _k = window.kolonAc; window.kolonAc = function () {
    if (oyunDurumu.aktifEkran === 'life' && !window.__duel) showScreen('splash');
    { const p = G('panelEkran'); if (p && p.classList.contains('katman-acik')) navGit('ana'); } // panelden koloniye: panel üstte kalmasın
    const r = acikMi() ? undefined : _k.apply(this, arguments);
    if (acikMi() && !v3.ad && window.adSor) adSor(); return r;
  }; }
  { const _a = window.avatarSec; window.avatarSec = function (degis, sonra) { return _a.call(this, degis, sonra || (degis ? undefined : () => evGit())); }; }
  /* alt menü */
  navSonra('koloni-ana', k => {
    if (k !== 'ana') { if (acikMi()) kolonGoster(false); return; }
    if (acikMi() || window.__kolGizli) kolonKapat(); // ana sayfa
  });

  /* panelin Geri düğmesi (js/37t): koloniden açıldıysa koloniye, değilse ana sayfaya */
  window.panelGeri = () => { const k = window.__kolGizli && uygun(); if (k) window.__kolGizli = 0; navGit('ana'); if (k) kolonGoster(true); };

  /* Günlük: eski alt çubuğun üç düğmesi + kurallar tek pencerede */
  window.gunlukMenu = () => {
    const m = G('kolModal'); if (!m) return; const k = G('kilitSatir'), sira = k ? `<div class="gnlSira">${k.innerHTML}</div>` : ''; // sıradaki açılacak özellik (js/37m)
    const D = [['#5eead4', t('Ekibi keşfe yolla', 'Send the crew')], ['#f9a8d4', t('Uzaylı armağanları', 'Alien gifts')], ['#fcd34d', t('Vadinin öyküsü', 'The valley’s story')], ['#93c5fd', t('Nasıl oynanır', 'How to play')]];
    const L = kolGunlukSatir().map(q => [svgIk(q.ik, 24), q.ad, q.fn, q.nokta]).concat([[window.ik('info', 24), t('Kurallar', 'Rules'), "kolModalKapat();showScreen('rules')", false]]);
    m.innerHTML = `<div class="card" id="gnlKart"><div class="gnlUst"><b>${t('Günlük', 'Journal')}</b><button type="button" class="gnlX" aria-label="${t('Kapat', 'Close')}" onclick="kolModalKapat()">${window.ik('x', 20)}</button></div><div class="gnlIzg">${L.map((q, i) => `<button type="button" class="gnlB" style="--r:${D[i][0]}" onclick="${q[2]}"><span class="gnlIk">${q[0]}</span><b>${q[1]}</b><small>${D[i][1]}</small>${q[3] ? '<i></i>' : ''}</button>`).join('')}</div>${sira}</div>`;
    m.style.display = 'flex';
  };
  /* alt satır + üst bar tazeleme (js/25 yenile çağırır) */
  window.kolAltSatir = () => { const n = kolGunlukSatir().some(q => q.nokta); return `<button type="button" data-noemoji="1" onclick="gunlukMenu()">${svgIk('scroll', 20)}<span>${t('Günlük', 'Journal')}</span>${n ? '<i></i>' : ''}</button><button type="button" id="kolOyna" data-noemoji="1" onclick="oynaBasla()">${window.bolumDugmeIc ? bolumDugmeIc() : ''}</button>`; };
  const ust = () => {
    const s = G('kolSeri'), k = G('v11SeriChip'); if (s && k && s.dataset.h !== k.innerHTML) { s.dataset.h = k.innerHTML; s.innerHTML = k.innerHTML; }
  };
  window.kolUstTazele = ust; menuSonra('koloni-ust', ust); setInterval(() => { if (acikMi()) ust(); }, 1000);

  const st = document.createElement('style'); st.id = 'kolAnaStil';
  st.textContent = `#kolEkran{z-index:43!important;bottom:72px!important}
.kozmos-kasa:has(#kolSin) #altNav{visibility:hidden}#kolEkran:has(#kolSin){bottom:0!important}
#kolBar button{height:58px!important;flex:0 0 76px!important;overflow:visible!important}#kolBar #kolOyna{flex:1 1 0!important;flex-direction:row!important;gap:8px;border:2px solid #ffe08a;background:linear-gradient(180deg,#6ff08f,#1fa34a);color:#06230f;font:800 17px Unbounded,Figtree,sans-serif}
#kolBar #kolOyna:active{filter:brightness(.88)}
#kolBant{bottom:80px!important}
/* kolonideyken "Ana sayfa" seçili görünmez: dokununca oraya götürür */
.kozmos-kasa:has(#kolEkran[style*="flex"]) #altNav #nav_ana.on{color:#C3C6F5!important;background:transparent!important}.kozmos-kasa:has(#kolEkran[style*="flex"]) #altNav #nav_ana.on::before{display:none}
body:has(#kolEkran[style*="flex"]):not(:has(#evIc[style*="flex"],#rkIc[style*="flex"],#seraIc[style*="flex"])) #toastKutusu{bottom:154px!important}
#kolSeri{position:relative}#kolSeri .ic{width:16px;height:16px}
#gnlKart{width:100%;max-width:340px;margin:0;padding:14px 14px 16px;border:1px solid rgba(148,163,220,.28)!important;border-radius:22px;background:linear-gradient(180deg,#171a3d,#0c0e26)!important;box-shadow:0 18px 50px rgba(0,0,0,.55)!important}
.gnlUst{display:flex;align-items:center;justify-content:space-between;margin:0 0 12px 4px}.gnlUst b{font:800 19px Unbounded,Figtree,sans-serif;color:#f1f3ff}.gnlX{width:44px;height:44px;display:grid;place-items:center;border:0;border-radius:14px;background:rgba(255,255,255,.07);color:#c9cdf2}
.gnlIzg{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.gnlB{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:3px;min-height:124px;padding:12px;text-align:left;border:1px solid rgba(255,255,255,.09);border-radius:18px;background:linear-gradient(160deg,rgba(255,255,255,.085),rgba(255,255,255,.025));color:#f1f3ff}.gnlB b{margin-top:auto;font:800 15px Figtree,sans-serif}.gnlB small{font:500 12px/1.25 Figtree,sans-serif;color:#aab0dc}
.gnlIk{width:44px;height:44px;display:grid;place-items:center;border-radius:14px;color:var(--r);background:color-mix(in srgb,var(--r) 15%,transparent);border:1px solid color-mix(in srgb,var(--r) 38%,transparent)}.gnlIk .ic{color:var(--r)!important}
.gnlB:active,.gnlX:active{transform:scale(.96);filter:brightness(1.35)}.gnlB i{position:absolute;right:14px;top:14px;width:10px;height:10px;border-radius:50%;background:#f87171}
.gnlSira{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:12px;font:500 13px Figtree,sans-serif;color:#aab0dc}
@media (max-width:350px){#kolBar #kolOyna{font-size:14px}#kolBar button{flex-basis:64px!important}}`;
  document.head.appendChild(st);
})();
