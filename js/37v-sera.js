/* ColoniX — SERA İÇİ (kullanıcı kararı): tek dokunuş. "Topla"ya bas → kahraman yatak yatak yürür, olgunları toplar, yerlerine yenisini diker, suyu varsa sular.
   Rolü bolluk ve altındır; günlük yemek evdeki kutudandır. 3 yatak (Sv3 ve Sv5'te birer yatak daha). Bitkiler maden bölümüyle büyür: 3 bölüm, sulanan 2 bölüm.
   Veri ev kutusuyla ortak: v3.kol3.ev.kutu[1…] (js/37u). Yatağa dokunmak yalnız kısa bilgi gösterir. Test: tests/sera.js */
(function () {
  'use strict';
  const I = window.__evIc, K = window.__kolIc; if (!I || !K) return;
  const G = id => document.getElementById(id), kasa = G('kozmosKasa'), W = 390, H = 400, { TOHUM, E, kutuSayi, cl, hazirMi, kalan } = I;
  const SU_MAL = I.C.suMal, T2 = (tr, en) => window.dilAl && dilAl() === 'en' ? en : tr, sbA = id => T2(TOHUM[id].sebze, (window.DIL_EN && DIL_EN.tam[TOHUM[id].sebze]) || TOHUM[id].sebze);
  const seraLv = () => { let m = 1; try { K.GZ(K.S().cur).plots.forEach(p => { if (p && p.t === 'sera' && p.born) m = Math.max(m, K.lvOf(p)); }); } catch (e) { hataKaydi(e, 'seralv'); } return m; };
  const SU = () => E().su | 0;
  const YER = [[78, 150], [195, 150], [312, 150], [128, 262], [262, 262]]; // yatak i ↔ E().kutu[i + 1]
  const ZY = 172; // zeminin başladığı yükseklik
  let A = null, sec = -1;
  const st = document.createElement('style'); st.textContent = `#seraIc{position:absolute;inset:0;z-index:100;background:#06100d;display:none;flex-direction:column;color:#e8fff3;font-family:Figtree,system-ui,sans-serif}
#seraIc .sUst{display:flex;align-items:center;gap:8px;padding:10px 12px}#seraIc .sUst button{height:38px;padding:0 14px;border-radius:19px;border:1.5px solid rgba(134,239,172,.7);background:rgba(6,30,20,.9);color:#bbf7d0;font:800 14px Figtree,system-ui;cursor:pointer}
#seraIc .sTop{flex:1;font:800 13px Figtree;color:#bbf7d0}#seraIc .sTop small{display:block;font:600 11px Figtree;color:#86d6a8}
#seraIc .sSahne{position:relative;flex:none;margin:0 6px}#seraIc canvas{width:100%;display:block;border-radius:14px;touch-action:manipulation}
#seraIc .sHs{position:absolute;background:transparent;border:0;border-radius:12px;cursor:pointer;-webkit-tap-highlight-color:rgba(134,239,172,.25)}
#seraIc .sSheet{flex:1;min-height:0;overflow-y:auto;padding:10px 14px 18px}#seraIc .sB{display:block;width:100%;height:50px;border-radius:12px;border:0;background:linear-gradient(#7ee08c,#33a84f);color:#05260f;font:800 17px Figtree;cursor:pointer;box-shadow:0 3px 0 #1d6b32}
#seraIc .sSoz{padding:8px 4px 12px;text-align:center;font:700 16px/1.35 Figtree;color:#fff}#seraIc .sSat{display:flex;align-items:center;gap:10px;min-height:52px;margin-top:10px;padding-top:8px;border-top:1px solid rgba(134,239,172,.2);font:700 14px/1.3 Figtree;color:#bbf7d0}#seraIc .sSat span{flex:1;min-width:0}#seraIc .sSat svg{width:36px;height:36px;flex:none}#seraIc .sSat b{color:#fff;font-size:15px}#seraIc .sS{flex:none;height:44px;padding:0 14px;border-radius:12px;border:1px solid #2f7a4a;background:#0c2a1a;color:#bbf7d0;font:800 14px Figtree;cursor:pointer}`;
  document.head.appendChild(st);
  kasa.insertAdjacentHTML('beforeend', '<div id="seraIc" data-noemoji="1"><div class="sUst"><button type="button" id="seraCik" aria-label="Dışarı çık">‹ Dışarı</button><div class="sTop" id="seraBas"></div></div><div class="sSahne" id="seraSahne"><canvas id="seraCan" width="780" height="800"></canvas></div><div class="sSheet" id="seraSheet"></div></div>');
  const sheet = h => { G('seraSheet').innerHTML = h; };

  /* ev kutusu ve sera aynı bitkiyi çizer: filiz → genç bitki → olgun ürün */
  const bitki = window.__bitkiCiz = function (x, id, o, cx, cy, ts) {
    const sw = Math.sin(ts / 900 + cx) * 1.5, ev = o >= 1;
    x.lineCap = 'round';
    if (o < .34) { x.strokeStyle = '#4ade80'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + sw, cy - 14); x.stroke(); x.fillStyle = '#6ee7a0'; x.beginPath(); x.ellipse(cx - 5 + sw, cy - 14, 6, 3, -.5, 0, 7); x.ellipse(cx + 6 + sw, cy - 15, 6, 3, .5, 0, 7); x.fill(); return; }
    const sc = .55 + o * .55;
    x.save(); x.translate(cx, cy); x.scale(sc, sc);
    if (id === 'golet') { /* marul */ for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .42; x.fillStyle = i % 2 ? '#4fcf6b' : '#7ae08a'; x.beginPath(); x.ellipse(Math.cos(a) * 14 + sw, Math.sin(a) * 18 - 14, 9, 17, a + Math.PI / 2, 0, 7); x.fill(); } }
    else if (id === 'ispanak') { /* geniş, koyu yapraklar */ for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .36, ux = Math.cos(a) * 20 + sw, uy = Math.sin(a) * 30 - 2; x.strokeStyle = '#8fd07f'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(0, 0); x.lineTo(ux, uy); x.stroke(); x.fillStyle = i % 2 ? '#2f7d3b' : '#3f9a4c'; x.beginPath(); x.ellipse(ux * .85, uy * .85, 7, 14, a + Math.PI / 2, 0, 7); x.fill(); x.strokeStyle = 'rgba(160,220,140,.7)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(ux * .5, uy * .5); x.lineTo(ux * 1.15, uy * 1.15); x.stroke(); } }
    else if (id === 'misir') { x.strokeStyle = '#4a8f3a'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 0); x.lineTo(sw, -52); x.stroke(); for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#5ecb6a' : '#7ae08a'; x.beginPath(); x.ellipse((i % 2 ? 12 : -12) + sw * .5, -12 - i * 11, 14, 3.6, i % 2 ? -.7 : .7, 0, 7); x.fill(); } if (o >= .67) { x.fillStyle = '#facc15'; x.beginPath(); x.ellipse(7 + sw, -34, 4.5, 11, .15, 0, 7); x.fill(); x.fillStyle = '#4fcf6b'; x.beginPath(); x.ellipse(9 + sw, -28, 5, 10, .25, 0, 7); x.fill(); } }
    else if (id === 'patates') { for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#3f9a55' : '#5ecb6a'; x.beginPath(); x.ellipse((i - 2) * 9 + sw, -12 - (i % 2) * 6, 8, 12, (i - 2) * .22, 0, 7); x.fill(); } if (o >= .67) { x.fillStyle = '#b08457'; [[-9, 4], [3, 6], [12, 3]].forEach(([qx, qy]) => { x.beginPath(); x.ellipse(qx, qy, 6, 4.4, .2, 0, 7); x.fill(); }); } }
    else if (id === 'pancar') { for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .36, ux = Math.cos(a) * 19 + sw, uy = Math.sin(a) * 34 - 4; x.fillStyle = i % 2 ? '#3f9a55' : '#5ab868'; x.beginPath(); x.ellipse(ux * .7, uy * .7, 6, 14, a + Math.PI / 2, 0, 7); x.fill(); x.strokeStyle = '#b03060'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 0); x.lineTo(ux, uy); x.stroke(); } if (o >= .67) { x.fillStyle = '#7d1b45'; x.beginPath(); x.ellipse(0, 2, 10, 7, 0, 0, 7); x.fill(); } }
    else if (id === 'bezelye') { x.strokeStyle = '#3f9a55'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-12 + sw, -16, 12 + sw, -32, sw, -52); x.stroke(); for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#5ecb6a' : '#7ae08a'; x.beginPath(); x.ellipse((i % 2 ? 10 : -10) + sw * .5, -8 - i * 9, 9, 5, i % 2 ? -.4 : .4, 0, 7); x.fill(); } if (o >= .67) [[-12, -20], [12, -30], [-9, -42]].forEach(([qx, qy]) => { x.fillStyle = '#4c9a3c'; x.beginPath(); x.ellipse(qx + sw * .6, qy, 3.6, 10, qx < 0 ? .35 : -.35, 0, 7); x.fill(); x.fillStyle = '#b5e58c'; [-4, 0, 4].forEach(k => { x.beginPath(); x.arc(qx + sw * .6, qy + k, 1.7, 0, 7); x.fill(); }); }); }
    else { for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .38; x.strokeStyle = '#5ecb6a'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(Math.cos(a) * 10, Math.sin(a) * 20, Math.cos(a) * 20 + sw, Math.sin(a) * 36 - 6); x.stroke(); } if (id === 'filiz' && o >= .67) { x.fillStyle = '#f97316'; x.beginPath(); x.moveTo(-7, -4); x.lineTo(7, -4); x.lineTo(0, 8); x.closePath(); x.fill(); } }
    x.restore();
    if (ev) { const r = window.__sebRes && __sebRes(id), b = 30, yy = cy - 24 + Math.sin(ts / 420 + cx) * 1.2; const g = x.createRadialGradient(cx, yy, 2, cx, yy, 26); g.addColorStop(0, 'rgba(255,240,150,.55)'); g.addColorStop(1, 'rgba(255,240,150,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, yy, 26, 0, 7); x.fill(); if (r) x.drawImage(r, cx - b / 2, yy - b / 2, b, b); }
  };
  function ciz(x, ts) {
    const e = E(), n = kutuSayi() - 1, t = ts / 1000;
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9fe3d6'); g.addColorStop(.55, '#cdeee4'); g.addColorStop(1, '#7fc49a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(255,255,255,.55)'; [[60, 40, 40], [250, 28, 52]].forEach(([cx, cy, r], i) => { x.beginPath(); x.ellipse(cx + Math.sin(t / 3 + i) * 8, cy, r, 12, 0, 0, 7); x.fill(); });
    x.fillStyle = '#d8a66a'; x.beginPath(); x.arc(290, 50, 14, 0, 7); x.fill();
    // cam kubbe çerçevesi
    x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 3; x.beginPath(); x.moveTo(6, H); x.lineTo(6, 120); x.quadraticCurveTo(6, 4, W / 2, 4); x.quadraticCurveTo(W - 6, 4, W - 6, 120); x.lineTo(W - 6, H); x.stroke(); x.lineWidth = 1.6; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(i * W / 5, 4); x.lineTo(i * W / 5 + (i - 2.5) * 14, H); x.stroke(); } x.beginPath(); x.moveTo(6, 120); x.lineTo(W - 6, 120); x.stroke();
    { const zg = x.createLinearGradient(0, ZY, 0, H); zg.addColorStop(0, '#4d4032'); zg.addColorStop(1, '#8a7560'); x.fillStyle = zg; x.fillRect(0, ZY, W, H - ZY); x.strokeStyle = 'rgba(0,0,0,.2)'; x.lineWidth = 1.4; for (let i = -7; i <= 7; i++) { x.beginPath(); x.moveTo(W / 2 + i * 30, ZY); x.lineTo(W / 2 + i * 66, H); x.stroke(); } [186, 212, 246, 290, 342].forEach(q => { x.beginPath(); x.moveTo(0, q); x.lineTo(W, q); x.stroke(); }); }
    // yataklar
    const yatak = ([cx, cy], i) => {
      x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.ellipse(cx, cy + 24, 52, 6, 0, 0, 7); x.fill();
      const k = (A.eski && A.eski[i]) || e.kutu[i + 1], acik = i < n; x.fillStyle = acik ? '#7a5636' : '#4a4a4a'; x.beginPath(); x.roundRect(cx - 46, cy - 6, 92, 30, 5); x.fill(); x.fillStyle = acik ? '#3b2414' : '#2a2a2a'; x.beginPath(); x.roundRect(cx - 42, cy - 10, 84, 14, 5); x.fill(); if (acik && k && k.s) { x.fillStyle = 'rgba(56,130,190,.35)'; x.beginPath(); x.roundRect(cx - 42, cy - 10, 84, 14, 5); x.fill(); }
      if (!acik) { x.fillStyle = 'rgba(255,255,255,.5)'; x.font = '800 10px Figtree'; x.textAlign = 'center'; x.fillText((window.dilAl && dilAl() === 'en' ? 'Level ' : 'Seviye ') + (i === 3 ? 3 : 5), cx, cy + 12); x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 2; x.strokeRect(cx - 7, cy - 4, 14, 10); return; }
      if (k) bitki(x, k.id, cl(k.buy / k.gerek, 0, 1), cx, cy - 6, ts);
      if (i === sec) { x.strokeStyle = '#fde047'; x.lineWidth = 2.4; x.setLineDash([6, 4]); x.lineDashOffset = -ts / 60; x.beginPath(); x.roundRect(cx - 50, cy - 70, 100, 98, 10); x.stroke(); x.setLineDash([]); }
      if (A.su && A.su.i === i) { x.fillStyle = 'rgba(125,211,252,.85)'; for (let d = 0; d < 7; d++) { const q = (A.su.p * 1.4 + d / 7) % 1; x.beginPath(); x.arc(cx - 24 + d * 8, cy - 62 + q * 56, 2.2, 0, 7); x.fill(); } }
      if (k && k.yeni && window.__yeniEtiket) __yeniEtiket(x, cx, cy + 12, t);
    };
    /* derinlik: arka sıra → (koridordaysa) kahraman → ön sıra → (öndeyse) kahraman */
    const kisi = () => { const a = A.av, sc = 1.9 * (1 + (a.y - 316) / 76 * .1); x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(a.x, a.y + 1, 15 * sc, 4 * sc, 0, 0, 7); x.fill(); try { K.cizAvatar(x, K.S().avatar, a.x, a.y, sc, a.dir, a.yur || 0, ts, false); } catch (e) { hataKaydi(e, 'sera-avatar'); } }, arkada = A.av.y < 266;
    YER.forEach((q, i) => { if (i < 3) yatak(q, i); }); if (arkada) kisi(); YER.forEach((q, i) => { if (i > 2) yatak(q, i); }); if (!arkada) kisi();
    // su deposu göstergesi
    x.fillStyle = 'rgba(30,90,150,.9)'; x.fillRect(W - 40, 28, 26, 56); x.fillStyle = '#7dd3fc'; const su = cl(SU() / 80, 0, 1); x.fillRect(W - 38, 82 - 52 * su, 22, 52 * su); x.strokeStyle = '#e0f2fe'; x.lineWidth = 2; x.strokeRect(W - 40, 28, 26, 56);
    x.fillStyle = '#075985'; x.font = '800 9px Figtree'; x.textAlign = 'center'; x.fillText(T2('SU', 'WATER'), W - 27, 24); if (A.tasi) A.tasi.slice(-3).forEach((id, i, L) => { const r = window.__sebRes && __sebRes(id); if (r) x.drawImage(r, A.av.x - 11 + (i - (L.length - 1) / 2) * 15, A.av.y - 118 + Math.sin(t * 3 + i) * 1.5, 22, 22); });
    // asma ışık
    if (seraLv() >= 3) { x.fillStyle = '#fff2b0'; [100, 195, 290].forEach(cx => { x.fillRect(cx - 14, 96, 28, 5); const gg = x.createRadialGradient(cx, 102, 2, cx, 102, 46); gg.addColorStop(0, 'rgba(255,240,170,.35)'); gg.addColorStop(1, 'rgba(255,240,170,0)'); x.fillStyle = gg; x.beginPath(); x.arc(cx, 102, 46, 0, 7); x.fill(); x.fillStyle = '#fff2b0'; }); }
  }
  /* yürüyüş: arazi/ev ile aynı (js/25b) */
  const seraKis = (x, y) => ({ x: cl(x, 14, W - 14), y: cl(y, 192, 392) }), SRD = icDunya({ OB: YER.slice(3).map(([cx, cy]) => [cx - 46, cy - 12, cx + 46, cy + 30]), sinir: seraKis }); // iki yatak sırasının arası da yürünür
  const seraYuru = (x, y) => { if (!A || A.top) return; const h = seraKis(x, y); if (SRD.dolu(h)) return; A.yol = SRD.yol({ x: A.av.x, y: A.av.y }, h); A.bitir = null; };
  icSurus(G('seraIc'), { A: () => A, engel: () => !A || !!A.top, kay: '#seraSheet' });
  G('seraCan').onclick = ev => { if (!A) return; const r = G('seraCan').getBoundingClientRect(), y = (ev.clientY - r.top) / r.height * H; if (y > ZY) seraYuru((ev.clientX - r.left) / r.width * W, y); };
  function dongu(ts) {
    if (!A) return; A.raf = requestAnimationFrame(dongu); const dt = Math.min(.05, (ts - (A.son || ts)) / 1000); A.son = ts; icAdim(A, dt, SRD.kay); I.senk(); toplaAdim(ts); if (!A) return; if (A.su) { A.su.p += dt / 1.1; if (A.su.p >= 1) A.su = null; }
    const c = G('seraCan'), x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, W, H); ciz(x, ts);
  }
  const yataklar = () => E().kutu.slice(1, kutuSayi());
  function bas() { G('seraBas').innerHTML = `${T2('Sera', 'Greenhouse')} • ${T2('Seviye', 'Level')} ${seraLv()}<small>${T2(`${yataklar().filter(hazirMi).length} yatak hazır`, `${yataklar().filter(hazirMi).length} beds ready`)}</small>`; }
  function hs() { const s = G('seraSahne'); s.querySelectorAll('.sHs').forEach(b => b.remove()); YER.forEach(([cx, cy], i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'sHs'; b.setAttribute('aria-label', T2('Yatak ', 'Bed ') + (i + 1)); b.style.cssText = `left:${(cx - 50) / W * 100}%;top:${(cy - 70) / H * 100}%;width:${100 / W * 100}%;height:${98 / H * 100}%`; b.onclick = () => { if (!A || A.top) return; sec = i; seraYuru(cx, i < 3 ? 198 : 326); panel(); }; s.appendChild(b); }); }
  /* TEK düğme: "Topla". Seçili yatak yalnız bilgi verir. */
  function panel() {
    if (!A || A.top) return; I.senk(); const L = yataklar(), hz = L.filter(hazirMi).length, enY = Math.min(...L.map(kalan)), k = sec >= 0 ? E().kutu[sec + 1] : null, kilit = sec >= L.length; bas();
    let h = hz ? `<button class="sB" id="seraTop" onclick="seraTopla()">${T2('Topla', 'Harvest')}</button>` : `<div class="sSoz">${T2(`Sebzeler büyüyor, ${enY} bölüm oyna.`, `Growing. Play ${enY} level${enY > 1 ? 's' : ''}.`)}</div>`;
    if (kilit) h += `<div class="sSat"><span>${T2(`Bu yatak sera seviye ${sec === 3 ? 3 : 5}’te açılır.`, `This bed opens at greenhouse level ${sec === 3 ? 3 : 5}.`)}</span></div>`;
    else if (k) h += `<div class="sSat">${I.sebIk(k.id)}<span><b>${sbA(k.id)}</b><br>${hazirMi(k) ? T2('Hazır', 'Ready') : T2(`${kalan(k)} bölüm sonra hazır`, `Ready in ${kalan(k)} level${kalan(k) > 1 ? 's' : ''}`)}</span></div>`;
    if (window.__kademeHepsi || evSuDepo()) h += SU() >= SU_MAL ? `<div class="sSat"><span>${T2('Su var: dikilen bitki 1 bölüm erken büyür.', 'Water is ready: new plants grow 1 level faster.')}</span></div>` : `<div class="sSat"><span>${T2('Su bitti. Sulanan bitki 1 bölüm erken büyür.', 'Out of water. Watered plants grow 1 level faster.')}</span><button class="sS" onclick="seraEve('dolap')">${T2('Su üret', 'Make water')} ›</button></div>`;
    sheet(h);
  }
  /* Topla sahnesi: sonuç baştan kaydedilir, kahraman yatakları tek tek dolaşır */
  window.seraTopla = () => {
    if (!A || A.top) return; I.senk(); const e = E(), L = []; A.eski = {}; for (let i = 0; i < kutuSayi() - 1; i++) { const r = I.topla1(e, i + 1); if (r) { A.eski[i] = r.eski; L.push(Object.assign({ i, s: e.kutu[i + 1].s }, r)); } }
    if (!L.length) { A.eski = null; return panel(); } v3Yaz(); try { hudYenile(); muzikMotoru.efektCal('kaydir'); muzikMotoru.titret(12); } catch (x) { hataKaydi(x, 'sera-ses'); }
    sec = -1; A.tasi = []; L.sort((a, b) => (a.i > 2) - (b.i > 2) || (a.i > 2 ? b.i - a.i : a.i - b.i)); A.top = { L, n: -1, t0: 0, var: false }; sheet(`<div class="sSoz" role="status">${T2('Topluyor…', 'Harvesting…')}</div>`); ileri();
  };
  function ileri() {
    const s = A.top, r = s.L[++s.n]; if (!r) { const n = s.L.reduce((a, q) => a + q.n, 0); A.top = null; A.tasi = null; A.eski = null; try { muzikMotoru.efektCal('saf'); muzikMotoru.titret([20, 30, 20]); } catch (x) { hataKaydi(x, 'sera-ses'); } toastGoster(T2(`+${n} sebze`, `+${n} vegetables`), 'emerald'); return panel(); }
    s.var = false; s.t0 = 0; s.b = performance.now(); const [cx] = YER[r.i], h = seraKis(cx, r.i < 3 ? 198 : 310); if (SRD.dolu(h)) h.y = 326; A.yol = SRD.yol({ x: A.av.x, y: A.av.y }, h); A.bitir = () => { if (A && A.top === s) s.var = true; };
  }
  function toplaAdim(ts) {
    const s = A.top; if (!s) return; if (!s.var) { if (performance.now() - s.b < 7000) return; s.var = true; } const r = s.L[s.n];
    if (!s.t0) { s.t0 = ts; s.al = 0; } if (!s.al && ts - s.t0 > 420) { s.al = 1; delete A.eski[r.i]; A.tasi.push(r.id); if (r.s) A.su = { i: r.i, p: 0 }; try { muzikMotoru.efektCal('kaydir'); muzikMotoru.titret(15); } catch (x) { hataKaydi(x, 'sera-ses'); } } if (ts - s.t0 > 800) ileri();
  }
  window.seraOyna = () => { kapat(); try { kolonKapat(); } catch (x) { hataKaydi(x, 'sera-oyna'); } oynaBasla(); };
  window.seraEve = k => { const i = K.GZ(K.S().cur).plots.findIndex(p => p && p.t === 'ev' && p.born); if (i < 0) return; kapat(); evIcAc(i); setTimeout(() => { try { git(k); } catch (x) { hataKaydi(x, 'sera-eve'); } }, 350); };
  window.seraPanel = panel;
  window.seraGir = function (ip) {
    try { K.kapat(); } catch (x) { hataKaydi(x, 'sera-kapat'); }
    A = { raf: 0, son: 0, su: null, av: { x: 195, y: 372, dir: 1, yur: 0 }, yol: [], bitir: null, cubuk: null }; sec = -1; I.senk(); G('seraIc').style.display = 'flex'; hs(); panel(); A.raf = requestAnimationFrame(dongu); if (window.analitik) analitik('sera_ici', { lv: seraLv() });
  };
  function kapat() { if (!A) return; cancelAnimationFrame(A.raf); A = null; G('seraIc').style.display = 'none'; try { window.__kolYenile && window.__kolYenile(); } catch (x) { hataKaydi(x, 'sera-yenile'); } }
  G('seraCik').onclick = () => kapat(); window.seraKapat = kapat;
  window.__seraDurum = () => ({ av: A && A.av, acik: !!A, lv: seraLv(), sec, top: !!(A && A.top) });
})();
