/* ColoniX — v12: Derin Uzay müzik motoru (WebAudio)
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* ===== v12: "DERİN UZAY" — sinematik uzay müziği motoru (WebAudio, gerçek zamanlı) =====
   Mi minör, 97 BPM. 16 ölçü: [0-1] drone + her vuruşta derin darbe → riser → [2-9] ana bölüm →
   [10-13] yükseliş → [14-15] sessiz geçiş. Menüde yumuşak (davulsuz), oyunda ritimli. */
(function () {
  const midiHz = n => 440 * Math.pow(2, (n - 69) / 12);

  /* ---- Parça verisi ---- */
  const KM = {
    ctx: null, started: false, mode: 'menu', pack: '', danger: false, paused: false, muted: false, vol: 1,
    bar: 0, nextBarTime: 0, timer: null, nodes: null, bus: null, stepDur: 0.12, tempoMul: 1, comboEnergy: 0
  };

  /* ---- Ortak ses grafiği ---- */
  function buildGraph(ctx, dest) {
    const g = {};
    g.master = ctx.createGain(); g.master.gain.value = 0;
    g.comp = ctx.createDynamicsCompressor();
    g.comp.threshold.value = -16; g.comp.knee.value = 14; g.comp.ratio.value = 3.2; g.comp.attack.value = 0.004; g.comp.release.value = 0.16;
    g.tone = ctx.createBiquadFilter(); g.tone.type = 'lowpass'; g.tone.frequency.value = 20000; g.tone.Q.value = 0.4;
    g.tone.connect(g.master); g.master.connect(g.comp); g.comp.connect(dest);
    g.drums = ctx.createGain(); g.drums.connect(g.tone);
    g.duck = ctx.createGain(); g.duck.connect(g.tone);            // bas, pad, arp: kick ile pompalanır
    g.lead = ctx.createGain(); g.lead.gain.value = 1; g.lead.connect(g.tone);
    // yankı (reverb)
    g.verb = ctx.createConvolver(); g.verb.buffer = impulse(ctx, 2.4, 2.6);
    g.verbIn = ctx.createGain(); g.verbIn.gain.value = 1; g.verbIn.connect(g.verb);
    g.verbOut = ctx.createGain(); g.verbOut.gain.value = 0.55; g.verb.connect(g.verbOut); g.verbOut.connect(g.tone);
    // ping-pong delay (noktalı 8'lik)
    g.dlIn = ctx.createGain(); g.dlIn.gain.value = 1;
    g.dlL = ctx.createDelay(2); g.dlR = ctx.createDelay(2);
    g.dlFb = ctx.createGain(); g.dlFb.gain.value = 0.38;
    g.dlLp = ctx.createBiquadFilter(); g.dlLp.type = 'lowpass'; g.dlLp.frequency.value = 3800;
    g.dlOut = ctx.createGain(); g.dlOut.gain.value = 0.42;
    const merger = ctx.createChannelMerger(2);
    g.dlIn.connect(g.dlL); g.dlL.connect(g.dlLp); g.dlLp.connect(g.dlR); g.dlR.connect(g.dlFb); g.dlFb.connect(g.dlL);
    g.dlL.connect(merger, 0, 0); g.dlR.connect(merger, 0, 1); merger.connect(g.dlOut); g.dlOut.connect(g.tone); g.dlOut.connect(g.verbIn);
    g.noise = noiseBuf(ctx);
    return g;
  }
  function impulse(ctx, sec, decay) {
    const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); }
    return b;
  }
  function noiseBuf(ctx) {
    const n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  const stepsPerBeat = 4;

  /* ---- Enstrümanlar (hepsi t zamanında planlanır) ---- */
  function env(param, t, a, peak, d, sus, r, len) {
    param.cancelScheduledValues(t); param.setValueAtTime(0.0001, t);
    param.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
    param.exponentialRampToValueAtTime(Math.max(0.0002, peak * sus), t + a + d);
    param.setValueAtTime(Math.max(0.0002, peak * sus), t + Math.max(a + d, len));
    param.exponentialRampToValueAtTime(0.0001, t + Math.max(a + d, len) + r);
  }
  function kick(g, t, v) {
    const ctx = KM.ctx, o = ctx.createOscillator(), a = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(165, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.11);
    a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
    o.connect(a); a.connect(g.drums); o.start(t); o.stop(t + 0.36);
    const c = ctx.createBufferSource(), cg = ctx.createGain(), cf = ctx.createBiquadFilter();
    c.buffer = g.noise; cf.type = 'highpass'; cf.frequency.value = 2500; cg.gain.setValueAtTime(v * 0.18, t); cg.gain.exponentialRampToValueAtTime(0.001, t + 0.012);
    c.connect(cf); cf.connect(cg); cg.connect(g.drums); c.start(t, Math.random()); c.stop(t + 0.02);
    // sidechain: bas, pad ve arp kick ile pompalanır
    const d = g.duck.gain; d.cancelScheduledValues(t); d.setValueAtTime(0.32, t); d.linearRampToValueAtTime(1, t + 0.2);
  }
  function clap(g, t, v) {
    const ctx = KM.ctx;
    for (let i = 0; i < 3; i++) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain(), tt = t + i * 0.011;
      s.buffer = g.noise; f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 0.9;
      a.gain.setValueAtTime(v * (i === 2 ? 1 : 0.55), tt); a.gain.exponentialRampToValueAtTime(0.001, tt + (i === 2 ? 0.18 : 0.02));
      s.connect(f); f.connect(a); a.connect(g.drums); if (i === 2) a.connect(g.verbIn);
      s.start(tt, Math.random()); s.stop(tt + 0.22);
    }
  }
  function hat(g, t, v, open) {
    const ctx = KM.ctx, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain();
    s.buffer = g.noise; f.type = 'highpass'; f.frequency.value = open ? 6200 : 8200;
    a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(0.001, t + (open ? 0.2 : 0.04));
    s.connect(f); f.connect(a); a.connect(g.drums); s.start(t, Math.random()); s.stop(t + (open ? 0.22 : 0.05));
  }
  function bass(g, t, note, len, v, cut) {
    const ctx = KM.ctx, f0 = midiHz(note), o = ctx.createOscillator(), s = ctx.createOscillator(), fl = ctx.createBiquadFilter(), a = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.value = f0; s.type = 'sine'; s.frequency.value = f0 / 2;
    fl.type = 'lowpass'; fl.Q.value = 6; fl.frequency.setValueAtTime(cut * 2.6, t); fl.frequency.exponentialRampToValueAtTime(cut * 0.5, t + len * 0.9);
    env(a.gain, t, 0.004, v, len * 0.5, 0.55, 0.05, len);
    o.connect(fl); fl.connect(a); s.connect(a); a.connect(g.duck);
    o.start(t); s.start(t); o.stop(t + len + 0.08); s.stop(t + len + 0.08);
  }
  function pad(g, t, notes, len, v) {
    const ctx = KM.ctx;
    notes.forEach((n, i) => {
      [-9, 8].forEach(det => {
        const o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), a = ctx.createGain();
        o.type = 'sawtooth'; o.frequency.value = midiHz(n + 12); o.detune.value = det;
        fl.type = 'lowpass'; fl.frequency.setValueAtTime(700, t); fl.frequency.linearRampToValueAtTime(2400, t + len * 0.7);
        a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(v, t + len * 0.35); a.gain.linearRampToValueAtTime(0.0001, t + len + 0.35);
        o.connect(fl); fl.connect(a); a.connect(g.duck); if (i === 0) a.connect(g.verbIn);
        o.start(t); o.stop(t + len + 0.4);
      });
    });
  }
  function pluck(g, t, note, len, v, bright) {
    const ctx = KM.ctx, f0 = midiHz(note), o = ctx.createOscillator(), o2 = ctx.createOscillator(), fl = ctx.createBiquadFilter(), a = ctx.createGain(), snd = ctx.createGain();
    o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = f0; o2.frequency.value = f0; o2.detune.value = 6;
    fl.type = 'lowpass'; fl.Q.value = 3; fl.frequency.setValueAtTime(bright, t); fl.frequency.exponentialRampToValueAtTime(Math.max(500, bright * 0.18), t + len);
    env(a.gain, t, 0.003, v, len * 0.5, 0.25, 0.04, len * 0.8);
    snd.gain.value = 0.55;
    o.connect(fl); o2.connect(fl); fl.connect(a); a.connect(g.duck); a.connect(snd); snd.connect(g.dlIn);
    o.start(t); o2.start(t); o.stop(t + len + 0.1); o2.stop(t + len + 0.1);
  }
  function lead(g, t, note, len, v, mode) {
    const ctx = KM.ctx, f0 = midiHz(note), a = ctx.createGain(), fl = ctx.createBiquadFilter(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    fl.type = 'lowpass'; fl.Q.value = 2.2; fl.frequency.setValueAtTime(mode === 'bell' ? 1600 : 5200, t); fl.frequency.exponentialRampToValueAtTime(mode === 'bell' ? 700 : 2600, t + Math.max(0.2, len));
    const hold = Math.max(0.12, len * 0.92);
    env(a.gain, t, 0.006, v, 0.05, 0.7, mode === 'bell' ? 0.6 : 0.09, hold);
    [-12, 0, 11].forEach((det, i) => {
      const o = ctx.createOscillator(); o.type = mode === 'bell' ? (i === 1 ? 'sine' : 'triangle') : (i === 1 ? 'square' : 'sawtooth');
      o.frequency.value = f0; o.detune.value = det; lg.connect(o.detune);
      const og = ctx.createGain(); og.gain.value = i === 1 ? 0.6 : 0.5; o.connect(og); og.connect(fl);
      o.start(t); o.stop(t + hold + (mode === 'bell' ? 0.7 : 0.2));
    });
    lfo.frequency.value = 5.4; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(9, t + 0.18); lfo.connect(lg); lfo.start(t); lfo.stop(t + hold + 0.8);
    fl.connect(a); a.connect(g.lead);
    const s1 = ctx.createGain(); s1.gain.value = 0.5; a.connect(s1); s1.connect(g.dlIn);
    const s2 = ctx.createGain(); s2.gain.value = 0.35; a.connect(s2); s2.connect(g.verbIn);
  }
  function riser(g, t, len, v) {
    const ctx = KM.ctx, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain();
    s.buffer = g.noise; s.loop = true; f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(9000, t + len);
    a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(v, t + len); a.gain.linearRampToValueAtTime(0, t + len + 0.02);
    s.connect(f); f.connect(a); a.connect(g.drums); a.connect(g.verbIn); s.start(t); s.stop(t + len + 0.05);
  }


  function impact(g, t, v) {
    const ctx = KM.ctx, o = ctx.createOscillator(), a = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(30, t + 0.5);
    a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
    o.connect(a); a.connect(g.drums); o.start(t); o.stop(t + 0.95);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), ga = ctx.createGain();
    s.buffer = g.noise; s.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(5200, t); f.frequency.exponentialRampToValueAtTime(260, t + 0.7);
    ga.gain.setValueAtTime(v * 0.55, t); ga.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
    s.connect(f); f.connect(ga); ga.connect(g.drums); ga.connect(g.verbIn); s.start(t, Math.random()); s.stop(t + 0.85);
    const d = g.duck.gain; d.cancelScheduledValues(t); d.setValueAtTime(0.4, t); d.linearRampToValueAtTime(1, t + 0.35);
  }
  function drone(g, t, note, len, v) {
    const ctx = KM.ctx, f0 = midiHz(note);
    [[1, 'sawtooth', -7], [1, 'sawtooth', 7], [2, 'sawtooth', 0], [0.5, 'sine', 0], [3, 'triangle', 4]].forEach(([m, ty, det], i) => {
      const o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), a = ctx.createGain();
      o.type = ty; o.frequency.value = f0 * m; o.detune.value = det; fl.type = 'lowpass'; fl.Q.value = 1.4;
      fl.frequency.setValueAtTime(i === 4 ? 1400 : 220, t); fl.frequency.linearRampToValueAtTime(i === 4 ? 2200 : 520, t + len * 0.8);
      a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(v * (i === 3 ? 1.4 : i === 4 ? 0.25 : 0.6), t + len * 0.3); a.gain.linearRampToValueAtTime(0.0001, t + len + 0.4);
      o.connect(fl); fl.connect(a); a.connect(g.duck); if (i === 2) a.connect(g.verbIn); o.start(t); o.stop(t + len + 0.45);
    });
  }

  /* ---- Bir ölçüyü planla ---- */
  /* ---- 6. parça: "Cosmos" — iki referans kayıt analizi: 112,35 BPM, si bemol minör, 16'lık akan bas, 8 ölçülük döngü (Bbm x4 · Ab x2 · Gb · Ab) ---- */
  const CR = [34, 34, 34, 34, 32, 32, 30, 32];           // Bb1 Bb1 Bb1 Bb1 Ab1 Ab1 Gb1 Ab1
  const CT = { 34: [58, 61, 65], 32: [56, 60, 63], 30: [54, 58, 61] };
  const CAR = { 34: [70, 73, 77, 80, 82, 85], 32: [68, 72, 75, 80, 80, 84], 30: [66, 70, 73, 78, 78, 82] };
  const CPAT = [0, 1, 2, 3, 2, 1, 3, 2, 0, 1, 2, 4, 3, 2, 5, 4];
  function scheduleBar6(g, bar, t0, sd, mode, danger, pack) {
    const idx = bar % 16, b8 = idx % 8, rep = idx >= 8 ? 1 : 0, menu = mode === 'menu', shift = pack === 'ufuk' ? -5 : 0, N = n => n + shift;
    const barLen = sd * 16, beat = sd * 4, r = CR[b8], tri = CT[r], arp = CAR[r], first = idx === 0, fill = b8 === 7;
    [0, 2].forEach(h => pad(g, t0 + h * beat, tri.map(N), beat * 2, menu ? 0.06 : 0.05));
    drone(g, t0, N(r + 12), barLen, 0.06);
    if (first || (b8 === 0 && rep)) impact(g, t0, 0.85);
    if (b8 === 6) riser(g, t0, barLen * 0.95, 0.14);
    // akan bas: 16'lık kök vuruşları, arada komşu ve oktav notaları
    for (let s = 0; s < 16; s++) {
      if (menu && s % 4) continue;
      let n = r, acc = s % 4 === 0 ? 1 : 0.72;
      if (s === 6 && (b8 === 0 || b8 === 4)) n = r - 4; else if ((s === 10 || s === 14) && b8 % 2) n = r + 3; else if (s === 11 && b8 === 2) n = r + 12;
      bass(g, t0 + s * sd, N(n), sd * 0.95, 0.2 * acc, 360 + (rep ? 120 : 0));
    }
    // hava gibi arp (gecikmeli pluck)
    if (!menu || b8 % 2 === 0) CPAT.forEach((k, s) => { if (menu && s % 2) return; const a = s % 4 === 0 ? 1.2 : s % 2 ? 0.75 : 1; pluck(g, t0 + s * sd, N(arp[k]), sd * 1.7, (menu ? 0.032 : 0.042) * a, 3000 + rep * 700 + (danger ? 800 : 0)); });
    // parlak çan ezgisi: iki ölçüde bir
    if (!menu && (b8 % 2 === 0 || rep)) [0, 6, 10].forEach((s, i) => lead(g, t0 + s * sd, N(arp[[3, 2, 4][i]] + 12), sd * (i === 0 ? 5 : 3.4), 0.05, 'bell'));
    if (menu) return;
    // davul: her vuruşta yumuşak kick, şapka 8'lik (ilk 4 ölçü) sonra 16'lık
    for (let s = 0; s < 16; s++) {
      if (s % 4 === 0) kick(g, t0 + s * sd, rep ? 0.8 : 0.7);
      if (idx < 4) { if (s % 4 === 2) hat(g, t0 + s * sd, 0.06, true); }
      else hat(g, t0 + s * sd, s % 4 === 2 ? 0.075 : s % 2 ? 0.03 : 0.045, s % 4 === 2);
      if (rep && (s === 4 || s === 12)) clap(g, t0 + s * sd, 0.22);
    }
    if (fill) for (let s = 12; s < 16; s++) hat(g, t0 + s * sd + sd * .5, 0.05, false);
  }

  /* ---- "Yıldızlar Arası" (müzik-b): kilise orgu tınısı + akan arpej + derin pedal; yavaş, sinematik, minimalist.
     Referans videonun ölçümü (Interstellar tarzı): ~99 BPM, enerjinin %95'i <800 Hz, G/E/A/F ağırlıklı, akor değişimi ~2,5-3 sn.
     Özgün bir yapıdır: tema/melodi kopyalanmadı; yalnız üslup (org tınısı, arpej ostinatosu, dalgalanan şişme) taklit edildi. ---- */
  function organ(g, t, note, len, v, att, kisa) { // (ad eski: artık "yumuşak pad / cam çan"): org sertliği yok — saf sinüs, ağır filtre, uzun yankı
    const ctx = KM.ctx, f0 = midiHz(note), out = ctx.createGain(), fl = ctx.createBiquadFilter();
    fl.type = 'lowpass'; fl.Q.value = 0.3;
    if (kisa) { // arpej: cam/çan gibi tek vuruş, hızlı sönüm, yankıya gömülü
      fl.frequency.value = 1900; out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(v * 1.5, t + 0.012); out.gain.exponentialRampToValueAtTime(0.0001, t + len * 2.6);
      [[1, 1, 0], [2, 0.16, 3], [3.01, 0.04, -3]].forEach(([m, a, d]) => { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'sine'; o.frequency.value = f0 * m; o.detune.value = d; og.gain.value = a; o.connect(og); og.connect(fl); o.start(t); o.stop(t + len * 2.7 + 0.05); });
      fl.connect(out); out.connect(g.duck); const sd = ctx.createGain(); sd.gain.value = 0.9; out.connect(sd); sd.connect(g.verbIn); const s2 = ctx.createGain(); s2.gain.value = 0.55; out.connect(s2); s2.connect(g.dlIn);
      return;
    }
    // pad: saf sinüs + çok hafif üst, iki ince detune (koro), çok yavaş giriş/çıkış, hafif yavaş nefes
    fl.frequency.value = 1050; const A = att == null ? Math.min(1.2, len * 0.4) : Math.max(att, 0.9);
    out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(v, t + A); out.gain.setValueAtTime(v, t + Math.max(A, len - 0.9)); out.gain.linearRampToValueAtTime(0.0001, t + len + 1.1);
    [[1, 1, -5], [1, 0.8, 5], [2, 0.14, 0]].forEach(([m, a, d]) => { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'sine'; o.frequency.value = f0 * m; o.detune.value = d; og.gain.value = a; o.connect(og); og.connect(fl); o.start(t); o.stop(t + len + 1.2); });
    fl.connect(out); out.connect(g.duck); const sd = ctx.createGain(); sd.gain.value = 1.0; out.connect(sd); sd.connect(g.verbIn);
  }
  // La minör renkli döngü, 8 ölçü: Am9 · Fmaj7 · Cmaj7/G · Gsus(2) · Am9 · Fmaj7 · Em7 · Gsus(2). [kök(pedal), akor, arpej notaları (orta oktav)]
  const YA = [
    [33, [57, 60, 64, 67], [57, 64, 67, 71, 67, 64, 60, 64]],  // Am9: A2 pedal
    [29, [53, 57, 60, 64], [53, 60, 64, 67, 64, 60, 57, 60]],  // Fmaj7
    [31, [55, 60, 64, 71], [55, 60, 64, 67, 71, 67, 64, 60]],  // Cmaj7/G
    [31, [55, 57, 62, 67], [55, 62, 67, 69, 67, 62, 57, 62]],  // Gsus2
    [33, [57, 60, 64, 67], [57, 64, 67, 71, 67, 64, 60, 64]],  // Am9
    [29, [53, 57, 60, 64], [53, 60, 64, 67, 64, 60, 57, 60]],  // Fmaj7
    [28, [52, 55, 59, 62], [52, 59, 62, 67, 62, 59, 55, 59]],  // Em7
    [31, [55, 57, 62, 67], [55, 62, 67, 69, 67, 62, 57, 62]]   // Gsus2 (açık biter, başa döner)
  ];
  function scheduleBar8(g, bar, t0, sd, mode, danger, pack) {
    const idx = bar % 8, [kok, akor, arp] = YA[idx], menu = mode === 'menu', barLen = sd * 16, shift = pack === 'ufuk' ? -5 : 0, N = n => n + shift;
    const sisme = [0.8, 0.85, 0.9, 1, 0.95, 1, 1.1, 1.2][idx]; // 8 ölçüde yavaşça yükselen şişme
    organ(g, t0, N(kok + 12), barLen, (menu ? 0.075 : 0.09) * sisme, 0.35);                      // pedal (derin ama boğucu değil)
    akor.forEach((n, i) => organ(g, t0 + i * sd * 0.5, N(n), barLen - i * sd * 0.5, (menu ? 0.036 : 0.044) * sisme, 0.6)); // org akoru, hafif kayarak girer
    
    // akan arpej: 8'likler (2 adımda bir), menüde yalnız çift ölçülerde ve daha yumuşak
    if (!menu || idx % 2 === 0) arp.forEach((n, i) => organ(g, t0 + i * sd * 2, N(n), sd * 1.7, (menu ? 0.02 : 0.03) * (i % 4 === 0 ? 1.25 : 1) * sisme, 0.012, true));
    // uzun, yavaş ezgi notası: 4. ve 8. ölçülerde (ilk notanın oktavı)
    if (!menu && (idx === 3 || idx === 7 || idx === 1 || idx === 5)) organ(g, t0 + sd * (idx === 3 || idx === 7 ? 4 : 8), N(akor[(idx + 1) % 4] + 24), sd * 8, 0.022 * sisme, 0.6);
    // tehlike: alçak nabız (her vuruşta)
    if (danger && !menu) for (let b = 0; b < 4; b++) organ(g, t0 + b * sd * 4, N(kok - 12 + 12), sd * 2.4, 0.06, 0.01, true);
    // oyunda tempo: yumuşak nabız (4'lük kick) + seyrek hi-hat; 3. ölçüden sonra biraz daha dolgun
    if (!menu) {
      const dolgun = idx >= 2;
      for (let b = 0; b < 4; b++) kick(g, t0 + b * sd * 4, b === 0 ? 0.42 : 0.3);
      for (let b = 0; b < 4; b++) hat(g, t0 + (b * 4 + 2) * sd, dolgun ? 0.05 : 0.03, false);
      if (dolgun) for (let s2 = 1; s2 < 16; s2 += 4) hat(g, t0 + (s2 + 1) * sd, 0.018, false);
    }
    if (idx === 7 && !menu) riser(g, t0 + barLen * 0.5, barLen * 0.5, 0.03);
  }

  /* PIN'S SONG (eski adı Olay Ufku; kod anahtarı 'ufuk' kayıtlar için aynı kaldı; mağaza, js/13 GOR): kendi bestesi, derin/"deep" elektronik, sol minör, 32 ölçü (~66 sn). Hiçbir parçadan ses ya da ezgi alınmadı.
     Katmanlar: geniş sıcak ped (kapalı süzgeç, yavaş nefes) · alt bas (telefonda da duyulsun diye hafif doygun) · yankılı akor vuruşu · keçe piyano · derin yumuşak davul · uzay havası.
     0-15 NAKARAT (parça bununla açılır: akılda kalan ezgi, 2. turda üst ses eklenir) → 16-23 nefes → 24-31 bas ve davulla yeniden yükseliş. */
  const UF = [ // iki ölçüde bir akor: [bas, ped sesleri, vuruş sesleri]
    [31, [50, 58, 65, 69], [62, 65, 69, 70]],  // Gm9
    [27, [51, 58, 62, 65], [62, 65, 67, 70]],  // Ebmaj9
    [24, [51, 55, 62, 70], [60, 63, 67, 70]],  // Cm9
    [26, [50, 57, 60, 65], [60, 62, 65, 69]]   // Dm7
  ];
  const UFP = [ // piyano: 8 ölçülük seyrek cümle [ölçü, 16'lık, uzunluk, nota]
    [[0, 4, 8, 74], [0, 14, 6, 77], [1, 6, 10, 69], [2, 4, 8, 70], [2, 14, 10, 74], [4, 4, 8, 75], [4, 14, 6, 74], [5, 6, 10, 67], [6, 4, 12, 69], [7, 2, 10, 65]],
    [[0, 0, 3, 74], [0, 3, 3, 79], [0, 6, 6, 82], [0, 12, 4, 81], [1, 0, 6, 79], [1, 6, 9, 74], [2, 0, 3, 74], [2, 3, 3, 79], [2, 6, 6, 82], [2, 12, 4, 81], [3, 0, 6, 77], [3, 6, 9, 79], // nakarat: hep aynı dört notalık soru, değişen cevap
      [4, 0, 3, 75], [4, 3, 3, 79], [4, 6, 6, 84], [4, 12, 4, 82], [5, 0, 6, 79], [5, 6, 9, 75], [6, 0, 3, 74], [6, 3, 3, 77], [6, 6, 6, 81], [6, 12, 4, 79], [7, 0, 4, 77], [7, 4, 4, 74], [7, 8, 7, 69]]
  ];
  function salon(g) { // karanlık, geniş, uzun yankı + bas doygunluğu: ilk çalışta bir kez
    if (g.ufk) return g.ufk; const ctx = KM.ctx, sr = ctx.sampleRate, n = Math.floor(sr * 3.6), b = ctx.createBuffer(2, n, sr), on = Math.floor(sr * .028);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y1 = 0, y2 = 0; for (let i = on; i < n; i++) { const q = i / n, k = .42 * Math.pow(1 - q, 2.2) + .035; y1 += ((Math.random() * 2 - 1) - y1) * k; y2 += (y1 - y2) * Math.min(1, k * 1.6); d[i] = y2 * Math.exp(-5.2 * q) * Math.min(1, (i - on) / (sr * .012)) * (1 + 1.6 * q); } } // tizler önce söner: gerçek salon gibi
    const gir = ctx.createGain(), hp = ctx.createBiquadFilter(), cv = ctx.createConvolver(), cik = ctx.createGain(); hp.type = 'highpass'; hp.frequency.value = 170; cv.buffer = b; cik.gain.value = 1.5; gir.connect(hp); hp.connect(cv); cv.connect(cik); cik.connect(g.tone);
    const doy = ctx.createWaveShaper(), eg = new Float32Array(513); for (let i = 0; i < 513; i++) { const x = i / 256 - 1; eg[i] = Math.tanh(2.1 * x) / Math.tanh(2.1); } doy.curve = eg; const bl = ctx.createBiquadFilter(); bl.type = 'lowpass'; bl.frequency.value = 520; bl.Q.value = .5; doy.connect(bl); bl.connect(g.duck);
    // kendi yankı tekrarı (tek salon: motorun ikinci yankısı boşta kalır, telefon yorulmaz) ve ortak sağ-sol yolları
    const ek = ctx.createGain(), dl = ctx.createDelay(2), dlp = ctx.createBiquadFilter(), fb = ctx.createGain(), dc = ctx.createGain(); dlp.type = 'lowpass'; dlp.frequency.value = 2600; fb.gain.value = .46; dc.gain.value = .5; dl.delayTime.value = .388;
    ek.connect(dl); dl.connect(dlp); dlp.connect(fb); fb.connect(dl); dlp.connect(dc); dc.connect(g.duck); dc.connect(gir);
    const yol = p => { const a = ctx.createGain(); yana(a, p).connect(g.drums); return a; };
    return (g.ufk = { gir, doy, dl, ek, sag: yol(.18), sol: yol(-.3) });
  }
  const yana = (x, p) => { const c = KM.ctx; if (!c.createStereoPanner) return x; const s = c.createStereoPanner(); s.pan.value = p; x.connect(s); return s; };
  function ped(g, t, notlar, len, v, ac) { // her ses üç ince kaymış testere; sol ve sağ grup ayrı süzgeçten geçer
    const ctx = KM.ctx, o = salon(g), giris = Math.min(2.2, len * .45), cikis = 2.4;
    [-1, 1].forEach(yon => {
      const f = ctx.createBiquadFilter(), a = ctx.createGain(); f.type = 'lowpass'; f.Q.value = .9; const alt = 260 + 160 * ac, ust = 620 + 1500 * ac;
      f.frequency.setValueAtTime(alt, t); f.frequency.linearRampToValueAtTime(ust * (yon > 0 ? 1 : .86), t + len * .62); f.frequency.linearRampToValueAtTime(alt, t + len + cikis);
      a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(v, t + giris); a.gain.setValueAtTime(v, t + len - .05); a.gain.linearRampToValueAtTime(.0001, t + len + cikis);
      notlar.forEach((n, i) => [i % 2 ? 6 : -7].forEach((c, q) => { const s = ctx.createOscillator(); s.type = 'sawtooth'; s.frequency.value = midiHz(n); s.detune.value = c * yon + (i - 1.5) * 1.3 + q * yon; s.connect(f); s.start(t); s.stop(t + len + cikis + .05); }));
      f.connect(a); const p = yana(a, .72 * yon); p.connect(g.duck); const y = ctx.createGain(); y.gain.value = .55; p.connect(y); y.connect(o.gir);
    });
  }
  function altBas(g, t, nota, len, v) {
    const ctx = KM.ctx, o = salon(g), a = ctx.createGain(), f0 = midiHz(nota);
    a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(v, t + .018); a.gain.setTargetAtTime(v * .72, t + .03, .12); a.gain.setTargetAtTime(.0001, t + len, .05);
    [['sine', 1, 1], ['triangle', 2, .16]].forEach(([ty, m, q]) => { const s = ctx.createOscillator(), sg = ctx.createGain(); s.type = ty; s.frequency.value = f0 * m; sg.gain.value = q; s.connect(sg); sg.connect(a); s.start(t); s.stop(t + len + .4); }); a.connect(o.doy);
  }
  function vurus(g, t, notlar, v, par) { // dub akoru: kısa, boğuk; asıl güzelliği yankısında
    const ctx = KM.ctx, o = salon(g), f = ctx.createBiquadFilter(), a = ctx.createGain(); f.type = 'lowpass'; f.Q.value = 2.4; f.frequency.setValueAtTime(par, t); f.frequency.exponentialRampToValueAtTime(260, t + .34);
    a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(v, t + .006); a.gain.exponentialRampToValueAtTime(.0006, t + .42);
    notlar.forEach((n, i) => { const s = ctx.createOscillator(); s.type = 'sawtooth'; s.frequency.value = midiHz(n); s.detune.value = (i % 2 ? 6 : -6); s.connect(f); s.start(t); s.stop(t + .45); });
    f.connect(a); a.connect(g.duck); const y = ctx.createGain(); y.gain.value = .8; a.connect(y); y.connect(o.gir); const d = ctx.createGain(); d.gain.value = .8; a.connect(d); d.connect(o.ek);
  }
  function piyano(g, t, nota, len, v) { // keçe piyano: üst sesler hızlı söner, tokmak sesi çok hafif
    const ctx = KM.ctx, o = salon(g), f0 = midiHz(nota), f = ctx.createBiquadFilter(), a = ctx.createGain(); f.type = 'lowpass'; f.Q.value = .3; f.frequency.setValueAtTime(2300, t); f.frequency.exponentialRampToValueAtTime(700, t + 1.1); a.gain.value = v;
    [[1, 1, 2.6], [1.0012, .55, 3], [2.002, .34, 1.5], [3.008, .15, .8], [4.02, .07, .5], [5.04, .03, .3]].forEach(([m, q, s]) => { const x = ctx.createOscillator(), xg = ctx.createGain(), D = Math.min(s, .7 + len * 1.4); x.frequency.value = f0 * m; xg.gain.setValueAtTime(.0001, t); xg.gain.linearRampToValueAtTime(q, t + .007); xg.gain.exponentialRampToValueAtTime(.0005, t + D); x.connect(xg); xg.connect(f); x.start(t); x.stop(t + D + .03); });
    const n = ctx.createBufferSource(), nf = ctx.createBiquadFilter(), ng = ctx.createGain(); n.buffer = g.noise; nf.type = 'lowpass'; nf.frequency.value = 480; ng.gain.setValueAtTime(.16, t); ng.gain.exponentialRampToValueAtTime(.001, t + .05); n.connect(nf); nf.connect(ng); ng.connect(f); n.start(t, Math.random()); n.stop(t + .06);
    f.connect(a); const p = yana(a, (nota - 73) * .035); p.connect(g.lead); const y = ctx.createGain(); y.gain.value = 1.1; p.connect(y); y.connect(o.gir); const d = ctx.createGain(); d.gain.value = .3; p.connect(d); d.connect(o.ek);
  }
  function ezgi(g, t, nota, len, v) { // nakaratı taşıyan yumuşak synth: hafif titreşimli, öne çıkar
    const ctx = KM.ctx, o = salon(g), f = ctx.createBiquadFilter(), a = ctx.createGain(), f0 = midiHz(nota), son = t + len; f.type = 'lowpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(2900, t + .07); f.frequency.setTargetAtTime(1500, t + .1, .25);
    a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(v, t + .025); a.gain.setTargetAtTime(v * .7, t + .05, .2); a.gain.setTargetAtTime(.0001, son - .03, .07);
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(7, t + Math.max(.3, len)); lfo.connect(lg); lfo.start(t); lfo.stop(son + .4);
    [['sawtooth', -6, .5], ['sawtooth', 6, .5], ['triangle', 0, .7]].forEach(([ty, c, q]) => { const x = ctx.createOscillator(), xg = ctx.createGain(); x.type = ty; x.frequency.value = f0; x.detune.value = c; lg.connect(x.detune); xg.gain.value = q; x.connect(xg); xg.connect(f); x.start(t); x.stop(son + .4); });
    f.connect(a); a.connect(g.lead); const y = ctx.createGain(); y.gain.value = .6; a.connect(y); y.connect(o.gir); const d = ctx.createGain(); d.gain.value = .35; a.connect(d); d.connect(o.ek);
  }
  function derinVurus(g, t, v) { // davul: yuvarlak ve pes, tıkırtısız; ped ve bas altında hafifçe çekilir
    const ctx = KM.ctx, s = ctx.createOscillator(), a = ctx.createGain(); s.frequency.setValueAtTime(128, t); s.frequency.exponentialRampToValueAtTime(49, t + .075); s.frequency.linearRampToValueAtTime(44, t + .3);
    a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(v, t + .003); a.gain.setTargetAtTime(v * .55, t + .03, .05); a.gain.setTargetAtTime(.0001, t + .15, .055); s.connect(a); a.connect(g.drums); s.start(t); s.stop(t + .5);
    const d = g.duck.gain; d.cancelScheduledValues(t); d.setValueAtTime(1, t); d.linearRampToValueAtTime(.5, t + .015); d.linearRampToValueAtTime(1, t + .3);
  }
  function hisir(g, t, v, f0, sn, pan) { // yumuşak zil / çalkalama
    const ctx = KM.ctx, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = g.noise; f.type = 'bandpass'; f.frequency.value = f0; f.Q.value = .8; a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(v, t + .006); a.gain.exponentialRampToValueAtTime(.0004, t + sn);
    s.connect(f); f.connect(a); a.connect(pan > 0 ? salon(g).sag : salon(g).sol); s.start(t, Math.random()); s.stop(t + sn + .02);
  }
  function hava(g, t, len, v) { // uzay havası: çok yavaş gezinen rüzgâr
    const ctx = KM.ctx, o = salon(g), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = g.noise; s.loop = true; f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(330, t); f.frequency.linearRampToValueAtTime(980, t + len * .5); f.frequency.linearRampToValueAtTime(330, t + len);
    a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(v, t + len * .5); a.gain.linearRampToValueAtTime(.0001, t + len); s.connect(f); f.connect(a); a.connect(o.gir); s.start(t); s.stop(t + len + .05);
  }
  function scheduleUfuk(g, bar, t0, sd, mode, danger) {
    const i = bar % 32, menu = mode === 'menu', L = sd * 16, c = (i % 8) >> 1, cift = i % 2 === 0, [bas, pd, vr] = UF[c], bol = i < 16 ? 2 : i < 24 ? 3 : 1, tur2 = i >= 8 && i < 16;
    const ac = bol === 2 ? .8 : bol === 3 ? .45 : .4 + (i - 24) * .06, ritim = !menu && bol !== 3, sal = sd * .12; // sal: hafif geç kalan ara vuruşlar
    if (cift) salon(g).dl.delayTime.setValueAtTime(sd * 3, t0);
    if (cift) ped(g, t0, pd, L * 2, (bol === 2 ? .036 : bol === 3 ? .048 : .037) * (menu ? .9 : 1), ac);
    if (i % 4 === 0) hava(g, t0, L * 4, .1);
    if (ritim) [[0, 2.6, 0], [3, 1.6, 0], [6, 3.2, 0], [11, 1.6, 12], [14, 1.7, c === 3 ? 3 : 0]].forEach(([s, n, y]) => { if (cift || s !== 11) altBas(g, t0 + s * sd + (s % 2 ? sal : 0), bas + 12 + y, n * sd, .15 * (s ? .85 : 1)); }); // yuvarlanan bas
    else if (cift) altBas(g, t0, bas + 12, L * 1.8, menu ? .085 : .11);
    (cift ? [3, 10] : [6]).forEach((s, m) => { if (menu && m) return; vurus(g, t0 + s * sd + sal * (s % 2), vr, (bol === 2 ? .05 : .042) * (menu ? .7 : 1), 700 + 1500 * ac); });
    if (bol !== 1) UFP[bol === 2 ? 1 : 0].forEach(([b, s, n, nota]) => { if (b !== i % 8) return; const t = t0 + s * sd, k = menu ? .75 : 1; piyano(g, t, nota, n * sd, (bol === 2 ? .12 : .085) * k); if (bol === 2) { ezgi(g, t, nota - 12, n * sd, .095 * k); if (tur2 && !menu) ezgi(g, t, nota, n * sd, .07); } });
    if (ritim) {
      for (let b = 0; b < 4; b++) { derinVurus(g, t0 + b * 4 * sd, bol === 2 ? .36 : .32); hisir(g, t0 + (b * 4 + 2) * sd, bol === 2 ? .2 : .15, 7600, .11, .18); }
      if (bol !== 1 || i >= 28) for (let s = 1; s < 16; s += 2) hisir(g, t0 + s * sd + (s % 2 ? sal : 0), s % 4 === 3 ? .075 : .055, 5200, .045, -.3);
      if (bol === 2 || i >= 28) [4, 12].forEach(s => hisir(g, t0 + s * sd, .2, 1650, .13, -.06));
    } else if (!menu) derinVurus(g, t0, bol === 3 ? .2 : .24);
    if (danger && !menu) for (let s = 0; s < 16; s += 4) altBas(g, t0 + (s + 2) * sd, bas + 12, sd * .9, .1); // tehlike: bas nabzı sıklaşır
  }
  KM.yaBar = scheduleBar8;
  KM.track = 'yildiz';
  KM.setTrack = t => { KM.track = t === 'cosmos' ? 'cosmos' : 'yildiz'; /* yalnız iki parça kaldı: Yıldızlar Arası (varsayılan) ve Cosmos */ KM.bar = 0; try { localStorage.setItem('cosmos_track', KM.track); } catch (e) { hataKaydi(e); } };
  try { const sv = localStorage.getItem('cosmos_track'); if (sv === 'cosmos') KM.track = 'cosmos'; /* eski kayıtlı diğer parçalar → Yıldızlar Arası */ } catch (e) { hataKaydi(e); }

  /* ---- Zamanlayıcı ---- */
  function bpmNow() { if (KM.pack === 'ufuk') return (KM.mode === 'menu' && !KM.onizle ? 96 : 116) * (KM.danger && KM.mode !== 'menu' ? 1.05 : 1); if (KM.track === 'yildiz') return (KM.mode === 'menu' ? 66 : 88) * (KM.danger && KM.mode !== 'menu' ? 1.1 : 1); return 112.35; }
  function pump() {
    const ctx = KM.ctx; if (!ctx || !KM.started) return;
    while (KM.nextBarTime < ctx.currentTime + 0.45) {
      const sd = 60 / bpmNow() / stepsPerBeat;
      KM.stepDur = sd;
      try { (KM.pack === 'ufuk' ? scheduleUfuk : KM.track === 'yildiz' ? scheduleBar8 : scheduleBar6)(KM.bus, KM.bar, KM.nextBarTime, sd, KM.onizle ? 'game' : KM.mode, KM.danger, KM.pack); } catch (e) { /* tek ölçü hatası müziği durdurmasın */ }
      KM.nextBarTime += sd * 16; KM.bar++;
      if (KM.comboEnergy > 0) KM.comboEnergy = Math.max(0, KM.comboEnergy - 1);
    }
  }
  function applyLevels(immediate) {
    const ctx = KM.ctx; if (!ctx || !KM.bus) return;
    const t = ctx.currentTime, on = !KM.muted && !KM.hiddenOff;
    const target = on ? 0.7 * KM.vol * (KM.kolonda ? 0 : 1) : 0;
    KM.bus.master.gain.cancelScheduledValues(t); KM.bus.master.gain.setTargetAtTime(target, t, immediate ? 0.02 : 0.35);
    KM.bus.tone.frequency.cancelScheduledValues(t); KM.bus.tone.frequency.setTargetAtTime(KM.paused ? 700 : 20000, t, 0.25);
    KM.bus.lead.gain.setTargetAtTime(KM.paused ? 0.5 : 1, t, 0.2);
    if (KM._amb) { try { KM._amb(); } catch (e) { hataKaydi(e); } }
  }

  /* ---- Dış API ---- */
  KM.init = function (existingCtx) {
    if (KM.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    KM.ctx = existingCtx || new AC({ latencyHint: 'interactive' });
    KM.bus = buildGraph(KM.ctx, KM.ctx.destination);
    const sd = 60 / bpmNow() / 4;
    KM.bus.dlL.delayTime.value = sd * 3; KM.bus.dlR.delayTime.value = sd * 3;
  };
  KM.start = function () {
    KM.init(); if (!KM.ctx) return;
    if (KM.ctx.state === 'suspended') KM.ctx.resume().catch(() => {});
    if (KM.started) { applyLevels(); return; }
    KM.started = true; KM.bar = 0; KM.nextBarTime = KM.ctx.currentTime + 0.12;
    KM.timer = setInterval(pump, 40); pump(); applyLevels();
  };
  KM.stop = function () {
    if (!KM.started) return; KM.started = false; clearInterval(KM.timer); KM.timer = null;
    if (KM.bus) { const t = KM.ctx.currentTime; KM.bus.master.gain.cancelScheduledValues(t); KM.bus.master.gain.setTargetAtTime(0, t, 0.1); }
  };
  KM.setMode = function (m) {
    if (m === KM.mode) return; KM.mode = m;
    // ölçü hizası: yeni moda kendi tema başlangıcından (menü: ana tema, oyun: groove) başla
    KM.bar = 2;
    if (KM.ctx) { KM.nextBarTime = Math.max(KM.ctx.currentTime + 0.08, KM.nextBarTime); if (KM.bus) { const sd = 60 / bpmNow() / 4; KM.bus.dlL.delayTime.setTargetAtTime(sd * 3, KM.ctx.currentTime, 0.05); KM.bus.dlR.delayTime.setTargetAtTime(sd * 3, KM.ctx.currentTime, 0.05); } }
  };
  KM.kolonda = false; KM.refresh = () => applyLevels(false);
  KM.setDanger = d => { KM.danger = !!d; };
  KM.setPaused = p => { if (KM.paused !== p) { KM.paused = !!p; applyLevels(); } };
  KM.setMuted = m => { if (KM.muted !== !!m) { KM.muted = !!m; applyLevels(); } };
  KM.setVolume = v => { KM.vol = Math.max(0, Math.min(1, v)); applyLevels(); };
  KM.setPack = p => { p = p || ''; if (p !== KM.pack) KM.bar = 0; KM.pack = p; };
  KM.hidden = h => { KM.hiddenOff = !!h; applyLevels(true); };
  // Kombo vuruşu: la minör pentatonik yükselen arpej, kombo büyüdükçe daha uzun
  KM.stinger = function (k) {
    if (!KM.ctx || !KM.started || KM.mode === 'menu' || KM.muted) return;
    const g = KM.bus, t = KM.ctx.currentTime + 0.02, sd = KM.stepDur, sc = KM.track === 'cosmos' ? [70, 73, 75, 77, 80, 82, 85] : KM.track === 'ref' ? [74, 76, 78, 81, 83, 86, 88] : KM.track === 'hiper' ? [74, 77, 79, 81, 84, 86, 89] : KM.track === 'pulsar' ? [81, 84, 86, 88, 91, 93, 96] : [76, 79, 83, 86, 88, 91, 95], n = Math.min(7, 2 + k);
    const uf = KM.pack === 'ufuk' && [74, 77, 79, 82, 84, 86, 89]; // Pin's Song: sol minör, keçe piyano
    for (let i = 0; i < n; i++) uf ? piyano(g, t + i * sd, uf[i], sd * 4, .12) : pluck(g, t + i * sd * 0.75, sc[i], sd * 3, 0.1, 6000);
    KM.comboEnergy = 2;
  };
  window.KM = KM;
  KM._internals = { buildGraph, scheduleBar6, scheduleBar8, scheduleUfuk };
})();
