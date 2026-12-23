/* ColoniX — Bileşim tezgâhı: dolaptaki tüpler (H, C, O, N, P, K; bölüm 10'da Na, Cl), 2 yuvalı karışım ([A] + [B]); bölüm 15'te 3. yuva.
   Sebze tohumları: C+O Havuç | H+N Marul | K+N Domates (b13) | C+N Mısır (b12) | O+P Patates (b20) | H+P Kabak (b30).
   Diğer: C+H Gaz +%5 (asıl gaz metan dalışından) | O+K Frekans Bandı | C+K Kalkan İzi | P+K Enerji içeceği (günde 1) | Na+Cl Tuz ×3 (b10) | C+H+O Şeker ×2 (b15).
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
    'C+H': { ad: ['Ev gazı +%5', 'House gas +5%'], yer: ['Ocak • Lamba', 'Stove • Lamp'], f: () => { const g = IC().gaz(); if (g.depo >= 99) return 'dolu'; g.depo = Math.min(100, g.depo + 5); } },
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
  /* Reçete kartı: satıra dokun → elementler tüplerden yuvaya gelir. Hazır olanlar üstte, sonra eksikler, en altta sıradaki 2 kilitli. */
  window.bilTarif = k => { SEL.splice(0, SEL.length, ...k.split('+')); son = ''; try { muzikMotoru.efektCal('kaydir'); } catch (x) { hataKaydi(x, 'bil-tarif'); } bilesimPanel(); };
  const elKare = (s, var_) => `<i class="rcEl" style="${typeof blokStil === 'function' ? blokStil(s) : 'background:#446'}" data-yok="${var_ ? 0 : 1}"></i>`;
  function receteKart() {
    const e = E(), acikMi = T => window.__kademeHepsi || bolum() >= kilit(T), hepsi = Object.entries(TARIF).map(([k, T]) => ({ k, T, el: T.tohum ? IC().TOHUM[T.tohum].mal : k.split('+'), ac: acikMi(T) })).filter(r => !seraOz(r.T)), tam = r => r.el.every(s => (e.dolap[s] || 0) >= (r.T.mal || ADET)), secK = anahtar(SEL); // sera sebzeleri tezgâhta (js/37u labPanel)
    const ac = hepsi.filter(r => r.ac).sort((a, b) => tam(b) - tam(a)), kl = hepsi.filter(r => !r.ac).sort((a, b) => kilit(a.T) - kilit(b.T)).slice(0, 2);
    const alt = r => r.T.tohum ? IC().sureTxt(IC().TOHUM[r.T.tohum].dk) : r.T.yer[L()];
    return `<div class="rcTut"><div class="rcKart"><b class="rcBas">${t('Reçete', 'Recipes')}</b>${ac.map(r => `<button type="button" class="rcSat" data-hazir="${tam(r) ? 1 : 0}" data-sec="${r.k === secK ? 1 : 0}" data-k="${r.k}" onclick="bilTarif('${r.k}')" aria-label="${r.el.join('+')} ${ad(r.T)}"><span class="rcEs">${r.el.map(s => elKare(s, (e.dolap[s] || 0) >= (r.T.mal || ADET))).join('')}</span><span class="rcAd">${ad(r.T)}<small>${alt(r)}</small></span></button>`).join('')}${kl.map(r => `<div class="rcSat rcKl"><span class="rcAd">${ad(r.T)}<small>${t('Bölüm', 'Level')} ${kilit(r.T)}</small></span></div>`).join('')}</div><svg class="rcEl2" viewBox="0 0 60 44" aria-hidden="true"><path d="M20 44V27c0-6 5-9 11-9h6c6 0 9 4 9 9v17z" fill="#5b9bd1"/><rect x="17" y="33" width="32" height="6" rx="3" fill="#e2ecf6"/><rect x="18" y="2" width="8.500" height="22" rx="4.200" fill="#3b4454"/><rect x="28" y="0" width="8.500" height="23" rx="4.200" fill="#475163"/><rect x="38" y="3" width="8.500" height="21" rx="4.200" fill="#3b4454"/><rect x="17" y="16" width="31" height="15" rx="7" fill="#343c4a"/></svg></div>`;
  }
  window.bilKaristir = () => {
    if (SEL.length < 2) return; const ev = E(), l = SEL.slice(), T = TARIF[anahtar(l)]; if (!T) return;
    if (!window.__kademeHepsi && bolum() < kilit(T)) return toastGoster(t(`Bölüm ${kilit(T)}'de açılır.`, `Unlocks at level ${kilit(T)}.`), 'sky');
    const m = T.mal || ADET, ek = l.filter(s => (ev.dolap[s] || 0) < m); if (ek.length) { try { muzikMotoru.titret(30); } catch (x) { } return toastGoster(t(`Tetris'te ${ek.map(s => '+' + (m - (ev.dolap[s] || 0)) + ' ' + s).join(' • ')}`, `In Tetris: ${ek.map(s => '+' + (m - (ev.dolap[s] || 0)) + ' ' + s).join(' • ')}`), 'amber'); }
    if (T.f) { const r = T.f(); if (r === 'dolu') return toastGoster(t('Zaten dolu.', 'Already full.'), 'sky'); if (r === 'bugun') return toastGoster(t('Bugün içtin. Yarın yine.', 'Already had one today.'), 'sky'); }
    if (T.tohum) { const n = window.dgVerim ? Math.max(1, Math.round(2 * dgVerim())) : 2; ev.tohum[T.tohum] = (ev.tohum[T.tohum] || 0) + n; ev.rec[T.tohum] = 1; }
    l.forEach(s => { ev.dolap[s] -= m; }); (ev.yap = ev.yap || {})[anahtar(l)] = 1; try { IC().saatEkle(15); } catch (x) { } v3Yaz(); SEL.length = 0;
    const nm = T.tohum ? t(`${ad(T)} tohumu`, `${ad(T)} seed`) : ad(T);
    son = `<div class="sub" style="color:#86efac;margin-bottom:6px">${nm} ✓</div>` + (() => { const k = anahtar(l), Q = { 'Cl+Na': 1, 'C+H+P': 1, 'C+H+O': 1, 'C+H': 1 }, d = T.tohum ? null : Q[k] ? ["git('mutfak')", t('Ocağa git', 'Go to the stove')] : k === 'H+O' && seraVar() ? ['evSeraya()', t('Seraya git', 'Go to greenhouse')] : null; return d ? `<button class="evB" style="width:100%;margin-bottom:8px" onclick="${d[0]}">${d[1]}</button>` : ''; })();
    try { muzikMotoru.efektCal('saf'); muzikMotoru.titret([20, 30, 20]); toastGoster(`${nm} • ${yerOf(T)}`, 'emerald'); } catch (x) { hataKaydi(x, 'bil-ses'); }
    bilesimPanel();
  };
  window.bilesimPanel = () => {
    const e = E(), n = yuva(), k = anahtar(SEL), T = SEL.length >= 2 ? TARIF[k] : null, kl = T && !window.__kademeHepsi && bolum() < kilit(T);
    const mm = T ? (T.mal || ADET) : 0, eks = T && !kl ? SEL.filter(q => (e.dolap[q] || 0) < mm).map(q => '+' + (mm - (e.dolap[q] || 0)) + ' ' + q) : [], eksYazi = eks.length ? t('Eksik: ', 'Missing: ') + eks.join(' • ') + t(' (Tetris\'ten)', ' (from Tetris)') : '';
    const onizle = eksYazi ? `${SEL.join('+')} → ${ad(T)} • ${yerOf(T)}` : SEL.length < 2 ? t('Reçeteden seç.', 'Pick a recipe.') : kl ? `${SEL.join('+')} → ${ad(T)} • ${t('Bölüm', 'Level')} ${kilit(T)}` : T ? `${SEL.join('+')} → ${ad(T)} • ${yerOf(T)}` : `${SEL.join('+')} → ${t('tepkime yok', 'no reaction')}`;
    const sh = document.getElementById('evSheet'), st = sh && sh.querySelector('.rcKart') ? sh.scrollTop : 0;
    sheet(`<div class="evK dlRc"><div class="dlSol"><b>${t('Element dolabı', 'Element locker')}</b><div class="dlTup" data-n="${tupler().length}">${tupler().map(s => { const c = e.dolap[s] || 0; return `<button type="button" class="evEl" style="${typeof blokStil === 'function' ? blokStil(s) : 'background:#446'};${c ? '' : 'opacity:.4'}" data-sec="${SEL.includes(s) ? 1 : 0}" onclick="bilSec('${s}')" aria-label="${s}"><b>${c}</b></button>`; }).join('')}</div>`
      + `<div class="dlYuva">${Array.from({ length: n }, (_, i) => `<span class="evSlot">${SEL[i] || '·'}</span>`).join('<b>+</b>')}</div>`
      + `<button class="evB" onclick="bilKaristir()" style="width:100%${eksYazi ? ';opacity:.5' : ''}" ${T && !kl ? '' : 'disabled'}>${t('Karıştır', 'Mix')}</button>${son}<div class="sub" style="margin:6px 0;color:#e9e6ff">${onizle}</div>${eksYazi ? `<div style="margin:0 0 6px;color:#fbbf24;font:800 13px Figtree,system-ui">${eksYazi}</div>` : ''}</div>${receteKart()}</div>`); if (st) sh.scrollTop = st;
    try { window.evAdimBas && evAdimBas('dolap'); } catch (x) { hataKaydi(x, 'bil-adim'); }
  };
  const css = document.createElement('style'); css.textContent = '.evEl[data-sec="1"]{outline:3px solid #fde68a;outline-offset:1px;transform:translateY(-2px)}.evSlot{display:inline-flex;width:44px;height:44px;align-items:center;justify-content:center;border-radius:10px;border:2px dashed rgba(255,255,255,.3);font:800 18px Figtree,system-ui;color:#fde68a}#evIc .dlRc{display:flex;gap:12px;align-items:flex-start;padding:10px}#evIc .dlSol{flex:1 1 0;min-width:0;position:sticky;top:76px}#evIc .dlTup{display:grid;grid-template-columns:repeat(3,42px);gap:9px 8px;margin:6px 0 11px}#evIc .dlTup[data-n="8"]{grid-template-columns:repeat(4,36px);gap:9px 6px}#evIc .dlTup[data-n="8"] .evEl{width:36px;height:36px}#evIc .dlYuva{margin-bottom:8px;display:flex;align-items:center;gap:4px}#evIc .dlYuva .evSlot{width:38px;height:38px}#evIc .rcTut{flex:1 1 0;min-width:0;position:relative;padding-bottom:30px}#evIc .rcKart{background:linear-gradient(#fdf6e3,#efe2c2);border:5px solid #8a5f36;border-radius:10px;padding:14px 6px 22px;box-shadow:0 6px 16px rgba(0,0,0,.45);position:relative}#evIc .rcKart:before{content:"";position:absolute;top:-10px;left:50%;width:54px;height:14px;margin-left:-27px;border-radius:5px;background:linear-gradient(#dbe3ee,#7c8898)}#evIc .rcBas{display:block;text-align:center;color:#4a3318;font:800 15px Figtree,system-ui;margin-bottom:4px}#evIc .rcSat{display:flex;align-items:center;gap:6px;width:100%;min-height:44px;padding:4px;border:0;border-top:1px solid rgba(90,60,25,.22);background:transparent;text-align:left;cursor:pointer;border-radius:0}#evIc .rcSat[data-hazir="1"]{background:rgba(34,150,80,.16)}#evIc .rcSat[data-sec="1"]{outline:2.5px solid #0f8f7e;outline-offset:-2px;border-radius:8px}#evIc .rcSat:active{background:rgba(90,60,25,.2)}#evIc .rcEs{display:flex;gap:2px;flex:none}#evIc .rcEl{display:block;width:24px;height:24px;border-radius:5px;flex:none}#evIc .rcEl[data-yok="1"]{opacity:.38}#evIc .rcAd{min-width:0;color:#33220e;font:800 13px/1.15 Figtree,system-ui}#evIc .rcAd small{display:block;font:600 11px/1.2 Figtree,system-ui;color:#6b5230}#evIc .rcKl{cursor:default;opacity:.6}#evIc .rcEl2{position:absolute;left:50%;bottom:0;width:78px;height:57px;margin-left:-39px;pointer-events:none}'; document.head.appendChild(css);
  /* Bölüm sonu kartı: dolaba giren elementler + merak satırı. Hiç yapılmamış tarif varsa "C + O = ?" sorar; aynı tarif üst üste sorulmaz. */
  window.bilSonuc = d => {
    const e = E(), tp = tupler(), kaz = tp.filter(s => (d.ilerleme || {})[s] > 0), say = q => (e.dolap[q] || 0) + ((d.ilerleme || {})[q] || 0), yap = e.yap || {}, sor = e.sor = e.sor || {}, zr = Math.max(bolum(), d.bolumNo || 1);
    const ac = Object.entries(TARIF).filter(([, T]) => window.__kademeHepsi || zr >= kilit(T)).map(([k, T]) => ({ k, T, el: T.tohum ? IC().TOHUM[T.tohum].mal : k.split('+'), kes: !(yap[k] || (T.tohum && e.rec[T.tohum])) }));
    const eks = r => r.el.filter(s => say(s) < (r.T.mal || ADET)), tam = ac.filter(r => !eks(r).length), yeni = tam.filter(r => r.kes).sort((a, b) => (sor[a.k] || 0) - (sor[b.k] || 0))[0];
    const kare = (s, x) => `<i class="skEl" style="${typeof blokStil === 'function' ? blokStil(s) : 'background:#446'}">${x ? `<b>${x}</b>` : ''}</i>`, satir = (sol, m) => `<div class="sk-satir">${sol}<span>${m}</span></div>`, kazH = kaz.map(s => kare(s, '+' + d.ilerleme[s])).join('');
    const bas = kaz.length ? t('Dolaba yeni elementler girdi', 'New elements in your locker') : t('Dolabında bir sır var', 'Your locker hides a secret');
    if (yeni) { sor[yeni.k] = zr; v3Yaz(); return { k: yeni.k, bas, ic: satir(`<div class="skF">${yeni.el.map(s => kare(s)).join('<em>+</em>')}<em>=</em><i class="skEl skSoru">?</i></div>`, t('Birleşince ne çıkacak?', 'What will they make?')) }; }
    if (!kaz.length) return null;
    const az = ac.filter(r => r.kes && eks(r).length === 1).sort((a, b) => eks(a).length - eks(b).length)[0];
    if (az) { const s = eks(az)[0]; return { k: '', bas, ic: satir(`<div class="skF">${kazH}</div>`, t(`Yeni bir keşfe tek element kaldı: ${s}`, `One element from a discovery: ${s}`)) }; }
    const m = [['Bugün ne üreteceksin?', 'What will you make today?'], ['Dolap doluyor. Sırada ne var?', 'The locker is filling. What is next?'], ['Yeni bir karışımın tam zamanı.', 'Time for a new mix.']][zr % 3]; return { k: '', bas, ic: satir(`<div class="skF">${kazH}</div>`, t(m[0], m[1])) };
  };
  /* Kart düğmesi: koloni → ev → element dolabı (varsa sorulan karışım seçili) */
  window.bilDolabaGit = k => { try { kolonAc(); setTimeout(() => { try { const K = window.__kolIc, g = K.GZ(K.S().cur), i = g.plots.findIndex(q => q && q.t === 'ev' && q.born); if (i >= 0 && window.evIcAc) { evIcAc(i); setTimeout(() => { try { evDolapAc(k); } catch (x) { hataKaydi(x, 'bil-dolap'); } }, 700); } } catch (x) { hataKaydi(x, 'bil-dolap'); } }, 500); } catch (x) { hataKaydi(x, 'bil-dolap'); } };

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
