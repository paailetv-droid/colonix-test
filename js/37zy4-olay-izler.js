/* ColoniX — Olayların kolonide bıraktığı izler (kullanıcı kararı): olay bitip koloniye dönünce iz GERÇEKTEN arazide durur.
   deprem: gözünün önünde yer yarılır, yarık kalıcıdır ve üstünden geçilmez • gece: yapılar 2 bölüm buz tutar (ev hariç), sonra çözülür
   kum: yapıların dibine kum yığılır • asit: yeşil gölcükler ve akıntı izi; ikisi 3 bölümde silinir. Hasarlı yapı yana yatar.
   Güç: olIz(id) 0..1 (js/37zy2). Çizim kancaları js/25: olZemin (yer), olKapla (yapı üstü), olYatik (eğim), olBos (dekor boşluğu). Test: tests/olay_iz.js */
(function () {
  'use strict';
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), yum = u => u * u * (3 - 2 * u), r01 = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const K = () => window.__kolIc, plots = () => K().GZ(K().S().cur).plots, iz = id => window.olIz ? olIz(id) : 0, isikli = (c, k, a) => `rgba(${c.map(v => Math.round(v * k)).join()},${a == null ? 1 : a})`;
  /* ---- yarık ---- */
  const YR = 172, N = 26, OMURGA = Array.from({ length: N + 1 }, (_, i) => { const u = i / N * 2 - 1, g = Math.pow(1 - u * u, .62); return { x: u * YR, y: ((r01(i) - .5) * 11 + 3 * Math.sin(i * 1.9)) * g + 5 * Math.sin(u * 3.1), a: (8.5 + 7 * r01(i + 40)) * g, b: (8 + 6 * r01(i + 80)) * g }; });
  window.olYarikYer = () => { const i = plots().findIndex(q => q && q.t === 'ev' && q.born), yb = K().yb(); return { x: (i >= 0 ? K().pos()[i].x : 380) + 98, y: cl(yb - 36, 324, 352) }; };
  const acma = () => window.olIzAcilma ? olIzAcilma() : 1;
  window.olBos = d => { if (!(iz('deprem') > 0)) return false; const c = olYarikYer(); return Math.hypot((d.x - c.x) / (YR + 14), (d.y - c.y) / 32) < 1; };
  function yarik(x, ts, isik) {
    const c = olYarikYer(), k = acma(), L = .38 + .62 * isik; if (k <= 0) return; x.save(); x.translate(c.x, c.y);
    const p = OMURGA.map(q => { const d = cl((k * 1.35 - Math.abs(q.x) / YR) / .35, 0, 1); return { x: q.x * Math.min(1, .25 + k * 1.1), y: q.y, a: q.a * d, b: q.b * d, d }; }), cev = m => { x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q.x, q.y - q.a * m)); for (let i = N; i >= 0; i--) x.lineTo(p[i].x, p[i].y + p[i].b * m); x.closePath(); };
    /* kılcal çatlaklar: yapılara doğru yürür, üstünden geçilir */
    x.lineCap = 'round'; x.lineJoin = 'round';
    for (let i = 0; i < 15; i++) { const q = p[2 + Math.floor(r01(i + 5) * (N - 4))], yon = i % 3 ? -1 : 1, boy = (yon < 0 ? 34 : 20) + 26 * r01(i + 9); let px = q.x, py = q.y + (yon < 0 ? -q.a : q.b); const eg = (r01(i + 21) - .5) * 1.7; for (let j = 0; j < 5; j++) { const nx = px + (eg + (r01(i * 7 + j) - .5) * 1.8) * boy / 5, ny = py + yon * boy / 9 * (.6 + r01(i * 5 + j)); x.strokeStyle = `rgba(22,8,5,${.72 * k * (1 - j / 6)})`; x.lineWidth = 2.1 * (1 - j / 5.5); x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke(); px = nx; py = ny; } }
    /* kabarmış toprak */ x.fillStyle = isikli([92, 44, 26], L, .55); cev(1.75); x.fill(); x.fillStyle = isikli([214, 138, 88], L, .30); x.save(); x.translate(0, 2.5); cev(1.36); x.fill(); x.restore();
    /* boşluk ve uzak duvar */ x.fillStyle = '#070202'; cev(1); x.fill(); x.save(); cev(1); x.clip();
    p.forEach((q, i) => { if (!i) return; const o = p[i - 1], h = (q.a + q.b) * .62, g = x.createLinearGradient(0, Math.min(o.y - o.a, q.y - q.a), 0, q.y - q.a + h + 2); g.addColorStop(0, isikli(i % 2 ? [176, 92, 56] : [138, 68, 42], L)); g.addColorStop(.45, isikli([74, 32, 22], L)); g.addColorStop(1, 'rgba(7,2,2,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(o.x - .3, o.y - o.a - 1); x.lineTo(q.x + .3, q.y - q.a - 1); x.lineTo(q.x + .3, q.y - q.a + h); x.lineTo(o.x - .3, o.y - o.a + h); x.fill(); });
    x.restore();
    /* ön kenar ışığı */ x.strokeStyle = isikli([244, 178, 122], L, .75); x.lineWidth = 1.5; x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q.x, q.y + q.b + .6)); x.stroke(); x.strokeStyle = 'rgba(20,6,4,.7)'; x.lineWidth = 1.2; x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q.x, q.y - q.a)); x.stroke();
    /* kopan taşlar */ for (let i = 0; i < 20; i++) { const q = p[1 + Math.floor(r01(i + 60) * (N - 2))]; if (q.d < .5) continue; const ust = i % 2, tx = q.x + (r01(i + 70) - .5) * 12, ty = ust ? q.y - q.a - 3 - 5 * r01(i + 71) : q.y + q.b + 3 + 6 * r01(i + 72), b = 1.6 + 3 * r01(i + 73); x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(tx + 1, ty + b * .5, b * 1.3, b * .5, 0, 0, 7); x.fill(); x.fillStyle = isikli([124, 66, 44], L); x.beginPath(); x.moveTo(tx - b, ty + b * .4); x.lineTo(tx - b * .5, ty - b * .8); x.lineTo(tx + b * .6, ty - b * .7); x.lineTo(tx + b, ty + b * .4); x.fill(); x.fillStyle = isikli([196, 122, 84], L, .8); x.beginPath(); x.moveTo(tx - b * .5, ty - b * .8); x.lineTo(tx + b * .6, ty - b * .7); x.lineTo(tx, ty - b * .1); x.fill(); }
    /* açılırken toz */ if (k < 1) for (let i = 0; i < 18; i++) { const q = p[Math.floor(r01(i + 90) * N)], f = (ts / 900 + r01(i)) % 1, b = 10 + 24 * f, g = x.createRadialGradient(q.x, q.y - 34 * f, 1, q.x, q.y - 34 * f, b); g.addColorStop(0, isikli([222, 156, 108], L, .42 * (1 - f))); g.addColorStop(1, isikli([222, 156, 108], L, 0)); x.fillStyle = g; x.beginPath(); x.arc(q.x, q.y - 34 * f, b, 0, 7); x.fill(); }
    x.restore();
  }
  /* ---- yer ---- */
  window.olZemin = function (x, ts, cam, isik) {
    const L = .4 + .6 * isik, yb = K().yb() + 110, gor = (wx, w) => wx + w > cam - 10 && wx - w < cam + 400; let g;
    if ((g = iz('kum')) > 0) for (let i = 0; i < 46; i++) { const wx = r01(i) * 2160 + 20, wy = 212 + r01(i + 50) * (yb - 220), w = 34 + 60 * r01(i + 99), h = w * .13; if (!gor(wx, w)) continue; x.fillStyle = isikli([232, 176, 112], L, .34 * g); x.beginPath(); x.ellipse(wx, wy, w, h, 0, 0, 7); x.fill(); x.strokeStyle = isikli([255, 214, 156], L, .42 * g); x.lineWidth = 1.1; for (let j = -1; j < 2; j++) { x.beginPath(); x.moveTo(wx - w * .6, wy + j * h * .45); x.quadraticCurveTo(wx, wy + j * h * .45 - 3, wx + w * .6, wy + j * h * .45); x.stroke(); } }
    if ((g = iz('gece')) > 0) {
      const o = x.createLinearGradient(0, 190, 0, yb); o.addColorStop(0, isikli([214, 234, 250], L, .62 * g)); o.addColorStop(1, isikli([176, 208, 236], L, .34 * g)); x.fillStyle = o; x.beginPath(); x.moveTo(cam, 194); x.quadraticCurveTo(cam + 195, 184, cam + 390, 196); x.lineTo(cam + 390, yb + 60); x.lineTo(cam, yb + 60); x.fill();
      for (let i = 0; i < 60; i++) { const wx = r01(i + 7) * 2160 + 20, wy = 204 + r01(i + 57) * (yb - 210), w = 26 + 58 * r01(i + 107); if (!gor(wx, w)) continue; x.fillStyle = isikli([244, 251, 255], L, .5 * g); x.beginPath(); x.ellipse(wx, wy, w, w * .12, 0, 0, 7); x.ellipse(wx + w * .4, wy + w * .06, w * .55, w * .09, 0, 0, 7); x.fill(); }
      for (let i = 0; i < 70; i++) { const wx = r01(i + 301) * 2160, wy = 208 + r01(i + 351) * (yb - 214); if (!gor(wx, 4)) continue; x.fillStyle = `rgba(255,255,255,${.9 * g * Math.max(0, Math.sin(ts / 420 + i * 2.1))})`; x.fillRect(wx, wy, 1.6, 1.6); }
    }
    if ((g = iz('asit')) > 0) for (let i = 0; i < 22; i++) {
      const wx = 60 + i * 96 + 50 * r01(i), wy = 292 + r01(i + 33) * (yb - 340), w = (17 + 22 * r01(i + 66)) * (.55 + .45 * g), h = w * .27; if (!gor(wx, w + 10) || (wx > 1160 && wx < 1650)) continue; x.fillStyle = 'rgba(28,18,8,.5)'; x.beginPath(); x.ellipse(wx, wy, w * 1.18, h * 1.3, 0, 0, 7); x.fill();
      const o = x.createLinearGradient(0, wy - h, 0, wy + h); o.addColorStop(0, isikli([92, 116, 22], L, .95)); o.addColorStop(1, isikli([188, 224, 58], L, .95)); x.fillStyle = o; x.beginPath(); x.ellipse(wx, wy, w, h, 0, 0, 7); x.fill(); x.strokeStyle = isikli([236, 255, 150], L, .7); x.lineWidth = 1; x.beginPath(); x.ellipse(wx, wy + .8, w * .86, h * .78, 0, .3, 2.2); x.stroke();
      for (let j = 0; j < 3; j++) { const f = (ts / 1500 + r01(i * 3 + j)) % 1, bx = wx + (r01(i * 5 + j) - .5) * w * 1.3, by = wy + (r01(i * 7 + j) - .5) * h; x.strokeStyle = `rgba(240,255,170,${.8 * (1 - f)})`; x.beginPath(); x.arc(bx, by, .8 + 2.6 * f, 0, 7); x.stroke(); const s = (ts / 2600 + r01(i * 9 + j)) % 1; x.fillStyle = `rgba(214,236,150,${.16 * g * (1 - s)})`; x.beginPath(); x.arc(bx + 5 * Math.sin(s * 5 + j), wy - 34 * s, 4 + 9 * s, 0, 7); x.fill(); }
    }
    if (iz('deprem') > 0) yarik(x, ts, isik);
  };
  /* ---- yapı üstü: yapının kendi siluetinden buz, toz ve akıntı ---- */
  const bel = {}, W = 176, H = 190, TX = W / 2, TY = H - 26, OL = 4;
  function siluet(anahtar, ciz, boya) { let c = bel[anahtar]; if (c) return c; if (Object.keys(bel).length > 24) Object.keys(bel).forEach(k => delete bel[k]); const yeni = () => { const q = document.createElement('canvas'); q.width = W * OL; q.height = H * OL; return q; }; c = yeni(); const x = c.getContext('2d'), s = yeni(), y = s.getContext('2d'); y.scale(OL, OL); ciz(y); boya(x, s, yeni); return bel[anahtar] = c; }
  const kenar = (x, s, yeni, dy, renk) => { const q = yeni(), y = q.getContext('2d'); y.drawImage(s, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = renk; y.fillRect(0, 0, q.width, q.height); y.globalCompositeOperation = 'destination-out'; y.drawImage(s, 0, dy * OL); x.drawImage(q, 0, 0); }; // siluetin üst (dy>0) kenarında ince şerit
  window.olKapla = function (x, tur, px, py, s, gece, pal) {
    const D = [['gece', iz('gece')], ['kum', iz('kum')], ['asit', iz('asit')]].filter(q => q[1] > 0); if (!D.length) return; const gen = { bahce: 18, panel: 62, sera: 60, kule: 38, ev: 56 }[tur] || 40;
    D.forEach(([id, g]) => {
      if (id === 'asit' && window.olKorumali && olKorumali(tur)) return;
      if (id === 'gece' || tur !== 'bahce') {
        const c = siluet([id, tur, /* 1 boyda çizilir, sahnede yapının boyuna büyütülür */ window.K3 && K3.al(tur + Math.min(5, __kolYapi.lv(tur))) ? 'k' + __kolYapi.lv(tur) : '', gece ? 1 : 0, g.toFixed(2)].join(), y => __kolYapi.ciz(y, tur, TX, TY, 1, gece, 0, pal, 1), (y, sl, yeni) => {
          y.drawImage(sl, 0, 0); y.globalCompositeOperation = 'source-in'; const a = y.createLinearGradient(0, 0, 0, H * OL);
          if (id === 'gece') { a.addColorStop(0, 'rgba(226,244,255,.80)'); a.addColorStop(.6, 'rgba(150,204,244,.56)'); a.addColorStop(1, 'rgba(222,242,255,.86)'); } else if (id === 'kum') { a.addColorStop(0, 'rgba(226,168,104,.18)'); a.addColorStop(.86, 'rgba(214,150,86,.62)'); a.addColorStop(1, 'rgba(214,150,86,.7)'); } else { a.addColorStop(0, 'rgba(120,140,30,.38)'); a.addColorStop(1, 'rgba(70,72,20,.32)'); }
          y.fillStyle = a; y.fillRect(0, 0, W * OL, H * OL); y.globalCompositeOperation = 'source-atop'; y.lineCap = 'round';
          if (id === 'gece') for (let i = 0; i < 90; i++) { const bx = r01(i) * W * OL, by = r01(i + 200) * H * OL, u = (8 + 26 * r01(i + 400)) * OL / 3, q = r01(i + 600) * 3.1; y.strokeStyle = `rgba(255,255,255,${.25 + .5 * r01(i + 800)})`; y.lineWidth = 1 + 1.4 * r01(i + 900); y.beginPath(); y.moveTo(bx, by); y.lineTo(bx + Math.cos(q) * u, by + Math.sin(q) * u); y.lineTo(bx + Math.cos(q + .7) * u * 1.5, by + Math.sin(q + .7) * u * 1.5); y.stroke(); }
          if (id === 'asit') for (let i = 0; i < 40; i++) { const bx = r01(i) * W * OL, by = (.1 + .7 * r01(i + 20)) * H * OL, u = (14 + 34 * r01(i + 40)) * OL; const q = y.createLinearGradient(0, by, 0, by + u); q.addColorStop(0, 'rgba(206,236,70,0)'); q.addColorStop(1, 'rgba(172,210,40,.85)'); y.strokeStyle = q; y.lineWidth = 2 + 4 * r01(i + 60); y.beginPath(); y.moveTo(bx, by); y.lineTo(bx + 2, by + u); y.stroke(); y.fillStyle = 'rgba(38,24,8,.7)'; y.beginPath(); y.ellipse(bx, by, 3 + 6 * r01(i + 80), 2 + 4 * r01(i + 81), 0, 0, 7); y.fill(); }
          y.globalCompositeOperation = 'source-over'; if (id === 'gece') kenar(y, sl, yeni, 4.2, 'rgba(255,255,255,.96)'); if (id === 'kum') kenar(y, sl, yeni, 2.6, 'rgba(240,190,126,.95)');
        });
        x.save(); x.globalAlpha *= id === 'gece' ? .45 + .55 * g : g; x.drawImage(c, px - TX * s, py - TY * s, W * s, H * s); x.restore();
      }
      x.save(); x.translate(px, py); x.scale(s, s);
      if (id === 'gece') { const n = tur === 'bahce' ? 3 : 9, ust = { ev: -66, panel: -10, sera: -8, kule: -72, bahce: -70 }[tur] || -40, gn = tur === 'kule' ? 26 : tur === 'bahce' ? 5 : gen * .9; for (let i = 0; i < n; i++) { const kx = -gn + i / Math.max(1, n - 1) * gn * 2, b = (6 + 11 * r01(i + 3)) * (.4 + .6 * g), q = x.createLinearGradient(0, ust, 0, ust + b); q.addColorStop(0, 'rgba(240,250,255,.95)'); q.addColorStop(1, 'rgba(160,214,250,.6)'); x.fillStyle = q; x.beginPath(); x.moveTo(kx - 2, ust); x.lineTo(kx + 2, ust); x.lineTo(kx, ust + b); x.fill(); } }
      if (id !== 'asit') { const kr = id === 'gece' ? [[248, 253, 255], [178, 210, 236]] : [[238, 186, 122], [150, 88, 50]], L = gece ? .55 : 1, b = (id === 'gece' ? 11 : 21) * g; x.fillStyle = 'rgba(0,0,0,.16)'; x.beginPath(); x.ellipse(0, 5, gen + 20, 7, 0, 0, 7); x.fill(); const q = x.createLinearGradient(0, -b, 0, 7); q.addColorStop(0, isikli(kr[0], L)); q.addColorStop(1, isikli(kr[1], L)); x.fillStyle = q; x.beginPath(); x.moveTo(-gen - 24, 5); x.quadraticCurveTo(-gen - 4, -b * .5, -gen * .6, -b); x.quadraticCurveTo(-gen * .2, -b * .55, gen * .1, -b * .28); x.quadraticCurveTo(gen * .6, -b * .5, gen * .85, -b * .42); x.quadraticCurveTo(gen + 6, -b * .1, gen + 18, 5); x.quadraticCurveTo(0, 10, -gen - 24, 5); x.fill(); x.strokeStyle = isikli(id === 'gece' ? [255, 255, 255] : [255, 220, 166], L, .7); x.lineWidth = 1; x.beginPath(); x.moveTo(-gen - 14, 1); x.quadraticCurveTo(-gen, -b * .5, -gen * .6, -b + .6); x.quadraticCurveTo(-gen * .2, -b * .55, gen * .1, -b * .28); x.stroke(); }
      x.restore();
    });
  };
  /* olayda hasar gören yapı yana yatar; onarılınca doğrulur */
  window.olYatik = (tur, hasar) => { const v = { ev: -.045, bahce: .16, kule: .085, panel: -.07, sera: .05 }[tur] || .05; return hasar === 2 ? v * acma() : 0; };
})();
