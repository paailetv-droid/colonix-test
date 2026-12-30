/* ColoniX — SERA İÇİ: ELEMENT TOHUMU (kullanıcı kararı 29 Ara). Madende toplanan iki element burada bilinmeyen bir bitkiye dönüşür.
   Tek düğme: hazır koza varsa "Kabuğu aç", boş yatak ve tohum varsa "Tohumu ek". Kahraman yatağa kendi yürür; kabuk gözünün önünde çatlar.
   Bulunan her tür arka rafta yaşar (keşif rafı); rafa dokununca defter açılır. Yiyecek burada yetişmez, o evdeki kutudadır.
   Veri ve çizim: js/37v0-tohum.js (ETB). Yürüyüş js/25b. Test: tests/sera.js, tests/tohum.js */
(function () {
  'use strict';
  const I = window.__evIc, K = window.__kolIc, B = window.ETB; if (!I || !K || !B) return;
  const G = id => document.getElementById(id), kasa = G('kozmosKasa'), W = 390, { E, cl } = I, SU_MAL = I.C.suMal, TAU = Math.PI * 2;
  const T2 = (tr, en) => window.dilAl && dilAl() === 'en' ? en : tr, seraLv = () => Math.max(1, B.lv()), SU = () => E().su | 0;
  let A = null, sec = -1, H = 480, YER = [], ZY = 200, k0 = 1, arka = null;
  /* oda ölçüsü ekrana göre: yataklar, raf ve zemin H'nin oranlarıyla yerleşir */
  function olcu(h) { H = h; ZY = Math.round(H * .45); k0 = cl(H / 480, .72, 1.12); const a = ZY + 26 * k0, b = ZY + (H - ZY) * .53; YER = [[74, a], [195, a], [316, a], [126, b], [264, b]]; arka = null; }
  const st = document.createElement('style'); st.textContent = `#seraIc{position:absolute;inset:0;z-index:100;background:#071013;display:none;flex-direction:column;color:#eafaf4;font-family:Figtree,system-ui,sans-serif}
#seraIc .sUst{display:flex;align-items:center;gap:8px;padding:10px 12px}#seraIc .sUst button{height:38px;padding:0 14px;border-radius:19px;border:1.5px solid rgba(148,214,204,.6);background:rgba(8,28,32,.92);color:#d3f5ec;font:800 14px Figtree,system-ui;cursor:pointer}
#seraIc .sTop{flex:1;font:800 13px Figtree;color:#eafaf4}#seraIc .sTop small{display:block;font:600 11px Figtree;color:#8fd0c4}
#seraIc .sSahne{position:relative;flex:none;height:calc(100% - 250px);min-height:180px;margin:0 6px;overflow:hidden;border-radius:16px;background:#0b171b}#seraIc canvas{width:100%;height:100%;display:block;touch-action:manipulation}
#seraIc .sHs{position:absolute;background:transparent;border:0;border-radius:14px;cursor:pointer;-webkit-tap-highlight-color:rgba(94,234,212,.2)}
#seraIc .sSheet{flex:1;min-height:0;overflow-y:auto;padding:12px 14px 8px;box-sizing:border-box}#seraIc .sB{display:block;width:100%;height:50px;border-radius:12px;border:0;background:linear-gradient(#7ee08c,#33a84f);color:#05260f;font:800 17px Figtree;cursor:pointer;box-shadow:0 3px 0 #1d6b32}
#seraIc .sSoz{padding:8px 4px;text-align:center;font:700 16px/1.35 Figtree;color:#fff}#seraIc .sSat{display:flex;align-items:center;gap:10px;min-height:46px;margin-top:8px;font:700 14px/1.3 Figtree;color:#bfe6dc}#seraIc .sSat span{flex:1;min-width:0}#seraIc .sSat img{width:40px;height:40px;flex:none}#seraIc .sSat b{color:#fff;font-size:15px}#seraIc .sSat i{flex:none;width:26px;height:26px;border-radius:7px}#seraIc .sS{flex:none;height:44px;padding:0 14px;border-radius:12px;border:1px solid #2f7a6d;background:#0c2a2a;color:#bff3e6;font:800 14px Figtree;cursor:pointer}
#seraAc{position:absolute;left:0;right:0;top:58px;bottom:0;z-index:6;display:none;flex-direction:column;background:#060d11;cursor:pointer;animation:sAcG .35s both}@keyframes sAcG{from{opacity:0}}#seraAc canvas{position:absolute;inset:0;width:100%;height:100%}
#seraAc .aK{position:absolute;left:0;right:0;bottom:0;box-sizing:border-box;height:250px;padding:0 18px calc(14px + env(safe-area-inset-bottom));text-align:center;display:flex;flex-direction:column;justify-content:flex-end;visibility:hidden}#seraAc.son .aK{visibility:visible}#seraAc.son .aK>*{animation:aKg .45s both}#seraAc.son .aK>*:nth-child(2){animation-delay:.08s}#seraAc.son .aK>*:nth-child(3){animation-delay:.16s}#seraAc.son .aK>*:nth-child(4){animation-delay:.24s}#seraAc.son .aK>*:nth-child(5){animation-delay:.34s}@keyframes aKg{from{opacity:0;transform:translateY(14px)}}
#seraAc .aN{font:800 13px Figtree;letter-spacing:.02em}#seraAc .aB{margin:2px 0 8px;font:800 26px/1.15 Unbounded,Figtree;color:#fff;text-wrap:balance}#seraAc .aE{display:flex;justify-content:center;align-items:center;gap:8px;font:700 14px Figtree;color:#c5d8dc}#seraAc .aE i{width:28px;height:28px;border-radius:7px;flex:none}#seraAc .aA{margin:12px 0 14px;font:800 17px Figtree;color:#ffd45e}#seraAc .aA small{display:block;margin-top:3px;font:700 13px Figtree;color:#9fe5d8}
#seraDef{position:absolute;left:0;right:0;top:58px;bottom:0;z-index:5;display:none;flex-direction:column;background:#081215}#seraDef .dU{display:flex;align-items:center;gap:10px;padding:8px 14px 10px}#seraDef .dU b{flex:1;font:800 18px Figtree;color:#fff}#seraDef .dU small{display:block;font:600 13px Figtree;color:#9fe5d8}#seraDef .dU button{height:42px;padding:0 16px;border-radius:21px;border:1.5px solid rgba(148,214,204,.6);background:#0c2426;color:#d3f5ec;font:800 14px Figtree;cursor:pointer}
#seraDef .dL{flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:0 12px 18px;align-content:start}#seraDef .dK{padding:6px 4px 9px;border-radius:12px;background:linear-gradient(#12272b,#0c1b1f);text-align:center}#seraDef .dK canvas{width:82px;height:88px;display:block;margin:0 auto}#seraDef .dK b{display:block;min-height:32px;font:700 13px/1.2 Figtree;color:#fff}#seraDef .dK small{font:700 12px Figtree}#seraDef .dK.yok b{color:#8ba4a9}
#seraDef .dX{grid-column:1/-1;display:flex;align-items:center;gap:14px;padding:10px 14px;text-align:left;background:linear-gradient(100deg,#1f1a0c,#0c2a2c)}#seraDef .dX canvas{margin:0;flex:none}#seraDef .dX b{min-height:0;font-size:16px}#seraDef .dX p{margin:4px 0 8px;font:600 13px/1.35 Figtree;color:#c9dcdc}#seraDef .dG{display:flex;align-items:center;gap:8px;font:800 16px Figtree;color:#ffd977}#seraDef .dG i,#seraDef .dG u{width:32px;height:32px;border-radius:8px;display:grid;place-items:center;text-decoration:none;font:800 16px Figtree}#seraDef .dG u{border:1.5px dashed rgba(255,217,119,.6);color:#ffd977}
#seraIc .sLab{display:flex;justify-content:center;margin-top:8px}
body.seraCat #kzBar,body.seraCat #toastKutusu,body.seraCat #pinSoz{visibility:hidden!important}
@media (prefers-reduced-motion:reduce){#seraAc,#seraAc.son .aK>*{animation:none}}`;
  document.head.appendChild(st);
  kasa.insertAdjacentHTML('beforeend', `<div id="seraIc" data-noemoji="1"><div class="sUst"><button type="button" id="seraCik" aria-label="Dışarı çık">‹ Dışarı</button><div class="sTop" id="seraBas"></div></div><div class="sSahne" id="seraSahne"><canvas id="seraCan" width="780" height="960"></canvas></div><div class="sSheet" id="seraSheet"></div><div id="seraDef"></div><div id="seraAc"><canvas id="seraAcC"></canvas><div class="aK" id="seraAcK"></div></div></div>`);
  const sheet = h => { G('seraSheet').innerHTML = h; }, elAdi = s => window.elAd ? elAd(s) : s, cip = s => `<i style="${blokStil(s)}"></i>`;

  /* ---------- arka plan (bir kez çizilir): cam kubbe, ardında kızıl gezegen; çelik kaburgalar, metal ızgara zemin ---------- */
  const mtl = (x, x0, y0, x1, y1, a = '#2c363d', b = '#a9b8c0', c = '#3d4a52') => { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(.38, b); g.addColorStop(.55, '#dbe6ea'); g.addColorStop(.7, b); g.addColorStop(1, c); return g; };
  function arkaCiz() {
    const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2; const x = c.getContext('2d'); x.scale(2, 2);
    const g = x.createLinearGradient(0, 0, 0, ZY); g.addColorStop(0, '#1b1530'); g.addColorStop(.42, '#5b2f48'); g.addColorStop(.78, '#b0604a'); g.addColorStop(1, '#e0a070'); x.fillStyle = g; x.fillRect(0, 0, W, ZY + 2);
    for (let i = 0; i < 60; i++) { const a = (i * 97.3) % W, b = ((i * 53.7) % 100) / 100 * ZY * .55; x.fillStyle = `rgba(255,255,255,${.75 - b / ZY})`; x.fillRect(a, b, i % 7 ? .9 : 1.5, i % 7 ? .9 : 1.5); }
    { const r = 30 * k0, X = 296, Y = ZY * .3, q = x.createRadialGradient(X - r * .4, Y - r * .4, 2, X, Y, r); q.addColorStop(0, '#ffe7c9'); q.addColorStop(.6, '#c98a72'); q.addColorStop(1, '#5b3345'); x.fillStyle = q; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); x.strokeStyle = 'rgba(255,225,190,.5)'; x.lineWidth = 2; x.beginPath(); x.ellipse(X, Y, r * 1.8, r * .34, -.3, 0, TAU); x.stroke(); }
    [['#7e4150', .72, 26, .021], ['#5c2c39', .84, 18, .034], ['#3d1c26', .95, 9, .06]].forEach(([r, y, a, f], z) => { x.fillStyle = r; x.beginPath(); x.moveTo(0, ZY); for (let i = 0; i <= W; i += 4) x.lineTo(i, ZY * y - (Math.sin(i * f + z * 2) * .5 + Math.sin(i * f * 2.7 + z) * .3 + Math.abs(Math.sin(i * f * .6 + z)) * .8) * a * k0); x.lineTo(W, ZY); x.fill(); });
    /* cam parlaması ve kaburgalar */
    x.fillStyle = 'rgba(150,226,214,.09)'; x.fillRect(0, 0, W, ZY); x.fillStyle = 'rgba(255,255,255,.07)'; [[20, 60], [150, 34], [250, 74]].forEach(([a, w]) => { x.beginPath(); x.moveTo(a + 40, 0); x.lineTo(a + 40 + w, 0); x.lineTo(a + w - 10, ZY); x.lineTo(a - 10, ZY); x.fill(); });
    const kab = (n, w) => { const X = u => W / 2 + n * (W / 2 + 18) * Math.sin(u * Math.PI / 2), Y = u => 8 + (ZY + 4) * (1 - Math.cos(u * Math.PI / 2)); [[w + 2.4, 'rgba(8,12,16,.75)'], [w, '#6c7b84'], [w * .4, '#dfe9ec']].forEach(([l, r]) => { x.strokeStyle = r; x.lineWidth = l; x.beginPath(); for (let i = 0; i <= 20; i++) x[i ? 'lineTo' : 'moveTo'](X(i / 20), Y(i / 20)); x.stroke(); }); }; [-.36, .36, -.72, .72, -1, 1].forEach((n, i) => kab(n, i > 3 ? 8 : 4)); kab(0, 4);
    [.4, .74].forEach(v => { [[3.6, 'rgba(8,12,16,.6)'], [2, '#8d9ca4']].forEach(([l, r]) => { x.strokeStyle = r; x.lineWidth = l; x.beginPath(); x.moveTo(0, ZY * v + 16); x.quadraticCurveTo(W / 2, ZY * v - 16, W, ZY * v + 16); x.stroke(); }); });
    /* zemin: ızgara levhalar, ortada ışıklı yol */
    const zg = x.createLinearGradient(0, ZY, 0, H); zg.addColorStop(0, '#1b262b'); zg.addColorStop(.5, '#35444b'); zg.addColorStop(1, '#1a2429'); x.fillStyle = zg; x.fillRect(0, ZY, W, H - ZY); x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 1.4; for (let i = -8; i <= 8; i++) { x.beginPath(); x.moveTo(W / 2 + i * 28, ZY); x.lineTo(W / 2 + i * 70, H); x.stroke(); x.strokeStyle = 'rgba(190,225,232,.07)'; x.beginPath(); x.moveTo(W / 2 + i * 28 + 1.3, ZY); x.lineTo(W / 2 + i * 70 + 1.6, H); x.stroke(); x.strokeStyle = 'rgba(0,0,0,.45)'; }
    for (let i = 0; i < 9; i++) { const y = ZY + Math.pow(i / 8.4, 1.7) * (H - ZY); x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); x.fillStyle = 'rgba(200,230,238,.06)'; x.fillRect(0, y + 1, W, 1); }
    { const q = x.createRadialGradient(W / 2, ZY + (H - ZY) * .45, 10, W / 2, ZY + (H - ZY) * .45, 210); q.addColorStop(0, 'rgba(170,235,225,.2)'); q.addColorStop(1, 'rgba(170,235,225,0)'); x.fillStyle = q; x.fillRect(0, ZY, W, H - ZY); }
    /* alt duvar bandı: boru ve su hattı */
    x.fillStyle = mtl(x, 0, ZY - 16, 0, ZY + 4, '#1a2227', '#59676e', '#151c20'); x.fillRect(0, ZY - 16, W, 20); x.fillStyle = mtl(x, 0, ZY - 24, 0, ZY - 17, '#0f3a4c', '#4aa3c4', '#0e3444'); x.fillRect(0, ZY - 24, W, 7); for (let i = 18; i < W; i += 59) { x.fillStyle = '#26323a'; x.fillRect(i, ZY - 26, 7, 11); x.fillStyle = '#93a4ad'; x.fillRect(i, ZY - 26, 7, 1.4); }
    /* asılı ışık rayı */
    x.fillStyle = mtl(x, 0, 22 * k0, 0, 28 * k0); x.fillRect(30, 22 * k0, W - 60, 5); [92, 195, 298].forEach(a => { x.fillStyle = '#1b2328'; x.beginPath(); x.moveTo(a - 24, 40 * k0); x.lineTo(a - 14, 27 * k0); x.lineTo(a + 14, 27 * k0); x.lineTo(a + 24, 40 * k0); x.fill(); x.fillStyle = '#f7e9ff'; x.fillRect(a - 21, 40 * k0 - 1, 42, 2.6); });
    /* keşif rafı */
    { const y = rafY(); x.fillStyle = 'rgba(6,14,18,.5)'; x.beginPath(); x.roundRect(8, y - 44 * k0, W - 16, 50 * k0, 8); x.fill(); x.strokeStyle = 'rgba(160,226,216,.35)'; x.lineWidth = 1; x.stroke(); x.fillStyle = mtl(x, 0, y, 0, y + 7); x.fillRect(4, y, W - 8, 6); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(4, y + 6, W - 8, 3); }
    const v = x.createRadialGradient(W / 2, H * .5, H * .3, W / 2, H * .5, H * .78); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); x.fillStyle = v; x.fillRect(0, 0, W, H); return c;
  }
  const rafY = () => ZY * .52, rafX = i => 22 + i * (W - 44) / 12;
  function rafCiz(x, ts) { const y = rafY(), KS = B.BX().k; B.SIRA.forEach((id, i) => { const v = KS[id], X = rafX(i), b = 40 * k0; if (v) { const r = B.resim({ id, a: v.a, b: v.b, h: v.h }, 1.4), w = b * 130 / 140; B.isi(x, X, y - 16 * k0, 17 * k0, B.renk(id), .16 + .05 * Math.sin(ts / 900 + i)); x.drawImage(r, X - w / 2, y - b + 2, w, b); } else { x.globalAlpha = .75; const r = B.siluet(id, 1), w = b * 130 / 140; x.drawImage(r, X - w / 2, y - b + 2, w, b); x.globalAlpha = 1; } }); }

  /* ---------- yatak: basınçlı metal kap, içinde toprak, kenarında durum ışığı ---------- */
  function yatak(x, i, ts) {
    const [cx, cy] = YER[i], n = B.yatak(), acik = i < n, q = acik && !(A.bek && A.bek.has(i)) /* ekim sahnesinde sırası gelmeyen yatak boş görünür */ ? B.BX().y[i] : null, s = (i > 2 ? 1.12 : 1) * k0, hz = B.hazir(q); x.save(); x.translate(cx, cy); x.scale(s, s);
    x.fillStyle = 'rgba(0,0,0,.42)'; x.beginPath(); x.ellipse(0, 25, 53, 9, 0, 0, TAU); x.fill();
    const g = x.createLinearGradient(-45, 0, 45, 0); ['#20292e', '#76868e', '#c9d6da', '#5b6a72', '#1c2428'].forEach((r, j) => g.addColorStop([0, .2, .33, .62, 1][j], acik ? r : ['#15191c', '#2b3236', '#444d52', '#242b2f', '#121618'][j])); x.fillStyle = g; x.beginPath(); x.moveTo(-45, 0); x.lineTo(-40, 21); x.ellipse(0, 21, 40, 8.5, 0, Math.PI, 0, true); x.lineTo(45, 0); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 1; x.beginPath(); x.ellipse(0, 9, 43, 9.5, 0, 0, Math.PI); x.stroke(); const lr = !acik ? '#39444a' : hz ? '#ffd45e' : q ? '#5eead4' : '#4b6a70', pu = hz ? .6 + .4 * Math.sin(ts / 260) : .85; x.strokeStyle = B.sf(lr, pu); x.lineWidth = 2.4; x.beginPath(); x.ellipse(0, 13.5, 42, 9, 0, .25, Math.PI - .25); x.stroke(); if (acik && q) { x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = B.sf(lr, pu * .3); x.lineWidth = 7; x.beginPath(); x.ellipse(0, 13.5, 42, 9, 0, .25, Math.PI - .25); x.stroke(); x.restore(); }
    x.fillStyle = acik ? '#dfe8eb' : '#4d575c'; x.beginPath(); x.ellipse(0, 0, 47, 12.5, 0, 0, TAU); x.fill(); x.fillStyle = acik ? '#4a565c' : '#23292c'; x.beginPath(); x.ellipse(0, .8, 44, 11, 0, 0, TAU); x.fill();
    if (!acik) { x.fillStyle = '#171c1f'; x.beginPath(); x.ellipse(0, 1.4, 41, 9.6, 0, 0, TAU); x.fill(); x.fillStyle = '#b9c8cc'; x.strokeStyle = '#b9c8cc'; x.lineWidth = 2; x.beginPath(); x.roundRect(-7, -5, 14, 10, 2); x.fill(); x.beginPath(); x.arc(0, -5, 4.4, Math.PI, 0); x.stroke(); x.font = '800 11px Figtree'; x.textAlign = 'center'; x.fillText(T2('Seviye ', 'Level ') + (i === 3 ? 3 : 5), 0, 40); x.restore(); return; }
    { const t = x.createRadialGradient(-8, -2, 3, 0, 1, 42); t.addColorStop(0, q && q.s ? '#4b3324' : '#6d4a33'); t.addColorStop(.7, q && q.s ? '#2c1c13' : '#43291b'); t.addColorStop(1, '#1c110b'); x.fillStyle = t; x.beginPath(); x.ellipse(0, 1.4, 41.5, 10, 0, 0, TAU); x.fill(); for (let j = 0; j < 26; j++) { const a = j * 2.4, r = Math.sqrt(j / 26); x.fillStyle = j % 3 ? 'rgba(20,10,6,.5)' : 'rgba(190,130,92,.5)'; x.beginPath(); x.ellipse(Math.cos(a) * r * 38, 1.4 + Math.sin(a) * r * 8.6, 1.5 + j % 3 * .5, 1, 0, 0, TAU); x.fill(); } }
    if (q && q.v) { x.save(); x.translate(0, 2); x.scale(1.25, 1.25); __bitkiCiz(x, q.v, q.buy / q.gerek, 0, 0, ts); x.restore(); }
    else if (q) { if (q.buy === 0) { x.save(); x.beginPath(); x.rect(-50, -40, 100, 42); x.clip(); x.translate(0, 0); B.tohumCiz(x, q, 12, ts); x.restore(); x.fillStyle = '#3a2417'; x.beginPath(); x.ellipse(0, 3.4, 17, 4.6, 0, 0, TAU); x.fill(); } else { x.save(); x.translate(0, 3); x.scale(.98, .98); B.koza(x, q, q.buy / q.gerek, hz ? .5 + .14 * Math.sin(ts / 300) : 0, ts, hz && (ts / 1000 + i * .37) % 1.9 < .5 ? 2.6 : 0); x.restore(); } }
    if (i === sec) { x.strokeStyle = '#fff0b8'; x.lineWidth = 1.8; x.setLineDash([6, 5]); x.lineDashOffset = -ts / 60; x.beginPath(); x.ellipse(0, 3, 54, 17, 0, 0, TAU); x.stroke(); x.setLineDash([]); }
    if (A.su && A.su.i === i) { for (let d = 0; d < 14; d++) { const u = (A.su.p * 1.6 + d * .618) % 1, a = d * 2.4; x.fillStyle = `rgba(170,228,255,${.9 - u * .4})`; x.beginPath(); x.ellipse(Math.cos(a) * 24, -60 + u * 60, 1.2, 3.4, 0, 0, TAU); x.fill(); } }
    x.restore();
  }
  function ciz(x, ts) {
    if (!arka) arka = arkaCiz(); x.drawImage(arka, 0, 0, W, H); const t = ts / 1000, lvl = seraLv();
    /* ışık huzmeleri, tozlar */
    x.save(); x.globalCompositeOperation = 'lighter'; [92, 195, 298].forEach((a, i) => { const y0 = 41 * k0, y1 = ZY + 34 * k0, g = x.createLinearGradient(0, y0, 0, y1), u = (.1 + lvl * .018) * (1 + .06 * Math.sin(t * 1.3 + i)); g.addColorStop(0, `rgba(226,190,255,${u * 2})`); g.addColorStop(1, 'rgba(190,240,255,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(a - 20, y0); x.lineTo(a + 20, y0); x.lineTo(a + 62, y1); x.lineTo(a - 62, y1); x.fill(); }); for (let i = 0; i < 16; i++) { const u = (t / 14 + i * .618) % 1, X = (i * 71 + Math.sin(t * .4 + i) * 16 + 390) % W, Y = ZY * 1.5 * (1 - u) + 30; x.fillStyle = `rgba(220,250,240,${Math.sin(u * Math.PI) * .5})`; x.beginPath(); x.arc(X, Y, .8 + i % 3 * .4, 0, TAU); x.fill(); } x.restore();
    rafCiz(x, ts);
    /* su deposu göstergesi: cam tüp */
    { const X = W - 24, Y = ZY - 78 * k0, h = 50 * k0, su = cl(SU() / 80, 0, 1); x.fillStyle = 'rgba(6,18,24,.75)'; x.beginPath(); x.roundRect(X, Y, 13, h, 6); x.fill(); const g = x.createLinearGradient(X, 0, X + 13, 0); g.addColorStop(0, '#1b6c96'); g.addColorStop(.4, '#8fdcff'); g.addColorStop(1, '#1b6c96'); x.save(); x.beginPath(); x.roundRect(X, Y, 13, h, 6); x.clip(); x.fillStyle = g; x.fillRect(X, Y + h * (1 - su) + Math.sin(t * 2) * .6, 13, h); x.restore(); x.strokeStyle = 'rgba(220,240,248,.7)'; x.lineWidth = 1.2; x.beginPath(); x.roundRect(X, Y, 13, h, 6); x.stroke(); }
    const kisi = () => { const a = A.av, sc = 1.9 * k0 * (.94 + (a.y - ZY) / (H - ZY) * .16); x.fillStyle = 'rgba(0,0,0,.34)'; x.beginPath(); x.ellipse(a.x, a.y + 1, 15 * sc, 4 * sc, 0, 0, TAU); x.fill(); try { K.cizAvatar(x, K.S().avatar, a.x, a.y, sc, a.dir, a.yur || 0, ts, false); } catch (e) { hataKaydi(e, 'sera-avatar'); } if (A.el) { x.save(); x.translate(a.x + a.dir * 20 * sc / 1.9, a.y - 50 * sc / 1.9 + Math.sin(t * 4)); B.tohumCiz(x, A.el, 8 * k0, ts); x.restore(); } }, onde = A.av.y >= YER[3][1] + 6;
    [0, 1, 2].forEach(i => yatak(x, i, ts)); if (!onde) kisi(); [3, 4].forEach(i => yatak(x, i, ts)); if (onde) kisi();
  }
  /* yürüyüş: arazi/ev ile aynı (js/25b) */
  const seraKis = (x, y) => ({ x: cl(x, 14, W - 14), y: cl(y, ZY + 58 * k0, H - 8) }); let SRD = null;
  const dunya = () => { SRD = icDunya({ OB: YER.slice(3).map(([cx, cy]) => [cx - 48 * k0, cy - 8 * k0, cx + 48 * k0, cy + 32 * k0]), sinir: seraKis }); };
  const onu = i => { const [cx, cy] = YER[i]; if (i < 3) return seraKis(cx + (i ? -46 : 46) * k0, ZY + 64 * k0); let h = seraKis(cx, cy + 44 * k0); if (SRD.dolu(h)) h = seraKis(cx, H - 8); return SRD.dolu(h) ? seraKis(cx, cy - 22 * k0) : h; };
  const seraYuru = (x, y) => { if (!A || A.top) return; const h = seraKis(x, y); if (SRD.dolu(h)) return; A.yol = SRD.yol({ x: A.av.x, y: A.av.y }, h); A.bitir = null; };
  icSurus(G('seraIc'), { A: () => A, engel: () => !A || !!A.top || !!A.def, kay: '#seraSheet', pencere: '#seraDef' });
  G('seraCan').onclick = ev => { if (!A || A.top) return; const r = G('seraCan').getBoundingClientRect(), y = (ev.clientY - r.top) / r.height * H; if (y > ZY) seraYuru((ev.clientX - r.left) / r.width * W, y); };
  function dongu(ts) {
    if (!A) return; A.raf = requestAnimationFrame(dongu); const dt = Math.min(.05, (ts - (A.son || ts)) / 1000); A.son = ts; icAdim(A, dt, SRD.kay); isAdim(ts); if (!A) return; if (A.su) { A.su.p += dt / 1.1; if (A.su.p >= 1) A.su = null; }
    if (A.ac) return acCiz(ts); if (A.def) return; const c = G('seraCan'), x = c.getContext('2d'), o = c.width / W; x.setTransform(o, 0, 0, o, 0, 0); ciz(x, ts);
  }
  function bas() { G('seraBas').innerHTML = `${T2('Sera', 'Greenhouse')} • ${T2('Seviye', 'Level')} ${seraLv()}<small>${T2(`Keşfedilen bitki: ${B.sayi()}/13`, `Plants found: ${B.sayi()}/13`)}</small>`; }
  function hs() {
    const s = G('seraSahne'); s.querySelectorAll('.sHs').forEach(b => b.remove()); const koy = (l, u, w, h, ad, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'sHs'; b.setAttribute('aria-label', ad); b.style.cssText = `left:${l / W * 100}%;top:${u / H * 100}%;width:${w / W * 100}%;height:${h / H * 100}%`; b.onclick = f; s.appendChild(b); };
    YER.forEach(([cx, cy], i) => koy(cx - 50, cy - 62 * k0, 100, 92 * k0, T2('Yatak ', 'Bed ') + (i + 1), () => { if (!A || A.top) return; sec = i; const h = onu(i); seraYuru(h.x, h.y); panel(); })); koy(6, rafY() - 46 * k0, W - 12, 56 * k0, T2('Keşif rafı', 'Discovery shelf'), () => seraDefter());
  }
  /* TEK düğme: önce çatlayan koza, sonra ekilecek tohum. Seçili yatak yalnız bilgi verir. */
  function panel() {
    if (!A || A.top) return; B.basla(); const hz = B.hazirN(), ek = B.ekN(), X = B.BX(), n = B.yatak(), q = sec >= 0 ? X.y[sec] : null, en = B.enYakin(); bas(); let h = '';
    if (hz) h = `<button class="sB" id="seraTop" onclick="seraAc()">${B.hazirSeb() ? T2('Topla', 'Harvest') : T2('Kabuğu aç', 'Open the pod')}</button>`;
    else if (ek) h = `<button class="sB" id="seraTop" onclick="seraEk()">${ek > 1 ? T2(`${ek} tohum ek`, `Plant ${ek} seeds`) : T2('Tohumu ek', 'Plant the seed')}</button>`;
    else h = `<div class="sSoz">${en ? n > X.y.slice(0, n).filter(Boolean).length ? T2('Boş yatak var. Laboratuvarda tohum yap.', 'A bed is empty. Make a seed in the lab.') : X.y.some(q => q && q.v && B.kalan(q) === en) ? T2(`${en} bölüm sonra hazır.`, `Ready in ${en} level${en > 1 ? 's' : ''}.`) : T2(`İçinde ne var? ${en} bölüm sonra çatlar.`, `What is inside? It cracks in ${en} level${en > 1 ? 's' : ''}.`) : T2('Yataklar boş. Laboratuvarda tohum yap.', 'The beds are empty. Make a seed in the lab.')}</div>`; if (!hz && !ek && X.y.slice(0, n).filter(Boolean).length < n) h += `<div class="sLab"><button class="sS" id="seraLab" onclick="seraEve('lab')">${T2('Laboratuvara git', 'Go to the lab')} ›</button></div>`;
    const son = X.t.find(q => q.v) || X.t[X.t.length - 1], sAd = q => { const s = I.TOHUM[q.v].sebze; return T2(s, (window.DIL_EN && DIL_EN.tam[s]) || s); }, w = (a, b) => `${cip(a)}${cip(b)}`;
    if (sec >= n) h += `<div class="sSat"><span>${T2(`Bu yatak sera seviye ${sec === 3 ? 3 : 5}’te açılır.`, `This bed opens at greenhouse level ${sec === 3 ? 3 : 5}.`)}</span></div>`;
    else if (q) h += `<div class="sSat">${w(q.a, q.b)}<span><b>${q.v ? sAd(q) : `${elAdi(q.a)} + ${elAdi(q.b)}`}</b><br>${q.v ? (B.hazir(q) ? T2('Hazır', 'Ready') : T2(`${B.kalan(q)} bölüm sonra hazır`, `Ready in ${B.kalan(q)} level${B.kalan(q) > 1 ? 's' : ''}`)) : B.hazir(q) ? T2('Kabuk çatlıyor', 'The pod is cracking') : T2(`${B.kalan(q)} bölüm sonra çatlar`, `Cracks in ${B.kalan(q)} level${B.kalan(q) > 1 ? 's' : ''}`)}</span></div>`;
    else if (!hz && ek) h += `<div class="sSat"><img alt="" src="${B.tohumUrl(son)}"><span><b>${elAdi(son.a)} + ${elAdi(son.b)}</b><br>${son.v ? T2(`${sAd(son)} tohumu`, `${sAd(son)} seed`) : T2('Ne çıkacağını kimse bilmiyor.', 'Nobody knows what will grow.')}</span></div>`;
    else if ((window.__kademeHepsi || evSuDepo()) && SU() < SU_MAL) h += `<div class="sSat"><span>${T2('Su bitti. Sulanan tohum 1 bölüm erken çatlar.', 'Out of water. A watered seed cracks 1 level sooner.')}</span><button class="sS" onclick="seraEve('dolap')">${T2('Su üret', 'Make water')} ›</button></div>`;
    sheet(h);
  }
  const ses = (a, b) => { try { muzikMotoru.efektCal(a); if (b) muzikMotoru.titret(b); } catch (x) { hataKaydi(x, 'sera-ses'); } };
  /* yatak sırası: arka soldan sağa, ön sağdan sola */
  const sirala = L => L.sort((a, b) => (a > 2) - (b > 2) || (a > 2 ? b - a : a - b));
  function yuruVar(s, i) { s.var = false; s.t0 = 0; s.b = performance.now(); A.yol = SRD.yol({ x: A.av.x, y: A.av.y }, onu(i)); A.bitir = () => { if (A && A.top === s) s.var = true; }; }
  /* EK: sonuç baştan kaydedilir; kahraman elindeki ışıklı tohumu yataklara tek tek bırakır */
  window.seraEk = () => {
    if (!A || A.top) return; const L = []; sirala(B.bosYatak()).forEach(i => { const q = B.ek(i); if (q) L.push({ i, q }); }); if (!L.length) return panel(); v3Yaz(); ses('kaydir', 12); sec = -1; A.bek = new Set(L.map(r => r.i)); A.top = { tip: 'ek', L, n: -1 }; sheet(`<div class="sSoz" role="status">${T2('Ekiyor…', 'Planting…')}</div>`); ileri();
  };
  /* AÇ: sıradaki hazır yatağa yürür, kabuk çatlar (tam ekran sahne) */
  window.seraAc = () => { if (!A || A.top) return; const X = B.BX(), L = sirala(X.y.slice(0, B.yatak()).map((q, i) => B.hazir(q) ? i : -1).filter(i => i >= 0)).map(i => ({ i })); if (!L.length) return panel(); ses('kaydir', 12); sec = -1; A.top = { tip: 'ac', L, n: -1 }; sheet(''); ileri(); };
  function ileri() { const s = A.top, r = s.L[++s.n]; if (!r) { A.top = null; A.bek = null; A.el = null; if (s.tip === 'ek') ses('saf', [20, 30, 20]); return panel(); } if (s.tip === 'ek') A.el = r.q; yuruVar(s, r.i); }
  function isAdim(ts) {
    const s = A.top; if (!s || A.ac) return; if (!s.var) { if (performance.now() - s.b < 7000) return; s.var = true; } const r = s.L[s.n]; if (!r) return; if (!s.t0) { s.t0 = ts; s.al = 0; }
    if (s.tip === 'ac' && !s.al && (B.BX().y[r.i] || {}).v) { if (ts - s.t0 > 420) { s.al = 1; const o = B.ac(r.i), a = I.TOHUM[o.q.v].sebze; v3Yaz(); ses('saf', 20); toastGoster(`+${o.n} ${T2(a, (window.DIL_EN && DIL_EN.tam[a]) || a)} • +${o.altin} ${T2('altın', 'gold')}`, 'emerald'); try { hudYenile(); } catch (x) { hataKaydi(x, 'sera-hud'); } } return; }
    if (s.tip === 'ac' && s.al) { if (ts - s.t0 > 900) ileri(); return; }
    if (s.tip === 'ac') { if (ts - s.t0 > 260) acBasla(r.i); return; }
    if (!s.al && ts - s.t0 > 380) { s.al = 1; A.bek.delete(r.i); A.el = null; if (r.q.s) A.su = { i: r.i, p: 0 }; ses('kaydir', 15); } if (ts - s.t0 > 860) ileri();
  }

  /* ---------- KABUK ÇATLIYOR: 0–1,5 sn çatlar, parçalar açılır, bitki 1,5–3,6 sn gözünün önünde büyür; dokununca sona atlar ---------- */
  function acBasla(i) {
    const r = B.bak(i); if (!r) return ileri(); const e = G('seraAc'), c = G('seraAcC'); e.className = ''; e.style.display = 'flex'; document.body.classList.add('seraCat'); /* sahne sırasında bildirim çıkmaz */ const h = `<div class="aN" style="color:${B.renk(r.q.id)}">${B.nad(r.q.id)}${r.q.h ? ` • ${B.hv(r.q.h)}` : ''}</div><div class="aB">${B.ad(r.q.id)}</div><div class="aE">${cip(r.q.a)}${elAdi(r.q.a)} + ${cip(r.q.b)}${elAdi(r.q.b)}</div><div class="aA">+${r.altin} ${T2('altın', 'gold')}<small>${r.gelir ? T2('Yeni bitki! Madende sera dengesini korur.', 'New plant! It protects the greenhouse balance in the mine.') : r.hy ? T2('Yeni görünüm rafta', 'New look on the shelf') : T2('Bu tür rafında var', 'Already on your shelf')}</small></div>`;
    const son = A.top.n >= A.top.L.length - 1; G('seraAcK').innerHTML = h + `<button class="sB" id="seraDev" type="button">${son ? T2('Devam', 'Continue') : T2('Sıradaki kabuk', 'Next pod')}</button>`;
    const b = c.getBoundingClientRect(), o = Math.min(2, window.devicePixelRatio || 1.5); c.width = Math.max(300, b.width * o); c.height = Math.max(200, b.height * o); A.ac = { r, i, t0: 0, w: b.width || 390, h: b.height || 360, o, sesi: 0, pr: Array.from({ length: 18 }, (_, k) => ({ a: -Math.PI * (k + .5) / 18 + (k % 3 - 1) * .12, v: 90 + (k * 47) % 110, d: (k * 1.7) % 6, s: 5 + k % 5 * 2.2 })) };
    G('seraDev').onclick = ev => { ev.stopPropagation(); if (!A || !A.ac) return; G('seraAc').style.display = 'none'; document.body.classList.remove('seraCat'); A.ac = null; try { hudYenile(); } catch (x) { hataKaydi(x, 'sera-hud'); } ileri(); }; ses('kaydir', [20, 60, 20, 60, 30]);
  }
  G('seraAc').onclick = () => { if (A && A.ac && !A.ac.bit) A.ac.t0 = -1; };
  function acCiz(ts) {
    const a = A.ac; if (a.t0 === 0) a.t0 = ts; if (a.t0 === -1) a.t0 = ts - 4200; const s = (ts - a.t0) / 1000, x = G('seraAcC').getContext('2d'), { w, h, r } = a, q = r.q, Y = (h - 250) * .93, k = Math.min((h - 250) / 158, w / 200), rn = B.renk(q.id), ac = cl((s - 1.5) / .9, 0, 1), by = cl((s - 1.6) / 1.9, 0, 1);
    x.setTransform(a.o, 0, 0, a.o, 0, 0); const g = x.createRadialGradient(w / 2, Y - 70 * k, 10, w / 2, Y - 70 * k, Math.max(w, h) * .8); g.addColorStop(0, '#1d3b42'); g.addColorStop(.5, '#0d1f26'); g.addColorStop(1, '#060d11'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    B.isi(x, w / 2, Y - 60 * k, 130 * k * (.5 + ac * .6), rn, .12 + ac * .22);
    /* toprak kabı */ x.fillStyle = 'rgba(0,0,0,.5)'; x.beginPath(); x.ellipse(w / 2, Y + 15 * k, 78 * k, 10 * k, 0, 0, TAU); x.fill(); x.fillStyle = mtl(x, w / 2 - 70 * k, 0, w / 2 + 70 * k, 0); x.beginPath(); x.ellipse(w / 2, Y + 4 * k, 70 * k, 13 * k, 0, 0, TAU); x.fill(); { const t = x.createRadialGradient(w / 2 - 12 * k, Y, 4, w / 2, Y + 2 * k, 62 * k); t.addColorStop(0, '#6d4a33'); t.addColorStop(1, '#1c110b'); x.fillStyle = t; x.beginPath(); x.ellipse(w / 2, Y + 3 * k, 63 * k, 10 * k, 0, 0, TAU); x.fill(); }
    const cat = cl(s / 1.5, 0, 1); x.save(); x.translate(w / 2, Y + 4 * k); x.scale(k, k);
    if (s < 1.62) { x.save(); x.scale(1.35, 1.35); x.globalAlpha = 1 - cl((s - 1.5) / .12, 0, 1); B.koza(x, q, 1, cat, ts, 1 + cat * cat * 7); x.restore(); }
    if (by > 0) { const e = 1 - Math.pow(1 - by, 3); B.ciz(x, q, e, ts); }
    /* kabuk parçaları: yerçekimiyle saçılır, toprakta kalmaz */ if (s > 1.5 && s < 3.2) { const u = s - 1.5; a.pr.forEach((p, i) => { const X = Math.cos(p.a) * p.v * u * .8, Yy = -48 + Math.sin(p.a) * p.v * u + 190 * u * u; if (Yy > 14) return; x.save(); x.globalAlpha = cl(1.7 - u, 0, 1); x.translate(X, Yy); x.rotate(p.d + u * 5); const E1 = ELEMENTLER[i % 2 ? q.a : q.b], z = p.s * .8, don = Math.cos(p.d + u * 7), yol = () => { x.beginPath(); x.moveTo(-z, 0); x.lineTo(-z * .35, -z * .85); x.lineTo(z * .7, -z * .7); x.lineTo(z, z * .25); x.lineTo(z * .1, z * .8); x.closePath(); }; x.scale(1, .35 + .65 * Math.abs(don)); x.save(); x.translate(1.2, 1.8); x.fillStyle = 'rgba(8,14,12,.85)'; yol(); x.fill(); x.restore(); const gg = x.createLinearGradient(-z, -z, z, z); gg.addColorStop(0, don > 0 ? E1.orta : '#3c3a30'); gg.addColorStop(1, don > 0 ? E1.alt : '#14130f'); x.fillStyle = gg; yol(); x.fill(); x.strokeStyle = B.sf(E1.ust, .55); x.lineWidth = .8; x.stroke(); x.restore(); }); }
    x.restore(); if (s > 1.42 && s < 2.2) { const f = s < 1.52 ? (s - 1.42) / .1 : 1 - (s - 1.52) / .68; B.isi(x, w / 2, Y - 55 * k, 190 * k, '#fff6da', .85 * f); }
    for (let i = 0; i < 18; i++) { const u = (ts / 5200 + i * .618) % 1; B.isi(x, w / 2 + Math.sin(i * 2.4 + ts / 1900) * w * .4, Y - u * h * .85, 4 + i % 3 * 2, i % 2 ? ELEMENTLER[q.a].ust : ELEMENTLER[q.b].ust, Math.sin(u * Math.PI) * .4 * (.3 + ac)); }
    if (s > 1.45 && !a.sesi) { a.sesi = 1; ses('saf', [40, 30, 90]); } if (s > 3.1 && !a.bit) { a.bit = 1; B.ac(a.i); v3Yaz(); bas(); G('seraAc').classList.add('son'); try { hudYenile(); } catch (e) { hataKaydi(e, 'sera-hud'); } }
  }

  /* ---------- DEFTER: 12 tür + 119 Çiçeği'nin gizli karışımı ---------- */
  window.seraDefter = () => {
    if (!A || A.top) return; const X = B.BX(), D = G('seraDef'), ip = B.ipucu(), cx = X.k.cx, iz = (window.vaelDurum && vaelDurum().iz) || 0;
    const kart = id => { const v = X.k[id]; return `<div class="dK${v ? '' : ' yok'}" data-id="${id}"><canvas width="164" height="176" data-c="${id}"></canvas><b>${v ? B.ad(id) : '?'}</b><small style="color:${B.renk(id)}">${v && v.hv.length ? v.hv.map(B.hv).join(', ') : B.nad(id)}</small></div>`; }, g = s => s ? `<i style="${blokStil(s)}"></i>` : '<u>?</u>';
    D.innerHTML = `<div class="dU"><b>${T2('Keşif defteri', 'Discovery book')}<small>${B.sayi() ? T2('Bitkilerin madende sera dengesini korur.', 'Your plants protect the balance in the mine.') : T2('Bitki bul, madende sera dengesini korusun.', 'Find plants to protect the balance in the mine.')}</small></b><button type="button" id="seraDefK">${T2('Kapat', 'Close')}</button></div><div class="dL"><div class="dK dX${cx ? '' : ' yok'}" data-id="cx"><canvas width="164" height="176" data-c="cx"></canvas><div><b>${B.ad('cx')}</b><p>${cx ? T2('Tek örneği senin seranda.', 'The only one lives in your greenhouse.') : ip[1] ? T2('Karışım tamam. Laboratuvarda birleştir.', 'The mix is known. Combine them in the lab.') : T2(`Vael’in izleri karışımı açar: ${iz}/10`, `Vael’s traces reveal the mix: ${iz}/10`)}</p><div class="dG">${g(ip[0])} + ${g(ip[1])}</div></div></div>${B.SIRA.filter(q => q !== 'cx').map(kart).join('')}</div>`;
    D.querySelectorAll('canvas').forEach(c => { const id = c.dataset.c, v = X.k[id], x = c.getContext('2d'); if (!v) x.globalAlpha = .9; x.drawImage(v ? B.resim({ id, a: v.a, b: v.b, h: v.h }) : B.siluet(id, 2, '#31545c'), 0, 0, 164, 176); });
    D.style.display = 'flex'; A.def = 1; document.body.classList.add('seraCat'); G('seraDefK').onclick = defKapat; ses('kaydir');
  };
  const defKapat = () => { G('seraDef').style.display = 'none'; document.body.classList.remove('seraCat'); if (A) { A.def = 0; panel(); } };
  window.seraOyna = () => { kapat(); try { kolonKapat(); } catch (x) { hataKaydi(x, 'sera-oyna'); } oynaBasla(); };
  window.seraEve = k => { const i = K.GZ(K.S().cur).plots.findIndex(p => p && p.t === 'ev' && p.born); if (i < 0) return; kapat(); evIcAc(i); setTimeout(() => { try { git(k); } catch (x) { hataKaydi(x, 'sera-eve'); } }, 350); };
  /* bölüm sonu kartından doğrudan seraya */
  window.kolonSeraGit = () => { kolonAc(); setTimeout(() => { try { const i = K.GZ(K.S().cur).plots.findIndex(p => p && p.t === 'sera' && p.born); if (i >= 0 && !A) seraGir(i); } catch (e) { hataKaydi(e, 'kolon-sera-git'); } }, 600); };
  window.seraPanel = panel;
  function boyutla() { const s = G('seraSahne'), w = s.clientWidth || W, h = s.clientHeight || 480; olcu(cl(Math.round(h / w * W), 250, 640)); const c = G('seraCan'), o = Math.min(2, window.devicePixelRatio || 1.5); c.width = Math.round(W * Math.max(1.5, o)); c.height = Math.round(H * Math.max(1.5, o)); dunya(); }
  window.seraGir = function (ip) {
    try { K.kapat(); } catch (x) { hataKaydi(x, 'sera-kapat'); }
    A = { raf: 0, son: 0, su: null, av: { x: 195, y: 400, dir: 1, yur: 0 }, yol: [], bitir: null, cubuk: null }; sec = -1; G('seraIc').style.display = 'flex'; G('seraDef').style.display = G('seraAc').style.display = 'none'; panel(); boyutla(); A.av.y = H - 14; hs(); A.raf = requestAnimationFrame(dongu); setTimeout(() => { if (!A || A.top) return; const h = H; boyutla(); if (H !== h) { A.av.y = Math.min(A.av.y, H - 8); hs(); } }, 420); if (window.analitik) analitik('sera_ici', { lv: seraLv() });
  };
  addEventListener('resize', () => { if (A && !A.ac) { boyutla(); const h = seraKis(A.av.x, A.av.y); A.av.x = h.x; A.av.y = h.y; A.yol = []; hs(); } });
  function kapat() { if (!A) return; document.body.classList.remove('seraCat'); cancelAnimationFrame(A.raf); A = null; G('seraIc').style.display = 'none'; G('seraAc').style.display = G('seraDef').style.display = 'none'; try { window.__kolYenile && window.__kolYenile(); } catch (x) { hataKaydi(x, 'sera-yenile'); } }
  G('seraCik').onclick = () => kapat(); window.seraKapat = kapat;
  window.__seraDurum = () => ({ av: A && A.av, acik: !!A, lv: seraLv(), sec, top: !!(A && A.top), ac: !!(A && A.ac), def: !!(A && A.def), H, YER });
})();
