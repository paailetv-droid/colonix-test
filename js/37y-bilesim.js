/* ColoniX — Bileşim tezgâhı: dolaptaki tüpler (H, C, O, N, P, K; bölüm 10'da Na, Cl), 2 yuvalı karışım ([A] + [B]); bölüm 15'te 3. yuva.
   Sebze tohumları: 16 sebze, elementleri ve açılış bölümleri js/37u TOHUM.
   Diğer: C+H Gaz +%1 (asıl gaz metan dalışından) | maden malzemeleri: C+K Kalkan, P+Cl Kara delik, H+Na Soğutucu, C+Cl Taş eritici, O+Cl Zaman kapsülü (js/28b) | P+K Enerji içeceği (günde 1 üretilir, minibara girer, oradan içilir) | Na+Cl Tuz ×3 (b14) | C+H+O Şeker ×2 (b41, kabakla birlikte).
   Tepkimesiz çift harcanmaz. Maliyet: her elementten 2 (içecek 1). */
(function () {
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (tr, en) => EN() ? en : tr;
  const IC = () => window.__evIc, E = () => IC().E(), ADET = 1, SEL = [];
  const gunNo = () => Math.floor(Date.now() / 864e5), bolum = () => IC().bolumNo();
  const tohumAd = id => { const s = IC().TOHUM[id].sebze; return EN() && window.DIL_EN ? (DIL_EN.tam[s] || s) : s; };
  /* maden malzemesi tarifi (js/28b): ZORLUK.malzeme */
  const mlz = k => ({ mlz: k, ad: MLZ.BILGI[k].ad, yer: MLZ.BILGI[k].is, b: ZORLUK.malzeme[k].b, depo: 1, sende: () => MLZ.stok(k), dolu: () => MLZ.stok(k) >= MLZ.ust, f: () => { if (MLZ.stok(k) >= MLZ.ust) return 'mlz'; v3.ek[k] = MLZ.stok(k) + 1; } });
  const TARIF = {
    'C+O': { tohum: 'filiz', yer: ['Deneme kutusu', 'Seed box'] }, 'H+N': { tohum: 'golet', yer: ['Deneme kutusu', 'Seed box'] }, 'K+N': { tohum: 'isik', yer: ['Deneme kutusu', 'Seed box'] },
    'C+N': { tohum: 'misir', yer: ['Deneme kutusu', 'Seed box'] }, 'O+P': { tohum: 'patates', yer: ['Deneme kutusu', 'Seed box'] }, 'H+P': { tohum: 'kabak', yer: ['Deneme kutusu', 'Seed box'] },
    'C+P': { tohum: 'turp', yer: ['Deneme kutusu', 'Seed box'] }, 'H+K': { tohum: 'salatalik', yer: ['Deneme kutusu', 'Seed box'] }, 'N+P': { tohum: 'fasulye', yer: ['Deneme kutusu', 'Seed box'] }, 'N+O': { tohum: 'ispanak', yer: ['Deneme kutusu', 'Seed box'] },
    'N+Na': { tohum: 'patlican', yer: ['Deneme kutusu', 'Seed box'] }, 'K+Na': { tohum: 'sogan', yer: ['Deneme kutusu', 'Seed box'] }, 'Cl+K': { tohum: 'acibiber', yer: ['Deneme kutusu', 'Seed box'] }, 'Cl+H': { tohum: 'brokoli', yer: ['Deneme kutusu', 'Seed box'] },
    'K+O': { tohum: 'pancar', yer: ['Deneme kutusu', 'Seed box'] }, 'C+Na': { tohum: 'bezelye', yer: ['Deneme kutusu', 'Seed box'] },
    'H+O': { ad: ['Su Deposu', 'Water Tank'], yer: ['Duş • Sera', 'Shower • Greenhouse'], b: 11, dolu: () => (E().su | 0) >= (window.evSuCap ? evSuCap() : 100), f: () => { const e = E(), cap = window.evSuCap ? evSuCap() : 100; if ((e.su | 0) >= cap) return 'dolu'; e.su = Math.min(cap, (e.su | 0) + 20); } },
    'C+H': { ad: ['Ev gazı +%1', 'House gas +1%'], yer: ['Ocak • Lamba', 'Stove • Lamp'], dolu: () => IC().gaz().depo > 99 /* +%1 sığmıyorsa dolu: element boşa gitmez */, f: () => { const g = IC().gaz(); if (g.depo > 99) return 'dolu'; g.depo = Math.min(100, g.depo + 1); } },
    'C+K': mlz('kalkan'), 'Cl+P': mlz('kara'), 'H+Na': mlz('soguk'), 'C+Cl': mlz('erit'), 'Cl+O': mlz('zaman'),
    'K+P': { ad: ['Enerji içeceği', 'Energy drink'], yer: ['Minibar', 'Minibar'], mal: 1, sende: () => E().icS | 0, f: () => { const e = E(); if (e.icecek === gunNo()) return 'bugun'; e.icS = (e.icS | 0) + 1; e.icecek = gunNo(); } },
    'Cl+Na': { ad: ['Tuz', 'Salt'], yer: ['Mutfak', 'Kitchen'], b: 14, f: () => { const e = E(); e.tuz = (e.tuz || 0) + (window.dgVerim ? Math.max(1, Math.round(3 * dgVerim())) : 3); } },
    'C+H+P': { ad: ['Yağ', 'Oil'], yer: ['Mutfak', 'Kitchen'], b: 20, f: () => { const e = E(); e.yag = (e.yag || 0) + (window.dgVerim ? Math.max(1, Math.round(3 * dgVerim())) : 3); } },
    'H+N+O': { ad: ['Roket yakıtı', 'Rocket fuel'], yer: ['Öncü-1', 'Pioneer-1'], b: 50, dolu: () => ((v3.hk || {}).yakit | 0) >= 100, f: () => window.hkYakitEkle ? hkYakitEkle(10) : 'dolu' },
    'C+H+O': { ad: ['Şeker', 'Sugar'], yer: ['Mutfak', 'Kitchen'], b: 41, f: () => { const e = E(); e.seker = (e.seker || 0) + (window.dgVerim ? Math.max(1, Math.round(2 * dgVerim())) : 2); } }
  };
  const seraVar = () => { try { const K = window.__kolIc; return K.GZ(K.S().cur).plots.some(p => p && p.t === 'sera' && p.born); } catch (e) { return false; } };
  const seraOz = T => !!(T.tohum && window.__seraOzel && __seraOzel(T.tohum));
  const yerOf = T => seraOz(T) ? (EN() ? 'Greenhouse' : 'Sera') : T.tohum && seraVar() ? (EN() ? 'Seed box • Greenhouse' : 'Deneme kutusu • Sera') : T.yer[EN() ? 1 : 0];
  const ad = T => T.tohum ? tohumAd(T.tohum) : T.ad[EN() ? 1 : 0], L = () => EN() ? 1 : 0;
  const anahtar = l => l.slice().sort().join('+'), yuva = () => bolum() >= 20 ? 3 : 2;
  const tupler = () => ['H', 'C', 'O', 'N', 'P', 'K'].concat(bolum() >= 10 ? ['Na', 'Cl'] : []);
  const kilit = T => T.tohum ? IC().TOHUM[T.tohum].bolum : (T.b || 1);
  const sheet = h => { const el = document.getElementById('evSheet'); if (el) el.innerHTML = h; };
  const tarif = k => { const T = TARIF[k]; return T && !(T.gizli && T.gizli()) ? T : undefined; }; // gizli(): yalnız olay sırasında görünen reçete (js/37zy2)
  let son = '', sira = null, capa = null; // sira: açık paneldeki satır düzeni (üretince değişmez); capa: üretilen satır, ekranda olduğu yerde kalır
  window.bilEtiket = c => `<div style="font:700 11px Figtree,system-ui;color:#fde68a;margin:2px 0 8px">${t('İhtiyaç', 'Needs')}: ${c}</div>`;
  window.bilSec = s => { const i = SEL.indexOf(s); if (i >= 0) SEL.splice(i, 1); else if ((E().dolap[s] || 0) >= 1) { while (SEL.length >= yuva()) SEL.shift(); SEL.push(s); } son = ''; try { muzikMotoru.efektCal('kaydir'); } catch (x) { } bilesimPanel(); };
  /* Reçete kartı: satıra dokun → elementler tüplerden yuvaya gelir. Hazır olanlar üstte, sonra eksikler, en altta sıradaki 2 kilitli. */
  window.bilTarif = k => { SEL.splice(0, SEL.length, ...k.split('+')); son = ''; try { muzikMotoru.efektCal('kaydir'); } catch (x) { hataKaydi(x, 'bil-tarif'); } bilesimPanel(); };
  const elKare = (s, var_) => `<i class="rcEl" style="${typeof blokStil === 'function' ? blokStil(s) : 'background:#446'}" data-yok="${var_ ? 0 : 1}"></i>`;
  /* ilk kalkan üretilince ya da kaybedip kalkan için gelince (__kalkanDon, js/37zz9) aynı satırda sıradaki iş: bölümü oyna (dolap yeniden açılınca kalkar) */
  let kalkanOy = 0; const siradakiB = () => oyunDurumu.bolumNo + (v3.bitti === oyunDurumu.bolumNo ? 1 : 0);
  window.bilKalkanOyna = () => { if (Date.now() - kalkanOy < 500) return; kalkanOy = 0; evOyna(); }; // çift dokunma bölümü başlatmasın
  /* kalkan adedi: − n + (elementin kadar) + Hepsi */
  let kalkanN = 1; const kalkanEn = () => Math.min(MLZ.ust - MLZ.stok('kalkan'), ...ZORLUK.malzeme.kalkan.el.map(s => E().dolap[s] || 0));
  window.bilAdet = f => { const n = Math.max(1, Math.min(kalkanEn(), kalkanN + f)); if (n === kalkanN) { try { muzikMotoru.titret(30); } catch (x) { hataKaydi(x, 'bil-adet'); } return; } kalkanN = n; try { muzikMotoru.efektCal('kaydir'); } catch (x) { hataKaydi(x, 'bil-adet'); } capa = 'C+K'; try { bilesimPanel(); } finally { capa = null; } };
  const kalkanSec = hz => { const en = kalkanEn(); kalkanN = Math.max(1, Math.min(en, kalkanN)); return `<div class="rcAdet">${hz ? `<div class="rcSec"><button type="button" class="rcPm" id="adetEksi" aria-label="${t('Azalt', 'Less')}" ${kalkanN <= 1 ? 'disabled' : ''} onclick="bilAdet(-1)">−</button><b id="adetN">${kalkanN}</b><button type="button" class="rcPm" id="adetArti" aria-label="${t('Artır', 'More')}" ${kalkanN >= en ? 'disabled' : ''} onclick="bilAdet(1)">+</button>${en > 2 ? `<button type="button" class="rcPm rcHep" id="adetHep" ${kalkanN >= en ? 'disabled' : ''} onclick="bilAdet(999)">${t('Hepsi', 'All')}</button>` : ''}<button type="button" class="evB" id="kalkanUret" onclick="bilUret('C+K')">${t('Üret', 'Make')}</button></div>` : ''}${kalkanOy ? `<button type="button" class="evB" id="kalkanOyna" onclick="bilKalkanOyna()">${t(`Bölüm ${siradakiB()} oyna`, `Play level ${siradakiB()}`)}</button>` : ''}</div>`; };
  function receteKart() {
    const e = E(), acikMi = T => window.__kademeHepsi || bolum() >= kilit(T), hepsi = Object.entries(TARIF).map(([k, T]) => ({ k, T, el: T.tohum ? IC().TOHUM[T.tohum].mal : k.split('+'), ac: acikMi(T) })).filter(r => !seraOz(r.T) && !(r.T.gizli && r.T.gizli())), tam = r => r.el.every(s => (e.dolap[s] || 0) >= (r.T.mal || ADET)), secK = anahtar(SEL); // sera sebzeleri tezgâhta (js/37u labPanel)
    const ac = hepsi.filter(r => r.ac).sort((a, b) => !!b.T.gizli - !!a.T.gizli || tam(b) - tam(a)); if (sira) { const y = r => { const i = sira.indexOf(r.k); return i < 0 ? 99 : i; }; ac.sort((a, b) => y(a) - y(b)); } sira = ac.map(r => r.k);
    const kl = hepsi.filter(r => !r.ac).sort((a, b) => kilit(a.T) - kilit(b.T)).slice(0, 2);
    const alt = r => r.T.tohum ? IC().sureTxt(IC().TOHUM[r.T.tohum].dk) : r.T.yer[L()];
    const eksk = r => r.el.filter(s => (e.dolap[s] || 0) < (r.T.mal || ADET));
    return `<div class="rcTut"><div class="rcKart"><b class="rcBas">${t('Ne üretelim?', 'What shall we make?')}</b>${ac.map(r => { const dl = !!(r.T.dolu && r.T.dolu()), hz = tam(r) && !dl; return `<div class="rcSat" data-hazir="${hz ? 1 : 0}" data-sec="${r.k === secK ? 1 : 0}" data-k="${r.k}"><span class="rcEs">${r.el.map(s => elKare(s, (e.dolap[s] || 0) >= (r.T.mal || ADET))).join('')}</span><span class="rcAd">${r.T.tohum ? t(`${ad(r.T)} tohumu`, `${ad(r.T)} seed`) : ad(r.T)}<small>${hz || dl ? alt(r) + (r.T.sende && !r.T.depo ? ` • ${t('Sende', 'You have')} ${r.T.sende()}` : '') : t('Eksik: ', 'Missing: ') + eksk(r).join(', ')}${r.T.depo ? `<b class="rcDepo">${t('Depoda', 'In stock')}: ${r.T.sende()}</b>` : ''}</small></span>${r.k === 'C+K' && (hz || kalkanOy) ? kalkanSec(hz) : hz ? `<button type="button" class="evB" onclick="bilUret('${r.k}')">${t('Üret', 'Make')}</button>` : dl && r.T.sonra ? `<button type="button" class="evB" onclick="${r.T.sonra}">${t('Sür', 'Apply')}</button>` : dl ? `<span class="rcDolu">${t('Dolu', 'Full')}</span>` : ''}</div>`; }).join('')}${kl.map(r => `<div class="rcSat rcKl"><span class="rcAd">${ad(r.T)}<small>${t('Bölüm', 'Level')} ${kilit(r.T)}</small></span></div>`).join('')}</div><svg class="rcEl2" viewBox="0 0 60 44" aria-hidden="true"><path d="M20 44V27c0-6 5-9 11-9h6c6 0 9 4 9 9v17z" fill="#5b9bd1"/><rect x="17" y="33" width="32" height="6" rx="3" fill="#e2ecf6"/><rect x="18" y="2" width="8.500" height="22" rx="4.200" fill="#3b4454"/><rect x="28" y="0" width="8.500" height="23" rx="4.200" fill="#475163"/><rect x="38" y="3" width="8.500" height="21" rx="4.200" fill="#3b4454"/><rect x="17" y="16" width="31" height="15" rx="7" fill="#343c4a"/></svg></div>`;
  }
  window.bilUret = k => { SEL.splice(0, SEL.length, ...k.split('+')); capa = k; try { bilKaristir(); } finally { capa = null; } }; // reçete satırındaki tek düğme
  window.bilKaristir = () => {
    if (SEL.length < 2) return; const ev = E(), l = SEL.slice(), T = tarif(anahtar(l)); if (!T) return;
    if (!window.__kademeHepsi && bolum() < kilit(T)) return toastGoster(t(`Bölüm ${kilit(T)}'de açılır.`, `Unlocks at level ${kilit(T)}.`), 'sky');
    const kac = T.mlz === 'kalkan' ? Math.max(1, Math.min(kalkanEn(), kalkanN)) : 1, m = (T.mal || ADET) * kac, ek = l.filter(s => (ev.dolap[s] || 0) < m); if (ek.length) { try { muzikMotoru.titret(30); } catch (x) { } return toastGoster(t(`Madende ${ek.map(s => '+' + (m - (ev.dolap[s] || 0)) + ' ' + s).join(' • ')}`, `In the mine: ${ek.map(s => '+' + (m - (ev.dolap[s] || 0)) + ' ' + s).join(' • ')}`), 'amber'); }
    if (T.f) { const r = T.f(); if (r === 'dolu') return toastGoster(t('Zaten dolu.', 'Already full.'), 'sky'); if (r === 'mlz') return toastGoster(t(`En çok ${MLZ.ust} tane. Önce madende kullan.`, `Up to ${MLZ.ust}. Use them in the mine first.`), 'sky'); if (r === 'bugun') return toastGoster(t('Bugün ürettin. Yarın yine.', 'Already made one today.'), 'sky'); for (let i = 1; i < kac; i++) T.f(); } if (T.mlz === 'kalkan') kalkanN = 1;
    if (T.tohum) { const n = window.dgVerim ? Math.max(1, Math.round(2 * dgVerim())) : 2; ev.tohum[T.tohum] = (ev.tohum[T.tohum] || 0) + n; ev.rec[T.tohum] = 1; }
    l.forEach(s => { ev.dolap[s] -= m; }); if (T.mlz === 'kalkan' && (window.__kalkanDon || !(ev.yap || {})['C+K'])) kalkanOy = Date.now(); if (T.mlz === 'kalkan') { v3.kyOgr = 1; (v3.mlzG = v3.mlzG || {}).kalkan = 1; } (ev.yap = ev.yap || {})[anahtar(l)] = 1; try { const g0 = IC().gaz().depo; IC().saatEkle(15); if (anahtar(l) === 'C+H') IC().gaz().depo = g0; /* gaz üretirken lamba gazı düşmez: yazan +%1 tam gelir */ } catch (x) { hataKaydi(x, 'bil-saat'); } v3Yaz(); SEL.length = 0;
    const nm = T.tohum ? t(`${ad(T)} tohumu`, `${ad(T)} seed`) : ad(T);
    son = (() => { const k = anahtar(l), Q = { 'Cl+Na': 1, 'C+H+P': 1, 'C+H+O': 1, 'C+H': 1 }, d = T.tohum ? null : Q[k] ? ["git('mutfak')", t('Ocağa git', 'Go to the stove')] : T.mlz ? null : k === 'K+P' ? ["git('minibar')", t('Minibara git', 'Go to the minibar')] : k === 'H+O' && seraVar() ? ['evSeraya()', t('Seraya git', 'Go to greenhouse')] : null; return d ? `<button class="evB" style="width:100%;margin-top:8px" onclick="${d[0]}">${d[1]}</button>` : ''; })();
    try { muzikMotoru.efektCal('saf'); muzikMotoru.titret([20, 30, 20]); toastGoster(T.mlz ? `${nm} +${kac} • ${t('madende kullan', 'use it in the mine')}` : `${nm} • ${yerOf(T)}`, 'emerald'); } catch (x) { hataKaydi(x, 'bil-ses'); }
    bilesimPanel();
  };
  window.bilesimPanel = () => {
    const e = E(), n = yuva(), k = anahtar(SEL), T = SEL.length >= 2 ? tarif(k) : null, kl = T && !window.__kademeHepsi && bolum() < kilit(T);
    const mm = T ? (T.mal || ADET) : 0, eks = T && !kl ? SEL.filter(q => (e.dolap[q] || 0) < mm).map(q => '+' + (mm - (e.dolap[q] || 0)) + ' ' + q) : [], eksYazi = eks.length ? t('Eksik: ', 'Missing: ') + eks.join(' • ') + t(' (madenden)', ' (from the mine)') : '';
    const onizle = eksYazi ? `${SEL.join('+')} → ${ad(T)} • ${yerOf(T)}` : SEL.length < 2 ? t('Reçeteden seç.', 'Pick a recipe.') : kl ? `${SEL.join('+')} → ${ad(T)} • ${t('Bölüm', 'Level')} ${kilit(T)}` : T ? `${SEL.join('+')} → ${ad(T)} • ${yerOf(T)}` : `${SEL.join('+')} → ${t('tepkime yok', 'no reaction')}`;
    const sh = document.getElementById('evSheet'), st = sh && sh.querySelector('.rcKart') ? sh.scrollTop : 0, satirY = () => { const o = capa && sh && sh.querySelector(`.rcSat[data-k="${capa}"]`); return o ? o.getBoundingClientRect().top : null; }, y0 = satirY();
    if (!(sh && sh.querySelector('.rcKart'))) sira = null, kalkanOy = 0, kalkanN = 1; // yeni açılış: hazır olanlar yine en üstte
    /* Üstte tüpler; tüpe dokunan oyuncu serbest karışım dener (yuvalar yalnız o zaman görünür). Altta reçete: hazır olanlar önce, satırda tek "Üret". */
    const karisim = SEL.length ? `<div class="dlYuva">${Array.from({ length: n }, (_, i) => `<span class="evSlot">${SEL[i] || '·'}</span>`).join('<b>+</b>')}<button class="evB" onclick="bilKaristir()" style="${eksYazi ? 'opacity:.5' : ''}" ${T && !kl ? '' : 'disabled'}>${t('Karıştır', 'Mix')}</button></div><div class="dlOn">${SEL.length < 2 ? t('Bir element daha seç.', 'Pick one more element.') : onizle}${eksYazi ? `<br><b style="color:#fbbf24">${eksYazi}</b>` : ''}</div>` : '';
    sheet(`${window.evBasHtml ? evBasHtml(t('Element dolabı', 'Element locker')) : ''}<div class="dlRc"><div class="dlTup" data-n="${tupler().length}">${tupler().map(s => { const c = e.dolap[s] || 0; return `<button type="button" class="evEl" style="${typeof blokStil === 'function' ? blokStil(s) : 'background:#446'};${c ? '' : 'opacity:.4'}" data-sec="${SEL.includes(s) ? 1 : 0}" onclick="bilSec('${s}')" aria-label="${s}"><b>${c}</b></button>`; }).join('')}</div>${karisim}${receteKart()}${son}</div>`); if (st) sh.scrollTop = st;
    try { window.evAdimBas && evAdimBas('dolap'); } catch (x) { hataKaydi(x, 'bil-adim'); }
    /* üretilen satır parmağın altında kalır: üstteki kartlar değişse de liste kaymaz */
    const y1 = y0 == null ? null : satirY(); if (y1 != null && Math.abs(y1 - y0) > .5) { const rc = sh.querySelector('.dlRc'), f = y1 - y0; if (sh.scrollTop + f < 0) rc.style.paddingTop = -(sh.scrollTop + f) + 'px'; else { const ek = sh.scrollTop + f - (sh.scrollHeight - sh.clientHeight); if (ek > 0) rc.style.paddingBottom = ek + 'px'; } const y2 = satirY(); sh.scrollTop += y2 - y0; }
  };
  const css = document.createElement('style'); css.textContent = '#evIc .rcSat:has(.rcAdet){flex-wrap:wrap}#evIc .rcAdet{flex:0 0 100%;display:grid;gap:8px;margin-top:8px}#evIc .rcSec{display:flex;align-items:center;gap:8px}#evIc .rcPm{flex:none;width:46px;height:46px;border-radius:12px;border:2px solid #8a5f36;background:#fff8e6;color:#4a2c10;font:800 26px/1 Figtree,system-ui}#evIc .rcPm:active:not(:disabled){transform:scale(.92);background:#ffe2a0}#evIc .rcPm:disabled{opacity:.35}#evIc .rcHep{width:58px;font-size:15px}#evIc .rcDepo{display:block;margin-top:2px;color:#7a3e0a;font:800 13px Figtree,system-ui}#evIc #adetN{flex:none;width:34px;text-align:center;font:800 24px/1 Unbounded,system-ui;color:#2a1604}#evIc .rcSat .rcAdet .evB{flex:1 1 0;min-width:0;width:auto;height:46px;margin:0}#evIc .rcSat .rcAdet #kalkanOyna{background:linear-gradient(#6ee787,#22a34a);color:#04260f;font-size:17px;box-shadow:0 3px 0 #0f6b2c}#evIc .rcDolu{flex:none;min-width:86px;text-align:center;color:#2f6b3c;font:800 14px Figtree,system-ui}.evEl[data-sec="1"]{outline:3px solid #fde68a;outline-offset:1px;transform:translateY(-2px)}.evSlot{display:inline-flex;width:44px;height:44px;align-items:center;justify-content:center;border-radius:10px;border:2px dashed rgba(255,255,255,.3);font:800 18px Figtree,system-ui;color:#fde68a}#evIc .dlTup{display:grid;grid-template-columns:repeat(6,42px);justify-content:space-between;margin:4px 4px 14px}#evIc .dlTup[data-n="8"]{grid-template-columns:repeat(8,36px)}#evIc .dlTup[data-n="8"] .evEl{width:36px;height:36px}#evIc .dlYuva{margin-bottom:6px;display:flex;align-items:center;gap:6px}#evIc .dlYuva .evB{flex:1;min-width:0;margin-left:6px}#evIc .dlOn{margin:0 0 12px;font:700 13px/1.35 Figtree,system-ui;color:#e9e6ff}#evIc .rcTut{position:relative;padding-bottom:30px}#evIc .rcKart{background:linear-gradient(#fdf6e3,#efe2c2);border:5px solid #8a5f36;border-radius:10px;padding:14px 10px 22px;box-shadow:0 6px 16px rgba(0,0,0,.45);position:relative}#evIc .rcKart:before{content:"";position:absolute;top:-10px;left:50%;width:54px;height:14px;margin-left:-27px;border-radius:5px;background:linear-gradient(#dbe3ee,#7c8898)}#evIc .rcBas{display:block;text-align:center;color:#4a3318;font:800 15px Figtree,system-ui;margin-bottom:4px}#evIc .rcSat{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;min-height:56px;padding:5px 6px;border:0;border-top:1px solid rgba(90,60,25,.22);background:transparent;text-align:left;border-radius:0}#evIc .rcSat .evB{flex:none;min-width:76px;height:42px;margin-bottom:3px}#evIc .rcSat[data-hazir="1"]{background:rgba(34,150,80,.16)}#evIc .rcSat[data-sec="1"]{outline:2.5px solid #0f8f7e;outline-offset:-2px;border-radius:8px}#evIc .rcEs{display:flex;gap:3px;min-width:59px;flex:none}#evIc .rcEl{display:block;width:28px;height:28px;border-radius:5px;flex:none}#evIc .rcEl[data-yok="1"]{opacity:.38}#evIc .rcAd{flex:1;min-width:0;color:#33220e;font:800 15px/1.2 Figtree,system-ui}#evIc .rcAd small{display:block;font:600 13px/1.25 Figtree,system-ui;color:#6b5230}#evIc .rcKl{opacity:.6;min-height:40px}#evIc .rcEl2{position:absolute;left:50%;bottom:0;width:78px;height:57px;margin-left:-39px;pointer-events:none}'; document.head.appendChild(css);
  /* Bölüm sonu kartı: bu ya da bir önceki bölümde açılan, tohumu hemen üretilebilen, daha önce gösterilmemiş sebze (eski sebze 'yeni' diye duyurulmaz) */
  window.bilYeniSebze = (d, zr, gor) => {
    const kat = d.ciftEl ? 2 : 1, e = E(), r = Object.entries(TARIF).filter(([k, T]) => { const b = kilit(T); return T.tohum && b <= zr && b > zr - 2 && !gor['s_' + T.tohum] && !e.rec[T.tohum] && !(e.yap || {})[k] && !(seraOz(T) && !seraVar()) && IC().TOHUM[T.tohum].mal.every(s => (e.dolap[s] || 0) + kat * ((d.ilerleme || {})[s] || 0) >= (T.mal || ADET)); }).sort((a, b) => kilit(a[1]) - kilit(b[1]))[0];
    if (!r) return null; const [k, T] = r, el = IC().TOHUM[T.tohum].mal;
    return { k, id: T.tohum, b: kilit(T), ad: ad(T), el, sera: seraOz(T) };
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
        if (window.__duel) return e;
        const koy = (eski, yeni) => { const dis = TUM_EL.filter(x => !yeni.includes(x) && !eski.includes(x)); let di = 0; e.havuz = e.havuz.map(x => x === eski[0] ? '\u0001' : x === eski[1] ? '\u0002' : x).map(x => x === '\u0001' ? yeni[0] : x === '\u0002' ? yeni[1] : (yeni.includes(x) ? dis[di++ % dis.length] : x)); e.cift = yeni.slice(); };
        /* maden malzemesinin açıldığı bölüm: iki elementi kesin hedef (ZORLUK.malzeme) */
        const mk = MLZ.TUR.find(k => ZORLUK.malzeme[k].b === b); if (mk) { koy(e.cift, ZORLUK.malzeme[mk].el); e._tohum = 'mlz'; e._mlz = mk; return e; }
        if (b < 4) return e;
        /* yükseltme takvimi (ZORLUK.yukselt): yazılı bölümde çift kesin gelir; kaçırılan/harcanan çift sonraki bölümlerde tamamlanır (art arda aynı çift gelmez) */
        const yp = window.kolonYukPlan ? kolonYukPlan(b) : null, onc = (bolumEl[b - 1] || {}).cift || [], sebzeB = Object.values(TARIF).some(T => T.tohum && kilit(T) === b);
        if (yp && (yp.plan || (!sebzeB && !yp.el.every(x => onc.includes(x)) && (b < 50 || b % 3 === 1)))) { koy(e.cift, yp.el); e._tohum = 'yapi'; e._yuk = yp; return e; }
        const d = E().dolap, adaylar = [], rec = E().rec || {};
        /* yeni sebze: açıldığı bölümde kendi elementleri çıkar; hiç üretilmemiş ve elementi eksik sebze de öncelikli */
        const ys = Object.entries(TARIF).filter(([k, T]) => T.tohum && b >= kilit(T) && (b === kilit(T) || (!rec[T.tohum] && k.split('+').some(s => !(d[s] > 0))))).sort((a, c) => kilit(c[1]) - kilit(a[1]))[0];
        if (ys) { adaylar.push({ el: ys[0].split('+'), T: ys[1], az: -1 }); e._yeni = b === kilit(ys[1]) ? 1 : 0; } else if (b % 4 === 0) return e;
        Object.entries(TARIF).forEach(([k, T]) => { const el = k.split('+'); if (el.length === 2 && (T.tohum || k === 'Cl+Na' || (T.mlz && MLZ.stok(T.mlz) < ZORLUK.ekonomi.malzemeHedef)) && b >= kilit(T)) adaylar.push({ el, T: T.mlz ? { tohum: 'mlz', mlz: T.mlz } : T, az: Math.min(d[el[0]] || 0, d[el[1]] || 0) }); });
        const az2 = el => Math.min(...el.map(x => d[x] || 0));
        Object.entries(TARIF).forEach(([k, T]) => { const el = k.split('+'); if (b < kilit(T) || T.gizli) return; if (k === 'H+O') adaylar.push({ el, T: { tohum: 'su' }, az: az2(el) }); else if (el.length === 3) { const iki = el.slice().sort((x, y) => (d[x] || 0) - (d[y] || 0)).slice(0, 2); adaylar.push({ el: iki, T: { tohum: k === 'C+H+O' ? 'seker' : 'yag' }, az: az2(iki) }); } });  // su, şeker, yağ
        if (!adaylar.length) return e;
        const en = Math.min(...adaylar.map(a => a.az)), enler = adaylar.filter(a => a.az === en), sec = enler[b % enler.length];
        const eski = e.cift, yeni = sec.el; if (yeni.every(x => eski.includes(x))) return e;
        koy(eski, yeni); e._tohum = sec.T.tohum || 'tuz'; e._mlz = sec.T.mlz;
      } catch (x) { hataKaydi(x, 'akilli-hedef'); }
      return e;
    };
    baslatKanca('akilli-hedef-ipucu', _ob => function () {
      const r = _ob.apply(this, arguments);
      try { const s = bolumElSec(oyunDurumu.bolumNo); if (s._tohum && !window.__duel) setTimeout(() => { try { const c = s.cift.join('+'); const EK = { yakit: ['🚀 Roket yakıtı', '🚀 rocket fuel'], tuz: ['🧂 Tuz', '🧂 salt'], mlz: s._mlz ? [MLZ.BILGI[s._mlz].ad[0], MLZ.BILGI[s._mlz].ad[1].toLowerCase()] : null, yapi: s._yuk ? [s._yuk.ad + ' yükseltmesi', 'the ' + String((window.DIL_EN && DIL_EN.tam[s._yuk.ad]) || s._yuk.ad).toLowerCase() + ' upgrade'] : ['Yükseltme', 'upgrade'], su: ['💧 Su', '💧 water'], seker: ['🍬 Şeker', '🍬 sugar'], yag: ['🫒 Yağ', '🫒 oil'], asit: ['Asit önleyici', 'acid guard'], onarim: ['Onarım', 'the repair'] }[s._tohum]; const ms = (EK ? t(EK[0] + ' için ' + c + ' topla', 'Collect ' + c + ' for ' + EK[1]) : s._yeni ? t('🌱 Yeni sebze: ' + tohumAd(s._tohum) + '. ' + c + ' topla', '🌱 New vegetable: ' + tohumAd(s._tohum) + '. Collect ' + c) : t('🌱 ' + tohumAd(s._tohum) + ' için ' + c + ' topla', '🌱 Collect ' + c + ' for ' + tohumAd(s._tohum))).replace(/^[^\wÇĞİÖŞÜçğıöşü]+/, ''); window.pinBildir ? pinBildir(ms, 'hedef-' + c, 90000) : toastGoster(ms, 'emerald'); } catch (x) { } }, 1200); } catch (x) { }
      return r;
    });
  })();
  window.__bil = { TARIF, SEL };
})();
