/* ColoniX — KOLONİ = ANA SAYFA (kullanıcı kararı). Üç yer (ana sayfa, koloni, maden) ikiye indi: koloni ve maden.
   • Koloni açıldıktan sonra (ZORLUK.kilit.koloni) 'splash' ekranına her dönüşte koloni ana ekran olarak gelir; eski ana sayfa (js/18) yalnız ilk "Oyuna Başla" için görünür.
   • Alt menü (js/17) kolonide de durur. Panel açılınca koloni yalnız saklanır (kolonGoster), "Ana sayfa" onu aynı yerden geri getirir: karşılama tekrarlanmaz.
   • Üst bar: profil, ayarlar, altın, seri. Alt satır: Günlük (Sefer, Hatıralar, Kayıt, Kurallar) | Oyna | Düello.
   Test: tests/koloni_ana.js, tests/koloni_cubuk.js */
(function () {
  'use strict';
  const G = id => document.getElementById(id), t = (a, b) => (window.dilAl && dilAl() === 'en' ? b : a);
  const gor = id => { const e = G(id); return !!e && getComputedStyle(e).display !== 'none'; };
  const acikMi = () => gor('kolEkran'), secili = () => !!(v3.kol3 && v3.kol3.avatar >= 0);
  /* koloni ana sayfa olabilir mi? (1. bölüm bitti, karakter seçildi, düello/tanıtım yok) */
  const uygun = () => (v3.zirve || 0) >= ZORLUK.kilit.koloni && secili() && !window.__duel && !gor('ekranIntro');
  window.evGit = () => { if (uygun() && oyunDurumu.aktifEkran === 'splash' && !acikMi()) kolonAc(); };

  /* ekran geçişi: ana sayfaya dönüş koloniyi açar, başka ekrana geçiş kapatır */
  ekranKanca('koloni-ana', _s => function (h) {
    if (h !== 'splash' && acikMi()) { try { kolonKapat(); } catch (e) { hataKaydi(e, 'koloni-ana-kapat'); } }
    const r = _s.apply(this, arguments); if (h === 'splash') { try { evGit(); } catch (e) { hataKaydi(e, 'koloni-ana'); } } return r;
  });
  /* bölüm sonundan koloniye: önce biten bölüm kapanır, sonra koloni ana sayfa olarak açılır. Adı olmayan oyuncuya karakterden hemen sonra sorulur */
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
    if (!uygun() || oyunDurumu.aktifEkran !== 'splash') return;
    if (acikMi()) { kolModalKapat(); kolCekmeceKapat(); } else if (window.__kolGizli) kolonGoster(true); else kolonAc();
  });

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
    const p = G('kolPaket'), z = G('v11Sure'); if (p) { p.style.display = z ? 'flex' : 'none'; if (z) G('kolPakSn').textContent = z.textContent; }
  };
  window.kolUstTazele = ust; menuSonra('koloni-ust', ust); setInterval(() => { if (acikMi()) ust(); }, 1000);

  const st = document.createElement('style'); st.id = 'kolAnaStil';
  st.textContent = `#kolEkran{z-index:43!important;bottom:72px!important}
.kozmos-kasa:has(#kolSin) #altNav{visibility:hidden}#kolEkran:has(#kolSin){bottom:0!important}
#kolBar button{height:58px!important;flex:0 0 76px!important;overflow:visible!important}#kolBar #kolOyna{flex:1 1 0!important;flex-direction:row!important;gap:8px;border:2px solid #ffe08a;background:linear-gradient(180deg,#6ff08f,#1fa34a);color:#06230f;font:800 17px Unbounded,Figtree,sans-serif}
#kolBar #kolDuel{border:2px solid var(--sun);color:var(--sun)}#kolBar #kolOyna:active{filter:brightness(.88)}
#kolBant{bottom:80px!important}
body:has(#kolEkran[style*="flex"]):not(:has(#evIc,#rkIc,#seraIc)) #toastKutusu{bottom:154px!important}
#kolSeri{position:relative}#kolSeri .ic{width:16px;height:16px}
#kolPaket{position:absolute;right:10px;top:calc(env(safe-area-inset-top,0px) + 124px);z-index:10;height:34px;align-items:center;gap:6px;padding:0 12px;border-radius:17px;border:1px solid var(--sun);background:rgba(10,12,32,.85);color:var(--sun);font:700 12px Figtree,system-ui;cursor:pointer}#kolPaket::before{content:'';position:absolute;inset:-6px}
.gnlB{width:100%;height:50px!important;position:relative;justify-content:flex-start!important;gap:12px;font-size:15px!important;color:var(--star)!important;border-color:var(--line)!important}.gnlB i{position:absolute;right:14px;width:9px;height:9px;border-radius:50%;background:#f87171}
@media (max-width:350px){#kolBar #kolOyna{font-size:14px}#kolBar button{flex-basis:64px!important}}`;
  document.head.appendChild(st);
  if (oyunDurumu.aktifEkran === 'splash') evGit();
})();
