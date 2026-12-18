/* ColoniX — EVİN İÇİ: bir göz odadan gelişen yaşam alanı + mini laboratuvar + deneme kutusu + yapı seviye görünümleri.
   Tasarım: tasarim/ev-ici.md. Klasik betik. Giriş: koloni → ev → girEv (js/25) → evIcAc(). Durum: v3.kol3.ev
   • Erzak: "Dünya'dan kalan erzak" sınırlı (6) ve azalır; bitmeye yakın laboratuvar/deneme kutusu anlam kazanır. Taze sebze sera/deneme kutusundan.
   • Uyku: ekran kararır, yeni gün: filiz büyür, enerji dolar. Yemek: tokluk. Dinç+tok → bölüm başında küçük süre bonusu.
   • Laboratuvar: dolaptan 3 element seç → doğru birleşim tohum verir (reçete duvarda). Dolap: bölümlerde toplanan elementler. */
(function () {
  'use strict';
  const K = window.__kolIc; if (!K) return;
  const G = id => document.getElementById(id), kasa = G('kozmosKasa');
  const TOHUM = {
    temel: { ad: 'Temel besin tohumu', sebze: 'Kök sebze', mal: ['C', 'O', 'H'], bolum: 1, tok: 45, not: 'Karbon, oksijen ve hidrojen: tüm besinlerin temeli.' },
    yaprak: { ad: 'Yapraklı yeşillik tohumu', sebze: 'Yeşillik', mal: ['N', 'H', 'O'], bolum: 1, tok: 40, not: 'Azot yaprak büyümesini sağlar; su (H + O) ile birleşir.' },
    domates: { ad: 'Domates tohumu', sebze: 'Domates', mal: ['N', 'P', 'K'], bolum: 4, tok: 50, not: 'Azot, fosfor, potasyum: gübrenin üç temel taşı (NPK).' },
    biber: { ad: 'Biber tohumu', sebze: 'Biber', mal: ['N', 'Ca', 'Mg'], bolum: 8, tok: 50, not: 'Kalsiyum meyveyi sağlamlaştırır, magnezyum yaprağı yeşertir.' },
    havuc: { ad: 'Havuç tohumu', sebze: 'Havuç', mal: ['P', 'K', 'C'], bolum: 12, tok: 55, not: 'Fosfor kök gelişimini, potasyum tatlılığı artırır.' }
  };
  const C = ZORLUK.ciftlik; Object.keys(TOHUM).forEach(k => { TOHUM[k].dk = C.bitki[k].dk; TOHUM[k].altin = C.bitki[k].altin; });
  const SIRA = Object.keys(TOHUM), ERZAK_BASLA = 6;
  const sureTxt = dk => { dk = Math.max(0, Math.ceil(dk)); return dk >= 60 ? Math.floor(dk / 60) + ' sa' + (dk % 60 ? ' ' + dk % 60 + ' dk' : '') : dk + ' dk'; };
  /* büyüme: k.buy = geçen dakika (gerçek zaman + bölüm/uyku/sulama hızlandırması), k.gerek = toplam dakika */
  function senk() { const e = (K.S().ev); if (!e) return; const n = Date.now(); e.kutu.forEach(k => { if (!k) return; if (k.gerek < 10) { k.buy = k.buy / k.gerek * TOHUM[k.id].dk; k.gerek = TOHUM[k.id].dk; } if (k.t == null) k.t = n; k.buy = Math.min(k.gerek, k.buy + Math.max(0, n - k.t) / 6e4); k.t = n; }); }
  const ilerlet = (k, dk) => { if (k && k.buy < k.gerek) k.buy = Math.min(k.gerek, k.buy + dk); };
  const kalan = k => Math.max(0, k.gerek - k.buy);
  const hasatAltin = (id, sera, lv) => Math.round(TOHUM[id].altin * (sera ? (C.seraLv[Math.min(4, (lv || 1) - 1)] || 1) : C.kutuCarpan));
  const bolumNo = () => (v3.zirve || 0) + 1;
  const E = () => { const st = K.S(); if (!st.ev) st.ev = { enerji: 70, tokluk: 60, t: Date.now(), erzak: ERZAK_BASLA, sebze: {}, dolap: { C: 3, O: 3, H: 4, N: 2, P: 1, K: 1 }, tohum: {}, kutu: [], uyku: 0, rec: {} }; return st.ev; };
  const evLv = () => { let m = 1; try { K.GZ(K.S().cur).plots.forEach(p => { if (p && p.t === 'ev' && p.born) m = Math.max(m, K.lvOf(p)); }); } catch (e) { hataKaydi(e, 'evlv'); } return m; };
  const seraN = () => { let n = 0; try { Object.values(K.S().gez).forEach(g => g.plots.forEach(p => { if (p && p.t === 'sera' && p.born) n++; })); } catch (e) { hataKaydi(e, 'seran'); } return n; };
  const kutuSayi = () => Math.min(6, 1 + seraN() * 3);
  const topla = o => Object.values(o).reduce((a, b) => a + b, 0);
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  function zamanDus() { const e = E(), dk = (Date.now() - (e.t || Date.now())) / 6e4; e.t = Date.now(); e.enerji = cl(e.enerji - Math.min(25, dk / 18), 0, 100); e.tokluk = cl(e.tokluk - Math.min(25, dk / 14), 0, 100); }
  window.__evIc = { TOHUM, SIRA, E, kutuSayi, evLv, seraN, topla, cl, C, senk, ilerlet, kalan, sureTxt, hasatAltin };
  window.__evDurum = () => ({ ev: E(), lv: evLv(), kutu: kutuSayi() });

  /* ---------- bölüm kancaları: dolap dolar, açlık/yorgunluk, filiz büyür, süre bonusu ---------- */
  yasamKanca('ev-dolap', _y => function () {
    const once = oyunDurumu.aktifEkran === 'life', d = oyunDurumu; _y.apply(this, arguments); if (once || window.__duel) return;
    try { const e = E(); zamanDus(); Object.entries(d.ilerleme || {}).forEach(([s, n]) => { if (n > 0 && ELEMENTLER[s]) e.dolap[s] = (e.dolap[s] || 0) + n; });
      e.tokluk = cl(e.tokluk - 6, 0, 100); e.enerji = cl(e.enerji - 8, 0, 100); senk(); e.kutu.forEach(k => { if (k) ilerlet(k, Math.max(2, k.gerek * C.bolumKesinti)); }); v3Yaz(); } catch (er) { hataKaydi(er, 'ev-dolap'); }
  });
  baslatKanca('ev-zindelik', _ob => function () {
    _ob(); try { const e = E(); zamanDus(); const b = (e.tokluk >= 40 ? 8 : 0) + (e.enerji >= 40 ? 8 : 0); if (b > 0 && !window.__duel) { oyunDurumu.kalanSure += b; oyunDurumu.evBonus = b; } else oyunDurumu.evBonus = 0; } catch (er) { hataKaydi(er, 'ev-bonus'); }
  });

  /* ---------- arayüz ---------- */
  const st = document.createElement('style'); st.textContent = `#evIc{position:absolute;inset:0;z-index:100;background:#0b0818;display:none;flex-direction:column;color:#e8e6ff;font-family:Figtree,system-ui,sans-serif}
#evIc .evUst{display:flex;align-items:center;gap:8px;padding:10px 12px}#evIc .evUst button{height:38px;padding:0 14px;border-radius:19px;border:1.5px solid rgba(253,230,138,.7);background:rgba(10,10,40,.88);color:#fde68a;font:800 14px Figtree,system-ui;cursor:pointer}
#evIc .evBar{flex:1;min-width:0}#evIc .evBar small{display:flex;justify-content:space-between;font:700 11px Figtree;color:#b9b4f5}#evIc .evBar i{display:block;height:7px;border-radius:4px;background:rgba(255,255,255,.12);overflow:hidden;margin-top:2px}#evIc .evBar i b{display:block;height:100%;border-radius:4px}
#evIc .evSahne{position:relative;flex:none;margin:0 6px}#evIc canvas{width:100%;display:block;border-radius:14px;touch-action:manipulation}
#evIc .evHs{position:absolute;background:transparent;border:0;border-radius:10px;cursor:pointer;-webkit-tap-highlight-color:rgba(253,230,138,.25)}
#evIc .evSheet{flex:1;min-height:0;overflow-y:auto;padding:10px 14px 18px}#evIc .evK{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:10px 12px;margin-bottom:8px}
#evIc .evB{height:42px;padding:0 16px;border-radius:12px;border:0;background:linear-gradient(#ffd25c,#f0a02c);color:#3a2605;font:800 14px Figtree;cursor:pointer;box-shadow:0 3px 0 #a8681a}#evIc .evB[disabled]{opacity:.4;box-shadow:none}
#evIc .evS{height:34px;padding:0 12px;border-radius:10px;border:1px solid #3b4a9a;background:#141a44;color:#fde68a;font:800 12px Figtree;cursor:pointer}
#evIc .evEl{position:relative;width:42px;height:42px;flex:none;border:0;border-radius:8px;cursor:pointer}#evIc .evEl b{position:absolute;right:-4px;bottom:-4px;min-width:17px;height:17px;border-radius:9px;background:#0b0818;border:1px solid #fde68a;color:#fde68a;font:800 10px Figtree;display:flex;align-items:center;justify-content:center}
#evIc .evSat{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}#evIc .evF{display:inline-flex;gap:6px;align-items:center}`;
  document.head.appendChild(st);
  kasa.insertAdjacentHTML('beforeend', '<div id="evIc" data-noemoji="1"><div class="evUst"><button type="button" id="evCik" aria-label="Dışarı çık">‹ Dışarı</button><div class="evBar"><small><span>Enerji</span><span id="evEn">0</span></small><i><b id="evEnB" style="background:#7dd3fc"></b></i></div><div class="evBar"><small><span>Tokluk</span><span id="evTk">0</span></small><i><b id="evTkB" style="background:#fbbf24"></b></i></div></div><div class="evSahne" id="evSahne"><canvas id="evCan" width="780" height="800"></canvas></div><div class="evSheet" id="evSheet"></div></div>');
  const W = 390, H = 400;
  let A = null; // açık oturum
  /* yerleşim: seviye 1 = tek oda (yatak yerde); seviye 2+ = asma kat yatak, dolap altta */
  function yerlesim(lv) {
    const loft = lv >= 2;
    return {
      yatak: loft ? { x: 8, y: 92, w: 150, h: 78, ax: 90 } : { x: 8, y: 236, w: 150, h: 96, ax: 80 },
      dolap: loft ? { x: 12, y: 176, w: 66, h: 156, ax: 60 } : { x: 12, y: 74, w: 62, h: 150, ax: 50 },
      pencere: { x: 90, y: loft ? 190 : 84, w: 78, h: 86, ax: 128 },
      recete: { x: 182, y: 74, w: 66, h: 84, ax: 214 },
      lab: { x: 166, y: 232, w: 104, h: 108, ax: 218 },
      mutfak: { x: 278, y: 226, w: 104, h: 116, ax: 318 },
      raf: { x: 262, y: 70, w: 118, h: 70, ax: 318 }
    };
  }
  const ETKT = { yatak: 'Yatak', dolap: 'Element dolabı', pencere: 'Pencere: deneme kutusu', recete: 'Tohum reçetesi', lab: 'Laboratuvar tezgâhı', mutfak: 'Mutfak', raf: 'Erzak rafı' };

  function rect(x, c, a, b, w, h, r) { x.fillStyle = c; x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r || 0) : x.rect(a, b, w, h); x.fill(); }
  function odaCiz(x, ts) {
    senk(); const e = E(), lv = A.lv, L = A.L, loft = lv >= 2, lux = lv >= 4, t = ts / 1000;
    // duvar
    const dc = lv >= 4 ? ['#d9c7a3', '#c9b48c'] : lv >= 2 ? ['#8a6444', '#6f4e34'] : ['#6b4a34', '#573a28'];
    const g = x.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, dc[0]); g.addColorStop(1, dc[1]); x.fillStyle = g; x.fillRect(0, 0, W, 262);
    x.strokeStyle = 'rgba(0,0,0,.14)'; x.lineWidth = 1; if (lv < 4) for (let i = 1; i < 9; i++) { x.beginPath(); x.moveTo(i * 44, 0); x.lineTo(i * 44, 262); x.stroke(); } else { x.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 9; i++) x.fillRect(i * 44 + 8, 0, 14, 262); }
    // zemin
    const fg = x.createLinearGradient(0, 262, 0, H); fg.addColorStop(0, lux ? '#7a5638' : '#5a3b26'); fg.addColorStop(1, lux ? '#5d3f29' : '#3f2819'); x.fillStyle = fg; x.fillRect(0, 262, W, H - 262);
    x.strokeStyle = 'rgba(0,0,0,.2)'; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(0, 270 + i * 20); x.lineTo(W, 270 + i * 20); x.stroke(); }
    rect(x, 'rgba(0,0,0,.28)', 0, 258, W, 6);
    if (lv >= 2) { rect(x, lux ? '#9b3a3a' : '#2f5d6b', 120, 340, 150, 40, 16); x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 2; x.beginPath(); x.roundRect(128, 346, 134, 28, 12); x.stroke(); }
    // pencere + uzay manzarası
    const P = L.pencere; x.save(); x.beginPath(); x.rect(P.x, P.y, P.w, P.h - 20); x.clip(); const sg = x.createLinearGradient(0, P.y, 0, P.y + P.h); sg.addColorStop(0, '#07051a'); sg.addColorStop(1, '#2b1747'); x.fillStyle = sg; x.fillRect(P.x, P.y, P.w, P.h);
    for (let i = 0; i < 14; i++) { const sx = P.x + ((i * 37) % P.w), sy = P.y + ((i * 53) % (P.h - 24)); x.fillStyle = `rgba(255,255,255,${.4 + .5 * Math.abs(Math.sin(t + i))})`; x.fillRect(sx, sy, 1.6, 1.6); }
    x.fillStyle = '#d8a66a'; x.beginPath(); x.arc(P.x + P.w - 18, P.y + 20, 11, 0, 7); x.fill(); x.fillStyle = 'rgba(80,30,20,.35)'; x.beginPath(); x.arc(P.x + P.w - 14, P.y + 24, 8, 0, 7); x.fill(); x.restore();
    x.strokeStyle = '#e8dcc6'; x.lineWidth = 4; x.strokeRect(P.x, P.y, P.w, P.h - 20); x.beginPath(); x.moveTo(P.x + P.w / 2, P.y); x.lineTo(P.x + P.w / 2, P.y + P.h - 20); x.stroke(); rect(x, '#e8dcc6', P.x - 6, P.y + P.h - 20, P.w + 12, 6, 2);
    if (lv >= 2) { x.fillStyle = lux ? 'rgba(180,70,70,.85)' : 'rgba(60,120,140,.8)'; x.beginPath(); x.moveTo(P.x - 6, P.y - 4); x.quadraticCurveTo(P.x + 12, P.y + 40, P.x - 6, P.y + P.h - 22); x.lineTo(P.x - 14, P.y + P.h - 22); x.lineTo(P.x - 14, P.y - 4); x.fill(); }
    // deneme kutusu (pencere önü, dışarıdaki kutuyla aynı)
    rect(x, '#6b4a2a', P.x + 14, P.y + P.h - 30, P.w - 28, 12, 3); rect(x, '#3b2414', P.x + 16, P.y + P.h - 32, P.w - 32, 5, 2);
    e.kutu.slice(0, 1).filter(Boolean).forEach(k => { const oran = cl(k.buy / k.gerek, 0, 1), h = 4 + oran * 22; x.strokeStyle = oran >= 1 ? '#86efac' : '#4ade80'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(P.x + P.w / 2, P.y + P.h - 32); x.quadraticCurveTo(P.x + P.w / 2 + Math.sin(t) * 2, P.y + P.h - 32 - h * .6, P.x + P.w / 2 + 2, P.y + P.h - 32 - h); x.stroke(); if (oran >= 1) { x.fillStyle = '#f87171'; x.beginPath(); x.arc(P.x + P.w / 2 + 2, P.y + P.h - 34 - h, 4, 0, 7); x.fill(); } else { x.fillStyle = '#4ade80'; x.beginPath(); x.ellipse(P.x + P.w / 2 + 6, P.y + P.h - 32 - h * .6, 6, 3, .5, 0, 7); x.fill(); } });
    // reçete panosu
    const R = L.recete; rect(x, '#e9dcb4', R.x, R.y, R.w, R.h, 4); x.strokeStyle = '#8a6a3a'; x.lineWidth = 2; x.strokeRect(R.x, R.y, R.w, R.h); x.fillStyle = '#5a4524'; x.font = '800 7.5px Figtree'; x.textAlign = 'center'; x.fillText('TOHUM REÇETESİ', R.x + R.w / 2, R.y + 13);
    SIRA.slice(0, 4).forEach((k, i) => { const acik = bolumNo() >= TOHUM[k].bolum; x.fillStyle = acik ? '#3a2c12' : '#9a8a64'; x.font = '700 8px Figtree'; x.fillText(acik ? TOHUM[k].mal.join('+') : '? ? ?', R.x + R.w / 2, R.y + 28 + i * 14); });
    rect(x, '#c0392b', R.x + R.w / 2 - 3, R.y - 3, 6, 6, 3);
    // erzak rafı
    const F = L.raf; rect(x, '#7a5636', F.x, F.y + 40, F.w, 6, 2); rect(x, '#7a5636', F.x, F.y + 4, F.w, 6, 2);
    for (let i = 0; i < ERZAK_BASLA; i++) { const var_ = i < e.erzak, cx = F.x + 10 + i * 18, cy = F.y + (i < 3 ? 4 : 40); if (var_) { rect(x, ['#c0562b', '#4a8f5a', '#b8932b'][i % 3], cx, cy - 22, 13, 22, 2); rect(x, '#e8e0cf', cx + 1, cy - 14, 11, 6, 1); } else { x.strokeStyle = 'rgba(255,255,255,.12)'; x.setLineDash([2, 3]); x.strokeRect(cx, cy - 22, 13, 22); x.setLineDash([]); } }
    if (loft) { [[F.x, F.y - 26, 60]].forEach(([a, b, w]) => { rect(x, '#7a5636', a, b, w, 5, 2); rect(x, '#4a8f5a', a + 6, b - 14, 10, 14, 3); rect(x, '#d9a441', a + 24, b - 12, 8, 12, 3); }); }
    // dolap: cam tüplerle
    const D = L.dolap; rect(x, '#4a3322', D.x, D.y, D.w, D.h, 6); rect(x, 'rgba(120,200,255,.14)', D.x + 5, D.y + 5, D.w - 10, D.h - 10, 4); x.strokeStyle = 'rgba(190,230,255,.5)'; x.lineWidth = 1.5; x.strokeRect(D.x + 5, D.y + 5, D.w - 10, D.h - 10);
    const els = Object.entries(e.dolap).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 9);
    els.forEach(([s, n], i) => { const cx = D.x + 14 + (i % 3) * 17, cy = D.y + 16 + Math.floor(i / 3) * 44, h = 12 + Math.min(20, n * 2), col = (ELEMENTLER[s] || {}).orta || '#8bd'; rect(x, 'rgba(255,255,255,.2)', cx - 5, cy, 10, 34, 5); rect(x, col, cx - 4, cy + 33 - h, 8, h, 4); x.fillStyle = 'rgba(255,255,255,.85)'; x.font = '700 7px Figtree'; x.textAlign = 'center'; x.fillText(s, cx, cy + 43); });
    // yatak
    const Y = L.yatak; if (loft) { rect(x, '#5a3b26', Y.x - 4, Y.y + Y.h - 6, Y.w + 24, 8, 2); rect(x, '#5a3b26', Y.x + 6, Y.y + Y.h, 6, 80, 1); rect(x, '#5a3b26', Y.x + Y.w, Y.y + Y.h, 6, 80, 1); x.strokeStyle = '#7a5636'; x.lineWidth = 3; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(Y.x + Y.w + 14, Y.y + Y.h + i * 16); x.lineTo(Y.x + Y.w + 26, Y.y + Y.h + i * 16); x.stroke(); } x.beginPath(); x.moveTo(Y.x + Y.w + 14, Y.y + Y.h); x.lineTo(Y.x + Y.w + 14, Y.y + Y.h + 80); x.moveTo(Y.x + Y.w + 26, Y.y + Y.h); x.lineTo(Y.x + Y.w + 26, Y.y + Y.h + 80); x.stroke(); }
    rect(x, '#3a2a1e', Y.x, Y.y + Y.h - 28, Y.w, 28, 4); rect(x, lux ? '#c0504d' : '#6a8fb8', Y.x + 4, Y.y + Y.h - 44, Y.w - 8, 22, 8); rect(x, '#f4efe2', Y.x + 8, Y.y + Y.h - 50, 34, 14, 7);
    if (A.uyku) { const u = cl(A.uyku.p, 0, 1); rect(x, '#e8c9a0', Y.x + 14, Y.y + Y.h - 56, 16, 14, 7); x.fillStyle = '#fde68a'; x.font = '800 14px Figtree'; x.textAlign = 'center'; for (let i = 0; i < 3; i++) { x.globalAlpha = .4 + .6 * Math.abs(Math.sin(t * 2 + i)); x.fillText('z', Y.x + 44 + i * 12, Y.y + Y.h - 62 - i * 12 - (t * 8 % 6)); } x.globalAlpha = 1; }
    // laboratuvar tezgâhı
    const B = L.lab; rect(x, '#8a6a46', B.x, B.y + 40, B.w, 10, 3); rect(x, '#5a3b26', B.x + 6, B.y + 50, 8, 56, 1); rect(x, '#5a3b26', B.x + B.w - 14, B.y + 50, 8, 56, 1);
    rect(x, 'rgba(160,220,255,.5)', B.x + 12, B.y + 10, 22, 30, 6); rect(x, '#7cf0b0', B.x + 14, B.y + 24, 18, 14, 5); const bub = Math.sin(t * 3) * 3; x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.arc(B.x + 23, B.y + 20 + bub, 2, 0, 7); x.fill();
    rect(x, 'rgba(255,200,160,.55)', B.x + 44, B.y + 18, 14, 22, 6); rect(x, '#ff9a6a', B.x + 46, B.y + 30, 10, 8, 4);
    if (lv >= 2) { rect(x, 'rgba(200,200,255,.45)', B.x + 66, B.y + 8, 24, 32, 12); rect(x, '#a78bfa', B.x + 68, B.y + 26, 20, 12, 8); rect(x, '#c0c8d6', B.x + 72, B.y - 6, 5, 14, 1); }
    if (A.lab) { const u = A.lab.p; x.save(); x.globalCompositeOperation = 'lighter'; const gg = x.createRadialGradient(B.x + 50, B.y + 28, 4, B.x + 50, B.y + 28, 60 * u + 10); gg.addColorStop(0, A.lab.ok ? 'rgba(134,239,172,.9)' : 'rgba(248,113,113,.7)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gg; x.fillRect(B.x - 20, B.y - 30, B.w + 40, 120); x.restore(); }
    // mutfak
    const M = L.mutfak; rect(x, '#5a4a3a', M.x, M.y + 30, M.w, 86, 4); rect(x, '#9aa1ad', M.x, M.y + 26, M.w, 8, 2); rect(x, '#2e2a30', M.x + 12, M.y + 6, 44, 20, 3); rect(x, '#d1d5db', M.x + 14, M.y + 2, 38, 6, 2);
    for (let i = 0; i < 2; i++) { x.fillStyle = A.pisir ? `rgba(255,${120 + i * 50},40,${.6 + .4 * Math.sin(t * 8 + i)})` : '#444'; x.beginPath(); x.arc(M.x + 24 + i * 22, M.y + 16, 6, 0, 7); x.fill(); }
    rect(x, '#3a3340', M.x + 60, M.y + 12, 30, 14, 3); if (A.pisir) { x.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 4; i++) { const r = ((t * .8 + i / 4) % 1); x.globalAlpha = 1 - r; x.beginPath(); x.arc(M.x + 28 + Math.sin(t * 2 + i) * 6, M.y - r * 40, 4 + r * 6, 0, 7); x.fill(); } x.globalAlpha = 1; }
    rect(x, '#2a2230', M.x + 8, M.y + 52, 44, 56, 3); rect(x, '#2a2230', M.x + 56, M.y + 52, 40, 56, 3); rect(x, '#c9a15a', M.x + 46, M.y + 74, 3, 12, 1); rect(x, '#c9a15a', M.x + 58, M.y + 74, 3, 12, 1);
    // lamba ışığı
    const gl = x.createRadialGradient(W / 2, 14, 6, W / 2, 14, 210); gl.addColorStop(0, lux ? 'rgba(255,230,170,.34)' : 'rgba(255,200,120,.28)'); gl.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = gl; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#3a3040'; x.lineWidth = 2; x.beginPath(); x.moveTo(W / 2, 0); x.lineTo(W / 2, 14); x.stroke(); x.fillStyle = '#ffe6a8'; x.beginPath(); x.arc(W / 2, 18, 6, 0, 7); x.fill();
    if (lux) { x.fillStyle = '#e8c15a'; x.fillRect(150, 20, 4, 18); x.beginPath(); x.moveTo(140, 20); x.lineTo(164, 20); x.lineTo(152, 8); x.closePath(); x.fill(); }
    // hotspot vurguları
    Object.keys(L).forEach(k => { const r = L[k]; x.strokeStyle = `rgba(253,230,138,${.18 + .12 * Math.sin(t * 2.4)})`; x.lineWidth = 1.5; x.setLineDash([5, 5]); x.beginPath(); x.roundRect(r.x, r.y, r.w, r.h, 8); x.stroke(); x.setLineDash([]); });
    // kaşif
    if (!(A.uyku && A.uyku.p > .1)) { const a = A.av; K.cizAvatar(x, K.S().avatar, a.x, a.y, 1.25, a.dir, a.yur, ts, !!A.pisir); }
    // gece örtüsü (uyku)
    if (A.uyku) { const p = A.uyku.p, k = p < .3 ? p / .3 : p > .75 ? (1 - p) / .25 : 1; x.fillStyle = `rgba(2,3,20,${.78 * cl(k, 0, 1)})`; x.fillRect(0, 0, W, H); }
  }
  function dongu(ts) {
    if (!A) return; A.raf = requestAnimationFrame(dongu);
    const a = A.av, dt = Math.min(.05, (ts - (A.son || ts)) / 1000); A.son = ts;
    if (A.hx != null) { const dx = A.hx - a.x; if (Math.abs(dx) < 3) { a.x = A.hx; a.yur = 0; const f = A.bitir; A.hx = null; A.bitir = null; if (f) f(); } else { a.dir = dx > 0 ? 1 : -1; a.x += Math.sign(dx) * 150 * dt; a.yur = (a.yur || 0) + dt; } }
    if (A.uyku) { A.uyku.p += dt / 3.2; if (A.uyku.p >= 1) { const f = A.uyku.bitti; A.uyku = null; f(); } }
    if (A.lab) { A.lab.p += dt / 1.4; if (A.lab.p >= 1) A.lab = null; }
    const c = G('evCan'), x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, W, H); odaCiz(x, ts);
    const e = E(); G('evEn').textContent = Math.round(e.enerji); G('evTk').textContent = Math.round(e.tokluk); G('evEnB').style.width = e.enerji + '%'; G('evTkB').style.width = e.tokluk + '%';
  }
  function hsKur() {
    const s = G('evSahne'); s.querySelectorAll('.evHs').forEach(b => b.remove());
    Object.entries(A.L).forEach(([k, r]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'evHs'; b.setAttribute('aria-label', ETKT[k]); b.style.cssText = `left:${r.x / W * 100}%;top:${r.y / H * 100}%;width:${r.w / W * 100}%;height:${r.h / H * 100}%`; b.onclick = () => git(k); s.appendChild(b); });
  }
  function git(k) {
    if (A.uyku || A.lab) return; const r = A.L[k]; A.hx = r.ax; A.av.y = 372; A.bitir = () => panel(k);
    sheet(`<div class="evK" style="text-align:center;color:#b9b4f5">${ETKT[k]}…</div>`);
  }
  const sheet = h => { G('evSheet').innerHTML = h; };
  const chip = (s, n, ek) => `<button type="button" class="evEl" style="${typeof blokStil === 'function' ? blokStil(s) : 'background:#446'}" ${ek || ''} aria-label="${s}">${n != null ? `<b>${n}</b>` : ''}</button>`;
  const malHtml = (mal, e) => { const c = {}; mal.forEach(s => c[s] = (c[s] || 0) + 1); return `<span class="evF">${Object.entries(c).map(([s, n]) => `<span style="color:${(e.dolap[s] || 0) >= n ? '#86efac' : '#fca5a5'};font-weight:800">${s}${n > 1 ? '×' + n : ''}</span>`).join(' + ')}</span>`; };

  function panel(k) {
    const e = E(); zamanDus();
    if (k === 'yatak') {
      sheet(`<div class="evK"><b>Yatak</b><div class="sub" style="margin:4px 0 8px;color:#b9b4f5">${e.enerji >= C.uykuEsik ? 'Yeterince dinçsin. Bölüm oynadıkça yorulursun; o zaman uyu.' : 'Uyursan enerjin dolar ve yeni bir gün başlar: bitkiler büyür (geri gelen her enerji için ' + C.uykuDk + ' dk).'}</div><button class="evB" onclick="evUyu()" style="width:100%" ${e.enerji >= C.uykuEsik ? 'disabled' : ''}>Uyu</button></div>`);
    } else if (k === 'mutfak') {
      const sb = topla(e.sebze);
      sheet(`<div class="evK"><b>Mutfak</b><div class="sub" style="margin:4px 0 8px;color:#b9b4f5">Dünya'dan kalan erzak: <b style="color:${e.erzak <= 2 ? '#fca5a5' : '#fde68a'}">${e.erzak}/${ERZAK_BASLA}</b>${e.erzak <= 2 ? ' — bitmek üzere. Laboratuvarda tohum üretip yetiştirmeye başla.' : '.'} Taze sebze: ${sb}.</div>
        <button class="evB" onclick="evYemek('erzak')" style="width:100%;margin-bottom:6px" ${e.erzak < 1 ? 'disabled' : ''}>Erzaktan yemek hazırla (+40 tokluk)</button>
        <button class="evB" onclick="evYemek('taze')" style="width:100%" ${sb < 2 ? 'disabled' : ''}>Taze yemek hazırla (2 sebze → +65 tokluk, +10 enerji)</button>
        <div class="sub" style="margin-top:8px;color:#b9b4f5">Tok ve dinç olmak bölüm başına küçük bir süre bonusu verir.</div></div>`);
    } else if (k === 'raf') {
      sheet(`<div class="evK"><b>Erzak rafı</b><div class="sub" style="margin:4px 0 8px;color:#b9b4f5">Dünya'dan getirilen konserveler: ${e.erzak}/${ERZAK_BASLA}. Her yemekte raf biraz boşalır.</div><button class="evS" onclick="evEsya()">Eşyalarım</button></div>`);
    } else if (k === 'dolap') {
      const l = Object.entries(e.dolap).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
      sheet(`<div class="evK"><b>Element dolabı</b><div class="sub" style="margin:4px 0;color:#b9b4f5">Bölümlerde topladığın elementler burada tüp tüp durur. Hangisi azsa sonraki bölümde ona odaklan.</div><div class="evSat">${l.length ? l.map(([s, n]) => chip(s, n)).join('') : '<span class="sub">Henüz element yok. Bölüm oyna.</span>'}</div></div>`);
    } else if (k === 'recete') {
      sheet(`<div class="evK"><b>Tohum reçetesi</b><div class="sub" style="margin:4px 0 8px;color:#b9b4f5">Üç elementi laboratuvarda birleştir: doğru reçete 2 tohum verir.</div>${SIRA.map(id => { const T = TOHUM[id], ac = bolumNo() >= T.bolum; return `<div style="padding:8px 0;border-top:1px solid rgba(255,255,255,.1);${ac ? '' : 'opacity:.5'}"><b>${ac ? T.ad : 'Bilinmeyen tohum'}</b><div>${ac ? malHtml(T.mal, e) + ' → 2 tohum' : 'Bölüm ' + T.bolum + "'de açılır"}</div>${ac ? `<div class="sub" style="color:#fbbf24">Büyüme ${sureTxt(T.dk)} • hasat ${hasatAltin(id, false)} altın (sera ${hasatAltin(id, true, 1)}+)</div>` : ''}${ac ? `<div class="sub" style="color:#b9b4f5">${T.not}</div>` : ''}</div>`; }).join('')}</div>`);
    } else if (k === 'lab') labPanel();
    else if (k === 'pencere') kutuPanel();
  }
  /* ---------- laboratuvar: 3 slotlu tezgâh ---------- */
  let tepsi = [];
  function labPanel() {
    const e = E(), l = Object.entries(e.dolap).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
    const kul = {}; tepsi.forEach(s => kul[s] = (kul[s] || 0) + 1);
    sheet(`<div class="evK"><b>Laboratuvar tezgâhı</b><div class="sub" style="margin:4px 0 6px;color:#b9b4f5">Dolaptan 3 element seç, sonra birleştir. Reçete duvarda asılı.</div>
      <div class="evSat" id="evTepsi" style="min-height:46px;padding:4px;border:1px dashed rgba(253,230,138,.5);border-radius:10px">${[0, 1, 2].map(i => tepsi[i] ? chip(tepsi[i], null, `onclick="evCikar(${i})"`) : '<span style="width:42px;height:42px;border:1px solid rgba(255,255,255,.15);border-radius:8px"></span>').join('')}</div>
      <div style="display:flex;gap:8px"><button class="evB" style="flex:1" onclick="evBirlestir()" ${tepsi.length < 3 ? 'disabled' : ''}>Birleştir</button><button class="evS" onclick="evTemizle()">Boşalt</button></div></div>
      <div class="evK"><b>Elementlerin</b><div class="evSat">${l.length ? l.map(([s, n]) => chip(s, n - (kul[s] || 0), `onclick="evEkle('${s}')"`)).join('') : '<span class="sub">Dolap boş. Bölüm oyna.</span>'}</div></div>
      <div class="evK"><b>Tohumların</b><div class="sub" style="color:#b9b4f5">${Object.entries(e.tohum).filter(([, n]) => n > 0).map(([id, n]) => `${TOHUM[id].ad} ×${n}`).join(' • ') || 'Henüz tohum yok. Bir reçete dene.'}</div></div>`);
  }
  window.evEkle = s => { const e = E(), kul = tepsi.filter(q => q === s).length; if (tepsi.length >= 3) return toastGoster('Tezgâh dolu: 3 element', 'amber'); if ((e.dolap[s] || 0) - kul < 1) return; tepsi.push(s); try { muzikMotoru.efektCal('saf'); } catch (x) { hataKaydi(x, 'ev-ses'); } labPanel(); };
  window.evCikar = i => { tepsi.splice(i, 1); labPanel(); };
  window.evTemizle = () => { tepsi = []; labPanel(); };
  window.evBirlestir = () => {
    const e = E(), s = tepsi.slice().sort().join(','), id = SIRA.find(k => TOHUM[k].mal.slice().sort().join(',') === s);
    if (id && bolumNo() < TOHUM[id].bolum) { A.lab = { p: 0, ok: false }; tepsi = []; labPanel(); return toastGoster('Bu formül daha açılmadı', 'amber'); }
    if (!id) { A.lab = { p: 0, ok: false }; try { muzikMotoru.titret(30); } catch (x) { hataKaydi(x, 'ev-tit'); } tepsi = []; labPanel(); return toastGoster('Reaksiyon olmadı. Elementler yerinde duruyor. Reçeteye bak.', 'rose'); }
    tepsi.forEach(q => { e.dolap[q]--; }); e.tohum[id] = (e.tohum[id] || 0) + 2; e.rec[id] = 1; tepsi = []; A.lab = { p: 0, ok: true }; v3Yaz();
    try { muzikMotoru.efektCal('saf'); muzikMotoru.titret([20, 30, 20]); } catch (x) { hataKaydi(x, 'ev-ses'); } toastGoster(`${TOHUM[id].ad} ×2 elde edildi`, 'emerald'); labPanel();
  };
  /* ---------- deneme kutusu / sera ---------- */
  function kutuPanel() {
    senk(); const e = E(), n = kutuSayi(), sl = [];
    for (let i = 0; i < n; i++) { const k = e.kutu[i]; sl.push(k ? (k.buy >= k.gerek ? `<div class="evK"><b>${TOHUM[k.id].sebze}</b> hazır!<br><button class="evB" onclick="evHasat(${i})">Hasat et (+3 sebze, +1 tohum, +${hasatAltin(k.id, false)} altın)</button></div>` : `<div class="evK"><b>${TOHUM[k.id].sebze}</b> büyüyor<div style="height:8px;border-radius:4px;background:rgba(255,255,255,.12);margin:6px 0"><div style="height:100%;width:${Math.round(k.buy / k.gerek * 100)}%;background:#4ade80;border-radius:4px"></div></div><span class="sub" style="color:#b9b4f5">Kalan ${sureTxt(kalan(k))} • her bölüm %${Math.round(C.bolumKesinti * 100)} hızlandırır, uyku da.</span></div>`) : `<div class="evK"><b>Boş ${n > 1 ? 'yuva' : 'toprak kutusu'}</b><div class="evSat">${Object.entries(e.tohum).filter(([, c]) => c > 0).map(([id, c]) => `<button class="evS" onclick="evEk('${id}',${i})">${TOHUM[id].ad} ×${c}</button>`).join('') || '<span class="sub">Tohum yok. Laboratuvarda üret.</span>'}</div></div>`); }
    sheet(`<div class="evK"><b>${n > 1 ? 'Sera' : 'Deneme kutusu'}</b><div class="sub" style="margin:4px 0;color:#b9b4f5">${n > 1 ? 'Sera sayesinde yuvalar çoğaldı.' : 'Pencerenin önündeki rüzgâra dayanıklı küçük toprak kutusu. Burada bir şeyler yetişebiliyor. Asıl yetiştiricilik sera kurulunca başlar.'}</div></div>${sl.join('')}`);
  }
  window.evEk = (id, i) => { const e = E(); if ((e.tohum[id] || 0) < 1 || e.kutu[i]) return; e.tohum[id]--; e.kutu[i] = { id, buy: 0, gerek: TOHUM[id].dk, t: Date.now(), s: 0 }; v3Yaz(); try { muzikMotoru.efektCal('saf'); } catch (x) { hataKaydi(x, 'ev-ses'); } toastGoster(TOHUM[id].ad + ' ekildi', 'emerald'); kutuPanel(); };
  window.evHasat = i => { const e = E(), k = e.kutu[i]; if (!k || k.buy < k.gerek) return; const ga = hasatAltin(k.id, false); oyunDurumu.altin += ga; e.sebze[k.id] = (e.sebze[k.id] || 0) + 3; e.tohum[k.id] = (e.tohum[k.id] || 0) + 1; e.kutu[i] = null; v3Yaz(); try { muzikMotoru.efektCal('saf'); muzikMotoru.titret(25); } catch (x) { hataKaydi(x, 'ev-ses'); } toastGoster(`${TOHUM[k.id].sebze} ×3 + tohum + ${ga} altın`, 'emerald'); kutuPanel(); };
  /* ---------- uyku / yemek ---------- */
  window.evUyu = () => {
    const e = E(); if (e.enerji >= C.uykuEsik) return toastGoster('Yeterince dinçsin. Biraz bölüm oyna, yorulunca uyu.', 'amber'); A.av.y = 372; senk(); A.uyku = { p: 0, bitti: () => { const once = e.enerji; e.enerji = cl(e.enerji + 70, 0, 100); const gel = e.enerji - once; e.uyku = (e.uyku || 0) + 1; e.t = Date.now(); senk(); e.kutu.forEach(k => { if (k) ilerlet(k, gel * C.uykuDk); }); v3Yaz(); toastGoster('Yeni gün. Enerjin doldu' + (e.kutu.some(Boolean) ? ', bitkiler büyüdü' : ''), 'emerald'); sheet('<div class="evK" style="text-align:center">Günaydın. Dokun: yatak, mutfak, laboratuvar…</div>'); } };
    sheet('<div class="evK" style="text-align:center;color:#b9b4f5">Zzz…</div>'); try { muzikMotoru.titret(15); } catch (x) { hataKaydi(x, 'ev-tit'); }
  };
  window.evYemek = tur => {
    const e = E(); if (tur === 'erzak') { if (e.erzak < 1) return; e.erzak--; e.tokluk = cl(e.tokluk + 40, 0, 100); }
    else { const ids = Object.keys(e.sebze).filter(k => e.sebze[k] > 0); let al = 2; if (topla(e.sebze) < 2) return; ids.forEach(k => { while (al > 0 && e.sebze[k] > 0) { e.sebze[k]--; al--; } }); e.tokluk = cl(e.tokluk + 65, 0, 100); e.enerji = cl(e.enerji + 10, 0, 100); }
    v3Yaz(); A.pisir = true; try { muzikMotoru.efektCal('saf'); } catch (x) { hataKaydi(x, 'ev-ses'); } setTimeout(() => { if (A) { A.pisir = false; panel('mutfak'); toastGoster(e.erzak <= 2 && tur === 'erzak' ? 'Afiyet olsun. Erzak azalıyor…' : 'Afiyet olsun', 'emerald'); } }, 1800); sheet('<div class="evK" style="text-align:center;color:#b9b4f5">Yemek hazırlanıyor…</div>');
  };
  window.evEsya = () => { try { K.esyaAc(); } catch (x) { hataKaydi(x, 'ev-esya'); } };

  window.evIcAc = function (ip) {
    const lv = evLv(); zamanDus(); A = { lv, L: yerlesim(lv), av: { x: 200, y: 372, dir: 1, yur: 0 }, hx: null, son: 0, raf: 0 }; E();
    G('evIc').style.display = 'flex'; hsKur(); G('evSheet').scrollTop = 0;
    sheet(`<div class="evK"><b>Evin içi${lv >= 2 ? ' (Seviye ' + lv + ')' : ''}</b><div class="sub" style="color:#b9b4f5;margin-top:4px">${lv < 2 ? 'Tek odalı sıcak bir ev.' : lv < 4 ? 'Oda genişledi, asma katta yatak var.' : 'Konforlu, ışıl ışıl bir yaşam alanı.'} Dokun: yatak, mutfak, laboratuvar, dolap, reçete, pencere.</div></div>`);
    A.raf = requestAnimationFrame(dongu); if (window.analitik) analitik('ev_ici', { lv });
  };
  function kapat() { if (!A) return; cancelAnimationFrame(A.raf); A = null; tepsi = []; G('evIc').style.display = 'none'; try { K.kapat(); } catch (x) { hataKaydi(x, 'ev-kapat'); } }
  G('evCik').onclick = kapat;
  window.evIcKapat = kapat;

  /* ---------- yapı seviye görünümleri (tüm yapılar): 2 çiçek/çit, 3 fener + tür eki, 4 bayrak, 5 altın ışıltı ---------- */
  window.yapiLvDekor = function (x, t, px, py, s, lv, gece, ts) {
    if (lv < 2) return; x.save(); x.translate(px, py); x.scale(s, s); const w = Math.sin(ts / 700 + px), off = t === 'sera' || t === 'gol' ? 66 : 58;
    // 2+: çiçek öbekleri
    [[-off, 6], [off + 2, 8]].forEach(([fx, fy], k) => { x.strokeStyle = '#3f9a55'; x.lineWidth = 1.4; for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(fx + i * 4, fy); x.lineTo(fx + i * 4 + w, fy - 8 - (i + 1) * 2); x.stroke(); x.fillStyle = ['#ff8fb1', '#ffe27a', '#b9a4ff'][(i + 1 + k) % 3]; x.beginPath(); x.arc(fx + i * 4 + w, fy - 9 - (i + 1) * 2, 2.4, 0, 7); x.fill(); } });
    if (lv >= 3) { // fener direği
      x.fillStyle = '#4b4f5c'; x.fillRect(-off - 14, -44, 3, 50); x.fillStyle = '#ffe6a8'; x.beginPath(); x.arc(-off - 12.5, -47, 4.5, 0, 7); x.fill();
      if (gece) { const g = x.createRadialGradient(-off - 12, -46, 2, -off - 12, -46, 34); g.addColorStop(0, 'rgba(255,220,140,.55)'); g.addColorStop(1, 'rgba(255,220,140,0)'); x.fillStyle = g; x.beginPath(); x.arc(-off - 12, -46, 34, 0, 7); x.fill(); }
      if (t === 'ev') { x.fillStyle = '#e6dfd0'; x.fillRect(44, -34, 26, 30); x.fillStyle = '#b9503e'; x.beginPath(); x.moveTo(40, -34); x.lineTo(57, -48); x.lineTo(74, -34); x.closePath(); x.fill(); x.fillStyle = gece ? '#ffd76a' : '#8ec5ef'; x.fillRect(52, -26, 10, 10); }
      if (t === 'gol') { x.strokeStyle = 'rgba(190,230,255,.8)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -2); x.quadraticCurveTo(-6, -34 - 3 * Math.sin(ts / 300), -16, -6); x.moveTo(0, -2); x.quadraticCurveTo(6, -34 - 3 * Math.sin(ts / 300 + 1), 16, -6); x.stroke(); }
      if (t === 'sera') { x.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 3; i++) { const r = ((ts / 2200 + i / 3) % 1); x.globalAlpha = 1 - r; x.beginPath(); x.arc(30 + w * 3 * r, -74 - r * 26, 3 + r * 5, 0, 7); x.fill(); } x.globalAlpha = 1; }
      if (t === 'panel') { x.save(); x.translate(-62, -26); x.fillStyle = gece ? '#1b3270' : '#3f86ef'; x.fillRect(-12, -10, 24, 20); x.strokeStyle = '#dfe6f2'; x.strokeRect(-12, -10, 24, 20); x.restore(); }
      if (t === 'bahce') { x.fillStyle = '#ef4444'; [[-30, -50], [-24, -60], [32, -48], [26, -62], [4, -84]].forEach(([ax, ay]) => { x.beginPath(); x.arc(ax, ay, 3.2, 0, 7); x.fill(); }); }
      if (t === 'kule') { x.strokeStyle = 'rgba(125,211,252,.8)'; x.lineWidth = 2; x.beginPath(); x.ellipse(0, -130, 32, 8, 0, 0, 7); x.stroke(); }
    }
    if (lv >= 4) { x.strokeStyle = '#8a8f9c'; x.lineWidth = 2; x.beginPath(); x.moveTo(off + 14, 4); x.lineTo(off + 14, -84); x.stroke(); x.fillStyle = '#e24a4a'; x.beginPath(); x.moveTo(off + 14, -84); x.quadraticCurveTo(off + 28, -80 + w * 3, off + 38, -76); x.lineTo(off + 14, -68); x.closePath(); x.fill(); if (t === 'ev') { x.fillStyle = gece ? '#2b3a78' : '#3b82f6'; x.beginPath(); x.moveTo(8, -86); x.lineTo(36, -72); x.lineTo(36, -66); x.lineTo(8, -80); x.closePath(); x.fill(); } }
    if (lv >= 5) { x.save(); x.globalCompositeOperation = 'lighter'; const g = x.createRadialGradient(0, -34, 8, 0, -34, 96); g.addColorStop(0, 'rgba(255,214,90,.22)'); g.addColorStop(1, 'rgba(255,214,90,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, -34, 96, 0, 7); x.fill(); x.restore(); x.strokeStyle = 'rgba(255,214,90,.85)'; x.lineWidth = 2; x.setLineDash([6, 5]); x.lineDashOffset = -ts / 60; x.beginPath(); x.ellipse(0, 2, 70, 19, 0, 0, 7); x.stroke(); x.setLineDash([]); x.fillStyle = '#ffd25c'; for (let i = 0; i < 3; i++) { const a = ts / 600 + i * 2.1; x.beginPath(); x.arc(Math.cos(a) * 52, -50 + Math.sin(a) * 16, 2.4, 0, 7); x.fill(); } }
    if (t === 'ev') { const e = E(); // pencere önündeki deneme kutusu dışarıdan da görünür
      x.fillStyle = '#6b4a2a'; x.fillRect(-76, -2, 26, 9); x.fillStyle = '#3b2414'; x.fillRect(-75, -4, 24, 4); const k = e.kutu[0]; if (k) { const o = cl(k.buy / k.gerek, 0, 1); x.strokeStyle = '#4ade80'; x.lineWidth = 2; x.beginPath(); x.moveTo(-63, -4); x.lineTo(-63 + w, -6 - o * 16); x.stroke(); x.fillStyle = o >= 1 ? '#f87171' : '#4ade80'; x.beginPath(); x.arc(-63 + w, -7 - o * 16, o >= 1 ? 3.5 : 3, 0, 7); x.fill(); } }
    x.restore();
  };
})();
