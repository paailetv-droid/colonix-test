/* ColoniX — Serbest Bileşim: oyuncunun Tetris'te topladığı HER element ile laboratuvarda bileşim yapılır.
   Elementler periyodik tablodaki ailesine göre sınıflanır (aile → ürün türü → etki); adlandırılmış özel tarifler daha güçlüdür.
   Her sonuç koloni kaynağına (su/bitki/metal/kristal), gaza, enerjiye ya da tokluğa dönüşür. Durum: v3.bil = { anahtar: {n, ad} }. */
(function () {
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (tr, en) => EN() ? en : tr;
  const IC = () => window.__evIc, E = () => IC().E(), SEL = [];
  const Z = s => TUM_EL.indexOf(s) + 1;
  const kume = (...a) => new Set(a);
  const SOY = kume(2, 10, 18, 36, 54, 86, 118), ALKALI = kume(3, 11, 19, 37, 55, 87), TOPRAK = kume(4, 12, 20, 38, 56, 88), HALOJEN = kume(9, 17, 35, 53, 85, 117),
    YARI = kume(5, 14, 32, 33, 51, 52, 84), AMETAL = kume(1, 6, 7, 8, 15, 16, 34), SONRA = kume(13, 31, 49, 50, 81, 82, 83, 113, 114, 115, 116);
  function aile(s) {
    const z = Z(s); if (z > 118) return 'egzotik'; if (SOY.has(z)) return 'soy'; if (ALKALI.has(z)) return 'alkali'; if (TOPRAK.has(z)) return 'toprak'; if (HALOJEN.has(z)) return 'halojen';
    if (YARI.has(z)) return 'yari'; if (AMETAL.has(z)) return 'ametal'; if (z >= 89 && z <= 103) return 'aktinit'; if (z >= 57 && z <= 71) return 'lantanit'; if (SONRA.has(z)) return 'sonra'; return 'gecis';
  }
  const METAL = new Set(['alkali', 'toprak', 'gecis', 'sonra', 'lantanit']);
  /* Adlandırılmış tarifler (anahtar = sıralı simgeler). ip: defterde gösterilen ipucu. */
  const TARIF = {
    'H+O': { ad: ['Su', 'Water'], e: { su: 8 }, ip: ['Hidrojen + oksijen', 'Hydrogen + oxygen'] },
    'H+N': { ad: ['Amonyak (gübre)', 'Ammonia (fertilizer)'], e: { bitki: 9 }, ip: ['Azot + hidrojen', 'Nitrogen + hydrogen'] },
    'Cl+Na': { ad: ['Tuz', 'Salt'], e: { erzak: 3, tokluk: 10 }, ip: ['Alkali metal + halojen', 'Alkali metal + halogen'] },
    'C+H': { ad: ['Metan', 'Methane'], e: { gaz: 12 }, ip: ['Karbon + hidrojen', 'Carbon + hydrogen'] },
    'C+Fe': { ad: ['Çelik', 'Steel'], e: { metal: 11 }, ip: ['Demir + karbon', 'Iron + carbon'] },
    'O+Si': { ad: ['Cam', 'Glass'], e: { kristal: 11 }, ip: ['Silisyum + oksijen', 'Silicon + oxygen'] },
    'C+Li': { ad: ['Pil', 'Battery'], e: { enerji: 25 }, ip: ['Lityum + karbon', 'Lithium + carbon'] },
    'Ca+P': { ad: ['Vitamin', 'Vitamin'], e: { enerji: 30 }, ip: ['Kalsiyum + fosfor', 'Calcium + phosphorus'] },
    'C+H+O': { ad: ['Şeker', 'Sugar'], e: { tokluk: 30 }, ip: ['Karbon + hidrojen + oksijen', 'Carbon + hydrogen + oxygen'] },
    'K+N+O': { ad: ['Güherçile', 'Saltpeter'], e: { bitki: 14 }, ip: ['Potasyum + azot + oksijen', 'Potassium + nitrogen + oxygen'] },
    'Al+O': { ad: ['Seramik', 'Ceramic'], e: { kristal: 9, metal: 4 }, ip: ['Alüminyum + oksijen', 'Aluminium + oxygen'] },
    'C+Ca+O': { ad: ['Kireç', 'Lime'], e: { metal: 7, kristal: 5 }, ip: ['Kalsiyum + karbon + oksijen', 'Calcium + carbon + oxygen'] },
    'Mg+O': { ad: ['Magnezya', 'Magnesia'], e: { enerji: 15, kristal: 4 }, ip: ['Magnezyum + oksijen', 'Magnesium + oxygen'] },
    'Al+Fe': { ad: ['Termit', 'Thermite'], e: { metal: 14 }, ip: ['Alüminyum + demir', 'Aluminium + iron'] },
    'Cu+Sn': { ad: ['Bronz', 'Bronze'], e: { metal: 12 }, ip: ['Bakır + kalay', 'Copper + tin'] },
    'Ne': { ad: ['Neon ışığı', 'Neon light'], e: { kristal: 5, enerji: 10 }, ip: ['Soy gaz', 'Noble gas'] },
    'He': { ad: ['Helyum balonu', 'Helium balloon'], e: { kristal: 5, gaz: 6 }, ip: ['En hafif soy gaz', 'The lightest noble gas'] }
  };
  const TUR = {
    egzotik: { ad: ['Egzotik Çekirdek', 'Exotic Core'], e: { kristal: 10, gaz: 15 } },
    isik: { ad: ['Işık Tüpü', 'Light Tube'], e: { kristal: 4, enerji: 10 } },
    tuz: { ad: ['Cevher Tuzu', 'Ore Salt'], e: { metal: 5, kristal: 3, erzak: 1 } },
    alasim: { ad: ['Alaşım', 'Alloy'], e: { metal: 8 } },
    organik: { ad: ['Organik Bileşik', 'Organic Compound'], e: { bitki: 6, su: 3, tokluk: 8 } },
    cam: { ad: ['Cam/Seramik', 'Glass/Ceramic'], e: { kristal: 8 } },
    karma: { ad: ['Karışım', 'Mixture'], e: { su: 2, bitki: 2, metal: 2, kristal: 2 } }
  };
  const SAF = { metal: { metal: 3 }, ametal: { bitki: 3 }, H: { gaz: 5 }, diger: { kristal: 3 } };
  const anahtar = l => l.slice().sort().join('+');
  const formul = l => l.join('');
  function coz(l) { // → { id, ad, e, adli }
    const k = anahtar(l), T = TARIF[k]; if (T) return { id: k, ad: T.ad, e: Object.assign({}, T.e), adli: 1 };
    const f = l.map(aile); let tur, e;
    if (l.length === 1) { const s = l[0]; e = s === 'H' ? SAF.H : f[0] === 'egzotik' ? TUR.egzotik.e : f[0] === 'soy' ? TUR.isik.e : METAL.has(f[0]) || f[0] === 'aktinit' ? SAF.metal : f[0] === 'ametal' ? SAF.ametal : SAF.diger; tur = { ad: [`Saf ${ELEMENTLER[s].ad}`, `Pure ${ELEMENTLER[s].ad}`] }; }
    else {
      const has = a => f.some(x => a.includes(x)), mCnt = f.filter(x => METAL.has(x)).length;
      tur = has(['egzotik', 'aktinit']) ? TUR.egzotik : has(['soy']) ? TUR.isik : mCnt && has(['halojen', 'ametal']) ? TUR.tuz : mCnt === f.length ? TUR.alasim : has(['yari']) && f.includes('ametal') ? TUR.cam : f.every(x => x === 'ametal' || x === 'halojen') && f.some(x => x === 'ametal') ? TUR.organik : TUR.karma;
      e = Object.assign({}, tur.e);
    }
    const nadir = l.some(s => Z(s) > 56) ? 1.3 : 1; Object.keys(e).forEach(q => { e[q] = Math.max(1, Math.round(e[q] * nadir)); });
    return { id: k, ad: [`${tur.ad[0]} (${formul(l)})`, `${tur.ad[1]} (${formul(l)})`], e, adli: 0 };
  }
  const B = () => (v3.bil = (v3.bil && typeof v3.bil === 'object') ? v3.bil : {});
  const eAd = { su: ['su', 'water'], bitki: ['bitki', 'plants'], metal: ['metal', 'metal'], kristal: ['kristal', 'crystal'], gaz: ['gaz', 'gas'], enerji: ['enerji', 'energy'], tokluk: ['tokluk', 'fullness'], erzak: ['erzak', 'supplies'] };
  const etkiTxt = e => Object.entries(e).map(([q, n]) => `+${n} ${eAd[q][EN() ? 1 : 0]}`).join(' • ');
  function uygula(e) {
    const ev = E(), S = window.__kolIc && __kolIc.S();
    Object.entries(e).forEach(([q, n]) => {
      if (q === 'gaz') { const g = IC().gaz(); g.depo = Math.min(100, g.depo + n); }
      else if (q === 'enerji' || q === 'tokluk') ev[q] = Math.min(100, (ev[q] || 0) + n);
      else if (q === 'erzak') ev.erzak = (ev.erzak || 0) + n;
      else if (S && S.depo && q in S.depo) S.depo[q] += n;
    });
  }
  const sheet = h => { const el = document.getElementById('evSheet'); if (el) el.innerHTML = h; };
  let son = '';
  window.bilSec = s => { const i = SEL.indexOf(s); if (i >= 0) SEL.splice(i, 1); else if ((E().dolap[s] || 0) > 0) { if (SEL.length >= 3) SEL.shift(); SEL.push(s); } try { muzikMotoru.efektCal('kaydir'); } catch (x) { } bilesimPanel(); };
  window.bilKaristir = () => {
    const ev = E(); if (!SEL.length) return; const l = SEL.slice(); if (l.some(s => (ev.dolap[s] || 0) < 1)) { SEL.length = 0; return bilesimPanel(); }
    const r = coz(l), b = B(), kay = b[r.id] || (b[r.id] = { n: 0, ad: r.ad }); const usta = 1 + Math.min(.5, .1 * Math.floor(kay.n / 2)), yeni = kay.n === 0; const e = {}; Object.entries(r.e).forEach(([q, n]) => { e[q] = Math.max(1, Math.round(n * usta)); });
    l.forEach(s => { ev.dolap[s] -= 1; }); kay.n++; kay.ad = r.ad; uygula(e); try { IC().saatEkle(10); } catch (x) { } v3Yaz(); SEL.length = 0;
    son = `<div class="evK" style="border-color:#34d399"><b>${r.ad[EN() ? 1 : 0]}</b>${yeni ? ` <span style="color:#fde68a">${t('Yeni keşif!', 'New discovery!')}</span>` : ''}<div class="sub" style="color:#86efac">${etkiTxt(e)}${usta > 1 ? ` • ${t('ustalık', 'mastery')} ×${usta.toFixed(1)}` : ''}</div></div>`;
    try { muzikMotoru.efektCal('saf'); muzikMotoru.titret([20, 30, 20]); toastGoster(`${r.ad[EN() ? 1 : 0]}: ${etkiTxt(e)}`, 'emerald'); } catch (x) { hataKaydi(x, 'bil-ses'); }
    bilesimPanel();
  };
  window.bilDefter = () => {
    const b = B(), bul = Object.entries(b).filter(([, v]) => v.n > 0), kal = Object.entries(TARIF).filter(([k]) => !(b[k] && b[k].n));
    sheet(`<div class="evK"><b>${t('Bileşim Defteri', 'Compound Book')}</b><div class="sub" style="margin:4px 0;color:#b9b4f5">${t('Keşfedilen', 'Discovered')}: ${bul.length}</div>${bul.map(([k, v]) => `<div class="sub" style="color:#e9e6ff">${v.ad[EN() ? 1 : 0]} ×${v.n}</div>`).join('') || `<div class="sub">${t('Henüz bileşim yok.', 'No compounds yet.')}</div>`}</div>`
      + `<div class="evK"><b>${t('Keşfedilmemiş tarifler', 'Undiscovered recipes')}: ${kal.length}</b>${kal.map(([k, v]) => `<div class="sub" style="color:#8f8ab8">??? — ${v.ip[EN() ? 1 : 0]}</div>`).join('')}</div><button class="evB" onclick="bilesimPanel()" style="width:100%">${t('Dolaba dön', 'Back to locker')}</button>`);
  };
  window.bilesimPanel = () => {
    const e = E(), l = Object.entries(e.dolap).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]); SEL.splice(0, SEL.length, ...SEL.filter(s => (e.dolap[s] || 0) > 0));
    const r = SEL.length ? coz(SEL) : null, b = B(), bilinen = r && (r.adli || (b[r.id] && b[r.id].n));
    sheet(`<div class="evK"><b>${t('Element dolabı', 'Element locker')}</b><div class="sub" style="margin:4px 0;color:#b9b4f5">${t('Elementlere dokun (en çok 3), sonra karıştır.', 'Tap elements (up to 3), then mix.')}</div>
      <div class="evSat">${l.length ? l.map(([s, n]) => `<button type="button" class="evEl" style="${typeof blokStil === 'function' ? blokStil(s) : 'background:#446'}" data-sec="${SEL.includes(s) ? 1 : 0}" onclick="bilSec('${s}')" aria-label="${s}"><b>${n}</b></button>`).join('') : `<span class="sub">${t('Henüz element yok. Bölüm oyna.', 'No elements yet. Play a level.')}</span>`}</div></div>`
      + son + `<div class="evK"><b>${t('Tezgâh', 'Bench')}: ${SEL.join(' + ') || '—'}</b><div class="sub" style="color:#b9b4f5;margin:3px 0 6px">${r ? (bilinen ? r.ad[EN() ? 1 : 0] : t('Bilinmeyen karışım. Dene, ne çıkacak?', 'Unknown mixture. Try it!')) : t('Elementleri seç.', 'Pick elements.')}</div>
      <button class="evB" onclick="bilKaristir()" style="width:100%" ${r ? '' : 'disabled'}>${t('Karıştır', 'Mix')}</button><button class="evB" onclick="bilDefter()" style="width:100%;margin-top:6px;opacity:.9">${t('Bileşim Defteri', 'Compound Book')} (${Object.values(b).filter(v => v.n > 0).length})</button></div>`);
  };
  const css = document.createElement('style'); css.textContent = '.evEl[data-sec="1"]{outline:3px solid #fde68a;outline-offset:1px;transform:translateY(-2px)}'; document.head.appendChild(css);
  /* Bölüm sonu merak: dolapta henüz keşfedilmemiş adlı tarif yapılabiliyorsa tek satır ipucu. */
  yasamKanca('bil-ipucu', _y => function () {
    const once = oyunDurumu.aktifEkran === 'life'; _y.apply(this, arguments); if (once || window.__duel) return;
    try { const e = E(), b = B(), hz = Object.entries(TARIF).find(([k]) => !(b[k] && b[k].n) && k.split('+').every(s => (e.dolap[s] || 0) > 0));
      setTimeout(() => { try { toastGoster(hz ? t(`Laboratuvarda yeni bir bileşim deneyebilirsin: ${hz[1].ad[0]}.`, `You can try a new compound in the lab: ${hz[1].ad[1]}.`) : t('Dolaba yeni elementler geldi. Laboratuvarda karıştır.', 'New elements in the locker. Mix them in the lab.'), 'sky'); } catch (x) { } }, 2800); } catch (x) { hataKaydi(x, 'bil-ipucu'); }
  });
  window.__bil = { coz, aile, TARIF, SEL };
})();
