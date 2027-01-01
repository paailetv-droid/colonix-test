/* ColoniX — Enerji ve tokluk (kullanıcı kararı): arazide üst barda her zaman görünür; 20'nin altına inince ekran kızarır (js/25b acAlarm) ve düğmeli uyarı çıkar.
   Düğme oyuncuyu adım adım götürür: eve girer, doğru eşyaya yürür, basılacak düğme parlar. Hiçbir şeyi kapatmaz, × ile geçilir.
   Yol her seferinde değişir (art arda aynısı gelmez), yalnız O AN yapılabilenlerden seçilir:
     enerji: içecek (gerekirse dolapta üret) | duş (gerekirse su üret) | uyku
     tokluk: mutfakta "Yemek yap" (gerisini kahraman yapar) | yemek yoksa ve sera varsa: topla, ek ya da tohum yap | hiçbiri yoksa maden
   MALZEME HATIRLATMASI (kullanıcı kararı): arazide, sıradaki bölüm için elde kalmayan maden malzemesini aynı kartla hatırlatır, dolaba götürür, bitince "Bölüm N oyna" çıkar.
     Önce kalkan (meteorlu bölüm); kalkan varsa açılmış öteki malzemelerden elementi hazır biri. Bölüm başına en çok bir kalkan + bir başka hatırlatma; × ile o bölüm susar (v3.mh). Açlık/yorgunluk uyarısı önce gelir.
   Test: tests/can_rehber.js */
(function () {
  'use strict';
  const G = id => document.getElementById(id), t = (tr, en) => window.dilAl && dilAl() === 'en' ? en : tr, I = () => __evIc, E = () => I().E(), ES = ZORLUK.ciftlik.yuru.esik;
  const gor = e => !!e && !!e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden', el = s => E().dolap[s] || 0, deger = k => MLZ.BILGI[k] ? MLZ.stok(k) * 100 : (k === 'en' ? E().enerji : E().tokluk) || 0;
  const plots = () => { const K = __kolIc; return K.GZ(K.S().cur).plots; }, evNo = () => plots().findIndex(q => q && q.t === 'ev' && q.born);
  const gazVar = n => I().gaz().depo >= n, gun = () => Math.floor(Date.now() / 864e5);
  const recete = k => `.rcSat[data-k="${k}"] .evB:not(.rcSoluk)`, kapB = s => `#evSheet button[onclick^="${s}"]:not([disabled])`;
  /* Her yol: ad (uyarı), dg (düğme), adim() → sıradaki adım {yer, q: parlayan düğme, y: yazı} | {f: doğrudan git} | null (bu yol şu an yok). q yoksa eşyaya varınca iş kendiliğinden başlar (yatak, duş). */
  const YOL = {
    icecek: { tur: 'en', ad: () => t('Enerji içeceği iç.', 'Have an energy drink.'), dg: () => t('İçeceğe git', 'Go to the drink'), adim: () => (E().icS | 0) > 0 ? { yer: 'minibar', q: kapB('evIcecekIc'), y: t('Enerji içeceğini iç.', 'Drink the energy drink.') } : el('K') > 0 && el('P') > 0 && E().icecek !== gun() ? { yer: 'dolap', q: recete('K+P'), y: t('Önce içeceği üret.', 'Make the drink first.') } : null },
    dus: { tur: 'en', ad: () => t('Duş al, tazelen.', 'Take a shower and freshen up.'), dg: () => t('Duşa git', 'Go to the shower'), adim: () => {
      const i = I(), e = E(); if (!i.dusGor() || e.enerji + i.dusKazanc() < ES || !(i.panelVar() || gazVar(i.DUS_GAZ)) || (!i.dusKur() && oyunDurumu.altin < i.DUS_FIYAT)) return null;
      if ((e.su | 0) < i.DUS_SU) return el('H') > 0 && el('O') > 0 ? { yer: 'dolap', q: recete('H+O'), y: t('Önce su üret.', 'Make water first.') } : null;
      return i.dusKur() ? { yer: 'dus', y: t('Duşa gidiyor.', 'Heading to the shower.') } : { yer: 'dus', q: kapB('evDusKur'), y: t('Önce duşu kur.', 'Build the shower first.') }; } },
    uyku: { tur: 'en', ad: () => t('Yatağında uyu.', 'Sleep in your bed.'), dg: () => t('Yatağa git', 'Go to bed'), adim: () => E().enerji < I().C.uykuEsik ? { yer: 'yatak', y: t('Yatağa gidiyor.', 'Heading to bed.') } : null },
    yemek: { tur: 'tk', ad: () => t('Mutfakta yemek yap.', 'Cook a meal in the kitchen.'), dg: () => t('Mutfağa git', 'Go to the kitchen'), adim: () => I().ogun() ? { yer: 'mutfak', q: '#evYap', y: t('Yemek yap’a dokun.', 'Tap Cook a meal.') } : null },
    ekim: { tur: 'tk', ad: () => (evSebYol() || {}).m, dg: () => (evSebYol() || {}).b, adim: () => { const q = evSebYol(); return q && q.m ? { f: () => evEkim(/lab/.test(q.f) ? 'lab' : 'sera') } : null; } },
    maden: { tur: 'tk', ad: () => { const q = evSebYol(); return q ? evSebBekle(q) : t('Sebze büyüyor. Bir bölüm oyna.', 'Vegetables are growing. Play a level.'); }, dg: () => t('Bölüm oyna', 'Play a level'), adim: () => ({ f: () => { if (I().icinde()) evOyna(); else oynaBasla(); } }) },
    ev: { ad: () => t('Önce evini kur.', 'Build your house first.'), dg: () => t('Evi kur', 'Build it'), adim: () => evNo() < 0 ? { f: () => yapiKurGit('ev') } : null }
  };
  /* ---- maden malzemesi ---- */
  const siraB = () => oyunDurumu.bolumNo + (v3.bitti === oyunDurumu.bolumNo ? 1 : 0), mEl = k => ZORLUK.malzeme[k].el, mVar = k => mEl(k).every(s => el(s) > 0), mh = () => { if (!v3.mh || v3.mh.b !== siraB()) v3.mh = { b: siraB(), g: {} }; return v3.mh.g; };
  const oyna = () => ({ f: () => { if (I().icinde()) evOyna(); else oynaBasla(); } }), oynaY = () => t(`Bölüm ${siraB()} oyna`, `Play level ${siraB()}`);
  MLZ.TUR.forEach(k => { YOL[k] = { tur: k, ad: () => k === 'kalkan' ? t(`Bölüm ${siraB()}: meteor var. Kalkanını oluştur.`, `Level ${siraB()} has a meteor. Make your shield.`) : MLZ.is(k), dg: () => k === 'kalkan' ? t('Kalkan üret', 'Make a shield') : t('Üret', 'Make it'),
    adim: () => MLZ.stok(k) < MLZ.ust && mVar(k) ? { yer: 'dolap', q: recete(mEl(k).slice().sort().join('+')), y: t('Üret’e dokun.', 'Tap Make.') } : null }; });
  /* element yok: dolaptaki 3'lü pakete götürür (altın yetmiyorsa reklam düğmesi parlar) */
  YOL.eksik = { tur: 'kalkan', ad: () => t(`Bölüm ${siraB()}: meteor var. Kalkan al.`, `Level ${siraB()} has a meteor. Get a shield.`), dg: () => t('Kalkan al', 'Get a shield'), adim: () => MLZ.stok('kalkan') > 0 || mVar('kalkan') ? null : G('pkAltin') ? { yer: 'dolap', q: oyunDurumu.altin >= ZORLUK.ekonomi.malzemePaket.altin ? '.rcSat[data-k="C+K"] #pkAltin' : '.rcSat[data-k="C+K"] #pkReklam', y: t('3 kalkan al.', 'Get 3 shields.') } : { yer: 'dolap', q: recete('C+K'), y: t('Üret’e dokun.', 'Tap Make.') } };
  YOL.hazir = { tur: 'hazir', ad: () => t('Madende kullan.', 'Use it in the mine.'), dg: oynaY, adim: oyna };
  function malzemeSec() {
    if ((window.__kademeHepsi && !window.__mlzHat) || evNo() < 0) return null; const b = siraB(), g = mh(), eksik = k => kademeAcik(MLZ.BILGI[k].kd, b) && MLZ.stok(k) <= 0;
    if (kademeAcik('meteor', b) && kalkanBilir() && eksik('kalkan')) return g.kalkan ? null : mVar('kalkan') ? 'kalkan' : 'eksik'; if (g.diger) return null;
    const a = MLZ.TUR.filter(k => k !== 'kalkan' && eksik(k) && mVar(k)); return a.length ? a[b % a.length] : null;
  }
  const mSus = k => { mh()[k === 'kalkan' ? 'kalkan' : 'diger'] = 1; if (k === 'hazir') mh().kalkan = 1; v3Yaz(); };
  const KADEME = { en: [['icecek', 'dus', 'uyku']], tk: [['yemek'], ['ekim'], ['maden']] }, son = {};
  /* en hızlı kademede yapılabilenler arasından rastgele; bir öncekinden farklı */
  function sec(tur) {
    if (evNo() < 0) return 'ev'; for (const l of KADEME[tur]) { let a = l.filter(y => YOL[y].adim()); if (!a.length) continue; if (a.length > 1) a = a.filter(y => y !== son[tur]); return a[Math.floor(Math.random() * a.length)]; } return null;
  }
  let uy = null, reh = null, sus = '', susT = 0, zor = ''; // uy: açık uyarı {tur, yol} • reh: süren yönlendirme • sus: × ile kapatılan • zor: üst bardan istenen
  const ORT = ['kolModal', 'rkIc', 'seraIc', 'adEkran', 'avSec', 'hkKart', 'pinSinema', 'olSinema', 'olPerde', 'kmUyari', 'kmEl', 'kzKart', 'odulSahne', 'profilEkran', 'ekranAyarlar', 'v11SeriKat', 'kolSin', 'kolTam', 'suEkran', 'tlsEkran', 'pinSor'];
  const engel = () => document.hidden || window.__duel || oyunDurumu.aktifEkran === 'game' || document.body.classList.contains('olayda') || !!document.querySelector('.olayda') || (window.odulAcik && odulAcik()) || ORT.some(i => gor(G(i)) && !G(i).classList.contains('kapali')) || (G('panelEkran') && G('panelEkran').classList.contains('katman-acik'));
  /* TEK GÖREV (kullanıcı kararı): görev kartı açıkken ekranda yalnız o görevin düğmesi kalır. Alttaki Bölüm/Günlük düğmeleri, Pin satırı, kayan yazılar ve dolabın öteki tarifleri çekilir; iş bitince ya da × ile hepsi döner. */
  function tekGorev(ac) {
    const c = document.body.classList; c.toggle('gorev', ac); c.toggle('gorevAdim', ac && !!reh); c.toggle('gorevHazir', ac && !reh && !!uy && uy.yol === 'hazir');
    const s = ac && reh && YOL[reh.y].adim(), m = s && /data-k="([^"]+)"/.exec(s.q || ''), h = m ? `.rcKart .rcSat:not([data-k="${m[1]}"]){display:none!important}` : ''; let e = G('gorevStil'); if (!e) { e = document.createElement('style'); e.id = 'gorevStil'; document.head.appendChild(e); } if (e.textContent !== h) e.textContent = h;
  }
  { const s = document.createElement('style'); s.textContent = 'body:is(.gorev,:has(#hkKart)) :is(#kolBar,#kolBant,.blCub,#pinBild,#toastKutusu,#kolSoz),.gorevAdim #evSheet .evX,.gorevHazir #evSheet{visibility:hidden!important;pointer-events:none}.gorevAdim #evSheet .rcBas{display:none}'; document.head.appendChild(s); }
  function kart(h, tus, mlz) {
    let k = G('itKart'); tekGorev(!!h); if (!h) { if (k) k.remove(); return; }
    if (!k) { k = document.createElement('div'); k.id = 'itKart'; k.dataset.noemoji = '1'; k.setAttribute('role', 'alert'); document.body.appendChild(k); }
    if (k.dataset.h !== h) { k.dataset.h = h; k.dataset.mlz = mlz ? 1 : 0; k.innerHTML = h + `<button type="button" id="itKapat" aria-label="${t('Kapat', 'Close')}">×</button>`; G('itKapat').onclick = kapatK; if (tus && G('itDg')) G('itDg').onclick = tus; }
    const kr = G('kozmosKasa').getBoundingClientRect(), u = gor(G('evIc')) ? G('evIc').querySelector('.evSaat') : G('kolHud'); k.style.top = Math.round((gor(u) ? u.getBoundingClientRect().bottom : kr.top + 60) + 7) + 'px'; k.style.left = Math.round(kr.left + 10) + 'px'; k.style.width = Math.round(kr.width - 20) + 'px';
  }
  const parla = r => { let h = G('itHal'); if (!r) { if (h) h.remove(); return; } if (!h) { h = document.createElement('i'); h.id = 'itHal'; document.body.appendChild(h); } h.style.cssText = `left:${r.l - 5}px;top:${r.t - 5}px;width:${r.r - r.l + 10}px;height:${r.b - r.t + 10}px`; };
  const tik = () => { try { muzikMotoru.efektCal('kaydir'); muzikMotoru.titret(15); } catch (e) { hataKaydi(e, 'can-ses'); } };
  function kapatK() { tik(); const k = uy ? uy.tur : reh ? reh.tur : ''; if (k && k !== 'en' && k !== 'tk') mSus(k); else { sus = durum(); susT = Date.now(); } zor = ''; uy = reh = null; kart(); parla(); }
  const durum = () => (deger('tk') < ES ? 'a' : '') + (deger('en') < ES ? 'y' : '');
  function basla() {
    if (!uy || reh) return; tik(); const y = uy.yol, s = YOL[y].adim(); if (!s) { uy = null; return; } son[uy.tur] = y; const tur = uy.tur, m = tur !== 'en' && tur !== 'tk'; if (m) mSus(tur); uy = null; zor = ''; kart();
    if (s.f) { if (!m) { sus = durum(); susT = Date.now(); } return s.f(); } // başka ekrana götürür: dönünce hemen tekrar çıkmasın
    reh = { tur, y, ilk: deger(tur), t0: Date.now(), git: '', gt: Date.now() }; if (!I().icinde()) { if (!gor(G('kolEkran'))) kolonAc(); evIcAc(evNo()); reh.gt = Date.now() + 500; } yurut();
  }
  function bitir(m) { reh = null; kart(); parla(); if (m && window.pinBildir) pinBildir(m, 'can-' + m, 1000); }
  function yurut() {
    const i = I(); if (!i.icinde()) return bitir(); if (i.mesgul()) { kart(); return parla(); } const mz = !!MLZ.BILGI[reh.tur]; // sahne sürüyor: izlet, bitince söyle
    if (deger(reh.tur) > reh.ilk + 3 && mz) { const k = reh.tur; bitir(); if (k !== 'kalkan') mh().diger = 1; uy = { tur: 'hazir', yol: 'hazir', k }; zor = 'hazir'; return; } if (deger(reh.tur) > reh.ilk + 3) return bitir(deger(reh.tur) >= ES ? t('Toparlandın, komutan.', 'You are back in shape, commander.') : '');
    const s = YOL[reh.y].adim(); if (!s) return bitir(); if (s.f) return bitir();
    kart(`<div><b>${t('Adım adım', 'Step by step')}</b><span>${s.y}</span></div>`, 0, mz); const key = s.yer + '|' + s.q;
    if (reh.git !== key) { parla(); if (i.mesgul() || Date.now() < reh.gt) return; const ayni = s.q && gor(document.querySelector(s.q)); reh.git = key; reh.gt = Date.now(); if (!ayni) git(s.yer); return; }
    if (!s.q) { if (Date.now() - reh.gt > 25000) bitir(); return; }
    const d = [...document.querySelectorAll(s.q)].filter(gor), b = d.slice(0, 1); if (!b.length) { parla(); if (Date.now() - reh.gt > 25000) bitir(); return; } reh.gt = Date.now();
    const sh = b[0].closest('#evSheet'), r = b.map(x => x.getBoundingClientRect()); if (sh && reh.kay !== key) { const c = sh.getBoundingClientRect(); reh.kay = key; if (r[0].bottom > Math.min(c.bottom, innerHeight) - 8 || r[0].top < c.top + 4) { b[0].scrollIntoView({ block: 'center' }); return; } }
    const c = sh && sh.getBoundingClientRect(); if (c && (r[0].top < c.top - 4 || r[0].bottom > c.bottom + 4)) return parla(); parla({ l: Math.min(...r.map(q => q.left)), t: Math.min(...r.map(q => q.top)), r: Math.max(...r.map(q => q.right)), b: Math.max(...r.map(q => q.bottom)) });
  }
  function tur1() {
    if (!window.__evIc || !v3.kol3) return; barlar(); const ic = I().icinde(), acik = gor(G('kolEkran')) || ic; if (!acik || engel()) { kart(); parla(); if (!acik) uy = reh = null; return; }
    if (reh) return yurut(); if (ic && I().mesgul()) { uy = null; return kart(); }
    const d = durum(); if (!d) sus = ''; else if (sus && (sus !== d && d.length > sus.length || Date.now() - susT > 3e5)) sus = '';
    const dT = d && !sus ? d[0] === 'a' ? 'tk' : 'en' : '', gr = v3.hk && v3.hk.giris;
    /* malzeme: açlık/yorgunluk uyarısı yokken; hatırlatma yalnız arazide, "hazır" kartı evde de */
    if (!dT && gr && (!zor || zor === 'hazir')) {
      const y = zor === 'hazir' && uy && uy.yol === 'hazir' ? 'hazir' : !ic ? malzemeSec() : null; if (!y) { uy = null; zor = ''; return kart(); }
      const Y = YOL[y], k = y === 'hazir' ? uy.k : Y.tur; if (!uy || uy.yol !== y) uy = { tur: Y.tur, yol: y, k };
      return kart(`<div><b>${y === 'hazir' ? t(`${MLZ.ad(k)} hazır`, `${MLZ.ad(k)} ready`) : t(`${MLZ.ad(k)} kalmadı`, `No ${MLZ.ad(k).toLowerCase()} left`)}</b><span>${Y.ad()}</span></div><button type="button" id="itDg" data-yol="${y}">${Y.dg()}</button>`, basla, 1);
    }
    if (zor === 'hazir') zor = '';
    const tur = zor || (d && !sus ? d[0] === 'a' ? 'tk' : 'en' : ''); if (!tur || !(v3.hk && v3.hk.giris)) { uy = null; return kart(); }
    if (!uy || uy.tur !== tur || !YOL[uy.yol].adim()) { const y = sec(tur); if (!y) { uy = null; zor = ''; return kart(); } uy = { tur, yol: y }; }
    const Y = YOL[uy.yol], dusuk = deger(tur) < ES; kart(`<div><b>${tur === 'tk' ? dusuk ? t('Karnın aç!', 'You are hungry!') : t('Tokluk', 'Fullness') : dusuk ? t('Enerjin bitiyor!', 'Energy is running out!') : t('Enerji', 'Energy')}</b><span>${Y.ad()}</span></div><button type="button" id="itDg" data-yol="${uy.yol}">${Y.dg()}</button>`, basla);
  }
  /* üst bar: enerji ve tokluk (arazide). Dokununca o an için öneri */
  window.canGoster = tur => { tik(); if (deger(tur) >= 90) return toastGoster(tur === 'tk' ? t('Tokluk dolu.', 'Fullness is full.') : t('Enerji dolu.', 'Energy is full.'), 'sky'); const y = sec(tur); if (!y) return toastGoster(t('Enerjin yeterli.', 'You have enough energy.'), 'sky'); zor = tur; uy = { tur, yol: y }; tur1(); };
  function barlar() {
    const h = G('kolHud'); if (!h) return; let c = G('kolCan'); if (!c) { c = document.createElement('div'); c.id = 'kolCan'; c.dataset.noemoji = '1'; c.innerHTML = ['en', 'tk'].map(k => `<button type="button" data-c="${k}" onclick="canGoster('${k}')"><span></span><i><u></u></i><b></b></button>`).join(''); h.appendChild(c); }
    [...c.children].forEach(b => { const k = b.dataset.c, v = Math.round(deger(k)), a = k === 'en' ? t('Enerji', 'Energy') : t('Tokluk', 'Fullness'); if (b.dataset.v === v + a) return; b.dataset.v = v + a; b.dataset.az = deger(k) < ES ? 1 : 0; b.setAttribute('aria-label', a + ' ' + v); b.children[0].textContent = a; b.querySelector('u').style.width = v + '%'; b.children[2].textContent = v; });
  }
  setInterval(() => { try { tur1(); } catch (e) { hataKaydi(e, 'can-rehber'); } }, 250);
  window.canYol = () => !!reh;
  window.__canTest = { sec, YOL, durum: () => ({ uy, reh, sus }), tur1 };
  const st = document.createElement('style'); st.textContent = `#kolHud{flex-wrap:wrap}#kolCan{flex:0 0 100%;order:9;display:flex;gap:8px;margin-top:1px}
#kolCan button{flex:1 1 0;min-width:0;height:30px;display:flex;align-items:center;gap:6px;padding:0 9px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(10,12,34,.6);color:#e8ecf8;font:700 12px Figtree,system-ui,sans-serif}#kolCan button:active{background:rgba(255,255,255,.2)}
#kolCan i{flex:1;height:7px;border-radius:4px;background:rgba(255,255,255,.16);overflow:hidden}#kolCan u{display:block;height:100%;border-radius:4px;background:#7dd3fc}#kolCan [data-c=tk] u{background:#fbbf24}#kolCan b{font-weight:800;font-variant-numeric:tabular-nums}
#kolCan [data-az="1"]{border-color:#ff5a5a;background:rgba(150,16,26,.75);color:#fff;animation:itN 1s ease-in-out infinite}#kolCan [data-az="1"] u{background:#ff5a5a!important}@keyframes itN{50%{box-shadow:0 0 0 3px rgba(255,90,90,.4)}}
#itKart{position:fixed;z-index:9300;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:9px 6px 9px 14px;border-radius:16px;border:2px solid #ff6b6b;background:#2a0d1c;box-shadow:0 8px 24px rgba(0,0,0,.5);font-family:Figtree,system-ui,sans-serif;color:#fff}
#itKart[data-mlz="1"]{border-color:#5eead4;background:#0b2436}#itKart div{flex:1;min-width:0}#itKart div b{display:block;font:800 15px/1.2 Figtree,system-ui;color:#ffd45e}#itKart div span{display:block;margin-top:2px;font:600 14px/1.25 Figtree,system-ui}
#itDg{flex:none;max-width:44%;min-height:46px;padding:6px 12px;border:0;border-radius:12px;background:linear-gradient(#6ff08f,#1fa34a);color:#06230f;font:800 14px/1.15 Figtree,system-ui}#itDg:active{filter:brightness(.85)}#itKapat{flex:none;width:36px;height:44px;border:0;background:none;color:#d9b9c4;font:700 22px/1 Figtree,system-ui}
#itHal{position:fixed;z-index:9290;pointer-events:none;border-radius:14px;border:3px solid #ffd45e;box-shadow:0 0 0 4px rgba(255,212,94,.35),0 0 26px rgba(255,200,80,.9);animation:kmHal .8s ease-in-out infinite}
body:has(#itKart) #evIc .evAdim{display:none}body:has(#itKart) #evIc.dlAcik .evSheet{margin-top:108px}body:has(#itKart) #kolSoz{visibility:hidden}body:has(#itKart) #kzBar:not(.ac){display:none}body:has(#itKart) #olCip{top:calc(env(safe-area-inset-top,0px) + 186px)}@media (prefers-reduced-motion:reduce){#kolCan button,#itHal{animation:none!important}}`; document.head.appendChild(st);
})();
