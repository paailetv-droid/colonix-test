/* ColoniX — v15: duvar kağıdı, sera uyarısı
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* =====================================================================
   v15 — duvar kağıdı (prosedürel uzay) + görünür sera uyarısı
   ===================================================================== */
(function () {
  /* ---------- Duvar kağıdı ---------- */
  function duvarKagidi() {
    const W = 780, H = 1688, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    // gökyüzü
    let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0A0A32'); g.addColorStop(.5, '#1A1160'); g.addColorStop(1, '#0B0F44'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    // bulutsu: düşük çözünürlükte fbm, büyütülerek
    const w = 130, h = 281, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const cx = cv.getContext('2d'), im = cx.createImageData(w, h);
    const hs = (i, j) => { let n = (i * 374761393 + j * 668265263) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
    const vn = (px, py) => { const i = Math.floor(px), j = Math.floor(py), fx = px - i, fy = py - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return (hs(i, j) * (1 - u) + hs(i + 1, j) * u) * (1 - v) + (hs(i, j + 1) * (1 - u) + hs(i + 1, j + 1) * u) * v; };
    const fbm = (px, py) => { let a = .5, s = 0, f = 1; for (let o = 0; o < 5; o++) { s += a * vn(px * f, py * f); f *= 2; a *= .5; } return s; };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const px = i / 26, py = j / 26, q = fbm(px + 3 * fbm(px + 5, py), py + 3 * fbm(px, py + 9)), m = Math.max(0, q - .38) * 2.2, k = (j * w + i) * 4, t = fbm(px * 1.7 + 20, py * 1.7);
      im.data[k] = 120 + 120 * t; im.data[k + 1] = 40 + 60 * (1 - t); im.data[k + 2] = 190 + 50 * t; im.data[k + 3] = Math.min(255, m * 230);
    }
    cx.putImageData(im, 0, 0); x.globalAlpha = .7; x.imageSmoothingEnabled = true; x.drawImage(cv, 0, 0, W, H); x.globalAlpha = 1;
    // yıldızlar
    for (let i = 0; i < 420; i++) { const r = rnd() < .06 ? 2.4 : rnd() < .3 ? 1.5 : .9; x.globalAlpha = .35 + rnd() * .65; x.fillStyle = rnd() < .15 ? '#FFE9A8' : '#FFFFFF'; x.beginPath(); x.arc(rnd() * W, rnd() * H, r, 0, 6.3); x.fill(); }
    x.globalAlpha = 1;
    for (let i = 0; i < 9; i++) { const X = rnd() * W, Y = rnd() * H, r = 7 + rnd() * 5; const rg = x.createRadialGradient(X, Y, 0, X, Y, r * 3); rg.addColorStop(0, 'rgba(255,255,255,.9)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = rg; x.fillRect(X - r * 3, Y - r * 3, r * 6, r * 6); }
    // gezegen çizici
    const gezegen = (X, Y, R, a, b, bant, halka) => {
      x.save(); if (halka) { x.translate(X, Y); x.rotate(-.32); x.scale(1, .26); x.beginPath(); x.arc(0, 0, R * 1.9, Math.PI, 0); x.lineWidth = R * .32; x.strokeStyle = 'rgba(235,205,150,.8)'; x.stroke(); x.restore(); x.save(); }
      x.beginPath(); x.arc(X, Y, R, 0, 6.3); x.clip();
      const gr = x.createRadialGradient(X - R * .35, Y - R * .35, R * .1, X, Y, R * 1.05); gr.addColorStop(0, a); gr.addColorStop(1, b); x.fillStyle = gr; x.fillRect(X - R, Y - R, R * 2, R * 2);
      if (bant) for (let i = 0; i < 9; i++) { x.fillStyle = `rgba(120,70,20,${.08 + rnd() * .14})`; x.fillRect(X - R, Y - R + i * R * .23 + rnd() * 8, R * 2, R * .08 + rnd() * R * .09); }
      const sh = x.createRadialGradient(X + R * .45, Y + R * .45, R * .2, X + R * .45, Y + R * .45, R * 1.5); sh.addColorStop(0, 'rgba(0,0,30,0)'); sh.addColorStop(1, 'rgba(0,0,30,.62)'); x.fillStyle = sh; x.fillRect(X - R, Y - R, R * 2, R * 2); x.restore();
      if (halka) { x.save(); x.translate(X, Y); x.rotate(-.32); x.scale(1, .26); x.beginPath(); x.arc(0, 0, R * 1.9, 0, Math.PI); x.lineWidth = R * .32; x.strokeStyle = 'rgba(235,205,150,.85)'; x.stroke(); x.restore(); }
    };
    gezegen(190, 360, 105, '#F7DDA0', '#B98134', true, true);
    gezegen(70, 1290, 112, '#5DB6FF', '#0C3E84', false, false);
    // karalar (Dünya benzeri benekler)
    x.save(); x.beginPath(); x.arc(70, 1290, 112, 0, 6.3); x.clip(); for (let i = 0; i < 16; i++) { x.fillStyle = `rgba(${70 + rnd() * 40},${150 + rnd() * 60},${70},.8)`; x.beginPath(); x.ellipse(10 + rnd() * 120, 1230 + rnd() * 120, 14 + rnd() * 26, 8 + rnd() * 18, rnd() * 3, 0, 6.3); x.fill(); } x.fillStyle = 'rgba(255,255,255,.28)'; for (let i = 0; i < 10; i++) { x.beginPath(); x.ellipse(0 + rnd() * 140, 1190 + rnd() * 200, 20 + rnd() * 30, 4 + rnd() * 6, rnd() * 3, 0, 6.3); x.fill(); } x.restore();
    gezegen(560, 1030, 44, '#7FA5B8', '#1D3C52', false, false);
    // kuyruklu yıldızlar
    [[620, 520, 250, -110], [150, 1360, 230, -90]].forEach(([X, Y, L, dy]) => { const lg = x.createLinearGradient(X, Y, X - L, Y - dy); lg.addColorStop(0, 'rgba(160,220,255,.95)'); lg.addColorStop(1, 'rgba(160,220,255,0)'); x.strokeStyle = lg; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - L, Y - dy); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, 7, 0, 6.3); x.fill(); });
    // üstte ve altta okunurluk için koyulaştırma
    const dk = x.createLinearGradient(0, 0, 0, H); dk.addColorStop(0, 'rgba(5,5,30,.35)'); dk.addColorStop(.4, 'rgba(5,5,30,0)'); dk.addColorStop(1, 'rgba(5,5,30,.55)'); x.fillStyle = dk; x.fillRect(0, 0, W, H);
    return c.toDataURL('image/jpeg', .82);
  }
  try {
    const url = duvarKagidi();
    document.querySelectorAll('.kozmos-kasa').forEach(k => { k.style.setProperty('background-image', `url(${url})`, 'important'); k.style.setProperty('background-size', 'cover', 'important'); k.style.setProperty('background-position', 'center', 'important'); });
  } catch (e) { hataKaydi(e); }

  /* ---------- Görünür sera uyarısı ---------- */
  const cer = document.querySelector('.tahta-cerceve') || (typeof tahtaCerceve !== 'undefined' ? tahtaCerceve : null);
  const ana = cer && cer.parentElement;
  let banner, vin, dolgu, sonF = 0;
  if (ana) {
    if (getComputedStyle(ana).position === 'static') ana.style.position = 'relative';
    banner = document.createElement('div'); banner.id = 'seraBanner'; kasaEl.appendChild(banner);
  }
  vin = document.createElement('div'); vin.id = 'seraVinyet'; document.body.appendChild(vin);
  const bar = document.querySelector('.sera-bar'); if (bar) { dolgu = document.createElement('div'); dolgu.id = 'seraDolgu'; bar.insertBefore(dolgu, bar.firstChild); }
  const yab = () => { const hs = new Set(Object.keys(aktifGezegenVeHedefleriAl().hedefler)); let f = 0; for (let r = 0; r < SATIR; r++) for (let c = 0; c < SUTUN; c++) { const h = oyunDurumu.izgara[r][c]; if (h && h !== TAS && !hs.has(h)) f++; } return f; };
  setInterval(() => {
    const d = oyunDurumu, oyunda = d && d.aktifEkran === 'game';
    if (!oyunda) { if (banner) banner.style.display = 'none'; vin.style.opacity = 0; return; }
    const s = d.sera || 0; let f = 0; try { f = yab(); } catch (e) { hataKaydi(e); }
    const kirmizi = s >= 65, uyari = s >= 35;
    if (dolgu) { dolgu.style.width = Math.max(3, s) + '%'; const col = kirmizi ? '#FF4468' : s >= 35 ? '#FFB020' : s >= 20 ? '#C6E34A' : '#38D26B'; dolgu.style.background = col; dolgu.style.color = col; }
    if (banner) {
      if (d.meteorUyari) banner.style.display = 'none';
      else if (uyari) {
        banner.style.display = 'block'; if (window.madenMesajYeri) madenMesajYeri(banner);
        banner.style.background = kirmizi ? 'linear-gradient(180deg,#FF6B87,#D81E4A)' : s >= 35 ? 'linear-gradient(180deg,#FFC24A,#E08A00)' : 'linear-gradient(180deg,#C6E34A,#7FAF1B)';
        banner.style.borderColor = kirmizi ? '#FFD0DA' : '#fff'; banner.style.animation = kirmizi ? 'seraAtis .4s infinite alternate' : 'none';
        banner.innerHTML = (kirmizi ? (window.__duel ? 'Sera çöküyor!' : 'Tehlike: koloni risk altında!') : 'Denge bozuluyor') + ` • ${f} yabancı hücre`;
      } else banner.style.display = 'none';
    }
    vin.style.opacity = kirmizi ? (Math.sin(Date.now() / 220) * .25 + .55) : 0;
    sonF = f;
  }, 150);
})();

/* v16: kutlama kartı butonları kapatmasın: dokununca/3.5 sn sonra/ekran değişince kapanır */
(function(){
  const kapat=()=>{const k=document.getElementById('kutlama11');if(k)k.remove();};
  setInterval(()=>{
    const k=document.getElementById('kutlama11'); if(!k) return;
    if(!k.__t){k.__t=Date.now();k.addEventListener('click',kapat);}
    const sira=document.getElementById('siraEkran');
    if(Date.now()-k.__t>3500||oyunDurumu.aktifEkran==='game'||(sira&&sira.classList.contains('katman-acik'))) kapat();
  },300);
})();

/* v17: tek dokunuşla sonraki bölüm (sıralama ekranı araya girmez) */
bolumGecisOnce('kutlama-temizligi', function () {
  const k = document.getElementById('kutlama11'); if (k) k.remove();
  if (oyunDurumu.sira) oyunDurumu.sira.goster = false;
  const s = document.getElementById('siraEkran'); if (s) { s.classList.remove('katman-acik'); s.classList.add('katman-kapali'); }
});
