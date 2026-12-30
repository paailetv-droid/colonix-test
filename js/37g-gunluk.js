/* ColoniX — Günlük katman: her gün yeni bir sebep.
   1) Bugünün Sırrı: arazide her gün başka yerde parlayan bir nesne; bulunca küçük ödül + hikâye. 12 "Kapı parçası" ana hikâyeyi
      (119. Kapı) tamamlar; “Sır Defteri”nde birikir.
   2) Boss bölümü: her 10. bölüm bitince özel afiş + bonus altın.
   Durum: v3.gk = { boss }, v3.sir = { gun, al, defter:[], kapi }.
   Test kancaları: __gkTest.{sirKonum, sirBul}. */
(function () {
  'use strict';
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (tr, en) => EN() ? en : tr;
  const $ = id => document.getElementById(id);
  const gunNo = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  const GK = () => { const g = (v3.gk = v3.gk || {}); if (g.boss == null) g.boss = 0; return g; };
  const SR = () => { const s = (v3.sir = v3.sir || {}); s.defter = s.defter || []; return s; };
  const hs = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const kutu = (id, html, z) => { let o = $(id); if (!o) { o = document.createElement('div'); o.id = id; o.setAttribute('data-noemoji', '1'); document.body.appendChild(o); } o.style.cssText = `position:fixed;inset:0;z-index:${z || 9000};display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(13,18,32,.88)`; o.innerHTML = html; o.onclick = e => { if (e.target === o) o.remove(); }; return o; };
  const ik = (n, s) => window.svgIk ? window.svgIk(n, s) : '';
  const altinEkle = n => { oyunDurumu.altin += n; try { v3Yaz(); } catch (e) { hataKaydi(e, 'gk-altin'); } };

  /* ======================= 1) BUGÜNÜN SIRRI ======================= */
  const ADAY = [[60, 280], [240, 236], [700, 236], [990, 288], [1300, 252], [1610, 236], [2240, 240], [2860, 290]];
  // 16 sıradan bulgu + 12 Kapı parçası (ana hikâye: 119. Kapı)
  const BULGU = [
    ['Parlayan taş', 'Glowing stone', 'Toprağın altından ılık bir taş çıktı. Gezegenin kalp atışı gibi hafifçe titriyor.', 'A warm stone rose from the ground. It trembles like the planet\'s heartbeat.'],
    ['Eski yakıt hücresi', 'Old fuel cell', 'Birinin unuttuğu küçük bir yakıt hücresi. Hâlâ biraz enerji var.', 'A small fuel cell someone forgot. There is still some charge.'],
    ['Tuhaf tohum', 'Strange seed', 'Avucunda kıpırdayan bir tohum. Gece açan bir çiçek olacak gibi.', 'A seed that wriggles in your palm. It looks like a night-blooming flower.'],
    ['Kristal kırıntısı', 'Crystal shard', 'Işığı üç renge bölen bir kırıntı. Güneşe tutunca duvarda gökkuşağı oluşuyor.', 'A shard that splits light into three colours. It paints rainbows on walls.'],
    ['Yıldız tozu', 'Stardust', 'Parmaklarının arasında parlayan ince bir toz. Uzak bir güneşten gelmiş olmalı.', 'A fine glowing dust. It must have come from a distant sun.'],
    ['Rüzgâr çanı', 'Wind chime', 'Metal bir çan. Rüzgâr yokken bile ince bir ses çıkarıyor.', 'A metal chime. It sings softly even without wind.'],
    ['Mors kayıtçısı', 'Morse recorder', 'Küçük bir cihaz: üç kısa, bir uzun darbe tekrar ediyor. Biri bir şey söylemeye çalışıyor.', 'A tiny device repeating three short pulses and one long. Someone is trying to say something.'],
    ['Minik fosil', 'Tiny fossil', 'Taşın içinde kıvrılmış bir deniz canlısı. Burada bir zamanlar su varmış.', 'A sea creature curled inside stone. There once was water here.'],
    ['Kayıp eldiven', 'Lost glove', 'Bir astronot eldiveni. İçinde kuru bir nane yaprağı var.', 'An astronaut glove with a dried mint leaf inside.'],
    ['Süs kabuğu', 'Pretty shell', 'Kulağına tutunca uzak bir okyanus sesi geliyor.', 'Hold it to your ear and a far-off ocean answers.'],
    ['Gizli kaynak', 'Hidden spring', 'Kayanın dibinden ince bir su çıkıyor. Koloninin su deposu için iyi haber.', 'A thin stream trickles from the rock. Good news for the colony\'s water.'],
    ['Cam küre', 'Glass orb', 'İçinde minik bir fırtına dönen cam bir küre.', 'A glass orb with a tiny storm swirling inside.'],
    ['Kuş tüyü', 'Odd feather', 'Hiçbir kuşa benzemeyen mavi bir tüy. Dokununca hafifçe ısınıyor.', 'A blue feather that matches no bird. It warms when touched.'],
    ['Eski harita parçası', 'Map scrap', 'Başka bir gezegenin kıyı çizgisi. Bir köşesinde küçük bir yıldız işareti var.', 'The coastline of another planet. A tiny star is marked in one corner.'],
    ['Pil çiçeği', 'Battery bloom', 'Yaprakları minik bataryalara benzeyen bir bitki. Dokununca kıvılcım atıyor.', 'A plant with leaves like tiny batteries. It sparks when touched.'],
    ['Gece mantarı', 'Night mushroom', 'Karanlıkta yeşil parlayan bir mantar. Yemeyin; sadece bakın.', 'A mushroom glowing green in the dark. Do not eat; just look.']
  ];
  /* rafa konabilen buluntuların çizimi (tabanı 0,0; ~20 px). 'Gizli kaynak' taşınamaz. */
  const el = (x, f, a, b, r, q, d) => { x.fillStyle = f; x.beginPath(); x.ellipse(a, b, r, q, d || 0, 0, 7); x.fill(); }, po = (x, f, P) => { x.fillStyle = f; x.beginPath(); P.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); }, ku = (x, f, a, b, w, h, r) => { x.fillStyle = f; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); }, ci = (x, c, w, P) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); P.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); };
  const isi = (x, c, a, b, r) => { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
  const BCIZ = [
    x => { isi(x, 'rgba(255,190,90,.6)', 0, -7, 15); el(x, '#8a5a3a', 0, -6, 9, 6.5); el(x, '#ffc56b', -1, -7, 5, 3.4); },
    x => { ku(x, '#4a5364', -6, -18, 12, 18, 2.5); ku(x, '#aeb7c4', -4, -20.5, 8, 3, 1); ku(x, '#0f1722', -3.5, -14, 7, 10, 1.5); ku(x, '#4ade80', -2.5, -7, 5, 2.5, .6); },
    x => { el(x, '#7a5636', 0, -7, 5.5, 7.5, .25); el(x, '#b98a55', -1.5, -9, 1.8, 3.6, .25); ci(x, '#86efac', 1.8, [[1, -14], [2, -18], [6, -20]]); },
    x => { po(x, '#a5e8ff', [[-6, 0], [-8, -9], [-2, -19], [5, -10], [6, 0]]); po(x, '#e6fbff', [[-6, 0], [-2, -19], [-1, 0]]); po(x, '#c4a6ff', [[1, 0], [5, -10], [6, 0]]); },
    x => { ku(x, 'rgba(190,220,255,.45)', -6, -15, 12, 15, 3); ku(x, '#8b6a45', -4, -18.5, 8, 4, 1); po(x, '#c9b6ff', [[-5, -1], [-5, -6], [0, -8], [5, -5], [5, -1]]); [[-2, -4], [2, -3], [1, -10]].forEach(([a, b]) => el(x, '#fff', a, b, 1, 1)); },
    x => { ci(x, '#8b97a8', 1.2, [[0, -21], [0, -17]]); ku(x, '#c9a15a', -8, -18, 16, 2.6, 1); [-6, -2, 2, 6].forEach((a, i) => ku(x, '#d5dce8', a - 1, -15, 2, 8 + (i % 2) * 5, 1)); },
    x => { ku(x, '#5a6474', -9, -12, 18, 12, 2.5); ku(x, '#0f1722', -7, -10, 9, 5, 1); [-6, -4, -2].forEach(a => ku(x, '#5eead4', a, -8.3, 1.2, 1.6, .4)); ku(x, '#5eead4', 0, -8.3, 1.6, 1.6, .4); el(x, '#ef4444', 5.5, -7.5, 1.8, 1.8); ci(x, '#aeb7c4', 1.3, [[6, -12], [8, -20]]); },
    x => { el(x, '#9a8a74', 0, -7, 9, 7); x.strokeStyle = '#5d4d3a'; x.lineWidth = 1.5; x.beginPath(); for (let i = 0; i < 26; i++) { const a = i * .5, r = .4 + i * .19; x.lineTo(Math.cos(a) * r, -7 + Math.sin(a) * r); } x.stroke(); },
    x => { ku(x, '#e6ebf2', -6, -11, 11, 11, 3); [-5.6, -2.8, 0, 2.8].forEach((a, i) => ku(x, '#e6ebf2', a, -19 + (i === 0 || i === 3 ? 2 : 0), 2.4, 10, 1.2)); x.save(); x.translate(5, -7); x.rotate(.7); ku(x, '#cdd5e1', -1.5, -7, 3, 8, 1.5); x.restore(); ku(x, '#f59e0b', -6, -3.5, 11, 2.6, .5); },
    x => { po(x, '#f3c6b2', [[-9, -8], [-6, -15], [0, -18], [6, -15], [9, -8], [2, 0], [-2, 0]]); [[-6, -14], [-2.5, -17], [2.5, -17], [6, -14]].forEach(([a, b]) => ci(x, '#c78d76', 1.1, [[0, -1], [a, b]])); },
    null,
    x => { ku(x, '#6b4a2a', -6, -3.5, 12, 3.5, 1.2); el(x, 'rgba(140,190,255,.55)', 0, -12, 8.5, 8.5); x.strokeStyle = '#eef6ff'; x.lineWidth = 1.4; x.beginPath(); x.arc(0, -12, 4.5, .4, 4.4); x.stroke(); x.beginPath(); x.arc(0, -12, 2, 3, 7.4); x.stroke(); el(x, 'rgba(255,255,255,.75)', -3.4, -16, 1.8, 1.2, -.6); },
    x => { x.save(); x.rotate(.35); el(x, '#4a9be0', 0, -11, 4.2, 10); ci(x, '#d8efff', 1, [[0, 0], [0, -20]]); [-6, -10, -14].forEach(b => { ci(x, '#2c6fb0', .8, [[0, b], [3.4, b - 3]]); ci(x, '#2c6fb0', .8, [[0, b], [-3.4, b - 3]]); }); x.restore(); },
    x => { po(x, '#dcc79a', [[-9, -1], [-8, -15], [-2, -14], [3, -16], [9, -13], [7, -7], [9, 0], [1, -1]]); ci(x, '#7a5a33', 1.2, [[-7, -5], [-3, -9], [1, -6], [6, -10]]); el(x, '#c0392b', 5, -4, 1.5, 1.5); },
    x => { ci(x, '#3d7a4d', 1.8, [[0, 0], [0, -11]]); [-1, 1].forEach(k => ku(x, '#4a5364', k * 4 - 1.7, -9, 3.4, 6, .8)); for (let i = 0; i < 5; i++) { const a = i * 1.257 - 1.57; x.save(); x.translate(Math.cos(a) * 4, -15 + Math.sin(a) * 4); x.rotate(a + 1.57); ku(x, '#fbbf24', -1.6, -3, 3.2, 6, .8); ku(x, '#2a303c', -1.6, -3, 3.2, 1.8, .6); x.restore(); } el(x, '#fff7cc', 0, -15, 1.9, 1.9); },
    x => { isi(x, 'rgba(110,255,170,.55)', 0, -11, 14); ku(x, '#d9f5e2', -2, -10, 4, 10, 1.6); x.fillStyle = '#34d37c'; x.beginPath(); x.ellipse(0, -10, 8.5, 7.5, 0, Math.PI, 0); x.fill(); [[-4, -13], [1, -15], [4.5, -12]].forEach(([a, b]) => el(x, '#c9ffdf', a, b, 1.2, 1)); }
  ];
  BULGU.forEach((b, i) => { if (BCIZ[i]) { __esya.tanit('s' + i, b[0], b[2], BCIZ[i]); [[b[0], b[1]], [b[2], b[3]]].forEach(([k, v]) => { if (window.DIL_EN && !DIL_EN.tam[k]) DIL_EN.tam[k] = v; }); } });
  /* Defterde olup çantada olmayan eski buluntular da eşya olur (bir kez çalışması yeter, tekrar zararsız) */
  window.sirEsya = function () { let n = 0; SR().defter.forEach(e => { if (e.kapi) return; const i = BULGU.findIndex(b => b[0] === e.ad || b[1] === e.ad); if (i >= 0 && BCIZ[i] && __esya.ekle('s' + i)) n++; }); if (n) v3Yaz(); return n; };
  const KAPI = [
    ['Boreas-2', 'Kapının ilk parçası: 119 numaralı kapı, tabloda olmayan bir elementin kapısı. Başka kimse bunu bilmiyor mu?', 'First piece: door number 119, the door of an element missing from the table. Does no one else know?'],
    ['Rigel-9', 'Kayıtlarıma göre kapı iki yönlü açılır. İçeri girebilirsin, ama bir şey de çıkabilir.', 'My records say the door opens both ways. You can go in, but something can also come out.'],
    ['Triton-5', 'Rotaları çizerken fark ettim: bütün sinyaller aynı noktadan bir kez geçiyor. Kapıdan.', 'Charting routes I noticed: every signal passes through one point once. The door.'],
    ['Flora-4', 'Kapının çevresindeki bitkiler hiç solmuyor. Zaman orada başka işliyor olmalı.', 'Plants around the door never wilt. Time must run differently there.'],
    ['Quasar-6', 'Kapıyı ilk bulanlar onu kilitlemiş. Anahtar bir element değil, bir nota.', 'Whoever found the door first locked it. The key is not an element but a note.'],
    ['Zephyr-1', 'Gök gürültüsü gibi bir ses duyuldu; sonra kapının üstündeki işaretler yandı. Anlamlarını çözemedim.', 'A thunder-like sound, then the marks above the door lit up. I could not read them.'],
    ['Zil', 'Bizim dilimizde 119 "uyuyan"  demek. Kapı uyuyor, ama uyku sonsuz değil.', 'In our tongue 119 means "sleeper". The door sleeps, but not forever.'],
    ['Orru', 'Kapı yalnızca dört kişi aynı anda hatırladığında görünür. Şimdi kaç kişisiniz?', 'The door shows only when four remember it at once. How many of you are there now?'],
    ['Vael', 'Arşivdeki ilk mektup bir uyarıydı: "Kapıyı açma; ama yok sayma da." İkisini de yapamazsın.', 'The first letter in the Archive was a warning: "Don\'t open the door; don\'t ignore it either."'],
    ['Arşiv', 'Göletin dibindeki eski kayıt, kapının koloniden önce burada olduğunu söylüyor. Koloniyi o çağırmış.', 'The old record at the bottom of the pond says the door was here before the colony. It called you.'],
    ['Boreas-2', 'Sekiz sesin ortak cümlesi: "Kapı tek başına açılmaz." Bizi bir araya o getirdi.', 'The shared sentence of eight voices: "The door does not open alone." It brought us together.'],
    ['Hepsi', 'Son parça: 119. Kapı bir tehdit değil, bir davet. Kapıyı açma kararı senin; ama artık yalnız değilsin.', 'Final piece: Door 119 is not a threat but an invitation. Opening it is up to you, but you are no longer alone.']
  ];
  function sirKonum(gi) { const gn = gunNo(); const i = hs('sir' + gn + ':' + gi) % ADAY.length; return { x: ADAY[i][0], y: ADAY[i][1] }; }
  const kpSay = () => { const s = SR(); s.kp = s.kp || []; s.kapi = s.kp.filter(Boolean).length; return s.kapi; };
  // Kapı parçası ver (günlük sır, telsiz karakteri ya da Arşiv). Yeni ise true; 12'ye ulaşınca ödül.
  function kpVer(i, kim) {
    const s = SR(); kpSay(); if (s.kp[i]) return false; s.kp[i] = 1; kpSay();
    s.defter.push({ gun: gunNo(), ad: t('Kapı parçası', 'Door piece') + ' ' + (i + 1) + '/12', m: t(KAPI[i][1], KAPI[i][2]), kim: kim || KAPI[i][0], kapi: true });
    if (s.kapi === KAPI.length) { altinEkle(100); s.bekci = 1; try { toastGoster(t('12 Kapı parçası tamam: Kapı Bekçisi! +100 altın', 'All 12 Door pieces: Door Keeper! +100 gold'), 'amber'); } catch (e) { hataKaydi(e, 'gk-kp'); } }
    try { v3Yaz(); } catch (e) { hataKaydi(e, 'gk-kp-yaz'); } return true;
  }
  const KARAKTER = ['mira', 'tano', 'sefa', 'yuna', 'leyla', 'bora', 'zil', 'orru'];
  window.tlsKapi = function (k) { // karakter bağı ≥3 olunca kendi parçasını anlatır (günlük sırla aynı hikâye)
    const i = KARAKTER.indexOf(k); if (i < 0) return null; let b = 0; try { b = __tls.S().c[k].bag || 0; } catch (e) { return null; }
    if (b < 3 || (SR().kp || [])[i]) return null; kpVer(i, KAPI[i][0]);
    return t('Sana bir şey anlatmalıyım, 119. Kapı hakkında: ', 'I should tell you something about Door 119: ') + t(KAPI[i][1], KAPI[i][2]);
  };
  function kpSenkron() { const a = v3.ars || {}; if (a.arsivci) kpVer(8, 'Vael'); if ((a.muhur || 0) > 0) kpVer(9, t('Arşiv', 'Archive')); }
  window.kpSenkron = kpSenkron;
  function sirDurum() {
    const s = SR(), n = gunNo(); kpSenkron();
    const kapi = kpSay() < KAPI.length && (hs('kp' + n) % 3 === 0); // ~her 3. gün bir Kapı parçası
    let no = hs('bl' + n) % BULGU.length; if (kapi) { no = (s.kp || []).findIndex((v, i) => !v && i < 11); if (no < 0) no = (s.kp || [])[11] ? 0 : 11; }
    return { bulundu: s.gun === n && s.al, kapi, no, n };
  }
  const gsAktif = () => { const st = window.__kolBilgi ? window.__kolBilgi() : null; return !!st && st.yapi >= 1 && kilitAcik('sir'); };
  window.gsCiz = function (N, x, ts, gece, sc) {
    if (!gsAktif()) return; const d = sirDurum(); if (d.bulundu) return; const c = window.__kolBilgi().cur, p = sirKonum(c);
    N.push({ y: p.y, c: () => {
      const s = sc(p.y), pu = .5 + .5 * Math.sin(ts / 420); x.save(); x.translate(p.x, p.y); x.scale(s, s);
      const g = x.createRadialGradient(0, -14, 1, 0, -14, 30 + 6 * pu); g.addColorStop(0, d.kapi ? 'rgba(196,181,253,.95)' : 'rgba(250,224,120,.95)'); g.addColorStop(1, 'rgba(250,224,120,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, -14, 32, 0, 7); x.fill();
      x.fillStyle = 'rgba(0,0,0,.22)'; x.beginPath(); x.ellipse(0, 2, 9, 2.6, 0, 0, 7); x.fill();
      x.translate(0, -14 + Math.sin(ts / 600) * 2.5); x.rotate(ts / 1500); x.fillStyle = d.kapi ? '#ddd6fe' : '#fde68a'; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 4 : 9; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill();
      x.restore(); } });
  };
  window.gsTikla = function (wx, vy) {
    if (!gsAktif()) return false; const d = sirDurum(); if (d.bulundu) return false; const p = sirKonum(window.__kolBilgi().cur);
    if (Math.abs(wx - p.x) < 34 && vy > p.y - 46 && vy < p.y + 10) { window.sirBul(); return true; } return false;
  };
  window.gsKart = function () {
    if (!gsAktif()) return ''; const d = sirDurum(), s = SR();
    return `<div class="card" style="margin-top:6px;${d.bulundu ? '' : 'border-color:#fde68a'}" data-noemoji="1"><div class="rowx" style="justify-content:space-between;gap:8px"><div style="min-width:0"><b>${t('Bugünün sırrı', "Today's secret")}</b><div class="sub">${d.bulundu ? t('Bugünkü sırrı buldun. Yarın yenisi gelir.', 'You found today\'s secret. A new one comes tomorrow.') : t('Arazide bir yerde parlayan bir şey var. Bul!', 'Something is glowing somewhere on the terrain. Find it!')}</div></div><button class="btn" onclick="sirDefteri()">${t('Defter', 'Journal')} ${s.defter.length}</button></div></div>`;
  };
  window.sirBul = function () {
    const s = SR(), d = sirDurum(); if (d.bulundu) return;
    const kayit = d.kapi ? { kapi: true, no: d.no, ad: t('Kapı parçası', 'Door piece') + ' ' + (d.no + 1) + '/12', kim: KAPI[d.no][0], m: t(KAPI[d.no][1], KAPI[d.no][2]) } : { ad: t(BULGU[d.no][0], BULGU[d.no][1]), m: t(BULGU[d.no][2], BULGU[d.no][3]) };
    s.gun = d.n; s.al = 1; const odul = d.kapi ? 20 : 10; let ek = '';
    if (d.kapi) { kpVer(d.no, KAPI[d.no][0]); if (s.bekci) ek = `<div class="sub" style="color:#c4b5fd;margin-top:6px">${t('12 parçanın hepsi bir araya geldi: Kapı Bekçisi unvanı + 100 altın!', 'All 12 pieces joined: Door Keeper title + 100 gold!')}</div>`; }
    else { s.defter.push({ gun: d.n, ad: kayit.ad, m: kayit.m, kim: '', kapi: false }); if (s.defter.length > 80) s.defter.shift(); if (BCIZ[d.no]) { sirEsya(); ek = `<div class="sub" style="margin-top:6px">${t('Evdeki rafa koyabilirsin.', 'You can put it on the shelf at home.')}</div>`; } }
    altinEkle(odul);
    try { muzikMotoru.efektCal('saf'); muzikMotoru.titret([20, 40, 20]); } catch (e) { hataKaydi(e, 'gk-ses'); }
    kutu('sirKutu', `<div class="card" style="width:100%;max-width:340px;margin:0;text-align:center"><div style="display:flex;justify-content:center;margin-bottom:8px;color:${d.kapi ? '#c4b5fd' : '#fde68a'}">${ik(d.kapi ? 'moon' : 'gift', 40)}</div><div class="sub">${t('Bugünün sırrı', "Today's secret")}</div><div class="h2" style="margin:4px 0">${kayit.ad}</div>${kayit.kim ? `<div class="sub">${t('Kayıt sahibi', 'Recorded by')}: ${kayit.kim}</div>` : ''}<div style="margin:8px 0;line-height:1.45">${kayit.m}</div><div class="sub" style="color:var(--sun)">+${odul} ${t('altın', 'gold')}</div>${ek}<button class="btn btn-pri" style="width:100%;margin-top:10px" onclick="document.getElementById('sirKutu').remove();try{__kolYenile()}catch(e){}">${t('Tamam', 'OK')}</button></div>`, 9100);
    try { window.__kolYenile && window.__kolYenile(); } catch (e) { hataKaydi(e, 'gk-yenile'); }
  };
  window.sirDefteri = function () {
    kpSenkron(); const s = SR(), k = kpSay();
    const sat = s.defter.slice().reverse().map(e => `<div style="padding:8px 0;border-bottom:1px solid var(--line);${e.kapi ? 'color:#ddd6fe' : ''}"><b>${e.ad}</b>${e.kim ? ` <span class="sub">• ${e.kim}</span>` : ''}<div class="sub">${e.m}</div></div>`).join('') || `<div class="sub">${t('Henüz bir şey bulmadın. Koloni arazisinde parlayan nesneyi ara.', 'Nothing yet. Look for the glowing object on the colony terrain.')}</div>`;
    kutu('sirDef', `<div class="card" style="width:100%;max-width:360px;margin:0;max-height:82vh;overflow:auto"><div class="h2" style="margin:0 0 4px;text-align:center">${t('Sır Defteri', 'Secret Journal')}</div><div class="sub" style="text-align:center;margin-bottom:8px">${t('Kapı parçaları', 'Door pieces')}: <b>${k}/12</b>${k >= 12 ? ' • ' + t('Kapı Bekçisi', 'Door Keeper') : ''}</div>${sat}<button class="btn" style="width:100%;margin-top:10px" onclick="document.getElementById('sirDef').remove()">${t('Kapat', 'Close')}</button></div>`);
  };

  /* ======================= 2) BOSS BÖLÜMÜ ======================= */
  yasamKanca('gunluk-boss', _y => function () {
    const once = oyunDurumu.aktifEkran === 'life', d = oyunDurumu;
    _y.apply(this, arguments); if (once || window.__duel) return;
    try {
      d.bossAltin = 0; if (d.bolumNo % 10 !== 0) return; GK().boss++; d.bossAltin = ZORLUK.ekonomi.buyukAltin; altinEkle(d.bossAltin); v3Yaz(); // kazanç kartında ayrı satır (js/37r)
    } catch (e) { hataKaydi(e, 'gk-boss'); }
  });
  window.__gkTest = { kpVer, kpSay, sirKonum: gi => sirKonum(gi), sirDurum, sirBul: () => window.sirBul(), KAPI, BULGU, gunNo };
})();
