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

  /* --- çizim yardımcıları --- */
  const onb = new Map();
  function bulutsuDoku(o) {
    const k = o.id; if (onb.has(k)) return onb.get(k);
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(o.tohum);
    const ren = { bulutsu_e: [[255, 90, 150], [255, 150, 70]], bulutsu_y: [[90, 150, 255], [140, 220, 255]], bulutsu_g: [[70, 230, 200], [150, 120, 255]] }[o.tur];
    x.globalCompositeOperation = 'lighter';
    if (o.tur === 'bulutsu_g') {
      const g = x.createRadialGradient(S / 2, S / 2, S * .12, S / 2, S / 2, S * .42); g.addColorStop(0, `rgba(${ren[0]},0)`); g.addColorStop(.6, `rgba(${ren[0]},.55)`); g.addColorStop(.8, `rgba(${ren[1]},.35)`); g.addColorStop(1, `rgba(${ren[1]},0)`); x.fillStyle = g; x.fillRect(0, 0, S, S);
      x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.arc(S / 2, S / 2, 4, 0, 7); x.fill();
    } else {
      for (let i = 0; i < 46; i++) { const a = r() * 6.28, d = Math.pow(r(), .7) * S * .36, px = S / 2 + Math.cos(a) * d, py = S / 2 + Math.sin(a) * d * .8, rad = 22 + r() * 56, col = ren[r() < .5 ? 0 : 1], g = x.createRadialGradient(px, py, 0, px, py, rad); g.addColorStop(0, `rgba(${col},.2)`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2); }
      x.globalCompositeOperation = 'source-over'; for (let i = 0; i < 30; i++) { x.fillStyle = `rgba(255,255,255,${.3 + r() * .6})`; const a = r() * 6.28, d = r() * S * .3; x.fillRect(S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d, 1.4, 1.4); }
    }
    onb.set(k, c); if (onb.size > 30) onb.delete(onb.keys().next().value); return c;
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
    const F = K.fx;
    F.tas.forEach(q => {
      if (q.kom) { const n = q.il.length; for (let i = 1; i < n; i++) { const a = i / n; x.strokeStyle = `rgba(150,210,255,${a * .5})`; x.lineWidth = 1 + a * 5; x.beginPath(); x.moveTo(q.il[i - 1][0], q.il[i - 1][1]); x.lineTo(q.il[i][0], q.il[i][1]); x.stroke(); } parilti(x, q.x, q.y, 16, '200,235,255', .9); x.fillStyle = '#fff'; x.beginPath(); x.arc(q.x, q.y, 3, 0, 7); x.fill(); return; }
      const n = q.il.length; for (let i = 1; i < n; i++) { const a = i / n; x.strokeStyle = `rgba(255,${120 + a * 80 | 0},50,${a * .45})`; x.lineWidth = 1 + a * q.b * .5; x.beginPath(); x.moveTo(q.il[i - 1][0], q.il[i - 1][1]); x.lineTo(q.il[i][0], q.il[i][1]); x.stroke(); }
      parilti(x, q.x, q.y, q.b * 2.6, '255,150,60', .7); x.save(); x.translate(q.x, q.y); x.rotate(q.d); x.fillStyle = '#6b5a4a'; x.strokeStyle = '#ffb36b'; x.lineWidth = 1; x.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.2832, rr = q.b * (.7 + .3 * Math.sin(k * 2.7 + q.b)); x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.closePath(); x.fill(); x.stroke(); x.restore();
    });
  }
  function fxCizUst(x) { // kayan yıldızlar (en üstte)
    K.fx.kay.forEach(q => { const a = Math.max(0, q.l / q.L), len = q.uz * (.4 + .6 * a), n = Math.hypot(q.vx, q.vy), ux = q.vx / n, uy = q.vy / n, g = x.createLinearGradient(q.x, q.y, q.x - ux * len, q.y - uy * len); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(160,200,255,0)'); x.strokeStyle = g; x.lineWidth = 2; x.lineCap = 'round'; x.beginPath(); x.moveTo(q.x, q.y); x.lineTo(q.x - ux * len, q.y - uy * len); x.stroke(); parilti(x, q.x, q.y, 6, '255,255,255', a * .8); });
  }
  function kdGirdap(x, px, py, r, t) { // kara deliğin etrafındaki parçacıklar çekilir, gerilir, ufukta yok olur
    const yat = .32, F = K.fx;
    // dönen parlak disk kolu
    x.save(); x.globalCompositeOperation = 'lighter'; const da = t / 900; for (let k = 0; k < 3; k++) { const aa = da + k * 2.094; x.strokeStyle = `rgba(255,${170 + k * 20},90,${.16})`; x.lineWidth = r * .5; x.beginPath(); x.ellipse(px, py, r * 2.2, r * 2.2 * yat, 0, aa, aa + .9); x.stroke(); } x.restore();
    F.kd.forEach(q => {
      const dd = q.d, a2 = q.a - .09 / Math.max(.8, dd * .5), X = px + Math.cos(q.a) * dd * r, Y = py + Math.sin(q.a) * dd * r * yat, X0 = px + Math.cos(a2) * (dd + .1) * r, Y0 = py + Math.sin(a2) * (dd + .1) * r * yat;
      if (Math.sin(q.a) < 0 && dd < 1.6) return; // diskin arkasında kalan kısım kara deliğin gölgesinde
      const isi = Math.min(1, 1.6 / dd), al = Math.min(1, (dd - 1) * 1.4);
      x.strokeStyle = q.kaya ? `rgba(255,${200 - isi * 70 | 0},${150 - isi * 90 | 0},${al * .6})` : `rgba(255,${150 + isi * 90 | 0},${70 + isi * 100 | 0},${al * .55})`; x.lineWidth = Math.max(.8, q.b * (1 - (dd - 1) * .1)); x.lineCap = 'round'; x.beginPath(); x.moveTo(X0, Y0); x.lineTo(X, Y); x.stroke();
      if (q.kaya) { x.fillStyle = `rgba(180,160,140,${al})`; x.fillRect(X - q.b, Y - q.b, q.b * 2 * (q.buyuk ? 2 : 1), q.b * 2 * (q.buyuk ? 2 : 1)); } else parilti(x, X, Y, q.b * 3, '255,190,110', al * .5);
    });
  }
  const parilti = (x, px, py, r, col, a = 1) => { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(.35, `rgba(${col},${a * .35})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); };
  function yildizCiz(x, px, py, s, col, t) { parilti(x, px, py, s * 3.2, col, .9); x.fillStyle = '#fff'; x.beginPath(); x.arc(px, py, s * .5, 0, 7); x.fill(); x.strokeStyle = `rgba(${col},.55)`; x.lineWidth = Math.max(1, s * .08); x.beginPath(); x.moveTo(px - s * 3, py); x.lineTo(px + s * 3, py); x.moveTo(px, py - s * 3); x.lineTo(px, py + s * 3); x.stroke(); }
  function gezegenCiz(x, o, px, py, rr, t) {
    const r = rng(o.tohum), tn = { gezegen_g: [[240, 190, 120], [190, 120, 70]], gezegen_h: [[220, 200, 160], [150, 130, 100]], gezegen_o: [[90, 170, 255], [20, 70, 160]] }[o.tur];
    if (o.tur === 'gezegen_h') { x.save(); x.translate(px, py); x.rotate(-.35); x.strokeStyle = 'rgba(230,215,180,.55)'; x.lineWidth = rr * .28; x.beginPath(); x.ellipse(0, 0, rr * 2.1, rr * .55, 0, Math.PI, 2 * Math.PI); x.stroke(); x.restore(); }
    const g = x.createRadialGradient(px - rr * .35, py - rr * .35, rr * .1, px, py, rr); g.addColorStop(0, `rgb(${tn[0]})`); g.addColorStop(1, `rgb(${tn[1]})`); x.fillStyle = g; x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill();
    x.save(); x.beginPath(); x.arc(px, py, rr, 0, 7); x.clip();
    if (o.tur !== 'gezegen_o') for (let i = 0; i < 6; i++) { x.fillStyle = `rgba(${i % 2 ? '255,240,210' : '120,70,40'},.18)`; x.fillRect(px - rr, py - rr + (i * 2 + r()) * rr / 6.2, rr * 2, rr * .16); }
    else { x.fillStyle = 'rgba(80,190,110,.55)'; for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse(px + (r() - .5) * rr, py + (r() - .5) * rr, rr * (.15 + r() * .22), rr * (.1 + r() * .16), r() * 3, 0, 7); x.fill(); } x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = rr * .08; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(px - rr * .2 + i * rr * .2, py + (r() - .5) * rr, rr * .5, 3.6, 5.2); x.stroke(); } }
    const sh = x.createRadialGradient(px - rr * .5, py - rr * .5, rr * .3, px + rr * .2, py + rr * .2, rr * 1.25); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,10,.75)'); x.fillStyle = sh; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); x.restore();
    if (o.tur === 'gezegen_h') { x.save(); x.translate(px, py); x.rotate(-.35); x.strokeStyle = 'rgba(240,225,190,.7)'; x.lineWidth = rr * .28; x.beginPath(); x.ellipse(0, 0, rr * 2.1, rr * .55, 0, 0, Math.PI); x.stroke(); x.restore(); }
    if (o.tur === 'gezegen_o') { x.strokeStyle = 'rgba(140,200,255,.35)'; x.lineWidth = rr * .09; x.beginPath(); x.arc(px, py, rr * 1.04, 0, 7); x.stroke(); }
  }
  function ufoCiz(x, px, py, r, t, faz, yakin) {
    const e = Math.sin(t / 900 + faz) * .08; x.save(); x.translate(px, py); x.rotate(e);
    if (yakin) { const g = x.createLinearGradient(0, 0, 0, r * 3.2); g.addColorStop(0, 'rgba(150,255,200,.28)'); g.addColorStop(1, 'rgba(150,255,200,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(-r * .45, r * .3); x.lineTo(r * .45, r * .3); x.lineTo(r * 1.3, r * 3.2); x.lineTo(-r * 1.3, r * 3.2); x.fill(); }
    parilti(x, 0, 0, r * 2.6, '120,255,190', .22);
    const g = x.createLinearGradient(0, -r * .4, 0, r * .5); g.addColorStop(0, '#e2e8f0'); g.addColorStop(1, '#64748b'); x.fillStyle = g; x.strokeStyle = '#334155'; x.lineWidth = 1; x.beginPath(); x.ellipse(0, 0, r * 1.5, r * .5, 0, 0, 7); x.fill(); x.stroke();
    x.fillStyle = 'rgba(125,240,255,.75)'; x.beginPath(); x.ellipse(0, -r * .28, r * .66, r * .55, 0, Math.PI, 7); x.fill();
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832 + t / 500, on = Math.sin(t / 220 + i * 1.7) > -.2; x.fillStyle = on ? '#fde047' : '#78716c'; x.beginPath(); x.arc(Math.cos(a) * r * 1.05, r * .12 + Math.sin(a) * r * .22, Math.max(1.2, r * .09), 0, 7); x.fill(); }
    x.restore();
  }
  function sondaCiz(x, px, py, r, t, faz) {
    x.save(); x.translate(px, py); x.rotate(Math.sin(t / 3000 + faz) * .35);
    x.fillStyle = '#1d4ed8'; x.strokeStyle = '#93c5fd'; x.lineWidth = 1; [-1, 1].forEach(k => { x.beginPath(); x.rect(k > 0 ? r * .55 : -r * 1.9, -r * .38, r * 1.35, r * .76); x.fill(); x.stroke(); });
    x.fillStyle = '#cbd5e1'; x.strokeStyle = '#475569'; x.beginPath(); x.roundRect(-r * .55, -r * .45, r * 1.1, r * .9, 3); x.fill(); x.stroke();
    x.strokeStyle = '#e2e8f0'; x.lineWidth = 1.4; x.beginPath(); x.arc(0, -r * .45, r * .45, Math.PI, 0); x.moveTo(0, -r * .45); x.lineTo(0, -r * 1.05); x.stroke();
    x.fillStyle = Math.sin(t / 400 + faz) > 0 ? '#f87171' : '#7f1d1d'; x.beginPath(); x.arc(0, -r * 1.05, Math.max(1.5, r * .1), 0, 7); x.fill();
    x.restore();
  }
  function karanlikMaddeCiz(x, px, py, rr, t, faz, acik) { // görünmez kütle: yalnızca karanlık madde modunda belirgin; modda değilken çok zayıf bir bozulma ipucu
    const a = acik ? 1 : .07, R = Math.max(30, rr * 1.6);
    x.save(); x.globalCompositeOperation = 'lighter';
    parilti(x, px, py, R * 1.5, '120,70,255', .5 * a);
    for (let i = 0; i < 7; i++) { const an = faz + i * .9 + t / 9000, d = R * (.35 + .5 * ((i * 37) % 10) / 10); parilti(x, px + Math.cos(an) * d, py + Math.sin(an) * d * .8, R * .55, i % 2 ? '90,120,255' : '170,90,255', .35 * a); }
    if (acik) { x.strokeStyle = 'rgba(190,160,255,.5)'; x.lineWidth = 1.5; x.setLineDash([R * .25, R * .18]); for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(px, py, R * (.9 + k * .32), faz + t / 3000 * (k % 2 ? -1 : 1), faz + t / 3000 * (k % 2 ? -1 : 1) + 1.7 + k * .5); x.stroke(); } x.setLineDash([]); } // ışık bükülmesi yayları
    x.restore();
  }
  function karaDelikCiz(x, px, py, r, t, yakin) {
    const a = yakin ? 1 : .55;
    x.save(); x.globalCompositeOperation = 'lighter'; x.translate(px, py);
    const d = x.createRadialGradient(0, 0, r * .9, 0, 0, r * 3.4); d.addColorStop(0, `rgba(255,230,170,${.9 * a})`); d.addColorStop(.25, `rgba(255,140,40,${.55 * a})`); d.addColorStop(1, 'rgba(120,30,0,0)');
    x.save(); x.scale(1, .28); x.fillStyle = d; x.beginPath(); x.arc(0, 0, r * 3.4, 0, 7); x.fill(); x.restore();
    x.restore();
    x.save(); x.translate(px, py); x.fillStyle = '#000'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill();
    x.strokeStyle = `rgba(255,214,150,${.9 * a})`; x.lineWidth = Math.max(1.5, r * .13); x.beginPath(); x.arc(0, 0, r * 1.06, 0, 7); x.stroke();
    x.strokeStyle = `rgba(255,170,70,${.7 * a})`; x.lineWidth = Math.max(1.2, r * .22); x.beginPath(); x.ellipse(0, -r * .05, r * 2.15, r * 1.25, 0, Math.PI * 1.08, Math.PI * 1.92); x.stroke(); // diskin üstten bükülen görüntüsü (mercek etkisi)
    x.strokeStyle = `rgba(140,170,255,${.18 + .1 * Math.sin(t / 700)})`; x.setLineDash([r * .2, r * .3]); x.lineWidth = 1; x.beginPath(); x.arc(0, 0, r * 2.9, 0, 7); x.stroke(); x.setLineDash([]); // Einstein halkası
    x.restore();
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
    const t = T(); K = { cx: DUNYA.w / 2, cy: DUNYA.h / 2, z: 1, o: alanUret(gunNo()), sec: null, tara: null, ptr: new Map(), pinch0: 0, z0: 1, yildiz: [], son: 0, raf: 0, t0: performance.now() };
    fxBaslat();
    const r = rng(gunNo() + 5); for (let i = 0; i < 260; i++) K.yildiz.push({ x: r(), y: r(), d: [.2, .5, 1][i % 3], s: .6 + r() * 1.3, a: .25 + r() * .6 });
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
    const cv = E.cv, dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); const t = now - K.t0, s = olcek() * K.z, hareket = !AZALT, dtF = Math.min(.08, (now - K.fx.son) / 1000); K.fx.son = now; if (hareket) fxGuncelle(dtF);
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#01020a'); g.addColorStop(1, '#0a0f2c'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    K.yildiz.forEach((q, i) => { const px = (((q.x * W - K.cx * s * q.d * .25) % W) + W) % W, py = (((q.y * H - K.cy * s * q.d * .25) % H) + H) % H, tw = .7 + .3 * Math.sin(t / 600 + i); x.fillStyle = `rgba(255,255,255,${q.a * tw})`; x.fillRect(px, py, q.s * q.d + .4, q.s * q.d + .4); });
    const yakin = K.z >= YAKIN_GEREK;
    if (hareket) fxCizAlt(x);
    K.o.forEach(o => {
      const km = o.tur === 'karanlik_madde', dim = K.km && !km ? .28 : 1; x.globalAlpha = dim;
      if (o.bx !== undefined) { o.x = o.bx + Math.cos(t / 3600 + o.faz) * 55; o.y = o.by + Math.sin(t / 2300 + o.faz) * 22; }
      const [px, py] = ekO(o), rr = o.rad * s; if (px < -rr * 4 || py < -rr * 4 || px > W + rr * 4 || py > H + rr * 4) return;
      const gor = T().g.bak.includes(o.id);
      if (o.tur.startsWith('bulutsu')) { x.globalAlpha = dim * (.82 + .1 * Math.sin(t / 1900 + o.faz)); const d = bulutsuDoku(o), nf = 1 + .035 * Math.sin(t / 2600 + o.faz); x.drawImage(d, px - rr * 1.6 * nf, py - rr * 1.6 * nf, rr * 3.2 * nf, rr * 3.2 * nf); x.globalAlpha = dim; }
      else if (o.tur === 'yildiz_k') yildizCiz(x, px, py, Math.max(3, rr * .22), '255,120,90', t);
      else if (o.tur === 'yildiz_m') yildizCiz(x, px, py, Math.max(4, rr * .34), '140,190,255', t);
      else if (o.tur === 'yildiz_c') { const a = t / 900 + o.faz, d = Math.max(7, rr * .55); yildizCiz(x, px + Math.cos(a) * d, py + Math.sin(a) * d * .6, Math.max(3, rr * .2), '255,230,150', t); yildizCiz(x, px - Math.cos(a) * d, py - Math.sin(a) * d * .6, Math.max(2.5, rr * .15), '170,210,255', t); }
      else if (o.tur === 'pulsar') { const a = t / 380 + o.faz; yildizCiz(x, px, py, Math.max(3, rr * .2), '190,160,255', t); x.strokeStyle = 'rgba(200,170,255,.55)'; x.lineWidth = Math.max(1.5, rr * .12); [a, a + Math.PI].forEach(q => { x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(q) * rr * 6, py + Math.sin(q) * rr * 6); x.stroke(); }); }
      else if (o.tur.startsWith('gezegen')) { gezegenCiz(x, o, px, py, Math.max(6, rr), t); if (o.tur !== 'gezegen_h') { const R = Math.max(6, rr), a = t / 1700 + o.faz, mx = px + Math.cos(a) * R * 2.3, my = py + Math.sin(a) * R * .75; if (Math.sin(a) > 0 || Math.abs(Math.cos(a)) > .5) { x.fillStyle = '#cbd5e1'; x.beginPath(); x.arc(mx, my, Math.max(1.6, R * .17), 0, 7); x.fill(); x.fillStyle = 'rgba(0,0,20,.35)'; x.beginPath(); x.arc(mx + 1, my + 1, Math.max(1.6, R * .17), 0, 7); x.fill(); } } }
      else if (o.tur === 'karadelik') { const Rk = Math.max(6, rr); karaDelikCiz(x, px, py, Rk, t, yakin); if (hareket) kdGirdap(x, px, py, Rk, t); }
      else if (o.tur === 'ufo') ufoCiz(x, px, py, Math.max(9, rr), t, o.faz, yakin);
      else if (o.tur === 'sonda') sondaCiz(x, px, py, Math.max(8, rr), t, o.faz);
      else if (km) karanlikMaddeCiz(x, px, py, rr, t, o.faz, K.km);
      else if (o.tur === 'sinyal') { if (yakin) { const ph = (t / 1800) % 1; x.strokeStyle = `rgba(94,234,212,${.9 * (1 - ph)})`; x.lineWidth = 1.6; x.beginPath(); x.arc(px, py, 5 + ph * rr * 3, 0, 7); x.stroke(); parilti(x, px, py, rr * .9, '94,234,212', .9); } else { x.fillStyle = 'rgba(94,234,212,.35)'; x.fillRect(px - 1, py - 1, 2, 2); } }
      if (gor) { x.strokeStyle = 'rgba(134,239,172,.8)'; x.lineWidth = 1.5; x.beginPath(); x.arc(px + Math.max(10, rr * .9), py - Math.max(10, rr * .9), 6, 0, 7); x.stroke(); x.fillStyle = '#86efac'; x.font = '800 9px Figtree,system-ui'; x.textAlign = 'center'; x.fillText('✓', px + Math.max(10, rr * .9), py - Math.max(10, rr * .9) + 3); }
      x.globalAlpha = 1;
      if (K.sec === o) { const R = Math.max(18, rr * (o.tur.startsWith('bulutsu') ? 1.3 : 1.8)); x.strokeStyle = '#fcd34d'; x.lineWidth = 1.6; x.setLineDash([6, 5]); x.lineDashOffset = -t / 40; x.beginPath(); x.arc(px, py, R, 0, 7); x.stroke(); x.setLineDash([]); }
      if (K.tara && K.tara.o === o) { const R = Math.max(22, rr * 2), p = Math.min(1, (performance.now() - K.tara.t0) / 1100); x.strokeStyle = '#5eead4'; x.lineWidth = 3; x.beginPath(); x.arc(px, py, R, -Math.PI / 2, -Math.PI / 2 + p * 6.2832); x.stroke(); x.fillStyle = 'rgba(94,234,212,.12)'; x.beginPath(); x.arc(px, py, R * p, 0, 7); x.fill(); }
    });
    if (hareket) fxCizUst(x);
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
    if (!en) { K.sec = null; bilgiYaz(K.km ? '<div style="color:#c4b5fd">Mor sisin yoğun olduğu yere dokun: orada görünmez kütle var.</div>' : '<div style="color:#94a3b8">Boş uzay. Sürükleyerek gökyüzünü gez, bir nesneye dokunarak incele.</div>'); return; }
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
    girdi(E.cv); ust(); bilgiYaz('<div style="color:#cbd5e1"><b>Uzayı incele.</b> Sürükle: gökyüzünü gez • Sıkıştır ya da ＋ −: yakınlaştır • Bir nesneye dokun: incele.<br><span style="color:#94a3b8">Kara delik ve zayıf titreşimlerde yakınlaştırman gerekebilir. Mor simge: karanlık madde modu.</span></div>');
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
