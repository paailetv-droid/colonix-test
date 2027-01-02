/* ColoniX — Mekik ziyaretleri: oyuncu 2-4 bölüm oynayıp koloniye girince, gökyüzünden bir uzay mekiği iner; başka bir koloniden
   (kurmaca) bir ziyaretçi çıkar. Karşılayınca yüz yüze sohbet (js/37e motoru) başlar; vedalaşınca mekik kalkar.
   • Zamanlama: bölüm sayacına göre (v3.zy.need = 2-4 bölüm), günde en çok 2 ziyaret, en az 1 yapı şart. Son 2 ziyaretçi tekrar gelmez.
   • Mekik/ziyaretçi arazide çizilir (js/25 ekNesneler kancası), dokununca/“Karşıla” ile yürünür. Ödül: +10 altın (+bağ 1).
   • Durum: v3.zy = { son, need, gun, n, bek:{k,gun}, onc:[k,k] }. Test: __zyTest.spawn(k), __zyDurum(). */
(function () {
  'use strict';
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (tr, en) => EN() ? en : tr;
  const SH = { x: 2010, y: 252 }, VP = { x: 2142, y: 272 }, GIR = { x: 2096, y: 276 };
  const ZY = () => { v3.zy = v3.zy || {}; const z = v3.zy; if (!(z.need >= 2)) z.need = 3; z.onc = z.onc || []; /* her 3 bölümde bir */ return z; };
  const bugun = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  let A = null; // canlı animasyon: { k, ph:'in'|'kapi'|'yuru'|'bekle'|'git'|'kalk', t0 }
  let karsila = false, hizli = false;
  const SUR = { in: 3200, kapi: 1100, yuru: 1500, git: 1200, kalk: 2600 };
  const api = () => window.__tls;
  const icerde = () => ['evIc', 'seraIc', 'suEkran'].some(id => { const q = document.getElementById(id); return !!q && getComputedStyle(q).display !== 'none'; }); // evde/serada/suda iken ziyaretçi sohbeti açılmaz: dışarıda karşılaşınca başlar
  const kolAcik = () => { const e = document.getElementById('kolEkran'); return !!e && e.style.display !== 'none' && !icerde(); };
  function baslat(k, atla) {
    const z = ZY(); z.bek = { k, gun: bugun(), ind: 1 }; A = { k, ph: atla ? 'bekle' : 'in', t0: performance.now() }; if (hizli) A.ph = 'bekle'; v3Yaz();
    if (!atla) { try { muzikMotoru.efektCal('saf'); muzikMotoru.titret([30, 60, 30]); } catch (e) { hataKaydi(e, 'zy-ses'); } try { toastGoster(t('🛸 Gökyüzünden bir uzay mekiği iniyor!', '🛸 A spaceship shuttle is descending!'), 'sky'); } catch (e) { hataKaydi(e, 'zy-toast'); } }
    try { window.__kolYenile && window.__kolYenile(); } catch (e) { hataKaydi(e, 'zy-yenile'); }
  }
  function sec() { const z = ZY(), K = Object.keys(api().KIM).filter(q => api().KIM[q].tip !== 'robot'), ad = K.filter(k => !z.onc.includes(k)); return ad[Math.floor(Math.random() * ad.length)]; }
  function kontrol() {
    if (!window.__zyZorla) return; /* mekik ziyaretçileri kapalı: yerine Bölüm 30+ uzaylı ziyaretçiler (js/37zz3-uzayli.js) */
    if (!api()) return; const z = ZY(), d = oyunDurumu, b = (window.__kolBilgi ? window.__kolBilgi() : { yapi: 0 });
    if (z.bek && z.bek.gun !== bugun()) { z.bek = null; A = null; v3Yaz(); } // ertesi güne bekleyen ziyaretçi kalmaz
    if (z.gun !== bugun()) { z.gun = bugun(); z.n = 0; }
    if (!z.bek && !A && z.n < 2) { if (z.son == null) z.son = 0; const hz = (d.bolumNo || 1) - z.son >= z.need && b.yapi >= 1; if (hz && !kolAcik()) { z.bek = { k: sec(), gun: bugun() }; v3Yaz(); try { toastGoster(t('🛸 Koloniye bir mekik indi.', '🛸 A shuttle landed at your colony.'), 'sky'); } catch (e) { hataKaydi(e, 'zy-t0'); } } }
    if (!kolAcik()) { return; }
    if (z.bek && !A) { A = { k: z.bek.k, ph: z.bek.ind ? 'bekle' : 'in', t0: performance.now() }; z.bek.ind = 1; if (hizli && A.ph === 'in') A.ph = 'bekle'; v3Yaz(); } // koloniye dönünce mekik hâlâ park halinde
    if (z.gun !== bugun()) { z.gun = bugun(); z.n = 0; }
    if (!z.bek && !A) { if (z.son == null) z.son = Math.max(0, (d.bolumNo || 1) - 1); const hazir = (d.bolumNo || 1) - z.son >= z.need && b.yapi >= 1; if (hazir && !document.getElementById('kolModal').style.display.includes('flex') && !document.getElementById('tlsEkran')) baslat(sec(), false); }
    if (A) { const now = performance.now(); if (hizli && A.ph !== 'bekle') { A.ph = A.ph === 'git' || A.ph === 'kalk' ? 'bitti' : 'bekle'; } const dur = SUR[A.ph]; if (dur && now - A.t0 > dur) { const sira = ['in', 'kapi', 'yuru']; const i = sira.indexOf(A.ph); if (i >= 0) { A.ph = sira[i + 1] || 'bekle'; A.t0 = now; if (A.ph === 'bekle') { try { window.__kolYenile && window.__kolYenile(); } catch (e) { hataKaydi(e, 'zy-y2'); } } } else if (A.ph === 'git') { A.ph = 'kalk'; A.t0 = now; } else if (A.ph === 'kalk') { A = null; try { window.__kolYenile && window.__kolYenile(); } catch (e) { hataKaydi(e, 'zy-y3'); } } } if (A && A.ph === 'bitti') { A = null; } }
    if (A && A.ph === 'bekle' && !A.oto && kolAcik() && !document.getElementById('tlsEkran') && !document.getElementById('kolModal').style.display.includes('flex')) { A.oto = true; window.zyKarsila(); } // mekik inince sohbet kendiliğinden başlar (düğme yok)
    if (karsila && A && A.ph === 'bekle' && window.__kolAv) { const av = window.__kolAv(); if (Math.abs(av.x - GIR.x) < 40 && Math.abs(av.y - GIR.y) < 22) { karsila = false; ac(); } }
  }
  setInterval(() => { try { kontrol(); } catch (e) { hataKaydi(e, 'zy-kontrol'); } }, 500);
  function ac() { if (!A || A.ph !== 'bekle' || document.getElementById('tlsEkran')) return; A.soh = 1; window.zyBalonSifirla(); api().sohbetAc(A.k, { ziyaret: true }); }
  window.zyKarsila = function () { if (!A || A.ph !== 'bekle') return; karsila = true; try { window.__kolGit(GIR.x, GIR.y); } catch (e) { hataKaydi(e, 'zy-git'); } if (hizli) ac(); };
  window.zyBitir = function (k) { window.zyBalonSifirla(); if (A) A.soh = 0; // sohbet vedayla bitti: ödül, mekik kalkar
    const z = ZY(), s = api().S().c[k]; s.bag = Math.min(10, s.bag + 1); s.zyGor = 0; oyunDurumu.altin += 10; z.son = oyunDurumu.bolumNo || 1; z.need = 2 + Math.floor(Math.random() * 2); z.hedVer = 0; z.n = (z.n || 0) + 1; z.onc = [k].concat(z.onc).slice(0, 2); z.bek = null; v3Yaz(); try { hudYenile(); } catch (e) { hataKaydi(e, 'zy-hud'); }
    try { toastGoster(t(`${api().KIM[k].ad} ayrıldı: +10 altın, bağ +1`, `${api().KIM[k].ad} left: +10 gold, bond +1`), 'emerald'); } catch (e) { hataKaydi(e, 'zy-t'); }
    try { window.hatiraVer && window.hatiraVer(k); } catch (e) { hataKaydi(e, 'zy-hatira'); }
    if (A) { A.ph = hizli ? 'bitti' : 'git'; A.t0 = performance.now(); } try { window.__kolYenile && window.__kolYenile(); } catch (e) { hataKaydi(e, 'zy-y4'); }
  };
  window.zyKart = () => ''; // karşılama düğmesi kaldırıldı: sohbet mekik inince kendiliğinden açılır; ziyaretçiye dokunarak yeniden açılır

  /* ---- konuşma balonları (en çok 39 karakter) ---- */
  const BMAX = 39, B = { q: [], c: null, o: null, yaz: 0, act: null };
  function parcala(m) { const cum = String(m).replace(/\s+/g, ' ').trim().split(/(?<=[.!?…])\s+/); if (cum.length > 1) return cum.reduce((a, q) => a.concat(parcala(q)), []); const w = String(m).replace(/\s+/g, ' ').trim().split(' '), out = []; let c = ''; w.forEach(x => { while (x.length > BMAX) { if (c) { out.push(c); c = ''; } out.push(x.slice(0, BMAX)); x = x.slice(BMAX); } if ((c + ' ' + x).trim().length > BMAX) { out.push(c); c = x; } else c = (c + ' ' + x).trim(); }); if (c) out.push(c); return out; }
  function siradaki() { if (B.act && performance.now() < B.act.bit) return; if (B.act) { B[B.act.k] = B.act; B.act = null; } const n = B.q.shift(); if (n) { n.t0 = performance.now(); n.bit = n.t0 + Math.max(1700, n.m.length * 55); B.act = n; B[n.k] = null; B.yaz = 0; } }
  window.zyBalon = (kim, m) => { if (kim === 'o') { B.q = []; if (B.act) B.act.bit = 0; } parcala(m).slice(0, 4).forEach(p => B.q.push({ k: kim, m: p })); siradaki(); };
  window.zyYaz = v => { B.yaz = v; };
  window.zyBalonSifirla = () => { B.q = []; B.c = B.o = B.act = null; B.yaz = 0; };
  window.__zyBalon = () => ({ act: B.act && B.act.m, c: B.c && B.c.m, o: B.o && B.o.m, q: B.q.length, uzun: Math.max(0, ...B.q.map(q => q.m.length), B.act ? B.act.m.length : 0) });
  setInterval(() => { try { siradaki(); } catch (e) { hataKaydi(e, 'zy-balon'); } }, 300);
  function balonCiz(x, kx, ky, m, a, off) { off = off || 0;
    x.save(); x.globalAlpha = a; x.font = '700 13px Figtree,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const sat = []; { const w = m.split(' '); let c = ''; w.forEach(q => { if (c && x.measureText(c + ' ' + q).width > 118) { sat.push(c); c = q; } else c = c ? c + ' ' + q : q; }); if (c) sat.push(c); }
    const gen = Math.max(...sat.map(q => x.measureText(q).width)) + 16, yk = sat.length * 16 + 10, bx = kx + off - gen / 2, by = ky - yk - 8;
    x.fillStyle = '#fff'; x.strokeStyle = 'rgba(15,23,42,.55)'; x.lineWidth = 1.5; x.beginPath(); x.roundRect(bx, by, gen, yk, 10); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(kx - 6, by + yk - .5); x.lineTo(kx, by + yk + 8); x.lineTo(kx + 6, by + yk - .5); x.closePath(); x.fill(); x.fillStyle = '#fff'; x.fillRect(kx - 5.2, by + yk - 2, 10.4, 3);
    x.fillStyle = '#0f172a'; sat.forEach((q, i) => x.fillText(q, kx + off, by + 5 + 8 + i * 16)); x.restore();
  }
  window.zyTikla = function (wx, vy) { if (!A || A.ph !== 'bekle') return false; if (Math.abs(wx - VP.x) < 42 && vy > 140 && vy < 292) { ac(); return true; } return false; };
  /* ---- çizim ---- */
  const ez = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  /* ---- araçlar: uzaylı = LED'li disk mekik, insan = iniş roketi. Gövde bir kez çizilip önbelleğe alınır; ışık/LED/toz/buhar canlı katmandır ---- */
  const OB = {};
  function onbellek(key, w, h, ox, oy, cb) { if (OB[key]) return OB[key]; const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const g = c.getContext('2d'); g.scale(2, 2); g.translate(ox, oy); cb(g); return (OB[key] = { c, ox, oy, w, h }); }
  const bas = (x, o) => x.drawImage(o.c, -o.ox, -o.oy, o.w, o.h);
  const lin = (x, x0, y0, x1, y1, st) => { const g = x.createLinearGradient(x0, y0, x1, y1); st.forEach(q => g.addColorStop(q[0], q[1])); return g; };
  const skinKey = () => { const k = window.zySkin ? window.zySkin() : null; return k ? k.join('') : 'd'; };
  const arcY = xx => -36 + 14 * (1 - Math.pow(xx / 112, 2)); // disk kenar eğrisi (ön yay)
  function govdeDisk(g, SK) {
    const ac = SK ? SK[1] : '#2dd4bf';
    // arka bacaklar
    g.lineCap = 'round'; [[-66, -30, -92, 0], [66, -30, 92, 0]].forEach(l => { g.strokeStyle = '#2a3039'; g.lineWidth = 7; g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3] - 3); g.stroke(); g.strokeStyle = '#59636f'; g.lineWidth = 2; g.beginPath(); g.moveTo(l[0] - 1, l[1]); g.lineTo(l[2] - 1, l[3] - 3); g.stroke(); g.fillStyle = '#20252c'; g.beginPath(); g.ellipse(l[2], l[3] - 1, 12, 4, 0, 0, 7); g.fill(); });
    // alt gövde
    g.fillStyle = lin(g, 0, -34, 0, -10, [[0, '#59636f'], [.35, '#2c333c'], [1, '#12161b']]); g.beginPath(); g.moveTo(-112, -36); g.bezierCurveTo(-104, -20, -56, -10, 0, -10); g.bezierCurveTo(56, -10, 104, -20, 112, -36); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = .8; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-100 + i * 6, -30 + i * 3); g.quadraticCurveTo(0, -4 + i * 1.2, 100 - i * 6, -30 + i * 3); g.stroke(); }
    // üst gövde (fırçalanmış koyu titanyum)
    g.save(); g.beginPath(); g.moveTo(-112, -37); g.bezierCurveTo(-98, -58, -52, -66, 0, -66); g.bezierCurveTo(52, -66, 98, -58, 112, -37); g.bezierCurveTo(60, -30, -60, -30, -112, -37); g.closePath(); g.clip();
    g.fillStyle = lin(g, -112, -66, 112, -30, [[0, '#a3adba'], [.28, '#6b7482'], [.62, '#3b424d'], [1, '#232830']]); g.fillRect(-120, -70, 240, 44);
    g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = .7; for (let i = 0; i < 26; i++) { g.beginPath(); g.moveTo(-115, -64 + i * 1.6); g.lineTo(115, -64 + i * 1.6 + Math.sin(i) * .6); g.stroke(); }
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * 24, -66); g.quadraticCurveTo(i * 27, -50, i * 31, -33); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.moveTo(i * 24 + 1.2, -66); g.quadraticCurveTo(i * 27 + 1.2, -50, i * 31 + 1.2, -33); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.35)'; }
    g.restore();
    // cam şerit
    g.beginPath(); for (let i = -110; i <= 110; i += 4) { const yy = arcY(i) - 10; i === -110 ? g.moveTo(i, yy) : g.lineTo(i, yy); } for (let i = 110; i >= -110; i -= 4) g.lineTo(i, arcY(i) - 1); g.closePath();
    g.fillStyle = lin(g, 0, -34, 0, -20, [[0, '#0e3a45'], [.5, '#06202a'], [1, '#0a2b36']]); g.fill(); g.strokeStyle = 'rgba(160,230,240,.35)'; g.lineWidth = .8; g.stroke();
    g.strokeStyle = 'rgba(8,12,16,.9)'; g.lineWidth = 1.4; for (let i = -100; i <= 100; i += 20) { g.beginPath(); g.moveTo(i, arcY(i) - 10); g.lineTo(i, arcY(i) - 1); g.stroke(); }
    g.fillStyle = 'rgba(180,240,255,.2)'; g.beginPath(); g.moveTo(-90, arcY(-90) - 9); g.lineTo(-30, arcY(-30) - 9); g.lineTo(-40, arcY(-40) - 6); g.lineTo(-96, arcY(-96) - 6); g.closePath(); g.fill();
    // kubbe
    g.fillStyle = lin(g, -30, -88, 30, -58, [[0, '#d5f4ff'], [.35, '#5fb4cf'], [1, '#12394e']]); g.beginPath(); g.moveTo(-32, -60); g.bezierCurveTo(-30, -88, 30, -88, 32, -60); g.closePath(); g.fill(); g.strokeStyle = '#2a3039'; g.lineWidth = 2; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-12, -75, 8, 3.6, -.5, 0, 7); g.fill(); g.strokeStyle = 'rgba(15,40,55,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -86); g.lineTo(0, -60); g.stroke();
    g.fillStyle = ac; g.globalAlpha = .55; g.fillRect(-32, -62, 64, 1.6); g.globalAlpha = 1;
    // anten + ön bacaklar
    g.strokeStyle = '#59636f'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(22, -80); g.lineTo(30, -104); g.stroke(); g.fillStyle = ac; g.beginPath(); g.arc(30, -105, 2.4, 0, 7); g.fill();
    [[-40, -16, -54, 3], [40, -16, 54, 3]].forEach(l => { g.strokeStyle = '#2a3039'; g.lineWidth = 7.5; g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3] - 3); g.stroke(); g.strokeStyle = '#6d7885'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(l[0] - 1.5, l[1]); g.lineTo(l[2] - 1.5, l[3] - 3); g.stroke(); g.fillStyle = '#1b2026'; g.beginPath(); g.ellipse(l[2], l[3] - 1, 13, 4.5, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.ellipse(l[2] - 2, l[3] - 2.4, 8, 1.6, 0, 0, 7); g.fill(); });
  }
  function govdeRoket(g, SK) {
    const ac = SK ? SK[1] : '#ef4444', ac2 = SK ? SK[2] : '#1f2937';
    // arka bacaklar
    g.lineCap = 'round'; [[-16, -46, -50, 1], [16, -46, 50, 1]].forEach(l => { g.strokeStyle = '#2a3039'; g.lineWidth = 5; g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3] - 2); g.stroke(); g.strokeStyle = '#7b8696'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(l[0] - 1, l[1]); g.lineTo(l[2] - 1, l[3] - 2); g.stroke(); g.strokeStyle = '#4b5563'; g.lineWidth = 2; g.beginPath(); g.moveTo(l[0] * .35, -74); g.lineTo(l[0] * 1.05 + (l[0] > 0 ? -4 : 4), -28); g.stroke(); g.fillStyle = '#20252c'; g.beginPath(); g.ellipse(l[2], l[3] - 1, 10, 3.4, 0, 0, 7); g.fill(); });
    // motor çanları
    g.fillStyle = lin(g, -12, 0, 12, 0, [[0, '#1b1f26'], [.5, '#59636f'], [1, '#161a20']]); g.beginPath(); g.moveTo(-9, -28); g.lineTo(9, -28); g.lineTo(13, -9); g.lineTo(-13, -9); g.closePath(); g.fill();
    // gövde
    const W = 21; g.fillStyle = lin(g, -W, 0, W, 0, [[0, '#9aa5b5'], [.22, '#f6f8fb'], [.55, '#d3d9e3'], [1, '#6f7a8c']]); g.beginPath(); g.rect(-W, -128, 2 * W, 100); g.fill();
    // alt ısı kalkanı: yanık / karbon seramik
    g.fillStyle = lin(g, 0, -62, 0, -28, [[0, 'rgba(24,22,22,0)'], [.45, 'rgba(34,30,30,.78)'], [1, '#141315']]); g.fillRect(-W, -62, 2 * W, 34);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-W, -62, 2 * W, 34); // sütun gölgesi
    for (let i = 0; i < 9; i++) { const sx = -W + 4 + i * 4.6 + (i % 3), len = 14 + (i * 7) % 22; g.fillStyle = `rgba(10,8,8,${.2 + (i % 3) * .08})`; g.fillRect(sx, -66 - len * .2, 1.6, len + 8); }
    // seramik karolar (alt bölüm)
    g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = .6; for (let yy = -58; yy < -28; yy += 6) { g.beginPath(); g.moveTo(-W, yy); g.lineTo(W, yy); g.stroke(); } for (let xx = -W + 6; xx < W; xx += 6.5) { g.beginPath(); g.moveTo(xx, -62); g.lineTo(xx, -28); g.stroke(); }
    // üst bölüm panel dikişleri + perçinler
    g.strokeStyle = 'rgba(40,48,62,.45)'; g.lineWidth = .9; [-62, -84, -106, -128].forEach(yy => { g.beginPath(); g.moveTo(-W, yy); g.lineTo(W, yy); g.stroke(); }); [-8, 8].forEach(xx => { g.strokeStyle = 'rgba(40,48,62,.28)'; g.beginPath(); g.moveTo(xx, -128); g.lineTo(xx, -62); g.stroke(); });
    g.fillStyle = 'rgba(40,48,62,.5)'; [-62, -84, -106].forEach(yy => { for (let xx = -17; xx <= 17; xx += 6.8) { g.beginPath(); g.arc(xx, yy - 2, .7, 0, 7); g.fill(); } });
    // renk bandı
    g.fillStyle = ac; g.fillRect(-W, -100, 2 * W, 5); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(-W, -95, 2 * W, 1.2); g.fillStyle = ac2; g.fillRect(-W, -91, 2 * W, 2);
    // yanık lekeleri (aerodinamik ısınma)
    for (let i = 0; i < 5; i++) { const gr = g.createRadialGradient(-12 + i * 6, -76 - (i % 2) * 14, 1, -12 + i * 6, -76 - (i % 2) * 14, 9); gr.addColorStop(0, 'rgba(50,38,30,.22)'); gr.addColorStop(1, 'rgba(50,38,30,0)'); g.fillStyle = gr; g.fillRect(-W, -128, 2 * W, 100); }
    // burun kapsülü
    g.fillStyle = lin(g, -W, 0, W, 0, [[0, '#8f9bae'], [.25, '#f9fbfd'], [.6, '#cfd6e1'], [1, '#6a7587']]); g.beginPath(); g.moveTo(-W, -128); g.bezierCurveTo(-W, -150, -10, -164, 0, -172); g.bezierCurveTo(10, -164, W, -150, W, -128); g.closePath(); g.fill(); g.strokeStyle = 'rgba(40,48,62,.5)'; g.lineWidth = .9; g.stroke();
    g.fillStyle = '#2a3039'; g.beginPath(); g.arc(0, -142, 8.4, 0, 7); g.fill(); g.fillStyle = lin(g, -6, -148, 6, -136, [[0, '#9fdcff'], [.5, '#2b6fa8'], [1, '#0b2a4a']]); g.beginPath(); g.arc(0, -142, 6.4, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-2, -144.5, 2.6, 1.4, -.6, 0, 7); g.fill();
    // ızgara kanatçıkları
    g.fillStyle = '#2a3039'; [[-1], [1]].forEach(([d]) => { g.beginPath(); g.moveTo(d * W, -122); g.lineTo(d * (W + 9), -116); g.lineTo(d * (W + 9), -108); g.lineTo(d * W, -110); g.closePath(); g.fill(); });
    // ön bacaklar
    [[-9, -44, -34, 3], [9, -44, 34, 3]].forEach(l => { g.strokeStyle = '#1f252c'; g.lineWidth = 5.5; g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3] - 2); g.stroke(); g.strokeStyle = '#8895a8'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(l[0] - 1, l[1]); g.lineTo(l[2] - 1, l[3] - 2); g.stroke(); g.fillStyle = '#171b21'; g.beginPath(); g.ellipse(l[2], l[3] - 1, 10.5, 3.6, 0, 0, 7); g.fill(); });
  }
  const ISIK = (x, cx, cy, rx, ry, r, gC, b, a) => { if (a <= 0) return; const g = x.createRadialGradient(cx, cy, 2, cx, cy, rx); g.addColorStop(0, `rgba(${r},${gC},${b},${a})`); g.addColorStop(1, `rgba(${r},${gC},${b},0)`); x.save(); x.translate(0, cy); x.scale(1, ry / rx); x.translate(0, -cy); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, rx, 0, 7); x.fill(); x.restore(); };
  function buhar(x, bx, by, ts, a, n) { if (a <= 0) return; for (let i = 0; i < n; i++) { const u = ((ts / 2600) + i / n) % 1, wx = bx + Math.sin(u * 6 + i * 2) * 7 + (i - n / 2) * 6, wy = by - u * 36; x.fillStyle = `rgba(225,232,240,${a * (1 - u) * .35})`; x.beginPath(); x.arc(wx, wy, 3 + u * 8, 0, 7); x.fill(); } }
  window.renderAlienCraft = function (x, px, py, s, ts, st) {
    const SK = window.zySkin ? window.zySkin() : null, o = onbellek('disk' + skinKey(), 280, 150, 140, 120, g => govdeDisk(g, SK)), ac = SK ? SK[1] : '#2dd4bf';
    x.save(); x.translate(px, py); x.scale(s, s);
    ISIK(x, 0, 2, 130, 16, 45, 212, 191, .5 * st.isik + .12); ISIK(x, 0, 1, 150, 22, 255, 190, 90, .25 * st.isik);
    if (!st.havada) { x.fillStyle = 'rgba(0,0,0,.34)'; x.beginPath(); x.ellipse(0, 2, 118, 11, 0, 0, 7); x.fill(); } // havadayken gölge yerde kalır (js/37zz3)
    bas(x, o);
    // altta yumuşak turkuaz ışık halkası + LED hatları (canlı)
    const pu = .6 + .4 * Math.sin(ts / 420); ISIK(x, 0, -14, 80, 8, 45, 212, 191, .35 * pu + .25 * st.isik);
    for (let i = -104; i <= 104; i += 13) { const on = (Math.floor(ts / 170) + Math.round(i / 13)) % 4 === 0, yy = arcY(i) - 5.5; x.fillStyle = on ? '#fff3c4' : ac; x.globalAlpha = on ? 1 : .55 + .3 * pu; x.beginPath(); x.arc(i, yy, on ? 1.9 : 1.4, 0, 7); x.fill(); if (on) { x.globalAlpha = .35; x.fillStyle = '#ffb347'; x.beginPath(); x.arc(i, yy, 5, 0, 7); x.fill(); } } x.globalAlpha = 1;
    x.strokeStyle = ac; x.globalAlpha = .45 + .25 * pu; x.lineWidth = 1.1; x.beginPath(); x.ellipse(0, -66 + 6, 14, 3, 0, 0, 7); x.stroke(); x.globalAlpha = 1;
    // kapak + rampa
    if (st.rampa > 0) { const r = st.rampa, hx = 46, hy = -40, kw = 26; x.fillStyle = '#04141a'; x.beginPath(); x.roundRect(hx - kw / 2, hy, kw, 26 * Math.min(1, r * 1.6), 4); x.fill(); const g = x.createLinearGradient(0, hy, 0, hy + 26); g.addColorStop(0, `rgba(190,250,255,${.9 * r})`); g.addColorStop(1, `rgba(45,212,191,${.25 * r})`); x.fillStyle = g; x.beginPath(); x.roundRect(hx - kw / 2 + 2, hy + 2, kw - 4, 22 * Math.min(1, r * 1.6), 3); x.fill();
      const fx = hx + 32 * r + 8, fy = 2; x.fillStyle = '#4b5563'; x.beginPath(); x.moveTo(hx - kw / 2 + 1, hy + 26); x.lineTo(hx + kw / 2 - 1, hy + 26); x.lineTo(fx + 12, fy); x.lineTo(fx - 22 + (1 - r) * 14, fy); x.closePath(); x.fill(); x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = .8; for (let i = 1; i < 6; i++) { const q = i / 6; x.beginPath(); x.moveTo(hx - kw / 2 + 1 + q * (kw - 2) * 0 + (fx - 22 + (1 - r) * 14 - (hx - kw / 2 + 1)) * q, hy + 26 + (fy - hy - 26) * q); x.lineTo(hx + kw / 2 - 1 + (fx + 12 - (hx + kw / 2 - 1)) * q, hy + 26 + (fy - hy - 26) * q); x.stroke(); } x.strokeStyle = ac; x.lineWidth = 1; x.globalAlpha = .6; x.beginPath(); x.moveTo(fx - 22 + (1 - r) * 14, fy); x.lineTo(fx + 12, fy); x.stroke(); x.globalAlpha = 1; }
    buhar(x, -30, -20, ts, st.buhar, 4); buhar(x, 62, -18, ts + 900, st.buhar, 3);
    x.restore();
  };
  window.renderHumanRocket = function (x, px, py, s, ts, st) {
    const SK = window.zySkin ? window.zySkin() : null, o = onbellek('roket' + skinKey(), 150, 190, 75, 178, g => govdeRoket(g, SK));
    x.save(); x.translate(px, py); x.scale(s, s);
    ISIK(x, 0, 2, 70, 11, 255, 150, 60, .28 * st.isik + .08 * (st.alev > 0 ? 1 : 0));
    x.fillStyle = 'rgba(0,0,0,.32)'; x.beginPath(); x.ellipse(0, 2, 60, 8, 0, 0, 7); x.fill();
    // egzoz alevi (iniş/kalkış)
    if (st.alev > 0.02) { const L = 18 + 70 * st.alev * (.88 + .12 * Math.sin(ts / 40)); [[1, '255,120,40', .55], [.6, '255,210,120', .8], [.3, '255,255,235', 1]].forEach(f => { const g = x.createLinearGradient(0, -10, 0, -10 + L * f[0]); g.addColorStop(0, `rgba(${f[1]},${f[2]})`); g.addColorStop(1, `rgba(${f[1]},0)`); x.fillStyle = g; x.beginPath(); x.moveTo(-10 * f[0] - 1, -10); x.quadraticCurveTo(0, -10 + L * f[0] * 1.15, 10 * f[0] + 1, -10); x.closePath(); x.fill(); }); ISIK(x, 0, -10, 46, 30, 255, 170, 70, .5 * st.alev); }
    bas(x, o);
    // soğuyan egzoz ışıltısı
    const kz = Math.max(0, st.isik) * .55 + (st.alev <= .02 ? .16 + .1 * Math.sin(ts / 600) : 0); ISIK(x, 0, -12, 20, 8, 255, 120, 40, kz);
    // yan kapak + rampa
    if (st.rampa > 0) { const r = st.rampa, dx = -8, dw = 18, dy = -76, dh = 34; x.fillStyle = '#05090d'; x.beginPath(); x.roundRect(dx, dy, dw, dh * Math.min(1, r * 1.5), [8, 8, 1, 1]); x.fill(); const g = x.createLinearGradient(0, dy, 0, dy + dh); g.addColorStop(0, `rgba(255,236,190,${.85 * r})`); g.addColorStop(1, `rgba(255,190,110,${.25 * r})`); x.fillStyle = g; x.beginPath(); x.roundRect(dx + 2, dy + 2, dw - 4, (dh - 3) * Math.min(1, r * 1.5), [6, 6, 1, 1]); x.fill();
      const ex = dx + dw / 2 + 4 + 34 * r; x.fillStyle = '#596473'; x.beginPath(); x.moveTo(dx + 1, dy + dh); x.lineTo(dx + dw - 1, dy + dh); x.lineTo(ex + 14, 1); x.lineTo(ex - 16 + (1 - r) * 10, 1); x.closePath(); x.fill(); x.strokeStyle = 'rgba(255,255,255,.2)'; x.lineWidth = .7; for (let i = 1; i < 5; i++) { const q = i / 5; x.beginPath(); x.moveTo(dx + 1 + (ex - 16 + (1 - r) * 10 - dx - 1) * q, dy + dh + (1 - dy - dh) * q); x.lineTo(dx + dw - 1 + (ex + 14 - dx - dw + 1) * q, dy + dh + (1 - dy - dh) * q); x.stroke(); } }
    buhar(x, -26, -6, ts, st.buhar, 4); buhar(x, 24, -6, ts + 1300, st.buhar, 4); buhar(x, 0, -14, ts + 600, st.buhar * .8, 3);
    x.restore();
  };
  function tozCiz(x, gx, gy, s, ts, d) { if (d <= .01) return; x.save(); x.translate(gx, gy); x.scale(s, s); for (let i = 0; i < 14; i++) { const a = i / 14, side = i % 2 ? 1 : -1, sp = (20 + 130 * d) * (.4 + (i * 37 % 10) / 10), px = side * sp * (.35 + a * .65), py = -2 - 8 * Math.sin(a * 3 + ts / 900) * d - (i % 4) * 2, r = 12 + 22 * d * (.5 + (i * 13 % 7) / 7); const g = x.createRadialGradient(px, py, 1, px, py, r); g.addColorStop(0, `rgba(196,128,86,${.3 * d})`); g.addColorStop(1, 'rgba(196,128,86,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(px, py, r * 1.6, r * .55, 0, 0, 7); x.fill(); } x.restore(); }
  function kisiCiz(x, k, px, py, s, ts, yuru, bak, en) {
    const K = api().KIM[k]; x.save(); x.translate(px, py); x.scale(s * (en || 1) * (bak < 0 ? -1 : 1), s); const b = yuru ? Math.sin(ts / 110) * 1.6 : Math.sin(ts / 500) * .8;
    x.fillStyle = 'rgba(0,0,0,.22)'; x.beginPath(); x.ellipse(0, 1, 15, 4, 0, 0, 7); x.fill();
    x.strokeStyle = '#1b1b2f'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(-5, -20); x.lineTo(-5 + (yuru ? Math.sin(ts / 110) * 4 : 0), -2); x.moveTo(5, -20); x.lineTo(5 - (yuru ? Math.sin(ts / 110) * 4 : 0), -2); x.stroke();
    x.fillStyle = K.suit; x.beginPath(); x.moveTo(-12, -22 + b); x.lineTo(-9, -48 + b); x.quadraticCurveTo(0, -54 + b, 9, -48 + b); x.lineTo(12, -22 + b); x.closePath(); x.fill();
    const hy = -62 + b;
    if (K.tip === 'robot') { x.fillStyle = K.ten; x.fillRect(-12, hy - 12, 24, 22); x.fillStyle = '#0b1b3a'; x.fillRect(-9, hy - 6, 18, 8); x.fillStyle = K.sac; x.beginPath(); x.arc(-4, hy - 2, 2.2, 0, 7); x.arc(4, hy - 2, 2.2, 0, 7); x.fill(); x.strokeStyle = '#9fb0d0'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(0, hy - 12); x.lineTo(0, hy - 19); x.stroke(); x.fillStyle = '#fb7185'; x.beginPath(); x.arc(0, hy - 20, 2.4, 0, 7); x.fill(); }
    else if (k === 'zil') { x.fillStyle = K.ten; x.beginPath(); x.moveTo(0, hy - 18); x.lineTo(11, hy - 6); x.lineTo(8, hy + 10); x.lineTo(-8, hy + 10); x.lineTo(-11, hy - 6); x.closePath(); x.fill(); x.fillStyle = K.sac; x.beginPath(); x.arc(-4, hy - 4, 1.9, 0, 7); x.arc(4, hy - 4, 1.9, 0, 7); x.arc(0, hy + 3, 1.6, 0, 7); x.fill(); const gl = x.createRadialGradient(0, hy - 2, 2, 0, hy - 2, 26); gl.addColorStop(0, 'rgba(160,140,255,.35)'); gl.addColorStop(1, 'rgba(160,140,255,0)'); x.fillStyle = gl; x.beginPath(); x.arc(0, hy - 2, 26, 0, 7); x.fill(); }
    else if (K.tip === 'uzayli') { x.fillStyle = K.ten; x.beginPath(); x.ellipse(0, hy, 13, 12, 0, 0, 7); x.fill(); x.strokeStyle = K.ten; x.lineWidth = 2; x.beginPath(); x.moveTo(-6, hy - 10); x.quadraticCurveTo(-10, hy - 20, -14, hy - 18); x.moveTo(6, hy - 10); x.quadraticCurveTo(10, hy - 20, 14, hy - 18); x.stroke(); x.fillStyle = K.sac; x.beginPath(); x.arc(-14, hy - 18, 2.4, 0, 7); x.arc(14, hy - 18, 2.4, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(-5, hy - 2, 4.4, 0, 7); x.arc(5, hy - 2, 4.4, 0, 7); x.fill(); x.fillStyle = '#1b1030'; x.beginPath(); x.arc(-4.4, hy - 1.4, 2.2, 0, 7); x.arc(5.6, hy - 1.4, 2.2, 0, 7); x.fill(); x.strokeStyle = '#12351f'; x.lineWidth = 1.4; x.beginPath(); x.arc(0, hy + 3, 5, .2, 2.9); x.stroke(); }
    else { x.fillStyle = K.ten; x.beginPath(); x.arc(0, hy, 11, 0, 7); x.fill(); x.fillStyle = K.sac; x.beginPath(); x.arc(0, hy - 4, 11.5, Math.PI, 0); x.fill(); x.fillStyle = '#1b1030'; x.beginPath(); x.arc(-4, hy, 1.4, 0, 7); x.arc(4, hy, 1.4, 0, 7); x.fill(); x.strokeStyle = '#7a3b2b'; x.lineWidth = 1.2; x.beginPath(); x.arc(0, hy + 3, 3.4, .2, 2.9); x.stroke(); }
    x.restore();
  }
  const insanMi = k => { try { return api().KIM[k].tip === 'insan'; } catch (e) { return false; } };
  const HX = k => insanMi(k) ? 36 : 64; // kapı/rampa ucu (yerel x)
  window.zyCiz = function (N, x, ts, gece, sc) {
    if (!A) return; const k = A.k, ins = insanMi(k), now = performance.now(), u = Math.min(1, (now - A.t0) / (SUR[A.ph] || 1));
    let sy = SH.y, rampa = 0, isik = 0, alev = 0, toz = 0, buh = 0, kx = VP.x, ky = VP.y, yuru = false, bak = -1, kisi = false; const hx = SH.x + HX(k) + 30;
    if (A.ph === 'in') { const e = ez(u); sy = SH.y - 300 * (1 - e); isik = 1 - e * .4; alev = ins ? Math.max(0, 1 - e * 1.05) : 0; toz = u > .55 ? Math.min(1, (u - .55) / .35) * (u > .95 ? 1 - (u - .95) * 8 : 1) : 0; buh = e; }
    else if (A.ph === 'kapi') { rampa = ez(u); isik = .5; toz = Math.max(0, .5 - u * .5); buh = 1; }
    else if (A.ph === 'yuru') { rampa = 1 - u * .15; kisi = true; kx = hx - 30 + (VP.x - hx + 30) * ez(u); ky = SH.y + 18 + (VP.y - SH.y - 18) * ez(u); yuru = true; buh = .8; }
    else if (A.ph === 'bekle') { kisi = true; rampa = .85; buh = .5; }
    else if (A.ph === 'git') { kisi = true; yuru = true; rampa = .85 + .15 * u; kx = VP.x + (hx - 30 - VP.x) * ez(u); ky = VP.y + (SH.y + 18 - VP.y) * ez(u); bak = 1; if (u > .85) kisi = false; }
    else if (A.ph === 'kalk') { const e = ez(u); sy = SH.y - 340 * e; isik = .3 + e * .7; alev = ins ? Math.min(1, .3 + e * 1.2) : 0; toz = Math.max(0, .9 - u * 1.4); }
    const st = { rampa, isik, alev, toz, buhar: buh }, sS = sc(SH.y);
    N.push({ y: SH.y, c: () => (ins ? window.renderHumanRocket : window.renderAlienCraft)(x, SH.x, sy, sS, ts, st) });
    if (toz > .01) N.push({ y: SH.y + 3, c: () => tozCiz(x, SH.x, SH.y + 2, sS, ts, toz) });
    if (A.ph === 'bekle' && A.soh) { const av = window.__kolAv && window.__kolAv(); if (av && Math.abs(av.x - av.tx) < 3 && Math.abs(av.y - av.ty) < 3) av.dir = 1; N.push({ y: 99999, c: () => { const sA = sc(av.y), sK = sc(ky), tt = performance.now(); const ac = B.act, son = k2 => B[k2]; const bh = ins ? 66 : 82; const goster = (kim, bx, by, sk) => { let b = ac && ac.k === kim ? ac : son(kim); if (!b) return; const al = ac && ac.k === kim ? 1 : .5; x.save(); x.translate(bx, by); x.scale(sk, sk); balonCiz(x, 0, 0, b.m, al, kim === 'o' ? -50 : 50); x.restore(); }; goster('o', av.x, av.y - 66 * sA, sA * 1.05); if (!B.yaz) goster('c', kx, ky - bh * sK, sK * 1.05); if (B.yaz && !(ac && ac.k === 'c')) { x.save(); x.translate(kx, ky - bh * sK); x.scale(sK * 1.05, sK * 1.05); balonCiz(x, 0, 0, '. . .'.slice(0, 1 + Math.floor(tt / 350) % 3 * 2), 1, 50); x.restore(); } } }); }
    if (kisi) N.push({ y: ky, c: () => { const sk = sc(ky), boy = ins ? .65 : .8, en = ins ? 1 : .84; kisiCiz(x, k, kx, ky, sk * boy, ts, yuru, bak, en); if (A && A.ph === 'bekle' && !A.soh) { const pu = .5 + .5 * Math.sin(ts / 350), hy = (ins ? 66 : 84) * sk + 12; x.fillStyle = `rgba(45,212,191,${.8 + .2 * pu})`; x.beginPath(); x.arc(kx, ky - hy, 9, 0, 7); x.fill(); x.fillStyle = '#04201c'; x.font = '800 13px Figtree,sans-serif'; x.textAlign = 'center'; x.fillText('!', kx, ky - hy + 4.5); } } });
  };
  window.__zyDurum = () => ({ A: A && { k: A.k, ph: A.ph }, zy: ZY() });
  window.__zyTest = { spawn: (k, atla) => baslat(k || 'mira', atla), hizli: v => { hizli = !!v; }, ac, ph: () => A && A.ph };
})();
