/* ColoniX — Bileşim tezgâhı: dolaptaki H, C, O, N, P, K tüpleri, 2 yuvalı karışım ([A] + [B]).
   Sabit 6 çift: C+O Kızıl Kök • Mutfak | H+N Mavi Yosun • Gölet | P+K Kehribar Yosunu • Enerji | C+H Gaz +%25 • Lamba |
   O+K Frekans Bandı • Öncü-1 | C+K Kalkan İzi • Tetris. Her çift 2'şer element harcar. Diğer çiftler tepkimesizdir (harcanmaz). */
(function () {
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (tr, en) => EN() ? en : tr;
  const IC = () => window.__evIc, E = () => IC().E(), TUP = ['H', 'C', 'O', 'N', 'P', 'K'], ADET = 2, SEL = [];
  const gunNo = () => Math.floor(Date.now() / 864e5);
  const TARIF = {
    'C+O': { ad: ['Kızıl Kök', 'Red Root'], yer: ['Mutfak', 'Kitchen'], tohum: 'filiz' },
    'H+N': { ad: ['Mavi Yosun', 'Blue Algae'], yer: ['Gölet', 'Pond'], tohum: 'golet' },
    'K+P': { ad: ['Kehribar Yosunu', 'Amber Algae'], yer: ['Enerji', 'Energy'], tohum: 'isik' },
    'C+H': { ad: ['Gaz +%25', 'Gas +25%'], yer: ['Lamba', 'Lamp'], f: () => { const g = IC().gaz(); if (g.depo >= 99) return 'dolu'; g.depo = Math.min(100, g.depo + 25); } },
    'K+O': { ad: ['Frekans Bandı', 'Frequency Band'], yer: ['Öncü-1', 'Pioneer-1'], f: () => { const R = (v3.rk = v3.rk || { tarGun: -1, n: 0 }); R.bant = gunNo(); } },
    'C+K': { ad: ['Kalkan İzi', 'Shield Trace'], yer: ['Tetris', 'Tetris'], f: () => { v3.ek = v3.ek || {}; v3.ek.kalkan = (v3.ek.kalkan || 0) + 1; } }
  };
  const anahtar = l => l.slice().sort().join('+'), L = () => EN() ? 1 : 0;
  const sheet = h => { const el = document.getElementById('evSheet'); if (el) el.innerHTML = h; };
  let son = '';
  window.bilEtiket = c => `<div style="font:700 11px Figtree,system-ui;color:#fde68a;margin:2px 0 8px">${t('İhtiyaç', 'Needs')}: ${c}</div>`;
  window.bilSec = s => { const i = SEL.indexOf(s); if (i >= 0) SEL.splice(i, 1); else if ((E().dolap[s] || 0) >= 1) { if (SEL.length >= 2) SEL.shift(); SEL.push(s); } son = ''; try { muzikMotoru.efektCal('kaydir'); } catch (x) { } bilesimPanel(); };
  window.bilKaristir = () => {
    if (SEL.length < 2) return; const ev = E(), l = SEL.slice(), T = TARIF[anahtar(l)]; if (!T) return;
    const ek = l.filter(s => (ev.dolap[s] || 0) < ADET); if (ek.length) { try { muzikMotoru.titret(30); } catch (x) { } return toastGoster(t(`Tetris'te ${ek.map(s => '+' + (ADET - (ev.dolap[s] || 0)) + ' ' + s).join(' • ')}`, `In Tetris: ${ek.map(s => '+' + (ADET - (ev.dolap[s] || 0)) + ' ' + s).join(' • ')}`), 'amber'); }
    if (T.f && T.f() === 'dolu') return toastGoster(t('Depo zaten dolu.', 'Tank is already full.'), 'sky');
    if (T.tohum) { const n = window.dgVerim ? Math.max(1, Math.round(2 * dgVerim())) : 2; ev.tohum[T.tohum] = (ev.tohum[T.tohum] || 0) + n; ev.rec[T.tohum] = 1; }
    l.forEach(s => { ev.dolap[s] -= ADET; }); try { IC().saatEkle(15); } catch (x) { } v3Yaz(); SEL.length = 0;
    son = `<div class="sub" style="color:#86efac;margin-bottom:6px">${T.ad[L()]} ✓</div>`;
    try { muzikMotoru.efektCal('saf'); muzikMotoru.titret([20, 30, 20]); toastGoster(`${T.ad[L()]} • ${T.yer[L()]}`, 'emerald'); } catch (x) { hataKaydi(x, 'bil-ses'); }
    bilesimPanel();
  };
  window.bilesimPanel = () => {
    const e = E(), k = anahtar(SEL), T = SEL.length === 2 ? TARIF[k] : null;
    const onizle = SEL.length < 2 ? t('İki tüp seç.', 'Pick two tubes.') : T ? `${SEL.join('+')} → ${T.ad[L()]} • ${T.yer[L()]}` : `${SEL.join('+')} → ${t('tepkime yok', 'no reaction')}`;
    sheet(`<div class="evK"><b>${t('Element dolabı', 'Element locker')}</b><div class="evSat" style="margin-top:6px">${TUP.map(s => { const n = e.dolap[s] || 0; return `<button type="button" class="evEl" style="${typeof blokStil === 'function' ? blokStil(s) : 'background:#446'};${n ? '' : 'opacity:.4'}" data-sec="${SEL.includes(s) ? 1 : 0}" onclick="bilSec('${s}')" aria-label="${s}"><b>${n}</b></button>`; }).join('')}</div></div>`
      + `<div class="evK">${son}<div style="display:flex;align-items:center;gap:8px"><span class="evSlot">${SEL[0] || '·'}</span><b>+</b><span class="evSlot">${SEL[1] || '·'}</span></div><div class="sub" style="margin:6px 0;color:#e9e6ff">${onizle}</div>`
      + `<button class="evB" onclick="bilKaristir()" style="width:100%" ${T ? '' : 'disabled'}>${t('Karıştır', 'Mix')}</button></div>`);
  };
  const css = document.createElement('style'); css.textContent = '.evEl[data-sec="1"]{outline:3px solid #fde68a;outline-offset:1px;transform:translateY(-2px)}.evSlot{display:inline-flex;width:44px;height:44px;align-items:center;justify-content:center;border-radius:10px;border:2px dashed rgba(255,255,255,.3);font:800 18px Figtree,system-ui;color:#fde68a}'; document.head.appendChild(css);
  /* Bölüm sonu: dolap bir çifte yetiyorsa tek satır ipucu. */
  yasamKanca('bil-ipucu', _y => function () {
    const once = oyunDurumu.aktifEkran === 'life'; _y.apply(this, arguments); if (once || window.__duel) return;
    try { const e = E(), hz = Object.entries(TARIF).find(([k]) => k.split('+').every(s => (e.dolap[s] || 0) >= ADET));
      if (hz) setTimeout(() => { try { toastGoster(t(`Laboratuvarda dene: ${hz[0].replace('+', '+')} → ${hz[1].ad[0]}.`, `Try in the lab: ${hz[0]} → ${hz[1].ad[1]}.`), 'sky'); } catch (x) { } }, 2800); } catch (x) { hataKaydi(x, 'bil-ipucu'); }
  });
  window.__bil = { TARIF, SEL };
})();
