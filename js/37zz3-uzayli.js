/* ColoniX — Uzaylı ziyaretçiler (kullanıcı kararı): Bölüm 30, 35, 40, 45, 50, 55 bitince uzaylı gelir ve oyuncu bunu ARAMAZ:
   bölüm sonunda altın kartı kapanınca "Davetsiz misafirin var!" → ekran kendiliğinden koloniye geçer → UFO iner, uzaylı iner, Pin çevirir, hediye ve hatıra verilir, UFO kalkar → oyuncu kaldığı yere döner.
   • Bölüm sonundan başlamadıysa (uygulama kapandı, koloniye başka yoldan girildi) koloni açılınca aynı sahne başlar. Bir bölümde en çok bir misafir.
   • Her biri farklı, garip görünümlü (insana benzemez), her biri farklı hediye bırakır. Serbest yazı yok.
   • Durum: v3.uz = { g:[hediyesi alınan id'ler], bek:id|null (sahnesi yarım), sb: son ziyaretin bölümü }. Hediye bir kez verilir.
   • Test: tests/uzayli.js; __uzTest. Test sitesinde ?uzayli=1…6 sahneyi kayda dokunmadan gösterir. */
(function () {
  'use strict';
  const G = id => document.getElementById(id), EN = () => window.dilAl && window.dilAl() === 'en', t = (tr, en) => EN() ? en : tr;
  const SH = { x: 2010, y: 252 }, VP = { x: 2122, y: 286 };
  const SUR = { bas: 2100, in: 4200, kapi: 1000, yuru: 1900, git: 1700, kalk: 3200, son: 450 }, KAM = 1898, BEN = { x: 2188, y: 296 }, PIN = { x: 2234, y: 298 };
  const UZ = () => { v3.uz = v3.uz || {}; const z = v3.uz; z.g = z.g || []; return z; };
  const ez = u => 1 - Math.pow(1 - Math.min(1, Math.max(0, u)), 3);
  /* ---------- Uzaylılar ---------- */
  const LIST = [
    { id: 'pumbu', b: 30, ad: 'Pümbü', gl: '◔ ⌇ ⟟',
      sat: [['Işığını uzaktan gördük.', 'We saw your light from afar.'], ['Kulaklarım titredi. Burası canlı.', 'My ears trembled. This place is alive.'], ['Al: bizim kökten bir armağan.', 'Take this gift from our roots.']],
      hed: [['altin', 40], ['H', 4], ['O', 4], ['C', 4]] },
    { id: 'zirik', b: 35, ad: 'Zırık', gl: '⍜ ⌁ ⟁',
      sat: [['Sayıyorum: bir kapı, bir ışık, bir sen.', 'I count: one gate, one light, one you.'], ['Kapı beni korkutuyor, seni değil.', 'The gate scares me, not you.'], ['Bunu sakla. Gerekecek.', 'Keep this. You will need it.']],
      hed: [['altin', 30], ['N', 6], ['P', 6], ['K', 6]] },
    { id: 'mograt', b: 40, ad: 'Mograt', gl: '⌬ ⍟ ⌇',
      sat: [['Pırıltı seviyorum. Sende çok var.', 'I love sparkle. You have plenty.'], ['Takas istemem. Dostluk yeter.', 'No trade. Friendship is enough.'], ['Cebimden bir şey düştü: senin olsun.', 'Something fell from my pocket: it is yours.']],
      hed: [['altin', 30], ['Na', 8], ['Cl', 8]] },
    { id: 'selu', b: 45, ad: 'Selü', gl: '≈ ◌ ≈', dus: 1,
      sat: [['Sudan geldim. Buranın suyu şarkı söylüyor.', 'I came from water. Your water sings.'], ['Dinlersen kalbin yavaşlar.', 'Listen, and your heart slows.'], ['Sana dinlenme bırakıyorum.', 'I leave you rest.']],
      hed: [['altin', 30], ['enerji', 100], ['tokluk', 100]] },
    { id: 'brogo', b: 50, ad: 'Brogo', gl: '▤ ▥ ▤',
      sat: [['Ben yürüyen dağım. Yavaşım, unutmam.', 'I am a walking mountain. Slow, but I never forget.'], ['Sen çabuksun. Birlikte iyi oluruz.', 'You are quick. We make a good pair.'], ['Bu taş yolda sana yakıt olsun.', 'May this stone fuel your road.']],
      hed: [['altin', 40], ['yakit', 20]] },
    { id: 'ahsa', b: 55, ad: 'Ahşa', gl: '✦ ᛟ ✦', dus: 1,
      sat: [['Çok eski bir ışığın kızıyım.', 'I am the daughter of a very old light.'], ['Kapının öbür yanını gördüm.', 'I have seen the other side of the gate.'], ['Senin için son bir armağan.', 'One last gift for you.']],
      hed: [['altin', 200], ['H', 10], ['C', 10], ['O', 10], ['N', 10]] }
  ];
  const BY = {}; LIST.forEach(a => BY[a.id] = a);
  /* ---------- Çizim: her biri farklı, garip fiziksel özellikli ---------- */
  function el(x, cx, cy, rx, ry, f, rot) { x.fillStyle = f; x.beginPath(); x.ellipse(cx, cy, rx, ry, rot || 0, 0, 7); x.fill(); }
  function gozler(x, ts, cx, cy, r, ir) { const bl = Math.sin(ts / 900) > .97 ? .15 : 1; x.save(); x.translate(cx, cy); x.scale(1, bl); el(x, 0, 0, r, r, '#fffbe8'); el(x, 0, .3, r * .62, r * .62, ir); el(x, .3, .3, r * .3, r * .3, '#111'); el(x, -r * .25, -r * .3, r * .2, r * .2, 'rgba(255,255,255,.9)'); x.restore(); }
  const ciz = {
    pumbu(x, ts, y) { // yuvarlak, tek dev gözlü, yarasa kulaklı
      const b = Math.sin(ts / 420) * 1.2, fl = Math.sin(ts / 260) * .12;
      el(x, 0, 1, 12, 3, 'rgba(0,0,0,.3)');
      [-1, 1].forEach(d => { x.save(); x.translate(d * 9, -28 + b); x.rotate(d * (.45 + fl)); el(x, d * 8, 0, 11, 17, '#2fa6a0', d * .2); el(x, d * 8, 1, 7, 12, '#f6a5c0', d * .2); x.restore(); });   // dev kulaklar
      el(x, -5, -2, 3.5, 2, '#25807b'); el(x, 5, -2, 3.5, 2, '#25807b');                                                                               // minik ayaklar
      const g = x.createRadialGradient(-5, -22, 3, 0, -16, 17); g.addColorStop(0, '#7be0d6'); g.addColorStop(1, '#2a9a94'); el(x, 0, -15 + b, 15, 14, g);       // gövde
      el(x, 0, -9 + b, 9, 7, 'rgba(255,255,255,.18)');
      gozler(x, ts, 0, -19 + b, 7, '#7a3df0');                                                                                                           // tek dev göz
      x.strokeStyle = '#1f6e69'; x.lineWidth = 1.4; x.beginPath(); x.arc(0, -8 + b, 3.2, .15 * Math.PI, .85 * Math.PI); x.stroke();                      // ağız
      [-4, 0, 4].forEach((q, i) => { x.strokeStyle = '#3a8a52'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(q, -28 + b); x.quadraticCurveTo(q + (i - 1) * 4, -38 + b, q + (i - 1) * 7, -39 + b + Math.sin(ts / 300 + i) * 1.5); x.stroke(); el(x, q + (i - 1) * 7, -39 + b + Math.sin(ts / 300 + i) * 1.5, 2, 2, ['#ffd86b', '#ff9bd0', '#9be7ff'][i]); });
    },
    zirik(x, ts) { // çok uzun, uzun boyunlu, üç gözlü, spiral boynuzlu, süzülen küreler
      const b = Math.sin(ts / 520) * 1.4, sw = Math.sin(ts / 700) * 2;
      el(x, 0, 1, 11, 3, 'rgba(0,0,0,.3)');
      x.fillStyle = '#4b2a63'; x.beginPath(); x.moveTo(-13, 0); x.lineTo(-5, -38); x.lineTo(5, -38); x.lineTo(13, 0); x.closePath(); x.fill();                  // cüppe
      x.fillStyle = '#6c3d8c'; x.beginPath(); x.moveTo(-5, -38); x.lineTo(5, -38); x.lineTo(7, -30); x.lineTo(-7, -30); x.closePath(); x.fill();
      x.strokeStyle = '#b9a4d6'; x.lineWidth = 3.2; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, -37); x.quadraticCurveTo(sw * 1.5, -58, sw, -72 + b); x.stroke();   // uzun boyun
      x.strokeStyle = '#b9a4d6'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-5, -36); x.lineTo(-16, -22 + sw); x.moveTo(5, -36); x.lineTo(16, -22 - sw); x.stroke();     // ince kollar
      el(x, sw, -77 + b, 6, 7.5, '#cdb9e8');                                                                                                            // baş
      [-2.5, 0, 2.5].forEach((q, i) => { el(x, sw + q * 1.2, -80 + b + i * 3 - (i === 1 ? 2 : 0), 1.9, 1.9, '#fff7c2'); el(x, sw + q * 1.2, -80 + b + i * 3 - (i === 1 ? 2 : 0), .8, .8, '#222'); });   // üç göz
      x.strokeStyle = '#7a5aa6'; x.lineWidth = 1.5; [-1, 1].forEach(d => { x.beginPath(); for (let a = 0; a < 9; a++) { const r = 1 + a * .9; x.lineTo(sw + d * (4 + Math.cos(a * 1.1) * r * .5), -83 + b - a * 1.5 + Math.sin(a * 1.1) * r * .4); } x.stroke(); });   // spiral boynuz
      for (let i = 0; i < 3; i++) { const a = ts / 800 + i * 2.1; el(x, sw + Math.cos(a) * 17, -58 + b + Math.sin(a) * 6 - i * 6, 2.6, 2.6, ['#7df9ff', '#ffd86b', '#ff8ad1'][i]); }   // süzülen küreler
    },
    mograt(x, ts) { // kamburlu, uzun burunlu, yarasa kanatlı goblin
      const b = Math.sin(ts / 380) * 1, fl = Math.sin(ts / 110) * .35;
      el(x, 0, 1, 12, 3, 'rgba(0,0,0,.3)');
      x.fillStyle = '#4e6b3a'; [-1, 1].forEach(d => { x.save(); x.translate(d * 6, -26 + b); x.rotate(d * (.5 + fl)); x.beginPath(); x.moveTo(0, 0); x.lineTo(d * 16, -9); x.lineTo(d * 10, 2); x.lineTo(d * 15, 7); x.lineTo(d * 3, 5); x.closePath(); x.fill(); x.restore(); });   // minik kanatlar
      el(x, -4, -3, 4.5, 3, '#3a2f22'); el(x, 5, -3, 4.5, 3, '#3a2f22');
      el(x, 0, -17 + b, 11, 14, '#6f8f4a', -.25); el(x, -3, -22 + b, 6, 7, '#5a7a3a'); el(x, 2, -12 + b, 7, 6, '#8a6a42');                                  // kambur + yelek
      x.fillStyle = '#6f8f4a'; x.beginPath(); x.moveTo(-14, -18 + b); x.lineTo(-17, -4 + b + Math.sin(ts / 500) * 1.5); x.lineTo(-11, -3 + b + Math.sin(ts / 500) * 1.5); x.lineTo(-8, -16 + b); x.fill();   // dev eller
      el(x, -14, -3 + b + Math.sin(ts / 500) * 1.5, 5.5, 4.5, '#6f8f4a');
      el(x, 8, -30 + b, 8.5, 8, '#7ea255');                                                                                                           // baş
      x.fillStyle = '#7ea255'; [-1, 1].forEach(d => { x.beginPath(); x.moveTo(8 + d * 6, -33 + b); x.lineTo(8 + d * 18, -42 + b); x.lineTo(8 + d * 8, -27 + b); x.fill(); });     // sivri kulaklar
      x.fillStyle = '#7ea255'; x.beginPath(); x.moveTo(12, -31 + b); x.quadraticCurveTo(26, -29 + b, 23, -20 + b); x.lineTo(15, -27 + b); x.fill();      // uzun kancalı burun
      gozler(x, ts, 6, -32 + b, 2.6, '#c8501e'); gozler(x, ts, 12, -32 + b, 2.2, '#c8501e');
      x.fillStyle = '#fff'; x.fillRect(8, -24 + b, 1.8, 3); x.strokeStyle = '#2d3a1c'; x.lineWidth = 1; x.beginPath(); x.moveTo(5, -24 + b); x.lineTo(13, -25 + b); x.stroke();   // tek diş
      el(x, 14, -39 + b, 5, 2.4, '#b84a8a');
    },
    selu(x, ts) { // yarı saydam deniz anası kafalı, havada süzülür
      const b = Math.sin(ts / 600) * 3 - 6;
      el(x, 0, 1, 10 + Math.sin(ts / 600), 2.5, 'rgba(0,0,0,.22)');
      for (let i = 0; i < 7; i++) { const bx = -9 + i * 3, ph = ts / 380 + i; x.strokeStyle = `rgba(${150 + i * 12},${220 - i * 8},255,.6)`; x.lineWidth = 1.7; x.beginPath(); x.moveTo(bx, -20 + b); for (let k = 1; k <= 6; k++) x.lineTo(bx + Math.sin(ph + k) * (2 + k * .3), -20 + b + k * 3.2 + (i % 2) * 2); x.stroke(); }   // dokunaçlar
      const g = x.createRadialGradient(0, -34 + b, 2, 0, -30 + b, 20); g.addColorStop(0, 'rgba(255,240,255,.85)'); g.addColorStop(.6, 'rgba(160,210,255,.55)'); g.addColorStop(1, 'rgba(130,120,255,.35)');
      x.fillStyle = g; x.beginPath(); x.ellipse(0, -31 + b, 16, 14, 0, Math.PI, 0); x.bezierCurveTo(16, -20 + b, 8, -17 + b, 0, -19 + b); x.bezierCurveTo(-8, -17 + b, -16, -20 + b, -16, -31 + b); x.fill();   // çan
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1; x.beginPath(); x.ellipse(0, -31 + b, 16, 14, 0, Math.PI, 0); x.stroke();
      el(x, 0, -29 + b, 5, 4, `rgba(255,190,255,${.35 + .2 * Math.sin(ts / 400)})`);
      el(x, -5.5, -26 + b, 2.3, 3, '#1b2a6b'); el(x, 5.5, -26 + b, 2.3, 3, '#1b2a6b'); el(x, -5.8, -27 + b, .8, .8, '#fff'); el(x, 5.2, -27 + b, .8, .8, '#fff');
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + ts / 1500; el(x, Math.cos(a) * 11, -34 + b + Math.sin(a) * 7, 1, 1, '#9bf'); }                     // ışıldayan benekler
    },
    brogo(x, ts) { // yosunlu kaya dev, mantarlı, çatlaklarından ışık sızar
      const b = Math.sin(ts / 700) * .6, gl = .5 + .4 * Math.sin(ts / 500);
      el(x, 0, 2, 22, 5, 'rgba(0,0,0,.35)');
      [-1, 1].forEach(d => { x.fillStyle = '#5b5e66'; x.fillRect(d * 8 - 5, -10, 10, 10); x.fillStyle = '#3f4249'; x.fillRect(d * 8 - 5, -3, 10, 3); });                    // ayaklar
      const g = x.createLinearGradient(-20, 0, 20, 0); g.addColorStop(0, '#80838c'); g.addColorStop(.5, '#a3a6ad'); g.addColorStop(1, '#5a5d66');
      x.fillStyle = g; x.beginPath(); x.moveTo(-19, -9); x.lineTo(-23, -34 + b); x.lineTo(-13, -49 + b); x.lineTo(13, -49 + b); x.lineTo(23, -34 + b); x.lineTo(19, -9); x.closePath(); x.fill();   // gövde
      [-1, 1].forEach(d => { x.fillStyle = '#6e717a'; x.beginPath(); x.moveTo(d * 21, -44 + b); x.lineTo(d * 33, -30 + b); x.lineTo(d * 31, -8); x.lineTo(d * 23, -9); x.lineTo(d * 20, -30 + b); x.closePath(); x.fill(); });   // dev kollar
      x.strokeStyle = `rgba(255,150,40,${gl})`; x.lineWidth = 1.6; x.shadowColor = '#ff9a3c'; x.shadowBlur = 6; x.beginPath(); x.moveTo(-10, -44 + b); x.lineTo(-4, -34 + b); x.lineTo(-9, -24 + b); x.moveTo(6, -40 + b); x.lineTo(12, -28 + b); x.lineTo(7, -16); x.stroke(); x.shadowBlur = 0;    // ışık çatlakları
      x.fillStyle = '#4c8a3c'; x.beginPath(); x.moveTo(-14, -49 + b); for (let i = 0; i <= 6; i++) x.lineTo(-14 + i * 4.7, -49 + b - (i % 2 ? 6 : 2)); x.lineTo(14, -47 + b); x.lineTo(-14, -45 + b); x.fill();      // yosun
      el(x, 0, -53 + b, 7, 6, '#8d9098');                                                                                                               // küçük baş
      el(x, -2.6, -53 + b, 1.5, 1.5, `rgba(255,190,80,${.6 + gl * .4})`); el(x, 2.6, -53 + b, 1.5, 1.5, `rgba(255,190,80,${.6 + gl * .4})`);
      x.fillStyle = '#6aa853'; x.beginPath(); x.moveTo(-5, -49 + b); x.quadraticCurveTo(0, -38 + b, 5, -49 + b); x.fill();                                 // yosun sakal
      [[16, -52 + b, '#d94f4f'], [21, -48 + b, '#e8c24a']].forEach(m => { x.fillStyle = '#e9e2d0'; x.fillRect(m[0] - .8, m[1], 1.6, 5); el(x, m[0], m[1], 4, 2.6, m[2]); });   // omuzda mantarlar
    },
    ahsa(x, ts) { // büyük gece güvesi kanatlı, maskeli yüzlü, çok kollu yaşlı
      const b = Math.sin(ts / 650) * 2 - 4, fl = Math.sin(ts / 480) * .12;
      el(x, 0, 1, 14, 3, 'rgba(0,0,0,.25)');
      [-1, 1].forEach(d => { [['#5b3a8c', 34, 30, -42, -.5], ['#7c4fb0', 28, 22, -28, .15]].forEach(w => { x.save(); x.translate(d * 4, w[3] + b); x.rotate(d * (w[4] + fl)); const g = x.createRadialGradient(d * 16, 0, 2, d * 16, 0, 32); g.addColorStop(0, '#f3d98a'); g.addColorStop(.5, w[0]); g.addColorStop(1, '#25143f'); x.fillStyle = g; x.beginPath(); x.ellipse(d * 18, 0, w[1] * .6, w[2] * .55, d * .3, 0, 7); x.fill(); el(x, d * 20, -2, 4.5, 4.5, '#ffe9a8'); el(x, d * 20, -2, 2, 2, '#2a1250'); x.restore(); }); });   // kanatlar + göz lekeleri
      x.fillStyle = '#2f2144'; x.beginPath(); x.moveTo(-9, -14 + b); x.lineTo(-13, 0); x.lineTo(13, 0); x.lineTo(9, -14 + b); x.closePath(); x.fill();       // pelerin
      el(x, 0, -28 + b, 7, 16, '#d8cfe8');                                                                                                              // gövde
      x.strokeStyle = '#c8bddc'; x.lineWidth = 1.5; x.lineCap = 'round'; [[-1, -34], [1, -34], [-1, -27], [1, -27]].forEach((a, i) => { x.beginPath(); x.moveTo(a[0] * 5, a[1] + b); x.lineTo(a[0] * (16 + (i > 1 ? 3 : 0)), a[1] + 8 + b + Math.sin(ts / 500 + i) * 2); x.stroke(); });     // dört kol
      el(x, 0, -46 + b, 7, 8.5, '#f1ecfa');                                                                                                             // maske yüz
      el(x, -2.8, -47 + b, 1.2, 2.4, '#1a0f2e'); el(x, 2.8, -47 + b, 1.2, 2.4, '#1a0f2e'); x.strokeStyle = '#a58fd0'; x.lineWidth = .8; x.beginPath(); x.moveTo(0, -45 + b); x.lineTo(0, -41 + b); x.stroke();
      x.strokeStyle = '#e8d2ff'; x.lineWidth = 1.2; [-1, 1].forEach(d => { x.beginPath(); x.moveTo(d * 3, -53 + b); x.quadraticCurveTo(d * 10, -64 + b, d * 15, -61 + b + Math.sin(ts / 400) * 1.5); x.stroke(); for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(d * (7 + k * 2), -58 + b - k * .8); x.lineTo(d * (9 + k * 2.4), -62 + b - k * .6); x.stroke(); } });     // tüylü antenler
      for (let i = 0; i < 6; i++) { const a = ts / 900 + i * 1.05; el(x, Math.cos(a) * 20, -30 + b + Math.sin(a * 1.3) * 16, .9, .9, `rgba(255,236,160,${.5 + .4 * Math.sin(a * 3)})`); }          // ışık tozu
    }
  };
  const BOY = { pumbu: .85, zirik: .9, mograt: .9, selu: .9, brogo: 1, ahsa: .95 };
  function alienCiz(x, id, px, py, s, ts, yuru) {
    x.save(); x.translate(px, py + (yuru ? Math.sin(ts / 120) * 1.2 : 0)); x.scale(s * (BOY[id] || 1) * 1.15, s * (BOY[id] || 1) * 1.15); try { ciz[id](x, ts); } catch (e) { } x.restore();
  }
  window.uzAlienCiz = alienCiz;
  /* ---------- Sahne: başlık → iniş → kapı → yürüyüş → konuşma → hediye → hatıra → gidiş → kalkış ---------- */
  let A = null, bos = 0;
  const kolAcik = () => { const e = G('kolEkran'); return !!e && e.style.display !== 'none' && !['evIc', 'seraIc', 'suEkran', 'rkIc', 'kolModal', 'telEkran'].some(i => { const q = G(i); return !!q && getComputedStyle(q).display !== 'none' && !!q.getClientRects().length; }); };
  const ust = () => ['avSec', 'adEkran', 'hkKart', 'pinSinema', 'pinSor', 'pinMenu', 'kolSin', 'odulEkran', 'tlsEkran', 'olKart', 'olPerde', 'olSinema', 'kmUyari', 'kmEl', 'kilitKutla', 'hatKutla', 'adTeklif', 'hkKalkis'].some(G) || (window.odulAcik && odulAcik()) || document.hidden || !!window.__duel || !!(G('panelEkran') && G('panelEkran').classList.contains('katman-acik'));
  const hazirMi = () => !!(v3.hk && v3.hk.giris && v3.kol3 && v3.kol3.avatar >= 0) && !window.__duel;
  const siradaki = zr => { const z = UZ(); zr = zr || v3.zirve || 0; if (z.bek && BY[z.bek] && !z.g.includes(z.bek)) return BY[z.bek]; return z.sb === zr ? null : LIST.find(a => !z.g.includes(a.id) && zr >= a.b) || null; };
  const firtina = () => { try { return !!(window.__olTest && __olTest.vakti()); } catch (e) { return false; } }; // gelen fırtına önce yaşanır
  window.uzKart = zr => siradaki(zr) ? { yeni: 1, bas: t('Davetsiz misafirin var', 'You have an uninvited guest'), ic: '', dg: t('Karşıla', 'Meet them'), is: 'uzGit()' } : null;
  window.uzGit = () => { const n = siradaki(); if (n && !A) baslat(n.id); };
  const yaz = m => { const e = G('uzYaz'); if (!e) return; e.style.opacity = m ? 1 : 0; if (m) e.lastChild.textContent = m; };
  function ugultu(sn, f0, f1) { // motor sesi
    try { if (!window.KM || KM.muted || KM.hiddenOff || !KM.ctx || !KM.bus || !KM.bus.noise) return; const c = KM.ctx, T = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(), o = c.createOscillator(), og = c.createGain(); s.buffer = KM.bus.noise; s.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(f0 * 4, T); f.frequency.linearRampToValueAtTime(f1 * 4, T + sn); o.type = 'sine'; o.frequency.setValueAtTime(f0, T); o.frequency.exponentialRampToValueAtTime(f1, T + sn); og.gain.value = .35; a.gain.setValueAtTime(.0001, T); a.gain.linearRampToValueAtTime(.16, T + sn * .35); a.gain.linearRampToValueAtTime(.0001, T + sn); s.connect(f); f.connect(a); o.connect(og); og.connect(a); a.connect(c.destination); s.start(); o.start(); s.stop(T + sn); o.stop(T + sn); } catch (e) { hataKaydi(e, 'uz-motor'); }
  }
  const sade = () => { try { return matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } };
  const titre = v => { try { muzikMotoru.titret(v); } catch (e) { hataKaydi(e, 'uz-titre'); } };
  function baslat(id, atla, deneme) {
    if (A) bitir(1); const z = UZ(); if (!deneme) { z.bek = id; v3Yaz(); } A = { id, deneme: !!deneme, ph: 'bas', t0: performance.now(), cam: null };
    const d = document.createElement('div'); d.id = 'uzPerde'; d.dataset.noemoji = '1'; d.innerHTML = `<div id="uzBlok"></div><div id="uzYaz" role="status"><b>PIN</b><span></span></div><div id="uzKara" class="ac"><svg viewBox="0 0 200 120" width="200" height="120" aria-hidden="true"><defs><linearGradient id="uzI" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5eead4" stop-opacity=".75"/><stop offset="1" stop-color="#5eead4" stop-opacity="0"/></linearGradient><linearGradient id="uzG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b7c6d8"/><stop offset="1" stop-color="#2a3448"/></linearGradient></defs><path d="M78 52L46 118H154L122 52Z" fill="url(#uzI)"/><ellipse cx="100" cy="32" rx="30" ry="21" fill="#8ff0e2" opacity=".55"/><ellipse cx="100" cy="44" rx="72" ry="15" fill="url(#uzG)"/><g fill="#5eead4"><circle cx="48" cy="46" r="3"/><circle cx="74" cy="51" r="3"/><circle cx="100" cy="53" r="3"/><circle cx="126" cy="51" r="3"/><circle cx="152" cy="46" r="3"/></g></svg><strong>${t('Davetsiz misafirin var!', 'You have an uninvited guest!')}</strong></div>`;
    G('kozmosKasa').appendChild(d); G('kozmosKasa').classList.add('olayda'); try { muzikMotoru.efektCal('alarm'); } catch (e) { hataKaydi(e, 'uz-alarm'); } titre([40, 60, 40, 60, 120]);
    if (atla) { yerles(); G('uzKara').remove(); faz('bekle'); }
  }
  /* kahraman ve Pin iniş yerinin yanına alınır (perde kapalıyken); sonunda eski yerlerine dönerler */
  function yerles() {
    if (!A || A.av) return; const kol = G('kolEkran'); if (!kol || kol.style.display === 'none' || oyunDurumu.aktifEkran !== 'splash') kolonAc();
    ['hkKart', 'adTeklif'].forEach(i => { const q = G(i); if (q) q.remove(); }); try { kolEylemKapat(); kolCekmeceKapat(); } catch (e) { hataKaydi(e, 'uz-kapat'); }
    const a = __kolIc.av(); A.av = { x: a.x, y: a.y }; A.cam = KAM; a.gir = false; __kolSakla(false); a.x = BEN.x + 50; a.y = BEN.y; __kolGit(BEN.x + 50, BEN.y);
  }
  function faz(p) {
    if (!A) return; A.ph = p; A.t0 = performance.now(); { const c = G('kolCv'), y = (p === 'yuru' || p === 'bekle' || p === 'hediye') && !sade(); c.style.transition = 'transform 1.4s ease-in-out'; c.style.transformOrigin = '84% 62%'; if (p !== 'in') c.style.transform = y ? 'scale(1.38)' : ''; } const ad = BY[A.id].ad;
    if (p === 'in') { const k = G('uzKara'); if (k) k.classList.remove('ac'); yaz(t('Davetsiz misafirin var!', 'You have an uninvited guest!')); ugultu(4.4, 260, 55); titre([80, 60, 80, 60, 120, 60, 160, 60, 220]); setTimeout(() => { if (A && A.ph === 'in') __kolGit(BEN.x, BEN.y); }, 1400); }
    else if (p === 'kapi') { titre([180]); try { muzikMotoru.efektCal('saf'); } catch (e) { hataKaydi(e, 'uz-kapi'); } yaz(t('Kapı açılıyor…', 'The hatch is opening…')); }
    else if (p === 'yuru') yaz(t('Biri geliyor…', 'Someone is coming…'));
    else if (p === 'bekle') { yaz(''); sohbet(); }
    else if (p === 'git') { const k = G('uzSohbet'); if (k) k.remove(); yaz(t(`${ad} gidiyor.`, `${ad} is leaving.`)); }
    else if (p === 'kalk') { ugultu(3.2, 55, 320); titre([160, 50, 120, 50, 90, 50, 60]); }
    else if (p === 'son') { yaz(''); const k = G('uzKara'); if (k) { k.innerHTML = ''; k.classList.add('ac'); } }
  }
  function bitir(iptal) { // iptal: koloni kapandı; hediye alınmadıysa sahne sonraki girişte baştan oynar
    const a = A; if (!a) return; A = null; bos = 0; ['uzSohbet'].forEach(i => { const q = G(i); if (q) q.remove(); }); G('kozmosKasa').classList.remove('olayda'); Object.assign(G('kolCv').style, { transform: '', transition: '', transformOrigin: '' });
    if (a.av) { const v = __kolIc.av(); v.x = a.av.x; v.y = a.av.y; __kolGit(a.av.x, a.av.y); } const d = G('uzPerde'), k = G('uzKara'); if (!d) return; if (iptal || !k) return d.remove(); d.style.pointerEvents = 'none'; G('uzBlok').remove(); d.id = 'uzPerdeSon'; requestAnimationFrame(() => k.classList.remove('ac')); setTimeout(() => d.remove(), 600);
  }
  const SONRA = { bas: 'in', in: 'kapi', kapi: 'yuru', yuru: 'bekle', git: 'kalk', kalk: 'son' };
  function kontrol() {
    if (A) {
      const u = performance.now() - A.t0; if (A.ph === 'bas') { if (u > 500) yerles(); } else if (!kolAcik()) return bitir(1);
      if (A.ph === 'hediye') { if (u < 400 || (window.odulAcik && odulAcik()) || G('odulEkran')) return; if (!A.hat) { A.hat = 1; if (!A.deneme) { try { hatiraVer(A.id); } catch (e) { hataKaydi(e, 'uz-hatira'); } } return; } if (!G('hatKutla')) faz('git'); return; }
      if (SUR[A.ph] && u >= SUR[A.ph]) A.ph === 'son' ? bitir() : faz(SONRA[A.ph]); return;
    }
    const e = oyunDurumu.aktifEkran; if (e !== 'life' && e !== 'splash' || !siradaki() || !hazirMi() || ust() || firtina()) { bos = 0; return; }
    if (e === 'life') { const k = G('kzKart'); if (!k || !k.classList.contains('kapali') || (window.__kyTest && __kyTest.gerek(oyunDurumu.bolumNo + 1))) { bos = 0; return; } } else if (!kolAcik() || (window.__evSahne && __evSahne())) { bos = 0; return; }
    if (++bos >= 6) baslat(siradaki().id);
  }
  setInterval(() => { try { kontrol(); } catch (e) { hataKaydi(e, 'uz'); } }, 120);
  window.uzKam = () => A && A.cam != null ? A.cam : null; window.uzPin = () => A && A.cam != null ? PIN : null;
  window.uzCiz = function (N, x, ts, gece, sc) {
    if (!A || A.cam == null || A.ph === 'bas' || A.ph === 'son') return; const a = A, u = Math.min(1, (performance.now() - a.t0) / (SUR[a.ph] || 1)); let sy = SH.y, rampa = 0, isik = 0, alev = 0, toz = 0, buh = 0, kx = VP.x, ky = VP.y, goster = false, yuru = false, bak = -1;
    if (a.ph === 'in') { const e = ez(u); sy = SH.y - 560 * (1 - e); if (!sade()) { G('kolCv').style.transition = 'none'; const g = u > .5 && u < .98 ? Math.sin((u - .5) / .48 * Math.PI) * 5 : 0; G('kolCv').style.transform = g ? `scale(1.02) translate(${(Math.random() - .5) * g}px,${(Math.random() - .5) * g}px)` : ''; } isik = 1 - e * .4; alev = Math.max(0, 1 - e * 1.05); toz = u > .55 ? Math.min(1, (u - .55) / .35) * (u > .95 ? 0 : 1) : 0; }
    else if (a.ph === 'kapi') { rampa = ez(u); isik = .5; buh = 1; }
    else if (a.ph === 'yuru') { rampa = 1 - u * .15; goster = true; yuru = true; kx = SH.x + 60 + (VP.x - SH.x - 60) * ez(u); ky = SH.y + 18 + (VP.y - SH.y - 18) * ez(u); buh = .8; }
    else if (a.ph === 'bekle' || a.ph === 'hediye') { goster = true; rampa = .85; buh = .5; }
    else if (a.ph === 'git') { goster = true; yuru = true; rampa = .85 + .15 * u; kx = VP.x + (SH.x + 60 - VP.x) * ez(u); ky = VP.y + (SH.y + 18 - VP.y) * ez(u); if (u > .85) goster = false; }
    else if (a.ph === 'kalk') { const e = u * u * (3 - 2 * u); sy = SH.y - 620 * e * u; isik = .3 + e * .7; alev = Math.min(1, .3 + e * 1.2); }
    const sS = sc(SH.y); N.push({ y: SH.y, c: () => { try { const yk = Math.min(1, (SH.y - sy) / 260); if (yk > .01) { x.fillStyle = `rgba(0,0,0,${.3 * (1 - yk)})`; x.beginPath(); x.ellipse(SH.x, SH.y + 2, 118 * sS * (1 - yk * .5), 11 * sS * (1 - yk * .5), 0, 0, 7); x.fill(); } window.renderAlienCraft(x, SH.x, sy, sS, ts, { havada: yk > .01,  rampa, isik, alev, toz, buhar: buh }); } catch (e) { } } });
    if (goster) N.push({ y: ky, c: () => { const s = sc(ky); alienCiz(x, a.id, kx, ky, s, ts, yuru); } });
  };
  /* ---------- Sohbet: yalnız Pin çevirir ---------- */
  const SIM = { altin: ['◎', 'altın', 'gold'], enerji: ['⚡', 'enerji', 'energy'], tokluk: ['🍲', 'tokluk', 'fullness'], yakit: ['🚀', 'yakıt', 'fuel'] };
  function hedText(a) { return a.hed.map(h => SIM[h[0]] ? `${SIM[h[0]][0]} ${h[1]} ${t(SIM[h[0]][1], SIM[h[0]][2])}` : elAd(h[0])).join(' • '); }
  function hediyeVer(a) {
    a.hed.forEach(h => {
      const [k, n] = h;
      if (k === 'altin') { oyunDurumu.altin += n; try { hudYenile(); } catch (e) { } }
      else if (k === 'enerji' || k === 'tokluk') { try { const e = __evIc.E(); e[k] = Math.min(100, Math.max(e[k] || 0, n)); } catch (e) { } }
      else if (k === 'yakit') { try { window.hkYakitEkle ? hkYakitEkle(n) : (oyunDurumu.altin += n * 5); } catch (e) { } }
      else { try { const e = __evIc.E(); e.dolap[k] = Math.min(Math.max(e.dolap[k] || 0, window.__denge ? __denge.kap() : 30), (e.dolap[k] || 0) + n); } catch (e) { } }
    });
    v3Yaz(); try { window.hkLogEkle && hkLogEkle('sis', `Uzaylı ${a.ad} geldi, hediye bıraktı.`, `Alien ${a.ad} visited and left a gift.`); } catch (e) { }
  }
  function sohbet() {
    if (G('uzSohbet')) return; const a = BY[A.id], d = document.createElement('div'); d.id = 'uzSohbet'; d.setAttribute('role', 'dialog'); let i = 0;
    d.style.cssText = 'position:fixed;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 20px);z-index:9450;display:flex;justify-content:center';
    d.innerHTML = `<div style="width:min(92vw,360px);background:#0b1626;border:1.5px solid #2dd4bf;border-radius:18px;padding:12px;box-shadow:0 12px 40px rgba(0,0,0,.6);font-family:Figtree,system-ui;color:#e2fff9">
      <div style="display:flex;gap:10px;align-items:center"><canvas id="uzPort" width="150" height="190" style="width:75px;height:95px;flex:none;background:radial-gradient(circle at 50% 70%,#1d3b4d,#0b1626);border-radius:12px"></canvas>
      <div style="flex:1;min-width:0"><div style="font:800 16px Figtree">${a.ad}</div><div id="uzGl" style="font:700 15px monospace;color:#5eead4;opacity:.7;margin:2px 0 6px;letter-spacing:2px">${a.gl}</div><div style="display:flex;align-items:center;gap:6px;font:700 11px Figtree;color:#99f6e4">${a.dus ? '<span style="font-size:15px">💭</span>' : '<canvas id="uzPin" width="40" height="40" style="width:20px;height:20px"></canvas>'}${a.dus ? t('Düşünceyle konuşuyor', 'Speaks by thought') : t('Pin çeviriyor', 'Pin translates')}</div></div></div>
      <div id="uzSoz" style="min-height:52px;margin:10px 0;${a.dus ? 'padding:10px 14px;border:1.5px dashed #a5f3fc;border-radius:26px;background:rgba(165,243,252,.10);font:italic 700 16px/1.3 Figtree;color:#ecfeff;text-align:center' : 'font:800 17px/1.3 Figtree;color:#fff'}"></div>
      <button type="button" id="uzIleri" style="width:100%;height:46px;border-radius:13px;border:0;background:#14b8a6;color:#04201c;font:800 15px Figtree"></button></div>`;
    document.body.appendChild(d);
    const pc = G('uzPort').getContext('2d'), pn = a.dus ? { clearRect() { } } : G('uzPin').getContext('2d'); let raf = 0;
    const tick = ts => { if (!G('uzSohbet')) return; pc.clearRect(0, 0, 150, 190); alienCiz(pc, a.id, 75, 178, 2.3, ts, false); pn.clearRect(0, 0, 40, 40); try { !a.dus && window.__pinCiz && __pinCiz(pn, 20, 37, .85, ts, { ac: 1 }); } catch (e) { } raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    const goster = () => {
      const son = i >= a.sat.length; G('uzSoz').textContent = son ? '🎁 ' + hedText(a) : (a.dus ? '“' : '') + t(a.sat[i][0], a.sat[i][1]) + (a.dus ? '”' : ''); G('uzIleri').textContent = son ? t('Hediyeyi al', 'Take gift') : t('Devam', 'Next');
      try { window.__pinTitre && 0; } catch (e) { }
    };
    G('uzIleri').onclick = () => {
      if (i < a.sat.length) { i++; goster(); return; }
      d.remove(); cancelAnimationFrame(raf); if (!A) return; if (!A.deneme) { const z = UZ(); if (!z.g.includes(a.id)) { hediyeVer(a); z.g.push(a.id); } z.bek = null; z.sb = v3.zirve || 0; v3Yaz(); }
      try { odulSahne({ bas: t(`${a.ad} hediyesi`, `Gift from ${a.ad}`), liste: a.hed.map(([k, n]) => SIM[k] ? { tur: k, n } : { tur: 'el', k, n }) }); } catch (e) { hataKaydi(e, 'uz-odul'); } faz('hediye');
    };
    goster();
  }
  const st = document.createElement('style'); st.textContent = `:is(#uzPerde,#uzPerdeSon){position:absolute;inset:0;z-index:9300;pointer-events:none}#uzBlok{pointer-events:auto;position:absolute;left:0;right:0;bottom:0;top:calc(env(safe-area-inset-top,0px) + 58px)}
#uzKara{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:24px;text-align:center;background:radial-gradient(circle at 50% 42%,#12324a,#0a0d26 60%,#05040f);opacity:0;transition:opacity .45s}#uzKara.ac{opacity:1;pointer-events:auto}#uzKara svg{animation:uzSal 1.6s ease-in-out infinite}#uzKara strong{font:800 27px/1.25 Unbounded,Figtree,sans-serif;color:#d9fffa;text-shadow:0 0 22px rgba(94,234,212,.7)}@keyframes uzSal{50%{transform:translateY(-10px)}}
#uzYaz{position:absolute;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 136px);width:max-content;max-width:88%;display:flex;align-items:center;gap:8px;padding:9px 15px 9px 9px;border-radius:14px;background:rgba(8,14,30,.9);border:1px solid #5eead4;color:#e9fffb;font:700 16px/1.25 Figtree,system-ui;opacity:0;transition:opacity .3s}#uzYaz b{padding:2px 7px;border-radius:7px;border:1px solid rgba(94,234,212,.6);color:#5eead4;font-size:12px}
body:has(#uzPerde) :is(#pinBild,#toastKutusu,#kolSoz,#ipucuSerit,#kzBar){visibility:hidden!important}@media (prefers-reduced-motion:reduce){#uzKara svg{animation:none}}`; document.head.appendChild(st);
  /* yalnız test sitesi: ?uzayli=1…6 → sahneyi hemen gösterir; kayda ve altına dokunmaz */
  { const m = /[?&]uzayli=([1-6])\b/.exec(location.search); if (m && /(github\.io|^localhost$|^127\.0\.0\.1$)/.test(location.hostname) && !window.Capacitor) { let n = 0; const iv = setInterval(() => { const i = G('ekranIntro'); if (oyunDurumu.aktifEkran !== 'splash' || (i && getComputedStyle(i).display !== 'none') || ust()) return; if (++n < 4) return; clearInterval(iv); if (!hazirMi()) return toastGoster('Önce koloniye bir kez gir', 'amber'); baslat(LIST[m[1] - 1].id, 0, 1); }, 400); } }
  window.__uzTest = { reset: () => { if (A) bitir(1); }, spawn: (id, atla) => baslat(id || 'pumbu', atla !== false), ph: () => A && A.ph, durum: () => UZ(), LIST, siradaki };
})();
