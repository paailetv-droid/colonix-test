/* Pin: koloni robot dostu. Modüler blok gövde (insansı yüz yok): işlev, dayanıklılık, diyalog ritmi.
   - Bölüm 1'den itibaren koloni arazisinde.
   - İlk koloni girişinde sinematik tanışma (pinGiris); alt barın başında "PIN" rozeti: görevler Pin'in ağzından.
   - Günde 1 küçük hediye (+3 altın), isteğe bağlı. */
(function () {
  const G = id => document.getElementById(id), t = (a, b) => (window.t ? window.t(a, b) : a);
  const KA = k => { try { return window.__kademeHepsi || kilitAcik(k); } catch (e) { return false; } };
  const gunKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const R = () => { const r = v3.rb || (v3.rb = {}); if (r.g !== gunKey()) { r.g = gunKey(); r.hd = 0; } return r; };
  /* ---------- Pin pili: yavaş boşalır, evdeki şarj ünitesinde rüzgâr türbininin elektriğiyle dolar. Pil yalnız bonusları etkiler; sorulara hep cevap verir. ---------- */
  const PIL_AZ = 1 / 6;                                                   // dakikada %'nin 1/6'sı (6 dk'da %1)
  const turbin = () => { try { const K = window.__kolIc; let lv = 0, hs = false; K.GZ(K.S().cur).plots.forEach(p => { if (p && p.t === 'bahce' && p.born) { lv = Math.max(lv, K.lvOf(p)); if (p.hasar) hs = true; } }); return { lv, hs }; } catch (e) { return { lv: 0, hs: false }; } };
  const sarjHiz = () => 8 + 2 * turbin().lv;                              // dakikada % (türbin seviyesiyle artar)
  function pilGuncelle() {
    const r = R(), n = Date.now(); if (r.pil == null) r.pil = 100; const dk = Math.max(0, (n - (r.pilT || n)) / 60000); r.pilT = n;
    if (r.sarj) { const T0 = turbin(); if (T0.lv < 1 || T0.hs) { r.sarj = 0; try { pinBildir(T0.hs ? t('Türbin hasarlı: Pin şarjı durdu.', 'Turbine damaged: Pin charging stopped.') : t('Türbin yok: şarj durdu.', 'No turbine: charging stopped.'), 'sarjdur', 120000); } catch (e) { } } else { r.pil = Math.min(100, r.pil + dk * sarjHiz()); if (r.pil >= 100) { r.sarj = 0; r.pil = 100; try { pinBildir(t('Pin şarj oldu.', 'Pin is charged.'), 'sarjbit', 60000); } catch (e) { } v3Yaz(); } } }
    else r.pil = Math.max(0, r.pil - dk * PIL_AZ);
    return r.pil;
  }
  window.pinSarj = function () {
    const r = R(); pilGuncelle(); const T0 = turbin(), bil = m => { try { toastGoster(m, 'amber'); } catch (e) { } };
    if (r.sarj) return bil(t('Pin zaten şarjda.', 'Pin is already charging.'));
    if (r.pil >= 99) return bil(t('Pil dolu.', 'Battery full.'));
    if (T0.lv < 1) return bil(t('Önce rüzgâr türbini kur.', 'Build the wind turbine first.'));
    if (T0.hs) return bil(t('Türbin hasarlı: önce onar.', 'Turbine damaged: repair it first.'));
    r.sarj = 1; r.tk = 0; rb.dur = null; r.pilT = Date.now(); v3Yaz(); try { toastGoster(t('Pin şarj oluyor.', 'Pin is charging.'), 'emerald'); } catch (e) { } return true;
  };
  window.pinSarjBit = function () { const r = R(); pilGuncelle(); r.sarj = 0; v3Yaz(); try { toastGoster(t('Şarj bitti.', 'Charging stopped.'), 'sky'); } catch (e) { } };
  const kalanDk = () => Math.max(1, Math.ceil((100 - R().pil) / sarjHiz()));
  window.pinSarjHtml = function () { // evdeki şarj ünitesi paneli
    const r = R(); pilGuncelle(); const pil = Math.round(r.pil), T0 = turbin(), not = r.sarj ? t(`Şarj oluyor • ~${kalanDk()} dk`, `Charging • ~${kalanDk()} min`) : T0.lv < 1 ? t('Elektrik yok: rüzgâr türbini kur.', 'No power: build the wind turbine.') : T0.hs ? t('Türbin hasarlı: önce onar.', 'Turbine damaged: repair first.') : pil >= 99 ? t('Pil dolu.', 'Battery full.') : t(`Şarj ~${kalanDk()} dk sürer.`, `Charging takes ~${kalanDk()} min.`);
    return `<div class="evK"><b>${t('Pin şarj ünitesi', 'Pin charging dock')}</b><div class="sub" style="margin:4px 0">${t('Elektrik rüzgâr türbininden gelir.', 'Power comes from the wind turbine.')}</div><div style="height:10px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden;margin:6px 0"><div style="width:${pil}%;height:100%;background:${pil < 20 ? '#f87171' : '#34d399'}"></div></div><div class="sub">${t('Pil', 'Battery')} %${pil} • ${not}</div><button class="evB" style="width:100%;margin-top:8px" onclick="${r.sarj ? 'pinSarjBit()' : 'pinSarj()'};__evPanel&&__evPanel('sarj')">${r.sarj ? t('Şarjı bitir', 'Stop charging') : t('Şarj et', 'Charge')}</button></div>`;
  };
  window.pinDockCiz = function (x, D, ts) { // sol duvara (sol duvar) PARALEL monte şarj yuvası: duvar düzleminde perspektifli
    const r = R(), pil = pilGuncelle();
    const Y = (xd, v) => xd / 2 + v * ((400 - 3.75 * xd) - xd / 2);                       // sol duvar düzlemi: xd derinlik (0 ön … 40 arka), v dikey (0 tavan … 1 zemin)
    const poly = (xa, xb, va, vb, fill, stroke) => { x.beginPath(); x.moveTo(xa, Y(xa, va)); x.lineTo(xb, Y(xb, va)); x.lineTo(xb, Y(xb, vb)); x.lineTo(xa, Y(xa, vb)); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = 1.1; x.stroke(); } };
    const A1 = 3, B1 = 38, V0 = .42, V1 = .86;
    x.save();
    const g = x.createLinearGradient(A1, 0, B1, 0); g.addColorStop(0, '#6b7686'); g.addColorStop(.5, '#9aa5b8'); g.addColorStop(1, '#4a5465');
    poly(A1, B1, V0, V1, g, 'rgba(10,14,22,.8)');                                           // dış çerçeve
    const rg = x.createLinearGradient(A1, 0, B1, 0); rg.addColorStop(0, '#2f4a58'); rg.addColorStop(1, '#4d6e7c');
    // GERÇEK DERİNLİK: yuva duvara gömülü; arka panel içeri kaçar, üst/yan/alt iç yüzler görünür
    const xa = A1 + 2.5, xb = B1 - 2.5, va = V0 + .025, vb2 = V1 - .025, d = 5, q = (x0, v0, x1, v1) => [x0, Y(x0, v0), x1, Y(x1, v1)];
    const face = (pts, col) => { x.beginPath(); pts.forEach((q2, i) => i ? x.lineTo(q2[0], q2[1]) : x.moveTo(q2[0], q2[1])); x.closePath(); x.fillStyle = col; x.fill(); };
    poly(xa - d, xb - d, va + .02, vb2 - .02, rg, 'rgba(0,0,0,.7)');                                                  // arka panel (içeride)
    face([[xa, Y(xa, va)], [xb, Y(xb, va)], [xb - d, Y(xb - d, va + .02)], [xa - d, Y(xa - d, va + .02)]], '#1b2631');       // üst iç yüz (gölgede)
    face([[xa, Y(xa, vb2)], [xb, Y(xb, vb2)], [xb - d, Y(xb - d, vb2 - .02)], [xa - d, Y(xa - d, vb2 - .02)]], '#8795aa');   // alt iç yüz (zemin)
    face([[xb, Y(xb, va)], [xb, Y(xb, vb2)], [xb - d, Y(xb - d, vb2 - .02)], [xb - d, Y(xb - d, va + .02)]], '#2a3846');     // arka-uç iç yan yüz
    face([[xa, Y(xa, va)], [xa, Y(xa, vb2)], [xa - d, Y(xa - d, vb2 - .02)], [xa - d, Y(xa - d, va + .02)]], '#3c4d5f');     // ön-uç iç yan yüz
    x.strokeStyle = 'rgba(0,0,0,.55)'; x.lineWidth = .8; x.beginPath(); x.moveTo(xa, Y(xa, va)); x.lineTo(xa - d, Y(xa - d, va + .02)); x.moveTo(xb, Y(xb, va)); x.lineTo(xb - d, Y(xb - d, va + .02)); x.moveTo(xa, Y(xa, vb2)); x.lineTo(xa - d, Y(xa - d, vb2 - .02)); x.moveTo(xb, Y(xb, vb2)); x.lineTo(xb - d, Y(xb - d, vb2 - .02)); x.stroke();
    poly(xa, xb, V1 - .075, vb2, '#a3afc2', 'rgba(0,0,0,.5)');                                                         // şarj rafı (ön dudak)
    const led = r.sarj ? (Math.sin(ts / 220) > 0 ? '#34d399' : '#065f46') : pil < 20 ? '#f87171' : '#fbbf24'; x.fillStyle = led; x.shadowColor = led; x.shadowBlur = 6;
    [11, 20, 29].forEach(xd => { x.beginPath(); x.arc(xd, Y(xd, V0 + .012), 1.6, 0, 7); x.fill(); }); x.shadowBlur = 0;
    if (r.sarj) {
      const xd = 23, vb = V1 - .075, yb = Y(xd, vb), sl = (.5 - 4.25 * vb), kx = .85, ky = 1.6;
      const gl = x.createRadialGradient(xd, yb - 30, 3, xd, yb - 30, 40); gl.addColorStop(0, 'rgba(110,255,200,.28)'); gl.addColorStop(1, 'rgba(52,211,153,0)'); x.fillStyle = gl; x.fillRect(xd - 40, yb - 75, 80, 90);
      x.save(); x.transform(kx, kx * sl, 0, ky, xd - 2, yb); x.translate(0, 0);                                                     // Pin kalınlığı: arkadan öne katmanlar (derinlik)
      x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(0, 0, 18, 4, 0, 0, 7); x.fill();
      for (let k = 5; k >= 1; k--) { x.save(); x.translate(-k * 1.1, 0); x.globalAlpha = .9; pinCiz(x, 0, 0, 1, ts, { ac: 0, yon: 1, led: 0 }); x.fillStyle = 'rgba(8,12,20,.38)'; x.restore(); }
      x.globalAlpha = 1; pinCiz(x, 0, 0, 1, ts, { ac: 0, yon: 1, led: .85 + .15 * Math.sin(ts / 300) }); x.restore();
      x.strokeStyle = '#0b1018'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(xd, Y(xd, V0 + .025)); x.lineTo(xd, yb - 41 * ky + 2); x.stroke();
      x.font = '800 12px Figtree,sans-serif'; x.textAlign = 'center'; x.fillStyle = '#34d399'; x.fillText('⚡', B1 + 4, Y(B1, V0) + 8 + Math.sin(ts / 200) * 2);
    }
    x.fillStyle = 'rgba(226,255,249,.92)'; x.font = '700 9.5px Figtree,sans-serif'; x.textAlign = 'center'; x.fillText('%' + Math.round(pil), 20, Y(20, V1) + 11);
    x.restore();
  };
  const rb = { x: 0, y: 0, ts: 0, soz: '', sozT: 0, sonKonus: 0, yon: 1, var: false, ph: 0, s: 1 };
  window.__rb = rb;
  const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u), lerp = (a, b, u) => a + (b - a) * u;

  /* ---------- Pin çizimi: 4 dikey blok, üst/alt eklem, ekran paneli; yürürken bloklar sırayla kalkar ---------- */
  function pinCiz(x, px, py, s, ts, o) {
    o = o || {}; const ac = o.ac == null ? 1 : o.ac, yur = o.yur || 0, yon = o.yon || 1, led = o.led == null ? 1 : o.led;
    x.save(); x.translate(px, py); x.scale(s * yon, s);
    x.fillStyle = 'rgba(12,4,2,.34)'; x.beginPath(); x.ellipse(yon * 5, 1.2, 19 + 3 * ac, 3.8, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(12,4,2,.4)'; x.beginPath(); x.ellipse(0, .6, 15 + 2 * ac, 2.4, 0, 0, 7); x.fill();
    const n = 4, w = 7.2, gap = .25 + 1.1 * ac, tot = n * w + (n - 1) * gap, H = 33 + 4 * ac; let sx = -tot / 2;
    for (let i = 0; i < n; i++) {
      const ph = yur ? Math.sin(yur * 9 + (i % 2) * Math.PI) : 0, lift = Math.max(0, ph) * 3.6 * ac, top = -H - lift * .3, bot = -lift;
      const g = x.createLinearGradient(sx, 0, sx + w, 0); g.addColorStop(0, '#39424e'); g.addColorStop(.12, '#a3adb9'); g.addColorStop(.3, '#66717f'); g.addColorStop(.72, '#323b47'); g.addColorStop(.93, '#161c25'); g.addColorStop(1, '#2c3440');
      x.fillStyle = g; x.beginPath(); x.roundRect ? x.roundRect(sx, top, w, bot - top, 1.4) : x.rect(sx, top, w, bot - top); x.fill();
      x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(sx + .4, top + 1, .9, bot - top - 2);               // kenar parlaması
      x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(sx + w - 1, top + 1, 1, bot - top - 2);
      x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(sx, top + H * .34, w, .7); x.fillRect(sx, top + H * .72, w, .7);   // panel çizgileri
      /* fırçalanmış metal: üstte gök ışığı, altta kızıl toz, civatalar */ { const d = x.createLinearGradient(0, top, 0, bot); d.addColorStop(0, 'rgba(255,238,224,.22)'); d.addColorStop(.3, 'rgba(255,238,224,0)'); d.addColorStop(.68, 'rgba(120,48,24,0)'); d.addColorStop(1, 'rgba(150,66,34,.5)'); x.fillStyle = d; x.beginPath(); x.roundRect ? x.roundRect(sx, top, w, bot - top, 1.4) : x.rect(sx, top, w, bot - top); x.fill(); x.fillStyle = 'rgba(10,14,20,.6)'; for (const q of [.31, .69]) { x.beginPath(); x.arc(sx + 1.8, top + H * q, .42, 0, 7); x.arc(sx + w - 1.8, top + H * q, .42, 0, 7); x.fill(); } }
      sx += w + gap;
    }
    x.fillStyle = '#2b3340'; x.fillRect(-tot / 2 - .6, -H - 2.2, tot + 1.2, 2.4); x.fillRect(-tot / 2 - .6, -1.6, tot + 1.2, 2);           // üst ve alt eklem plakaları
    if (ac > .05) {                                                                                                                       // ekran paneli (2. ve 3. blok)
      const dx = -w - gap / 2 + .6, dw = 2 * w + gap - 1.2, dy = -H + 7;
      x.fillStyle = '#04141a'; x.beginPath(); x.roundRect ? x.roundRect(dx, dy, dw, 10, 1) : x.rect(dx, dy, dw, 10); x.fill();
      x.globalAlpha = Math.min(1, ac * led); x.shadowColor = '#5eead4'; x.shadowBlur = 5; x.fillStyle = '#5eead4';
      for (let r = 0; r < 3; r++) { const ww = (dw - 3) * (.35 + .55 * Math.abs(Math.sin(ts / 520 + r * 1.7 + (o.konus ? ts / 90 : 0)))); x.fillRect(dx + 1.5, dy + 1.6 + r * 2.9, ww, 1.2); }
      x.shadowBlur = 0; x.globalAlpha = 1;
    }
    const kp = Math.sin(ts / 380) > 0; x.fillStyle = ac > .5 ? (kp ? '#5eead4' : '#134e4a') : (kp ? '#f59e0b' : '#451a03'); x.beginPath(); x.arc(-tot / 2 + 3.6, -H - 4.4, 1.2, 0, 7); x.fill();   // durum ledi
    x.restore();
  }
  window.pinCiz = pinCiz;

  /* ---------- konuşma ---------- */
  /* Pin'in kendi kendine söyledikleri: anlamlı, kısa. (Düşünce havuzu + duruma göre bağlamlı sözler) */
  const DUS = [
    ['Evrende yalnız değiliz.', 'We are not alone in the universe.'],
    ['Bugün ne yaptın, sadece geçtin mi yoksa iz mi bıraktın?', 'What did you do today: did you just pass by, or leave a mark?'],
    ['Her yapı bir cevap: “Buradayız.”', 'Every building says: “We are here.”'],
    ['Küçük adımlar da yol sayılır.', 'Small steps are still a road.'],
    ['Çorak toprak, ekene hâlâ umut verir.', 'Barren soil still gives hope to the one who plants.'],
    ['Yıldızlar da bir zamanlar tozdu.', 'Stars were dust once, too.'],
    ['Sabır da bir yapı malzemesi.', 'Patience is a building material too.'],
    ['Bir tohum, bir gezegeni değiştirebilir.', 'One seed can change a planet.'],
    ['Uzak bir ışık seni bekliyor olabilir.', 'A distant light may be waiting for you.']
  ];
  const SOZ = { hasar: [['Yapı hasarlı.', 'Structure damaged.'], ['Bir yapı hasarlı!', 'A building is damaged!'], ['Bir yapı yaralandı. Onar!', 'A building got hurt. Repair!']] };
  let sonDus = -1;
  const sec = k => { if (k === 'hasar') return SOZ.hasar[Math.floor(Math.random() * SOZ.hasar.length)]; const h = DUS; let n; do { n = Math.floor(Math.random() * h.length); } while (n === sonDus && h.length > 1); sonDus = n; return h[n]; };
  const hasarVar = () => { try { const K = window.__kolIc; return K.GZ(K.S().cur).plots.some(q => q && q.born && q.hasar); } catch (e) { return false; } };
  const soyle = (m, ms) => { rb.soz = m; rb.sozT = performance.now() + Math.max(ms || 3200, 2200 + String(m).length * 70); };
  const soz = () => { const L = hasarVar() ? sec('hasar') : sec('gen'); return t(L[0], L[1]); };

  window.rbTikla = function (wx, vy) {
    if (!KA('robot') || !rb.var) return false; const s = rb.s || 1, hx0 = R().sarj && rb.x0 != null ? rb.x0 : rb.x, hy0 = R().sarj && rb.y0 != null ? rb.y0 - 24 * s : rb.y;
    if (Math.abs(wx - hx0) > (R().sarj ? 50 : 18) * s || vy < hy0 - 42 * s || vy > hy0 + 10) return false;
    try { navigator.vibrate && navigator.vibrate(15); } catch (e) { }
    const r = R(); pilGuncelle();
    if (r.sarj) { pinMenu(); return true; }
    if (!r.hd && r.pil >= 20) { r.hd = 1; oyunDurumu.altin += 3; try { hudYenile(); } catch (e) { } v3Yaz(); soyle('+3 ' + t('altın', 'gold'), 2600); try { toastGoster('Pin: ' + t('Hediye', 'Gift') + ' +3 ' + t('altın', 'gold'), 'emerald'); } catch (e) { } }
    else pinMenu();
    return true;
  };
  function ciz(N, x, ts, gece, sc) {
    const K = window.__kolIc; if (!KA('robot') || !K || !K.av) { rb.var = false; return; } const av = K.av(); if (!av) { rb.var = false; return; }
    const dt = Math.min(.05, rb.ts ? (ts - rb.ts) / 1000 : .016); rb.ts = ts;
    /* Pin kahramanı takip ETMEZ: evinin yanında durur, ara sıra küçük adımlar atar; kahraman yaklaşırsa ona döner */
    let ev = -1; try { ev = K.GZ(K.S().cur).plots.findIndex(q => q && q.t === 'ev' && q.born); } catch (e) { }
    const P = ev >= 0 && K.pos ? K.pos()[ev] : null, ox = P ? P.x + 162 : rb.x0 != null ? rb.x0 : av.x - 58, oy = P ? P.y + 14 : rb.y0 != null ? rb.y0 : av.y;
    if (!rb.var) { rb.x0 = ox; rb.y0 = oy; rb.x = ox; rb.y = oy; rb.var = true; }
    const rr0 = R(), tk = !!rr0.tk && !rr0.sarj; let hx = ox - 8 + 10 * Math.sin(ts / 7000), hy = oy, kk = 1.2;
    if (!tk && rb.dur) { hx = rb.dur.x; hy = rb.dur.y; }                                                   // takibi bıraktığı yerde durur
    if (tk) { const yan = rb.x < av.x ? -1 : 1, uz = Math.hypot(av.x - rb.x, av.y - rb.y); if (uz > 70 || Math.abs(av.y - rb.y) > 22) { hx = av.x + yan * 54; hy = av.y; kk = 2.6; } else { hx = rb.x; hy = rb.y; } }
    /* yapı, roket ve göletin içinden geçmez: etrafından dolaşır (js/25 __kolYol) */
    const Yl = window.__kolYol; if (Yl) { const q = Yl.it(hx, hy); hx = q.x; hy = q.y; }
    const ara = Yl ? Yl.nokta(rb.x, rb.y, hx, hy) : { x: hx, y: hy }, ex = ara.x - rb.x, ey = ara.y - rb.y, ed = Math.hypot(ex, ey), dx = hx - rb.x, uzk = Math.hypot(dx, hy - rb.y);
    if (ed > .01) { const k = Math.min(1, Math.min(uzk * (1 - Math.exp(-kk * dt)), 210 * dt) / ed); rb.x += ex * k; rb.y += ey * k; }
    if (Yl) { const q = Yl.it(rb.x, rb.y); rb.x = q.x; rb.y = q.y; }
    { const U = window.uzPin ? uzPin() : null; if (U) { rb.uz = rb.uz || { x: rb.x, y: rb.y }; rb.x = U.x; rb.y = U.y; rb.sozT = 0; rb.sonKonus = performance.now(); } else if (rb.uz) { rb.x = rb.uz.x; rb.y = rb.uz.y; rb.uz = null; } } // uzaylı sahnesi: Pin kahramanın yanında çevirir
    const yakin = Math.abs(av.x - rb.x) < 170; rb.yon = yakin ? (av.x < rb.x ? 1 : -1) : rb.yon;
    pilGuncelle();
    const hareket = Math.abs(dx) > 5 || Math.abs(hy - rb.y) > 5; rb.ph = hareket ? rb.ph + dt * .9 : 0;
    const s = rb.s = sc(rb.y) * 1.3, now = performance.now();
    if (!rb.sozT || now > rb.sozT) { if (now - rb.sonKonus > 28000) { rb.sonKonus = now; soyle(soz(), 3400); } }
    const rr = R(), hd = !rr.hd && rr.pil >= 20, konus = now < rb.sozT, sarjda = !!rr.sarj, dusuk = rr.pil < 20;
    if (rb.isaret && now < rb.isaret.bit) { const I = rb.isaret; N.push({ y: I.y + 1, c: () => { const p = (now % 1200) / 1200, sk = sc(I.y); x.save(); x.strokeStyle = `rgba(94,234,212,${1 - p})`; x.lineWidth = 2.5; x.beginPath(); x.ellipse(I.x, I.y, (14 + 30 * p) * sk, (6 + 13 * p) * sk, 0, 0, 7); x.stroke(); x.fillStyle = '#5eead4'; const by = I.y - 70 * sk - 7 * Math.abs(Math.sin(now / 260)); x.beginPath(); x.moveTo(I.x - 9, by); x.lineTo(I.x + 9, by); x.lineTo(I.x, by + 14); x.closePath(); x.fill(); x.restore(); } }); }
    N.push({ y: rb.y + 2, c: () => {
      if (sarjda) { x.save(); x.font = '800 11px Figtree,sans-serif'; x.textAlign = 'center'; const tx = rb.x0 != null ? rb.x0 : rb.x, ty = (rb.y0 != null ? rb.y0 : rb.y) - 30 * s, mm = '⚡ ' + t('Pin şarjda', 'Pin charging') + ' %' + Math.round(rr.pil), w = x.measureText(mm).width + 14; x.fillStyle = 'rgba(8,14,30,.88)'; x.strokeStyle = '#34d399'; x.lineWidth = 1.2; x.beginPath(); x.roundRect ? x.roundRect(tx - w / 2, ty - 14, w, 20, 8) : x.rect(tx - w / 2, ty - 14, w, 20); x.fill(); x.stroke(); x.fillStyle = '#d1fae5'; x.fillText(mm, tx, ty); x.restore(); }
      else pinCiz(x, rb.x, rb.y, s, ts, { yur: rb.ph, yon: rb.yon > 0 ? -1 : 1, konus, ac: dusuk ? .55 : 1, led: dusuk ? .35 : 1 });
      if (!sarjda) { // pil yüzdesi hep başının üstünde
        const yz = Math.round(rr.pil), rk = yz < 20 ? '#f87171' : yz < 50 ? '#fbbf24' : '#5eead4', my = rb.y - 46 * s - 9; x.save(); x.font = '800 10.5px Figtree,sans-serif'; x.textAlign = 'left'; const mw = x.measureText('%' + yz).width, gw = mw + 27, bx0 = rb.x - gw / 2;
        x.fillStyle = 'rgba(8,14,30,.86)'; x.strokeStyle = rk; x.lineWidth = 1; x.beginPath(); x.roundRect ? x.roundRect(bx0, my - 8, gw, 16, 8) : x.rect(bx0, my - 8, gw, 16); x.fill(); x.stroke();
        x.strokeRect(bx0 + 6, my - 3.5, 11, 7); x.fillStyle = rk; x.fillRect(bx0 + 17.6, my - 1.6, 1.6, 3.2); x.fillRect(bx0 + 7.4, my - 2.1, 8.2 * Math.max(.06, yz / 100), 4.2); x.fillStyle = '#e2fff9'; x.fillText('%' + yz, bx0 + 22, my + 3.8); x.restore(); }
      if (hd && !sarjda) { x.save(); x.translate(17, -11); x.fillStyle = '#ef4444'; x.beginPath(); x.arc(rb.x + 11 * s, rb.y - 44 * s, 5, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '800 8px Figtree,sans-serif'; x.textAlign = 'center'; x.fillText('!', rb.x + 11 * s, rb.y - 41.2 * s); x.restore(); }
      if (!sarjda && rb.soz && now < rb.sozT) {
        const a = Math.min(1, (rb.sozT - now) / 400); x.save(); x.globalAlpha = a; x.font = '700 12px Figtree,sans-serif'; x.textAlign = 'center';
        const kel = String(rb.soz).split(' '), ls = []; let cur = ''; kel.forEach(w => { const tt = cur ? cur + ' ' + w : w; if (x.measureText(tt).width > 170 && cur) { ls.push(cur); cur = w; } else cur = tt; }); ls.push(cur);
        const w = Math.max(...ls.map(q => x.measureText(q).width)) + 18, hh = 8 + ls.length * 15, bx = Math.min(Math.max(w / 2 + 6, rb.x), 390 + (window.__kolCam ? __kolCam() : 0) - w / 2 - 6), by2 = rb.y - 46 * s - 24;
        x.fillStyle = 'rgba(15,23,42,.92)'; x.strokeStyle = '#5eead4'; x.lineWidth = 1.2; x.beginPath(); x.roundRect ? x.roundRect(bx - w / 2, by2 - hh + 2, w, hh, 9) : x.rect(bx - w / 2, by2 - hh + 2, w, hh); x.fill(); x.stroke();
        x.fillStyle = '#e2fff9'; ls.forEach((q, i) => x.fillText(q, bx, by2 - hh + 15 + i * 15)); x.restore();
      }
    } });
  }
  /* Dönüm noktaları: Pin bir kez anlamlı bir şey söyler (yapı kurulunca, ilk hasat) */
  const MS = [
    ['sera', p => p.t === 'sera' && p.born, ['İşte şimdi oldu! Hayat bu çorak topraklara bakalım tutunacak mı?', 'Now it is real! Let us see if life holds on to this barren soil.']],
    ['kule', p => p.t === 'kule' && p.born, ['Su depolandı. Hayat suyla başlar.', 'Water is stored. Life begins with water.']],
    ['bahce', p => p.t === 'bahce' && p.born, ['Rüzgâr artık bizim için çalışıyor.', 'The wind now works for us.']],
    ['panel', p => p.t === 'panel' && p.born, ['Güneş artık yalnız parlamıyor, çalışıyor.', 'The sun no longer just shines; it works.']]
  ];
  setInterval(() => { try {
    const K = window.__kolIc, e0 = G('kolEkran'); if (!K || !e0 || e0.style.display === 'none' || (navigator.webdriver && !window.__pinBildirZorla) || engel()) return; const r = R(); r.ms = r.ms || {}; const pl = K.GZ(K.S().cur).plots;
    for (const m of MS) if (!r.ms[m[0]] && pl.some(p => p && m[1](p))) { r.ms[m[0]] = 1; v3Yaz(); pinBildir(t(m[2][0], m[2][1]), 'ms-' + m[0], 1000); return; }
    if (!r.ms.hasat) { let n = 0; try { n = Object.values(__evIc.E().sebze || {}).reduce((a, b) => a + b, 0); } catch (e) { } if (n > 0) { r.ms.hasat = 1; v3Yaz(); pinBildir(t('İlk hasat! Çorak toprak sana cevap verdi.', 'First harvest! The barren soil answered you.'), 'ms-hasat', 1000); } }
  } catch (e) { } }, 6000);
  window.pinTakip = function () {
    const r = R(); if (r.sarj) { try { toastGoster(t('Önce şarjı bitir.', 'Stop charging first.'), 'amber'); } catch (e) { } return; }
    r.tk = r.tk ? 0 : 1; if (!r.tk) rb.dur = { x: rb.x, y: rb.y }; else rb.dur = null; v3Yaz(); try { toastGoster(r.tk ? t('Pin seni takip ediyor.', 'Pin follows you.') : t('Pin burada bekliyor.', 'Pin waits here.'), 'emerald'); } catch (e) { }
    soyle(r.tk ? t('Peşindeyim.', 'Right behind you.') : t('Buradayım. Sor.', 'I am here. Ask.'), 2600);
  };
  window.pinMenu = function () {
    if (G('pinMenu')) return; const r = R(); pilGuncelle(); const pil = Math.round(r.pil), d = document.createElement('div'); d.id = 'pinMenu'; d.setAttribute('role', 'dialog');
    d.style.cssText = 'position:fixed;inset:0;z-index:99940;display:flex;align-items:flex-end;justify-content:center;padding-bottom:calc(env(safe-area-inset-bottom,0px) + 170px);background:rgba(0,0,0,.25)';
    const bt = 'flex:1;height:44px;border-radius:12px;font:800 14px Figtree,system-ui;border:1px solid rgba(94,234,212,.6);';
    d.innerHTML = `<div style="width:min(86vw,320px);background:#0b1626;border:1px solid #2dd4bf;border-radius:16px;padding:12px;box-shadow:0 10px 30px rgba(0,0,0,.5)"><div style="display:flex;justify-content:space-between;align-items:center;color:#99f6e4;font:800 15px Figtree,system-ui"><span>Pin</span><span style="font-size:12px;color:#cbd5e1">${t('Pil', 'Battery')} %${pil}${r.sarj ? ' ⚡' : ''}</span></div><div style="height:7px;border-radius:5px;background:rgba(255,255,255,.12);overflow:hidden;margin:7px 0 10px"><div style="width:${pil}%;height:100%;background:${pil < 20 ? '#f87171' : '#34d399'}"></div></div><div style="display:flex;gap:8px"><button type="button" id="pmSor" style="${bt}background:#14b8a6;color:#04201c">${t('Soru sor', 'Ask')}</button><button type="button" id="pmSarj" style="${bt}background:rgba(94,234,212,.1);color:#99f6e4">${r.sarj ? t('Şarjı bitir', 'Stop charge') : t('Şarj et', 'Charge')}</button></div><button type="button" id="pmTak" style="${bt}width:100%;margin-top:8px;background:${r.tk ? 'rgba(251,191,36,.16)' : 'rgba(94,234,212,.1)'};color:${r.tk ? '#fde68a' : '#99f6e4'}">${r.tk ? t('Takibi bırak', 'Stop following') : t('Takip et', 'Follow me')}</button></div>`;
    document.body.appendChild(d); const k = () => d.remove(); d.addEventListener('pointerdown', e => { if (e.target === d) k(); });
    G('pmSor').onclick = () => { k(); window.pinSorAc && pinSorAc(); };
    G('pmSarj').onclick = () => { k(); R().sarj ? pinSarjBit() : pinSarj(); };
    G('pmTak').onclick = () => { k(); pinTakip(); };
  };
  /* ---------- STANDART: altın her sayfada üst barda, Geri düğmesiyle aynı hizada, kaydırınca da yerinde. ----------
     Ekranın kendi göstergesi (ana sayfa, maden, koloni, ev, ödül sahnesi) GERÇEKTEN en üstteyse o yeter; arkada/altta kaldıysa sayılmaz. Test: tests/altin_bar.js */
  (function altinCip() {
    const KENDI = ['hudAltin', 'mAltin', 'kolAltin', 'evAl', 'odCuz'];
    const ustte = id => { const e = G(id); if (!e || !e.getClientRects().length) return false; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (!r.width || y < 0 || y > innerHeight || getComputedStyle(e).visibility === 'hidden') return false; const q = document.elementFromPoint(x, y); return !!q && (q === e || q.contains(e) || e.contains(q)); };
    const c = document.createElement('div'); c.id = 'altinCip'; c.setAttribute('data-noemoji', '1'); c.style.cssText = 'position:fixed;z-index:99930;display:none;align-items:center;gap:6px;height:38px;padding:0 14px 0 11px;border-radius:19px;background:rgba(10,10,40,.92);border:1.5px solid rgba(251,191,36,.75);color:#fde68a;font:800 16px Figtree,system-ui;font-variant-numeric:tabular-nums;pointer-events:none'; c.innerHTML = `${typeof ik === 'function' ? ik('coin', 18) : '◎'}<b></b>`; document.body.appendChild(c);
    let son = -1; const dolu = () => ['telEkran', 'suEkran'].some(id => { const e = G(id); return e && e.getClientRects().length; }); // üst sağında kendi düğmeleri olan ekranlar: bir satır aşağıda
    const cz = () => { try {
      const goster = !window.__duel /* düelloda altın yok */ && !G('hkKalkis') && !(G('ekranIntro') && G('ekranIntro').getClientRects().length && +getComputedStyle(G('ekranIntro')).opacity > .05) && !KENDI.some(ustte);
      c.style.display = goster ? 'flex' : 'none'; if (!goster) return;
      const k = G('kozmosKasa'), r = k ? k.getBoundingClientRect() : { top: 0, right: innerWidth }; c.style.top = Math.max(10, r.top + 10) + (dolu() ? 50 : 0) + 'px'; c.style.right = Math.max(10, innerWidth - r.right + 10) + 'px'; c.style.width = '';
      { const e = G('kmEl') && G('evAl') && G('evAl').parentElement, q = e && e.getClientRects().length && e.getBoundingClientRect(); if (q) Object.assign(c.style, { top: q.top + 'px', right: innerWidth - q.right + 'px', width: q.width + 'px', boxSizing: 'border-box', justifyContent: 'center', padding: '0' }); else Object.assign(c.style, { boxSizing: '', justifyContent: '', padding: '0 14px 0 11px' }); } /* karartmada evin altını örtülür: göstergesi tam onun üstüne oturur, Tokluk'a binmez */
      if (oyunDurumu.altin !== son) { son = oyunDurumu.altin; const y = Math.floor(son || 0).toLocaleString('tr'); c.querySelector('b').textContent = y; c.setAttribute('aria-label', y + ' ' + t('altın', 'gold')); }
    } catch (e) { hataKaydi(e, 'altin-cip'); } };
    setInterval(cz, 200); cz();
  })();
  window.pinIsaret = (x, y) => { rb.isaret = { x, y, bit: performance.now() + 9000 }; };
  window.__pinCiz = pinCiz;
  window.rbCiz = ciz;

  /* ---------- Pin bildirimleri: görev hatırlatmaları (koloni + Tetris) Pin'in ağzından, tek satır, kısa ---------- */
  const bq = []; let bSon = 0, bSure = 0; const bKey = {};
  function bGoster(m) {
    let c = G('pinBild'); if (!c) { c = document.createElement('div'); c.id = 'pinBild'; c.style.cssText = 'position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 100px);transform:translate(-50%,10px);z-index:99950;width:max-content;max-width:92vw;display:flex;align-items:center;gap:8px;padding:6px 12px 6px 8px;border-radius:14px;background:rgba(8,14,30,.94);border:1px solid #5eead4;box-shadow:0 6px 20px rgba(0,0,0,.45);color:#e2fff9;font:700 13px Figtree,system-ui;opacity:0;transition:opacity .3s,transform .3s;pointer-events:none'; c.innerHTML = '<canvas width="40" height="40" style="width:26px;height:26px;flex:none"></canvas><span></span>'; document.body.appendChild(c); }
    try { const x = c.querySelector('canvas').getContext('2d'); x.clearRect(0, 0, 40, 40); pinCiz(x, 20, 37, .9, performance.now(), { ac: 1 }); } catch (e) { }
    c.style.top = ''; c.style.bottom = ''; { const m = oyunDurumu && oyunDurumu.aktifEkran === 'game', k = c.querySelector('canvas'); c.style.padding = m ? '1px 12px 1px 6px' : '6px 12px 6px 8px'; k.style.width = k.style.height = m ? '20px' : '26px'; } if (window.madenMesajYeri) madenMesajYeri(c); c.style.background = 'rgba(8,14,30,.88)'; c.querySelector('span').textContent = m; c.style.opacity = 1; if (window.mesajDiz) mesajDiz(); c.style.transform = 'translate(-50%,0)'; clearTimeout(bSure); bSure = setTimeout(() => { c.style.opacity = 0; c.style.transform = 'translate(-50%,10px)'; setTimeout(bSira, 400); }, Math.max(4200, 2400 + m.length * 75));
  }
  function bSira() { if (!bq.length || (G('pinBild') && G('pinBild').style.opacity === '1')) return; const m = bq.shift(); bGoster(m); }
  DURUM.cikis('pin-bildirim', () => { bq.length = 0; const c = G('pinBild'); if (c) c.style.opacity = 0; });
  window.pinBildir = function (m, key, bekle) { // key: aynı hatırlatma 'bekle' ms içinde tekrarlanmaz
    if (!m) return; const n = Date.now(), kk = key || m; if (bKey[kk] && n - bKey[kk] < (bekle || 480000)) return; bKey[kk] = n;
    if (bq.length > 1) bq.shift(); bq.push(m); bSira(); // aynı söz Pin'in başında ikinci kez yazılmaz: yazılar üst üste binmesin
  };
  function engel() { return !!(G('uzPerde') || G('pinSinema') || G('pinSor') || G('hkKart') || G('tlsEkran') || G('avSec') || document.hidden || window.__duel); }
  function hatirla() { // 30 sn'de bir: en önemli tek iş
    if (navigator.webdriver && !window.__pinBildirZorla) return; if (engel() || !KA('robot')) return; const n = Date.now(); if (n - bSon < 40000) return;
    const oyunda = oyunDurumu && oyunDurumu.aktifEkran === 'game', kol = G('kolEkran') && G('kolEkran').style.display !== 'none', e = (() => { try { return window.__evIc ? __evIc.E() : null; } catch (x) { return null; } })();
    if (!oyunda && !kol) return; let m = null, key = '';
    if (kol && !oyunda) {
      if (hasarVar()) { m = t('Bir yapı hasarlı: Onar.', 'A structure is damaged: Repair.'); key = 'hasar'; }
      else if (window.hkBekle && hkBekle()) { m = t('Yeni mesaj var: Öncü-1’e gir.', 'New message: board Pioneer-1.'); key = 'telsiz'; }
    }
    try { const r0 = R(); pilGuncelle(); v3Yaz(); if (!m && kol && !oyunda && !r0.sarj && r0.pil < 20) { m = t('Pin’in pili düşük: dokun, Şarj et.', 'Pin battery low: tap, Charge.'); key = 'pil'; } } catch (x) { }
    if (!m && e) { // kolonide açlık/yorgunluk alarmı js/25b'de
      if (kol && !oyunda && ((e.enerji || 0) < 20 || (e.tokluk || 0) < 20)) return;
      if ((e.enerji || 0) < 20) { m = t('Enerji düşük: uyu ya da içecek iç.', 'Low energy: sleep or drink the energy drink.'); key = 'enerji'; }
      else if ((e.tokluk || 0) < 20) { m = t('Karnın aç: bir şey ye.', 'You are hungry: eat something.'); key = 'tokluk'; }
      else if (e.gaz && (e.gaz.depo || 0) <= 10 && kol) { m = t('Evin gazı bitiyor: ocak ve lamba duracak.', 'House gas is low: stove and lamp will stop.'); key = 'gaz'; }
    }
    if (!m && kol && !oyunda && window.olMetin && olMetin()) { m = olMetin(); key = 'olay'; } // yaklaşan fırtına: gaz ve pil uyarısını susturmaz (çip zaten ekranda)
    if (m) { bSon = n; pinBildir(m, key, 480000); }
  }
  window.__pinHatirla = () => { bSon = 0; hatirla(); };
  setInterval(() => { try { hatirla(); } catch (e) { hataKaydi(e, 'pin-hatirla'); } }, 30000);


  /* ---------- Durum panelinde Pin kartı: soru sor + tanışmayı yeniden izle ---------- */
  window.rbKart = function () {
    try {
      if (!KA('robot')) return ''; const r = R();
      return `<div class="card" style="margin:0 0 8px;padding:8px 12px;border-color:#5eead4"><div class="rowx" style="justify-content:space-between;gap:8px"><div style="min-width:0;flex:1"><b>Pin</b><div class="sub">${t('Pil', 'Battery')} <b>%${Math.round(r.pil == null ? 100 : r.pil)}</b> • ${t('soru, harita, şarj', 'ask, map, charge')}</div></div><div style="display:flex;gap:6px;flex:none"><button class="btn-pri" style="width:58px;min-width:58px;height:38px;padding:0;font-size:12px" onclick="kolCekmeceKapat&&kolCekmeceKapat();pinSorAc()">${t('Sor', 'Ask')}</button><button class="btn-sec" style="width:54px;min-width:54px;height:38px;padding:0;font-size:12px" onclick="kolCekmeceKapat&&kolCekmeceKapat();pinIzle()">${t('İzle', 'Watch')}</button></div></div></div>`;
    } catch (e) { return ''; }
  };
  (function css() { const s = document.createElement('style'); s.textContent = '#kolIp::before{content:"PIN";display:inline-block;margin-right:7px;padding:1px 6px;border-radius:6px;background:rgba(94,234,212,.18);border:1px solid rgba(94,234,212,.55);color:#5eead4;font:800 9.5px Figtree,system-ui;letter-spacing:.12em;vertical-align:1px}'; document.head.appendChild(s); })();

  /* ---------- Sinematik tanışma ---------- */
  const SENE = [ // [başlangıç, bitiş, kim, [tr, en]]
    [4.6, 6.4, 'k', ['İniş tamam.', 'Touchdown.']],
    [8.6, 10.6, 'k', ['Burası boş değil.', 'Not empty here.']],
    [13.4, 15.4, 'p', ['Sistem açıldı.', 'System online.']],
    [15.7, 17.9, 'p', ['Hoş geldin, komutan.', 'Welcome, commander.']],
    [18.2, 21.2, 'p', ['Oyun boyunca sana rehberlik edeceğim.', 'I will guide you throughout the game.']],
    [21.5, 23.7, 'p', ['Bu ev eskiden kalma.', 'This house is left over.']],
    [24, 26.2, 'p', ['Burada yaşayabiliriz.', 'We can live here.']],
    [26.5, 28.5, 'p', ['Yapıları geliştiririz.', 'We will upgrade it.']],
    [28.8, 31.5, 'p', ["Önce madende element topla.", 'First, collect elements in the mine.']]
  ];
  const TOPLAM = 33.3;
  window.pinGiris = function (bitince) {
    if (G('pinSinema')) return;
    const d = document.createElement('div'); d.id = 'pinSinema'; d.setAttribute('role', 'dialog');
    d.style.cssText = 'position:fixed;inset:0;z-index:99990;background:#000;overflow:hidden;touch-action:manipulation';
    d.innerHTML = '<canvas id="pinSnCv" style="position:absolute;inset:0;width:100%;height:100%"></canvas><div style="position:absolute;left:0;right:0;top:0;height:11%;background:#000"></div><div style="position:absolute;left:0;right:0;bottom:0;height:23%;background:linear-gradient(0deg,#000 62%,rgba(0,0,0,0))"></div><div id="pinAlt" style="position:absolute;left:18px;right:18px;bottom:7%;text-align:center;pointer-events:none"><div id="pinKim" style="font:800 11px Figtree,system-ui;letter-spacing:.2em;margin-bottom:5px;min-height:14px"></div><div id="pinMetin" style="font:700 21px Figtree,system-ui;color:#fff;min-height:28px;text-shadow:0 2px 8px #000"></div></div><button id="pinAtla" style="position:absolute;top:calc(env(safe-area-inset-top,0px) + 14px);right:14px;padding:8px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.45);color:#fff;font:700 13px Figtree,system-ui">' + t('Atla', 'Skip') + '</button>';
    document.body.appendChild(d);
    const cv = G('pinSnCv'), x = cv.getContext('2d'); let t0 = performance.now(), ek = 0, raf = 0, bit = false, W = 0, H = 0, dpr = 1;
    const K = window.__kolIc, avIdx = (() => { try { const a = K.S().avatar; return a >= 0 ? a : 0; } catch (e) { return 0; } })();
    const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const yildiz = Array.from({ length: 90 }, () => [rnd(), rnd() * .55, .4 + rnd() * 1.2, rnd() * 6]);
    const kaya = Array.from({ length: 34 }, () => [rnd() * 900 - 80, 4 + rnd() * 16, rnd()]);
    const toz = [];
    const bitir = () => { if (bit) return; bit = true; cancelAnimationFrame(raf); d.style.transition = 'opacity .5s'; d.style.opacity = 0; setTimeout(() => { d.remove(); try { bitince && bitince(); } catch (e) { } }, 520); };
    G('pinAtla').onclick = e => { e.stopPropagation(); bitir(); };
    d.addEventListener('pointerdown', e => { if (e.target.id === 'pinAtla') return; const tm = (performance.now() - t0) / 1000 + ek; const n = SENE.find(s => s[0] > tm + .05); if (n) ek += n[0] - tm - .02; else bitir(); });
    const dar = (u, a, b) => ease((u - a) / (b - a));
    const kam = tm => tm < 3.4 ? 640 - 40 * ease(tm / 3.4) : tm < 7 ? lerp(600, 330, ease((tm - 3.4) / 3.6)) : tm < 11 ? lerp(330, 268, ease((tm - 7) / 4)) : 262;
    const zum = tm => tm < 11.4 ? 1 : lerp(1, 1.42, ease((tm - 11.4) / 2.2));
    const kahramanX = tm => tm < 6.2 ? 120 : tm < 11 ? lerp(120, 205, ease((tm - 6.2) / 4.8)) : 205;
    const pinX = tm => tm < 12.6 ? 290 : tm < 13.4 ? lerp(290, 268, ease((tm - 12.6) / .8)) : 268;
    const kare = now => {
      if (bit) return; const tm = (now - t0) / 1000 + ek; if (tm > TOPLAM) { bitir(); return; }
      const w = d.clientWidth, h = d.clientHeight; dpr = Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); } W = w; H = h;
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
      const k0 = W / 300, z = zum(tm), k = k0 * z, cam = kam(tm), hor = H * .5, gy = H * .70;
      const SX = (wx, par) => W / 2 + (wx - cam * (par == null ? 1 : par)) * k;
      // gökyüzü
      let g = x.createLinearGradient(0, 0, 0, hor); g.addColorStop(0, '#120b34'); g.addColorStop(.55, '#5a2a5c'); g.addColorStop(1, '#e88b5b'); x.fillStyle = g; x.fillRect(0, 0, W, hor + 2);
      x.fillStyle = '#fff'; yildiz.forEach(([a, b, r, ph]) => { x.globalAlpha = (.35 + .5 * Math.abs(Math.sin(tm * 1.3 + ph))) * (1 - b / .7); x.beginPath(); x.arc(a * W, b * H, r * .8, 0, 7); x.fill(); }); x.globalAlpha = 1;
      const px0 = SX(250, .04), py0 = H * .21, pr = H * .12; g = x.createRadialGradient(px0 - pr * .3, py0 - pr * .3, pr * .1, px0, py0, pr); g.addColorStop(0, '#e9d3b4'); g.addColorStop(1, '#8a6a58'); x.fillStyle = g; x.beginPath(); x.arc(px0, py0, pr, 0, 7); x.fill();
      x.strokeStyle = 'rgba(235,215,185,.7)'; x.lineWidth = Math.max(2, pr * .09); x.beginPath(); x.ellipse(px0, py0, pr * 1.75, pr * .42, -.28, Math.PI, Math.PI * 2); x.stroke();
      x.fillStyle = '#c9b8a6'; x.beginPath(); x.arc(SX(60, .05), H * .1, H * .022, 0, 7); x.fill();
      // dağlar
      const dag = (par, renk, yy, genlik, f) => { x.fillStyle = renk; x.beginPath(); x.moveTo(0, hor + 4); for (let i = 0; i <= 40; i++) { const sx2 = i / 40 * W, wx = (sx2 - W / 2) / k + cam * par; x.lineTo(sx2, yy - genlik * (.55 + .45 * Math.sin(wx * f) * Math.sin(wx * f * .37 + 1.3))); } x.lineTo(W, hor + 4); x.fill(); };
      dag(.22, '#4a2146', hor, H * .1, .011); dag(.45, '#5e2a3e', hor + 3, H * .065, .019);
      // zemin
      g = x.createLinearGradient(0, hor, 0, H); g.addColorStop(0, '#b35a3b'); g.addColorStop(.45, '#8c3c2c'); g.addColorStop(1, '#4e1b1c'); x.fillStyle = g; x.fillRect(0, hor, W, H - hor);
      kaya.forEach(([wx, r, q]) => { const yy = gy + 6 + q * (H * .17), sx2 = SX(wx - 100), sc2 = .5 + q; x.fillStyle = 'rgba(40,14,18,.55)'; x.beginPath(); x.ellipse(sx2, yy, r * k * .9 * sc2, r * k * .34 * sc2, 0, 0, 7); x.fill(); });
      // Öncü-1
      { const rx = SX(560), rh = 190 * k, rw = 38 * k; x.save(); x.translate(rx, gy);
        x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(0, 2, rw * 1.3, rw * .22, 0, 0, 7); x.fill();
        g = x.createLinearGradient(-rw / 2, 0, rw / 2, 0); g.addColorStop(0, '#d6dbe3'); g.addColorStop(.6, '#eef2f7'); g.addColorStop(1, '#8c97a8'); x.fillStyle = g;
        x.beginPath(); x.moveTo(-rw / 2, -rh * .16); x.lineTo(-rw / 2, -rh * .62); x.quadraticCurveTo(-rw / 2, -rh * .93, 0, -rh); x.quadraticCurveTo(rw / 2, -rh * .93, rw / 2, -rh * .62); x.lineTo(rw / 2, -rh * .16); x.closePath(); x.fill();
        x.fillStyle = '#b5472f'; x.beginPath(); x.moveTo(-rw / 2, -rh * .62); x.lineTo(rw / 2, -rh * .62); x.lineTo(rw / 2, -rh * .54); x.lineTo(-rw / 2, -rh * .54); x.fill();
        x.fillStyle = '#9aa5b6'; [-1, 1].forEach(sg => { x.beginPath(); x.moveTo(sg * rw / 2, -rh * .3); x.lineTo(sg * rw * 1.05, -rh * .06); x.lineTo(sg * rw / 2, -rh * .06); x.closePath(); x.fill(); x.fillRect(sg * rw * .55 - 2, -rh * .1, 4, rh * .1); });
        x.fillStyle = '#0e2a44'; x.beginPath(); x.arc(0, -rh * .74, rw * .17, 0, 7); x.fill(); x.fillStyle = 'rgba(125,211,252,.7)'; x.beginPath(); x.arc(-rw * .04, -rh * .76, rw * .07, 0, 7); x.fill();
        x.fillStyle = '#f59e0b'; x.globalAlpha = .55 + .35 * Math.sin(tm * 3); x.fillRect(-rw * .12, -rh * .16, rw * .24, 3); x.globalAlpha = 1;
        x.restore(); }
      // ev (eski araştırmacıdan kalma modül)
      { const hx2 = SX(375), hw = 132 * k, hh = 72 * k; x.save(); x.translate(hx2, gy);
        x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(0, 3, hw * .62, hh * .1, 0, 0, 7); x.fill();
        g = x.createLinearGradient(0, -hh, 0, 0); g.addColorStop(0, '#cfd6df'); g.addColorStop(1, '#8e99aa'); x.fillStyle = g; x.beginPath(); x.roundRect ? x.roundRect(-hw / 2, -hh, hw, hh, 8 * k) : x.rect(-hw / 2, -hh, hw, hh); x.fill();
        x.fillStyle = 'rgba(0,0,0,.14)'; for (let i = 1; i < 7; i++) x.fillRect(-hw / 2 + i * hw / 7, -hh + 4 * k, 1.5, hh - 8 * k);
        x.fillStyle = '#1e3a5f'; x.fillRect(-hw * .42, -hh - 6 * k, hw * .5, 6 * k); x.fillStyle = 'rgba(147,197,253,.5)'; for (let i = 1; i < 5; i++) x.fillRect(-hw * .42 + i * hw * .1, -hh - 6 * k, 1, 6 * k);   // çatı paneli
        x.fillStyle = '#2b3340'; x.fillRect(hw * .12, -hh * .62, hw * .2, hh * .62);                                   // kapı
        x.fillStyle = '#fbbf24'; x.globalAlpha = .7 + .15 * Math.sin(tm * 2); x.fillRect(-hw * .38, -hh * .72, hw * .3, hh * .32); x.globalAlpha = 1;      // pencere
        x.fillStyle = '#9aa5b6'; x.fillRect(hw * .4, -hh - 20 * k, 2, 20 * k); x.fillStyle = Math.sin(tm * 4) > 0 ? '#f87171' : '#7f1d1d'; x.beginPath(); x.arc(hw * .4 + 1, -hh - 20 * k, 2.4, 0, 7); x.fill();
        x.restore(); }
      // Pin ve komutan
      const pxw = pinX(tm), pAc = tm < 11.8 ? 0 : ease((tm - 11.8) / 1.6), pYur = tm >= 12.6 && tm < 13.4 ? (tm - 12.6) * 1.0 : 0, konusPin = SENE.some(s => s[2] === 'p' && tm >= s[0] && tm <= s[1]);
      const hxw = kahramanX(tm), hYur = tm >= 6.2 && tm < 11 ? (tm - 6.2) * 1.0 : 0;
      if (pAc > .2) { g = x.createRadialGradient(SX(pxw), gy, 2, SX(pxw), gy, 90 * k); g.addColorStop(0, 'rgba(94,234,212,' + (.22 * pAc) + ')'); g.addColorStop(1, 'rgba(94,234,212,0)'); x.fillStyle = g; x.fillRect(0, gy - 90 * k, W, 120 * k); }
      pinCiz(x, SX(pxw), gy + 3, k * 1.4, tm * 1000, { ac: pAc, yur: pYur, yon: -1, konus: konusPin, led: tm >= 11.8 && tm < 12.6 ? (Math.sin(tm * 40) > 0 ? 1 : .15) : 1 });
      try { if (tm > 6.0) K.cizAvatar(x, avIdx, SX(hxw), gy + 6, k * 1.0, 1, hYur, tm * 1000, false); } catch (e) { }
      if (tm >= 10.8 && tm < 11.0 && !toz.length) for (let i = 0; i < 9; i++) toz.push({ x: 205 + (rnd() - .5) * 18, y: 0, vx: (rnd() - .5) * 14, vy: -6 - rnd() * 8, a: 1 });
      toz.forEach(p => { p.x += p.vx * .016; p.y += p.vy * .016; p.a -= .012; if (p.a > 0) { x.fillStyle = 'rgba(214,160,130,' + p.a * .5 + ')'; x.beginPath(); x.arc(SX(p.x), gy + 4 + p.y * k, 3 * k * (1.4 - p.a * .5), 0, 7); x.fill(); } });
      // başlık, ışık geçişi
      const tb = tm < 0.6 ? 1 - tm / .6 : 0; if (tm > .6 && tm < 3.6) { const a = Math.min(1, (tm - .6) / .6) * Math.min(1, (3.6 - tm) / .6); x.save(); x.globalAlpha = a; x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '800 13px Figtree,system-ui'; x.fillText('K I Z I L   V A D İ', W / 2, H * .5 + 4); x.font = '600 12px Figtree,system-ui'; x.fillStyle = '#fdba74'; x.fillText(t('Gün 1', 'Day 1'), W / 2, H * .5 + 24); x.restore(); }
      g = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      const son = tm > TOPLAM - 1.2 ? (tm - (TOPLAM - 1.2)) / 1.2 : 0; if (tb > 0 || son > 0) { x.fillStyle = 'rgba(0,0,0,' + Math.max(tb, son) + ')'; x.fillRect(0, 0, W, H); }
      // altyazı
      const s = SENE.find(q => tm >= q[0] && tm <= q[1]), kim = G('pinKim'), met = G('pinMetin');
      if (s) { const L = t(s[3][0], s[3][1]), u = Math.min(1, (tm - s[0]) / Math.min(1.1, (s[1] - s[0]) * .6)), n = Math.ceil(L.length * u); kim.textContent = s[2] === 'p' ? 'PIN' : t('KOMUTAN', 'COMMANDER'); kim.style.color = s[2] === 'p' ? '#5eead4' : '#fdba74'; met.textContent = L.slice(0, n); met.style.color = s[2] === 'p' ? '#d7fff7' : '#fff'; }
      else { kim.textContent = ''; met.textContent = ''; }
      raf = requestAnimationFrame(kare);
    };
    raf = requestAnimationFrame(kare);
  };
  window.pinIzle = () => { try { window.pinGiris(); } catch (e) { hataKaydi(e, 'pin-izle'); } };
})();
