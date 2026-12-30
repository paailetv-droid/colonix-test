/* ColoniX — arazideki GÖLET çizimi. Yanına gidince ya da dokununca tek düğme: "Metan Dalışı" (js/37w-sualti.js).
   Eski Su altı arşivi ("Dalış yap", mandallar, Zaman İpi) kullanıcı isteğiyle tamamen kaldırıldı (30 Ara). Eski kayıtlardaki v3.ars verisi okunmaz, silinmez. */
(function () {
  'use strict';
  const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let q = Math.imul(s ^ s >>> 15, 1 | s); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
  window.golCiz = function (x, px, py, rx, ry, ts, yakin, su, gece, cur) {
    if (window.K3 && K3.hazirMi()) { const gd = window.gazDurum ? gazDurum() : null; K3.gol(x, px, py, rx, ry, ts, { yakin, dus: gd && gd.seviye !== 'normal', altin: 0 }); return; }
    // Gezegenin kendi göleti: simetrik değil, uzunlamasına dağınık, koyu ve gizemli. Mavi değil; parıltısı gezegen paletinden süzülür.
    const t = ts / 1000, r = rng(11), tin = su.map(v => Math.round(v * .35 + 18));
    const blob = (k, oy) => { x.beginPath(); for (let i = 0; i <= 56; i++) { const th = i / 56 * 6.2832, f = 1 + .2 * Math.sin(3 * th + 1.1) + .13 * Math.sin(5 * th + 2.3) + .07 * Math.sin(9 * th + .4), g = 1 + .3 * Math.sin(2 * th + .4) + .16 * Math.sin(4 * th + 1) + .08 * Math.sin(7 * th), X = Math.cos(th) * rx * f * k + Math.sin(th) * ry * .9, Y = Math.sin(th) * ry * g * k + (oy || 0) + Math.cos(th * 2) * 1.2; i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.closePath(); };
    x.save(); x.translate(px, py); x.rotate(-.045);
    // çatlak, kurumuş çevre
    blob(1.2, 3); x.fillStyle = 'rgba(28,20,26,.55)'; x.fill(); blob(1.09, 2); x.fillStyle = 'rgba(58,46,62,.38)'; x.fill();
    x.strokeStyle = 'rgba(15,10,16,.5)'; x.lineWidth = 1; for (let k = 0; k < 7; k++) { const a = r() * 6.28, d = rx * (1.05 + r() * .22); x.beginPath(); x.moveTo(Math.cos(a) * d, Math.sin(a) * d * .3 + 3); x.lineTo(Math.cos(a + .1) * (d + 9 + r() * 12), Math.sin(a + .1) * (d + 9) * .3 + 4 + r() * 3); x.stroke(); }
    // su: çok koyu, hafif yeşilimsi-mor
    blob(1, 0); const g = x.createLinearGradient(-rx, -ry, rx * .6, ry * 1.4); g.addColorStop(0, `rgb(${tin[0] * .35 | 0},${tin[1] * .5 + 8 | 0},${tin[2] * .45 + 10 | 0})`); g.addColorStop(.55, '#050c14'); g.addColorStop(1, '#0b0715'); x.fillStyle = g; x.fill();
    x.save(); blob(1, 0); x.clip();
    // derinden gelen soluk parıltılar (biyolüminesans)
    x.globalCompositeOperation = 'lighter';
    [[-.55, -.1, .32], [.1, .25, .24], [.6, -.2, .28]].forEach(([ux, uy, q], k) => { const a = .1 + .12 * (.5 + .5 * Math.sin(t * .8 + k * 2.1)), gx = ux * rx, gy = uy * ry, R = rx * q, gr = x.createRadialGradient(gx, gy, 0, gx, gy, R); gr.addColorStop(0, `rgba(${Math.min(255, su[0] + 60)},${Math.min(255, su[1] + 90)},${Math.min(255, su[2] + 70)},${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.beginPath(); x.ellipse(gx, gy, R, R * .5, 0, 0, 7); x.fill(); });
    // altından süzülen gölge (büyük bir şey geçiyor gibi)
    { const u = ((t * .045) % 1.6) - .3, gx = (u * 2 - 1) * rx; x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(0,0,0,.34)'; x.beginPath(); x.ellipse(gx, ry * .15, rx * .22, ry * .38, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(gx - rx * .28, ry * .2, rx * .1, ry * .2, 0, 0, 7); x.fill(); }
    x.globalCompositeOperation = 'source-over';
    // yavaş, düzensiz halkalar
    for (let k = 0; k < 3; k++) { const ph = ((t * .22 + k * .37) % 1), cx = (k - 1) * rx * .5 + Math.sin(k * 4) * 10; x.strokeStyle = `rgba(190,215,230,${.16 * (1 - ph)})`; x.lineWidth = 1; x.beginPath(); x.ellipse(cx, ry * (.1 - k * .2), 4 + ph * rx * .3, 1.5 + ph * ry * .5, 0, 0, 7); x.stroke(); }
    // nadir, soğuk kıvılcım
    for (let k = 0; k < 6; k++) { const a = .5 + .5 * Math.sin(t * 2.2 + k * 2.9); const qx = (r() - .5) * rx * 1.6, qy = (r() - .5) * ry * 1.4; if (a > .92) { x.fillStyle = `rgba(210,235,245,${a * .55})`; x.fillRect(qx, qy, 1.6, 1.6); } }
    // gün hakkı varsa suyun derininde soluk bir altın parıltı
    if (cur && golDurum().dal) { const k = .5 + .5 * Math.sin(t * 1.6), gx = ((gunNo() % 5) - 2) * rx * .24; x.fillStyle = `rgba(253,224,130,${.14 + .4 * k * k})`; x.beginPath(); x.arc(gx, ry * .12, 1.8 + k * 1.6, 0, 7); x.fill(); }
    x.restore();
    if (gece) { blob(1, 0); x.fillStyle = 'rgba(2,4,24,.25)'; x.fill(); }
    // kıyı çizgisi: ince, karanlık; yaklaşınca soluk bir nabız
    blob(1, 0); { const gd = window.gazDurum ? gazDurum() : null, dus = gd && gd.seviye !== 'normal'; x.strokeStyle = yakin ? `rgba(180,235,225,${.35 + .3 * Math.sin(t * 3)})` : dus ? `rgba(251,191,36,${.62 + .22 * Math.sin(t * 1.6)})` : 'rgba(160,150,175,.3)'; x.lineWidth = yakin ? 1.8 : dus ? 2.6 : 1; if (dus && !yakin) { x.save(); x.shadowColor = 'rgba(251,191,36,.7)'; x.shadowBlur = 8; x.stroke(); x.restore(); } else x.stroke(); }
    // simetrik olmayan, yabancı süs: kırık dallar, çıkıntılı koyu kayalar, ince kristaller
    for (let k = 0; k < 5; k++) { const a = r() * 6.28, d = 1.12 + r() * .12, ex = Math.cos(a) * rx * d, ey = Math.sin(a) * ry * d * 1.3 + 3, w = 3 + r() * 8; x.fillStyle = k % 2 ? '#2a2630' : '#3a3440'; x.beginPath(); x.moveTo(ex - w, ey + 2); x.lineTo(ex - w * .3, ey - w * 1.1); x.lineTo(ex + w * .6, ey - w * .5); x.lineTo(ex + w, ey + 2); x.closePath(); x.fill(); }
    x.strokeStyle = '#3a2f33'; x.lineWidth = 1.6; x.lineCap = 'round'; [[-rx * 1.15, 2, -.9], [rx * .95, ry * 1.3, .5], [-rx * .2, -ry * 1.5, -1.5]].forEach(([ex, ey, a]) => { x.beginPath(); x.moveTo(ex, ey); x.lineTo(ex + Math.cos(a) * 14, ey + Math.sin(a) * 14); x.lineTo(ex + Math.cos(a + .6) * 22, ey + Math.sin(a + .6) * 20); x.moveTo(ex + Math.cos(a) * 8, ey + Math.sin(a) * 8); x.lineTo(ex + Math.cos(a - .7) * 16, ey + Math.sin(a - .7) * 14); x.stroke(); });
    [[-rx * .72, -ry * 1.25, 12], [rx * .55, -ry * 1.1, 8], [rx * 1.08, ry * .4, 10]].forEach(([ex, ey, h], k) => { const p = .5 + .5 * Math.sin(t * 1.3 + k * 2); x.fillStyle = `rgba(${Math.min(255, su[0] + 40)},${Math.min(255, su[1] + 80)},${Math.min(255, su[2] + 60)},${.35 + .35 * p})`; x.beginPath(); x.moveTo(ex - 2, ey); x.lineTo(ex, ey - h); x.lineTo(ex + 2.4, ey); x.closePath(); x.fill(); });
    // yüzeyde sürünen sis
    for (let k = 0; k < 4; k++) { const mx = ((t * 6 * (.6 + k * .2) + k * 90) % (rx * 3)) - rx * 1.5, my = -ry * (.2 + k * .25) - 3, a = .07 + .03 * Math.sin(t + k); x.fillStyle = `rgba(190,200,220,${a})`; x.beginPath(); x.ellipse(mx, my, rx * .5, ry * .55, 0, 0, 7); x.fill(); }
    x.restore();
  };
})();
