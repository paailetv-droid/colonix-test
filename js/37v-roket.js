/* ColoniX — Öncü-1: karakterin kendi keşif/iniş roketi.
   • DIŞ SAHNE (rkCiz/rkTikla): evin yanında dikey roket — fırçalanmış beyaz-titanyum paneller, ısı kalkanı izleri, güneş kanatçıkları,
     yanıp sönen LED'ler, açık rampa, gövde yazısı. Dokununca karakter rampaya yürür, "Rokete Gir" ile içeri girer.
   • İÇ SAHNE (#rkIc): kokpit ve kontrol güvertesi — kavisli ön cam (dışarıdaki Kızıl Vadi), konsol, ekranlar, koltuk, element tüpleri.
     Serbestçe yürünür; konsollara dokunulur: Yörüngeyi Tara (günde 1), İletişim Paneli, Element Dönüştürücü (3→1), Dışarı Çık.
   • Element tüpleri madenden gelen element deposunu (v3.kol3.ev.dolap: H, C, O, N, P, K) gösterir. Durum: v3.rk = { tarGun, n }. Klasik betik. */
(function () {
  'use strict';
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (tr, en) => EN() ? en : tr;
  const G = id => document.getElementById(id), kasa = G('kozmosKasa');
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const bil = () => { try { return window.__kolBilgi(); } catch (e) { return { yapi: 0, ev: false, evPos: null, ad: 'Kızıl Vadi' }; } };
  const gunNo = () => Math.floor(Date.now() / 864e5);
  const RK = () => (v3.rk = v3.rk || { tarGun: -1, n: 0 });
  const EL6 = ['H', 'C', 'O', 'N', 'P', 'K'];
  const ELR = { H: '#7dd3fc', C: '#a1a1aa', O: '#f87171', N: '#a78bfa', P: '#fbbf24', K: '#f0abfc' };
  const dolap = () => { try { return window.__evIc.E().dolap; } catch (e) { return {}; } };
  const saat = () => { try { return window.__evIc.E().saat; } catch (e) { return 12; } };
  const karanlik = h => { h = ((h % 24) + 24) % 24; return h >= 21 || h < 5 ? 1 : h >= 19 ? (h - 19) / 2 : h < 7 ? (7 - h) / 2 : 0; };
  const lin = (x, x0, y0, x1, y1, st) => { const g = x.createLinearGradient(x0, y0, x1, y1); st.forEach(q => g.addColorStop(q[0], q[1])); return g; };
  const rad = (x, cx, cy, r0, r1, st) => { const g = x.createRadialGradient(cx, cy, r0, cx, cy, r1); st.forEach(q => g.addColorStop(q[0], q[1])); return g; };
  const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); };
  const OB = {};
  function onbellek(key, w, h, ox, oy, cb) { if (OB[key]) return OB[key]; const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const g = c.getContext('2d'); g.scale(2, 2); g.translate(ox, oy); cb(g); return (OB[key] = { c, ox, oy, w, h }); }

  /* ================= DIŞ SAHNE ================= */
  const F = { x: 0, y: 0 }; // roketin dünya konumu (her karede evin yanına göre)
  window.rkKonum = () => konum();
  const BOY = 1.45; window.rkBoy = BOY; // kapısı kahramanın boyunda
  function konum() { const b = bil(); if (!b.ev || !b.evPos) return null; return { x: b.evPos.x + (window.__roketX || 300), y: b.evPos.y - 26 }; }
  function govde(g) {
    const W = 23; g.lineCap = 'round';
    // arka bacaklar + dişli teleskopik destekler
    [[-1], [1]].forEach(([d]) => { g.strokeStyle = '#20252c'; g.lineWidth = 6; g.beginPath(); g.moveTo(d * 17, -50); g.lineTo(d * 54, -2); g.stroke(); g.strokeStyle = '#7e8999'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(d * 17 - 1, -50); g.lineTo(d * 54 - 1, -2); g.stroke(); g.strokeStyle = '#3b434f'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(d * 9, -86); g.lineTo(d * 41, -26); g.stroke(); g.fillStyle = '#14181d'; g.beginPath(); g.ellipse(d * 54, -1, 12, 3.8, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.ellipse(d * 54 - 2, -2.2, 7, 1.3, 0, 0, 7); g.fill(); });
    // motor çanları (3 adet)
    [[-11, 7], [0, 9], [11, 7]].forEach(([ex, ew]) => { g.fillStyle = lin(g, ex - ew, 0, ex + ew, 0, [[0, '#14171c'], [.45, '#6b7686'], [1, '#101318']]); g.beginPath(); g.moveTo(ex - ew * .55, -36); g.lineTo(ex + ew * .55, -36); g.lineTo(ex + ew, -12); g.lineTo(ex - ew, -12); g.closePath(); g.fill(); g.fillStyle = '#05070a'; g.beginPath(); g.ellipse(ex, -12, ew * .85, 2.2, 0, 0, 7); g.fill(); });
    // gövde (silindir gölgelemesi)
    g.fillStyle = lin(g, -W, 0, W, 0, [[0, '#8d97a7'], [.16, '#e9edf3'], [.4, '#fbfcfe'], [.72, '#c3cad6'], [1, '#5f6a7c']]); g.fillRect(-W, -156, 2 * W, 120);
    g.save(); g.beginPath(); g.rect(-W, -156, 2 * W, 120); g.clip();
    // fırçalanmış titanyum çizgileri
    for (let i = 0; i < 80; i++) { g.strokeStyle = `rgba(${i % 2 ? '255,255,255' : '70,80,98'},${.04 + (i * 7 % 5) * .012})`; g.lineWidth = .6; g.beginPath(); g.moveTo(-W, -156 + i * 1.5); g.lineTo(W, -156 + i * 1.5 + ((i * 13) % 3) * .3); g.stroke(); }
    // ısı kalkanı: kömürleşmiş alt gövde + seramik karolar + yanık izleri
    g.fillStyle = lin(g, 0, -78, 0, -36, [[0, 'rgba(18,16,16,0)'], [.35, 'rgba(32,27,26,.82)'], [1, '#121011']]); g.fillRect(-W, -78, 2 * W, 42);
    g.strokeStyle = 'rgba(255,255,255,.075)'; g.lineWidth = .6; for (let yy = -72; yy < -36; yy += 6) { g.beginPath(); g.moveTo(-W, yy); g.lineTo(W, yy); g.stroke(); } for (let xx = -W + 5; xx < W; xx += 6) { g.beginPath(); g.moveTo(xx, -78); g.lineTo(xx, -36); g.stroke(); }
    for (let i = 0; i < 11; i++) { const sx = -W + 3 + i * 4.2 + (i % 3), L = 16 + (i * 9) % 30; g.fillStyle = `rgba(12,9,9,${.18 + (i % 4) * .07})`; g.fillRect(sx, -84 - L * .15, 1.4 + (i % 2), L + 12); }
    for (let i = 0; i < 6; i++) { const cx = -15 + i * 6, cy = -104 - (i % 3) * 16; g.fillStyle = rad(g, cx, cy, 1, 12, [[0, 'rgba(70,52,40,.26)'], [1, 'rgba(70,52,40,0)']]); g.fillRect(-W, -156, 2 * W, 120); }
    // panel dikişleri, perçinler
    g.strokeStyle = 'rgba(34,42,56,.55)'; g.lineWidth = .9; [-80, -102, -124, -146].forEach(yy => { g.beginPath(); g.moveTo(-W, yy); g.lineTo(W, yy); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = .5; g.beginPath(); g.moveTo(-W, yy + 1); g.lineTo(W, yy + 1); g.stroke(); g.strokeStyle = 'rgba(34,42,56,.55)'; g.lineWidth = .9; });
    [-8, 9].forEach(xx => { g.strokeStyle = 'rgba(34,42,56,.3)'; g.beginPath(); g.moveTo(xx, -156); g.lineTo(xx, -80); g.stroke(); });
    g.fillStyle = 'rgba(40,48,62,.55)'; [-80, -102, -124].forEach(yy => { for (let xx = -19; xx <= 19; xx += 6.3) { g.beginPath(); g.arc(xx, yy - 2.2, .75, 0, 7); g.fill(); } });
    // gövde yazıları
    g.fillStyle = '#c0392b'; g.fillRect(-W, -118, 2 * W, 5); g.fillStyle = '#1f2937'; g.fillRect(-W, -113, 2 * W, 1.6);
    g.fillStyle = '#1b2433'; g.font = '800 6.4px ui-monospace,Menlo,monospace'; g.textAlign = 'center'; g.fillText('ÖNCÜ-1', 0, -123.6);
    g.save(); g.translate(-15.6, -100); g.rotate(-Math.PI / 2); g.fillStyle = '#243044'; g.font = '700 6.2px ui-monospace,Menlo,monospace'; g.textAlign = 'center'; g.fillText('KIZIL VADİ • KV-01', 0, 0); g.restore();
    g.fillStyle = '#4b5563'; g.font = '700 4.6px ui-monospace,Menlo,monospace'; g.fillText('RKT-7  /  KEŞİF', 4, -88.6);
    g.fillStyle = '#334155'; g.fillRect(8, -86, 12, 1.1); g.restore();
    // burun
    g.fillStyle = lin(g, -W, 0, W, 0, [[0, '#8892a3'], [.2, '#e5e9ef'], [.45, '#fbfcfe'], [.75, '#bcc4d0'], [1, '#5c677a']]); g.beginPath(); g.moveTo(-W, -156); g.bezierCurveTo(-W, -178, -11, -192, 0, -202); g.bezierCurveTo(11, -192, W, -178, W, -156); g.closePath(); g.fill(); g.strokeStyle = 'rgba(30,38,52,.5)'; g.lineWidth = .9; g.stroke();
    g.fillStyle = 'rgba(30,38,52,.5)'; g.fillRect(-W, -157, 2 * W, 2);
    // kokpit penceresi
    g.fillStyle = '#20252d'; g.beginPath(); g.ellipse(0, -172, 10.5, 8, 0, 0, 7); g.fill(); g.fillStyle = lin(g, -8, -178, 8, -166, [[0, '#a6e3ff'], [.45, '#2d6aa3'], [1, '#08203a']]); g.beginPath(); g.ellipse(0, -172, 8.4, 6.2, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-3, -175, 3.2, 1.5, -.5, 0, 7); g.fill();
    // ızgara kanatçıkları (üst) ve anten
    g.fillStyle = '#242a33'; [[-1], [1]].forEach(([d]) => { g.beginPath(); g.moveTo(d * W, -150); g.lineTo(d * (W + 10), -143); g.lineTo(d * (W + 10), -132); g.lineTo(d * W, -136); g.closePath(); g.fill(); });
    // güneş enerjisi kanatçıkları (iki yanda açık)
    [[-1], [1]].forEach(([d]) => {
      g.save(); g.translate(d * W, -112); g.scale(d, 1);
      g.strokeStyle = '#59636f'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(11, -8); g.moveTo(0, 14); g.lineTo(11, 20); g.stroke();
      const pts = [[10, -32], [38, -26], [38, 36], [10, 30]]; g.fillStyle = '#10264f'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill();
      g.save(); g.clip(); g.fillStyle = lin(g, 10, -32, 38, 36, [[0, '#2f5fb8'], [.45, '#16346b'], [1, '#0b1a3c']]); g.fillRect(8, -34, 32, 72);
      g.strokeStyle = 'rgba(150,185,255,.28)'; g.lineWidth = .6; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(10 + i * 5.6, -34); g.lineTo(10 + i * 5.6, 40); g.stroke(); } for (let j = 1; j < 8; j++) { g.beginPath(); g.moveTo(8, -32 + j * 8.4 + (j > 0 ? 0 : 0)); g.lineTo(40, -26 + j * 8.2); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(12, -30); g.lineTo(24, -28); g.lineTo(14, 18); g.lineTo(10, 18); g.closePath(); g.fill(); g.restore();
      g.strokeStyle = '#8b95a5'; g.lineWidth = 1.4; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.stroke(); g.restore();
    });
    // ön bacaklar
    [[-1], [1]].forEach(([d]) => { g.strokeStyle = '#1b2026'; g.lineWidth = 6.5; g.beginPath(); g.moveTo(d * 9, -52); g.lineTo(d * 34, -1); g.stroke(); g.strokeStyle = '#97a2b4'; g.lineWidth = 2; g.beginPath(); g.moveTo(d * 9 - 1, -52); g.lineTo(d * 34 - 1, -1); g.stroke(); g.fillStyle = '#12161b'; g.beginPath(); g.ellipse(d * 34, 0, 11, 3.6, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.ellipse(d * 34 - 1.5, -1.1, 6, 1.1, 0, 0, 7); g.fill(); });
  }
  const LED = [[-17, -140, '#34d399', 0], [17, -132, '#fbbf24', 1], [-17, -96, '#60a5fa', 2], [17, -92, '#34d399', 3], [14, -66, '#fbbf24', 4]];
  let usT = 0, usV = -999; const ustSinir = () => { const n = performance.now(); if (n - usT > 1000) { usT = n; try { const r = document.getElementById('kolCv').getBoundingClientRect(), h = document.getElementById('kolHud').getBoundingClientRect(), o = __kolOy(); usV = (h.bottom - r.top) / r.height * o.VHD - o.OY + 20; } catch (e) { usV = -999; } } return usV; };
  window.rkCiz = function (N, x, ts, gece, sc) {
    const p = konum(); if (!p) return; F.x = p.x; F.y = p.y; const s = sc(p.y) * BOY;
    N.push({ y: p.y, c: () => {
      x.save(); x.translate(p.x, p.y); x.scale(s, s); if (window.K3 && K3.ciz(x, 'roket')) { const n = K3.gece(), pu = .8 + .2 * Math.sin(ts / 520); x.save(); x.globalCompositeOperation = 'lighter'; if (n > .05) { K3.hale(x, 12, -50, 58, [255, 160, 70], .5 * n); K3.hale(x, 30, -8, 44, [60, 240, 190], .3 * n * pu); K3.hale(x, 0, -166, 30, [60, 130, 255], .45 * n); } [[-24.5, -100, [255, 60, 40], 0], [24.5, -100, [60, 255, 140], 1]].forEach(([a, b, c, q]) => { if ((Math.floor(ts / 700) + q) % 2) K3.hale(x, a, b, 8, c, .85); }); x.restore(); for (let i = 0; i < 4; i++) { const u = (ts / 4200 + i / 4) % 1, r = 4 + 13 * u, X = -16 + i * 3 - u * 22, Y = -11 - u * 7, g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(236,226,222,${.13 * Math.sin(u * 3.14) * (.4 + .6 * K3.isik())})`); g.addColorStop(1, 'rgba(236,226,222,0)'); x.fillStyle = g; x.fillRect(X - r, Y - r, 2 * r, 2 * r); } }
      else { const o = onbellek('oncu1', 160, 230, 80, 214, govde);
      x.fillStyle = 'rgba(0,0,0,.34)'; x.beginPath(); x.ellipse(8, 3, 64, 9, 0, 0, 7); x.fill();
      // ısınan motorlardan gelen turuncu ışıltı + yere temas
      const pu = .6 + .4 * Math.sin(ts / 700); x.fillStyle = rad(x, 0, -10, 2, 34, [[0, `rgba(255,120,40,${.34 * pu})`], [1, 'rgba(255,120,40,0)']]); x.beginPath(); x.ellipse(0, -10, 34, 20, 0, 0, 7); x.fill();
      x.drawImage(o.c, -o.ox, -o.oy, o.w, o.h);
      // açık rampa / asansör: kapıdan yere
      x.fillStyle = '#05080c'; rr(x, 3, -70, 17, 34, [8, 8, 1, 1]); x.fill(); x.fillStyle = lin(x, 0, -70, 0, -36, [[0, 'rgba(255,230,176,.95)'], [1, 'rgba(255,176,98,.5)']]); rr(x, 5, -68, 13, 30, [6, 6, 1, 1]); x.fill();
      x.fillStyle = '#566170'; x.beginPath(); x.moveTo(3, -36); x.lineTo(20, -36); x.lineTo(60, 2); x.lineTo(30, 2); x.closePath(); x.fill(); x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = .7; for (let i = 1; i < 7; i++) { const q = i / 7; x.beginPath(); x.moveTo(3 + 27 * q, -36 + 38 * q); x.lineTo(20 + 40 * q, -36 + 38 * q); x.stroke(); } x.strokeStyle = '#8693a5'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(3, -36); x.lineTo(30, 2); x.moveTo(20, -36); x.lineTo(60, 2); x.stroke();
      x.fillStyle = '#34d399'; x.globalAlpha = .55 + .35 * Math.sin(ts / 500); x.fillRect(28, 0, 30, 1.3); x.globalAlpha = 1;
      // LED'ler
      LED.forEach(l => { const on = ((Math.floor(ts / 420) + l[3]) % 3) !== 0; x.fillStyle = on ? l[2] : '#1f2937'; x.beginPath(); x.arc(l[0], l[1], 1.7, 0, 7); x.fill(); if (on) { x.fillStyle = rad(x, l[0], l[1], 0, 9, [[0, l[2] + 'aa'], [1, l[2] + '00']]); x.beginPath(); x.arc(l[0], l[1], 9, 0, 7); x.fill(); } });
      if (gece) { x.fillStyle = rad(x, 0, -100, 4, 120, [[0, 'rgba(120,180,255,.10)'], [1, 'rgba(120,180,255,0)']]); x.fillRect(-120, -220, 240, 240); } }
      // "Rokete Gir" etiketi
      x.font = '800 11px Figtree,system-ui,sans-serif'; x.textAlign = 'center'; const bkl = !!(window.hkBekle && hkBekle()), et = bkl ? '📡 ÖNCÜ-1' : 'ÖNCÜ-1', m = x.measureText(et).width + 18, py = Math.max(-214 - 4 * Math.sin(ts / 600), (ustSinir() - p.y) / s) /* kısa ekranda üst barın altında kalmaz */, bp = .6 + .4 * Math.sin(ts / 260);
      if (bkl) { x.save(); x.strokeStyle = `rgba(251,191,36,${.25 + .5 * bp})`; x.lineWidth = 3; rr(x, -m / 2 - 4, py - 15, m + 8, 30, 15); x.stroke(); x.restore(); }
      x.fillStyle = 'rgba(8,14,30,.82)'; x.strokeStyle = bkl ? `rgba(251,191,36,${.6 + .4 * bp})` : 'rgba(94,234,212,.75)'; x.lineWidth = 1.2; rr(x, -m / 2, py - 11, m, 22, 11); x.fill(); x.stroke(); x.fillStyle = bkl ? '#fde68a' : '#99f6e4'; x.fillText(et, 0, py + 4);
      if (bkl) { x.fillStyle = `rgba(239,68,68,${.7 + .3 * bp})`; x.beginPath(); x.arc(m / 2 + 4, py - 10, 8 + 1.5 * bp, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '900 11px Figtree,system-ui'; x.fillText('!', m / 2 + 4, py - 6); }
      x.restore();
    } });
  };
  window.rkTikla = function (wx, vy) {
    const p = konum(); if (!p || bil().yapi < 1) return false; const s = (window.__kolSc ? __kolSc(p.y) : 1) * BOY;
    if (wx > p.x - 62 * s && wx < p.x + 68 * s && vy > p.y - 250 * s && vy < p.y + 14) { if (window.kolEylemGoster) kolEylemGoster(p.x, p.y - 232 * s, [[t('ÖNCÜ-1’e gir', 'Enter ÖNCÜ-1'), rokeGir]]); else rokeGir(); return true; } return false;
  };
  function rokeGir() {
    const p = konum(); if (!p) return; if (!window.__kolRoketGir) return;
    try { toastGoster(t('Rokete giriliyor…', 'Boarding…'), 'sky'); } catch (e) { hataKaydi(e, 'rk-toast'); }
    window.__kolRoketGir(p.x + 60, p.y + 18, () => { icAc(); });
  }
  window.rkGir = rokeGir;

  /* ================= İÇ SAHNE ================= */
  const W = 390, H = 470;
  const stl = document.createElement('style'); stl.textContent = `#rkIc{position:absolute;inset:0;z-index:100;background:#05070d;display:none;flex-direction:column;color:#dbeafe;font-family:Figtree,system-ui,sans-serif}
#rkIc .rkUst{display:flex;align-items:center;gap:10px;padding:10px 12px}#rkIc .rkUst button{height:38px;padding:0 14px;border-radius:19px;border:1.5px solid rgba(94,234,212,.7);background:rgba(6,14,28,.9);color:#99f6e4;font:800 13px Figtree,system-ui;cursor:pointer}
#rkIc .rkUst b{font-size:14px;letter-spacing:.04em;color:#e2e8f0}#rkIc .rkUst small{display:block;color:#64748b;font-weight:700;font-size:10px;letter-spacing:.12em}
#rkIc .rkSahne{position:relative;flex:none;margin:0 6px}#rkIc canvas{width:100%;display:block;border-radius:14px;touch-action:manipulation}
#rkIc .rkHs{position:absolute;background:transparent;border:0;border-radius:10px;cursor:pointer;-webkit-tap-highlight-color:rgba(94,234,212,.22)}
#rkIc .rkAl{flex:1;min-height:0;overflow-y:auto;padding:6px 10px 2px;display:grid;grid-template-columns:1fr 1fr;gap:6px;align-content:start}
#rkIc .rkB{min-height:40px;border-radius:13px;border:1px solid rgba(94,234,212,.4);background:linear-gradient(#10243a,#0a1626);color:#99f6e4;font:800 13px Figtree,system-ui;cursor:pointer;padding:4px 8px;box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 2px 0 #040a12}#rkIc .rkB:active{transform:translateY(1px)}
#rkIc .rkB{position:relative}#rkIc .rkNokta{position:absolute;top:-4px;right:-3px;width:14px;height:14px;border-radius:50%;background:#ef4444;box-shadow:0 0 0 3px #05070d,0 0 12px #f87171;animation:rkNok 1.2s ease-in-out infinite}@keyframes rkNok{50%{transform:scale(1.25)}}
#rkIc .rkB.cik{border-color:rgba(251,191,36,.6);color:#fde68a;background:linear-gradient(#2a2108,#161004)}
#rkIc .rkMd{position:absolute;inset:0;z-index:5;background:rgba(2,5,12,.78);display:none;align-items:center;justify-content:center;padding:18px}
#rkIc .rkMc{width:100%;max-width:340px;background:linear-gradient(#0e1a2c,#08111d);border:1.5px solid rgba(94,234,212,.55);border-radius:16px;padding:16px;box-shadow:0 18px 50px rgba(0,0,0,.6)}
#rkIc .rkMc h3{margin:0 0 6px;font:800 16px Figtree;color:#99f6e4;letter-spacing:.03em}#rkIc .rkMc p{margin:4px 0 10px;font-size:13px;color:#a5b4cc;line-height:1.4}
#rkIc .rkCh{display:inline-flex;align-items:center;gap:5px;height:36px;padding:0 10px;border-radius:10px;border:1.5px solid rgba(255,255,255,.18);background:#0c1626;color:#e2e8f0;font:800 13px ui-monospace,Menlo,monospace;cursor:pointer;margin:0 6px 6px 0}#rkIc .rkCh.on{border-color:#5eead4;box-shadow:0 0 10px rgba(94,234,212,.4)}`;
  document.head.appendChild(stl);
  kasa.insertAdjacentHTML('beforeend', `<div id="rkIc" data-noemoji="1"><div class="rkUst"><button type="button" id="rkCik" aria-label="Dışarı çık">‹ ${t('Dışarı Çık', 'Exit')}</button><div><b>ÖNCÜ-1</b><small>${t('KOKPİT', 'COCKPIT')}</small></div></div><div class="rkSahne" id="rkSahne"><canvas id="rkCan" width="${W * 2}" height="${H * 2}"></canvas></div><div class="rkAl" id="rkAl"></div><div class="rkMd" id="rkMd"></div></div>`);
  let A = null;
  const ST = {
    tara: { x: 150, y: 296, w: 92, h: 84, ax: 195, ay: 404, ad: ['Pilot koltuğu', 'Pilot seat'] },
    telsiz: { x: 330, y: 62, w: 60, h: 144, ax: 300, ay: 396, ad: ['İletişim Paneli', 'Comms Panel'] },
    iletisim: { x: 330, y: 62, w: 60, h: 144, ax: 300, ay: 396, ad: ['Frekans tarayıcı', 'Frequency scanner'] },
    cikis: { x: 0, y: 300, w: 66, h: 150, ax: 92, ay: 420, ad: ['Çıkış kapağı', 'Exit hatch'] }
  };
  /* bütün güverte yürünür; yalnız koltuk ve kapak dolu */
  const kisit = (px, py) => { const y = cl(py, 322, 462); return { x: cl(px, 74, 296 + (y - 322) * .36), y }; }, KOLTUK = [150, 338, 240, 388], RKD = icDunya({ OB: [KOLTUK], sinir: kisit });

  /* --- ortam çizimi --- */
  function disSahne(x, ts, gece) {
    // gökyüzü
    const gk = lin(x, 0, 0, 0, 215, [[0, gece > .5 ? '#0b0f26' : '#5d3f66'], [.55, gece > .5 ? '#1d1b3f' : '#c47a79'], [1, gece > .5 ? '#2c2347' : '#f0a77a']]); x.fillStyle = gk; x.fillRect(0, 0, W, 215);
    if (gece > .15) { x.globalAlpha = gece; for (let i = 0; i < 46; i++) { const sx = (i * 97) % 340 + 24, sy = (i * 53) % 150 + 14, tw = .5 + .5 * Math.sin(ts / 600 + i); x.fillStyle = `rgba(255,255,255,${.35 + .5 * tw})`; x.fillRect(sx, sy, 1.3, 1.3); } x.globalAlpha = 1; }
    // güneş
    const sg = rad(x, 120, 118, 2, 80, [[0, `rgba(255,236,190,${.9 - gece * .7})`], [.25, `rgba(255,200,140,${.5 - gece * .4})`], [1, 'rgba(255,170,120,0)']]); x.fillStyle = sg; x.fillRect(30, 20, 220, 190); x.fillStyle = gece > .5 ? '#cfd6ea' : '#fff3cf'; x.beginPath(); x.arc(120, 118, gece > .5 ? 8 : 11, 0, 7); x.fill();
    // halkalı gezegen
    x.save(); x.translate(272, 74); x.rotate(-.28); x.fillStyle = lin(x, -34, -34, 34, 34, [[0, gece > .5 ? '#4a3f66' : '#c9a58f'], [.5, gece > .5 ? '#34294f' : '#9d7468'], [1, gece > .5 ? '#1f1836' : '#5e4151']]); x.beginPath(); x.arc(0, 0, 32, 0, 7); x.fill(); x.save(); x.beginPath(); x.arc(0, 0, 32, 0, 7); x.clip(); for (let i = -4; i <= 4; i++) { x.fillStyle = `rgba(${gece > .5 ? '120,100,160' : '120,80,70'},${.12 + (i & 1) * .06})`; x.fillRect(-34, i * 7, 68, 3); } x.restore();
    x.strokeStyle = 'rgba(235,215,200,.55)'; x.lineWidth = 6; x.beginPath(); x.ellipse(0, 0, 58, 13, 0, Math.PI, 0); x.stroke(); x.strokeStyle = 'rgba(160,125,120,.5)'; x.lineWidth = 3; x.beginPath(); x.ellipse(0, 0, 66, 15, 0, Math.PI, 0); x.stroke();
    x.fillStyle = lin(x, -34, -34, 34, 34, [[0, gece > .5 ? '#4a3f66' : '#c9a58f'], [1, gece > .5 ? '#1f1836' : '#5e4151']]); x.beginPath(); x.arc(0, 0, 32, .05, Math.PI - .05); x.fill();
    x.strokeStyle = 'rgba(235,215,200,.7)'; x.lineWidth = 6; x.beginPath(); x.ellipse(0, 0, 58, 13, 0, 0, Math.PI); x.stroke(); x.strokeStyle = 'rgba(160,125,120,.6)'; x.lineWidth = 3; x.beginPath(); x.ellipse(0, 0, 66, 15, 0, 0, Math.PI); x.stroke(); x.restore();
    // uzak dağlar ve vadi
    const dag = (y0, a, c1, c2, ph) => { x.fillStyle = lin(x, 0, y0 - a, 0, y0 + 40, [[0, c1], [1, c2]]); x.beginPath(); x.moveTo(0, 215); for (let i = 0; i <= 390; i += 10) x.lineTo(i, y0 - a * (.55 + .45 * Math.sin(i / 47 + ph) * Math.sin(i / 23 + ph * 2))); x.lineTo(390, 215); x.closePath(); x.fill(); };
    const d = 1 - gece * .65; dag(150, 40, `rgb(${Math.round(120 * d)},${Math.round(72 * d)},${Math.round(98 * d)})`, `rgb(${Math.round(190 * d)},${Math.round(118 * d)},${Math.round(112 * d)})`, 1); dag(168, 30, `rgb(${Math.round(96 * d)},${Math.round(52 * d)},${Math.round(78 * d)})`, `rgb(${Math.round(160 * d)},${Math.round(92 * d)},${Math.round(92 * d)})`, 3.7);
    x.fillStyle = lin(x, 0, 172, 0, 215, [[0, `rgb(${Math.round(188 * d)},${Math.round(96 * d)},${Math.round(62 * d)})`], [1, `rgb(${Math.round(120 * d)},${Math.round(56 * d)},${Math.round(44 * d)})`]]); x.fillRect(0, 172, W, 43);
    for (let i = 0; i < 18; i++) { const rx = (i * 61) % 380 + 6, ry = 182 + (i * 17) % 30, rs = 2 + (i % 4); x.fillStyle = `rgba(40,22,26,${.45 * d + .15})`; x.beginPath(); x.ellipse(rx, ry, rs * 1.6, rs * .7, 0, 0, 7); x.fill(); }
    // uzaktaki koloni evi ve ışığı
    x.fillStyle = `rgb(${Math.round(70 * d + 20)},${Math.round(60 * d + 20)},${Math.round(80 * d + 24)})`; x.beginPath(); x.moveTo(210, 190); x.lineTo(210, 178); x.lineTo(224, 170); x.lineTo(238, 178); x.lineTo(238, 190); x.closePath(); x.fill(); x.fillStyle = gece > .3 ? '#ffd88a' : 'rgba(255,230,170,.5)'; x.fillRect(220, 179, 7, 6);
    // yer sisi
    x.fillStyle = lin(x, 0, 150, 0, 215, [[0, 'rgba(240,170,140,0)'], [1, `rgba(240,170,140,${.28 - gece * .18})`]]); x.fillRect(0, 150, W, 65);
  }
  function yuvarla(x, a, b, w, h, r, fill) { rr(x, a, b, w, h, r); x.fillStyle = fill; x.fill(); }
  function vida(x, cx, cy, r) { x.fillStyle = rad(x, cx - r * .3, cy - r * .3, 0, r * 1.4, [[0, '#9aa5b6'], [1, '#2a313c']]); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = .6; x.beginPath(); x.moveTo(cx - r * .7, cy - r * .2); x.lineTo(cx + r * .7, cy + r * .2); x.stroke(); }
  function ekran(x, a, b, w, h, ts, ciz) {
    yuvarla(x, a - 4, b - 4, w + 8, h + 8, 7, lin(x, a, b - 4, a, b + h + 4, [[0, '#4a5463'], [1, '#12161d']])); yuvarla(x, a - 2, b - 2, w + 4, h + 4, 5, '#05080c');
    x.save(); rr(x, a, b, w, h, 4); x.clip(); x.fillStyle = '#031017'; x.fillRect(a, b, w, h); x.translate(a, b); ciz(x, w, h); x.restore();
    x.save(); rr(x, a, b, w, h, 4); x.clip(); x.fillStyle = 'rgba(0,0,0,.18)'; for (let yy = 0; yy < h; yy += 2) x.fillRect(a, b + yy, w, 1); x.fillStyle = lin(x, a, b, a + w, b + h, [[0, 'rgba(255,255,255,.12)'], [.35, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,.03)']]); x.fillRect(a, b, w, h); x.fillStyle = rad(x, a + w / 2, b + h / 2, h * .2, w * .75, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]); x.fillRect(a, b, w, h); x.restore();
    x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = rad(x, a + w / 2, b + h / 2, 4, w * .9, [[0, 'rgba(60,220,200,.10)'], [1, 'rgba(60,220,200,0)']]); x.fillRect(a - 30, b - 30, w + 60, h + 60); x.restore();
  }
  const MONO = '700 7px ui-monospace,Menlo,monospace';
  function cizKabuk(x, ts, gece) {
    // arka/yan duvarlar (kavisli güverte)
    x.fillStyle = lin(x, 0, 0, W, 0, [[0, '#141a24'], [.5, '#1b2230'], [1, '#121821']]); x.fillRect(0, 0, W, H);
    // ön cam çerçevesi ve cam
    const arch = () => { x.beginPath(); x.moveTo(34, 222); x.lineTo(34, 88); x.bezierCurveTo(34, 20, 96, 10, 195, 10); x.bezierCurveTo(294, 10, 356, 20, 356, 88); x.lineTo(356, 222); x.bezierCurveTo(290, 206, 100, 206, 34, 222); x.closePath(); };
    x.save(); arch(); x.clip(); disSahne(x, ts, gece);
    // cam: eğrilik koyulaşması, yansıma, çizikler, hafif mavi ton
    x.fillStyle = rad(x, 195, 120, 90, 230, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(2,6,16,.55)']]); x.fillRect(0, 0, W, 230);
    x.fillStyle = 'rgba(120,170,220,.05)'; x.fillRect(0, 0, W, 230);
    x.fillStyle = lin(x, 60, 10, 190, 200, [[0, 'rgba(255,255,255,.16)'], [.5, 'rgba(255,255,255,.04)'], [1, 'rgba(255,255,255,0)']]); x.beginPath(); x.moveTo(60, 12); x.lineTo(150, 12); x.lineTo(90, 210); x.lineTo(34, 210); x.closePath(); x.fill();
    x.fillStyle = 'rgba(255,255,255,.07)'; x.beginPath(); x.moveTo(168, 12); x.lineTo(190, 12); x.lineTo(150, 210); x.lineTo(136, 210); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.06)'; x.lineWidth = .6; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(60 + i * 31, 20 + (i * 17) % 40); x.lineTo(80 + i * 31, 60 + (i * 23) % 60); x.stroke(); }
    x.restore();
    // çerçeve (bevel) + orta destek
    x.save(); x.lineWidth = 11; x.strokeStyle = lin(x, 0, 0, 0, 230, [[0, '#6c7685'], [.5, '#2d3541'], [1, '#161b23']]); arch(); x.stroke(); x.lineWidth = 1.2; x.strokeStyle = 'rgba(255,255,255,.35)'; x.translate(0, -5.2); arch(); x.stroke(); x.restore();
    x.strokeStyle = lin(x, 0, 10, 0, 210, [[0, '#4b5563'], [1, '#1a1f27']]); x.lineWidth = 6; x.beginPath(); x.moveTo(195, 10); x.lineTo(195, 207); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.2)'; x.lineWidth = 1; x.beginPath(); x.moveTo(193, 12); x.lineTo(193, 205); x.stroke();
    [[34, 88], [34, 160], [356, 88], [356, 160], [110, 22], [280, 22]].forEach(q => vida(x, q[0], q[1], 3));
    // yan duvarlar: panel, boru, kablo
    [[0, 66], [324, 66]].forEach(([wx, ww]) => { x.fillStyle = lin(x, wx, 0, wx + ww, 0, wx ? [[0, '#202938'], [1, '#121821']] : [[0, '#121821'], [1, '#202938']]); x.fillRect(wx, 0, ww, 300); });
    for (let i = 0; i < 6; i++) { x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, 40 + i * 44); x.lineTo(30, 40 + i * 44); x.stroke(); x.beginPath(); x.moveTo(360, 52 + i * 42); x.lineTo(390, 52 + i * 42); x.stroke(); }
    x.strokeStyle = '#30394a'; x.lineWidth = 5; x.beginPath(); x.moveTo(26, 6); x.lineTo(26, 70); x.moveTo(364, 6); x.lineTo(364, 70); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.16)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(25, 6); x.lineTo(25, 70); x.moveTo(363, 6); x.lineTo(363, 70); x.stroke();
    x.strokeStyle = '#7a1f1f'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(40, 4); x.bezierCurveTo(46, 40, 20, 40, 34, 80); x.stroke(); x.strokeStyle = '#1e3a5f'; x.beginPath(); x.moveTo(352, 4); x.bezierCurveTo(344, 38, 372, 46, 356, 84); x.stroke();
    x.fillStyle = '#6b7280'; x.font = '700 6px ui-monospace,Menlo,monospace'; x.textAlign = 'left'; x.fillText('O2 • H2', 4, 14); x.textAlign = 'right'; x.fillText('VENT-3', 386, 14);
  }
  function cizTup(x, ts) {
    // sol duvar: element tüpleri rafı
    yuvarla(x, 3, 60, 62, 234, 6, lin(x, 3, 60, 65, 294, [[0, '#2b3443'], [1, '#161c26']])); x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 1; rr(x, 3.5, 60.5, 61, 233, 6); x.stroke();
    x.fillStyle = '#9fb0c6'; x.font = '800 6.5px ui-monospace,Menlo,monospace'; x.textAlign = 'center'; x.fillText(t('ELEMENT DEPOSU', 'ELEMENT STORE'), 34, 73);
    const D = dolap();
    EL6.forEach((s, i) => {
      const cx = 17 + (i % 3) * 19, top = 80 + Math.floor(i / 3) * 106, h = 92, n = D[s] || 0, f = window.tupOran ? Math.max(.03, tupOran(n)) : 0, col = ELR[s];
      x.fillStyle = '#05080c'; rr(x, cx - 7, top, 14, h, 7); x.fill();
      x.save(); rr(x, cx - 5.5, top + 1.5, 11, h - 3, 5.5); x.clip(); const fy = top + h - 2 - (h - 5) * f; x.fillStyle = lin(x, cx - 5, 0, cx + 5, 0, [[0, col + '66'], [.5, col], [1, col + '77']]); x.fillRect(cx - 6, fy, 12, h);
      x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(cx - 6, fy, 12, 1.4); const bub = (ts / 900 + i * .37) % 1; x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(cx - 1 + Math.sin(ts / 300 + i) * 1.5, fy + (h - 5) * f * (1 - bub), 1.1, 0, 7); x.fill(); x.restore();
      x.fillStyle = lin(x, cx - 7, 0, cx + 7, 0, [[0, 'rgba(255,255,255,.28)'], [.25, 'rgba(255,255,255,.04)'], [1, 'rgba(255,255,255,.1)']]); rr(x, cx - 7, top, 14, h, 7); x.fill(); x.strokeStyle = 'rgba(200,215,235,.4)'; x.lineWidth = .8; x.stroke();
      yuvarla(x, cx - 8, top - 3, 16, 5, 2, '#5b6676'); yuvarla(x, cx - 8, top + h - 2, 16, 5, 2, '#444d5b');
      x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = rad(x, cx, top + h * (1 - f / 2), 2, 22, [[0, col + '55'], [1, col + '00']]); x.fillRect(cx - 24, top - 10, 48, h + 20); x.restore();
      x.fillStyle = '#e2e8f0'; x.font = '800 8px ui-monospace,Menlo,monospace'; x.textAlign = 'center'; x.fillText(s, cx, top + h + 13);
    });
  }
  function cizKonsol(x, ts, gece) {
    // kavisli konsol gövdesi
    x.beginPath(); x.moveTo(60, 300); x.lineTo(60, 244); x.bezierCurveTo(100, 220, 290, 220, 330, 244); x.lineTo(330, 300); x.closePath(); x.fillStyle = lin(x, 0, 214, 0, 300, [[0, '#3a4352'], [.12, '#232a35'], [1, '#10141b']]); x.fill(); x.strokeStyle = 'rgba(255,255,255,.2)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(60, 244); x.bezierCurveTo(100, 220, 290, 220, 330, 244); x.stroke();
    x.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 20; i++) x.fillRect(64, 252 + i * 2.4, 262, .5);
    for (const q of [[68, 232], [322, 232], [68, 288], [322, 288], [195, 222]]) vida(x, q[0], q[1], 2.6);
    // üç ekran
    ekran(x, 74, 236, 74, 50, ts, (g, w, h) => { // YÖRÜNGE ANALİZİ
      g.fillStyle = '#5eead4'; g.font = MONO; g.textAlign = 'left'; g.fillText(t('YÖRÜNGE ANALİZİ', 'ORBIT ANALYSIS'), 5, 10); const b = bil(); g.fillStyle = '#7dd3fc'; g.fillText((b.ad || 'KIZIL VADİ').toUpperCase().slice(0, 16), 5, 19);
      g.strokeStyle = 'rgba(94,234,212,.5)'; g.lineWidth = .8; g.beginPath(); g.ellipse(w / 2 + 6, h / 2 + 8, 30, 12, -.35, 0, 7); g.stroke(); g.beginPath(); g.ellipse(w / 2 + 6, h / 2 + 8, 20, 8, -.35, 0, 7); g.stroke(); g.fillStyle = '#f59e0b'; g.beginPath(); g.arc(w / 2 + 6, h / 2 + 8, 4, 0, 7); g.fill();
      const a = ts / 1400; g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2 + 6 + Math.cos(a) * 30 * Math.cos(-.35) - Math.sin(a) * 12 * Math.sin(-.35), h / 2 + 8 + Math.cos(a) * 30 * Math.sin(-.35) + Math.sin(a) * 12 * Math.cos(-.35), 2, 0, 7); g.fill();
      g.fillStyle = '#94a3b8'; g.fillText('412 km  •  12.4°', 5, h - 4);
    });
    ekran(x, 156, 230, 78, 56, ts, (g, w, h) => { // yakıt / yörünge durumu (element yok)
      g.fillStyle = '#fbbf24'; g.font = '700 6px ui-monospace,Menlo,monospace'; g.textAlign = 'left'; g.fillText(t('ROKET', 'ROCKET'), 4, 7); g.fillText(t('YAKITI', 'FUEL'), 4, 13.5); const yk = window.hkYakit ? hkYakit() : 0; g.fillStyle = yk >= 100 ? '#34d399' : '#f59e0b'; g.fillRect(4, 22, 70 * yk / 100, 7); g.strokeStyle = 'rgba(255,255,255,.3)'; g.strokeRect(4, 22, 70, 7); g.fillStyle = '#cbd5e1'; g.font = '800 9px ui-monospace,Menlo,monospace'; g.fillText('%' + yk, 4, 42);
    });
    ekran(x, 242, 236, 74, 50, ts, (g, w, h) => { // radar + sistem
      g.fillStyle = '#34d399'; g.font = MONO; g.textAlign = 'left'; g.fillText(t('SİSTEM SAĞLAM', 'SYSTEM NOMINAL'), 5, 10); const cx = 20, cy = 28, r = 12;
      g.strokeStyle = 'rgba(52,211,153,.55)'; g.lineWidth = .7; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); g.beginPath(); g.arc(cx, cy, r * .55, 0, 7); g.stroke(); g.beginPath(); g.moveTo(cx - r, cy); g.lineTo(cx + r, cy); g.moveTo(cx, cy - r); g.lineTo(cx, cy + r); g.stroke();
      const a = ts / 700; g.fillStyle = rad(g, cx, cy, 0, r, [[0, 'rgba(52,211,153,.5)'], [1, 'rgba(52,211,153,0)']]); g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, a - .7, a); g.closePath(); g.fill(); g.strokeStyle = '#86efac'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.stroke();
      [[8, -6], [-5, 7], [3, 10]].forEach((q, i) => { const bl = ((a - Math.atan2(q[1], q[0])) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2); g.fillStyle = `rgba(253,224,71,${Math.max(0, 1 - bl / 3)})`; g.beginPath(); g.arc(cx + q[0], cy + q[1], 1.6, 0, 7); g.fill(); });
      const bl = Math.floor(ts / 600) % 2; g.fillStyle = bl ? '#fbbf24' : '#92400e'; g.fillText(t('YOLCULUK HAZIR', 'JOURNEY READY'), 5, h - 4); g.fillStyle = '#94a3b8'; g.font = '600 6px ui-monospace,Menlo,monospace'; g.fillText('O2 98%', 38, 24); g.fillText('PWR 94%', 38, 31); g.fillText('21°C', 38, 38);
    });
    if (window.cxYuva) cxYuva(x, ts); // Kapı anahtarının yuvası (js/37zz9d)
    // fiziksel kontroller
    const dugme = (cx, cy, col, on) => { x.fillStyle = '#0a0d12'; x.beginPath(); x.arc(cx, cy, 5.4, 0, 7); x.fill(); x.fillStyle = on ? col : col + '55'; x.beginPath(); x.arc(cx, cy, 4, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.arc(cx - 1.2, cy - 1.4, 1.3, 0, 7); x.fill(); if (on) { x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = rad(x, cx, cy, 0, 13, [[0, col + '88'], [1, col + '00']]); x.fillRect(cx - 13, cy - 13, 26, 26); x.restore(); } };
    const anahtar = (cx, cy, yukari) => { yuvarla(x, cx - 4, cy - 6, 8, 12, 2, '#0a0d12'); x.strokeStyle = '#cbd5e1'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx, cy + (yukari ? -7 : 7)); x.stroke(); x.fillStyle = '#e5e7eb'; x.beginPath(); x.arc(cx, cy + (yukari ? -7 : 7), 2, 0, 7); x.fill(); };
    const kok = (cx, cy, a) => { x.fillStyle = '#0a0d12'; x.beginPath(); x.arc(cx, cy, 7, 0, 7); x.fill(); x.fillStyle = lin(x, cx - 6, cy - 6, cx + 6, cy + 6, [[0, '#9ca3af'], [1, '#374151']]); x.beginPath(); x.arc(cx, cy, 5.2, 0, 7); x.fill(); x.strokeStyle = '#111827'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * 5, cy + Math.sin(a) * 5); x.stroke(); };
    const bl = Math.floor(ts / 500);
    [80, 94, 108].forEach((cx, i) => dugme(cx, 294, ['#34d399', '#fbbf24', '#60a5fa'][i], (bl + i) % 3 !== 0)); anahtar(124, 292, true); anahtar(136, 292, false); kok(150, 292, -1);
    [240, 254, 268].forEach((cx, i) => dugme(cx, 294, ['#f87171', '#34d399', '#fbbf24'][i], (bl + i * 2) % 4 !== 0)); anahtar(284, 292, false); anahtar(296, 292, true); kok(312, 292, 1.2);
    // analog göstergeler
    [[88, 220], [302, 220]].forEach(([cx, cy], k) => { x.fillStyle = '#05080c'; x.beginPath(); x.arc(cx, cy, 11, 0, 7); x.fill(); x.strokeStyle = '#6b7280'; x.lineWidth = 1.4; x.stroke(); x.fillStyle = '#d9e2ef'; x.beginPath(); x.arc(cx, cy, 9, 0, 7); x.fill(); x.strokeStyle = '#111827'; x.lineWidth = .7; for (let i = 0; i < 9; i++) { const a = Math.PI * (.85 + i * .0375 * 8 / 1); x.beginPath(); x.moveTo(cx + Math.cos(a) * 7, cy + Math.sin(a) * 7); x.lineTo(cx + Math.cos(a) * 8.6, cy + Math.sin(a) * 8.6); x.stroke(); } const na = Math.PI * (1.05 + .55 * (.5 + .5 * Math.sin(ts / (1500 + k * 400)))); x.strokeStyle = '#dc2626'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(na) * 7.4, cy + Math.sin(na) * 7.4); x.stroke(); x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.ellipse(cx - 2.5, cy - 3.5, 4, 2, -.5, 0, 7); x.fill(); });
    // konsol ışığı camda yansır
    x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = lin(x, 0, 206, 0, 232, [[0, 'rgba(60,220,200,0)'], [1, 'rgba(60,220,200,.10)']]); x.fillRect(60, 206, 270, 26); x.restore();
  }
  function cizSag(x, ts) {
    // frekans tarayıcı (sağ duvar üst)
    yuvarla(x, 328, 60, 58, 148, 6, lin(x, 328, 60, 386, 208, [[0, '#2b3443'], [1, '#141a24']])); x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 1; rr(x, 328.5, 60.5, 57, 147, 6); x.stroke();
    x.fillStyle = '#9fb0c6'; x.font = '800 6.5px ui-monospace,Menlo,monospace'; x.textAlign = 'center'; x.fillText(t('TARAYICI', 'SCANNER'), 357, 72);
    ekran(x, 336, 78, 42, 28, ts, (g, w, h) => { g.fillStyle = '#7dd3fc'; g.font = '700 6px ui-monospace,Menlo,monospace'; g.textAlign = 'left'; g.fillText('FREKANS', 3, 8); g.strokeStyle = '#38bdf8'; g.lineWidth = .9; g.beginPath(); for (let i = 0; i <= 36; i++) { const yy = h - 9 + Math.sin(i * .6 + ts / 160) * 4 * Math.sin(i * .13 + ts / 900); i ? g.lineTo(3 + i, yy) : g.moveTo(3 + i, yy); } g.stroke(); });
    x.fillStyle = '#0a0d12'; for (let i = 0; i < 5; i++) { x.fillRect(338, 116 + i * 3.4, 38, 1.6); } x.fillStyle = '#1f2937'; for (let i = 0; i < 5; i++) x.fillRect(338, 117.4 + i * 3.4, 38, .6);
    yuvarla(x, 343, 140, 30, 14, 3, '#0a0d12'); x.strokeStyle = '#374151'; x.lineWidth = 3; x.beginPath(); x.moveTo(344, 148); x.bezierCurveTo(330, 160, 350, 176, 340, 196); x.stroke(); yuvarla(x, 352, 148, 6, 30, 3, '#111827'); yuvarla(x, 349, 144, 12, 8, 3, '#1f2937'); yuvarla(x, 349, 174, 12, 7, 3, '#1f2937');
    const on = Math.floor(ts / 700) % 2; x.fillStyle = on ? '#34d399' : '#14532d'; x.beginPath(); x.arc(340, 128, 1.8, 0, 7); x.fill(); x.fillStyle = Math.floor(ts / 1300) % 2 ? '#fbbf24' : '#78350f'; x.beginPath(); x.arc(347, 128, 1.8, 0, 7); x.fill();
  }
  function cizZemin(x, ts, gece) {
    // güverte zemini: perspektifli ızgara
    x.save(); x.beginPath(); x.rect(0, 300, W, H - 300); x.clip(); x.fillStyle = lin(x, 0, 300, 0, H, [[0, '#0e1218'], [1, '#232b37']]); x.fillRect(0, 300, W, H - 300);
    x.strokeStyle = 'rgba(0,0,0,.55)'; x.lineWidth = 1.2; for (let i = -9; i <= 9; i++) { x.beginPath(); x.moveTo(195 + i * 12, 300); x.lineTo(195 + i * 62, H); x.stroke(); }
    for (let k = 0; k < 9; k++) { const yy = 300 + Math.pow(k / 8, 1.7) * (H - 300) + 6; x.beginPath(); x.moveTo(0, yy); x.lineTo(W, yy); x.stroke(); }
    x.strokeStyle = 'rgba(255,255,255,.05)'; x.lineWidth = .8; for (let i = -9; i <= 9; i++) { x.beginPath(); x.moveTo(196 + i * 12, 300); x.lineTo(196 + i * 62, H); x.stroke(); }
    // amber kılavuz şeritleri
    const pu = .55 + .45 * Math.sin(ts / 800); [[78, 306, 40, H], [312, 306, 350, H]].forEach(q => { x.strokeStyle = `rgba(251,146,60,${.55 * pu + .2})`; x.lineWidth = 2; x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[2], q[3]); x.stroke(); x.strokeStyle = `rgba(251,146,60,${.15})`; x.lineWidth = 7; x.stroke(); });
    // konsol ve camdan gelen ışık (hacimsel)
    x.globalCompositeOperation = 'lighter'; x.fillStyle = rad(x, 195, 300, 8, 200, [[0, 'rgba(60,220,200,.20)'], [1, 'rgba(60,220,200,0)']]); x.fillRect(0, 300, W, 170);
    x.fillStyle = lin(x, 90, 300, 160, H, [[0, `rgba(255,190,130,${.20 - gece * .14})`], [1, 'rgba(255,190,130,0)']]); x.beginPath(); x.moveTo(70, 300); x.lineTo(170, 300); x.lineTo(110, H); x.lineTo(-40, H); x.closePath(); x.fill();
    x.globalCompositeOperation = 'source-over'; x.restore();
    // çıkış kapağı (sol alt)
    yuvarla(x, 4, 300, 60, 148, 7, lin(x, 4, 300, 64, 448, [[0, '#2f3846'], [1, '#161c26']])); x.strokeStyle = 'rgba(255,255,255,.16)'; x.lineWidth = 1; rr(x, 4.5, 300.5, 59, 147, 7); x.stroke();
    x.fillStyle = '#0a0d12'; x.beginPath(); x.ellipse(34, 372, 22, 52, 0, 0, 7); x.fill(); x.fillStyle = lin(x, 14, 330, 54, 410, [[0, '#4b5563'], [.5, '#2a313c'], [1, '#161b23']]); x.beginPath(); x.ellipse(34, 372, 19, 48, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 1.2; x.stroke();
    x.strokeStyle = 'rgba(0,0,0,.55)'; x.lineWidth = 1; x.beginPath(); x.moveTo(34, 324); x.lineTo(34, 420); x.stroke(); [[22, 350], [46, 350], [22, 394], [46, 394]].forEach(q => vida(x, q[0], q[1], 2.4)); yuvarla(x, 41, 366, 6, 14, 3, '#9ca3af');
    x.fillStyle = Math.floor(ts / 600) % 2 ? '#34d399' : '#14532d'; x.beginPath(); x.arc(34, 308, 3, 0, 7); x.fill(); x.fillStyle = rad(x, 34, 308, 0, 16, [[0, 'rgba(52,211,153,.45)'], [1, 'rgba(52,211,153,0)']]); x.fillRect(14, 292, 40, 32);
    x.fillStyle = '#e5e7eb'; x.font = '800 7px ui-monospace,Menlo,monospace'; x.textAlign = 'center'; x.fillText(t('ÇIKIŞ', 'EXIT'), 34, 441); x.strokeStyle = '#fbbf24'; x.lineWidth = 1.4; x.setLineDash([3, 3]); x.beginPath(); x.moveTo(8, 446); x.lineTo(60, 446); x.stroke(); x.setLineDash([]);
  }
  function cizKoltuk(x, ts) {
    const cx = 195, by = 380; // pilot/keşif koltuğu (arkadan)
    x.save(); x.translate(cx, by); x.scale(.9, .6); x.translate(-cx, -by);
    x.fillStyle = 'rgba(0,0,0,.5)'; x.beginPath(); x.ellipse(cx, by + 4, 46, 9, 0, 0, 7); x.fill();
    x.fillStyle = lin(x, cx - 8, by - 30, cx + 8, by, [[0, '#3b4350'], [1, '#12161c']]); x.fillRect(cx - 7, by - 24, 14, 26); yuvarla(x, cx - 28, by - 4, 56, 7, 3, '#1b2028');
    // oturak, arkalık, baş dayama
    yuvarla(x, cx - 34, by - 40, 68, 22, 9, lin(x, cx - 34, by - 40, cx + 34, by - 18, [[0, '#3a4350'], [.5, '#262c36'], [1, '#14181f']]));
    x.beginPath(); x.moveTo(cx - 28, by - 36); x.bezierCurveTo(cx - 34, by - 66, cx - 30, by - 96, cx - 22, by - 100); x.lineTo(cx + 22, by - 100); x.bezierCurveTo(cx + 30, by - 96, cx + 34, by - 66, cx + 28, by - 36); x.closePath(); x.fillStyle = lin(x, cx - 30, 0, cx + 30, 0, [[0, '#454e5c'], [.35, '#2f3641'], [1, '#161a21']]); x.fill(); x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 1; x.stroke();
    x.strokeStyle = 'rgba(0,0,0,.55)'; x.lineWidth = 1; [-14, 0, 14].forEach(o => { x.beginPath(); x.moveTo(cx + o, by - 94); x.lineTo(cx + o * 1.05, by - 40); x.stroke(); }); [by - 80, by - 62, by - 48].forEach((yy, i) => { x.beginPath(); x.moveTo(cx - 25 + i, yy); x.lineTo(cx + 25 - i, yy); x.stroke(); });
    x.strokeStyle = '#d97706'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(cx - 27, by - 40); x.bezierCurveTo(cx - 33, by - 66, cx - 29, by - 94, cx - 21, by - 99); x.moveTo(cx + 27, by - 40); x.bezierCurveTo(cx + 33, by - 66, cx + 29, by - 94, cx + 21, by - 99); x.stroke();
    yuvarla(x, cx - 17, by - 118, 34, 20, 9, lin(x, cx - 17, by - 118, cx + 17, by - 98, [[0, '#4a5463'], [1, '#1a1f27']])); x.strokeStyle = 'rgba(255,255,255,.16)'; x.stroke();
    yuvarla(x, cx - 40, by - 58, 8, 22, 3, '#171b22'); yuvarla(x, cx + 32, by - 58, 8, 22, 3, '#171b22'); x.fillStyle = '#34d399'; x.fillRect(cx - 38, by - 54, 4, 1.6); x.fillStyle = '#f87171'; x.fillRect(cx + 34, by - 54, 4, 1.6);
    x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = rad(x, cx, by - 70, 4, 70, [[0, 'rgba(94,234,212,.10)'], [1, 'rgba(94,234,212,0)']]); x.fillRect(cx - 70, by - 140, 140, 150); x.restore();
    x.restore();
  }
  function cizGunes(x, ts, gece) {
    // camdan giren ışık huzmeleri + toz zerrecikleri
    x.save(); x.globalCompositeOperation = 'lighter'; const a = (.1 - gece * .07) * (.75 + .25 * Math.sin(ts / 2200)); [[70, 30], [140, 24], [240, 18]].forEach(([bx, bw], i) => { x.fillStyle = lin(x, bx, 120, bx - 70 + i * 20, 400, [[0, `rgba(255,205,150,${a})`], [1, 'rgba(255,205,150,0)']]); x.beginPath(); x.moveTo(bx, 130); x.lineTo(bx + bw, 130); x.lineTo(bx + bw - 90 + i * 30, 420); x.lineTo(bx - 110 + i * 30, 420); x.closePath(); x.fill(); });
    for (let i = 0; i < 26; i++) { const u = ((ts / 14000) + i * .137) % 1, px = (i * 71 + Math.sin(ts / 3000 + i) * 12) % 330 + 36, py = 140 + u * 280; x.fillStyle = `rgba(255,230,200,${.4 * Math.sin(u * Math.PI) * (1 - gece * .6)})`; x.fillRect(px, py, 1.2, 1.2); }
    x.restore();
  }
  function kullanici(x, ts) { // karakter: koloni avatarı (aynı çizim)
    const a = A.av, K = window.__kolIc; if (!K) return; const sc = 1.75 * (.82 + .18 * cl((a.y - 322) / 98, 0, 1.3)); x.save(); x.fillStyle = 'rgba(0,0,0,.5)'; x.beginPath(); x.ellipse(a.x, a.y + 2, 20, 5, 0, 0, 7); x.fill(); x.restore();
    try { K.cizAvatar(x, K.S().avatar, a.x, a.y, sc, a.dir, a.yur || 0, ts, A.calis > 0); } catch (e) { hataKaydi(e, 'rk-avatar'); }
  }
  function sahneCiz(x, ts) {
    const gece = karanlik(saat()), g = Math.round(gece * 100) / 100;
    cizKabuk(x, ts, g); cizSag(x, ts); cizKonsol(x, ts, g); cizZemin(x, ts, g); if (A.av.y < 364) { kullanici(x, ts); cizKoltuk(x, ts); } else { cizKoltuk(x, ts); kullanici(x, ts); } cizGunes(x, ts, g);
    if (A.tara > 0) { const u = 1 - A.tara / 3.2; x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = `rgba(94,234,212,${.6 * (1 - u)})`; x.lineWidth = 3; x.beginPath(); x.ellipse(195, 120, 20 + u * 150, 8 + u * 42, 0, 0, 7); x.stroke(); x.fillStyle = `rgba(94,234,212,${.12 * (1 - u)})`; x.fillRect(34, 10, 322, 205); x.restore(); }
    if (A.flas > 0) { x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = rad(x, 357, 270, 0, 80, [[0, `rgba(160,220,255,${.5 * A.flas})`], [1, 'rgba(160,220,255,0)']]); x.fillRect(280, 200, 110, 140); x.restore(); }
    // vinyet
    x.fillStyle = rad(x, 195, 235, 150, 330, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.5)']]); x.fillRect(0, 0, W, H);
  }
  function dongu(ts) {
    if (!A) return; A.raf = requestAnimationFrame(dongu); const dt = Math.min(.05, (ts - (A.son || ts)) / 1000); A.son = ts;
    icAdim(A, dt, RKD.kay); if (!A) return;
    if (A.tara > 0) { A.tara -= dt; A.calis = 1; if (A.tara <= 0) { A.tara = 0; A.calis = 0; taraBitir(); } } if (A.flas > 0) A.flas = Math.max(0, A.flas - dt * 1.4);
    const c = G('rkCan'), x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, W, H); sahneCiz(x, ts);
  }
  const yuru = (px, py, bitir) => { const h = kisit(px, py); if (RKD.dolu(h)) h.y = KOLTUK[3]; A.yol = RKD.yol({ x: A.av.x, y: A.av.y }, h); A.bitir = bitir || null; };
  function git(k) {
    if (!A || A.tara > 0) return; const r = ST[k]; G('rkMd').style.display = 'none'; A.modal = 0; if (k === 'iletisim') radyoHazir();
    yuru(r.ax, r.ay, () => { A.av.dir = k === 'cikis' ? -1 : k === 'donus' || k === 'iletisim' ? 1 : 1; if (k === 'cikis') return kapat(); if (k === 'tara') return panel('tara'); panel(k); });
  }
  /* --- paneller --- */
  const md = h => { const m = G('rkMd'); m.innerHTML = `<div class="rkMc">${h}</div>`; m.style.display = 'flex'; A.modal = 1; };
  window.rkModalKapat = () => { panelNokta(); radyoDur(); if (A) { G('rkMd').style.display = 'none'; A.modal = 0; } };
  const chipHtml = (sec, fn) => EL6.map(s => `<button type="button" class="rkCh ${sec === s ? 'on' : ''}" onclick="${fn}('${s}')" style="color:${ELR[s]}">${s}</button>`).join(''), tupSira = (D, sec, fn) => `<div style="display:flex;justify-content:space-between;margin:4px 0 10px">${EL6.map(s => tupHtml(s, { n: D[s] || 0, is: fn ? `${fn}('${s}')` : '' }).replace('data-el', `data-sec="${sec === s ? 1 : 0}" data-el`)).join('')}</div>`;
  function panel(k) {
    const D = dolap(), R = RK();
    if (k === 'reak') {
      md(`<h3>${t('Element reaktörü', 'Element reactor')}</h3><p>${t('Madende topladığın elementler buraya dolar.', 'Elements you collect in the mine fill these tubes.')}</p>${tupSira(D)}<p style="color:#fde68a">${t('Yolculuk hazır. Yeni element için bölüm oyna.', 'Journey ready. Play a level for more elements.')}</p><button class="rkB" style="width:100%" onclick="rkModalKapat()">${t('Tamam', 'OK')}</button>`);
    } else if (k === 'tara') {
      const bitti = R.tarGun === gunNo();
      md(`<h3>${t('Yörüngeyi Tara', 'Scan Orbit')}</h3><p>${bitti ? t('Bugünkü tarama tamam. Yarın yeniden dene.', 'Today’s scan is done. Try again tomorrow.') : t('Tarama 3 saniye sürer ve element toplar.', 'The scan takes 3 seconds and finds elements.')}</p><button class="rkB" style="width:100%;margin-bottom:8px" ${bitti ? 'disabled style="opacity:.4;width:100%;margin-bottom:8px"' : ''} onclick="rkTaraBasla()">${t('Taramayı başlat', 'Start scan')}</button><button class="rkB cik" style="width:100%" onclick="rkModalKapat()">${t('Kapat', 'Close')}</button>`);
    } else if (k === 'telsiz') { md(window.hkHtml ? hkHtml() : ''); const ak = G('hkAkis'); if (ak) ak.scrollTop = 1e6; // son mesaj görünsün
    } else if (k === 'iletisim') { radyoAc();
    } else if (k === 'donus') { A.src = A.src || 'H'; A.hdf = A.hdf || 'O'; donusPanel(); }
  }
  function donusPanel() {
    const D = dolap(), ok = (D[A.src] || 0) >= 3 && A.src !== A.hdf;
    md(`<h3>${t('Element dönüştürücü', 'Element converter')}</h3><p style="font-size:17px;font-weight:800;color:#e2e8f0">${elAd(A.src)} → ${elAd(A.hdf)}</p><p style="color:#fbbf24;font-size:13px;min-height:18px">${A.src === A.hdf ? t('Farklı bir element seç.', 'Pick a different element.') : (D[A.src] || 0) < 3 ? elYokYazi([[A.src, D[A.src] || 0]]) : t('Hazır.', 'Ready.')}</p><div style="font-size:11px;color:#64748b;margin-bottom:4px">${t('Harca', 'Spend')}</div>${tupSira(D, A.src, 'rkSec1')}<div style="font-size:11px;color:#64748b;margin:2px 0 4px">${t('Al: çok verir, az alırsın', 'Get: spend a lot, gain a little')}</div><div>${chipHtml(A.hdf, 'rkSec2')}</div><button class="rkB" style="width:100%;margin:6px 0 8px" ${ok ? '' : 'disabled style="opacity:.4;width:100%;margin:6px 0 8px"'} onclick="rkDonustur()">${t('Dönüştür', 'Convert')}</button><button class="rkB cik" style="width:100%" onclick="rkModalKapat()">${t('Kapat', 'Close')}</button>`);
  }

  /* ---- İletişim paneli: yalnızca Web Audio ile üretilen düşük sesli frekans ayarı (diyalog/altyazı/çeviri yok) ----
     Boşluk: sinyal yok • Yankı: yakın • Kilitli: yakalandı. Kaydırıcı oynayınca bilinmeyen bir dilde "kelimeler" yankılanır.
     Her biniş (geliş) tek bir lehçe kimliği alır (v3.rk.leh = { no, id }): Sıvı, Metalik, Nefes, Ritmik — kendi hece havuzu, filtresi, yankı süresi, temposu.
     Kilitlenen sinyal Hatıralar'a "Geliş #X • Lehçe • Hz" olarak eklenir (geliş başına 1). ● işareti: sessiz "bu frekansı sakla" noktası. */
  const LEH = [
    { ad: ['Sıvı', 'Liquid'], renk: '#38bdf8', aralik: 380, lp: 1500, gec: .34, fb: .46, ring: 0, gurultu: 0, sure: .2, glide: 1, ses: [[300, 2300], [500, 1800], [750, 1200], [320, 800], [450, 1100], [600, 1700]], cons: ['l', 'w', 'm'], dalga: 'yumusak' },
    { ad: ['Metalik', 'Metallic'], renk: '#cbd5e1', aralik: 300, lp: 3600, gec: .13, fb: .52, ring: 137, gurultu: .05, sure: .11, glide: 0, ses: [[1100, 2600], [1500, 3000], [900, 2200], [1300, 2800], [1700, 3300], [1000, 2500]], cons: ['t', 'k', 's'], dalga: 'keskin' },
    { ad: ['Nefes', 'Breath'], renk: '#c4b5fd', aralik: 470, lp: 2300, gec: .41, fb: .32, ring: 0, gurultu: 1, sure: .27, glide: 0, ses: [[500, 1500], [350, 2000], [650, 1000], [400, 900], [700, 1700], [300, 1300]], cons: ['h', 'f', 'sh'], dalga: 'gurultulu' },
    { ad: ['Ritmik', 'Rhythmic'], renk: '#fbbf24', aralik: 230, lp: 2600, gec: .18, fb: .3, ring: 0, gurultu: .12, sure: .075, glide: 0, ses: [[700, 1300], [450, 1900], [350, 800], [600, 2100], [800, 1500], [400, 1100]], cons: ['k', 't', 'd', 'p'], dalga: 'kapili' }
  ];
  const RD = { ctx: null, n: null, raf: 0, f: 250, durum: 0, kilit0: 0, canv: null, atim: 0, sonKelime: 0, kaydedildi: false };
  const hedefHz = () => { const g = gunNo(); if (window.dgYanki && dgYanki()) return 530 + ((g * 40503) >>> 0) % 100; return 100 + ((g * 2654435761) >>> 0) % 400; };
  const kodMu = f => `KV-${f}-${gunNo() % 1000}`;
  const lehNo = () => { const R = RK(); if (!R.leh) R.leh = { no: 1, id: 0 }; return R.leh; }; // o gelişin lehçesi
  const rng = sd => { let a = sd >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  function yeniGelis() { const R = RK(), onc = R.leh ? R.leh.id : -1; let id = Math.floor(Math.random() * LEH.length); if (id === onc) id = (id + 1 + Math.floor(Math.random() * (LEH.length - 1))) % LEH.length; R.leh = { no: (R.leh ? R.leh.no : 0) + 1, id }; R.sinGel = -1; try { v3Yaz(); } catch (e) { hataKaydi(e, 'rk-gelis'); } }
  const muzikSus = v => { window.__muzikSus = !!v; try { if (typeof KM !== 'undefined') KM.setMuted(!!v || !muzikMotoru.ayarlar.muzik); } catch (e) { hataKaydi(e, 'rk-muzik'); } };
  function radyoHazir() { // dokunuş anında çağrılır (iOS: ses bağlamı jest içinde açılmalı); oyunun açık ses bağlamını paylaşır
    try { let c = RD.ctx || (window.muzikMotoru && muzikMotoru.ctx); if (!c) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; c = new C(); RD.own = true; } if (c.state !== 'running') c.resume(); RD.ctx = c; muzikSus(true); return c; } catch (e) { hataKaydi(e, 'rk-hazir'); return null; }
  }
  function gurultuBuf(c, sn, seyrek) { const len = Math.ceil(c.sampleRate * sn), b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0); let p = 0; for (let i = 0; i < len; i++) { if (seyrek) { d[i] = Math.random() < .0016 ? (Math.random() * 2 - 1) : 0; } else { const w = Math.random() * 2 - 1; p = .55 * p + w; d[i] = (w + p * .6) * .5; } } return b; }
  function radyoSes() {
    try {
      const c = radyoHazir(); if (!c) return; const L = LEH[lehNo().id], out = c.createGain(); out.gain.value = .5; out.connect(c.destination);
      // 1) cızırtı: sürekli radyo paraziti + çıtırtılar
      const ns = c.createBufferSource(); ns.buffer = gurultuBuf(c, 2.5, false); ns.loop = true; const hp = c.createBiquadFilter(), bp = c.createBiquadFilter(), nz = c.createGain();
      hp.type = 'highpass'; hp.frequency.value = 380; bp.type = 'peaking'; bp.frequency.value = 1800; bp.Q.value = .8; bp.gain.value = 6; nz.gain.value = .0001; const lp0 = c.createBiquadFilter(); lp0.type = 'lowpass'; lp0.frequency.value = 5200; ns.connect(hp); hp.connect(bp); bp.connect(lp0); lp0.connect(nz); nz.connect(out);
      const cr = c.createBufferSource(); cr.buffer = gurultuBuf(c, 3.1, true); cr.loop = true; const chp = c.createBiquadFilter(); chp.type = 'highpass'; chp.frequency.value = 1400; const cg = c.createGain(); cg.gain.value = .0001; cr.connect(chp); chp.connect(cg); cg.connect(out);
      // 2) frekans ararken çıkan ıslık (heterodin): hedefe yaklaştıkça tizden bas'a iner
      const ho = c.createOscillator(), hg = c.createGain(); ho.type = 'sine'; ho.frequency.value = 900; hg.gain.value = 0; ho.connect(hg); hg.connect(out);
      // 3) ayarlı frekansın kendi tonu (çok hafif)
      const o1 = c.createOscillator(), o2 = c.createOscillator(), g2 = c.createGain(), ana = c.createGain(); o1.type = o2.type = 'sine'; o1.frequency.value = RD.f; o2.frequency.value = RD.f * 2; g2.gain.value = 0; ana.gain.value = .0001; o1.connect(ana); o2.connect(g2); g2.connect(ana); ana.connect(out);
      // 4) konuşma yolu: lehçenin filtresi + yankı süresi
      const sin = c.createGain(), slp = c.createBiquadFilter(), dl = c.createDelay(1), fb = c.createGain(), wet = c.createGain(), sm = c.createGain();
      slp.type = 'lowpass'; slp.frequency.value = L.lp; dl.delayTime.value = L.gec; fb.gain.value = L.fb; wet.gain.value = .75; sm.gain.value = .5; sin.gain.value = 1;
      sin.connect(slp); slp.connect(sm); slp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(sm); sm.connect(out);
      ns.start(); cr.start(); ho.start(); o1.start(); o2.start();
      RD.n = { ns, cr, ho, o1, o2, g2, ana, sin, sm, nz, cg, hg, bp, out };
      // radyoyu açma sesi: kısa cızırtı patlaması
      nz.gain.setValueAtTime(.0001, c.currentTime); nz.gain.linearRampToValueAtTime(.5, c.currentTime + .08); radyoUygula();
    } catch (e) { hataKaydi(e, 'rk-radyo-ses'); RD.n = null; }
  }
  function radyoUygula() { // durum → ses parametreleri
    const n = RD.n; if (!n) return; const c = RD.ctx, tm = c.currentTime, d = RD.durum;
    n.o1.frequency.setTargetAtTime(RD.f, tm, .06); n.o2.frequency.setTargetAtTime(RD.f * 2, tm, .06); n.bp.frequency.setTargetAtTime(700 + RD.f * 5, tm, .08);
    n.nz.gain.setTargetAtTime(d === 2 ? .035 : d === 1 ? .16 : .42, tm, .1); n.cg.gain.setTargetAtTime(d === 2 ? .02 : d === 1 ? .12 : .3, tm, .1);
    n.ana.gain.setTargetAtTime(d === 2 ? .03 : .0001, tm, .12); n.g2.gain.setTargetAtTime(d === 2 ? .2 : 0, tm, .12);
  }
  function heceCal(c, hedef, L, sp, t0, vol, f0) { // tek hece: sesli kaynak + iki formant (+ ünsüz patlaması)
    const dur = L.sure * (.8 + sp() * .5), [a, b] = L.ses[Math.floor(sp() * L.ses.length)], g = c.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + Math.min(.02, dur * .25)); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); g.connect(hedef);
    const f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(); f1.type = f2.type = 'bandpass'; f1.Q.value = L.ring ? 12 : 6; f2.Q.value = L.ring ? 14 : 8; f1.frequency.setValueAtTime(a, t0); f2.frequency.setValueAtTime(b, t0);
    if (L.glide) { f2.frequency.linearRampToValueAtTime(b * (sp() > .5 ? .6 : 1.35), t0 + dur); f1.frequency.linearRampToValueAtTime(a * 1.2, t0 + dur); }
    f1.connect(g); f2.connect(g);
    const tut = [];
    if (L.gurultu < 1) { const o = c.createOscillator(); o.type = L.ring ? 'square' : 'sawtooth'; o.frequency.setValueAtTime(f0 * (.9 + sp() * .25), t0); if (L.glide) o.frequency.linearRampToValueAtTime(f0 * (.75 + sp() * .6), t0 + dur); let k = o; if (L.ring) { const rg = c.createGain(), ro = c.createOscillator(); rg.gain.value = 0; ro.frequency.value = L.ring * (.9 + sp() * .3); ro.connect(rg.gain); o.connect(rg); k = rg; ro.start(t0); ro.stop(t0 + dur + .05); } const vg = c.createGain(); vg.gain.value = 1 - L.gurultu * .85; k.connect(vg); vg.connect(f1); vg.connect(f2); o.start(t0); o.stop(t0 + dur + .05); tut.push(o); }
    if (L.gurultu > 0) { const len = Math.ceil(c.sampleRate * (dur + .05)), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (sp() * 2 - 1); const ns = c.createBufferSource(); ns.buffer = buf; const ng = c.createGain(); ng.gain.value = Math.min(1.4, L.gurultu * 1.3); ns.connect(ng); ng.connect(f1); ng.connect(f2); ns.start(t0); }
    if (L.cons.length && sp() > .35) { const len = Math.ceil(c.sampleRate * .04), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (sp() * 2 - 1) * (1 - i / len); const ns = c.createBufferSource(); ns.buffer = buf; const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1800 + sp() * 2400; const cg = c.createGain(); cg.gain.value = .45; ns.connect(hp); hp.connect(cg); cg.connect(hedef); ns.start(t0); }
    return dur;
  }
  function kelimeSoyle(zorla) { // kaydırıcı oynayınca: o gelişin lehçesinde 2-4 heceli kelime
    const n = RD.n; if (!n) return; const L = LEH[lehNo().id], now = performance.now(); if (!zorla && now - RD.sonKelime < L.aralik * 2.2) return; RD.sonKelime = now; RD.atim = 1;
    const c = RD.ctx, sp = rng(lehNo().no * 7919 + (RD.kelimeNo = (RD.kelimeNo || 0) + 1) * 104729), say = L.sure < .1 ? 3 + Math.floor(sp() * 2) : 2 + Math.floor(sp() * 2), seviye = RD.durum === 2 ? 1 : RD.durum === 1 ? .8 : .45, f0 = 70 + RD.f * .38; let t0 = c.currentTime + .02;
    for (let i = 0; i < say; i++) { const d = heceCal(c, n.sin, L, sp, t0, 1.7 * seviye, f0); t0 += d + L.aralik / 1000 * .18; }
  }
  const DURUM = [['Boşluk', 'Void', '#64748b'], ['Yankı', 'Echo', '#fbbf24'], ['Kilitli', 'Locked', '#34d399']];
  function radyoAc() {
    RD.f = Math.max(80, Math.min(window.dgYanki && __denge.asama().zirve >= 40 ? 640 : 520, RD.f || 250)); if (window.dgYanki && dgYanki()) setTimeout(() => { try { toastGoster(t('Yankı günü: sinyal yüksek bantta.', 'Echo day: the signal is in the high band.'), 'sky'); } catch (e) { } }, 600); RD.durum = 0; RD.kilit0 = 0; RD.atim = 0; RD.sonKelime = 0; RD.kaydedildi = RK().sinGel === lehNo().no; const L = LEH[lehNo().id], gel = lehNo().no;
    md(`<div style="position:relative"><button id="rkRec" type="button" aria-label="${t('Bu frekansı sakla', 'Keep this frequency')}" title="${t('Bu frekansı sakla', 'Keep this frequency')}" style="position:absolute;right:-4px;top:-8px;width:22px;height:22px;border:0;background:transparent;color:#475569;font-size:11px;line-height:22px;padding:0;cursor:pointer">●</button><h3>${t('Frekans Tarayıcı', 'Frequency Scanner')}</h3><canvas id="rkDal" width="600" height="120" style="width:100%;height:60px;display:block;background:#04090f;border:1px solid rgba(94,234,212,.3);border-radius:8px"></canvas><div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0 4px"><b id="rkHz" style="font:800 22px ui-monospace,Menlo,monospace;color:#e2e8f0">${RD.f} Hz</b><span id="rkKod" style="font:700 11px ui-monospace,Menlo,monospace;color:${L.renk}">${t('Geliş', 'Visit')} #${gel} • ${t(L.ad[0], L.ad[1])}</span></div><div style="display:flex;gap:6px;margin-bottom:8px">${DURUM.map((q, i) => `<span class="rkCh" id="rkD${i}" style="cursor:default;height:30px;flex:1;justify-content:center;font-size:12px;border-color:rgba(255,255,255,.12);color:#64748b">${t(q[0], q[1])}</span>`).join('')}</div><input id="rkFr" type="range" min="80" max="${window.__denge && __denge.asama().zirve >= 40 ? 640 : 520}" step="1" value="${RD.f}" style="width:100%;margin:2px 0 12px" aria-label="${t('Frekans', 'Frequency')}"><button class="rkB cik" style="width:100%" onclick="rkModalKapat()">${t('Kapat', 'Close')}</button></div>`);
    radyoSes(); G('rkFr').oninput = e => { RD.f = +e.target.value; RD.hareket = .35; radyoUygula(); G('rkHz').textContent = RD.f + ' Hz'; kelimeSoyle(false); try { if (RD.ctx && RD.ctx.state !== 'running') RD.ctx.resume(); } catch (er) { hataKaydi(er, 'rk-res'); } };
    G('rkRec').onclick = () => { if (RD.durum === 2) kodKaydet(); };
    RD.canv = G('rkDal'); const T0 = performance.now();
    const dongu2 = ts => { if (!RD.canv || !G('rkDal')) return; RD.raf = requestAnimationFrame(dongu2); const dist = Math.abs(RD.f - hedefHz()), d = dist <= 16 ? 2 : dist <= 80 ? 1 : 0; // eski güçlendirici reçetesi kalktı, kolaylık herkese açık
      if (d !== RD.durum) { RD.durum = d; radyoUygula(); if (d > 0) kelimeSoyle(true); DURUM.forEach((q, i) => { const el = G('rkD' + i); if (el) { el.style.color = i === d ? q[2] : '#64748b'; el.style.borderColor = i === d ? q[2] : 'rgba(255,255,255,.12)'; el.style.boxShadow = i === d ? `0 0 10px ${q[2]}66` : 'none'; } }); }
      if (d === 2) { if (!RD.kilit0) RD.kilit0 = ts; if (ts - RD.kilit0 > 1500) kodKaydet(); } else RD.kilit0 = 0;
      const rec = G('rkRec'); if (rec) rec.style.color = RD.kaydedildi ? '#34d399' : d === 2 ? (Math.floor(ts / 450) % 2 ? '#ef4444' : '#7f1d1d') : '#475569';
      const x = RD.canv.getContext('2d'), w = 600, h = 120, tt = (ts - T0) / 1000, Lh = LEH[lehNo().id]; x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(94,234,212,.07)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, h / 2); x.lineTo(w, h / 2); x.stroke();
      RD.atim = Math.max(0, RD.atim - .035); RD.hareket = Math.max(0, (RD.hareket || 0) - .016); if (RD.n) { const c = RD.ctx, mv = Math.min(1, RD.hareket / .2); RD.n.ho.frequency.setTargetAtTime(Math.max(110, Math.min(2600, 160 + dist * 8)), c.currentTime, .03); RD.n.hg.gain.setTargetAtTime(d === 2 ? 0 : .045 * mv, c.currentTime, .03); if (d > 0 && ts - (RD.sonKonus || 0) > 2600) { RD.sonKonus = ts; kelimeSoyle(true); } } const tHz = 1000 / Lh.aralik, col = d === 0 ? DURUM[0][2] : d === 1 ? DURUM[1][2] : DURUM[2][2], amp = (d === 2 ? 30 : d === 1 ? 22 : 5) * (1 + RD.atim * .9), cyc = RD.f / 40;
      const sekil = (u, ph) => { const s = Math.sin(u * cyc * Math.PI * 2 + ph + tt * 6), g = Math.sin(tt * tHz * Math.PI * 2 + u * 2);
        return Lh.dalga === 'keskin' ? Math.tanh(3 * s) * .9 : Lh.dalga === 'gurultulu' ? s * .7 + (Math.sin(u * 220 + tt * 50) + Math.sin(u * 97 - tt * 31)) * .22 : Lh.dalga === 'kapili' ? s * (g > .1 ? 1 : .2) : s * (.85 + .15 * g); };
      const iz = (ph, a, al) => { x.strokeStyle = col; x.globalAlpha = al; x.lineWidth = d === 2 ? 1.6 : 1.1; x.beginPath(); for (let i = 0; i <= w; i += 3) { const u = i / w, nz = d === 0 ? (Math.sin(i * .9 + tt * 40) + Math.sin(i * .37 - tt * 23)) * .5 : 0, env = d === 1 ? .6 + .4 * Math.sin(tt * tHz * 2 * Math.PI + u * 3) : 1, y = h / 2 + (sekil(u, ph) * a * env + nz * a); i ? x.lineTo(i, y) : x.moveTo(i, y); } x.stroke(); };
      iz(0, amp, 1); if (d === 1) { iz(-.9, amp * .6, .35); iz(-1.8, amp * .35, .18); } x.globalAlpha = 1; };
    RD.raf = requestAnimationFrame(dongu2);
  }
  function kodKaydet() {
    const R = RK(), L = lehNo(); if (R.sinGel === L.no) return; R.sinGel = L.no; R.sinGun = gunNo(); RD.kaydedildi = true; const kod = kodMu(RD.f), lh = LEH[L.id];
    const H = (v3.hat = v3.hat || []); H.push({ k: 'sinyal', i: 0, kod, geliş: L.no, lehce: L.id, hz: RD.f, ad: [`Geliş #${L.no} • ${lh.ad[0]} • ${RD.f} Hz`, `Visit #${L.no} • ${lh.ad[1]} • ${RD.f} Hz`], not: [kod, kod], bolum: oyunDurumu.bolumNo || 1, gun: new Date().toISOString().slice(0, 10), gor: 0 });
    const sin = H.filter(q => q.k === 'sinyal'); if (sin.length > 40) v3.hat = H.filter(q => q !== sin[0]); v3Yaz();
    try { toastGoster(t('Sinyal kaydedildi', 'Signal saved') + ' • #' + L.no, 'emerald'); } catch (e) { hataKaydi(e, 'rk-kod'); }
  }
  function radyoDur() {
    cancelAnimationFrame(RD.raf); RD.raf = 0; RD.canv = null; const n = RD.n, c = RD.ctx, own = RD.own; RD.n = null; RD.ctx = null; RD.own = false; muzikSus(false);
    try { if (n) { n.out.gain.setTargetAtTime(.0001, c.currentTime, .05); setTimeout(() => { try { [n.ns, n.cr, n.ho, n.o1, n.o2].forEach(q => q.stop()); n.out.disconnect(); if (own) c.close(); } catch (e) { hataKaydi(e, 'rk-dur'); } }, 300); } } catch (e) { hataKaydi(e, 'rk-dur2'); }
  }
  window.__rkRadyo = { RD, hedefHz, kodKaydet, kodMu, LEH, lehNo, yeniGelis, kelimeSoyle };
  window.rkSec1 = s => { A.src = s; donusPanel(); }; window.rkSec2 = s => { A.hdf = s; donusPanel(); };
  window.rkDonustur = () => { const D = dolap(); if (!A || A.src === A.hdf || (D[A.src] || 0) < 3) return; D[A.src] -= 3; D[A.hdf] = (D[A.hdf] || 0) + 1; A.flas = 1; try { v3Yaz(); muzikMotoru.efektCal('saf'); toastGoster(`${elAd(A.src)} → ${elAd(A.hdf)}`, 'sky'); } catch (e) { hataKaydi(e, 'rk-donus'); } donusPanel(); };
  window.rkTaraBasla = () => { if (!A || RK().tarGun === gunNo()) return; G('rkMd').style.display = 'none'; A.modal = 0; A.tara = 3.2; try { muzikMotoru.efektCal('saf'); } catch (e) { hataKaydi(e, 'rk-ses'); } };
  function taraBitir() { return window.odulAl ? odulAl(taraVer, { bas: t('Yörüngede bulundu', 'Found in orbit') }) : taraVer(); }
  function taraVer() {
    const R = RK(), D = dolap(), n = Math.max(1, Math.round((2 + Math.floor((v3.zirve || 0) / 10)) * (window.dgVerim ? dgVerim() : 1))), sec = EL6.slice().sort(() => Math.random() - .5).slice(0, 3), alt = 8;
    sec.forEach(s => { D[s] = (D[s] || 0) + n; }); oyunDurumu.altin += alt; R.tarGun = gunNo(); R.n = (R.n || 0) + 1; try { v3Yaz(); hudYenile(); toastGoster(`${sec.map(elAd).join(', ')} • +${alt} ${t('altın', 'gold')}`, 'emerald'); } catch (e) { hataKaydi(e, 'rk-tara'); }
  }
  const panelYazi = () => t('İletişim Paneli', 'Comms Panel') + ((window.hkBekle && hkBekle()) || (window.hkGorev && hkGorev()) ? '<i class="rkNokta"></i>' : ''); // kırmızı nokta: okunmamış mesaj ya da yapılacak çağrı/cevap
  const panelNokta = () => { const b = G('rkPanelDg'); if (b) b.innerHTML = panelYazi(); };
  function alanKur() {
    const s = G('rkSahne'); s.querySelectorAll('.rkHs').forEach(b => b.remove());
    Object.entries(ST).forEach(([k, r]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'rkHs'; b.setAttribute('aria-label', t(r.ad[0], r.ad[1])); b.style.cssText = `left:${r.x / W * 100}%;top:${r.y / H * 100}%;width:${r.w / W * 100}%;height:${r.h / H * 100}%`; b.onclick = e => { e.stopPropagation(); git(k); }; s.appendChild(b); });
    G('rkCan').onclick = ev => { if (!A || A.tara > 0 || A.modal) return; const r = G('rkCan').getBoundingClientRect(), p = kisit((ev.clientX - r.left) / r.width * W, (ev.clientY - r.top) / r.height * H); yuru(p.x, p.y, null); };
    G('rkAl').innerHTML = `<button class="rkB" onclick="rkGit('tara')">${t('Yörüngeyi Tara', 'Scan Orbit')}</button><button class="rkB" onclick="rkGit('iletisim')">${t('Frekans Tarayıcı', 'Frequency Scanner')}</button><button class="rkB" id="rkPanelDg" onclick="rkGit('telsiz')">${panelYazi()}</button><button class="rkB cik" onclick="rkGit('cikis')">${t('Aşağı İn / Dışarı Çık', 'Descend / Exit')}</button>`;
  }
  window.rkGit = k => git(k); window.rkTelsiz = () => { if (A) { panel('telsiz'); panelNokta(); } };
  function icAc() {
    if (A) return; zamanSenk(); yeniGelis(); A = { av: { x: 92, y: 420, dir: 1, yur: 0 }, yol: null, son: 0, raf: 0, tara: 0, flas: 0 };
    G('rkIc').style.display = 'flex'; G('rkMd').style.display = 'none'; alanKur(); A.raf = requestAnimationFrame(dongu); try { window.analitik && analitik('roket_gir', {}); } catch (e) { hataKaydi(e, 'rk-an'); }
  }
  function zamanSenk() { try { window.__evIc.E(); } catch (e) { hataKaydi(e, 'rk-senk'); } }
  function kapat() { if (!A) return; if (A.tara > 0) return; radyoDur(); cancelAnimationFrame(A.raf); A = null; G('rkIc').style.display = 'none'; G('rkMd').style.display = 'none'; try { window.__kolIc.kapat(); } catch (e) { hataKaydi(e, 'rk-kapat'); } }
  icSurus(G('rkIc'), { A: () => A, kay: '#rkAl', pencere: '#rkMd', engel: () => !A || A.tara > 0 || !!A.modal });
  G('rkCik').onclick = () => git('cikis');
  window.rkIcKapat = kapat; window.rkIcAc = icAc;
  window.__rkTest = { durum: () => ({ acik: !!A, av: A && A.av, tar: RK(), dolap: dolap(), konum: konum() }), ST, tara: taraBitir };
})();
