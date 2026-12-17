/* ColoniX — v12: Derin Uzay müzik motoru (WebAudio)
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* ===== v12: "DERİN UZAY" — sinematik uzay müziği motoru (WebAudio, gerçek zamanlı) =====
   Mi minör, 97 BPM. 16 ölçü: [0-1] drone + her vuruşta derin darbe → riser → [2-9] ana bölüm →
   [10-13] yükseliş → [14-15] sessiz geçiş. Menüde yumuşak (davulsuz), oyunda ritimli. */
(function () {
  const midiHz = n => 440 * Math.pow(2, (n - 69) / 12);

  /* ---- Parça verisi ---- */
  // Akorlar: [bas notası, [pad/arp notaları]]
  const EM = [40, [52, 55, 59]], CM = [36, [52, 55, 60]], GM = [43, [50, 55, 59]], DM = [38, [50, 54, 57]], B7 = [35, [47, 51, 54, 57]];
  const PROG = [EM, EM, EM, CM, GM, DM, EM, CM, DM, EM, CM, DM, EM, EM, CM, B7];
  // Ana motif (ölçü başına 4 nota: [adım, nota, uzunluk]) — yavaş, geniş, akılda kalan
  const MOT = [
    [[0, 83, 6], [6, 86, 4], [10, 83, 3], [13, 79, 3]],   // Em
    [[0, 84, 6], [6, 83, 4], [10, 79, 3], [13, 76, 3]],   // C
    [[0, 79, 6], [6, 83, 4], [10, 86, 6]],                // G
    [[0, 86, 6], [6, 83, 4], [10, 81, 3], [13, 78, 3]]    // D
  ];
  const MOT2 = [[[0, 88, 6], [6, 86, 4], [10, 83, 6]], [[0, 88, 4], [4, 91, 6], [10, 88, 6]], [[0, 90, 6], [6, 86, 4], [10, 83, 6]], [[0, 86, 8], [8, 83, 8]]];
  const ARP = [0, 2, 1, 2, 0, 2, 1, 2];
  const HOOK_A = MOT, HOOK_B = MOT2, BRIDGE = MOT;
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
  function scheduleBar(g, bar, t0, sd, mode, danger, pack) {
    const idx = bar % 16, ch = PROG[idx], menu = mode === 'menu', shift = pack === 'ufuk' ? -5 : 0, N = n => n + shift;
    const barLen = sd * 16, beat = sd * 4;
    const sec = idx < 2 ? 0 : idx < 10 ? 1 : idx < 14 ? 2 : 3;      // 0 giriş, 1 ana, 2 yükseliş, 3 geçiş
    const energy = KM.comboEnergy;
    // pad + drone
    pad(g, t0, ch[1].map(N), barLen, menu ? 0.055 : 0.045);
    if (sec === 0 || sec === 3) drone(g, t0, N(ch[0]) + 0, barLen, sec === 0 ? 0.16 : 0.12);
    else drone(g, t0, N(ch[0]), barLen, 0.07);
    // giriş: her vuruşta derin darbe + sonda riser
    if (sec === 0) {
      for (let b = 0; b < 4; b++) impact(g, t0 + b * beat, idx === 0 && b === 0 ? 0.9 : 0.62 + b * 0.04);
      if (idx === 1) riser(g, t0 + beat * 2, beat * 2, 0.16);
    }
    if (idx === 15) { riser(g, t0, barLen * 0.9, 0.12); }
    // ana bölümlerde ölçü başı büyük darbe
    if (sec === 1 || sec === 2) impact(g, t0, idx === 2 || idx === 10 ? 0.95 : 0.55);
    // bas: ofbeat 8'likler
    if (sec === 1 || sec === 2) {
      if (menu) bass(g, t0, N(ch[0]) + 12, barLen * 0.95, 0.2, 360);
      else for (let s = 0; s < 16; s += 2) bass(g, t0 + s * sd, N(ch[0]) + (s % 8 === 6 ? 12 : 0), sd * 1.6, s % 8 === 0 ? 0.3 : 0.2, 420 + sec * 90);
    }
    // davul / vurgu (yalnızca oyun)
    if (!menu && (sec === 1 || sec === 2)) {
      for (let s = 0; s < 16; s++) {
        if (s % 8 === 0 || (sec === 2 && s % 4 === 0)) kick(g, t0 + s * sd, 0.8);
        if (sec === 2 && (s === 4 || s === 12)) clap(g, t0 + s * sd, 0.3);
        if (s % 2 === 1) hat(g, t0 + s * sd, danger ? 0.1 : 0.06, false);
        else if (danger && s % 4 !== 0) hat(g, t0 + s * sd, 0.08, false);
      }
    }
    // parlak arp / kıvılcım (8'likler)
    if (sec === 1 || sec === 2 || (sec === 3 && idx === 14)) {
      const tones = [ch[1][0] + 24, ch[1][1] + 24, ch[1][2] + 24, ch[1][0] + 36];
      for (let s = 0; s < 16; s += 2) {
        if (menu && s % 4) continue;
        pluck(g, t0 + s * sd, N(tones[ARP[(s / 2) % 8] % 4]), sd * 3, (menu ? 0.045 : 0.06) * (s % 8 === 0 ? 1.2 : 1), 3600 + (sec === 2 ? 1500 : 0) + (danger ? 900 : 0));
      }
    }
    // lead
    const lv = menu ? 0.12 : 0.13;
    if (sec === 1) {
      const m = MOT[(idx - 2) % 4];
      m.forEach(([s, n, l]) => { lead(g, t0 + s * sd, N(n), l * sd * 0.98, lv, 'bell'); if (!menu && idx >= 6) lead(g, t0 + s * sd, N(n), l * sd * 0.9, lv * 0.35, 'saw'); });
    }
    if (sec === 2) {
      const m = MOT2[(idx - 10) % 4];
      m.forEach(([s, n, l]) => { lead(g, t0 + s * sd, N(n), l * sd * 0.98, lv * 0.95, menu ? 'bell' : 'saw'); lead(g, t0 + s * sd, N(n - 12), l * sd * 0.98, lv * 0.45, 'bell'); });
    }
    if (sec === 3 && idx === 14) lead(g, t0 + 8 * sd, N(83), 8 * sd, lv * 0.8, 'bell');
    if (sec === 3 && idx === 15) { lead(g, t0, N(87), 8 * sd, lv * 0.8, 'bell'); lead(g, t0 + 8 * sd, N(90), 6 * sd, lv * 0.7, 'bell'); }
    // tehlike: yüksek tremolo
    if (danger && !menu && sec >= 1) for (let s = 0; s < 16; s += 2) pluck(g, t0 + s * sd, N(ch[1][2] + 36), sd * 1.4, 0.04, 5200);
  }


  /* ---- 2. parça: "Pulsar" (la minör, 124 BPM, dört vuruş, testere arpejler) ---- */
  const PP = [[45,[57,60,64]],[41,[53,57,60]],[48,[55,60,64]],[43,[55,59,62]]];
  const PM = [
    [[0,81,3],[3,84,1],[4,88,4],[10,84,2],[12,81,4]],
    [[0,81,3],[3,84,1],[4,89,4],[10,88,2],[12,84,4]],
    [[0,79,3],[3,84,1],[4,88,4],[10,84,2],[12,79,4]],
    [[0,79,3],[3,83,1],[4,86,4],[10,83,2],[12,79,2],[14,83,2]]
  ];
  const PAR = [0,1,2,1,2,1,2,3, 0,1,2,3,2,1,2,1];
  function scheduleBar2(g, bar, t0, sd, mode, danger, pack) {
    const idx = bar % 16, ci = idx % 4, ch = PP[ci], menu = mode === 'menu', shift = pack === 'ufuk' ? -5 : 0, N = n => n + shift;
    const barLen = sd * 16, beat = sd * 4;
    const sec = idx < 2 ? 0 : idx < 10 ? 1 : idx < 14 ? 2 : 3;
    pad(g, t0, ch[1].map(N), barLen, menu ? 0.06 : 0.05);
    drone(g, t0, N(ch[0] + 12), barLen, 0.05);
    if (sec === 0 && idx === 1) riser(g, t0 + beat * 2, beat * 2, 0.16);
    if (idx === 15) riser(g, t0, barLen * 0.9, 0.12);
    if (idx === 0 || idx === 2 || idx === 10) impact(g, t0, 0.8);
    // arpej: 16'lıklar, her ölçü akor sesleriyle
    if (sec >= 1 || idx === 1) {
      const tn = [ch[1][0] + 12, ch[1][1] + 12, ch[1][2] + 12, ch[1][0] + 24];
      for (let s = 0; s < 16; s++) {
        if (menu && s % 2) continue;
        if (sec === 3 && s % 4) continue;
        pluck(g, t0 + s * sd, N(tn[PAR[s] % 4] + (sec === 2 && s % 8 > 3 ? 12 : 0)), sd * 2.2, (menu ? 0.04 : 0.05) * (s % 4 === 0 ? 1.3 : 1), 2400 + (sec === 2 ? 2200 : 0) + (s % 8) * 200 + (danger ? 900 : 0));
      }
    }
    // bas: vuruş arası 8'likler
    if (sec === 1 || sec === 2) {
      for (let s = 2; s < 16; s += 4) bass(g, t0 + s * sd, N(ch[0]) + (s === 14 ? 12 : 0), sd * 1.8, 0.28, 380 + sec * 100);
      if (menu) bass(g, t0, N(ch[0]), barLen * 0.9, 0.18, 300);
    }
    // davul (yalnızca oyun)
    if (!menu && (sec === 1 || sec === 2 || (sec === 0 && idx === 1))) {
      for (let s = 0; s < 16; s++) {
        if (s % 4 === 0) kick(g, t0 + s * sd, 0.8);
        if (sec === 2 && (s === 4 || s === 12)) clap(g, t0 + s * sd, 0.3);
        if (s % 4 === 2) hat(g, t0 + s * sd, danger ? 0.1 : 0.07, true);
        else if (sec === 2 && s % 2) hat(g, t0 + s * sd, 0.05, false);
      }
    }
    // ezgi
    const lv = menu ? 0.11 : 0.12;
    if (sec === 1 || sec === 2) {
      PM[ci].forEach(([s, n, l]) => { lead(g, t0 + s * sd, N(n), l * sd * 0.98, lv, menu ? 'bell' : 'saw'); if (sec === 2) lead(g, t0 + s * sd, N(n - 12), l * sd * 0.98, lv * 0.45, 'bell'); });
    }
    if (sec === 3 && idx === 15) lead(g, t0, N(93), 12 * sd, lv * 0.7, 'bell');
    if (danger && !menu && sec >= 1) for (let s = 1; s < 16; s += 2) pluck(g, t0 + s * sd, N(ch[1][2] + 36), sd * 1.2, 0.035, 5200);
  }

  /* ---- 3. parça: "Olay Ufku" (mi minör, 100 BPM, sinematik elektronik, 32 ölçülük form) ---- */
  const OC = [[40,[52,55,59]],[36,[48,52,55]],[43,[55,59,62]],[38,[50,54,57]]];
  const OH = [
    [[0,76,3],[3,79,1],[4,83,4],[10,79,2],[12,78,2],[14,76,2]],
    [[0,76,3],[3,79,1],[4,84,4],[10,79,2],[12,76,4]],
    [[0,74,3],[3,79,1],[4,83,4],[10,79,2],[12,74,4]],
    [[0,74,3],[3,78,1],[4,81,4],[10,78,2],[12,74,2],[14,78,2]]
  ];
  const OA = [0,2,1,2, 0,2,1,3, 0,2,1,2, 3,2,1,2];
  function scheduleBar3(g, bar, t0, sd, mode, danger, pack) {
    const idx = bar % 32, ci = idx % 4, ch = OC[ci], menu = mode === 'menu', shift = pack === 'ufuk' ? -5 : 0, N = n => n + shift;
    const barLen = sd * 16, beat = sd * 4;
    // 0-1 giriş, 2-9 ana, 10-13 yükseliş, 14-15 geçiş, 16-23 ana (tam), 24-29 doruk, 30-31 geçiş
    const sec = idx < 2 ? 0 : idx < 10 ? 1 : idx < 14 ? 2 : idx < 16 ? 3 : idx < 24 ? 4 : idx < 30 ? 5 : 3;
    const full = sec >= 4, hi = sec === 2 || sec === 5;
    pad(g, t0, ch[1].map(N), barLen, menu ? 0.06 : 0.048);
    pad(g, t0, ch[1].map(x => N(x + 12)), barLen, 0.02);
    drone(g, t0, N(ch[0]), barLen, sec === 0 || sec === 3 ? 0.13 : 0.06);
    // giriş: iki darbe + yükselen riser
    if (sec === 0) { impact(g, t0, idx === 0 ? 0.9 : 0.6); impact(g, t0 + beat * 2, 0.6); if (idx === 1) { impact(g, t0 + beat * 3, 0.5); riser(g, t0, beat * 4, 0.16); } }
    if (idx === 15 || idx === 31) riser(g, t0, barLen * 0.95, 0.14);
    if (sec === 1 || sec === 2 || sec >= 4) { if (idx % 4 === 0 || idx === 2) impact(g, t0, idx === 2 || idx === 16 || idx === 24 ? 1 : 0.55); }
    // sub bas: tema ile atan 8'likler, kick ile birlikte sıkışır
    if (sec === 1 || sec === 2 || sec >= 4) {
      if (menu) bass(g, t0, N(ch[0]) + 12, barLen * 0.95, 0.2, 340);
      else for (let s = 0; s < 16; s += 2) bass(g, t0 + s * sd, N(ch[0]) + (s % 8 === 6 ? 12 : s % 8 === 4 ? 7 : 0), sd * 1.7, s % 8 === 0 ? 0.32 : 0.21, 360 + (hi ? 160 : 0) + (full ? 80 : 0));
    }
    // davul
    if (!menu && (sec === 1 || sec === 2 || sec >= 4)) {
      for (let s = 0; s < 16; s++) {
        if (s === 0 || s === 8 || (hi && s % 4 === 0) || (s === 11 && sec >= 4)) kick(g, t0 + s * sd, s === 0 ? 0.9 : 0.75);
        if (s === 4 || s === 12) clap(g, t0 + s * sd, hi ? 0.34 : 0.22);
        if (s % 2 === 1) hat(g, t0 + s * sd, danger ? 0.1 : 0.06, false);
        else if (s % 4 === 2) hat(g, t0 + s * sd, 0.05, true);
      }
      if (idx === 13 || idx === 29) for (let s = 8; s < 16; s++) clap(g, t0 + s * sd, 0.08 + (s - 8) * 0.04);   // gerilim: artan clap
    }
    // arpej: süzgeç ana bölüm boyunca açılır
    if (sec === 1 || sec === 2 || sec >= 4 || idx === 1) {
      const tn = [ch[1][0] + 12, ch[1][1] + 12, ch[1][2] + 12, ch[1][0] + 24];
      const open = 1800 + ((idx % 8) * 380) + (hi ? 1800 : 0) + (danger ? 900 : 0);
      for (let s = 0; s < 16; s++) {
        if (menu && s % 2) continue;
        pluck(g, t0 + s * sd, N(tn[OA[s] % 4] + (hi && s % 8 > 3 ? 12 : 0)), sd * 2.4, (menu ? 0.04 : 0.052) * (s % 4 === 0 ? 1.35 : 1), open);
      }
    }
    // ezgi: ana bölümde çan, tekrarda testere ile katman, dorukta oktav
    const lv = menu ? 0.12 : 0.13;
    if (sec === 1 || sec === 2 || sec >= 4) {
      const m = OH[ci], saw = !menu && (sec >= 4 || idx >= 6);
      m.forEach(([st, n, l]) => {
        lead(g, t0 + st * sd, N(n), l * sd * 0.98, lv, 'bell');
        if (saw) lead(g, t0 + st * sd, N(n), l * sd * 0.92, lv * (sec === 5 ? 0.6 : 0.35), 'saw');
        if (hi) lead(g, t0 + st * sd, N(n + 12), l * sd * 0.9, lv * 0.3, 'bell');
      });
    }
    if (sec === 3 && idx % 16 === 14) lead(g, t0 + 8 * sd, N(83), 8 * sd, lv * 0.8, 'bell');
    if (sec === 3 && idx % 16 === 15) { lead(g, t0, N(88), 8 * sd, lv * 0.8, 'bell'); lead(g, t0 + 8 * sd, N(91), 6 * sd, lv * 0.7, 'bell'); }
    if (danger && !menu && sec !== 0 && sec !== 3) for (let s = 1; s < 16; s += 2) pluck(g, t0 + s * sd, N(ch[1][2] + 36), sd * 1.3, 0.035, 5200);
  }


  /* ---- 4. parça: "Hiperuzay" (re minör, 128 BPM, trance/synthwave; çan yok, yalnız testere ezgi) ---- */
  const HC = [[38,[50,53,57]],[34,[46,50,53]],[41,[53,57,60]],[36,[48,52,55]]];
  const HM = [
    [[0,74,2],[2,77,2],[4,81,3],[8,79,2],[10,77,2],[12,74,4]],
    [[0,74,2],[2,77,2],[4,82,3],[8,81,2],[10,77,2],[12,74,4]],
    [[0,77,2],[2,81,2],[4,84,3],[8,81,2],[10,77,2],[12,72,4]],
    [[0,76,2],[2,79,2],[4,84,3],[8,83,2],[10,79,2],[12,76,4]]
  ];
  const HA = [0,1,2,3, 2,1,2,3, 0,1,2,3, 2,3,2,1];
  function scheduleBar4(g, bar, t0, sd, mode, danger, pack) {
    const idx = bar % 32, ci = idx % 4, ch = HC[ci], menu = mode === 'menu', shift = pack === 'ufuk' ? -5 : 0, N = n => n + shift;
    const barLen = sd * 16, beat = sd * 4;
    const sec = idx < 2 ? 0 : idx < 10 ? 1 : idx < 14 ? 2 : idx < 16 ? 3 : idx < 24 ? 4 : idx < 30 ? 5 : 3;
    const hi = sec === 2 || sec === 5, play = sec === 1 || sec === 2 || sec >= 4;
    pad(g, t0, ch[1].map(N), barLen, menu ? 0.06 : 0.05);
    pad(g, t0, ch[1].map(x => N(x + 12)), barLen, 0.022);
    drone(g, t0, N(ch[0]), barLen, sec === 0 || sec === 3 ? 0.12 : 0.05);
    if (sec === 0) { impact(g, t0, idx === 0 ? 0.9 : 0.6); if (idx === 1) { impact(g, t0 + beat * 2, 0.6); riser(g, t0, beat * 4, 0.16); } }
    if (idx === 15 || idx === 31) riser(g, t0, barLen * 0.95, 0.14);
    if (play && (idx % 8 === 2 || idx === 16 || idx === 24)) impact(g, t0, 0.8);
    if (play || idx === 1) {
      const tn = [ch[1][0] + 12, ch[1][1] + 12, ch[1][2] + 12, ch[1][0] + 24];
      const open = 1600 + (idx % 8) * 420 + (hi ? 1900 : 0) + (danger ? 900 : 0);
      for (let s = 0; s < 16; s++) {
        if (menu && s % 2) continue;
        pluck(g, t0 + s * sd, N(tn[HA[s] % 4]), sd * 2.1, (menu ? 0.04 : 0.05) * (s % 4 === 0 ? 1.3 : 1), open);
      }
    }
    if (play) {
      if (menu) bass(g, t0, N(ch[0]) + 12, barLen * 0.95, 0.2, 340);
      else for (let s = 0; s < 16; s++) { if (s % 4 === 0) continue; bass(g, t0 + s * sd, N(ch[0]) + (s % 8 === 7 ? 12 : 0), sd * 0.9, s % 4 === 2 ? 0.3 : 0.17, 420 + (hi ? 160 : 0)); }
    }
    if (!menu && (play || idx === 1)) {
      for (let s = 0; s < 16; s++) {
        if (s % 4 === 0) kick(g, t0 + s * sd, 0.85);
        if (play && (s === 4 || s === 12)) clap(g, t0 + s * sd, hi ? 0.36 : 0.26);
        if (s % 4 === 2) hat(g, t0 + s * sd, danger ? 0.11 : 0.08, true);
        else if (hi && s % 2) hat(g, t0 + s * sd, 0.05, false);
      }
      if (idx === 13 || idx === 29) for (let s = 8; s < 16; s++) clap(g, t0 + s * sd, 0.08 + (s - 8) * 0.04);
    }
    const lv = menu ? 0.1 : 0.115;
    if (play) HM[ci].forEach(([st, n, l]) => {
      lead(g, t0 + st * sd, N(n), l * sd * 0.95, lv * (sec === 1 && idx < 6 ? 0.8 : 1), 'saw');
      if (hi) lead(g, t0 + st * sd, N(n + 12), l * sd * 0.9, lv * 0.35, 'saw');
    });
    if (sec === 3 && idx % 16 === 15) { lead(g, t0, N(86), 10 * sd, lv * 0.7, 'saw'); }
    if (danger && !menu && play) for (let s = 1; s < 16; s += 2) pluck(g, t0 + s * sd, N(ch[1][2] + 36), sd * 1.2, 0.035, 5200);
  }


  /* ---- 5. parça: "Kozmos Teması" — referans kaydın analizinden (99 BPM, re majör/mi dorian, 16'lık pluck ezgi, 4/4 kick, oktav zıplayan bas) ---- */
  const RR = {D:38,G:43,B:47,E:40,A:45};
  const RTRI = {D:[62,66,69],G:[67,71,74],B:[59,62,66],E:[64,67,71],A:[57,61,64]};
  const RB = [
    { r: ['D','G','D','B'], m: [62,64,62,67, 67,67,67,69, 71,71,69,66, 66,66,66,69] },
    { r: ['B','E','E','D'], m: [71,71,69,67, 67,67,67,67, 71,69,69,69, 66,66,62,66] },
    { r: ['D','G','G','A'], m: [69,71,71,69, 67,67,67,67, 69,71,67,69, 66,66,66,66] },
    { r: ['A','E','E','D'], m: [69,71,71,69, 67,67,67,67, 71,69,64,69, 66,66,66,66] }
  ];
  const RI = [[66,66,67,62,64,64,64,64,64,64,64,64,64,64,64,64],[64,64,66,66,62,62,62,62,62,62,62,62,62,62,62,62]];
  function scheduleBar5(g, bar, t0, sd, mode, danger, pack) {
    const idx = bar % 16, menu = mode === 'menu', shift = pack === 'ufuk' ? -5 : 0, N = n => n + shift;
    const barLen = sd * 16, beat = sd * 4, intro = idx < 2, brk = idx >= 14, loop = !intro && !brk, rep = loop ? Math.floor((idx - 2) / 4) : 0;
    const B = loop ? RB[(idx - 2) % 4] : null;
    // ped ve fon
    const roots = B ? B.r : ['D','D','D','D'];
    [0, 2].forEach(h => pad(g, t0 + h * beat, RTRI[roots[h]].map(N), beat * 2, menu ? 0.06 : 0.05));
    drone(g, t0, N(38), barLen, intro || brk ? 0.12 : 0.05);
    if (idx === 0) impact(g, t0, 0.9);
    if (idx === 2 || idx === 6 || idx === 10) impact(g, t0, 0.95);
    if (idx === 1 || idx === 15) riser(g, t0, barLen * 0.95, 0.15);
    if (intro) {
      // giriş: sekizlik tıkırtılar, her iki vuruşta bir vurgu
      for (let s = 0; s < 16; s += 2) { pluck(g, t0 + s * sd, N(RI[idx][s]), sd * 1.6, 0.045 * (s % 8 === 0 ? 1.4 : 1), 3000); hat(g, t0 + s * sd, 0.035, false); }
      for (let s = 0; s < 16; s += 8) { hat(g, t0 + s * sd, 0.09, true); bass(g, t0 + s * sd, N(RR.D), beat * 1.6, 0.2, 300); }
      return;
    }
    if (brk) {
      for (let s = 0; s < 16; s += 4) pluck(g, t0 + s * sd, N(RTRI.D[(s / 4) % 3] + 12), sd * 4, 0.04, 2600);
      return;
    }
    // bas: kök, oktav zıplayan sekizlikler
    if (menu) { for (let h = 0; h < 4; h++) bass(g, t0 + h * beat, N(RR[roots[h]]), beat * 0.95, 0.2, 320); }
    else for (let s = 0; s < 8; s++) bass(g, t0 + s * sd * 2, N(RR[roots[s >> 1]]) + (s & 1 ? 12 : 0), sd * 1.8, s & 1 ? 0.2 : 0.3, 420);
    // 16'lık pluck ezgi
    B.m.forEach((n, s) => {
      const acc = s % 4 === 0 ? 1.25 : s % 2 ? 0.8 : 1;
      if (menu && s % 2) return;
      pluck(g, t0 + s * sd, N(n), sd * 1.9, (menu ? 0.05 : 0.06) * acc, 3300 + (rep * 500) + (danger ? 900 : 0));
      pluck(g, t0 + s * sd, N(n - 12), sd * 1.9, 0.03 * acc, 1800);
    });
    if (!menu && rep >= 1 && idx % 2 === 0) B.m.forEach((n, s) => { if (s % 4 === 0) lead(g, t0 + s * sd, N(n + 12), sd * 3.6, 0.07, 'saw'); });
    // davul: dört vuruş kick, şapka 16'lık
    if (!menu) for (let s = 0; s < 16; s++) {
      if (s % 4 === 0) kick(g, t0 + s * sd, 0.85);
      hat(g, t0 + s * sd, s % 4 === 2 ? (danger ? 0.1 : 0.07) : 0.035, s % 4 === 2);
      if (rep >= 2 && (s === 4 || s === 12)) clap(g, t0 + s * sd, 0.26);
    }
  }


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

  /* ---- "Sakin Uzay" (müzik-a): davulsuz, yavaş, ambiyans. La minör renkli akorlar (Am9 → Fmaj7 → Cmaj7 → Gsus), uzun yumuşak pad,
     derin drone, seyrek çan notaları, havadar gecikmeli arpej. Menüde daha da sade; tehlikede biraz hızlanır + kalp atışı gibi alçak vuruş. ---- */
  function soft(g, t, notes, len, v) { // yumuşak pad: sinüs + hafif detune üçgen, yavaş giriş/çıkış
    const ctx = KM.ctx;
    notes.forEach((n, i) => [[0, 'sine'], [i % 2 ? 6 : -6, 'triangle']].forEach(([det, ty]) => {
      const o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), a = ctx.createGain();
      o.type = ty; o.frequency.value = midiHz(n); o.detune.value = det; fl.type = 'lowpass'; fl.frequency.setValueAtTime(600, t); fl.frequency.linearRampToValueAtTime(1500, t + len * 0.5); fl.frequency.linearRampToValueAtTime(700, t + len);
      a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(v * (ty === 'sine' ? 1 : 0.5), t + len * 0.4); a.gain.linearRampToValueAtTime(0.0001, t + len + 0.6);
      o.connect(fl); fl.connect(a); a.connect(g.duck); a.connect(g.verbIn); o.start(t); o.stop(t + len + 0.65);
    }));
  }
  const SK = [[45, [57, 60, 64, 67, 71]], [41, [53, 57, 60, 64, 67]], [48, [55, 59, 62, 64, 67]], [43, [50, 55, 57, 62, 67]]]; // [kök, akor notaları]
  function scheduleBar7(g, bar, t0, sd, mode, danger, pack) {
    const idx = bar % 16, ak = Math.floor(idx / 2) % 4, [kok, notlar] = SK[ak], menu = mode === 'menu', barLen = sd * 16, beat = sd * 4, shift = pack === 'ufuk' ? -5 : 0, N = n => n + shift, ilk = idx % 2 === 0;
    if (ilk) { soft(g, t0, notlar.map(N), barLen * 2, menu ? 0.034 : 0.03); drone(g, t0, N(kok - 12), barLen * 2, menu ? 0.05 : 0.04); }
    if (idx % 8 === 7) riser(g, t0 + barLen * 0.2, barLen * 0.8, menu ? 0.05 : 0.07); // 8 ölçüde bir nefes alan yükseliş
    // seyrek çanlar: ölçü başına 1-3 nota, pentatonik üst oktav
    const P = [[0, 4], [6, 2], [10, 3], [13, 1]], say = menu ? 1 : (idx % 4 === 3 ? 3 : 2);
    for (let k = 0; k < say; k++) { const [s0, ni] = P[(idx + k * 2) % P.length]; lead(g, t0 + s0 * sd, N(notlar[ni % notlar.length] + 12), sd * 6, menu ? 0.03 : 0.036, 'bell'); }
    // havadar arpej (gecikmeye gönderilen yumuşak pluck): menüde yalnız ilk yarı
    if (!menu || ilk) [2, 5, 8, 11, 14].forEach((s, i) => { if (danger ? false : (idx + i) % 3 === 0) return; pluck(g, t0 + s * sd, N(notlar[(i + idx) % notlar.length] + 12), sd * 2.4, menu ? 0.016 : 0.02, 1600); });
    // tehlike: kalp atışı gibi alçak vuruş + hızlanan arpej
    if (danger && !menu) { for (let b = 0; b < 4; b++) bass(g, t0 + b * beat, N(kok - 12), beat * 0.7, 0.11, 220); [1, 3, 6, 9, 12, 15].forEach((s, i) => pluck(g, t0 + s * sd, N(notlar[i % notlar.length] + 12), sd * 1.5, 0.022, 2200)); }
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

  KM.yaBar = scheduleBar8;
  KM.sakinBar = scheduleBar7;
  KM.track = 'yildiz';
  KM.setTrack = t => { KM.track = (t === 'yildiz' || t === 'sakin' || t === 'pulsar' || t === 'derin' || t === 'olay' || t === 'hiper' || t === 'ref') ? t : 'cosmos'; KM.bar = 0; try { localStorage.setItem('cosmos_track', KM.track); } catch (e) { hataKaydi(e); } };
  try { const sv = localStorage.getItem('cosmos_track'); if (sv === 'yildiz' || sv === 'sakin' || sv === 'pulsar' || sv === 'derin' || sv === 'olay' || sv === 'hiper' || sv === 'ref') KM.track = sv; } catch (e) { hataKaydi(e); }

  /* ---- Zamanlayıcı ---- */
  function bpmNow() { const p = KM.track === 'pulsar', o = KM.track === 'olay', h = KM.track === 'hiper'; if (KM.track === 'yildiz') return (KM.mode === 'menu' ? 66 : 88) * (KM.danger && KM.mode !== 'menu' ? 1.1 : 1); if (KM.track === 'sakin') return (KM.mode === 'menu' ? 58 : 64) * (KM.danger && KM.mode !== 'menu' ? 1.18 : 1); if (KM.track === 'ref') return 99.3; if (KM.track === 'cosmos') return 112.35; return (KM.mode === 'menu' ? (p ? 108 : o ? 90 : h ? 100 : 88) : (p ? 124 : o ? 100 : h ? 128 : 97)) * (KM.pack === 'ufuk' ? 0.92 : 1) * (KM.danger && KM.mode !== 'menu' ? 1.1 : 1); }
  function pump() {
    const ctx = KM.ctx; if (!ctx || !KM.started) return;
    while (KM.nextBarTime < ctx.currentTime + 0.45) {
      const sd = 60 / bpmNow() / stepsPerBeat;
      KM.stepDur = sd;
      try { (KM.track === 'yildiz' ? scheduleBar8 : KM.track === 'sakin' ? scheduleBar7 : KM.track === 'pulsar' ? scheduleBar2 : KM.track === 'olay' ? scheduleBar3 : KM.track === 'hiper' ? scheduleBar4 : KM.track === 'ref' ? scheduleBar5 : KM.track === 'cosmos' ? scheduleBar6 : scheduleBar)(KM.bus, KM.bar, KM.nextBarTime, sd, KM.mode, KM.danger, KM.pack); } catch (e) { /* tek ölçü hatası müziği durdurmasın */ }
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
  KM.setPack = p => { KM.pack = p || ''; };
  KM.hidden = h => { KM.hiddenOff = !!h; applyLevels(true); };
  // Kombo vuruşu: la minör pentatonik yükselen arpej, kombo büyüdükçe daha uzun
  KM.stinger = function (k) {
    if (!KM.ctx || !KM.started || KM.mode === 'menu' || KM.muted) return;
    const g = KM.bus, t = KM.ctx.currentTime + 0.02, sd = KM.stepDur, sc = KM.track === 'cosmos' ? [70, 73, 75, 77, 80, 82, 85] : KM.track === 'ref' ? [74, 76, 78, 81, 83, 86, 88] : KM.track === 'hiper' ? [74, 77, 79, 81, 84, 86, 89] : KM.track === 'pulsar' ? [81, 84, 86, 88, 91, 93, 96] : [76, 79, 83, 86, 88, 91, 95], n = Math.min(7, 2 + k);
    for (let i = 0; i < n; i++) pluck(g, t + i * sd * 0.75, sc[i] + (KM.pack === 'ufuk' ? -5 : 0), sd * 3, 0.1, 6000);
    KM.comboEnergy = 2;
  };
  window.KM = KM;
  KM._internals = { buildGraph, scheduleBar, scheduleBar2, scheduleBar3, scheduleBar4, scheduleBar5, scheduleBar6, PROG, HOOK_A, HOOK_B, BRIDGE };
})();
