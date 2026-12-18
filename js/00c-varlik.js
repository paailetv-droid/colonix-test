/* ColoniX — Görsel varlık altyapısı: slot manifesti + dosya yoksa kodla üretilen doku (gürültü/gradyan/temas gölgesi).
   Dosya eklemek için assets/README.md. MANIFEST değeri null ise dosya hiç istenmez (404 yok); doluysa yüklenir, yüklenemezse üretilen doku kullanılır. */
(function () {
  'use strict';
  const MANIFEST = { bg_valley: null, ground_regolith: null, room_interior: null, struct_ev: null, struct_sera: null, prop_teleskop: null, prop_tabela: null, avatar_sheet: null };
  const img = {}, doku = {};
  function al(ad) { // yüklenmiş görsel ya da null
    const yol = MANIFEST[ad]; if (!yol) return null;
    if (!(ad in img)) { img[ad] = null; const im = new Image(); im.onload = () => { img[ad] = im; }; im.onerror = () => { img[ad] = false; }; im.src = yol; }
    return img[ad] || null;
  }
  function uret(anahtar, w, h, cizFn) { // çevrimdışı tuvalde bir kez üretip önbelleğe alır
    if (!doku[anahtar]) { const c = document.createElement('canvas'); c.width = w; c.height = h; try { cizFn(c.getContext('2d'), w, h); } catch (e) { if (window.hataKaydi) hataKaydi(e, 'doku'); } doku[anahtar] = c; }
    return doku[anahtar];
  }
  const sil = on => { Object.keys(doku).forEach(k => { if (!on || k.indexOf(on) === 0) delete doku[k]; }); };
  const rnd = s => { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  /* üretilen zemin dokusu: kızıl kum + bazalt kırıkları + rüzgâr dalgaları + damar katmanları. Gri tonlu, tint dışarıdan (kaplama modunda) */
  function zeminTile(tint) {
    return uret('zemin|' + tint, 256, 128, (x, w, h) => {
      const r = rnd(77); x.fillStyle = 'rgb(128,128,128)'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 1400; i++) { const v = 90 + Math.floor(r() * 90); x.fillStyle = `rgba(${v},${v},${v},${.12 + r() * .25})`; x.fillRect(r() * w, r() * h, 1 + r() * 1.6, 1); }
      for (let k = 0; k < 7; k++) { const y0 = 8 + k * 18 + r() * 6, a = 1.2 + r() * 2.2, f = .02 + r() * .03, ph = r() * 6; x.strokeStyle = `rgba(${r() < .5 ? '40,40,40' : '210,210,210'},${.1 + r() * .14})`; x.lineWidth = .8 + r() * .9; x.beginPath(); for (let i = 0; i <= w; i += 4) { const yy = y0 + a * Math.sin(i * f * 6.28 + ph); i ? x.lineTo(i, yy) : x.moveTo(i, yy); } x.stroke(); } // rüzgâr dalgaları (kıvrım uçları duvarı kapatır)
      for (let k = 0; k < 16; k++) { const cx = r() * w, cy = r() * h, rr = 2 + r() * 5; x.fillStyle = 'rgba(30,30,34,.5)'; x.beginPath(); x.moveTo(cx - rr, cy + rr * .4); x.lineTo(cx - rr * .3, cy - rr * .7); x.lineTo(cx + rr, cy - rr * .2); x.lineTo(cx + rr * .7, cy + rr * .5); x.closePath(); x.fill(); x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.moveTo(cx - rr * .3, cy - rr * .7); x.lineTo(cx + rr, cy - rr * .2); x.lineTo(cx + rr * .5, cy - rr * .1); x.lineTo(cx - rr * .5, cy - rr * .45); x.closePath(); x.fill(); x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(cx + rr * .4, cy + rr * .75, rr * 1.1, rr * .35, 0, 0, 7); x.fill(); } // bazalt parçaları + temas gölgesi
    });
  }
  window.Varlik = { MANIFEST, al, uret, sil, rnd, zeminTile };
})();
