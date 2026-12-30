/* ColoniX — koloni görselleri: gerçek 3B modellerden üretilmiş resimler (tools/koloni3b → assets/k3-*.webp).
   Her resmin gündüz hâli + "ışık" hâli (yanan pencere, şerit, koza) vardır. Günün ışığı değişince resim bir kez yeniden boyanır (ton), sonra tek drawImage ile çizilir.
   Resim henüz inmediyse çağıran eski çizimi kullanır (K3.ciz false döner). */
(function () {
  'use strict';
  const PX = 2.6, cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  /* çerçeve: [sol, sağ, üst, alt] oyun pikseli, taban noktası (0,0) */
  const CER = { ev: [-86, 104, 112, 26], bahce: [-46, 46, 112, 24], rotor: [-54, 54, 54, 54], panel: [-78, 90, 78, 26], sera: [-76, 92, 88, 26], kule: [-50, 60, 140, 24], lamba: [-12, 26, 50, 10], teleskop: [-44, 52, 82, 22], roket: [-76, 90, 206, 34], kaya: [-24, 32, 20, 12], kristal: [-20, 26, 30, 10] };
  const ISIKSIZ = { rotor: 1, kaya: 1 }, img = {}, ton = {}, tur = ad => ad.replace(/\d+$/, '');
  const al = ad => { if (!(ad in img)) { img[ad] = null; const im = new Image(); im.onload = () => { img[ad] = im; }; im.onerror = () => { img[ad] = false; }; im.src = 'assets/k3-' + ad + '.webp'; } return img[ad] || null; };
  let I = 1, B = 0, anahtar = '14|0', butce = 0, renk = [255, 255, 255], geceK = 0;
  const hesap = (i, b) => mix(mix([84, 96, 158], [255, 255, 255], Math.pow(i, .85)), [255, 188, 150], b * .5);
  function gun(isik, batim) { I = Math.round(isik * 14) / 14; B = Math.round(batim * 4) / 4; anahtar = Math.round(I * 14) + '|' + Math.round(B * 4); renk = hesap(I, B); geceK = cl(1.25 - I * 1.35, 0, 1); butce = 2; }
  const css = (c, a) => `rgba(${c.map(Math.round).join()},${a == null ? 1 : a})`;
  /* resmi günün ışığına boyar; karede en çok 2 resim yenilenir, ötekiler bir an eski tonuyla kalır */
  function boyali(ad, ek) {
    const T = ton[ad], im = al(ad); if (!im) return null; const isikli = !ISIKSIZ[tur(ad)] && !ek, on = isikli ? al(ad + '_i') : null, k = anahtar + (on ? 'i' : '') + (ek ? ek.k : '');
    if (T && (T.k === k || butce <= 0)) return T.c; if (T) butce--;
    const c = T ? T.c : document.createElement('canvas'), x = c.getContext('2d'); if (!T) { c.width = im.width; c.height = im.height; } x.globalCompositeOperation = 'copy'; x.drawImage(im, 0, 0);
    if (ek && ek.pus) { const g = x.createLinearGradient(0, 0, 0, c.height); g.addColorStop(0, css(ek.pus, ek.a)); g.addColorStop(1, css(ek.pus, ek.b)); x.globalCompositeOperation = 'multiply'; x.fillStyle = css(renk); x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); }
    else if (I < 1 || B) { x.globalCompositeOperation = 'multiply'; x.fillStyle = css(renk); x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0); }
    if (on && geceK > .02) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = geceK; x.drawImage(on, 0, 0, c.width, c.height); /* ışık resmi daha küçük olabilir */ x.globalAlpha = 1; }
    x.globalCompositeOperation = 'source-over'; ton[ad] = { c, k }; return c;
  }
  function ciz(x, ad, olc) { const c = boyali(ad); if (!c) return false; const f = CER[tur(ad)], o = olc || 1; x.drawImage(c, f[0] * o, -f[2] * o, (f[1] - f[0]) * o, (f[2] + f[3]) * o); return true; }
  const hale = (x, px, py, r, c, a) => { if (a < .02) return; const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, css(c, a)); g.addColorStop(.35, css(c, a * .38)); g.addColorStop(1, css(c, 0)); x.fillStyle = g; x.fillRect(px - r, py - r, 2 * r, 2 * r); };
  /* yapıların gece ışıması: [x, y, yarıçap, renk, güç] */
  const HALE = { ev: [[25, -40, 62, [255, 150, 60], .5], [-29, -36, 34, [255, 170, 80], .4]], sera: [[0, -34, 86, [60, 230, 200], .4], [34, -14, 34, [70, 240, 190], .4]], kule: [[0, -88, 34, [50, 130, 255], .5]], bahce: [[1, -106, 13, [255, 50, 30], .9]], panel: [[62, -14, 13, [70, 255, 150], .5]] };
  function yapi(x, t, lv, ts, gx) { // yapı + canlı parçaları (dönen kanat, buhar, yanıp sönen ışık). Taban (0,0)
    lv = cl(lv || 1, 1, 5); if (!CER[t] || !ciz(x, t + lv)) return false; const T = ts / 1000;
    if (t === 'bahce') { const c = boyali('rotor'); if (c) { const w = 1 + .14 * Math.sin(T * .43 + gx), a = T * 2.5 + .3 * Math.sin(T * .43 + gx); x.save(); x.translate(0, -90.5); x.scale(1, .985); [[-.15, .13], [-.075, .24], [0, 1]].forEach(([d, al2]) => { x.save(); x.globalAlpha *= al2; x.rotate(a + d * w); x.drawImage(c, -54, -54, 108, 108); x.restore(); }); x.restore(); } }
    if (t === 'ev' || t === 'sera') { const px = t === 'ev' ? 39 : 4, py = t === 'ev' ? -73 : -66, a0 = .2 * (.4 + .6 * I); for (let i = 0; i < 4; i++) { const u = (T / 3.4 + i / 4) % 1, r = 1.6 + u * 8, X = px + u * u * 17 + Math.sin(T * .8 + i * 2) * 1.6 * u, Y = py - u * 27; const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(240,232,226,${a0 * (1 - u)})`); g.addColorStop(1, 'rgba(240,232,226,0)'); x.fillStyle = g; x.fillRect(X - r, Y - r, 2 * r, 2 * r); } }
    if (geceK > .05 && HALE[t]) { x.save(); x.globalCompositeOperation = 'lighter'; HALE[t].forEach(([a, b, r, c, g], i) => { const n = t === 'bahce' ? (Math.sin(T * 2.6) > .1 ? 1 : .12) : 1 - .07 * Math.sin(T * 1.7 + i * 2); hale(x, a, b, r, c, g * geceK * n * .8); }); x.restore(); }
    return true;
  }
  /* ---------- arazi ---------- */
  const EK = 200, W0 = 2200, ZY = 186, ZH = 440;
  function hazirMi() { return !!(al('zemin') && al('dag1') && al('dag2')); }
  function daglar(x, cam, ga) { // iki dağ katmanı, uzaklaştıkça havaya karışır
    const p = (ad, w, h, dip, par, a, b) => { const c = boyali(ad, { k: 'p', pus: ga, a, b }); if (c) x.drawImage(c, -8 - cam * par, dip - h, w, h); };
    p('dag1', 1000, 174, 216, .19, .34, .74); p('dag2', 1200, 108, 216, .26, .16, .5);
  }
  function zemin(x, cam, VB, VW, ga) {
    const z = al('zemin'), k = Math.max(1, (VB - ZY) / ZH); x.save(); if (cam < W0) x.drawImage(z, -cam, ZY, W0, ZH * k); if (cam + VW > W0 - EK) { /* arazinin devamı: aynı doku, ilk 200 birimi yumuşak geçişle */ const q = z.width / W0, X = W0 - EK - cam; if (!zemin.g) { const c = zemin.g = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.round(EK * q); c.height = z.height; g.drawImage(z, 0, 0); const a = g.createLinearGradient(0, 0, c.width, 0); a.addColorStop(0, 'rgba(0,0,0,0)'); a.addColorStop(1, '#000'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = a; g.fillRect(0, 0, c.width, c.height); } x.drawImage(zemin.g, X, ZY, EK, ZH * k); x.drawImage(z, zemin.g.width, 0, z.width - zemin.g.width, z.height, X + EK, ZY, W0 - EK, ZH * k); }
    if (I < 1 || B) { x.globalCompositeOperation = 'multiply'; { const mg = x.createLinearGradient(0, ZY + 4, 0, ZY + 24); mg.addColorStop(0, '#fff'); mg.addColorStop(1, css(renk)); x.fillStyle = mg; } x.fillRect(0, ZY, VW, VB - ZY); x.globalCompositeOperation = 'source-over'; }
    const h = x.createLinearGradient(0, ZY - 5, 0, ZY + 58); h.addColorStop(0, css(ga, 0)); h.addColorStop(.25, css(ga, .34)); h.addColorStop(1, css(ga, 0)); x.fillStyle = h; x.fillRect(0, ZY - 5, VW, 63);
    const d = x.createLinearGradient(0, 330, 0, VB); d.addColorStop(0, 'rgba(24,8,4,0)'); d.addColorStop(1, 'rgba(24,8,4,.34)'); x.fillStyle = d; x.fillRect(0, 330, VW, VB - 330); x.restore();
  }
  function bulutlar(x, ts, cam, ust, VW, ga) { // iki yükseklikte ince toz bulutu
    const c = boyali('bulut', { k: 'b' }); if (!c) return; [[ust - 10, 230, .55, 5, .06, 980], [ust + 96, 170, .42, 8.5, .11, 760]].forEach(([y, h, a, v, par, w]) => { x.save(); x.globalAlpha = a * (.35 + .65 * I); let o = -(((cam * par + ts / 1000 * v) % w) + w) % w; for (; o < VW; o += w) x.drawImage(c, o, y, w + .5, h); x.restore(); });
  }
  function gokCisim(x, ad, px, py, r, a) { const c = al(ad); if (!c) return false; const w = ad === 'uydu' ? r * 2.33 : r * 4.8, h = w * c.height / c.width; x.save(); x.globalAlpha = a; x.drawImage(c, px - w / 2, py - h / 2, w, h); x.restore(); return true; }
  const r01 = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  function ruzgar(x, ts, cam, VB, VW, ga) { // yerde süpürülen ince kum ve uzakta dolaşan toz hortumu (dünya katmanından önce)
    const T = ts / 1000, c = mix(ga, [255, 214, 176], .5).map((v, i) => v * renk[i] / 255);
    for (let i = 0; i < 9; i++) { const h = 206 + r01(i) * (VB - 250), s = .5 + (h - 200) / 300, L = (120 + 130 * r01(i + 9)) * s, v = (52 + 40 * r01(i + 20)) * s, X = ((r01(i + 40) * 900 + T * v - cam * 1) % 760 + 760) % 760 - 200, a = .15 * Math.max(0, Math.sin(T * .34 + i * 1.9)); if (a < .01) continue; const g = x.createLinearGradient(X, 0, X + L, 0); g.addColorStop(0, css(c, 0)); g.addColorStop(.7, css(c, a)); g.addColorStop(1, css(c, 0)); x.fillStyle = g; for (let j = 0; j < 3; j++) { x.beginPath(); x.ellipse(X + L / 2 + j * 9, h + j * 3.4 * s + 2 * Math.sin(T * 1.4 + i + j), L / 2, (1.5 + j * .5) * s, -.02, 0, 7); x.fill(); } }
    const u = (T / 46) % 1, a = Math.min(1, u * 7, (1 - u) * 7), hx = 1500 - 1000 * u - cam * .72; if (hx > -60 && hx < VW + 60) { for (let i = 0; i < 26; i++) { const q = i / 26, y = 212 - q * 74, w = 5 + q * q * 17, k = Math.sin(T * 7 + q * 8), X = hx + Math.sin(T * .9 + q * 2.4) * 9 * q + k * w * .42, r = 5 + q * 11, g = x.createRadialGradient(X, y, 0, X, y, r); g.addColorStop(0, css(c, .2 * a * (1 - q * .72))); g.addColorStop(1, css(c, 0)); x.fillStyle = g; x.fillRect(X - r, y - r, 2 * r, 2 * r); } }
  }
  /* ---------- kahraman: 21 kare (0–15 yürüyüş, 16 duruş, 17–20 çalışma), üç katman; kıyafet ve vurgu rengi oyuncunun ---------- */
  const AF = [200, 310], AK = 7, avOn = {};
  function adam(su, acc, disari, arka) {
    const u = arka ? 'b' : '', t = al('av_t' + u), s = al('av_s' + u), a = al('av_a' + u); if (!t || !s || !a) return null; const r = disari ? renk : [255, 255, 255], k = su + acc + u, tk = disari ? anahtar : '14|0', T = avOn[k + (disari ? 'd' : '')]; if (T && (T.k === tk || butce <= 0)) return T.c; if (T) butce--;
    const c = T ? T.c : document.createElement('canvas'), x = c.getContext('2d'), y = adam.y || (adam.y = document.createElement('canvas')), g = y.getContext('2d'); c.width = y.width = t.width; c.height = y.height = t.height;
    const kat = (im, renk2) => { g.globalCompositeOperation = 'copy'; g.drawImage(im, 0, 0); if (renk2) { g.globalCompositeOperation = 'multiply'; g.fillStyle = renk2; g.fillRect(0, 0, y.width, y.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); } x.globalCompositeOperation = 'lighter'; x.drawImage(y, 0, 0); };
    kat(t); kat(s, su); kat(a, acc); if (tk !== '14|0') { x.globalCompositeOperation = 'multiply'; x.fillStyle = css(mix(r, [255, 255, 255], .14)); x.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'copy'; g.drawImage(t, 0, 0); g.globalCompositeOperation = 'source-over'; g.drawImage(s, 0, 0); g.drawImage(a, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(y, 0, 0); }
    const an = Object.keys(avOn); if (an.length > 8) delete avOn[an[0]]; avOn[k + (disari ? 'd' : '')] = { c, k: tk }; return c;
  }
  function kahraman(x, su, acc, yur, ts, calis, disari, arka) { // (0,0) = ayak ucu, sağa bakar; arka: sırtı bize dönük çalışır (4 kare)
    if (arka) { const b = adam(su, acc, disari, true); if (b) { const f = calis ? Math.floor(ts / 150) % 4 : 0; x.drawImage(b, f * AF[0], 0, AF[0], AF[1], -20, -54, 40, 62); return true; } }
    const c = adam(su, acc, disari); if (!c) return false; const f = calis ? 17 + Math.floor(ts / 110) % 4 : yur ? Math.floor((yur * 9 / 6.2832 % 1) * 16) % 16 : 16, nef = yur || calis ? 0 : Math.sin(ts / 700) * .3;
    x.drawImage(c, (f % AK) * AF[0], Math.floor(f / AK) * AF[1], AF[0], AF[1], -20, -54 - nef, 40, 62 + nef); return true;
  }
  /* ayak izi + adım tozu */
  let iz = [], sonA = 0;
  function izler(x, av, sc, ts) {
    const a = Math.floor(av.yur * 9 / 3.1416), s = sc(av.y); if (av.yur && a !== sonA) { const y = (a % 2 ? 1 : -1) * 1.9 * s; iz.push({ x: av.x + av.dir * 4 * s, y: av.y + y, s, t: ts }); if (iz.length > 70) iz.shift(); } sonA = a;
    iz = iz.filter(q => ts - q.t < 16000 && ts >= q.t); iz.forEach(q => { const u = (ts - q.t) / 16000, b = (ts - q.t) / 620; x.fillStyle = `rgba(44,12,5,${.42 * (1 - u) * (.45 + .55 * I)})`; x.beginPath(); x.ellipse(q.x, q.y, 3.5 * q.s, 1.35 * q.s, 0, 0, 7); x.fill(); x.fillStyle = `rgba(255,190,140,${.16 * (1 - u) * I})`; x.beginPath(); x.ellipse(q.x + .5, q.y + 1.3 * q.s, 3 * q.s, .5 * q.s, 0, 0, 7); x.fill(); if (b < 1) { const r = (2 + 7 * b) * q.s, g = x.createRadialGradient(q.x, q.y - 2 * b, 0, q.x, q.y - 2 * b, r); g.addColorStop(0, `rgba(226,150,104,${.34 * (1 - b) * (.3 + .7 * I)})`); g.addColorStop(1, 'rgba(226,150,104,0)'); x.fillStyle = g; x.fillRect(q.x - r, q.y - r - 2 * b, 2 * r, 2 * r); } });
  }
  function gunGolge(x, h, w) { // güneşten uzayan yumuşak gölge (sağa, arkaya)
    if (I < .12) return; x.save(); x.transform(1, -.2, .0, .3, 0, 0); const g = x.createLinearGradient(0, 0, h, 0); g.addColorStop(0, `rgba(20,6,3,${.42 * I})`); g.addColorStop(1, 'rgba(20,6,3,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(h / 2, 0, h / 2, w, 0, 0, 7); x.fill(); x.restore();
  }
  /* ilk açılışta sahnenin ihtiyacı olan resimler önden istenir */
  /* ---------- metan gölü: ıslak kum kıyı, göğü yansıtan koyu sıvı, dipten parıltı, kabarcık, kıyıda gerçek kayalar ---------- */
  function gol(x, px, py, rx, ry, ts, o) {
    const t = ts / 1000, k0 = .8, blob = (k, dy) => { x.beginPath(); for (let i = 0; i <= 72; i++) { const th = i / 72 * 6.2832, f = 1 + .13 * Math.sin(3 * th + 1.1) + .07 * Math.sin(5 * th + 2.3) + .03 * Math.sin(11 * th), g = 1 + .22 * Math.sin(2 * th + .4) + .1 * Math.sin(4 * th + 1), X = Math.cos(th) * rx * f * k + Math.sin(th) * ry * .5, Y = Math.sin(th) * ry * k0 * g * k + (dy || 0); i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.closePath(); };
    const [r, g, b] = renk.map(v => v / 255), R = (a, c, d, al) => `rgba(${a * r | 0},${c * g | 0},${d * b | 0},${al})`;
    x.save(); x.translate(px, py); x.lineJoin = 'round';
    for (let i = 0; i < 9; i++) { blob(1.17 - i * .018, 2.4 - i * .25); x.fillStyle = R(58, 24, 15, .085 + i * .012); x.fill(); } /* ıslak kum, kıyıya doğru koyulaşır */
    blob(1.012, -1.6); x.fillStyle = R(26, 10, 8, .9); x.fill(); /* kıyı basamağının gölgesi */
    blob(1, 0); const s = x.createLinearGradient(0, -ry, 0, ry); s.addColorStop(0, R(196, 124, 104, 1)); s.addColorStop(.16, R(118, 78, 82, 1)); s.addColorStop(.45, R(34, 40, 54, 1)); s.addColorStop(1, R(9, 20, 28, 1)); x.fillStyle = s; x.fill();
    x.save(); blob(1, 0); x.clip();
    /* karşı kıyının titreşen yansıması */ for (let i = 0; i < 8; i++) { const y = -ry * (.86 - i * .1), a = .2 * (1 - i / 8); x.fillStyle = R(170, 88, 58, a); x.beginPath(); x.ellipse(Math.sin(i * 2.7) * rx * .3 + 5 * Math.sin(t * .7 + i), y, rx * (.6 + .3 * Math.sin(i * 1.7)), 1.5 + i * .25, 0, 0, 7); x.fill(); }
    x.globalCompositeOperation = 'lighter';
    [[-.5, .1, .5], [.12, .34, .42], [.58, .02, .38]].forEach(([u, v, q], i) => { x.save(); x.translate(u * rx, v * ry); x.scale(1, .42); hale(x, 0, 0, rx * q, [40, 190, 175], (.16 + .2 * geceK) * (.75 + .25 * Math.sin(t * .8 + i * 2.1))); x.restore(); });
    /* ince dalga ışıltısı */ for (let i = 0; i < 26; i++) { const u = r01(i + 3), v = r01(i + 77), y = (-.8 + 1.65 * v) * ry, X = (u * 2 - 1) * rx * .95 + Math.sin(t * .5 + i) * 7, a = Math.max(0, Math.sin(t * 1.1 + i * 2.4)) * .3 * (.35 + .65 * I); if (a < .02) continue; const L = (10 + 22 * r01(i + 40)) * (.55 + .6 * v); x.fillStyle = css([255, 214, 186], a); x.beginPath(); x.ellipse(X, y, L, .55 + .5 * v, 0, 0, 7); x.fill(); }
    x.globalCompositeOperation = 'source-over';
    /* kabarcık halkaları */ for (let i = 0; i < 4; i++) { const u = (t * .24 + i * .29) % 1, n = Math.floor(t * .24 + i * .29) * 7 + i, X = (r01(n) * 1.5 - .75) * rx, Y = (r01(n + 50) * 1.1 - .4) * ry; x.strokeStyle = css([215, 235, 235], .34 * (1 - u)); x.lineWidth = .9; x.beginPath(); x.ellipse(X, Y, 2 + u * 17, .8 + u * 5.6, 0, 0, 7); x.stroke(); if (u < .16) { x.fillStyle = css([225, 245, 240], .6); x.beginPath(); x.arc(X, Y - .8, 1.5, 0, 7); x.fill(); } }
    if (o.altin) { const k = .5 + .5 * Math.sin(t * 1.6); hale(x, o.altin * rx * .24, ry * .3, 14, [253, 224, 130], .35 + .5 * k * k); }
    x.restore();
    blob(1, 0); x.lineWidth = o.yakin ? 2 : o.dus ? 2.6 : 1.1; x.strokeStyle = o.yakin ? `rgba(180,235,225,${.4 + .3 * Math.sin(t * 3)})` : o.dus ? `rgba(251,191,36,${.62 + .22 * Math.sin(t * 1.6)})` : css([246, 190, 150], .16 + .2 * I); if (o.dus && !o.yakin) { x.save(); x.lineWidth = 7; x.strokeStyle = 'rgba(251,191,36,.2)'; x.stroke(); x.restore(); } x.stroke();
    /* kıyı kayaları: arkadakiler küçük, öndekiler büyük */ [[-.86, -.72, 1, .5], [-.2, -1.04, 7, .5], [.52, -.95, 3, .46], [.98, -.52, 8, .55], [-1.16, .1, 4, .72], [1.17, .3, 2, .78], [-.72, 1.06, 9, .8], [.1, 1.16, 7, .75], [.7, 1.03, 5, .82]].forEach(([u, v, n, q]) => { x.save(); x.translate(u * rx, v * ry * .92); x.scale(q, q); ciz(x, 'kaya' + n); x.restore(); });
    /* yüzeyde sürünen metan sisi */ for (let i = 0; i < 4; i++) { const w = rx * 2.4, X = ((t * (5 + i * 1.6) + i * w * .27) % w) - w / 2, a = .13 * Math.cos(X / w * Math.PI); x.save(); x.translate(X, (-.55 + i * .36) * ry); x.scale(1, .2); hale(x, 0, 0, rx * .42, mix([190, 205, 215], [255, 200, 170], I * .5), a); x.restore(); }
    x.restore();
  }
  function onden() { ['zemin', 'dag1', 'dag2', 'bulut', 'gezegen', 'uydu', 'av_t', 'av_s', 'av_a', 'av_tb', 'av_sb', 'av_ab', 'roket', 'roket_i', 'lamba', 'lamba_i', 'rotor', 'ev1', 'ev1_i', 'bahce1', 'bahce1_i', 'kristal1', 'kristal2', 'kristal3', 'kristal1_i', 'kristal2_i', 'kristal3_i'].forEach(al); for (let i = 1; i < 10; i++) al('kaya' + i); }
  setTimeout(onden, 900);
  window.K3 = { al, gun, ciz, yapi, daglar, zemin, gol, bulutlar, gokCisim, ruzgar, kahraman, izler, gunGolge, hale, hazirMi, onden, gece: () => geceK, isik: () => I, CER, renkle: c => c.map((v, i) => v * renk[i] / 255) };
})();
