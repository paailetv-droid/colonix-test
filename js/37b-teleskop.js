/* ColoniX — Teleskop: uzayı incele (bulutsular, yıldızlar, gezegenler, pulsar, KARA DELİK, bilinmeyen sinyal)
   Klasik betik. Giriş: koloni ARAZİSİNDEKİ teleskop (telSahneCiz): avatar yanına gidince "Uzaya bak" düğmesi → teleskopAc().
   • Her gün (takvim günü tohumuyla) yeni bir "gökyüzü alanı" üretilir: aynı gün aynı alan, ertesi gün yeni nesneler.
   • Sürükle = kaydır, sıkıştır / +− = yakınlaştır, nesneye dokun = incele (1,1 sn tarama). Kara delik ve sinyal için yakınlaştırma (≥2,2×) gerekir.
   • Ödül: günlük nesne başına +3 altın; her yeni TÜR ilk kez +15; kara delik +40; sinyal parçası sayılır (ileride bulmaca/mesaj zincirine bağlanır).
   • Durum: v3.tel = { g:{gun, bak:[id]}, tur:{turId:adet}, sinyal:n }. */
(function () {
  'use strict';
  const TUR = {
    bulutsu_e: { ad: 'Emisyon bulutsusu', bilgi: 'Genç yıldızların ışığıyla parlayan hidrojen bulutu. Yıldızlar burada doğar.', k: 'Bulutsu' },
    bulutsu_y: { ad: 'Yansıma bulutsusu', bilgi: 'Yakındaki bir yıldızın ışığını yansıtan mavi toz bulutu.', k: 'Bulutsu' },
    bulutsu_g: { ad: 'Gezegenimsi bulutsu', bilgi: 'Ölen bir yıldızın savurduğu gaz kabuğu. Güneş de bir gün böyle bitecek.', k: 'Bulutsu' },
    yildiz_k: { ad: 'Kırmızı cüce', bilgi: 'Küçük, soğuk ve çok uzun ömürlü yıldız. Evrendeki yıldızların çoğu böyledir.', k: 'Yıldız' },
    yildiz_m: { ad: 'Mavi dev', bilgi: "Güneş'ten binlerce kat parlak, sıcak ve kısa ömürlü yıldız.", k: 'Yıldız' },
    yildiz_c: { ad: 'Çift yıldız', bilgi: 'Ortak bir merkez etrafında dönen iki yıldız. Gökyüzündeki yıldızların yarısı çifttir.', k: 'Yıldız' },
    pulsar: { ad: 'Pulsar', bilgi: 'Saniyede onlarca kez dönen nötron yıldızı: uzaya bir deniz feneri gibi ışık süpürür.', k: 'Yıldız' },
    gezegen_g: { ad: 'Gaz devi', bilgi: 'Katı yüzeyi olmayan, fırtınalı dev bir gezegen.', k: 'Gezegen' },
    gezegen_h: { ad: 'Halkalı gezegen', bilgi: 'Buz ve kaya parçalarından oluşan halkalarla çevrili bir dünya.', k: 'Gezegen' },
    gezegen_o: { ad: 'Okyanus dünyası', bilgi: 'Yüzeyi suyla kaplı olabilecek bir gezegen. Yaşam için umut verici.', k: 'Gezegen' },
    karadelik: { ad: 'Kara delik', bilgi: 'Işığın bile kaçamadığı yer. Çevresindeki parlak halka, içine düşen maddenin ısınmasıdır.', k: 'Egzotik' },
    ufo: { ad: 'UFO', bilgi: 'Bilinmeyen uçan cisim: ışıkları yanıp sönen, yön değiştiren bir disk. Kimin olduğu belli değil; teleskopa selam verir gibi dönüyor.', k: 'Uzay aracı' },
    sonda: { ad: 'Uzay sondası', bilgi: 'Yıllar önce yola çıkmış, güneş panelli ve antenli bir keşif aracı. Hâlâ yavaşça sinyal gönderiyor.', k: 'Uzay aracı' },
    karanlik_madde: { ad: 'Karanlık madde', bilgi: 'Evrenin yaklaşık %27’si. Işık yaymaz, görünmez; ama çekimiyle galaksileri bir arada tutar ve arkadaki ışığı büker. Mor sis onun haritası.', k: 'Egzotik' },
    sinyal: { ad: 'Bilinmeyen sinyal', bilgi: 'Her 119 saniyede bir yinelenen zayıf bir titreşim. Kaynağı belli değil. Vael bunu biliyor olabilir.', k: 'Egzotik' }
  };
  const SIRA = Object.keys(TUR);
  const ON = ['Kepler', 'Nova', 'Lyra', 'Orion', 'Vega', 'Astra', 'Zeta', 'Helix', 'Aria', 'Cygni', 'Tau', 'Rigel'];
  const DUNYA = { w: 1600, h: 1200 }, YAKIN_GEREK = 2.2;
  const gunNo = () => Math.floor(Date.now() / 864e5);
  const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const T = () => { v3.tel = v3.tel || {}; const t = v3.tel; t.tur = t.tur || {}; t.sinyal = t.sinyal || 0; if (!t.g || t.g.gun !== gunNo()) t.g = { gun: gunNo(), bak: [] }; return t; };
  const kaydet = () => { try { hudYenile(); } catch (e) { hataKaydi(e, 'tel-hud'); } try { ayarlariYaz(muzikMotoru.ayarlar); } catch (e) { hataKaydi(e, 'tel-ayar'); } try { v3Yaz(); } catch (e) { hataKaydi(e, 'tel-kayit'); } };

  /* --- günün alanı --- */
  function alanUret(gun) {
    const r = rng(gun * 2654435761 % 4294967296 + 17), o = [], yer = () => { for (let k = 0; k < 40; k++) { const p = { x: 120 + r() * (DUNYA.w - 240), y: 120 + r() * (DUNYA.h - 240) }; if (o.every(q => Math.hypot(q.x - p.x, q.y - p.y) > 150)) return p; } return { x: 120 + r() * (DUNYA.w - 240), y: 120 + r() * (DUNYA.h - 240) }; };
    const ekle = (tur, rad) => { const p = yer(), n = o.length; o.push({ id: gun + ':' + n, tur, x: p.x, y: p.y, rad, ad: ON[Math.floor(r() * ON.length)] + '-' + (100 + Math.floor(r() * 900)) + 'abcdef'[Math.floor(r() * 6)], ly: Math.round(40 + r() * 9000), tohum: Math.floor(r() * 1e6), faz: r() * 6.28 }); };
    ['bulutsu_e', 'bulutsu_y', 'bulutsu_g'].forEach(t => ekle(t, 95 + r() * 40));
    ['yildiz_k', 'yildiz_m', 'yildiz_c', 'pulsar'].forEach(t => ekle(t, 20));
    ['gezegen_g', 'gezegen_h', 'gezegen_o'].forEach(t => ekle(t, 26 + r() * 10));
    ekle('karadelik', 34); ekle('sinyal', 12); ekle('ufo', 17); ekle('sonda', 15); ekle('karanlik_madde', 75); ekle('karanlik_madde', 62);
    o.forEach(q => { if (q.tur === 'ufo' || q.tur === 'sonda') { q.bx = q.x; q.by = q.y; } });
    return o;
  }

  /* --- hareket: kayan yıldız, göktaşı, kuyruklu yıldız, uydu, kara delik girdabı --- */
  const AZALT = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fxBaslat() { K.fx = { kay: [], tas: [], kd: [], sonKay: 600, sonTas: 2500, sonKom: 9000, son: performance.now() }; }
  function kdParcacik(yeni) { const r = Math.random; return { a: r() * 6.2832, d: yeni ? 3 + r() * 4.5 : 1.3 + r() * 4, v: .25 + r() * .5, kaya: r() < .38, b: .8 + r() * 1.8, buyuk: r() < .07 }; }
  function fxGuncelle(dt) {
    const F = K.fx, W = E.cv.clientWidth, H = E.cv.clientHeight, r = Math.random;
    F.sonKay -= dt * 1000; if (F.sonKay <= 0) { F.sonKay = 1200 + r() * 2800; const yon = r() < .5 ? 1 : -1, a = (.35 + r() * .45) * yon; F.toplam = (F.toplam || 0) + 1; F.kay.push({ x: r() * W * (yon > 0 ? .8 : 1) + (yon > 0 ? 0 : 0), y: r() * H * .5, vx: Math.sin(a) * 900 * (.8 + r() * .5), vy: Math.cos(a) * 500 * (.8 + r() * .5), l: .55 + r() * .4, L: 1, uz: 70 + r() * 90 }); F.kay[F.kay.length - 1].L = F.kay[F.kay.length - 1].l; }
    F.sonTas -= dt * 1000; if (F.sonTas <= 0) { F.sonTas = 6000 + r() * 7000; const sol = r() < .5; F.tas.push({ x: sol ? -40 : W + 40, y: r() * H * .7, vx: (sol ? 1 : -1) * (90 + r() * 90), vy: 30 + r() * 60, d: 0, w: (r() - .5) * 3, b: 5 + r() * 7, il: [] }); }
    F.sonKom -= dt * 1000; if (F.sonKom <= 0) { F.sonKom = 22000 + r() * 20000; const sol = r() < .5; F.tas.push({ kom: 1, x: sol ? -60 : W + 60, y: r() * H * .4, vx: (sol ? 1 : -1) * 70, vy: 25 + r() * 15, d: 0, w: 0, b: 4, il: [] }); }
    F.kay = F.kay.filter(q => (q.l -= dt) > 0); F.kay.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; });
    F.tas = F.tas.filter(q => q.x > -120 && q.x < W + 120 && q.y < H + 100); F.tas.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.d += q.w * dt; q.il.push([q.x, q.y]); if (q.il.length > (q.kom ? 46 : 16)) q.il.shift(); });
    while (F.kd.length < 46) F.kd.push(kdParcacik(F.kd.length > 4));
    F.kd.forEach((q, i) => { q.a += dt * (1.4 / Math.pow(q.d, 1.5)) * 3; q.d -= dt * q.v * (1.1 + 1.6 / q.d); if (q.d < 1.02) F.kd[i] = kdParcacik(true); });
  }
  function fxCizAlt(x) { // yıldızların üstü, nesnelerin altı: göktaşları ve kuyruklu yıldız
    K.fx.tas.forEach(q => {
      if (q.kom) UZ.resim(x, 'kuyruklu', q.x, q.y, 230, 92, { don: Math.atan2(q.vy, q.vx) + Math.PI, ox: 58 / 640, isik: 1 });
      else UZ.resim(x, 'asteroit' + (1 + (q.b * 10 | 0) % 3), q.x, q.y, q.b * 3.4, q.b * 2.9, { don: Math.sin(q.d) * .7 });
    });
  }
  function fxCizUst(x) { // kayan yıldızlar: ince, ucu parlak iz
    K.fx.kay.forEach(q => { const a = Math.sin(Math.PI * Math.min(1, Math.max(0, q.l / q.L))), len = q.uz * (.5 + .9 * a), n = Math.hypot(q.vx, q.vy), ux = q.vx / n, uy = q.vy / n, g = x.createLinearGradient(q.x, q.y, q.x - ux * len, q.y - uy * len); g.addColorStop(0, `rgba(255,255,255,${a * .9})`); g.addColorStop(.25, `rgba(190,225,255,${a * .4})`); g.addColorStop(1, 'rgba(120,170,255,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(q.x - uy * .9, q.y + ux * .9); x.lineTo(q.x - ux * len, q.y - uy * len); x.lineTo(q.x + uy * .9, q.y - ux * .9); x.fill(); UZ.isik(x, q.x, q.y, 7, '225,240,255', a * .8); });
  }
  function kdGirdap(x, px, py, r) { // diske doğru çekilen ince gaz telleri
    x.save(); x.translate(px, py); x.rotate(-.2); x.scale(1, .17); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; const g = x.globalAlpha;
    K.fx.kd.forEach(q => { const d = q.d; if (d < 3) return; const al = Math.min(1, (d - 3) * .9) * Math.min(1, (7.6 - d) * .5) * .13; if (al <= 0) return; x.globalAlpha = g * al; x.strokeStyle = q.kaya ? '#ff9a5a' : '#ffc78a'; x.lineWidth = Math.max(.7, q.b * r * .035); x.beginPath(); for (let k = 0; k <= 6; k++) { const a = q.a - k * .055, e = (d + k * .035) * r; k ? x.lineTo(Math.cos(a) * e, Math.sin(a) * e) : x.moveTo(Math.cos(a) * e, Math.sin(a) * e); } x.stroke(); }); x.restore();
  }

  /* --- ekran --- */
  let E = null, K = null; // E: dom, K: durum
  const css = document.createElement('style');
  css.textContent = `#telEkran{position:fixed;inset:0;z-index:200;background:#02030f;display:flex;flex-direction:column;color:#e5e7eb;font-family:Figtree,system-ui,sans-serif;max-width:520px;margin:0 auto}
#telEkran .ust{display:flex;align-items:center;gap:8px;padding:10px 12px;background:rgba(10,14,40,.9);border-bottom:1px solid #1e2a5a}
#telEkran .ust b{flex:1;font-size:12.5px;line-height:1.25}#telEkran button{font:800 13px Figtree,system-ui;color:#fde68a;background:#141a44;border:1px solid #3b4a9a;border-radius:11px;padding:7px 11px}
#telEkran canvas{flex:1;width:100%;min-height:0;touch-action:none;display:block}
#telEkran .alt{padding:10px 14px 16px;background:rgba(10,14,40,.94);border-top:1px solid #1e2a5a;min-height:112px;font-size:13px;line-height:1.4}
#telEkran .alt h4{margin:0;font:900 16px Figtree,system-ui;color:#fcd34d}#telEkran .alt small{color:#93c5fd}#telEkran .alt .odul{color:#86efac;font-weight:800}
#telEkran .kat{position:absolute;inset:48px 0 0 0;background:rgba(2,3,15,.96);overflow-y:auto;padding:12px 14px}#telEkran .kat div.s{padding:8px 10px;margin-bottom:6px;border:1px solid #27336e;border-radius:12px;background:#0b1030}`;
  document.head.appendChild(css);

  function durumKur() {
    const t = T(); K = { cx: DUNYA.w / 2, cy: DUNYA.h / 2, z: 1, o: alanUret(gunNo()), sec: null, tara: null, ptr: new Map(), pinch0: 0, z0: 1, son: 0, raf: 0, t0: performance.now() };
    fxBaslat();
    return t;
  }
  const olcek = () => (E.cv.width / (window.devicePixelRatio || 1)) / 800;
  const ekran = (wx, wy) => { const s = olcek() * K.z, W = E.cv.clientWidth, H = E.cv.clientHeight; return [W / 2 + (wx - K.cx) * s, H / 2 + (wy - K.cy) * s]; };
  const dunya = (sx, sy) => { const s = olcek() * K.z, W = E.cv.clientWidth, H = E.cv.clientHeight; return [K.cx + (sx - W / 2) / s, K.cy + (sy - H / 2) / s]; };
  const sar = wx => { const w = DUNYA.w; let d = (((wx - K.cx) % w) + w) % w; if (d > w / 2) d -= w; return K.cx + d; }; // gökyüzü yatayda 360°: kenar yok, başa sarar
  const ekO = o => ekran(sar(o.x), o.y);
  function sinirla() { K.z = Math.max(1, Math.min(5, K.z)); K.cy = Math.max(0, Math.min(DUNYA.h, K.cy)); }

  function cizim(now) {
    if (!E) return; K.raf = requestAnimationFrame(cizim); if (now - K.son < 33) return; K.son = now;
    const cv = E.cv, dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; if (W < 4 || H < 4) return; if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); const t = now - K.t0, s = olcek() * K.z, hareket = !AZALT, dtF = Math.min(.08, (now - K.fx.son) / 1000); K.fx.son = now; if (hareket) fxGuncelle(dtF);
    UZ.arka(x, W, H, K.cx, K.cy, olcek(), K.z, hareket ? t : 0, gunNo() + 5, K.km ? .3 : 1);
    const yakin = K.z >= YAKIN_GEREK;
    if (hareket) fxCizAlt(x);
    K.o.forEach(o => {
      const km = o.tur === 'karanlik_madde', dim = K.km && !km ? .28 : 1; x.globalAlpha = dim;
      if (o.bx !== undefined) { o.x = o.bx + Math.cos(t / 3600 + o.faz) * 55; o.y = o.by + Math.sin(t / 2300 + o.faz) * 22; }
      const [px, py] = ekO(o), rr = o.rad * s; if (px < -rr * 4 || py < -rr * 4 || px > W + rr * 4 || py > H + rr * 4) return;
      const gor = T().g.bak.includes(o.id);
      if (o.tur.startsWith('bulutsu')) { const b = rr * 3.5 * (1 + .012 * Math.sin(t / 3600 + o.faz)); UZ.resim(x, o.tur, px, py, b, b, { isik: 1, don: (o.tohum % 4) * Math.PI / 2, ayna: o.tohum % 8 > 3, a: o.tur === 'bulutsu_e' ? .78 : .92 }); }
      else if (o.tur === 'yildiz_k') UZ.yildiz(x, o.id, 'yildiz_k', px, py, Math.max(2, rr * .3), '255,135,85', t, o.faz);
      else if (o.tur === 'yildiz_m') UZ.yildiz(x, o.id, 'yildiz_m', px, py, Math.max(3, rr * .46), '150,190,255', t, o.faz);
      else if (o.tur === 'yildiz_c') { const a = t / 2600 + o.faz, d = Math.max(9, rr * .8), c = [[1, 'yildiz_c', .3, '255,214,150'], [-1, 'yildiz_m', .2, '165,200,255']]; if (Math.sin(a) > 0) c.reverse(); c.forEach(([y, tr, b, col]) => UZ.yildiz(x, o.id + tr, tr, px + y * Math.cos(a) * d, py + y * Math.sin(a) * d * .45, Math.max(2, rr * b), col, t, o.faz + y)); }
      else if (o.tur === 'pulsar') UZ.pulsar(x, px, py, Math.max(9, rr), t, o.faz);
      else if (o.tur.startsWith('gezegen')) UZ.gezegen(x, o, px, py, Math.max(6, rr), t);
      else if (o.tur === 'karadelik') { const Rk = Math.max(6, rr * .62); if (hareket) kdGirdap(x, px, py, Rk); UZ.karaDelik(x, px, py, Rk, t); }
      else if (o.tur === 'ufo') { const r = Math.max(9, rr); UZ.isik(x, px, py + r * .25, r * 2.2, '90,230,210', .22 + .08 * Math.sin(t / 420)); UZ.resim(x, 'ufo', px, py, r * 3.4, r * 1.33, { don: Math.sin(t / 1500 + o.faz) * .1 }); }
      else if (o.tur === 'sonda') { const r = Math.max(8, rr); UZ.resim(x, 'sonda', px, py, r * 4.2, r * 2.92, { don: Math.sin(t / 5200 + o.faz) * .25 }); }
      else if (km) { const b = rr * 4 * (1 + .03 * Math.sin(t / 2100 + o.faz)); UZ.resim(x, 'karanlik', px, py, b, b, { isik: 1, don: o.faz + t / 60000, a: K.km ? 1 : .05 }); }
      else if (o.tur === 'sinyal') { if (yakin) { for (let k = 0; k < 3; k++) { const ph = (t / 2600 + k / 3) % 1; x.strokeStyle = `rgba(120,240,220,${.55 * (1 - ph) ** 1.6})`; x.lineWidth = 1.2; x.beginPath(); x.arc(px, py, 4 + ph * rr * 3.2, 0, 7); x.stroke(); } UZ.isik(x, px, py, rr * 1.2, '110,240,220', .8 + .2 * Math.sin(t / 240)); } else UZ.isik(x, px, py, 5, '110,240,220', .45 + .15 * Math.sin(t / 500)); }
      if (gor) { x.strokeStyle = 'rgba(134,239,172,.8)'; x.lineWidth = 1.5; x.beginPath(); x.arc(px + Math.max(10, rr * .9), py - Math.max(10, rr * .9), 6, 0, 7); x.stroke(); x.fillStyle = '#86efac'; x.font = '800 9px Figtree,system-ui'; x.textAlign = 'center'; x.fillText('✓', px + Math.max(10, rr * .9), py - Math.max(10, rr * .9) + 3); }
      x.globalAlpha = 1;
      if (K.sec === o) { const R = Math.max(18, rr * (o.tur.startsWith('bulutsu') ? 1.3 : 1.8)); x.strokeStyle = '#fcd34d'; x.lineWidth = 1.6; x.setLineDash([6, 5]); x.lineDashOffset = -t / 40; x.beginPath(); x.arc(px, py, R, 0, 7); x.stroke(); x.setLineDash([]); }
      if (K.tara && K.tara.o === o) { const R = Math.max(22, rr * 2), p = Math.min(1, (performance.now() - K.tara.t0) / 1100); x.strokeStyle = '#5eead4'; x.lineWidth = 3; x.beginPath(); x.arc(px, py, R, -Math.PI / 2, -Math.PI / 2 + p * 6.2832); x.stroke(); x.fillStyle = 'rgba(94,234,212,.12)'; x.beginPath(); x.arc(px, py, R * p, 0, 7); x.fill(); }
    });
    if (hareket) fxCizUst(x); UZ.mercek(x, W, H);
    // vizör
    x.strokeStyle = 'rgba(140,170,255,.18)'; x.lineWidth = 1; x.beginPath(); x.moveTo(W / 2 - 14, H / 2); x.lineTo(W / 2 + 14, H / 2); x.moveTo(W / 2, H / 2 - 14); x.lineTo(W / 2, H / 2 + 14); x.stroke();
    x.fillStyle = 'rgba(190,210,255,.7)'; x.font = '700 11px Figtree,system-ui'; x.textAlign = 'left'; x.fillText(`${K.z.toFixed(1)}×`, 10, H - 10);
    if (K.tara && performance.now() - K.tara.t0 >= 1100) { const o = K.tara.o; K.tara = null; gozlem(o); }
  }

  /* --- gözlem --- */
  function bilgiYaz(html) { E.alt.innerHTML = html; }
  function gozlem(o) {
    const t = T(), tur = TUR[o.tur]; if (!tur) return; let odul = [];
    if (!t.g.bak.includes(o.id)) {
      t.g.bak.push(o.id); oyunDurumu.altin += 3; odul.push('+3 altın');
      if (!t.tur[o.tur]) { oyunDurumu.altin += o.tur === 'karadelik' ? 40 : o.tur === 'karanlik_madde' ? 25 : 15; odul.push(`İLK KEZ: ${tur.ad} • +${o.tur === 'karadelik' ? 40 : o.tur === 'karanlik_madde' ? 25 : 15} altın`); }
      t.tur[o.tur] = (t.tur[o.tur] || 0) + 1;
      if (o.tur === 'sinyal') { t.sinyal++; odul.push(`Sinyal parçası ${t.sinyal}`); }
      kaydet(); try { muzikMotoru.efektCal('saf'); muzikMotoru.titret(25); } catch (e) { hataKaydi(e, 'tel-ses'); }
    }
    K.sec = o;
    bilgiYaz(`<h4>${tur.ad}</h4><small>${o.ad} • ${tur.k} • ${o.ly.toLocaleString('tr-TR')} ışık yılı</small><div style="margin-top:4px">${tur.bilgi}</div>${odul.length ? `<div class="odul" style="margin-top:4px">✓ ${odul.join(' • ')}</div>` : '<div style="margin-top:4px;color:#94a3b8">Bugün bu nesneyi zaten inceledin.</div>'}`);
    ust();
  }
  function kmAcKapat() {
    K.km = !K.km; K.sec = null; K.tara = null; E.el.querySelector('#telKm').style.cssText = K.km ? 'background:#4c1d95;border-color:#a78bfa;color:#fff' : '';
    bilgiYaz(K.km ? '<h4 style="color:#c4b5fd">Karanlık madde modu</h4><div>Görünen her şey sönük. Mor sis, <b>görünmez kütlenin</b> haritası: yoğun yere dokun ve tara. Işığı büken yaylar onu ele verir.</div>' : '<div style="color:#94a3b8">Normal görünüm. Mor simge ile karanlık madde modunu aç: gözle görünmeyen kütleyi ara.</div>');
    try { muzikMotoru.titret(15); } catch (e) { hataKaydi(e, 'tel-km'); }
  }
  function ust() { const t = T(); E.sayi.textContent = `🔭 ${t.g.bak.length}/${K.o.length} bugün • katalog ${Object.keys(t.tur).length}/${SIRA.length}`; }
  function katalog() {
    const t = T(); let k = E.el.querySelector('.kat'); if (k) { k.remove(); return; }
    k = document.createElement('div'); k.className = 'kat';
    k.innerHTML = `<h4 style="margin:0 0 8px;color:#fcd34d;font:900 16px Figtree,system-ui">Teleskop günlüğü ${Object.keys(t.tur).length}/${SIRA.length}</h4>` + SIRA.map(id => { const u = TUR[id], n = t.tur[id]; return n ? `<div class="s"><b>${u.ad}</b> <small style="color:#93c5fd">${u.k} • ${n}×</small><div style="font-size:12px;color:#cbd5e1;margin-top:2px">${u.bilgi}</div></div>` : `<div class="s" style="opacity:.55"><b>???</b> <small>${u.k}</small><div style="font-size:12px">Henüz gözlemlenmedi.</div></div>`; }).join('') + `<div class="s" style="border-color:#2dd4bf"><b>Sinyal parçaları: ${t.sinyal}</b><div style="font-size:12px;color:#99f6e4;margin-top:2px">Her 119 saniyede yinelenen sinyalin parçalarını topla. Yeterince parça bir mesaj oluşturacak.</div></div>`;
    E.el.appendChild(k);
  }

  /* --- girdi --- */
  function dokun(sx, sy) {
    let en = null, ed = 1e9;
    K.o.forEach(o => { if ((o.tur === 'karanlik_madde') !== !!K.km) return; const [px, py] = ekO(o), s = olcek() * K.z, rr = Math.max(o.rad * s * (o.tur.startsWith('bulutsu') ? 1.1 : 1.4), 24), d = Math.hypot(px - sx, py - sy); if (d < rr && d < ed) { en = o; ed = d; } });
    if (!en) { K.sec = null; bilgiYaz(!K.km && UZ.galaksiMi(sx, sy) ? '<div style="color:#94a3b8">Uzak bir galaksi. Teleskop oraya yetişemez.</div>' : K.km ? '<div style="color:#c4b5fd">Mor sisin yoğun olduğu yere dokun: orada görünmez kütle var.</div>' : '<div style="color:#94a3b8">Boş uzay. Sürükleyerek gökyüzünü gez, bir nesneye dokunarak incele.</div>'); return; }
    if ((en.tur === 'karadelik' || en.tur === 'sinyal') && K.z < YAKIN_GEREK) { K.sec = en; bilgiYaz(`<h4>${en.tur === 'karadelik' ? 'Kara delik' : 'Zayıf bir titreşim…'}</h4><div>Çok uzak: net görmek için <b>yakınlaştır</b> (en az ${YAKIN_GEREK}×) ve tekrar dokun.</div>`); return; }
    K.sec = en; K.tara = { o: en, t0: performance.now() }; bilgiYaz('<div style="color:#5eead4;font-weight:800">Taranıyor…</div>');
  }
  function girdi(cv) {
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); K.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now() }); if (K.ptr.size === 2) { const [a, b] = [...K.ptr.values()]; K.pinch0 = Math.hypot(a.x - b.x, a.y - b.y); K.z0 = K.z; } });
    cv.addEventListener('pointermove', e => {
      const p = K.ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (K.ptr.size === 2) { const [a, b] = [...K.ptr.values()]; if (K.pinch0 > 0) { K.z = K.z0 * Math.hypot(a.x - b.x, a.y - b.y) / K.pinch0; sinirla(); } return; }
      const s = olcek() * K.z; K.cx -= dx / s; K.cy -= dy / s; sinirla(); if (K.tara && Math.hypot(e.clientX - p.sx, e.clientY - p.sy) > 8) K.tara = null;
    });
    const bit = e => { const p = K.ptr.get(e.pointerId); K.ptr.delete(e.pointerId); if (!p) return; K.pinch0 = 0; if (Math.hypot(p.x - p.sx, p.y - p.sy) < 8 && performance.now() - p.t < 450 && e.type === 'pointerup') { const r = cv.getBoundingClientRect(); dokun(e.clientX - r.left, e.clientY - r.top); } };
    cv.addEventListener('pointerup', bit); cv.addEventListener('pointercancel', bit);
    cv.addEventListener('wheel', e => { e.preventDefault(); K.z *= e.deltaY < 0 ? 1.15 : 1 / 1.15; sinirla(); }, { passive: false });
  }
  window.teleskopAc = function () {
    if (E) return; durumKur(); const el = document.createElement('div'); el.id = 'telEkran'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Teleskop');
    el.innerHTML = `<div class="ust"><button id="telKapat" aria-label="Kapat">← Geri</button><b id="telSayi">🔭 Teleskop</b><button id="telEksi" aria-label="Uzaklaştır">−</button><button id="telArti" aria-label="Yakınlaştır">＋</button><button id="telKm" aria-label="Karanlık madde"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="5" fill="currentColor"/><circle cx="12" cy="12" r="10" stroke-dasharray="3 4"/></svg></button><button id="telKat" aria-label="Günlük"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/></svg></button></div><canvas id="telCv"></canvas><div class="alt" id="telAlt"></div>`;
    document.body.appendChild(el);
    E = { el, cv: el.querySelector('#telCv'), alt: el.querySelector('#telAlt'), sayi: el.querySelector('#telSayi') };
    el.querySelector('#telKapat').onclick = teleskopKapat; el.querySelector('#telArti').onclick = () => { K.z *= 1.4; sinirla(); }; el.querySelector('#telEksi').onclick = () => { K.z /= 1.4; sinirla(); }; el.querySelector('#telKat').onclick = katalog; el.querySelector('#telKm').onclick = kmAcKapat;
    girdi(E.cv); ust(); bilgiYaz('<div style="color:#cbd5e1"><b>Uzayı incele.</b> Sürükle, yakınlaştır, bir nesneye dokun.</div>');
    K.raf = requestAnimationFrame(cizim); if (window.analitik) analitik('teleskop_acildi', {});
  };
  window.teleskopKapat = function () { if (!E) return; cancelAnimationFrame(K.raf); E.el.remove(); E = null; K = null; try { window.__kolYenile && window.__kolYenile(); } catch (e) { hataKaydi(e, 'tel-yenile'); } };
  /* Koloni arazisindeki teleskop (js/25 çağırır). Avatar yanına gidince "Uzaya bak" düğmesi çıkar. */
  window.telSahneCiz = function (x, px, py, sc, ts, yakin, gece) {
    x.save(); x.translate(px, py); x.scale(sc, sc);
    x.fillStyle = 'rgba(0,0,0,.2)'; x.beginPath(); x.ellipse(0, 2, 30, 8, 0, 0, 7); x.fill();
    const pu = .5 + .5 * Math.sin(ts / 380);
    x.strokeStyle = yakin ? `rgba(94,234,212,${.55 + .4 * pu})` : 'rgba(94,234,212,.28)'; x.lineWidth = yakin ? 2 : 1.2; x.setLineDash([5, 5]); x.lineDashOffset = -ts / 90; x.beginPath(); x.ellipse(0, 1, 34, 9, 0, 0, 7); x.stroke(); x.setLineDash([]);
    if (window.K3 && K3.ciz(x, 'teleskop')) { x.save(); x.globalCompositeOperation = 'lighter'; K3.hale(x, 29, -63, 16 + 6 * pu, [90, 190, 255], (yakin ? .8 : .3) + .3 * K3.gece()); x.restore(); x.restore(); return; }
    x.strokeStyle = '#7b8499'; x.lineWidth = 3.4; x.lineCap = 'round'; x.beginPath(); [[-24, 2], [24, 2], [0, 5]].forEach(([a, b]) => { x.moveTo(0, -42); x.lineTo(a, b); }); x.stroke();
    const sal = Math.sin(ts / 2600) * .05, aci = (yakin ? -52 : -36) * Math.PI / 180 + sal;
    x.save(); x.translate(0, -42); x.rotate(aci);
    const g = x.createLinearGradient(0, -7, 0, 7); g.addColorStop(0, '#f1f5f9'); g.addColorStop(1, '#7b8499'); x.fillStyle = g; x.strokeStyle = '#475069'; x.lineWidth = 1.6;
    x.beginPath(); x.roundRect(-30, -7, 62, 14, 5); x.fill(); x.stroke(); x.fillStyle = '#9aa3bb'; x.beginPath(); x.roundRect(28, -9.5, 18, 19, 5); x.fill(); x.stroke();
    x.fillStyle = '#4b5470'; x.fillRect(-38, -4, 9, 8); x.fillStyle = '#c3cbe0'; x.fillRect(-6, -9, 4, 18);
    const lens = x.createRadialGradient(46, 0, 0, 46, 0, 9 + (yakin ? 6 * pu : 0)); lens.addColorStop(0, gece || yakin ? 'rgba(125,211,252,1)' : 'rgba(125,211,252,.8)'); lens.addColorStop(1, 'rgba(125,211,252,0)'); x.fillStyle = lens; x.beginPath(); x.arc(46, 0, 9 + (yakin ? 6 * pu : 0), 0, 7); x.fill();
    x.restore();
    x.fillStyle = '#475069'; x.beginPath(); x.arc(0, -42, 5, 0, 7); x.fill();
    if (!yakin) { x.fillStyle = `rgba(253,230,138,${.5 + .4 * pu})`; x.font = '800 12px Figtree,sans-serif'; x.textAlign = 'center'; x.fillText('✦', 0, -70 - 3 * pu); }
    x.restore();
  };
  /* Koloni kısayolu: her zaman görünür; kilitliyse kaç bölüm kaldığını söyler */
  window.teleskopKisayol = function () {
    if (kilitAcik('teleskop')) { try { kolModalKapat && kolModalKapat(); } catch (e) { } return teleskopAc(); }
    const n = ZORLUK.kilit.teleskop, z = Math.min(n, v3.zirve || 0);
    toastGoster(`🔭 Teleskop: Bölüm ${n} bitince açılır (${z}/${n})`, 'amber');
  };
  window.telKart = () => '';
  window.__telDurum = () => ({ fx: K && K.fx ? { kd: K.fx.kd.length, kay: K.fx.kay.length, kayToplam: K.fx.toplam || 0, tas: K.fx.tas.length } : null, acik: !!E, z: K && K.z, nesne: K && K.o.map(o => ({ id: o.id, tur: o.tur, x: o.bx !== undefined ? o.bx : o.x, y: o.by !== undefined ? o.by : o.y })), tel: T(), sec: K && K.sec && K.sec.tur });
  window.__telKm = () => { kmAcKapat(); return K.km; };
  window.__telSar = () => { K.cx = DUNYA.w * 3 + 5; K.z = 1; sinirla(); return K.cx; };
  window.__telOdak = (id, z) => { const o = K.o.find(q => q.id === id || q.tur === id); K.cx = o.x; K.cy = o.y; K.z = z || K.z; sinirla(); return ekran(o.x, o.y); };
})();
