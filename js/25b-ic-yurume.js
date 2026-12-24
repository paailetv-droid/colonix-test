/* ColoniX — İÇ MEKÂN YÜRÜYÜŞÜ (ev, Öncü-1, sera): arazideki (js/25) yürüyüşün aynısı, tek yerden.
   • Ekrana basıp kaydır → karakter o yöne (360°) yürür; uzak kaydırınca hızlanır, bırakınca durur. Çember çizilmez. Eşyanın üstünden de başlar.
   • Kaydırmadan dokunmak: oraya yürür / eşyayı kullanır. Hız uzaklığa göre: uzakta hızlı, yaklaşınca yavaş; adım temposu hıza bağlı.
   Oturum nesnesi A: { av:{x,y,dir,yur}, yol:[{x,y}…], bitir, cubuk }. Test: tests/ic_yurume.js */
(function () {
  'use strict';
  const CR = 56, OR = 1.2, OY = 1.5; // tam hız uzaklığı (px); iç mekânda karakter 1,2 kat büyük → hız da; dokunup eşyaya gitmek bekletmesin diye biraz daha hızlı
  const st = document.createElement('style'); st.textContent = '.icSur,.icSur *{touch-action:none!important;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}'; document.head.appendChild(st);
  /* el: sahne kutusu; o.A(): oturum; o.engel(): true ise yürünmez; o.basla(): sürüş başlarken; o.bitti(): bırakınca */
  window.icSurus = function (el, o) {
    let d = null, son = 0; el.classList.add('icSur');
    el.addEventListener('pointerdown', e => { son = 0; if (d || o.engel()) return; d = { id: e.pointerId, bek: true, sx: e.clientX, sy: e.clientY }; });
    el.addEventListener('pointermove', e => {
      if (!d || e.pointerId !== d.id) return; const A = o.A(); if (!A || o.engel()) { if (A) A.cubuk = null; return; }
      if (d.bek) { if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 7) return; d.bek = false; try { el.setPointerCapture(e.pointerId); } catch (x) { } A.yol = []; A.bitir = null; A.hedef = null; if (o.basla) o.basla(); }
      let dx = e.clientX - d.sx, dy = e.clientY - d.sy, u = Math.hypot(dx, dy) || 1;
      if (u > CR) { d.sx += dx * (1 - CR / u); d.sy += dy * (1 - CR / u); dx *= CR / u; dy *= CR / u; u = CR; }   // merkez parmağın peşinden gelir: yön değiştirmek anında olur
      A.cubuk = u < 5 ? null : { nx: dx / u, ny: dy / u, m: Math.pow(u / CR, 1.25) };
    });
    const birak = e => { if (!d || e.pointerId !== d.id) return; const sur = !d.bek; d = null; if (!sur) return; son = performance.now(); const A = o.A(); if (A) { A.cubuk = null; A.av.yur = 0; if (o.bitti) o.bitti(); } };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => el.addEventListener(k, birak)); window.addEventListener('pointerup', birak);
    el.addEventListener('click', e => { if (performance.now() - son < 350) { e.stopPropagation(); e.preventDefault(); } }, true); // sürüşün sonu dokunma sayılmaz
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
  /* Aç ya da yorgun (20'nin altı): her yerde (koloni, ev, Öncü-1) çok yavaş yürür; ekran kenarı kızarır, alarm çalar, Pin ne yapılacağını söyler. */
  const YH = ZORLUK.ciftlik.yuru, dusuk = () => { try { const e = __evIc.E(); return { en: (e.enerji || 0) < YH.esik, tk: (e.tokluk || 0) < YH.esik }; } catch (x) { return { en: false, tk: false }; } };
  window.yuruHiz = () => { const d = dusuk(); return d.en && d.tk ? YH.ikisi : d.en || d.tk ? YH.biri : 1; };
  const gorunur = id => { const o = document.getElementById(id); return !!(o && getComputedStyle(o).display !== 'none'); };
  let once = '', son = 0;
  function acAlarm() {
    const d = dusuk(), kol = gorunur('kolEkran') || gorunur('evIc'), mesgul = document.hidden || window.__duel || document.getElementById('pinSinema') || document.getElementById('hkKart') || document.getElementById('avSec') || (window.__uykuBilgi && __uykuBilgi());
    const s = kol && !mesgul ? (d.tk ? 'a' : '') + (d.en ? 'y' : '') : ''; let o = document.getElementById('acAlarm');
    if (!s) { if (o) o.remove(); once = ''; return; }
    if (!o) { o = document.createElement('div'); o.id = 'acAlarm'; document.body.appendChild(o); }
    const n = Date.now(); if (s === once && n - son < YH.alarmSn * 1000) return; once = s; son = n;
    try { muzikMotoru.efektCal('alarm'); muzikMotoru.titret([60, 60, 60]); } catch (x) { hataKaydi(x, 'ac-alarm'); }
    const en = window.dilAl && dilAl() === 'en', m = d.tk && d.en ? ['Aç ve yorgunsun: ye, uyu.', 'Hungry and tired: eat, sleep.'] : d.tk ? ['Karnın aç: bir şey ye.', 'You are hungry: eat something.'] : ['Enerji düşük: uyu ya da içecek iç.', 'Low energy: sleep or drink the energy drink.'];
    if (window.pinBildir) pinBildir(m[en ? 1 : 0], 'alarm-' + s, 1000);
  }
  window.__acAlarm = acAlarm; setInterval(acAlarm, 1000);
})();
