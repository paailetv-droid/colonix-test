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

  /* OLAY UFKU (mağaza, js/13 GOR): kendi bestesi, re minör, 16 ölçülük tek büyük dalga (~50 sn).
     Üslup: katedral orgu, saat tıkırtısı, üçerli akan arpej, giderek büyüyen ses, doruktan sonra ani sessizlik. Ezgi ve akor dizisi özgündür; hiçbir film müziğinden alınmadı.
     0-3 uzaklık (tik-tak + pedal) → 4-7 yaklaşma (arpej) → 8-14 doruk (tam org) → 15 sessizlik. */
  const UF = [ // [pedal, akor, ezgi: [başlangıç(1/12 ölçü), uzunluk, nota]]
    [38, [57, 62, 65, 69], []], [38, [57, 62, 64, 69], [[6, 6, 81]]], [34, [58, 62, 65, 69], [[0, 9, 74], [9, 3, 72]]], [36, [55, 60, 64, 67], [[0, 12, 67]]],
    [38, [57, 62, 65, 69], [[0, 6, 69], [6, 6, 77]]], [33, [57, 60, 65, 69], [[0, 9, 72], [9, 3, 74]]], [31, [55, 58, 62, 70], [[0, 12, 70]]], [33, [57, 62, 64, 69], [[0, 6, 69], [6, 6, 73]]],
    [34, [58, 62, 65, 70], [[0, 6, 74], [6, 3, 77], [9, 3, 81]]], [36, [55, 60, 64, 72], [[0, 9, 79], [9, 3, 76]]], [38, [57, 62, 65, 74], [[0, 6, 77], [6, 6, 81]]], [33, [57, 60, 65, 72], [[0, 9, 84], [9, 3, 81]]],
    [31, [55, 58, 62, 70], [[0, 6, 82], [6, 3, 81], [9, 3, 79]]], [34, [58, 62, 65, 74], [[0, 6, 77], [6, 6, 82]]], [33, [57, 61, 64, 73], [[0, 8, 81], [8, 4, 85]]], [38, [62, 69], [[0, 9, 74]]]];
  const UFG = [.42, .46, .5, .54, .58, .62, .68, .75, .9, .92, .95, 1, 1, 1.05, 1.1, .4], UFP = [0, 2, 3, 1, 3, 2, 0, 2, 4, 3, 2, 1];
  function boru(g, t, note, len, v, o) { // org borusu: tek salınıcıda gerçek boru üst sesleri (8', 4', 2⅔', 2') + büyük salon yankısı
    const ctx = KM.ctx; o = o || {};
    if (!g.ufk) { // ilk çalışta bir kez kurulur
      const dalga = h => ctx.createPeriodicWave(new Float32Array(h.length), new Float32Array(h));
      const salon = ctx.createConvolver(), cik = ctx.createGain(); salon.buffer = impulse(ctx, 3.2, 3); cik.gain.value = 0.7; salon.connect(cik); cik.connect(g.tone);
      g.ufk = { tam: dalga([0, 1, .72, .4, .5, .14, .28, .05, .3, .04, .1, .02, .12]), flut: dalga([0, 1, .3, .14, .08, .02, .03]), salon };
    }
    const fl = ctx.createBiquadFilter(), a = ctx.createGain(), A = o.giris || .05, B = o.cikis || .35, son = t + Math.max(len, A + .02);
    fl.type = 'lowpass'; fl.Q.value = .3; fl.frequency.value = o.parlak || 2200;
    a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(v, t + A); if (o.vur) a.gain.exponentialRampToValueAtTime(Math.max(.0002, v * .35), son); else a.gain.setValueAtTime(v, son); a.gain.linearRampToValueAtTime(0.0001, son + B);
    (o.tek ? [0] : [-4, 5]).forEach(d => { const s = ctx.createOscillator(); s.setPeriodicWave(o.tam ? g.ufk.tam : g.ufk.flut); s.frequency.value = midiHz(note); s.detune.value = d; s.connect(fl); s.start(t); s.stop(son + B + .05); });
    fl.connect(a); a.connect(g.duck); const y = ctx.createGain(); y.gain.value = o.yanki == null ? .5 : o.yanki; a.connect(y); y.connect(g.ufk.salon);
  }
  function tik(g, t, v, tak) { // saat: tik (tiz) / tak (pes), ahşap ve kısa
    const ctx = KM.ctx, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain();
    s.buffer = g.noise; f.type = 'bandpass'; f.Q.value = 9; f.frequency.value = tak ? 1750 : 2500;
    a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(0.0008, t + .06); s.connect(f); f.connect(a); a.connect(g.tone); a.connect(g.verbIn); s.start(t, .3); s.stop(t + .08);
  }
  function scheduleUfuk(g, bar, t0, sd, mode, danger) {
    const i = bar % 16, [kok, akor, ezgi] = UF[i], menu = mode === 'menu', L = sd * 16, u = L / 12, k = UFG[i] * (menu ? .6 : .7), doruk = i >= 8 && i < 15, sus = i === 15;
    const par = 900 + 3600 * Math.max(0, UFG[i] - .3);
    for (let b = 0; b < 4; b++) tik(g, t0 + b * sd * 4, sus ? .36 : doruk ? .2 : .28, b % 2);
    boru(g, t0, kok, sus ? L * .45 : L, .2 * k, { giris: .25, cikis: .6, parlak: 500 + 900 * k, tam: true, yanki: .3 }); // ayak pedalı (küçük hoparlörde üst sesleri duyulur)
    if (doruk) boru(g, t0, kok + 12, L, .085 * k, { giris: .12, cikis: .5, parlak: 1500, tam: true });
    akor.forEach(n => boru(g, t0, n, sus ? L * .35 : L, (doruk ? .052 : .05) * k, { giris: doruk ? .08 : .7, cikis: .6, parlak: par, tam: doruk }));
    if (i >= 2 && !sus) { const ton = akor.concat(akor[1] + 12); for (let s = 0; s < 12; s++) boru(g, t0 + s * u, ton[UFP[s]] + 12, u * .8, .062 * k * (s % 3 ? .78 : 1.15), { giris: .012, cikis: .3, vur: true, tek: true, parlak: par * 1.2, yanki: .6 }); }
    ezgi.forEach(([b, n, nota]) => { boru(g, t0 + b * u, nota, n * u * .96, .1 * k, { giris: .06, cikis: .4, parlak: par * 1.3, tam: doruk, yanki: .8 }); if (doruk) boru(g, t0 + b * u, nota - 12, n * u * .96, .06 * k, { giris: .06, cikis: .4, parlak: par, tam: true }); });
    if (i === 7) riser(g, t0 + L * .4, L * .6, .05); if (i === 8) impact(g, t0, menu ? .35 : .6);
    if (!menu && i >= 4 && !sus) for (let b = 0; b < 2; b++) { kick(g, t0 + b * sd * 8, doruk ? .5 : .32); if (doruk) kick(g, t0 + b * sd * 8 + u, .26); }
    if (danger && !menu) for (let s = 0; s < 12; s += 2) boru(g, t0 + s * u, kok + 12, u * .9, .07, { giris: .01, cikis: .1, vur: true, tek: true, tam: true, parlak: 1200 });
  }
  KM.yaBar = scheduleBar8;
  KM.track = 'yildiz';
  KM.setTrack = t => { KM.track = t === 'cosmos' ? 'cosmos' : 'yildiz'; /* yalnız iki parça kaldı: Yıldızlar Arası (varsayılan) ve Cosmos */ KM.bar = 0; try { localStorage.setItem('cosmos_track', KM.track); } catch (e) { hataKaydi(e); } };
  try { const sv = localStorage.getItem('cosmos_track'); if (sv === 'cosmos') KM.track = 'cosmos'; /* eski kayıtlı diğer parçalar → Yıldızlar Arası */ } catch (e) { hataKaydi(e); }

  /* ---- Zamanlayıcı ---- */
  function bpmNow() { if (KM.pack === 'ufuk') return (KM.mode === 'menu' ? 66 : 76) * (KM.danger && KM.mode !== 'menu' ? 1.12 : 1); if (KM.track === 'yildiz') return (KM.mode === 'menu' ? 66 : 88) * (KM.danger && KM.mode !== 'menu' ? 1.1 : 1); return 112.35; }
  function pump() {
    const ctx = KM.ctx; if (!ctx || !KM.started) return;
    while (KM.nextBarTime < ctx.currentTime + 0.45) {
      const sd = 60 / bpmNow() / stepsPerBeat;
      KM.stepDur = sd;
      try { (KM.pack === 'ufuk' ? scheduleUfuk : KM.track === 'yildiz' ? scheduleBar8 : scheduleBar6)(KM.bus, KM.bar, KM.nextBarTime, sd, KM.mode, KM.danger, KM.pack); } catch (e) { /* tek ölçü hatası müziği durdurmasın */ }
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
    const uf = KM.pack === 'ufuk' && [74, 77, 81, 84, 86, 89, 93]; // Olay Ufku re minör
    for (let i = 0; i < n; i++) pluck(g, t + i * sd * 0.75, (uf || sc)[i], sd * 3, 0.1, 6000);
    KM.comboEnergy = 2;
  };
  window.KM = KM;
  KM._internals = { buildGraph, scheduleBar6, scheduleBar8, scheduleUfuk };
})();
