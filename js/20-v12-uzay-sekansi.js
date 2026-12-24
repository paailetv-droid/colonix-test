/* ColoniX — v12: uzay yolculuğu sekansı
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* =====================================================================
   v12 — GERÇEKÇİ UZAY SEKANSI: Dünya'dan kalkış → yörünge → yıldızlararası yolculuk
   Tüm görüntüler kodla üretilir (prosedürel doku + gerçek astronomi renk paleti).
   ===================================================================== */
(function () {
  const TAM = 27;                                   // toplam süre (sn)
  const ss = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp01 = x => Math.max(0, Math.min(1, x));
  const trap = (t, a, b, c, d) => ss((t - a) / (b - a)) * (1 - ss((t - c) / (d - c)));

  /* ---------- Gürültü ---------- */
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const H = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const vn = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return lerp(lerp(H(xi, yi, s), H(xi + 1, yi, s), u), lerp(H(xi, yi + 1, s), H(xi + 1, yi + 1, s), u), v); };
  const fbm = (x, y, s, o) => { let a = .5, f = 1, r = 0; for (let i = 0; i < (o || 5); i++) { r += a * vn(x * f, y * f, s + i * 13); f *= 2.03; a *= .5; } return r; };
  const mix = (A, B, t) => [lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)];
  const pal = (stops, t) => { t = clamp01(t); for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) { const a = stops[i - 1], b = stops[i]; return mix(a[1], b[1], (t - a[0]) / (b[0] - a[0])); } return stops[stops.length - 1][1]; };
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  /* ---------- Dokular (bir kez üretilir) ---------- */
  const PAL = {
    // Hubble paleti: SII kırmızı / H-alfa yeşil-altın / OIII turkuaz (Karina benzeri)
    karina: [[0, hex('#06141c')], [.25, hex('#0d4a55')], [.5, hex('#2fa6a0')], [.72, hex('#d9a24f')], [1, hex('#fff0cf')]],
    // H-alfa emisyon: derin kırmızı → pembe (Orion/Lagün benzeri)
    halfa: [[0, hex('#14040c')], [.3, hex('#6b1230')], [.55, hex('#c2455b')], [.8, hex('#f0a08a')], [1, hex('#ffe9de')]],
    // Yansıma bulutsusu: mavi (Ülker benzeri)
    mavi: [[0, hex('#050a1c')], [.35, hex('#1b3a86')], [.65, hex('#5b8fe0')], [1, hex('#d6e6ff')]]
  };
  function nebulaTex(seedN, palette, w, h, kontrast) {
    const c = mk(w, h), x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data, P = PAL[palette];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const u = i / w * 3.2, v = j / h * 4.2;
      const qx = fbm(u, v, seedN, 4), qy = fbm(u + 5.2, v + 1.3, seedN + 3, 4);
      const rx = fbm(u + 3 * qx + 1.7, v + 3 * qy + 9.2, seedN + 7, 5);
      const dens = fbm(u + 2.6 * rx, v + 2.6 * qy, seedN + 11, 5);
      const dx = (i / w - .5) * 2, dy = (j / h - .5) * 2, vig = clamp01(1 - Math.pow(Math.hypot(dx * .9, dy * .75), 2.2));
      const dust = fbm(u * 1.8 + 20, v * 1.8, seedN + 19, 4);
      let a = ss((dens - .32) * (kontrast || 3.2)) * vig; a *= 1 - .65 * ss((dust - .5) * 4);
      const col = pal(P, dens * 1.15 + (rx - .5) * .5), k = (j * w + i) * 4;
      d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2]; d[k + 3] = Math.max(0, Math.min(255, a * 255));
    }
    x.putImageData(im, 0, 0);
    // bulutsunun içine sönük yıldızlar
    for (let i = 0; i < w * h / 160; i++) { const px = rnd() * w, py = rnd() * h; x.fillStyle = `rgba(255,255,255,${.25 + rnd() * .6})`; x.fillRect(px, py, 1, 1); }
    return c;
  }
  function galaxyTex(S) {
    const c = mk(S, S), x = c.getContext('2d'); x.globalCompositeOperation = 'lighter';
    const cx = S / 2, g = x.createRadialGradient(cx, cx, 0, cx, cx, S * .2);
    g.addColorStop(0, 'rgba(255,240,205,.95)'); g.addColorStop(.25, 'rgba(255,214,150,.55)'); g.addColorStop(1, 'rgba(255,190,120,0)'); x.fillStyle = g; x.fillRect(0, 0, S, S);
    const g2 = x.createRadialGradient(cx, cx, 0, cx, cx, S * .46); g2.addColorStop(0, 'rgba(150,175,255,.22)'); g2.addColorStop(.6, 'rgba(110,140,230,.10)'); g2.addColorStop(1, 'rgba(90,120,220,0)'); x.fillStyle = g2; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 16000; i++) {
      const arm = i % 2, rr = Math.pow(rnd(), 1.05) * S * .46, th = Math.log(1 + rr / 9) * 4.3 + arm * Math.PI + (rnd() - .5) * (.25 + rr / S * .9);
      const px = cx + Math.cos(th) * rr, py = cx + Math.sin(th) * rr, t = rr / (S * .46);
      const col = t < .25 ? [255, 225, 170] : t < .6 ? [190, 205, 255] : [150, 180, 255];
      const hii = rnd() < .035 && t > .3; x.fillStyle = hii ? 'rgba(255,130,170,.7)' : `rgba(${col[0]},${col[1]},${col[2]},${.25 + rnd() * .45})`; x.fillRect(px, py, hii ? 2 : 1, hii ? 2 : 1);
    }
    // toz şeritleri
    x.globalCompositeOperation = 'source-over'; x.strokeStyle = 'rgba(8,6,12,.55)'; x.lineWidth = S * .018;
    for (let arm = 0; arm < 2; arm++) { x.beginPath(); for (let r = 8; r < S * .44; r += 2) { const th = Math.log(1 + r / 9) * 4.3 + arm * Math.PI + .12; const px = cx + Math.cos(th) * r, py = cx + Math.sin(th) * r; r === 8 ? x.moveTo(px, py) : x.lineTo(px, py); } x.stroke(); }
    return c;
  }
  // küre: kayalık / buzul / Dünya
  function planetTex(S, tip, seedN) {
    const c = mk(S, S), x = c.getContext('2d'), im = x.createImageData(S, S), d = im.data, L = [-.62, -.28, .73], ln = Math.hypot(...L); L[0] /= ln; L[1] /= ln; L[2] /= ln;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const nx = (i + .5) / S * 2 - 1, ny = (j + .5) / S * 2 - 1, r2 = nx * nx + ny * ny, k = (j * S + i) * 4; if (r2 > 1) continue;
      const nz = Math.sqrt(1 - r2), lon = Math.atan2(nx, nz), lat = Math.asin(ny), u = lon * 1.6 + 8, v = lat * 2.2 + 8;
      let col, spec = 0, cloud = 0;
      if (tip === 'dunya') {
        const h = fbm(u, v, seedN, 6), kara = ss((h - .5) * 9);
        const okyanus = mix(hex('#06234d'), hex('#1b5aa8'), clamp01(nz * .9 + fbm(u * 3, v * 3, 4, 3) * .2));
        const buzul = Math.abs(lat) > 1.12 ? ss((Math.abs(lat) - 1.12) * 9) : 0;
        const toprak = mix(hex('#3d5a2b'), hex('#a98e5b'), clamp01(fbm(u * 4, v * 4, 9, 4) * 1.2 + Math.abs(lat) * .0));
        col = mix(okyanus, toprak, kara); col = mix(col, [240, 245, 250], buzul); cloud = ss((fbm(u * 1.6 + 4, v * 2.4, seedN + 5, 5) - .5) * 4.2) * .55; spec = (1 - kara) * .35;
      } else if (tip === 'buz') {
        const h = fbm(u * 1.4, v * 1.4, seedN, 6), cr = ss((fbm(u * 5, v * 5, seedN + 3, 3) - .62) * 8);
        col = mix(hex('#8fa3b5'), hex('#eef4f8'), clamp01(h * 1.4)); col = mix(col, hex('#55697c'), cr * .6);
      } else { // kayalık / çöl
        const h = fbm(u * 1.2, v * 1.2, seedN, 6), cr = ss((fbm(u * 6, v * 6, seedN + 3, 3) - .64) * 9);
        col = mix(hex('#4b2418'), hex('#c98a56'), clamp01(h * 1.5)); col = mix(col, hex('#2e1710'), cr * .55);
      }
      const dif = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]), shade = Math.pow(dif, .8) * 1.02 + .02;
      let R = col[0] * shade, G = col[1] * shade, B = col[2] * shade;
      if (cloud) { const cs = shade * 1.05; R = lerp(R, 255 * cs, cloud); G = lerp(G, 255 * cs, cloud); B = lerp(B, 255 * cs, cloud); }
      if (spec) { const hv = [L[0], L[1], L[2] + 1], hl = Math.hypot(...hv), sp = Math.pow(Math.max(0, (nx * hv[0] + ny * hv[1] + nz * hv[2]) / hl), 60) * spec; R += 255 * sp; G += 255 * sp; B += 255 * sp; }
      // atmosfer kenar parıltısı
      const rim = Math.pow(1 - nz, 3.2) * (tip === 'dunya' ? 1 : tip === 'buz' ? .25 : .35), lit = clamp01(dif * 1.6 + .08), ac = tip === 'dunya' ? [110, 170, 255] : tip === 'buz' ? [190, 220, 255] : [235, 150, 110];
      R += ac[0] * rim * lit; G += ac[1] * rim * lit; B += ac[2] * rim * lit;
      d[k] = Math.min(255, R); d[k + 1] = Math.min(255, G); d[k + 2] = Math.min(255, B); d[k + 3] = 255;
    }
    x.putImageData(im, 0, 0); return c;
  }

  const ST = { hazir: false, tex: {}, yildiz: [], kaya: [], son: -1, dt: 0, w: 0, h: 0, dpr: 1, duman: [], asama: false };
  function hazirla() {
    if (ST.hazir) return; ST.hazir = true; seed = 11;
    ST.tex.n1 = nebulaTex(3, 'karina', 200, 280, 3.4); ST.tex.n2 = nebulaTex(17, 'halfa', 200, 280, 3.0); ST.tex.n3 = nebulaTex(41, 'mavi', 180, 260, 3.0);
    ST.tex.gal = galaxyTex(300); ST.tex.dunya = planetTex(300, 'dunya', 5); ST.tex.gez = planetTex(240, 'kaya', 23); ST.tex.buz = planetTex(220, 'buz', 31);
    for (let i = 0; i < 260; i++) { const T = rnd(); ST.yildiz.push({ x: rnd() * 2 - 1, y: rnd() * 2 - 1, z: rnd() * .98 + .02, b: Math.pow(rnd(), 2.4), r: T < .15 ? [170, 195, 255] : T < .6 ? [255, 250, 240] : T < .85 ? [255, 228, 190] : [255, 190, 150] }); }
    for (let i = 0; i < 16; i++) { const n = 9, pts = []; for (let k = 0; k < n; k++) pts.push(.7 + rnd() * .5); ST.kaya.push({ a: rnd() * 6.28, d: .25 + rnd() * .9, s: .02 + rnd() * .05, rot: rnd() * 6.28, vr: (rnd() - .5) * .8, pts, ph: rnd() }); }
  }

  /* ---------- Gerçekçi kalkış verisi (süre 1:60 sıkıştırılmış) ---------- */
  const TAB = [[0, 0, 0], [10, .3, .1], [30, 3.5, .3], [60, 12, .5], [120, 45, 1.7], [150, 70, 2.4], [240, 115, 3.9], [360, 170, 5.8], [480, 210, 7.7]];
  function veri(t) { const m = Math.min(480, t * 60); for (let i = 1; i < TAB.length; i++) if (m <= TAB[i][0]) { const a = TAB[i - 1], b = TAB[i], u = (m - a[0]) / (b[0] - a[0]); return { m, h: lerp(a[1], b[1], u), v: lerp(a[2], b[2], u) }; } return { m: 480, h: 210, v: 7.7 }; }
  const fmt = n => n.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  /* ---------- Parçalar ---------- */
  function yildizlar(g, W, Hh, hiz, alfa, dt, merkez) {
    if (alfa <= 0.01) return; const cx = W * .5, cy = merkez ? Hh * .46 : Hh * .5, sc = Hh * .62;
    g.lineCap = 'round';
    for (const s of ST.yildiz) {
      const zOnce = s.z; s.z -= hiz * dt; if (s.z <= .02) { s.z += .98; s.x = rnd() * 2 - 1; s.y = rnd() * 2 - 1; }
      const px = cx + s.x / s.z * sc * .5, py = cy + s.y / s.z * sc * .5; if (px < -20 || px > W + 20 || py < -20 || py > Hh + 20) continue;
      const a = alfa * Math.min(1, (1 - s.z) * 2.2) * (.35 + s.b * .65), r = Math.max(.5, (1 - s.z) * 1.9 * (.6 + s.b));
      const col = `rgba(${s.r[0]},${s.r[1]},${s.r[2]},${a})`;
      if (hiz > .2) { const px0 = cx + s.x / zOnce * sc * .5, py0 = cy + s.y / zOnce * sc * .5, ex = hiz > 1.2 ? 4.5 : 1; g.strokeStyle = col; g.lineWidth = r; g.beginPath(); g.moveTo(px0 + (px0 - px) * ex, py0 + (py0 - py) * ex); g.lineTo(px, py); g.stroke(); }
      else { g.fillStyle = col; g.beginPath(); g.arc(px, py, r, 0, 6.283); g.fill(); }
      if (s.b > .8 && s.z < .5 && hiz < .6) { g.strokeStyle = `rgba(255,255,255,${a * .5})`; g.lineWidth = .7; const L = 6 + (1 - s.z) * 14; g.beginPath(); g.moveTo(px - L, py); g.lineTo(px + L, py); g.moveTo(px, py - L); g.lineTo(px, py + L); g.stroke(); }
    }
  }
  function katman(g, tex, cx, cy, olcek, alfa, rot, ypf) {
    if (alfa <= .005) return; g.save(); g.globalAlpha = alfa; g.translate(cx, cy); if (rot) g.rotate(rot); if (ypf) g.scale(1, ypf);
    const w = tex.width * olcek, h = tex.height * olcek; g.drawImage(tex, -w / 2, -h / 2, w, h); g.restore();
  }
  function roket(g, x, y, olcek, alev, asama, t) {
    g.save(); g.translate(x, y + Math.sin(t * 60) * (alev > .5 ? .8 : 0)); g.scale(olcek, olcek);
    const gov = (c1, c2, x0, x1) => { const q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, c1); q.addColorStop(.5, c2); q.addColorStop(1, c1); return q; };
    // alev
    if (alev > 0) {
      const L = 70 * alev * (.85 + Math.random() * .3), W2 = 9 * (alev > .6 ? 1 : .7), by = asama ? 62 : 118;
      let q = g.createLinearGradient(0, by, 0, by + L); q.addColorStop(0, 'rgba(255,250,235,.95)'); q.addColorStop(.25, 'rgba(255,190,90,.85)'); q.addColorStop(1, 'rgba(255,90,20,0)');
      g.fillStyle = q; g.beginPath(); g.moveTo(-W2, by); g.quadraticCurveTo(0, by + L * 1.15, W2, by); g.closePath(); g.fill();
      q = g.createLinearGradient(0, by, 0, by + L * .5); q.addColorStop(0, 'rgba(180,215,255,.9)'); q.addColorStop(1, 'rgba(120,170,255,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(-W2 * .45, by); g.quadraticCurveTo(0, by + L * .6, W2 * .45, by); g.closePath(); g.fill();
    }
    // üst kademe + burun
    g.fillStyle = gov('#aeb3bd', '#f4f6fa', -10, 10); g.beginPath(); g.moveTo(-10, 62); g.lineTo(-10, -10); g.quadraticCurveTo(-9, -48, 0, -72); g.quadraticCurveTo(9, -48, 10, -10); g.lineTo(10, 62); g.closePath(); g.fill();
    g.fillStyle = '#1b1f2a'; g.fillRect(-10, 8, 20, 4); g.fillRect(-10, 40, 20, 3);
    g.fillStyle = '#e04a3a'; g.fillRect(-10, 12, 20, 2);
    if (!asama) { // birinci kademe
      g.fillStyle = gov('#b6bbc5', '#ffffff', -12, 12); g.fillRect(-12, 62, 24, 56); g.fillStyle = '#1b1f2a'; g.fillRect(-12, 62, 24, 3); g.fillRect(-12, 96, 24, 3);
      g.fillStyle = '#c9ced8'; g.beginPath(); g.moveTo(-12, 104); g.lineTo(-24, 126); g.lineTo(-12, 118); g.closePath(); g.fill(); g.beginPath(); g.moveTo(12, 104); g.lineTo(24, 126); g.lineTo(12, 118); g.closePath(); g.fill();
      g.fillStyle = '#31363f'; g.fillRect(-9, 118, 18, 5);
    } else { g.fillStyle = '#31363f'; g.fillRect(-7, 62, 14, 4); }
    g.restore();
  }
  function kayaCiz(g, k, px, py, r, a) {
    g.save(); g.translate(px, py); g.rotate(k.rot); g.beginPath();
    k.pts.forEach((p, i) => { const ang = i / k.pts.length * 6.283; const X = Math.cos(ang) * r * p, Y = Math.sin(ang) * r * p * .8; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath();
    const q = g.createLinearGradient(-r, -r, r, r); q.addColorStop(0, `rgba(70,95,105,${a})`); q.addColorStop(.45, `rgba(14,18,24,${a})`); q.addColorStop(1, `rgba(5,7,10,${a})`); g.fillStyle = q; g.fill();
    g.strokeStyle = `rgba(120,190,200,${a * .5})`; g.lineWidth = Math.max(.6, r * .06); g.stroke(); g.restore();
  }
  function hud(g, W, t, v, mod) {
    g.save(); g.textBaseline = 'top'; const x = 16, y = 62;
    g.fillStyle = 'rgba(13,18,32,.55)'; g.beginPath(); g.roundRect(x - 8, y - 8, 176, 76, 10); g.fill();
    const sat = (lab, val, yy) => { g.fillStyle = 'rgba(164,173,198,.9)'; g.font = '500 11px Figtree, sans-serif'; g.fillText(lab, x, yy); g.fillStyle = '#EFE9DA'; g.font = '700 14px Figtree, sans-serif'; g.textAlign = 'right'; g.fillText(val, x + 160, yy - 2); g.textAlign = 'left'; };
    const m = mod.m, mm = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.floor(m % 60)).padStart(2, '0');
    sat('Görev süresi', 'T+ ' + mm, y); sat('İrtifa', fmt(mod.h) + ' km', y + 22); sat('Hız', fmt(mod.v) + ' km/sn', y + 44); g.restore();
  }

  /* ---------- Ana çizim ---------- */
  const YAZI = [[0, 'Dünya\'dan kalkış'], [3.6, 'Birinci kademe ayrılıyor'], [6, 'Yörüngeye giriyoruz'], [8.6, 'Alçak Dünya yörüngesi · 210 km'], [11, 'Yıldızlararası yolculuk'], [14.5, 'Emisyon bulutsusu'], [18, 'Sarmal galaksi'], [21, 'Her bölüm bir gezegene yaşam getirir'], [22.6, 'Topladığın elementlerle koloni kurarsın'], [24.3, 'Hazır mısın?']];
  /* Tanıtım 4 kısım: kısım sonunda bekler, dokununca sonraki kısma geçer (kısım bitmeden dokunmak da geçirir). */
  const KISIM = [0, 5.9, 9.3, 17.4, 25.7];
  let yaziNo = -1, kisim = 0;
  const kisimCiz = bekle => { const e = document.getElementById('introKisim'); if (!e) return; const an = kisim + (bekle ? 'b' : ''); if (e.dataset.an === an) return; e.dataset.an = an; e.innerHTML = `<div style="display:flex;gap:6px;justify-content:center">${KISIM.slice(1).map((_, i) => `<i style="width:${i === kisim ? 26 : 10}px;height:6px;border-radius:4px;background:${i <= kisim ? '#fcd34d' : 'rgba(255,255,255,.3)'}"></i>`).join('')}</div><div class="introDokun" style="opacity:${bekle ? 1 : .7}">${window.dilCevir ? dilCevir('Devam için dokun') : 'Devam için dokun'}</div>`; };
  window.introIleri = function () { if (!IN.on) return; if (kisim >= KISIM.length - 2) return introBitir(); kisim++; IN.t = KISIM[kisim]; ST.son = IN.t; kisimCiz(false); };
  introCiz = function (t) {
    hazirla();
    const cv = document.getElementById('introKanvas'), dpr = Math.min(2, window.devicePixelRatio || 1), cw = cv.clientWidth, ch = cv.clientHeight;
    if (cv.width !== Math.round(cw * dpr) || cv.height !== Math.round(ch * dpr)) { cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); const W = cw, Hh = ch;
    const dt = ST.son < 0 ? 0.016 : Math.min(.05, t - ST.son); ST.son = t;
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#02030a'; g.fillRect(0, 0, W, Hh);
    const veriT = veri(Math.min(t, 8)), irt = t < 8 ? veriT.h : 210;

    /* --- Gökyüzü: yükseldikçe maviden siyaha --- */
    const gok = 1 - ss(irt / 85);
    if (t < 11) {
      const q = g.createLinearGradient(0, 0, 0, Hh); const top = mix([2, 3, 10], [28, 84, 170], gok), bot = mix([2, 3, 10], [150, 200, 245], gok);
      q.addColorStop(0, `rgb(${top.map(Math.round)})`); q.addColorStop(1, `rgb(${bot.map(Math.round)})`); g.fillStyle = q; g.fillRect(0, 0, W, Hh);
    }
    /* --- Yıldızlar --- */
    const star = t < 8.5 ? ss((irt - 35) / 60) : 1; let hiz = 0;
    if (t >= 8.5) hiz = lerp(.05, 1.9, ss((t - 8.5) / 1.5)); if (t > 10.2) hiz = lerp(1.9, .42, ss((t - 10.2) / 1.6)); if (t > 22) hiz = lerp(.42, .25, ss((t - 22) / 2));
    yildizlar(g, W, Hh, hiz, star, dt, t < 8.5);

    /* --- Dünya --- */
    if (t < 11.5) {
      const yer = t < 3.2;
      let R, top, cxE = W / 2;
      if (yer) { top = Hh * (.80 + .16 * ss(t / 3.2)); R = 0; }
      else { const u = ss((t - 3.2) / 5); R = lerp(3600, 760, u); top = Hh * lerp(.96, .70, u); if (t > 8.8) { const w = ss((t - 8.8) / 2.7); R *= 1 - w * .93; top += Hh * .55 * w; } }
      if (yer) {
        const q = g.createLinearGradient(0, top, 0, Hh); q.addColorStop(0, '#3b4a33'); q.addColorStop(1, '#171d15'); g.fillStyle = q; g.fillRect(0, top, W, Hh - top);
        g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, top, W, 1.5);
        // sehpa kulesi
        g.fillStyle = '#2a2f38'; g.fillRect(W * .5 + 26, top - 150 + ss(t / 1.5) * 0, 8, 150); for (let i = 0; i < 7; i++) g.fillRect(W * .5 + 14, top - 142 + i * 20, 20, 2);
      } else {
        const cyE = top + R, tx = ST.tex.dunya; g.save(); g.beginPath(); g.arc(cxE, cyE, R, 0, 6.283); g.clip(); g.drawImage(tx, cxE - R, cyE - R, R * 2, R * 2); g.restore();
        // atmosfer çizgisi
        const aq = g.createRadialGradient(cxE, cyE, R * .985, cxE, cyE, R * 1.045); aq.addColorStop(0, 'rgba(130,185,255,.85)'); aq.addColorStop(.3, 'rgba(70,130,235,.38)'); aq.addColorStop(1, 'rgba(40,90,200,0)');
        g.globalCompositeOperation = 'lighter'; g.fillStyle = aq; g.beginPath(); g.arc(cxE, cyE, R * 1.05, 0, 6.283); g.fill(); g.globalCompositeOperation = 'source-over';
      }
    }

    /* --- Roket (kalkış) --- */
    if (t < 9.2) {
      const ry = lerp(Hh * .60, Hh * .44, ss(t / 2.6)), sal = (t < 8 ? 1 : 0), yanma = t < 7.6 ? 1 : t < 8.3 ? lerp(1, 0, ss((t - 7.6) / .7)) : 0;
      const tit = t < 4 ? Math.max(0, 1 - t / 6) * 1.8 : .35; let rx = W / 2 + (Math.random() - .5) * tit, y2 = ry + (Math.random() - .5) * tit;
      // egzoz izi
      if (t < 8 && yanma > 0) for (let i = 0; i < 3; i++) ST.duman.push({ x: rx + (Math.random() - .5) * 8, y: y2 + (t < 3.6 ? 126 : 70), v: 40 + Math.random() * 30, r: 6 + Math.random() * 6, a: .5 * Math.max(.05, 1 - irt / 80), vx: (Math.random() - .5) * 20 });
      ST.duman = ST.duman.filter(p => p.a > .01); const kayma = (t < 3.2 ? 130 : 60) * dt;
      ST.duman.forEach(p => { p.y += (p.v + kayma * 4) * dt; p.x += p.vx * dt; p.r += 14 * dt; p.a *= Math.pow(.18, dt); g.fillStyle = `rgba(235,235,240,${p.a})`; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.283); g.fill(); });
      const ayr = t > 3.6;
      if (ayr && !ST.asama) { ST.asama = { y: 0, vy: 40, ay: 0, rot: 0 }; }
      if (ayr && ST.asama) { const a = ST.asama; a.vy += 60 * dt; a.y += a.vy * dt; a.rot += .35 * dt; g.save(); g.translate(rx + a.rot * 26, y2 + 54 + a.y); g.rotate(a.rot); g.globalAlpha = Math.max(0, 1 - a.y / 280); g.fillStyle = '#c9ced8'; g.fillRect(-12, 0, 24, 56); g.fillStyle = '#1b1f2a'; g.fillRect(-12, 0, 24, 3); g.restore(); }
      roket(g, rx, y2, .78, yanma * (ayr ? .55 : 1), ayr, t);
      // ayrılma flaşı
      if (t > 3.55 && t < 3.9) { g.fillStyle = `rgba(255,255,255,${.5 * (1 - (t - 3.55) / .35)})`; g.beginPath(); g.arc(rx, y2 + 62, 30, 0, 6.283); g.fill(); }
      if (t < 8.9) hud(g, W, t, veriT, veriT);
    }
    if (t < .8) { g.fillStyle = `rgba(2,3,10,${1 - t / .8})`; g.fillRect(0, 0, W, Hh); }

    /* --- Yolculuk: bulutsular, kayalar, galaksi, gezegenler --- */
    g.globalCompositeOperation = 'lighter';
    const J = t - 10.2;
    if (J > -1) {
      // mavi-turkuaz bulutsu (Karina) 10.8-16
      let p = clamp01((t - 10.8) / 5.4), a = trap(t, 10.8, 12.2, 14.6, 16.2);
      katman(g, ST.tex.n1, W * (.5 + .1 * (p - .5)), Hh * .48, lerp(2.4, 6.2, Math.pow(p, 1.4)), a * .95, 0, 0);
      katman(g, ST.tex.n3, W * .55, Hh * .6, lerp(1.6, 4.2, Math.pow(p, 1.2)), a * .5, .3, 0);
      // kırmızı H-alfa 14.2-19.6
      p = clamp01((t - 14.2) / 5.6); a = trap(t, 14.2, 15.8, 18.0, 19.8);
      katman(g, ST.tex.n2, W * (.45 + .12 * p), Hh * .5, lerp(2.2, 6.6, Math.pow(p, 1.35)), a * .92, -.15 + p * .1, 0);
      katman(g, ST.tex.n1, W * .3, Hh * .35, lerp(1.4, 3.8, p), a * .25, 1.2, 0);
    }
    // sarmal galaksi 17.6-23
    { const p = clamp01((t - 17.6) / 5.6), a = trap(t, 17.6, 19.2, 21.4, 23.2); katman(g, ST.tex.gal, W * lerp(.62, .5, p), Hh * lerp(.4, .46, p), lerp(.45, 2.5, Math.pow(p, 1.5)), a, p * .5 - .6, .58); }
    g.globalCompositeOperation = 'source-over';
    // asteroit alanı (ilk bulutsuda)
    if (t > 11 && t < 16.5) { ST.kaya.forEach(k => { const ph = ((t - 11.2) / 4.5 + k.ph) % 1, sc = ph * ph * 2.8; const px = W / 2 + Math.cos(k.a) * k.d * W * .85 * sc * 1.2, py = Hh * .48 + Math.sin(k.a) * k.d * Hh * .6 * sc * 1.2; k.rot += k.vr * dt; const al = Math.min(1, ph * 6) * Math.min(1, (16.4 - t) / .7); if (al > .02 && px > -80 && px < W + 80 && py > -80 && py < Hh + 80) kayaCiz(g, k, px, py, W * k.s * (.3 + sc * 1.7), al); }); }
    // gezegenler (kayalık: 20.6-24.6 sağdan, buzul: 23-27)
    { let p = clamp01((t - 20.2) / 4.8), a = trap(t, 20.2, 21.2, 24, 25.2); if (a > .01) { const r = lerp(30, W * .62, Math.pow(p, 1.6)); g.globalAlpha = a; g.drawImage(ST.tex.gez, W * lerp(.72, .56, p) - r, Hh * lerp(.40, .46, p) - r, r * 2, r * 2); g.globalAlpha = 1; }
      p = clamp01((t - 22.4) / 4.6); a = trap(t, 22.4, 23.6, 26, 27); if (a > .01) { const r = lerp(14, W * .22, Math.pow(p, 1.3)); g.globalAlpha = a; g.drawImage(ST.tex.buz, W * lerp(.2, .24, p) - r, Hh * lerp(.7, .74, p) - r, r * 2, r * 2); g.globalAlpha = 1; } }
    // sıçrama (warp) parlaması
    if (t > 9.4 && t < 11.2) { const f = t < 10 ? ss((t - 9.4) / .6) : 1 - ss((t - 10) / 1.2); g.fillStyle = `rgba(220,235,255,${f * .55})`; g.fillRect(0, 0, W, Hh); }
    // yumuşak vinyet
    const vq = g.createRadialGradient(W / 2, Hh / 2, Math.min(W, Hh) * .35, W / 2, Hh / 2, Math.hypot(W, Hh) * .6); vq.addColorStop(0, 'rgba(0,0,0,0)'); vq.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = vq; g.fillRect(0, 0, W, Hh);
    if (t > TAM - 1.2) { g.fillStyle = `rgba(2,3,10,${(t - (TAM - 1.2)) / 1.2})`; g.fillRect(0, 0, W, Hh); }

    /* --- Alt yazı --- */
    let no = 0; YAZI.forEach((y, i) => { if (t >= y[0]) no = i; });
    const el = document.getElementById('introYazi'); if (el && no !== yaziNo) { yaziNo = no; el.style.opacity = 0; setTimeout(() => { el.textContent = YAZI[no][1]; el.style.opacity = 1; }, 120); }
  };
  introDongu = function (ts) { if (!IN.on) return; const son = KISIM[kisim + 1], kal = son - IN.t; IN.t += Math.min(.1, (ts - (IN.son || ts)) / 1000) * Math.max(0, Math.min(1, kal / .7)); IN.son = ts; /* kısım sonuna yaklaşınca yavaşlar, orada bekler */ kisimCiz(kal < .35); introCiz(IN.t); requestAnimationFrame(introDongu); };
  const _ib = introBasla;
  introBasla = function () { ST.son = -1; ST.asama = false; ST.duman = []; yaziNo = -1; kisim = 0; hazirla(); _ib(); kisimCiz(false); };
  { const ei = document.getElementById('ekranIntro'); ei.insertAdjacentHTML('beforeend', '<style>#introKisim{position:absolute;left:0;right:0;bottom:calc(4% + env(safe-area-inset-bottom));text-align:center;pointer-events:none}.introDokun{margin-top:9px;font:700 14px Figtree,sans-serif;color:#fff;text-shadow:0 1px 6px #000,0 0 3px #000;animation:introDk 1.6s ease-in-out infinite}@keyframes introDk{50%{transform:translateY(-3px)}}</style><div id="introKisim"></div>');
    ei.addEventListener('click', e => { if (!e.target.closest('button')) introIleri(); }); }
  // Açılış kapağı
  const kap = document.getElementById('introBasla');
  if (kap) { kap.style.background = 'radial-gradient(circle at 50% 38%,#16203a,#02030a 70%)'; kap.innerHTML = `<div class="cxTile" style="transform:scale(1.45);margin-bottom:14px"><small>119</small>CX<em>Coloniks</em></div><div class="cxWord" style="text-align:center;font-size:34px">Coloni<span>X</span></div><button class="btn-pri" style="width:auto;padding:0 38px" onclick="introBasla()">${ik('play', 22)} Uzaya çık</button><button type="button" class="btn-sec" style="width:auto;padding:0 34px;min-height:44px" onclick="introBitir()">Geç</button><div class="sub" style="display:flex;gap:6px;align-items:center">${ik('music')} Sesi açık oynaman önerilir</div>`; }
  const yz = document.getElementById('introYazi'); if (yz) { yz.style.cssText += ';font-family:Unbounded,sans-serif;font-weight:700;font-size:20px;line-height:1.25;bottom:12%;transition:opacity .35s;letter-spacing:-.005em'; }
  // İlk açılışta dokuları arka planda ısıt (kullanıcı dokunana kadar)
  setTimeout(hazirla, 400);
})();
