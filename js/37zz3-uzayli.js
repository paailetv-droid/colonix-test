/* ColoniX — Uzaylı ziyaretçiler: Bölüm 30, 35, 40, 45, 50, 55 bitince koloniye birer uzaylı gelir.
   • Her biri farklı, garip görünümlü (insana benzemez), her biri farklı hediye bırakır.
   • Konuşma YALNIZ Pin üzerinden: Pin çevirir (serbest yazı yok). Zorunlu değil: oyuncu dokunmazsa uzaylı bekler.
   • Eski mekik ziyaretçileri kapalıdır (js/37f-ziyaret.js kontrol() döngüsü durdurulur).
   • Durum: v3.uz = { g:[geçen id'ler], bek:id|null }.  Test: __uzTest.spawn(id), __uzTest.ph(). */
(function () {
  'use strict';
  const G = id => document.getElementById(id), EN = () => window.dilAl && window.dilAl() === 'en', t = (tr, en) => EN() ? en : tr;
  const SH = { x: 930, y: 252 }, VP = { x: 1062, y: 272 };
  const SUR = { in: 3000, kapi: 900, yuru: 1500, git: 1300, kalk: 2400 };
  const UZ = () => { v3.uz = v3.uz || {}; const z = v3.uz; z.g = z.g || []; return z; };
  const ez = u => 1 - Math.pow(1 - Math.min(1, Math.max(0, u)), 3);
  /* ---------- Uzaylılar ---------- */
  const LIST = [
    { id: 'pumbu', tel: ['mira', "Pümbü mü? Bizim vadiye de kulaklı bir ışık uğradı. Dost canlısı, korkma.", "Pümbü? A big-eared light visited our valley too. Friendly, do not worry."], b: 30, ad: 'Pümbü', gl: '◔ ⌇ ⟟',
      sat: [['Işığını uzaktan gördük.', 'We saw your light from afar.'], ['Kulaklarım titredi. Burası canlı.', 'My ears trembled. This place is alive.'], ['Al: bizim kökten bir armağan.', 'Take this gift from our roots.']],
      hed: [['altin', 100], ['H', 4], ['O', 4], ['C', 4]] },
    { id: 'zirik', tel: ['tano', "Zırık: “bir kapı, bir ışık, bir sen.” Kapı sinyalimizin sayımıyla aynı. Bip.", "Zırık: “one gate, one light, one you.” It matches the gate signal count. Beep."], b: 35, ad: 'Zırık', gl: '⍜ ⌁ ⟁',
      sat: [['Sayıyorum: bir kapı, bir ışık, bir sen.', 'I count: one gate, one light, one you.'], ['Kapı beni korkutuyor, seni değil.', 'The gate scares me, not you.'], ['Bunu sakla. Gerekecek.', 'Keep this. You will need it.']],
      hed: [['altin', 60], ['N', 6], ['P', 6], ['K', 6]] },
    { id: 'mograt', tel: ['bora', "Mograt takas istemez, dostluk ister. Ona pırıltı satmaya kalkma, evlat.", "Mograt wants friendship, not trade. Do not try to sell him sparkle."], b: 40, ad: 'Mograt', gl: '⌬ ⍟ ⌇',
      sat: [['Pırıltı seviyorum. Sende çok var.', 'I love sparkle. You have plenty.'], ['Takas istemem. Dostluk yeter.', 'No trade. Friendship is enough.'], ['Cebimden bir şey düştü: senin olsun.', 'Something fell from my pocket: it is yours.']],
      hed: [['altin', 80], ['Na', 8], ['Cl', 8]] },
    { id: 'selu', tel: ['yuna', "Selü suyun şarkısını duymuş. Seranı iyi sula: bitkiler de dinler.", "Selü heard the water sing. Water your greenhouse well: plants listen too."], b: 45, ad: 'Selü', gl: '≈ ◌ ≈',
      sat: [['Sudan geldim. Buranın suyu şarkı söylüyor.', 'I came from water. Your water sings.'], ['Dinlersen kalbin yavaşlar.', 'Listen, and your heart slows.'], ['Sana dinlenme bırakıyorum.', 'I leave you rest.']],
      hed: [['altin', 80], ['enerji', 100], ['tokluk', 100]] },
    { id: 'brogo', tel: ['sefa', "Yürüyen dağ mı? Unutmayan dost en iyisidir. Yakıtı iyi kullan.", "A walking mountain? A friend who never forgets is the best. Use that fuel well."], b: 50, ad: 'Brogo', gl: '▤ ▥ ▤',
      sat: [['Ben yürüyen dağım. Yavaşım, unutmam.', 'I am a walking mountain. Slow, but I never forget.'], ['Sen çabuksun. Birlikte iyi oluruz.', 'You are quick. We make a good pair.'], ['Bu taş yolda sana yakıt olsun.', 'May this stone fuel your road.']],
      hed: [['altin', 100], ['yakit', 20]] },
    { id: 'ahsa', tel: ['leyla', "Ahşa kapının öbür yanını görmüş. Sinyalin yönü aynı: doğru söylüyor.", "Ahşa saw the other side of the gate. The signal points the same way: she is right."], b: 55, ad: 'Ahşa', gl: '✦ ᛟ ✦',
      sat: [['Çok eski bir ışığın kızıyım.', 'I am the daughter of a very old light.'], ['Kapının öbür yanını gördüm.', 'I have seen the other side of the gate.'], ['Senin için son bir armağan.', 'One last gift for you.']],
      hed: [['altin', 500], ['H', 10], ['C', 10], ['O', 10], ['N', 10]] }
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
  /* ---------- Sahne: iniş → bekle → git ---------- */
  let A = null;
  const kolAcik = () => { const e = G('kolEkran'); return !!e && e.style.display !== 'none' && !['evIc', 'seraIc', 'suEkran'].some(i => { const q = G(i); return !!q && getComputedStyle(q).display !== 'none'; }); };
  function baslat(id, atla) {
    const z = UZ(); z.bek = id; A = { id, ph: atla ? 'bekle' : 'in', t0: performance.now(), say: 0 }; v3Yaz();
    if (!atla) { try { muzikMotoru.efektCal('saf'); muzikMotoru.titret([30, 60, 30]); } catch (e) { } try { window.pinBildir && pinBildir(t('Uzaylı geldi. Yanına git.', 'An alien arrived. Go to them.'), 'uz-' + id, 60000); } catch (e) { } }
  }
  function faz(p) { if (A) { A.ph = p; A.t0 = performance.now(); } }
  function kontrol() {
    if (A && A.ph !== 'bekle' && SUR[A.ph] && performance.now() - A.t0 >= SUR[A.ph]) { const sira = { in: 'kapi', kapi: 'yuru', yuru: 'bekle', git: 'kalk' }; if (A.ph === 'kalk') { const z = UZ(); z.g.push(A.id); z.bek = null; A = null; v3Yaz(); } else faz(sira[A.ph]); }
    if (A || !kolAcik()) return; const z = UZ();
    if (z.bek && BY[z.bek]) { A = { id: z.bek, ph: 'bekle', t0: performance.now(), say: 0 }; return; }
    const n = LIST.find(a => !z.g.includes(a.id) && (v3.zirve || 0) >= a.b); if (n) baslat(n.id);
  }
  setInterval(() => { try { kontrol(); } catch (e) { hataKaydi && hataKaydi(e, 'uz'); } }, 700);
  window.uzCiz = function (N, x, ts, gece, sc) {
    if (!A) return; const a = A, u = Math.min(1, (performance.now() - a.t0) / (SUR[a.ph] || 1)); let sy = SH.y, rampa = 0, isik = 0, alev = 0, toz = 0, buh = 0, kx = VP.x, ky = VP.y, goster = false, yuru = false, bak = -1;
    if (a.ph === 'in') { const e = ez(u); sy = SH.y - 300 * (1 - e); isik = 1 - e * .4; alev = Math.max(0, 1 - e * 1.05); toz = u > .55 ? Math.min(1, (u - .55) / .35) * (u > .95 ? 0 : 1) : 0; }
    else if (a.ph === 'kapi') { rampa = ez(u); isik = .5; buh = 1; }
    else if (a.ph === 'yuru') { rampa = 1 - u * .15; goster = true; yuru = true; kx = SH.x + 60 + (VP.x - SH.x - 60) * ez(u); ky = SH.y + 18 + (VP.y - SH.y - 18) * ez(u); buh = .8; }
    else if (a.ph === 'bekle') { goster = true; rampa = .85; buh = .5; }
    else if (a.ph === 'git') { goster = true; yuru = true; rampa = .85 + .15 * u; kx = VP.x + (SH.x + 60 - VP.x) * ez(u); ky = VP.y + (SH.y + 18 - VP.y) * ez(u); if (u > .85) goster = false; }
    else if (a.ph === 'kalk') { const e = ez(u); sy = SH.y - 340 * e; isik = .3 + e * .7; alev = Math.min(1, .3 + e * 1.2); }
    const sS = sc(SH.y); N.push({ y: SH.y, c: () => { try { window.renderAlienCraft(x, SH.x, sy, sS, ts, { rampa, isik, alev, toz, buhar: buh }); } catch (e) { } } });
    if (goster) N.push({ y: ky, c: () => { const s = sc(ky); alienCiz(x, a.id, kx, ky, s, ts, yuru);
      if (a.ph === 'bekle') { const p = .5 + .5 * Math.sin(ts / 300); x.save(); x.fillStyle = '#5eead4'; x.globalAlpha = .55 + p * .45; x.beginPath(); x.moveTo(kx - 6, ky - 100 * s - 6 * p); x.lineTo(kx + 6, ky - 100 * s - 6 * p); x.lineTo(kx, ky - 100 * s + 4 - 6 * p); x.closePath(); x.fill(); x.restore(); } } });
  };
  window.uzTikla = function (wx, vy) {
    if (!A || A.ph !== 'bekle' || document.getElementById('uzSohbet')) return false; const s = (window.__kolSc || (y => .6 + (y - 206) / 86 * .4))(VP.y);
    if (Math.abs(wx - VP.x) < 46 && vy > VP.y - 110 && vy < VP.y + 14) { sohbet(); return true; } return false;
  };
  /* ---------- Sohbet: yalnız Pin çevirir ---------- */
  const SIM = { altin: ['◎', 'altın', 'gold'], enerji: ['⚡', 'enerji', 'energy'], tokluk: ['🍲', 'tokluk', 'fullness'], yakit: ['🚀', 'yakıt', 'fuel'] };
  function hedText(a) { return a.hed.map(h => SIM[h[0]] ? `${SIM[h[0]][0]} ${h[1]} ${t(SIM[h[0]][1], SIM[h[0]][2])}` : `${h[0]} ×${h[1]}`).join(' • '); }
  function hediyeVer(a) {
    a.hed.forEach(h => {
      const [k, n] = h;
      if (k === 'altin') { oyunDurumu.altin += n; try { hudYenile(); } catch (e) { } }
      else if (k === 'enerji' || k === 'tokluk') { try { const e = __evIc.E(); e[k] = Math.min(100, Math.max(e[k] || 0, n)); } catch (e) { } }
      else if (k === 'yakit') { try { window.hkYakitEkle ? hkYakitEkle(n) : (oyunDurumu.altin += n * 5); } catch (e) { } }
      else { try { const e = __evIc.E(); e.dolap[k] = Math.min(30, (e.dolap[k] || 0) + n); } catch (e) { } }
    });
    v3Yaz(); try { window.hkLogEkle && a.tel && hkLogEkle(a.tel[0], a.tel[1], a.tel[2]); } catch (e) { }
  }
  function sohbet() {
    const a = BY[A.id], d = document.createElement('div'); d.id = 'uzSohbet'; let i = 0;
    d.style.cssText = 'position:fixed;inset:0;z-index:99960;display:flex;align-items:flex-end;justify-content:center;background:rgba(2,4,16,.55);padding-bottom:calc(env(safe-area-inset-bottom,0px) + 90px)';
    d.innerHTML = `<div style="width:min(92vw,360px);background:#0b1626;border:1.5px solid #2dd4bf;border-radius:18px;padding:12px;box-shadow:0 12px 40px rgba(0,0,0,.6);font-family:Figtree,system-ui;color:#e2fff9">
      <div style="display:flex;gap:10px;align-items:center"><canvas id="uzPort" width="150" height="190" style="width:75px;height:95px;flex:none;background:radial-gradient(circle at 50% 70%,#1d3b4d,#0b1626);border-radius:12px"></canvas>
      <div style="flex:1;min-width:0"><div style="font:800 16px Figtree">${a.ad}</div><div id="uzGl" style="font:700 15px monospace;color:#5eead4;opacity:.7;margin:2px 0 6px;letter-spacing:2px">${a.gl}</div><div style="display:flex;align-items:center;gap:6px;font:700 11px Figtree;color:#99f6e4"><canvas id="uzPin" width="40" height="40" style="width:20px;height:20px"></canvas>${t('Pin çeviriyor', 'Pin translates')}</div></div></div>
      <div id="uzSoz" style="min-height:52px;margin:10px 0;font:800 17px/1.3 Figtree;color:#fff"></div>
      <button type="button" id="uzIleri" style="width:100%;height:46px;border-radius:13px;border:0;background:#14b8a6;color:#04201c;font:800 15px Figtree"></button></div>`;
    document.body.appendChild(d);
    const pc = G('uzPort').getContext('2d'), pn = G('uzPin').getContext('2d'); let raf = 0;
    const tick = ts => { if (!G('uzSohbet')) return; pc.clearRect(0, 0, 150, 190); alienCiz(pc, a.id, 75, 178, 2.3, ts, false); pn.clearRect(0, 0, 40, 40); try { window.__pinCiz && __pinCiz(pn, 20, 37, .85, ts, { ac: 1 }); } catch (e) { } raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    const goster = () => {
      const son = i >= a.sat.length; G('uzSoz').textContent = son ? '🎁 ' + hedText(a) : t(a.sat[i][0], a.sat[i][1]); G('uzIleri').textContent = son ? t('Hediyeyi al', 'Take gift') : t('Devam', 'Next');
      try { window.__pinTitre && 0; } catch (e) { }
    };
    G('uzIleri').onclick = () => {
      if (i < a.sat.length) { i++; goster(); return; }
      d.remove(); cancelAnimationFrame(raf); hediyeVer(a); try { toastGoster('🎁 ' + hedText(a), 'emerald'); muzikMotoru.efektCal('saf'); } catch (e) { } faz('git');
    };
    d.addEventListener('pointerdown', e => { if (e.target === d) { d.remove(); cancelAnimationFrame(raf); } });
    goster();
  }
  window.uzKonum = () => (A && A.ph === 'bekle' ? { x: VP.x, y: VP.y } : null);
  window.__uzTest = { reset: () => { A = null; }, spawn: (id, atla) => baslat(id || 'pumbu', atla !== false), ph: () => A && A.ph, durum: () => UZ(), LIST, sohbet: () => A && sohbet() };
})();
