/* ColoniX — "Kolonim": koloniyi kişiselleştiren ve gösteren katman.
   1) Kimlik: bayrak (renk+amblem) ve marş (4 kısa melodi). Bayrak arazide direkte dalgalanır; dokununca marş çalar + kimlik penceresi.
      Koloni adı/sloganı mevcut tabeladır (js/25).
   2) Fotoğraf modu: arazi görüntüsü + çerçeve (koloni adı, gezegen, tarih, bayrak) → paylaş/indir.
   3) Hediyeler: bir telsiz karakteriyle bağ 3/6/9'a ulaşınca onun hediyesi arazide kalıcı bir nesne olur (Flora-4'ün ağacı vb.); bağ arttıkça büyür.
   4) Yaratık gezintisi: arşivde (js/37c) keşfedilen su altı yaratıkları arazide süzülür.
   5) Karakterler birbirini bilir: telsiz sohbeti açılışında (günde 1) bağı ≥3 olan komşu karakterden söz eder.
   Durum: v3.kim = { bayrak, marsi }. Test: __khTest. */
(function () {
  'use strict';
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (tr, en) => EN() ? en : tr;
  const $ = id => document.getElementById(id);
  const KM = () => { const k = (v3.kim = v3.kim || {}); if (k.bayrak == null) k.bayrak = 0; if (k.marsi == null) k.marsi = 0; return k; };
  const kutu = (id, html, z) => { let o = $(id); if (!o) { o = document.createElement('div'); o.id = id; o.setAttribute('data-noemoji', '1'); document.body.appendChild(o); } o.style.cssText = `position:fixed;inset:0;z-index:${z || 9000};display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(13,18,32,.88)`; o.innerHTML = html; o.onclick = e => { if (e.target === o) o.remove(); }; return o; };
  const ik = (n, s) => window.svgIk ? window.svgIk(n, s) : '';
  const bilgi = () => { try { return window.__kolBilgi(); } catch (e) { return { yapi: 0, kol: '', ad: '' }; } };
  const acik = () => bilgi().yapi >= 1 && kilitAcik('kolonim');

  /* ---------- 1) Bayrak + marş ---------- */
  const FL = { x: 1305, y: 258 };
  const RENK = [['#c4541d', '#f3ead8'], ['#3b82f6', '#ffffff'], ['#10b981', '#fef08a'], ['#a855f7', '#fde68a'], ['#f59e0b', '#1e293b'], ['#06b6d4', '#ffffff'], ['#ec4899', '#ffffff'], ['#64748b', '#fde68a']];
  const AMBLEM = ['yildiz', 'daire', 'elmas', 'serit', 'ucgen', 'ay', 'hac', 'dalga'];
  const MARS = [[['Güneş Marşı', 'Sun Anthem'], [262, 330, 392, 523, 392, 330, 392, 523]], [['Gece Türküsü', 'Night Song'], [220, 262, 330, 294, 262, 220, 196, 220]], [['Yolcu Havası', "Traveller's Air"], [330, 392, 440, 392, 330, 294, 330, 392]], [['Su Altı Uvertürü', 'Undersea Overture'], [196, 247, 294, 392, 349, 294, 247, 294]]];
  function emblem(x, e, r) {
    x.beginPath();
    if (e === 'yildiz') { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); }
    else if (e === 'daire') x.arc(0, 0, r * .8, 0, 7); else if (e === 'elmas') { x.moveTo(0, -r); x.lineTo(r * .8, 0); x.lineTo(0, r); x.lineTo(-r * .8, 0); x.closePath(); }
    else if (e === 'serit') { x.rect(-r, -r * .25, r * 2, r * .5); } else if (e === 'ucgen') { x.moveTo(0, -r); x.lineTo(r, r * .8); x.lineTo(-r, r * .8); x.closePath(); }
    else if (e === 'ay') { x.arc(0, 0, r * .85, .6, 5.7); x.arc(r * .35, 0, r * .6, 5.2, 1.1, true); x.closePath(); } else if (e === 'hac') { x.rect(-r * .25, -r, r * .5, r * 2); x.rect(-r, -r * .25, r * 2, r * .5); }
    else { x.moveTo(-r, 0); for (let i = 0; i <= 8; i++) x.lineTo(-r + i * r / 4, Math.sin(i * 1.6) * r * .35); x.lineTo(r, r * .5); x.lineTo(-r, r * .5); x.closePath(); }
    x.fill();
  }
  function bayrakCiz(x, px, py, s, ts, bi) {
    const [a, b] = RENK[bi % RENK.length], w = 30 + 0, h = 20; x.save(); x.translate(px, py); x.scale(s, s);
    x.fillStyle = 'rgba(0,0,0,.22)'; x.beginPath(); x.ellipse(0, 2, 8, 2.4, 0, 0, 7); x.fill();
    { const m = x.createLinearGradient(-1.2, 0, 1.6, 0); m.addColorStop(0, '#7d828a'); m.addColorStop(.35, '#f1f3f5'); m.addColorStop(1, '#4d535c'); x.fillStyle = m; x.fillRect(-1, -54, 2.2, 56); x.fillStyle = '#3c4149'; x.fillRect(-2.6, -1, 5.4, 3); } x.fillStyle = '#c9ccd1'; x.beginPath(); x.arc(0, -55, 2.4, 0, 7); x.fill();
    x.beginPath(); x.moveTo(1.5, -52); for (let i = 0; i <= 10; i++) x.lineTo(1.5 + i * w / 10, -52 + Math.sin(ts / 260 + i * .6) * 2.2 * (i / 10)); for (let i = 10; i >= 0; i--) x.lineTo(1.5 + i * w / 10, -52 + h + Math.sin(ts / 260 + i * .6) * 2.2 * (i / 10)); x.closePath(); x.fillStyle = a; x.fill();
    x.save(); x.translate(1.5 + w / 2, -52 + h / 2); x.fillStyle = b; emblem(x, AMBLEM[bi % AMBLEM.length], 6.5); x.restore();
    /* kumaş kıvrımı: dalgayla birlikte kayan ışık ve gölge */ x.beginPath(); x.moveTo(1.5, -52); for (let i = 0; i <= 10; i++) x.lineTo(1.5 + i * w / 10, -52 + Math.sin(ts / 260 + i * .6) * 2.2 * (i / 10)); for (let i = 10; i >= 0; i--) x.lineTo(1.5 + i * w / 10, -52 + h + Math.sin(ts / 260 + i * .6) * 2.2 * (i / 10)); x.closePath(); const kv = x.createLinearGradient(1.5, 0, 1.5 + w, 0); for (let i = 0; i <= 10; i++) { const d = Math.cos(ts / 260 + i * .6) * (.35 + i * .065); kv.addColorStop(i / 10, d > 0 ? `rgba(20,8,4,${(.38 * d).toFixed(3)})` : `rgba(255,246,232,${(-.24 * d).toFixed(3)})`); } x.fillStyle = kv; x.fill(); x.restore();
  }
  const bayrakSvg = (bi, px) => { const [a, b] = RENK[bi % RENK.length]; const c = document.createElement('canvas'); c.width = c.height = px * 2; const x = c.getContext('2d'); x.scale(2, 2); x.fillStyle = a; x.beginPath(); x.roundRect ? x.roundRect(2, px * .2, px - 4, px * .6, 5) : x.rect(2, px * .2, px - 4, px * .6); x.fill(); x.translate(px / 2, px / 2); x.fillStyle = b; emblem(x, AMBLEM[bi % AMBLEM.length], px * .2); return `<img src="${c.toDataURL()}" width="${px}" height="${px}" alt="">`; };
  let aud = null;
  function marsCal() {
    try {
      if (window.muzikMotoru && muzikMotoru.ayarlar && muzikMotoru.ayarlar.efekt === false) return;
      aud = aud || new (window.AudioContext || window.webkitAudioContext)(); if (aud.state === 'suspended') aud.resume();
      const n = MARS[KM().marsi % MARS.length][1]; n.forEach((f, i) => { const o = aud.createOscillator(), g = aud.createGain(), t0 = aud.currentTime + i * .33; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.12, t0 + .03); g.gain.exponentialRampToValueAtTime(.001, t0 + .3); o.connect(g); g.connect(aud.destination); o.start(t0); o.stop(t0 + .32); });
    } catch (e) { hataKaydi(e, 'kh-mars'); }
  }
  window.bayrakTikla = function (wx, vy) { if (!acik()) return false; if (Math.abs(wx - (FL.x + 12)) < 28 && vy > FL.y - 62 && vy < FL.y + 8) { marsCal(); kimlikAc(); return true; } return false; };
  function kimlikAc() {
    const k = KM(), kb = bilgi();
    const bay = RENK.map((r, i) => `<button class="btn" style="padding:4px;${i === k.bayrak ? 'outline:2px solid #5eead4' : ''}" onclick="kimlikSec('bayrak',${i})">${bayrakSvg(i, 38)}</button>`).join('');
    const mar = MARS.map((m, i) => `<button class="btn" style="width:100%;margin-top:4px;text-align:left;${i === k.marsi ? 'outline:2px solid #5eead4' : ''}" onclick="kimlikSec('marsi',${i})">${ik('note', 16)} ${t(m[0][0], m[0][1])}</button>`).join('');
    kutu('kimKutu', `<div class="card" style="width:100%;max-width:340px;margin:0;max-height:84vh;overflow:auto;text-align:center"><div style="display:flex;justify-content:center">${bayrakSvg(k.bayrak, 64)}</div><div class="h2" style="margin:6px 0 2px">${kb.kol || kb.ad || t('Kolonim', 'My colony')}</div><div class="sub" style="margin-bottom:10px">${t('Adı ve sloganı tabeladan değiştirebilirsin.', 'Change the name and motto on the sign.')}</div><div class="sub" style="text-align:left">${t('Bayrak', 'Flag')}</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:4px 0 10px">${bay}</div><div class="sub" style="text-align:left">${t('Marş', 'Anthem')}</div>${mar}<button class="btn btn-pri" style="width:100%;margin-top:10px" onclick="document.getElementById('kimKutu').remove()">${t('Tamam', 'OK')}</button></div>`);
  }
  window.kimlikSec = function (t0, i) { const k = KM(); k[t0] = i; v3Yaz(); if (t0 === 'marsi') marsCal(); kimlikAc(); try { __kolYenile(); } catch (e) { hataKaydi(e, 'kh-yen'); } };
  window.kimlikAc = kimlikAc;

  /* ---------- 2) Fotoğraf modu ---------- */
  function fotoUret() {
    const cv = $('kolCv'); if (!cv) return null; const k = KM(), kb = bilgi(), W = 720, ch = Math.round(W * 10 / 13), H = ch + 150, oy = window.__kolOy ? __kolOy() : { OY: 0, VHD: 300 }, srcH = Math.min(cv.height, cv.width * 10 / 13), srcY = Math.max(0, Math.min(cv.height - srcH, (oy.OY + 10) * cv.height / oy.VHD));
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = '#0a0f22'; x.fillRect(0, 0, W, H); x.drawImage(cv, 0, srcY, cv.width, srcH, 0, 0, W, ch);
    x.fillStyle = '#101a3a'; x.fillRect(0, ch, W, 150);
    x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = '700 34px sans-serif'; x.fillText(kb.kol || kb.ad || 'ColoniX', 120, ch + 58);
    x.fillStyle = '#93c5fd'; x.font = '600 22px sans-serif'; x.fillText((kb.ad || '') + ' • ' + new Date().toLocaleDateString(EN() ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }), 120, ch + 96);
    x.fillStyle = '#5eead4'; x.font = '700 20px sans-serif'; x.fillText('ColoniX', 120, ch + 128);
    const [a, b] = RENK[k.bayrak % RENK.length]; x.fillStyle = a; x.beginPath(); x.roundRect ? x.roundRect(24, ch + 36, 78, 54, 8) : x.rect(24, ch + 36, 78, 54); x.fill(); x.save(); x.translate(63, ch + 63); x.fillStyle = b; emblem(x, AMBLEM[k.bayrak % AMBLEM.length], 16); x.restore();
    return c;
  }
  window.kolFoto = function () {
    try {
      const c = fotoUret(); if (!c) return toastGoster(t('Önce koloniyi aç', 'Open the colony first'), 'amber');
      kutu('fotoKutu', `<div class="card" style="width:100%;max-width:340px;margin:0;text-align:center"><div class="h2" style="margin:0 0 8px">${t('Koloni fotoğrafı', 'Colony photo')}</div><img id="fotoOn" alt="" style="width:100%;border-radius:12px;border:1px solid var(--line)" src="${c.toDataURL('image/jpeg', .9)}"><button class="btn btn-pri" style="width:100%;margin-top:10px" onclick="kolFotoPaylas()">${t('Paylaş', 'Share')}</button><button class="btn" style="width:100%;margin-top:6px" onclick="document.getElementById('fotoKutu').remove()">${t('Kapat', 'Close')}</button></div>`);
    } catch (e) { hataKaydi(e, 'kh-foto'); }
  };
  window.kolFotoPaylas = async function () {
    try {
      const c = fotoUret(); if (!c) return; const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)), f = new File([blob], 'colonix-koloni.jpg', { type: 'image/jpeg' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: t('ColoniX kolonim', 'My ColoniX colony') }); return; }
      const a = document.createElement('a'); a.href = c.toDataURL('image/jpeg', .9); a.download = 'colonix-koloni.jpg'; document.body.appendChild(a); a.click(); a.remove(); toastGoster(t('Fotoğraf indirildi', 'Photo saved'), 'amber');
    } catch (e) { if (e && e.name !== 'AbortError') hataKaydi(e, 'kh-foto-paylas'); }
  };

  /* ---------- 3) Hediyeler (kalıcı arazi nesneleri) ---------- */
  const HED = {
    mira: { x: 125, y: 292, ad: ['Boreas-2\'nin feneri', "Boreas-2's lantern"], c: '#fbbf24' }, tano: { x: 672, y: 290, ad: ['Rigel-9\'un küçük robotu', "Rigel-9's little robot"], c: '#94a3b8' },
    sefa: { x: 1010, y: 236, ad: ['Triton-5\'in pusulası', "Triton-5's compass post"], c: '#38bdf8' }, yuna: { x: 1345, y: 290, ad: ['Flora-4\'ün ağacı', "Flora-4's tree"], c: '#4ade80' },
    bora: { x: 1705, y: 236, ad: ['Zephyr-1\'in paratoneri', "Zephyr-1's lightning rod"], c: '#facc15' },
    zil: { x: 250, y: 212, ad: ['Zil\'in kristali', "Zil's crystal"], c: '#a78bfa' }, orru: { x: 1164, y: 212, ad: ['Orru\'nun totemi', "Orru's totem"], c: '#fb923c' }
  };
  const bag = k => { try { return __tls.S().c[k].bag || 0; } catch (e) { return 0; } };
  const hedAcik = k => acik() && bag(k) >= 3;
  function hedCiz(x, k, h, ts) {
    const b = bag(k), g = .8 + .8 * Math.min(1, (b - 3) / 6); x.save(); x.translate(h.x, h.y); x.scale(g * (window.__kolSc ? 1 : 1), g); x.fillStyle = 'rgba(0,0,0,.22)'; x.beginPath(); x.ellipse(0, 1, 11, 3, 0, 0, 7); x.fill(); x.fillStyle = h.c; x.strokeStyle = h.c; x.lineWidth = 2;
    if (k === 'mira') { x.fillRect(-1, -22, 2, 22); x.beginPath(); x.arc(0, -26, 5, 0, 7); x.fill(); const gl = x.createRadialGradient(0, -26, 1, 0, -26, 18 + 3 * Math.sin(ts / 300)); gl.addColorStop(0, 'rgba(251,191,36,.6)'); gl.addColorStop(1, 'rgba(251,191,36,0)'); x.fillStyle = gl; x.beginPath(); x.arc(0, -26, 20, 0, 7); x.fill(); }
    else if (k === 'tano') { x.fillRect(-6, -16, 12, 12); x.fillRect(-4, -22, 8, 6); x.fillStyle = '#0f172a'; x.fillRect(-3, -20, 2, 2); x.fillRect(1, -20, 2, 2); x.fillStyle = h.c; x.fillRect(-5, -4, 3, 4); x.fillRect(2, -4, 3, 4); }
    else if (k === 'sefa') { x.fillRect(-1, -24, 2, 24); x.beginPath(); x.moveTo(1, -24); x.lineTo(14, -20); x.lineTo(1, -16); x.fill(); x.beginPath(); x.moveTo(-1, -20); x.lineTo(-12, -16); x.lineTo(-1, -12); x.fill(); }
    else if (k === 'yuna') { x.fillStyle = '#7c4a21'; x.fillRect(-2, -14, 4, 14); x.fillStyle = h.c; x.beginPath(); x.arc(0, -20, 11, 0, 7); x.arc(-8, -14, 7, 0, 7); x.arc(8, -14, 7, 0, 7); x.fill(); x.fillStyle = '#f9a8d4'; if (b >= 6) { x.beginPath(); x.arc(-5, -21, 2, 0, 7); x.arc(6, -17, 2, 0, 7); x.fill(); } }
    else if (k === 'bora') { x.fillRect(-1, -28, 2, 28); x.beginPath(); x.moveTo(0, -34); x.lineTo(-4, -26); x.lineTo(4, -26); x.fill(); if (Math.floor(ts / 700) % 6 === 0) { x.strokeStyle = '#fef9c3'; x.beginPath(); x.moveTo(0, -34); x.lineTo(5, -42); x.lineTo(1, -42); x.lineTo(6, -52); x.stroke(); } }
    else if (k === 'zil') { x.globalAlpha = .9; x.beginPath(); x.moveTo(0, -30); x.lineTo(8, -14); x.lineTo(0, 0); x.lineTo(-8, -14); x.closePath(); x.fill(); x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.moveTo(0, -30); x.lineTo(3, -14); x.lineTo(0, 0); x.closePath(); x.fill(); }
    else { x.fillRect(-6, -26, 12, 26); x.fillStyle = '#0f172a'; x.fillRect(-4, -22, 3, 3); x.fillRect(1, -22, 3, 3); x.fillRect(-3, -14, 6, 2); x.fillStyle = h.c; x.beginPath(); x.moveTo(-8, -26); x.lineTo(0, -34); x.lineTo(8, -26); x.fill(); }
    x.restore();
  }
  window.khTikla = function (wx, vy) {
    if (!acik()) return false;
    for (const k of Object.keys(HED)) { const h = HED[k]; if (hedAcik(k) && Math.abs(wx - h.x) < 18 && vy > h.y - 40 && vy < h.y + 8) { toastGoster(t(h.ad[0], h.ad[1]) + ' • ' + t('bağ', 'bond') + ' ' + bag(k) + '/10', 'amber'); return true; } }
    const kb = window.__kan && window.__kan.canlar(); void kb; return false;
  };
  function yaratikAd(k) { const e = window.__kan && window.__kan.KAN[k]; return e ? t(e.tr, e.en) : k; }

  /* ---------- 4) Yaratık gezintisi + arazi çizimi ---------- */
  window.khCiz = function (N, x, ts, gece, sc) {
    if (!acik()) return;
    { const tn = window.stilTema && window.stilTema(); if (tn) N.push({ y: 9999, c: () => { x.save(); x.fillStyle = tn; x.fillRect(0, 0, 3400, 1200); x.restore(); } }); }
    N.push({ y: FL.y, c: () => bayrakCiz(x, FL.x, FL.y, sc(FL.y), ts, KM().bayrak) });
    Object.keys(HED).forEach(k => { if (hedAcik(k)) N.push({ y: HED[k].y, c: () => hedCiz(x, k, HED[k], ts) }); });
    const K = window.__kan; if (!K || window.__lite) return; const L = K.canlar().slice(0, 12);
    L.forEach((k, i) => { const T = ts / 1000, a = i * 2.1 + T * (.05 + (i % 4) * .02), px = 150 + (i * 263) % 3000 + Math.cos(a) * 60, py = 120 + (i % 3) * 22 + Math.sin(a * 1.3) * 14, ne = K.NEON[(i * 3 + 1) % K.NEON.length]; N.push({ y: 400, c: () => K.ciz(x, k, px, py, 7 + (i % 3) * 2, T, ne, Math.cos(a) > 0 ? 1 : -1, i, null, gece ? 1 : .75) }); });
  };

  /* ---------- Kart (liste) ---------- */
  window.khKart = function () {
    if (!acik()) return '';
    const k = KM(), n = (window.__kan ? window.__kan.canlar().length : 0), hs = Object.keys(HED).filter(hedAcik).length;
    return `<div class="card" style="margin-top:6px" data-noemoji="1"><div class="rowx" style="justify-content:space-between;gap:8px"><div style="display:flex;gap:8px;align-items:center;min-width:0"><span style="flex:none;display:flex">${bayrakSvg(k.bayrak, 34)}</span><div style="min-width:0"><b>${t('Kolonim', 'My colony')}</b><div class="sub">${t('Hediye', 'Gifts')} ${hs}/${Object.keys(HED).length} • ${t('Yaratık', 'Creatures')} ${n}</div></div></div><div style="display:flex;gap:6px"><button class="btn" onclick="kimlikAc()">${t('Kimlik', 'Identity')}</button>${kilitAcik('stil') ? `<button class="btn" onclick="stilAc()">${t('Stil', 'Style')}</button>` : ''}<button class="btn" onclick="kolFoto()">${t('Foto', 'Photo')}</button></div></div></div>`;
  };

  /* ---------- 5) Karakterler birbirini bilir ---------- */
  const KOM = { mira: ['tano', 'leyla'], tano: ['mira', 'sefa'], sefa: ['yuna', 'tano'], yuna: ['sefa', 'zil'], leyla: ['bora', 'mira'], bora: ['leyla', 'orru'], zil: ['orru', 'yuna'], orru: ['zil', 'bora'] };
  const ORT = { 'mira-tano': ['Rigel-9\'la geçen hafta bir şeyi ölçmeye çalıştık; sonuç "biraz" çıktı. Robotlar için yeterince kesin değilmiş.', 'Rigel-9 and I tried to measure something last week; the result was "a bit". Apparently not precise enough for robots.'], 'mira-leyla': ['Quasar-6 bana bir melodi gönderdi; adını koymamış. Sen dinledin mi?', 'Quasar-6 sent me a melody without a name. Did you hear it?'],
    'tano-sefa': ['Triton-5\'in rotaları benim hesaplarımdan hep %2 farklı çıkıyor. Ya o yanlış ya evren.', "Triton-5's routes always differ 2% from my calculations. Either he is wrong or the universe is."], 'sefa-yuna': ['Flora-4 bana bir tohum yolladı. Rotaya koydum; kokusu bütün gemiye yayıldı.', 'Flora-4 sent me a seed. I put it on the route; the smell filled the whole ship.'],
    'yuna-zil': ['Zil\'le yaprak kokusu üzerine konuştuk. Onların dilinde yeşil bir kelimeyle hem "sakin" hem "uzak" deniyormuş.', 'Zil and I talked about leaf scent. In their language one green word means both "calm" and "far".'], 'leyla-bora': ['Zephyr-1\'in fırtına sesini kaydedip müziğe çevirdim. Kendisi bayıldı, ben de.', 'I turned Zephyr-1\'s storm recordings into music. He loved it, so did I.'],
    'bora-orru': ['Orru, fırtınanın "dev bir nefes" olduğunu söylüyor. Zephyr-1\'se bir "hesap meselesi" diyor. İkisi de haklı olabilir.', 'Orru says a storm is a "giant breath". Zephyr-1 says it is "a matter of calculation". Both could be right.'], 'zil-orru': ['Orru ile Zil aynı yıldıza bakıp farklı isimler söylüyor. Bence ikisi de güzel.', 'Orru and Zil name the same star differently. I think both are lovely.'] };
  window.tlsCapraz = function (k) {
    const s = __tls.S().c[k], b = (() => { const d = new Date(); return d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate(); })(); if (s.xref === b) return null;
    const ad = o => __tls.KIM[o] && __tls.KIM[o].ad, cand = (KOM[k] || []).filter(o => bag(o) >= 3); if (!cand.length) return null;
    const o = cand[b % cand.length], key = [k, o].sort().join('-'), L = ORT[key] || ORT[o + '-' + k]; s.xref = b; if (!L) return null;
    return t(`${ad(o)} hakkında: `, `About ${ad(o)}: `) + t(L[0], L[1]);
  };
  window.__khTest = { HED, RENK, MARS, bayrakSvg, fotoUret, hedAcik, tlsCapraz: window.tlsCapraz, marsCal, ORT, KOM };
})();
