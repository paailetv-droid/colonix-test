/* ColoniX — İÇ MEKÂN YÜRÜYÜŞÜ (ev, Öncü-1, sera): arazideki (js/25) yürüyüşün aynısı, tek yerden.
   • Dokunma alanı BÜTÜN EKRANDIR (arazi gibi): oda resminin altındaki boşluk ve düğmeler de sürüş başlatır. Yalnız kaydırılabilen liste dikey çekilince kayar.
   • Duvar ve eşya kuralı da tektir: icDunya({ OB, sinir }) → kisit / dolu / yol / kay. Yeni iç mekân bunları kullanır.
   • Ekrana basıp kaydır → karakter o yöne (360°) yürür; uzak kaydırınca hızlanır, bırakınca durur. Çember çizilmez. Eşyanın üstünden de başlar.
   • Kaydırmadan dokunmak: oraya yürür / eşyayı kullanır. Hız uzaklığa göre: uzakta hızlı, yaklaşınca yavaş; adım temposu hıza bağlı.
   Oturum nesnesi A: { av:{x,y,dir,yur}, yol:[{x,y}…], bitir, cubuk }. Test: tests/ic_yurume.js */
(function () {
  'use strict';
  const CR = 56, OR = 1.2, OY = 1.5; // tam hız uzaklığı (px); iç mekânda karakter 1,2 kat büyük → hız da; dokunup eşyaya gitmek bekletmesin diye biraz daha hızlı
  const st = document.createElement('style'); st.textContent = '.icSur,.icSur *{touch-action:none!important;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.icSur .icKay,.icSur .icKay *{touch-action:pan-y!important}'; document.head.appendChild(st);
  /* el: ekranın kökü; o.A(): oturum; o.engel(): true ise yürünmez; o.kay: liste kutusu (seçici); o.pencere: açılır pencere (seçici, içinde sürüş yok); o.basla(): sürüş başlarken; o.bitti(): bırakınca */
  window.icSurus = function (el, o) {
    let d = null, son = 0; el.classList.add('icSur');
    const kayar = () => { const k = o.kay && el.querySelector(o.kay); return k && k.scrollHeight > k.clientHeight + 4 ? k : null; };
    if (o.pencere) { const m = el.querySelector(o.pencere); if (m) m.classList.add('icKay'); }
    if (o.kay) setInterval(() => { if (!o.A()) return; const k = el.querySelector(o.kay); if (k) k.classList.toggle('icKay', !!kayar()); }, 250);
    el.addEventListener('pointerdown', e => {
      if (d && e.isPrimary) biter(); son = 0; if (d || (e.target.closest && (e.target.closest('input,select,textarea') || (o.pencere && e.target.closest(o.pencere))))) return;
      const k = kayar(); d = { id: e.pointerId, bek: true, sx: e.clientX, sy: e.clientY, liste: !!(k && k.contains(e.target)) };
    });
    el.addEventListener('pointermove', e => {
      if (!d || e.pointerId !== d.id) return; const A = o.A(); if (!A || o.engel()) { if (A) A.cubuk = null; d.sx = e.clientX; d.sy = e.clientY; return; } // meşgulken bekler; iş bitince parmağı kaldırmadan yürür
      if (d.bek) { if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 7) return; if (d.liste && Math.abs(e.clientY - d.sy) > Math.abs(e.clientX - d.sx)) { d = null; return; } d.bek = false; try { el.setPointerCapture(e.pointerId); } catch (x) { } A.yol = []; A.bitir = null; A.hedef = null; if (o.basla) o.basla(); }
      let dx = e.clientX - d.sx, dy = e.clientY - d.sy, u = Math.hypot(dx, dy) || 1;
      if (u > CR) { d.sx += dx * (1 - CR / u); d.sy += dy * (1 - CR / u); dx *= CR / u; dy *= CR / u; u = CR; }   // merkez parmağın peşinden gelir: yön değiştirmek anında olur
      A.cubuk = u < 5 ? null : { nx: dx / u, ny: dy / u, m: Math.pow(u / CR, 1.25) };
    });
    const birak = e => { if (!d || e.pointerId !== d.id) return; if (e.type === 'lostpointercapture' && e.target !== el) return; // dokunmada parmak eşyadan ekrana devredilir: bu olay "bırakma" değildir
      const sur = !d.bek; d = null; if (!sur) return; son = performance.now(); const A = o.A(); if (A) { A.cubuk = null; A.av.yur = 0; if (o.bitti) o.bitti(); } };
    /* bırakma haberi hiç gelmezse (bildirim, ekran kaydı, uygulama değişimi) kontrol kilitlenmesin */
    const biter = () => { if (!d) return; const sur = !d.bek; d = null; const A = o.A(); if (sur && A) { A.cubuk = null; A.av.yur = 0; if (o.bitti) o.bitti(); } };
    window.addEventListener('blur', biter); document.addEventListener('visibilitychange', biter); window.addEventListener('pointercancel', birak); window.addEventListener('touchend', e => { if (!e.touches.length) setTimeout(() => { if (d && !d.bek) biter(); }, 60); }, { passive: true });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => el.addEventListener(k, birak)); window.addEventListener('pointerup', birak);
    el.addEventListener('click', e => { if (performance.now() - son < 350) { e.stopPropagation(); e.preventDefault(); } }, true); // sürüşün sonu dokunma sayılmaz
  };
  /* Oda kuralı: OB = eşya dikdörtgenleri [x0,y0,x1,y1] (ayak noktası giremez), sinir(x, y) → duvarların içindeki nokta */
  window.icDunya = function ({ OB, sinir }) {
    const icinde = (p, r) => p.x > r[0] + 1 && p.x < r[2] - 1 && p.y > r[1] + 1 && p.y < r[3] - 1, dolu = p => OB.some(r => icinde(p, r));
    function kesisir(a, b, r) { // doğru parçası dikdörtgenin içinden geçiyor mu (Liang–Barsky)
      const x0 = r[0] + 1, y0 = r[1] + 1, x1 = r[2] - 1, y1 = r[3] - 1, dx = b.x - a.x, dy = b.y - a.y; let t0 = 0, t1 = 1;
      for (const [p, q] of [[-dx, a.x - x0], [dx, x1 - a.x], [-dy, a.y - y0], [dy, y1 - a.y]]) { if (p === 0) { if (q < 0) return false; } else { const r2 = q / p; if (p < 0) { if (r2 > t1) return false; if (r2 > t0) t0 = r2; } else { if (r2 < t0) return false; if (r2 < t1) t1 = r2; } } }
      return t0 < t1;
    }
    function yol(s, g) { // engelleri dolanan en kısa yol (görünürlük grafiği)
      const N = [s, g]; OB.forEach(r => [[r[0], r[1]], [r[2], r[1]], [r[0], r[3]], [r[2], r[3]]].forEach(([x, y]) => { const k = sinir(x, y); if (!dolu(k)) N.push(k); }));
      const gor = (a, b) => !OB.some(r => kesisir(a, b, r)), d = N.map(() => 1e9), on = N.map(() => -1), bit = N.map(() => false); d[0] = 0;
      for (let n = 0; n < N.length; n++) { let u = -1; N.forEach((_, i) => { if (!bit[i] && (u < 0 || d[i] < d[u])) u = i; }); if (u < 0 || d[u] >= 1e9) break; bit[u] = true; if (u === 1) break;
        N.forEach((_, v) => { if (bit[v] || !gor(N[u], N[v])) return; const w = d[u] + Math.hypot(N[u].x - N[v].x, N[u].y - N[v].y); if (w < d[v]) { d[v] = w; on[v] = u; } }); }
      if (on[1] < 0) return [g]; const y = []; for (let i = 1; i > 0; i = on[i]) y.unshift(N[i]); return y;
    }
    /* parmakla sürüş: duvarda ve eşyada durmaz, kenarından kayar; dar geçidin ağzında 18 px'e kadar kendiliğinden hizalanır */
    function kay(x, y, a) {
      const k = sinir(x, y); if (dolu(a) || !dolu(k)) return k;
      const ad = Math.hypot(x - a.x, y - a.y), kx = sinir(x, a.y), ky = sinir(a.x, y), mx = dolu(kx) ? 0 : Math.abs(kx.x - a.x), my = dolu(ky) ? 0 : Math.abs(ky.y - a.y);
      if (Math.max(mx, my) > ad * .35) return mx >= my ? kx : ky;
      const dik = Math.abs(y - a.y) >= Math.abs(x - a.x);
      for (let q = 2; q <= 18; q += 2) for (const s of [1, -1]) {
        const o = dik ? sinir(a.x + s * q, y) : sinir(x, a.y + s * q); if (dolu(o)) continue;
        const n = dik ? sinir(a.x + s * Math.min(q, ad), a.y) : sinir(a.x, a.y + s * Math.min(q, ad)); if (!dolu(n)) return n;
      }
      return mx > 0 ? kx : my > 0 ? ky : { x: a.x, y: a.y };
    }
    return { OB, kisit: sinir, dolu, yol, kay };
  };
  /* Her karede: kis(x, y, av) → izinli nokta (duvar/engel) */
  window.icAdim = function (A, dt, kis) {
    const a = A.av;
    if (A.cubuk) { const c = A.cubuk, yh = yuruHiz(), v = (26 + 134 * c.m) * OR * dt * yh, q = kis(a.x + c.nx * v, a.y + c.ny * v, a); a.x = q.x; a.y = q.y; if (Math.abs(c.nx) > .12) a.dir = c.nx > 0 ? 1 : -1; a.yur = (a.yur || 0) + dt * (.55 + 1.05 * c.m) * yh; return; }
    if (!A.yol || !A.yol.length) return;
    let kal = 0, px = a.x, py = a.y; A.yol.forEach(p => { kal += Math.hypot(p.x - px, p.y - py); px = p.x; py = p.y; });
    const h = Math.min(150, 64 + kal * .22) * yuruHiz(), p = A.yol[0], dx = p.x - a.x, dy = p.y - a.y, u = Math.hypot(dx, dy), ad = h * OY * dt;
    if (u <= ad + .5) { a.x = p.x; a.y = p.y; A.yol.shift(); if (!A.yol.length) { a.yur = 0; const f = A.bitir; A.bitir = null; if (f) f(); } return; }
    a.x += dx / u * ad; a.y += dy / u * ad; if (Math.abs(dx) > 1) a.dir = dx > 0 ? 1 : -1; a.yur = (a.yur || 0) + dt * Math.min(1.6, h / 62);
  };
  /* Aç ya da yorgun (20'nin altı): her yerde (koloni, ev, Öncü-1) çok yavaş yürür; ekran kızarır, alarm çalar; düğmeli uyarıyı js/37zz9b verir. */
  const YH = ZORLUK.ciftlik.yuru, dusuk = () => { try { const e = __evIc.E(); return { en: (e.enerji || 0) < YH.esik, tk: (e.tokluk || 0) < YH.esik }; } catch (x) { return { en: false, tk: false }; } };
  window.yuruHiz = () => { if (window.canYol && canYol()) return 1; /* yönlendirilirken bekletme */ const d = dusuk(); return d.en && d.tk ? YH.ikisi : d.en || d.tk ? YH.biri : 1; };
  const gorunur = id => { const o = document.getElementById(id); return !!(o && getComputedStyle(o).display !== 'none'); };
  let once = '', son = 0;
  function acAlarm() {
    const d = dusuk(), kol = gorunur('kolEkran') || gorunur('evIc'), mesgul = document.hidden || window.__duel || document.getElementById('pinSinema') || document.getElementById('hkKart') || document.getElementById('avSec') || (window.__uykuBilgi && __uykuBilgi());
    const s = kol && !mesgul ? (d.tk ? 'a' : '') + (d.en ? 'y' : '') : ''; let o = document.getElementById('acAlarm');
    if (!s) { if (o) o.remove(); once = ''; return; }
    if (!o) { o = document.createElement('div'); o.id = 'acAlarm'; document.body.appendChild(o); }
    const n = Date.now(); if (s === once && n - son < YH.alarmSn * 1000) return; once = s; son = n;
    try { muzikMotoru.efektCal('alarm'); muzikMotoru.titret([60, 60, 60]); } catch (x) { hataKaydi(x, 'ac-alarm'); }
  }
  window.__acAlarm = acAlarm; setInterval(acAlarm, 1000);
})();
