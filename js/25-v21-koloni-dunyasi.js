/* ColoniX — v21–v29: koloni dünyası (tek IIFE; v25 seviyeler, v26 mekik, v27 evler, v29 tabelalar)
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* ===== v21: KOLONİ DÜNYASI (gezilebilir, avatarlı, gezegen ilerlemeli) ===== */
(function () {
  const G = id => document.getElementById(id);
  const KAT = {
    su: { ad: 'Altın', renk: '#fbbf24', el: [] },
    kristal: { ad: 'Altın', renk: '#fbbf24', el: ['Si', 'Na', 'Cl', 'B', 'F', 'Li', 'Mg', 'Al'] }
  };
  const katBul = s => KAT.kristal.el.includes(s) ? 'kristal' : 'su';
  const YAPI = {
    kule: { ad: 'Su deposu', kat: 'su', taban: 100, ipucu: 'Seraya su verir', grup: 'sure', perk: n => `Sera suyu • +${5 * n} sn her bölüm` },
    bahce: { ad: 'Rüzgâr türbini', kat: 'su', taban: 30, ipucu: 'Evine elektrik verir. Element topla', grup: 'altin', perk: n => `+${ZORLUK.ekonomi.koloniAltin * n} altın bölüm sonu • Uyku +%${5 * n}` },
    sera: { ad: 'Sera', kat: 'su', taban: 80, ipucu: 'Karbon, Azot, Kalsiyum topla', grup: 'altin', perk: n => `+${ZORLUK.ekonomi.koloniAltin * n} altın bölüm sonu` },
    ev: { ad: 'Ev', kat: 'su', taban: 12, ipucu: 'Element topla', grup: 'kalkan', perk: n => `+${5 * Math.min(5, n)} sn her bölüm` },
    panel: { ad: 'Güneş paneli', kat: 'kristal', taban: 50, ipucu: 'Evine sıcak su verir. Kristal topla', grup: 'kara', perk: n => `Sıcak su • Duş +${12 + 3 * (n - 1)} enerji` }
  };
  const SIRA = ['ev', 'bahce', 'panel', 'sera', 'kule'];
  const SLOT_T = ['ev', 'bahce', 'panel', 'sera', 'kule']; // her yapıdan TEK tane, sabit yeri var (ev → türbin → panel → sera → su deposu)
  const slotMu = () => !window.__kademeHepsi;
  const t = (tr, en) => (window.dilAl && window.dilAl() === 'en') ? en : tr;
  const KA = ad => kilitAcik(ad); // js/00: kademeli özellik kilidi
  const NP = 12, NP0 = 8, WW = 3400, VW = 390, VH = 300, YT = 206; let YB = 292, VHD = 300, OY = 0, VB = 300; // VHD: ekran yüksekliği (sanal birim), OY: dünyanın aşağı kayması (gökyüzü uzar), VB: dünya tabanı, YB: yürünebilir alt sınır
  /* GENİŞ ARAZİ (kullanıcı kararı): yapılar birbirine değmez, aralarında en az bir yapı boyu boşluk var. Sıra soldan sağa: teleskop, ev, roket, türbin, panel, sera, su deposu, iniş alanı, gölet. */
  const POS = [{ x: 380, y: 274 }, { x: 850, y: 276 }, { x: 1130, y: 276 }, { x: 1480, y: 274 }, { x: 1740, y: 276 }, { x: 220, y: 226 }, { x: 985, y: 224 }, { x: 1305, y: 226 }, { x: 1900, y: 224 }, { x: 2960, y: 274 }, { x: 3240, y: 276 }, { x: 2920, y: 226 }, { x: 3200, y: 224 }];
  /* eski dar arazideki (2200) bir x'in yeni yeri: oyuncunun koyduğu tabela ve taşlar yapılara göre aynı yerde kalır */
  const YX = [[0, 0], [200, 250], [260, 380], [405, 850], [550, 1130], [860, 1480], [1010, 1740], [1190, 2330], [1400, 2560], [1610, 2790], [2200, 3400]];
  const yeniX = v => { for (let i = 1; i < YX.length; i++) if (v <= YX[i][0]) { const [a, b] = YX[i - 1], [c, e] = YX[i]; return Math.round(b + (v - a) / (c - a) * (e - b)); } return 3376; };
  /* ---- arazide eylem balonu: nesneye dokununca üstünde seçenek çıkar (ayrı ekran yok) ---- */
  let eylem = null;
  window.kolEylemGoster = function (wx, wy, items) { const el = document.getElementById('kolEylem'); if (!el) return; eylem = { wx, wy, bit: Date.now() + 9000 }; el.innerHTML = ''; items.forEach(([ad, fn]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = ad; b.onclick = e => { e.stopPropagation(); window.kolEylemKapat(); try { fn(); } catch (er) { hataKaydi(er, 'kol-eylem'); } }; el.appendChild(b); }); el.style.display = 'flex'; };
  window.kolEylemKapat = function () { eylem = null; const el = document.getElementById('kolEylem'); if (el) el.style.display = 'none'; };
  window.__kolEylem = () => !!eylem;
  const golIt = (px, py, k) => { k = k || 1; const dx = (px - GOL.x) / (GOL.rx * k), dy = (py - GOL.y) / (GOL.ry * 1.1 * k), d = Math.hypot(dx, dy); if (d >= 1) return { x: px, y: py }; const u = d < .001 ? 1 : 1.03 / d; return { x: GOL.x + (d < .001 ? 1 : dx) * (d < .001 ? 1 : u) * GOL.rx * k, y: GOL.y + (d < .001 ? 0 : dy * u) * GOL.ry * 1.1 * k }; }; // göletin içine girilmez
  /* yapılar engel: üstünden geçilmez; yalnız "gir" ile (av.gir) içeri yürünür */
  const TABAN = { ev: 50, bahce: 15, panel: 50, kule: 34, sera: 52 }; // yapı tabanının yarı genişliği (ön sıra ölçeğinde)
  /* YAPI BOYU (kullanıcı kararı): yapılar kahramandan belirgin büyük, kapıları kahramanın boyunda. Kahraman ~54 birim. Roket: js/37v-roket (rkBoy). */
  const BOY = { ev: 1.6, bahce: 1.45, panel: 1.4, kule: 1.4, sera: 1.6 }, boy = q => BOY[q] || 1; window.__yapiBoy = boy; const ROKETX = 300; window.__roketX = ROKETX; // roketin eve uzaklığı
  const engeller = pay => { const L = []; pay = pay || 0; try { const st = S(), g = GZ(view); g.plots.forEach((q, i) => { if (!q || !q.born || !POS[i]) return; const k = sc(POS[i].y) / sc(274); L.push({ x: POS[i].x, y: POS[i].y - 2, rx: (TABAN[q.t] || 40) * k * boy(q.t) + pay, ry: 17 * k }); if (q.t === 'sera') L.push({ x: POS[i].x, y: POS[i].y - 38 * k, rx: 54 * k * boy('sera') + pay, ry: 38 * k }); /* cam saydam: arkasından geçen içinde gibi görünür, hep önden dolaşılır */ }); const rk = view === st.cur && window.rkKonum && rkKonum(); if (rk) L.push({ x: rk.x, y: rk.y + 2, rx: 52 + pay, ry: 13 }); const ka = view === st.cur && window.olEngel && olEngel(); if (ka) ka.forEach(o => L.push({ x: o.x, y: o.y, rx: o.rx + pay, ry: o.ry })); } catch (e) {} { const an = view === (S() || {}).cur && window.cxEngel && cxEngel(); if (an) L.push({ x: an.x, y: an.y, rx: an.rx + pay, ry: an.ry }); } return L; }; // pay: yürüyenin gövde yarı genişliği
  /* gir: kapısına yürünen yapı (yalnız o yapı engel sayılmaz) */
  const girdigi = o => av.gir && Math.hypot((av.tx - o.x) / o.rx, (av.ty - o.y) / o.ry) < 1.5;
  const yasakIt = (px, py, pin) => { let q = golIt(px, py, 1.04); const L = engeller(pin ? 15 : 7).filter(o => pin || !girdigi(o)); for (let n = 0; n < 2; n++) L.forEach(o => { const dx = (q.x - o.x) / o.rx, dy = (q.y - o.y) / o.ry, d = Math.hypot(dx, dy); if (d < 1) { const u = d < .001 ? 0 : 1.03 / d; q = { x: o.x + dx * u * o.rx, y: d < .001 ? o.y + o.ry * 1.03 : o.y + dy * u * o.ry + (Math.abs(dy / d) < .3 ? 1.5 : 0) }; } }); return q; };
  /* Yol: hedefe giden doğru bir yapıyı/göleti kesiyorsa, etrafından dolaşan ara noktayı verir (kahraman ve Pin ortak) */
  const yolNokta = (px, py, tx, ty, pin) => {
    const L = engeller(pin ? 15 : 7).filter(o => pin || !girdigi(o)); L.push({ x: GOL.x, y: GOL.y, rx: GOL.rx * 1.04, ry: GOL.ry * 1.144 }); let en = null;
    L.forEach(o => {
      const ax = (px - o.x) / o.rx, ay = (py - o.y) / o.ry, bx = (tx - o.x) / o.rx, by = (ty - o.y) / o.ry, vx = bx - ax, vy = by - ay, vv = vx * vx + vy * vy; if (vv < 1e-6) return;
      const u = -(ax * vx + ay * vy) / vv; if (u <= 0 || u >= 1) return; const cx = ax + vx * u, cy = ay + vy * u; if (Math.hypot(cx, cy) >= 1 || (en && en.u <= u)) return;
      const n = Math.sqrt(vv), sx = -vy / n, sy = vx / n, R = 1.22; let yon = cx * sx + cy * sy >= 0 ? 1 : -1; const yy = k => o.y + sy * k * R * o.ry; // yakın taraftan dolaş; orası arazi dışıysa öbür taraf
      if (yy(yon) < YT || yy(yon) > YB) yon = -yon;
      if (o.x === GOL.x && ay < 0 && Math.abs(ax) < 1 && yy(yon) > o.y) { en = { u, x: o.x + (ax + bx >= 0 ? 1 : -1) * 1.12 * o.rx, y: o.y }; return; } /* arka kıyıdaysa önce en yakın uca çıkar */ en = { u, x: cl(o.x + sx * yon * R * o.rx, 24, WW - 24), y: cl(yy(yon), YT, YB) };
    });
    return en || { x: tx, y: ty };
  };
  window.__kolYol = { it: (px, py) => yasakIt(px, py, true), nokta: (px, py, tx, ty) => yolNokta(px, py, tx, ty, true), engeller: () => engeller(), golde: (px, py) => Math.hypot((px - GOL.x) / GOL.rx, (py - GOL.y) / (GOL.ry * 1.1)) < 1 };
  /* gölette tek seçenek: Metan Dalışı (gaz azaldıysa oranı da yazar) */ const golAd = () => { const g = window.gazDurum ? gazDurum() : null; return g && g.seviye !== 'normal' ? t(`Metan Dalışı • %${g.pct} → %100`, `Methane Dive • ${g.pct}% → 100%`) : t('Metan Dalışı', 'Methane Dive'); };
  const TEL = { x: 150, y: 256 }, GOL = { x: 2560, y: 290, rx: 210, ry: 80 }; let telYakin = false, golYakin = false, golSecili = 0;
  const ZVX = 990; // kapı ışığı ve Vael'in durduğu yer
  const KESIF = [{ x: 90, y: 292 }, { x: 960, y: 246 }, { x: 1610, y: 292 }, { x: 2230, y: 300 }, { x: 2960, y: 240 }];
  const KOD = ['Kızıl Vadi', 'Pembe Ova', 'Turkuaz Kıyı', 'Mor Çöl', 'Altın Kum', 'Buz Havzası'];
  const PAL = [
    { gu: [70, 40, 80], ga: [250, 170, 130], yer: [150, 70, 50], ot: [190, 120, 60], su: [90, 190, 230], dag: [110, 50, 60], kom: [230, 190, 150], agac: [200, 130, 50], cic: [255, 200, 90] },
    { gu: [120, 70, 150], ga: [255, 190, 220], yer: [190, 110, 140], ot: [150, 190, 110], su: [120, 200, 240], dag: [150, 80, 130], kom: [200, 150, 230], agac: [255, 150, 190], cic: [255, 255, 255] },
    { gu: [20, 90, 130], ga: [150, 230, 220], yer: [60, 130, 120], ot: [70, 190, 120], su: [50, 200, 220], dag: [30, 100, 110], kom: [240, 220, 160], agac: [60, 180, 110], cic: [255, 230, 120] },
    { gu: [40, 20, 90], ga: [200, 150, 240], yer: [100, 60, 140], ot: [140, 110, 210], su: [130, 150, 250], dag: [70, 40, 120], kom: [120, 220, 230], agac: [150, 110, 220], cic: [255, 160, 255] },
    { gu: [90, 70, 40], ga: [255, 215, 140], yer: [190, 150, 80], ot: [170, 170, 70], su: [110, 200, 210], dag: [150, 110, 50], kom: [250, 150, 110], agac: [150, 170, 60], cic: [255, 120, 80] },
    { gu: [30, 60, 120], ga: [200, 235, 255], yer: [150, 190, 220], ot: [120, 200, 190], su: [140, 220, 250], dag: [110, 150, 200], kom: [255, 220, 200], agac: [90, 170, 170], cic: [255, 255, 255] }
  ];
  const AV = [
    { ad: 'Komutan', suit: '#eef2ff', acc: '#3b82f6', visor: '#7dd3fc', ek: 'anten' },
    { ad: 'Kaşif', suit: '#fdba74', acc: '#c2410c', visor: '#fde68a', ek: 'sapka' },
    { ad: 'Botanikçi', suit: '#bbf7d0', acc: '#16a34a', visor: '#86efac', ek: 'yaprak' },
    { ad: 'Mühendis', suit: '#fde68a', acc: '#a16207', visor: '#93c5fd', ek: 'kask' },
    { ad: 'Pilot', suit: '#fecaca', acc: '#b91c1c', visor: '#fee2e2', ek: 'cizgi' },
    { ad: 'Robot KOZ', suit: '#cbd5e1', acc: '#475569', visor: '#22d3ee', ek: 'robot' }
  ];
  const IC = { ev: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFC93C" stroke-width="2" stroke-linejoin="round"><path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>', ad: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" style="vertical-align:-2px"><path d="M6 4l14 8-14 8z"/></svg>', coin: '<i style="display:inline-block;width:11px;height:11px;border-radius:50%;background:#FFC93C;border:1.5px solid #b8860b;vertical-align:-1px"></i>' };
  const FIYAT = 8, REKL = 8, GUNLIK_REK = 8;
  const bugun = () => new Date().toISOString().slice(0, 10);
  const rekKalan = () => { const st = S(); if (!st.rg || st.rg.d !== bugun()) st.rg = { d: bugun(), n: 0 }; return GUNLIK_REK - st.rg.n; };
  window.kolonAl = function (kat, n, mod) {
    const st = S();
    if (mod === 'altin') { const c = n * FIYAT; if (oyunDurumu.altin < c) return toastGoster(`${c - oyunDurumu.altin} altın eksik`, 'amber'); oyunDurumu.altin -= c; st.depo[kat] += n; try { hudYenile(); } catch (e) { hataKaydi(e); } v3Yaz(); try { ayarlariYaz(muzikMotoru.ayarlar); } catch (e) { hataKaydi(e); } toastGoster(`+${n} ${KAT[kat].ad} alındı`, 'emerald'); yenile(); }
    else { if (rekKalan() <= 0) return toastGoster('Bugünlük reklam hakkın bitti', 'amber'); reklamGoster('+' + REKL + ' ' + KAT[kat].ad.toUpperCase(), () => { st.depo[kat] += REKL; st.rg.n++; v3Yaz(); toastGoster(`+${REKL} ${KAT[kat].ad} kazandın`, 'emerald'); yenile(); }, 5); }
  };
  const maliyet = (t, c) => Math.round(YAPI[t].taban * (1 + .6 * c));
  const S = () => {
    if (!v3.kol3) {
      const eski = v3.kol2, kd = { depo: eski ? eski.depo : { su: 20, kristal: 0 }, cur: 0, avatar: -1, gez: {}, ogr: eski ? eski.ogr : 0 };
      kd.gez[0] = { plots: Array(NP).fill(null), kesif: [0, 0, 0, 0, 0] };
      if (eski) eski.plots.forEach((p, i) => { if (p) kd.gez[0].plots[i] = { t: p.t === 'atolye' ? 'ev' : p.t, born: 1 }; });
      v3.kol3 = kd; v3Yaz();
    }
    if (!v3.kol3.gm) { v3.kol3.gm = 1; Object.values(v3.kol3.gez || {}).forEach(g => (g.plots || []).forEach(q => { if (q && q.t === 'gol') q.t = 'sera'; })); v3Yaz(); } // Gölet yapısı kaldırıldı: eski gölet → sera
    if (v3.kol3.depo && v3.kol3.depo.metal != null) { v3.kol3.depo.su = (v3.kol3.depo.su || 0) + (v3.kol3.depo.metal || 0); delete v3.kol3.depo.metal; }
    if (v3.kol3.depo && v3.kol3.depo.bitki != null) { v3.kol3.depo.su = (v3.kol3.depo.su || 0) + (v3.kol3.depo.bitki || 0); delete v3.kol3.depo.bitki; }
    { const d0 = v3.kol3.depo || (v3.kol3.depo = {}); ['su', 'kristal'].forEach(k => { const c = Object.getOwnPropertyDescriptor(d0, k); if (c && c.get) return; Object.defineProperty(d0, k, { configurable: true, enumerable: false, get: () => 1e6, set: v => { if (v > 1e6) { try { oyunDurumu.altin += Math.round(v - 1e6); } catch (e) { } } } }); }); } // kaynak çubuğu kalktı: depo sonsuz; "+= n" ödülü altın olur
    { const g0 = v3.kol3.gez; Object.keys(g0 || {}).forEach(k => { const pl = g0[k].plots || []; if (g0[k].yer2 || window.__kademeHepsi) return; g0[k].yer2 = 1; const yeni = Array(Math.max(NP, pl.length)).fill(null); let iade = 0; const sirali = pl.filter(Boolean).sort((a, b) => (b.lv || 1) - (a.lv || 1)); sirali.forEach(p => { const sl = SLOT_T.indexOf(p.t); if (sl >= 0 && !yeni[sl]) yeni[sl] = p; else iade += 100; }); g0[k].plots = yeni; if (iade) v3.kol3.iade = (v3.kol3.iade || 0) + iade; }); }
    { const g0 = v3.kol3.gez || {}; if (!v3.kol3.yer3) { v3.kol3.yer3 = 1; Object.values(g0).forEach(g => { if (g.tabela && g.tabela.x != null) g.tabela.x = yeniX(g.tabela.x); }); (v3.kol3.taslar || []).forEach(q => { q.x = yeniX(q.x); }); } }
    return v3.kol3;
  };
  let view = 0;
  const GZ = (i) => { const s = S(); if (i == null) i = view; if (!s.gez[i]) s.gez[i] = { plots: Array(NP).fill(null), kesif: [0, 0, 0, 0, 0] }; { const pl = s.gez[i].plots; while (pl.length < NP) pl.push(null); if (s.gez[i].tamam && !s.gez[i].tamamB) s.gez[i].tamamB = 1; } return s.gez[i]; };
  const palOf = i => PAL[i % PAL.length];
  const ad = i => KOD[i % KOD.length] + (i >= KOD.length ? ' ' + ['II', 'III', 'IV', 'V'][Math.floor(i / KOD.length) - 1] : '');
  const sayi = t => Object.values(S().gez).reduce((n, g) => n + g.plots.filter(p => p && p.t === t && p.born).length, 0);
  const lvOf = p => (p && p.lv) || 1;
  const DKS = { 1: 3, 2: 10, 3: 30, 4: 90 };
  /* ---- İNŞAAT MATEMATİĞİ ----
     Yeni yapı süresi (dk) = ZORLUK.ekonomi.insaatDk[n] × gezegenKatsayısı, n = bu gezegende zaten dolu arsa sayısı → 4, 8, 15, 30, 55, 90, 150, 240 dk (Kızıl Vadi).
     Her yapı türünden gezegen başına 1 tane (Bölüm 20'den sonra 2); gerisi yükseltilir. Bölüm bitince her aktif inşaattan clamp(1 + 0.25 × toplananElement, 1, 4) dk düşer.
     Altın: ücretsiz hızlandırma yok; ceil(2.2 × dk^0.9). Reklam −15 dk. (eski notlar aşağıda)
     Yükseltme (dk): Sv1→2: 3, 2→3: 10, 3→4: 30, 4→5: 90 (× gezegenKatsayısı).  gezegenKatsayısı = 1 + 0.2 × gezegenNo  (5. gezegen = 2×).
     Ekip: aynı anda 2 inşaat (4 yapı bitince 3). Bölüm bitince her aktif inşaattan  clamp(2 + 0.5 × toplananElement, 2, 14) dk düşer.
     Hızlandırma (altın): ≤2 dk ücretsiz; aksi hâlde ceil(1.5 × dk^0.93) (10 dk→13, 30→36, 60→69, 120→131). Reklam: −15 dk (günde 8). */
  const gezKat = () => 1 + .2 * (S().cur || 0);
  const insaatDk = n => Math.max(2, Math.round(ZORLUK.ekonomi.insaatDk[Math.min(n, ZORLUK.ekonomi.insaatDk.length - 1)] * gezKat()));
  const hizlaAltin = ms => { const dk = Math.ceil(ms / 60000); return dk <= 0 ? 0 : Math.ceil(ZORLUK.ekonomi.hizK * Math.pow(dk, ZORLUK.ekonomi.hizUs)); };
  const ekipSayisi = () => 2 + (Object.values(S().gez).reduce((n, g) => n + g.plots.filter(p => p && p.born).length, 0) >= 4 ? 1 : 0);
  /* altın ücretleri doğrudan tablodan (js/00 ZORLUK.ekonomi.kur); yükseltme altın istemez; aynı türden 2. yapı %60 pahalı */
  const ucretKur = (t, c) => Math.round(ZORLUK.ekonomi.kur[t] * (1 + .6 * (c || 0)));
  const yukDk = lv => Math.round((DKS[lv] || 0) * gezKat());
  const toplamLv = gi => GZ(gi).plots.reduce((n, p) => n + (p && p.born ? lvOf(p) : 0), 0);
  /* TEK KOLONİ: her yeni Tetris gezegeni (10 bölüm) koloniye 2 arsa açar; gelişim hedefi büyür. Yeni koloni kurulmaz. */
  const bolgeSay = () => Math.min(3, Math.floor((v3.zirve || 0) / 10) + 1);
  /* Roketin (ve evin) ARKASINDAki arka sıra arsa kullanılamaz: görünmez, kurulamaz (zaten yapı varsa kalır) */
  const plotArka = i => { if (window.__kademeHepsi) return false; try { const g = GZ(S().cur), pp = POS[i]; if (!pp || pp.y > 250 || g.plots[i]) return false; const hi = g.plots.findIndex(q => q && q.t === 'ev' && q.born); return hi >= 0 && Math.abs(pp.x - (POS[hi].x + ROKETX)) < 130; } catch (e) { return false; } };
  const plotAcikMi = i => window.__kademeHepsi ? true : i < SLOT_T.length;
  const HEDEF_LV = () => Math.min(60, 24 + 9 * (bolgeSay() - 1));
  const donuk = t => !!(window.olDonuk && olDonuk(t)); // dondurucu geceden sonra yapı 2 bölüm buz tutar (js/37zy2)
  const saglam = t => Object.values(S().gez).reduce((n, g) => n + g.plots.filter(p => p && p.t === t && p.born && !p.hasar && !donuk(p.t)).reduce((m, q) => m + lvOf(q), 0), 0);
  const grupSayi = g => SIRA.filter(t => YAPI[t].grup === g).reduce((n, t) => n + saglam(t), 0);
  const hasarlar = () => { const r = []; Object.keys(S().gez).forEach(gi => S().gez[gi].plots.forEach((p, i) => { if (p && p.born && p.hasar) r.push({ gi: +gi, i, t: p.t }); })); return r; };
  const onarEl = t => { const d = elDolap(), n = ZORLUK.olay.onarim; return ZORLUK.yukselt[t].el.map(x => [x, n, Math.max(0, n - (d[x] || 0))]); }; // fırtına hasarı (hasar: 2) elementle onarılır
  const onarMal = t => Math.max(4, Math.round(YAPI[t].taban * .5));
  const bosVar = () => GZ(S().cur).plots.some((p, i) => !p && plotAcikMi(i));
  /* Yapı türü sınırı: gezegen başına her türden 1 (Bölüm ZORLUK.ekonomi.ikinciYapi sonrası 2) — arsalar diğer yapılara kalsın. Test bayrağı __kademeHepsi sınırı kaldırır. */
  const turSay = t => GZ(S().cur).plots.filter(p => p && p.t === t).length;
  const turSinir = () => 1;   // 1. gezegen: her türden 1, 2. gezegen: 2, 3. gezegen: 3
  const turDolu = t => !window.__kademeHepsi && turSay(t) >= turSinir();
  const bosHak = () => SIRA.filter(t => KA('yapi_' + t) && !turDolu(t)).length;
  const plotKilit = i => { if (slotMu() && SLOT_T[i]) return ZORLUK.kilit['yapi_' + SLOT_T[i]] || 0;  const g = GZ(S().cur).plots, lv = Object.keys(ZORLUK.kilit).filter(k => k.startsWith('yapi_') && !KA(k)).map(k => ZORLUK.kilit[k]).sort((a, b) => a - b); let r = 0; for (let k = 0; k < i; k++) if (!g[k] && !bosPlotAcik(k)) r++; return lv[r] !== undefined ? lv[r] : Math.max(ZORLUK.ekonomi.ikinciYapi, 20) + 5 * Math.max(0, r - lv.length); };
  const bosPlotAcik = i => { if (slotMu()) return !GZ(S().cur).plots[i] && i < SLOT_T.length && KA('yapi_' + SLOT_T[i]); const g = GZ(S().cur).plots; let r = 0; for (let k = 0; k < i; k++) if (!g[k] && !plotArka(k)) r++; return !g[i] && plotAcikMi(i) && r < bosHak(); };
  const yapilabilir = () => SIRA.filter(t => KA('yapi_' + t) && !turDolu(t) && bosVar() && S().depo[YAPI[t].kat] >= maliyet(t, sayi(t)) && oyunDurumu.altin >= ucretKur(t, sayi(t)));

  /* ---------- renk ---------- */
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const rgb = (c, al) => al == null ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${al})`;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const koyu = (c, t) => mix(c, [10, 8, 25], t), acik = (c, t) => mix(c, [255, 255, 255], t);
  const faz = () => window.__kolFaz != null ? window.__kolFaz : ((Date.now() / 100000) + .12) % 1;
  const gunIsik = f => cl(.5 + .85 * Math.sin(2 * Math.PI * f), 0, 1);
  const sc = y => y <= 292 ? .62 + .5 * (y - YT) / (292 - YT) : 1.12 + .42 * Math.min(1, (y - 292) / Math.max(1, YB - 292)); // ön plana doğru yavaş büyür
  const rnd = (s) => { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  /* ---------- Yapı çizimleri (birim: 1 insan boyu = 34) ---------- */
  function golge(x, rx, ry, a) { // temas gölgesi: yumuşak dış hale + sıkı koyu çekirdek
    a = a || .22; x.save(); x.translate(0, 2); x.scale(1, ry / rx);
    const g = x.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(8,4,2,${Math.min(.7, a * 2.6)})`); g.addColorStop(.5, `rgba(8,4,2,${a * 1.5})`); g.addColorStop(1, 'rgba(8,4,2,0)');
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, rx, 0, 7); x.fill(); x.restore();
  }
  function agac(x, sx, gece, ts, pal, ph) {
    x.save(); x.scale(sx, sx); const w = Math.sin(ts / 900 + ph);
    const tg = x.createLinearGradient(-6, 0, 6, 0); tg.addColorStop(0, '#4a3220'); tg.addColorStop(.5, '#7a5233'); tg.addColorStop(1, '#4a3220');
    x.fillStyle = tg; x.beginPath(); x.moveTo(-7, 0); x.quadraticCurveTo(-4, -26, -3, -52); x.lineTo(3, -52); x.quadraticCurveTo(4, -26, 7, 0); x.closePath(); x.fill();
    x.strokeStyle = '#4a3220'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -38); x.lineTo(-14 + w, -58); x.moveTo(0, -34); x.lineTo(15 + w, -54); x.stroke();
    const A = pal.agac, k = gece ? .5 : 0;
    const top = (cx, cy, r, c) => { x.fillStyle = rgb(koyu(c, k)); x.beginPath(); x.arc(cx + w * 1.5, cy, r, 0, 7); x.fill(); };
    top(-18, -62, 20, koyu(A, .3)); top(18, -62, 20, koyu(A, .3)); top(0, -80, 24, koyu(A, .2)); top(0, -58, 24, A); top(-16, -72, 17, acik(A, .12)); top(16, -70, 16, acik(A, .1)); top(2, -88, 15, acik(A, .22));
    x.fillStyle = rgb(pal.cic, gece ? .5 : .95); [[-12, -66], [10, -78], [18, -62], [-2, -90], [-20, -76], [6, -60]].forEach(([fx, fy]) => { x.beginPath(); x.arc(fx + w * 1.5, fy, 2.6, 0, 7); x.fill(); });
    x.restore();
  }
  function cizYapi(x, t, px, py, s, gece, ts, pal, bo, lv) {
    const e = bo == null ? 1 : (bo < 1 ? (1 + 2.7 * Math.pow(bo - 1, 3) + 1.7 * Math.pow(bo - 1, 2)) : 1);
    x.save(); x.translate(px, py); x.scale(s * e, s * e); x.globalAlpha = bo == null ? 1 : Math.min(1, bo * 2.5);
    const w = Math.sin(ts / 700 + px);
    if (window.K3 && K3.yapi(x, t, lv || 1, ts, px)) { x.restore(); return; } // 3B modelden üretilmiş görsel; inmediyse aşağıdaki çizim
    if (t === 'gol') {
      golge(x, 66, 20, .15);
      x.fillStyle = rgb(koyu(pal.yer, .35)); x.beginPath(); x.ellipse(0, 2, 62, 21, 0, 0, 7); x.fill();
      const g = x.createRadialGradient(-10, -4, 6, 0, 0, 56); g.addColorStop(0, rgb(gece ? koyu(pal.su, .45) : acik(pal.su, .35))); g.addColorStop(1, rgb(gece ? koyu(pal.su, .7) : koyu(pal.su, .15)));
      x.fillStyle = g; x.beginPath(); x.ellipse(0, 0, 55, 17, 0, 0, 7); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 1.1;
      for (let i = 0; i < 3; i++) { const r = ((ts / 2200 + i / 3) % 1); x.globalAlpha = (1 - r) * .7; x.beginPath(); x.ellipse(-14 + i * 14, 0, 5 + r * 26, 2 + r * 8, 0, 0, 7); x.stroke(); }
      x.globalAlpha = 1;
      for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; const rx = Math.cos(a) * 58, ry = Math.sin(a) * 19; x.fillStyle = rgb(koyu([150, 150, 160], gece ? .5 : (i % 3) * .12)); x.beginPath(); x.ellipse(rx, ry + 1, 6, 3.6, 0, 0, 7); x.fill(); }
      x.fillStyle = '#3f9a55'; [[-22, 2], [8, -3], [26, 4]].forEach(([lx, ly]) => { x.beginPath(); x.ellipse(lx, ly, 7, 3, 0, 0, 7); x.fill(); }); x.fillStyle = '#ffb3d1'; x.beginPath(); x.arc(8, -4, 2, 0, 7); x.fill();
      x.strokeStyle = '#3a8a4c'; x.lineWidth = 2; [[-50, 1.3], [-44, 1], [49, 1.2], [44, 1.5]].forEach(([rx, h]) => { x.beginPath(); x.moveTo(rx, 3); x.quadraticCurveTo(rx + w * 2, -10 * h, rx + w * 4, -26 * h); x.stroke(); x.fillStyle = '#7a4a28'; x.fillRect(rx + w * 4 - 2, -33 * h, 4, 9 * h); });
    } else if (t === 'bahce') { // rüzgâr türbini: beton taban, konik direk, dönen 3 kanat; gece uyarı ışığı
      golge(x, 40, 11, .2);
      x.fillStyle = rgb(koyu(pal.yer, .4)); x.beginPath(); x.ellipse(0, 3, 30, 8, 0, 0, 7); x.fill();
      x.fillStyle = gece ? '#4a505e' : '#8d939f'; x.fillRect(-9, -2, 18, 5);
      const dg = x.createLinearGradient(-4, 0, 4, 0); dg.addColorStop(0, gece ? '#59617a' : '#ffffff'); dg.addColorStop(1, gece ? '#303649' : '#aab0bb'); x.fillStyle = dg;
      x.beginPath(); x.moveTo(-4, -2); x.lineTo(-1.6, -92); x.lineTo(1.6, -92); x.lineTo(4, -2); x.closePath(); x.fill();
      x.fillStyle = gece ? '#454c62' : '#d4d8df'; x.beginPath(); x.roundRect(-5, -98, 14, 8, 3); x.fill();
      const ang = ts / 380 * (1 + 0.15 * w); x.save(); x.translate(0, -94);
      for (let i = 0; i < 3; i++) { x.save(); x.rotate(ang + i * 2.0944); x.fillStyle = gece ? '#9aa3b8' : '#f4f6fa'; x.strokeStyle = 'rgba(40,46,62,.45)'; x.lineWidth = .8; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(3.5, -22, 0, -50); x.quadraticCurveTo(-3, -22, 0, 0); x.fill(); x.stroke(); x.restore(); }
      x.fillStyle = '#e24a4a'; x.beginPath(); x.arc(0, 0, 3.4, 0, 7); x.fill(); x.restore();
    } else if (t === 'ev') { // basınçlı yaşam modülü: regolit siperi, kompozit gövde, hava kilidi, güneş paneli, anten
      golge(x, 74, 15, .26);
      const bg = x.createLinearGradient(0, -20, 0, 6); bg.addColorStop(0, rgb(koyu(pal.yer, gece ? .55 : .18))); bg.addColorStop(1, rgb(koyu(pal.yer, .5)));
      x.fillStyle = bg; x.beginPath(); x.moveTo(-66, 4); x.quadraticCurveTo(-54, -17, -30, -15); x.lineTo(30, -15); x.quadraticCurveTo(54, -17, 68, 4); x.closePath(); x.fill();
      x.fillStyle = gece ? 'rgba(20,10,8,.5)' : 'rgba(110,60,40,.28)'; for (let i = 0; i < 16; i++) { x.fillRect(-60 + i * 7.6 + (i % 3), -4 - (i % 4) * 3, 2.4, 1.2); }
      x.fillStyle = '#4d535d'; x.fillRect(-50, -8, 100, 5);
      const hg = x.createLinearGradient(0, -62, 0, -7); hg.addColorStop(0, gece ? '#59617a' : '#e8eaee'); hg.addColorStop(.55, gece ? '#454c62' : '#c4c8d0'); hg.addColorStop(1, gece ? '#303649' : '#9a9fa9');
      x.fillStyle = hg; x.beginPath(); x.roundRect(-46, -62, 92, 55, [10, 10, 2, 2]); x.fill();
      const cg = x.createLinearGradient(-46, 0, 46, 0); cg.addColorStop(0, 'rgba(0,0,0,.3)'); cg.addColorStop(.22, 'rgba(255,255,255,.2)'); cg.addColorStop(.6, 'rgba(0,0,0,0)'); cg.addColorStop(1, 'rgba(0,0,0,.34)'); x.fillStyle = cg; x.beginPath(); x.roundRect(-46, -62, 92, 55, [10, 10, 2, 2]); x.fill();
      x.strokeStyle = 'rgba(30,36,52,.4)'; x.lineWidth = .9; [-18, 12].forEach(vx => { x.beginPath(); x.moveTo(vx, -60); x.lineTo(vx, -16); x.stroke(); }); x.beginPath(); x.moveTo(-45, -36); x.lineTo(45, -36); x.stroke();
      x.fillStyle = 'rgba(30,36,52,.55)'; for (let ix = -42; ix <= 42; ix += 12) { x.beginPath(); x.arc(ix, -57, .9, 0, 7); x.arc(ix, -40, .9, 0, 7); x.fill(); }
      const fg = x.createLinearGradient(0, -17, 0, -7); fg.addColorStop(0, gece ? '#6e5a2a' : '#d9b351'); fg.addColorStop(.5, gece ? '#8c7434' : '#f1d27a'); fg.addColorStop(1, gece ? '#54431e' : '#a8863a'); x.fillStyle = fg; x.fillRect(-46, -17, 92, 10); x.strokeStyle = 'rgba(70,45,10,.35)'; x.lineWidth = .8; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(-44 + i * 8, -17); x.lineTo(-40 + i * 8, -7); x.stroke(); } // termal folyo
      // hava kilidi
      x.fillStyle = gece ? '#3b4256' : '#7b828f'; x.beginPath(); x.roundRect(-40, -48, 26, 41, 3); x.fill(); const dg = x.createLinearGradient(-37, 0, -17, 0); dg.addColorStop(0, gece ? '#555e75' : '#b7bcc6'); dg.addColorStop(1, gece ? '#3d4458' : '#8b919d'); x.fillStyle = dg; x.beginPath(); x.roundRect(-37, -45, 20, 36, 2); x.fill();
      x.fillStyle = gece ? 'rgba(255,214,120,.85)' : 'rgba(150,200,230,.9)'; x.beginPath(); x.arc(-27, -35, 4.6, 0, 7); x.fill(); x.strokeStyle = '#d6dae2'; x.lineWidth = 1.4; x.stroke(); x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.ellipse(-28.4, -36.5, 1.6, 1, -.6, 0, 7); x.fill();
      x.strokeStyle = '#d6dae2'; x.lineWidth = 1.5; x.beginPath(); x.arc(-27, -21, 3.4, 0, 7); x.moveTo(-30.4, -21); x.lineTo(-23.6, -21); x.moveTo(-27, -24.4); x.lineTo(-27, -17.6); x.stroke(); // vana çarkı
      x.fillStyle = '#585f6c'; x.fillRect(-42, -7, 30, 2.6); x.fillRect(-38, -9.6, 22, 2.6);
      // pencere şeridi
      const wg = x.createLinearGradient(0, -50, 0, -36); wg.addColorStop(0, gece ? '#ffd88a' : '#26364f'); wg.addColorStop(1, gece ? '#f0a95a' : '#101a2c'); x.fillStyle = '#464c5a'; x.beginPath(); x.roundRect(4, -52, 36, 17, 3); x.fill(); x.fillStyle = wg; x.beginPath(); x.roundRect(6, -50, 32, 13, 2); x.fill();
      x.fillStyle = 'rgba(255,255,255,.3)'; x.beginPath(); x.moveTo(9, -50); x.lineTo(18, -50); x.lineTo(11, -37); x.lineTo(6, -37); x.closePath(); x.fill(); x.fillStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.moveTo(22, -50); x.lineTo(27, -50); x.lineTo(20, -37); x.lineTo(15, -37); x.closePath(); x.fill();
      if (gece) { const lg = x.createRadialGradient(22, -40, 4, 22, -20, 44); lg.addColorStop(0, 'rgba(255,200,110,.35)'); lg.addColorStop(1, 'rgba(255,200,110,0)'); x.fillStyle = lg; x.beginPath(); x.ellipse(22, -4, 40, 12, 0, 0, 7); x.fill(); }
      // çatı: eğimli güneş paneli + anten + havalandırma
      x.fillStyle = gece ? '#2d3447' : '#6e7684'; x.beginPath(); x.roundRect(-50, -66, 100, 5, 2); x.fill();
      const sg2 = x.createLinearGradient(-42, 0, 42, 0); sg2.addColorStop(0, gece ? '#1f3262' : '#2f5fb0'); sg2.addColorStop(1, gece ? '#16224a' : '#1a3c7e'); x.fillStyle = sg2; x.beginPath(); x.moveTo(-40, -66); x.lineTo(-30, -78); x.lineTo(34, -78); x.lineTo(44, -66); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(210,225,255,.45)'; x.lineWidth = .7; for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(i * 15 - 1, -66); x.lineTo(i * 12 + 2, -78); x.stroke(); } x.beginPath(); x.moveTo(-35, -72); x.lineTo(39, -72); x.stroke();
      if (!gece) { const gl = ((ts / 2600) % 1) * 90 - 40; x.fillStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.moveTo(gl, -66); x.lineTo(gl + 8, -66); x.lineTo(gl + 14, -78); x.lineTo(gl + 6, -78); x.closePath(); x.fill(); }
      x.strokeStyle = '#8b919d'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(30, -78); x.lineTo(30, -96); x.stroke(); x.fillStyle = '#c9ced8'; x.beginPath(); x.ellipse(30, -96, 6, 2.4, -.3, 0, 7); x.fill(); x.fillStyle = gece ? '#ff6b6b' : '#c0392b'; x.beginPath(); x.arc(30, -98, 1.1, 0, 7); x.fill();
      x.fillStyle = '#7b828f'; x.fillRect(-14, -74, 7, 8); x.fillStyle = '#5b616d'; x.fillRect(-15, -76, 9, 2.4);
      x.fillStyle = gece ? 'rgba(220,220,235,.5)' : 'rgba(255,255,255,.55)'; for (let i = 0; i < 3; i++) { const r = ((ts / 2400 + i / 3) % 1); x.globalAlpha = (1 - r) * .5; x.beginPath(); x.arc(-10.5 + w * 3 * r, -80 - r * 26, 2.6 + r * 5, 0, 7); x.fill(); } x.globalAlpha = 1;
      x.fillStyle = '#a7adb8'; x.fillRect(-14, -24, 24, 2.4); x.fillStyle = '#6e7480'; x.fillRect(-14, -21.6, 3, 14); x.fillRect(7, -21.6, 3, 14); // yan çıkıntı rafı
    } else if (t === 'panel') {
      golge(x, 62, 12, .2);
      x.fillStyle = '#6f7a8c'; [-40, 0, 40].forEach(px2 => x.fillRect(px2 - 2, -26, 4, 28));
      [-42, 0, 42].forEach((ox, k) => {
        x.save(); x.translate(ox, -34); x.transform(1, 0, -.12 * (k - 1), 1, 0, 0);
        const g = x.createLinearGradient(-19, -17, 19, 17); g.addColorStop(0, gece ? '#243f7c' : '#5aa0ff'); g.addColorStop(1, gece ? '#15275a' : '#1f4fb4');
        x.fillStyle = g; x.fillRect(-19, -17, 38, 34); x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = .8;
        for (let i = -9; i <= 9; i += 9.5) { x.beginPath(); x.moveTo(i, -17); x.lineTo(i, 17); x.stroke(); } for (let j = -8; j <= 8; j += 8.5) { x.beginPath(); x.moveTo(-19, j); x.lineTo(19, j); x.stroke(); }
        x.strokeStyle = '#dfe6f2'; x.lineWidth = 1.4; x.strokeRect(-19, -17, 38, 34);
        if (!gece) { const gl = ((ts / 2600 + k * .3) % 1) * 70 - 25; x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(gl - 5, -17, 6, 34); }
        x.restore();
      });
      x.fillStyle = '#e8edf5'; x.fillRect(52, -18, 14, 18); x.fillStyle = gece ? '#7dffb0' : '#2fb36a'; x.fillRect(55, -14, 4, 3);
    } else if (t === 'sera') {
      golge(x, 64, 14, .2);
      x.fillStyle = '#9aa1ad'; x.fillRect(-50, -5, 100, 6);
      const gc = x.createLinearGradient(0, -70, 0, 0); gc.addColorStop(0, gece ? 'rgba(120,200,170,.45)' : 'rgba(200,245,235,.55)'); gc.addColorStop(1, gece ? 'rgba(60,150,120,.5)' : 'rgba(150,225,205,.5)');
      x.fillStyle = gc; x.beginPath(); x.moveTo(-48, -5); x.lineTo(-48, -34); x.quadraticCurveTo(-48, -68, 0, -70); x.quadraticCurveTo(48, -68, 48, -34); x.lineTo(48, -5); x.closePath(); x.fill();
      x.fillStyle = gece ? 'rgba(255,230,140,.16)' : 'rgba(0,0,0,0)'; if (gece) x.fill();
      for (let i = 0; i < 6; i++) { const px2 = -38 + i * 15; x.fillStyle = i % 2 ? '#3fb866' : '#2c9a54'; x.beginPath(); x.ellipse(px2, -10, 6, 11 + (i % 3) * 3, 0, 0, 7); x.fill(); x.fillStyle = rgb(pal.cic); x.beginPath(); x.arc(px2 + 3, -20 - (i % 3) * 3, 2.2, 0, 7); x.fill(); }
      x.strokeStyle = '#eef2f7'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-48, -5); x.lineTo(-48, -34); x.quadraticCurveTo(-48, -68, 0, -70); x.quadraticCurveTo(48, -68, 48, -34); x.lineTo(48, -5); x.stroke();
      for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(i * 15, -5); x.lineTo(i * 12, -69 + Math.abs(i) * 5); x.stroke(); } x.beginPath(); x.moveTo(-48, -34); x.lineTo(48, -34); x.stroke();
    } else if (t === 'kule') {
      golge(x, 40, 10, .22);
      x.strokeStyle = '#7b8798'; x.lineWidth = 3.4; [[-22, 0, -14, -70], [22, 0, 14, -70], [-8, 0, -6, -70], [8, 0, 6, -70]].forEach(([a, b, c, d]) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); });
      x.lineWidth = 1.6; x.beginPath(); x.moveTo(-20, -22); x.lineTo(20, -44); x.moveTo(20, -22); x.lineTo(-20, -44); x.moveTo(-16, -48); x.lineTo(16, -66); x.stroke();
      const tg = x.createLinearGradient(-24, 0, 24, 0); tg.addColorStop(0, gece ? '#4d6488' : '#9db8da'); tg.addColorStop(.5, gece ? '#6b86ad' : '#dbe9fa'); tg.addColorStop(1, gece ? '#3f5578' : '#8aa6c8');
      x.fillStyle = tg; x.beginPath(); x.roundRect(-26, -112, 52, 44, 8); x.fill(); x.fillStyle = gece ? '#42587c' : '#7f9cc2'; x.beginPath(); x.moveTo(-28, -110); x.lineTo(0, -128); x.lineTo(28, -110); x.closePath(); x.fill();
      x.fillStyle = rgb(pal.su, .9); x.fillRect(-22, -98 + 2, 44, 6); x.strokeStyle = '#eef3fa'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-26, -90); x.lineTo(26, -90); x.moveTo(-26, -78); x.lineTo(26, -78); x.stroke();
      x.strokeStyle = '#6b7788'; x.lineWidth = 3; x.beginPath(); x.moveTo(30, -70); x.quadraticCurveTo(46, -50, 44, -2); x.stroke(); x.fillStyle = rgb(pal.su); x.beginPath(); x.ellipse(44, 0, 9, 3, 0, 0, 7); x.fill();
    }
    x.restore();
  }
  /* ---------- Avatar ---------- */
  const tonHex = (h, k) => { const n = parseInt(h.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1))))); return `rgb(${c[0]},${c[1]},${c[2]})`; };
  function cizPijama(x, A, px, py, s, dir, yur, ts, calis) { // ev içi: pijama (kask/çanta yok, çizgili üst-alt, terlik)
    const ark = !!window.__avArka; if (ark) dir = 1; const b = Math.sin(yur * 9), bacak = yur ? b * 5.2 : 0, zip = yur ? Math.abs(b) * 1.1 : Math.sin(ts / 700) * .35, P = '#7f93d6', P2 = '#c9d3f5', tenn = '#e8c9a0';
    x.save(); x.translate(px, py); x.scale(s * dir, s); golge(x, 13, 3.8, .3); x.translate(0, -zip);
    const bacakP = (ox, ph) => { x.strokeStyle = P; x.lineWidth = 4.6; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(ox, -17); x.lineTo(ox + ph * .45, -9); x.lineTo(ox + ph, -2.6); x.stroke(); x.fillStyle = '#f1ede4'; x.beginPath(); x.roundRect(ox + ph - 3.4, -3.4, 8.2, 4, 2); x.fill(); };
    bacakP(-2.6, -bacak);
    x.strokeStyle = P; x.lineWidth = 3.8; x.lineCap = 'round'; x.beginPath(); x.moveTo(-4.6, -33); x.lineTo(-5.5 + bacak * .5, -24); x.stroke();
    x.fillStyle = P; x.beginPath(); x.moveTo(-6.4, -33); x.quadraticCurveTo(0, -35.4, 6.4, -33); x.lineTo(5.6, -15); x.lineTo(-5.6, -15); x.closePath(); x.fill();
    x.save(); x.clip(); x.strokeStyle = P2; x.lineWidth = 1.5; for (let yy = -31; yy < -15; yy += 3.6) { x.beginPath(); x.moveTo(-7, yy); x.lineTo(7, yy); x.stroke(); } x.restore();
    x.strokeStyle = 'rgba(0,0,0,.2)'; x.lineWidth = .8; x.beginPath(); if (!ark) { x.moveTo(0, -32); x.lineTo(0, -16); } x.stroke(); x.fillStyle = P2; if (!ark) for (let yy = -29; yy < -18; yy += 4) { x.beginPath(); x.arc(0, yy, .8, 0, 7); x.fill(); }
    bacakP(2.6, bacak);
    const sw = calis ? Math.sin(ts / 90) * 4.5 : -bacak * .6, ex = 6.5 + sw * .4, ey = -24 + (calis ? -4 + sw * .8 : 0);
    if (ark) [-1, 1].forEach(k => { const e = calis && k > 0 ? sw * .5 : 0; x.strokeStyle = P; x.lineWidth = 3.9; x.lineJoin = 'round'; x.beginPath(); x.moveTo(k * 5, -32.5); x.lineTo(k * 9.4, -27 + e * .4); x.lineTo(k * (8 + e * .3), -22.5 + e); x.stroke(); }); /* sırtı dönük: dirsekler yanda, eller önünde */ else { x.strokeStyle = P; x.lineWidth = 3.9; x.beginPath(); x.moveTo(5, -32.5); x.lineTo(ex, ey); x.stroke(); x.fillStyle = tenn; x.beginPath(); x.arc(ex + .4, ey + 1.1, 2, 0, 7); x.fill(); }
    x.fillStyle = tenn; x.fillRect(-1.8, -36, 3.6, 3);
    x.fillStyle = tenn; x.beginPath(); x.arc(0, -38.5, 5.9, 0, 7); x.fill(); x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = .8; x.stroke();
    x.fillStyle = '#3b2a1a'; x.beginPath(); if (ark) { x.arc(0, -39, 6, Math.PI * .86, Math.PI * 2.14); x.quadraticCurveTo(0, -32.6, -5.4, -36.4); x.fill(); } else { x.arc(0, -39.2, 6, Math.PI * 1.02, Math.PI * 1.98); x.fill(); x.fillRect(-6, -39.6, 3, 4); }
    if (!ark) { x.fillStyle = '#2a2018'; x.beginPath(); x.arc(2.6, -38, .85, 0, 7); x.fill(); x.strokeStyle = '#8a5a44'; x.lineWidth = .7; x.beginPath(); x.arc(2.6, -36, 1.4, .3, 2.6); x.stroke(); }
    x.fillStyle = P2; x.beginPath(); x.moveTo(-6.2, -42.5); x.quadraticCurveTo(-1, -50, 6, -43); x.lineTo(6, -41.6); x.lineTo(-6.2, -41.6); x.closePath(); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(6.2, -42, 1.6, 0, 7); x.fill(); // uyku takkesi
    x.restore();
  }
  const cizAvatarOrj = (...a) => { window.__avOrj = true; try { return cizAvatar(...a); } finally { window.__avOrj = false; } }; // karakter seçimi / komutan: kendi özgün renkleri (profil rengi uygulanmaz)
  const hexR = h => '#' + tonHex(h, 1).match(/\d+/g).map(v => (+v).toString(16).padStart(2, '0')).join('');
  function avEk(x, A, acc) { // karakterin başlık süsü
    x.strokeStyle = acc; x.fillStyle = acc; x.lineWidth = 1.2;
    if (A.ek === 'anten') { x.beginPath(); x.moveTo(-1.6, -44.2); x.lineTo(-3, -49.5); x.stroke(); x.beginPath(); x.arc(-3, -50, 1.2, 0, 7); x.fill(); }
    else if (A.ek === 'sapka') { x.beginPath(); x.ellipse(0, -43, 8, 1.7, 0, 0, 7); x.fill(); x.beginPath(); x.arc(0, -43.4, 4.6, Math.PI, 0); x.fill(); }
    else if (A.ek === 'yaprak') { x.fillStyle = '#2f8f4e'; x.beginPath(); x.ellipse(-2, -46.5, 2, 4.2, -.5, 0, 7); x.fill(); x.beginPath(); x.ellipse(1.8, -46.5, 2, 4.2, .5, 0, 7); x.fill(); }
    else if (A.ek === 'kask') { x.fillStyle = '#e0b92a'; x.beginPath(); x.arc(0, -39.6, 6.4, Math.PI * 1.04, Math.PI * 1.96); x.fill(); x.fillRect(-6.6, -41.2, 13.2, 1.6); }
    else if (A.ek === 'cizgi') { x.beginPath(); x.moveTo(-5.8, -38.4); x.lineTo(5.8, -38.4); x.stroke(); }
    else if (A.ek === 'robot') { x.beginPath(); x.moveTo(0, -44.4); x.lineTo(0, -48.6); x.stroke(); x.fillStyle = '#e8c93a'; x.beginPath(); x.arc(0, -49.2, 1.3, 0, 7); x.fill(); }
  }
  function cizAvatar(x, av, px, py, s, dir, yur, ts, calis) { // dengeli oranlı keşif kıyafetli figür: ~6,5 baş boyu, sırt çantası, bot, kemer, kask + vizör
    const PJ = !!window.__avPijama; if (PJ) { const A0 = AV[av >= 0 ? av : 0]; return cizPijama(x, A0, px, py, s, dir, yur, ts, calis); }
    const A = AV[av >= 0 ? av : 0], b = Math.sin(yur * 9), bacak = yur ? b * 5.2 : 0, zip = yur ? Math.abs(b) * 1.1 : Math.sin(ts / 700) * .35;
    const pk = !window.__avOrj && window.__KASK && window.__KASK[+v3.pfAv || 0], hx = (h, k) => '#' + tonHex(h, k).match(/\d+/g).map(v => (+v).toString(16).padStart(2, '0')).join(''), su = pk ? hx(pk, 1.12) : A.suit, kol = tonHex(su, .78), acc = pk ? hx(pk, .55) : A.acc; // profilde seçilen renk = kıyafet rengi
    if (window.K3 && K3.al('av_t')) { // 3B astronot
      x.save(); x.translate(px, py); x.scale(s, s); if (window.__avDis) K3.gunGolge(x, 40, 9); golge(x, 11, 3.2, .34); const ark = !!window.__avArka; x.scale(ark ? 1 : dir, 1); const ok = K3.kahraman(x, pk ? hx(pk, 1.62) : hexR(su), pk ? hx(pk, .92) : hexR(acc), yur, ts, calis, !!window.__avDis, ark);
      if (ok) { x.translate(ark ? 0 : .8, -1.4 - (yur ? 0 : zip)); avEk(x, A, acc); x.restore(); return; } x.restore(); }
    x.save(); x.translate(px, py); x.scale(s * dir, s); golge(x, 13, 3.8, .3); x.translate(0, -zip);
    const bacakCiz = (ox, ph, koyu2) => { const fx = ox + ph, kx = ox + ph * .45; x.strokeStyle = koyu2 ? tonHex(acc, .7) : tonHex(acc, .95); x.lineWidth = 4.3; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(ox, -17); x.lineTo(kx, -9); x.lineTo(fx, -2.4); x.stroke(); x.fillStyle = koyu2 ? '#23262f' : '#30343f'; x.beginPath(); x.roundRect(fx - 3.4, -3.6, 8.2, 4.4, 1.8); x.fill(); };
    // sırt çantası (yaşam destek)
    x.fillStyle = tonHex(acc, .75); x.beginPath(); x.roundRect(-11.5, -35, 7, 17, 2.2); x.fill(); x.fillStyle = 'rgba(255,255,255,.14)'; x.fillRect(-10.8, -34, 1.6, 15); x.fillStyle = '#3a3f4c'; x.fillRect(-9, -31, 3, 1.4); x.fillRect(-9, -27, 3, 1.4);
    bacakCiz(-2.6, -bacak, true);
    // arka kol
    x.strokeStyle = kol; x.lineWidth = 3.8; x.lineCap = 'round'; x.beginPath(); x.moveTo(-4.6, -33); x.lineTo(-5.5 + bacak * .5, -24); x.stroke();
    // gövde: dikdörtgen yerine omuzdan beline daralan kıyafet
    const tg = x.createLinearGradient(-6.5, 0, 6.5, 0); tg.addColorStop(0, tonHex(su, .78)); tg.addColorStop(.45, tonHex(su, 1.12)); tg.addColorStop(1, tonHex(su, .72));
    x.fillStyle = tg; x.beginPath(); x.moveTo(-6.4, -33); x.quadraticCurveTo(0, -35.4, 6.4, -33); x.lineTo(5.2, -15.4); x.lineTo(-5.2, -15.4); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(0,0,0,.22)'; x.lineWidth = .8; x.stroke();
    x.fillStyle = tonHex(acc, .9); x.fillRect(-5.2, -18.6, 10.4, 2.6); x.fillStyle = '#d8d3c4'; x.fillRect(-1, -18.8, 2, 3); // kemer + tokası
    x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.roundRect(1, -30, 4, 5, 1); x.fill(); x.fillStyle = 'rgba(120,230,255,.85)'; x.fillRect(1.9, -28.6, 2.2, 1.2); // göğüs paneli
    x.strokeStyle = 'rgba(0,0,0,.16)'; x.beginPath(); x.moveTo(0, -32); x.lineTo(0, -19); x.stroke();
    bacakCiz(2.6, bacak, false);
    // ön kol + eldiven
    const sw = calis ? Math.sin(ts / 90) * 4.5 : -bacak * .6, ex = 6.5 + sw * .4, ey = -24 + (calis ? -4 + sw * .8 : 0);
    x.strokeStyle = tonHex(su, .95); x.lineWidth = 3.9; x.beginPath(); x.moveTo(5, -32.5); x.lineTo(ex, ey); x.stroke(); x.fillStyle = '#2d3039'; x.beginPath(); x.arc(ex + .4, ey + 1.1, 2.1, 0, 7); x.fill();
    // boyun halkası + kask
    x.fillStyle = tonHex(acc, .85); x.beginPath(); x.ellipse(0, -34, 4.2, 1.7, 0, 0, 7); x.fill();
    const hg = x.createRadialGradient(-1.8, -41.5, 1, 0, -38, 6.6); hg.addColorStop(0, tonHex(su, 1.35)); hg.addColorStop(.65, tonHex(su, 1)); hg.addColorStop(1, tonHex(su, .68));
    x.fillStyle = hg; x.beginPath(); x.arc(0, -38.5, 5.9, 0, 7); x.fill(); x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = .8; x.stroke();
    const vg = x.createLinearGradient(0, -42, 0, -36); vg.addColorStop(0, A.visor); vg.addColorStop(1, tonHex(A.visor, .45)); x.fillStyle = vg; x.beginPath(); x.ellipse(2.1, -38.4, 3.9, 3.1, 0, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(3.1, -39.7, 1.5, .85, -.45, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.ellipse(1.2, -37.2, 2.2, .7, .2, 0, 7); x.fill();
    avEk(x, A, acc);
    x.restore();
  }
  /* Masada OTURAN kahraman, ÖNDEN (yüzü oyuncuya dönük). (px,py)=oturma noktası (kalça). b.ye: 0..1 kaşık yolu (1=ağızda). bolum: 'alt' bacaklar | 'ust' gövde+baş | 'kol' kollar+kaşık (masanın üstüne) */
  function cizOturan(x, av, px, py, s, ts, b, bolum) {
    const A = AV[av >= 0 ? av : 0], PJ = !!window.__avPijama, pk = window.__KASK && window.__KASK[+v3.pfAv || 0], hx = (h, k) => '#' + tonHex(h, k).match(/\d+/g).map(v => (+v).toString(16).padStart(2, '0')).join('');
    const su = PJ ? '#7f93d6' : pk ? hx(pk, 1.12) : A.suit, acc = PJ ? '#5a6cae' : pk ? hx(pk, .55) : A.acc, ten = '#e8c9a0', robot = A.ek === 'robot' && !PJ, el = PJ ? ten : '#2d3039', nef = Math.sin(ts / 700) * .3;
    x.save(); x.translate(px, py); x.scale(s, s); x.lineCap = 'round'; x.lineJoin = 'round';
    if (bolum === 'alt') { [-1, 1].forEach(k => { x.strokeStyle = tonHex(acc, .85); x.lineWidth = 4.6; x.beginPath(); x.moveTo(k * 2.8, 0); x.lineTo(k * 4.2, 3.4); x.lineTo(k * 3.9, 11); x.stroke(); x.fillStyle = PJ ? '#f1ede4' : '#30343f'; x.beginPath(); x.roundRect(k * 3.9 - 3, 10.4, 6, 4.4, 2); x.fill(); }); x.restore(); return; }
    x.translate(0, -nef * .5);
    if (bolum === 'ust') {
      if (!PJ) { x.fillStyle = tonHex(acc, .7); x.beginPath(); x.roundRect(-8, -18.5, 16, 15, 3); x.fill(); }
      const g = x.createLinearGradient(-7, 0, 7, 0); g.addColorStop(0, tonHex(su, .76)); g.addColorStop(.5, tonHex(su, 1.1)); g.addColorStop(1, tonHex(su, .76)); x.fillStyle = g; x.beginPath(); x.moveTo(-7.4, -16.6); x.quadraticCurveTo(0, -20, 7.4, -16.6); x.lineTo(5.8, 1); x.lineTo(-5.8, 1); x.closePath(); x.fill(); x.strokeStyle = 'rgba(0,0,0,.22)'; x.lineWidth = .7; x.stroke();
      if (PJ) { x.save(); x.clip(); x.strokeStyle = '#c9d3f5'; x.lineWidth = 1.4; for (let y = -15; y < 1; y += 3.6) { x.beginPath(); x.moveTo(-8, y); x.lineTo(8, y); x.stroke(); } x.restore(); }
      else { x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.roundRect(-3, -13.4, 6, 4.4, 1); x.fill(); x.fillStyle = 'rgba(120,230,255,.85)'; x.fillRect(-1.9, -12, 3.8, 1.2); }
      x.fillStyle = PJ ? ten : tonHex(acc, .85); x.beginPath(); x.ellipse(0, -18, PJ ? 2 : 4.6, 1.8, 0, 0, 7); x.fill();
      const HY = -23.2; // baş
      if (!PJ) { const hg = x.createRadialGradient(-2, HY - 3, 1, 0, HY, 7.4); hg.addColorStop(0, tonHex(su, 1.35)); hg.addColorStop(.65, tonHex(su, 1)); hg.addColorStop(1, tonHex(su, .66)); x.fillStyle = hg; x.beginPath(); x.arc(0, HY, 7, 0, 7); x.fill(); x.strokeStyle = 'rgba(0,0,0,.28)'; x.lineWidth = .7; x.stroke(); }
      if (robot) { x.fillStyle = '#0b2530'; x.beginPath(); x.roundRect(-5, HY - 3.6, 10, 7.4, 3); x.fill(); x.fillStyle = A.visor; [-2.1, 2.1].forEach(k => { x.beginPath(); x.arc(k, HY - .6, 1, 0, 7); x.fill(); }); x.fillRect(-1.6, HY + 1.8, 3.2, .7); }
      else { // açık vizörün içinde yüz
        x.save(); x.beginPath(); x.ellipse(0, HY + .4, PJ ? 5.9 : 5.1, PJ ? 6 : 5, 0, 0, 7); x.fillStyle = ten; x.fill(); x.clip();
        x.fillStyle = '#3b2a1a'; x.beginPath(); x.moveTo(-7, HY - 7); x.lineTo(7, HY - 7); x.lineTo(6, HY - 1.6); x.quadraticCurveTo(3, HY - 3.6, .4, HY - 3); x.quadraticCurveTo(-3, HY - 2.4, -6, HY - 1.2); x.closePath(); x.fill();
        x.fillStyle = 'rgba(214,120,96,.28)'; [-3.1, 3.1].forEach(k => { x.beginPath(); x.ellipse(k, HY + 1.7, 1.1, .7, 0, 0, 7); x.fill(); });
        const kirp = (ts % 3400) < 130; x.fillStyle = '#2a2018'; [-1.9, 1.9].forEach(k => { x.beginPath(); x.ellipse(k, HY - .1, .75, kirp ? .15 : .95, 0, 0, 7); x.fill(); if (!kirp) { x.fillStyle = '#fff'; x.beginPath(); x.arc(k + .25, HY - .4, .26, 0, 7); x.fill(); x.fillStyle = '#2a2018'; } });
        x.strokeStyle = '#3b2a1a'; x.lineWidth = .6; [-1, 1].forEach(k => { x.beginPath(); x.moveTo(k * 1.1, HY - 1.7); x.lineTo(k * 2.8, HY - 1.8); x.stroke(); });
        x.strokeStyle = 'rgba(150,95,65,.6)'; x.lineWidth = .5; x.beginPath(); x.moveTo(0, HY + .4); x.lineTo(-.4, HY + 1.4); x.lineTo(.3, HY + 1.5); x.stroke();
        if (b.ye > .82) { x.fillStyle = '#7a3b33'; x.beginPath(); x.ellipse(0, HY + 3.1, 1.2, .95, 0, 0, 7); x.fill(); } else { x.strokeStyle = '#8a4a3c'; x.lineWidth = .75; const c = Math.sin(ts / 110) * .25; x.beginPath(); x.moveTo(-1.5, HY + 2.8 + c); x.quadraticCurveTo(0, HY + 3.9 - c, 1.5, HY + 2.8 + c); x.stroke(); }
        x.restore(); if (!PJ) { x.strokeStyle = tonHex(acc, .8); x.lineWidth = 1; x.beginPath(); x.ellipse(0, HY + .4, 5.1, 5, 0, 0, 7); x.stroke(); x.fillStyle = A.visor; x.globalAlpha = .75; x.beginPath(); x.ellipse(0, HY - 5.6, 5, 1.7, 0, 0, 7); x.fill(); x.globalAlpha = 1; } }
      x.strokeStyle = acc; x.fillStyle = acc; x.lineWidth = 1.2;
      if (PJ) { x.fillStyle = '#c9d3f5'; x.beginPath(); x.moveTo(-6, HY - 3.6); x.quadraticCurveTo(-1, HY - 12, 6, HY - 4); x.lineTo(6, HY - 2.8); x.lineTo(-6, HY - 2.8); x.closePath(); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(6.3, HY - 3, 1.6, 0, 7); x.fill(); }
      else if (A.ek === 'anten' || robot) { x.beginPath(); x.moveTo(0, HY - 7); x.lineTo(0, HY - 11); x.stroke(); x.fillStyle = robot ? '#e8c93a' : acc; x.beginPath(); x.arc(0, HY - 11.6, 1.3, 0, 7); x.fill(); }
      else if (A.ek === 'sapka') { x.beginPath(); x.ellipse(0, HY - 5.4, 8.6, 1.7, 0, 0, 7); x.fill(); x.beginPath(); x.arc(0, HY - 5.6, 5, Math.PI, 0); x.fill(); }
      else if (A.ek === 'yaprak') { x.fillStyle = '#2f8f4e'; [-1, 1].forEach(k => { x.beginPath(); x.ellipse(k * 2, HY - 9, 2, 4, k * .5, 0, 7); x.fill(); }); }
      else if (A.ek === 'kask') { x.fillStyle = '#e0b92a'; x.beginPath(); x.arc(0, HY - 2.4, 7.4, Math.PI * 1.06, Math.PI * 1.94); x.fill(); x.beginPath(); x.roundRect(-8, HY - 5.2, 16, 1.8, .9); x.fill(); }
    } else { // kollar: sol el tabağın yanında, sağ el kaşıkla tabak ↔ ağız
      const kolC = (x0, y0, x1, y1, x2, y2) => { x.strokeStyle = tonHex(su, .9); x.lineWidth = 3.9; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.lineTo(x2, y2); x.stroke(); x.fillStyle = el; x.beginPath(); x.arc(x2, y2, 2.1, 0, 7); x.fill(); }, u = b.ye;
      kolC(-7, -14.6, -10, -8.4, -9.2, -6.6); const hX = 6.6 - 3 * u, hY = -8 - 9.4 * u; kolC(7, -14.6, 10.4 + u, -8.6 - 1.6 * u, hX, hY);
      const kx = 1.6 - 1.4 * u, ky = -7.6 - 12.4 * u; x.strokeStyle = '#e5e7eb'; x.lineWidth = .9; x.beginPath(); x.moveTo(hX, hY); x.lineTo(kx, ky); x.stroke(); x.fillStyle = '#e5e7eb'; x.beginPath(); x.ellipse(kx, ky, 1.5, 1, 0, 0, 7); x.fill();
      if (u > .1 && b.asagi === false) { x.fillStyle = '#f59e0b'; x.beginPath(); x.ellipse(kx, ky - .5, 1.05, .7, 0, 0, 7); x.fill(); } }
    x.restore();
  }
  /* ---------- Dekor ---------- */
  function dekorUret(i) {
    const r = rnd(1234 + i * 77), L = [], tur = ['tas', 'tas', 'ot', 'ot', 'cicek', 'tas', 'ot', 'kristal'];
    for (let k = 0, nD = 216 + Math.round((YB - 292) * 1.4); k < nD; k++) L.push({ t: tur[Math.floor(r() * 8)], x: r() * WW, y: YT + 4 + r() * (YB - YT), z: r() });
    return L.filter(d => !POS.some(p => Math.abs(p.x - d.x) < 52 && Math.abs(p.y - d.y) < 14));
  }
  const dekorCache = {};
  function cizDekor(x, d, pal, gece, ts) {
    if (window.K3 && K3.hazirMi()) { // kaya, çakıl kümesi, mineral kristal
      const n = Math.floor(d.x * 7 + d.y * 13), kr = d.t === 'kristal' && n % 3 === 0, ad = kr ? 'kristal' + (1 + n % 3) : d.t === 'tas' ? 'kaya' + (1 + n % 6) : 'kaya' + (7 + n % 3); if (d.t === 'ot' && n % 2) return;
      x.save(); x.translate(d.x, d.y); const s = sc(d.y) * (d.t === 'tas' ? .5 + d.z * d.z * .95 : kr ? .62 + d.z * .5 : .6 + d.z * .5); x.scale(s, s); K3.ciz(x, ad); if (kr && K3.gece() > .05) { x.globalCompositeOperation = 'lighter'; K3.hale(x, 0, -9, 26, [[70, 230, 160], [40, 190, 255], [170, 90, 255]][n % 3], .4 * K3.gece() * (.8 + .2 * Math.sin(ts / 700 + n))); } x.restore(); return;
    } // bazalt kayalar, kuru çalı, liken yastıkları, mineral kristaller; hepsi temas gölgeli
    x.save(); x.translate(d.x, d.y); const s = sc(d.y) * (.62 + d.z * .62); x.scale(s, s); const k = gece ? .5 : 0, r = rnd(Math.floor(d.x * 7 + d.y * 13));
    if (d.t === 'tas') { golge(x, 11 + d.z * 4, 3.2, .3); const bz = mix(pal.yer, [58, 56, 62], .7), n = 6 + Math.floor(r() * 2), pts = []; for (let i = 0; i < n; i++) { const a = Math.PI + i / (n - 1) * Math.PI, rr = 7 + r() * 4; pts.push([Math.cos(a) * rr * 1.3, -Math.abs(Math.sin(a)) * rr * .95]); }
      x.fillStyle = rgb(koyu(bz, k + .05)); x.beginPath(); x.moveTo(-10, 0); pts.forEach(q => x.lineTo(q[0], q[1])); x.lineTo(10, 0); x.closePath(); x.fill();
      x.fillStyle = rgb(acik(bz, .22 - k * .3), .55); x.beginPath(); x.moveTo(pts[1][0], pts[1][1]); pts.slice(1, 4).forEach(q => x.lineTo(q[0], q[1])); x.lineTo(0, -3); x.closePath(); x.fill();
      x.fillStyle = rgb(mix(pal.yer, [220, 160, 110], .5), .35); x.beginPath(); x.ellipse(-1, -.5, 9, 1.6, 0, 0, 7); x.fill(); } // rüzgârla taşınmış kum
    else if (d.t === 'ot') { // her tutam: farklı ölçek, eğim, yaprak sayısı, boy ve ton; altında yumuşak toprak gölgesi
      const ol = .6 + r() * .95, ang = (r() - .5) * .7, nb = 4 + Math.floor(r() * 6), w = Math.sin(ts / (600 + r() * 500) + d.x) * (.8 + r() * 1.2), ton = .85 + r() * .3;
      x.save(); x.scale(ol * (r() < .5 ? -1 : 1), ol); const sg = x.createRadialGradient(0, 1, 0, 0, 1, 11); sg.addColorStop(0, `rgba(30,12,6,${.3 - k * .1})`); sg.addColorStop(1, 'rgba(30,12,6,0)'); x.fillStyle = sg; x.save(); x.scale(1, .32); x.beginPath(); x.arc(2 + ang * 6, 3, 11, 0, 7); x.fill(); x.restore();
      x.rotate(ang); x.lineCap = 'round'; for (let i = 0; i < nb; i++) { const o = (i - nb / 2) * (1 + r() * .5), h = 6 + r() * 9, bend = (r() - .5) * 8; x.strokeStyle = rgb(koyu(mix(pal.ot, pal.yer, .4 + r() * .35), k + (1 - ton) * .4)); x.lineWidth = .7 + r() * .7; x.beginPath(); x.moveTo(o * .6, 0); x.quadraticCurveTo(o + bend * .4 + w * .5, -h * .55, o * 1.5 + bend + w, -h); x.stroke(); }
      if (r() < .3) { x.fillStyle = rgb(mix(pal.cic, [190, 170, 140], .55), gece ? .45 : .8); x.beginPath(); x.arc((r() - .5) * 6, -9 - r() * 5, .9 + r() * .6, 0, 7); x.fill(); } x.restore(); }
    else if (d.t === 'cicek') { const ol = .7 + r() * .9; x.save(); x.scale(ol * (r() < .5 ? -1 : 1), ol); x.rotate((r() - .5) * .5); const sg = x.createRadialGradient(0, 1, 0, 0, 1, 10); sg.addColorStop(0, `rgba(30,12,6,${.28 - k * .1})`); sg.addColorStop(1, 'rgba(30,12,6,0)'); x.fillStyle = sg; x.save(); x.scale(1, .32); x.beginPath(); x.arc(0, 3, 10, 0, 7); x.fill(); x.restore(); const lc = mix(pal.ot, [120, 130, 105], .4 + r() * .3), n = 2 + Math.floor(r() * 3); for (let q = 0; q < n; q++) { x.fillStyle = rgb(koyu(lc, k + r() * .15)); x.beginPath(); x.ellipse((r() - .5) * 9, -2 - r() * 3, 3 + r() * 3.2, 1.8 + r() * 1.6, (r() - .5) * .5, 0, 7); x.fill(); } if (r() < .45) { x.fillStyle = rgb(mix(pal.cic, [200, 190, 170], .5), gece ? .5 : .85); x.beginPath(); x.arc((r() - .5) * 4, -6 - r() * 2, 1 + r() * .5, 0, 7); x.fill(); } x.restore(); }
    else { golge(x, 9, 2.6, .3); const c = mix(pal.kom, [200, 215, 230], .4); [[-5, 8, -.15], [0, 14, 0], [5, 9.5, .18]].forEach(([ox, h, rot]) => { x.save(); x.translate(ox, 0); x.rotate(rot); const g = x.createLinearGradient(-2.6, 0, 2.6, 0); g.addColorStop(0, rgb(koyu(c, .3 + k), .92)); g.addColorStop(.5, rgb(acik(c, .3), .92)); g.addColorStop(1, rgb(koyu(c, .45 + k), .92)); x.fillStyle = g; x.beginPath(); x.moveTo(-2.6, 0); x.lineTo(-2.2, -h + 3); x.lineTo(0, -h); x.lineTo(2.2, -h + 3); x.lineTo(2.6, 0); x.closePath(); x.fill(); x.restore(); }); if (gece) { const gg = x.createRadialGradient(0, -7, 1, 0, -7, 15); gg.addColorStop(0, rgb(c, .28)); gg.addColorStop(1, rgb(c, 0)); x.fillStyle = gg; x.beginPath(); x.arc(0, -7, 15, 0, 7); x.fill(); } }
    x.restore();
  }
  /* ---------- Dünya durumu ---------- */
  let raf = 0, parts = [], cam = 0, av = { x: 250, y: 296, tx: 250, ty: 296, dir: 1, yur: 0, ins: 0, hedefPlot: -1 }, sonTs = 0, secAv = false;
  function kamPos() { return cl(av.x - VW / 2, 0, WW - VW); }
  function patla(px, py) { for (let k = 0; k < 24; k++) { const a = Math.random() * 6.28, v = 1 + Math.random() * 2.4; parts.push({ x: px, y: py - 12, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.8, l: 1, c: k % 2 ? '255,214,90' : '255,255,255' }); } }

  function hasarCiz(x, px, py, s, ts, sade) { // sade: uyarı simgesi olmadan (olay sineması)
    x.save(); x.translate(px, py); x.scale(s, s);
    if (sade !== 2) { x.strokeStyle = 'rgba(25,10,10,.85)'; x.lineWidth = 2.2; x.lineJoin = 'round'; x.beginPath(); x.moveTo(-9, -52); x.lineTo(-2, -42); x.lineTo(-10, -34); x.lineTo(2, -24); x.lineTo(-4, -14); x.stroke();
    x.beginPath(); x.moveTo(12, -40); x.lineTo(6, -32); x.lineTo(14, -24); x.stroke(); } // 2: çatlak çizgisi yok (ince türbin direği)
    for (let k = 0; k < 6; k++) { const ph = (ts / 1500 + k / 6) % 1, sx = Math.sin(k * 2.1 + ts / 900) * 7 + (k % 2 ? -12 : 12), sy = -34 - ph * 56, r = 5 + ph * 11; x.fillStyle = `rgba(70,66,74,${.5 * (1 - ph)})`; x.beginPath(); x.arc(sx, sy, r, 0, 7); x.fill(); }
    for (let k = 0; k < 3; k++) { const f = (Math.sin(ts / 90 + k * 3) + 1) / 2; x.fillStyle = `rgba(255,${150 + k * 30},60,${.25 + .6 * f})`; x.fillRect(-16 + k * 15, -26 - (k % 2) * 9, 3, 3); }
    if (sade) return x.restore();
    const bl = .55 + .45 * Math.sin(ts / 260); x.fillStyle = `rgba(239,68,68,${.7 + .3 * bl})`; x.beginPath(); x.arc(0, -82, 9, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '700 13px Figtree,sans-serif'; x.textAlign = 'center'; x.fillText('!', 0, -77);
    x.restore();
  }
  window.kolHasarSahne = function (cv, t, ts, gi) {
    const x = cv.getContext('2d'), W = cv.width, H = cv.height, pal = palOf(gi == null ? S().cur : gi); x.setTransform(1, 0, 0, 1, 0, 0);
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, rgb(koyu(pal.gu, .35))); g.addColorStop(.7, rgb(mix(pal.gu, pal.ga, .45))); g.addColorStop(1, rgb(pal.yer)); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = rgb(koyu(pal.yer, .25)); x.fillRect(0, H - 34, W, 34);
    for (let i = 0; i < 30; i++) { x.fillStyle = `rgba(255,255,255,${.2 + .3 * Math.abs(Math.sin(ts / 700 + i))})`; x.fillRect((i * 67) % W, (i * 29) % (H * .5), 1.4, 1.4); }
    const sh = 1.0 + .03 * Math.sin(ts / 40), ox = (Math.random() - .5) * 2 * (ts % 1 < .3 ? 1 : 0);
    cizYapi(x, t, W / 2 + ox, H - 26, sh, false, ts, pal, 1); hasarCiz(x, W / 2 + ox, H - 26, sh, ts);
  };
  window.kolonHasarVer = function (tercihKat) {
    const st = S(), adaylar = [];
    Object.keys(st.gez).forEach(gi => st.gez[gi].plots.forEach((p, i) => { if (p && p.born && !p.hasar) adaylar.push({ gi: +gi, i, t: p.t, w: (tercihKat && YAPI[p.t].kat === tercihKat ? 3 : 1) * (+gi === st.cur ? 2 : 1) }); }));
    if (!adaylar.length) return null;
    let top = adaylar.reduce((n, a) => n + a.w, 0), r = Math.random() * top, sec = adaylar[0];
    for (const a of adaylar) { r -= a.w; if (r <= 0) { sec = a; break; } }
    st.gez[sec.gi].plots[sec.i].hasar = 1; v3Yaz(); try { yenile(); } catch (e) { hataKaydi(e); }
    return { gi: sec.gi, t: sec.t, ad: YAPI[sec.t].ad, kat: YAPI[sec.t].kat, perk: YAPI[sec.t].grup };
  };
  window.kolonHasarSayisi = () => hasarlar().length;
  window.kolonKatBul = katBul;
  window.kolonOnar = function (gi, i) {
    const st = S(), p = st.gez[gi] && st.gez[gi].plots[i]; if (!p || !p.hasar) return;
    const y = YAPI[p.t], mal = onarMal(p.t) * 3;
    if (p.hasar === 2) { const L = onarEl(p.t), ek = L.filter(q => q[2]); if (ek.length) return toastGoster(elYokYazi(ek.map(q => [q[0], elDolap()[q[0]] || 0])), 'amber'); const dl = elDolap(); L.forEach(([x, n]) => { dl[x] -= n; }); } // fırtına hasarı: element
    else { if (oyunDurumu.altin < mal) return adTeklif(mal - oyunDurumu.altin); oyunDurumu.altin -= mal; }
    p.hasar = 0; v3Yaz(); try { KM.stinger(2); } catch (e) { hataKaydi(e); } if (+gi === view) patla(POS[i].x, POS[i].y);
    toastGoster(`${y.ad} onarıldı: bonus geri geldi`, 'emerald'); yenile(); try { menuYenile(); } catch (e) { hataKaydi(e); }
  };
  function onarHtml() {
    const h = hasarlar(); if (!h.length) return '';
    return h.map(q => { const y = YAPI[q.t], kt = KAT[y.kat], mal = onarMal(q.t), var_ = oyunDurumu.altin, fir = GZ(q.gi).plots[q.i].hasar === 2, el = onarEl(q.t), yeter = fir ? el.every(e => !e[2]) : var_ >= mal * 3, nok = 0;
      return `<div class="card kol-yapi" style="border-color:#EF4444!important"><div style="flex:1;min-width:0"><div class="rowx" style="justify-content:space-between;gap:6px"><b>${y.ad} hasarlı</b><span class="sub">${ad(q.gi)}</span></div><div class="sub" style="color:#FCA5A5">Bonusu durdu. Onarınca geri gelir.</div></div><button class="${yeter ? 'btn-pri' : 'btn-sec'}" style="flex:none;width:88px;min-width:88px;max-width:88px;height:auto;min-height:46px;padding:4px 6px;${yeter ? '' : 'opacity:.7'}" onclick="kolonOnar(${q.gi},${q.i})"><span style="display:block;line-height:1.1">Onar</span><span style="display:block;font-size:11px;opacity:.85">${fir ? el.map(e => elAd(e[0])).join(' + ') : mal * 3 + ' altın'}</span></button>${nok ? `<div class="kol-al"><div class="sub" style="width:100%;color:var(--sun)">${nok} ${kt.ad} eksik</div><button class="btn-sec" onclick="kolonAl('${y.kat}',${nok},'altin')">${IC.coin} ${nok * FIYAT} altınla al</button><button class="btn-ion" onclick="kolonAl('${y.kat}',${nok},'reklam')">${IC.ad} Reklam izle +${REKL}</button></div>` : ''}</div>`; }).join('');
  }

  /* ---------- Görsel katmanlar: zemin dokusu, çok katmanlı gökyüzü ---------- */
  let zdTint = '';
  function zeminDokuSil() { try { Varlik.sil('zemin'); } catch (e) { hataKaydi(e, 'zemin-sil'); } }
  function zeminDoku(x, cam2, isik, pal) { // kızıl kum + bazalt + rüzgâr izleri; perspektifte şeritlerle küçülür; asset varsa onu kullanır
    const im = Varlik.al('ground_regolith'), tile = im || Varlik.zeminTile(pal.yer.join(',')), tw0 = tile.width, th0 = tile.height;
    x.save(); x.beginPath(); x.moveTo(0, 194); x.quadraticCurveTo(195, 184, VW, 196); x.lineTo(VW, VB); x.lineTo(0, VB); x.closePath(); x.clip();
    x.globalCompositeOperation = 'soft-light'; x.globalAlpha = .95 * (.45 + .55 * isik);
    for (let y = 192; y < VB;) { const s0 = sc(Math.max(y, YT)) * .8, th = th0 * s0 * .5, tw = tw0 * s0, off = -(((cam2 % tw) + tw) % tw); for (let xx = off; xx < VW; xx += tw) x.drawImage(tile, xx, y, tw + .5, th + .5); y += th; }
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    // ufuk tozu + zemine doğru kararan derinlik
    const hz = x.createLinearGradient(0, 188, 0, 232); hz.addColorStop(0, rgb(mix(pal.ga, [255, 200, 160], .3), .38 * (.4 + .6 * isik))); hz.addColorStop(1, rgb(pal.ga, 0)); x.fillStyle = hz; x.fillRect(0, 188, VW, 44);
    const dp = x.createLinearGradient(0, 292, 0, VB); dp.addColorStop(0, 'rgba(0,0,0,0)'); dp.addColorStop(1, `rgba(10,4,2,${.35 + .15 * (1 - isik)})`); x.fillStyle = dp; x.fillRect(0, 292, VW, VB - 292);
    x.restore();
  }
  function gokKatmanlari(x, ts, isik, pal, ga) {
    const gece = 1 - isik;
    // uzak gökada bulutu + toz bantları (yavaş paralaks)
    for (let i = 0; i < 3; i++) { const bx = ((i * 260 - cam * .02) % 700 + 700) % 700 - 140, by = -OY * (.25 + .22 * i) + 40 * i, c = [pal.kom, pal.agac, pal.su][i], al = (.04 + .12 * gece) * (i === 1 ? .8 : 1); const g = x.createRadialGradient(bx, by, 4, bx, by, 150 + 30 * i); g.addColorStop(0, rgb(c, al)); g.addColorStop(1, rgb(c, 0)); x.fillStyle = g; x.save(); x.translate(bx, by); x.scale(2.1, .55); x.translate(-bx, -by); x.beginPath(); x.arc(bx, by, 150 + 30 * i, 0, 7); x.fill(); x.restore(); }
    // büyük halkalı gaz devi (yalnız ekran uzunsa, üst gökyüzünde)
    if (OY > 40) { const gx = 300 - cam * .03, gy = -OY * .48 + 56, r = 46; x.save(); x.globalAlpha = .45 + .45 * gece;
      x.strokeStyle = 'rgba(225,205,175,.35)'; x.lineWidth = 5; x.beginPath(); x.ellipse(gx, gy, r * 1.75, r * .32, -.38, Math.PI, 7); x.stroke();
      const pg = x.createRadialGradient(gx - r * .4, gy - r * .45, 3, gx, gy, r); pg.addColorStop(0, rgb(acik(pal.kom, .3))); pg.addColorStop(.7, rgb(koyu(pal.kom, .35))); pg.addColorStop(1, rgb(koyu(pal.kom, .75))); x.fillStyle = pg; x.beginPath(); x.arc(gx, gy, r, 0, 7); x.fill();
      x.save(); x.beginPath(); x.arc(gx, gy, r, 0, 7); x.clip(); for (let k = -3; k <= 3; k++) { x.fillStyle = `rgba(${k % 2 ? '255,230,200' : '60,30,20'},.1)`; x.fillRect(gx - r, gy + k * 11 - 2, r * 2, 5); } x.restore();
      x.strokeStyle = 'rgba(235,215,185,.55)'; x.lineWidth = 4; x.beginPath(); x.ellipse(gx, gy, r * 1.75, r * .32, -.38, 0, Math.PI); x.stroke(); x.restore(); }
    // yüksek ince toz/bulut çizgileri
    x.fillStyle = `rgba(255,235,220,${.05 + .06 * isik})`; for (let i = 0; i < 4; i++) { const cx0 = ((i * 211 - cam * .05 + ts / 1400 * (3 + i)) % 560 + 560) % 560 - 80, cy0 = -OY * .1 + 20 + i * 38; x.beginPath(); x.ellipse(cx0, cy0, 120, 3.2, -.06, 0, 7); x.fill(); }
    // ufuk atmosferik gradyanı (gökyüzü ile dağların arası)
    const hg = x.createLinearGradient(0, 110, 0, 198); hg.addColorStop(0, rgb(ga, 0)); hg.addColorStop(1, rgb(mix(ga, [255, 190, 140], .35), .55 * (.35 + .65 * isik))); x.fillStyle = hg; x.fillRect(0, 110, VW, 90);
  }
  function sigdir() { // tam ekran: tuval ekranın tamamını kaplar; sanal yükseklik ekran oranından türetilir
    const cv = G('kolCv'); if (!cv) return; const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return;
    const vhd = Math.round(Math.max(300, Math.min(1100, VW * r.height / r.width))); if (vhd === VHD && cv.height) return;
    VHD = vhd; OY = Math.round(Math.max(0, (VHD - 300) * .46)); VB = VHD - OY; YB = Math.max(292, Math.round(VB - 100));
    GOL.ry = Math.max(30, Math.min(80, (YB - 216.5) / 2.288)); GOL.y = 198.5 + GOL.ry * 1.144; // gölet kısa ekranda küçülür: önünde her zaman 18 birimlik yürüme şeridi kalır (yoksa kahraman kıyıda sıkışır)
    cv.width = 780; cv.height = Math.round(780 * VHD / VW); Object.keys(dekorCache).forEach(k => delete dekorCache[k]); zeminDokuSil();
  }
  function cizSahne(ts) {
    const cv = G('kolCv'); if (!cv) return; sigdir(); const x = cv.getContext('2d'), dt = Math.min(.05, (ts - (sonTs || ts)) / 1000); sonTs = ts;
    const d = cv.width / VW; x.setTransform(d, 0, 0, d, 0, d * OY);
    const gi = view, pal = palOf(gi), st = S(), gez = GZ(gi), son = gi === st.cur;
    /* hareket */
    if (son) {
      { const q = yasakIt(av.tx, av.ty); if (q.y < YT) q.y = Math.min(YB, 2 * GOL.y - q.y); /* göletin arkasında yol yok: ön kıyıya gelir */ av.tx = q.x; av.ty = q.y; telYerles(); }
      const dx = av.tx - av.x, dy = av.ty - av.y, dist = Math.hypot(dx, dy), ox = av.x, oy = av.y, oyur = av.yur;
      if (av.ins > 0) { av.ins -= dt; av.yur = 0; if (av.ins <= 0 && av.hedefPlot >= 0) { const p = gez.plots[av.hedefPlot]; if (p && !p.born && !p.bitis) { insaatBaslat(p, av.hedefPlot); patla(POS[av.hedefPlot].x, POS[av.hedefPlot].y); try { KM.stinger(1); } catch (e) { hataKaydi(e); } } av.hedefPlot = -1; } }
      else if (cubuk && !avGizli) { const yh = yuruHiz(), v = (26 + 170 * cubuk.m) * yh; av.x = cl(av.x + cubuk.nx * v * dt, 24, WW - 24); av.y = cl(av.y + cubuk.ny * v * dt, YT, YB); if (Math.abs(cubuk.nx) > .12) av.dir = cubuk.nx > 0 ? 1 : -1; av.yur += dt * (.55 + 1.35 * cubuk.m) * yh; }   // parmakla sürüş: 360°, hız parmağın uzaklığına göre
      else if (dist > 2.5) { const h = Math.min(210, 64 + dist * .3) * yuruHiz(), v = h * dt, ara = yolNokta(av.x, av.y, av.tx, av.ty), ex = ara.x - av.x, ey = ara.y - av.y, k = Math.min(1, v / (Math.hypot(ex, ey) || 1)); av.x += ex * k; av.y += ey * k; if (Math.abs(ex) > 1) av.dir = ex > 0 ? 1 : -1; av.yur += dt * Math.min(2, h / 62); }
      else { av.yur = 0; if (av.hedefPlot >= 0 && av.ins <= 0 && gez.plots[av.hedefPlot] && !gez.plots[av.hedefPlot].born && !gez.plots[av.hedefPlot].bitis) av.ins = 1.1; }
      { const q = yasakIt(av.x, av.y); av.x = q.x; av.y = q.y; if (cubuk) { av.tx = av.x; av.ty = av.y; } }
      /* önü kapalıysa yerinde saymaz: adım durur; dokunulan yere 1 sn boyunca hiç yaklaşamıyorsa yürüyüş biter */
      if (av.yur > oyur && dt > 0) { if (Math.hypot(av.x - ox, av.y - oy) < 9 * dt * yuruHiz()) av.yur = 0; }
      if (!cubuk && av.ins <= 0 && dist > 2.5) { if (!av.tk || Math.hypot(av.x - av.tk.x, av.y - av.tk.y) > 6 || av.tk.tx !== av.tx || av.tk.ty !== av.ty) av.tk = { x: av.x, y: av.y, tx: av.tx, ty: av.ty, s: 0 }; else if ((av.tk.s += dt) > 1) { av.tk = null; av.tx = av.x; av.ty = av.y; av.yur = 0; } } else av.tk = null;
      gez.kesif.forEach((k, i) => { if (!k && Math.hypot(av.x - KESIF[i].x, (av.y - KESIF[i].y) * 1.6) < 22) kesfet(i); });
    }
    if (eylem) { const el = G('kolEylem'); if (Date.now() > eylem.bit) window.kolEylemKapat(); else if (el) { el.style.left = Math.max(22, Math.min(78, (eylem.wx - cam) / VW * 100)) + '%'; el.style.top = Math.max(8, (eylem.wy + OY) / VHD * 100) + '%'; } }
    telYakin = KA('teleskop') && son && !avGizli && Math.hypot(av.x - TEL.x, (av.y - TEL.y) * 1.6) < 50;
    golYakin = !!window.suAltiAc && son && !avGizli && (((av.x - GOL.x) / (GOL.rx * 1.3 + 30)) ** 2 + ((av.y - GOL.y) / (GOL.ry + 26)) ** 2) < 1;
    if (golSecili && (!son || Date.now() > golSecili)) golSecili = 0; const golGoster = golYakin || !!golSecili;
    { const b = G('kolGolBtn'); if (b) { const g = golGoster && !eylem && (!G('kolModal') || G('kolModal').style.display === 'none') ? '1' : '0'; if (b.dataset.g !== g) { b.dataset.g = g; b.style.display = g === '1' ? 'flex' : 'none'; } if (g === '1') { const et = golAd(); if (b.dataset.e !== et) { b.dataset.e = et; (b.firstElementChild || b).textContent = et; } b.style.left = Math.max(18, Math.min(82, (GOL.x - cam) / VW * 100)) + '%'; b.style.top = Math.max(2, (GOL.y - 70 + OY) / VHD * 100) + '%'; } } }
    { const b = G('kolTelBtn'); if (b) { const g = telYakin && (!G('kolModal') || G('kolModal').style.display === 'none') ? '1' : '0'; if (b.dataset.g !== g) { b.dataset.g = g; b.style.display = g === '1' ? 'flex' : 'none'; } if (g === '1') { b.style.left = Math.max(18, Math.min(82, (TEL.x - cam) / VW * 100)) + '%'; b.style.top = Math.max(2, (TEL.y - 118 * sc(TEL.y) + OY) / VHD * 100) + '%'; } } }
    const uzK = window.uzKam ? uzKam() : null; if (uzK != null) cam = cl(uzK, 0, WW - VW); else cam += ((son ? kamPos() : 0) - cam) * Math.min(1, dt * 6);
    const f = window.olFaz ? olFaz(faz()) : faz(), isik = gunIsik(f), gece = isik < .35;
    /* gök */
    const gu = mix([5, 6, 24], pal.gu, isik), ga0 = mix(mix([18, 14, 70], pal.gu, .3), pal.ga, isik), batim = cl(1 - Math.abs(isik - .45) / .3) * (isik > .05 ? 1 : 0), ga = mix(ga0, [255, 140, 80], batim * .5);
    const sg = x.createLinearGradient(0, -OY, 0, 210); sg.addColorStop(0, rgb(mix(gu, [2, 3, 12], .35 * (1 - isik)))); sg.addColorStop(.55, rgb(mix(gu, ga, .45))); sg.addColorStop(1, rgb(ga)); x.fillStyle = sg; x.fillRect(0, -OY, VW, VB + OY); const G3 = !!window.K3 && K3.hazirMi(); if (window.K3) K3.gun(isik, batim); if (!G3) gokKatmanlari(x, ts, isik, pal, ga);
    const yo = cl(1 - isik * 1.7); if (yo > 0) for (let i = 0, nS = 70 + Math.round(OY / 3); i < nS; i++) { const sx = (i * 97.3 - cam * .05 + 780) % VW, sy = ((i * 53.7) % (150 + OY)) - OY, tw = .5 + .5 * Math.sin(ts / 600 + i); x.fillStyle = `rgba(255,255,255,${yo * (.35 + .5 * tw)})`; x.fillRect(sx, sy, i % 7 ? 1.2 : 2, i % 7 ? 1.2 : 2); }
    /* uzay: nebula, süt yolu, gezegenler, kayan yıldız, istasyon, aurora */
    { const gece2 = 1 - isik;
      if (!G3) for (let i = 0; i < 4; i++) { const nx = ((i * 300 - cam * .05) % 1100 + 1100) % 1100 - 200, ny = 50 + i * 30, nr = 110 + i * 14, c = [pal.kom, pal.agac, pal.su, pal.cic][i], al = .05 + .22 * gece2; const ng = x.createRadialGradient(nx, ny, 4, nx, ny, nr); ng.addColorStop(0, rgb(c, al)); ng.addColorStop(1, rgb(c, 0)); x.fillStyle = ng; x.beginPath(); x.arc(nx, ny, nr, 0, 7); x.fill(); }
      if (gece2 > .2) { x.save(); x.translate(195 - cam * .03, 70); x.rotate(-.35); for (let i = 0; i < 160; i++) { const rr = rnd(i * 31 + 7); const ax = (rr() - .5) * 560, ay = (rr() - .5) * 46 * (rr() + .2); x.fillStyle = `rgba(255,${230 + Math.round(rr() * 25)},255,${gece2 * (.08 + rr() * .3)})`; x.fillRect(ax, ay, 1.3, 1.3); } x.restore(); }
      if (G3) { K3.gokCisim(x, 'uydu', 268 - cam * .07, 84, 8.5, .5 + .5 * gece2); K3.gokCisim(x, 'uydu', 505 - cam * .09, 40 - OY * .3, 4.5, .4 + .5 * gece2); K3.gokCisim(x, 'gezegen', 128 - cam * .04, 30 - OY * .12, 39, .42 + .5 * gece2); } else [[250, 84, 14, 0, .08], [430, 52, 24, 1, .07], [520, 122, 9, 2, .1]].forEach(([px2, py2, r2, k2, par]) => { const ex = px2 - cam * par - 20, c1 = [pal.agac, pal.ga, pal.su][k2]; x.save(); x.globalAlpha = .55 + .4 * gece2; const g2 = x.createRadialGradient(ex - r2 * .3, py2 - r2 * .3, 1, ex, py2, r2); g2.addColorStop(0, rgb(acik(c1, .4))); g2.addColorStop(1, rgb(koyu(c1, .55))); x.fillStyle = g2; x.beginPath(); x.arc(ex, py2, r2, 0, 7); x.fill(); if (k2 === 1) { x.strokeStyle = 'rgba(255,240,220,.45)'; x.lineWidth = 2; x.beginPath(); x.ellipse(ex, py2, r2 * 1.9, r2 * .35, -.25, 0, 7); x.stroke(); } x.restore(); });
      const sp = (ts / 1000) % 9; if (gece2 > .3 && sp < .9) { const sx0 = 40 + ((Math.floor(ts / 9000) * 137) % 260), p0 = sp / .9; x.strokeStyle = `rgba(255,255,255,${(1 - p0) * .9})`; x.lineWidth = 1.4; x.beginPath(); x.moveTo(sx0 + p0 * 120, 20 + p0 * 50); x.lineTo(sx0 + p0 * 120 - 26, 20 + p0 * 50 - 11); x.stroke(); }
      const stx = (ts / 55) % 520 - 60; x.fillStyle = `rgba(230,240,255,${.5 + .4 * gece2})`; x.fillRect(stx, 70, 5, 1.6); x.fillRect(stx + 1.6, 67.5, 1.8, 6.4);
      gokSahne(x, ts, gece2);
      { const up = ((ts / 1000) + 23) % 75; if (gece2 > .3 && up < 8) { const p0 = up / 8, ux = -30 + p0 * 450 - cam * .02, uy = 44 + Math.sin(p0 * 9) * 7 + p0 * 18; x.save(); x.globalAlpha = Math.min(1, gece2 * 1.4); const lg = x.createRadialGradient(ux, uy, 1, ux, uy, 22); lg.addColorStop(0, 'rgba(94,234,212,.35)'); lg.addColorStop(1, 'rgba(94,234,212,0)'); x.fillStyle = lg; x.beginPath(); x.arc(ux, uy, 22, 0, 7); x.fill(); x.fillStyle = '#8ea0b8'; x.beginPath(); x.ellipse(ux, uy, 10, 3, 0, 0, 7); x.fill(); x.fillStyle = '#cfe3f5'; x.beginPath(); x.ellipse(ux, uy - 2.2, 4.5, 3, 0, 0, 7); x.fill(); for (let q = 0; q < 3; q++) { x.fillStyle = (Math.floor(ts / 200) + q) % 3 === 0 ? '#5eead4' : '#134e4a'; x.fillRect(ux - 6 + q * 6, uy + .5, 2, 1.4); } x.restore(); } }
      if (gece2 > .35 && [1, 3, 5].includes(gi % 6)) { for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(0, 90 + k * 8); for (let i = 0; i <= VW; i += 10) x.lineTo(i, 80 + k * 9 + 12 * Math.sin((i + cam * .1) / 34 + ts / 1600 + k)); x.lineTo(VW, 40 + k * 9); x.lineTo(0, 40 + k * 9); x.closePath(); x.fillStyle = k % 2 ? `rgba(160,120,255,${.1 * gece2})` : `rgba(90,255,190,${.12 * gece2})`; x.fill(); } }
    }
    if (!G3) { const kx = 80 - cam * .06; x.save(); x.globalAlpha = .6 + .35 * (1 - isik); const pg = x.createRadialGradient(kx - 8, 52, 4, kx, 60, 34); pg.addColorStop(0, rgb(acik(pal.kom, .35))); pg.addColorStop(1, rgb(koyu(pal.kom, .55))); x.fillStyle = pg; x.beginPath(); x.arc(kx, 60, 30, 0, 7); x.fill();
    x.strokeStyle = 'rgba(240,230,210,.45)'; x.lineWidth = 3; x.beginPath(); x.ellipse(kx, 60, 52, 9, -.3, 0, 7); x.stroke(); x.restore(); }
    const ang = 2 * Math.PI * f, gx = 195 - 170 * Math.cos(ang), gy = 170 - 150 * Math.sin(ang), mx = 195 + 170 * Math.cos(ang), my = 170 + 150 * Math.sin(ang);
    if (G3 && Math.sin(ang) > -.12) { const w = cl((Math.sin(ang) + .12) / .3), c = mix([255, 176, 110], [255, 244, 222], cl(Math.sin(ang) * 1.6)); x.save(); x.globalCompositeOperation = 'lighter'; K3.hale(x, gx, gy, 190, c, .5 * w); K3.hale(x, gx, gy, 60, c, .75 * w); x.globalCompositeOperation = 'source-over'; const r = x.createRadialGradient(gx, gy, 0, gx, gy, 12); r.addColorStop(0, '#fffdf6'); r.addColorStop(.72, `rgba(255,248,226,${w})`); r.addColorStop(1, 'rgba(255,230,180,0)'); x.fillStyle = r; x.beginPath(); x.arc(gx, gy, 12, 0, 7); x.fill(); x.restore(); }
    else if (!G3 && Math.sin(ang) > -.12) { const r = x.createRadialGradient(gx, gy, 4, gx, gy, 46); r.addColorStop(0, 'rgba(255,240,190,.95)'); r.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = r; x.beginPath(); x.arc(gx, gy, 46, 0, 7); x.fill(); x.fillStyle = '#fff3c4'; x.beginPath(); x.arc(gx, gy, 13, 0, 7); x.fill(); }
    if (!G3 && Math.sin(ang) < .1) { x.fillStyle = '#e9ecff'; x.beginPath(); x.arc(mx, my, 9, 0, 7); x.fill(); x.fillStyle = rgb(gu); x.beginPath(); x.arc(mx + 4, my - 2, 8, 0, 7); x.fill(); }
    if (G3) K3.bulutlar(x, ts, cam, -OY * .62, VW, ga); else { x.fillStyle = `rgba(255,255,255,${.18 + .3 * isik})`; for (let i = 0; i < 5; i++) { const bx = ((i * 190 - cam * .15 + ts / 900 * (6 + i)) % 520 + 520) % 520 - 60, by = 40 + (i * 37) % 70; x.beginPath(); x.ellipse(bx, by, 34, 8, 0, 0, 7); x.ellipse(bx + 18, by - 5, 20, 8, 0, 0, 7); x.fill(); } }
    const dag = (yb, amp, col, sd, par) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, VB); for (let i = 0; i <= VW; i += 8) { const wx = i + cam * par; x.lineTo(i, yb - amp * (.55 + .45 * Math.sin(wx / 52 + sd) * Math.cos(wx / 23 + sd * 2))); } x.lineTo(VW, VB); x.closePath(); x.fill(); };
    if (G3) { const hz = mix(ga, [246, 178, 138], .25 * isik); const hg = x.createLinearGradient(0, 60, 0, 190); hg.addColorStop(0, rgb(hz, 0)); hg.addColorStop(1, rgb(hz, .6)); x.fillStyle = hg; x.fillRect(0, 60, VW, 135); K3.daglar(x, cam, hz); K3.zemin(x, cam, VB, VW, hz); K3.ruzgar(x, ts, cam, VB, VW, ga); } else {
    dag(176, 52, rgb(mix(koyu(pal.dag, .45), ga, .3 * isik + .05)), 1, .2); dag(190, 30, rgb(koyu(pal.dag, .6 - .25 * isik)), 4, .4);
    x.fillStyle = rgb(koyu(pal.agac, .65 - .2 * isik)); for (let i = 0; i < 30; i++) { const wx = ((i * 61 - cam * .4) % 540 + 540) % 540 - 70; if (wx > -20 && wx < VW + 20) { x.beginPath(); x.ellipse(wx, 186 - (i % 3) * 2, 6 + i % 4, 9 + i % 3, 0, 0, 7); x.fill(); } }
    /* zemin */
    const yer = pal.yer, gg = x.createLinearGradient(0, 188, 0, VB); gg.addColorStop(0, rgb(mix(yer, pal.ga, .2 * isik + .05).map((v, i) => Math.round(v * (.35 + .65 * isik))))); gg.addColorStop(1, rgb(koyu(yer, .5 - isik * .3)));
    x.fillStyle = gg; x.beginPath(); x.moveTo(0, 194); x.quadraticCurveTo(195, 184, VW, 196); x.lineTo(VW, VB); x.lineTo(0, VB); x.closePath(); x.fill();
    zeminDoku(x, cam, isik, pal); }
    /* dünya katmanı */
    x.save(); x.translate(-cam, 0);
    if (son && window.olZemin) { try { olZemin(x, ts, cam, isik); } catch (er) { hataKaydi(er, 'olay-zemin'); } }
    const nesneler = [], rozetler = [];
    (dekorCache[gi] = dekorCache[gi] || dekorUret(gi)).forEach(dk => dk.x < cam - 70 || dk.x > cam + VW + 70 || (son && window.olBos && olBos(dk)) || (((dk.x - GOL.x) / (GOL.rx * 1.3)) ** 2 + ((dk.y - GOL.y) / (GOL.ry * 1.35)) ** 2 < 1) || /* gölün içinde ve kıyısında taş durmaz */ nesneler.push({ y: dk.y, c: () => cizDekor(x, dk, pal, gece, ts) }));
    POS.forEach((p, i) => {
      const pl = gez.plots[i];
      nesneler.push({ y: p.y, c: () => {
        if (!pl && plotArka(i)) return;
        if (!pl && slotMu() && i >= SLOT_T.length) return;
        if (!pl && !bosPlotAcik(i)) { const s = sc(p.y); x.save(); x.translate(p.x, p.y); x.scale(s, s); x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 1.2; x.setLineDash([4, 7]); x.beginPath(); x.ellipse(0, 0, 50, 13, 0, 0, 7); x.stroke(); x.setLineDash([]); if (slotMu() && SLOT_T[i]) { x.globalAlpha = .55; x.fillStyle = 'rgba(10,8,30,.5)'; x.beginPath(); x.arc(0, -4, 15, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 2; x.beginPath(); x.arc(0, -4, 15, 0, 7); x.stroke(); x.beginPath(); x.moveTo(-7, -4); x.lineTo(7, -4); x.moveTo(0, -11); x.lineTo(0, 3); x.stroke(); x.globalAlpha = 1; } const sn0 = siradakiYapi(), hx0 = tbEvX(); if ((sn0 || !plotAcikMi(i)) && i === gez.plots.findIndex((q, j) => !q && !bosPlotAcik(j)) && !(hx0 != null && Math.abs(p.x - (hx0 + ROKETX)) < 130)) { const s0 = s; rozetler.push(() => { x.save(); x.translate(p.x, p.y - 34 * s0); x.scale(1.1, 1.1); const bw = 92, bh = 24, bx = -bw / 2, by = -9; x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 6; x.shadowOffsetY = 2; const cg = x.createLinearGradient(0, by, 0, by + bh); cg.addColorStop(0, 'rgba(34,38,70,.96)'); cg.addColorStop(1, 'rgba(18,20,44,.96)'); x.fillStyle = cg; x.beginPath(); x.roundRect(bx, by, bw, bh, bh / 2); x.fill(); x.restore(); x.strokeStyle = 'rgba(255,255,255,.38)'; x.lineWidth = .9; x.beginPath(); x.roundRect(bx + .5, by + .5, bw - 1, bh - 1, bh / 2); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.moveTo(bx + 8, by + 1.2); x.lineTo(bx + bw - 8, by + 1.2); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.85)'; x.fillStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 1.2; x.beginPath(); x.arc(bx + 12, by + 9.4, 2.4, Math.PI, 0); x.stroke(); x.beginPath(); x.roundRect(bx + 8.6, by + 9.6, 6.8, 5.2, 1.2); x.fill(); x.fillStyle = 'rgba(255,255,255,.92)'; x.font = '700 13px Figtree, sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(plotAcikMi(i) ? 'Bölüm ' + plotKilit(i) : 'Bölüm ' + (Math.floor((i - NP0) / 2) + 1) * 10, bx + 21, by + bh / 2 + .5); x.textBaseline = 'alphabetic';  x.restore(); }); } x.restore(); }
        else if (!pl) { const oneri = son && i === gez.plots.findIndex((q, j) => !q && plotAcikMi(j)) && (yapilabilir().length > 0 || !st.ogr), pul = .5 + .5 * Math.sin(ts / 420), s = sc(p.y);
          x.save(); x.translate(p.x, p.y); x.scale(s, s); x.fillStyle = 'rgba(0,0,0,.14)'; x.beginPath(); x.ellipse(0, 0, 56, 15, 0, 0, 7); x.fill();
          x.strokeStyle = oneri ? `rgba(255,214,90,${.5 + .5 * pul})` : 'rgba(255,255,255,.24)'; x.lineWidth = oneri ? 2.6 : 1.4; x.setLineDash([7, 6]); x.lineDashOffset = -ts / 90; x.beginPath(); x.ellipse(0, 0, 56, 15, 0, 0, 7); x.stroke(); x.setLineDash([]);
          { const rr = 12 + (oneri ? 1.8 * pul : 0); x.fillStyle = 'rgba(14,16,34,.62)'; x.beginPath(); x.arc(0, -8, rr, 0, 7); x.fill(); x.strokeStyle = oneri ? 'rgba(240,215,150,.95)' : 'rgba(225,215,190,.7)'; x.lineWidth = 1.4; x.stroke(); x.lineWidth = 1.8; x.lineCap = 'round'; x.beginPath(); x.moveTo(-5, -8); x.lineTo(5, -8); x.moveTo(0, -13); x.lineTo(0, -3); x.stroke(); if (oneri) { x.strokeStyle = `rgba(240,215,150,${.3 * (1 - pul)})`; x.lineWidth = 1.4; x.beginPath(); x.arc(0, -8, rr + 5 + 8 * pul, 0, 7); x.stroke(); } } x.restore();
        } else if (!pl.born) { const s = sc(p.y) * boy(pl.t); x.save(); x.translate(p.x, p.y); x.scale(s, s); x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.ellipse(0, 0, 56, 15, 0, 0, 7); x.fill(); x.fillStyle = '#c98b3c'; for (let k = -1; k <= 1; k += 2) x.fillRect(k * 40 - 2, -22, 4, 24); x.strokeStyle = '#f5f0e6'; x.lineWidth = 2; x.beginPath(); x.moveTo(-40, -16); x.lineTo(40, -16); x.stroke(); x.fillStyle = '#e8a33b'; x.fillRect(-12, -14, 24, 14); x.restore(); if (pl.bitis && pl.bitis > Date.now()) iskeleCiz(x, p.x, p.y, s, ts, pl.bitis); }
        else { const sy = sc(p.y) * boy(pl.t), yeniMi = pl.born > 1e6 && ts >= pl.born && ts - pl.born < 900, bo = yeniMi ? cl((ts - pl.born) / 900) : 1, lv = lvOf(pl), hs = pl.hasar || (son && window.olDenHasar ? olDenHasar(pl.t) : 0), yt = window.olYatik ? olYatik(pl.t, hs) : 0; if (yt) { x.save(); x.translate(p.x, p.y); x.rotate(yt); x.translate(-p.x, -p.y); } cizYapi(x, pl.t, p.x, p.y, sy * (1 + .04 * (lv - 1)), gece, window.olTs ? olTs(pl.t, ts) : ts, pal, yeniMi ? bo : 1, lv); if (window.yapiLvDekor) { try { yapiLvDekor(x, pl.t, p.x, p.y, sc(p.y), lv, gece, ts); } catch (er) { hataKaydi(er, 'lv-dekor'); } } if (son && window.olKapla) { try { olKapla(x, pl.t, p.x, p.y, sy * (1 + .04 * (lv - 1)), gece, pal); } catch (er) { hataKaydi(er, 'olay-kapla'); } } if (yt) x.restore(); if (lv >= 2) rozetler.push(() => lvRozet(x, p.x, p.y, sc(p.y), lv, pl.t === 'sera' ? 0 : boy(pl.t))); if (pl.bitis && pl.bitis > Date.now()) iskeleCiz(x, p.x, p.y, sy, ts, pl.bitis); if (hs) hasarCiz(x, p.x, p.y, sy, ts); }
      } });
    });
    gez.kesif.forEach((k, i) => { if (!k) nesneler.push({ y: KESIF[i].y, c: () => { const p = KESIF[i], pul = .5 + .5 * Math.sin(ts / 300 + i); x.save(); x.translate(p.x, p.y); const s = sc(p.y); x.scale(s, s); const r = x.createRadialGradient(0, -10, 2, 0, -10, 24); r.addColorStop(0, `rgba(255,240,150,${.6 + .3 * pul})`); r.addColorStop(1, 'rgba(255,240,150,0)'); x.fillStyle = r; x.beginPath(); x.arc(0, -10, 24, 0, 7); x.fill(); x.fillStyle = '#fff3b0'; x.beginPath(); x.moveTo(0, -22 - pul * 2); x.lineTo(5, -10); x.lineTo(0, -2); x.lineTo(-5, -10); x.closePath(); x.fill(); x.restore(); } }); });
    if (son && zvBekle()) nesneler.push({ y: 252, c: () => { const s0 = sc(252); if (!(ZV().iz || 0)) cizIsik(x, ZVX, 252, s0, ts); else cizVael(x, ZVX, 252, s0, ts, 1); const pu = .5 + .5 * Math.sin(ts / 350); x.fillStyle = `rgba(45,212,191,${.8 + .2 * pu})`; x.beginPath(); x.arc(ZVX, 252 - 112 * s0, 9, 0, 7); x.fill(); x.fillStyle = '#04201c'; x.font = '800 13px Figtree,sans-serif'; x.textAlign = 'center'; x.fillText('!', 600, 252 - 107.5 * s0); } });
    if (son && zvGit) { const u = (performance.now() - zvGit) / 2200; if (u >= 1) zvGit = 0; else nesneler.push({ y: 252, c: () => cizVael(x, ZVX, 252 - 90 * u * u, sc(252), ts, 1 - u) }); }
    try { ekNesneler(nesneler, x, ts, gece, pal); } catch (er) { console.error(er); }
    if (!avGizli) nesneler.push({ y: av.y, c: () => { window.__avDis = true; try { cizAvatar(x, st.avatar, av.x, av.y, sc(av.y), av.dir, av.yur, ts, av.ins > 0); } finally { window.__avDis = false; } } });
    if (G3 && son && !avGizli) nesneler.push({ y: -2, c: () => K3.izler(x, av, sc, ts) });
    nesneler.sort((a, b) => a.y - b.y).forEach(o => o.c()); rozetler.forEach(f => f());
    parts = parts.filter(q => q.l > 0); parts.forEach(q => { q.x += q.vx; q.y += q.vy; q.vy += .06; q.l -= .018; x.fillStyle = `rgba(${q.c},${cl(q.l)})`; x.beginPath(); x.arc(q.x, q.y, 2.4 * cl(q.l + .3), 0, 7); x.fill(); });
    x.restore();
    if (isik < .5) { x.fillStyle = `rgba(4,4,30,${(.5 - isik) * .12})`; x.fillRect(0, -OY, VW, VB + OY); }
    if (son && av.ins > 0) { x.fillStyle = '#fff'; x.font = '700 11px Figtree,sans-serif'; x.textAlign = 'center'; x.fillText('İnşa ediliyor...', av.x - cam, av.y - 50 * sc(av.y)); }
  }
  function dongu(ts) { const e = G('kolEkran'); if (!e || e.style.display === 'none') { raf = 0; return; } try { cizSahne(ts); } catch (er) { console.error(er); } raf = requestAnimationFrame(dongu); }
  function kesfet(i) {
    const g = GZ(S().cur); if (g.kesif[i]) return; g.kesif[i] = 1; const st = S(), t = [['kristal', 3], ['su', 3], ['su', 3], ['su', 3], ['altin', 10]][i % 5];
    if (t[0] === 'altin') { oyunDurumu.altin += t[1]; toastGoster(`Keşif: eski bir sandık bulundu, +${t[1]} altın`, 'emerald'); } else { oyunDurumu.altin += 4; toastGoster('Keşif: maden damarı, +4 altın', 'emerald'); }
    patla(KESIF[i].x, KESIF[i].y); v3Yaz(); yenile();
  }
  function tamamKontrol() {
    const st = S(), g = GZ(st.cur);
    if (g.plots.every((p, j) => !plotAcikMi(j) || (p && p.born)) && toplamLv(st.cur) >= HEDEF_LV() && (g.tamamB || 0) < bolgeSay()) { g.tamamB = bolgeSay(); g.tamam = 1; g.hasat = Date.now(); oyunDurumu.altin += 50; v3Yaz(); const m = G('kolTam'); if (m) { m.querySelector('.kt-ad').textContent = bolgeSay() >= 3 ? 'Koloni tamamlandı!' : 'Koloni büyüdü!'; m.style.display = 'flex'; } }
  }
  /* ---- Tamamlanan gezegenler ÇALIŞMAYA DEVAM EDER: pasif gelir (altın + gezegenin uzmanlık kaynağı), en çok 12 saat birikir ---- */
  const PASIF_SAAT = 12;
  function pasifHesap() {
    const st = S(), now = Date.now(), ks = Object.keys(KAT), kay = {}; ks.forEach(k => { kay[k] = 0; }); let altin = 0, n = 0;
    Object.keys(st.gez).forEach(gi => { const g = st.gez[gi]; if (!g.tamam) return; n++; if (!g.hasat) g.hasat = now; const h = Math.min(PASIF_SAAT, Math.max(0, (now - g.hasat) / 36e5)); altin += Math.floor(h * (1 + .5 * gi) * (1 + .25 * ((g.tamamB || 1) - 1))); kay[ks[gi % ks.length]] += Math.floor(h / 3); });
    return { altin, kay, n };
  }
  window.kolonHasat = function () {
    const st = S(), h = pasifHesap(); if (!h.altin && !Object.values(h.kay).some(v => v)) return; oyunDurumu.altin += h.altin;  const now = Date.now(); Object.keys(st.gez).forEach(gi => { if (st.gez[gi].tamam) st.gez[gi].hasat = now; }); v3Yaz(); try { altinYaz(); } catch (e) { hataKaydi(e); }
    toastGoster(`Tamamlanan gezegenlerden +${h.altin} altın` , 'emerald'); yenile();
  };
  function pasifHtml() {
    const h = pasifHesap(); if (!h.n || h.altin < 5) return '';
    const ek = Object.keys(h.kay).filter(k => h.kay[k]).map(k => `+${h.kay[k]} ${KAT[k].ad}`).join(' ');
    return `<div class="card" style="margin-top:6px;border-color:#fbbf24"><div class="rowx" style="justify-content:space-between;gap:8px"><div style="min-width:0"><b>Tamamlanan gezegenler çalışıyor</b><div class="sub">${h.n} gezegenden ${h.altin} altın birikti</div></div><button class="btn-pri" style="width:auto;padding:0 14px;height:40px" onclick="kolonHasat()">Topla</button></div></div>`;
  }
  window.kolonGoc = function () { const st = S(); st.cur++; view = st.cur; GZ(st.cur); v3Yaz(); const m = G('kolTam'); if (m) m.style.display = 'none'; av = { x: 250, y: 296, tx: 250, ty: 296, dir: 1, yur: 0, ins: 0, hedefPlot: -1 }; cam = 0; toastGoster(`Yeni gezegen: ${ad(st.cur)}`, 'sky'); yenile(); };
  window.kolonGez = function (d) { const st = S(), n = cl(view + d, 0, st.cur); if (n === view) return; view = n; cam = 0; GZ(view); yenile(); };

  /* ---------- Arayüz ---------- */
  const KAYNAK_BILGI = { su: ['Ev, sera, türbin için. Madende her element madde olur.', 'For home, greenhouse, turbine. Every mined element becomes matter.'], kristal: ['Güneş paneli (sıcak su) için. Madende Si, Na, Cl topla.', 'For the solar panel (hot water). Collect Si, Na, Cl in the mine.'] };
  window.kaynakBilgi = k => { try { toastGoster(t(KAYNAK_BILGI[k][0], KAYNAK_BILGI[k][1]), 'sky'); } catch (e) { } };
  const resHtml = () => ''; const _resHtmlEski = () => Object.keys(KAT).map(k => `<div class="kr" style="cursor:pointer" onclick="kaynakBilgi('${k}')"><i style="background:${KAT[k].renk}"></i><b>${S().depo[k]}</b><span>${KAT[k].ad}</span></div>`).join('');
  /* Hayat desteği: koloni madenle yaşar. Her bölüm sonu %100'e döner, 48 saatte sıfıra iner (yalnız mesaj; ceza yok). */
  window.__kolHayat = function () { const h = v3.hd = v3.hd || { t: Date.now() }; return Math.max(0, Math.min(100, Math.round(100 - (Date.now() - h.t) / 36e5 / 48 * 100))); };
  function mesaj() {
    const st = S(), gez = GZ(st.cur), ks = gez.kesif.filter(Boolean).length;
    if (view !== st.cur) return 'Bu koloni tamamlandı.';
    if (!st.ogr) return 'Parmağını kaydır: yürü.';
    { const hy = window.__kolHayat(); if (hy <= 25) return 'Koloni zayıf: madene in.'; if (hy <= 60) return 'Koloni element bekliyor.'; }
    if (hasarlar().length) return `${hasarlar().length} yapı hasarlı: Onar.`;
    if (yapilabilir().length) return 'Yapı kurabilirsin.';
    const sn = siradakiYapi(); if (sn) return `Sıradaki: ${YAPI[sn[0]].ad} (Bölüm ${sn[1]}).`;
    return 'Madene in: koloni büyür.';
  }
  /* ---------- Karşılıklı bağ: koloninin madenden beklediği malzeme (bölümde +%50) ---------- */
  function ihtiyac() {
    const st = S(); let en = null;
    const aday = (kat, mal, ad) => { const ek = mal - st.depo[kat]; if (ek > 0 && (!en || ek < en.eksik)) en = { kat, eksik: ek, ad, katAd: KAT[kat].ad, ornek: kat === 'su' ? 'H, O, C' : KAT[kat].el.slice(0, 3).join(', ') }; };
    SIRA.forEach(t => { if (KA('yapi_' + t) && !turDolu(t) && bosVar()) aday(YAPI[t].kat, maliyet(t, sayi(t)), YAPI[t].ad); });
    return en;
  }
  function telYerles() { // teleskop roketin/evin arkasında kalmasın
    try { const g = GZ(S().cur), i = g.plots.findIndex(q => q && q.t === 'ev' && q.born); let x0 = 150; if (i >= 0) { const hx = POS[i].x, rx = hx + ROKETX; x0 = [150, 990, 1310, 1610].find(c => Math.abs(c - rx) > 150 && Math.abs(c - hx) > 130 && !g.plots.some((q, k) => q && POS[k] && POS[k].y > 250 && Math.abs(POS[k].x - c) < 70)) || 150; } TEL.x = x0; } catch (e) { hataKaydi(e, 'tel-yerles'); }
  }
  window.__kolIhtiyac = ihtiyac;
  function bagHtml() { // çekmece: koloni madene muhtaç, Tetris koloniye muhtaç
    try { const ih = ihtiyac(), z = window.__zindelikSn ? __zindelikSn() : 0;
      const t1 = ih ? `<b>Madenden bekleniyor</b><div class="sub">${ih.ad} için ${ih.eksik} ${ih.katAd} eksik. Madende <b>${ih.ornek}</b> topla: <b>+%50</b>.</div>` : `<b>Madenden bekleniyor</b><div class="sub">Her bölüm koloniye element ve altın getirir.</div>`;
      return `<div class="card" style="margin:0 0 8px;padding:8px 12px;border-color:#5eead4"><div class="rowx" style="justify-content:space-between;gap:8px"><div style="flex:1;min-width:0">${t1}</div><button class="btn-pri" style="flex:none;width:88px;min-width:88px;max-width:88px;height:42px;padding:0" onclick="kolonKapat();oyunuHemenBaslat()">Oyna</button></div></div>`; } catch (er) { hataKaydi(er, 'bag'); return ''; }
  }
  function dincHtml() { // enerji/tokluk → bölüm süre bonusu/cezası bağlantısı
    try { if (!window.__evDurum) return ''; const e = __evDurum().ev, b = window.__zindelikSn ? __zindelikSn() : 0; return bagHtml() + (window.rbKart ? rbKart() : '') + `<div class="card" style="margin:0 0 8px;padding:8px 12px"><div class="rowx" style="justify-content:space-between"><b>Dinçlik</b><b style="color:${b > 0 ? '#86efac' : b < 0 ? '#fca5a5' : '#e5e7eb'}">${b > 0 ? '+' + b + ' sn / bölüm' : b < 0 ? b + ' sn / bölüm' : 'Etki yok'}</b></div><div class="sub">Enerji ${Math.round(e.enerji)} • Tokluk ${Math.round(e.tokluk)} • 40 üstü: +8 sn. 20 altı: −8 sn. Evde dinlen, ye.</div></div>`; } catch (er) { hataKaydi(er, 'dinc'); return ''; }
  }
  function listeHtml() {
    const st = S(), onar = onarHtml();
    if (view !== st.cur) return onar + yapilarimHtml() + '<div class="sub" style="text-align:center;padding:16px">Yeni yapılar için güncel gezegene dön.</div>';
    return dincHtml() + (window.telKart ? window.telKart() : '') + (window.iaKart ? window.iaKart() : '') + (window.kilitKart ? window.kilitKart() : '') + onar + pasifHtml() + (window.zyKart ? window.zyKart() : '') + (window.evKart ? window.evKart() : '') + (window.gsKart ? window.gsKart() : '') + (window.khKart ? window.khKart() : '') + zvHtml() + kisayolHtml();
  }
  function minikBir(c, x) { const pal = palOf(S().cur); const g = x.createLinearGradient(0, 0, 0, 112); g.addColorStop(0, rgb(mix(pal.gu, pal.ga, .5), .5)); g.addColorStop(1, rgb(pal.yer, .8)); x.fillStyle = g; x.fillRect(0, 0, 112, 112); const t = c.dataset.t, k = t === 'kule' ? .42 : t === 'bahce' ? .46 : .52; cizYapi(x, t, 56, 96, k, false, 1e9, pal); }
  function minik() { document.querySelectorAll('#kolListe canvas[data-t]').forEach(c => { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 112, 112); minikBir(c, x); }); }
  window.__kolYenile = () => yenile();
  window.__kolAv = () => av; window.__kolGit = (gx, gy) => { av.tx = cl(gx, 24, WW - 24); av.ty = cl(gy, YT, YB); av.hedefPlot = -1; av.ins = 0; };
  window.__kolOy = () => ({ OY, VHD, YB });
  window.__tbP = () => tbP(GZ(S().cur).tabela); window.__kolTest = { plotAcik: plotAcikMi, ekran: (wx, wy) => { const r = G('kolCv').getBoundingClientRect(); return [r.left + (wx - cam) / VW * r.width, r.top + (wy + OY) / VHD * r.height]; }, turDolu, bosHak, insaatDk, hizlaAltin, bosPlotAcik, av: () => av, TEL, GOL, yakin: () => telYakin, golYakin: () => golYakin, golSecili: () => !!golSecili, plotTik: (i) => plotAc(i), yapiTik: (i) => yapiAc(i) };
  window.__kolBilgi = () => { const g = GZ(S().cur); return { cur: S().cur, ad: ad(S().cur), kol: (g.tabela && g.tabela.m) || '', yapi: yapiSay(), gece: geceMi(), ev: g.plots.some(q => q && q.born && q.t === 'ev'), evPos: (i => i >= 0 ? { x: POS[i].x, y: POS[i].y } : null)(g.plots.findIndex(q => q && q.born && q.t === 'ev')) }; }; // teleskop gibi dış modüller için
  function altinGoster() { const q = G('kolAltin'); if (q) { const v = '🪙 ' + Math.floor(oyunDurumu.altin || 0); if (q.textContent !== v) q.textContent = v; } }
  setInterval(() => { try { altinGoster(); } catch (e) { hataKaydi(e, 'kol-altin'); } }, 500);
  function yenile() {
    const l = G('kolListe'); if (!l) return; l.innerHTML = listeHtml(); minik();
    const r = G('kolRes'); if (r) r.innerHTML = resHtml(); const br = G('kolBar'); if (br && window.kolAltSatir) { const h = kolAltSatir(); if (br.dataset.h !== h) { br.dataset.h = h; br.innerHTML = h; } } if (window.kolUstTazele) kolUstTazele(); const m = G('kolIp'); if (m) m.textContent = mesaj();
    const h = G('kolBaslik'); if (h) h.textContent = isim(view); const st = S();
    const a = G('kolOk1'), b = G('kolOk2'); if (a) { a.style.display = st.cur ? '' : 'none'; a.style.opacity = view > 0 ? 1 : .25; } if (b) { b.style.display = st.cur ? '' : 'none'; b.style.opacity = view < st.cur ? 1 : .25; }
    const k = G('kolKesif'); if (k) k.textContent = `Gelişim ${toplamLv(view)}/${HEDEF_LV(view)}`;
    altinGoster();
    if (plotModal && G('kolModal') && G('kolModal').style.display !== 'none') plotCiz();
  }
  function kur() {
    if (G('kolEkran')) return;
    if (!G('kolStil')) { const st = document.createElement('style'); st.id = 'kolStil'; st.textContent = `
#kolEkran{display:none;position:absolute;inset:0;z-index:95;background:#06061a;overflow:hidden;font-variant-numeric:tabular-nums}
#kolEkran #kolCv{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
#kolHud{position:absolute;left:0;right:0;top:0;z-index:12;padding:calc(env(safe-area-inset-top,0px) + 6px) 8px 6px;display:flex;align-items:center;justify-content:space-between;gap:4px;background:linear-gradient(rgba(6,8,22,.78),rgba(6,8,22,.5));backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border-bottom:1px solid rgba(255,255,255,.08)}
#kolHud .hb{min-width:44px;height:44px;display:flex;align-items:center;justify-content:center;gap:4px;padding:0 10px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.07);color:#e8ecf8;font:700 13px Figtree,system-ui,sans-serif;cursor:pointer}
#kolHud .hb:active{background:rgba(255,255,255,.18)}
#kolHud .bs{text-align:center;min-width:0;flex:1;line-height:1.15}#kolHud .bs b{display:block;font:700 15px Figtree,system-ui,sans-serif;color:#f1ece0;letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#kolHud .bs span{font:600 11px Figtree,system-ui;color:#aab2cf}
#kolRes{position:absolute;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 62px);z-index:11;display:flex;gap:5px}
#kolRes .kr{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;gap:5px;height:26px;padding:0 6px;border-radius:13px;background:rgba(8,10,28,.55);border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);font:600 11px Figtree,system-ui;color:#b6bdd6;white-space:nowrap}
#kolRes .kr i{width:7px;height:7px;border-radius:50%;flex:none}#kolRes .kr b{font:700 13px Figtree,system-ui;color:#f3f0e6}
#kolBant{position:absolute;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 64px);z-index:11;min-height:28px;display:flex;align-items:center;gap:6px;padding:0 10px;border-radius:14px;background:rgba(8,10,28,.55);border:1px solid rgba(255,255,255,.09);color:#cfd5ea;font:600 12px Figtree,system-ui;cursor:pointer;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}
#kolBant span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#kolBant svg{flex:none;opacity:.7}
#kolBar{position:absolute;left:0;right:0;bottom:0;z-index:12;padding:8px 8px calc(env(safe-area-inset-bottom,0px) + 8px);display:flex;gap:6px;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;scrollbar-width:none;background:linear-gradient(rgba(6,8,22,.35),rgba(6,8,22,.82))}
#kolBar::-webkit-scrollbar{display:none}
#kolBar button{position:relative;flex:1 1 0;min-width:62px;height:50px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:0 4px;border-radius:16px;border:1px solid rgba(255,255,255,.15);background:rgba(14,17,40,.82);color:#e6e9f6;font:700 11.5px Figtree,system-ui;cursor:pointer;white-space:nowrap;overflow:hidden}
#kolBar button:active{background:rgba(60,70,130,.9)}#kolBar button i{position:absolute;top:6px;right:calc(50% - 20px);width:8px;height:8px;border-radius:50%;background:#f87171;box-shadow:0 0 0 2px rgba(14,17,40,.9)}
#kolCek{position:absolute;left:0;right:0;bottom:0;z-index:20;max-height:72%;display:flex;flex-direction:column;border-radius:20px 20px 0 0;background:rgba(10,12,32,.96);border-top:1px solid rgba(255,255,255,.14);transform:translateY(105%);transition:transform .26s ease;padding-bottom:env(safe-area-inset-bottom,0px)}
#kolCek.ac{transform:none}#kolCek .ch{display:flex;align-items:center;justify-content:space-between;padding:10px 14px 6px;font:700 14px Figtree,system-ui;color:#e8ecf8}
#kolEylem{position:absolute;z-index:14;display:none;gap:6px;transform:translate(-50%,-100%);flex-direction:row;align-items:center;pointer-events:none}#kolEylem button{pointer-events:auto;min-height:40px;padding:0 14px;border-radius:20px;border:1.5px solid rgba(94,234,212,.85);background:rgba(8,14,30,.88);color:#bff7e8;font:800 13px Figtree,system-ui;box-shadow:0 4px 14px rgba(0,0,0,.45);white-space:nowrap;animation:kolEyG .18s ease-out}@keyframes kolEyG{from{opacity:0;transform:translateY(6px) scale(.94)}to{opacity:1;transform:none}}
#kolTelBtn,#kolGolBtn{position:absolute;z-index:13;transform:translateX(-50%);min-height:44px;min-width:44px;padding:0;border:0;background:transparent;cursor:pointer;display:none;align-items:center;justify-content:center}
#kolTelBtn span,#kolGolBtn span{display:flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:15px;background:rgba(8,14,30,.78);border:1px solid rgba(94,234,212,.7);color:#bff7ee;font:700 12px Figtree,system-ui;white-space:nowrap;box-shadow:0 2px 10px rgba(0,0,0,.4)}`; document.head.appendChild(st); }
    const ik = (n, z) => window.svgIk ? svgIk(n, z || 18) : '';
    kasaEl.insertAdjacentHTML('beforeend', `<div id="kolEkran">
      <canvas id="kolCv" width="780" height="600"></canvas>
      <div id="kolHud"><button class="hb" onclick="profilAc()" aria-label="Profil">${svgIk('user', 20)}</button><button class="hb" onclick="ayarlariAc()" aria-label="Ayarlar">${window.ik('settings', 20)}</button>
        <button id="kolOk1" class="hb" style="min-width:36px;padding:0 6px" aria-label="Önceki gezegen" onclick="kolonGez(-1)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><div class="bs"><b id="kolBaslik"></b><span id="kolKesif"></span><span id="kolAltin" style="color:#fbbf24;font-weight:800;margin-left:8px"></span></div><button id="kolOk2" class="hb" style="min-width:36px;padding:0 6px" aria-label="Sonraki gezegen" onclick="kolonGez(1)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>
        <button class="hb" onclick="avatarSec(true)" aria-label="Karakter" style="padding:0 6px;display:none"><canvas id="kolAvKucuk" width="44" height="44" style="width:30px;height:30px;display:block"></canvas></button><button id="kolSeri" class="hb" onclick="v11SeriAc()" aria-label="Seri"></button></div>
      <div id="kolRes"></div>
      <div id="kolEylem"></div>
      <button id="kolGolBtn" data-g="0" onclick="suAltiAc()"><span>Metan Dalışı</span></button>
      <button id="kolTelBtn" data-g="0" onclick="teleskopAc()" aria-label="Teleskoptan bak"><span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/></svg>Uzaya bak</span></button>
      <div id="kolTam" style="display:none;position:absolute;inset:0;z-index:40;background:rgba(6,6,26,.86);align-items:center;justify-content:center;flex-direction:column;gap:8px;text-align:center;padding:16px"><div class="kt-ad h2" style="margin:0"></div><div class="sub">Gelişim hedefi tamam. +50 altın. Yeni gezegen, yeni arsa açar.</div><button class="btn-pri" style="height:50px;padding:0 20px;font-size:16px" onclick="this.parentNode.style.display='none'">Devam</button></div>
      <div id="kolBant" role="button" onclick="kolCekmeceAc()"><span id="kolIp"></span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg></div>
      <div id="kolBar"></div>
      <div id="kolCek"><div class="ch"><span>Durum ve görevler</span><button class="hb" style="min-width:44px;height:36px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.07);color:#e8ecf8;font:700 12px Figtree" onclick="kolCekmeceKapat()">Kapat</button></div><div id="kolListe" style="flex:1;overflow-y:auto;padding:0 10px 14px"></div></div>
      <div id="kolModal" style="display:none;position:absolute;inset:0;z-index:30;background:rgba(6,6,26,.88);align-items:center;justify-content:center;padding:16px"></div></div>`);
    window.addEventListener('resize', () => { try { sigdir(); } catch (e) { hataKaydi(e, 'kol-fit'); } });
    const cv = G('kolCv'); cv.style.touchAction = 'none';
    /* Dokunmatik sürüş: ekranın herhangi bir yerine basıp kaydır → karakter o yöne (360°) yürür; uzak kaydırınca hızlanır, bırakınca durur. Kaydırmadan dokunmak eskisi gibi çalışır. */
    const CR = 56; // tam hız uzaklığı (px); ekranda çember çizilmez
    const surukle = e => {
      const d = avDrag; if (!d || e.pointerId !== d.id) return; e.preventDefault();
      if (d.bek) {
        if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 7) return; d.bek = false; try { cv.setPointerCapture(e.pointerId); } catch (er) { }
        if (eylem) window.kolEylemKapat(); hedefBirak(); av.gir = false; av.ins = 0; av.tx = av.x; av.ty = av.y;
      }
      let dx = e.clientX - d.sx, dy = e.clientY - d.sy, u = Math.hypot(dx, dy) || 1;
      if (u > CR) { d.sx += dx * (1 - CR / u); d.sy += dy * (1 - CR / u); dx *= CR / u; dy *= CR / u; u = CR; }          // merkez parmağın peşinden gelir: yön değiştirmek anında olur
      cubuk = u < 5 ? null : { nx: dx / u, ny: dy / u, m: Math.pow(u / CR, 1.25) };
    };
    const birak = e => { if (!avDrag || e.pointerId !== avDrag.id) return; const d = avDrag; avDrag = null; cubuk = null; if (d.bek) { if (e.type === 'pointerup') tap(d.e); } else { av.tx = av.x; av.ty = av.y; } };
    cv.addEventListener('pointermove', surukle); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => cv.addEventListener(k, birak));
    ['pointerup', 'pointercancel'].forEach(k => window.addEventListener(k, e => { if (avDrag && !avDrag.bek) birak(e); else if (avDrag && e.pointerId === avDrag.id && e.target !== cv) avDrag = null; }));
    const suBirak = () => { if (!avDrag) return; avDrag = null; cubuk = null; av.tx = av.x; av.ty = av.y; }; window.addEventListener('blur', suBirak); document.addEventListener('visibilitychange', suBirak);
    window.addEventListener('touchend', e => { if (!e.touches.length) setTimeout(() => { if (avDrag && !avDrag.bek) suBirak(); }, 60); }, { passive: true }); // ekranda parmak kalmadıysa sürüş kesin biter
    cv.addEventListener('pointerdown', e => {
      if (avDrag) { if (!e.isPrimary) return; avDrag = null; cubuk = null; } /* önceki parmağın bırakıldığı haberi gelmediyse kontrol kilitlenmez */ const r0 = cv.getBoundingClientRect(), x0 = (e.clientX - r0.left) / r0.width * VW + cam, y0 = (e.clientY - r0.top) / r0.height * VHD - OY;
      if (view === S().cur && !avGizli && !tabelaUstunde(x0, y0)) { avDrag = { id: e.pointerId, bek: true, sx: e.clientX, sy: e.clientY, e }; return; }
      tap(e);
    });
    const tap = e => {
      const r = cv.getBoundingClientRect(), vx = (e.clientX - r.left) / r.width * VW, vy = (e.clientY - r.top) / r.height * VHD - OY, wx = vx + cam;
      if (view !== S().cur) return; const gez = GZ(view); if (eylem) window.kolEylemKapat(); av.gir = false;
      if (tabelaTikla(wx, vy, e) || (window.rbTikla && window.rbTikla(wx, vy)) || (window.olTikla && window.olTikla(wx, vy)) || anTikla(wx, vy) || esyaTikla(wx, vy) || (window.zyTikla && window.zyTikla(wx, vy)) || (window.evTikla && window.evTikla(wx, vy)) || (window.rkTikla && window.rkTikla(wx, vy)) || (window.gsTikla && window.gsTikla(wx, vy)) || (window.bayrakTikla && window.bayrakTikla(wx, vy)) || (window.khTikla && window.khTikla(wx, vy)) || (window.cxTikla && window.cxTikla(wx, vy))) return;
      if (Math.abs(wx - GOL.x) < GOL.rx * 1.25 && Math.abs(vy - GOL.y) < GOL.ry * 1.45) { const q = golIt(cl(wx, 24, WW - 24), cl(vy, YT, YB), 1.04); av.tx = q.x; av.ty = q.y; av.hedefPlot = -1; av.ins = 0; window.kolEylemGoster(GOL.x - 70, GOL.y - 20, [[golAd(), () => suAltiAc()]]); return; } // su birikintisi: kıyıya yürü, üstünde seçenek
      if (Math.abs(wx - TEL.x) < 30 && vy > TEL.y - 85 * sc(TEL.y) && vy < TEL.y + 12) { if (telYakin) { teleskopKisayol(); return; } av.tx = TEL.x - 34; av.ty = TEL.y; av.hedefPlot = -1; av.ins = 0; return; } // teleskoba yürü
      if (vy < 130 && geceMi() && yapiSay() >= 3) { gokAc(); return; }
      if (zvBekle() && Math.abs(wx - ZVX) < 34 && vy > 120 && vy < 270) { zvIzAl(); return; }
      /* önce kurulu yapı: arkasındaki boş arsa dokunuşu çalmasın */
      const ip = POS.findIndex((p, i) => gez.plots[i] && (gez.plots[i].born || gez.plots[i].bitis) && Math.abs(p.x - wx) < (gez.plots[i].t === 'bahce' ? 42 : 48 * boy(gez.plots[i].t)) * sc(p.y) && vy > p.y - 90 * boy(gez.plots[i].t) * sc(p.y) && vy < p.y + 12);
      if (ip >= 0) { const pl = gez.plots[ip]; if (pl && pl.t === 'ev' && pl.born && !pl.bitis && view === S().cur) { const P0 = POS[ip]; window.kolEylemGoster(P0.x, P0.y - 76 * boy('ev') * sc(P0.y), [[t('Eve gir', 'Enter house'), () => girEv(ip)], [t('Yönet', 'Manage'), () => yapiAc(ip)]]); return; } if (pl && pl.t === 'sera' && pl.born && !pl.bitis && view === S().cur) { /* içine girilen yapı; panel, türbin ve depo doğrudan seviye kartını açar */ const P0 = POS[ip]; window.kolEylemGoster(P0.x, P0.y - 72 * boy('sera') * sc(P0.y), [[t('Gir', 'Enter'), () => yapiAc(ip)]]); return; } yapiAc(ip); return; }
      const ep = POS.findIndex((p, i) => !gez.plots[i] && !plotArka(i) && Math.abs(p.x - wx) < 54 * sc(p.y) && vy > p.y - 40 * sc(p.y) && vy < p.y + 18); if (ep >= 0) { if (bosPlotAcik(ep)) plotAc(ep); else if (!plotAcikMi(ep)) return; else { const sn = siradakiYapi(); toastGoster(SLOT_T[ep] && slotMu() ? t(`${YAPI[SLOT_T[ep]].ad}: Bölüm ${plotKilit(ep)} sonrası açılır`, `${YAPI[SLOT_T[ep]].ad}: opens after level ${plotKilit(ep)}`) : sn ? `Bu arsa: Bölüm ${plotKilit(ep)} bitince` : 'Önce kurduklarını yükselt', 'amber'); } return; }
      av.tx = cl(wx, 24, WW - 24); av.ty = cl(vy < YT ? YT : vy, YT, YB); av.hedefPlot = -1; av.ins = 0;
    };
  }
  function avKucuk() { const c = G('kolAvKucuk'); if (!c) return; const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 44, 44); cizAvatar(x, S().avatar, 22, 41, 1, 1, 0, 0, false); }
  function evVer() { // Bölüm 1'den itibaren ev hazır verilir (satın alınmaz); ilk gezegende hiç ev yoksa 1. arsaya (ekranın başı) konur
    const st0 = S(); if (st0.evHediye) return; st0.evHediye = 1; const g = GZ(0); if (g.plots.some(q => q && q.t === 'ev')) { v3Yaz(); return; }
    const i = g.plots[0] ? g.plots.findIndex(q => !q) : 0; if (i < 0) return; g.plots[i] = { t: 'ev', born: 1 }; v3Yaz();
  }
  window.kolonAc = function () {
    kur(); try { muzikMotoru.kilidiAcVeCal(); } catch (e) { hataKaydi(e); }
    const st = S(); if (st.avatar < 0) { avatarSec(false, () => kolonAc()); return; }
    window.__kolGizli = 0; evVer(); view = st.cur; const e = G('kolEkran'); e.style.display = 'flex'; kolCekmeceKapat(); try { sigdir(); } catch (er) { hataKaydi(er, 'kol-fit'); } yenile(); avKucuk(); sonTs = 0; if (!raf) raf = requestAnimationFrame(dongu);
    const b = G('kolBanner'); if (b) b.style.display = 'none';
  };
  window.kolonKapat = function () { window.__kolGizli = 0; const st = S(); st.ogr = 1; GZ(st.cur).plots.forEach((p, i) => { if (p && !p.born && p.yolda && !p.bitis) insaatBaslat(p, i); }); v3Yaz(); const e = G('kolEkran'); if (e) e.style.display = 'none'; try { menuYenile(); } catch (er) { hataKaydi(er); } };
  window.kolonKur = function (t, pi) {
    const st = S(), gez = GZ(st.cur), y = YAPI[t], c = sayi(t), mal = maliyet(t, c);
    let i = -1, md = 1e9; const sl = slotMu() ? SLOT_T.indexOf(t) : -1; if (sl >= 0) { if (gez.plots[sl]) return toastGoster(`${y.ad}: zaten var. Yükseltmeyi dene.`, 'amber'); pi = sl; }
    const ie = (t === 'bahce' && sl < 0) ? gez.plots.findIndex(q => q && q.t === 'ev') : -1;
    if (ie >= 0) { gez.plots.forEach((p, k) => { if (!p && plotAcikMi(k)) { const dd = Math.hypot(POS[k].x - POS[ie].x, (POS[k].y - POS[ie].y) * 2) + (POS[k].x > POS[ie].x ? 0 : 600); if (dd < md) { md = dd; i = k; } } }); if (i >= 0 && pi != null && i !== pi) toastGoster('⚡ Evin yanına kuruldu', 'emerald'); }
    else if (pi != null && !gez.plots[pi]) i = pi; else gez.plots.forEach((p, k) => { if (!p) { const dd = Math.abs(POS[k].x - av.x); if (dd < md) { md = dd; i = k; } } });
    if (turDolu(t)) return toastGoster(`${y.ad}: bu gezegende zaten var. Yükseltmeyi dene.`, 'amber');
    if (i < 0) return toastGoster('Tüm arsalar dolu', 'amber');
    if (st.depo[y.kat] < mal) return toastGoster(`${mal - st.depo[y.kat]} ${KAT[y.kat].ad} eksik. ${y.ipucu}.`, 'amber');
    const ucK = ucretKur(t, c); if (oyunDurumu.altin < ucK) return adTeklif(ucK - oyunDurumu.altin);
    if (ekipMesgul()) return toastGoster(`Ekip meşgul (${aktifInsaat()}/${ekipSayisi()}). Birini hızlandır.`, 'amber');
    const nDolu = gez.plots.filter(Boolean).length;
    st.depo[y.kat] -= mal; oyunDurumu.altin -= ucK; try { hudYenile(); } catch (e) { hataKaydi(e); } gez.plots[i] = { t, born: 0, yolda: 1, dk: Math.max(1, Math.round(insaatDk(nDolu) * (st.avatar === 3 ? .8 : 1))) }; st.ogr = 1; v3Yaz();
    av.tx = POS[i].x; av.ty = POS[i].y + 18; av.hedefPlot = i; av.ins = 0; toastGoster(`${y.ad} inşaatı için yola çıkıldı (${fmtDk(gez.plots[i].dk)})`, 'emerald'); yenile();
  };

  /* ---------- Avatar seçimi ---------- */
  window.avatarSec = function (degis, sonra) {
    let o = G('avSec'); if (o) o.remove();
    const st = S(); let secim = st.avatar >= 0 ? st.avatar : 0;
    kasaEl.insertAdjacentHTML('beforeend', `<div id="avSec" style="position:absolute;inset:0;z-index:120;background:radial-gradient(circle at 50% 20%,#1b1a5c,#06061a 70%);display:flex;flex-direction:column;align-items:center;padding:22px 16px;gap:10px;overflow:auto">
      <div class="h2" style="margin:8px 0 0;text-align:center;font-size:24px">Karakterini seç</div>
      <div class="sub" style="text-align:center;max-width:300px">${degis ? 'Kolonide bu karakterle dolaşırsın.' : 'Dünya\'dan ayrılan koloni ekibinin lideri sensin. Seçtiğin karakter gezegenlerde seninle gelir.'}</div>
      <div id="avIzgara" style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;width:100%;max-width:340px;margin-top:6px"></div>
      <div id="avAd" class="h2" style="margin:4px 0 0"></div>
      <button class="btn-pri" style="width:100%;max-width:340px;height:54px;margin-top:auto" id="avTamam">Bu karakterle başla</button></div>`);
    const iz = G('avIzgara');
    iz.innerHTML = AV.map((a, i) => `<button data-i="${i}" class="card" style="margin:0;padding:6px;display:flex;flex-direction:column;align-items:center;cursor:pointer"><canvas width="120" height="140" style="width:100%;height:auto;display:block"></canvas><span class="sub">${a.ad}</span> <span class="sub" style="font-size:10px;text-align:center;line-height:1.2;color:#5eead4">${a.p}</span></button>`).join('');
    const ciz = () => { iz.querySelectorAll('button').forEach((b, i) => { const c = b.querySelector('canvas'), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 120, 140); const g = x.createLinearGradient(0, 0, 0, 140); g.addColorStop(0, '#2b2a7a'); g.addColorStop(1, '#3a2c5e'); x.fillStyle = g; x.beginPath(); x.roundRect(0, 0, 120, 140, 12); x.fill(); cizAvatarOrj(x, i, 60, 120, 2.2, 1, 0, performance.now(), false); b.style.borderColor = i === secim ? 'var(--sun)' : 'var(--line)'; b.style.borderWidth = i === secim ? '2px' : '1px'; }); G('avAd').innerHTML = AV[secim].ad + '<div class="sub" style="color:#5eead4">' + AV[secim].p + '</div>'; };
    ciz(); iz.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) { secim = +b.dataset.i; ciz(); } });
    G('avTamam').onclick = () => { st.avatar = secim; v3Yaz(); G('avSec').remove(); avKucuk(); if (sonra) sonra(); else if (degis) yenile(); };
  };
  menuSonra('avatar-secimi', function () { const ei = G('ekranIntro'), introAcik = ei && ei.style.display !== 'none'; if ((v3.zirve || 0) >= 1 && S().avatar < 0 && v3.ad && !G('adEkran') && !introAcik && G('v11Ana') && oyunDurumu.aktifEkran === 'splash' && !G('avSec')) avatarSec(false); });
  /* ---------- Bölümden koloniye akış ---------- */
  baslatKanca('koloni-bonuslari', _oh => function () {
    const r = _oh.apply(this, arguments), d = oyunDurumu; const b = G('kolBanner'); if (b) b.style.display = 'none';
    if (d.aktifEkran === 'game' && !window.__duel) {
      d.kalanSure += Math.min(60, 5 * grupSayi('sure')) + 5 * Math.min(5, grupSayi('kalkan')) + (S().avatar === 0 ? 4 : 0); // Ev: Kalkan yerine süre (Kalkan başlangıç hakkı sabit)
      try { hudYenile(); } catch (e) { hataKaydi(e); }
    }
    return r;
  });
  yasamKanca('koloni-odulleri', _y => function () {
    const once = oyunDurumu.aktifEkran === 'life', d = oyunDurumu;
    _y.apply(this, arguments); if (once || window.__duel) return;
    { const h0 = window.__kolHayat(); v3.hd = { t: Date.now() }; if (h0 < 100) setTimeout(() => { try { toastGoster('Koloni nefes aldı: hayat desteği %100', 'emerald'); } catch (er) { hataKaydi(er, 'hayat'); } }, 1500); }
    const st = S(), alt = Math.round(Math.min(20, ZORLUK.ekonomi.koloniAltin * grupSayi('altin')) * (S().avatar === 2 ? 1.2 : 1)) + (window.ETB ? ETB.gelir() : 0) /* rafta yaşayan element bitkileri */; if (alt) d.altin += alt; const sfk = SEF(); sfk.yakit = Math.min(3, sfk.yakit + 1);
    const gelen = { su: 0, kristal: 0 }, det = {};
    Object.entries(d.ilerleme || {}).forEach(([s, n]) => { if (n > 0 && ELEMENTLER[s]) { gelen[katBul(s)] += n; (det[katBul(s)] = det[katBul(s)] || []).push(`${s} ×${n}`); } });
    const ih0 = ihtiyac(); let ihEk = 0;  // koloninin beklediği malzeme +%50
    v3Yaz();
    const satirlar = '';
    let b = G('kolBanner'); if (!b) { kasaEl.insertAdjacentHTML('beforeend', '<div id="kolBanner" class="card"></div>'); b = G('kolBanner'); }
    insaatGucu(Object.values(gelen).reduce((a, c) => a + c, 0));
    d.koloniAltin = alt; // kazanç kartında ve üstteki toplamda gösterilir (js/37r)
    const giris = !!(v3.hk && v3.hk.giris), kart = sonucKarti(d, giris);
    b.innerHTML = `<div class="sk-bas"${kart.yapi ? ` data-yapi="${kart.yapi}"` : ''}>${kart.bas}</div><div class="sk-satir"><div class="sk-ic">${kart.ic}</div><button type="button" class="sk-dg" onclick="${kart.is}">${kart.dg}</button></div>`;
    b.classList.toggle('skYeni', !!kart.yeni); document.body.classList.toggle('skIs', !!kart.yeni || !/kolonAc\(\)$/.test(kart.is)); // kartta iş varsa asıl düğme odur (css: Sonraki bölüm yazıya iner, alt düğmeler çekilir)
    document.body.classList.toggle('skAna', !!kart.ana); // ana: asıl iş kartta (Kapı); parlak düğme o olur, "Tekrar oyna" sönük kalır
    { const cp = G('yasamIlerlemeCubuk'), ku = cp && cp.closest('.sicak-cam'); if (ku) ku.style.visibility = 'hidden'; } // canlılık kutusu kartın altında kalmasın
    b.style.display = 'block';
  });
  /* Bölüm sonu kartı: oyuncuyu koloniye YENİ olan şeyle çağırır. Meteor/kalkan yönlendirmesi ayrı ekrandır (js/37zz9). Öncelik: 1) ilk kez açılan yapı 2) okunmamış mesaj (Öncü-1) 2b) Vael'in yeni izi 3) yeni açılan özellik ya da sebze (her biri bir kez)
     4) hazır yükseltme 5) maden malzemesi 6) kurulmamış yapı hatırlatması 7) yeni bir şey yok: sade "Koloniye git". Element sayan dolgu yazısı YOK. */
  const YENI = { // ZORLUK.kilit anahtarı: [[ad, EN], [ne işe yarar, EN]]
    dus: [['Duşakabin', 'Shower'], ['Eve gir, duş al.', 'Go inside, take a shower.']], sir: [['Bugünün Sırrı', 'Today’s Secret'], ['Arazide parlayan nesneyi bul.', 'Find the glowing object outside.']],
    kolonim: [['Bayrak ve fotoğraf', 'Flag and photo'], ['Bayrağını seç, fotoğraf çek.', 'Pick your flag, take a photo.']],
    stil: [['Stil', 'Style'], ['Görünüşünü değiştir.', 'Change your look.']], etkinlik: [['Gökyüzü etkinliği', 'Sky events'], ['Düşen parıltılara dokun, altın topla.', 'Tap falling sparkles for gold.']]
  };
  const YAPI_VAAT = { ev: ['Kolonin burada başlıyor.', 'Your colony starts here.'], bahce: ['Evine elektrik gelsin.', 'Bring power to your home.'], panel: ['Evine sıcak su gelsin.', 'Bring hot water to your home.'], sera: ['Elementlerinden bilinmeyen bitkiler doğsun.', 'Grow unknown plants from your elements.'], kule: ['Suyun biriksin, seran susuz kalmasın.', 'Store water, keep the greenhouse alive.'] };
  const YUK_BAS = { ev: ['Evi yükselt', 'Upgrade your house'], bahce: ['Türbini yükselt', 'Upgrade the turbine'], panel: ['Güneş panelini yükselt', 'Upgrade the solar panel'], sera: ['Serayı yükselt', 'Upgrade the greenhouse'], kule: ['Su deposunu yükselt', 'Upgrade the water tank'] };
  function sonucKarti(d, giris) {
    const en = window.dilAl && dilAl() === 'en', t = (a, b) => en ? b : a, g = GZ(S().cur).plots, zr = Math.max(v3.zirve || 0, d.bolumNo || 1), git = [t('Koloniye git', 'Go to colony'), 'kolonAc()'];
    { const o = giris && window.olGeldi && olGeldi(zr); if (o) return o; } // fırtına kolonide bekliyor
    { const o = giris && window.uzKart && uzKart(zr); if (o) return o; } // davetsiz misafir: sahne kendiliğinden açılır (js/37zz3), kart yedektir
    { const o = giris && window.cxKart && zr >= IZ[9].b && cxKart(zr, v3.yeniG = v3.yeniG || {}); if (o) return o; } // Kapı: anahtar hazır / kalkışta eksik olan
    v3.yb = v3.yb || {}; const yapiKart = hatirlat => {
    const y = slotMu() && giris ? SIRA.find(q => zr >= (ZORLUK.kilit['yapi_' + q] || 0) && !g.some(p => p && p.t === q)) : null;
    if (y) {
      const uc = ucretKur(y, sayi(y)), ek = uc - oyunDurumu.altin, ilk = !v3.yb[y];
      if (hatirlat ? !ilk && ek <= 0 && (d.bolumNo || 1) % 3 === 0 : ilk) {
        v3.yb[y] = 1; v3Yaz();
        return { yeni: ilk, yapi: y, bas: `${t('Yeni yapı', 'New structure')}: ${en ? (DIL_EN.tam[YAPI[y].ad] || YAPI[y].ad) : YAPI[y].ad}`, ic: `<span>${YAPI_VAAT[y][en ? 1 : 0]}</span><b>${ek > 0 ? t(`${ek} altın eksik`, `${ek} gold short`) : uc + t(' altın', ' gold')}</b>`, dg: ek > 0 ? git[0] : t('Yapıyı kur', 'Build it'), is: ek > 0 ? git[1] : `yapiKurGit('${y}')` };
      }
    }
    return null; };
    const yukKart = ev => { // yükseltmenin tüpleri doldu; ev: yalnız ev yükseltmesinin kendi bölümünde, öne geçer
      const ek = {}; Object.entries(d.ilerleme || {}).forEach(([s, n]) => { ek[s] = n * (d.ciftEl ? 2 : 1); });
      const h = yukHazir(ek, zr), k = h && h.t + (h.lv + 1); v3.yk = v3.yk || {};
      if (!h || (v3.yk[k] || 0) >= 3 || (ev && (h.t !== 'ev' || yukB('ev', h.lv) !== zr))) return null;
      v3.yk[k] = (v3.yk[k] || 0) + 1; v3Yaz();
      return { yeni: ev ? 1 : 0, yapi: h.t, bas: YUK_BAS[h.t][en ? 1 : 0], ic: `<div class="skF">${elMal(h.t, h.lv).map(([s, n]) => tupHtml(s, { n, gerek: n })).join('')}</div><b>${t('Tüplerin dolu', 'Your tubes are full')}</b>`, dg: t('Yükselt', 'Upgrade'), is: `yapiYukGit(${h.i})` };
    };
    { const e = giris && yukKart(true); if (e) return e; }
    const yk = yapiKart(false); if (yk) return yk;
    const gor = v3.yeniG = v3.yeniG || {}, m1 = giris && window.hkGelen ? hkGelen(zr) : null;
    if (m1 && (gor['m_' + m1.id] || 0) < 3) {
      gor['m_' + m1.id] = (gor['m_' + m1.id] || 0) + 1; v3Yaz();
      return { yeni: 1, bas: m1.cagri ? t('Çağrı vakti', 'Time to call') : t('Yeni çağrı var', 'New call'), ic: `<span>${m1.cagri ? t('Öncü-1’den yardım çağır.', 'Call for help from Pioneer-1.') : t('Biri sana ulaştı.', 'Someone reached you.')}</span>`, dg: t('Öncü-1’e git', 'Go to Pioneer-1'), is: 'hkGit()' };
    }
    if (giris) { // özellik ve sebzeden önce açılan önce gösterilir
      const oz = Object.keys(YENI).filter(k => { const b = ZORLUK.kilit[k]; return b && b <= zr && b > zr - 4 && !gor[k]; }).sort((a, b) => ZORLUK.kilit[a] - ZORLUK.kilit[b])[0], bt = window.evBuyume ? evBuyume(d) : null, sb = bt && bt.yeni ? { id: bt.yeni, b: __evIc.TOHUM[bt.yeni].bolum } : null;
      if (oz && (!sb || ZORLUK.kilit[oz] <= sb.b)) { gor[oz] = 1; v3Yaz(); const q = YENI[oz], e = en ? 1 : 0; return { yeni: 1, bas: `${t('Yeni', 'New')}: ${q[0][e]}`, ic: `<span>${q[1][e]}</span>`, dg: git[0], is: git[1] }; }
      if (sb) { const T = __evIc.TOHUM[sb.id].sebze, ad = en ? (DIL_EN.tam[T] || T) : T; return { yeni: 1, bas: `${t('Yeni formül', 'New formula')}: ${ad}`, ic: `<div class="skF"><svg viewBox="0 0 64 64" width="54" height="54" aria-hidden="true">${__sebSvg(sb.id)}</svg><em>=</em>${__evIc.TOHUM[sb.id].mal.map(q => `<i class="skEl" style="${blokStil(q)}"></i>`).join('<em>+</em>')}</div><b>${t('Laboratuvarda birleştir', 'Combine them in the lab')}</b>`, dg: t('Laboratuvara git', 'Go to the lab'), is: `kolonEveGit('lab')` }; }
    }
    /* sera: hasat var ya da koza çatladı → kahraman seraya (js/37v) */
    { const se = giris && window.evBuyume && (evBuyume(d) || {}).sera; if (se && se.hazir.length) { const hs = ETB.hazirSeb(); if (hs) return { bas: t('Serada hasat var', 'Greenhouse harvest'), ic: `<svg viewBox="0 0 64 64" width="72" height="72" aria-hidden="true">${__sebSvg(hs)}</svg>`, dg: t('Topla', 'Harvest'), is: 'kolonSeraGit()' }; const kz = se.hazir.find(q => !q.v); if (kz) return { yeni: 1, bas: t('Serada koza çatlıyor', 'A pod is cracking'), ic: `<img alt="" width="90" height="100" src="${ETB.kozaUrl(kz)}"><span>${t('İçinden ne çıkacak?', 'What will come out?')}</span>`, dg: t('Git, gör', 'Go and see'), is: 'kolonSeraGit()' }; }
if (se && se.cx) { const g = ETB.gizli(); return { yeni: 1, bas: t('119 Çiçeği’nin formülü', 'The 119 Flower formula'), ic: `<div class="skF">${g.map(q => `<i class="skEl" style="${blokStil(q)}"></i>`).join('<em>+</em>')}</div><b>${t('Laboratuvarda birleştir', 'Combine them in the lab')}</b>`, dg: t('Laboratuvara git', 'Go to the lab'), is: `kolonEveGit('lab')` }; } }
    { const o = giris && window.olYaklasan && olYaklasan(zr); if (o) return o; } // yaklaşan fırtına: hazırlık eksik
    /* yeni özellik/sebze yoksa: Vael iz getirdi (iz alınana kadar bekler, kaybolmaz) */
    { const q = giris && zvSira(zr), k = 'v_' + (ZV().iz || 0); if (q && !gor[k]) { gor[k] = 1; v3Yaz(); return { yeni: 1, bas: t('Vael geldi', 'Vael is here'), ic: `<div style="width:84px;height:84px;margin:0 auto">${vaelLevha(ZV().iz || 0, ZV().iz || 0)}</div><span>${t('Sana bir iz getirdi.', 'They brought you a trace.')}</span>`, dg: t('İzi al', 'Take the trace'), is: 'vaelGit()' }; } }
    /* yükseltmenin elementleri tamamlandı: aynı yükseltme en çok 3 bölüm sonunda hatırlatılır */
    { const y = giris && yukKart(false); if (y) return y; }
    /* maden malzemesi: stokta hiç yok ve elementi tamam (her tür en çok 2 kez; kalkan bittikçe her seferinde) */
    if (giris && window.MLZ) {
      const dl = elDolap(), kat = d.ciftEl ? 2 : 1; v3.mk = v3.mk || {};
      const m = MLZ.TUR.find(k => zr >= ZORLUK.malzeme[k].b && !MLZ.stok(k) && (k === 'kalkan' || (v3.mk[k] || 0) < 2) && ZORLUK.malzeme[k].el.every(s => (dl[s] || 0) + kat * ((d.ilerleme || {})[s] || 0) >= 1));
      if (m) { const el = ZORLUK.malzeme[m].el; v3.mk[m] = (v3.mk[m] || 0) + 1; v3Yaz(); return { bas: `${MLZ.ad(m)}: ${MLZ.is(m)}`, ic: `<div class="skF">${el.map(s => `<i class="skEl" style="${blokStil(s)}"></i>`).join('<em>+</em>')}</div><b>${t('Element dolabında üret', 'Make it at the element locker')}</b>`, dg: t('Üret', 'Make it'), is: `bilDolabaGit('${el.slice().sort().join('+')}')` }; }
    }
    return yapiKart(true) || { bas: t('Kolonin seni bekliyor', 'Your colony awaits'), ic: '', dg: git[0], is: git[1] };
  }
  window.yapiKurGit = q => { kolonAc(); setTimeout(() => { try { const i = SLOT_T.indexOf(q); if (kolAcik() && !GZ(S().cur).plots[i]) plotAc(i); } catch (e) { hataKaydi(e, 'yapi-kur-git'); } }, 600); };
  window.yapiYukGit = i => { kolonAc(); setTimeout(() => { try { if (kolAcik() && GZ(S().cur).plots[i]) yapiAc(i); } catch (e) { hataKaydi(e, 'yapi-yuk-git'); } }, 600); };
  ekranKanca('koloni-banner', _sg => function (h) { if (h !== 'life') { const b = G('kolBanner'); if (b) b.style.display = 'none'; } return _sg.apply(this, arguments); });

  /* ---------- Ana ekran koloni kartı: sahneli, ışıltılı kahraman kartı (kilitliyken sönük + ilerleme) ---------- */
  window.kolKartHtml = function (baslik, alt, o) {
    o = o || {};
    if (!G('kkStil')) { const st = document.createElement('style'); st.id = 'kkStil'; st.textContent = `
.kk-hero{position:relative;overflow:hidden;display:block!important;width:100%;min-height:108px;margin:0 0 8px!important;padding:0!important;text-align:left;border:1px solid rgba(255,206,130,.6)!important;border-radius:20px!important;background:#120d33;color:#fff;cursor:pointer;box-shadow:0 0 0 1px rgba(255,170,90,.12),0 10px 28px rgba(255,120,50,.28);animation:kkNefes 3.4s ease-in-out infinite;-webkit-tap-highlight-color:transparent}
.kk-hero:active{transform:scale(.985)}
.kk-hero .kk-sahne{position:absolute;inset:0;width:100%;height:100%;display:block}
.kk-hero .kk-gol{position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,6,28,.9) 0%,rgba(8,6,28,.62) 46%,rgba(8,6,28,0) 78%)}
.kk-hero::after{content:'';position:absolute;top:0;bottom:0;width:60px;left:-80px;background:linear-gradient(100deg,transparent,rgba(255,236,190,.28),transparent);transform:skewX(-18deg);animation:kkParla 4.8s ease-in-out infinite;pointer-events:none}
.kk-hero .kk-ic{position:relative;z-index:2;display:flex;flex-direction:column;gap:3px;padding:14px 16px;max-width:66%}
.kk-hero .kk-et{font:800 10px Figtree,system-ui;letter-spacing:.16em;color:#ffd58a;display:flex;align-items:center;gap:6px}
.kk-hero .kk-bs{font:900 24px Unbounded,Figtree,system-ui;line-height:1.1;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.5)}
.kk-hero .kk-alt{font:600 12.5px Figtree,system-ui;color:#e6dcf5;line-height:1.3}
.kk-hero .kk-gir{position:absolute;z-index:3;right:12px;bottom:12px;height:36px;display:flex;align-items:center;gap:4px;padding:0 16px;border-radius:18px;background:linear-gradient(#ffd25c,#f0a02c);color:#3a2605;font:800 13px Figtree,system-ui;box-shadow:0 3px 0 #a8681a,0 6px 16px rgba(240,160,44,.4)}
.kk-hero .kk-nokta{position:absolute;z-index:4;top:10px;right:12px;width:11px;height:11px;border-radius:50%;background:#f87171;box-shadow:0 0 0 3px rgba(18,13,51,.8),0 0 12px #f87171}
.kk-hero.kk-kilit{animation:none;border-color:rgba(255,255,255,.2)!important;box-shadow:0 6px 18px rgba(0,0,0,.35)}.kk-hero.kk-kilit .kk-sahne{filter:saturate(.35) brightness(.7)}.kk-hero.kk-kilit::after{display:none}
.kk-hero .kk-il{height:5px;border-radius:3px;background:rgba(255,255,255,.16);overflow:hidden;margin-top:5px;max-width:160px}.kk-hero .kk-il b{display:block;height:100%;background:linear-gradient(90deg,#ffd25c,#f0a02c);border-radius:3px}
@keyframes kkNefes{0%,100%{box-shadow:0 0 0 1px rgba(255,170,90,.12),0 10px 28px rgba(255,120,50,.24)}50%{box-shadow:0 0 0 1px rgba(255,200,120,.35),0 10px 34px rgba(255,140,60,.5)}}
@keyframes kkParla{0%,55%{left:-80px}100%{left:115%}}`; document.head.appendChild(st); }
    const sahne = `<svg class="kk-sahne" viewBox="0 0 360 112" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><defs><linearGradient id="kkSk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#120d3a"/><stop offset=".55" stop-color="#5b2a68"/><stop offset="1" stop-color="#e0805c"/></linearGradient><radialGradient id="kkGn" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe3a8" stop-opacity=".95"/><stop offset="1" stop-color="#ffb070" stop-opacity="0"/></radialGradient><linearGradient id="kkYr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9c4a38"/><stop offset="1" stop-color="#4a1f1c"/></linearGradient><linearGradient id="kkHg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eceef2"/><stop offset="1" stop-color="#a0a5af"/></linearGradient></defs>
<rect width="360" height="112" fill="url(#kkSk)"/><g fill="#fff" opacity=".8"><circle cx="30" cy="14" r="1"/><circle cx="96" cy="26" r=".8"/><circle cx="168" cy="10" r="1"/><circle cx="226" cy="22" r=".8"/><circle cx="318" cy="12" r="1"/><circle cx="288" cy="30" r=".7"/></g>
<circle cx="258" cy="70" r="46" fill="url(#kkGn)"/><circle cx="318" cy="26" r="13" fill="#c9a07a"/><ellipse cx="318" cy="26" rx="25" ry="5" fill="none" stroke="#ead6b8" stroke-width="2" transform="rotate(-18 318 26)" opacity=".85"/>
<path d="M0 78 L38 54 L70 72 L112 44 L150 70 L190 52 L230 74 L280 50 L330 72 L360 60 V112 H0Z" fill="#4a2358"/><path d="M0 92 Q90 74 180 88 T360 84 V112 H0Z" fill="url(#kkYr)"/>
<g transform="translate(262 84)"><ellipse cx="2" cy="12" rx="52" ry="6" fill="#000" opacity=".35"/><rect x="-44" y="-30" width="92" height="38" rx="9" fill="url(#kkHg)"/><rect x="-44" y="0" width="92" height="8" fill="#d9b351"/><rect x="14" y="-22" width="26" height="12" rx="2" fill="#ffd88a"/><rect x="-36" y="-24" width="16" height="30" rx="2" fill="#7b828f"/><circle cx="-28" cy="-14" r="4" fill="#9fd0ee"/><path d="M-34 -30 L-26 -42 L30 -42 L40 -30Z" fill="#2f5fb0"/><path d="M26 -42 V-62" stroke="#8b919d" stroke-width="2"/><ellipse cx="26" cy="-62" rx="6" ry="2.4" fill="#c9ced8"/></g>
<g transform="translate(214 96)"><ellipse cx="0" cy="3" rx="7" ry="2" fill="#000" opacity=".35"/><rect x="-3" y="-20" width="6" height="14" rx="2.6" fill="#f1f3f6"/><circle cx="0" cy="-24" r="4.2" fill="#f1f3f6"/><ellipse cx="1.2" cy="-24" rx="2.4" ry="2" fill="#5b8fd6"/><rect x="-3" y="-6" width="2.4" height="9" fill="#2f5fb0"/><rect x="0.8" y="-6" width="2.4" height="9" fill="#2f5fb0"/></g></svg><span class="kk-gol"></span>`;
    const kilit = !!o.kilit, ik = window.svgIk ? svgIk('lock', 12) : '';
    return `<button id="kolKart" class="card kk-hero${kilit ? ' kk-kilit' : ''}" onclick="${kilit ? '' : 'kolonAc()'}" data-noemoji="1">${sahne}<span class="kk-ic"><span class="kk-et">${kilit ? ik : '<span style="width:6px;height:6px;border-radius:50%;background:#7dffb0;box-shadow:0 0 8px #7dffb0"></span>'}KOLONİ</span> <span class="kk-bs">${baslik}</span> <span class="kk-alt">${alt}</span>${o.ilerleme != null ? `<span class="kk-il"><b style="width:${Math.round(o.ilerleme * 100)}%"></b></span>` : ''}</span>${kilit ? '' : ' <span class="kk-gir">Gir<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span>'}${o.dot ? '<i class="kk-nokta"></i>' : ''}</button>`;
  };
  /* ---------- Ana ekran kartı ---------- */
  function anaKart() {
    const el = G('v11Ana'); if (!el || G('kolKart')) return; const oy = (el.querySelector('.btn-pri') || {}).parentElement; if (!oy) return;
    const st = S(), yb = ekipMesgul() ? 0 : yapilabilir().length, n = GZ(st.cur).plots.filter(p => p && p.born).length;
    const sfx = SEF(), sefHazir = sfx.aktif && sfx.aktif.bitis <= Date.now(), zvh = zvBekle();
    const insN = aktifInsaat(), insKalan = (() => { let m = 1e15; Object.values(S().gez).forEach(g => g.plots.forEach(p => { if (p && p.bitis && p.bitis > Date.now()) m = Math.min(m, p.bitis - Date.now()); })); return m; })();
    const alt = hasarlar().length ? `${hasarlar().length} yapı hasarlı: onar` : insN && insKalan < 1e15 ? `🔨 İnşaat sürüyor • en yakın ${fmt(insKalan)}` : zvh ? 'Vael bir iz getirdi' : window.__kolHayat() <= 60 ? 'Koloni element bekliyor' : sefHazir ? 'Keşif ekibi döndü: teslim al' : !st.ogr ? 'Yeni! Gezegende koloni kur' : yb ? 'Yeni yapı kurabilirsin' : `${isim(st.cur)} • ${n}/${NP} yapı`;
    oy.insertAdjacentHTML('beforebegin', window.kolKartHtml('Kolonin', alt, { dot: !st.ogr || yb || zvh || sefHazir }));
  }
  function bolgeMujde() { // yeni gezegen = koloniye yeni arsa; oyuncuya bir kez, kısa söylenir
    try { const b = bolgeSay(); if ((v3.bolgeG || 1) >= b || window.__duel) return; v3.bolgeG = b; v3Yaz(); setTimeout(() => { try { toastGoster('Yeni gezegen! Koloni güçlendi.', 'emerald'); } catch (e) { hataKaydi(e); } }, 900); } catch (e) { hataKaydi(e, 'bolge-mujde'); }
  }
  menuSonra('koloni-ana-kart', function () { anaKart(); bolgeMujde(); });

  /* ---------- Öğretici sayfaları ---------- */
  KS.push(['KOLONİ', 'Topladığın elementlerle gezegeninde yapı kurarsın.']);
  const _kc = k2Ciz;
  k2Ciz = function (t) {
    if (ks.i < 5) return _kc.apply(this, arguments);
    const c = G('k2Kanvas'), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 300, 300);
    const g = x.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#1b2a66'); g.addColorStop(1, '#2a1f4d'); x.fillStyle = g; x.fillRect(0, 0, 300, 300);
    for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(255,255,255,${.25 + .5 * ((i * 37) % 10) / 10})`; x.fillRect((i * 71) % 300, (i * 53) % 120, 2, 2); }
    x.textAlign = 'center'; x.textBaseline = 'middle';
    {
      const pal = PAL[0]; x.fillStyle = '#7a3a2e'; x.beginPath(); x.ellipse(150, 330, 300, 100, 0, 0, 7); x.fill();
      cizYapi(x, 'sera', 62, 262, .62, false, t * 1000, pal); cizYapi(x, 'ev', 160, 262, .66, false, t * 1000, pal); cizYapi(x, 'bahce', 256, 266, .5, false, t * 1000, pal);
      cizAvatarOrj(x, 0, 112, 282, 1.3, 1, Math.sin(t) > 0 ? t : 0, t * 1000, false);
      x.fillStyle = '#fcd34d'; x.font = '900 19px Figtree'; x.fillText('Gezegeni sen yaşatırsın', 150, 40);
    }
  };

  /* ---------- Süre dengesi: ilk bölümler rahat, ileride sıkı ---------- */
  /* (koloni-sure kancası kaldırıldı: süre artık tek, düzenli eğriden gelir — js/19 sureHesapla) */

  /* ===== v25: seviyeler, inşaat süreleri, seferler, hikâye (119 Dizisi), Vael ===== */
  const kolAcik = () => { const e = G('kolEkran'); return !!e && e.style.display !== 'none'; };
  const pad2 = n => String(n).padStart(2, '0');
  const fmt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? `${h}:${pad2(m)}:${pad2(s % 60)}` : `${m}:${pad2(s % 60)}`; };
  const fmtDk = m => m >= 60 ? Math.floor(m / 60) + ' sa' + (m % 60 ? ' ' + (m % 60) + ' dk' : '') : m + ' dk';
  const altinYaz = () => { try { hudYenile(); } catch (e) { hataKaydi(e); } try { ayarlariYaz(muzikMotoru.ayarlar); } catch (e) { hataKaydi(e); } v3Yaz(); };
  const SEF = () => { const st = S(); if (!st.sef) st.sef = { yakit: 1, aktif: null, parca: 0, bos: 0 }; return st.sef; };
  const ZV = () => { const st = S(); if (!st.zv || st.zv.log || st.zv.n != null) st.zv = { iz: 0, zs: 0 }; return st.zv; /* iz: alınan iz sayısı, zs: son iz alındığındaki bölüm */ };
  const TIER = [
    { ad: 'Yakın bölge', dk: 10, yakit: 1, kaynak: [4, 6], sans: .35 },
    { ad: 'Uzak vadi', dk: 30, yakit: 1, kaynak: [8, 12], sans: .6 },
    { ad: 'Derin keşif', dk: 90, yakit: 2, kaynak: [20, 28], sans: 1 }
  ];
  const HIKAYE = [
    { b: 'İlk titreşim', m: "İniş sonrası ilk gece sismograf düzenli bir titreşim kaydetti. Rüzgâr değil, fay değil. Hep aynı aralıkla, hep aynı şiddette. Önce cihaz arızası sandık. Değildi." },
    { b: 'Yüz on dokuz', m: "Titreşimin periyodu tam 119 saniye. Kayıtları karşılaştırdım: başka hiçbir gezegende bu kadar düzenli bir sinyal bulunmuyor. Ya da vardı ve kimse saymadı." },
    { b: 'Levha', m: "Keşif ekibi toprağın altında bir metal levha çıkardı. Yüzeyinde 118 hücrelik bir ızgara oyulu. Her hücrede bir elementin işareti var. Yalnızca bir hücre boş." },
    { b: 'Boş hücre', m: "Boş hücrenin sırası 119. Periyodik tablo burada bitmiyor, bir adım daha ileri gidiyor. Levhayı bırakan her kimse, tabloyu bizden fazla biliyordu." },
    { b: 'Spektrum', m: "Alıcıda gürültü sandığımız şey, element spektral çizgilerinin sıralı bir dizisi. Hidrojenden başlıyor, yüz on sekizde kesiliyor. Sonra sessizlik, sonra yeniden başa dönüyor." },
    { b: 'İzler', m: "Kolonin kenarında ağırlıksız bir yürüyüşün izleri var. Toprak basılmamış, yalnızca hafifçe eğilmiş. Birileri bizi izliyor. Saldırgan değil. Sabırlı." },
    { b: 'Vael', m: "Ziyaretçi kendine ad vermedi; biz ona Vael dedik. Ağzı yok, hiç konuşmuyor. Gelir, bir iz bırakır, gider. İzler birbirine uyuyor." },
    { b: 'Hesap', m: "Gezegenlerin yörünge aralıkları tesadüf değil. Oranlar elementlerin atom ağırlıklarıyla örtüşüyor. Bu gezegenler yerleştirilmiş. Yaşanabilir olmaları bir amaçmış." },
    { b: 'Bekleyiş', m: "Vael koloninin binalarına uzun uzun baktı. Sanki sayıyordu. Burayı kuran o değil; yalnızca beklemiş." },
    { b: 'Madde', m: "119. madde doğada bulunmuyor. Yalnızca su, ısı, düzen ve canlı bir topluluğu aynı yerde tutan bir koloninin içinde oluşabiliyor. Yani bu maddeyi biz yapacağız." },
    { b: 'Seçim', m: "İzler yan yana gelince anlam çıktı: dizi tamamlanırsa gezegenler arasında bir kapı açılacak. Ardında ne olduğunu bilen yok. Seçim bizde." },
    { b: 'Coloniks', m: "Madde oluştu: CX, atom numarası 119. Bizim eserimiz. Kapı’nın anahtarı bu. Geriye tek soru kaldı: bu gezegenleri hazırlayan bizi mi bekliyordu, yoksa biz de bir başkasının eksik halkası mıyız?" }
  ];
  /* Vael KONUŞMAZ (kullanıcı kararı): gelir, bir iz bırakır, gider. Her iz bir kez gelir, tekrarı yoktur; on iz 119'un sırrını anlatır. b: hangi bölüm bitince; el: izin yanında bıraktığı element (×6) */
  const IZ = [
    { b: 7, el: 'H', m: ['Bu toprak 119 saniyede bir titriyor. Ses aşağıdan geliyor.', 'This ground trembles every 119 seconds. The sound comes from below.'] },
    { b: 12, el: 'C', m: ['Levhada 119 hücre var. Yüz on sekizi dolu, biri boş.', 'The plate has 119 cells. 118 are full, one is empty.'] },
    { b: 17, el: 'O', m: ['Bu gezegen rastlantı değil. Biri onu yaşanacak hâle getirdi.', 'This planet is no accident. Someone made it fit for life.'] },
    { b: 22, el: 'N', m: ['Yapıların yerleri önceden belliydi. Birileri burayı kurmaya başlamıştı.', 'The building plots were set long ago. Someone had begun to build here.'] },
    { b: 27, el: 'P', m: ['Boş hücrenin adı CX. Tablodaki son element.', 'The empty cell is named CX. The last element of the table.'] },
    { b: 33, el: 'K', m: ['CX doğada yok. Yalnız yaşayan bir kolonide oluşur.', 'CX is not found in nature. It forms only in a living colony.'] },
    { b: 38, el: 'Na', m: ['Sırrın yarısı göletin altında uyuyor.', 'Half of the secret sleeps under the pond.'] },
    { b: 43, el: 'Cl', m: ['Titreşim bir adres. Gökteki 119. Kapı’yı gösteriyor.', 'The pulse is an address. It points to the 119th Gate in the sky.'] },
    { b: 48, el: 'H', m: ['Kapı’ya Öncü-1 gider. Yakıtı: H, N ve O.', 'Pioneer-1 can reach the Gate. Its fuel: H, N and O.'] },
    { b: 53, el: 'O', m: ['Son hücreyi dolduran sensin. Kapı seni bekliyordu.', 'You are the one who fills the last cell. The Gate was waiting for you.'] }
  ];

  /* --- seviye / inşaat --- */
  function aktifInsaat() { let n = 0; Object.values(S().gez).forEach(g => g.plots.forEach(p => { if (p && ((p.bitis && p.bitis > Date.now()) || (!p.born && p.yolda))) n++; })); return n; }
  const ekipMesgul = () => aktifInsaat() >= ekipSayisi();
  function insaatBaslat(p, i) { p.yolda = 0; const dk = p.dk || insaatDk(i); p.bitis = Date.now() + dk * 60000; p.dk = 0; v3Yaz(); try { toastGoster(`${YAPI[p.t].ad} inşaatı başladı: ${fmtDk(dk)}`, 'sky'); } catch (e) { hataKaydi(e); } if (kolAcik()) yenile(); }
  function insaatGucu(topElement) { // bölüm sonu: toplanan elementlere göre aktif inşaatlar kısalır
    const E = ZORLUK.ekonomi, dk = Math.max(E.bolumMin, Math.min(E.bolumMax, Math.round(E.bolumMin + E.bolumK * topElement))); let n = 0; Object.values(S().gez).forEach(g => g.plots.forEach(p => { if (p && p.bitis && p.bitis > Date.now()) { p.bitis -= dk * 60000; n++; } })); if (n) { v3Yaz(); bitisKontrol(); } return n ? dk : 0;
  }
  function bitisKontrol() {
    const st = S(), t = Date.now(); let ch = false;
    Object.keys(st.gez).forEach(gi => st.gez[gi].plots.forEach((p, i) => {
      if (!p) return;
      if (!p.born && !p.bitis && !p.yolda) { p.born = performance.now() - 5000; ch = true; return; } // eski kayıt: anında tamam
      if (!p.born && p.yolda && !p.bitis && !(+gi === st.cur && av.hedefPlot === i)) { insaatBaslat(p, i); return; } // yürüyen karakter yok: sayaç başlasın
      if (p.bitis && p.bitis <= t) {
        p.bitis = 0; ch = true;
        if (!p.born) { p.born = performance.now(); try { toastGoster(`${YAPI[p.t].ad} tamamlandı!`, 'emerald'); } catch (e) { hataKaydi(e); } if (kolAcik() && +gi === view) patla(POS[i].x, POS[i].y); try { KM.stinger(2); avSoz('insa'); KolSes.olay('yap', p.t); tabelaIpucu(); } catch (e) { hataKaydi(e); } return; }
        p.lv = lvOf(p) + 1; try { toastGoster(p.t === 'ev' && window.EV_AD && EV_AD[p.lv] ? `Ev Sv ${p.lv}: ${EV_AD[p.lv]}` : `${YAPI[p.t].ad} Seviye ${p.lv} oldu`, 'emerald'); } catch (e) { hataKaydi(e); } if (kolAcik() && +gi === view) patla(POS[i].x, POS[i].y); try { avSoz('yuk'); KolSes.olay('yuk'); } catch (e) { hataKaydi(e); }
      }
    }));
    if (ch) { v3Yaz(); try { tamamKontrol(); } catch (e) { hataKaydi(e); } if (kolAcik()) yenile(); if (oyunDurumu.aktifEkran === 'splash') { try { menuYenile(); } catch (e) { hataKaydi(e); } } }
    return ch;
  }
  /* Altın yetmezse: oyuncuya isteğe bağlı teklif (zorunlu değil). */
  window.adTeklif = function (eksik) {
    const g = ZORLUK.ekonomi.reklamAltin * (Date.now() < v3.gecis ? 2 : 1), v = (v3.rek && v3.rek.t === new Date().toISOString().slice(0, 10)) ? v3.rek.n : 0;
    if (v >= ZORLUK.ekonomi.reklamGun) return toastGoster(t(`${eksik} altın eksik. Bölüm oyna.`, `${eksik} gold short. Play a level.`), 'amber');
    const d = document.createElement('div'); d.id = 'adTeklif'; d.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(6,6,26,.7);display:flex;align-items:center;justify-content:center;padding:20px';
    d.innerHTML = `<div class="card" style="max-width:300px;width:100%;text-align:center"><div class="h2" style="margin-bottom:4px">${t(eksik + ' altın eksik', eksik + ' gold short')}</div><div class="sub" style="margin-bottom:10px">${t(`Bölüm oyna ya da reklam izle. Bugün ${ZORLUK.ekonomi.reklamGun - v} hakkın var.`, `Play levels or watch an ad. ${ZORLUK.ekonomi.reklamGun - v} left today.`)}</div><button class="btn btn-pri" id="adTeklifEvet" style="width:100%">${t('Reklam izle +' + g, 'Watch ad +' + g)}</button><button class="btn" id="adTeklifHayir" style="width:100%;margin-top:8px">${t('Vazgeç', 'No thanks')}</button></div>`;
    document.body.appendChild(d);
    d.querySelector('#adTeklifHayir').onclick = () => d.remove();
    d.querySelector('#adTeklifEvet').onclick = () => { d.remove(); const a0 = oyunDurumu.altin, t0 = Date.now(); try { reklamIzle(); } catch (e) { hataKaydi(e, 'ad-teklif'); }
      const iz = setInterval(() => { const f = oyunDurumu.altin - a0; if (f <= 0) { if (Date.now() - t0 > 9e4) clearInterval(iz); return; } clearInterval(iz); if (!kolAcik() || document.getElementById('adTeklif')) return; if (plotModal) plotCiz(); if (eksik > f) adTeklif(eksik - f); }, 400); }; // hâlâ eksikse kalan tutarla yeniden sorar
  };
  /* Yükseltme YALNIZ element ister (ZORLUK.yukselt): elementler ev dolabından düşer. Açılış: yükseltmenin bölümü bitince. */
  const YK = ZORLUK.yukselt, yukB = (t, lv) => YK[t].b[lv - 1], yukAcik = (t, lv, z) => !!window.__kademeHepsi || Math.max(v3.zirve || 0, z || 0) >= yukB(t, lv);
  const elDolap = () => { try { return window.__evIc ? window.__evIc.E().dolap : {}; } catch (e) { return {}; } };
  const elMal = (t, lv) => { const n = YK.adet[lv - 1] - (S().avatar === 5 ? 1 : 0); return YK[t].els[lv - 1].map(x => [x, n]); }; // lv = şimdiki seviye
  const elEksik = (t, lv, ek) => { const d = elDolap(); return elMal(t, lv).map(([x, n]) => [x, n, Math.max(0, n - (d[x] || 0) - ((ek && ek[x]) || 0))]); };
  const yukUygun = q => !!(q && q.born && !q.bitis && !q.hasar && !donuk(q.t) && YK[q.t] && lvOf(q) < 5);
  /* hazır yükseltme: bölümü bitmiş ve elementleri tamam olan ilk yapı. ek: henüz dolaba girmemiş bölüm kazancı, z: biten bölüm */
  const yukHazir = (ek, z) => GZ(S().cur).plots.map((q, i) => ({ q, i })).filter(({ q }) => yukUygun(q) && yukAcik(q.t, lvOf(q), z) && elEksik(q.t, lvOf(q), ek).every(e => !e[2])).map(({ q, i }) => ({ i, t: q.t, lv: lvOf(q) })).sort((a, b) => yukB(a.t, a.lv) - yukB(b.t, b.lv))[0] || null;
  /* bölümün hedef çifti: 1) takvimde bu bölüme yazılı yükseltme 2) bölümü geçmiş ama elementi hâlâ eksik yükseltme (js/37y akıllı hedef) */
  window.kolonYukPlan = b => {
    const P = GZ(S().cur).plots, bul = t => P.find(q => q && q.t === t && q.born), ver = (t, plan, i) => ({ t, el: YK[t].els[i].slice(), ad: YAPI[t].ad, plan });
    for (const t of SIRA) { const k = YK[t].b.indexOf(b); if (k >= 0) { const q = bul(t), d = elDolap(); if (q && lvOf(q) > k + 1) return null; for (let i = q ? lvOf(q) - 1 : 0; i < k; i++) if (YK[t].els[i].some(x => (d[x] || 0) < YK.adet[i])) return ver(t, 1, i); /* geride kalan önce eksik seviyesinin elementini alır */ return ver(t, 1, k); } }
    const g = P.filter(q => yukUygun(q) && yukB(q.t, lvOf(q)) < b && elEksik(q.t, lvOf(q)).some(e => e[2])).sort((x, y) => yukB(x.t, lvOf(x)) - yukB(y.t, lvOf(y)))[0];
    return g ? ver(g.t, 0, lvOf(g) - 1) : null;
  };
  /* Eski kayıt (27 Ara: yükseltmeler yeni element ister): açılmış ama yapılmamış yükseltmelerin yeni elementleri bir kez dolaba konur, kimse geriye düşmez. İlk koloni açılışında çalışır. */
  window.elYeniTakvim = () => { if (v3.elY) return; const d = elDolap(); v3.elY = 1; GZ(S().cur).plots.forEach(q => { if (q && q.born && YK[q.t] && lvOf(q) < 5 && !q.bitis && (v3.zirve || 0) >= yukB(q.t, lvOf(q))) elMal(q.t, lvOf(q)).forEach(([x, n]) => { d[x] = Math.max(d[x] || 0, n); }); }); v3Yaz(); };
  window.kolonYukselt = function (gi, i) {
    const st = S(), p = st.gez[gi] && st.gez[gi].plots[i]; if (!p || !p.born || (p.bitis && p.bitis > Date.now())) return;
    const lv = lvOf(p); if (lv >= 5) return toastGoster('Bu yapı en üst seviyede', 'sky');
    if (p.hasar) return toastGoster('Önce yapıyı onar', 'amber');
    if (donuk(p.t)) return toastGoster(olDonMetin(), 'sky');
    const y = YAPI[p.t], dk = Math.round(yukDk(lv) * (st.avatar === 3 ? .8 : 1));
    if (!yukAcik(p.t, lv)) return toastGoster(`Bölüm ${yukB(p.t, lv)} bitince açılır`, 'sky');
    const elE = elEksik(p.t, lv).filter(q => q[2] > 0); if (elE.length) return toastGoster(elYokYazi(elE.map(q => [q[0], elDolap()[q[0]] || 0])), 'amber');
    if (dk > 0 && ekipMesgul()) return toastGoster(`Ekip meşgul (${aktifInsaat()}/${ekipSayisi()}). Birini hızlandır.`, 'amber');
    { const dl = elDolap(); elMal(p.t, lv).forEach(([x, n]) => { dl[x] = Math.max(0, (dl[x] || 0) - n); }); }
    if (dk <= 0) { p.lv = lv + 1; if (kolAcik() && +gi === view) patla(POS[i].x, POS[i].y); try { KM.stinger(2); } catch (e) { hataKaydi(e); } toastGoster(`${y.ad} Seviye ${p.lv} oldu`, 'emerald'); try { tamamKontrol(); avSoz('yuk'); KolSes.olay('yuk'); } catch (e) { hataKaydi(e); } }
    else { p.bitis = Date.now() + dk * 60000; toastGoster(`${y.ad} yükseltiliyor: ${dk} dk`, 'sky'); }
    v3Yaz(); yenile();
  };
  window.kolonHizla = function (gi, i, mod) {
    const st = S(), p = st.gez[gi] && st.gez[gi].plots[i]; if (!p || !p.bitis) return; const kalan = p.bitis - Date.now(); if (kalan <= 0) return bitisKontrol();
    if (mod === 'altin') { const c = hizlaAltin(kalan); if (oyunDurumu.altin < c) return toastGoster(`${c - oyunDurumu.altin} altın eksik`, 'amber'); oyunDurumu.altin -= c; p.bitis = Date.now(); altinYaz(); bitisKontrol(); }
    else { if (rekKalan() <= 0) return toastGoster('Bugünlük reklam hakkın bitti', 'amber'); reklamGoster('HIZLANDIR', () => { p.bitis -= 15 * 60000; S().rg.n++; v3Yaz(); bitisKontrol(); yenile(); }, 5); }
  };
  function iskeleCiz(x, px, py, s, ts, bitis) {
    x.save(); x.translate(px, py); x.scale(s, s); x.strokeStyle = '#d6a14a'; x.lineWidth = 3; x.lineCap = 'round';
    [-46, 46].forEach(ux => { x.beginPath(); x.moveTo(ux, 0); x.lineTo(ux, -84); x.stroke(); });
    for (let k = 0; k < 3; k++) { const yy = -16 - k * 26; x.lineWidth = 3; x.beginPath(); x.moveTo(-46, yy); x.lineTo(46, yy); x.stroke(); x.lineWidth = 1.5; x.beginPath(); x.moveTo(-46, yy); x.lineTo(46, yy - 26); x.stroke(); }
    x.fillStyle = 'rgba(8,8,30,.82)'; x.beginPath(); x.roundRect(-32, -112, 64, 19, 8); x.fill(); x.fillStyle = '#fde68a'; x.font = '700 12px Figtree,sans-serif'; x.textAlign = 'center'; x.fillText(fmt(bitis - Date.now()), 0, -98);
    const f = Math.sin(ts / 110); x.fillStyle = `rgba(255,${190 + 40 * f},90,.95)`; x.fillRect(-12 + 22 * Math.sin(ts / 380), -40 + 7 * f, 3, 3); x.fillRect(14 - 18 * Math.sin(ts / 520), -58 + 5 * f, 2.5, 2.5);
    x.restore();
  }
  function lvRozet(x, px, py, s, lv, b) {
    const k = Math.max(.85, s), w = 27 * k, h = 13 * k; x.save(); x.translate(px + 34 * s * b, py + 5 * s * (b || 1.8)) /* serada ortada: kapıyı kapatmaz */; const g = x.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, 'rgba(30,36,50,.94)'); g.addColorStop(1, 'rgba(12,15,24,.94)'); x.fillStyle = g; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 3 * k); x.fill(); x.strokeStyle = lv >= 5 ? 'rgba(94,234,212,.95)' : 'rgba(240,200,120,.8)'; x.lineWidth = 1; x.stroke();
    x.fillStyle = lv >= 5 ? '#99f6e4' : '#ffdf9a'; x.font = `800 ${8.6 * k}px Figtree,sans-serif`; x.textAlign = 'center'; x.fillText('Sv ' + lv, 0, 3 * k); x.restore();
  }
  function yapiSatirHtml(i) {
    const st = S(), gez = GZ(view), t0 = Date.now(), p = gez.plots[i]; if (!p || (!p.born && !p.bitis)) return '';
    { const y = YAPI[p.t], lv = lvOf(p), yap = p.bitis && p.bitis > t0;
      const pips = [1, 2, 3, 4, 5].map(k => `<i style="display:inline-block;width:9px;height:9px;border-radius:50%;margin-left:3px;background:${k <= lv ? 'var(--sun)' : 'rgba(255,255,255,.18)'}"></i>`).join('');
      let sag = '', alt = '';
      if (yap) { const kalan = p.bitis - t0, c = hizlaAltin(kalan);
        sag = `<div style="text-align:right;flex:none"><div class="sub">${p.born ? 'Yükseltme' : 'İnşaat'}</div><b data-bt="${p.bitis}">${fmt(kalan)}</b></div>`;
        alt = `<div class="kol-al"><button class="btn-sec" onclick="kolonHizla(${view},${i},'altin')">${IC.coin} ${c ? c + ' altın: bitir' : 'Ücretsiz bitir'}</button><button class="btn-ion" onclick="kolonHizla(${view},${i},'reklam')">${IC.ad} −15 dk</button></div>`;
      } else if (donuk(p.t)) { sag = `<div class="sub" style="margin-top:6px;color:#bfe6ff">${olDonMetin()}</div>`;
      } else if (p.hasar === 2) { const L = onarEl(p.t), tam = L.every(q => !q[2]);
        sag = `<div class="sub" style="margin-top:6px;color:#fca5a5">Hasarlı: bonusu durdu.</div><div class="yukEl">${L.map(([x, n, e0]) => tupHtml(x, { n: n - e0, gerek: n, kls: 'tupBuyuk' })).join('')}</div><button class="${tam ? 'btn-pri' : 'btn-sec'}" style="display:flex;align-items:center;justify-content:center;width:100%;max-width:none;height:44px;margin-top:8px;font-size:17px;${tam ? '' : 'opacity:.7'}" onclick="kolonOnar(${view},${i})">Onar</button>`;
      } else if (p.hasar) { const om = onarMal(p.t) * 3;
        sag = `<div class="sub" style="margin-top:6px;color:#fca5a5">Hasarlı: bonusu durdu.</div><button class="${oyunDurumu.altin >= om ? 'btn-pri' : 'btn-sec'}" style="display:flex;align-items:center;justify-content:center;width:100%;max-width:none;height:44px;margin-top:6px;font-size:17px" onclick="kolonOnar(${view},${i})">Onar • ${om} altın</button>`;
      } else if (lv >= 5) sag = '<span class="sub" style="color:var(--sun);flex:none">En üst seviye</span>';
      else if (!yukAcik(p.t, lv)) sag = `<div class="sub" style="margin-top:6px">Sv ${lv + 1}: Bölüm ${yukB(p.t, lv)} bitince açılır</div>`;
      else { const dk = Math.round(yukDk(lv) * (st.avatar === 3 ? .8 : 1)), L = elEksik(p.t, lv), tam = L.every(q => !q[2]);
        sag = `<div class="yukEl">${L.map(([x, n, e0]) => tupHtml(x, { n: n - e0, gerek: n, kls: 'tupBuyuk' })).join('')}${dk ? `<em>${dk} dk</em>` : ''}</div><button class="${tam ? 'btn-pri' : 'btn-sec'}" style="display:flex;align-items:center;justify-content:center;width:100%;max-width:none;height:44px;margin-top:8px;font-size:17px;${tam ? '' : 'opacity:.7'}" onclick="kolonYukselt(${view},${i})">Yükselt</button>`; }
      return `<div class="card kol-yapi" style="margin:0 0 8px;display:block"><div style="min-width:0"><div class="rowx" style="justify-content:space-between;gap:6px"><b>${y.ad}</b><span>${pips}</span></div><div class="sub">Seviye ${lv}</div><div class="sub" style="color:#86efac">${y.perk(lv)}</div>${p.t === 'ev' && lv < 5 && window.EV_SV ? `<div class="sub" style="color:var(--sun)">Sv ${lv + 1}: ${EV_SV[lv + 1]}</div>` : ''}</div>${sag}${alt}</div>`;
    }
  }
  /* ===== arazide kurma: boş arsadaki ➕ ve kurulu yapıya dokununca pencere açılır (alttaki liste sadeleşti) ===== */
  let plotModal = null; // {tip:'bos'|'yapi', i}
  function yapiKarti(t, pi) {
    const st = S(), y = YAPI[t], c = sayi(t), mal = maliyet(t, c), var_ = st.depo[y.kat], yeter = var_ >= mal, kt = KAT[y.kat], noksan = yeter ? 0 : mal - var_;
    return `<div class="card kol-yapi" style="margin:0 0 8px"><div class="kol-mini"><canvas width="112" height="112" data-t="${t}"></canvas></div><div style="flex:1;min-width:0"><div class="rowx" style="justify-content:space-between;gap:6px"><b>${y.ad}</b><span class="sub">${c ? c + ' adet' : ''}</span></div><div class="sub">${y.perk(c + 1)}</div><div class="sub" style="color:${kt.renk}">${y.ipucu}</div></div><button class="${yeter ? 'btn-pri' : 'btn-sec'}" style="${yeter ? '' : 'opacity:.7'}" onclick="kolonKurPlot('${t}',${pi})"><span style="display:block;line-height:1.1">${yeter && oyunDurumu.altin >= ucretKur(t, c) ? 'Kur' : 'Eksik'}</span><span style="display:block;font-size:11px;opacity:.85">${ucretKur(t, c)} altın</span></button><div class="sub" style="width:100%;margin-top:2px">⏱ İnşaat süresi: ${fmtDk(Math.max(1, Math.round(insaatDk(GZ(S().cur).plots.filter(Boolean).length) * (st.avatar === 3 ? .8 : 1))))}</div>${noksan ? `<div class="kol-al"><div class="sub" style="width:100%;color:var(--sun)">${noksan} ${kt.ad} eksik</div><button class="btn-sec" onclick="kolonAl('${y.kat}',${noksan},'altin')">${IC.coin} ${noksan * FIYAT} altınla al</button><button class="btn-ion" onclick="kolonAl('${y.kat}',${noksan},'reklam')">${IC.ad} Reklam izle +${REKL}</button></div>` : ''}</div>`;
  }
  const siradakiYapi = () => SIRA.map(t => [t, ZORLUK.kilit['yapi_' + t]]).filter(a => a[1] && !KA('yapi_' + a[0])).sort((a, b) => a[1] - b[1])[0];
  const ekipBanner = () => { const n = aktifInsaat(), e = ekipSayisi(); return `<div class="sub" style="margin:4px 0 8px;color:${n >= e ? '#fca5a5' : '#86efac'}">🔨 İnşaat ekibi: ${n}/${e} çalışıyor${n >= e ? ' • yeni iş için birini hızlandır ya da bir bölüm oyna (her bölüm inşaatları kısaltır)' : ''}</div>`; };
  function plotIcerik() {
    if (!plotModal) return ''; const st = S(), gez = GZ(st.cur);
    if (plotModal.tip === 'bos') { if (gez.plots[plotModal.i]) { plotModal = null; return ''; } return `<div class="h2" style="margin:0 0 2px">Ne kuralım?</div>${ekipBanner()}<div class="sub" style="margin-bottom:8px">Bu arsaya bir yapı seç. Karakterin gidip kurar.</div><div id="plotMsj" class="sub" style="color:#fca5a5;min-height:0"></div>` + SIRA.filter(t => KA('yapi_' + t) && !turDolu(t) && (!slotMu() || SLOT_T[plotModal.i] === t)).map(t => yapiKarti(t, plotModal.i)).join('') + (slotMu() ? [] : SIRA.filter(t => !KA('yapi_' + t))).map(t => `<div class="card" data-noemoji="1" style="opacity:.55;margin:4px 0;display:flex;align-items:center;gap:8px">${window.svgIk ? svgIk('lock', 18) : ''}<span><b>${YAPI[t].ad}</b> <span class="sub">• Bölüm ${ZORLUK.kilit['yapi_' + t]} bitince açılır</span></span></div>`).join('') + `<button class="btn-sec" style="width:100%;height:42px" onclick="kolModalKapat()">Kapat</button>`; }
    if (plotModal.tip === 'kart') { const K = { sefer: ['🧭 Keşif seferleri', seferHtml], eylem: ['🕊 Sessiz köşe', eylemHtml] }[plotModal.f]; if (!K) { plotModal = null; return ''; } return `<div class="h2" style="margin:0 0 8px">${K[0]}</div>${K[1]()}<button class="btn-sec" style="width:100%;height:42px;margin-top:10px" onclick="kolModalKapat()">Kapat</button>`; }
    const p = gez.plots[plotModal.i]; if (!p || (!p.born && !p.bitis)) { plotModal = null; return ''; }
    return `<div class="h2" style="margin:0 0 6px">${YAPI[p.t].ad}${p.born ? '' : ' (inşaat)'}</div>${p.t === 'panel' && !p.bitis ? '' : ekipBanner()}${yapiSatirHtml(plotModal.i)}${p.t === 'ev' && p.born ? `<button class="btn-pri" style="width:100%;height:44px;margin-bottom:8px" onclick="evGir(${plotModal.i})">🏠 Eve gir</button>` : ''}${p.t === 'sera' && p.born ? `<button class="btn-pri" style="width:100%;height:44px;margin-bottom:8px" onclick="seraGir(${plotModal.i})">Sera içine gir</button>` : ''}${yapiAdim(p)}<button class="btn-sec" style="width:100%;height:42px" onclick="kolModalKapat()">Kapat</button>`;
  }
  /* yapı penceresi: bu yapının evde/lab'da karşılığı (birbirine bağlı işler) */
  function yapiAdim(p) {
    if (!p.born || !window.__evIc) return ''; const e = __evIc.E(), en = window.dilAl && dilAl() === 'en', b = (tr, eng, k) => `<button class="btn-pri" style="width:100%;height:44px;margin-bottom:8px" onclick="kolModalKapat();evdeGit('${k}')">${en ? eng : tr}</button>`;
    if (p.t === 'kule' && (e.su | 0) < 20) return b('Su üret', 'Make water', 'dolap');
    if (p.t === 'bahce' && window.pinSarjHtml) return b('Pin’i şarj et', 'Charge Pin', 'sarj');
    return '';
  }
  window.kolonEveGit = k => { kolonAc(); setTimeout(() => { try { if (kolAcik()) evdeGit(k); } catch (e) { hataKaydi(e, 'kolon-eve-git'); } }, 600); };
  window.evdeGit = k => { const i = GZ(S().cur).plots.findIndex(q => q && q.t === 'ev' && q.born); if (i < 0) return toastGoster('Önce bir ev kur', 'amber'); evIcAc(i); setTimeout(() => { try { git(k); } catch (e) { hataKaydi(e, 'evde-git'); } }, 350); };
  function plotCiz() { const h = plotIcerik(); if (!h) { const m = G('kolModal'); if (m) m.style.display = 'none'; return; } const m = G('kolModal'), kt = m && m.firstElementChild, sy = kt ? kt.scrollTop : 0; plotCizIc = true; modal(h); plotCizIc = false; const k2 = m.firstElementChild; if (k2) k2.scrollTop = sy; document.querySelectorAll('#kolModal canvas[data-t]').forEach(c => { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 112, 112); minikBir(c, x); }); }
  window.plotAc = function (i) { plotModal = { tip: 'bos', i }; plotCiz(); };
  window.yapiAc = function (i) { plotModal = { tip: 'yapi', i }; plotCiz(); };
  window.kartAc = function (f) { plotModal = { tip: 'kart', f }; plotCiz(); };
  window.evGir = function (i) { plotModal = null; kolModalKapat(); girEv(i); };
  window.kolonKurPlot = function (t, pi) {
    const st = S(), y = YAPI[t], mal = maliyet(t, sayi(t));
    if (st.depo[y.kat] < mal) { const e = G('plotMsj'); if (e) e.textContent = `${mal - st.depo[y.kat]} ${KAT[y.kat].ad} eksik. Aşağıdaki "altınla al" ya da reklamla tamamla.`; return; }
    { const uc = ucretKur(t, sayi(t)); if (oyunDurumu.altin < uc) return adTeklif(uc - oyunDurumu.altin); }
    if (ekipMesgul()) { const e = G('plotMsj'); if (e) e.textContent = `Ekip meşgul (${aktifInsaat()}/${ekipSayisi()}). Birini hızlandır.`; return; }
    plotModal = null; kolModalKapat(); window.kolonKur(t, pi);
  };
  function kisayolHtml() { // alt çubukta olmayanlar: sahnedeki nesnelere kısa yol
    return `<div class="sub" style="margin:10px 0 4px">Kısa yollar</div><div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px"><button class="btn-sec" style="height:46px;display:flex;align-items:center;justify-content:center;gap:6px;font-size:13px" onclick="kolCekmeceKapat();teleskopKisayol()">${window.svgIk ? svgIk('star', 18) : ''}Teleskop</button><button class="btn-sec" style="height:46px;display:flex;align-items:center;justify-content:center;gap:6px;font-size:13px" onclick="kolCekmeceKapat();tabelaAc()">${window.svgIk ? svgIk('sign', 18) : ''}Tabela</button></div>`;
  }
  /* Günlük penceresinin satırları (js/37zz6); Teleskop ve Tabela sahnedeki nesnelerinden açılır */
  window.kolGunlukSatir = () => [{ ik: 'compass', ad: 'Sefer', fn: "kartAc('sefer')", nokta: /Sefer döndü/.test(seferHtml()) }, { ik: 'heart', ad: 'Hatıralar', fn: 'hatiraAc()', nokta: !!(window.hatiraYeni && window.hatiraYeni()) }, { ik: 'scroll', ad: 'Kayıt', fn: 'kayitAc()', nokta: hasarlar().length > 0 }];
  window.kolCekmeceAc = () => { const c = G('kolCek'); if (c) { c.classList.add('ac'); yenile(); } };
  window.kolCekmeceKapat = () => { const c = G('kolCek'); if (c) c.classList.remove('ac'); };
  function ipucuHtml() { const st = S(), bos = GZ(st.cur).plots.filter((p, j) => !p && plotAcikMi(j)).length, yap = GZ(st.cur).plots.filter(p => p && p.born).length; return `<div class="sub" style="text-align:center;padding:10px 6px;line-height:1.5">➕ ${bos ? 'Boş arsaya dokun: yapı kur.' : 'Tüm arsalar dolu.'}${yap ? ' Yapıya dokun: yükselt.' : ''}</div>`; }
  function yapilarimHtml() {
    const gez = GZ(view), rows = gez.plots.map((p, i) => yapiSatirHtml(i)).filter(Boolean);
    if (!rows.length) return '';
    return `<div class="h2" style="font-size:15px;margin:10px 2px 6px">Yapıların • Gelişim ${toplamLv(view)}/${HEDEF_LV(view)}</div>` + rows.join('');
  }

  /* --- modal --- */
  let plotCizIc = false;
  function modal(html) { const m = G('kolModal'); if (!m) return; if (!plotCizIc) plotModal = null; m.innerHTML = `<div class="card" style="width:100%;max-width:352px;max-height:88%;overflow-y:auto;padding:14px;border-color:var(--sun)">${html}</div>`; m.style.display = 'flex'; }
  window.kolModalKapat = function () { plotModal = null; const m = G('kolModal'); if (m) m.style.display = 'none'; yenile(); };
  function hikayeModal(i, yeni) {
    const h = HIKAYE[i]; modal(`<div class="sub" style="color:var(--sun)">${yeni ? 'Yeni kayıt' : 'Kayıt'} ${i + 1}/${HIKAYE.length}</div><div class="h2" style="margin:4px 0 8px">${h.b}</div><div style="line-height:1.5">${h.m}</div><button class="btn-pri" style="width:100%;height:44px;margin-top:12px" onclick="kolModalKapat()">Tamam</button>`);
  }
  window.kolHikaye = i => hikayeModal(i, true);
  window.kayitAc = function () {
    const sf = SEF(); const list = HIKAYE.map((h, i) => i < sf.parca ? `<div style="margin:8px 0;padding-top:8px;border-top:1px solid rgba(255,255,255,.1)"><b style="color:var(--sun)">${i + 1}. ${h.b}</b><div class="sub" style="line-height:1.45;color:#e5e7eb">${h.m}</div></div>` : `<div class="sub" style="margin:8px 0;padding-top:8px;border-top:1px solid rgba(255,255,255,.1)">${i + 1}. Kilitli: sefere çık</div>`).join('');
    modal(`<div class="h2" style="margin:0 0 2px">Kayıt defteri</div><div class="sub">119 Dizisi • ${sf.parca}/${HIKAYE.length} kayıt</div>${izHtml()}${list}${kapHtml()}${satirHtml()}<button class="btn-pri" style="width:100%;height:44px;margin-top:10px" onclick="kolModalKapat()">Kapat</button>`);
  };
  function kayitHtml() { const sf = SEF(); return `<div class="card rowx" style="justify-content:space-between;gap:8px;margin-top:6px"><div style="min-width:0"><b>Kayıt defteri</b><div class="sub">119 Dizisi • ${sf.parca}/${HIKAYE.length} kayıt • ${kapSayi()} not</div></div><button class="btn-sec" onclick="kayitAc()">Oku</button></div>`; }

  /* --- seferler --- */
  function seferHtml() {
    const sf = SEF(), t0 = Date.now(); let g = '';
    if (sf.aktif) { const T = TIER[sf.aktif.tip], kalan = sf.aktif.bitis - t0;
      if (kalan > 0) g = `<div class="rowx" style="justify-content:space-between"><b>Keşif seferi: ${T.ad}</b><b data-bt="${sf.aktif.bitis}">${fmt(kalan)}</b></div><div class="sub">Ekip bilinmeyen bölgede. Döndüğünde kaynak ve gizemli kayıtlar getirir.</div><div class="kol-al"><button class="btn-sec" onclick="kolonSeferHizla('altin')">${IC.coin} ${Math.max(4, Math.ceil(kalan / 60000) * 2)} altın: bitir</button><button class="btn-ion" onclick="kolonSeferHizla('reklam')">${IC.ad} −15 dk</button></div>`;
      else g = `<b>Sefer döndü!</b><div class="sub">Ekip bir şey buldu.</div><button class="btn-pri" style="width:100%;height:44px;margin-top:6px" onclick="kolonSeferAl()">Teslim al</button>`;
    } else g = `<div class="rowx" style="justify-content:space-between"><b>Keşif seferleri</b><span class="sub">Yakıt ${sf.yakit}/3 • bölüm bitirince +1</span></div><div class="sub" style="margin-bottom:2px">Bilinmeyen bölgeye ekip gönder: kaynak ve gizemli kayıtlar bulur.</div>` + TIER.map((T, i) => `<button class="${sf.yakit >= T.yakit ? 'btn-pri' : 'btn-sec'}" style="width:100%;margin-top:6px;height:auto;min-height:40px;padding:8px 12px;${sf.yakit >= T.yakit ? '' : 'opacity:.6'}" onclick="kolonSefer(${i})"><span style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>${T.ad}</b><span style="font-size:12px">${fmtDk(T.dk)} • ${T.yakit} yakıt</span></span></button>`).join('');
    return `<div class="card" style="margin-top:6px">${g}</div>`;
  }
  window.kolonSefer = function (i) {
    const sf = SEF(), T = TIER[i]; if (sf.aktif) return; if (sf.yakit < T.yakit) return toastGoster('Yakıt yok: bir bölüm bitir (+1 yakıt)', 'amber');
    sf.yakit -= T.yakit; sf.aktif = { tip: i, bitis: Date.now() + Math.round(T.dk * (S().avatar === 1 ? .85 : 1) * 60000) }; v3Yaz(); toastGoster(`${T.ad} seferi yola çıktı (${fmtDk(T.dk)})`, 'sky'); yenile();
  };
  window.kolonSeferHizla = function (mod) {
    const sf = SEF(), a = sf.aktif; if (!a) return; const kalan = a.bitis - Date.now(); if (kalan <= 0) return;
    if (mod === 'altin') { const c = Math.max(4, Math.ceil(kalan / 60000) * 2); if (oyunDurumu.altin < c) return toastGoster(`${c - oyunDurumu.altin} altın eksik`, 'amber'); oyunDurumu.altin -= c; a.bitis = Date.now(); altinYaz(); yenile(); }
    else { if (rekKalan() <= 0) return toastGoster('Bugünlük reklam hakkın bitti', 'amber'); reklamGoster('HIZLANDIR', () => { a.bitis -= 15 * 60000; S().rg.n++; v3Yaz(); yenile(); }, 5); }
  };
  function parcaVer() { const sf = SEF(); if (sf.parca >= HIKAYE.length) return -1; return sf.parca++; }
  window.kolonSeferAl = function () {
    const st = S(), sf = SEF(), a = sf.aktif; if (!a || a.bitis > Date.now()) return;
    const T = TIER[a.tip], r = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
    const n1 = Math.round(r(T.kaynak[0], T.kaynak[1]) * (st.avatar === 4 ? 1.15 : 1)); const satir = [`+${n1} altın`]; oyunDurumu.altin += n1;
    { const eb = esyaVer(a.tip === 2 ? .5 : a.tip === 1 ? .3 : .15); if (eb) satir.push('Eşya: ' + eb.ad); }
    sf.aktif = null; let parca = -1;
    if (sf.parca < HIKAYE.length && (Math.random() < T.sans || (sf.bos || 0) >= 2)) { parca = parcaVer(); sf.bos = 0; } else sf.bos = (sf.bos || 0) + 1;
    altinYaz();
    modal(`<div class="h2" style="margin:0 0 6px">Sefer tamamlandı</div><div class="sub">${T.ad}</div>${satir.map(l => `<div class="kol-gel"><span>Bulunan</span><b>${l}</b></div>`).join('')}${parca >= 0 ? '<div class="sub" style="color:var(--sun);margin-top:8px">Ekip gizemli bir kayıt buldu.</div>' : ''}<button class="btn-pri" style="width:100%;height:44px;margin-top:12px" onclick="${parca >= 0 ? `kolHikaye(${parca})` : 'kolModalKapat()'}">${parca >= 0 ? 'Kaydı oku' : 'Tamam'}</button>`);
    yenile();
  };

  const gunNo = () => Math.floor(Date.now() / 864e5);

  /* --- Vael: ziyaretçi ve diyalog --- */
  const yapiSayisi = () => Object.values(S().gez).reduce((n, g) => n + g.plots.filter(p => p && p.born).length, 0);
  /* sıradaki iz: bölümü geçilmiş olmalı ve son izden bu yana en az bir bölüm bitmeli (eski oyuncuda izler yığılmaz) */
  const zvSira = zr => { const zv = ZV(), n = zv.iz || 0, q = IZ[n]; return q && zr >= q.b && (zr > (zv.zs || 0) || zr >= 60) && (yapiSayisi() >= 2 || zr >= IZ[9].b) ? q : null; };
  /* bu gelişte kaç iz: normalde 1. Geç kalan oyuncuda son izden sonra kalanlar 60. bölüme yetişecek kadar birlikte gelir: Kapı'da kimse takılmaz */
  const zvAdet = zr => zr > IZ[9].b ? Math.max(1, IZ.length - (ZV().iz || 0) - Math.max(0, 59 - zr)) : 1;
  window.vaelDurum = () => ZV();
  const zvBekle = () => !!zvSira(v3.zirve || 0);
  let zvGit = 0; // iz alındı: Vael yükselip kaybolur
  function cizVael(x, px, py, s, ts, al) {
    const bob = Math.sin(ts / 700) * 3 * s; x.save(); x.globalAlpha = al; x.translate(px, py + bob); x.scale(s, s);
    const g = x.createRadialGradient(0, -48, 4, 0, -48, 58); g.addColorStop(0, 'rgba(45,212,191,.30)'); g.addColorStop(1, 'rgba(45,212,191,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, -48, 58, 0, 7); x.fill();
    x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(0, 2 - bob / s, 15, 4, 0, 0, 7); x.fill();
    const cg = x.createLinearGradient(0, -80, 0, 0); cg.addColorStop(0, '#34306f'); cg.addColorStop(1, '#0d0e2e'); x.fillStyle = cg; x.beginPath(); x.moveTo(-5, -74); x.quadraticCurveTo(-17, -40, -15, 0); x.lineTo(15, 0); x.quadraticCurveTo(17, -40, 5, -74); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(94,234,212,.7)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(0, -68); x.lineTo(0, -6); x.stroke(); x.beginPath(); x.moveTo(-6, -50); x.quadraticCurveTo(0, -44, 6, -50); x.stroke();
    x.fillStyle = '#dcd9ff'; x.beginPath(); x.ellipse(0, -83, 6.5, 10.5, 0, 0, 7); x.fill();
    const gl = .7 + .3 * Math.sin(ts / 300); x.fillStyle = `rgba(45,212,191,${gl})`; x.fillRect(-3.8, -85, 1.9, 5.5); x.fillRect(1.9, -85, 1.9, 5.5);
    for (let k = 0; k < 3; k++) { const a = ts / 900 + k * 2.1; x.fillStyle = 'rgba(94,234,212,.85)'; x.fillRect(Math.cos(a) * 22 - 2, -50 + Math.sin(a) * 11 - 2, 4, 4); }
    x.restore();
  }
  /* on parçalı taş levha: bulunan parçalar ışır, ortadaki boş hücre hepsi bulununca CX olur. birles: parçalar ortaya toplanır (js/37zz9d) */
  window.vaelLevha = function (n, yeni, birles) {
    const yn = i => i === yeni || (yeni >= 0 && i > yeni && i < n);
    const P = IZ.map((_, i) => { const a = i * Math.PI / 5 - Math.PI / 2 + .07, b = a + Math.PI / 5 - .14, q = (r, u) => `${(50 + r * Math.cos(u)).toFixed(1)} ${(50 + r * Math.sin(u)).toFixed(1)}`, c = i < n; return `<g class="cxP"><path d="M${q(43, a)}A43 43 0 0 1 ${q(43, b)}L${q(27, b)}A27 27 0 0 0 ${q(27, a)}Z" fill="${c ? '#1f8f84' : '#262a45'}" stroke="${yn(i) ? '#fff3b8' : c ? '#7ff5df' : '#3d4266'}" stroke-width="${yn(i) ? 3 : 1.6}"/><path d="M${q(39, a + .16)}L${q(32, a + .3)}L${q(38, b - .14)}" fill="none" stroke="${c ? '#dcfff7' : '#3d4266'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>`; }).join('');
    if (birles) return `<svg viewBox="0 0 100 100" aria-hidden="true" style="overflow:visible"><defs><radialGradient id="cxBi"><stop offset=".2" stop-color="#7ff5df" stop-opacity=".85"/><stop offset="1" stop-color="#7ff5df" stop-opacity="0"/></radialGradient></defs><g class="cxGv"><circle cx="50" cy="50" r="47" fill="#3a3f5e" stroke="#767da6" stroke-width="2"/><circle cx="50" cy="50" r="23" fill="#12142a" stroke="#4d5380" stroke-width="2.4"/></g><g class="cxLv">${P}</g><circle class="cxIs" cx="50" cy="50" r="64" fill="url(#cxBi)"/><g class="cxOl">${cxIc()}</g></svg>`;
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="53" r="47" fill="#05060f" opacity=".6"/><circle cx="50" cy="50" r="47" fill="#3a3f5e" stroke="#767da6" stroke-width="2"/>${P}<circle cx="50" cy="50" r="23" fill="#12142a" stroke="${n >= 10 ? '#ffd25e' : '#4d5380'}" stroke-width="2.4"/>${n >= 10 ? `<g transform="translate(26 26) scale(.48)">${cxIc()}</g>` : '<text x="50" y="59" text-anchor="middle" font-family="Unbounded,sans-serif" font-weight="800" font-size="24" fill="#5f669a">?</text>'}</svg>`;
  };
  const izDil = q => q.m[window.dilAl && dilAl() === 'en' ? 1 : 0];
  const kapiAnahtar = n => window.dilAl && dilAl() === 'en' ? `Key to the 119th Gate: ${n}/${IZ.length}` : `119. Kapı’nın anahtarı: ${n}/${IZ.length}`;
  let zvGiris = false;
  window.zvIzAl = function () { // ilk gelişte iniş sahnesi, sonra doğrudan iz
    if (zvGiris || !zvBekle()) return; if (!(ZV().iz || 0)) { zvGiris = true; return sinema('in', () => { zvGiris = false; izVer(); }); } izVer();
  };
  /* bölüm sonu kartı "İzi al": oyuncu Vael'i arazide aramaz; kahraman yanına yürür, iz kendiliğinden alınır */
  window.vaelGit = () => { kolonAc(); let n = 0, y = 0; const iv = setInterval(() => { if (++n > 90 || !zvBekle()) return clearInterval(iv); if (n < 6 || !kolAcik() || G('hkKart') || odulAcik()) return; if (!y) { y = 1; av.x = av.tx = ZVX - 170; av.y = av.ty = 278; cam = kamPos(); __kolGit(ZVX - 42, 272); return; } if (Math.abs(av.tx - ZVX + 42) > 60) return clearInterval(iv); /* oyuncu başka yere yürüdü */ if (Math.hypot(av.x - av.tx, av.y - av.ty) < 6) { clearInterval(iv); zvIzAl(); } }, 120); };
  function izVer() {
    const zr = v3.zirve || 0, k = zvAdet(zr); if (!zvSira(zr)) return; const zv = ZV(), i = zv.iz || 0, q = IZ[i + k - 1], en = window.dilAl && dilAl() === 'en', L = [{ tur: 'iz', k: i, s: k, ad: k > 1 ? (en ? `${k} traces` : `${k} iz`) : en ? `Trace ${i + 1}` : `${i + 1}. iz` }];
    zv.iz = i + k; zv.zs = zr; const sn = IZ[zv.iz], sb = sn && Math.max(sn.b, zr + 1), alt = kapiAnahtar(zv.iz) + (sn ? `<br>${en ? `Next trace: Level ${sb}` : `Sonraki iz: Bölüm ${sb}`}` : '');
    try { const D = window.__evIc.E().dolap, v = D[q.el] || 0, y = Math.max(v, Math.min(v + 6, window.__denge ? __denge.kap() : 30)); D[q.el] = y; if (y > v) L.push({ tur: 'el', k: q.el, n: y - v }); } catch (e) { hataKaydi(e, 'vael-element'); }
    v3Yaz(); try { KolSes.olay('vael'); } catch (e) { hataKaydi(e, 'vael-ses'); }
    odulSahne({ bas: k > 1 ? (en ? 'Vael left the last traces' : 'Vael son izleri bıraktı') : en ? 'Vael left a trace' : 'Vael bir iz bıraktı', soz: izDil(q), alt, liste: L, dg: en ? 'Take' : 'Al', sonra: [() => { if (zv.iz >= IZ.length) return cxGoster(() => sinema('out', yenile)); /* son iz: levha CX olur, Vael mekiğiyle ayrılır */ zvGit = performance.now(); yenile(); }] });
  }
  function izHtml() { // Kayıt defterinin başı: levha + bulunan izler
    const n = ZV().iz || 0, en = window.dilAl && dilAl() === 'en';
    return `<div id="izKutu" data-noemoji="1" style="text-align:center;margin:10px 0 4px"><div style="width:148px;height:148px;margin:0 auto">${vaelLevha(n, -1)}</div><b style="display:block;margin-top:6px;color:#7ff5df">${kapiAnahtar(n)}</b>${n ? IZ.slice(0, n).map((q, i) => `<div style="margin-top:8px;text-align:left;line-height:1.4"><b style="color:var(--sun)">${i + 1}.</b> ${izDil(q)}</div>`).join('') : `<div class="sub" style="margin-top:4px">${en ? 'Vael will bring the traces.' : 'İzleri Vael getirecek.'}</div>`}</div>`;
  }
  function zvHtml() { if (!zvBekle()) return ''; return `<div class="card" style="margin-top:6px;border-color:#5eead4"><div class="rowx" style="justify-content:space-between;gap:8px"><div style="min-width:0"><b>Vael geldi</b><div class="sub">Sana bir iz getirdi.</div></div><button class="btn-pri" onclick="kolCekmeceKapat();zvIzAl()">İzi al</button></div></div>`; }

  /* --- 1 sn'lik zamanlayıcı --- */
  let sefBildir = 0;
  setInterval(() => {
    try { bitisKontrol(); } catch (e) { hataKaydi(e); }
    const sf = S().sef; if (sf && sf.aktif && sf.aktif.bitis <= Date.now() && sefBildir !== sf.aktif.bitis) { sefBildir = sf.aktif.bitis; try { toastGoster('Keşif ekibi döndü: koloniden teslim al', 'sky'); if (kolAcik()) yenile(); else if (oyunDurumu.aktifEkran === 'splash') menuYenile(); } catch (e) { hataKaydi(e); } }
    if (!kolAcik()) return;
    document.querySelectorAll('#kolListe [data-bt]').forEach(el => { const k = +el.dataset.bt - Date.now(); el.textContent = fmt(k); });
  }, 1000);


  /* ===== v26: mekik inişi, avatar sözleri/uzmanlığı, yarınki not, geçmişten notlar ===== */
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SOZ = [
    { insa: ['Yapı tamam. Düzen kuruluyor.', 'Bir yapı daha. Koloni sağlam duruyor.', 'Bu gezegen bizi kabul ediyor gibi.'], yuk: ['Güçlendirme tamam. Kayıpsız ilerliyoruz.', 'Daha sağlam. Daha uzun dayanır.'], onar: ['Hasar giderildi. Kontrol bende.', 'Onarıldı. Dikkat dağılmasın.'], ac: ['Rapor ver: sistem sağlam mı?', 'Koloni hazır. Emrinizdeyim.'] },
    { insa: ['Ne kurduk bakalım! Hâlâ inanamıyorum.', 'Burası haritada yoktu. Artık var.', 'Her yapı, bilinmeyene atılmış bir adım.'], yuk: ['Bu yapının daha çok sırrı varmış.', 'Seviye atladı. Ben de heyecanlandım.'], onar: ['Bir çizik, bir hikâye.', 'Düzelttim. Sanki hiç olmamış.'], ac: ['Bugün ufukta yeni bir şey var mı?', 'Haydi, bir keşif zamanı.'] },
    { insa: ['Toprak buna hazırdı. Hissettim.', 'Bir yapı da rüzgâra gölge olsun.', 'Yeşil, en sabırlı mimardır.'], yuk: ['Köklenmeye başladı.', 'Büyüyor. Yavaş ama emin.'], onar: ['Yaralar toprakta da iyileşir.', 'Tohum gibi: kırılır, yeniden filizlenir.'], ac: ['Hava bugün nemli. İyi işaret.', 'Bahçe seni bekliyordu.'] },
    { insa: ['Temel oturdu. Gerisi matematik.', 'Yük hesabı doğru çıktı.', 'Çalışıyor. Sebebini sonra düşünürüz.'], yuk: ['Gerilim payı arttı. Güzel.', 'Revizyon tamam. Daha verimli.'], onar: ['Sıkı bir yama. Dayanır.', 'Kusur giderildi, kayıt tutuldu.'], ac: ['Ölçümlere baktım, hepsi nominal.', 'Plan hazır, malzeme yeterse.'] },
    { insa: ['İniş pisti hazır sayılır.', 'Yer sağlam. Havadan da güzel görünüyor.', 'Bir yapı daha, rotamız netleşiyor.'], yuk: ['Güçlendirildi. Fırtınaya hazır.', 'Kontrol listesi tamam.'], onar: ['Arıza giderildi. Uçuşa elverişli.', 'Onarım bitti. Ufuk açık.'], ac: ['Hava sakin. Kalkışa hazırım.', 'Gökyüzünde bir şey var gibi.'] },
    { insa: ['YAPI TAMAM. KOZ MUTLU. (SANIRIM)', 'Bir yapı eklendi. Kalp ritmim değişti. Kalbim yok.', 'KOZ bunu sevdi.'], yuk: ['SEVİYE ARTTI. KOZ ALKIŞLIYOR.', 'Daha iyi. Daha parlak. Bip.'], onar: ['Onarım bitti. KOZ gurur duyuyor.', 'Hasar silindi. Hafıza kaydı: üzüldüm.'], ac: ['KOZ hazır. Gökyüzünü tarıyor.', 'Merhaba. Bugün de buradayız. Bip.'] }
  ];
  let sozT = 0;
  function avSoz(ev) {
    const e = G('kolEkran'); if (!e || !kolAcik()) return; const a = S().avatar; if (a < 0) return; const L = SOZ[a] && SOZ[a][ev]; if (!L) return;
    let b = G('kolSoz'); if (!b) { e.insertAdjacentHTML('beforeend', '<div id="kolSoz" style="position:absolute;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 100px);z-index:20;pointer-events:none;transition:opacity .4s;opacity:0"></div>'); b = G('kolSoz'); }
    b.innerHTML = `<div class="card" style="padding:7px 10px;display:flex;gap:8px;align-items:center;margin:0;border-color:#5eead4"><canvas id="kolSozAv" width="44" height="44" style="width:34px;height:34px;flex:none"></canvas><div style="min-width:0"><div class="sub" style="color:#5eead4;line-height:1.1">${esc(AV[a].ad)}</div><div style="font-weight:700;line-height:1.25">${esc(L[Math.floor(Math.random() * L.length)])}</div></div></div>`;
    const c = G('kolSozAv'); if (c) { const x = c.getContext('2d'); cizAvatarOrj(x, a, 22, 41, 1, 1, 0, 0, false); }
    b.style.opacity = 1; clearTimeout(sozT); sozT = setTimeout(() => { b.style.opacity = 0; }, 3600);
  }
  AV.forEach((a, i) => { a.p = ['+4 sn her bölüm', 'Seferler %15 kısa', 'Bölüm sonu altın +%20', 'İnşaat %20 kısa', 'Sefer kaynağı +%15', 'Yükseltme 1 element az'][i]; });

  /* --- geçmişten notlar: yalnız belirli bölümlerden sonra, koloniye girince BİR kez çıkar (keşif, yalnızlık, birlik) --- */
  const NOTLAR = [
    [10, 'Her keşif, karanlığa atılan tek bir adımla başladı.', 'Every discovery began with a single step into the dark.'],
    [16, 'Evren sessiz değil. Biz dinlemeyi unuttuk.', 'The universe is not silent. We forgot how to listen.'],
    [24, 'Yalnız kalan, gökyüzüne daha uzun bakar.', 'The one who is alone looks longer at the sky.'],
    [36, 'Tek ışık yol gösterir. Birlikte yanan ışıklar karanlığı bitirir.', 'One light shows the way. Lights burning together end the dark.'],
    [44, 'En uzak yıldıza kimse tek başına varmadı.', 'No one ever reached the farthest star alone.'],
    [55, 'Bizi buraya merak getirdi. Birbirimize tutunduğumuz için kaldık.', 'Curiosity brought us here. We remained because we held on to each other.']
  ];
  const notDil = n => window.dilAl && dilAl() === 'en' ? n[2] : n[1], notDef = () => { const s = S(); if (!Array.isArray(s.notlar)) s.notlar = []; return s.notlar; };
  let notSay = 0;
  function gecmisNot() { // sıra: varsa mesaj/tanıtım kartı kapanır, sonra not çıkar; birikmişse yalnız sonuncusu gösterilir, öbürleri deftere girer
    clearInterval(notSay); const g = notDef(), L = NOTLAR.filter(n => (v3.zirve || 0) >= n[0] && !g.includes(n[0])); if (!L.length || (navigator.webdriver && !window.__notZorla)) return;
    const t0 = Date.now(), acik = id => { const e = G(id); return !!e && getComputedStyle(e).display !== 'none'; };
    notSay = setInterval(() => {
      if (!kolAcik()) return clearInterval(notSay); if (Date.now() - t0 < 2600 || ['kolModal', 'evIc', 'seraIc', 'suEkran', 'rkIc', 'hkKart', 'tlsEkran', 'pinSor', 'avSec', 'kolSin', 'kolTam'].some(acik)) return;
      clearInterval(notSay); L.forEach(n => g.push(n[0])); v3Yaz(); const en = window.dilAl && dilAl() === 'en';
      modal(`<div class="h2" style="margin:0 0 8px">${en ? 'A note from the past' : 'Geçmişten bir not'}</div><div style="line-height:1.55;font-style:italic">“${esc(notDil(L[L.length - 1]))}”</div><button class="btn-pri" style="width:100%;height:44px;margin-top:12px" onclick="kolModalKapat()">${en ? 'OK' : 'Tamam'}</button>`);
    }, 500);
  }
  function kapHtml() {
    const en = window.dilAl && dilAl() === 'en', L = NOTLAR.filter(n => notDef().includes(n[0]));
    return `<div class="h2" style="font-size:15px;margin:14px 0 0">${en ? 'Notes from the past' : 'Geçmişten notlar'} (${L.length})</div>${L.length ? L.map(n => `<div style="margin:8px 0;padding-top:8px;border-top:1px solid rgba(255,255,255,.1);line-height:1.45;font-style:italic">“${esc(notDil(n))}”</div>`).join('') : `<div class="sub" style="margin-top:6px">${en ? 'They appear as you progress.' : 'İlerledikçe ortaya çıkar.'}</div>`}`;
  }
  const kapSayi = () => notDef().length;

  /* --- yarınki nota --- */
  function notHtml() {
    const st = S(), bugunNot = st.not && st.not.g === gunNo();
    return `<div class="card rowx" style="justify-content:space-between;gap:8px;margin-top:6px"><div style="min-width:0"><b>Yarınki sana not</b><div class="sub">${bugunNot ? 'Not bırakıldı. Yarın bulacaksın.' : 'Kolonide bir not bırak, yarın seni bekler.'}</div></div><button class="btn-sec" onclick="notAc()">${bugunNot ? 'Değiştir' : 'Not bırak'}</button></div>`;
  }
  window.notAc = function () {
    modal(`<div class="h2" style="margin:0 0 4px">Yarınki sana not</div><div class="sub">Kısa bir cümle yaz. Yarın koloniye girdiğinde bulacaksın.</div><textarea id="notIn" maxlength="90" rows="3" style="width:100%;margin-top:8px;background:#0b0b2e;color:#fff;border:1px solid #5eead4;border-radius:10px;padding:8px;font:inherit;resize:none" placeholder="Örn: Pazartesi bahçeyi 3. seviyeye çıkar."></textarea><div class="rowx" style="gap:8px;margin-top:10px"><button class="btn-pri" style="flex:1;height:44px" onclick="notKaydet()">Kaydet</button><button class="btn-sec" style="height:44px" onclick="kolModalKapat()">Vazgeç</button></div>`);
    const i = G('notIn'); if (i) { const st = S(); if (st.not && st.not.g === gunNo()) i.value = st.not.m; setTimeout(() => i.focus(), 60); }
  };
  window.notKaydet = function () { const i = G('notIn'), m = i ? i.value.trim().slice(0, 90) : ''; if (!m) return toastGoster('Boş not olmaz', 'amber'); S().not = { m, g: gunNo(), ok: 0 }; v3Yaz(); toastGoster('Not bırakıldı. Yarın seni bekleyecek.', 'emerald'); kolModalKapat(); };
  function notOku() {
    const st = S(), n = st.not; if (!n || n.ok || n.g >= gunNo()) return false;
    n.ok = 1; const kat = Object.keys(KAT)[Math.floor(Math.random() * Object.keys(KAT).length)]; st.depo[kat] += 6; v3Yaz();
    modal(`<div class="sub" style="color:#5eead4">Dünkü sen</div><div class="h2" style="margin:4px 0 8px">Bir not bırakmışsın</div><div style="line-height:1.55;font-style:italic">“${esc(n.m)}”</div><div class="kol-gel" style="margin-top:10px"><span>Notun yanında</span><b>+6 ${KAT[kat].ad}</b></div><button class="btn-pri" style="width:100%;height:44px;margin-top:12px" onclick="kolModalKapat()">Devam</button>`);
    return true;
  }

  /* --- mekik sahnesi --- */
  function cizIsik(x, px, py, s, ts) {
    const pu = .5 + .5 * Math.sin(ts / 500), g = x.createLinearGradient(0, py - 260, 0, py); g.addColorStop(0, 'rgba(94,234,212,0)'); g.addColorStop(1, `rgba(94,234,212,${.28 + .18 * pu})`);
    x.fillStyle = g; x.beginPath(); x.moveTo(px - 4, py - 260); x.lineTo(px + 4, py - 260); x.lineTo(px + 16 * s, py); x.lineTo(px - 16 * s, py); x.closePath(); x.fill();
    x.strokeStyle = `rgba(94,234,212,${.7 - .4 * pu})`; x.lineWidth = 1.4; x.beginPath(); x.ellipse(px, py, (14 + 14 * pu) * s, (4 + 3 * pu) * s, 0, 0, 7); x.stroke();
  }
  function sinema(mod, cb) {
    const e = G('kolEkran'); if (!e) { if (cb) cb(); return; }
    const eski = G('kolSin'); if (eski) eski.remove();
    e.insertAdjacentHTML('beforeend', '<div id="kolSin" style="position:absolute;inset:0;z-index:60;background:#000;opacity:0;transition:opacity .5s"><canvas id="kolSinCv" style="width:100%;height:100%;display:block"></canvas><div id="kolSinTx" style="position:absolute;left:0;right:0;bottom:11%;text-align:center;color:#e5e7eb;font-weight:700;font-size:16px;padding:0 24px;text-shadow:0 2px 10px #000"></div><button class="pill" id="kolSinAt" style="position:absolute;top:12px;right:12px">Geç</button></div>');
    const o = G('kolSin'), cv = G('kolSinCv'), tx = G('kolSinTx'), W = cv.width = o.clientWidth || 390, H = cv.height = o.clientHeight || 780, x = cv.getContext('2d');
    requestAnimationFrame(() => { o.style.opacity = 1; });
    const pal = palOf(S().cur), T0 = performance.now(), DUR = 6400, k = Math.min(1.5, W / 300); let bitti = false, sesDeger = 0;
    const bitir = () => { if (bitti) return; bitti = true; o.style.opacity = 0; setTimeout(() => { o.remove(); if (cb) cb(); }, 450); };
    G('kolSinAt').onclick = bitir;
    try { KM.stinger(2); } catch (er) { hataKaydi(er); } try { KolSes.olay('mekik'); } catch (er) { hataKaydi(er); }
    const yaz = u => { const g = mod === 'out' ? (u > .7 ? 'Vael mekiğe dönüyor.' : u > .55 ? 'Kapı kapanıyor.' : u > .18 ? 'Mekik sessizce yükseliyor.' : 'Gökyüzünde yalnızca bir ışık kaldı.') : (u < .18 ? 'Gökyüzünde bir ışık belirdi.' : u < .55 ? 'Sessiz bir mekik alçalıyor.' : u < .7 ? 'Motorlar susuyor.' : 'Kapı açılıyor…'); if (tx.textContent !== g) tx.textContent = g; };
    function cizMekik(cx, oy, ac, s, ts) {
      x.save(); x.translate(cx, oy); x.scale(k, k);
      x.strokeStyle = '#7c8798'; x.lineWidth = 3; x.lineCap = 'round'; [[-18, -12, -32, 0], [18, -12, 32, 0]].forEach(([a, b, c, d]) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); });
      x.fillStyle = '#566074'; x.beginPath(); x.moveTo(-22, -34); x.lineTo(-46, -6); x.lineTo(-20, -16); x.closePath(); x.fill(); x.beginPath(); x.moveTo(22, -34); x.lineTo(46, -6); x.lineTo(20, -16); x.closePath(); x.fill();
      const bg = x.createLinearGradient(-26, 0, 26, 0); bg.addColorStop(0, '#e1e7f2'); bg.addColorStop(.55, '#9aa6bb'); bg.addColorStop(1, '#5a6478'); x.fillStyle = bg; x.beginPath(); x.moveTo(0, -100); x.quadraticCurveTo(28, -72, 23, -14); x.lineTo(-23, -14); x.quadraticCurveTo(-28, -72, 0, -100); x.closePath(); x.fill();
      x.fillStyle = 'rgba(45,212,191,.85)'; x.fillRect(-24, -54, 48, 5); x.fillStyle = '#0e1a3a'; x.beginPath(); x.ellipse(0, -76, 7, 10, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(2, -80, 2, 3.5, 0, 0, 7); x.fill();
      if (ac > 0) { const dg = x.createLinearGradient(0, -42, 0, -14); dg.addColorStop(0, `rgba(255,244,205,${.95 * ac})`); dg.addColorStop(1, `rgba(255,200,120,${.85 * ac})`); x.fillStyle = dg; x.fillRect(-9, -42, 18, 28 * ac + 0); } else { x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 1; x.strokeRect(-9, -42, 18, 28); }
      if (s < 1) { const fl = (1 - s) * 90 + 10 + 6 * Math.sin(ts / 40), fg = x.createLinearGradient(0, -14, 0, -14 + fl); fg.addColorStop(0, 'rgba(255,255,255,.95)'); fg.addColorStop(.4, 'rgba(94,234,212,.8)'); fg.addColorStop(1, 'rgba(94,234,212,0)'); x.fillStyle = fg; x.beginPath(); x.moveTo(-10, -14); x.lineTo(10, -14); x.lineTo(0, -14 + fl); x.closePath(); x.fill(); }
      x.restore();
    }
    function kare(ts) {
      if (bitti) return; const t = Math.min(1, (ts - T0) / DUR), u = mod === 'out' ? 1 - t : t, gy = H * .74, cx = W / 2;
      const sg = x.createLinearGradient(0, 0, 0, gy); sg.addColorStop(0, '#02020c'); sg.addColorStop(1, rgb(mix(koyu(pal.gu, .4), pal.ga, .28))); x.fillStyle = sg; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 90; i++) { const tw = .4 + .6 * Math.abs(Math.sin(ts / 700 + i)); x.fillStyle = `rgba(255,255,255,${.25 + .5 * tw})`; x.fillRect((i * 97.3) % W, (i * 53.7) % (gy * .9), i % 9 ? 1.2 : 2, i % 9 ? 1.2 : 2); }
      x.fillStyle = rgb(koyu(pal.dag, .6)); x.beginPath(); x.moveTo(0, gy); for (let i = 0; i <= W; i += 10) x.lineTo(i, gy - 34 - 26 * Math.sin(i / 47 + 1) * Math.cos(i / 21)); x.lineTo(W, gy); x.closePath(); x.fill();
      const gg = x.createLinearGradient(0, gy, 0, H); gg.addColorStop(0, rgb(koyu(pal.yer, .45))); gg.addColorStop(1, rgb(koyu(pal.yer, .75))); x.fillStyle = gg; x.beginPath(); x.moveTo(0, gy); x.quadraticCurveTo(W / 2, gy - 16, W, gy); x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.fill();
      const s = u < .55 ? 1 - Math.pow(1 - u / .55, 3) : 1, baseY = gy + 8, oy = -130 + (baseY + 130) * s, wob = Math.sin(ts / 260) * (1 - s) * 7;
      if (s < 1) { const bg = x.createLinearGradient(0, oy, 0, baseY); bg.addColorStop(0, 'rgba(94,234,212,.35)'); bg.addColorStop(1, 'rgba(94,234,212,0)'); x.fillStyle = bg; x.beginPath(); x.moveTo(cx + wob - 10 * k, oy - 14 * k); x.lineTo(cx + wob + 10 * k, oy - 14 * k); x.lineTo(cx + 62 * k, baseY + 4); x.lineTo(cx - 62 * k, baseY + 4); x.closePath(); x.fill(); }
      const dust = cl((u - .5) / .22); if (u > .5 && dust < 1) { x.fillStyle = `rgba(225,205,185,${(1 - dust) * .4})`; x.beginPath(); x.ellipse(cx, baseY + 2, (34 + dust * 130) * k / 1.2, 5 + dust * 12, 0, 0, 7); x.fill(); }
      const d = cl((u - .62) / .12);
      if (d > 0) { const rg = x.createLinearGradient(0, baseY - 14 * k, 0, baseY + 22); rg.addColorStop(0, `rgba(255,236,190,${.5 * d})`); rg.addColorStop(1, 'rgba(255,236,190,0)'); x.fillStyle = rg; x.beginPath(); x.moveTo(cx - 9 * k, baseY - 14 * k); x.lineTo(cx + 9 * k, baseY - 14 * k); x.lineTo(cx + 46 * k, baseY + 22); x.lineTo(cx - 28 * k, baseY + 22); x.closePath(); x.fill(); }
      cizMekik(cx + wob, oy, d, s, ts);
      const w = cl((u - .74) / .24); if (w > 0) { const vs = 1.45 * k / 1.1; cizVael(x, cx + 14 * k + w * 78 * k, baseY + 18 + w * 14, vs, ts, cl(w * 5)); }
      yaz(u); if (t >= 1) { setTimeout(bitir, 650); return; } requestAnimationFrame(kare);
    }
    requestAnimationFrame(kare);
  }
  window.__sinema = sinema;

  /* --- sarmalayıcılar --- */
  const _on = window.kolonOnar; window.kolonOnar = function (gi, i) { const h = (S().gez[gi] && S().gez[gi].plots[i] || {}).hasar; _on(gi, i); if (h && !((S().gez[gi].plots[i] || {}).hasar)) avSoz('onar'); try { KolSes.olay('onar'); } catch (e) { hataKaydi(e); } };
  const _ka = window.kolonAc;
  window.kolonAc = function () { _ka.apply(this, arguments); if (!kolAcik()) return; setTimeout(() => { if (!kolAcik() || G('kolSin')) return; if (!notOku()) avSoz('ac'); }, 700); try { gecmisNot(); } catch (e) { hataKaydi(e, 'gecmis-not'); } };


  /* ===== v27: sessiz köşe, anlık detaylar, eşyalar ve evin içi ===== */
  const GUN = 864e5;
  const ES = () => { const st = S(); if (!st.esya) st.esya = []; return st.esya; };
  let avGizli = false, evIcinde = false, fenerler = [], anlar = [], anTm = [], oturum = { tas: 0, fener: 0, satir: 0 }, satirGoster = null;
  SOZ.forEach(s => { s.huzur = ['İyi geldi.', 'Bir şey bırakmak, taşımaktan hafif.', 'Acele yok.', 'Bu akşam böyle kalsın.']; });

  const ESY = {
    metal: { ad: 'Metal parça', y: ['Sıradan bir metal parça.', 'Elimde dönüp duruyor. Ağırlığı hoşuma gidiyor.', 'Her gün bakıyorum. Bir yere ait olduğunu hissediyorum.', 'Burada yalnız kalmamayı hatırlatan tek şey.'] },
    tas: { ad: 'Pürüzsüz taş', y: ['Düz, soğuk bir taş.', 'Cebimde ısındı. Artık soğuk değil.', 'Elim kendiliğinden ona gidiyor.', 'Bu taş beni dinliyor gibi. Saçma, biliyorum. Ama dinliyor.'] },
    cicek: { ad: 'Kurumuş çiçek', y: ['Kurumuş bir çiçek. Burada nasıl yetişmiş?', 'Rengi hâlâ var. Garip.', 'Kimse dikmedi bunu. Ama biri bakmış.', 'Burada bir şeyin yaşadığını gösteren son kanıt. Ve artık biz de buradayız.'] },
    pusula: { ad: 'Kırık pusula', y: ['Kırık bir pusula. İğnesi bir yöne takılı.', 'İğne hep aynı noktayı gösteriyor. Rüzgârdan değil.', 'Nereyi gösterdiğini artık biliyorum. Henüz gitmeye hazır değilim.', 'Kuzeyi göstermiyor. Eve giden yolu gösteriyor. Hangi evi, bilmiyorum.'] },
    sise: { ad: 'Boş şişe', y: ['İçi boş bir şişe.', 'İçinde rüzgâr var gibi. Kulağıma tutunca ses geliyor.', 'Sesi dinledikçe tanıdık geliyor. Kendi sesim.', 'Bir gün içine bir mesaj koyacağım. Birinin bulması için.'] },
    kagit: { ad: 'Katlanmış kâğıt', y: ['Katlanmış bir kâğıt. Yazı yok.', 'Işığa tutunca bir iz görünüyor. Silinmiş bir çizgi.', 'Çizgi bir yol. Ya da bir yüz. Karar veremiyorum.', 'Boş değildi. Sadece yazılması gereken kişi ben değildim.'] },
    tel: { ad: 'Bükülmüş tel', y: ['Bükülmüş ince bir tel.', 'Kimsenin bükmediği kadar düzenli bir eğri.', 'Parmaklarım bu şekli ezberledi. Bir harf mi?', 'Bir harf değil, bir imza. Burada kalanların hepsi aynı elden geçmiş.'] },
    cam: { ad: 'Fener camı', y: ['Çatlak bir fener camı.', 'Güneşi tutuyor. Akşam hâlâ biraz ışık veriyor.', 'Bu cam bir ışığı hatırlıyor. Ben de o ışığı.', 'Her akşam yaktığım fener aslında onun hatırası.'] }
  };
  const ESYID = Object.keys(ESY);
  const LN = {
    halka: ['Suyun yüzünde bir halka belirdi. Sebebi yok.', 'Halka büyüdü, sonra su yine düzleşti.', 'Su bir an nefes aldı.'],
    yansima: ['Işık bir an yapının üzerinde durdu.', 'Bir parıltı geçti. Biri mi baktı, bir şey mi yansıdı?', 'Gün ışığı yalnızca burada böyle kırılıyor.'],
    isik: ['Ufukta bir ışık yanıp söndü. Sanki biri el salladı.', 'Uzak bir ışık üç kez titredi ve söndü.', 'Gökte bir şey göz kırptı.'],
    fisilti: ['Rüzgâr bir şey fısıldadı. Kelimeleri tutamadım.', 'Havada bir cümlenin yarısı kaldı: “…dönmeyi unutma.”', 'Biri çok yakında hafifçe güldü. Kimse yok.']
  };
  const esyaAsama = e => { const st = S(), n = Date.now(); const p = (n - e.bul) / GUN + .5 * Math.max(0, (st.giris || 0) - (e.g0 || 0)) + (e.d === 'disari' && e.yT ? 2 * (n - e.yT) / GUN : 0); return p < 1 ? 0 : p < 3 ? 1 : p < 7 ? 2 : 3; };
  const esyaYorum = e => ESY[e.id].y[esyaAsama(e)];
  function esyaVer(p) {
    const L = ES(), kalan = ESYID.filter(id => !L.some(e => e.id === id)); if (!kalan.length || Math.random() > p) return null;
    const id = kalan[Math.floor(Math.random() * kalan.length)], e = { id, bul: Date.now(), g0: S().giris || 0, d: 'canta' }; L.push(e); v3Yaz(); return { id, ad: ESY[id].ad, yorum: ESY[id].y[0] };
  }
  function esyaCiz(x, id) {
    x.lineJoin = 'round'; x.lineCap = 'round';
    if (ESY[id].ciz) return ESY[id].ciz(x);
    if (id === 'metal') { const g = x.createLinearGradient(-9, -12, 9, 0); g.addColorStop(0, '#c3cad6'); g.addColorStop(1, '#6f7a8c'); x.fillStyle = g; x.beginPath(); x.moveTo(-9, 0); x.lineTo(-6, -9); x.lineTo(4, -12); x.lineTo(10, -3); x.lineTo(7, 0); x.closePath(); x.fill(); x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 1; x.beginPath(); x.moveTo(-6, -9); x.lineTo(4, -12); x.stroke(); }
    else if (id === 'tas') { x.fillStyle = '#a39a92'; x.beginPath(); x.ellipse(0, -5, 9, 6, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.28)'; x.beginPath(); x.ellipse(-3, -7, 4, 2, -.3, 0, 7); x.fill(); }
    else if (id === 'cicek') { x.strokeStyle = '#3d7a4d'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(4, -8, 1, -15); x.stroke(); x.fillStyle = '#c98a6b'; for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; x.beginPath(); x.arc(1 + Math.cos(a) * 4, -17 + Math.sin(a) * 4, 2.6, 0, 7); x.fill(); } x.fillStyle = '#6b4a2a'; x.beginPath(); x.arc(1, -17, 2, 0, 7); x.fill(); }
    else if (id === 'pusula') { x.fillStyle = '#caa45a'; x.beginPath(); x.arc(0, -9, 8.5, 0, 7); x.fill(); x.fillStyle = '#1c2538'; x.beginPath(); x.arc(0, -9, 6.4, 0, 7); x.fill(); x.save(); x.translate(0, -9); x.rotate(.9); x.fillStyle = '#ef4444'; x.beginPath(); x.moveTo(0, -5.5); x.lineTo(1.6, 0); x.lineTo(-1.6, 0); x.fill(); x.fillStyle = '#e5e7eb'; x.beginPath(); x.moveTo(0, 5.5); x.lineTo(1.6, 0); x.lineTo(-1.6, 0); x.fill(); x.restore(); }
    else if (id === 'sise') { x.fillStyle = 'rgba(150,220,210,.65)'; x.beginPath(); x.roundRect(-5, -14, 10, 14, 3); x.fill(); x.fillRect(-2, -21, 4, 8); x.fillStyle = '#9a6a3a'; x.fillRect(-2.6, -23, 5.2, 3); x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(-3.5, -12, 1.6, 8); }
    else if (id === 'kagit') { x.fillStyle = '#e8dfc8'; x.beginPath(); x.moveTo(-8, -2); x.lineTo(6, -9); x.lineTo(10, -3); x.lineTo(-5, 3); x.closePath(); x.fill(); x.strokeStyle = 'rgba(80,60,30,.4)'; x.lineWidth = 1; x.beginPath(); x.moveTo(-1, 0); x.lineTo(8, -6); x.stroke(); }
    else if (id === 'tel') { x.strokeStyle = '#b8bcc6'; x.lineWidth = 1.7; x.beginPath(); x.moveTo(-9, -2); x.bezierCurveTo(-7, -14, 0, 2, 3, -10); x.bezierCurveTo(5, -15, 9, -6, 8, -2); x.stroke(); }
    else { x.fillStyle = 'rgba(255,230,160,.55)'; x.beginPath(); x.moveTo(-6, 0); x.lineTo(-4, -16); x.lineTo(4, -16); x.lineTo(6, 0); x.closePath(); x.fill(); x.strokeStyle = '#e8d9a8'; x.lineWidth = 1.2; x.stroke(); x.strokeStyle = 'rgba(80,60,30,.55)'; x.beginPath(); x.moveTo(-1, -16); x.lineTo(1, -9); x.lineTo(-2, -4); x.stroke(); }
  }

  /* --- sahne nesneleri --- */
  function tasCiz(x, t, pal, gece) { if (window.K3 && K3.al('kaya1')) { x.save(); x.translate(t.x, t.y); const q = sc(t.y) * (.5 + (t.k || .5) * .4); x.scale(q, q); K3.ciz(x, 'kaya' + (1 + Math.floor((t.k || .5) * 5.9))); x.restore(); return; } x.save(); x.translate(t.x, t.y); const s = sc(t.y) * (.8 + (t.k || .5) * .5); x.scale(s, s); x.fillStyle = 'rgba(0,0,0,.2)'; x.beginPath(); x.ellipse(0, 1, 9, 2.6, 0, 0, 7); x.fill(); x.fillStyle = rgb(koyu(mix(pal.yer, [150, 150, 158], .55), gece ? .5 : .08)); x.beginPath(); x.ellipse(0, -4, 8, 5.4, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.ellipse(-2.4, -6, 3.4, 1.7, -.3, 0, 7); x.fill(); x.restore(); }
  function lambaCiz(x, px, py, s, ts) { x.save(); x.translate(px, py); x.scale(s, s); const n = K3.gece(); K3.ciz(x, 'lamba'); if (n > .05) { x.globalCompositeOperation = 'lighter'; K3.hale(x, 8.5, -39, 30, [255, 190, 110], .7 * n); x.save(); x.translate(8.5, 0); x.scale(1, .3); K3.hale(x, 0, 0, 58, [255, 170, 90], .42 * n); x.restore(); } x.restore(); }
  window.k3Lamba = lambaCiz;
  function fenerCiz(x, f, ts, gece) {
    if (window.K3 && K3.al('lamba')) return lambaCiz(x, f.x, f.y, sc(f.y), ts);
    const s = sc(f.y), fl = .8 + .2 * Math.sin(ts / 130 + f.x), gl = gece ? 1 : .35; x.save(); x.translate(f.x, f.y); x.scale(s, s);
    const g = x.createRadialGradient(0, -26, 2, 0, -26, 42 * gl + 14); g.addColorStop(0, `rgba(255,200,110,${.55 * fl * (gece ? 1 : .5)})`); g.addColorStop(1, 'rgba(255,200,110,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, -26, 56, 0, 7); x.fill();
    x.fillStyle = 'rgba(0,0,0,.2)'; x.beginPath(); x.ellipse(0, 1, 7, 2, 0, 0, 7); x.fill(); x.strokeStyle = '#5a4630'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -22); x.stroke();
    x.fillStyle = '#3a2d20'; x.fillRect(-5, -34, 10, 3); x.fillStyle = `rgba(255,222,150,${.85 * fl})`; x.beginPath(); x.roundRect(-4, -31, 8, 10, 2); x.fill(); x.fillStyle = '#fff4cf'; x.beginPath(); x.arc(0, -26, 2.2 * fl, 0, 7); x.fill(); x.fillStyle = '#3a2d20'; x.fillRect(-5, -21, 10, 2); x.restore();
  }
  function anCiz(x, a, ts) {
    const u = (performance.now() - a.t0) / a.om; if (u > 1) return; const al = Math.sin(Math.PI * cl(u)), pu = .5 + .5 * Math.sin(ts / 260);
    x.save(); x.translate(a.x, a.y); x.globalAlpha = al;
    if (a.tur === 'halka') { for (let k = 0; k < 3; k++) { const r = ((ts / 1800 + k / 3) % 1); x.strokeStyle = `rgba(210,245,255,${(1 - r) * .85})`; x.lineWidth = 1.4; x.beginPath(); x.ellipse(0, 0, 4 + r * 22, 1.6 + r * 7, 0, 0, 7); x.stroke(); } }
    else if (a.tur === 'yansima') { const r = 5 + 5 * pu; x.fillStyle = 'rgba(255,250,220,.95)'; x.beginPath(); x.moveTo(0, -r * 2); x.lineTo(r * .35, -r * .35); x.lineTo(r * 2, 0); x.lineTo(r * .35, r * .35); x.lineTo(0, r * 2); x.lineTo(-r * .35, r * .35); x.lineTo(-r * 2, 0); x.lineTo(-r * .35, -r * .35); x.closePath(); x.fill(); }
    else if (a.tur === 'isik') { const bl = Math.floor(ts / 350) % 4 === 3 ? .15 : 1, g = x.createRadialGradient(0, 0, 1, 0, 0, 18); g.addColorStop(0, `rgba(190,255,240,${bl})`); g.addColorStop(1, 'rgba(190,255,240,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 18, 0, 7); x.fill(); }
    else { for (let k = 0; k < 5; k++) { const ph = ((ts / 2000 + k / 5) % 1); x.fillStyle = `rgba(255,255,255,${(1 - ph) * .8})`; x.beginPath(); x.arc(Math.sin(k * 2 + ph * 4) * 10 + ph * 18, -ph * 24, 1.6, 0, 7); x.fill(); } x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-8, 2); x.quadraticCurveTo(-3, -6, 2, 0); x.quadraticCurveTo(6, 4, 10, -3); x.stroke(); }
    x.strokeStyle = `rgba(94,234,212,${.25 + .35 * pu})`; x.lineWidth = 1; x.setLineDash([3, 3]); x.beginPath(); x.arc(0, 0, 22, 0, 7); x.stroke(); x.setLineDash([]); x.restore();
  }
  function satirCiz(x, ts) {
    if (!satirGoster) return; const u = (performance.now() - satirGoster.t0) / 8000; if (u > 1) { satirGoster = null; return; }
    const m = satirGoster.m, mid = m.length > 30 ? m.lastIndexOf(' ', Math.floor(m.length / 2) + 4) : -1, L = mid > 0 ? [m.slice(0, mid), m.slice(mid + 1)] : [m];
    x.save(); x.globalAlpha = Math.sin(Math.PI * u) ; x.font = 'italic 600 12px Figtree,sans-serif'; x.textAlign = 'center'; x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 6; x.fillStyle = '#fff';
    L.forEach((l, i) => x.fillText(l, av.x, av.y - 78 - u * 16 + i * 14)); x.restore();
  }
  function ekNesneler(N, x, ts, gece, pal) {
    const st = S(), gi = view;
    { const tb = GZ(gi).tabela; if (tb) N.push({ y: tbP(tb).y, c: () => tabelaCiz(x, tb, ts, gece) }); }
    if (window.golCiz) N.push({ y: -5, c: () => window.golCiz(x, GOL.x, GOL.y, GOL.rx, GOL.ry, ts, golYakin && gi === st.cur, pal.su, gece, gi === st.cur) });
    if (window.telSahneCiz && KA('teleskop')) N.push({ y: TEL.y, c: () => window.telSahneCiz(x, TEL.x, TEL.y, sc(TEL.y), ts, telYakin && gi === st.cur, gece) });
    if (window.zyCiz && gi === st.cur) { try { window.zyCiz(N, x, ts, gece, sc); } catch (er) { console.error(er); } }
    if (window.uzCiz && gi === st.cur) { try { window.uzCiz(N, x, ts, gece, sc); } catch (er) { console.error(er); } }
    if (window.rbCiz && gi === st.cur) { try { window.rbCiz(N, x, ts, gece, sc); } catch (er) { console.error(er); } }
    if (window.rkCiz && gi === st.cur) { try { window.rkCiz(N, x, ts, gece, sc); } catch (er) { console.error(er); } }
    { const pl = GZ(gi).plots, ie = pl.findIndex(q => q && q.t === 'ev' && q.born), it = pl.findIndex(q => q && q.t === 'bahce' && q.born);
      if (ie >= 0 && it >= 0) N.push({ y: Math.max(POS[it].y, POS[ie].y) + 12, c: () => { // türbin → ev elektrik hattı: yerde kablo + akan ışık noktaları
        const a = { x: POS[it].x, y: POS[it].y + 6 }, b = { x: POS[ie].x + 72, y: POS[ie].y + 4 }, my = Math.max(a.y, b.y) + 8, mx = (a.x + b.x) / 2;
        x.save(); x.lineCap = 'round'; x.strokeStyle = 'rgba(30,8,4,.4)'; x.lineWidth = 3.6; x.beginPath(); x.moveTo(a.x + 2, a.y + 2); x.quadraticCurveTo(mx + 2, my + 2.4, b.x + 2, b.y + 2); x.stroke(); x.strokeStyle = gece ? '#1b1e28' : '#2a2c33'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(a.x, a.y); x.quadraticCurveTo(mx, my, b.x, b.y); x.stroke();
        x.strokeStyle = 'rgba(255,255,255,.2)'; x.lineWidth = .7; x.beginPath(); x.moveTo(a.x, a.y); x.quadraticCurveTo(mx, my, b.x, b.y); x.stroke();
        for (let k = 0; k < 4; k++) { const u = ((ts / 1600) + k / 4) % 1, px = (1 - u) * (1 - u) * a.x + 2 * u * (1 - u) * mx + u * u * b.x, py = (1 - u) * (1 - u) * a.y + 2 * u * (1 - u) * my + u * u * b.y; x.save(); x.globalCompositeOperation = 'lighter'; const g = x.createRadialGradient(px, py, 0, px, py, 7); g.addColorStop(0, 'rgba(255,236,170,.95)'); g.addColorStop(.3, 'rgba(255,190,70,.5)'); g.addColorStop(1, 'rgba(255,170,50,0)'); x.fillStyle = g; x.fillRect(px - 7, py - 7, 14, 14); x.restore(); }
        x.restore(); } });
    }
    { const pl = GZ(gi).plots, is = pl.findIndex(q => q && q.t === 'sera' && q.born), ik = pl.findIndex(q => q && q.t === 'kule' && q.born);
      if (is >= 0 && ik >= 0) N.push({ y: Math.max(POS[is].y, POS[ik].y) + 12, c: () => { // su deposu → sera borusu: mavi boru + akan damlalar
        const a = { x: POS[ik].x, y: POS[ik].y + 6 }, b = { x: POS[is].x + 82, y: POS[is].y + 2 }, my = Math.max(a.y, b.y) + 8, mx = (a.x + b.x) / 2;
        x.save(); x.lineCap = 'round'; x.strokeStyle = 'rgba(30,8,4,.4)'; x.lineWidth = 5; x.beginPath(); x.moveTo(a.x + 2, a.y + 2.4); x.quadraticCurveTo(mx + 2, my + 3, b.x + 2, b.y + 2.4); x.stroke(); x.strokeStyle = gece ? '#5d636f' : '#c9cbd0'; x.lineWidth = 4; x.beginPath(); x.moveTo(a.x, a.y); x.quadraticCurveTo(mx, my, b.x, b.y); x.stroke();
        x.strokeStyle = gece ? 'rgba(160,170,190,.5)' : 'rgba(255,255,255,.75)'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(a.x, a.y); x.quadraticCurveTo(mx, my, b.x, b.y); x.stroke();
        for (let k = 0; k < 4; k++) { const u = ((ts / 1800) + k / 4) % 1, px = (1 - u) * (1 - u) * a.x + 2 * u * (1 - u) * mx + u * u * b.x, py = (1 - u) * (1 - u) * a.y + 2 * u * (1 - u) * my + u * u * b.y; x.fillStyle = 'rgba(80,190,255,.95)'; x.beginPath(); x.ellipse(px, py, 3.4, 1.3, 0, 0, 7); x.fill(); }
        x.restore(); } });
    }
    if (window.evCiz && gi === st.cur) { try { window.evCiz(N, x, ts, gece, sc); } catch (er) { console.error(er); } }
    if (window.khCiz && gi === st.cur) { try { window.khCiz(N, x, ts, gece, sc); } catch (er) { console.error(er); } }
    if (window.cxCiz && gi === st.cur) { try { window.cxCiz(N, x, ts, sc); } catch (er) { console.error(er); } }
    if (window.gsCiz && gi === st.cur) { try { window.gsCiz(N, x, ts, gece, sc); } catch (er) { console.error(er); } }
    (st.taslar || []).forEach(t => { if (t.g === gi && ((t.x - GOL.x) / (GOL.rx * 1.15)) ** 2 + ((t.y - GOL.y) / (GOL.ry * 1.2)) ** 2 > 1) N.push({ y: t.y, c: () => tasCiz(x, t, pal, gece) }); });
    ES().forEach(e => { if (e.d === 'disari' && e.gi === gi) N.push({ y: e.y, c: () => { x.save(); x.translate(e.x, e.y); const s = sc(e.y) * 1.05; x.scale(s, s); x.fillStyle = 'rgba(0,0,0,.2)'; x.beginPath(); x.ellipse(0, 1, 9, 2.6, 0, 0, 7); x.fill(); esyaCiz(x, e.id); x.restore(); } }); });
    if (gi === st.cur) { fenerler.forEach(f => N.push({ y: f.y, c: () => fenerCiz(x, f, ts, gece) })); anlar = anlar.filter(a => performance.now() - a.t0 < a.om && !a.y0); anlar.forEach(a => N.push({ y: a.tur === 'isik' ? -1 : a.y + 2, c: () => anCiz(x, a, ts) })); N.push({ y: 9999, c: () => satirCiz(x, ts) }); }
  }

  /* --- sessiz köşe: isteğe bağlı eylemler --- */
  const avYakin = () => ({ x: cl(av.x + (Math.random() * 40 - 20), 24, WW - 24), y: cl(av.y + 6 + Math.random() * 12, YT + 4, YB) });
  window.sKoseTas = function () { if (oturum.tas) return; oturum.tas = 1; const st = S(); st.taslar = st.taslar || []; const p = avYakin(); st.taslar.push({ g: st.cur, x: p.x, y: p.y, k: Math.random() }); if (st.taslar.length > 30) st.taslar.shift(); v3Yaz(); avSoz('huzur'); yenile(); };
  window.sKoseFener = function () { if (oturum.fener) return; oturum.fener = 1; const p = avYakin(); fenerler.push({ x: p.x, y: p.y }); avSoz('huzur'); yenile(); };
  window.sKoseSatir = function () {
    if (oturum.satir) return;
    modal(`<div class="h2" style="margin:0 0 4px">Bir cümle bırak</div><div class="sub">Tek satır. Yalnızca sana ait. Bir süre havada kalır, sonra defterine geçer.</div><textarea id="satIn" maxlength="60" rows="2" style="width:100%;margin-top:8px;background:#0b0b2e;color:#fff;border:1px solid #5eead4;border-radius:10px;padding:8px;font:inherit;resize:none" placeholder="Bugün yeterince iyiydim."></textarea><div class="rowx" style="gap:8px;margin-top:10px"><button class="btn-pri" style="flex:1;height:44px" onclick="sKoseSatirKaydet()">Bırak</button><button class="btn-sec" style="height:44px" onclick="kolModalKapat()">Vazgeç</button></div>`);
    setTimeout(() => { const i = G('satIn'); if (i) i.focus(); }, 60);
  };
  window.sKoseSatirKaydet = function () { const i = G('satIn'), m = i ? i.value.trim().slice(0, 60) : ''; if (!m) return toastGoster('Boş satır olmaz', 'amber'); const st = S(); st.satirlar = st.satirlar || []; st.satirlar.push({ m, t: Date.now(), g: st.cur }); if (st.satirlar.length > 40) st.satirlar.shift(); oturum.satir = 1; satirGoster = { m, t0: performance.now() }; v3Yaz(); kolModalKapat(); setTimeout(() => avSoz('huzur'), 500); };
  function eylemHtml() {
    const st = S(); if (!st.ogr || yapiSayisi() < 1 || view !== st.cur) return '';
    const b = (ok, ad, fn) => `<button class="${ok ? 'btn-ion' : 'btn-sec'}" style="flex:1;height:40px;font-size:13px;padding:0 4px" ${ok ? 'disabled style="flex:1;height:40px;font-size:13px;padding:0 4px;opacity:.55"' : `onclick="${fn}()"`}>${ok ? '✓ ' : ''}${ad}</button>`;
    return `<div class="card" style="margin-top:0"><div class="rowx" style="justify-content:space-between"><b>Sessiz köşe</b><span class="sub">İsteğe bağlı</span></div><div class="sub" style="margin:2px 0 8px">Küçük bir şey bırakmak ister misin? Yapmazsan hiçbir şey kaybetmezsin.</div><div class="rowx" style="gap:6px">${b(oturum.tas, 'Taş koy', 'sKoseTas')}${b(oturum.fener, 'Fener yak', 'sKoseFener')}${b(oturum.satir, 'Cümle bırak', 'sKoseSatir')}</div></div>`;
  }

  /* --- anlık detaylar --- */
  function anUret() {
    if (!kolAcik() || view !== S().cur || G('kolSin')) return; const st = S(), gez = GZ(st.cur), tur = ['halka', 'yansima', 'isik', 'fisilti'][Math.floor(Math.random() * 4)];
    const yap = gez.plots.map((p, i) => p && p.born ? i : -1).filter(i => i >= 0), gol = yap.filter(i => gez.plots[i].t === 'gol');
    let x0, y0;
    if (tur === 'halka' && gol.length) { const i = gol[0]; x0 = POS[i].x + Math.random() * 30 - 15; y0 = POS[i].y; }
    else if (tur === 'yansima' && yap.length) { const i = yap[Math.floor(Math.random() * yap.length)]; x0 = POS[i].x + Math.random() * 40 - 20; y0 = POS[i].y - 34; }
    else if (tur === 'isik') { x0 = cam + 50 + Math.random() * (VW - 100); y0 = 78 + Math.random() * 60; }
    else { x0 = cl(av.x + (Math.random() < .5 ? -1 : 1) * (50 + Math.random() * 60), 30, WW - 30); y0 = YT + 20 + Math.random() * 50; }
    anlar.push({ tur: tur === 'halka' && !gol.length ? 'fisilti' : tur, x: x0, y: y0, t0: performance.now(), om: 9000 });
    toastGoster('Bir şey kıpırdadı…', 'sky');
  }
  function anPlanla() { anTm.forEach(clearTimeout); anTm = [6000 + Math.random() * 12000, 28000 + Math.random() * 30000, 70000 + Math.random() * 60000].map(d => setTimeout(anUret, d)); }
  function anTikla(wx, vy) {
    const a = anlar.find(q => performance.now() - q.t0 < q.om && Math.abs(wx - q.x) < 30 && Math.abs(vy - q.y) < 30); if (!a) return false;
    a.t0 = -1e9; try { KolSes.olay('an'); } catch (e) { hataKaydi(e); } const st = S(); st.an = (st.an || 0) + 1; const L = LN[a.tur], m = L[Math.floor(Math.random() * L.length)]; v3Yaz();
    const e = esyaVer(ES().length ? .22 : .85); toastGoster(m, 'sky');
    if (e) setTimeout(() => modal(`<div class="sub" style="color:#5eead4">Bir şey buldun</div><div class="h2" style="margin:4px 0 6px">${esc(e.ad)}</div><canvas id="esyaYeni" width="90" height="70" style="display:block;margin:0 auto 6px"></canvas><div style="line-height:1.5;font-style:italic">“${esc(e.yorum)}”</div><div class="sub" style="margin-top:8px">Çantana girdi. Evdeki rafa koyabilirsin.</div><button class="btn-pri" style="width:100%;height:44px;margin-top:12px" onclick="kolModalKapat()">Tamam</button>`) || (() => { const c = G('esyaYeni'); if (c) { const q = c.getContext('2d'); q.translate(45, 60); q.scale(2.4, 2.4); esyaCiz(q, e.id); } })(), 900);
    return true;
  }
  function esyaTikla(wx, vy) {
    const st = S(), e = ES().find(q => q.d === 'disari' && q.gi === view && Math.abs(wx - q.x) < 18 && vy > q.y - 34 && vy < q.y + 10); if (!e || view !== st.cur) return false;
    toastGoster(`${ESY[e.id].ad}: “${esyaYorum(e)}”`, 'sky'); return true;
  }

  /* --- eşyalar ve evin içi --- */
  /* Raf evin duvarındadır (js/37u 'buluntu'). Durum e.d: canta | raf (eski kayıtlarda arazide duran 'disari' olabilir; panelden geri alınır). En çok RAF_GOZ eşya rafta durur. */
  const RAF_GOZ = 8;
  function esyaIs(id, act) {
    const st = S(), e = ES().find(q => q.id === id); if (!e) return false;
    if (act === 'raf') { if (ES().filter(q => q.d === 'raf').length >= RAF_GOZ) { toastGoster('Raf dolu', 'amber'); return false; } e.d = 'raf'; e.rT = Date.now(); }
    else if (act === 'canta') e.d = 'canta';
    v3Yaz(); return true;
  }
  window.__esya = {
    GOZ: RAF_GOZ, liste: () => ES().filter(e => ESY[e.id]), is: esyaIs, ciz: esyaCiz, ad: id => ESY[id].ad, yorum: esyaYorum,
    raf: () => ES().filter(e => e.d === 'raf' && ESY[e.id]).sort((a, b) => (a.rT || 0) - (b.rT || 0)),
    tanit: (id, ad, metin, ciz) => { ESY[id] = { ad, y: [metin, metin, metin, metin], ciz }; },            // başka dosyadan yeni eşya türü (js/37g sır buluntuları)
    ekle: id => { if (!ESY[id] || ES().some(e => e.id === id)) return false; ES().push({ id, bul: Date.now(), g0: S().giris || 0, d: 'canta' }); return true; }
  };
  function girEv(ip) {
    const st = S(); if (view !== st.cur || evIcinde) return; av.gir = true; av.tx = POS[ip].x - 29 * boy('ev') * sc(POS[ip].y); av.ty = POS[ip].y + 18; /* kapının önü */ av.hedefPlot = -1; av.ins = 0; let n = 0;
    const iv = setInterval(() => { n++; if (!kolAcik() || !av.gir) { clearInterval(iv); return; } if (n > 350 || Math.hypot(av.x - av.tx, av.y - av.ty) < 6) { clearInterval(iv); avGizli = true; evIcinde = true; setTimeout(() => { if (G('kolEkran')) { evIcAc(ip); } }, 350); } }, 100);
  }
  window.__kolYapi = { lv: t => { const p = GZ(S().cur).plots.find(q => q && q.t === t && q.born); return p ? lvOf(p) : 1; }, ciz: (x, t, px, py, s, g, ts, pal, bo, lv) => cizYapi(x, t, px, py, s, g, ts, pal, bo, lv || window.__kolYapi.lv(t)), hasar: hasarCiz, pal: () => palOf(S().cur) }; // olay sineması yapıları kendi sahnesinde çizer (js/37zy3)
  window.__kolSakla = v => { avGizli = !!v; }; // fırtına: kahraman evin içinde (js/37zy2)
  window.__kolCam = () => cam;
  window.__kolYer = () => { const g = GZ(S().cur); return { gol: GOL, tel: TEL, pos: POS, plots: g.plots, tb: tbP(g.tabela), cur: S().cur, view }; };
  window.__kolIc = { S, GZ, lvOf, cizAvatar, cizOturan, G, av: () => av, pos: () => POS, yb: () => YB, kapat: () => kolModalKapat(), gece: () => false, ucretKur, SIRA, altinHedef, yukHazir, elMal };
  /* sıradaki altın hedefi: önce kurulacak yapı (kilitliyse de: şimdiden biriktirir), hepsi kurulunca mağazadaki en ucuz görünüm */
  function altinHedef() {
    const P = GZ(S().cur).plots, y = SIRA.filter(q => !P.some(p => p && p.t === q)).sort((a, b) => ZORLUK.kilit['yapi_' + a] - ZORLUK.kilit['yapi_' + b])[0];
    if (y) return { ad: YAPI[y].ad, uc: ucretKur(y, 0) };
    const g = GOR.filter(q => q[2] && !v3.sahip.includes(q[1])).sort((a, b) => a[2] - b[2])[0]; return g ? { ad: g[1], uc: g[2] } : null;
  }
  window.__kolSc = sc;
  window.__kolRoketGir = function (tx, ty, cb) { // karakter roketin rampasına yürür, içeri girince (koloni karakteri gizlenir) cb çalışır
    const st = S(); if (view !== st.cur || evIcinde) return; av.gir = true; av.tx = cl(tx, 24, WW - 24); av.ty = cl(ty, YT, YB); av.hedefPlot = -1; av.ins = 0; let n = 0;
    const iv = setInterval(() => { n++; if (!kolAcik() || !av.gir) { clearInterval(iv); return; } if (n > 350 || Math.hypot(av.x - av.tx, av.y - av.ty) < 6) { clearInterval(iv); avGizli = true; evIcinde = true; setTimeout(() => { if (G('kolEkran')) cb(); else { avGizli = false; evIcinde = false; } }, 350); } }, 100);
  };
  window.evGirBtn = function () { const st = S(), i = GZ(st.cur).plots.findIndex(p => p && p.t === 'ev' && p.born); if (i < 0) return toastGoster('Önce bir ev kur', 'amber'); girEv(i); };
  function satirHtml() {
    const st = S(), L = (st.satirlar || []).slice().reverse().slice(0, 20);
    return `<div class="h2" style="font-size:15px;margin:14px 0 0">Bıraktığın cümleler (${(st.satirlar || []).length})</div>${L.length ? L.map(s => `<div style="margin:6px 0;line-height:1.4;font-style:italic">“${esc(s.m)}”</div>`).join('') : '<div class="sub" style="margin-top:6px">Sessiz köşeden bir cümle bırakabilirsin.</div>'}<div class="sub" style="margin-top:8px">Yakalanan anlar: ${st.an || 0}</div>`;
  }

  /* --- sarmalayıcılar --- */
  const _mk2 = window.kolModalKapat;
  window.kolModalKapat = function () { if (evIcinde) { evIcinde = false; avGizli = false; av.ty = Math.min(YB, av.y + 22); av.tx = av.x + 10; } _mk2(); };
  const _ka2 = window.kolonAc;
  window.kolonAc = function () { const acikti = kolAcik(); _ka2.apply(this, arguments); if (!kolAcik() || acikti) return; try { const k3 = S(); if (k3.iade) { oyunDurumu.altin += k3.iade; const n = k3.iade; k3.iade = 0; v3Yaz(); setTimeout(() => toastGoster(`Fazla yapılar kaldırıldı: +${n} altın iade`, 'emerald'), 1200); } } catch (e) { hataKaydi(e); } const st = S(); st.giris = (st.giris || 0) + 1; v3Yaz(); fenerler = []; anlar = []; avGizli = false; evIcinde = false; oturum = { tas: 0, fener: 0, satir: 0 }; anPlanla(); yenile(); };


  /* ===== v29: ses ortamı bağlantıları, gece gökyüzü haritası, koloni tabelası ===== */
  const isim = gi => (GZ(gi).tabela && GZ(gi).tabela.m) || ad(gi);
  SOZ.forEach(s => { s.tabela = ['Burası artık bizim.', 'Bir isim, bir yeri ev yapar.', 'Adı konuldu. Artık geri dönüş yok.']; });
  const kolSesDurum = () => {
    const st = S(), g = GZ(st.cur), d = { su: 0, bitki: 0, metal: 0, kristal: 0 };
    g.plots.forEach(p => { if (p && p.born && !p.hasar) d[YAPI[p.t].kat] += lvOf(p); });
    d.hasar = hasarlar().length; d.gece = cl(1 - gunIsik(faz()), 0, 1);
    try { KolSes.durum(d); } catch (e) { hataKaydi(e); }
  };
  const yapiSay = () => GZ(S().cur).plots.filter(p => p && p.born).length;

  /* --- takımyıldızlar --- */
  const TK = [
    { ad: 'Kapı', not: 'Yüz on sekiz kapı ve bir boş çerçeve. Rüya bu muydu?', p: [[.30, .78], [.30, .40], [.40, .24], [.55, .20], [.70, .30], [.74, .52], [.74, .78]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]] },
    { ad: 'Anahtar', not: 'Kolonin bir çiçek değil, bir anahtar.', p: [[.22, .5], [.30, .34], [.46, .30], [.52, .46], [.38, .56], [.62, .5], [.84, .5], [.84, .64], [.74, .62]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [3, 5], [5, 6], [6, 7], [5, 8]] },
    { ad: 'Fener', not: 'Her akşam yakılan ışık, birinin geri dönmesi için.', p: [[.5, .18], [.38, .34], [.62, .34], [.5, .5], [.5, .62], [.5, .82], [.4, .82], [.6, .82]], e: [[0, 1], [0, 2], [1, 3], [2, 3], [1, 2], [3, 4], [4, 5], [5, 6], [5, 7]] },
    { ad: 'Bekleyen', not: 'Biz kurmadık. Biz bekledik.', p: [[.5, .2], [.5, .34], [.5, .58], [.32, .5], [.68, .5], [.4, .84], [.6, .84]], e: [[0, 1], [1, 2], [1, 3], [1, 4], [2, 5], [2, 6]] },
    { ad: 'Boş Hücre', not: 'Yüz on sekiz dolu hücre. Birinin yeri hâlâ boş.', p: [[.32, .3], [.5, .3], [.68, .3], [.32, .5], [.68, .5], [.32, .7], [.5, .7], [.68, .7]], e: [[0, 1], [1, 2], [2, 4], [4, 7], [7, 6], [6, 5], [5, 3], [3, 0]] },
    { ad: 'Titreşim', not: 'Yüz on dokuz saniyede bir, aynı nabız.', p: [[.1, .6], [.28, .6], [.35, .28], [.45, .8], [.55, .4], [.62, .6], [.9, .6]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]] }
  ];
  const SYM = ['Yıldız', 'Ay', 'Sarmal', 'Göz', 'Dalga', 'Ok', 'Kapı', 'Tohum'];
  const gokTk = () => gunNo() % 6, gokHiza = () => gunNo() % 7 === 3;
  const geceMi = () => gunIsik(faz()) < .35;
  function symCiz(x, i, px, py, r, col) {
    x.save(); x.translate(px, py); x.strokeStyle = col; x.fillStyle = col; x.lineWidth = Math.max(1.2, r * .16); x.lineCap = 'round'; x.lineJoin = 'round';
    if (i === 0) { x.beginPath(); x.moveTo(0, -r); x.lineTo(r * .26, -r * .26); x.lineTo(r, 0); x.lineTo(r * .26, r * .26); x.lineTo(0, r); x.lineTo(-r * .26, r * .26); x.lineTo(-r, 0); x.lineTo(-r * .26, -r * .26); x.closePath(); x.fill(); }
    else if (i === 1) { x.beginPath(); x.arc(0, 0, r, .6, 5.7); x.arc(r * .45, -r * .1, r * .78, 5.3, .9, true); x.closePath(); x.fill(); }
    else if (i === 2) { x.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * 11, rr = r * k / 40; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.stroke(); }
    else if (i === 3) { x.beginPath(); x.moveTo(-r, 0); x.quadraticCurveTo(0, -r * .9, r, 0); x.quadraticCurveTo(0, r * .9, -r, 0); x.stroke(); x.beginPath(); x.arc(0, 0, r * .28, 0, 7); x.fill(); }
    else if (i === 4) { x.beginPath(); for (let k = 0; k <= 20; k++) x.lineTo(-r + k / 20 * 2 * r, Math.sin(k / 20 * 12.5) * r * .35); x.stroke(); }
    else if (i === 5) { x.beginPath(); x.moveTo(0, r); x.lineTo(0, -r); x.moveTo(-r * .5, -r * .45); x.lineTo(0, -r); x.lineTo(r * .5, -r * .45); x.stroke(); }
    else if (i === 6) { x.beginPath(); x.moveTo(-r * .6, r); x.lineTo(-r * .6, -r * .2); x.quadraticCurveTo(-r * .6, -r, 0, -r); x.quadraticCurveTo(r * .6, -r, r * .6, -r * .2); x.lineTo(r * .6, r); x.stroke(); }
    else { x.beginPath(); x.moveTo(0, -r); x.quadraticCurveTo(r * .9, r * .1, 0, r); x.quadraticCurveTo(-r * .9, r * .1, 0, -r); x.fill(); }
    x.restore();
  }
  function gokSahne(x, ts, g2) {
    if (g2 < .4 || yapiSay() < 3) return;
    const al = cl((g2 - .4) / .4) * .85, tk = TK[gokTk()], X = q => 70 + q * 250, Y = q => 18 + q * 112, par = -cam * .03;
    x.save(); x.globalAlpha = al; x.strokeStyle = 'rgba(190,225,255,.3)'; x.lineWidth = .8;
    tk.e.forEach(([a, b]) => { x.beginPath(); x.moveTo(X(tk.p[a][0]) + par, Y(tk.p[a][1])); x.lineTo(X(tk.p[b][0]) + par, Y(tk.p[b][1])); x.stroke(); });
    tk.p.forEach(([a, b], i) => { const tw = .6 + .4 * Math.sin(ts / 500 + i * 1.7); x.fillStyle = `rgba(255,255,255,${.65 + .3 * tw})`; x.beginPath(); x.arc(X(a) + par, Y(b), 1.7 + .5 * tw, 0, 7); x.fill(); });
    if (gokHiza()) { [[.2, .74, 4.5, pal0().agac], [.5, .55, 6, pal0().ga], [.8, .34, 4, pal0().su]].forEach(([a, b, r, c], i) => { x.fillStyle = rgb(c); x.beginPath(); x.arc(X(a) + par, Y(b), r, 0, 7); x.fill(); }); x.strokeStyle = 'rgba(255,240,200,.18)'; x.beginPath(); x.moveTo(X(.1) + par, Y(.8)); x.lineTo(X(.9) + par, Y(.28)); x.stroke(); }
    (S().gok || []).forEach(m => symCiz(x, m.s, X(m.x) + par, Y(m.y), 4.5, 'rgba(94,234,212,.9)'));
    x.restore();
  }
  const pal0 = () => palOf(view);
  function gokKur(W, H, ts, onizle) {
    const c = G('gokCv'); if (!c) return; const x = c.getContext('2d'), st = S(), tk = TK[gokTk()], gec = geceMi();
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#02030f'); g.addColorStop(1, '#161a44'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 110; i++) { const tw = .35 + .65 * Math.abs(Math.sin(ts / 800 + i)); x.fillStyle = `rgba(255,255,255,${.12 + .4 * tw * (gec ? 1 : .5)})`; x.fillRect((i * 97.3) % W, (i * 53.7) % H, i % 9 ? 1 : 1.8, i % 9 ? 1 : 1.8); }
    const gx = q => q * W, gy = q => q * H;
    x.strokeStyle = 'rgba(190,225,255,.42)'; x.lineWidth = 1.2; tk.e.forEach(([a, b]) => { x.beginPath(); x.moveTo(gx(tk.p[a][0]), gy(tk.p[a][1])); x.lineTo(gx(tk.p[b][0]), gy(tk.p[b][1])); x.stroke(); });
    tk.p.forEach(([a, b], i) => { const gl = x.createRadialGradient(gx(a), gy(b), 0, gx(a), gy(b), 9); gl.addColorStop(0, 'rgba(255,255,255,.9)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gl; x.beginPath(); x.arc(gx(a), gy(b), 9, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(gx(a), gy(b), 2.2, 0, 7); x.fill(); });
    if (tk.ad === 'Boş Hücre') { x.strokeStyle = 'rgba(94,234,212,.5)'; x.setLineDash([3, 4]); x.strokeRect(gx(.5) - 12, gy(.5) - 12, 24, 24); x.setLineDash([]); }
    if (gokHiza()) { const p = pal0(); x.strokeStyle = 'rgba(255,240,200,.25)'; x.beginPath(); x.moveTo(gx(.08), gy(.9)); x.lineTo(gx(.92), gy(.12)); x.stroke(); [[.2, .75, 6, p.agac], [.5, .5, 8, p.ga], [.8, .27, 5, p.su]].forEach(([a, b, r, cc]) => { x.fillStyle = rgb(cc); x.beginPath(); x.arc(gx(a), gy(b), r, 0, 7); x.fill(); }); }
    x.font = '700 11px Figtree,sans-serif'; x.fillStyle = 'rgba(255,255,255,.55)'; x.textAlign = 'left'; x.fillText(tk.ad, 10, H - 10);
    (st.gok || []).forEach(m => symCiz(x, m.s, gx(m.x), gy(m.y), 9, m.g === gunNo() ? '#FDE68A' : 'rgba(94,234,212,.9)'));
    if (v3.ars && v3.ars.kapi) { const kx = gx(.82), ky = gy(.2), pu = .5 + .5 * Math.sin(ts / 700); const gl = x.createRadialGradient(kx, ky, 2, kx, ky, 34 + 6 * pu); gl.addColorStop(0, 'rgba(253,230,138,.55)'); gl.addColorStop(1, 'rgba(253,230,138,0)'); x.fillStyle = gl; x.beginPath(); x.arc(kx, ky, 40, 0, 7); x.fill(); x.strokeStyle = `rgba(253,230,138,${.7 + .3 * pu})`; x.lineWidth = 2.2; x.beginPath(); x.moveTo(kx - 10, ky + 16); x.lineTo(kx - 10, ky - 6); x.arc(kx, ky - 6, 10, Math.PI, 0); x.lineTo(kx + 10, ky + 16); x.stroke(); x.fillStyle = 'rgba(253,230,138,.9)'; x.font = '800 9px Figtree,sans-serif'; x.textAlign = 'center'; x.fillText('119', kx, ky + 28); x.textAlign = 'left'; }
    if (onizle) { const pu = .5 + .5 * Math.sin(ts / 220); symCiz(x, onizle.s, gx(onizle.x), gy(onizle.y), 10 + 2 * pu, `rgba(253,230,138,${.6 + .4 * pu})`); }
  }
  let gokS = { sec: 0, nok: null, raf: 0 };
  function gokDongu(ts) { if (!G('gokCv')) { gokS.raf = 0; return; } gokKur(300, 240, ts, gokS.nok ? { s: gokS.sec, x: gokS.nok.x, y: gokS.nok.y } : null); gokS.raf = requestAnimationFrame(gokDongu); }
  window.gokAc = function () {
    const st = S(), tk = TK[gokTk()], gec = geceMi(), mevcut = (st.gok || []).some(m => m.g === gunNo()), izin = gec && !mevcut && yapiSay() >= 3;
    if (gec) { st.gokGor = st.gokGor || []; if (!st.gokGor.includes(gokTk())) { st.gokGor.push(gokTk()); v3Yaz(); } }
    gokS.nok = null;
    const semb = SYM.map((a, i) => `<button class="btn-sec" data-gs="${i}" aria-label="${a}" style="width:38px;height:38px;padding:0;display:flex;align-items:center;justify-content:center" onclick="gokSembol(${i})"><canvas width="30" height="30" style="width:26px;height:26px"></canvas></button>`).join('');
    const gor = (st.gokGor || []).map(i => TK[i].ad).join(', ');
    modal(`<div class="h2" style="margin:0">Gece gökyüzü</div><div class="sub" id="gokAlt">${gec ? `Bu gece: ${tk.ad}${gokHiza() ? ' • Gezegenler hizalandı' : ''}` : 'Şu an gündüz. Gece olunca gökyüzü belirir.'}</div><canvas id="gokCv" width="300" height="240" style="width:100%;border-radius:12px;display:block;margin-top:8px;touch-action:none"></canvas><div class="sub" id="gokBilgi" style="min-height:34px;margin-top:6px;line-height:1.35;font-style:italic">${gec ? esc(tk.not) : ''}</div>${izin ? `<div class="sub" style="margin-top:4px"><b>1)</b> Gökyüzünde bir yere dokun &nbsp;<b>2)</b> bir sembol seç &nbsp;<b>3)</b> «Geceyi işle»ye bas.</div><div class="rowx" style="gap:5px;flex-wrap:wrap;margin-top:6px">${semb}</div><input id="gokNot" maxlength="30" placeholder="İsteğe bağlı, kısa bir not" style="width:100%;margin-top:8px;background:#0b0b2e;color:#fff;border:1px solid #5eead4;border-radius:10px;padding:8px;font:inherit"><div class="rowx" style="gap:8px;margin-top:10px"><button class="btn-pri" style="flex:1;height:44px" onclick="gokIsle()">Geceyi işle</button><button class="btn-sec" style="height:44px" onclick="kolModalKapat()">Kapat</button></div>` : `<div class="sub" style="margin-top:6px">${mevcut ? 'Bu geceyi işledin. Yarın yeni bir gece.' : gec ? 'Yapı sayın yeterli değil.' : 'Gece olduğunda bir iz bırakabilirsin.'}</div><button class="btn-pri" style="width:100%;height:44px;margin-top:10px" onclick="kolModalKapat()">Kapat</button>`}<div class="sub" style="margin-top:8px">Gördüğün takımyıldızlar: ${gor || 'henüz yok'} (${(st.gokGor || []).length}/6) • İşlediğin geceler: ${(st.gok || []).length}</div>`);
    document.querySelectorAll('#kolModal [data-gs] canvas').forEach((c, i) => { const q = c.getContext('2d'); q.clearRect(0, 0, 30, 30); symCiz(q, i, 15, 15, 10, '#e5e7eb'); });
    const cv = G('gokCv'); if (cv) cv.addEventListener('pointerdown', e => {
      const r = cv.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height, b = G('gokBilgi');
      if (v3.ars && v3.ars.kapi && Math.hypot(nx - .82, (ny - .22) * .8) < .09) { if (b) b.textContent = '119. Kapı: “Kapıyı aç. Biz bekliyoruz.”'; return; }
      const m = (S().gok || []).find(q => Math.hypot(q.x - nx, q.y - ny) < .06);
      if (m) { const dt = new Date(m.g * 864e5).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }); if (b) b.textContent = `${dt} gecesi • ${SYM[m.s]}${m.m ? ': “' + m.m + '”' : ''}`; return; }
      if (izin) { gokS.nok = { x: cl(nx, .04, .96), y: cl(ny, .06, .94) }; gokMesaj('Konum seçildi ✓ Şimdi bir sembol seç ve «Geceyi işle»ye bas.', 0); }
    });
    if (izin) gokSembol(gokS.sec);
    if (!gokS.raf) gokS.raf = requestAnimationFrame(gokDongu);
  };
  window.gokSembol = function (i) { gokS.sec = i; document.querySelectorAll('#kolModal [data-gs]').forEach(b => { b.style.borderColor = +b.dataset.gs === i ? 'var(--sun)' : ''; }); };
  // Not: toast kutusu (z-20) koloni penceresinin (z-30) ALTINDA kalıyordu → "buton çalışmıyor" izlenimi. Mesajı pencerenin içine yazıyoruz.
  function gokMesaj(t, kotu) { const b = G('gokBilgi'); if (b) { b.textContent = t; b.style.color = kotu ? '#fca5a5' : '#86efac'; b.style.fontStyle = 'normal'; b.style.fontWeight = '700'; } const c = G('gokCv'); if (c && kotu) { c.style.outline = '2px solid #fca5a5'; setTimeout(() => { c.style.outline = ''; }, 900); } }
  window.gokIsle = function () {
    const st = S(); if (!gokS.nok) return gokMesaj('Önce gökyüzündeki karanlık alana dokun: simgeyi nereye koyacağını seç.', 1); if (!geceMi()) return gokMesaj('Gece bitti. Yarın tekrar dene.', 1);
    if ((st.gok || []).some(m => m.g === gunNo())) return;
    const n = G('gokNot'), m = n ? n.value.trim().slice(0, 30) : ''; st.gok = st.gok || []; st.gok.push({ g: gunNo(), s: gokS.sec, x: gokS.nok.x, y: gokS.nok.y, m }); if (st.gok.length > 60) st.gok.shift(); v3Yaz();
    try { KolSes.olay('gok'); } catch (e) { hataKaydi(e); } setTimeout(() => avSoz('huzur'), 600); gokAc(); yenile();
  };
  function gokHtml() {
    const st = S(); if (view !== st.cur || yapiSay() < 3) return '';
    const gec = geceMi(), mevcut = (st.gok || []).some(m => m.g === gunNo());
    return `<div class="card rowx" style="justify-content:space-between;gap:8px;margin-top:6px"><div style="min-width:0"><b>Gece gökyüzü</b><div class="sub">${gec ? `Bu gece: ${TK[gokTk()].ad}${mevcut ? ' • işledin' : ''}` : 'Gece olunca takımyıldızlar belirir.'}</div></div><button class="btn-sec" onclick="gokAc()">Bak</button></div>`;
  }

  /* --- koloni tabelası --- */
  let avDrag = null, cubuk = null;
  /* yoldaki inşaat: oyuncu yönünü değiştirirse iş yarıda kalmaz, ekip hemen başlar */
  function hedefBirak() { const i = av.hedefPlot; av.hedefPlot = -1; if (i < 0) return; const p = GZ(S().cur).plots[i]; if (p && !p.born && !p.bitis) insaatBaslat(p, i); }
  const TBX0 = 970, TBY0 = 290; let tbSt = 0, tbAnim = -1e9, tbDrag = null;
  /* Tabela ev/roketin arkasında kalmasın: engelli yerdeyse en yakın boş yere kayar (kayıt değişmez) */
  const tbEvX = () => { try { const g = GZ(S().cur), i = g.plots.findIndex(q => q && q.t === 'ev' && q.born); return i >= 0 ? POS[i].x : null; } catch (e) { return null; } };
  const tbEngel = (c, hx) => (hx != null && Math.abs(c - (hx + ROKETX)) < 140) || POS.some(p => Math.abs(p.x - c) < 90) || Math.abs(c - GOL.x) < GOL.rx + 40 || Math.abs(c - TEL.x) < 60;
  const tbP = tb => { let px = tb && tb.x != null ? tb.x : TBX0; const py = tb && tb.y != null ? tb.y : TBY0;
    /* Oyuncu tabelayı istediği yere koyar: otomatik kaydırma yok */
    return { x: px, y: py }; };
  function tabelaCiz(x, tb, ts, gece) {
    const pop = cl((performance.now() - tbAnim) / 700), e = pop < 1 ? 1 + 2.2 * Math.pow(pop - 1, 3) + 1.5 * Math.pow(pop - 1, 2) : 1, P = tbP(tb), s = sc(P.y) * 1.05 * e * (tbDrag && tbDrag.moved ? 1.08 : 1);
    x.save(); x.translate(P.x, P.y); x.scale(s, s); x.globalAlpha = Math.min(1, pop * 3);
    x.fillStyle = 'rgba(0,0,0,.22)'; x.beginPath(); x.ellipse(0, 2, 36, 8, 0, 0, 7); x.fill();
    x.fillStyle = tb.st === 1 ? '#5f6b7e' : '#4a3220'; x.fillRect(-40, -64, 6, 66); x.fillRect(34, -64, 6, 66);
    const bw = 124, bh = 36, bx = -bw / 2, by = -88;
    if (tb.st === 1) { const g = x.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, '#c4cddb'); g.addColorStop(1, '#7a8698'); x.fillStyle = g; } else if (tb.st === 2) { x.fillStyle = '#0c1130'; } else { const g = x.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, '#a9763f'); g.addColorStop(1, '#6e4824'); x.fillStyle = g; }
    x.beginPath(); x.roundRect(bx, by, bw, bh, 5); x.fill();
    if (tb.st === 0) { x.strokeStyle = 'rgba(60,35,15,.35)'; x.lineWidth = 1; for (let k = 1; k < 4; k++) { x.beginPath(); x.moveTo(bx + 4, by + k * 9); x.lineTo(bx + bw - 4, by + k * 9); x.stroke(); } }
    if (tb.st === 1) { x.fillStyle = '#4b5566'; [[-56, -84], [56, -84], [-56, -56], [56, -56]].forEach(([rx, ry]) => { x.beginPath(); x.arc(rx, ry, 1.8, 0, 7); x.fill(); }); }
    x.strokeStyle = tb.st === 2 ? `rgba(94,234,212,${.6 + .3 * Math.sin(ts / 600)})` : 'rgba(0,0,0,.4)'; x.lineWidth = tb.st === 2 ? 1.6 : 1.2; x.beginPath(); x.roundRect(bx, by, bw, bh, 5); x.stroke();
    let fs = 15; x.font = `800 ${fs}px Figtree,sans-serif`; const w = x.measureText(tb.m).width; if (w > bw - 14) { fs = Math.max(8, fs * (bw - 14) / w); x.font = `800 ${fs}px Figtree,sans-serif`; }
    x.textAlign = 'center'; x.textBaseline = 'middle';
    if (tb.st === 2) { x.shadowColor = '#5eead4'; x.shadowBlur = gece ? 10 : 4; x.fillStyle = '#7ff5e0'; } else if (tb.st === 1) { x.fillStyle = '#11233b'; } else { x.fillStyle = '#2b1a0c'; }
    x.fillText(tb.m, 0, by + bh / 2 + 1); x.shadowBlur = 0; x.restore();
  }
  function tabelaTikla(wx, vy, e) { // dokununca tabela penceresi; basılı tutup sürükleyince taşınır
    const st = S(), tb = GZ(view).tabela; if (!tb || view !== st.cur) return false; const P = tbP(tb), s = sc(P.y);
    if (Math.abs(wx - P.x) < 66 * s && vy > P.y - 96 * s && vy < P.y + 8) { tbDrag = { dx: P.x - wx, dy: P.y - vy, sx: e ? e.clientX : 0, sy: e ? e.clientY : 0, moved: false }; return true; } return false; }
  function tabelaUstunde(wx, vy) { const tb = GZ(view).tabela; if (!tb) return false; const P = tbP(tb), s = sc(P.y); return Math.abs(wx - P.x) < 66 * s && vy > P.y - 96 * s && vy < P.y + 8; }
  function tabelaSurukle(e) {
    if (!tbDrag) return; const cv = G('kolCv'), tb = GZ(S().cur).tabela; if (!tb) { tbDrag = null; return; }
    if (!tbDrag.moved && Math.hypot(e.clientX - tbDrag.sx, e.clientY - tbDrag.sy) < 8) return;
    tbDrag.moved = true; const r = cv.getBoundingClientRect(), wx = (e.clientX - r.left) / r.width * VW + cam, vy = (e.clientY - r.top) / r.height * VHD - OY;
    tb.x = cl(wx + tbDrag.dx, 30, WW - 30); tb.y = cl(vy + tbDrag.dy, YT, YB);
  }
  function tabelaBirak() { const d = tbDrag; tbDrag = null; if (!d) return; if (d.moved) { v3Yaz(); try { KolSes.olay('tabela'); } catch (er) { hataKaydi(er); } const tb = GZ(S().cur).tabela; if (tb) patla(tbP(tb).x, tbP(tb).y - 20); } else tabelaAc(); }
  window.addEventListener('pointermove', tabelaSurukle); window.addEventListener('pointerup', tabelaBirak); window.addEventListener('pointercancel', () => { tbDrag = null; });
  window.tabelaAc = function () {
    const st = S(), tb = GZ(st.cur).tabela; tbSt = tb ? tb.st : 0;
    const stl = ['Tahta', 'Metal', 'Işıklı'].map((a, i) => `<button class="btn-sec" data-ts="${i}" style="flex:1;height:38px;font-size:13px;padding:0 4px" onclick="tabelaStil(${i})">${a}</button>`).join('');
    modal(`<div class="h2" style="margin:0 0 4px">Koloninin tabelası</div><div class="sub">Bu yere kendi adını ver. Tabela kolonide durur ve gezegenin adı olarak görünür.</div><input id="tbIn" maxlength="22" autocomplete="off" placeholder="Örn: Umut Vadisi" style="width:100%;margin-top:10px;background:#0b0b2e;color:#fff;border:1px solid #5eead4;border-radius:10px;padding:10px;font:inherit;font-size:16px"><div class="rowx" style="gap:6px;margin-top:10px">${stl}</div><div class="rowx" style="gap:8px;margin-top:12px"><button class="btn-pri" style="flex:1;height:46px" onclick="tabelaKaydet()">${tb ? 'Adı değiştir' : 'Tabelayı dik'}</button><button class="btn-sec" style="height:46px" onclick="kolModalKapat()">Vazgeç</button></div>`);
    const i = G('tbIn'); if (i) { if (tb) i.value = tb.m; setTimeout(() => i.focus(), 60); } tabelaStil(tbSt);
  };
  window.tabelaStil = function (i) { tbSt = i; document.querySelectorAll('#kolModal [data-ts]').forEach(b => { b.style.borderColor = +b.dataset.ts === i ? 'var(--sun)' : ''; }); };
  window.tabelaKaydet = function () {
    const i = G('tbIn'), m = i ? i.value.replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 22) : ''; if (m.length < 2) return toastGoster('Ad en az 2 harf olmalı', 'amber');
    const st = S(), yeni = !GZ(st.cur).tabela; { const eski = GZ(st.cur).tabela; GZ(st.cur).tabela = { m, st: tbSt, x: eski && eski.x, y: eski && eski.y }; } tbAnim = performance.now(); v3Yaz();
    try { KolSes.olay('tabela'); } catch (e) { hataKaydi(e); } kolModalKapat(); { const P = tbP(GZ(st.cur).tabela); patla(P.x, P.y - 30); patla(P.x + 20, P.y - 50); } setTimeout(() => avSoz('tabela'), 700); if (yeni) toastGoster(`${m} artık senin. Tabela dikildi.`, 'emerald');
  };
  function tabelaHtml() {
    const st = S(); if (view !== st.cur) return ''; const tb = GZ(st.cur).tabela;
    if (!tb && yapiSay() < 3) return '';
    return `<div class="card rowx" style="justify-content:space-between;gap:8px;margin-top:6px;${tb ? '' : 'border-color:var(--sun)'}"><div style="min-width:0"><b>${tb ? esc(tb.m) : 'Koloninin tabelası'}</b><div class="sub">${tb ? 'Dokun: adı değiştir • Basılı tutup sürükle: taşı' : 'Birkaç yapın oldu. Bu yere bir isim ver.'}</div></div><button class="${tb ? 'btn-sec' : 'btn-pri'}" onclick="tabelaAc()">${tb ? 'Değiştir' : 'Tabela dik'}</button></div>`;
  }
  function tabelaIpucu() { const st = S(), g = GZ(st.cur); if (!g.tabela && !g.tabIp && yapiSay() >= 3) { g.tabIp = 1; v3Yaz(); setTimeout(() => toastGoster('Koloniye isim ver: tabela dik.', 'sky'), 1800); } }

  /* --- ses bağlantıları --- */
  const _kk3 = window.kolonKapat; window.kolonKapat = function () { try { KolSes.cik(); } catch (e) { hataKaydi(e); } return _kk3.apply(this, arguments); };
  const _ka3 = window.kolonAc; window.kolonAc = function () { const acikti = kolAcik(); try { elYeniTakvim(); } catch (e) { hataKaydi(e, 'el-takvim'); } _ka3.apply(this, arguments); if (!kolAcik() || acikti) return; try { KolSes.gir(); kolSesDurum(); } catch (e) { console.error(e); } };
  /* panel açılınca koloniyi yalnız sakla / geri getir (karşılama, ziyaret ve kayıt tekrarlanmaz) */
  window.kolonGoster = v => { const e = G('kolEkran'); if (!e) return; window.__kolGizli = v ? 0 : 1; e.style.display = v ? 'flex' : 'none'; if (!v) { try { KolSes.cik(); } catch (x) { hataKaydi(x); } return; }
    try { sigdir(); yenile(); KolSes.gir(); kolSesDurum(); } catch (x) { hataKaydi(x, 'kol-goster'); } sonTs = 0; if (!raf) raf = requestAnimationFrame(dongu); };
  const _sa = window.kolonSeferAl; window.kolonSeferAl = function () { const r = _sa.apply(this, arguments); try { KolSes.olay('sef'); } catch (e) { hataKaydi(e); } return r; };
  setInterval(() => { if (kolAcik()) kolSesDurum(); }, 1500);

})();
