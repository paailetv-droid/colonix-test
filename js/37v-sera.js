/* ColoniX — SERA İÇİ: büyük yetiştirme ekranı. Kolonide sera yapısına dokun → "Sera içine gir".
   6 yatak (açık yuva sayısı = deneme kutusu yuvaları: 1 + 3 × sera); tohum ek, SULA (kolonideki su), hasat (deneme kutusundan %33 fazla: 4 sebze + 1 tohum + altın).
   Büyüme verisi deneme kutusuyla ORTAK (v3.kol3.ev.kutu). Sera varken her bölüm ekstra +0,25 aşama büyütür. Test: tests/sera.js */
(function () {
  'use strict';
  const I = window.__evIc, K = window.__kolIc; if (!I || !K) return;
  const G = id => document.getElementById(id), kasa = G('kozmosKasa'), W = 390, H = 400, { TOHUM, E, kutuSayi, cl } = I;
  const SU_MAL = I.C.suMal, SULAMA_ENG = I.C.sulamaEng;
  const seraLv = () => { let m = 1; try { K.GZ(K.S().cur).plots.forEach(p => { if (p && p.t === 'sera' && p.born) m = Math.max(m, K.lvOf(p)); }); } catch (e) { hataKaydi(e, 'seralv'); } return m; };
  const SU = () => E().su | 0;
  const YER = [[78, 150], [195, 150], [312, 150], [78, 262], [195, 262], [312, 262]];
  const ZY = 172; // zeminin başladığı yükseklik
  let A = null, sec = 0;
  const st = document.createElement('style'); st.textContent = `#seraIc{position:absolute;inset:0;z-index:100;background:#06100d;display:none;flex-direction:column;color:#e8fff3;font-family:Figtree,system-ui,sans-serif}
#seraIc .sUst{display:flex;align-items:center;gap:8px;padding:10px 12px}#seraIc .sUst button{height:38px;padding:0 14px;border-radius:19px;border:1.5px solid rgba(134,239,172,.7);background:rgba(6,30,20,.9);color:#bbf7d0;font:800 14px Figtree,system-ui;cursor:pointer}
#seraIc .sTop{flex:1;font:800 13px Figtree;color:#bbf7d0}#seraIc .sTop small{display:block;font:600 11px Figtree;color:#86d6a8}
#seraIc .sSahne{position:relative;flex:none;margin:0 6px}#seraIc canvas{width:100%;display:block;border-radius:14px;touch-action:manipulation}
#seraIc .sHs{position:absolute;background:transparent;border:0;border-radius:12px;cursor:pointer;-webkit-tap-highlight-color:rgba(134,239,172,.25)}
#seraIc .sSheet{flex:1;min-height:0;overflow-y:auto;padding:10px 14px 18px}#seraIc .sK{background:rgba(255,255,255,.06);border:1px solid rgba(134,239,172,.25);border-radius:14px;padding:10px 12px;margin-bottom:8px}
#seraIc .sB{height:42px;padding:0 16px;border-radius:12px;border:0;background:linear-gradient(#7ee08c,#33a84f);color:#05260f;font:800 14px Figtree;cursor:pointer;box-shadow:0 3px 0 #1d6b32}#seraIc .sB[disabled]{opacity:.4;box-shadow:none}
#seraIc .sS{height:34px;padding:0 12px;border-radius:10px;border:1px solid #2f7a4a;background:#0c2a1a;color:#bbf7d0;font:800 12px Figtree;cursor:pointer}`;
  document.head.appendChild(st);
  kasa.insertAdjacentHTML('beforeend', '<div id="seraIc" data-noemoji="1"><div class="sUst"><button type="button" id="seraCik" aria-label="Dışarı çık">‹ Dışarı</button><div class="sTop" id="seraBas"></div></div><div class="sSahne" id="seraSahne"><canvas id="seraCan" width="780" height="800"></canvas></div><div class="sSheet" id="seraSheet"></div></div>');
  const sheet = h => { G('seraSheet').innerHTML = h; };

  function bitki(x, id, o, cx, cy, ts) {
    const sw = Math.sin(ts / 900 + cx) * 1.5, ev = o >= 1;
    x.lineCap = 'round';
    if (o < .34) { x.strokeStyle = '#4ade80'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + sw, cy - 14); x.stroke(); x.fillStyle = '#6ee7a0'; x.beginPath(); x.ellipse(cx - 5 + sw, cy - 14, 6, 3, -.5, 0, 7); x.ellipse(cx + 6 + sw, cy - 15, 6, 3, .5, 0, 7); x.fill(); return; }
    const sc = .55 + o * .55;
    x.save(); x.translate(cx, cy); x.scale(sc, sc);
    if (id === 'filiz') { for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .42; x.fillStyle = i % 2 ? '#4fcf6b' : '#7ae08a'; x.beginPath(); x.ellipse(Math.cos(a) * 14 + sw, Math.sin(a) * 18 - 14, 9, 17, a + Math.PI / 2, 0, 7); x.fill(); } }
    else if (id === 'golet') { for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#3fae7a' : '#55c98f'; x.beginPath(); x.ellipse((i - 1.5) * 13 + sw, -6 - (i % 2) * 7, 12, 4.5, (i - 1.5) * .12, 0, 7); x.fill(); } x.strokeStyle = '#2f8f68'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(sw, -22, sw * 1.5, -38); x.stroke(); if (o >= .67) { x.fillStyle = '#f3d9ee'; x.beginPath(); x.ellipse(sw * 1.5, -42, 6, 8, 0, 0, 7); x.fill(); x.fillStyle = '#e8a6d0'; x.beginPath(); x.arc(sw * 1.5, -42, 3, 0, 7); x.fill(); } }
    else if (id === 'isik') { x.strokeStyle = '#3f9a55'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(-6 + sw, -26, sw, -50); x.stroke(); for (let i = 0; i < 4; i++) { x.fillStyle = '#4fcf6b'; x.beginPath(); x.ellipse(i % 2 ? 10 : -10, -8 - i * 11, 9, 4, i % 2 ? -.5 : .5, 0, 7); x.fill(); } if (o >= .67) { const gl = x.createRadialGradient(sw, -54, 1, sw, -54, 20); gl.addColorStop(0, 'rgba(255,240,150,.95)'); gl.addColorStop(1, 'rgba(255,240,150,0)'); x.fillStyle = gl; x.beginPath(); x.arc(sw, -54, 20, 0, 7); x.fill(); x.fillStyle = '#fff3b0'; x.beginPath(); x.arc(sw, -54, 4.5, 0, 7); x.fill(); } }
    else if (id === 'misir') { x.strokeStyle = '#4a8f3a'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 0); x.lineTo(sw, -52); x.stroke(); for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#5ecb6a' : '#7ae08a'; x.beginPath(); x.ellipse((i % 2 ? 12 : -12) + sw * .5, -12 - i * 11, 14, 3.6, i % 2 ? -.7 : .7, 0, 7); x.fill(); } if (o >= .67) { x.fillStyle = '#facc15'; x.beginPath(); x.ellipse(7 + sw, -34, 4.5, 11, .15, 0, 7); x.fill(); x.fillStyle = '#4fcf6b'; x.beginPath(); x.ellipse(9 + sw, -28, 5, 10, .25, 0, 7); x.fill(); } }
    else if (id === 'patates') { for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#3f9a55' : '#5ecb6a'; x.beginPath(); x.ellipse((i - 2) * 9 + sw, -12 - (i % 2) * 6, 8, 12, (i - 2) * .22, 0, 7); x.fill(); } if (o >= .67) { x.fillStyle = '#b08457'; [[-9, 4], [3, 6], [12, 3]].forEach(([qx, qy]) => { x.beginPath(); x.ellipse(qx, qy, 6, 4.4, .2, 0, 7); x.fill(); }); } }
    else if (id === 'pancar') { for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .36, ux = Math.cos(a) * 19 + sw, uy = Math.sin(a) * 34 - 4; x.fillStyle = i % 2 ? '#3f9a55' : '#5ab868'; x.beginPath(); x.ellipse(ux * .7, uy * .7, 6, 14, a + Math.PI / 2, 0, 7); x.fill(); x.strokeStyle = '#b03060'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 0); x.lineTo(ux, uy); x.stroke(); } if (o >= .67) { x.fillStyle = '#7d1b45'; x.beginPath(); x.ellipse(0, 2, 10, 7, 0, 0, 7); x.fill(); } }
    else if (id === 'bezelye') { x.strokeStyle = '#3f9a55'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-12 + sw, -16, 12 + sw, -32, sw, -52); x.stroke(); for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#5ecb6a' : '#7ae08a'; x.beginPath(); x.ellipse((i % 2 ? 10 : -10) + sw * .5, -8 - i * 9, 9, 5, i % 2 ? -.4 : .4, 0, 7); x.fill(); } if (o >= .67) [[-12, -20], [12, -30], [-9, -42]].forEach(([qx, qy]) => { x.fillStyle = '#4c9a3c'; x.beginPath(); x.ellipse(qx + sw * .6, qy, 3.6, 10, qx < 0 ? .35 : -.35, 0, 7); x.fill(); x.fillStyle = '#b5e58c'; [-4, 0, 4].forEach(k => { x.beginPath(); x.arc(qx + sw * .6, qy + k, 1.7, 0, 7); x.fill(); }); }); }
    else { for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .38; x.strokeStyle = '#5ecb6a'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(Math.cos(a) * 10, Math.sin(a) * 20, Math.cos(a) * 20 + sw, Math.sin(a) * 36 - 6); x.stroke(); } if (o >= .67) { x.fillStyle = '#f97316'; x.beginPath(); x.moveTo(-7, 0); x.lineTo(7, 0); x.lineTo(0, 12); x.closePath(); x.fill(); } }
    x.restore();
    if (ev) { x.fillStyle = 'rgba(255,240,150,.9)'; const a = ts / 500 + cx; x.beginPath(); x.arc(cx + Math.cos(a) * 18, cy - 30 + Math.sin(a) * 8, 2.4, 0, 7); x.fill(); }
  }
  function ciz(x, ts) {
    const e = E(), n = kutuSayi(), t = ts / 1000;
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9fe3d6'); g.addColorStop(.55, '#cdeee4'); g.addColorStop(1, '#7fc49a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(255,255,255,.55)'; [[60, 40, 40], [250, 28, 52]].forEach(([cx, cy, r], i) => { x.beginPath(); x.ellipse(cx + Math.sin(t / 3 + i) * 8, cy, r, 12, 0, 0, 7); x.fill(); });
    x.fillStyle = '#d8a66a'; x.beginPath(); x.arc(290, 50, 14, 0, 7); x.fill();
    // cam kubbe çerçevesi
    x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 3; x.beginPath(); x.moveTo(6, H); x.lineTo(6, 120); x.quadraticCurveTo(6, 4, W / 2, 4); x.quadraticCurveTo(W - 6, 4, W - 6, 120); x.lineTo(W - 6, H); x.stroke(); x.lineWidth = 1.6; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(i * W / 5, 4); x.lineTo(i * W / 5 + (i - 2.5) * 14, H); x.stroke(); } x.beginPath(); x.moveTo(6, 120); x.lineTo(W - 6, 120); x.stroke();
    { const zg = x.createLinearGradient(0, ZY, 0, H); zg.addColorStop(0, '#4d4032'); zg.addColorStop(1, '#8a7560'); x.fillStyle = zg; x.fillRect(0, ZY, W, H - ZY); x.strokeStyle = 'rgba(0,0,0,.2)'; x.lineWidth = 1.4; for (let i = -7; i <= 7; i++) { x.beginPath(); x.moveTo(W / 2 + i * 30, ZY); x.lineTo(W / 2 + i * 66, H); x.stroke(); } [186, 212, 246, 290, 342].forEach(q => { x.beginPath(); x.moveTo(0, q); x.lineTo(W, q); x.stroke(); }); }
    // yataklar
    const yatak = ([cx, cy], i) => {
      x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.ellipse(cx, cy + 24, 52, 6, 0, 0, 7); x.fill();
      const k = e.kutu[i], acik = i < n; x.fillStyle = acik ? '#7a5636' : '#4a4a4a'; x.beginPath(); x.roundRect(cx - 46, cy - 6, 92, 30, 5); x.fill(); x.fillStyle = acik ? '#3b2414' : '#2a2a2a'; x.beginPath(); x.roundRect(cx - 42, cy - 10, 84, 14, 5); x.fill();
      if (!acik) { x.fillStyle = 'rgba(255,255,255,.5)'; x.font = '800 10px Figtree'; x.textAlign = 'center'; x.fillText((window.dilAl && dilAl() === 'en' ? 'Level ' : 'Seviye ') + ([cx, cy].join() === YER[4].join() ? 3 : 5), cx, cy + 12); x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 2; x.strokeRect(cx - 7, cy - 4, 14, 10); return; }
      if (k) bitki(x, k.id, cl(k.buy / k.gerek, 0, 1), cx, cy - 6, ts);
      if (i === sec) { x.strokeStyle = '#fde047'; x.lineWidth = 2.4; x.setLineDash([6, 4]); x.lineDashOffset = -ts / 60; x.beginPath(); x.roundRect(cx - 50, cy - 70, 100, 98, 10); x.stroke(); x.setLineDash([]); }
      if (A.su && A.su.i === i) { x.fillStyle = 'rgba(125,211,252,.85)'; for (let d = 0; d < 7; d++) { const q = (A.su.p * 1.4 + d / 7) % 1; x.beginPath(); x.arc(cx - 24 + d * 8, cy - 62 + q * 56, 2.2, 0, 7); x.fill(); } }
      if (k && k.buy >= k.gerek) { x.fillStyle = '#fde047'; x.font = '800 11px Figtree'; x.textAlign = 'center'; x.fillText('HAZIR', cx, cy + 40); }
    };
    /* derinlik: arka sıra → (koridordaysa) kahraman → ön sıra → (öndeyse) kahraman */
    const kisi = () => { const a = A.av, sc = 1.9 * (1 + (a.y - 316) / 76 * .1); x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(a.x, a.y + 1, 15 * sc, 4 * sc, 0, 0, 7); x.fill(); try { K.cizAvatar(x, K.S().avatar, a.x, a.y, sc, a.dir, a.yur || 0, ts, false); } catch (e) { hataKaydi(e, 'sera-avatar'); } }, arkada = A.av.y < 266;
    YER.forEach((q, i) => { if (i < 3) yatak(q, i); }); if (arkada) kisi(); YER.forEach((q, i) => { if (i > 2) yatak(q, i); }); if (!arkada) kisi();
    // su deposu göstergesi
    x.fillStyle = 'rgba(30,90,150,.9)'; x.fillRect(W - 40, 28, 26, 56); x.fillStyle = '#7dd3fc'; const su = cl(SU() / 80, 0, 1); x.fillRect(W - 38, 82 - 52 * su, 22, 52 * su); x.strokeStyle = '#e0f2fe'; x.lineWidth = 2; x.strokeRect(W - 40, 28, 26, 56);
    x.fillStyle = '#075985'; x.font = '800 9px Figtree'; x.textAlign = 'center'; x.fillText('SU', W - 27, 24);
    // asma ışık
    if (seraLv() >= 3) { x.fillStyle = '#fff2b0'; [100, 195, 290].forEach(cx => { x.fillRect(cx - 14, 96, 28, 5); const gg = x.createRadialGradient(cx, 102, 2, cx, 102, 46); gg.addColorStop(0, 'rgba(255,240,170,.35)'); gg.addColorStop(1, 'rgba(255,240,170,0)'); x.fillStyle = gg; x.beginPath(); x.arc(cx, 102, 46, 0, 7); x.fill(); x.fillStyle = '#fff2b0'; }); }
  }
  /* yürüyüş: arazi/ev ile aynı (js/25b) */
  const seraKis = (x, y) => ({ x: cl(x, 14, W - 14), y: cl(y, 192, 392) }), SRD = icDunya({ OB: YER.slice(3).map(([cx, cy]) => [cx - 46, cy - 12, cx + 46, cy + 30]), sinir: seraKis }); // iki yatak sırasının arası da yürünür
  const seraYuru = (x, y) => { if (!A) return; const h = seraKis(x, y); if (SRD.dolu(h)) return; A.yol = SRD.yol({ x: A.av.x, y: A.av.y }, h); A.bitir = null; };
  icSurus(G('seraIc'), { A: () => A, engel: () => !A, kay: '#seraSheet' });
  G('seraCan').onclick = ev => { if (!A) return; const r = G('seraCan').getBoundingClientRect(), y = (ev.clientY - r.top) / r.height * H; if (y > ZY) seraYuru((ev.clientX - r.left) / r.width * W, y); };
  function dongu(ts) {
    if (!A) return; A.raf = requestAnimationFrame(dongu); const dt = Math.min(.05, (ts - (A.son || ts)) / 1000); A.son = ts; icAdim(A, dt, SRD.kay); I.senk(); if (A.su) { A.su.p += dt / 1.1; if (A.su.p >= 1) A.su = null; }
    const c = G('seraCan'), x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, W, H); ciz(x, ts);
  }
  function bas() { const e = E(), n = kutuSayi(), dolu = e.kutu.filter(Boolean).length; G('seraBas').innerHTML = `Sera • Seviye ${seraLv()}<small>${dolu}/${n} yuva dolu • 💧 ${SU()}/${window.evSuCap ? evSuCap() : 100}${SU() < SU_MAL ? ' • H+O su gerekli' : ''}</small>`; }
  function hs() { const s = G('seraSahne'); s.querySelectorAll('.sHs').forEach(b => b.remove()); YER.forEach(([cx, cy], i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'sHs'; b.setAttribute('aria-label', 'Yatak ' + (i + 1)); b.style.cssText = `left:${(cx - 50) / W * 100}%;top:${(cy - 70) / H * 100}%;width:${100 / W * 100}%;height:${98 / H * 100}%`; b.onclick = () => { sec = i; seraYuru(cx, i < 3 ? 198 : 326); panel(); }; s.appendChild(b); }); }
  function panel() {
    I.senk(); const e = E(), n = kutuSayi(), i = sec, k = e.kutu[i]; bas();
    const tum = e.kutu.some(q => q && q.buy >= q.gerek), tohum = Object.entries(e.tohum).filter(([, c]) => c > 0);
    let h = '';
    if (i >= n) h = `<div class="sK"><b>Yatak ${i + 1}</b><div style="color:#86d6a8;margin-top:4px">${window.dilAl && dilAl() === 'en' ? `Opens at greenhouse level ${i < 5 ? 3 : 5}.` : `Sera seviye ${i < 5 ? 3 : 5}’te açılır.`}</div></div>`;
    else if (!k) h = `<div class="sK"><b>Yatak ${i + 1}: boş</b><div style="margin:6px 0;display:flex;flex-wrap:wrap;gap:8px">${tohum.map(([id, c]) => `<button class="sS" onclick="seraEk('${id}')">${TOHUM[id].ad} ×${c}</button>`).join('') || '<span style="color:#86d6a8">Tohum yok.</span>'}</div></div>`;
    else if (k.buy >= k.gerek) h = `<div class="sK"><b>${TOHUM[k.id].sebze}: hazır!</b><div style="margin:6px 0;color:#86d6a8">Sera hasadı: ${TOHUM[k.id].n + 1 + (seraLv() >= 4 ? 1 : 0)} sebze + 1 tohum + ${I.hasatAltin(k.id, true, seraLv())} altın.</div><button class="sB" style="width:100%" onclick="seraHasat(${i})">Hasat et</button></div>`;
    else h = `<div class="sK"><b>${TOHUM[k.id].sebze}: büyüyor</b> <span style="color:#86d6a8;font-size:12px">kalan ${I.sureTxt(I.kalan(k))}</span><div style="height:8px;border-radius:4px;background:rgba(255,255,255,.12);margin:6px 0"><div style="height:100%;width:${Math.round(k.buy / k.gerek * 100)}%;background:#4ade80;border-radius:4px"></div></div><button class="sB" style="width:100%;margin-bottom:6px" onclick="seraBuyut(${i})" ${oyunDurumu.altin >= I.buyutUcret(k) ? '' : 'disabled'}>Hemen büyüt (${I.buyutUcret(k)} altın)</button><div style="margin-top:6px;color:#86d6a8;font-size:12px">Günlük sulama tüm bitkileri sular.</div></div>`;
    const bg = Math.floor(Date.now() / 864e5), tankYok = !window.__kademeHepsi && window.evSuDepo && !evSuDepo(), yap = e.sulaGun === bg, sul = e.kutu.filter(q => q && q.buy < q.gerek && (q.s || 0) < SULAMA_ENG).length;
    h += `<div class="sK"><button class="sB" style="width:100%" onclick="seraGunluk()" ${yap || !sul || tankYok ? 'disabled' : ''}>${yap ? 'Bugün sulandı' : '💧 Günlük sulama (' + sul * SU_MAL + ' su)'}</button><div style="margin-top:6px;color:#86d6a8;font-size:12px">${tankYok ? 'Önce koloniye su deposu kur.' : yap ? 'Yarın yine sula.' : SU() < SU_MAL ? 'Su yok: dolapta H+O üret.' : 'Depodaki sudan tüm bitkilere.'}</div>${!tankYok && !yap && SU() < SU_MAL ? `<button class="sB" style="width:100%;margin-top:8px" onclick="seraEve('dolap')">${window.dilAl && dilAl() === 'en' ? 'Make water' : 'Su üret'} ›</button>` : ''}</div>`;
    h += `<div class="sK" style="display:flex;gap:8px"><button class="sS" style="flex:1" onclick="seraHepsi()" ${tum ? '' : 'disabled'}>Hepsini hasat et</button><button class="sS" onclick="seraBilgi()">Bilgi</button></div>`;
    { const t = (tr, en) => window.dilAl && dilAl() === 'en' ? en : tr, seb = Object.values(e.sebze || {}).some(v => v > 0), bosYer = Array.from({ length: n }).some((_, j) => !e.kutu[j]); // yönlendirme: tohum yoksa laboratuvar, hasattan sonra minibar
      const d = tum ? null : A && A.hs && seb ? [t('Sebzeler minibarda.', 'Vegetables are in the minibar.'), t('Minibara git', 'Go to the minibar'), 'minibar'] : bosYer && tohum.length ? null : bosYer && !(A && A.hs) ? [t('Tohum yok.', 'No seeds.'), t('Tohum üret', 'Make seeds'), I.SIRA.some(id => I.acik(id) && __seraOzel(id)) ? 'lab' : 'dolap'] : seb ? [t('Sebzeler minibarda.', 'Vegetables are in the minibar.'), t('Minibara git', 'Go to the minibar'), 'minibar'] : null;
      if (d) h = `<div class="sK" data-adim="${d[2]}" style="display:flex;align-items:center;gap:10px;border-color:#2dd4bf"><b style="flex:1;min-width:0">${d[0]}</b><button class="sB" style="flex:none" onclick="seraEve('${d[2]}')">${d[1]} ›</button></div>` + h; }
    sheet(h);
  }
  window.seraEve = k => { const i = K.GZ(K.S().cur).plots.findIndex(p => p && p.t === 'ev' && p.born); if (i < 0) return; kapat(); evIcAc(i); setTimeout(() => { try { git(k); } catch (x) { hataKaydi(x, 'sera-eve'); } }, 350); };
  window.seraEk = id => { const e = E(); if ((e.tohum[id] || 0) < 1 || e.kutu[sec]) return; if (sec >= kutuSayi()) return; e.tohum[id]--; e.kutu[sec] = { id, buy: 0, gerek: TOHUM[id].dk, s: 0, t: Date.now() }; for (let i = 0; i < sec; i++) if (e.kutu[i] === undefined) e.kutu[i] = null; v3Yaz(); try { muzikMotoru.efektCal('saf'); } catch (x) { hataKaydi(x, 'sera-ses'); } toastGoster(TOHUM[id].ad + ' ekildi', 'emerald'); if (A) A.hs = 0; panel(); };
  window.seraGunluk = () => { const e = E(), bg = Math.floor(Date.now() / 864e5); if (e.sulaGun === bg) return toastGoster('Bugün sulandı', 'sky'); if (!window.__kademeHepsi && window.evSuDepo && !evSuDepo()) return toastGoster('Önce su deposunu kur', 'amber'); let n = 0; e.kutu.forEach(k => { if (k && k.buy < k.gerek && (k.s || 0) < SULAMA_ENG && SU() >= SU_MAL) { e.su -= SU_MAL; k.s = (k.s || 0) + 1; I.senk(); I.ilerlet(k, k.gerek * I.C.sulamaOran); n++; } }); if (!n) { try { muzikMotoru.titret(30); } catch (x) { } return toastGoster(SU() < SU_MAL ? '💧 H+O su gerekli' : 'Sulanacak bitki yok', 'amber'); } e.sulaGun = bg; if (A) A.su = { i: 0, p: 0 }; v3Yaz(); try { muzikMotoru.efektCal('saf'); muzikMotoru.titret(12); } catch (x) { hataKaydi(x, 'sera-ses'); } toastGoster(`💧 ${n} bitki sulandı`, 'emerald'); panel(); };
  window.seraSula = i => { const e = E(), k = e.kutu[i]; if (!k || (k.s || 0) >= SULAMA_ENG || k.buy >= k.gerek) return; if (SU() < SU_MAL) { try { toastGoster('💧 H+O su gerekli', 'amber'); } catch (x) { } return; } e.su -= SU_MAL; k.s = (k.s || 0) + 1; I.senk(); I.ilerlet(k, k.gerek * I.C.sulamaOran); A.su = { i, p: 0 }; v3Yaz(); try { muzikMotoru.efektCal('saf'); muzikMotoru.titret(12); } catch (x) { hataKaydi(x, 'sera-ses'); } panel(); };
  function hasat(i) { const e = E(), k = e.kutu[i]; if (!k || k.buy < k.gerek) return 0; const n = TOHUM[k.id].n + 1 + (seraLv() >= 4 ? 1 : 0); e.sebze[k.id] = (e.sebze[k.id] || 0) + n; e.tohum[k.id] = (e.tohum[k.id] || 0) + 1; oyunDurumu.altin += I.hasatAltin(k.id, true, seraLv()); e.kutu[i] = null; if (A) A.hs = 1; return n; }
  window.seraBuyut = i => { I.senk(); const e = E(), k = e.kutu[i], u = I.buyutUcret(k); if (!k || !u) return; if (oyunDurumu.altin < u) return toastGoster(`${u} altın gerek`, 'amber'); oyunDurumu.altin -= u; k.buy = k.gerek; try { hudYenile(); v3Yaz(); muzikMotoru.efektCal('saf'); muzikMotoru.titret(15); } catch (x) { hataKaydi(x, 'sera-buyut'); } toastGoster(`${TOHUM[k.id].sebze} büyüdü (−${u} altın)`, 'emerald'); panel(); };
  window.seraHasat = i => { const k0 = E().kutu[i], altinSon = k0 ? I.hasatAltin(k0.id, true, seraLv()) : 0; const n = hasat(i); if (!n) return; v3Yaz(); try { muzikMotoru.efektCal('saf'); muzikMotoru.titret(25); } catch (x) { hataKaydi(x, 'sera-ses'); } { const e0 = E(); e0.mb = 1; v3Yaz(); toastGoster(`${k0 ? I.TOHUM[k0.id].sebze : 'Sebze'} ×${n} → Minibar (${k0 ? e0.sebze[k0.id] : n}) • +tohum • +${altinSon} altın`, 'emerald'); } panel(); };
  window.seraHepsi = () => { let t = 0, c = 0; E().kutu.forEach((k, i) => { const n = hasat(i); if (n) { t += n; c++; } }); if (!c) return; v3Yaz(); try { muzikMotoru.efektCal('saf'); muzikMotoru.titret(25); } catch (x) { hataKaydi(x, 'sera-ses'); } toastGoster(`${c} yatak hasat edildi: ${t} sebze`, 'emerald'); panel(); };
  window.seraBilgi = () => sheet(`<div class="sK"><b>Sera nasıl çalışır?</b><div style="margin-top:6px;line-height:1.5;color:#bbf7d0">Evde üretilen tohumları yataklara ek. Bitkiler gerçek zamanda büyür (uygulama kapalıyken de). Bölüm, uyku ve sulama süreyi kısaltır; sera varken her bölüm %${Math.round(I.C.seraKesinti * 100)} fazladan kısaltır. Hasat edilen sebze evdeki mutfakta taze yemek olur. Sera seviyesi arttıkça hasat altını artar; seviye 4'te +1 sebze. Seviye 3 ve 5 yeni yatak açar. Altınla hemen büyütebilirsin.</div><button class="sS" style="margin-top:8px" onclick="seraPanel()">Geri</button></div>`);
  window.seraPanel = panel;
  window.seraGir = function (ip) {
    try { K.kapat(); } catch (x) { hataKaydi(x, 'sera-kapat'); }
    A = { raf: 0, son: 0, su: null, av: { x: 195, y: 372, dir: 1, yur: 0 }, yol: [], bitir: null, cubuk: null }; sec = Math.min(kutuSayi() - 1, Math.max(0, E().kutu.findIndex(k => !k))); if (sec < 0) sec = 0; G('seraIc').style.display = 'flex'; hs(); panel(); A.raf = requestAnimationFrame(dongu); if (window.analitik) analitik('sera_ici', { lv: seraLv() });
  };
  function kapat() { if (!A) return; cancelAnimationFrame(A.raf); A = null; G('seraIc').style.display = 'none'; try { window.__kolYenile && window.__kolYenile(); } catch (x) { hataKaydi(x, 'sera-yenile'); } }
  G('seraCik').onclick = kapat; window.seraKapat = kapat;
  window.__seraDurum = () => ({ av: A && A.av, acik: !!A, lv: seraLv(), sec });
  yasamKanca('sera-buyume', _y => function () { const once = oyunDurumu.aktifEkran === 'life'; _y.apply(this, arguments); if (once || window.__duel) return; try { if (I.seraN() > 0) { I.senk(); E().kutu.forEach(k => { if (k) I.ilerlet(k, k.gerek * I.C.seraKesinti); }); v3Yaz(); } } catch (er) { hataKaydi(er, 'sera-buyume'); } });
})();
