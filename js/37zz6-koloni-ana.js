/* ColoniX — ANA SAYFA ↔ KOLONİ geçişi (kullanıcı kararı: ana sayfa oyunun giriş kapısıdır, silinmez).
   • Oyun hep ana sayfadan (js/18) açılır; bölümden "Ana menü", düello ve paneller de oraya döner. Koloniye ana sayfadaki Koloni kartından ya da bölüm sonu kartından girilir.
   • Alt menü (js/17) kolonide de durur: "Ana sayfa" koloniden çıkarır. Koloniden açılan panelde/kurallarda "Geri" koloniye döner.
   • Kolonide alt satır: Günlük (Sefer, Hatıralar, Kayıt, Kurallar) | Oyna | Düello: koloniden madene doğrudan inilir.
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
    const m = G('kolModal'); if (!m) return; const k = G('kilitSatir'), sira = k ? `<div class="sub" style="display:flex;align-items:center;justify-content:center;gap:6px;margin-top:12px">${k.innerHTML}</div>` : ''; // sıradaki açılacak özellik (js/37m)
    m.innerHTML = `<div class="card" id="gnlKart" style="width:100%;max-width:340px;margin:0;padding:16px"><div class="h2" style="margin:0 0 12px;text-align:center">${t('Günlük', 'Journal')}</div><div style="display:flex;flex-direction:column;gap:8px">${kolGunlukSatir().map(q => `<button type="button" class="btn-sec gnlB" onclick="${q.fn}">${svgIk(q.ik, 20)}<span>${q.ad}</span>${q.nokta ? '<i></i>' : ''}</button>`).join('')}<button type="button" class="btn-sec gnlB" onclick="kolModalKapat();showScreen('rules')">${window.ik('info', 20)}<span>${t('Kurallar', 'Rules')}</span></button></div>${sira}<button type="button" class="btn-sec" style="width:100%;margin-top:14px;border-color:var(--line);color:var(--mute)" onclick="kolModalKapat()">${t('Kapat', 'Close')}</button></div>`;
    m.style.display = 'flex';
  };
  /* alt satır + üst bar tazeleme (js/25 yenile çağırır) */
  window.kolAltSatir = () => { const n = kolGunlukSatir().some(q => q.nokta), i = window.ik; return `<button type="button" data-noemoji="1" onclick="gunlukMenu()">${svgIk('scroll', 20)}<span>${t('Günlük', 'Journal')}</span>${n ? '<i></i>' : ''}</button><button type="button" id="kolOyna" data-noemoji="1" onclick="oynaBasla()">${i('play', 22)}<span>${t(`Bölüm ${oyunDurumu.bolumNo} Oyna`, `Play Level ${oyunDurumu.bolumNo}`)}</span></button><button type="button" id="kolDuel" data-noemoji="1" onclick="duelAc()">${i('bolt', 20)}<span>${t('Düello', 'Duel')}</span></button>`; };
  const ust = () => {
    const s = G('kolSeri'), k = G('v11SeriChip'); if (s && k && s.dataset.h !== k.innerHTML) { s.dataset.h = k.innerHTML; s.innerHTML = k.innerHTML; }
  };
  window.kolUstTazele = ust; menuSonra('koloni-ust', ust); setInterval(() => { if (acikMi()) ust(); }, 1000);

  const st = document.createElement('style'); st.id = 'kolAnaStil';
  st.textContent = `#kolEkran{z-index:43!important;bottom:72px!important}
.kozmos-kasa:has(#kolSin) #altNav{visibility:hidden}#kolEkran:has(#kolSin){bottom:0!important}
#kolBar button{height:58px!important;flex:0 0 76px!important;overflow:visible!important}#kolBar #kolOyna{flex:1 1 0!important;flex-direction:row!important;gap:8px;border:2px solid #ffe08a;background:linear-gradient(180deg,#6ff08f,#1fa34a);color:#06230f;font:800 17px Unbounded,Figtree,sans-serif}
#kolBar #kolDuel{border:2px solid var(--sun);color:var(--sun)}#kolBar #kolOyna:active{filter:brightness(.88)}
#kolBant{bottom:80px!important}
/* kolonideyken "Ana sayfa" seçili görünmez: dokununca oraya götürür */
.kozmos-kasa:has(#kolEkran[style*="flex"]) #altNav #nav_ana.on{color:#C3C6F5!important;background:transparent!important}.kozmos-kasa:has(#kolEkran[style*="flex"]) #altNav #nav_ana.on::before{display:none}
body:has(#kolEkran[style*="flex"]):not(:has(#evIc[style*="flex"],#rkIc[style*="flex"],#seraIc[style*="flex"])) #toastKutusu{bottom:154px!important}
#kolSeri{position:relative}#kolSeri .ic{width:16px;height:16px}
.gnlB{width:100%;height:50px!important;position:relative;justify-content:flex-start!important;gap:12px;font-size:15px!important;color:var(--star)!important;border-color:var(--line)!important}.gnlB i{position:absolute;right:14px;width:9px;height:9px;border-radius:50%;background:#f87171}
@media (max-width:350px){#kolBar #kolOyna{font-size:14px}#kolBar button{flex-basis:64px!important}}`;
  document.head.appendChild(st);
})();
