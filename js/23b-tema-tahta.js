/* ColoniX — mağaza blok temaları (Neon / Buz / Kristal / CX): tahta zemini, çerçevesi, ızgara çizgisi ve oyun ekranının arka planı.
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil).
   Resimler ilk kullanımda bir kez çizilir; kare başına ek yük yoktur. Tema kimliği js/17 __temaParam().id. */
(function () {
  const ADLAR = { neon: 0, buz: 1, kr: 2, cx: 6 };
  const CIZGI = { neon: 'rgba(60,235,255,.17)', buz: 'rgba(190,232,255,.15)', kr: 'rgba(226,190,255,.15)', cx: 'rgba(127,245,223,.13)' };
  const onb = {};
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const dikey = (x, H, d) => { const g = x.createLinearGradient(0, 0, 0, H); d.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  const isik = (x, X, Y, R, c0, c1) => { const g = x.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, c0); g.addColorStop(1, c1); x.fillStyle = g; x.fillRect(X - R, Y - R, R * 2, R * 2); };
  const cokgen = (x, n, dolgu) => { x.beginPath(); n.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fillStyle = dolgu; x.fill(); };
  /* parlayan neon tüp: geniş hale + renkli gövde + beyaz çekirdek */
  const tup = (x, yol, renk, k) => { x.save(); x.lineCap = x.lineJoin = 'round'; x.shadowColor = renk; x.shadowBlur = k * 5; x.strokeStyle = renk; x.lineWidth = k; x.beginPath(); yol(); x.stroke(); x.stroke(); x.shadowBlur = 0; x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = k * .32; x.beginPath(); yol(); x.stroke(); x.restore(); };
  /* dallanan buz çatlağı */
  const catlak = (x, r, X, Y, a, boy, kal, der) => { let px = X, py = Y; const n = 5; for (let i = 0; i < n; i++) { const nx = px + Math.cos(a) * boy / n, ny = py + Math.sin(a) * boy / n; x.lineWidth = Math.max(.6, kal * (1 - i / n)); x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke(); px = nx; py = ny; a += (r() - .5) * .8; if (der && r() < .6) catlak(x, r, px, py, a + (r() < .5 ? -1 : 1) * (.5 + r() * .6), boy * .45, kal * .55, der - 1); } };
  const sarkit = (x, X, w, h, us, al) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, us); g.addColorStop(1, al); cokgen(x, [[X - w / 2, 0], [X + w / 2, 0], [X + w * .08, h * .72], [X, h], [X - w * .1, h * .66]], g); cokgen(x, [[X - w * .3, 0], [X - w * .1, 0], [X - w * .05, h * .7]], 'rgba(255,255,255,.35)'); };
  /* altıgen kristal çubuğu: üç yüzü farklı ışık alır, ucu kesik */
  const kristal = (x, X, Y, w, h, a, t, sf) => {
    x.save(); x.translate(X, Y); x.rotate(a); const R = (l, s = 62) => `hsla(${t},${s}%,${l}%,${sf})`, u = h * .8;
    cokgen(x, [[-w / 2, 0], [-w * .18, 0], [-w * .18, -u * .94], [-w / 2, -u]], R(58)); cokgen(x, [[-w * .18, 0], [w * .22, 0], [w * .22, -u * .94], [-w * .18, -u * .94]], R(42)); cokgen(x, [[w * .22, 0], [w / 2, 0], [w / 2, -u], [w * .22, -u * .94]], R(24));
    cokgen(x, [[-w / 2, -u], [-w * .18, -u * .94], [w * .04, -h]], R(80)); cokgen(x, [[-w * .18, -u * .94], [w * .22, -u * .94], [w * .04, -h]], R(64)); cokgen(x, [[w * .22, -u * .94], [w / 2, -u], [w * .04, -h]], R(36));
    x.strokeStyle = `rgba(255,236,200,${.4 * sf})`; x.lineWidth = Math.max(1, w * .025); x.beginPath(); x.moveTo(-w * .18, 0); x.lineTo(-w * .18, -u * .94); x.lineTo(w * .04, -h); x.stroke(); x.restore();
  };
  const TAHTA = {
    neon(x, W, H) {
      x.fillStyle = dikey(x, H, [[0, '#0b0730'], [.55, '#080520'], [1, '#160632']]); x.fillRect(0, 0, W, H);
      isik(x, 0, H * .2, W * .7, 'rgba(0,200,255,.20)', 'rgba(0,200,255,0)'); isik(x, W, H * .78, W * .8, 'rgba(255,40,200,.22)', 'rgba(255,40,200,0)');
      const s = 46; x.lineWidth = 1.5; for (let j = 0; j * s * .866 < H + s; j++) for (let i = 0; i * s * 3 < W + s * 2; i++) { const X = i * s * 3 + (j % 2 ? s * 1.5 : 0), Y = j * s * .866; x.strokeStyle = `rgba(120,120,255,${.05 + .06 * Math.abs(Math.sin(i * 3 + j))})`; x.beginPath(); for (let k = 0; k < 6; k++) x.lineTo(X + Math.cos(k * Math.PI / 3) * s, Y + Math.sin(k * Math.PI / 3) * s); x.closePath(); x.stroke(); }
      const m = 15, L = 130; tup(x, () => { x.moveTo(m, m + L); x.lineTo(m, m + 24); x.lineTo(m + 24, m); x.lineTo(m + L, m); }, '#19e3ff', 6); tup(x, () => { x.moveTo(W - m, H - m - L); x.lineTo(W - m, H - m - 24); x.lineTo(W - m - 24, H - m); x.lineTo(W - m - L, H - m); }, '#19e3ff', 6);
      tup(x, () => { x.moveTo(W - m - L, m); x.lineTo(W - m - 24, m); x.lineTo(W - m, m + 24); x.lineTo(W - m, m + L); }, '#ff2fd0', 6); tup(x, () => { x.moveTo(m + L, H - m); x.lineTo(m + 24, H - m); x.lineTo(m, H - m - 24); x.lineTo(m, H - m - L); }, '#ff2fd0', 6);
    },
    buz(x, W, H) {
      const r = rng(77); x.fillStyle = dikey(x, H, [[0, '#1c5480'], [.4, '#0f3558'], [1, '#0a2340']]); x.fillRect(0, 0, W, H);
      isik(x, W * .3, H * .2, W * .8, 'rgba(150,220,255,.22)', 'rgba(150,220,255,0)'); isik(x, W * .8, H * .85, W * .6, 'rgba(90,190,255,.18)', 'rgba(90,190,255,0)');
      for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(220,245,255,${.05 + r() * .14})`; x.beginPath(); x.arc(r() * W, r() * H, 1 + r() * 5, 0, 6.3); x.fill(); }
      x.strokeStyle = 'rgba(205,240,255,.30)'; [[0, H * .42, .1], [W, H * .3, 2.8], [W * .3, H, -1.2], [W, H * .8, 3.5]].forEach(q => catlak(x, r, q[0], q[1], q[2], W * .62, 4.5, 2));
      [[0, 0, W, 'y'], [0, H, W, 'a']].forEach(q => { for (let i = 0; i < 60; i++) { const X = r() * W, R = 14 + r() * 36; isik(x, X, q[1], R, 'rgba(235,250,255,.35)', 'rgba(235,250,255,0)'); } });
      for (let i = 0; i < 90; i++) { const R = 12 + r() * 26; isik(x, r() < .5 ? 0 : W, r() * H, R, 'rgba(235,250,255,.32)', 'rgba(235,250,255,0)'); }
      for (let i = 0; i < 17; i++) sarkit(x, (i + .2 + r() * .6) * W / 17, 20 + r() * 20, 34 + r() * 92, 'rgba(238,251,255,.85)', 'rgba(130,205,245,.25)');
    },
    kr(x, W, H) {
      const r = rng(4242), N = 7, M = 9, P = []; x.fillStyle = '#170a30'; x.fillRect(0, 0, W, H);
      for (let j = 0; j <= M; j++) { P.push([]); for (let i = 0; i <= N; i++) P[j].push([(i + (i && i < N ? (r() - .5) * .7 : 0)) * W / N, (j + (j && j < M ? (r() - .5) * .7 : 0)) * H / M]); }
      const yuz = (a, b, c) => { const kn = 1 - Math.min(1, Math.hypot((a[0] + b[0] + c[0]) / 3 / W - .5, (a[1] + b[1] + c[1]) / 3 / H - .5) * 1.5), l = 13 + r() * 9 + (1 - kn) * 13; cokgen(x, [a, b, c], `hsl(${266 + r() * 34},${46 + r() * 16}%,${l}%)`); x.strokeStyle = 'rgba(236,205,255,.13)'; x.lineWidth = 1.5; x.stroke(); };
      for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = P[j][i], b = P[j][i + 1], c = P[j + 1][i], d = P[j + 1][i + 1]; if (r() < .5) { yuz(a, b, c); yuz(b, d, c); } else { yuz(a, b, d); yuz(a, d, c); } }
      isik(x, W * .25, H * .12, W * .6, 'rgba(255,214,140,.20)', 'rgba(255,214,140,0)');
      [[0, 0, 2.36], [W, 0, -2.36], [0, H, .78], [W, H, -.78]].forEach(q => { for (let i = -2; i <= 2; i++) kristal(x, q[0], q[1], 34 + r() * 16, 80 + r() * 60, q[2] + i * .3, i % 2 ? 42 : 278, .8); });
    },
    cx(x, W, H) { // Kapı taşı: koyu bazalt, ortasında on parçalı halkanın oyması, köşelerde altın bağlar
      const r = rng(119); x.fillStyle = dikey(x, H, [[0, '#0c1626'], [.5, '#0a2029'], [1, '#070d1a']]); x.fillRect(0, 0, W, H);
      for (let i = 0; i < 420; i++) { x.fillStyle = `rgba(${r() < .5 ? '150,190,205' : '0,0,8'},${.03 + r() * .06})`; x.fillRect(r() * W, r() * H, 1 + r() * 5, 1 + r() * 3); }
      isik(x, W / 2, H / 2, W * .72, 'rgba(45,212,191,.20)', 'rgba(45,212,191,0)'); x.save(); x.translate(W / 2, H / 2); x.scale(1, .87); halka(x, 0, 0, W * .38, .34); x.restore(); /* tahta uzun: halka yuvarlak görünsün */
      [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]].forEach(([X, Y, a, b]) => { cokgen(x, [[X, Y], [X + a * 96, Y], [X + a * 60, Y + b * 22], [X + a * 22, Y + b * 60], [X, Y + b * 96]], '#a8741f'); cokgen(x, [[X, Y], [X + a * 82, Y], [X + a * 54, Y + b * 14], [X + a * 14, Y + b * 54], [X, Y + b * 82]], '#efc25f'); });
    }
  };
  /* on parçalı Kapı halkası */
  function halka(x, X, Y, R, al) { x.save(); x.globalAlpha = al; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + .05, b = a + Math.PI / 5 - .1; x.strokeStyle = '#2f4a57'; x.lineWidth = R * .27; x.beginPath(); x.arc(X, Y, R, a, b); x.stroke(); x.strokeStyle = '#d9a441'; x.lineWidth = R * .035; x.beginPath(); x.arc(X, Y, R * 1.15, a, b); x.stroke(); x.beginPath(); x.arc(X, Y, R * .85, a, b); x.stroke(); x.save(); x.shadowColor = '#5eead4'; x.shadowBlur = 18; x.strokeStyle = '#7ff5df'; x.lineWidth = R * .03; x.beginPath(); x.arc(X, Y, R, a + .1, b - .1); x.stroke(); x.restore(); } x.restore(); }
  const FON = {
    cx(x, W, H) { // açık Kapı ve ardındaki yeni dünya
      const r = rng(1190); x.fillStyle = dikey(x, H, [[0, '#03060f'], [.5, '#06202b'], [1, '#050a16']]); x.fillRect(0, 0, W, H);
      for (let i = 0; i < 320; i++) { x.fillStyle = `rgba(${r() < .7 ? '225,245,255' : '255,225,160'},${.15 + r() * .7})`; x.beginPath(); x.arc(r() * W, r() * H, .7 + r() * 1.5, 0, 6.3); x.fill(); }
      isik(x, W * .5, H * .5, W * .95, 'rgba(45,212,191,.34)', 'rgba(45,212,191,0)'); halka(x, W / 2, H * .5, W * .62, .8);
      const D = window.cxDunya && cxDunya(); if (D) x.drawImage(D, W * .18, H * .87 - W * .32, W * .64, W * .64); isik(x, W * .5, H * .06, W * .5, 'rgba(255,214,120,.16)', 'rgba(255,214,120,0)');
    },
    neon(x, W, H) { // ufukta neon halkalı gezegen, altta ışıklı enerji ızgarası
      const r = rng(9), u = H * .7; x.fillStyle = dikey(x, H, [[0, '#05031c'], [.4, '#150848'], [.7, '#4a0f73'], [.71, '#0a0420'], [1, '#120430']]); x.fillRect(0, 0, W, H);
      for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${r() < .5 ? '170,240,255' : '255,190,245'},${.2 + r() * .7})`; x.beginPath(); x.arc(r() * W, r() * u, .8 + r() * 1.6, 0, 6.3); x.fill(); }
      isik(x, W * .5, u, W * .75, 'rgba(255,60,200,.5)', 'rgba(255,60,200,0)');
      const R = W * .34; x.save(); x.beginPath(); x.rect(0, 0, W, u); x.clip(); x.beginPath(); x.arc(W / 2, u - R * .1, R, 0, 6.3); x.fillStyle = dikey(x, u, [[.5, '#25e6ff'], [.75, '#9a4dff'], [1, '#ff2fb8']]); x.fill(); x.fillStyle = 'rgba(16,4,52,.92)'; for (let i = 0; i < 8; i++) x.fillRect(0, u - R * .02 - i * R * .13, W, R * (.075 - i * .008)); x.restore();
      x.save(); x.beginPath(); x.rect(0, u, W, H - u); x.clip(); for (let i = -14; i <= 14; i++) tup(x, () => { x.moveTo(W / 2 + i * 26, u); x.lineTo(W / 2 + i * 170, H); }, 'rgba(25,227,255,.75)', 2); for (let i = 0; i < 11; i++) { const y = u + (H - u) * Math.pow(i / 10, 2); tup(x, () => { x.moveTo(0, y); x.lineTo(W, y); }, 'rgba(255,47,208,.8)', 2 + i * .15); } x.restore();
      tup(x, () => { x.moveTo(14, H * .04); x.lineTo(14, H * .34); x.lineTo(34, H * .36); x.lineTo(34, H * .52); }, '#19e3ff', 7); tup(x, () => { x.moveTo(W - 14, H * .1); x.lineTo(W - 14, H * .4); x.lineTo(W - 34, H * .42); x.lineTo(W - 34, H * .56); }, '#ff2fd0', 7);
    },
    buz(x, W, H) { // donmuş vadi: kutup ışığı, buz sırtları, tavandan sarkıtlar
      const r = rng(31); x.fillStyle = dikey(x, H, [[0, '#06182f'], [.45, '#12507c'], [.72, '#6fb8dc'], [1, '#0f3a5c']]); x.fillRect(0, 0, W, H);
      for (let i = 0; i < 150; i++) { x.fillStyle = `rgba(255,255,255,${.2 + r() * .6})`; x.beginPath(); x.arc(r() * W, r() * H * .45, .8 + r() * 1.6, 0, 6.3); x.fill(); }
      for (let k = 0; k < 3; k++) for (let i = 0; i < W; i += 5) { const y = H * (.2 + k * .07) + Math.sin(i / 90 + k * 2) * 60, b = 150 + Math.sin(i / 37 + k) * 60, g = x.createLinearGradient(0, y - b, 0, y); g.addColorStop(0, 'rgba(90,255,215,0)'); g.addColorStop(1, `rgba(${k === 1 ? '120,200,255' : '110,255,215'},.20)`); x.fillStyle = g; x.fillRect(i, y - b, 5, b); }
      [[.60, .13, '#8fcbe8', '#4d93bb'], [.70, .15, '#c4e8f7', '#4287b3'], [.83, .13, '#effaff', '#2c6b97']].forEach(([t, g, a, b]) => { let X = -60; while (X < W + 60) { const w = 110 + r() * 150, h = H * g * (.5 + r() * .7), T = H * t + H * .05, px = X + w * (.35 + r() * .3); cokgen(x, [[X - 30, T], [px, T - h], [px + w * .12, T]], a); cokgen(x, [[px, T - h], [X + w + 40, T], [px + w * .12, T]], b); X += w * .7; } x.fillStyle = dikey(x, H, [[t, b], [1, '#0d3352']]); x.fillRect(0, H * t + H * .049, W, H); });
      x.strokeStyle = 'rgba(215,243,255,.4)'; for (let i = 0; i < 6; i++) catlak(x, r, r() * W, H * (.9 + r() * .08), r() * 6.3, 260, 4, 2);
      for (let i = 0; i < 15; i++) sarkit(x, (i + r()) * W / 15, 36 + r() * 40, 60 + r() * 190, 'rgba(228,248,255,.9)', 'rgba(110,190,235,.3)');
      for (let i = 0; i < 130; i++) isik(x, r() * W, r() * H, 3 + r() * 6, 'rgba(255,255,255,.75)', 'rgba(255,255,255,0)');
    },
    kr(x, W, H) { // jeot mağarası: mor kaya, ametist ve altın kristal kümeleri
      const r = rng(5150); x.fillStyle = dikey(x, H, [[0, '#0d0520'], [.5, '#341458'], [1, '#12062a']]); x.fillRect(0, 0, W, H);
      isik(x, W * .5, H * .5, W * .95, 'rgba(214,120,255,.42)', 'rgba(214,120,255,0)'); isik(x, W * .6, H * .56, W * .5, 'rgba(255,206,120,.30)', 'rgba(255,206,120,0)');
      const kume = (X, Y, a, n, b, sf) => { const s = []; for (let i = 0; i < n; i++) s.push((r() - .5) * 1.7); s.sort((p, q) => Math.abs(q) - Math.abs(p)).forEach(d => kristal(x, X + d * b * .35, Y, b * (.16 + r() * .14), b * (1.15 - Math.abs(d) * .6) * (.7 + r() * .5), a + d * .62, r() < .22 ? 40 : 268 + r() * 34, sf)); };
      for (let i = 0; i < 5; i++) kume(W * i / 4, H * .86, 0, 7, 230, .45);
      [[-10, .16, 1.75], [W + 10, .26, -1.6], [-10, .5, 1.45], [W + 10, .6, -1.45]].forEach(q => kume(q[0], H * q[1], q[2], 9, 230, .95));
      [[W * .1, 330], [W * .5, 230], [W * .92, 350]].forEach(q => kume(q[0], H + 20, 0, 11, q[1], 1)); [[W * .2, 170], [W * .75, 200]].forEach(q => kume(q[0], -16, Math.PI, 9, q[1], .95));
      for (let i = 0; i < 70; i++) isik(x, r() * W, r() * H, 3 + r() * 7, 'rgba(255,240,210,.9)', 'rgba(255,220,255,0)');
    }
  };
  const url = (tur, id) => { const k = tur + id; if (!onb[k]) { const [c, x] = tur === 'T' ? tuval(720, 960) : tuval(780, 1688); (tur === 'T' ? TAHTA : FON)[id](x, c.width, c.height); onb[k] = c.toDataURL('image/jpeg', .86); } return onb[k]; };
  const fon = document.createElement('div'); fon.id = 'temaFon'; kasaEl.insertBefore(fon, kasaEl.firstChild);
  document.head.insertAdjacentHTML('beforeend', `<style>#temaFon{position:absolute;inset:0;z-index:0;display:none;background-size:cover;background-position:center;pointer-events:none}
.tahta-cerceve[data-tema]{background:var(--tema-zemin) center/100% 100% no-repeat #0a0a22!important}
.tahta-cerceve[data-tema=neon].cerceve-guvenli{border-color:#27e6ff!important;box-shadow:0 0 0 2px rgba(255,47,208,.75),0 0 26px rgba(39,230,255,.6)!important}
.tahta-cerceve[data-tema=buz].cerceve-guvenli{border-color:#d9f4ff!important;box-shadow:0 0 0 2px rgba(110,190,235,.8),0 0 24px rgba(190,236,255,.55)!important}
.tahta-cerceve[data-tema=kr].cerceve-guvenli{border-color:#f0cf86!important;box-shadow:0 0 0 2px rgba(150,80,220,.85),0 0 24px rgba(214,130,255,.5)!important}
.tahta-cerceve[data-tema=cx].cerceve-guvenli{border-color:#e8b248!important;box-shadow:0 0 0 2px rgba(45,212,191,.8),0 0 24px rgba(94,234,212,.5)!important}</style>`);
  let son = '';
  window.temaTahtaUygula = function () {
    const tm = window.__temaParam ? __temaParam() : null, id = tm ? tm.id : '';
    if (id !== son) {
      son = id; window.__temaCizgi = CIZGI[id] || null; if (window.__blokOnbSil) __blokOnbSil();
      if (id) { tahtaCerceve.style.setProperty('--tema-zemin', `url(${url('T', id)})`); tahtaCerceve.dataset.tema = id; fon.style.backgroundImage = `url(${url('F', id)})`; }
      else { delete tahtaCerceve.dataset.tema; tahtaCerceve.style.removeProperty('--tema-zemin'); fon.style.backgroundImage = ''; }
    }
    const g = document.getElementById('ekranGame'); fon.style.display = id && g && !g.classList.contains('katman-kapali') ? 'block' : 'none';
  };
  /* mağaza önizlemesi: temanın kendi tahtası üstünde kendi blokları */
  window.temaOnizle = function (tema) {
    const id = Object.keys(ADLAR).find(k => GOR[ADLAR[k]][3] === tema); if (!id) return ''; const k = 'O' + id;
    if (!onb[k]) { const [c, x] = tuval(192, 192), kk = v3.kuf.tema; const [b, bx] = tuval(720, 960); TAHTA[id](bx, 720, 960); x.drawImage(b, 0, 0, 720, 720, 0, 0, 192, 192);
      try { v3.kuf.tema = tema; [['O', 0, 3], ['H', 1, 3], ['H', 2, 3], ['C', 3, 3], ['O', 0, 2], ['O', 1, 2], ['C', 3, 2]].forEach(([e, i, j]) => kristalTasCiz(x, 4 + i * 46, 6 + j * 46, 46, e, 1)); } finally { v3.kuf.tema = kk; }
      onb[k] = c.toDataURL('image/jpeg', .88); }
    return onb[k];
  };
  ekranKanca('tema-fonu', _s => function () { const r = _s.apply(this, arguments); try { temaTahtaUygula(); } catch (e) { hataKaydi(e, 'tema-fon'); } return r; });
  { const _k = kuflariUygula; kuflariUygula = function () { const r = _k.apply(this, arguments); try { temaTahtaUygula(); } catch (e) { hataKaydi(e, 'tema'); } return r; }; }
  try { temaTahtaUygula(); } catch (e) { hataKaydi(e, 'tema'); }
})();
