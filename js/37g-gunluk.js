/* ColoniX — Günlük katman: her gün yeni bir sebep.
   1) Günün Meydan Okuması: herkes için aynı parçalar (düello motoru, tarih tohumu), 90 sn, seri, paylaşılabilir ŞEKİLLİ GÖRSEL (spoiler yok).
   2) Bugünün Sırrı: arazide her gün başka yerde parlayan bir nesne; bulunca küçük ödül + hikâye. 12 "Kapı parçası" ana hikâyeyi
      (119. Kapı) tamamlar; “Sır Defteri”nde birikir.
   3) Biliyor muydun?: bölüm sonu elementlerinden biri için tek satır bilgi (yeni olan öne çıkar).
   4) Boss bölümü: her 10. bölüm bitince özel afiş + bonus altın.
   Durum: v3.gk = { gun, puan, n, seri, son, tum, bilgi:[], boss }, v3.sir = { gun, al, defter:[], kapi }.
   Test kancaları: __gkTest.{seed, sonuc(puan), ac, sirKonum, sirBul, bilgi(sym)}. */
(function () {
  'use strict';
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (tr, en) => EN() ? en : tr;
  const $ = id => document.getElementById(id);
  const gunNo = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  const GK = () => { const g = (v3.gk = v3.gk || {}); g.bilgi = g.bilgi || []; if (g.seri == null) g.seri = 0; if (g.tum == null) g.tum = 0; if (g.boss == null) g.boss = 0; return g; };
  const SR = () => { const s = (v3.sir = v3.sir || {}); s.defter = s.defter || []; return s; };
  const hs = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const seed = () => 'G' + gunNo().toString(36).toUpperCase().padStart(5, '0');
  const tarihMetin = () => new Date().toLocaleDateString(EN() ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  const kutu = (id, html, z) => { let o = $(id); if (!o) { o = document.createElement('div'); o.id = id; o.setAttribute('data-noemoji', '1'); document.body.appendChild(o); } o.style.cssText = `position:fixed;inset:0;z-index:${z || 9000};display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(13,18,32,.88)`; o.innerHTML = html; o.onclick = e => { if (e.target === o) o.remove(); }; return o; };
  const ik = (n, s) => window.svgIk ? window.svgIk(n, s) : '';
  const altinEkle = n => { oyunDurumu.altin += n; try { v3Yaz(); } catch (e) { hataKaydi(e, 'gk-altin'); } };

  /* ======================= 1) GÜNÜN MEYDAN OKUMASI ======================= */
  function bugunOynandi() { return GK().gun === gunNo(); }
  function gkKart() {
    const el = $('v11Ana'); if (!el || $('gkKart') || !v3.egitim) return; const oy = (el.querySelector('.btn-pri') || {}).parentElement; if (!oy) return;
    if (!kilitAcik('gunluk')) return; // kilitli teaser: js/37m-kilitler.js
    const g = GK(), oyn = bugunOynandi(), yeni = !oyn;
    const alt = oyn ? t(`Bugünün en iyisi: ${g.puan} • Seri: ${g.seri} gün`, `Today's best: ${g.puan} • Streak: ${g.seri} days`) : t('Herkes aynı parçalarla oynar • 90 sn' + (g.seri ? ` • Serin: ${g.seri} gün` : ''), 'Everyone plays the same pieces • 90 s' + (g.seri ? ` • Streak: ${g.seri} days` : ''));
    oy.insertAdjacentHTML('beforebegin', `<button id="gkKart" class="card kol-kart" onclick="gunlukAc()" data-noemoji="1"><span class="kol-ik">${ik('compass', 26)}</span><span style="flex:1;text-align:left;min-width:0"><b style="display:block">${t('Günün Meydan Okuması', 'Daily Challenge')}</b><span class="sub">${alt}</span></span>${yeni ? '<span style="width:10px;height:10px;border-radius:50%;background:#f43f5e;flex:none"></span>' : ''}</button>`);
  }
  menuSonra('gunluk-kart', gkKart);
  window.gunlukAc = function () {
    if (!kilitAcik('gunluk')) return;
    const g = GK(), oyn = bugunOynandi();
    kutu('gkKutu', `<div class="card" style="width:100%;max-width:340px;margin:0;text-align:center"><div class="sub">${tarihMetin()}</div><div class="h2" style="margin:6px 0">${t('Günün Meydan Okuması', 'Daily Challenge')}</div><div class="sub" style="margin-bottom:10px">${t('Herkes aynı parçaları alır. En yüksek puanı yap.', 'Everyone gets the same pieces today. Score as high as you can until the board fills.')}</div>${oyn ? `<div style="font:700 30px Unbounded,sans-serif;color:var(--sun)">${g.puan}</div><div class="sub" style="margin-bottom:8px">${t('bugünün en iyisi', "today's best")} • ${g.n} ${t('deneme', 'tries')}</div>` : `<div class="sub" style="margin-bottom:8px">${t('İlk denemede +60 altın, seri bonusu', 'First try: +60 gold plus streak bonus')}</div>`}<div class="sub" style="margin-bottom:10px">${t('Seri', 'Streak')}: <b>${g.seri}</b> • ${t('Toplam', 'Total')}: <b>${g.tum}</b></div><button class="btn btn-pri" style="width:100%" onclick="gunlukBasla()">${oyn ? t('Tekrar dene', 'Try again') : t('Başla', 'Start')}</button><button class="btn" style="width:100%;margin-top:6px" onclick="document.getElementById('gkKutu').remove()">${t('Kapat', 'Close')}</button></div>`);
  };
  window.gunlukBasla = function () {
    const k = $('gkKutu'); if (k) k.remove();
    window.duelBaslat(seed(), null); if (window.__duel) window.__duel.gunluk = true;
  };
  function gunSonuc(puan) {
    const g = GK(), bg = gunNo(); let oduller = [];
    if (g.gun !== bg) { // günün ilk denemesi
      g.seri = (g.son === bg - 1) ? g.seri + 1 : 1; g.son = bg; g.gun = bg; g.puan = puan; g.n = 1; g.tum++;
      const bon = ZORLUK.ekonomi.meydan.taban + ZORLUK.ekonomi.meydan.seri * Math.min(g.seri, 7); altinEkle(bon); oduller.push(`+${bon} ${t('altın', 'gold')}`);
    } else { g.n++; if (puan > g.puan) g.puan = puan; }
    try { v3Yaz(); } catch (e) { hataKaydi(e, 'gk-yaz'); }
    const eniyi = g.puan === puan;
    kutu('gkSon', `<div class="card" style="width:100%;max-width:340px;margin:0;text-align:center"><div class="sub">${t('Günün Meydan Okuması', 'Daily Challenge')} • ${tarihMetin()}</div><div class="h2" style="margin:6px 0">${t('Süre doldu', "Time's up")}</div><div style="font:700 36px Unbounded,sans-serif;color:var(--sun)">${puan}</div><div class="sub" style="margin:4px 0 8px">${eniyi ? t('Bugünün en iyi sonucun', 'Your best of today') : t('Bugünün en iyisi', "Today's best")}: ${g.puan}${oduller.length ? ' • ' + oduller.join(', ') : ''}</div><div class="sub" style="margin-bottom:10px">${t('Seri', 'Streak')}: <b>${g.seri}</b> ${t('gün', 'days')}</div><div style="display:flex;justify-content:center;margin-bottom:10px"><img id="gkOnizle" alt="" style="width:150px;border-radius:12px;border:1px solid var(--line)"></div><button class="btn btn-pri" style="width:100%" onclick="gunlukPaylas()">${t('Görseli paylaş', 'Share image')}</button><button class="btn" style="width:100%;margin-top:6px" onclick="document.getElementById('gkSon').remove();gunlukBasla()">${t('Tekrar dene', 'Try again')}</button><button class="btn" style="width:100%;margin-top:6px" onclick="document.getElementById('gkSon').remove();navGit('ana')">${t('Ana ekran', 'Home')}</button></div>`);
    try { sonIzgara = oyunDurumu.izgara.map(r => r.slice()); const im = $('gkOnizle'); if (im) im.src = gorsel(puan).toDataURL('image/png'); } catch (e) { hataKaydi(e, 'gk-gorsel'); }
  }
  let sonIzgara = null;
  function gorsel(puan) {
    const c = document.createElement('canvas'); c.width = 720; c.height = 960; const x = c.getContext('2d'), g = GK();
    const bg = x.createLinearGradient(0, 0, 0, 960); bg.addColorStop(0, '#101a3a'); bg.addColorStop(1, '#0a0f22'); x.fillStyle = bg; x.fillRect(0, 0, 720, 960);
    x.textAlign = 'center'; x.fillStyle = '#5eead4'; x.font = '700 34px sans-serif'; x.fillText('ColoniX', 360, 74);
    x.fillStyle = '#cbd5e1'; x.font = '600 26px sans-serif'; x.fillText(t('Günün Meydan Okuması', 'Daily Challenge') + ' • ' + tarihMetin(), 360, 118);
    const I = sonIzgara || [], R = I.length || 14, C = (I[0] || []).length || 9, cs = Math.min(60, Math.floor(600 / C), Math.floor(560 / R)), bw = C * cs, bh = R * cs, bx = (720 - bw) / 2, by = 160;
    x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(bx - 6, by - 6, bw + 12, bh + 12);
    for (let r = 0; r < R; r++) for (let q = 0; q < C; q++) { const el = I[r] && I[r][q]; if (!el) continue; const E = ELEMENTLER[el]; x.fillStyle = E ? E.orta : '#64748b'; x.beginPath(); x.roundRect ? x.roundRect(bx + q * cs + 2, by + r * cs + 2, cs - 4, cs - 4, 8) : x.rect(bx + q * cs + 2, by + r * cs + 2, cs - 4, cs - 4); x.fill(); }
    const yy = by + bh + 70; x.fillStyle = '#fbbf24'; x.font = '800 84px sans-serif'; x.fillText(String(puan), 360, yy);
    x.fillStyle = '#cbd5e1'; x.font = '600 28px sans-serif'; x.fillText(t('puan • rekor denemesi', 'points • record run'), 360, yy + 40);
    x.fillStyle = '#5eead4'; x.font = '700 30px sans-serif'; x.fillText(t('Seri', 'Streak') + ': ' + g.seri + ' ' + t('gün', 'days'), 360, yy + 90);
    return c;
  }
  window.gunlukPaylas = async function () {
    try {
      const cv = gorsel(GK().puan), metin = t('ColoniX günün meydan okuması: sen kaç puan yaparsın?', 'ColoniX daily challenge: how many can you score?');
      const blob = await new Promise(r => cv.toBlob(r, 'image/png')), f = new File([blob], 'colonix-gunluk.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: metin }); return; }
      const a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = 'colonix-gunluk.png'; document.body.appendChild(a); a.click(); a.remove(); toastGoster(t('Görsel indirildi', 'Image saved'), 'amber');
    } catch (e) { if (e && e.name !== 'AbortError') hataKaydi(e, 'gk-paylas'); }
  };
  { const _ds = window.duelSonuc; window.duelSonuc = function (puan) { const D = window.__duel; if (D && D.gunluk) return gunSonuc(puan); return _ds.apply(this, arguments); }; }

  /* ======================= 2) BUGÜNÜN SIRRI ======================= */
  const ADAY = [[60, 270], [190, 246], [300, 224], [480, 284], [650, 252], [820, 230], [1180, 236], [1230, 284]];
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
    if (s.kapi === KAPI.length) { altinEkle(300); s.bekci = 1; try { toastGoster(t('12 Kapı parçası tamam: Kapı Bekçisi! +300 altın', 'All 12 Door pieces: Door Keeper! +300 gold'), 'amber'); } catch (e) { hataKaydi(e, 'gk-kp'); } }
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
    s.gun = d.n; s.al = 1; const odul = d.kapi ? 40 : 20 + 5 * (d.no % 5); let ek = '';
    if (d.kapi) { kpVer(d.no, KAPI[d.no][0]); if (s.bekci) ek = `<div class="sub" style="color:#c4b5fd;margin-top:6px">${t('12 parçanın hepsi bir araya geldi: Kapı Bekçisi unvanı + 300 altın!', 'All 12 pieces joined: Door Keeper title + 300 gold!')}</div>`; }
    else { s.defter.push({ gun: d.n, ad: kayit.ad, m: kayit.m, kim: '', kapi: false }); if (s.defter.length > 80) s.defter.shift(); }
    altinEkle(odul);
    try { muzikMotoru.efektCal('saf'); muzikMotoru.titret([20, 40, 20]); } catch (e) { hataKaydi(e, 'gk-ses'); }
    kutu('sirKutu', `<div class="card" style="width:100%;max-width:340px;margin:0;text-align:center"><div style="display:flex;justify-content:center;margin-bottom:8px;color:${d.kapi ? '#c4b5fd' : '#fde68a'}">${ik(d.kapi ? 'moon' : 'gift', 40)}</div><div class="sub">${t('Bugünün sırrı', "Today's secret")}</div><div class="h2" style="margin:4px 0">${kayit.ad}</div>${kayit.kim ? `<div class="sub">${t('Kayıt sahibi', 'Recorded by')}: ${kayit.kim}</div>` : ''}<div style="margin:8px 0;line-height:1.45">${kayit.m}</div><div class="sub" style="color:var(--sun)">+${odul} ${t('altın', 'gold')}</div>${ek}<button class="btn btn-pri" style="width:100%;margin-top:10px" onclick="document.getElementById('sirKutu').remove();try{__kolYenile()}catch(e){}">${t('Tamam', 'OK')}</button></div>`, 9100);
    try { window.__kolYenile && window.__kolYenile(); } catch (e) { hataKaydi(e, 'gk-yenile'); }
  };
  window.sirDefteri = function () {
    kpSenkron(); const s = SR(), k = kpSay(), g = GK();
    const sat = s.defter.slice().reverse().map(e => `<div style="padding:8px 0;border-bottom:1px solid var(--line);${e.kapi ? 'color:#ddd6fe' : ''}"><b>${e.ad}</b>${e.kim ? ` <span class="sub">• ${e.kim}</span>` : ''}<div class="sub">${e.m}</div></div>`).join('') || `<div class="sub">${t('Henüz bir şey bulmadın. Koloni arazisinde parlayan nesneyi ara.', 'Nothing yet. Look for the glowing object on the colony terrain.')}</div>`;
    kutu('sirDef', `<div class="card" style="width:100%;max-width:360px;margin:0;max-height:82vh;overflow:auto"><div class="h2" style="margin:0 0 4px;text-align:center">${t('Sır Defteri', 'Secret Journal')}</div><div class="sub" style="text-align:center;margin-bottom:8px">${t('Kapı parçaları', 'Door pieces')}: <b>${k}/12</b> • ${t('Öğrendiğin bilgi', 'Facts learned')}: <b>${g.bilgi.length}</b>${k >= 12 ? ' • ' + t('Kapı Bekçisi', 'Door Keeper') : ''}</div>${sat}<button class="btn" style="width:100%;margin-top:10px" onclick="document.getElementById('sirDef').remove()">${t('Kapat', 'Close')}</button></div>`);
  };

  /* ======================= 3) BİLİYOR MUYDUN? ======================= */
  const BILGI = {
    H: ['Evrendeki atomların yaklaşık %90\'ı hidrojendir.', 'About 90% of all atoms in the universe are hydrogen.'],
    He: ['Helyumu önce Güneş\'te buldular, Dünya\'dan yıllar önce.', 'Helium was found on the Sun years before it was found on Earth.'],
    Li: ['Lityum o kadar hafiftir ki suyun üstünde yüzer.', 'Lithium is so light it floats on water.'],
    Be: ['Berilyum, zümrüt ve akuamarinin renginin kaynağıdır.', 'Beryllium is behind the colour of emeralds and aquamarines.'],
    B: ['Bor, camın ısıya dayanıklı olmasını sağlar.', 'Boron makes glass resistant to heat.'],
    C: ['Elmas ve kurşun kalem ucu aynı elementten yapılır: karbon.', 'Diamond and pencil lead are both made of carbon.'],
    N: ['Soluduğun havanın yaklaşık %78\'i azottur.', 'About 78% of the air you breathe is nitrogen.'],
    O: ['Dünya kabuğunun neredeyse yarısı oksijendir, çoğu kayaların içinde.', 'Almost half of Earth\'s crust is oxygen, mostly inside rocks.'],
    F: ['Flor, diş macunuyla dişlerini güçlendirir.', 'Fluorine in toothpaste makes teeth stronger.'],
    Ne: ['Neon tabelaların kırmızı-turuncu ışığı neon gazından gelir.', 'The red-orange glow of neon signs comes from neon gas.'],
    Na: ['Sodyum suya düşünce şiddetle tepki verir; sofra tuzunun yarısıdır.', 'Sodium reacts wildly with water; it is half of table salt.'],
    Mg: ['Magnezyum yanınca göz kamaştırıcı beyaz bir ışık verir.', 'Burning magnesium gives a dazzling white light.'],
    Al: ['Alüminyum bir zamanlar altından daha değerliydi.', 'Aluminium was once more valuable than gold.'],
    Si: ['Bilgisayar çiplerinin ham maddesi silisyum, kumdan elde edilir.', 'Silicon, the base of computer chips, comes from sand.'],
    P: ['Fosfor DNA\'nın ve kemiklerinin yapı taşıdır.', 'Phosphorus is a building block of DNA and bones.'],
    S: ['Kükürt kokusu çürük yumurtayı hatırlatır, ama saf kükürtün kendisi kokmaz.', 'Sulphur smells like rotten eggs only in its compounds; pure sulphur is odourless.'],
    Cl: ['Havuz suyundaki klor mikropları öldürür.', 'Chlorine in pools kills germs.'],
    Ar: ['Argon, ampullerin içinde teli korur.', 'Argon protects the filament inside light bulbs.'],
    K: ['Muz potasyum açısından zengindir; kalbin ritmine yardım eder.', 'Bananas are rich in potassium, which helps your heartbeat.'],
    Ca: ['Kemiklerin ve dişlerin kalsiyum ister.', 'Your bones and teeth need calcium.'],
    Ti: ['Titanyum çelik kadar güçlü ama çok daha hafiftir.', 'Titanium is as strong as steel but much lighter.'],
    Fe: ['Kanındaki demir, oksijeni vücuduna taşır.', 'The iron in your blood carries oxygen around your body.'],
    Ni: ['Nikel, madeni paralarda ve pillerde kullanılır.', 'Nickel is used in coins and batteries.'],
    Cu: ['Bakır, elektriği en iyi ileten ucuz metaldir.', 'Copper is the best cheap conductor of electricity.'],
    Zn: ['Çinko, demiri paslanmaktan korumak için kaplama olarak kullanılır.', 'Zinc is used as a coating to protect iron from rust.'],
    Br: ['Brom, oda sıcaklığında sıvı olan iki elementten biridir.', 'Bromine is one of only two elements liquid at room temperature.'],
    Ag: ['Gümüş, bütün metaller içinde ısıyı ve elektriği en iyi iletendir.', 'Silver conducts heat and electricity better than any other metal.'],
    Sn: ['Kalay, eski teneke kutuların kaplamasıydı.', 'Tin once coated old "tin" cans.'],
    I: ['İyot, boğazındaki tiroid bezinin hormon yapması için gerekir.', 'Iodine helps your thyroid make hormones.'],
    W: ['Tungsten tüm metaller içinde en yüksek erime noktasına sahiptir.', 'Tungsten has the highest melting point of all metals.'],
    Au: ['Bütün altın, çarpışan nötron yıldızlarında doğmuş olabilir.', 'All gold may have been born in colliding neutron stars.'],
    Hg: ['Cıva oda sıcaklığında sıvı olan tek metaldir.', 'Mercury is the only metal that is liquid at room temperature.'],
    Pb: ['Kurşun çok yoğundur; X-ray odalarında koruma için kullanılır.', 'Lead is very dense and shields X-ray rooms.'],
    U: ['Bir parça uranyum, büyük bir şehri günlerce aydınlatabilir.', 'A small amount of uranium can power a big city for days.']
  };
  function bilgiSec(d) {
    const g = GK(), el = Object.entries(d.ilerleme || {}).filter(([s, n]) => n > 0 && ELEMENTLER[s]).map(([s]) => s);
    if (!el.length) return null; const yeni = el.filter(s => !g.bilgi.includes(s)); return (yeni.length ? yeni : el)[0];
  }
  function bilgiMetin(s) {
    const e = ELEMENTLER[s], z = TUM_EL.indexOf(s) + 1;
    if (BILGI[s]) return t(BILGI[s][0], BILGI[s][1]);
    return t(`${e.ad} (${s}), periyodik tablonun ${z}. elementidir.`, `${e.ad} (${s}) is element number ${z} of the periodic table.`);
  }
  const bilgiHtml = (s, yeni) => `<div class="kol-gel" id="gkBilgi" data-noemoji="1" style="display:block;border-top:1px solid var(--line);margin-top:6px;padding-top:6px"><b style="color:#5eead4">${t('Biliyor muydun?', 'Did you know?')}</b> <span class="sub">${s} ${yeni ? '• ' + t('yeni bilgi', 'new') : ''}</span><div style="margin-top:2px">${bilgiMetin(s)}</div></div>`;

  /* ======================= 4) BOSS BÖLÜMÜ + bölüm sonu kancası ======================= */
  yasamKanca('gunluk-bilgi-boss', _y => function () {
    const once = oyunDurumu.aktifEkran === 'life', d = oyunDurumu;
    _y.apply(this, arguments); if (once || window.__duel) return;
    try {
      const b = $('kolBanner'); if (!b) return; const g = GK(); let ek = '';
      const s = bilgiSec(d); if (s) { const yeni = !g.bilgi.includes(s); if (yeni) { g.bilgi.push(s); } ek += bilgiHtml(s, yeni); }
      if (d.bolumNo % 10 === 0) { g.boss++; altinEkle(50); ek = `<div class="kol-gel" data-noemoji="1" style="border-top:2px solid #f59e0b"><span><b style="color:#f59e0b">${t('BOSS bölümü bitti!', 'BOSS level cleared!')}</b></span><b style="color:var(--sun)">+50 ${t('altın', 'gold')}</b></div>` + ek; }
      v3Yaz(); b.insertAdjacentHTML('beforeend', ek);
    } catch (e) { hataKaydi(e, 'gk-bilgi'); }
  });
  window.__gkTest = { kpVer, kpSay, seed, sonuc: p => { if (!window.__duel) { window.__duel = { gunluk: true, seed: seed() }; } gunSonuc(p); }, ac: () => window.gunlukAc(), sirKonum: gi => sirKonum(gi), sirDurum, sirBul: () => window.sirBul(), bilgi: s => bilgiMetin(s), BILGI, KAPI, BULGU, gunNo };
})();
