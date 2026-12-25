/* ===== 37w: KARANLIK SU — gölün altındaki geniş dünya (klasik betik) =====
   Gölün üstünde "Karanlık suya gir" → tam ekran su altı: sağa-sola 2800, aşağı 2800 birim. Parmakla sürükle = yüz.
   Dalgıç: gözlük + oksijen tüpü + el feneri. Derine indikçe kararır; fener dışında yalnız canlıların kendi ışığı görünür.
   13 garip canlı (keşfedince +altın, koleksiyon), cam element tüpleri (bazı bölümlerde bol) ve günlük Derin Sandık
   (3 element + altın). Elementler Öncü-1 / ev dolabına (v3.kol3.ev.dolap) gider. Durum: v3.su = { canlar, sandik, n }. */
(function () {
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (tr, en) => EN() ? en : tr;
  const WW = 2800, HH = 2800, SURF = 120, EL6 = ['H', 'C', 'O', 'N', 'P', 'K'], ELC = { H: '#7dd3fc', C: '#a3a3a3', O: '#fb7185', N: '#a78bfa', P: '#fbbf24', K: '#f0abfc' };
  const gunNo = () => Math.floor(Date.now() / 864e5), SU = () => { v3.su = v3.su || {}; const s = v3.su; s.canlar = s.canlar || {}; s.sandik = s.sandik || 0; s.n = s.n || 0; return s; };
  const rng = a => () => (a = (a * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const fl = x => 2610 + 70 * Math.sin(x / 170) + 45 * Math.sin(x / 57 + 1) + 40 * Math.sin(x / 530 + 2);
  const dolap = () => { try { return window.__evIc.E().dolap; } catch (e) { return null; } };

  /* canlılar: [kod, ad, açıklama, y0, y1, boyut, algı yarıçapı] */
  const TUR = [
    ['prizma', ['Prizma Çan', 'Prism Bell'], ['Işığı kırıp renklere ayırıyor.', 'It splits light into colors.'], 220, 900, 1.05, 170],
    ['spor', ['Spor Bulutu', 'Spore Cloud'], ['Dokunursan dağılıyor.', 'It scatters when touched.'], 160, 800, 1, 150],
    ['mobius', ['Burgulu Kurdele', 'Twist Ribbon'], ['Hangi yüzü ön, belli değil.', "You can't tell its front from its back."], 350, 1250, 1.1, 190],
    ['yelken', ['Peçe Vatozu', 'Veil Ray'], ['Peçesi suda yavaşça dalgalanıyor.', 'Its veil drifts slowly in the water.'], 450, 1400, 1.3, 230],
    ['igne', ['İğne Sürüsü', 'Needle Swarm'], ['Yaklaşırsan dağılıyor.', 'They scatter when you come close.'], 550, 1600, 1, 170],
    ['fraktal', ['Fener Dalı', 'Lantern Branch'], ['Dalları kendini tekrarlıyor.', 'Its branches repeat themselves.'], 700, 1700, 1.1, 190],
    ['yorunge', ['Halkalı Göz', 'Ringed Eye'], ['Seni gözleriyle izliyor.', 'It follows you with its eye.'], 800, 1900, 1, 190],
    ['koro', ['Boş Koro', 'Hollow Choir'], ['Halkalar sırayla ışıyor.', 'The rings glow in turn.'], 950, 2100, 1.1, 200],
    ['dugum', ['Düğüm Kurdu', 'Knot Worm'], ['Kendi kendine bağlı kalmış.', 'It has tied itself in a knot.'], 1100, 2200, 1, 190],
    ['kabuk', ['Ayna Kabuk', 'Mirror Shell'], ['Açılınca içinden ışık sızıyor.', 'Light seeps out when it opens.'], 1250, 2300, 1, 170],
    ['tac', ['Taç Yıldızı', 'Crown Star'], ['Kollarının ucunda yüzler var.', 'Faces sit at the tips of its arms.'], 1450, 2450, 1.15, 200],
    ['dev', ['Derin Ağız', 'Deep Maw'], ['Yalnızca iki yem ışığı görünüyor.', 'Only its two lure lights show.'], 1800, 2500, 1.4, 260],
    ['ucayak', ['Üç Bacak', 'Tripod'], ['Dipte sessizce yürüyor.', 'It walks silently on the floor.'], 0, 0, 1.2, 200]
  ];
  const TURK = TUR.map(a => a[0]);

  /* ---------- canlı çizimleri: x ctx (konuma taşınmış, ölçekli), c canlı, T zaman, P: 0 gövde / 1 ışık ---------- */
  const glow = (x, X, Y, R, col, a) => { const g = x.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); x.fillStyle = g; x.beginPath(); x.arc(X, Y, R, 0, 7); x.fill(); };
  const CIZ = {
    prizma(x, c, T, P) {
      const p = Math.sin(T * 1.6 + c.ph) * .5 + .5;
      if (P) { glow(x, 0, -14, 46, 'rgba(160,220,255,A)', .35 + p * .25); for (let i = 0; i < 7; i++) { const a = -Math.PI + (i + .5) / 7 * Math.PI; glow(x, Math.cos(a) * 28, Math.sin(a) * 22 - 4, 7, `hsla(${190 + i * 25},100%,70%,A)`, .8); } return; }
      x.beginPath(); x.moveTo(-36, 0); x.bezierCurveTo(-36, -46 - p * 6, 36, -46 - p * 6, 36, 0); x.quadraticCurveTo(0, 10 + p * 5, -36, 0);
      const g = x.createLinearGradient(0, -44, 0, 8); g.addColorStop(0, 'rgba(170,230,255,.42)'); g.addColorStop(1, 'rgba(210,120,255,.16)'); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(225,245,255,.55)'; x.lineWidth = 1.2; x.stroke();
      for (let i = 0; i < 7; i++) { const a = -Math.PI + (i + .5) / 7 * Math.PI; x.strokeStyle = `hsla(${190 + i * 25},100%,70%,.55)`; x.lineWidth = 1.4; x.beginPath(); x.moveTo(0, -6); x.lineTo(Math.cos(a) * 32, Math.sin(a) * 30 - 4); x.stroke(); }
      x.lineWidth = 1.2; for (let i = 0; i < 7; i++) { x.strokeStyle = 'rgba(190,215,255,.4)'; x.beginPath(); for (let k = 0; k <= 8; k++) { const px = -30 + i * 10 + Math.sin(T * 2 + i + k * .7) * 3, py = 2 + k * 7; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
    },
    spor(x, c, T, P) {
      for (let i = 0; i < 22; i++) {
        const a = i * 2.4 + c.ph, r = 10 + (i * 37 % 46), px = Math.cos(a + T * .22 * (i % 2 ? 1 : -1)) * r * 1.2 + c.px * (.6 + i % 4 * .2), py = Math.sin(a * 1.3 + T * .3) * r * .8 + c.py * (.6 + i % 3 * .2), rr = 3 + (i * 7 % 6);
        if (P) { glow(x, px, py, rr * 2.4, 'rgba(190,255,170,A)', .35 + .3 * Math.sin(T * 2 + i)); continue; }
        x.fillStyle = 'rgba(190,255,170,.2)'; x.strokeStyle = 'rgba(220,255,200,.45)'; x.lineWidth = 1; x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill(); x.stroke();
      }
    },
    mobius(x, c, T, P) {
      const N = 18; let pr = null;
      for (let i = 0; i <= N; i++) {
        const u = i / N, px = (u - .5) * 160, py = Math.sin(u * 6 + T * 2 + c.ph) * 16, tw = u * 9 + T * 1.5, w = 15 * Math.cos(tw) * (.4 + Math.sin(u * 3.14)), cur = { px, py, w, f: Math.cos(tw) > 0 };
        if (P) { if (i % 3 === 0) glow(x, px, py + w, 6, 'rgba(255,200,150,A)', .45); pr = cur; continue; }
        if (pr) { x.fillStyle = cur.f ? 'rgba(255,150,90,.82)' : 'rgba(90,210,255,.82)'; x.beginPath(); x.moveTo(pr.px, pr.py - pr.w); x.lineTo(cur.px, cur.py - cur.w); x.lineTo(cur.px, cur.py + cur.w); x.lineTo(pr.px, pr.py + pr.w); x.closePath(); x.fill(); x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = .8; x.stroke(); }
        pr = cur;
      }
    },
    yelken(x, c, T, P) {
      const N = 16, top = [], alt = [];
      for (let i = 0; i <= N; i++) { const u = i / N, am = 40 * Math.sin(u * 3.14) + 3, w = Math.sin(u * 8 - T * 3 + c.ph) * 6; top.push([34 - u * 140, -am - w]); alt.push([34 - u * 140, am * .85 + w]); }
      if (P) { for (let i = 1; i < N; i += 2) glow(x, top[i][0], 0, 9, 'rgba(255,170,230,A)', .25); return; }
      x.beginPath(); x.moveTo(40, 0); top.forEach(q => x.lineTo(q[0], q[1])); alt.slice().reverse().forEach(q => x.lineTo(q[0], q[1])); x.closePath();
      const g = x.createLinearGradient(-100, 0, 40, 0); g.addColorStop(0, 'rgba(255,170,220,.08)'); g.addColorStop(1, 'rgba(255,190,240,.34)'); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(255,210,240,.4)'; x.lineWidth = 1; x.stroke();
      x.strokeStyle = 'rgba(255,200,235,.32)'; for (let i = 1; i < N; i++) { x.beginPath(); x.moveTo(top[i][0], top[i][1] * .2); x.lineTo(top[i][0] + 6, alt[i][1]); x.stroke(); }
      for (let i = 2; i < N; i += 2) { x.beginPath(); for (let k = 0; k <= 5; k++) { const px = alt[i][0] + Math.sin(T * 2 + i + k) * 3, py = alt[i][1] + k * 6; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
      x.fillStyle = 'rgba(80,40,90,.8)'; x.beginPath(); x.ellipse(40, 0, 9, 7, 0, 0, 7); x.fill();
    },
    igne(x, c, T, P) {
      for (let i = 0; i < 16; i++) {
        const a = i * .43 + T * .7 * (i % 2 ? 1 : -1) + c.ph, r = 20 + (i % 5) * 9 + c.px * .4, px = Math.cos(a) * r * 1.5, py = Math.sin(a) * r * .65 + c.py * .4, tg = a + (i % 2 ? Math.PI / 2 : -Math.PI / 2);
        const ex = px + Math.cos(tg) * 8, ey = py + Math.sin(tg) * 4;
        if (P) { glow(x, ex, ey, 6, 'rgba(160,255,240,A)', .9); continue; }
        x.strokeStyle = 'rgba(190,235,240,.85)'; x.lineWidth = 1.8; x.lineCap = 'round'; x.beginPath(); x.moveTo(px - Math.cos(tg) * 8, py - Math.sin(tg) * 4); x.lineTo(ex, ey); x.stroke();
      }
    },
    fraktal(x, c, T, P) {
      const br = (len, ang, d) => { const sw = Math.sin(T * .9 + d * 1.2 + c.ph) * .16, a = ang + sw, ex = Math.cos(a) * len, ey = Math.sin(a) * len; if (!P) { x.strokeStyle = `rgba(${150 - d * 15},${210 - d * 12},255,${.85 - d * .1})`; x.lineWidth = Math.max(1, 4 - d); x.beginPath(); x.moveTo(0, 0); x.lineTo(ex, ey); x.stroke(); } if (d >= 4) { if (P) glow(x, ex, ey, 9, 'rgba(120,230,255,A)', .75 + .2 * Math.sin(T * 3 + ex)); return; } x.save(); x.translate(ex, ey); br(len * .68, a - .55, d + 1); br(len * .68, a + .5, d + 1); x.restore(); };
      x.save(); x.translate(0, 34); br(32, -Math.PI / 2, 0); x.restore();
    },
    yorunge(x, c, T, P) {
      const lx = c.lx || 0, ly = c.ly || 0;
      for (let k = 0; k < 3; k++) {
        const rx = 30 + k * 13, ry = 10 + k * 5, rot = T * (.6 + k * .3) * (k % 2 ? -1 : 1), ph = T * (1.2 + k * .5) + k * 2;
        if (!P) { x.save(); x.rotate(rot * .3); x.strokeStyle = `rgba(190,170,255,${.5 - k * .08})`; x.lineWidth = 1.3; x.beginPath(); x.ellipse(0, 0, rx, ry, rot, 0, 7); x.stroke(); x.restore(); }
        const sx = Math.cos(ph) * rx, sy = Math.sin(ph) * ry, cr = Math.cos(rot), sr = Math.sin(rot), px = sx * cr - sy * sr, py = sx * sr + sy * cr;
        if (P) glow(x, px, py, 7, 'rgba(210,190,255,A)', .85); else { x.fillStyle = '#e9d5ff'; x.beginPath(); x.arc(px, py, 2.6, 0, 7); x.fill(); }
      }
      if (P) { glow(x, lx * 5, ly * 5, 14, 'rgba(200,170,255,A)', .5); return; }
      x.fillStyle = '#f5f3ff'; x.beginPath(); x.arc(0, 0, 16, 0, 7); x.fill(); const g = x.createRadialGradient(lx * 5, ly * 5, 1, lx * 5, ly * 5, 9); g.addColorStop(0, '#c4b5fd'); g.addColorStop(1, '#6d28d9'); x.fillStyle = g; x.beginPath(); x.arc(lx * 5, ly * 5, 9, 0, 7); x.fill(); x.fillStyle = '#05010d'; x.beginPath(); x.arc(lx * 6, ly * 6, 4, 0, 7); x.fill();
    },
    koro(x, c, T, P) {
      for (let i = 0; i < 7; i++) {
        const px = -102 + i * 34, py = Math.sin(T * .8 + i * .5 + c.ph) * 9, b = .5 + .5 * Math.sin(T * 3 - i * .8), r = 14 + b * 4;
        if (P) { glow(x, px, py, r * 2, 'rgba(160,255,215,A)', .15 + b * .55); continue; }
        x.strokeStyle = `rgba(200,255,230,${.35 + b * .45})`; x.lineWidth = 3; x.beginPath(); x.arc(px, py, r, 0, 7); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 1; x.beginPath(); x.arc(px - 2, py - 2, r - 4, 3.6, 5.2); x.stroke();
      }
    },
    dugum(x, c, T, P) {
      for (let i = 0; i < 56; i++) {
        const u = i / 56 * 6.2832 + T * .25, X = (Math.sin(u) + 2 * Math.sin(2 * u)) * 14, Y = (Math.cos(u) - 2 * Math.cos(2 * u)) * 11, Z = Math.sin(3 * u), b = .5 + .5 * Math.sin(T * 4 - i * .3), r = 3.3 + Z * 1.1;
        if (P) { glow(x, X, Y, r * 2.6, `hsla(${300 + i * 2},100%,70%,A)`, .15 + b * .5); continue; }
        x.fillStyle = `hsl(${300 + i * 2},70%,${42 + Z * 10}%)`; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill();
      }
    },
    kabuk(x, c, T, P) {
      const op = .5 + .5 * Math.sin(T * .8 + c.ph);
      if (P) { glow(x, 0, 0, 42, 'rgba(255,240,190,A)', .12 + op * .6); return; }
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832 + T * .1; x.save(); x.rotate(a); x.translate(14 + op * 14, 0); const g = x.createLinearGradient(0, -12, 24, 12); g.addColorStop(0, '#9fb8bd'); g.addColorStop(.5, '#40606a'); g.addColorStop(1, '#16282f'); x.fillStyle = g; x.beginPath(); x.moveTo(-6, -11); x.lineTo(20, -8); x.lineTo(26, 0); x.lineTo(20, 8); x.lineTo(-6, 11); x.closePath(); x.fill(); x.strokeStyle = 'rgba(210,240,245,.55)'; x.lineWidth = 1; x.stroke(); x.restore(); }
    },
    tac(x, c, T, P) {
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * 6.2832 + T * .22 + c.ph, L = 42 + Math.sin(T + i) * 4, ex = Math.cos(a) * L, ey = Math.sin(a) * L, mx = Math.cos(a + .35) * L * .55, my = Math.sin(a + .35) * L * .55;
        if (P) { glow(x, ex, ey, 11, 'rgba(255,200,120,A)', .7); continue; }
        x.strokeStyle = '#7a3b52'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(mx, my, ex, ey); x.stroke(); x.strokeStyle = '#c4688a'; x.lineWidth = 2.4; x.stroke();
        x.fillStyle = '#ffe3b0'; x.beginPath(); x.arc(ex, ey, 6, 0, 7); x.fill(); x.fillStyle = '#2a0f1c'; x.beginPath(); x.arc(ex - 2, ey - 1, 1.2, 0, 7); x.arc(ex + 2, ey - 1, 1.2, 0, 7); x.fill();
      }
      if (P) { glow(x, 0, 0, 22, 'rgba(255,170,150,A)', .5); return; }
      x.fillStyle = '#5a2840'; x.beginPath(); x.arc(0, 0, 11, 0, 7); x.fill(); x.strokeStyle = '#ffb9a0'; x.lineWidth = 1.5; x.beginPath(); x.arc(0, 0, 6, 0, 7); x.stroke();
    },
    dev(x, c, T, P) {
      const v = c.vis || 0, sw = Math.sin(T * 1.1 + c.ph) * 8;
      if (P) { [[78, -88], [104, -70]].forEach(([bx, by], i) => glow(x, bx + sw * (i ? -.6 : 1), by, 18, i ? 'rgba(255,120,150,A)' : 'rgba(120,255,230,A)', .85 + .15 * Math.sin(T * 3 + i))); if (v > .05) for (let i = 0; i < 12; i++) glow(x, 40 + i * 6, 14 + Math.sin(i * 1.3) * 3, 3.5, 'rgba(255,255,230,A)', .5 * v); return; }
      x.globalAlpha = .15 + v * .75; x.fillStyle = '#16072a'; x.beginPath(); x.ellipse(0, 0, 112, 58, 0, 0, 7); x.fill(); x.fillStyle = '#080212'; x.beginPath(); x.ellipse(52, 12, 64, 22, 0, 0, 7); x.fill(); x.fillStyle = '#ece8ff'; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(40 + i * 6, 0 + Math.sin(i * 1.3) * 3); x.lineTo(43 + i * 6, 16 + Math.sin(i * 1.3) * 3); x.lineTo(46 + i * 6, 0 + Math.sin(i * 1.3) * 3); x.fill(); }
      x.globalAlpha = 1; x.strokeStyle = 'rgba(80,60,110,.9)'; x.lineWidth = 2; [[78, -88], [104, -70]].forEach(([bx, by], i) => { x.beginPath(); x.moveTo(56 + i * 10, -50); x.quadraticCurveTo(70 + i * 20, -100, bx + sw * (i ? -.6 : 1), by); x.stroke(); });
    },
    ucayak(x, c, T, P) {
      const ph = T * 1.4 + c.ph, foot = [];
      for (let i = 0; i < 3; i++) { const q = ph + i * 2.094, fx = (i - 1) * 30 + Math.sin(q) * 14, lift = Math.max(0, Math.cos(q)) * 10, fy = 34 - lift; foot.push([fx, fy]); }
      if (P) { foot.forEach(f => glow(x, f[0], f[1], 7, 'rgba(255,170,90,A)', .85)); glow(x, 0, -14, 22, 'rgba(255,140,80,A)', .55); return; }
      x.lineCap = 'round'; foot.forEach((f, i) => { const hx = (i - 1) * 9, kx = hx + (f[0] - hx) * .45 + (i - 1) * 8, ky = -10; x.strokeStyle = '#2b1a24'; x.lineWidth = 3.2; x.beginPath(); x.moveTo(hx, -6); x.lineTo(kx, ky + 8); x.lineTo(f[0], f[1]); x.stroke(); });
      const g = x.createRadialGradient(-4, -22, 2, 0, -14, 20); g.addColorStop(0, '#6b3d52'); g.addColorStop(1, '#1b0e16'); x.fillStyle = g; x.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832; x.lineTo(Math.cos(a) * 17, -14 + Math.sin(a) * 14); } x.closePath(); x.fill(); x.strokeStyle = 'rgba(255,170,120,.5)'; x.lineWidth = 1; x.stroke();
    }
  };

  let E = null; // etkin dalış durumu

  window.suAltiAc = function () {
    if (E) return; const S0 = SU(), gn = gunNo(), r = rng(gn * 31 + 7);
    const el = document.createElement('div'); el.id = 'suEkran'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', t('Karanlık su', 'Dark water'));
    el.style.cssText = 'position:fixed;inset:0;z-index:300;background:#000;max-width:520px;margin:0 auto;touch-action:none;overflow:hidden;font-family:Figtree,system-ui,sans-serif';
    el.innerHTML = `<canvas id="suCv" style="position:absolute;inset:0;width:100%;height:100%;display:block"></canvas>
      <div style="position:absolute;left:0;right:0;top:0;padding:max(10px,env(safe-area-inset-top)) 12px 0;display:flex;align-items:center;gap:10px;pointer-events:none">
        <button id="suCik" aria-label="${t('Yüzeye çık', 'Surface')}" style="pointer-events:auto;min-width:46px;min-height:46px;border-radius:23px;border:1.5px solid rgba(94,234,212,.7);background:rgba(4,12,24,.8);color:#bff7e8;font:800 18px Figtree">✕</button>
        <div style="flex:1;text-align:center"><b id="suDer" style="color:#e0f2fe;font:800 20px Figtree;text-shadow:0 2px 6px #000">0 m</b></div>
        <div id="suSay" style="min-height:40px;padding:0 12px;border-radius:20px;border:1.5px solid rgba(255,255,255,.25);background:rgba(4,12,24,.8);color:#e0f2fe;font:800 13px Figtree;display:flex;align-items:center">🐙 0/${TUR.length}</div></div>
      <div style="position:absolute;left:12px;bottom:max(14px,env(safe-area-inset-bottom));display:flex;align-items:center;gap:8px;pointer-events:none"><span style="font-size:17px">🫧</span><div style="width:110px;height:10px;border-radius:5px;background:rgba(255,255,255,.15);overflow:hidden"><i id="suHava" style="display:block;height:100%;width:100%;background:#5eead4"></i></div><b id="suCam" style="color:#e0f2fe;font:800 13px Figtree">🧪 0</b><b id="suGaz" style="color:#fde68a;font:800 13px Figtree">⛽ %0</b></div>
      <div id="suMsj" style="position:absolute;left:14px;right:14px;bottom:max(44px,calc(env(safe-area-inset-bottom) + 30px));text-align:center;pointer-events:none;opacity:0;transition:opacity .3s"><span style="display:inline-block;max-width:100%;padding:8px 14px;border-radius:16px;background:rgba(4,12,24,.85);border:1px solid rgba(94,234,212,.5);color:#e0f2fe;font:700 14px/1.35 Figtree"></span></div>`;
    document.body.appendChild(el);
    const cv = el.querySelector('#suCv'), W0 = window.v3 && v3.zirve, bolum = (oyunDurumu && oyunDurumu.bolumNo) || 1;
    const D = { el, cv, T: 0, son: performance.now(), x: 700, y: SURF + 14, vx: 0, vy: 0, dir: 1, hava: 100, tut: null, cam: { x: 0, y: -60 }, kb: [], par: [], kan: [], tup: [], uc: [], flora: [], kaya: [], kar: [], vent: [], zorla: false, msj: 0, dc: document.createElement('canvas'), bolum };
    /* canlılar */
    TUR.forEach((a, i) => { const n = a[0] === 'ucayak' ? 2 : (a[0] === 'dev' ? 1 : 2); for (let k = 0; k < n; k++) { const hx = 160 + r() * (WW - 320), hy = a[0] === 'ucayak' ? 0 : a[3] + r() * (a[4] - a[3]); D.kan.push({ k: a[0], i, hx, hy, x: hx, y: hy, A: 50 + r() * 80, B: 20 + r() * 40, sp: .12 + r() * .12, sp2: .2 + r() * .2, ph: r() * 6.28, dir: 1, px: 0, py: 0, vis: 0, s: a[5], rad: a[6], lx: 0, ly: 0 }); } });
    /* element tüpleri: her dalışta 2; her 3. bölümde 6 (bol) */
    const nt = bolum % 3 === 0 ? 6 : 2; for (let k = 0; k < nt; k++) { const x0 = 180 + r() * (WW - 360); D.tup.push({ x: x0, y: 500 + r() * (Math.min(2400, fl(x0) - 120) - 500), el: EL6[Math.floor(r() * 6)], ph: r() * 6, al: false }); }
    /* metan bacaları: dipte kabarcık sütunu; içinden geçince ev gaz deposu +%25 */
    for (let k = 0, KN = window.dgVent ? dgVent() : 5; k < KN; k++) { const vx = 220 + r() * (WW - 440); D.vent.push({ x: vx, y: fl(vx) + 2, ph: r() * 6, p: 0, al: false }); }
    /* günlük sandık */
    { const sx = 300 + r() * (WW - 600); D.sandik = { x: sx, y: fl(sx) - 16, ac: S0.sandik === gn, a: 0 }; }
    for (let k = 0; k < 90; k++) { const x0 = r() * WW; D.flora.push({ x: x0, h: 24 + r() * 60, ph: r() * 6, c: [`rgba(110,255,200,A)`, `rgba(255,130,190,A)`, `rgba(130,170,255,A)`, `rgba(255,210,120,A)`][Math.floor(r() * 4)], e: r() }); }
    for (let k = 0; k < 60; k++) { const x0 = r() * WW; D.kaya.push({ x: x0, w: 22 + r() * 70, h: 14 + r() * 40, j: r() }); }
    for (let k = 0; k < 120; k++) D.kar.push({ x: r() * WW, y: SURF + r() * (HH - SURF), s: .6 + r() * 1.4, p: r() * 6 });
    E = D; D.say = () => { const n = Object.keys(S0.canlar).length; const e = el.querySelector('#suSay'); if (e) e.textContent = `🐙 ${n}/${TUR.length}`; }; D.say();
    const msj = (m, ms) => { const b = el.querySelector('#suMsj'); b.firstChild.innerHTML = m; b.style.opacity = 1; clearTimeout(D.mt); D.mt = setTimeout(() => { b.style.opacity = 0; }, ms || 3200); }; D.msjGoster = msj;
    msj(t('Parmağınla sürükle: yüz.', 'Drag with your finger to swim.'), 3800);
    el.querySelector('#suCik').onclick = suAltiKapat;
    const al = e => { const q = cv.getBoundingClientRect(); return [e.clientX - q.left, e.clientY - q.top]; };
    cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (_) { } const [px, py] = al(e); D.tut = { px, py }; D.dok = { px, py, t: performance.now() }; });
    cv.addEventListener('pointermove', e => { if (D.tut) { const [px, py] = al(e); D.tut.px = px; D.tut.py = py; } });
    const bir = e => { if (D.dok && performance.now() - D.dok.t < 250 && D.tut && Math.hypot(D.tut.px - D.dok.px, D.tut.py - D.dok.py) < 8) kanTikla(D, D.dok.px, D.dok.py); D.tut = null; }; cv.addEventListener('pointerup', bir); cv.addEventListener('pointercancel', () => { D.tut = null; });
    try { if (window.analitik) analitik('sualti_acildi', {}); } catch (e) { }
    D.raf = requestAnimationFrame(function f(now) { if (E !== D) return; D.raf = requestAnimationFrame(f); try { ciz(D, now); } catch (e) { hataKaydi(e, 'sualti'); } });
  };
  function suAltiKapat() { const D = E; if (!D) return; E = null; cancelAnimationFrame(D.raf); clearTimeout(D.mt); try { D.el.remove(); } catch (e) { } try { v3Yaz(); } catch (e) { } }
  window.suAltiKapat = suAltiKapat;
  window.__suTest = { D: () => E, git: (x, y) => { if (E) { E.x = x; E.y = y; E.vx = E.vy = 0; } }, TUR: TURK, fl };

  /* Gaz %100: ekranda büyük uyarı (dalışı kesmez, dokununca kapanır) */
  function gazDolu(D) {
    if (D.el.querySelector('#suDolu')) return; const b = document.createElement('div'); b.id = 'suDolu'; b.setAttribute('role', 'status');
    b.style.cssText = 'position:absolute;left:50%;top:27%;transform:translate(-50%,-50%);z-index:6;padding:14px 26px;border-radius:20px;background:rgba(4,24,20,.93);border:2px solid #4ade80;box-shadow:0 0 34px rgba(74,222,128,.45);text-align:center;color:#eafff3;font-family:Figtree,system-ui;white-space:nowrap';
    b.innerHTML = `<div style="font:900 34px/1 Figtree,system-ui;color:#4ade80">%100</div><div style="font:800 17px/1.3 Figtree,system-ui;margin-top:6px">${t('Gaz deposu doldu!', 'Gas tank is full!')}</div>`;
    b.onclick = () => b.remove(); D.el.appendChild(b); setTimeout(() => b.remove(), 4200); try { muzikMotoru.titret([30, 50, 30]); } catch (e) { }
  }

  function kanTikla(D, px, py) {
    const z = D.z, wx = D.cam.x + px / z, wy = D.cam.y + py / z; let en = null, ed = 1e9;
    D.kan.forEach(c => { const d = Math.hypot(c.x - wx, c.y - wy); if (d < 70 * c.s && d < ed) { ed = d; en = c; } }); if (!en) return;
    const a = TUR[en.i]; D.msjGoster(`<b>${t(a[1][0], a[1][1])}</b> — ${t(a[2][0], a[2][1])}`, 2600);
  }
  function odulElement(D, el, n) { const d = dolap(); if (d) { d[el] = (d[el] || 0) + (n || 1); } SU().n += (n || 1); try { v3Yaz(); } catch (e) { } }
  function kesfet(D, c) {
    const S0 = SU(), a = TUR[c.i]; if (S0.canlar[c.k]) return; S0.canlar[c.k] = 1; oyunDurumu.altin += 3; try { hudYenile(); v3Yaz(); } catch (e) { }
    const n = Object.keys(S0.canlar).length; D.say(); D.msjGoster(`<b>${t(a[1][0], a[1][1])}</b> — ${t(a[2][0], a[2][1])} <span style="color:#86efac">${t('Yeni tür! +3 altın', 'New species! +3 gold')}</span>`, 3800);
    try { muzikMotoru.efektCal('saf'); muzikMotoru.titret(30); } catch (e) { }
    if (n === TUR.length) setTimeout(() => D.msjGoster(t('Tüm canlıları buldun!', 'You found every creature!'), 3200), 3900);
  }

  function ciz(D, now) {
    const cv = D.cv, dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); D.dc.width = cv.width; D.dc.height = cv.height; }
    const dt = Math.min(.05, (now - D.son) / 1000); D.son = now; D.T += dt; const T = D.T, z = D.z = 1, x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    /* --- hareket --- */
    const yuz = D.y < SURF + 30;
    if (D.zorla) { D.tut = null; const tx = D.x, ty = SURF + 10, dd = ty - D.y; D.vy += (dd * 2 - D.vy) * Math.min(1, dt * 3); D.vx *= 1 - dt; if (D.y < SURF + 24) D.zorla = false; }
    else if (D.tut) { const wx = D.cam.x + D.tut.px / z, wy = D.cam.y + D.tut.py / z, dx = wx - D.x, dy = wy - D.y, d = Math.hypot(dx, dy) || 1, sp = Math.min(190, d * 2.6); D.vx += (dx / d * sp - D.vx) * Math.min(1, dt * 3); D.vy += (dy / d * sp - D.vy) * Math.min(1, dt * 3); }
    else { D.vx *= 1 - Math.min(1, dt * 1.7); D.vy *= 1 - Math.min(1, dt * 1.7); D.vy -= 3 * dt; }
    D.x = cl(D.x + D.vx * dt, 30, WW - 30); D.y = cl(D.y + D.vy * dt, SURF + 4, fl(D.x) - 26); if (Math.abs(D.vx) > 8) D.dir = D.vx > 0 ? 1 : -1;
    if (D.y <= SURF + 8) D.vy = Math.max(D.vy, 0);
    D.hava = yuz ? Math.min(100, D.hava + 30 * dt) : D.hava - dt * 100 / 170; if (D.hava <= 0 && !D.zorla) { D.hava = 0; D.zorla = true; D.msjGoster(t('Hava bitiyor, yüzeye çıkıyorsun.', 'Out of air, rising to the surface.'), 3000); }
    D.el.querySelector('#suHava').style.width = D.hava + '%'; D.el.querySelector('#suHava').style.background = D.hava < 25 ? '#f87171' : '#5eead4';
    D.el.querySelector('#suDer').textContent = Math.max(0, Math.round((D.y - SURF) / 16)) + ' m';
    if (Math.random() < dt * (3 + Math.hypot(D.vx, D.vy) / 40) && !yuz) D.par.push({ x: D.x + D.dir * 26, y: D.y - 2, vx: (Math.random() - .5) * 10, vy: -30 - Math.random() * 20, r: 1.5 + Math.random() * 2.2, o: 1 });
    const hedefCx = cl(D.x - W / 2 / z, 0, Math.max(0, WW - W / z)), hedefCy = cl(D.y - H * .45 / z, -150, HH - H / z); D.cam.x += (hedefCx - D.cam.x) * Math.min(1, dt * 5); D.cam.y += (hedefCy - D.cam.y) * Math.min(1, dt * 5);
    const cx = D.cam.x, cy = D.cam.y, sx = wx => (wx - cx) * z, sy = wy => (wy - cy) * z;
    /* --- canlı güncelle --- */
    D.kan.forEach(c => {
      const px0 = c.x, py0 = c.y; c.x = c.hx + Math.sin(T * c.sp + c.ph) * c.A; c.y = c.k === 'ucayak' ? fl(c.x) - 36 : c.hy + Math.sin(T * c.sp2 + c.ph * 2) * c.B; const dx = D.x - c.x, dy = D.y - c.y, dd = Math.hypot(dx, dy) || 1;
      c.dir = c.x - px0 >= 0 ? 1 : -1; if (c.k === 'dev') c.dir = Math.cos(T * c.sp + c.ph) >= 0 ? 1 : -1;
      const kac = (c.k === 'spor' || c.k === 'igne') ? Math.max(0, 1 - dd / 160) : 0; c.px += ((-dx / dd * 55 * kac) - c.px) * Math.min(1, dt * 2.5); c.py += ((-dy / dd * 40 * kac) - c.py) * Math.min(1, dt * 2.5);
      c.lx = dx / dd * c.dir; c.ly = dy / dd; c.vis += ((dd < 300 ? 1 : 0) - c.vis) * Math.min(1, dt * 2);
      if (dd < c.rad) kesfet(D, c);
    });
    /* tüp toplama + sandık */
    D.tup.forEach(q => { if (!q.al && Math.hypot(D.x - q.x, D.y - (q.y + Math.sin(T * 1.5 + q.ph) * 5)) < 36) { q.al = true; odulElement(D, q.el, 1); D.msjGoster(`🧪 <b>${elAd(q.el)}</b>`, 1800); try { muzikMotoru.efektCal('saf'); muzikMotoru.titret(20); } catch (e) { } D.el.querySelector('#suCam').textContent = '🧪 ' + D.tup.filter(u => u.al).length; } });
    D.vent.forEach(v => { if (v.al) return; const ic = Math.abs(D.x - v.x) < 55 && D.y < v.y - 6 && D.y > v.y - 190; v.p = ic ? v.p + dt / .9 : Math.max(0, v.p - dt);
      if (v.p >= 1) { const g = window.__evIc && __evIc.gaz && __evIc.gaz(); if (!g) { v.p = 0; return; } if (g.depo >= 99) { v.p = 0; gazDolu(D); return; } const g0 = g.depo; g.depo = Math.min(100, g.depo + Math.round(25 * (window.dgVerim ? dgVerim() : 1))); v.al = true; try { v3Yaz(); muzikMotoru.efektCal('saf'); muzikMotoru.titret(25); } catch (e) { } if (g.depo >= 95) { g.depo = 100; gazDolu(D); } else D.msjGoster(`⛽ ${t('Ev gazı', 'House gas')} +%${Math.round(g.depo - g0)} = ${Math.floor((g.depo - g0) / 5)} ${t('yemek', 'meals')}`, 2600); } });
    { const g = window.__evIc && __evIc.gaz && __evIc.gaz(), e = D.el.querySelector('#suGaz'); if (e && g) { const tam = g.depo >= 99; e.textContent = '⛽ %' + (tam ? 100 : Math.round(g.depo)); e.style.color = tam ? '#4ade80' : ''; } }
    { const s = D.sandik; if (!s.ac && Math.hypot(D.x - s.x, D.y - s.y) < 60) { s.ac = true; s.a = T; const S0 = SU(); S0.sandik = gunNo(); const g = []; for (let k = 0, KS = window.dgSandik ? dgSandik() : 3; k < KS; k++) g.push(EL6[Math.floor(Math.random() * 6)]); g.forEach(e => odulElement(D, e, 1)); oyunDurumu.altin += 20; try { hudYenile(); v3Yaz(); muzikMotoru.efektCal('saf'); muzikMotoru.titret([30, 40, 30]); } catch (e) { }
      g.forEach((e, k) => D.uc.push({ x: s.x + (k - 1) * 14, y: s.y - 20, el: e, t0: T + k * .15 })); D.msjGoster(`🧰 ${t('Derin Sandık açıldı', 'Deep Chest opened')}: <b>${g.join(' ')}</b> +20 ${t('altın', 'gold')}`, 3800); } }
    /* --- çizim: su --- */
    const g0 = x.createLinearGradient(0, sy(SURF), 0, sy(HH)); g0.addColorStop(0, '#1b97ad'); g0.addColorStop(.1, '#0d6a86'); g0.addColorStop(.28, '#09405e'); g0.addColorStop(.55, '#05182e'); g0.addColorStop(1, '#010409'); x.fillStyle = '#05182e'; x.fillRect(0, 0, W, H); x.fillStyle = g0; x.fillRect(0, Math.max(0, sy(SURF)), W, H);
    /* gökyüzü + yüzey */
    if (sy(SURF) > 0) { const sg = x.createLinearGradient(0, 0, 0, sy(SURF)); sg.addColorStop(0, '#2a1830'); sg.addColorStop(.6, '#a85a5a'); sg.addColorStop(1, '#f0a070'); x.fillStyle = sg; x.fillRect(0, 0, W, sy(SURF)); x.fillStyle = 'rgba(255,235,190,.9)'; x.beginPath(); x.arc(W * .72 - cx * .05, sy(SURF) - 70, 22, 0, 7); x.fill(); x.fillStyle = 'rgba(40,20,40,.55)'; x.beginPath(); x.moveTo(0, sy(SURF)); for (let i = 0; i <= 12; i++) x.lineTo(i * W / 12, sy(SURF) - 14 - 10 * Math.sin(i * 1.7 + cx * .01) - 6 * Math.sin(i * 4.1)); x.lineTo(W, sy(SURF)); x.fill(); }
    /* ışık huzmeleri (derinlikle söner) */
    { const a0 = cl(1 - (cy + H / 2 - SURF) / 1100, 0, 1) * .14; if (a0 > .005) { x.save(); x.globalAlpha = a0; x.fillStyle = '#bff'; for (let k = 0; k < 6; k++) { const bx = ((k * 260 + 80 - cx * .6) % (W + 300) + W + 300) % (W + 300) - 150 + Math.sin(T * .3 + k) * 14; x.beginPath(); x.moveTo(bx, Math.max(0, sy(SURF))); x.lineTo(bx + 60, Math.max(0, sy(SURF))); x.lineTo(bx + 200 - k * 12, H); x.lineTo(bx + 60, H); x.fill(); } x.restore(); } }
    /* dip */
    { x.beginPath(); x.moveTo(0, H + 10); for (let px = -10; px <= W + 10; px += 12) x.lineTo(px, sy(fl(px / z + cx))); x.lineTo(W + 10, H + 10); x.closePath(); const fg = x.createLinearGradient(0, sy(2500), 0, sy(2800)); fg.addColorStop(0, '#1b1626'); fg.addColorStop(1, '#07050c'); x.fillStyle = fg; x.fill(); x.strokeStyle = 'rgba(140,120,180,.25)'; x.lineWidth = 1.5; x.stroke();
      D.kaya.forEach(k => { const X = sx(k.x), Y = sy(fl(k.x)); if (X < -100 || X > W + 100 || Y < -60 || Y > H + 60) return; x.fillStyle = '#120d1c'; x.beginPath(); x.moveTo(X - k.w / 2, Y + 6); x.lineTo(X - k.w * .3, Y - k.h * .8); x.lineTo(X + k.w * .1, Y - k.h); x.lineTo(X + k.w / 2, Y + 6); x.fill(); x.strokeStyle = 'rgba(150,130,190,.25)'; x.lineWidth = 1; x.beginPath(); x.moveTo(X - k.w * .3, Y - k.h * .8); x.lineTo(X + k.w * .1, Y - k.h); x.stroke(); });
      D.flora.forEach(f => { const X = sx(f.x), Y = sy(fl(f.x)); if (X < -40 || X > W + 40 || Y < -80 || Y > H + 80) return; const sw = Math.sin(T * 1.1 + f.ph) * 8; x.strokeStyle = 'rgba(70,60,100,.9)'; x.lineWidth = 2; x.beginPath(); x.moveTo(X, Y + 3); x.quadraticCurveTo(X + sw * .4, Y - f.h * .5, X + sw, Y - f.h); x.stroke(); f._X = X + sw; f._Y = Y - f.h; }); }
    /* deniz karı */
    x.fillStyle = 'rgba(200,230,255,.35)'; D.kar.forEach(p => { const X = ((p.x - cx * (.7 + p.s * .15) + Math.sin(T * .4 + p.p) * 10) % WW + WW) % WW, Y = sy(p.y + Math.sin(T * .3 + p.p) * 10); if (X < W && Y > 0 && Y < H) x.fillRect(X, Y, p.s, p.s); });
    /* sandık + tüpler + canlılar (gövde) */
    D.vent.forEach(v => bacaCiz(x, D, sx(v.x), sy(v.y), v, T, 0));
    sandikCiz(x, D, sx(D.sandik.x), sy(D.sandik.y), T, 0);
    D.tup.forEach(q => { if (!q.al) tupCiz(x, sx(q.x), sy(q.y + Math.sin(T * 1.5 + q.ph) * 5), q.el, T, 0); });
    const gorunur = c => { const X = sx(c.x), Y = sy(c.y); return X > -260 && X < W + 260 && Y > -200 && Y < H + 200; };
    const kanDraw = P => D.kan.forEach(c => { if (!gorunur(c)) return; x.save(); x.translate(sx(c.x), sy(c.y)); x.scale(c.dir * c.s * z, c.s * z); if (c.k === 'yorunge' || c.k === 'tac' || c.k === 'prizma') x.scale(c.dir, 1); try { CIZ[c.k](x, c, T, P); } catch (e) { hataKaydi(e, 'su-' + c.k); } x.restore(); });
    kanDraw(0);
    dalgicCiz(x, D, sx(D.x), sy(D.y), T, 0);
    D.par = D.par.filter(p => (p.o -= dt * .5) > 0); D.par.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; x.strokeStyle = `rgba(220,245,255,${p.o * .7})`; x.lineWidth = 1; x.beginPath(); x.arc(sx(p.x), sy(p.y), p.r, 0, 7); x.stroke(); });
    /* --- karanlık katmanı: derinlikle artar, fener çevresi açık --- */
    { const dc = D.dc.getContext('2d'); dc.setTransform(dpr, 0, 0, dpr, 0, 0); dc.globalCompositeOperation = 'source-over'; dc.clearRect(0, 0, W, H);
      const dg = dc.createLinearGradient(0, sy(SURF), 0, sy(HH)); dg.addColorStop(0, 'rgba(0,3,10,0)'); dg.addColorStop(.12, 'rgba(0,3,10,.28)'); dg.addColorStop(.35, 'rgba(0,3,10,.62)'); dg.addColorStop(.6, 'rgba(0,2,7,.86)'); dg.addColorStop(1, 'rgba(0,1,4,.95)'); dc.fillStyle = dg; dc.fillRect(0, Math.max(0, sy(SURF)), W, H);
      const dk = cl((D.y - SURF) / 2300, 0, 1), R = 230 - 95 * dk, lx = sx(D.x) + D.dir * 34, ly = sy(D.y) + 6; dc.globalCompositeOperation = 'destination-out'; const rg = dc.createRadialGradient(lx, ly, 6, lx, ly, R); rg.addColorStop(0, 'rgba(0,0,0,1)'); rg.addColorStop(.5, 'rgba(0,0,0,.72)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); dc.fillStyle = rg; dc.fillRect(0, 0, W, H); dc.globalCompositeOperation = 'source-over';
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(D.dc, 0, 0); x.restore(); }
    /* --- ışık katmanı (karanlıkta da parlar) --- */
    x.save(); x.globalCompositeOperation = 'lighter';
    D.flora.forEach(f => { if (f._X === undefined || f._X < -30 || f._X > W + 30 || f._Y < -30 || f._Y > H + 30) return; glow(x, f._X, f._Y, 11 + f.e * 6, f.c, .5 + .35 * Math.sin(T * 2 + f.ph)); });
    D.vent.forEach(v => bacaCiz(x, D, sx(v.x), sy(v.y), v, T, 1));
    sandikCiz(x, D, sx(D.sandik.x), sy(D.sandik.y), T, 1);
    D.tup.forEach(q => { if (!q.al) tupCiz(x, sx(q.x), sy(q.y + Math.sin(T * 1.5 + q.ph) * 5), q.el, T, 1); });
    kanDraw(1);
    { const lx = sx(D.x) + D.dir * 34, ly = sy(D.y) + 6, cg = x.createRadialGradient(lx, ly, 2, lx + D.dir * 70, ly, 120); cg.addColorStop(0, 'rgba(255,245,200,.35)'); cg.addColorStop(1, 'rgba(255,245,200,0)'); x.fillStyle = cg; x.beginPath(); x.moveTo(lx, ly); x.lineTo(lx + D.dir * 150, ly - 70); x.lineTo(lx + D.dir * 150, ly + 70); x.closePath(); x.fill(); }
    D.uc = D.uc.filter(u => T - u.t0 < 1.6); D.uc.forEach(u => { const k = cl((T - u.t0) / 1.6, 0, 1), px = u.x + (D.x - u.x) * k * k, py = u.y - 30 * Math.sin(k * 3.14) + (D.y - u.y) * k * k; tupCiz(x, sx(px), sy(py), u.el, T, 1); });
    x.restore(); D.uc.forEach(u => { const k = cl((T - u.t0) / 1.6, 0, 1), px = u.x + (D.x - u.x) * k * k, py = u.y - 30 * Math.sin(k * 3.14) + (D.y - u.y) * k * k; tupCiz(x, sx(px), sy(py), u.el, T, 0); });
    /* yüzey çizgisi */
    if (sy(SURF) > -20 && sy(SURF) < H + 20) { x.strokeStyle = 'rgba(210,250,255,.75)'; x.lineWidth = 2; x.beginPath(); for (let px = 0; px <= W; px += 10) { const py = sy(SURF) + Math.sin(px * .05 + T * 2 - cx * .05) * 2.4; px ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
    const vg = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
  }

  function bacaCiz(x, D, X, Y, v, T, P) {
    if (X < -90 || X > 1e4 || Y < -260 || Y > 1e4) return; const on = !v.al;
    if (!P) { const g = x.createLinearGradient(X - 16, 0, X + 16, 0); g.addColorStop(0, '#2a2236'); g.addColorStop(.5, '#4a3d5c'); g.addColorStop(1, '#17111f'); x.fillStyle = g; x.beginPath(); x.moveTo(X - 20, Y + 6); x.lineTo(X - 9, Y - 12); x.lineTo(X + 9, Y - 12); x.lineTo(X + 20, Y + 6); x.closePath(); x.fill(); x.fillStyle = on ? '#fcd34d' : '#3a3046'; x.fillRect(X - 5, Y - 12, 10, 2.4);
      if (on) for (let k = 0; k < 14; k++) { const u = ((T * .35 + k / 14 + v.ph) % 1), by = Y - 14 - u * 170, bx = X + Math.sin(T * 2 + k * 1.7) * (6 + u * 14), r = 1.6 + (k % 4) * .9; x.strokeStyle = `rgba(255,236,170,${.75 * (1 - u * .7)})`; x.lineWidth = 1; x.beginPath(); x.arc(bx, by, r, 0, 7); x.stroke(); x.fillStyle = `rgba(255,246,200,${.12 * (1 - u)})`; x.fill(); } return; }
    if (on) { glow(x, X, Y - 10, 34, 'rgba(255,214,110,A)', .45 + .15 * Math.sin(T * 3 + v.ph)); glow(x, X, Y - 90, 60, 'rgba(255,225,140,A)', .09); if (v.p > 0) { x.strokeStyle = '#fde68a'; x.lineWidth = 3; x.beginPath(); x.arc(X, Y - 200, 14, -Math.PI / 2, -Math.PI / 2 + v.p * 6.283); x.stroke(); } }
  }
  function tupCiz(x, X, Y, el, T, P) {
    if (X < -40 || X > 1e4) return; const c = ELC[el];
    if (P) { glow(x, X, Y, 24, c.length === 7 ? `rgba(${parseInt(c.slice(1, 3), 16)},${parseInt(c.slice(3, 5), 16)},${parseInt(c.slice(5, 7), 16)},A)` : 'rgba(255,255,255,A)', .5 + .25 * Math.sin(T * 3 + X)); return; }
    x.save(); x.translate(X, Y); x.rotate(Math.sin(T * 1.2 + X) * .18);
    x.fillStyle = 'rgba(190,225,255,.2)'; x.strokeStyle = 'rgba(225,245,255,.85)'; x.lineWidth = 1.5; x.beginPath(); x.roundRect(-6, -13, 12, 26, 5); x.fill(); x.stroke();
    x.fillStyle = c; x.globalAlpha = .85; x.beginPath(); x.roundRect(-4.5, -3, 9, 14.5, [0, 0, 4, 4]); x.fill(); x.globalAlpha = 1;
    x.fillStyle = '#a26a3a'; x.beginPath(); x.roundRect(-4, -16, 8, 5, 1.5); x.fill(); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(-3.4, -10, 1.6, 17);
    x.fillStyle = '#04101e'; x.font = '800 8px Figtree'; x.textAlign = 'center'; x.fillText(el, 0, 8); x.restore();
  }
  function sandikCiz(x, D, X, Y, T, P) {
    const s = D.sandik; if (X < -80 || X > 1e4) return;
    if (P) { if (!s.ac) { const b = .6 + .4 * Math.sin(T * 2.4); glow(x, X, Y - 6, 44, 'rgba(90,255,220,A)', .3 + b * .3); x.fillStyle = `rgba(120,255,230,${.6 + b * .4})`; x.fillRect(X - 20, Y - 8, 40, 2.2); } return; }
    x.save(); x.translate(X, Y);
    x.fillStyle = 'rgba(0,0,0,.4)'; x.beginPath(); x.ellipse(0, 14, 32, 6, 0, 0, 7); x.fill();
    const g = x.createLinearGradient(0, -22, 0, 14); g.addColorStop(0, '#5a6b78'); g.addColorStop(.5, '#2b3640'); g.addColorStop(1, '#141a21'); x.fillStyle = g; x.beginPath(); x.roundRect(-26, -6, 52, 20, 4); x.fill(); x.strokeStyle = 'rgba(190,215,230,.4)'; x.lineWidth = 1.2; x.stroke();
    x.save(); x.translate(-26, -6); x.rotate(s.ac ? -.7 : 0); const lg = x.createLinearGradient(0, -14, 0, 0); lg.addColorStop(0, '#6f8290'); lg.addColorStop(1, '#34424d'); x.fillStyle = lg; x.beginPath(); x.roundRect(0, -14, 52, 14, [8, 8, 2, 2]); x.fill(); x.stroke(); x.restore();
    x.fillStyle = '#0f151b'; x.beginPath(); x.roundRect(-5, -3, 10, 9, 2); x.fill(); x.fillStyle = s.ac ? '#475569' : '#fbbf24'; x.beginPath(); x.arc(0, 1.5, 2.2, 0, 7); x.fill();
    x.fillStyle = '#9fb0bd'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(-20 + i * 13 + (i > 1 ? 0 : 0), 10, 1.2, 0, 7); x.fill(); }
    x.restore();
  }
  function dalgicCiz(x, D, X, Y, T, P) {
    const ang = Math.atan2(D.vy, Math.abs(D.vx) + 40) * .65, kick = Math.sin(T * (4 + Math.hypot(D.vx, D.vy) / 40)) * (Math.hypot(D.vx, D.vy) > 8 ? 1 : .35);
    x.save(); x.translate(X, Y + Math.sin(T * 1.4) * 1.5); x.scale(D.dir, 1); x.rotate(ang);
    /* yüzeyde: gövdenin yarısı sudan çıkık — basit tutuyoruz */
    x.lineCap = 'round'; x.lineJoin = 'round';
    /* bacaklar + paletler */
    [[0, 1], [3, -1]].forEach(([o, sg]) => { const ky = 3 + sg * 1.2 + kick * 6 * sg; x.strokeStyle = '#0d1a2b'; x.lineWidth = 6; x.beginPath(); x.moveTo(-12, 2 + o * .3); x.quadraticCurveTo(-26, ky - 1, -38, ky + 2); x.stroke(); x.fillStyle = '#f59e0b'; x.beginPath(); x.moveTo(-36, ky); x.lineTo(-54, ky - 6 + kick * 5 * sg); x.lineTo(-56, ky + 8 + kick * 5 * sg); x.lineTo(-37, ky + 6); x.closePath(); x.fill(); x.strokeStyle = '#92400e'; x.lineWidth = 1; x.stroke(); });
    /* tüp */
    const tg = x.createLinearGradient(0, -19, 0, -8); tg.addColorStop(0, '#fbbf5a'); tg.addColorStop(.5, '#e2802b'); tg.addColorStop(1, '#8a4513'); x.fillStyle = tg; x.beginPath(); x.roundRect(-15, -19, 26, 10, 5); x.fill(); x.strokeStyle = '#5c2c0a'; x.lineWidth = 1; x.stroke(); x.fillStyle = '#c9ced4'; x.fillRect(-9, -19, 2.5, 10); x.fillRect(2, -19, 2.5, 10); x.fillStyle = '#555'; x.fillRect(9, -16, 4, 4);
    /* gövde */
    const bg = x.createLinearGradient(0, -8, 0, 9); bg.addColorStop(0, '#223a57'); bg.addColorStop(1, '#0a1626'); x.fillStyle = bg; x.beginPath(); x.ellipse(2, 0, 21, 8.5, 0, 0, 7); x.fill(); x.fillStyle = '#facc15'; x.fillRect(-10, -1, 22, 2.2);
    /* kol + fener */
    x.strokeStyle = '#0d1a2b'; x.lineWidth = 5; x.beginPath(); x.moveTo(12, 1); x.lineTo(32, 5); x.stroke(); x.fillStyle = '#facc15'; x.beginPath(); x.roundRect(32, 2, 9, 6, 2); x.fill(); x.fillStyle = '#fff7cc'; x.beginPath(); x.arc(41, 5, 2.2, 0, 7); x.fill();
    /* kafa: başlık + gözlük + ağızlık */
    x.fillStyle = '#0d1a2b'; x.beginPath(); x.arc(24, -2, 9, 0, 7); x.fill();
    x.fillStyle = '#e4b48d'; x.beginPath(); x.ellipse(29, 3, 4.6, 3.4, 0, 0, 7); x.fill();
    x.fillStyle = '#111'; x.beginPath(); x.roundRect(25.5, -8, 12, 9.5, 3.5); x.fill();
    const lg = x.createLinearGradient(27, -7, 36, 0); lg.addColorStop(0, '#9be7ff'); lg.addColorStop(.55, '#1d7a9c'); lg.addColorStop(1, '#0b3b52'); x.fillStyle = lg; x.beginPath(); x.roundRect(27, -6.5, 9, 6.5, 2.6); x.fill(); x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.ellipse(29.6, -4.6, 2.4, 1.1, -.4, 0, 7); x.fill();
    x.strokeStyle = '#111'; x.lineWidth = 2; x.beginPath(); x.moveTo(25.5, -3); x.lineTo(21, -3); x.stroke();
    x.fillStyle = '#222'; x.beginPath(); x.roundRect(32, 2.2, 6, 3.4, 1.6); x.fill();
    x.strokeStyle = '#2b2b2b'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(10, -15); x.bezierCurveTo(16, -26, 30, -16, 34, 3); x.stroke();
    x.restore();
  }
})();
