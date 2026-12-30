/* Teleskop gökyüzünün gerçekçi çizimi (js/37b kullanır). Görüntüler: assets/t3-*.webp (tools/koloni3b/uzay.py + uzay_arac.py üretir).
   Küreler, halka ve kara delik burada hesaplanır: ışık hep sol üstten gelir, gezegenler gerçekten döner. */
(function () {
  const img = {}, pik = {}, kure = new Map(), sp = {}, ISIK = (() => { const v = [-.64, -.42, .64], n = Math.hypot(...v); return v.map(q => q / n); })();
  const al = ad => { if (!(ad in img)) { img[ad] = null; const im = new Image(); im.onload = () => { img[ad] = im; }; im.onerror = () => { img[ad] = false; }; im.src = 'assets/t3-' + ad + '.webp'; } return img[ad] || null; };
  const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function piksel(ad) { if (ad in pik) return pik[ad]; const im = al(ad); if (!im) return null; try { const c = tuval(im.width, im.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); pik[ad] = { w: im.width, h: im.height, d: x.getImageData(0, 0, im.width, im.height).data }; } catch (e) { pik[ad] = null; hataKaydi(e, 'uzay-piksel'); } return pik[ad]; }
  const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* --- ışık lekesi ve yıldız (parlak çekirdek, hale, teleskop ışınları) --- */
  function leke(col) { if (sp['l' + col]) return sp['l' + col]; const c = tuval(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 1], [.08, .72], [.18, .36], [.35, .13], [.6, .035], [1, 0]].forEach(([k, a]) => g.addColorStop(k, `rgba(${col},${a})`)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return sp['l' + col] = c; }
  function yildizSp(col) {
    if (sp['y' + col]) return sp['y' + col]; const N = 256, m = N / 2, c = tuval(N, N), x = c.getContext('2d'); x.globalCompositeOperation = 'lighter'; x.drawImage(leke(col), 28, 28, 200, 200); x.drawImage(leke('255,255,255'), m - 26, m - 26, 52, 52);
    for (let k = 0; k < 2; k++) { x.save(); x.translate(m, m); x.rotate(k * Math.PI / 2); const g = x.createLinearGradient(-m, 0, m, 0); [[0, 0], [.3, .1], [.46, .55], [.5, 1], [.54, .55], [.7, .1], [1, 0]].forEach(([q, a]) => g.addColorStop(q, `rgba(${col},${a})`)); x.fillStyle = g; x.beginPath(); x.moveTo(-m, 0); x.quadraticCurveTo(-10, -.4, 0, -2.6); x.quadraticCurveTo(10, -.4, m, 0); x.quadraticCurveTo(10, .4, 0, 2.6); x.quadraticCurveTo(-10, .4, -m, 0); x.fill(); x.restore(); }
    return sp['y' + col] = c;
  }
  const isik = (x, px, py, r, col, a = 1) => { const g = x.globalAlpha; x.save(); x.globalAlpha = g * a; x.globalCompositeOperation = 'lighter'; x.drawImage(leke(col), px - r, py - r, r * 2, r * 2); x.restore(); };
  function resim(x, ad, px, py, w, h, o = {}) { const im = al(ad); if (!im) return false; const g = x.globalAlpha; x.save(); x.globalAlpha = g * (o.a === undefined ? 1 : o.a); if (o.isik) x.globalCompositeOperation = 'lighter'; x.translate(px, py); if (o.don) x.rotate(o.don); if (o.ayna) x.scale(-1, 1); x.drawImage(im, -w * (o.ox === undefined ? .5 : o.ox), -h * .5, w, h || w * im.height / im.width); x.restore(); return true; }

  /* --- küre: her piksel yüzeyde nereye denk geliyorsa o renk; gölge, kenar kararması, hava --- */
  const KAD = [20, 44, 90, 150, 200];
  const kademe = r => { for (const k of KAD) if (k >= r) return k; return 200; };
  const HALKA = { i: .36, yat: -.42 }; // halkanın eğikliği ve ekrandaki yatıklığı
  function kureHazirla(tip, R) {
    const N = R * 2 + 4, m = N / 2, u = new Float32Array(N * N), v = new Float32Array(N * N), a = new Float32Array(N * N), L = new Float32Array(N * N), K = new Float32Array(N * N), ey = tip.eg || 0, ce = Math.cos(ey), se = Math.sin(ey), on = tip.on || 0, co = Math.cos(on), so = Math.sin(on), hk = tip.halka && piksel('halka');
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const X = (i + .5 - m) / R, Y = (j + .5 - m) / R, d = Math.hypot(X, Y), n = j * N + i; a[n] = Math.max(0, Math.min(1, (1 - d) * R + .5)); if (!a[n]) continue;
      const z = Math.sqrt(Math.max(0, 1 - d * d)), x1 = X * ce + Y * se, y1 = -X * se + Y * ce, y2 = y1 * co - z * so, z2 = y1 * so + z * co; // eksen eğimi
      u[n] = Math.atan2(x1, z2) / 6.28318; v[n] = Math.acos(Math.max(-1, Math.min(1, -y2))) / Math.PI;
      let l = X * ISIK[0] + Y * ISIK[1] + z * ISIK[2]; l = Math.max(0, l + .06) / 1.06; l = Math.pow(l, .8);
      if (hk) { // halkanın gezegene düşen gölgesi
        const Ly1 = -ISIK[0] * se + ISIK[1] * ce, Lx1 = ISIK[0] * ce + ISIK[1] * se, Ly = Ly1 * co - ISIK[2] * so, Lz = Ly1 * so + ISIK[2] * co, t = -y2 / Ly; if (t > 0) { const rr = Math.hypot(x1 + Lx1 * t, z2 + Lz * t), q = (rr - 1.18) / 1.14; if (q > 0 && q < 1) l *= 1 - .8 * hk.d[(q * (hk.w - 1) | 0) * 4 + 3] / 255; }
      }
      L[n] = l; K[n] = Math.pow(1 - z, 2.2);
    }
    const c = tuval(N, N), x = c.getContext('2d'); return { N, R, u, v, a, L, K, c, x, im: x.createImageData(N, N), son: -1e9 };
  }
  function kureCiz(x, id, tip, px, py, r, t) {
    const D = window.devicePixelRatio || 1, R = kademe(r * D), T = piksel(tip.doku), B = tip.bulut && piksel(tip.bulut); if (!T || (tip.halka && !al('halka'))) return false;
    const k = id + ':' + R; let q = kure.get(k); if (!q) { q = kureHazirla(tip, R); kure.set(k, q); if (kure.size > 14) kure.delete(kure.keys().next().value); }
    if (t - q.son > 75 || t < q.son) { // saniyede ~13 kez döndür
      q.son = t; const { N, u, v, a, L, K, im } = q, d = im.data, W = T.w, H = T.h, s = t * tip.hiz + 5, s2 = t * tip.hiz * 1.35 + 3, [r0, g0, b0] = tip.renk || [1, 1, 1], ha = tip.hava, yz = tip.yildiz;
      for (let n = 0, e = N * N; n < e; n++) {
        const o = n * 4; if (!a[n]) { d[o + 3] = 0; continue; }
        const y = Math.min(H - 1, v[n] * H | 0), fx = (u[n] + s) * W, x0 = Math.floor(fx), f = fx - x0, p = (y * W + x0 % W) * 4, p1 = (y * W + (x0 + 1) % W) * 4; let cr = T.d[p] * (1 - f) + T.d[p1] * f, cg = T.d[p + 1] * (1 - f) + T.d[p1 + 1] * f, cb = T.d[p + 2] * (1 - f) + T.d[p1 + 2] * f, l = L[n];
        if (yz) { const kn = 1 - .5 * tip.lek * K[n] ** .8, w = .5 + (cr / 255 - .5) * tip.lek; d[o] = 255 * Math.min(1, r0 * (w * 1.5 + .25) * kn); d[o + 1] = 255 * Math.min(1, g0 * (w * 1.6 + .1) * kn * kn ** .4); d[o + 2] = 255 * Math.min(1, b0 * (w * 1.7) * kn * kn ** .8); d[o + 3] = 255 * a[n]; continue; }
        if (B) { const bx = Math.floor((u[n] + s2) * B.w), c = B.d[(Math.min(B.h - 1, v[n] * B.h | 0) * B.w + bx % B.w) * 4] / 255, su = cb > cr * 1.6 ? 1 : 0; if (su) { const g = Math.pow(l, 14) * 90; cr += g; cg += g; cb += g * .9; } cr = cr * 1.35 * (1 - c) + 250 * c; cg = cg * 1.35 * (1 - c) + 250 * c; cb = cb * 1.35 * (1 - c) + 252 * c; }
        const kn = 1 - .35 * K[n]; l *= kn; const hv = ha ? K[n] * L[n] * 1.15 : 0; d[o] = cr * r0 * l + (ha ? ha[0] * hv : 0); d[o + 1] = cg * g0 * l + (ha ? ha[1] * hv : 0); d[o + 2] = cb * b0 * l + (ha ? ha[2] * hv : 0); d[o + 3] = 255 * a[n];
      }
      q.x.putImageData(im, 0, 0);
    }
    const w = q.N / R * r; x.drawImage(q.c, px - w / 2, py - w / 2, w, w); return true;
  }
  function halkaHazirla(R) { // halka düzlemini piksel piksel keser; arka yarıda gezegenin gölgesi
    const k = 'halka' + R; if (sp[k]) return sp[k]; const P = piksel('halka'); if (!P) return null; const N = Math.ceil(R * 2.34 * 2), m = N / 2, si = Math.sin(HALKA.i), ci = Math.cos(HALKA.i), ce = Math.cos(HALKA.yat), se = Math.sin(HALKA.yat), h = Math.ceil(R * 2.34 * si) + 2, c = tuval(N, h * 2), x = c.getContext('2d'), im = x.createImageData(N, h * 2), d = im.data, Lx = ISIK[0] * ce + ISIK[1] * se, Ly = -ISIK[0] * se + ISIK[1] * ce, Lz = ISIK[2], nl = Math.abs(Ly * ci - Lz * si);
    for (let j = 0; j < h * 2; j++) for (let i = 0; i < N; i++) { const X = (i + .5 - m) / R, Y = (j + .5 - h) / R, Z = Y * ci / si, r = Math.hypot(X, Y, Z), q = (r - 1.18) / 1.14; if (q <= 0 || q >= 1) continue; const p = (q * (P.w - 1) | 0) * 4, b = X * Lx + Y * Ly + Z * Lz, uz = Math.sqrt(Math.max(0, r * r - b * b)), g = b < 0 ? Math.max(.03, Math.min(1, (uz - .97) / .06)) : 1, l = g * (.62 + .6 * nl), o = (j * N + i) * 4; d[o] = P.d[p] * l; d[o + 1] = P.d[p + 1] * l; d[o + 2] = P.d[p + 2] * l; d[o + 3] = P.d[p + 3]; }
    x.putImageData(im, 0, 0); return sp[k] = { c, h, N };
  }
  function halkaCiz(x, px, py, r, on) { const R = Math.min(150, kademe(r * (window.devicePixelRatio || 1))), q = halkaHazirla(R); if (!q) return; const k = r / R; x.save(); x.translate(px, py); x.rotate(HALKA.yat); x.drawImage(q.c, 0, on ? q.h : 0, q.N, q.h, -q.N * k / 2, on ? 0 : -q.h * k, q.N * k, q.h * k); x.restore(); }
  const TIP = {
    gezegen_g: { doku: 'gezegen_g', hiz: 1 / 52000, eg: .12, hava: [235, 170, 110] },
    gezegen_h: { doku: 'gezegen_h', hiz: 1 / 46000, eg: HALKA.yat, on: HALKA.i, halka: 1, hava: [235, 205, 150] },
    gezegen_o: { doku: 'gezegen_o', bulut: 'bulut_o', hiz: 1 / 70000, eg: .35, hava: [95, 165, 255] },
    yildiz_k: { doku: 'yuzey', hiz: 1 / 60000, yildiz: 1, lek: .9, renk: [1.05, .5, .26] }, yildiz_m: { doku: 'yuzey', hiz: 1 / 40000, yildiz: 1, lek: .3, renk: [.86, 1.02, 1.4] }, yildiz_c: { doku: 'yuzey', hiz: 1 / 50000, yildiz: 1, lek: .6, renk: [1.15, .92, .6] }
  };
  function ay(x, px, py, r) { const g = x.createRadialGradient(px + ISIK[0] * r * .7, py + ISIK[1] * r * .7, r * .1, px + ISIK[0] * r * .25, py + ISIK[1] * r * .25, r * 1.2); g.addColorStop(0, '#d9d4cb'); g.addColorStop(.55, '#8f8a83'); g.addColorStop(1, '#0a0a0e'); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); }
  function gezegen(x, o, px, py, r, t) {
    const T = TIP[o.tur], h = o.tur === 'gezegen_h', a = t / 5200 + o.faz, mx = px + Math.cos(a) * r * 2.4, my = py + Math.sin(a) * r * .5, mr = Math.max(1.3, r * .13), arka = Math.sin(a) < 0;
    if (!h && arka) ay(x, mx, my, mr); if (h) halkaCiz(x, px, py, r, false);
    if (o.tur === 'gezegen_o') { const g = x.globalAlpha; x.save(); x.globalCompositeOperation = 'lighter'; const q = x.createRadialGradient(px + ISIK[0] * r * .1, py + ISIK[1] * r * .1, r * .93, px + ISIK[0] * r * .1, py + ISIK[1] * r * .1, r * 1.17); q.addColorStop(0, 'rgba(90,160,255,.55)'); q.addColorStop(.35, 'rgba(80,145,255,.2)'); q.addColorStop(1, 'rgba(60,110,255,0)'); x.globalAlpha = g; x.fillStyle = q; x.beginPath(); x.arc(px, py, r * 1.3, 0, 7); x.fill(); x.restore(); }
    if (!kureCiz(x, o.id, T, px, py, r, t)) { x.fillStyle = '#1b1d2b'; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); }
    if (h) halkaCiz(x, px, py, r, true); if (!h && !arka) ay(x, mx, my, mr);
  }
  function yildiz(x, id, tur, px, py, r, col, t, faz = 0) { // yakında kaynayan yüzey, uzakta ışınlı nokta
    const n = 1 + .035 * Math.sin(t / 430 + faz) + .02 * Math.sin(t / 170 + faz * 3), w = Math.max(30, r * 13) * n, g = x.globalAlpha; x.save(); x.globalCompositeOperation = 'lighter'; x.drawImage(yildizSp(col), px - w, py - w, w * 2, w * 2); x.globalAlpha = g * .5; x.drawImage(leke(col), px - w * .5, py - w * .5, w, w); x.restore();
    if (r > 5) { x.save(); x.globalAlpha = g * Math.min(1, (r - 5) / 3); kureCiz(x, id, TIP[tur], px, py, r, t); x.restore(); isik(x, px, py, r * 2.6, col, .75); }
  }
  function pulsar(x, px, py, r, t, faz) { // iki kutuptan çıkan ışık konisi: bize dönünce parlar
    if (!sp.koni) { const c = tuval(256, 96), y = c.getContext('2d'), im = y.createImageData(256, 96); for (let j = 0; j < 96; j++) for (let i = 0; i < 256; i++) { const q = i / 256, w = .025 + .3 * q, d = Math.abs(j - 47.5) / 48 / w, a = Math.exp(-d * d * 2.2) * Math.exp(-q * 3.1) * (1 - q) * (.75 + .25 * Math.exp(-d * d * 14)), o = (j * 256 + i) * 4; im.data[o] = 150 + 70 * Math.exp(-q * 5); im.data[o + 1] = 185 + 50 * Math.exp(-q * 5); im.data[o + 2] = 255; im.data[o + 3] = 255 * a; } y.putImageData(im, 0, 0); sp.koni = c; }
    const a = t / 620 + faz, X = Math.cos(a), Y = Math.sin(a) * .42 - .25 * Math.cos(a), g = x.globalAlpha; x.save(); x.globalCompositeOperation = 'lighter'; x.translate(px, py);
    [1, -1].forEach(k => { const uz = Math.hypot(X, Y), on = Math.sin(a) * k; x.save(); x.rotate(Math.atan2(Y * k, X * k)); x.globalAlpha = g * (.5 + .5 * Math.max(0, on)); const L = r * 7 * uz; x.drawImage(sp.koni, 0, -r * 1.5, L, r * 3); x.restore(); }); x.restore();
    const f = Math.pow(Math.abs(Math.sin(a)), 14); isik(x, px, py, r * (1.5 + 1.6 * f), '150,185,255', .55 + .45 * f); yildiz(x, 'p', 'yildiz_m', px, py, Math.min(4.5, r * .16), '185,205,255', t, faz);
  }

  /* --- kara delik: ışığın büküldüğü yol hesaplanır; diskin arkası üstten ve alttan görünür --- */
  let KD = null; const KW = 448, KH = 260, KO = 26 / KW; // KO: piksel başına Schwarzschild yarıçapı
  function kdHesap(ms) {
    if (!KD) { const n = KW * KH, r = rnd(77), gA = 256, gR = 48, g = new Float32Array(gA * gR); for (let k = 1; k < 7; k++) for (let q = 0; q < 26; q++) { const f = 1 + (r() * 5 * k | 0), h = r() * 6.28, m = r() * gR, w = 1 + r() * 16 / k; for (let j = 0; j < gR; j++) { const e = Math.exp(-(((j - m) / w) ** 2)) / Math.sqrt(k); if (e > .01) for (let i = 0; i < gA; i++) g[j * gA + i] += e * Math.sin(i / gA * 6.28318 * f + h); } } KD = { y: 0, h1: new Float32Array(n * 3), h2: new Float32Array(n * 3), al: new Float32Array(n), g, gA, gR, c: tuval(KW, KH), son: -1e9 }; KD.x = KD.c.getContext('2d'); KD.im = KD.x.createImageData(KW, KH); }
    const son = performance.now() + ms, inc = 1.415, ci = Math.cos(inc), si = Math.sin(inc);
    while (KD.y < KH && performance.now() < son) {
      const j = KD.y++; for (let i = 0; i < KW; i++) {
        const a = (i + .5 - KW / 2) * KO, b = (KH / 2 - j - .5) * KO, n = j * KW + i, D = 22; // bakan göz: eksene göre eğik
        let X = D * si - b * ci, Y = a, Z = D * ci + b * si, vx = -si, vy = 0, vz = -ci; const hx = Y * vz - Z * vy, hy = Z * vx - X * vz, hz = X * vy - Y * vx, h2 = hx * hx + hy * hy + hz * hz; let vur = 0;
        for (let k = 0; k < 220; k++) {
          const r2 = X * X + Y * Y + Z * Z, r = Math.sqrt(r2); if (r < 1.01) { KD.al[n] = 1; break; } if (r > 24 && X * vx + Y * vy + Z * vz > 0) break;
          const dt = Math.min(1.4, .035 + .09 * (r - .9)), f = -1.5 * h2 / (r2 * r2 * r), mx = vx + X * f * dt * .5, my = vy + Y * f * dt * .5, mz = vz + Z * f * dt * .5, nx = X + mx * dt, ny = Y + my * dt, nz = Z + mz * dt, m2 = nx * nx + ny * ny + nz * nz, f2 = -1.5 * h2 / (m2 * m2 * Math.sqrt(m2)); vx = mx + nx * f2 * dt * .5; vy = my + ny * f2 * dt * .5; vz = mz + nz * f2 * dt * .5;
          if (Z * nz < 0 && vur < 2) { const q = Z / (Z - nz), hX = X + (nx - X) * q, hY = Y + (ny - Y) * q, R = Math.hypot(hX, hY); if (R > 2.6 && R < 11) { const w = vur ? KD.h2 : KD.h1, be = Math.sqrt(.5 / (R - 1)), vl = Math.hypot(vx, vy, vz), los = (-hY * vx + hX * vy) / R / vl, gg = Math.sqrt(1 - 1 / R) * Math.sqrt(1 - be * be) / (1 + be * los); w[n * 3] = R; w[n * 3 + 1] = Math.atan2(hY, hX); w[n * 3 + 2] = gg; vur++; } }
          X = nx; Y = ny; Z = nz;
        }
      }
    }
    if (KD.y >= KH && !KD.duz) { // ufkun hemen dışındaki ince ışık halkası pikselden dar: komşularla yumuşat
      KD.duz = 1; const A = KD.al, B = new Float32Array(A.length), y1 = Float32Array.from(KD.h1), y2 = Float32Array.from(KD.h2); for (let j = 1; j < KH - 1; j++) for (let i = 1; i < KW - 1; i++) { const n = j * KW + i; let s = 0; for (let q = -1; q < 2; q++) for (let w = -1; w < 2; w++) s += A[n + q * KW + w]; B[n] = s / 9; const ro = Math.hypot(i + .5 - KW / 2, KH / 2 - j - .5) * KO; let k1 = 0, k2 = 0; for (let q = -2; q < 3; q++) for (let w = -2; w < 3; w++) { const e = (n + q * KW + w) * 3; if (KD.h1[e]) k1++; if (KD.h2[e]) k2++; } if (ro < 3 || k2 < 12) y2[n * 3] = 0; if (ro > 2.4 && ro < 3 && k1 < 14) y1[n * 3] = 0; } KD.al = B; KD.h2 = y2; KD.h1 = y1;
    }
    return KD.y >= KH;
  }
  function karaDelik(x, px, py, r, t) {
    const g0 = x.globalAlpha, hazir = kdHesap(7), w = KW * KO * r / 2.6, h = KH * KO * r / 2.6; isik(x, px, py, w * .62, '255,140,60', .28);
    if (!hazir) { x.fillStyle = '#000'; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); return; }
    if (t - KD.son > 60 || t < KD.son) {
      KD.son = t; const { h1, h2, al: A, g, gA, gR, im } = KD, d = im.data, PER = 9000, f1 = (t / PER) % 1, f2 = (f1 + .5) % 1, w1 = 1 - Math.abs(2 * f1 - 1), w2 = 1 - w1;
      const nok = (H, n) => { const R = H[n * 3]; if (!R) return 0; const om = 14 / Math.pow(R, 1.5), fi = H[n * 3 + 1] / 6.28318, j = Math.min(gR - 1, (R - 2.6) / 8.4 * gR | 0) * gA, a1 = ((fi - om * f1) % 1 + 2) * gA, a2 = ((fi - om * f2 + .37) % 1 + 2) * gA, i1 = a1 | 0, i2 = a2 | 0, q1 = a1 - i1, q2 = a2 - i2, v = Math.exp(.34 * ((g[j + i1 % gA] * (1 - q1) + g[j + (i1 + 1) % gA] * q1) * w1 + (g[j + i2 % gA] * (1 - q2) + g[j + (i2 + 1) % gA] * q2) * w2)), kn = Math.min(1, (R - 2.6) * 1.6) * Math.min(1, (11 - R) / 3.4); return v * kn * Math.pow(3.4 / R, 1.55) * Math.pow(H[n * 3 + 2], 3.2) * 2.3; };
      for (let n = 0, e = KW * KH; n < e; n++) { const a = nok(h1, n), b = nok(h2, n), I = a + b * .9, o = n * 4; if (I < .004) { d[o] = d[o + 1] = d[o + 2] = 0; d[o + 3] = 255 * A[n]; continue; } const gg = h1[n * 3 + 2], k = .75 + .5 * gg, R1 = 1 - Math.exp(-I * 2.3), G1 = 1 - Math.exp(-I * .98 * k), B1 = 1 - Math.exp(-I * .42 * k * k), al2 = Math.max(A[n], Math.min(1, R1 * 1.15)); d[o] = 255 * Math.min(1, R1 / al2); d[o + 1] = 255 * Math.min(1, G1 / al2); d[o + 2] = 255 * Math.min(1, B1 / al2); d[o + 3] = 255 * al2; }
      KD.x.putImageData(im, 0, 0);
    }
    x.save(); x.translate(px, py); x.rotate(-.2); x.imageSmoothingQuality = 'high'; x.globalAlpha = g0; x.fillStyle = '#000'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.globalCompositeOperation = 'lighter'; [[.07, .3], [.022, .85]].forEach(([k, a]) => { x.strokeStyle = `rgba(255,205,150,${a})`; x.lineWidth = r * k; x.beginPath(); x.arc(0, 0, r * 1.035, 0, 7); x.stroke(); }); x.globalCompositeOperation = 'source-over'; x.drawImage(KD.c, -w / 2, -h / 2, w, h); x.globalCompositeOperation = 'lighter'; x.globalAlpha = g0 * .22; x.drawImage(KD.c, -w * .53, -h * .56, w * 1.06, h * 1.12); x.restore();
  }

  /* --- arka plan: Samanyolu, uzak galaksiler, yıldız tarlası --- */
  let tarla = null; const TK = [['255,190,150', .2], ['255,232,205', .5], ['255,255,255', .72], ['190,212,255', .9], ['160,190,255', 1.01]], renkSec = q => TK.find(k => q < k[1])[0];
  function tarlaKur(W, H, tohum) {
    const D = Math.min(3, window.devicePixelRatio || 1), k = [W, H, D, tohum].join(); if (tarla && tarla.k === k) return; const r = rnd(tohum), kat = [[2600, .42], [420, .85]].map(([n, b]) => { const c = tuval(Math.round(W * 1.5 * D), Math.round(H * 1.3 * D)), x = c.getContext('2d'); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const p = Math.min(1, .16 * Math.pow(r(), -.55)), R = (1.1 + 2.1 * p) * b * D, X = R + r() * (c.width - 2 * R), Y = R + r() * (c.height - 2 * R); x.globalAlpha = Math.min(1, .25 + p); x.drawImage(leke(renkSec(r())), X - R * 1.7, Y - R * 1.7, R * 3.4, R * 3.4); } return c; });
    tarla = { k, kat, D, par: Array.from({ length: 34 }, () => ({ x: r(), y: r(), r: 5 + 13 * Math.pow(r(), 3), c: renkSec(r()), f: r() * 6.28 })), gal: Array.from({ length: 7 }, (_, i) => ({ x: (i + .15 + .7 * r()) / 7, y: .08 + .84 * r(), n: 1 + (r() * 3 | 0), s: 15 + 27 * r() * r(), d: r() * 6.28, a: .5 + .4 * r() })) };
  }
  const mod = (a, n) => ((a % n) + n) % n;
  function arka(x, W, H, cx, cy, ol, z, t, tohum, sonuk) {
    x.fillStyle = '#02030a'; x.fillRect(0, 0, W, H); tarlaKur(W, H, tohum); const g = x.globalAlpha, my = al('samanyolu'), fy = cy / 1200 - .5; x.save(); x.imageSmoothingQuality = 'high'; x.globalAlpha = sonuk;
    if (my) { const h = H * (1.22 + .22 * (z - 1)), w = h * 2, y = H / 2 - h / 2 - fy * (h - H); for (let X = -mod(cx * ol * .35 * (1 + .22 * (z - 1)) - W / 2, w); X < W; X += w) x.drawImage(my, X, y, w + .6, h); }
    x.globalCompositeOperation = 'lighter';
    tarla.kat.forEach((c, i) => { const f = 1 + (z - 1) * [.12, .24][i], w = c.width / tarla.D * f, h = c.height / tarla.D * f, y = H / 2 - h / 2 - fy * (h - H) * .95; for (let X = -mod(cx * ol * [.18, .36][i] * f - W / 2, w); X < W; X += w) x.drawImage(c, X, y, w, h); });
    const f = 1 + (z - 1) * .3, tw = W * 2.4 * f; tarla.gal.forEach(q => { const s = q.s * (1 + (z - 1) * .3), X = mod(q.x * tw - cx * ol * .42 * f + W / 2 + 60, tw) - 60, Y = H / 2 + (q.y - .5) * H * f - fy * H * .3 * f; if (X < W + 60) { x.globalAlpha = sonuk * q.a; const im = al('galaksi' + q.n); if (im) { x.save(); x.translate(X, Y); x.rotate(q.d); x.drawImage(im, -s, -s, s * 2, s * 2); x.restore(); } } q.sx = X; q.sy = Y; q.ss = s; });
    tarla.par.forEach(q => { const X = mod(q.x * tw - cx * ol * .5 * f + W / 2 + 30, tw) - 30, Y = H / 2 + (q.y - .5) * H * f * 1.1 - fy * H * .35 * f; if (X > W + 30) return; x.globalAlpha = sonuk * (.62 + .22 * Math.sin(t / 520 + q.f) + .1 * Math.sin(t / 190 + q.f * 5)); x.drawImage(yildizSp(q.c), X - q.r, Y - q.r, q.r * 2, q.r * 2); });
    x.restore(); x.globalAlpha = g;
  }
  const galaksiMi = (sx, sy) => !!tarla && tarla.gal.some(q => q.ss > 14 && Math.hypot(q.sx - sx, q.sy - sy) < Math.max(20, q.ss * .8));
  let vin = null; function mercek(x, W, H) { const k = W + ',' + H; if (!vin || vin.k !== k) { const c = tuval(W / 2 | 0, H / 2 | 0), y = c.getContext('2d'), g = y.createRadialGradient(c.width / 2, c.height / 2, Math.min(c.width, c.height) * .42, c.width / 2, c.height / 2, Math.hypot(c.width, c.height) * .54); g.addColorStop(0, 'rgba(0,0,4,0)'); g.addColorStop(1, 'rgba(0,0,4,.62)'); y.fillStyle = g; y.fillRect(0, 0, c.width, c.height); vin = { k, c }; } x.drawImage(vin.c, 0, 0, W, H); }
  window.UZ = { al, resim, isik, gezegen, yildiz, pulsar, karaDelik, arka, mercek, galaksiMi };
})();
