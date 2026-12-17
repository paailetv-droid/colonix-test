/* ColoniX — Mevsimlik/hava etkinlikleri (süreli): her 7 günlük döngünün ilk 3 günü arazide bir gökyüzü olayı yaşanır.
   Döngü sırası (hafta no % 4): Meteor Yağmuru, Kutup Işığı, Polen Mevsimi, Kristal Sağanağı.
   Etkinlikte gökyüzünden süzülen parıltılara dokunarak altın toplanır (günde en çok 8). Etkinlik dışında kart "sonraki etkinlik" gösterir.
   Durum: v3.ev = { gun, n, top }. Test: __evTest. */
(function () {
  'use strict';
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (tr, en) => EN() ? en : tr;
  const gunNo = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  const EV = [
    { id: 'meteor', ad: ['Meteor Yağmuru', 'Meteor Shower'], renk: [255, 214, 120], not: ['Gökyüzünden düşen yıldızlara dokun!', 'Tap the falling stars!'] },
    { id: 'aurora', ad: ['Kutup Işığı', 'Aurora'], renk: [110, 255, 190], not: ['Yeşil ışık damlalarını topla.', 'Catch the green light drops.'] },
    { id: 'polen', ad: ['Polen Mevsimi', 'Pollen Season'], renk: [255, 160, 220], not: ['Havada uçuşan polenlere dokun.', 'Tap the drifting pollen.'] },
    { id: 'kristal', ad: ['Kristal Sağanağı', 'Crystal Shower'], renk: [150, 200, 255], not: ['Yağan kristalleri yakala.', 'Catch the falling crystals.'] }
  ];
  const DONGU = 7, SURE = 3, GUNLUK = 8, ODUL = 8;
  const durum = () => { const g = gunNo(), c = Math.floor(g / DONGU), k = g % DONGU; return { aktif: k < SURE, e: EV[c % EV.length], kalan: SURE - k, sonraki: k < SURE ? 0 : DONGU - k, snE: EV[(c + 1) % EV.length] }; };
  const ES = () => { const e = (v3.ev = v3.ev || {}); if (e.gun !== gunNo()) { e.gun = gunNo(); e.n = 0; } e.top = e.top || 0; return e; };
  const bilgi = () => { try { const b = window.__kolBilgi(); return kilitAcik('etkinlik') ? b : { yapi: 0 }; } catch (e) { return { yapi: 0 }; } };
  let orb = [], son = 0;
  const kad = () => { try { return window.__kolAv(); } catch (e) { return { x: 600 }; } };
  function uret(ts, d) {
    if (orb.length >= 3 || ts - son < 3500 || ES().n >= GUNLUK) return;
    son = ts; const a = kad(); orb.push({ x: Math.max(30, Math.min(1470, a.x + (Math.random() * 2 - 1) * 150)), y0: 30 + Math.random() * 40, t0: ts, dur: 7000, id: Math.random() });
  }
  window.evCiz = function (N, x, ts, gece, sc) {
    const d = durum(); if (!d.aktif || bilgi().yapi < 1) return; uret(ts, d); const c = d.e.renk;
    orb = orb.filter(o => ts - o.t0 < o.dur);
    N.push({ y: 9000, c: () => {
      if (d.e.id === 'aurora') { const a = kad(); for (let i = 0; i < 3; i++) { const g = x.createLinearGradient(0, 20, 0, 120); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(.5, `rgba(${c},.18)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.beginPath(); x.moveTo(a.x - 220, 120); for (let k = 0; k <= 12; k++) x.lineTo(a.x - 220 + k * 37, 60 + i * 12 + Math.sin(ts / 1100 + k * .7 + i) * 18); x.lineTo(a.x + 220, 120); x.closePath(); x.fill(); } }
      orb.forEach(o => { const u = (ts - o.t0) / o.dur, y = o.y0 + u * 190, px = o.x + Math.sin(ts / 700 + o.id * 9) * (d.e.id === 'polen' ? 14 : 4), gl = x.createRadialGradient(px, y, 1, px, y, 16); gl.addColorStop(0, `rgba(${c},.95)`); gl.addColorStop(1, `rgba(${c},0)`); x.fillStyle = gl; x.beginPath(); x.arc(px, y, 16, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(px, y, 3, 0, 7); x.fill(); if (d.e.id === 'meteor') { x.strokeStyle = `rgba(${c},.5)`; x.lineWidth = 2; x.beginPath(); x.moveTo(px, y); x.lineTo(px - 14, y - 22); x.stroke(); } o.px = px; o.py = y; });
    } });
  };
  function topla(o) {
    const e = ES(), d = durum(); orb = orb.filter(q => q !== o); e.n++; e.top++; oyunDurumu.altin += ODUL;
    try { v3Yaz(); muzikMotoru.efektCal('saf'); toastGoster(`+${ODUL} ${t('altın', 'gold')} • ${e.n}/${GUNLUK}`, 'amber'); } catch (er) { hataKaydi(er, 'ev-topla'); }
    try { window.analitik && analitik('etkinlik_topla', { e: d.e.id }); } catch (er) { hataKaydi(er, 'ev-an'); } try { __kolYenile(); } catch (er) { /* kapalı */ }
  }
  window.evTikla = function (wx, vy) {
    if (!durum().aktif || bilgi().yapi < 1) return false;
    for (const o of orb) if (o.py != null && Math.hypot(wx - o.px, vy - o.py) < 30) { topla(o); return true; } return false;
  };
  window.evKart = function () {
    if (bilgi().yapi < 1) return ''; const d = durum(), e = ES(), ad = t(d.e.ad[0], d.e.ad[1]);
    return d.aktif ? `<div class="card" style="margin-top:6px;border-color:rgb(${d.e.renk})" data-noemoji="1"><b>${ad}</b> <span class="sub">• ${d.kalan} ${t('gün kaldı', 'days left')}</span><div class="sub">${t(d.e.not[0], d.e.not[1])} ${e.n}/${GUNLUK}</div></div>`
      : `<div class="card" style="margin-top:6px" data-noemoji="1"><b>${t('Sonraki etkinlik', 'Next event')}</b> <span class="sub">• ${t(d.snE.ad[0], d.snE.ad[1])}, ${d.sonraki} ${t('gün sonra', 'days')}</span></div>`;
  };
  window.__evTest = { durum, ES, ORB: () => orb, spawn: () => { const a = kad(); orb.push({ x: a.x, y0: 100, t0: performance.now(), dur: 60000, id: .3 }); }, topla, gunNo };
})();
