/* ColoniX — Mekik ziyaretleri: oyuncu 2-4 bölüm oynayıp koloniye girince, gökyüzünden bir uzay mekiği iner; başka bir koloniden
   (kurmaca) bir ziyaretçi çıkar. Karşılayınca yüz yüze sohbet (js/37e motoru) başlar; vedalaşınca mekik kalkar.
   • Zamanlama: bölüm sayacına göre (v3.zy.need = 2-4 bölüm), günde en çok 2 ziyaret, en az 1 yapı şart. Son 2 ziyaretçi tekrar gelmez.
   • Mekik/ziyaretçi arazide çizilir (js/25 ekNesneler kancası), dokununca/“Karşıla” ile yürünür. Ödül: +25 altın (+bağ 1).
   • Durum: v3.zy = { son, need, gun, n, bek:{k,gun}, onc:[k,k] }. Test: __zyTest.spawn(k), __zyDurum(). */
(function () {
  'use strict';
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (tr, en) => EN() ? en : tr;
  const SH = { x: 1005, y: 250 }, VP = { x: 1062, y: 270 }, GIR = { x: 1010, y: 274 };
  const ZY = () => { v3.zy = v3.zy || {}; const z = v3.zy; if (!(z.need >= 2)) z.need = 3; z.onc = z.onc || []; /* her 3 bölümde bir */ return z; };
  const bugun = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  let A = null; // canlı animasyon: { k, ph:'in'|'kapi'|'yuru'|'bekle'|'git'|'kalk', t0 }
  let karsila = false, hizli = false;
  const SUR = { in: 3200, kapi: 1100, yuru: 1500, git: 1200, kalk: 2600 };
  const api = () => window.__tls;
  const kolAcik = () => { const e = document.getElementById('kolEkran'); return !!e && e.style.display !== 'none'; };
  function baslat(k, atla) {
    const z = ZY(); z.bek = { k, gun: bugun(), ind: 1 }; A = { k, ph: atla ? 'bekle' : 'in', t0: performance.now() }; if (hizli) A.ph = 'bekle'; v3Yaz();
    if (!atla) { try { muzikMotoru.efektCal('saf'); muzikMotoru.titret([30, 60, 30]); } catch (e) { hataKaydi(e, 'zy-ses'); } try { toastGoster(t('🛸 Gökyüzünden bir uzay mekiği iniyor!', '🛸 A spaceship shuttle is descending!'), 'sky'); } catch (e) { hataKaydi(e, 'zy-toast'); } }
    try { window.__kolYenile && window.__kolYenile(); } catch (e) { hataKaydi(e, 'zy-yenile'); }
  }
  function sec() { const z = ZY(), K = Object.keys(api().KIM).filter(q => api().KIM[q].tip !== 'robot'), ad = K.filter(k => !z.onc.includes(k)); return ad[Math.floor(Math.random() * ad.length)]; }
  function kontrol() {
    if (!api() || !kilitAcik('mekik')) return; const z = ZY(), d = oyunDurumu, b = (window.__kolBilgi ? window.__kolBilgi() : { yapi: 0 });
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
    const z = ZY(), s = api().S().c[k]; s.bag = Math.min(10, s.bag + 1); s.zyGor = 0; oyunDurumu.altin += 25; z.son = oyunDurumu.bolumNo || 1; z.need = 2 + Math.floor(Math.random() * 2); z.hedVer = 0; z.n = (z.n || 0) + 1; z.onc = [k].concat(z.onc).slice(0, 2); z.bek = null; v3Yaz(); try { hudYenile(); } catch (e) { hataKaydi(e, 'zy-hud'); }
    try { toastGoster(t(`${api().KIM[k].ad} ayrıldı: +25 altın, bağ +1`, `${api().KIM[k].ad} left: +25 gold, bond +1`), 'emerald'); } catch (e) { hataKaydi(e, 'zy-t'); }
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
    x.save(); x.globalAlpha = a; x.font = '700 13px Inter,Figtree,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const sat = []; { const w = m.split(' '); let c = ''; w.forEach(q => { if (c && x.measureText(c + ' ' + q).width > 118) { sat.push(c); c = q; } else c = c ? c + ' ' + q : q; }); if (c) sat.push(c); }
    const gen = Math.max(...sat.map(q => x.measureText(q).width)) + 16, yk = sat.length * 16 + 10, bx = kx + off - gen / 2, by = ky - yk - 8;
    x.fillStyle = '#fff'; x.strokeStyle = 'rgba(15,23,42,.55)'; x.lineWidth = 1.5; x.beginPath(); x.roundRect(bx, by, gen, yk, 10); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(kx - 6, by + yk - .5); x.lineTo(kx, by + yk + 8); x.lineTo(kx + 6, by + yk - .5); x.closePath(); x.fill(); x.fillStyle = '#fff'; x.fillRect(kx - 5.2, by + yk - 2, 10.4, 3);
    x.fillStyle = '#0f172a'; sat.forEach((q, i) => x.fillText(q, kx + off, by + 5 + 8 + i * 16)); x.restore();
  }
  window.zyTikla = function (wx, vy) { if (!A || A.ph !== 'bekle') return false; if (Math.abs(wx - VP.x) < 42 && vy > 140 && vy < 292) { ac(); return true; } return false; };
  /* ---- çizim ---- */
  const ez = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  function mekikCiz(x, px, py, s, ts, rampa, isik) {
    x.save(); x.translate(px, py); x.scale(s, s);
    x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(0, 4, 60, 11, 0, 0, 7); x.fill();
    if (isik > 0) { const g = x.createRadialGradient(0, 0, 4, 0, 0, 70); g.addColorStop(0, `rgba(255,190,90,${.55 * isik})`); g.addColorStop(1, 'rgba(255,190,90,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(0, 2, 70, 18, 0, 0, 7); x.fill(); }
    const SK = window.zySkin ? window.zySkin() : null; x.fillStyle = SK ? SK[2] : '#7d8bb0'; x.beginPath(); x.moveTo(-46, -8); x.lineTo(-62, 2); x.lineTo(-36, 2); x.closePath(); x.fill(); x.beginPath(); x.moveTo(46, -8); x.lineTo(62, 2); x.lineTo(36, 2); x.closePath(); x.fill();
    const g2 = x.createLinearGradient(0, -52, 0, 0); g2.addColorStop(0, SK ? SK[0] : '#f1f5ff'); g2.addColorStop(1, SK ? SK[1] : '#9fb0d6'); x.fillStyle = g2; x.beginPath(); x.moveTo(-48, -6); x.quadraticCurveTo(-46, -46, 0, -52); x.quadraticCurveTo(46, -46, 48, -6); x.quadraticCurveTo(0, 4, -48, -6); x.fill();
    x.fillStyle = '#1b2a63'; x.beginPath(); x.ellipse(0, -30, 18, 11, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(143,208,255,.6)'; x.beginPath(); x.ellipse(-5, -33, 7, 3.6, -.3, 0, 7); x.fill();
    x.fillStyle = '#34d399'; x.fillRect(-30, -12, 10, 4); x.fillStyle = '#fbbf24'; x.fillRect(-4, -12, 10, 4); x.fillStyle = '#f87171'; x.fillRect(20, -12, 10, 4);
    if (rampa > 0) { x.fillStyle = '#5b6a92'; x.beginPath(); x.moveTo(-9, -4); x.lineTo(9, -4); x.lineTo(14 + 8 * rampa, 4 + 2 * rampa); x.lineTo(-14 - 8 * rampa, 4 + 2 * rampa); x.closePath(); x.fill(); x.fillStyle = `rgba(250,240,200,${.8 * rampa})`; x.fillRect(-8, -26 + 20 * (1 - rampa), 16, 22 * rampa); }
    x.restore();
  }
  function kisiCiz(x, k, px, py, s, ts, yuru, bak) {
    const K = api().KIM[k]; x.save(); x.translate(px, py); x.scale(s * (bak < 0 ? -1 : 1), s); const b = yuru ? Math.sin(ts / 110) * 1.6 : Math.sin(ts / 500) * .8;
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
  window.zyCiz = function (N, x, ts, gece, sc) {
    if (!A) return; const k = A.k, now = performance.now(), u = Math.min(1, (now - A.t0) / (SUR[A.ph] || 1));
    let sy = SH.y, rampa = 0, isik = 0, gor = true, kx = VP.x, ky = VP.y, yuru = false, bak = -1, kisi = false;
    if (A.ph === 'in') { const e = ez(u); sy = SH.y - 260 * (1 - e); isik = 1 - e * .4; } else if (A.ph === 'kapi') { rampa = ez(u); } else if (A.ph === 'yuru') { rampa = 1 - u * .8; kisi = true; kx = SH.x + 8 + (VP.x - SH.x - 8) * ez(u); ky = SH.y + 14 + (VP.y - SH.y - 14) * ez(u); yuru = true; }
    else if (A.ph === 'bekle') { kisi = true; rampa = .2; } else if (A.ph === 'git') { kisi = true; yuru = true; rampa = u; kx = VP.x + (SH.x + 8 - VP.x) * ez(u); ky = VP.y + (SH.y + 14 - VP.y) * ez(u); bak = 1; if (u > .85) kisi = false; } else if (A.ph === 'kalk') { const e = ez(u); sy = SH.y - 300 * e; isik = .3 + e * .7; }
    N.push({ y: SH.y, c: () => mekikCiz(x, SH.x, sy, sc(SH.y) * 1.15, ts, rampa, isik) });
    if (A.ph === 'bekle' && A.soh) { const av = window.__kolAv && window.__kolAv(); if (av && Math.abs(av.x - av.tx) < 3 && Math.abs(av.y - av.ty) < 3) av.dir = 1; N.push({ y: 99999, c: () => { const sA = sc(av.y), sK = sc(ky), tt = performance.now(); const ac = B.act, son = k2 => B[k2]; const goster = (kim, bx, by, sk) => { let b = ac && ac.k === kim ? ac : son(kim); if (!b) return; const al = ac && ac.k === kim ? 1 : .5; x.save(); x.translate(bx, by); x.scale(sk, sk); balonCiz(x, 0, 0, b.m, al, kim === 'o' ? -50 : 50); x.restore(); }; goster('o', av.x, av.y - 100 * sA, sA * 1.05); if (!B.yaz) goster('c', kx, ky - 100 * sK, sK * 1.05); if (B.yaz && !(ac && ac.k === 'c')) { x.save(); x.translate(kx, ky - 100 * sK); x.scale(sK * 1.05, sK * 1.05); balonCiz(x, 0, 0, '. . .'.slice(0, 1 + Math.floor(tt / 350) % 3 * 2), 1, 50); x.restore(); } } }); }
    if (kisi) N.push({ y: ky, c: () => { kisiCiz(x, k, kx, ky, sc(ky) * 1.05, ts, yuru, bak); if (A && A.ph === 'bekle' && !A.soh) { const s0 = sc(ky), pu = .5 + .5 * Math.sin(ts / 350); x.fillStyle = `rgba(45,212,191,${.8 + .2 * pu})`; x.beginPath(); x.arc(kx, ky - 96 * s0, 9, 0, 7); x.fill(); x.fillStyle = '#04201c'; x.font = '800 13px Inter,sans-serif'; x.textAlign = 'center'; x.fillText('!', kx, ky - 91.5 * s0); } } });
  };
  window.__zyDurum = () => ({ A: A && { k: A.k, ph: A.ph }, zy: ZY() });
  window.__zyTest = { spawn: (k, atla) => baslat(k || 'mira', atla), hizli: v => { hizli = !!v; }, ac, ph: () => A && A.ph };
})();
