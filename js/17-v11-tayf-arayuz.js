/* ColoniX — v11: Tayf plakası arayüzü, Nova geçidi müziği
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* =====================================================================
   v11 — TAYF PLAKASI ARAYÜZÜ + NOVA GEÇİDİ MÜZİĞİ
   ===================================================================== */
(function () {
  /* ---------- 0) Çekirdek elementler: açık dolgu, koyu sembol ---------- */
  const PAL = {
    O: ['#7DD3FC', '#0C4A6E'], H: ['#F2B84B', '#5A2E08'], Li: ['#D9F27A', '#3F5212'], B: ['#F9A8D4', '#831843'],
    N: ['#C4B5FD', '#3B0764'], C: ['#FDA4AF', '#881337'], Ar: ['#7EE8C2', '#0B4A3A'], Ne: ['#FDBA74', '#7C2D12']
  };
  Object.keys(PAL).forEach(k => { if (ELEMENTLER[k]) Object.assign(ELEMENTLER[k], { ust: PAL[k][0], orta: PAL[k][0], alt: PAL[k][1], yazi: PAL[k][1] }); });
  const atomNo = s => Math.max(1, TUM_EL.indexOf(s) + 1);
  try { document.fonts.load('700 20px Unbounded'); document.fonts.load('500 12px Figtree'); } catch (e) { hataKaydi(e); }

  /* Blok tasarımı (v2, "mücevher plaka"): degrade gövde + ince çerçeve + cam parlaması + içe oyuk plaka + gölgeli simge.
     Sprite önbelleğinden (js/34) geçtiği için her kare yeniden çizilmez. */
  const hx = h => { h = String(h || '#888888').replace('#', ''); if (h.length === 3) h = h.replace(/./g, c => c + c); return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0]; };
  const kar = (a, b, t) => 'rgb(' + a.map((v, k) => Math.round(v + (b[k] - v) * t)).join(',') + ')';
  const hsl = (h, sa, l, a) => 'hsla(' + Math.round(h) + ',' + Math.round(sa * 100) + '%,' + Math.round(Math.max(0, Math.min(1, l)) * 100) + '%,' + (a == null ? 1 : a) + ')';
  const tonu = rgb => { const [r, g, b] = rgb.map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return 220; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; return h < 0 ? h + 360 : h; };
  /* Görünüm (tema): blok renklerini DOĞRUDAN çizimde değiştirir (CSS filtre iPhone'da güvenilmez). Neon: canlı/parlak, Buz: soğuk mavi, Kristal: keskin doygun. */
  window.__temaParam = function () { const t = (v3.kuf && v3.kuf.tema) || ''; if (!t) return null; if (t.indexOf('hue-rotate(70') === 0) return { id: 'neon', dh: 70, sa: .2, l: .04 }; if (t.indexOf('hue-rotate(150') === 0) return { id: 'buz', dh: 150, buz: 1, sa: .02, l: .08 }; return { id: 'kr', dh: 0, sa: .22, l: -.03 }; };
  kristalTasCiz = function (ctx, x, y, boyut, el, alfa = 1) { // v4 "tok mücevher": doygun koyu renk + eğimli çerçeve + ışıklı plaka + beyaz simge
    const def = ELEMENTLER[el] || ELEMENTLER.O, p = 1.3, bx = x + p, by = y + p, bs = Math.max(4, boyut - p * 2), r = Math.max(3, bs * .2);
    const tm = window.__temaParam ? __temaParam() : null;
    let SA2 = 0, L2 = 0; if (tm) { SA2 = tm.sa; L2 = tm.l + (tm.buz ? [-.02, .03, .13, -.15][atomNo(el) % 4] : 0); } // buz: benzer maviler açıklıkla ayrılır
    const H = tm && tm.buz ? 172 + tonu(hx(def.ust)) / 360 * 100 : (tonu(hx(def.ust)) + (tm ? tm.dh : 0) + 360) % 360, altin = H > 38 && H < 72, L = (altin ? .47 : (H >= 72 && H < 125) ? .36 : (H > 160 && H < 205) ? .38 : .43) + L2, SA = Math.min(1, (altin ? .92 : .78) + SA2);   // sarı: koyu çamur değil, altın tonu; yeşil/turkuaz biraz koyu: beyaz yazı okunur     // sarı/yeşil/turkuaz daha koyu: beyaz yazı okunur kalsın
    const ust = hsl(H, SA, L + .17), orta = hsl(H, SA, L), alt = hsl(H, SA + .05, L - .16), cok = hsl(H, .7, L - .3, .95);
    ctx.save(); ctx.globalAlpha = alfa;
    const yol = (a, b, w, h, rr) => { ctx.beginPath(); ctx.roundRect(a, b, w, h, rr); };
    ctx.fillStyle = 'rgba(2,3,14,.5)'; yol(bx + .4, by + Math.max(1.4, bs * .08), bs, bs, r); ctx.fill();                  // zemin gölgesi
    const g = ctx.createLinearGradient(bx, by, bx + bs * .3, by + bs); g.addColorStop(0, ust); g.addColorStop(.5, orta); g.addColorStop(1, alt);
    ctx.fillStyle = g; yol(bx, by, bs, bs, r); ctx.fill();                                                                 // gövde
    if (bs < 14) { ctx.strokeStyle = cok; ctx.lineWidth = 1; yol(bx + .5, by + .5, bs - 1, bs - 1, r); ctx.stroke(); ctx.restore(); return; }
    ctx.save(); yol(bx, by, bs, bs, r); ctx.clip();
    const b = bs * .13, poly = (pts, fs) => { ctx.fillStyle = fs; ctx.beginPath(); ctx.moveTo(bx + pts[0], by + pts[1]); for (let k = 2; k < pts.length; k += 2) ctx.lineTo(bx + pts[k], by + pts[k + 1]); ctx.closePath(); ctx.fill(); };
    poly([0, 0, bs, 0, bs - b, b, b, b], 'rgba(255,255,255,.40)');                                                         // üst eğim
    poly([0, 0, b, b, b, bs - b, 0, bs], 'rgba(255,255,255,.18)');                                                         // sol eğim
    poly([bs, 0, bs, bs, bs - b, bs - b, bs - b, b], 'rgba(0,0,20,.26)');                                                  // sağ eğim
    poly([0, bs, b, bs - b, bs - b, bs - b, bs, bs], 'rgba(0,0,20,.42)');                                                  // alt eğim
    ctx.restore();
    // plaka: merkez daha parlak, kenar derin; iç kenar çizgisi üstte koyu altta ışık (oyuk hissi)
    const pw = bs - b * 2, pr = Math.max(2, r * .55), px0 = bx + b, py0 = by + b;
    const gp = ctx.createRadialGradient(px0 + pw * .4, py0 + pw * .32, pw * .04, px0 + pw * .5, py0 + pw * .55, pw * .8); gp.addColorStop(0, hsl(H, SA, L + .14)); gp.addColorStop(.6, hsl(H, SA, L + .02)); gp.addColorStop(1, hsl(H, SA + .05, L - .1));
    ctx.fillStyle = gp; yol(px0, py0, pw, pw, pr); ctx.fill();
    const gk = ctx.createLinearGradient(0, py0, 0, py0 + pw); gk.addColorStop(0, 'rgba(0,0,24,.5)'); gk.addColorStop(.5, 'rgba(0,0,24,.1)'); gk.addColorStop(1, 'rgba(255,255,255,.4)');
    ctx.strokeStyle = gk; ctx.lineWidth = Math.max(1, bs * .035); yol(px0 + .5, py0 + .5, pw - 1, pw - 1, pr); ctx.stroke();
    // cam parlaması (yumuşak)
    ctx.save(); yol(px0, py0, pw, pw, pr); ctx.clip();
    const gc = ctx.createLinearGradient(0, py0, 0, py0 + pw * .55); gc.addColorStop(0, 'rgba(255,255,255,.36)'); gc.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gc; ctx.beginPath(); ctx.moveTo(px0, py0); ctx.lineTo(px0 + pw, py0); ctx.lineTo(px0 + pw, py0 + pw * .24); ctx.quadraticCurveTo(px0 + pw * .5, py0 + pw * .6, px0, py0 + pw * .24); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = cok; ctx.lineWidth = 1.2; yol(bx + .6, by + .6, bs - 1.2, bs - 1.2, r); ctx.stroke();                 // koyu dış çizgi
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = .8; yol(bx + 1.6, by + 1.6, bs - 3.2, bs - 3.2, Math.max(2, r - 1)); ctx.stroke(); // ince iç ışık
    // simge: beyaz, koyu kontur ve gölge
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const fs = Math.max(10, Math.floor(bs * (def.simge.length > 1 ? .4 : .48))); ctx.font = `700 ${fs}px Unbounded, sans-serif`;
    const tx = bx + bs / 2, ty = by + bs / 2 + bs * .08;
    ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2.2, bs * .09); ctx.strokeStyle = hsl(H, .8, .13, .9); ctx.strokeText(def.simge, tx, ty + Math.max(.6, bs * .02));
    ctx.fillStyle = '#ffffff'; ctx.fillText(def.simge, tx, ty);
    if (bs >= 26) { ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.font = `700 ${Math.max(7, Math.floor(bs * .19))}px Figtree, sans-serif`; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillText(String(atomNo(el)), bx + bs * .2, by + bs * .17); }
    if (bs >= 22) { const sx = bx + bs * .8, sy = by + bs * .2, u = bs * .07; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.moveTo(sx, sy - u * 1.7); ctx.quadraticCurveTo(sx, sy, sx + u * 1.7, sy); ctx.quadraticCurveTo(sx, sy, sx, sy + u * 1.7); ctx.quadraticCurveTo(sx, sy, sx - u * 1.7, sy); ctx.quadraticCurveTo(sx, sy, sx, sy - u * 1.7); ctx.fill(); }
    ctx.restore();
  };
  { const _k17 = kristalTasCiz;
    kristalTasCiz = function (ctx, x, y, boyut, el, alfa = 1) {
      _k17.apply(this, arguments);
      const tm = window.__temaParam ? __temaParam() : null; if (!tm || boyut < 12) return;
      const p = 1.3, bx = x + p, by = y + p, bs = Math.max(4, boyut - p * 2), r = Math.max(3, bs * .2);
      ctx.save(); ctx.globalAlpha = alfa;
      const yol = (a, b, w, h, rr) => { ctx.beginPath(); ctx.roundRect(a, b, w, h, rr); };
      if (tm.id === 'neon') {                    // parlak neon tüp çerçeve + dış ışıma
        ctx.shadowColor = '#22f0ff'; ctx.shadowBlur = bs * .35; ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = Math.max(1.5, bs * .07); yol(bx + 1, by + 1, bs - 2, bs - 2, r); ctx.stroke();
        ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,60,230,.85)'; ctx.lineWidth = Math.max(1, bs * .035); yol(bx + bs * .1, by + bs * .1, bs * .8, bs * .8, r * .7); ctx.stroke();
      } else if (tm.id === 'buz') {              // buzlanma: beyaz kırağı + kristal çatlak çizgileri
        const g = ctx.createLinearGradient(bx, by, bx, by + bs); g.addColorStop(0, 'rgba(235,250,255,.55)'); g.addColorStop(.45, 'rgba(180,225,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,.28)');
        ctx.fillStyle = g; yol(bx, by, bs, bs, r); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = Math.max(1, bs * .035); ctx.beginPath(); ctx.moveTo(bx + bs * .12, by + bs * .88); ctx.lineTo(bx + bs * .4, by + bs * .6); ctx.lineTo(bx + bs * .34, by + bs * .5); ctx.moveTo(bx + bs * .8, by + bs * .2); ctx.lineTo(bx + bs * .62, by + bs * .38); ctx.stroke();
        ctx.strokeStyle = 'rgba(200,240,255,.95)'; ctx.lineWidth = Math.max(1.5, bs * .06); yol(bx + .8, by + .8, bs - 1.6, bs - 1.6, r); ctx.stroke();
      } else {                                   // kristal: kesik mücevher yüzeyleri + altın-beyaz kenar
        ctx.save(); yol(bx, by, bs, bs, r); ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,.30)'; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + bs, by); ctx.lineTo(bx + bs * .5, by + bs * .5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,30,.28)'; ctx.beginPath(); ctx.moveTo(bx, by + bs); ctx.lineTo(bx + bs, by + bs); ctx.lineTo(bx + bs * .5, by + bs * .5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by + bs); ctx.lineTo(bx + bs * .5, by + bs * .5); ctx.closePath(); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,236,170,.95)'; ctx.lineWidth = Math.max(1.4, bs * .06); yol(bx + .8, by + .8, bs - 1.6, bs - 1.6, r); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx + 1, by + 1); ctx.lineTo(bx + bs * .5, by + bs * .5); ctx.lineTo(bx + bs - 1, by + 1); ctx.moveTo(bx + bs * .5, by + bs * .5); ctx.lineTo(bx + bs * .5, by + bs - 1); ctx.stroke();
      }
      ctx.restore();
    };
  }

  /* HTML'deki element kutuları (hedef çipleri, tepkime/harita/kutlama listeleri) oyundaki blokla AYNI görünsün: aynı çizim, resim olarak. */
  const blokOnb = new Map(); let blokStilEl = null;
  const blokCssYaz = () => { if (!blokStilEl) { blokStilEl = document.createElement('style'); blokStilEl.id = 'blokResimleri'; document.head.appendChild(blokStilEl); } blokStilEl.textContent = ':root{' + [...blokOnb].map(([k, u]) => '--bk-' + k + ':url(' + u + ')').join(';') + '}'; };
  window.__blokOnbSil = () => { blokOnb.forEach(u => { try { URL.revokeObjectURL(u); } catch (e) { hataKaydi(e); } }); blokOnb.clear(); }; // tema değişince kutular yeni görünümle çizilsin
  window.blokStil = function (e) { // resim :root değişkeninde durur: HTML kısa ve deterministik kalır
    const def = ELEMENTLER[e] || ELEMENTLER.O;
    if (!blokOnb.has(e)) { try { const c = document.createElement('canvas'); c.width = c.height = 120; kristalTasCiz(c.getContext('2d'), 0, -1.3, 120, e, 1); const b64 = atob(c.toDataURL('image/png').split(',')[1]), ar = new Uint8Array(b64.length); for (let k = 0; k < b64.length; k++) ar[k] = b64.charCodeAt(k); blokOnb.set(e, URL.createObjectURL(new Blob([ar], { type: 'image/png' }))); blokCssYaz(); } catch (er) { hataKaydi(er); return 'background:' + def.ust + ';color:' + def.alt; } }
    return 'background:var(--bk-' + e + ') center/100% 100% no-repeat;color:transparent;box-shadow:none;text-shadow:none';
  };
  try { document.fonts && document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', () => { blokOnb.forEach(u => { try { URL.revokeObjectURL(u); } catch (x) { hataKaydi(x); } }); const ks = [...blokOnb.keys()]; blokOnb.clear(); ks.forEach(k => blokStil(k)); }); } catch (e) { hataKaydi(e); }
  karanlikMaddeIziCiz = function (ctx, x, y, boyut) {
    const p = 2.2, bx = x + p, by = y + p, bs = Math.max(4, boyut - p * 2);
    ctx.save(); ctx.fillStyle = 'rgba(63,208,201,.09)'; ctx.beginPath(); ctx.roundRect(bx, by, bs, bs, 4); ctx.fill();
    ctx.strokeStyle = window.__temaCizgi ? 'rgba(255,255,255,.85)' : 'rgba(63,208,201,.7)'; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.roundRect(bx + .6, by + .6, bs - 1.2, bs - 1.2, 4); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  };

  /* ---------- 1) Simgeler (SVG) ve emoji dönüştürücü ---------- */
  const P = {
    coin: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.6"/><path d="M12 9.6v4.8" opacity=".0"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6L12 16.7 6.6 19.6l1.1-6L3.2 9.4l6.1-.8z"/>',
    film: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/>',
    shield: '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z"/>',
    hole: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.2"/><path d="M4 12c2-3 6-5 12-3"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
    gift: '<rect x="3.5" y="9" width="17" height="11" rx="2"/><path d="M12 9v11M3.5 13h17M12 9c-1-4-5-4-5-1.5S10.5 9 12 9zm0 0c1-4 5-4 5-1.5S13.5 9 12 9z"/>',
    trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8.5 20h7"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18.5 16l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
    brush: '<path d="M4 20c3 0 4-1.5 4-3a2.5 2.5 0 0 1 5 0c0 2-1 3-5 3zM12 14L20 5l-1-1-9 8"/>',
    snow: '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/>',
    gem: '<path d="M6 4h12l3 5-9 11L3 9z M3 9h18M9 4l-1 5 4 11M15 4l1 5-4 11"/>',
    comet: '<circle cx="16" cy="8" r="4"/><path d="M13 11L4 20M12 7L5 8M16 12l-1 7"/>',
    music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    radar: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><path d="M12 12l6-6"/>',
    bolt: '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
    flask: '<path d="M9.5 3h5M10.5 3v6L5 18.2a2 2 0 0 0 1.8 2.8h10.4a2 2 0 0 0 1.8-2.8L13.5 9V3M7.5 15h9"/>',
    box: '<path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5zM3.5 7.5L12 12l8.5-4.5M12 12v9"/>',
    flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .2 1.5 1 2 1.8 2C10.5 8 11 5.5 12 3z"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
    planet: '<circle cx="12" cy="12" r="5"/><path d="M3.2 15.5C1.8 12.5 6.5 7.5 14.5 5.5M20.8 8.5c1.4 3-3.3 8-11.3 10"/>',
    rocket: '<path d="M12 3c3.5 2 5 5.5 4.5 10l-2 2.5h-5L7.5 13C7 8.5 8.5 5 12 3zM9.5 15.5L7 19M14.5 15.5L17 19"/><circle cx="12" cy="9.5" r="1.5"/>',
    alert: '<path d="M12 3.5L21 19H3z"/><path d="M12 10v4M12 16.8v.2"/>',
    settings: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    home: '<path d="M4 11l8-7 8 7v9H4zM10 20v-6h4v6"/>',
    bag: '<path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0"/>',
    quest: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4v-1h6v1M8.5 11l2 2 4-4M8.5 17h7"/>',
    left: '<path d="M14 5l-7 7 7 7"/>', right: '<path d="M10 5l7 7-7 7"/>', down: '<path d="M5 9l7 7 7-7M5 4h14"/>',
    rot: '<path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5"/>', swap: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>',
    play: '<path d="M8 5l11 7-11 7z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', ban: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 7.8v.2"/>'
  };
  const ICOLOR = { coin: '#F2B84B', star: '#F2B84B', trophy: '#F2B84B', gift: '#F2B84B', gem: '#3FD0C9', flame: '#E2557B' };
  window.ik = (n, s) => `<svg class="ic" width="${s || '1.15em'}" height="${s || '1.15em'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"${ICOLOR[n] ? ` style="color:${ICOLOR[n]}"` : ''} aria-hidden="true">${P[n] || ''}</svg>`;
  const EM = { '🪙': 'coin', '✦': 'coin', '⭐': 'star', '🎬': 'film', '🛡': 'shield', '🕳': 'hole', '⏱': 'clock', '🎁': 'gift', '🏆': 'trophy', '🥇': 'trophy', '🥈': 'trophy', '🥉': 'trophy', '🛸': 'rocket', '🌌': 'sparkle', '🎨': 'brush', '❄': 'snow', '💎': 'gem', '☄': 'comet', '🎼': 'music', '🎵': 'music', '📡': 'radar', '⚡': 'bolt', '🧪': 'flask', '🧊': 'flask', '📦': 'box', '🔥': 'flame', '🎯': 'target', '🪐': 'planet', '🚀': 'rocket', '⚠': 'alert', '⚙': 'settings', '🔊': 'music', '🔒': 'lock', '📍': 'target', '🌍': 'planet', '✨': 'sparkle', '🎉': 'sparkle', '🌟': 'star', '✕': 'x', '✖': 'x', '✔': 'check', '🏅': 'trophy', '👑': 'trophy' };
  const EMRE = /([\u{1F300}-\u{1FAFF}☀-✒✔-➿⏠-⏿⭐✦])️?|️/gu;
  const SKIP = /^(SCRIPT|STYLE|CANVAS|INPUT|TEXTAREA|OPTION|SVG|TITLE)$/;
  function donustur(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.nodeValue && EMRE.test(n.nodeValue) && !(n.parentNode && SKIP.test(n.parentNode.nodeName.toUpperCase())) && !(n.parentElement && n.parentElement.closest('[data-noemoji]'))) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
    const list = []; EMRE.lastIndex = 0; let n; while ((n = w.nextNode())) { list.push(n); EMRE.lastIndex = 0; }
    list.forEach(t => {
      EMRE.lastIndex = 0; const s = t.nodeValue, fr = document.createDocumentFragment(); let last = 0, m; EMRE.lastIndex = 0;
      while ((m = EMRE.exec(s))) {
        if (m.index > last) fr.appendChild(document.createTextNode(s.slice(last, m.index)));
        const nm = m[1] && EM[m[1]]; if (nm) { const sp = document.createElement('span'); sp.style.display = 'inline-flex'; sp.innerHTML = ik(nm); fr.appendChild(sp.firstChild); }
        last = m.index + m[0].length;
      }
      if (last < s.length) fr.appendChild(document.createTextNode(s.slice(last)));
      EMRE.lastIndex = 0; t.parentNode && t.parentNode.replaceChild(fr, t);
    });
  }
  let busy = false;
  const mo = new MutationObserver(() => { if (busy) return; busy = true; try { donustur(document.body); } finally { busy = false; mo.takeRecords(); } });
  donustur(document.body); mo.observe(document.body, { childList: true, subtree: true, characterData: true });

  /* ---------- 2) Alt menü ---------- */
  const NAV = [['gezegen', 'planet', 'Galaksi'], ['gorev', 'quest', 'Görevler'], ['ana', 'home', 'Ana sayfa'], ['element', 'flask', 'Elementler'], ['magaza', 'bag', 'Mağaza']];
  window.navCiz = function (aktif) {
    const nav = document.getElementById('altNav'); if (!nav) return;
    nav.innerHTML = NAV.map(([k, i, y]) => `<button id="nav_${k}" class="${k === aktif ? 'on' : ''}" onclick="navGit('${k}')">${ik(i, 24)}<span>${y}</span>${k === 'gorev' && window.v11Rozet && v11Rozet() ? '<i class="dot"></i>' : ''}</button>`).join('');
  };
  navCiz('ana');

  /* ---------- 3) Başlık logosu ---------- */
  const bt = document.getElementById('baslikTaslar');
  if (bt) bt.innerHTML = `<div style="display:flex;align-items:center;gap:12px"><div class="cxTile" style="width:56px;height:56px;font-size:24px;border-radius:14px"><small style="font-size:8px">119</small>CX</div><div class="cxWord" style="font-size:28px">Coloni<span>X</span></div></div>`;

  /* ---------- 4) MÜZİK: Nova Geçidi ---------- */
  const M = SicakOrgMuzikMotoru.prototype;
  window.maAc = function () { try { KM.start(); } catch (e) { hataKaydi(e); } };
  window.maKilit = function () {}; window.maTik = function () {}; window.maHazirla = function () {}; window.maCal = function () {};
  maAc = window.maAc; maKilit = window.maKilit; maTik = window.maTik; maHazirla = window.maHazirla; maCal = window.maCal;
  function kmTik() {
    try {
      const d = oyunDurumu, m = muzikMotoru, oyunda = d.aktifEkran === 'game';
      KM.setMode(oyunda ? 'game' : 'menu'); KM.setDanger(!!(oyunda && (d.kirmiziAlarm || (d.kalanSure > 0 && d.kalanSure <= 20))));
      KM.setPaused(!!d.duraklatildi); KM.setMuted(!m.ayarlar.muzik || !!window.__muzikSus); KM.setVolume(m.ses ?? 1);
    } catch (e) { hataKaydi(e); }
  }
  M.donguyuBaslat = function () { if (!this.ayarlar.muzik) { return; } try { KM.start(); } catch (e) { hataKaydi(e); } if (!this.donguNo) this.donguNo = setInterval(kmTik, 150); kmTik(); };
  M.donguyuDurdur = function () { if (this.donguNo) { clearInterval(this.donguNo); this.donguNo = null; } try { KM.setMuted(true); } catch (e) { hataKaydi(e); } };
  const _ayD = M.ayarDegistir;
  if (_ayD) M.ayarDegistir = function (k, v) { const r = _ayD.apply(this, arguments); if (k === 'muzik') { if (v) { this.donguyuBaslat(); KM.setMuted(false); } else KM.setMuted(true); } return r; };
  document.addEventListener('visibilitychange', () => { try { KM.hidden(document.hidden); } catch (e) { hataKaydi(e); } });
  const _kfu = kuflariUygula;
  kuflariUygula = function () { _kfu(); try { tahtaKanvas.style.filter = ''; try { __spriteTemizle(); } catch (x) { hataKaydi(x); } blokOnb.forEach(u => { try { URL.revokeObjectURL(u); } catch (x) { hataKaydi(x); } }); const ks = [...blokOnb.keys()]; blokOnb.clear(); ks.forEach(k => blokStil(k)); try { hudYenile(); } catch (x) { hataKaydi(x); } } catch (e) { hataKaydi(e, 'tema'); } try { KM.setPack(v3.kuf.muzik === 'ufuk' ? 'ufuk' : ''); } catch (e) { hataKaydi(e); } };
  try { KM.setPack(v3.kuf.muzik === 'ufuk' ? 'ufuk' : ''); } catch (e) { hataKaydi(e); }
  muzikMotoru.donguyuDurdur(); muzikMotoru.donguyuBaslat();
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, () => { if (muzikMotoru.ayarlar.muzik) { try { KM.start(); } catch (e) { hataKaydi(e); } muzikMotoru.donguyuBaslat(); } }, { passive: true }));
})();

/* ---------- v12.1: müzik parçası seçici ---------- */
(function () {
  const btn = document.getElementById('ayarBtnMuzik'); if (!btn) return;
  const satir = btn.closest('div.flex'); if (!satir) return;
  const kutu = document.createElement('div');
  kutu.className = 'p-2.5 rounded-2xl bg-slate-950/80 border border-amber-200/10';
  kutu.innerHTML = '<div class="font-display font-black text-white mb-2" style="font-size:20px">Müzik</div><div id="parcaSec" style="display:flex;gap:6px;flex-wrap:wrap"></div><div id="parcaAcik" class="text-[11px] mt-1.5" style="color:var(--mute)"></div>';
  satir.insertAdjacentElement('afterend', kutu);
  const LST = [['yildiz', 'Yıldızlar Arası', 'Yumuşak pad, cam gibi yavaş arpej, derin pedal; dinlendirici'], ['cosmos', 'Cosmos', '112 BPM, akan bas, havadar arp, uzay ritmi']];
  const ciz = () => {
    document.getElementById('parcaSec').innerHTML = LST.map(([k, ad]) => `<button type="button" data-k="${k}" style="flex:1;min-height:44px;border-radius:12px;font:700 12px Figtree;${KM.track === k ? 'background:var(--ion);color:#0D1220;border:1px solid var(--ion)' : 'background:transparent;color:var(--star);border:1px solid var(--line)'}">${ad}</button>`).join('');
    document.getElementById('parcaAcik').textContent = LST.find(x => x[0] === KM.track)[2];
    document.querySelectorAll('#parcaSec button').forEach(b => b.onclick = () => { KM.setTrack(b.dataset.k); ciz(); try { KM.stinger(2); } catch (e) { hataKaydi(e); } });
  };
  ciz();
})();
