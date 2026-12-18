/* ColoniX — Büyük uyarılar + kısa simülasyon, kara delik vakum sesi, meteor patlama sesi.
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil).
   İLKE: uyarı KISA (en çok 3-4 kelime başlık + tek satır talimat), BÜYÜK puntolu, oyunu durdurmaz; ne yapılacağı küçük bir animasyonla gösterilir.
   Öğretici kart her tür için YALNIZ ilk görünüşte (v3.uyd); sonra hiç çıkmaz (meteor hariç: kısa "METEOR!" kartı).
   • buyukUyari('tavan')  → tahta tavana yaklaşırken: Kara Delik düğmesine bas → yığına bırak
   • buyukUyari('meteor') → meteor uyarısı başlarken: Kalkan düğmesine bas
   • Ses: efektCal('karadelik') ölüm sahnesinde (aktifEkran==='blackhole') vakum; 'patlama' = ağır meteor patlaması; 'meteor' uyarısı sonunda düşen ıslık. */
(function () {
  'use strict';
  const T = s => (window.dilCevir ? window.dilCevir(s) : s);
  const P = typeof muzikMotoru !== 'undefined' ? muzikMotoru : null;

  /* =================== SES =================== */
  let gurultu = null;
  function gurBuf(c) { // 3 sn kahverengi gürültü (döngülü), bağlam başına bir kez
    if (gurultu && gurultu.c === c) return gurultu.b;
    const n = c.sampleRate * 3, b = c.createBuffer(1, n, c.sampleRate), v = b.getChannelData(0); let son = 0;
    for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; son = (son + 0.02 * w) / 1.02; v[i] = son * 3.5; }
    gurultu = { c, b }; return b;
  }
  function gur(c, hedef, t, sure, tur, f0, f1, v, q) { // süzgeçli gürültü: f0→f1 taranır, v tepe kazanç, üstel sönüm
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = gurBuf(c); src.loop = true; f.type = tur; f.Q.value = q || 0.7;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + sure);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + Math.min(0.04, sure / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    src.connect(f); f.connect(g); g.connect(hedef); src.start(t, Math.random() * 2); src.stop(t + sure + 0.05); return g;
  }
  function sinus(c, hedef, t, sure, f0, f1, v) { // frekansı kayan sinüs (derin vuruş)
    const o = c.createOscillator(), g = c.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(18, f1), t + sure * 0.55);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    o.connect(g); g.connect(hedef); o.start(t); o.stop(t + sure + 0.05);
  }
  function yumusat(c) { // hafif doygunluk: bas daha dolgun, tepe kırpılmaz
    const w = c.createWaveShaper(), k = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; k[i] = Math.tanh(x * 2.2) / Math.tanh(2.2); } w.curve = k; return w;
  }
  function ses(fn) { try { if (!P || !P.ctx || !P.anaKazanc || !P.ayarlar.efekt) return; fn(P.ctx, P.anaKazanc, P.ctx.currentTime + 0.01); } catch (e) { if (window.hataKaydi) hataKaydi(e, 'uyari-ses'); } }

  /* Kara delik vakumu (oyun bitti sahnesi, ~6,5 sn): içeri çekilen hava, alçalan tarama, derin uğultu, havası gitgide azalan boğuk uzay */
  function vakum() {
    ses((c, hedef, t) => {
      const S = 6.8, m = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(5200, t); lp.frequency.exponentialRampToValueAtTime(260, t + S - 0.6); lp.Q.value = 0.5;
      m.gain.setValueAtTime(0.0001, t); m.gain.exponentialRampToValueAtTime(0.95, t + 0.5); m.gain.setValueAtTime(0.95, t + S - 1.4); m.gain.exponentialRampToValueAtTime(0.0001, t + S);
      m.connect(lp); lp.connect(hedef);
      gur(c, m, t, S, 'bandpass', 2400, 110, 0.9, 1.4);          // içeri çekilen hava: tiz → pes tarama
      gur(c, m, t + 0.1, S - 0.4, 'bandpass', 900, 70, 0.7, 0.9);   // ikinci, daha kalın tarama
      gur(c, m, t, 3.4, 'highpass', 5200, 1800, 0.18, 0.5);       // incecik tıslama (hava gidiyor)
      // derin uğultu: iki sinüs vuruşur, yavaş "nefes" titreşimi
      [38, 41.5].forEach((f, i) => {
        const o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
        o.type = 'sine'; o.frequency.value = f; l.frequency.value = 0.55 + i * 0.12; lg.gain.value = 0.12; l.connect(lg); lg.connect(g.gain);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.34, t + 2.2); g.gain.setValueAtTime(0.34, t + S - 1.5); g.gain.exponentialRampToValueAtTime(0.0001, t + S);
        o.connect(g); g.connect(m); o.start(t); l.start(t); o.stop(t + S + 0.1); l.stop(t + S + 0.1);
      });
      // sondaki "sessizliğe düşüş": son anda kısa alçak darbe
      sinus(c, hedef, t + S - 0.5, 1.0, 55, 26, 0.3);
    });
  }
  /* Kara delik gücü (oyun içi): kısa emiş */
  function emis() { ses((c, hedef, t) => { const m = c.createGain(); m.gain.value = 0.7; m.connect(hedef); gur(c, m, t, 1.1, 'bandpass', 1800, 140, 0.8, 1.2); sinus(c, m, t, 1.0, 70, 34, 0.35); }); }
  /* Meteor çarpması: keskin çatlama + sert alçak patlama + kalın gürültü gövdesi + savrulan enkaz uğultusu */
  function patlama() {
    ses((c, hedef, t) => {
      const m = c.createGain(), ys = yumusat(c), g2 = c.createGain(); m.gain.value = 0.9; g2.gain.value = 0.85; m.connect(ys); ys.connect(g2); g2.connect(hedef);
      gur(c, m, t, 0.07, 'highpass', 1500, 3500, 1.0, 0.7);            // çatlama
      sinus(c, m, t, 1.5, 120, 30, 1.0);                                  // sert alçak patlama
      sinus(c, m, t + 0.02, 1.0, 200, 55, 0.5);
      gur(c, m, t, 1.7, 'lowpass', 4200, 120, 1.0, 0.8);                  // patlama gövdesi
      gur(c, m, t + 0.05, 2.6, 'lowpass', 520, 60, 0.45, 0.6);            // enkaz uğultusu
      for (let i = 0; i < 9; i++) gur(c, m, t + 0.18 + Math.random() * 1.5, 0.05 + Math.random() * 0.06, 'bandpass', 700 + Math.random() * 2600, 300, 0.22 * (1 - i / 12), 2); // çıtırtılar
    });
  }
  /* Düşen meteor: yaklaşırken yükselen, sonra boğuklaşan ıslık */
  function dusus(sure) {
    ses((c, hedef, t) => {
      const m = c.createGain(); m.gain.value = 0.55; m.connect(hedef);
      const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(); o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 6;
      o.frequency.setValueAtTime(1500, t); o.frequency.exponentialRampToValueAtTime(260, t + sure); f.frequency.setValueAtTime(1800, t); f.frequency.exponentialRampToValueAtTime(380, t + sure);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.28, t + sure * 0.85); g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
      o.connect(f); f.connect(g); g.connect(m); o.start(t); o.stop(t + sure + 0.05);
      gur(c, m, t, sure, 'bandpass', 2200, 500, 0.5, 1.0);
    });
  }
  if (P) {
    const _e = P.efektCal;
    P.efektCal = function (t) {
      if (t === 'karadelik') { if (oyunDurumu.aktifEkran === 'blackhole') { if (this.ayarlar.efekt) { this.kilidiAcVeCal(); vakum(); } return; } if (this.ayarlar.efekt) emis(); }
      if (t === 'patlama') { if (this.ayarlar.efekt) { this.kilidiAcVeCal(); patlama(); } return; }
      if (t === 'meteor') { try { const sn = (ZORLUK.meteor.uyari || 3), kisa = Math.min(1.6, sn * 0.45); clearTimeout(window.__mtDus); window.__mtDus = setTimeout(() => { if (oyunDurumu.meteorUyari && oyunDurumu.aktifEkran === 'game') dusus(kisa); }, Math.max(0, (sn - kisa)) * 1000); } catch (e) { if (window.hataKaydi) hataKaydi(e); } }
      return _e.apply(this, arguments);
    };
    window.__uyariSes = { vakum, patlama, dusus, emis };
  }

  /* =================== BÜYÜK UYARI + SİMÜLASYON =================== */
  const RENK = { tavan: '#a78bfa', meteor: '#fbbf24', yabanci: '#fb923c', sera: '#f87171', seraKalkan: '#f87171', ruzgar: '#67e8f9', sis: '#cbd5e1', tas: '#d6d3d1', karaDelik: '#a78bfa' };
  const MET = { tavan: ['TAVAN YAKLAŞIYOR!', 'Kara Delik’e bas, yığına bırak'], meteor: ['METEOR GELİYOR!', 'Kalkan’a bas'], yabanci: ['YABANCI ELEMENT!', 'Çift dokun ya da Fırlat’a bas'], sera: ['SERA BOZULUYOR!', 'Yabancıyı çift dokun ya da Fırlat’la at'], seraKalkan: ['SERA ÇÖKÜYOR!', 'Kalkan’a bas'], ruzgar: ['RÜZGÂR ESİYOR!', 'Parça yana kayar, düzelt'], sis: ['SİS ÇÖKTÜ!', 'Sıradaki parça gizli'], tas: ['TAŞ GELDİ!', 'Satırı doldur, taş kırılır'], karaDelik: ['KARA DELİK AÇILDI!', 'Düğmeye bas, yığına bırak'] };
  const ONEM = { meteor: 3, tavan: 2, yabanci: 1, sera: 1, seraKalkan: 1, ruzgar: 1, sis: 1, tas: 1, karaDelik: 1 };
  const SUREDEMO = { tavan: 5.4, meteor: 4.0, yabanci: 4.2, sera: 4.6, seraKalkan: 4.4, ruzgar: 4.4, sis: 4.2, tas: 4.6, karaDelik: 5.4 };
  const st = document.createElement('style');
  st.textContent = '#uyariKart{position:absolute;left:6%;right:6%;top:26%;z-index:45;border-radius:20px;padding:12px 12px 10px;text-align:center;background:rgba(8,6,26,.9);border:3px solid var(--uc,#fbbf24);box-shadow:0 0 0 2px rgba(0,0,0,.5),0 0 30px var(--uc,#fbbf24);pointer-events:none;transition:opacity .3s,transform .3s;animation:uyariNb .7s ease-in-out infinite alternate}' +
    '#uyariKart .ub{font:900 clamp(20px,6.6vw,28px)/1.05 Figtree,Unbounded,sans-serif;color:var(--uc,#fbbf24);letter-spacing:.02em;text-shadow:0 2px 0 rgba(0,0,0,.6)}' +
    '#uyariKart .ua{font:800 clamp(14px,4.8vw,19px)/1.2 Figtree,sans-serif;color:#fff;margin-top:5px;text-shadow:0 2px 0 rgba(0,0,0,.6)}' +
    '#uyariKart canvas{display:block;margin:8px auto 0;width:100%;max-width:290px;height:auto;border-radius:12px;background:rgba(255,255,255,.04)}' +
    '@keyframes uyariNb{from{transform:scale(1)}to{transform:scale(1.025)}}@media (prefers-reduced-motion:reduce){#uyariKart{animation:none}}';
  document.head.appendChild(st);

  const EL = ['O', 'H', 'C', 'N', 'Fe', 'Ar'];
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x), seg = (t, a, b) => ease((t - a) / (b - a));
  function parmak(x, X, Y, basma) { // dokunma göstergesi: halka + yuvarlak parmak ucu
    x.save(); x.translate(X, Y);
    if (basma > 0) { x.strokeStyle = 'rgba(255,255,255,' + (0.9 - basma * 0.9) + ')'; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 8 + basma * 20, 0, 7); x.stroke(); }
    x.fillStyle = 'rgba(255,255,255,.95)'; x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, basma > 0 && basma < .5 ? 9 : 11, 0, 7); x.fill(); x.stroke(); x.restore();
  }
  function demoTavan(x, t) { // 0-1.4 yığın büyür · 1.4-2.0 parmak düğmeye · 2.0-2.5 basış+delik belirir · 2.5-3.7 parmak deliği yığına sürükler · 3.7-4.6 yutar, yığın alçalır
    const CS = 17, BX = 12, BY = 8, N = 7, M = 9, W = N * CS, H = M * CS;
    x.clearRect(0, 0, 290, 176);
    const baslangic = [4, 5, 4, 5, 4, 3, 4], son = [8, 9, 8, 9, 8, 7, 8], y0 = seg(t, 0, 1.4);
    const yut = seg(t, 3.5, 4.5), c0 = 1, K = 4; // yutulan: sütun 1-4 üst 4 hücre
    x.fillStyle = 'rgba(10,8,30,.9)'; x.fillRect(BX, BY, W, H); x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 1.5; x.strokeRect(BX, BY, W, H);
    // tavan çizgisi
    x.strokeStyle = '#ef4444'; x.lineWidth = 2; x.setLineDash([5, 4]); x.beginPath(); x.moveTo(BX, BY + CS * .6); x.lineTo(BX + W, BY + CS * .6); x.stroke(); x.setLineDash([]);
    const hedefAlcal = yut;
    for (let c = 0; c < N; c++) {
      let h = Math.round(baslangic[c] + (son[c] - baslangic[c]) * y0), alcal = (c >= c0 && c < c0 + K) ? K * hedefAlcal : 0;
      for (let r = 0; r < h; r++) {
        const alt = r, yy = BY + H - (r + 1) * CS + (alcal > 0 ? 0 : 0);
        const ustten = h - 1 - r; // 0 = en üst
        if (c >= c0 && c < c0 + K && ustten < K) { // yutulan blok: deliğe doğru küçülür
          const cx = BX + (c0 + K / 2) * CS, cy = BY + H - (son[c] - K / 2) * CS, p = yut; if (p >= 1) continue;
          const bx = BX + c * CS, by = yy; x.save(); x.translate(bx + CS / 2 + (cx - bx - CS / 2) * p, by + CS / 2 + (cy - by - CS / 2) * p); x.scale(1 - p * .9, 1 - p * .9); x.rotate(p * 4); kristalTasCiz(x, -CS / 2, -CS / 2, CS, EL[(c * 3 + r) % EL.length], 1 - p * .5); x.restore();
        } else { const kay = (c >= c0 && c < c0 + K && ustten >= K) ? K * yut * CS : 0; kristalTasCiz(x, BX + c * CS, yy + kay, CS, EL[(c * 3 + r) % EL.length], 1); }
      }
    }
    // düğme
    const dx = 168, dy = 120, dw = 108, dh = 44, bas = seg(t, 2.0, 2.15) * (1 - seg(t, 2.15, 2.4));
    x.save(); x.translate(dx + dw / 2, dy + dh / 2); x.scale(1 - bas * .06, 1 - bas * .06);
    x.fillStyle = t > 1.4 && t < 3.0 ? '#7c3aed' : '#5b21b6'; x.strokeStyle = '#ddd6fe'; x.lineWidth = 2.5; x.beginPath(); x.roundRect(-dw / 2, -dh / 2, dw, dh, 13); x.fill(); x.stroke();
    x.fillStyle = '#000'; x.beginPath(); x.arc(-dw / 2 + 20, 0, 11, 0, 7); x.fill(); x.strokeStyle = '#c4b5fd'; x.lineWidth = 2; x.stroke();
    x.fillStyle = '#fff'; x.font = '800 15px Figtree,sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('Kara Delik', -dw / 2 + 38, 1); x.restore();
    // kara delik (6×6 alan): düğmeye basınca belirir, parmakla yığına sürüklenir
    let hx = 0, hy = 0, goster = t >= 2.15 && t < 4.4;
    const ax = BX + W / 2, ay = BY + H * .45, tx = BX + (c0 + K / 2) * CS, ty = BY + H - (son[c0] - K / 2) * CS;
    const sur = seg(t, 2.6, 3.5); hx = ax + (tx - ax) * sur; hy = ay + (ty - ay) * sur;
    if (goster) {
      const kuc = seg(t, 2.15, 2.5) * (1 - seg(t, 4.0, 4.4)), R = CS * K / 2 * kuc;
      x.save(); x.translate(hx, hy); const gr = x.createRadialGradient(0, 0, R * .2, 0, 0, R * 1.2); gr.addColorStop(0, '#000'); gr.addColorStop(.7, 'rgba(0,0,0,.95)'); gr.addColorStop(1, 'rgba(139,92,246,0)'); x.fillStyle = gr; x.beginPath(); x.arc(0, 0, R * 1.2, 0, 7); x.fill();
      x.strokeStyle = '#a78bfa'; x.lineWidth = 2.5; x.setLineDash([8, 6]); x.lineDashOffset = -t * 30; x.beginPath(); x.rect(-R, -R, R * 2, R * 2); x.stroke(); x.setLineDash([]);
      x.strokeStyle = 'rgba(196,181,253,.8)'; x.lineWidth = 2; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(0, 0, R * (.35 + k * .22), t * 5 + k * 2, t * 5 + k * 2 + 3.2); x.stroke(); } x.restore();
    }
    // parmak yolu: önce düğmeye, bas, sonra delikle birlikte yığına
    let fx, fy, b = 0;
    if (t < 1.4) { fx = 250; fy = 168; }
    else if (t < 2.0) { const p = seg(t, 1.4, 2.0); fx = 250 + (dx + dw * .7 - 250) * p; fy = 168 + (dy + dh * .6 - 168) * p; }
    else if (t < 2.6) { fx = dx + dw * .7; fy = dy + dh * .6; b = (t - 2.0) / .6; }
    else if (t < 3.5) { fx = hx; fy = hy; b = 0; }
    else { fx = hx; fy = hy; b = Math.min(1, (t - 3.5) / .5) * .8; }
    if (t > 1.2 && t < 4.6) parmak(x, fx, fy, b);
    // ok işareti: delik sürükleme
    if (t >= 2.5 && t < 3.5) { x.fillStyle = 'rgba(255,255,255,.8)'; x.font = '700 13px Figtree,sans-serif'; x.textAlign = 'center'; x.fillText('sürükle', BX + W / 2 + 4, BY + H + 0); }
  }
  function demoMeteor(x, t) { // 0-0.8 meteor görünür · 0.8-1.6 parmak Kalkan'a · 1.6-2.0 basış, kalkan açılır · 2.0-3.0 meteor kalkana çarpıp dağılır
    const CS = 17, BX = 12, BY = 8, N = 7, M = 9, W = N * CS, H = M * CS, hs = [3, 4, 3, 8, 4, 3, 4];
    x.clearRect(0, 0, 290, 176);
    x.fillStyle = 'rgba(10,8,30,.9)'; x.fillRect(BX, BY, W, H); x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 1.5; x.strokeRect(BX, BY, W, H);
    for (let c = 0; c < N; c++) for (let r = 0; r < hs[c]; r++) kristalTasCiz(x, BX + c * CS, BY + H - (r + 1) * CS, CS, EL[(c * 2 + r) % EL.length], 1);
    // hedef sütun vurgusu
    const sx = BX + 3 * CS; x.fillStyle = 'rgba(239,68,68,' + (.12 + .1 * Math.sin(t * 8)) + ')'; x.fillRect(sx, BY, CS, H); x.strokeStyle = '#ef4444'; x.lineWidth = 2; x.strokeRect(sx, BY, CS, H);
    // meteor: sağ üstten hedef sütunun üstüne
    const kal = seg(t, 0.2, 2.4), kalkan = seg(t, 1.6, 2.0), ust = BY + H - hs[3] * CS, mxs = BX + W + 30, mys = BY - 24, mxe = sx + CS / 2, mye = ust - 18;
    const dagil = seg(t, 2.4, 3.2);
    if (t >= 0.2 && dagil < 1) {
      const px = mxs + (mxe - mxs) * kal, py = mys + (mye - mys) * kal;
      if (dagil === 0) {
        x.save(); const iz = x.createLinearGradient(px, py, px + (mxs - mxe) * .35, py + (mys - mye) * .35); iz.addColorStop(0, 'rgba(251,146,60,.9)'); iz.addColorStop(1, 'rgba(251,146,60,0)'); x.strokeStyle = iz; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (mxs - mxe) * .35, py + (mys - mye) * .35); x.stroke();
        x.fillStyle = '#7c2d12'; x.strokeStyle = '#fdba74'; x.lineWidth = 2; x.beginPath(); x.arc(px, py, 9, 0, 7); x.fill(); x.stroke(); x.restore();
      } else { for (let k = 0; k < 8; k++) { const a = k * .8, rr = 6 + dagil * 26; x.fillStyle = 'rgba(253,186,116,' + (1 - dagil) + ')'; x.beginPath(); x.arc(mxe + Math.cos(a) * rr, mye + Math.sin(a) * rr * .8, 3, 0, 7); x.fill(); } }
    }
    // kalkan kubbesi
    if (kalkan > 0) { x.save(); x.translate(sx + CS / 2, ust + 4); x.globalAlpha = kalkan * (dagil > 0 ? 1 - dagil * .5 : 1); const g = x.createRadialGradient(0, 0, 4, 0, 0, 34); g.addColorStop(0, 'rgba(56,189,248,.05)'); g.addColorStop(1, 'rgba(56,189,248,.55)'); x.fillStyle = g; x.strokeStyle = '#7dd3fc'; x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, 32 * kalkan, Math.PI, 0); x.closePath(); x.fill(); x.stroke(); x.restore(); }
    // düğme
    const dx = 168, dy = 120, dw = 108, dh = 44, bas = seg(t, 1.6, 1.75) * (1 - seg(t, 1.75, 2.0));
    x.save(); x.translate(dx + dw / 2, dy + dh / 2); x.scale(1 - bas * .06, 1 - bas * .06);
    x.fillStyle = kalkan > 0 ? '#0284c7' : '#075985'; x.strokeStyle = '#bae6fd'; x.lineWidth = 2.5; x.beginPath(); x.roundRect(-dw / 2, -dh / 2, dw, dh, 13); x.fill(); x.stroke();
    x.strokeStyle = '#e0f2fe'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(-dw / 2 + 12, -9); x.lineTo(-dw / 2 + 24, -13); x.lineTo(-dw / 2 + 36, -9); x.lineTo(-dw / 2 + 34, 6); x.quadraticCurveTo(-dw / 2 + 24, 15, -dw / 2 + 14, 6); x.closePath(); x.stroke();
    x.fillStyle = '#fff'; x.font = '800 16px Figtree,sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('Kalkan', -dw / 2 + 44, 1); x.restore();
    // parmak
    let fx, fy, b = 0;
    if (t < 0.8) { fx = 250; fy = 170; } else if (t < 1.6) { const p = seg(t, .8, 1.6); fx = 250 + (dx + dw * .7 - 250) * p; fy = 170 + (dy + dh * .6 - 170) * p; } else { fx = dx + dw * .7; fy = dy + dh * .6; b = Math.min(1, (t - 1.6) / .7); }
    if (t > 0.6 && t < 3.2) parmak(x, fx, fy, b);
  }

  /* ---- ortak parçalar: küçük tahta, düğme, sera çubuğu ---- */
  const CSZ = 17, TBX = 12, TBY = 8, TN = 7, TM = 9;
  function tahta(x, hs, hedefSut) {
    x.fillStyle = 'rgba(10,8,30,.9)'; x.fillRect(TBX, TBY, TN * CSZ, TM * CSZ); x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 1.5; x.strokeRect(TBX, TBY, TN * CSZ, TM * CSZ);
    for (let c = 0; c < TN; c++) for (let r = 0; r < hs[c]; r++) kristalTasCiz(x, TBX + c * CSZ, TBY + TM * CSZ - (r + 1) * CSZ, CSZ, EL[(c * 2 + r) % EL.length], 1);
  }
  function dugme(x, X, Y, W, H, renk, kenar, yazi, bas, ikon) {
    x.save(); x.translate(X + W / 2, Y + H / 2); x.scale(1 - bas * .06, 1 - bas * .06); x.fillStyle = renk; x.strokeStyle = kenar; x.lineWidth = 2.5; x.beginPath(); x.roundRect(-W / 2, -H / 2, W, H, 13); x.fill(); x.stroke();
    x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineWidth = 2.5;
    if (ikon === 'roket') { x.beginPath(); x.moveTo(-W / 2 + 22, -12); x.lineTo(-W / 2 + 29, 2); x.lineTo(-W / 2 + 22, 0); x.lineTo(-W / 2 + 15, 2); x.closePath(); x.fill(); x.beginPath(); x.moveTo(-W / 2 + 22, 3); x.lineTo(-W / 2 + 22, 11); x.stroke(); }
    else if (ikon === 'kalkan') { x.beginPath(); x.moveTo(-W / 2 + 12, -9); x.lineTo(-W / 2 + 24, -13); x.lineTo(-W / 2 + 36, -9); x.lineTo(-W / 2 + 34, 6); x.quadraticCurveTo(-W / 2 + 24, 15, -W / 2 + 14, 6); x.closePath(); x.stroke(); }
    x.font = '800 16px Figtree,sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(yazi, -W / 2 + (ikon ? 42 : 14), 1); x.restore();
  }
  function seraCubuk(x, v, yan) { // yatay çubuk: yeşil → kırmızı
    const X = 156, Y = 26, W = 120, H = 16; x.fillStyle = '#e5e7eb'; x.font = '800 13px Figtree,sans-serif'; x.textAlign = 'left'; x.textBaseline = 'bottom'; x.fillText('Sera', X, Y - 3);
    x.fillStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.roundRect(X, Y, W, H, 8); x.fill();
    const g = x.createLinearGradient(X, 0, X + W, 0); g.addColorStop(0, '#22c55e'); g.addColorStop(.55, '#facc15'); g.addColorStop(1, '#ef4444'); x.save(); x.beginPath(); x.roundRect(X, Y, W * Math.max(.04, v), H, 8); x.clip(); x.fillStyle = g; x.fillRect(X, Y, W, H); x.restore();
    x.strokeStyle = v > .75 ? '#fecaca' : 'rgba(255,255,255,.35)'; x.lineWidth = v > .75 ? 2.5 : 1.5; x.beginPath(); x.roundRect(X, Y, W, H, 8); x.stroke();
  }
  function yabanciParca(x, px, py, vur) { // kırmızı kesikli çerçeveli yabancı blok + "!" rozeti
    kristalTasCiz(x, px, py, CSZ + 2, 'Md', 1); x.strokeStyle = '#ef4444'; x.lineWidth = 2; x.setLineDash([4, 3]); x.beginPath(); x.roundRect(px - 1, py - 1, CSZ + 4, CSZ + 4, 5); x.stroke(); x.setLineDash([]);
    x.fillStyle = '#ef4444'; x.beginPath(); x.arc(px + CSZ + 3, py - 1, 7, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '900 11px Figtree,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', px + CSZ + 3, py);
  }
  const hs0 = [3, 4, 3, 4, 3, 3, 4];
  function demoYabanci(x, t) { // 0-1.5 yabancı parça düşer · 1.0-1.8 parmak Fırlat'a · 1.8-2.0 basış · 2.0-2.9 parça yukarı fırlar
    x.clearRect(0, 0, 290, 176); tahta(x, hs0, 3);
    const bas = seg(t, 1.8, 1.95) * (1 - seg(t, 1.95, 2.2)), dx = 168, dy = 120;
    const dus = seg(t, 0, 1.5), fir = seg(t, 2.0, 2.9), px = TBX + 3 * CSZ, py = TBY + 6 + (TBY + TM * CSZ - 4 * CSZ - 10) * dus * .9 - (fir * (TM * CSZ + 20));
    if (fir < 1) { if (fir > 0) { x.strokeStyle = 'rgba(251,146,60,.6)'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(px + CSZ / 2, py + CSZ + 24 * fir); x.lineTo(px + CSZ / 2, py + CSZ + 4); x.stroke(); } yabanciParca(x, px, py); }
    x.fillStyle = '#fed7aa'; x.font = '800 13px Figtree,sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle'; if (t < 2.0) x.fillText('Hedef dışı', px + CSZ + 14, py + 8);
    dugme(x, dx, dy, 108, 44, fir > 0 || (t > 1.2 && t < 2.2) ? '#ea580c' : '#9a3412', '#fed7aa', 'Fırlat', bas, 'roket');
    let fx, fy, b = 0; if (t < 1.0) { fx = 250; fy = 170; } else if (t < 1.8) { const q = seg(t, 1.0, 1.8); fx = 250 + (dx + 76 - 250) * q; fy = 170 + (dy + 26 - 170) * q; } else { fx = dx + 76; fy = dy + 26; b = Math.min(1, (t - 1.8) / .7); }
    if (t > .8 && t < 3.0) parmak(x, fx, fy, b);
    if (t > 2.9) { x.fillStyle = '#86efac'; x.font = '900 20px Figtree,sans-serif'; x.textAlign = 'center'; x.fillText('Temiz!', TBX + TN * CSZ / 2, TBY + 40); }
  }
  function demoSera(x, t) { // yabancı bloklar yığılır, çubuk kırmızıya yürür; Fırlat'la atılınca çubuk düşer
    x.clearRect(0, 0, 290, 176); const hs = hs0.map((h, i) => h + (i === 2 || i === 4 ? Math.round(seg(t, 0, 1.4) * 2) : 0)); tahta(x, hs, 2);
    const yab = [2, 4]; const at = seg(t, 2.1, 3.0);
    yab.forEach(c => { if (at < 1) { const y0 = TBY + TM * CSZ - hs[c] * CSZ; yabanciParca(x, TBX + c * CSZ, y0 - at * 130, 0); } });
    const v = t < 1.4 ? .3 + seg(t, 0, 1.4) * .55 : t < 2.1 ? .85 : .85 - at * .55; seraCubuk(x, v);
    const bas = seg(t, 1.9, 2.05) * (1 - seg(t, 2.05, 2.3)), dx = 168, dy = 120; dugme(x, dx, dy, 108, 44, t > 1.3 && t < 3 ? '#ea580c' : '#9a3412', '#fed7aa', 'Fırlat', bas, 'roket');
    let fx, fy, b = 0; if (t < 1.2) { fx = 250; fy = 170; } else if (t < 1.9) { const q = seg(t, 1.2, 1.9); fx = 250 + (dx + 76 - 250) * q; fy = 170 + (dy + 26 - 170) * q; } else { fx = dx + 76; fy = dy + 26; b = Math.min(1, (t - 1.9) / .7); }
    if (t > 1.0 && t < 3.2) parmak(x, fx, fy, b);
  }
  function demoSeraKalkan(x, t) { // çubuk kırmızıda, Kalkan'a basınca sera kubbeyle korunur
    x.clearRect(0, 0, 290, 176); tahta(x, hs0.map(h => h + 2), 0);
    const v = Math.min(.96, .6 + seg(t, 0, 1.6) * .36) + (seg(t, 2.2, 3.0) > 0 ? 0 : 0); seraCubuk(x, v);
    const kal = seg(t, 2.0, 2.5); // sera simgesi
    x.save(); x.translate(222, 86); x.fillStyle = '#14532d'; x.fillRect(-26, 8, 52, 10); x.fillStyle = 'rgba(134,239,172,.9)'; for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(-18 + k * 12, 6, 5, 0, 7); x.fill(); }
    x.strokeStyle = kal > 0 ? '#7dd3fc' : 'rgba(255,255,255,.25)'; x.lineWidth = kal > 0 ? 3 : 1.5; x.beginPath(); x.arc(0, 8, 30, Math.PI, 0); x.stroke(); if (kal > 0) { x.globalAlpha = kal * .35; x.fillStyle = '#38bdf8'; x.fill(); } x.restore();
    const bas = seg(t, 1.8, 1.95) * (1 - seg(t, 1.95, 2.2)), dx = 168, dy = 120; dugme(x, dx, dy, 108, 44, t > 1.2 ? '#0284c7' : '#075985', '#bae6fd', 'Kalkan', bas, 'kalkan');
    let fx, fy, b = 0; if (t < 1.0) { fx = 250; fy = 170; } else if (t < 1.8) { const q = seg(t, 1.0, 1.8); fx = 250 + (dx + 76 - 250) * q; fy = 170 + (dy + 26 - 170) * q; } else { fx = dx + 76; fy = dy + 26; b = Math.min(1, (t - 1.8) / .7); }
    if (t > .8 && t < 3.2) parmak(x, fx, fy, b);
    if (t > 3.0) { x.fillStyle = '#7dd3fc'; x.font = '900 18px Figtree,sans-serif'; x.textAlign = 'center'; x.fillText('Korunuyor', 222, 150 - 40); }
  }
  function okDugme(x, X, Y, sag, bas) { x.save(); x.translate(X, Y); x.scale(1 - bas * .08, 1 - bas * .08); x.fillStyle = '#1e1b4b'; x.strokeStyle = '#c7d2fe'; x.lineWidth = 2.5; x.beginPath(); x.roundRect(-24, -20, 48, 40, 12); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(sag ? 9 : -9, 0); x.lineTo(sag ? -7 : 7, -10); x.lineTo(sag ? -7 : 7, 10); x.closePath(); x.fill(); x.restore(); }
  function demoRuzgar(x, t) { // parça düşerken rüzgâr sağa iter · parmak Sol'a basıp düzeltir
    x.clearRect(0, 0, 290, 176); tahta(x, [2, 2, 2, 2, 2, 2, 2], 0);
    const dus = seg(t, 0, 3.2), itme = seg(t, .3, 1.4) * 3 - seg(t, 2.0, 2.6) * 2.2; // hücre kayması
    const px = TBX + (2 + itme) * CSZ, py = TBY + 4 + dus * (TM * CSZ - 6 * CSZ);
    for (let k = 0; k < 5; k++) { const yy = 30 + k * 28, a = ((t * 1.6 + k * .37) % 1); x.strokeStyle = 'rgba(103,232,249,' + (.7 * Math.sin(a * 3.14)) + ')'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(TBX + 6 + a * 80, yy); x.quadraticCurveTo(TBX + 30 + a * 80, yy - 8, TBX + 46 + a * 80, yy); x.stroke(); }
    [0, 1].forEach(i => kristalTasCiz(x, px + i * CSZ, py, CSZ, EL[i + 1], 1));
    x.fillStyle = '#a5f3fc'; x.font = '900 15px Figtree,sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle'; if (t < 1.8) x.fillText('➜ rüzgâr', 150, 70 + 0);
    const bas = seg(t, 1.9, 2.05) * (1 - seg(t, 2.05, 2.3)); okDugme(x, 188, 140, false, bas); okDugme(x, 244, 140, true, 0);
    let fx, fy, b = 0; if (t < 1.0) { fx = 270; fy = 172; } else if (t < 1.8) { const q = seg(t, 1.0, 1.8); fx = 270 + (196 - 270) * q; fy = 172 + (144 - 172) * q; } else { fx = 196; fy = 144; b = Math.min(1, (t - 1.9) / .6); }
    if (t > .9 && t < 3.0) parmak(x, fx, fy, b);
  }
  function demoSis(x, t) { // "Sıradaki" kutusu sisle kapanır, ? görünür; parça yine de düşer
    x.clearRect(0, 0, 290, 176); tahta(x, hs0, 0);
    const sis = seg(t, .3, 1.2), BXs = 168, BYs = 26, BW = 100, BH = 66;
    x.fillStyle = '#e5e7eb'; x.font = '800 13px Figtree,sans-serif'; x.textAlign = 'left'; x.textBaseline = 'bottom'; x.fillText('Sıradaki', BXs, BYs - 4);
    x.fillStyle = 'rgba(255,255,255,.08)'; x.beginPath(); x.roundRect(BXs, BYs, BW, BH, 12); x.fill(); x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 2; x.stroke();
    x.save(); x.globalAlpha = 1 - sis; [0, 1, 2].forEach(i => kristalTasCiz(x, BXs + 22 + i * 20, BYs + 24, 20, EL[i], 1)); x.restore();
    for (let k = 0; k < 7; k++) { const a = sis * (.55 + .25 * Math.sin(t * 2 + k)); x.fillStyle = 'rgba(203,213,225,' + a + ')'; x.beginPath(); x.arc(BXs + 14 + ((k * 31 + t * 12) % (BW - 18)), BYs + 12 + (k * 17) % (BH - 20), 18, 0, 7); x.fill(); }
    x.fillStyle = 'rgba(255,255,255,' + sis + ')'; x.font = '900 34px Figtree,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', BXs + BW / 2, BYs + BH / 2 + 2);
    const dus = (t % 2.6) / 2.6; kristalTasCiz(x, TBX + 3 * CSZ, TBY + 4 + dus * (TM * CSZ - 7 * CSZ), CSZ, 'O', 1);
    x.fillStyle = '#e2e8f0'; x.font = '800 15px Figtree,sans-serif'; x.textAlign = 'center'; if (t > 1.6) x.fillText('Eldekine bak, planla', 222, 122);
  }
  function demoTas(x, t) { // alt satırda taş var · eksik hücreler doldurulur · satır silinir, taş kırılır
    x.clearRect(0, 0, 290, 176); const rows = TM * CSZ, yS = TBY + rows - CSZ;
    x.fillStyle = 'rgba(10,8,30,.9)'; x.fillRect(TBX, TBY, TN * CSZ, rows); x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 1.5; x.strokeRect(TBX, TBY, TN * CSZ, rows);
    const dol = seg(t, 1.0, 2.2), kir = seg(t, 2.6, 3.4);
    for (let c = 0; c < TN; c++) {
      const taş = c === 3, dolu = c !== 3 && (c < 2 || c > 4 || dol > .5), gel = (c === 2 || c === 4) ? seg(t, 1.0 + (c - 2) * .5, 1.9 + (c - 2) * .3) : 1;
      if (kir > 0 && kir < 1) { x.save(); x.globalAlpha = 1 - kir; x.translate(0, -kir * 10); }
      if (kir >= 1) continue;
      if (taş) { try { tasEngelCiz(x, TBX + c * CSZ, yS, CSZ); } catch (e) { x.fillStyle = '#78716c'; x.fillRect(TBX + c * CSZ, yS, CSZ, CSZ); } }
      else if (c === 2 || c === 4) { if (gel > 0) kristalTasCiz(x, TBX + c * CSZ, yS - (1 - gel) * 60, CSZ, EL[c], gel); }
      else kristalTasCiz(x, TBX + c * CSZ, yS, CSZ, EL[c % EL.length], 1);
      if (kir > 0 && kir < 1) x.restore();
    }
    if (kir > 0 && kir < 1) for (let k = 0; k < 10; k++) { const a = k * .63 + 1, r = kir * 26; x.fillStyle = 'rgba(214,211,209,' + (1 - kir) + ')'; x.fillRect(TBX + 3 * CSZ + CSZ / 2 + Math.cos(a) * r - 2, yS + CSZ / 2 + Math.sin(a) * r - 2 - kir * 10, 4, 4); }
    x.fillStyle = '#e7e5e4'; x.font = '800 15px Figtree,sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(kir > 0 ? 'Taş kırıldı!' : 'Taş', 150, 60);
    if (t < 1.0) { x.strokeStyle = '#e7e5e4'; x.lineWidth = 2; x.beginPath(); x.moveTo(150, 68); x.lineTo(TBX + 3 * CSZ + CSZ, yS - 4); x.stroke(); }
  }
  const DEMO = { tavan: demoTavan, meteor: demoMeteor, yabanci: demoYabanci, sera: demoSera, seraKalkan: demoSeraKalkan, ruzgar: demoRuzgar, sis: demoSis, tas: demoTas, karaDelik: demoTavan };

  /* ---- Büyük ok: anlatılan düğmeyi gösterir (ilk 3 görünüşte) ---- */
  const OKBTN = { tavan: 'btnKaraDelik', karaDelik: 'btnKaraDelik', meteor: 'btnKalkan', seraKalkan: 'btnKalkan', yabanci: 'btnFirlat', sera: 'btnFirlat' };
  let okEl = null, okTm = 0;
  { const st2 = document.createElement('style'); st2.textContent = '@keyframes okZipla{0%,100%{transform:translate(-50%,0)}50%{transform:translate(-50%,-14px)}}#okIsaret{position:absolute;z-index:70;pointer-events:none;animation:okZipla .7s ease-in-out infinite;filter:drop-shadow(0 4px 8px rgba(0,0,0,.7))}'; document.head.appendChild(st2); }
  function okKaldir() { clearTimeout(okTm); if (okEl) { okEl.remove(); okEl = null; } }
  function okGoster(id, ms) {
    okKaldir(); const b = document.getElementById(id), kasa = typeof kasaEl !== 'undefined' ? kasaEl : null; if (!b || !kasa) return;
    const rb = b.getBoundingClientRect(), rk = kasa.getBoundingClientRect(); if (!rb.width) return;
    okEl = document.createElement('div'); okEl.id = 'okIsaret'; okEl.setAttribute('data-noemoji', '1');
    okEl.style.left = (rb.left - rk.left + rb.width / 2) + 'px'; okEl.style.top = (rb.top - rk.top - 78) + 'px';
    okEl.innerHTML = '<svg width="64" height="76" viewBox="0 0 64 76"><path d="M20 4h24v34h14L32 72 6 38h14z" fill="#FFD25E" stroke="#3a2400" stroke-width="4" stroke-linejoin="round"/></svg>';
    kasa.appendChild(okEl); b.addEventListener('click', okKaldir, { once: true }); okTm = setTimeout(okKaldir, ms || 9000);
  }
  window.okGoster = okGoster; window.okKaldir = okKaldir;
  let kart = null, raf = 0, zam = 0;
  function kapat() { cancelAnimationFrame(raf); raf = 0; clearTimeout(zam); const k = kart; kart = null; if (k && k.__dur) { const dv = document.getElementById('devamEkran'); if (oyunDurumu.aktifEkran === 'game' && !(dv && dv.classList.contains('katman-acik'))) oyunDurumu.duraklatildi = false; } if (k) { k.style.opacity = 0; k.style.transform = 'scale(.94)'; setTimeout(() => k.remove(), 320); } }
  function buyukUyari(id) {
    try {
      const d = oyunDurumu; if (!d || d.aktifEkran !== 'game' || window.__duel || (window.__ogr && window.__ogr.on)) return false;
      if (id !== 'meteor' && ((v3.uyd && v3.uyd[id]) || 0) >= 1) return false; // öğretici kart yalnız İLK seferde; meteor sonrasında kısa kart
      if (kart) { if (kart.__id === id || (ONEM[kart.__id] || 0) > (ONEM[id] || 0)) return false; kapat(); } // önemli uyarı (meteor > tavan > diğerleri) küçüğüyle değiştirilmez
      v3.uyd = v3.uyd || {}; const n = v3.uyd[id] || 0; v3.uyd[id] = n + 1; try { v3Yaz(); } catch (e) { if (window.hataKaydi) hataKaydi(e); }
      const demo = n < 1, kisa = !demo && id === 'meteor', M = MET[id], el = document.createElement('div'); el.id = 'uyariKart'; el.__id = id; el.setAttribute('role', 'alert'); el.setAttribute('data-noemoji', '1'); el.style.setProperty('--uc', RENK[id]);
      el.innerHTML = '<div class="ub">' + T(kisa ? 'METEOR!' : M[0]) + '</div>' + (kisa ? '' : '<div class="ua">' + T(M[1]) + '</div>') + (demo ? '<canvas width="580" height="352"></canvas>' : '');
      (typeof tahtaCerceve !== 'undefined' ? tahtaCerceve : document.body).appendChild(el); kart = el;
      if (!kisa && !d.duraklatildi) { d.duraklatildi = true; el.__dur = true; }
      if (kisa) { try { tahtaCerceve.classList.add('kasa-sars'); setTimeout(() => tahtaCerceve.classList.remove('kasa-sars'), 700); } catch (e) { } } // uyarı açıkken oyun durur
      el.style.pointerEvents = 'auto'; el.addEventListener('pointerdown', () => { if (kart === el) kapat(); }); // dokununca hemen kapanır, oyun sürer
      if (demo && OKBTN[id]) okGoster(OKBTN[id], 9000);
      try { muzikMotoru.titret([30, 40, 30]); } catch (e) { if (window.hataKaydi) hataKaydi(e); }
      if (demo) {
        const cv = el.querySelector('canvas'), x = cv.getContext('2d'); x.scale(2, 2); const t0 = performance.now(), fn = DEMO[id], SURE = SUREDEMO[id];
        const kare = () => { if (kart !== el) return; const t = ((performance.now() - t0) / 1000) % SURE; try { fn(x, t); } catch (e) { if (window.hataKaydi) hataKaydi(e); } raf = requestAnimationFrame(kare); };
        raf = requestAnimationFrame(kare);
      }
      clearTimeout(zam); zam = setTimeout(kapat, demo ? Math.round(SUREDEMO[id] * 1000 + 200) : kisa ? 1600 : 2600);
      return true;
    } catch (e) { if (window.hataKaydi) hataKaydi(e); return false; }
  }
  window.karaDelikAnaMenu = function () { try { muzikMotoru.kilidiAcVeCal(); showScreen('splash'); } catch (e) { if (window.hataKaydi) hataKaydi(e); } };
  window.buyukUyari = buyukUyari; window.buyukUyariKapat = kapat;
  window.__uyariTest = { kart: () => kart, demoTavan, demoMeteor, demoYabanci, demoSera, demoSeraKalkan, demoRuzgar, demoSis, demoTas };
  // ekran değişince / yeni oyunda kapat
  if (typeof baslatKanca === 'function') baslatKanca('uyari-kapat', ic => function () { kapat(); okKaldir(); return ic.apply(this, arguments); });
  setInterval(() => { if (okEl && oyunDurumu.aktifEkran !== 'game') okKaldir(); if (kart && !window.__uyariDonuk && (oyunDurumu.aktifEkran !== 'game' || (oyunDurumu.duraklatildi && !kart.__dur))) kapat(); }, 400);
})();
