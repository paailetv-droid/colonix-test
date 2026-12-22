/* Pip: koloni robot dostu (Bölüm 5) + günün ritmi (Bölüm 8).
   Robot avatarı takip eder, dokununca kısa konuşur; günde 1 hediye verir.
   Ritim: sabah/öğle/akşam/gece her vakitte 1 bölüm oyna → robota dokun → altın; 4/4 = bonus. */
(function () {
  const G = id => document.getElementById(id), t = (a, b) => (window.t ? window.t(a, b) : a);
  const KA = k => { try { return window.__kademeHepsi || kilitAcik(k); } catch (e) { return false; } };
  const VAD = [['Sabah', 'Morning', '☀️'], ['Öğle', 'Noon', '🌤️'], ['Akşam', 'Evening', '🌇'], ['Gece', 'Night', '🌙']];
  const ODUL_HEDIYE = 5, ODUL_VAKIT = 10, ODUL_TAM = 20;
  const vakit = () => { const h = new Date().getHours(); return h >= 6 && h < 11 ? 0 : h >= 11 && h < 17 ? 1 : h >= 17 && h < 22 ? 2 : 3; };
  const gunKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const R = () => { const r = v3.rb || (v3.rb = {}); if (r.g !== gunKey()) { r.g = gunKey(); r.hd = 0; r.pl = [0, 0, 0, 0]; r.tk = [0, 0, 0, 0]; r.tam = 0; } return r; };
  const rb = { x: 0, y: 0, bx: 0, ay: 0, ts: 0, soz: '', sozT: 0, sonKonus: 0, yon: 1, var: false };
  window.__rb = rb;
  const SOZ = [
    ['Günaydın! Sera hazır mı?', 'Good morning! Greenhouse ready?'], ['Güneş tepede. Çalışalım.', 'Sun is high. Let us work.'],
    ['Akşam oldu. Yemek vakti.', 'Evening. Dinner time.'], ['Yıldızlar çıktı. Teleskop?', 'Stars are out. Telescope?']];
  const GEN = [['Bip! Buradayım.', 'Beep! I am here.'], ['Her şey yolunda.', 'All systems fine.'], ['Bir bölüm oynayalım?', 'Shall we play a level?'], ['Koloni güvende.', 'The colony is safe.']];
  const hasarVar = () => { try { const K = window.__kolIc; return K.GZ(K.S().cur).plots.some(q => q && q.born && q.hasar); } catch (e) { return false; } };
  function hazir() { // dokununca ne olur: hediye / vakit ödülü var mı?
    if (!KA('robot')) return null; const r = R();
    if (!r.hd) return { t: 'hediye', n: ODUL_HEDIYE };
    return null;
  }
  function soyle(m, ms) { rb.soz = m; rb.sozT = performance.now() + (ms || 3200); }
  window.rbTikla = function (wx, vy) {
    if (!KA('robot') || !rb.var) return false; const s = rb.s || 1;
    if (Math.abs(wx - rb.x) > 26 * s || vy < rb.y - 62 * s || vy > rb.y + 10) return false;
    try { navigator.vibrate && navigator.vibrate(15); } catch (e) { }
    const h = hazir(), r = R();
    if (h) {
      let n = h.n; if (h.t === 'hediye') r.hd = 1; else { r.tk[h.v] = 1; if (r.tk.every(Boolean) && !r.tam) { r.tam = 1; n += ODUL_TAM; } }
      oyunDurumu.altin += n; try { hudYenile(); } catch (e) { } v3Yaz();
      const ad = h.t === 'hediye' ? t('Hediye', 'Gift') : t(VAD[h.v][0] + ' işi', VAD[h.v][1] + ' job');
      soyle('+' + n + ' ' + t('altın', 'gold'), 2600); try { toastGoster(`Pip: ${ad} +${n} ${t('altın', 'gold')}`, 'emerald'); } catch (e) { }
      if (r.tam === 1 && h.t === 'vakit' && r.tk.every(Boolean)) { r.tam = 2; setTimeout(() => { try { toastGoster(t('Günün ritmi tamam! Bonus verildi.', 'Daily rhythm complete! Bonus paid.'), 'sky'); } catch (e) { } }, 900); }
    } else {
      const m = hasarVar() ? [t('Bir yapı hasarlı!', 'A building is damaged!')] : null;
      const L = SOZ[vakit()];
      soyle(m ? m[0] : t(L[0], L[1]), 3000);
    }
    return true;
  };
  function ciz(N, x, ts, gece, sc) {
    const K = window.__kolIc; if (!KA('robot') || !K || !K.av) { rb.var = false; return; } const av = K.av(); if (!av) { rb.var = false; return; }
    const dt = Math.min(.05, rb.ts ? (ts - rb.ts) / 1000 : .016); rb.ts = ts;
    if (!rb.var) { rb.x = av.x - 50; rb.y = av.y; rb.var = true; }
    const hx = av.x + (rb.yon > 0 ? -48 : 48), hy = av.y + 4, k = 1 - Math.exp(-2.2 * dt);
    const dx = hx - rb.x; rb.x += dx * k; rb.y += (hy - rb.y) * k; if (Math.abs(dx) > 3) rb.yon = dx > 0 ? -1 : 1; if (av.x < rb.x - 60) rb.yon = 1; else if (av.x > rb.x + 60) rb.yon = -1;
    const s = rb.s = sc(rb.y), now = performance.now();
    if (!rb.sozT || now > rb.sozT) { if (now - rb.sonKonus > 28000) { rb.sonKonus = now; const L = SOZ[vakit()]; soyle(hasarVar() ? t('Bir yapı hasarlı!', 'A building is damaged!') : t(L[0], L[1]), 3400); } }
    const h = hazir(), tr = Math.sin(ts / 420) * 2.2;
    N.push({ y: rb.y + 2, c: () => {
      x.save(); x.translate(rb.x, rb.y); x.scale(s, s);
      x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.ellipse(0, 2, 14, 4, 0, 0, 7); x.fill();      // gölge
      const by = -16 + tr; x.translate(0, by);
      x.fillStyle = 'rgba(94,234,212,.35)'; x.beginPath(); x.ellipse(0, 9, 7, 2.5, 0, 0, 7); x.fill(); // itici ışığı
      x.fillStyle = '#9fb0c4'; x.beginPath(); x.moveTo(-9, -2); x.lineTo(9, -2); x.lineTo(7, 9); x.lineTo(-7, 9); x.closePath(); x.fill(); // gövde
      x.fillStyle = '#e6edf5'; x.beginPath(); x.roundRect ? x.roundRect(-9, -2, 18, 7, 3) : x.rect(-9, -2, 18, 7); x.fill();
      x.fillStyle = '#c3cfdc'; x.beginPath(); x.arc(0, -10, 10, Math.PI, 0); x.lineTo(10, -2); x.lineTo(-10, -2); x.closePath(); x.fill(); // kafa
      x.fillStyle = '#0f172a'; x.beginPath(); x.roundRect ? x.roundRect(-7.5 * rb.yon * 0 - 7.5, -13, 15, 7, 3) : x.rect(-7.5, -13, 15, 7); x.fill(); // vizör
      const gz = (Math.sin(ts / 900) > .94) ? .2 : 1; x.fillStyle = h ? '#fbbf24' : '#5eead4'; x.shadowColor = x.fillStyle; x.shadowBlur = 5;
      x.fillRect(-4.5 + rb.yon * 1, -11.2, 3, 3.4 * gz); x.fillRect(1.5 + rb.yon * 1, -11.2, 3, 3.4 * gz); x.shadowBlur = 0;
      x.strokeStyle = '#8fa0b4'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(0, -20); x.lineTo(0, -25); x.stroke();      // anten
      x.fillStyle = Math.sin(ts / 350) > 0 ? (gece ? '#fcd34d' : '#f87171') : '#7f1d1d'; x.beginPath(); x.arc(0, -26, 2, 0, 7); x.fill();
      if (h) { x.fillStyle = '#ef4444'; x.beginPath(); x.arc(11, -22, 5, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '800 8px Inter,sans-serif'; x.textAlign = 'center'; x.fillText('!', 11, -19.2); }
      x.restore();
      if (rb.soz && now < rb.sozT) { // konuşma balonu
        const a = Math.min(1, (rb.sozT - now) / 400); x.save(); x.globalAlpha = a; x.font = '700 12px Inter,sans-serif'; x.textAlign = 'center';
        const w = x.measureText(rb.soz).width + 18, bx = Math.max(w / 2 + 6, rb.x), by2 = rb.y - 62 * s - 6;
        x.fillStyle = 'rgba(15,23,42,.92)'; x.strokeStyle = '#5eead4'; x.lineWidth = 1.2; x.beginPath(); x.roundRect ? x.roundRect(bx - w / 2, by2 - 22, w, 24, 9) : x.rect(bx - w / 2, by2 - 22, w, 24); x.fill(); x.stroke();
        x.fillStyle = '#e2fff9'; x.fillText(rb.soz, bx, by2 - 5); x.restore();
      }
    } });
  }
  /* kolonide hook: kolon sahnesi rkCiz'den sonra çağırır */
  window.rbCiz = ciz;
  window.rbKart = () => ''; // günün ritmi kaldırıldı (zorlayıcı bulundu)
})();
