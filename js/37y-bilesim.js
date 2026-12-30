/* ColoniX — ELEMENT DOLABI (kullanıcı kararı): her element bir cam tüp (js/37t3); toplandıkça dolar, harcandıkça iner, RAKAM YOK. Oyuncu dolu / az / boş görür.
   Altta tek liste: yapılabilenler parlak "Üret", elementi olmayanlar soluk "Üret" (dokununca satırda tek cümle: "Karbon bitti, madende topla."). Rakam yalnız üretilen üründe: "Depoda: 3".
   Maden malzemesinde element yetmezse "Üret" 3'lü paketi açar: 40 altın ya da 1 reklam (kullanıcı kararı, ZORLUK.ekonomi.malzemePaket). Element varsa üretmek bedava.
   Tarifler: H+O Su | C+H Gaz +%1 (asıl gaz metan dalışından) | maden malzemeleri: C+K Kalkan, P+Cl Kara delik, H+Na Soğutucu, O+Cl Zaman kapsülü (js/28b) | P+K Enerji içeceği (günde 1, minibara girer) | Na+Cl Tuz ×3 (b15) | C+H+P Yağ (b21) | C+H+O Şeker ×2 (b42) | H+N+O Roket yakıtı (b50).
   Tuz, yağ ve şeker yemeğe kendiliğinden girer (js/37u ogun). Tohum YOK: sebzeler kendiliğinden filizlenir. Test: tests/bilesim.js, tests/tup.js */
(function () {
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (tr, en) => EN() ? en : tr;
  const IC = () => window.__evIc, E = () => IC().E(), ADET = 1; let sec = '', uyari = '', tupS = '', pk = ''; /* pk: 3'lü paketi açık satır */ // sec: gösterilen satır, uyari: soluk Üret'e basılan satır, tupS: dokunulan tüp
  const gunNo = () => Math.floor(Date.now() / 864e5), bolum = () => IC().bolumNo();
  const sebzeAd = id => { const s = IC().TOHUM[id].sebze; return EN() && window.DIL_EN ? (DIL_EN.tam[s] || s) : s; };
  /* maden malzemesi tarifi (js/28b): ZORLUK.malzeme */
  const mlz = k => ({ mlz: k, ad: MLZ.BILGI[k].ad, yer: MLZ.BILGI[k].is, b: ZORLUK.malzeme[k].b, depo: 1, sende: () => MLZ.stok(k), dolu: () => MLZ.stok(k) >= MLZ.ust, kac: () => MLZ.ust - MLZ.stok(k), f: () => { if (MLZ.stok(k) >= MLZ.ust) return 'mlz'; v3.ek[k] = MLZ.stok(k) + 1; } });
  const TARIF = {
    'H+O': { ad: ['Su Deposu', 'Water Tank'], yer: ['Duş • Sera', 'Shower • Greenhouse'], b: 11, dolu: () => (E().su | 0) >= (window.evSuCap ? evSuCap() : 100), kac: () => Math.ceil(((window.evSuCap ? evSuCap() : 100) - (E().su | 0)) / 20), f: () => { const e = E(), cap = window.evSuCap ? evSuCap() : 100; if ((e.su | 0) >= cap) return 'dolu'; e.su = Math.min(cap, (e.su | 0) + 20); } },
    'C+H': { ad: ['Ev gazı +%1', 'House gas +1%'], yer: ['Ocak • Lamba', 'Stove • Lamp'], dolu: () => IC().gaz().depo > 99 /* +%1 sığmıyorsa dolu: element boşa gitmez */, kac: () => Math.floor(100 - IC().gaz().depo), f: () => { const g = IC().gaz(); if (g.depo > 99) return 'dolu'; g.depo = Math.min(100, g.depo + 1); } },
    'C+K': mlz('kalkan'), 'Cl+P': mlz('kara'), 'H+Na': mlz('soguk'), 'Cl+O': mlz('zaman'),
    'K+P': { ad: ['Enerji içeceği', 'Energy drink'], yer: ['Minibar', 'Minibar'], mal: 1, sende: () => E().icS | 0, kac: () => 1, f: () => { const e = E(); if (e.icecek === gunNo()) return 'bugun'; e.icS = (e.icS | 0) + 1; e.icecek = gunNo(); } },
    'Cl+Na': { ad: ['Tuz', 'Salt'], yer: ['Mutfak', 'Kitchen'], b: 15, f: () => { const e = E(); e.tuz = (e.tuz || 0) + (window.dgVerim ? Math.max(1, Math.round(3 * dgVerim())) : 3); } },
    'C+H+P': { ad: ['Yağ', 'Oil'], yer: ['Mutfak', 'Kitchen'], b: 21, f: () => { const e = E(); e.yag = (e.yag || 0) + (window.dgVerim ? Math.max(1, Math.round(3 * dgVerim())) : 3); } },
    'H+N+O': { ad: ['Roket yakıtı', 'Rocket fuel'], yer: ['Öncü-1', 'Pioneer-1'], b: 50, dolu: () => ((v3.hk || {}).yakit | 0) >= 100, kac: () => Math.ceil((100 - ((v3.hk || {}).yakit | 0)) / 10), f: () => window.hkYakitEkle ? hkYakitEkle(10) : 'dolu' },
    'C+H+O': { ad: ['Şeker', 'Sugar'], yer: ['Mutfak', 'Kitchen'], b: 42, f: () => { const e = E(); e.seker = (e.seker || 0) + (window.dgVerim ? Math.max(1, Math.round(2 * dgVerim())) : 2); } }
  };
  const seraVar = () => { try { const K = window.__kolIc; return K.GZ(K.S().cur).plots.some(p => p && p.t === 'sera' && p.born); } catch (e) { return false; } };
  const yerOf = T => T.yer[L()], L = () => EN() ? 1 : 0, ad = T => T.ad[L()], anahtar = l => l.slice().sort().join('+');
  const tupler = () => ['H', 'C', 'O', 'N', 'P', 'K'].concat(bolum() >= 10 ? ['Na', 'Cl'] : []);
  /* GENİŞ DOLAP (kullanıcı kararı): üst raf tariflerin sekiz elementi; altında madende toplanan BÜTÜN elementler. Önce sıradaki yükseltmenin istediği, sonra en yeni toplanan. Kapalıyken bir raf, "Tüm elementler" ile hepsi. */
  let hepsiAcik = false, dar = false; window.dolapSira = n => tupler().concat(digerEl()).slice(0, n);
  const yukEl = () => { const o = {}; try { const K = window.__kolIc; K.GZ(K.S().cur).plots.forEach(p => { if (p && p.born && ZORLUK.yukselt[p.t] && K.lvOf(p) < 5) K.elMal(p.t, K.lvOf(p)).forEach(([x]) => { o[x] = o[x] || p.t; }); }); } catch (e) { hataKaydi(e, 'dolap-yuk'); } return o; };
  const digerEl = () => { const D = E().dolap, T0 = tupler(), Y = yukEl(), kz = v3.kesif || []; return [...new Set(kz.concat(Object.keys(D)))].filter(x => ELEMENTLER[x] && !T0.includes(x) && (D[x] > 0 || kz.includes(x))).sort((a, b) => !!Y[b] - !!Y[a] || (D[b] > 0) - (D[a] > 0) || kz.indexOf(b) - kz.indexOf(a)); };
  window.dolapHepsi = () => { hepsiAcik = !hepsiAcik; tupS = ''; try { muzikMotoru.efektCal('kaydir'); } catch (x) { hataKaydi(x, 'dolap-hepsi'); } bilesimPanel(); };
  const raf = L => `<div class="dlTup dlRaf">${L.map(s => tupHtml(s, { n: elde(s), is: `bilTup('${s}')` })).join('')}${'<span class="dlBos"></span>'.repeat((8 - L.length % 8) % 8)}</div>`;
  const rafHtml = () => { const L = digerEl(); if (!L.length || dar) /* bir tarife yönlendirilince tek raf: Üret hemen görünsün */ return raf(tupler()); return raf(tupler()) + raf(hepsiAcik ? L : L.slice(0, 8)) + (L.length > 8 ? `<button type="button" class="dlHep" id="dlHep" aria-expanded="${hepsiAcik}" onclick="dolapHepsi()">${hepsiAcik ? t('Daralt', 'Show less') : t(`Tüm elementler (${tupler().length + L.length})`, `All elements (${tupler().length + L.length})`)}</button>` : ''); };
  const kilit = T => T.b || 1, elde = s => E().dolap[s] || 0, eksik = (k, T) => k.split('+').filter(s => elde(s) < (T.mal || ADET));
  const sheet = h => { const el = document.getElementById('evSheet'); if (el) el.innerHTML = h; };
  const tarif = k => { const T = TARIF[k]; return T && !(T.gizli && T.gizli()) ? T : undefined; }; // gizli(): yalnız olay sırasında görünen reçete (js/37zy2)
  let son = '', sira = null, capa = null; // sira: açık paneldeki satır düzeni (üretince değişmez); capa: üretilen satır, ekranda olduğu yerde kalır
  /* tüpe dokun: element ne durumda, neye yarar */
  window.bilTup = s => { tupS = tupS === s ? '' : s; uyari = ''; try { muzikMotoru.efektCal('kaydir'); } catch (x) { hataKaydi(x, 'bil-tup'); } bilesimPanel(); };
  const tupBilgi = s => { const L1 = Object.entries(TARIF).filter(([k, T]) => k.split('+').includes(s) && !(T.gizli && T.gizli()) && (window.__kademeHepsi || bolum() >= kilit(T))).map(([, T]) => ad(T)), Y = yukEl()[s], YA = { ev: ['Ev yükseltmesi', 'House upgrade'], bahce: ['Türbin yükseltmesi', 'Turbine upgrade'], panel: ['Güneş paneli yükseltmesi', 'Solar panel upgrade'], kule: ['Su deposu yükseltmesi', 'Water tank upgrade'], sera: ['Sera yükseltmesi', 'Greenhouse upgrade'] }[Y]; if (YA) L1.unshift(YA[L()]); return `<div class="dlOn"><b>${elAd(s)}: ${elDurumAd(elde(s))}</b>${L1.length ? `<br>${L1.join(', ')}` : ''}</div>`; };
  window.bilTam = () => { dar = false; bilesimPanel(); }; // dolaba dokununca: bütün raflar
  /* dışarıdan bir tarif gösterilir (kalkan yolu, bölüm sonu kartı) */
  window.bilTarif = k => { sec = k; dar = true; uyari = tupS = ''; try { muzikMotoru.efektCal('kaydir'); } catch (x) { hataKaydi(x, 'bil-tarif'); } bilesimPanel(); };
  const elKare = (s, var_) => `<i class="rcEl" style="${typeof blokStil === 'function' ? blokStil(s) : 'background:#446'}" data-yok="${var_ ? 0 : 1}"></i>`;
  /* ilk kalkan üretilince ya da kaybedip kalkan için gelince (__kalkanDon, js/37zz9) aynı satırda sıradaki iş: bölümü oyna (dolap yeniden açılınca kalkar) */
  let kalkanOy = 0; const siradakiB = () => oyunDurumu.bolumNo + (v3.bitti === oyunDurumu.bolumNo ? 1 : 0);
  window.bilKalkanOyna = () => { if (Date.now() - kalkanOy < 500) return; kalkanOy = 0; evOyna(); }; // çift dokunma bölümü başlatmasın
  const kalkanDg = () => `<div class="rcOyna"><button type="button" class="evB" id="kalkanOyna" onclick="bilKalkanOyna()">${t(`Bölüm ${siradakiB()} oyna`, `Play level ${siradakiB()}`)}</button></div>`;
  function receteKart() {
    const acikMi = T => window.__kademeHepsi || bolum() >= kilit(T), hepsi = Object.entries(TARIF).map(([k, T]) => ({ k, T, el: k.split('+'), ac: acikMi(T), ek: eksik(k, T) })).filter(r => !(r.T.gizli && r.T.gizli()));
    const ac = hepsi.filter(r => r.ac).sort((a, b) => !!b.T.gizli - !!a.T.gizli || !b.ek.length - !a.ek.length); if (sira) { const y = r => { const i = sira.indexOf(r.k); return i < 0 ? 99 : i; }; ac.sort((a, b) => y(a) - y(b)); } sira = ac.map(r => r.k);
    const kl = hepsi.filter(r => !r.ac).sort((a, b) => kilit(a.T) - kilit(b.T)).slice(0, 2);
    const satir = r => { const dl = !!(r.T.dolu && r.T.dolu()), hz = !r.ek.length, al = !!r.T.mlz && !hz && !dl, pa = al && pk === r.k, uy = uyari === r.k && !hz, acik = !!adet && adet.k === r.k && hz && !dl;
      return `<div class="rcSat" data-hazir="${hz && !dl ? 1 : 0}" data-sec="${r.k === sec ? 1 : 0}" data-k="${r.k}"><span class="rcEs">${r.el.map(s => elKare(s, !r.ek.includes(s))).join('')}</span><span class="rcAd">${ad(r.T)}<small${uy ? ' class="rcUy" role="alert"' : ''}>${uy ? elYokYazi(r.ek.map(s => [s, elde(s)])) : r.T.yer[L()] + (r.T.sende && !r.T.depo ? ` • ${t('Sende', 'You have')} ${r.T.sende()}` : '')}${r.T.depo && !uy ? `<b class="rcDepo">${t('Depoda', 'In stock')}: ${r.T.sende()}</b>` : ''}</small></span>${dl && r.T.sonra ? `<button type="button" class="evB" onclick="${r.T.sonra}">${t('Sür', 'Apply')}</button>` : dl ? `<span class="rcDolu">${t('Dolu', 'Full')}</span>` : acik || pa ? '' : `<button type="button" class="evB${hz || al ? '' : ' rcSoluk'}" ${hz || al ? '' : 'aria-disabled="true"'} onclick="bilSec('${r.k}')">${t('Üret', 'Make')}</button>`}${acik ? adetDg(r) : pa ? paketDg(r) : r.k === 'C+K' && kalkanOy ? kalkanDg() : ''}</div>`; };
    return `<div class="rcTut"><div class="rcKart"><b class="rcBas">${t('Ne üretelim?', 'What shall we make?')}</b>${ac.map(satir).join('')}${kl.map(r => `<div class="rcSat rcKl"><span class="rcAd">${ad(r.T)}<small>${t('Bölüm', 'Level')} ${kilit(r.T)}</small></span></div>`).join('')}</div><svg class="rcEl2" viewBox="0 0 60 44" aria-hidden="true"><path d="M20 44V27c0-6 5-9 11-9h6c6 0 9 4 9 9v17z" fill="#5b9bd1"/><rect x="17" y="33" width="32" height="6" rx="3" fill="#e2ecf6"/><rect x="18" y="2" width="8.500" height="22" rx="4.200" fill="#3b4454"/><rect x="28" y="0" width="8.500" height="23" rx="4.200" fill="#475163"/><rect x="38" y="3" width="8.500" height="21" rx="4.200" fill="#3b4454"/><rect x="17" y="16" width="31" height="15" rx="7" fill="#343c4a"/></svg></div>`;
  }
  /* ADET (kullanıcı kararı): "Üret"e basınca satırın altında − adet + alanı açılır; adet seçilir, alttaki "Üret" hepsini birden üretir. Yalnız 1 tane yapılabiliyorsa sorulmaz. − / + basılı tutulunca hızlı sayar. */
  let adet = null, tut = 0, tuttu = 0; // adet: {k, n} açık seçici
  const enCok = (k, T) => Math.max(0, Math.min(T.kac ? T.kac() : T.dolu ? 1 : Infinity, ...k.split('+').map(s => Math.floor(elde(s) / (T.mal || ADET)))));
  const adetDg = r => { const m = enCok(r.k, r.T), n = adet.n = Math.max(1, Math.min(adet.n, m)), b = (y, ad_, k) => `<button type="button" class="rcArt" aria-label="${ad_}" ${k ? 'aria-disabled="true"' : ''} data-y="${y}" onclick="bilAdet(${y})" onpointerdown="bilTut(${y})" onpointerup="bilTut(0)" onpointerleave="bilTut(0)" onpointercancel="bilTut(0)">${y < 0 ? '−' : '+'}</button>`; return `<div class="rcAdet">${b(-1, t('Azalt', 'Fewer'), n <= 1)}<span class="rcSay"><b id="adetN" aria-live="polite">${n}</b><small>${t('En çok', 'Max')} ${m}</small></span>${b(1, t('Artır', 'More'), n >= m)}<button type="button" class="evB" id="adetUret" onclick="bilUret('${r.k}',bilAdetN())">${t('Üret', 'Make')}</button></div>`; };
  /* 3'LÜ PAKET: elementi yetmeyen oyuncu madende reklama mecbur kalmasın; altınla ya da reklamla kolonide hazırlanır */
  const PK = ZORLUK.ekonomi.malzemePaket, paketDg = r => `<div class="rcPak"><b>${t(`${PK.n} ${ad(r.T).toLocaleLowerCase('tr')} al`, `Get ${PK.n}: ${ad(r.T)}`)}</b><button type="button" class="evB" id="pkAltin" ${oyunDurumu.altin < PK.altin ? 'aria-disabled="true"' : ''} onclick="bilPaket('altin')">${t(`${PK.altin} altın`, `${PK.altin} gold`)}</button><button type="button" class="evB" id="pkReklam" onclick="bilPaket('reklam')">${t('Reklam izle', 'Watch an ad')}</button></div>`;
  const gorunsun = q => { const sh = document.getElementById('evSheet'), a = sh && sh.querySelector(q); if (a) { const f = a.getBoundingClientRect().bottom + 10 - Math.min(innerHeight, sh.getBoundingClientRect().bottom); if (f > 0) sh.scrollTop += f; } }; // en alttaki satırda alan ekrana sığsın
  window.bilPaket = nasil => {
    const k = pk, T = tarif(k); if (!T || !T.mlz) return;
    const ver = () => { v3.ek[T.mlz] = MLZ.stok(T.mlz) + PK.n; bilindi(k, T); pk = ''; v3Yaz(); };
    const ciz = () => { if (IC().icinde() && document.querySelector('#evSheet .rcKart')) { capa = k; try { bilesimPanel(); } finally { capa = null; } } };
    if (nasil === 'reklam') return reklamGoster(`+${PK.n} ${ad(T).toLocaleUpperCase(EN() ? 'en' : 'tr')}`, () => { ver(); ciz(); });
    if (oyunDurumu.altin < PK.altin) { try { muzikMotoru.titret(30); } catch (x) { hataKaydi(x, 'paket-tit'); } return toastGoster(t(`${PK.altin - oyunDurumu.altin} altın eksik`, `${PK.altin - oyunDurumu.altin} gold short`), 'amber'); }
    odulAl(() => { oyunDurumu.altin -= PK.altin; ver(); try { hudYenile(); ayarlariYaz(muzikMotoru.ayarlar); } catch (x) { hataKaydi(x, 'paket-altin'); } }, { bas: t('Artık senin', 'It is yours') }); ciz();
  };
  window.bilAdetN = () => adet ? adet.n : 1;
  const adimla = y => { const T = adet && tarif(adet.k), el = document.getElementById('adetN'); if (!T || !el) return false; const m = enCok(adet.k, T), n = Math.max(1, Math.min(m, adet.n + y)), oldu = n !== adet.n; adet.n = n; el.textContent = n; document.querySelectorAll('.rcArt').forEach(q => { const s = +q.dataset.y < 0 ? n <= 1 : n >= m; s ? q.setAttribute('aria-disabled', 'true') : q.removeAttribute('aria-disabled'); });
    try { el.animate(oldu ? [{ transform: 'scale(1.3)' }, { transform: 'none' }] : [{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], 130); muzikMotoru.titret(oldu ? 10 : 30); if (oldu) muzikMotoru.efektCal('kaydir'); } catch (x) { hataKaydi(x, 'bil-adet'); } return oldu; };
  window.bilAdet = y => { if (tuttu) { tuttu = 0; return; } adimla(y); };
  window.bilTut = y => { clearTimeout(tut); if (!y) return; tuttu = 0; const f = () => { tuttu = 1; if (adimla(y)) tut = setTimeout(f, 90); }; tut = setTimeout(f, 420); };
  window.bilSec = k => {
    const T = tarif(k); if (!T) return; if (enCok(k, T) < 2 || (!window.__kademeHepsi && bolum() < kilit(T))) return bilUret(k);
    adet = { k, n: 1 }; sec = k; uyari = pk = ''; try { muzikMotoru.efektCal('kaydir'); muzikMotoru.titret(10); } catch (x) { hataKaydi(x, 'bil-sec'); }
    capa = k; try { bilesimPanel(); } finally { capa = null; }
    gorunsun('.rcAdet');
  };
  window.bilUret = (k, n) => { capa = k; try { uret(k, Math.max(1, n | 0)); } finally { capa = null; } };
  const bilindi = (k, T) => { const ev = E(); if (T.mlz === 'kalkan' && (window.__kalkanDon || !(ev.yap || {})['C+K'])) kalkanOy = Date.now(); if (T.mlz === 'kalkan') { v3.kyOgr = 1; (v3.mlzG = v3.mlzG || {}).kalkan = 1; } (ev.yap = ev.yap || {})[k] = 1; }; // üretildi ya da alındı: rehber ve meteor bunu bilir
  function uret(k, n) {
    const ev = E(), T = tarif(k); if (!T) return; sec = k;
    if (!window.__kademeHepsi && bolum() < kilit(T)) return toastGoster(t(`Bölüm ${kilit(T)}'de açılır.`, `Unlocks at level ${kilit(T)}.`), 'sky');
    pk = ''; if (T.mlz && eksik(k, T).length) { pk = k; adet = null; uyari = ''; try { muzikMotoru.efektCal('kaydir'); muzikMotoru.titret(10); } catch (x) { hataKaydi(x, 'paket-ac'); } bilesimPanel(); return gorunsun('.rcPak'); }
    if (eksik(k, T).length) { uyari = k; try { muzikMotoru.titret(30); } catch (x) { hataKaydi(x, 'bil-tit'); } return bilesimPanel(); } uyari = '';
    if (T.f) { const r = T.f(); if (r === 'dolu') return toastGoster(t('Zaten dolu.', 'Already full.'), 'sky'); if (r === 'mlz') return toastGoster(t(`En çok ${MLZ.ust} tane. Önce madende kullan.`, `Up to ${MLZ.ust}. Use them in the mine first.`), 'sky'); if (r === 'bugun') return toastGoster(t('Bugün ürettin. Yarın yine.', 'Already made one today.'), 'sky'); }
    const duser = () => k.split('+').forEach(s => { ev.dolap[s] -= T.mal || ADET; }); duser(); let yapilan = 1; while (yapilan < n && !eksik(k, T).length && !(T.dolu && T.dolu()) && !(T.f && T.f())) { duser(); yapilan++; } adet = null;
    bilindi(k, T); try { const g0 = IC().gaz().depo; IC().saatEkle(15); if (k === 'C+H') IC().gaz().depo = g0; /* gaz üretirken lamba gazı düşmez: yazan +%1 tam gelir */ } catch (x) { hataKaydi(x, 'bil-saat'); } v3Yaz();
    son = (() => { const Q = { 'Cl+Na': 1, 'C+H+P': 1, 'C+H+O': 1, 'C+H': 1 }, d = Q[k] ? ["git('mutfak')", t('Mutfağa git', 'Go to the kitchen')] : T.mlz ? null : k === 'K+P' ? ["git('minibar')", t('Minibara git', 'Go to the minibar')] : k === 'H+O' && seraVar() ? ['evSeraya()', t('Seraya git', 'Go to greenhouse')] : null; return d ? `<button class="evB" style="width:100%;margin-top:8px" onclick="${d[0]}">${d[1]}</button>` : ''; })();
    try { muzikMotoru.efektCal('saf'); muzikMotoru.titret([20, 30, 20]); toastGoster(T.mlz ? `${ad(T)} +${yapilan} • ${t('madende kullan', 'use it in the mine')}` : `${ad(T)}${yapilan > 1 ? ' ×' + yapilan : ''} • ${yerOf(T)}`, 'emerald'); } catch (x) { hataKaydi(x, 'bil-ses'); }
    bilesimPanel();
  }
  window.bilesimPanel = () => {
    const sh = document.getElementById('evSheet'), yeni = !(sh && sh.querySelector('.rcKart')), st = yeni ? 0 : sh.scrollTop, satirY = () => { const o = capa && sh && sh.querySelector(`.rcSat[data-k="${capa}"]`); return o ? o.getBoundingClientRect().top : null; }, y0 = satirY();
    if (yeni) { sira = null; kalkanOy = 0; adet = null; uyari = tupS = son = pk = ''; hepsiAcik = false; } // yeni açılış: hazır olanlar yine en üstte
    const eski = {}; if (!yeni) sh.querySelectorAll('.dlTup .tup').forEach(q => { eski[q.dataset.el] = q.querySelector('u').style.height; });
    sheet(`${window.evBasHtml ? evBasHtml(t('Element dolabı', 'Element locker')) : ''}<div class="dlRc">${rafHtml()}${tupS ? tupBilgi(tupS) : ''}${receteKart()}${son}</div>`); if (st) sh.scrollTop = st;
    sh.querySelectorAll('.dlTup .tup').forEach(q => { const u = q.querySelector('u'), h = u.style.height, e0 = eski[q.dataset.el]; if (q.dataset.el === tupS) q.dataset.sec = 1; if (e0 && e0 !== h) { u.style.height = e0; void u.offsetHeight; u.style.height = h; } }); // harcanan element gözle görülür iner
    try { window.evAdimBas && evAdimBas('dolap'); } catch (x) { hataKaydi(x, 'bil-adim'); }
    /* üretilen satır parmağın altında kalır: üstteki kartlar değişse de liste kaymaz */
    const y1 = y0 == null ? null : satirY(); if (y1 != null && Math.abs(y1 - y0) > .5) { const rc = sh.querySelector('.dlRc'), f = y1 - y0; if (sh.scrollTop + f < 0) rc.style.paddingTop = -(sh.scrollTop + f) + 'px'; else { const ek = sh.scrollTop + f - (sh.scrollHeight - sh.clientHeight); if (ek > 0) rc.style.paddingBottom = ek + 'px'; } const y2 = satirY(); sh.scrollTop += y2 - y0; }
  };
  const css = document.createElement('style'); css.textContent = '#evIc .rcSat:has(.rcOyna,.rcAdet,.rcPak){flex-wrap:wrap}#evIc .rcPak{flex:0 0 100%;display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 6px}#evIc .rcPak b{flex:0 0 100%;font:800 15px Figtree,system-ui;color:#2a1604}#evIc .rcSat .rcPak .evB{flex:1 1 0;min-width:0;height:48px;margin:0;padding:0 6px}#evIc .rcPak #pkAltin[aria-disabled=true]{opacity:.45}#evIc .rcAdet{flex:0 0 100%;display:flex;align-items:center;gap:clamp(4px,2vw,8px);margin:4px 0 6px}#evIc .rcArt{flex:none;width:clamp(44px,13vw,50px);height:48px;border:2px solid #8a5f36;border-radius:12px;background:#fffaf0;color:#4a3318;font:800 28px/1 Figtree,system-ui;padding:0;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}#evIc .rcArt:active{background:#f0d9a8}#evIc .rcArt[aria-disabled=true]{opacity:.35}#evIc .rcSay{flex:none;min-width:56px;white-space:nowrap;text-align:center}#evIc .rcSay small{display:block;margin-top:3px;font:700 12px Figtree,system-ui;color:#6b5230}#evIc .rcSat .rcAdet #adetUret{flex:1;min-width:0;padding:0 6px;height:48px;margin:0}#evIc .rcOyna{flex:0 0 100%;margin-top:8px}#evIc .rcDepo{display:block;margin-top:2px;color:#7a3e0a;font:800 13px Figtree,system-ui}#evIc #adetN{display:block;font:800 24px/1 Unbounded,system-ui;color:#2a1604}#evIc .rcSat .rcOyna #kalkanOyna{width:100%;height:46px;margin:0;background:linear-gradient(#6ee787,#22a34a);color:#04260f;font-size:17px;box-shadow:0 3px 0 #0f6b2c}#evIc .rcDolu{flex:none;min-width:86px;text-align:center;color:#2f6b3c;font:800 14px Figtree,system-ui}#evIc .dlTup{display:grid;grid-template-columns:repeat(8,1fr);justify-items:center;row-gap:16px;margin:4px 0 12px}#evIc .dlRaf{position:relative;padding:8px 4px 0;border-radius:12px;background:linear-gradient(rgba(10,14,34,.55),rgba(26,32,66,.35))}#evIc .dlRaf .tup{position:relative;z-index:1;padding-bottom:9px;border-bottom:4px solid #8893a8;border-radius:0;width:100%;box-shadow:0 5px 6px -3px rgba(0,0,0,.55)}#evIc .dlRaf .tupCam{height:46px;width:20px}#evIc .dlRaf .tupEl{width:22px;height:22px}#evIc .dlTup.dlRaf{margin-bottom:8px;row-gap:12px}#evIc .dlBos{width:100%;align-self:end;height:4px;background:#8893a8;box-shadow:0 5px 6px -3px rgba(0,0,0,.55)}#evIc .dlHep{display:block;width:100%;min-height:44px;margin:0 0 12px;border-radius:12px;border:1.5px solid rgba(148,163,255,.45);background:rgba(40,48,110,.5);color:#dfe4ff;font:800 14px Figtree,system-ui}#evIc .dlOn{margin:0 0 12px;font:600 14px/1.4 Figtree,system-ui;color:#e9e6ff}#evIc .dlOn b{color:#fff}#evIc .rcSat .rcSoluk{opacity:.42;filter:saturate(.35)}#evIc .rcAd small.rcUy{color:#a3271b;font-weight:800}#evIc .rcTut{position:relative;padding-bottom:30px}#evIc .rcKart{background:linear-gradient(#fdf6e3,#efe2c2);border:5px solid #8a5f36;border-radius:10px;padding:14px 10px 22px;box-shadow:0 6px 16px rgba(0,0,0,.45);position:relative}#evIc .rcKart:before{content:"";position:absolute;top:-10px;left:50%;width:54px;height:14px;margin-left:-27px;border-radius:5px;background:linear-gradient(#dbe3ee,#7c8898)}#evIc .rcBas{display:block;text-align:center;color:#4a3318;font:800 15px Figtree,system-ui;margin-bottom:4px}#evIc .rcSat{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;min-height:56px;padding:5px 6px;border:0;border-top:1px solid rgba(90,60,25,.22);background:transparent;text-align:left;border-radius:0}#evIc .rcSat .evB{flex:none;min-width:76px;height:42px;margin-bottom:3px}#evIc .rcSat[data-hazir="1"]{background:rgba(34,150,80,.16)}#evIc .rcSat[data-sec="1"]{outline:2.5px solid #0f8f7e;outline-offset:-2px;border-radius:8px}#evIc .rcEs{display:flex;gap:3px;min-width:59px;flex:none}#evIc .rcEl{display:block;width:28px;height:28px;border-radius:5px;flex:none}#evIc .rcEl[data-yok="1"]{opacity:.38}#evIc .rcAd{flex:1;min-width:0;color:#33220e;font:800 15px/1.2 Figtree,system-ui}#evIc .rcAd small{display:block;font:600 13px/1.25 Figtree,system-ui;color:#6b5230}#evIc .rcKl{opacity:.6;min-height:40px}#evIc .rcEl2{position:absolute;left:50%;bottom:0;width:78px;height:57px;margin-left:-39px;pointer-events:none}'; document.head.appendChild(css);
  /* Kart düğmesi: koloni → ev → element dolabı (varsa sorulan tarif gösterilir) */
  window.bilDolabaGit = k => { try { kolonAc(); setTimeout(() => { try { const K = window.__kolIc, g = K.GZ(K.S().cur), i = g.plots.findIndex(q => q && q.t === 'ev' && q.born); if (i >= 0 && window.evIcAc) { evIcAc(i); setTimeout(() => { try { evDolapAc(k); } catch (x) { hataKaydi(x, 'bil-dolap'); } }, 700); } } catch (x) { hataKaydi(x, 'bil-dolap'); } }, 500); } catch (x) { hataKaydi(x, 'bil-dolap'); } };

  /* Akıllı hedef: 4. bölümden itibaren dolapta AZALAN temel element (ZORLUK.ekonomi.temelAz) hedef olur; azalan yoksa yeni bir element çifti gelir. Yeni sebzenin açıldığı bölümde hedef onun iki elementidir (js/37u TOHUM.mal) */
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
        { const g = window.tohumGizliHedef && !Object.values(IC().TOHUM).some(T => T.bolum === b) && !Object.values(ZORLUK.yukselt).some(q => q.b && q.b.includes(b)) && tohumGizliHedef(b); if (g) { koy(e.cift, g); e._tohum = 'cx119'; return e; } } // 10 iz tamam: 119 Çiçeği'nin karışımı madende çıkar (js/37v0)
        /* yükseltme takvimi (ZORLUK.yukselt): yazılı bölümde çift kesin gelir; kaçırılan/harcanan çift sonraki bölümlerde tamamlanır (art arda aynı çift gelmez) */
        const yp = window.kolonYukPlan ? kolonYukPlan(b) : null, onc = (bolumEl[b - 1] || {}).cift || [], SEB = Object.entries(IC().TOHUM), sebzeB = SEB.some(([, T]) => T.bolum === b);
        if (yp && (yp.plan || (!sebzeB && !yp.el.every(x => onc.includes(x)) && (b < 50 || b % 3 !== 0)))) { koy(e.cift, yp.el); e._tohum = 'yapi'; e._yuk = yp; return e; }
        const d = E().dolap, adaylar = [], ys = SEB.find(([, T]) => T.bolum === b);
        if (ys) { koy(e.cift, ys[1].mal.slice()); e._tohum = ys[0]; e._yeni = 1; return e; }
        /* Çeşitlilik (kullanıcı kararı): temel elementi bol olan oyuncuya aynı çift yeniden verilmez; maden yeni bir element çifti çıkarır (js/19). Yalnız azalan temel element hedef olur. */
        Object.entries(TARIF).forEach(([k, T]) => { const el = k.split('+'); if (el.length === 2 && (k === 'Cl+Na' || k === 'C+H' || (T.mlz && MLZ.stok(T.mlz) < ZORLUK.ekonomi.malzemeHedef)) && b >= kilit(T)) adaylar.push({ el, T: T.mlz ? { tohum: 'mlz', mlz: T.mlz } : { tohum: k === 'C+H' ? 'el' : 'tuz' }, az: Math.min(d[el[0]] || 0, d[el[1]] || 0) }); });
        const az2 = el => Math.min(...el.map(x => d[x] || 0));
        Object.entries(TARIF).forEach(([k, T]) => { const el = k.split('+'); if (b < kilit(T) || T.gizli) return; if (k === 'H+O') adaylar.push({ el, T: { tohum: 'su' }, az: az2(el) }); else if (el.length === 3) { const iki = el.slice().sort((x, y) => (d[x] || 0) - (d[y] || 0)).slice(0, 2); adaylar.push({ el: iki, T: { tohum: k === 'C+H+O' ? 'seker' : 'yag' }, az: az2(iki) }); } });  // su, şeker, yağ
        const azlar = adaylar.filter(a => a.az < ZORLUK.ekonomi.temelAz && !a.el.every(x => onc.includes(x))); if (!azlar.length) { e._kesif = 1; return e; }
        const en = Math.min(...azlar.map(a => a.az)), enler = azlar.filter(a => a.az === en), sec = enler[b % enler.length];
        const eski = e.cift, yeni = sec.el; if (yeni.every(x => eski.includes(x))) return e;
        koy(eski, yeni); e._tohum = sec.T.tohum; e._mlz = sec.T.mlz;
      } catch (x) { hataKaydi(x, 'akilli-hedef'); }
      return e;
    };
    baslatKanca('akilli-hedef-ipucu', _ob => function () {
      const r = _ob.apply(this, arguments);
      try { const s = bolumElSec(oyunDurumu.bolumNo); if (s._tohum && s._tohum !== 'el' && !window.__duel) setTimeout(() => { try { const c = s.cift.join('+'); const EK = { yakit: ['🚀 Roket yakıtı', '🚀 rocket fuel'], tuz: ['🧂 Tuz', '🧂 salt'], mlz: s._mlz ? [MLZ.BILGI[s._mlz].ad[0], MLZ.BILGI[s._mlz].ad[1].toLowerCase()] : null, yapi: s._yuk ? [s._yuk.ad + ' yükseltmesi', 'the ' + String((window.DIL_EN && DIL_EN.tam[s._yuk.ad]) || s._yuk.ad).toLowerCase() + ' upgrade'] : ['Yükseltme', 'upgrade'], su: ['💧 Su', '💧 water'], seker: ['🍬 Şeker', '🍬 sugar'], yag: ['🫒 Yağ', '🫒 oil'], asit: ['Asit önleyici', 'acid guard'], onarim: ['Onarım', 'the repair'], cx119: ['119 Çiçeği', 'the 119 Flower'] }[s._tohum]; const ms = (EK ? t(EK[0] + ' için ' + c + ' topla', 'Collect ' + c + ' for ' + EK[1]) : t('🌱 Yeni sebze: ' + sebzeAd(s._tohum) + '. ' + c + ' topla', '🌱 New vegetable: ' + sebzeAd(s._tohum) + '. Collect ' + c)).replace(/^[^\wÇĞİÖŞÜçğıöşü]+/, ''); window.pinBildir ? pinBildir(ms, 'hedef-' + c, 90000) : toastGoster(ms, 'emerald'); } catch (x) { } }, 1200); } catch (x) { }
      return r;
    });
  })();
  window.__bil = { TARIF };
})();
