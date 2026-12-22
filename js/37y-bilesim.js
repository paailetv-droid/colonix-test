/* ColoniX — Bileşim tezgâhı: dolaptaki tüpler (H, C, O, N, P, K; bölüm 10'da Na, Cl), 2 yuvalı karışım ([A] + [B]); bölüm 15'te 3. yuva.
   Sebze tohumları: C+O Havuç | H+N Marul | K+N Domates (b6) | C+N Mısır (b12) | O+P Patates (b20) | H+P Kabak (b30).
   Diğer: C+H Gaz +%25 | O+K Frekans Bandı | C+K Kalkan İzi | P+K Enerji içeceği (günde 1) | Na+Cl Tuz ×3 (b10) | C+H+O Şeker ×2 (b15).
   Tepkimesiz çift harcanmaz. Maliyet: her elementten 2 (içecek 1). */
(function () {
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (tr, en) => EN() ? en : tr;
  const IC = () => window.__evIc, E = () => IC().E(), ADET = 1, SEL = [];
  const gunNo = () => Math.floor(Date.now() / 864e5), bolum = () => IC().bolumNo();
  const tohumAd = id => IC().TOHUM[id].sebze;
  const TARIF = {
    'C+O': { tohum: 'filiz', yer: ['Deneme kutusu', 'Seed box'] }, 'H+N': { tohum: 'golet', yer: ['Deneme kutusu', 'Seed box'] }, 'K+N': { tohum: 'isik', yer: ['Deneme kutusu', 'Seed box'] },
    'C+N': { tohum: 'misir', yer: ['Deneme kutusu', 'Seed box'] }, 'O+P': { tohum: 'patates', yer: ['Deneme kutusu', 'Seed box'] }, 'H+P': { tohum: 'kabak', yer: ['Deneme kutusu', 'Seed box'] },
    'C+P': { tohum: 'turp', yer: ['Deneme kutusu', 'Seed box'] }, 'H+K': { tohum: 'salatalik', yer: ['Deneme kutusu', 'Seed box'] }, 'N+P': { tohum: 'fasulye', yer: ['Deneme kutusu', 'Seed box'] }, 'N+O': { tohum: 'ispanak', yer: ['Deneme kutusu', 'Seed box'] },
    'N+Na': { tohum: 'patlican', yer: ['Deneme kutusu', 'Seed box'] }, 'K+Na': { tohum: 'sogan', yer: ['Deneme kutusu', 'Seed box'] }, 'Cl+K': { tohum: 'acibiber', yer: ['Deneme kutusu', 'Seed box'] }, 'Cl+H': { tohum: 'brokoli', yer: ['Deneme kutusu', 'Seed box'] },
    'H+O': { ad: ['Su Deposu', 'Water Tank'], yer: ['Duş • Sera', 'Shower • Greenhouse'], b: 8, f: () => { const e = E(), cap = window.evSuCap ? evSuCap() : 100; if ((e.su | 0) >= cap) return 'dolu'; e.su = Math.min(cap, (e.su | 0) + 20); } },
    'C+H': { ad: ['Gaz +%25', 'Gas +25%'], yer: ['Lamba', 'Lamp'], f: () => { const g = IC().gaz(); if (g.depo >= 99) return 'dolu'; g.depo = Math.min(100, g.depo + 25); } },
    'K+O': { ad: ['Frekans Bandı', 'Frequency Band'], yer: ['Öncü-1', 'Pioneer-1'], f: () => { const R = (v3.rk = v3.rk || { tarGun: -1, n: 0 }); R.bant = gunNo(); } },
    'C+K': { ad: ['Kalkan İzi', 'Shield Trace'], yer: ['Tetris', 'Tetris'], f: () => { v3.ek = v3.ek || {}; v3.ek.kalkan = (v3.ek.kalkan || 0) + 1; } },
    'K+P': { ad: ['Enerji içeceği', 'Energy drink'], yer: ['Enerji', 'Energy'], mal: 1, f: () => { const e = E(); if (e.icecek === gunNo()) return 'bugun'; if (e.enerji >= 99) return 'dolu'; e.enerji = 100; e.icecek = gunNo(); } },
    'Cl+Na': { ad: ['Tuz', 'Salt'], yer: ['Mutfak', 'Kitchen'], b: 10, f: () => { const e = E(); e.tuz = (e.tuz || 0) + (window.dgVerim ? Math.max(1, Math.round(3 * dgVerim())) : 3); } },
    'C+H+P': { ad: ['Yağ', 'Oil'], yer: ['Mutfak', 'Kitchen'], b: 18, f: () => { const e = E(); e.yag = (e.yag || 0) + (window.dgVerim ? Math.max(1, Math.round(3 * dgVerim())) : 3); } },
    'H+N+O': { ad: ['Roket yakıtı', 'Rocket fuel'], yer: ['Öncü-1', 'Pioneer-1'], b: 50, f: () => window.hkYakitEkle ? hkYakitEkle(10) : 'dolu' },
    'C+H+O': { ad: ['Şeker', 'Sugar'], yer: ['Mutfak', 'Kitchen'], b: 15, f: () => { const e = E(); e.seker = (e.seker || 0) + (window.dgVerim ? Math.max(1, Math.round(2 * dgVerim())) : 2); } }
  };
  const seraVar = () => { try { const K = window.__kolIc; return K.GZ(K.S().cur).plots.some(p => p && p.t === 'sera' && p.born); } catch (e) { return false; } };
  const seraOz = T => !!(T.tohum && window.__seraOzel && __seraOzel(T.tohum));
  const yerOf = T => seraOz(T) ? (EN() ? 'Greenhouse' : 'Sera') : T.tohum && seraVar() ? (EN() ? 'Seed box • Greenhouse' : 'Deneme kutusu • Sera') : T.yer[EN() ? 1 : 0];
  const ad = T => T.tohum ? tohumAd(T.tohum) : T.ad[EN() ? 1 : 0], L = () => EN() ? 1 : 0;
  const anahtar = l => l.slice().sort().join('+'), yuva = () => bolum() >= 15 ? 3 : 2;
  const tupler = () => ['H', 'C', 'O', 'N', 'P', 'K'].concat(bolum() >= 10 ? ['Na', 'Cl'] : []);
  const kilit = T => T.tohum ? IC().TOHUM[T.tohum].bolum : (T.b || 1);
  const sheet = h => { const el = document.getElementById('evSheet'); if (el) el.innerHTML = h; };
  let son = '';
  window.bilEtiket = c => `<div style="font:700 11px Figtree,system-ui;color:#fde68a;margin:2px 0 8px">${t('İhtiyaç', 'Needs')}: ${c}</div>`;
  window.bilSec = s => { const i = SEL.indexOf(s); if (i >= 0) SEL.splice(i, 1); else if ((E().dolap[s] || 0) >= 1) { while (SEL.length >= yuva()) SEL.shift(); SEL.push(s); } son = ''; try { muzikMotoru.efektCal('kaydir'); } catch (x) { } bilesimPanel(); };
  window.bilKaristir = () => {
    if (SEL.length < 2) return; const ev = E(), l = SEL.slice(), T = TARIF[anahtar(l)]; if (!T) return;
    if (!window.__kademeHepsi && bolum() < kilit(T)) return toastGoster(t(`Bölüm ${kilit(T)}'de açılır.`, `Unlocks at level ${kilit(T)}.`), 'sky');
    const m = T.mal || ADET, ek = l.filter(s => (ev.dolap[s] || 0) < m); if (ek.length) { try { muzikMotoru.titret(30); } catch (x) { } return toastGoster(t(`Tetris'te ${ek.map(s => '+' + (m - (ev.dolap[s] || 0)) + ' ' + s).join(' • ')}`, `In Tetris: ${ek.map(s => '+' + (m - (ev.dolap[s] || 0)) + ' ' + s).join(' • ')}`), 'amber'); }
    if (T.f) { const r = T.f(); if (r === 'dolu') return toastGoster(t('Zaten dolu.', 'Already full.'), 'sky'); if (r === 'bugun') return toastGoster(t('Bugün içtin. Yarın yine.', 'Already had one today.'), 'sky'); }
    if (T.tohum) { const n = window.dgVerim ? Math.max(1, Math.round(2 * dgVerim())) : 2; ev.tohum[T.tohum] = (ev.tohum[T.tohum] || 0) + n; ev.rec[T.tohum] = 1; }
    l.forEach(s => { ev.dolap[s] -= m; }); try { IC().saatEkle(15); } catch (x) { } v3Yaz(); SEL.length = 0;
    const nm = T.tohum ? t(`${ad(T)} tohumu`, `${ad(T)} seed`) : ad(T);
    son = `<div class="sub" style="color:#86efac;margin-bottom:6px">${nm} ✓</div>` + (() => { const k = anahtar(l), Q = { 'Cl+Na': 1, 'C+H+P': 1, 'C+H+O': 1, 'C+H': 1 }, d = T.tohum ? null : Q[k] ? ["git('mutfak')", t('Ocağa git', 'Go to the stove')] : k === 'H+O' && seraVar() ? ['evSeraya()', t('Seraya git', 'Go to greenhouse')] : null; return d ? `<button class="evB" style="width:100%;margin-bottom:8px" onclick="${d[0]}">${d[1]}</button>` : ''; })();
    try { muzikMotoru.efektCal('saf'); muzikMotoru.titret([20, 30, 20]); toastGoster(`${nm} • ${yerOf(T)}`, 'emerald'); } catch (x) { hataKaydi(x, 'bil-ses'); }
    bilesimPanel();
  };
  window.bilesimPanel = () => {
    const e = E(), n = yuva(), k = anahtar(SEL), T = SEL.length >= 2 ? TARIF[k] : null, kl = T && !window.__kademeHepsi && bolum() < kilit(T);
    const mm = T ? (T.mal || ADET) : 0, eks = T && !kl ? SEL.filter(q => (e.dolap[q] || 0) < mm).map(q => '+' + (mm - (e.dolap[q] || 0)) + ' ' + q) : [], eksYazi = eks.length ? t('Eksik: ', 'Missing: ') + eks.join(' • ') + t(' (Tetris\'ten)', ' (from Tetris)') : '';
    const onizle = eksYazi ? `${SEL.join('+')} → ${ad(T)} • ${yerOf(T)}` : SEL.length < 2 ? t('İki tüp seç.', 'Pick two tubes.') : kl ? `${SEL.join('+')} → ${ad(T)} • ${t('Bölüm', 'Level')} ${kilit(T)}` : T ? `${SEL.join('+')} → ${ad(T)} • ${yerOf(T)}` : `${SEL.join('+')} → ${t('tepkime yok', 'no reaction')}`;
    sheet(`<div class="evK"><b>${t('Element dolabı', 'Element locker')}</b><div class="evSat" style="margin-top:6px">${tupler().map(s => { const c = e.dolap[s] || 0; return `<button type="button" class="evEl" style="${typeof blokStil === 'function' ? blokStil(s) : 'background:#446'};${c ? '' : 'opacity:.4'}" data-sec="${SEL.includes(s) ? 1 : 0}" onclick="bilSec('${s}')" aria-label="${s}"><b>${c}</b></button>`; }).join('')}</div></div>`
      + `<div class="evK">${son}<div style="display:flex;align-items:center;gap:8px">${Array.from({ length: n }, (_, i) => `<span class="evSlot">${SEL[i] || '·'}</span>`).join('<b>+</b>')}</div><div class="sub" style="margin:6px 0;color:#e9e6ff">${onizle}</div>${eksYazi ? `<div style="margin:0 0 6px;color:#fbbf24;font:800 13px Figtree,system-ui">${eksYazi}</div>` : ''}`
      + `<button class="evB" onclick="bilKaristir()" style="width:100%${eksYazi ? ';opacity:.5' : ''}" ${T && !kl ? '' : 'disabled'}>${t('Karıştır', 'Mix')}</button></div>`);
    try { window.evAdimBas && evAdimBas('dolap'); } catch (x) { hataKaydi(x, 'bil-adim'); }
  };
  const css = document.createElement('style'); css.textContent = '.evEl[data-sec="1"]{outline:3px solid #fde68a;outline-offset:1px;transform:translateY(-2px)}.evSlot{display:inline-flex;width:44px;height:44px;align-items:center;justify-content:center;border-radius:10px;border:2px dashed rgba(255,255,255,.3);font:800 18px Figtree,system-ui;color:#fde68a}'; document.head.appendChild(css);
  /* Bölüm sonu: dolap açık bir tarife yetiyorsa tek satır ipucu. */
  yasamKanca('bil-ipucu', _y => function () {
    const once = oyunDurumu.aktifEkran === 'life'; _y.apply(this, arguments); if (once || window.__duel) return;
    try { const e = E(), hz = Object.entries(TARIF).find(([k, T]) => bolum() >= kilit(T) && k.split('+').every(s => (e.dolap[s] || 0) >= (T.mal || ADET)));
      if (hz) setTimeout(() => { try { toastGoster(t(`Laboratuvarda dene: ${hz[0]} → ${ad(hz[1])}.`, `Try in the lab: ${hz[0]} → ${ad(hz[1])}.`), 'sky'); } catch (x) { } }, 2800); } catch (x) { hataKaydi(x, 'bil-ipucu'); }
  });
  /* Dolapta (açık) bir TOHUM tarifine yetecek element var mı? Bölüm sonu bannerı bunu söyler. */
  window.bilTohumHazir = ek => { try { const e = E(), pg = ek ? (oyunDurumu.ilerleme || {}) : {}, say = q => (e.dolap[q] || 0) + (pg[q] || 0); return Object.entries(TARIF).filter(([k, T]) => T.tohum && (window.__kademeHepsi || bolum() >= kilit(T)) && k.split('+').every(q => say(q) >= (T.mal || ADET))).map(([k, T]) => ({ k, ad: ad(T) })); } catch (x) { return []; } };
  /* Bölüm sonu bannerı: koloniyi aç → eve gir → laboratuvar paneli (sıra: ev laboratuvarı = TOHUM ÜRET, sonra sera = EK) */
  window.bilLabaGit = () => { try { kolonAc(); setTimeout(() => { try { const K = window.__kolIc, g = K.GZ(K.S().cur), i = g.plots.findIndex(q => q && q.t === 'ev' && q.born); if (i >= 0 && window.evIcAc) { evIcAc(i); setTimeout(() => { try { window.git && git('lab'); } catch (x) { hataKaydi(x, 'bil-laba'); } }, 700); } } catch (x) { hataKaydi(x, 'bil-laba'); } }, 500); } catch (x) { hataKaydi(x, 'bil-laba'); } };

  /* Akıllı hedef: 4. bölümden itibaren (her 4. bölüm hariç) hedef çifti, açık tohum tarifleri arasından dolabı en boş olandan seçilir → laboratuvar elementi düzenli gelir */
  (function () {
    const _b = bolumElSec;
    bolumElSec = function (b) {
      const var_ = !!bolumEl[b], e = _b(b);
      if (var_ || e._ak) return e; e._ak = 1;
      try {
        if (window.__duel || b < 4 || b % 4 === 0) return e;
        const d = E().dolap, adaylar = [];
        Object.entries(TARIF).forEach(([k, T]) => { const el = k.split('+'); if (el.length === 2 && (T.tohum || k === 'Cl+Na') && b >= kilit(T)) adaylar.push({ el, T, az: Math.min(d[el[0]] || 0, d[el[1]] || 0) }); });
        const az2 = el => Math.min(...el.map(x => d[x] || 0));
        try { (window.kolonElIhtiyac ? kolonElIhtiyac() : []).forEach(el => adaylar.push({ el, T: { tohum: 'yapi' }, az: az2(el) })); } catch (x) { hataKaydi(x, 'ak-yapi'); }   // yükseltme için gereken çift
        Object.entries(TARIF).forEach(([k, T]) => { const el = k.split('+'); if (b < kilit(T)) return; if (k === 'H+O') adaylar.push({ el, T: { tohum: 'su' }, az: az2(el) }); else if (el.length === 3) { const iki = el.slice().sort((x, y) => (d[x] || 0) - (d[y] || 0)).slice(0, 2); adaylar.push({ el: iki, T: { tohum: k === 'C+H+O' ? 'seker' : 'yag' }, az: az2(iki) }); } });  // su, şeker, yağ
        if (!adaylar.length) return e;
        const en = Math.min(...adaylar.map(a => a.az)), enler = adaylar.filter(a => a.az === en), sec = enler[b % enler.length];
        const eski = e.cift, yeni = sec.el; if (yeni.every(x => eski.includes(x))) return e;
        const dis = TUM_EL.filter(x => !yeni.includes(x) && !eski.includes(x));
        let di = 0; e.havuz = e.havuz.map(x => x === eski[0] ? '\u0001' : x === eski[1] ? '\u0002' : x).map(x => x === '\u0001' ? yeni[0] : x === '\u0002' ? yeni[1] : (yeni.includes(x) ? dis[di++ % dis.length] : x));
        e.cift = yeni.slice(); e._tohum = sec.T.tohum || 'tuz';
      } catch (x) { hataKaydi(x, 'akilli-hedef'); }
      return e;
    };
    baslatKanca('akilli-hedef-ipucu', _ob => function () {
      const r = _ob.apply(this, arguments);
      try { const s = bolumElSec(oyunDurumu.bolumNo); if (s._tohum && !window.__duel) setTimeout(() => { try { const c = s.cift.join('+'); const EK = { tuz: ['🧂 Tuz', '🧂 salt'], yapi: ['🏗️ Yükseltme', '🏗️ upgrade'], su: ['💧 Su', '💧 water'], seker: ['🍬 Şeker', '🍬 sugar'], yag: ['🫒 Yağ', '🫒 oil'] }[s._tohum]; const ms = (EK ? t(EK[0] + ' için ' + c + ' topla', 'Collect ' + c + ' for ' + EK[1]) : t('🌱 ' + tohumAd(s._tohum) + ' için ' + c + ' topla', '🌱 Collect ' + c + ' for ' + tohumAd(s._tohum))).replace(/^[^\wÇĞİÖŞÜçğıöşü]+/, ''); window.pinBildir ? pinBildir(ms, 'hedef-' + c, 90000) : toastGoster(ms, 'emerald'); } catch (x) { } }, 1200); } catch (x) { }
      return r;
    });
  })();
  window.__bil = { TARIF, SEL };
})();
