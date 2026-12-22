/* Pin'in mini yapay zekâsı: telefonda, internetsiz çalışan küçük bir dil modeli (4 katmanlı dönüştürücü, 4 bit).
   Soru → en olası konular [[id, olasılık] …]. Ağırlıklar: js/pin-ag.js (tools/pin-ai/egit2.py + aktar.py üretir), sohbet ilk açıldığında yüklenir.
   Temel model: paraphrase-multilingual-MiniLM-L12-v2 (Apache-2.0), Pin'in konularıyla yeniden eğitildi. Soru cihazdan çıkmaz. */
(function () {
  const H = 384, F = 1536, KF = 12, G4 = 64; let A = null, durum = 0, bekle = [];
  function temiz(s) { return String(s).replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase().replace(/[âàá]/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u').replace(/[^0-9a-zçğıöşü%+ ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function b64(s) { const b = atob(s), o = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) o[i] = b.charCodeAt(i); return o; }
  function kur(m) {
    const u = b64(m.d), dv = new DataView(u.buffer); let k = 0; const parca = new Map(); m.p.split('\n').forEach((x, i) => { if (x) parca.set(x, i + 1); });
    const f16 = h => { const s = h & 32768 ? -1 : 1, e = h >> 10 & 31, f = h & 1023; return e ? s * Math.pow(2, e - 25) * (1024 + f) : s * f * Math.pow(2, -24); };
    const fl = n => { const o = new Float32Array(n); for (let i = 0; i < n; i++, k += 2) o[i] = f16(dv.getUint16(k, true)); return o; };
    const q = (r, c) => { const s = fl(r * c / G4), v = new Int8Array(r * c); for (let i = 0; i < r * c; i += 2) { const b = u[k++]; v[i] = (b & 15) - 8; v[i + 1] = (b >> 4) - 8; } return { r, c, s, v }; }; // 4 bit → işaretli sayı
    const ac = x => { const o = new Float32Array(x.r * x.c); for (let i = 0; i < o.length; i++) o[i] = x.v[i] * x.s[i / G4 | 0]; return o; }; // katman ağırlıkları
    const kt = (r, c) => ({ r, c, w: ac(q(r, c)), b: fl(r) }), nm = () => ({ g: fl(H), b: fl(H) });
    const a = { id: m.id, parca, puan: fl(parca.size + 1), e: q(m.V, H), p: fl(48 * H), n: nm(), k: [] };
    for (let i = 0; i < m.L; i++) a.k.push({ q: kt(H, H), k: kt(H, H), v: kt(H, H), o: kt(H, H), n1: nm(), f1: kt(F, H), f2: kt(H, F), n2: nm() });
    a.cw = fl(a.id.length * H); a.cb = fl(a.id.length); return a;
  }
  function parcala(w, o) {
    const s = '▁' + w, n = s.length, B = new Array(n + 1).fill(-1e9), K = []; B[0] = 0;
    for (let i = 0; i < n; i++) { if (B[i] < -1e8) continue; for (let j = i + 1; j <= Math.min(n, i + 16); j++) { const p = A.parca.get(s.slice(i, j)), sc = p ? A.puan[p] : j === i + 1 ? -25 : null; if (sc !== null && B[i] + sc > B[j]) { B[j] = B[i] + sc; K[j] = [i, p ? p + 2 : 0]; } } }
    const t = []; for (let j = n; j > 0; j = K[j][0]) if (K[j][1]) t.push(K[j][1]); for (let i = t.length; i--;) o.push(t[i]);
  }
  function kod(q) { let o = []; temiz(q).split(' ').forEach(w => w && parcala(w, o)); return [1].concat(o.slice(0, 44), [2]); }
  function carp(m, x, n) { // x: n×c → n×r
    const { r, c, w, b } = m, o = new Float32Array(n * r);
    for (let t = 0; t < n; t++) for (let i = 0; i < r; i++) { let s0 = 0, s1 = 0, s2 = 0, s3 = 0; const a = i * c, d = t * c; for (let j = 0; j < c; j += 4) { s0 += w[a + j] * x[d + j]; s1 += w[a + j + 1] * x[d + j + 1]; s2 += w[a + j + 2] * x[d + j + 2]; s3 += w[a + j + 3] * x[d + j + 3]; } o[t * r + i] = s0 + s1 + s2 + s3 + b[i]; }
    return o;
  }
  function norm(l, x, n) { for (let t = 0; t < n; t++) { const d = t * H; let m = 0, v = 0; for (let i = 0; i < H; i++) m += x[d + i]; m /= H; for (let i = 0; i < H; i++) v += (x[d + i] - m) ** 2; v = 1 / Math.sqrt(v / H + 1e-12); for (let i = 0; i < H; i++) x[d + i] = (x[d + i] - m) * v * l.g[i] + l.b[i]; } return x; }
  function gelu(x) { const z = Math.abs(x) * Math.SQRT1_2, t = 1 / (1 + .3275911 * z), e = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-z * z); return .5 * x * (1 + (x < 0 ? -e : e)); }
  function vek(I) {
    const n = I.length, x = new Float32Array(n * H), D = H / KF, E = A.e;
    for (let t = 0; t < n; t++) for (let i = 0; i < H; i++) { const a = I[t] * H + i; x[t * H + i] = E.v[a] * E.s[a / G4 | 0] + A.p[t * H + i]; }
    norm(A.n, x, n); const s = new Float32Array(n);
    for (const l of A.k) {
      const q = carp(l.q, x, n), k = carp(l.k, x, n), v = carp(l.v, x, n), y = new Float32Array(n * H);
      for (let h = 0; h < KF; h++) for (let a = 0; a < n; a++) {
        let mx = -1e9, tp = 0; for (let b = 0; b < n; b++) { let z = 0; for (let i = h * D; i < (h + 1) * D; i++) z += q[a * H + i] * k[b * H + i]; s[b] = z / Math.sqrt(D); if (s[b] > mx) mx = s[b]; }
        for (let b = 0; b < n; b++) tp += s[b] = Math.exp(s[b] - mx); for (let b = 0; b < n; b++) { const g = s[b] / tp; for (let i = h * D; i < (h + 1) * D; i++) y[a * H + i] += g * v[b * H + i]; }
      }
      const o = carp(l.o, y, n); for (let i = 0; i < x.length; i++) x[i] += o[i]; norm(l.n1, x, n);
      const f = carp(l.f1, x, n); for (let i = 0; i < f.length; i++) f[i] = gelu(f[i]); const g = carp(l.f2, f, n); for (let i = 0; i < x.length; i++) x[i] += g[i]; norm(l.n2, x, n);
    }
    const r = new Float32Array(H); for (let i = 0; i < x.length; i++) r[i % H] += x[i] / n; return r;
  }
  function bul(q) {
    if (!A || !temiz(q)) return null; const v = vek(kod(q)), C = A.id.length, g = []; let mx = -1e9, tp = 0;
    for (let c = 0; c < C; c++) { let s = A.cb[c]; for (let i = 0; i < H; i++) s += A.cw[c * H + i] * v[i]; g.push(s); if (s > mx) mx = s; }
    for (let c = 0; c < C; c++) tp += g[c] = Math.exp(g[c] - mx); return g.map((s, c) => [A.id[c], s / tp]).sort((a, b) => b[1] - a[1]).slice(0, 4);
  }
  /* ilk açılışta bir kez yüklenir; yüklenemezse (eski önbellek, çevrimdışı) Pin eski kurallarıyla cevap verir */
  function yukle(cb) {
    if (cb) { if (durum > 1) return cb(!!A); bekle.push(cb); } if (durum) return; durum = 1; const bit = () => { durum = A ? 2 : 0; const b = bekle; bekle = []; b.forEach(f => f(!!A)); };
    const s = document.createElement('script'); s.src = 'js/pin-ag.js'; s.async = true; s.onerror = bit; s.onload = () => { try { A = kur(window.__pinAg); } catch (e) { A = null; } window.__pinAg = null; bit(); }; document.head.appendChild(s);
  }
  window.pinAi = { yukle, bul, kod, hazir: () => !!A, bekliyor: () => durum === 1 };
})();
