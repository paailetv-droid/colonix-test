/* ColoniX — Açılış sesi ("ta-dum" gibi kısa imza): uygulamanın ilk ekranında, oyuncu "UZAYA ÇIK"a dokununca çalar (tarayıcılar sesi ancak dokunuşla açar).
   ~4,5 sn: derin alt vuruş + yükselen hava + parlak açık akor + çan ışıltısı. Ayarlarda "Ses efektleri" kapalıysa çalmaz. window.acilisSesi() ile elle denenebilir. */
(function () {
  'use strict';
  function acilisSesi(ctxTest, hedefTest) {
    try {
      const P = muzikMotoru; if (!ctxTest && (!P || !P.ctx || !P.anaKazanc || !P.ayarlar.efekt)) return false;
      const c = ctxTest || P.ctx, t = (ctxTest ? 0 : c.currentTime) + 0.05, H = t + 1.25, m = c.createGain(); m.gain.value = 0.62; m.connect(hedefTest || P.anaKazanc);
      const zarf = (g, t0, atak, tepe, son) => { g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(tepe, t0 + atak); g.gain.exponentialRampToValueAtTime(0.0001, t0 + son); };
      const osc = (tur, f0, f1, t0, atak, tepe, son, hedef) => { const o = c.createOscillator(), g = c.createGain(); o.type = tur; o.frequency.setValueAtTime(f0, t0); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + son); zarf(g, t0, atak, tepe, son); o.connect(g); g.connect(hedef || m); o.start(t0); o.stop(t0 + son + 0.1); return o; };
      // 1) yükselen hava (0 → 1,25 sn): gürültü, süzgeç yukarı açılır
      const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), v = b.getChannelData(0); let s = 0; for (let i = 0; i < n; i++) { s = (s + 0.04 * (Math.random() * 2 - 1)) / 1.04; v[i] = s * 3; }
      const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); src.buffer = b; f.type = 'bandpass'; f.Q.value = 0.8;
      f.frequency.setValueAtTime(180, t); f.frequency.exponentialRampToValueAtTime(3800, H); zarf(g, t, 1.1, 0.5, 1.3); src.connect(f); f.connect(g); g.connect(m); src.start(t); src.stop(t + 1.4);
      osc('sine', 70, 140, t + 0.1, 1.0, 0.16, 1.15);                 // yükselen alt gerilim
      // 2) vuruş (1,25 sn): derin boom
      osc('sine', 78, 34, H, 0.012, 0.95, 2.6); osc('triangle', 156, 60, H, 0.01, 0.3, 0.9);
      // 3) akor: D majör, açık dizilim (D3 A3 D4 F#4 A4 D5) — yavaş sönen
      [146.83, 220, 293.66, 369.99, 440, 587.33].forEach((fr, i) => { const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.connect(m); osc(i < 3 ? 'sawtooth' : 'triangle', fr * 1.003, 0, H + 0.02, 0.05, 0.075 - i * 0.006, 3.3, lp); osc('triangle', fr / 1.003, 0, H + 0.02, 0.05, 0.05, 3.3, lp); });
      // 4) çan ışıltısı: yukarıdan aşağı üç nota
      [[2349.3, 0.0], [1760, 0.16], [1174.7, 0.34]].forEach(([fr, d]) => osc('sine', fr, 0, H + 0.1 + d, 0.008, 0.11, 1.6));
      return true;
    } catch (e) { if (window.hataKaydi) hataKaydi(e); return false; }
  }
  window.acilisSesi = acilisSesi;
  if (typeof introBasla === 'function') { const _ib = introBasla; introBasla = function () { const r = _ib.apply(this, arguments); setTimeout(acilisSesi, 60); return r; }; }
})();
