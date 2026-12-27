/* ColoniX — Kalkana yönlendirme (kullanıcı kararı).
   A) İLK METEORDAN ÖNCE: bölüm 3 biter bitmez (ya da meteorlu bölüme ilk girişte) tam ekran "Meteor geliyor" uyarısı; geçme düğmesi yok. Tek düğme elinden tutar:
      element dolabı → yalnız "Üret" parlar → yalnız "Bölüm N oyna" parlar. Kalkan üretilince (v3.kyOgr) bir daha çıkmaz. Ev yoksa önce ev kurdurur; elementi ya da altını yetmeyen oyuncu durdurulmaz (kalkansıza meteor zaten gelmez).
   B) KAYBEDİNCE: meteorlu bölümde yanan ve elinde kalkanı kalmayan oyuncunun kartında en üstte tek yol çıkar:
     C ve K dolapta varsa "Kalkan üret" → element dolabı → aynı satırda "Bölüm N oyna" • eksikse "Reklam izle, kalkan al" → ödül sahnesi → "Kalkanla oyna".
   Reklamla kalkan yalnız burada verilir. Düelloda çıkmaz. Test: tests/kalkan_yol.js */
(function () {
  'use strict';
  const G = id => document.getElementById(id), t = (tr, en) => window.dilAl && dilAl() === 'en' ? en : tr, d = () => oyunDurumu, TR = ZORLUK.malzeme.kalkan.el, REC = TR.slice().sort().join('+');
  let geldi = 0, son = 0; // geldi: bu kartta reklamla kalkan alındı
  const meteorlu = () => !window.__duel && kademeAcik('meteor', d().bolumNo) && !!window.kalkanBilir && kalkanBilir();
  const dolap = () => { try { return __evIc.E().dolap || {}; } catch (e) { return {}; } };
  const evVar = () => { try { const K = __kolIc; return !!(v3.hk && v3.hk.giris) && K.GZ(K.S().cur).plots.some(q => q && q.t === 'ev' && q.born); } catch (e) { return false; } };
  const uretilir = () => evVar() && TR.every(s => (dolap()[s] || 0) >= 1);
  function ciz() {
    const k = G('karaDelikDugmeleri'); if (!k) return; let e = G('kyKutu'); const bas = k.querySelector('button[onclick="oyunuHemenBaslat()"]'), goster = d().aktifEkran === 'blackhole' && meteorlu() && (geldi || MLZ.stok('kalkan') <= 0);
    if (bas) bas.style.display = goster && geldi ? 'none' : ''; if (!goster) { if (e) e.remove(); return; }
    if (!e) { e = document.createElement('div'); e.id = 'kyKutu'; e.dataset.noemoji = '1'; k.parentElement.insertBefore(e, G('kzYenik') || k); }
    const u = !geldi && uretilir(), v = dolap();
    e.innerHTML = `<div class="kyUst"><span class="kyIk">${ik('shield', 26)}</span><div><b>${geldi ? t('Kalkanın hazır', 'Your shield is ready') : t('Kalkanın kalmadı', 'No shield left')}</b><small>${geldi ? t('Meteoru durdurur.', 'It stops the meteor.') : u ? t('Kolonide üret, meteoru durdur.', 'Make one in the colony, stop the meteor.') : t('Elementin eksik.', 'You are short on elements.')}</small></div>${geldi ? '' : `<span class="kyEl">${TR.map(s => `<i style="${blokStil(s)}" data-yok="${v[s] > 0 ? 0 : 1}"></i>`).join('')}</span>`}</div><button type="button" class="btn-pri" id="kyDg">${geldi ? t('Kalkanla oyna', 'Play with the shield') : u ? t('Kalkan üret', 'Make a shield') : t('Reklam izle, kalkan al', 'Watch an ad, get a shield')}</button>`;
    G('kyDg').onclick = geldi ? () => bir(oyunuHemenBaslat) : u ? () => bir(uretGit) : () => bir(reklam);
  }
  const bir = f => { if (Date.now() - son < 600 || d().aktifEkran !== 'blackhole' || DURUM.var('reklam')) return; son = Date.now(); try { muzikMotoru.kilidiAcVeCal(); muzikMotoru.efektCal('kaydir'); } catch (e) { hataKaydi(e, 'ky-ses'); } f(); };
  function uretGit() { window.__kalkanDon = 1; showScreen('splash'); bilDolabaGit(REC); elTut(); }
  function reklam() {
    reklamGoster(t('KALKAN AL', 'GET A SHIELD'), () => {
      v3.ek.kalkan = MLZ.stok('kalkan') + 1; v3Yaz(); geldi = 1; ciz();
      odulSahne({ bas: t('Reklam ödülü', 'Ad reward'), liste: [{ tur: 'kalkan', n: 1 }] });
    }, 5);
  }
  kayipSonra('kalkan-yolu', () => { geldi = 0; ciz(); });
  baslatKanca('kalkan-yolu', _b => function () { window.__kalkanDon = 0; return _b.apply(this, arguments); });
  /* ================= A) ilk meteordan önce adım adım ================= */
  const siradaki = () => d().bolumNo + (d().aktifEkran === 'life' || v3.bitti === d().bolumNo ? 1 : 0);
  const evKurulur = () => { try { const K = __kolIc, g = K.GZ(K.S().cur).plots; return !g.some(q => q && q.t === 'ev') && d().altin >= K.ucretKur('ev', 0); } catch (e) { return false; } };
  /* 'dolap' | 'ev' | '' */
  const gerek = b => window.__kademeHepsi || window.__duel || v3.kyOgr || !kademeAcik('meteor', b) || MLZ.stok('kalkan') > 0 ? '' : uretilir() ? 'dolap' : !evVar() && evKurulur() ? 'ev' : '';
  const RESIM = `<svg viewBox="0 0 320 250" aria-hidden="true"><defs><linearGradient id="kmA" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a1a" stop-opacity="0"/><stop offset=".6" stop-color="#ff9a2e" stop-opacity=".75"/><stop offset="1" stop-color="#fff0b0"/></linearGradient><radialGradient id="kmB" cx=".38" cy=".7" r=".8"><stop offset="0" stop-color="#ffd58a"/><stop offset=".35" stop-color="#a4532a"/><stop offset="1" stop-color="#2a1420"/></radialGradient><radialGradient id="kmC" cx=".5" cy="1" r="1"><stop offset=".55" stop-color="#5eead4" stop-opacity=".04"/><stop offset=".93" stop-color="#5eead4" stop-opacity=".38"/><stop offset="1" stop-color="#d9fffa" stop-opacity=".9"/></radialGradient><radialGradient id="kmD"><stop offset="0" stop-color="#ffb04a" stop-opacity=".75"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient></defs>
<g fill="#fff"><circle cx="24" cy="36" r="1.3"/><circle cx="70" cy="18" r="1"/><circle cx="118" cy="52" r="1.2"/><circle cx="46" cy="92" r="1"/><circle cx="286" cy="112" r="1.2"/><circle cx="300" cy="64" r="1"/><circle cx="168" cy="16" r="1"/></g>
<g class="kmTas"><path d="M318 -6L176 84L206 124Z" fill="url(#kmA)"/><path d="M296 22L184 92L200 114Z" fill="#fff3c4" opacity=".55"/><circle cx="184" cy="108" r="52" fill="url(#kmD)"/><path d="M160 92L176 80L200 84L212 102L206 124L186 134L164 126L154 110Z" fill="url(#kmB)" stroke="#ffb35c" stroke-width="2"/><path d="M176 80L182 100L160 92M182 100L212 102M182 100L186 134M182 100L154 110" stroke="#ffcf8a" stroke-opacity=".45" stroke-width="1.5" fill="none"/></g>
<path d="M0 226L40 214L84 222L132 212L190 220L250 210L320 222V250H0Z" fill="#6d3326"/><path d="M0 236L70 228L160 234L240 226L320 236V250H0Z" fill="#451c1c"/>
<g stroke="#0c0a26" stroke-width="2"><rect x="100" y="196" width="22" height="22" rx="4" fill="#e2364b"/><rect x="122" y="196" width="22" height="22" rx="4" fill="#24b14a"/><rect x="144" y="196" width="22" height="22" rx="4" fill="#3b82f6"/><rect x="166" y="196" width="22" height="22" rx="4" fill="#e2364b"/><rect x="188" y="196" width="22" height="22" rx="4" fill="#a855f7"/><rect x="122" y="174" width="22" height="22" rx="4" fill="#f59e0b"/><rect x="144" y="174" width="22" height="22" rx="4" fill="#24b14a"/><rect x="166" y="174" width="22" height="22" rx="4" fill="#3b82f6"/></g><path class="kmKub" d="M72 220A83 83 0 0 1 238 220Z" fill="url(#kmC)" stroke="#a7fff0" stroke-width="2.5"/></svg>`;
  function uyar(ne) {
    if (G('kmUyari')) return; const e = document.createElement('div'), b = siradaki(), sonra = d().aktifEkran === 'life'; e.id = 'kmUyari'; e.dataset.noemoji = '1'; e.dataset.ne = ne; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true');
    e.innerHTML = `<div class="kmBas">${t('METEOR GELİYOR!', 'METEOR INCOMING!')}</div>${RESIM}<p>${sonra ? t('Sonraki bölümde meteor var.', 'There is a meteor in the next level.') : t('Bu bölümde meteor var.', 'There is a meteor in this level.')}<br><b>${ne === 'ev' ? t('Önce evini kur, sonra kalkan üret.', 'Build your house, then make a shield.') : t('Önce kalkan üret, onu durdur.', 'Make a shield first and stop it.')}</b></p><div class="kmEl">${TR.map(s => `<i style="${blokStil(s)}"></i>`).join('<em>+</em>')}<em>=</em><span>${ik('shield', 34)}</span></div><button type="button" class="btn-pri" id="kmDg">${ne === 'ev' ? t('Evini kur', 'Build your house') : t('Kalkan üret', 'Make a shield')}</button>`;
    document.body.appendChild(e); try { muzikMotoru.efektCal('meteor'); muzikMotoru.titret([60, 40, 60, 40, 120]); } catch (x) { hataKaydi(x, 'km-ses'); }
    G('kmDg').onclick = () => { if (Date.now() - son < 600) return; son = Date.now(); e.remove(); try { muzikMotoru.efektCal('kaydir'); } catch (x) { hataKaydi(x, 'km-ses2'); } if (ne === 'ev') { showScreen('splash'); if (v3.hk && v3.hk.giris) yapiKurGit('ev'); else kolonAc(); } else uretGit(); };
  }
  /* bölüm sonu: altın kartı ve öteki pencereler kapanınca */
  setInterval(() => { if (d().aktifEkran !== 'life' || G('kmUyari')) return; const k = G('kzKart'), g = gerek(d().bolumNo + 1); if (!g || (k && !k.classList.contains('kapali')) || G('avSec') || G('adEkran') || G('kilitKutla') || odulAcik()) return; uyar(g); }, 250);
  /* meteorlu bölüme başka yoldan giriş (ana sayfa, harita) */
  baslatKanca('kalkan-ogret', _b => function () { const g = !(window.__ogr && window.__ogr.on) && !(window.devamKaydiVar && devamKaydiVar()) && gerek(d().bolumNo); if (g) return uyar(g); return _b.apply(this, arguments); });

  /* el tutma: yalnız sıradaki düğme parlar, çevresi karanlık ve kapalı */
  let el = null;
  function elTut() {
    if (el) clearInterval(el.iv); birak(); const o = document.createElement('div'); o.id = 'kmEl'; o.dataset.noemoji = '1'; o.innerHTML = '<u></u><u></u><u></u><u></u><i></i><div></div>'; document.body.appendChild(o);
    const T0 = Date.now(), kr = o.querySelectorAll('u'), hl = o.querySelector('i'), y = o.querySelector('div'); let gor = 0, sonG = Date.now(), y0 = -1;
    const yer = (q, l, a, w, h) => { q.style.cssText = `left:${l}px;top:${a}px;width:${Math.max(0, w)}px;height:${Math.max(0, h)}px`; };
    el = { o, iv: setInterval(() => {
      if (d().aktifEkran === 'game' || Date.now() - T0 > 180000) return birak();
      const oyna = G('kalkanOyna'), b = oyna || document.querySelector('.rcSat[data-k="C+K"] .evB:not(.rcSoluk)'), ust = odulAcik() || G('adEkran') || G('avSec'); if (!b || !b.offsetWidth || ust) { o.className = ust || gor ? 'yok' : 'yol'; if (!gor && !ust) y.textContent = t('Element dolabına gidiyoruz…', 'Going to the element locker…'); if (gor && !ust && Date.now() - sonG > 2500 || !gor && Date.now() - T0 > 15000) birak(); return; } // panel kapandı ya da açılmadı: oyuncu serbest
      if (!gor) { gor = 1; } sonG = Date.now(); const ad = b.closest('.rcAdet'), hd = ad || b, sat = oyna && b.closest('.rcSat'); let r = hd.getBoundingClientRect(); if (r.bottom > innerHeight - 70 || r.top < 60) { hd.scrollIntoView({ block: 'center' }); r = hd.getBoundingClientRect(); } o.className = Math.abs(r.top - y0) > 2 ? 'bek' : 'ac'; y0 = r.top; // panel kayarken bekle
      const p = 7, kutu = q => [q.left - p, q.top - p, q.width + p * 2, q.height + p * 2], [l, a, w, h] = kutu(sat ? sat.getBoundingClientRect() : r); /* kalkan hazırken bütün satır açık: daha çok kalkan da üretilebilir */ yer(kr[0], 0, 0, innerWidth, a); yer(kr[1], 0, a + h, innerWidth, innerHeight - a - h); yer(kr[2], 0, a, l, h); yer(kr[3], l + w, a, innerWidth - l - w, h); yer(hl, ...kutu(r));
      const yz = oyna ? t('Kalkanın hazır. Şimdi bölüme dön!', 'Your shield is ready. Back to the level!') : ad ? t('Kaç tane? Seç, Üret’e dokun', 'How many? Pick, then tap Make') : t('Üret’e dokun', 'Tap Make'); if (y.textContent !== yz) y.textContent = yz; y.style.top = Math.max(8, a - (sat ? 72 : 122)) + 'px';
    }, 100) };
  }
  function birak() { if (!el) return; clearInterval(el.iv); el.o.remove(); el = null; }
  window.__kyTest = { gerek, elAcik: () => !!el };
  const st = document.createElement('style'); st.textContent = `#kyKutu{margin:0 0 12px;padding:12px;border-radius:16px;background:linear-gradient(180deg,rgba(45,212,191,.22),rgba(14,60,90,.35));border:2px solid #5eead4;text-align:left}
#kyKutu .kyUst{display:flex;align-items:center;gap:10px;margin-bottom:10px}#kyKutu .kyUst>div{flex:1;min-width:0}#kyKutu .kyIk{flex:none;color:#5eead4;line-height:0}
#kyKutu b{display:block;font:800 15px/1.2 'Unbounded',sans-serif;color:#fff}#kyKutu small{display:block;margin-top:3px;font:600 13px/1.25 'Figtree',sans-serif;color:#d7fff7}
#kyKutu .kyEl{flex:none;display:flex;gap:5px}#kyKutu .kyEl i{width:30px;height:30px;border-radius:7px}#kyKutu .kyEl i[data-yok="1"]{opacity:.35;filter:grayscale(.6)}
#kyKutu #kyDg{width:100%;min-height:50px;padding:0 8px!important;font-size:17px!important;line-height:1.2!important;white-space:nowrap}
@media (max-height:700px){#kyKutu{padding:9px;margin-bottom:8px}#kyKutu .kyUst{margin-bottom:7px}#kyKutu #kyDg{min-height:44px;font-size:16px!important}#kyKutu~#kzYenik{gap:4px!important;margin-bottom:8px!important}#kyKutu~#karaDelikDugmeleri{gap:6px}}
#kmUyari{position:fixed;inset:0;z-index:9500;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px 22px;text-align:center;background:radial-gradient(circle at 60% 30%,#5a2420,#1c0f33 55%,#070512);animation:kmAc .3s both}
#kmUyari .kmBas{font:800 27px/1.15 'Unbounded',sans-serif;color:#ffd45e;text-shadow:0 0 22px rgba(255,120,40,.8);animation:kmNabiz 1s ease-in-out infinite}
#kmUyari svg[viewBox="0 0 320 250"]{width:min(330px,86vw);height:auto;max-height:36vh}#kmUyari p{margin:0;font:600 17px/1.45 'Figtree',sans-serif;color:#f4e9ff}#kmUyari p b{font-size:19px;color:#fff}
#kmUyari .kmEl{display:flex;align-items:center;gap:10px}#kmUyari .kmEl i{width:46px;height:46px;border-radius:10px}#kmUyari .kmEl em{font:800 22px 'Unbounded',sans-serif;color:#fff}#kmUyari .kmEl span{display:flex;align-items:center;justify-content:center;width:50px;height:50px;border-radius:12px;background:#0f766e;border:2px solid #99f6e4;color:#fff}
#kmUyari #kmDg{width:min(330px,86vw);min-height:62px;margin-top:6px}.kmTas{animation:kmTas 1.5s ease-in-out infinite}.kmKub{animation:kmNabiz 1.4s ease-in-out infinite}
@keyframes kmAc{from{opacity:0}}@keyframes kmNabiz{50%{opacity:.62}}@keyframes kmTas{50%{transform:translate(-9px,7px)}}
#kmEl{position:fixed;inset:0;z-index:9400;pointer-events:none}#kmEl.yok{display:none}body:has(#kmUyari,#kmEl:not(.yok)) :is(#toastKutusu,#pinBild,#kzBar,#ipucuSerit){visibility:hidden!important}#kmEl u{position:fixed;background:rgba(5,3,18,.72);pointer-events:auto}#kmEl.yol u,#kmEl.yol i,#kmEl.bek i,#kmEl.bek div{display:none}#kmEl.bek{pointer-events:auto}
#kmEl i{position:fixed;border-radius:8px;border:3px solid #ffd45e;box-shadow:0 0 0 4px rgba(255,212,94,.35),0 0 26px rgba(255,200,80,.9);animation:kmHal .8s ease-in-out infinite}@keyframes kmHal{50%{box-shadow:0 0 0 11px rgba(255,212,94,.12),0 0 34px rgba(255,200,80,1)}}
#kmEl div{position:fixed;left:50%;transform:translateX(-50%);top:70px;width:max-content;max-width:88vw;padding:12px 18px;border-radius:14px;background:#fff6dc;color:#2a1604;font:800 17px/1.25 'Figtree',sans-serif;text-align:center;box-shadow:0 6px 20px rgba(0,0,0,.5)}
@media (max-height:700px){#kmUyari{gap:9px}#kmUyari svg[viewBox="0 0 320 250"]{max-height:30vh}}@media (prefers-reduced-motion:reduce){#kmUyari *,#kmEl i{animation:none!important}}`; document.head.appendChild(st);
})();
