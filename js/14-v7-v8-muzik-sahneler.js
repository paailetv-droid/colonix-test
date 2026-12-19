/* ColoniX — v7/v8: piyano müzik, ses/titreşim düzeltmeleri, sinematik sahneler
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* ===== v7: PİYANO ODAKLI İNTERSTELLAR MÜZİĞİ ===== */
mzSentez = function (mod) {
  const SR = 22050, as = mod === 'menu' ? 0.55 : 0.22, per = mod === 'menu' ? 8 : 16, L = Math.round(4 * per * as * SR), buf = new Float32Array(L), P = PROG[mod], T = 6.2832;
  const pia = (f, t0, dur, v) => {
    const n0 = Math.round(t0 * SR), n = Math.round(Math.min(dur, 3.2) * SR), H = f > 700 ? 3 : 5, ps = [];
    for (let h = 1; h <= H; h++) ps.push([T * f * h * Math.sqrt(1 + 0.0004 * h * h), 1 / Math.pow(h, 1.2), (3.4 / dur) * (1 + 0.7 * (h - 1))]);
    for (let i = 0; i < n; i++) { const t = i / SR; let s = 0; for (const [w, a, d] of ps) s += a * Math.sin(w * t) * Math.exp(-d * t); buf[(n0 + i) % L] += v * Math.min(1, t * 500) * s; }
  };
  const org = (f, t0, dur, v) => { const n0 = Math.round(t0 * SR), n = Math.round(dur * SR), a = dur * .4; for (let i = 0; i < n; i++) { const t = i / SR, e = t < a ? t / a : (dur - t) / (dur - a); buf[(n0 + i) % L] += v * e * (Math.sin(T * f * t) + .3 * Math.sin(2 * T * f * t)); } };
  const OR = mod === 'menu' ? [0, 1, 2, 1, 3, 2, 1, 2] : [0, 1, 2, 3, 2, 1, 2, 3];
  for (let n = 0; n < 4 * per; n++) {
    const ak = P[Math.floor(n / per) % 4], k = n % per, t = n * as;
    if (k === 0) { ak.forEach((p, i) => org(HZ(p), t, per * as + 1, .03)); pia(HZ(ak[0] - 24), t, mod === 'menu' ? 4.4 : 3, .3); pia(HZ(ak[3]), t, 4, .2); }
    if (mod === 'menu') { if (k === 4) pia(HZ(ak[2] + 12), t, 3, .12); pia(HZ(ak[OR[k]]), t, 2.6, .1); }
    else { pia(HZ(ak[OR[k % 8]] + (k >= 8 ? 12 : 0)), t, .9, .11); if (k % 4 === 0) pia(HZ(ak[0] - 12), t, 1.2, .2); }
  }
  const out = new Float32Array(L), y = [[.37, .4], [.53, .36], [.71, .3]].map(([d, g]) => { const dl = Math.round(d * SR), z = new Float32Array(L); for (let ps = 0; ps < 3; ps++) for (let i = 0; i < L; i++) z[i] = buf[i] + g * z[(i - dl + L) % L]; return z; });
  let pk = 0; for (let i = 0; i < L; i++) { out[i] = buf[i] * .65 + (y[0][i] + y[1][i] + y[2][i]) * .27; pk = Math.max(pk, Math.abs(out[i])); }
  for (let i = 0; i < L; i++) out[i] *= .85 / (pk || 1);
  return { f: out, SR };
};


/* ===== v8: SES/TİTREŞİM DÜZELTMELERİ + YENİ JINGLE + SİNEMATİK SAHNELER ===== */
(function () {
  const P = SicakOrgMuzikMotoru.prototype, T = Math.PI * 2;
  document.head.insertAdjacentHTML('beforeend', '<style>.kozmos-kasa{padding-top:max(8px,env(safe-area-inset-top))!important;padding-bottom:max(10px,env(safe-area-inset-bottom))!important}</style>');
  const vp = document.querySelector('meta[name=viewport]'); if (vp) vp.content += ',viewport-fit=cover';

  /* 1) Butonlardan sızan sesi kes: kilit açma artık nota çalmaz */
  const sessiz = (fn) => function (...a) { const o = this.orgNotalariCikar; this.orgNotalariCikar = () => {}; try { return fn.apply(this, a); } finally { this.orgNotalariCikar = o; } };
  P.kilidiAcVeCal = sessiz(P.kilidiAcVeCal);
  P.ayarDegistir = sessiz(P.ayarDegistir);

  /* 2) Efekt + titreşim (efekt kapalıyken bile titreşim ayrı çalışır) */
  const _ef = P.efektCal, HP = { kaydir: 5, dondur: 9, yerles: 14 };
  P.efektCal = function (t) {
    if (t === 'tik') { if (this.ayarlar.efekt) { this.kilidiAcVeCal(); this.orgNotalariCikar(1318.5, .05, .05, false); } this.titret(4); return; }
    _ef.call(this, t); if (HP[t]) this.titret(HP[t]);
  };
  document.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('button')) muzikMotoru.efektCal('tik'); }, { passive: true });

  /* iOS Safari navigator.vibrate desteklemez: gizli "switch" checkbox hilesiyle haptik tık (iOS 17.4+) */
  const lab = document.createElement('label'); lab.setAttribute('aria-hidden', 'true'); lab.style.cssText = 'position:fixed;left:0;top:0;opacity:.01;pointer-events:none;z-index:-1;transform:scale(.5);transform-origin:0 0';
  const inp = document.createElement('input'); inp.type = 'checkbox'; inp.setAttribute('switch', ''); lab.appendChild(inp); const ekle = () => { if (!lab.isConnected && document.body) document.body.appendChild(lab); }; ekle(); document.addEventListener('DOMContentLoaded', ekle); ['pointerdown', 'touchstart', 'click'].forEach(o => document.addEventListener(o, ekle, { capture: true, passive: true }));
  const tikla = () => { try { lab.click(); } catch (e) { hataKaydi(e); } };
  /* iOS dokunsal vuruşu yalnızca kullanıcı dokunuşunun hemen ardından çalışır: son dokunuştan >1,2 sn geçtiyse vuruşu sıraya al, sonraki dokunuşta ver */
  let sonJest = 0, bekleyen = null; const jest = () => { sonJest = performance.now(); if (bekleyen) { const k = bekleyen; bekleyen = null; muzikMotoru.titret(k); } };
  ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click', 'keydown'].forEach(o => document.addEventListener(o, jest, { capture: true, passive: true }));
  const iosVur = a => { let t = 0; a.forEach((d, i) => { if (i % 2 === 0) { if (t === 0) tikla(); else setTimeout(tikla, t); if (d >= 25) setTimeout(tikla, t + 55); if (d >= 70) setTimeout(tikla, t + d * .5); } t += d; }); };
  window.__titreCoz = { iosVur, bekleyen: () => bekleyen };
  P.titret = function (k) {
    if (!this.ayarlar.titresim) return;
    const a = Array.isArray(k) ? k : [k];
    try { const H = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Haptics; if (H && H.vibrate) { H.vibrate({ duration: Math.max(15, a[0]) }); return; } } catch (e) { hataKaydi(e); }
    if (typeof navigator.vibrate === 'function') { try { if (navigator.vibrate(a.map((d, i) => i % 2 === 0 ? Math.max(15, d) : d))) return; } catch (e) { hataKaydi(e); } } // Android: çok kısa vuruşlar hissedilmez → en az 15 ms
    if (!/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)) return;
    return; // iPhone Safari: titreşim desteği yok (buton kaldırıldı); mağaza sürümünde Capacitor Haptics kullanılır
  };

  /* Uygulama arka plana gidince müzik dursun */
  document.addEventListener('visibilitychange', () => {
    ['menu', 'oyun'].forEach(k => { const t = MA[k]; if (t && t.el) { if (document.hidden) t.el.pause(); else if (muzikMotoru.ayarlar.muzik && MA.acik) t.el.play().catch(() => {}); } });
    if (!document.hidden && muzikMotoru.ctx) muzikMotoru.ctx.resume().catch(() => {});
  });

  /* 3) YENİ JINGLE: celesta + sıcak pad + bas; menü sakin/umutlu (Re majör), oyun tempolu (La minör) */
  const mzBuild = function (mod, cb) {
    const SR = 22050, menu = mod === 'menu', uf = v3.kuf && v3.kuf.muzik === 'ufuk', tr = uf ? -5 : 0;
    const bpm = menu ? (uf ? 60 : 72) : (uf ? 92 : 104), b = 60 / bpm, e = b / 2, L = Math.round(8 * 4 * b * SR), buf = new Float32Array(L);
    const F = n => 440 * Math.pow(2, (n + tr - 69) / 12);
    const jobs = [], add = (t0, d, fn) => jobs.push(() => { const n0 = Math.round(t0 * SR), n = Math.round(d * SR); for (let i = 0; i < n; i++) buf[(n0 + i) % L] += fn(i / SR); });
    const pno = (n, t0, d, v) => { const f = F(n); add(t0, d, t => v * Math.min(1, t * 120) * Math.exp(-3.2 * t / Math.min(d, 2.5)) * (Math.sin(T * f * t) + .5 * Math.sin(T * 2 * f * t) * Math.exp(-t * 2) + .22 * Math.sin(T * 3 * f * t) * Math.exp(-t * 4))); };
    const pad = (n, t0, d, v) => { const f = F(n), a = d * .35; add(t0, d, t => v * (t < a ? t / a : Math.max(0, (d - t) / (d - a))) * (Math.sin(T * f * 1.003 * t) + Math.sin(T * f * .997 * t) + .5 * Math.sin(T * f * 2.003 * t) + .25 * Math.sin(T * f * 3 * t))); };
    const drone = (n, t0, d, v) => { const f = F(n); add(t0, d, t => v * Math.sin(Math.PI * Math.min(1, t / d)) * (Math.sin(T * f * t) + .4 * Math.sin(T * 2 * f * t))); };
    const bass = (n, t0, d, v) => { const f = F(n); add(t0, d, t => v * Math.min(1, t * 300) * Math.exp(-4 * t / d) * (Math.sin(T * f * t) + .3 * Math.sin(T * f * 2 * t))); };
    const kick = (t0, v) => add(t0, .22, t => v * Math.exp(-t * 20) * Math.sin(T * (45 * t + 2.5 * (1 - Math.exp(-t * 30)))));
    const hat = (t0, v) => { let p = 0; add(t0, .05, t => { const r = Math.random() * 2 - 1, o = r - p; p = r; return v * o * Math.exp(-t * 90); }); };
    const CH = [[50, 57, 62, 65, 38], [46, 53, 57, 62, 34], [53, 57, 60, 64, 41], [48, 55, 60, 64, 36], [50, 57, 62, 65, 38], [46, 53, 57, 62, 34], [55, 58, 62, 65, 43], [57, 61, 64, 67, 33]];
    const MEL = [[[0, 74, 2], [2, 76, 1], [3, 74, 1]], [[0, 77, 2], [2, 74, 2]], [[0, 72, 2], [2, 77, 1], [3, 76, 1]], [[0, 79, 3], [3, 76, 1]], [[0, 74, 2], [2, 81, 2]], [[0, 81, 2], [2, 79, 1], [3, 77, 1]], [[0, 79, 2], [2, 77, 1], [3, 74, 1]], [[0, 76, 2], [2, 73, 2]]];
    const AR = [0, 1, 2, 3, 2, 1, 2, 3];
    for (let br = 0; br < 8; br++) {
      const c = CH[br], t = br * 4 * b;
      [.055, .05, .045, .04].forEach((v, i) => pad(c[i], t, 4 * b + .8, v)); drone(c[4], t, 4 * b + .5, menu ? .3 : .22);
      if (menu) {
        for (let k = 0; k < 8; k++) pno(c[AR[k]] + 12, t + k * e, 1.6, .05);
        MEL[br].forEach(([bt, n, du]) => pno(n, t + bt * b, du * b + 1, .2));
      } else {
        for (let k = 0; k < 16; k++) pno(c[AR[k % 8]] + 12, t + k * b / 4, .5, .05);
        for (let k = 0; k < 8; k++) { const tt = t + k * e; bass(c[4] + (k % 4 === 3 ? 12 : 0), tt, e * .95, .22); if (k % 2 === 0) kick(tt, .45); else hat(tt, .08); }
        if (br >= 4) MEL[br].forEach(([bt, n, du]) => pno(n, t + bt * b, du * b + .6, .12));
      }
    }
    const slice = (list, done) => { const t0 = Date.now(); while (list.length && Date.now() - t0 < 25) list.shift()(); if (list.length) setTimeout(() => slice(list, done), 0); else done(); };
    const mix = () => {
      const dls = [[.37, .42], [.53, .38], [.79, .32]], R = dls.map(() => new Float32Array(L)), steps = [], out = new Float32Array(L);
      dls.forEach(([d, g], ri) => { const dl = Math.round(d * SR), z = R[ri]; for (let p = 0; p < 3; p++) for (let st = 0; st < L; st += 60000) steps.push(() => { for (let i = st; i < Math.min(L, st + 60000); i++) z[i] = buf[i] + g * z[(i - dl + L) % L]; }); });
      steps.push(() => { let pk = 0; for (let i = 0; i < L; i++) { out[i] = buf[i] * .55 + (R[0][i] + R[1][i] + R[2][i]) * .32; pk = Math.max(pk, Math.abs(out[i])); } for (let i = 0; i < L; i++) out[i] *= .85 / (pk || 1); });
      slice(steps, () => cb({ f: out, SR }));
    };
    slice(jobs, mix);
  };
  /* Müzik üretimi artık arka planda, parça parça: sayfa donmaz */
  /* iOS: ses elemanı ilk dokunuşta SESSİZ bir dosyayla "kilidi açılır"; gerçek müzik hazır olunca aynı elemanın kaynağı değişir ve dokunuş beklemeden çalar */
  const SIL = wavUrl({ f: new Float32Array(800), SR: 8000 });
  maHazirla = function (k) {
    if (MA[k]) return;
    const t = { s: { f: new Float32Array(1), SR: 8000 }, el: null, node: null, g: null, vol: 0, ready: false };
    try { t.el = new Audio(SIL); t.el.loop = true; t.el.volume = 0; t.el.preload = 'auto'; t.el.onerror = () => { if (t.ready) t.el = null; }; } catch (e) { t.el = null; }
    MA[k] = t;
    mzBuild(k, s => { t.s = s; t.ready = true; if (t.el) { t.el.src = wavUrl(s); t.el.loop = true; t.el.load(); } if (k === 'menu') maHazirla('oyun'); });
  };
  ['menu', 'oyun'].forEach(k => { if (MA[k]) { if (MA[k].el) MA[k].el.pause(); MA[k] = null; } MA['p' + k] = 0; });
  if (MA.acik) { maHazirla('menu'); maHazirla('oyun'); maKilit(); }
  /* Müzik dosyalarını dokunuştan ÖNCE hazırla: dokunuşta sadece play() çağrılsın (iOS kilidi) */
  maHazirla('menu');

  /* 4) SİNEMATİK ALT YAPI: yıldız/samanyolu, dokulu gezegen, parlama, film efekti */
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const TX = {};
  function fbmTex(w, h, fn) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'), im = q.createImageData(w, h), G = 64, g = Array.from({ length: G * G }, () => rnd());
    const nz = (u, v, Pd) => { const X = Math.floor(u), Y = Math.floor(v), s = a => a * a * (3 - 2 * a), p = (i, j) => g[(((j % G) + G) % G) * G + (((i % Pd) + Pd) % Pd)], a = s(u - X), bb = s(v - Y); return (p(X, Y) * (1 - a) + p(X + 1, Y) * a) * (1 - bb) + (p(X, Y + 1) * (1 - a) + p(X + 1, Y + 1) * a) * bb; };
    const fb = (x, y) => { let s = 0, a = .5, t = 0; for (let o = 0; o < 5; o++) { const f = 4 << o; s += a * nz(x * f, y * f / 2, f); t += a; a /= 2; } return s / t; };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = (j * w + i) * 4, k = fn(fb(i / w, j / h), j / h); im.data[o] = k[0]; im.data[o + 1] = k[1]; im.data[o + 2] = k[2]; im.data[o + 3] = k[3] === undefined ? 255 : k[3]; }
    q.putImageData(im, 0, 0); return c;
  }
  function texHazirla() {
    if (TX.b) return;
    TX.b = fbmTex(256, 128, n => { const k = Math.min(1, Math.max(0, (n - .3) * 2.2)); return [90 + k * 110, 55 + k * 75, 35 + k * 45]; });
    TX.l = fbmTex(256, 128, (n, y) => { if (Math.abs(y - .5) * 2 > .86) return [235, 242, 250]; if (n < .5) { const d = n / .5; return [10 + d * 30, 50 + d * 70, 110 + d * 90]; } const h = (n - .5) * 2; return h > .62 ? [150, 140, 125] : [40 + h * 90, 110 + h * 20, 45 + h * 20]; });
    TX.c = fbmTex(256, 128, n => [255, 255, 255, Math.min(220, Math.max(0, (n - .5) * 3.2) * 255)]);
  }
  function fondo(x, W, H, t) {
    const w = Math.ceil(W * 1.2), h = Math.ceil(H * 1.2);
    if (!TX.bg || TX.bg.width !== w || TX.bg.height !== h) {
      const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.fillStyle = '#02030a'; q.fillRect(0, 0, w, h);
      for (let i = 0; i < 2; i++) { const X = w * (.3 + i * .4), Y = h * (.7 - i * .4), g = q.createRadialGradient(X, Y, 0, X, Y, w * .6); g.addColorStop(0, i ? 'rgba(70,40,120,.22)' : 'rgba(30,70,130,.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(0, 0, w, h); }
      for (let i = 0; i < 1400; i++) { const u = rnd(), off = (rnd() + rnd() + rnd() - 1.5) * h * .16; q.fillStyle = `rgba(${(200 + rnd() * 55) | 0},${(190 + rnd() * 50) | 0},255,${rnd() * .22})`; q.fillRect(u * w, h * (.85 - .7 * u) + off, 1.2, 1.2); }
      for (let i = 0; i < 420; i++) { const r = rnd(); q.fillStyle = r > .9 ? '#ffe9c4' : r > .5 ? '#cfe0ff' : '#fff'; q.globalAlpha = .3 + rnd() * .7; q.beginPath(); q.arc(rnd() * w, rnd() * h, (r > .97 ? 2.2 : r > .85 ? 1.4 : .9) / 1.2, 0, T); q.fill(); }
      TX.bg = c;
    }
    x.drawImage(TX.bg, -W * .1 - Math.sin(t * .05) * W * .04, -H * .1 - t * H * .003);
  }
  function gezegenCiz(x, cx, cy, R, rot, rev, nA) {
    texHazirla(); const S = Math.ceil(2 * R), W2 = S * 2, ox = (((rot % 1) + 1) % 1) * W2;
    const tex = (q, img, X, Y, al) => { q.globalAlpha = al; q.drawImage(img, X - ox, Y, W2, S); q.drawImage(img, X - ox + W2, Y, W2, S); q.globalAlpha = 1; };
    x.save(); x.beginPath(); x.arc(cx, cy, R, 0, T); x.clip(); tex(x, TX.b, cx - R, cy - R, 1);
    if (rev > 0) {
      if (!TX.oc || TX.oc.width !== S) { TX.oc = document.createElement('canvas'); TX.oc.width = TX.oc.height = S; }
      const q = TX.oc.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, S, S); tex(q, TX.l, 0, 0, 1); tex(q, TX.c, 0, 0, .55);
      const g = q.createRadialGradient(R * .75, R * 1.15, 0, R * .75, R * 1.15, Math.max(1, rev * S * 1.25)); g.addColorStop(0, '#000'); g.addColorStop(.8, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
      q.globalCompositeOperation = 'destination-in'; q.fillStyle = g; q.fillRect(0, 0, S, S); q.globalCompositeOperation = 'source-over'; x.drawImage(TX.oc, cx - R, cy - R);
    }
    const sh = x.createRadialGradient(cx - R * .5, cy - R * .45, R * .1, cx - R * .3, cy - R * .3, R * 1.9); sh.addColorStop(0, 'rgba(0,0,12,0)'); sh.addColorStop(.5, 'rgba(0,0,12,.18)'); sh.addColorStop(1, 'rgba(0,0,10,.94)'); x.fillStyle = sh; x.fillRect(cx - R, cy - R, S, S);
    if (nA > 0) { x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 46; i++) { x.fillStyle = `rgba(255,200,110,${nA * .9})`; x.fillRect(cx + R * (.1 + .8 * ((i * 53) % 97) / 97), cy + R * (-.2 + .9 * ((i * 29) % 89) / 89), 2, 2); } }
    x.restore();
    x.save(); x.globalCompositeOperation = 'lighter'; const at = x.createRadialGradient(cx, cy, R * .9, cx, cy, R * 1.16), a = .18 + .7 * rev; at.addColorStop(0, 'rgba(90,170,255,0)'); at.addColorStop(.35, `rgba(110,185,255,${a * .8})`); at.addColorStop(1, 'rgba(60,120,255,0)'); x.fillStyle = at; x.beginPath(); x.arc(cx, cy, R * 1.16, 0, T); x.fill(); x.restore();
  }
  function flare(x, W, H, sx, sy, a) {
    x.save(); x.globalCompositeOperation = 'lighter';
    const g = x.createRadialGradient(sx, sy, 0, sx, sy, W * .5); g.addColorStop(0, `rgba(255,244,214,${.9 * a})`); g.addColorStop(.12, `rgba(255,190,90,${.35 * a})`); g.addColorStop(1, 'rgba(255,140,40,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const gx = W / 2 - sx, gy = H / 2 - sy; [[.35, .05, '120,180,255'], [.7, .09, '255,170,90'], [1.1, .04, '160,255,200']].forEach(([k, r, c]) => { x.fillStyle = `rgba(${c},${.18 * a})`; x.beginPath(); x.arc(sx + gx * k, sy + gy * k, W * r, 0, T); x.fill(); });
    x.fillStyle = `rgba(255,230,190,${.35 * a})`; x.fillRect(0, sy - 1, W, 2); x.restore();
  }
  function sinema(x, W, H, k) {
    const v = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.65)'); x.fillStyle = v; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .07})`; x.fillRect(Math.random() * W, Math.random() * H, 1.5, 1.5); }
    const bh = H * .06 * (k === undefined ? 1 : k); x.fillStyle = '#000'; x.fillRect(0, 0, W, bh); x.fillRect(0, H - bh, W, bh);
  }

  /* 5) KAZANMA: cansız gezegende yaşamın başlaması (12 sn) */
  yasamSahnesiCiz = function (dt) {
    const d = oyunDurumu; if (d.aktifEkran !== 'life') return;
    d.yasamGecen = Math.min(d.yasamSure, d.yasamGecen + dt); const t = d.yasamGecen, yz = Math.round(t / d.yasamSure * 100);
    document.getElementById('yasamZamanEtiket').textContent = `${t.toFixed(1)} / 12.0 sn`;
    document.getElementById('yasamYuzdeDeger').textContent = yz; document.getElementById('yasamIlerlemeCubuk').style.width = yz + '%';
    document.getElementById('yasamAciklamaYazi').textContent = t < 3 ? '1/4 • Cansız, sessiz bir dünya… yaklaşıyoruz' : t < 6 ? '2/4 • İlk kıvılcım: atmosfer ve okyanuslar uyanıyor' : t < 9 ? '3/4 • Kıtalar yeşeriyor, bulutlar oluşuyor' : '4/4 • Gece tarafında ilk şehir ışıkları: yaşam başladı!';
    const W = yasamTuval.width, H = yasamTuval.height, x = yasamCtx; fondo(x, W, H, t);
    const z = Math.min(1, t / 4), R = Math.min(W, H) * (.2 + .2 * z * z * (3 - 2 * z)) * (t > 10 ? 1 - .06 * (t - 10) : 1), cx = W * .5 - W * .06 * (1 - z), cy = H * .4;
    gezegenCiz(x, cx, cy, R, t * .012, Math.max(0, Math.min(1, (t - 3) / 4.5)), Math.max(0, Math.min(1, (t - 8) / 2)));
    const sp = Math.max(0, 1 - Math.abs(t - 3.2) / 1.2); if (sp > 0) { x.save(); x.globalCompositeOperation = 'lighter'; const g = x.createRadialGradient(cx - R * .25, cy + R * .15, 0, cx - R * .25, cy + R * .15, R * .5 * sp + 2); g.addColorStop(0, `rgba(255,255,255,${sp})`); g.addColorStop(1, 'rgba(120,255,180,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore(); }
    flare(x, W, H, W * .12, H * .12, .5 + .5 * Math.min(1, t / 12) + (t > 6 && t < 7 ? .4 * (1 - Math.abs(t - 6.5) * 2) : 0));
    sinema(x, W, H);
  };

  /* 6) KAYBETME: gezegenin kara deliğe çekilmesi (6.5 sn) */
  const BH = { key: null, st: [], tr: [] };
  karaDelikSahnesiCiz = function (dt) {
    const d = oyunDurumu; if (d.aktifEkran !== 'blackhole') return;
    d.karaDelikGecen = Math.min(d.karaDelikSure, d.karaDelikGecen + dt); const t = d.karaDelikGecen;
    document.getElementById('karaDelikSayacYazi').textContent = `Olay Ufku Vakumu: ${t.toFixed(1)} / ${d.karaDelikSure.toFixed(1)} sn`;
    const W = karaDelikTuval.width, H = karaDelikTuval.height, x = karaDelikCtx, cx = W / 2, cy = H * .4, M = Math.max(W, H);
    if (BH.key !== d.karaDelikParcaciklar) { BH.key = d.karaDelikParcaciklar; BH.tr = []; BH.st = Array.from({ length: 260 }, () => ({ a: rnd() * T, r: .15 + rnd() * 1.1, s: .3 + rnd() * 1.2 })); }
    texHazirla(); const R = Math.min(W, H) * (.07 + .03 * Math.min(1, t / 6.5)), shk = t > 4.5 ? (t - 4.5) * 2.2 : 0;
    x.save(); x.translate((Math.random() - .5) * shk, (Math.random() - .5) * shk); x.fillStyle = '#010104'; x.fillRect(-20, -20, W + 40, H + 40);
    BH.st.forEach(s => {
      s.a += dt * s.s * (.25 / (s.r + .1)); s.r -= dt * (.01 + .08 * t / 6.5) * s.s; if (s.r < .03) s.r = 1.2;
      const rr = s.r * M * .6, px = cx + Math.cos(s.a) * rr, py = cy + Math.sin(s.a) * rr, l = Math.min(14, 3 + 6 / (s.r + .2));
      x.strokeStyle = `rgba(210,225,255,${Math.min(1, s.r * 3) * .8})`; x.lineWidth = 1.1; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.sin(s.a) * l, py - Math.cos(s.a) * l); x.stroke();
    });
    const disk = (a0, a1, sc, w) => { for (let k = 0; k < 9; k++) { const rx = R * (1.5 + k * .33) * sc, al = .55 - k * .05, g = x.createLinearGradient(cx - rx, 0, cx + rx, 0); g.addColorStop(0, `rgba(255,${225 - k * 8},${150 - k * 12},${al})`); g.addColorStop(1, `rgba(200,${70 + k * 6},20,${al * .35})`); x.strokeStyle = g; x.lineWidth = R * w; x.beginPath(); x.ellipse(cx, cy, rx, rx * .22, 0, a0, a1); x.stroke(); } };
    x.save(); x.globalCompositeOperation = 'lighter'; disk(Math.PI, T, 1, .13);
    const hl = x.createRadialGradient(cx, cy, R, cx, cy, R * 4.2); hl.addColorStop(0, 'rgba(255,150,50,.45)'); hl.addColorStop(1, 'rgba(255,100,20,0)'); x.fillStyle = hl; x.beginPath(); x.arc(cx, cy, R * 4.2, 0, T); x.fill(); x.restore();
    x.fillStyle = '#000'; x.beginPath(); x.arc(cx, cy, R, 0, T); x.fill();
    x.save(); x.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 6; k++) { const rr = R * (1.12 + k * .2); x.strokeStyle = `rgba(255,${200 - k * 12},${120 - k * 14},${.5 - k * .07})`; x.lineWidth = R * .1; x.beginPath(); x.arc(cx, cy, rr, Math.PI * 1.02, Math.PI * 1.98); x.stroke(); x.beginPath(); x.arc(cx, cy, rr * .93, .1, Math.PI - .1); x.stroke(); }
    x.strokeStyle = 'rgba(255,245,225,.9)'; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, R * 1.03, 0, T); x.stroke(); disk(0, Math.PI, 1, .13); x.restore();
    /* çekilen gezegen: spiral + gelgit gerilmesi */
    const u = Math.min(1, t / 5.3);
    if (u < .97) {
      const ang = .5 + u * u * 5.5, rr = W * .42 * Math.pow(1 - u, 1.4) + R * 1.2, px = cx + Math.cos(ang) * rr, py = cy + Math.sin(ang) * rr * .45, st = 1 + u * 3.5, pr = W * .07 * (1 - u * .8);
      BH.tr.push([px, py]); if (BH.tr.length > 40) BH.tr.shift();
      x.save(); x.globalCompositeOperation = 'lighter'; x.lineWidth = 3; BH.tr.forEach((p, i) => { if (i) { x.strokeStyle = `rgba(255,150,60,${i / BH.tr.length * .5})`; x.beginPath(); x.moveTo(BH.tr[i - 1][0], BH.tr[i - 1][1]); x.lineTo(p[0], p[1]); x.stroke(); } }); x.restore();
      x.save(); x.translate(px, py); x.rotate(Math.atan2(cy - py, cx - px)); x.scale(st, 1 / (1 + st * .2)); gezegenCiz(x, 0, 0, pr, t * .05, 0, 0); x.restore();
    }
    x.restore();
    if (t > 5.4) { x.fillStyle = `rgba(0,0,0,${Math.min(1, (t - 5.4) / 1.1)})`; x.fillRect(0, 0, W, H); }
    x.fillStyle = `rgba(120,0,10,${.14 * Math.min(1, t / 5)})`; x.fillRect(0, 0, W, H); sinema(x, W, H, .8);
    if (t >= (window.__bhKartSn || 3.2)) { const kart = document.getElementById('karaDelikSonucKart'); if (kart && kart.classList.contains('katman-kapali')) { kart.classList.remove('katman-kapali'); kart.classList.add('katman-acik'); } }
  };

  /* 7) Açılış videosuna sinema efekti + güneş parlaması */
  const _ic = introCiz;
  introCiz = function (t) { _ic(t); const c = document.getElementById('introKanvas'), x = c.getContext('2d'); flare(x, c.width, c.height, c.width * .85, c.height * .12, .5); sinema(x, c.width, c.height, .9); };
})();
