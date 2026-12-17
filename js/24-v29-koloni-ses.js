/* ColoniX — v29: koloni ses ortamı
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* ===== v29: KOLONİ SES ORTAMI — derin uzay dokusu, yapılara göre büyüyen katmanlar ===== */
(function () {
  const rnd = (a, b) => a + Math.random() * (b - a);
  const S = { on: false, g: null, timers: [], srcs: [], st: { su: 0, bitki: 0, metal: 0, kristal: 0, hasar: 0, gece: 0 }, kapat: 0 };
  const F = { Bb2: 116.54, Db3: 138.59, Gb3: 185, Bb3: 233.08, Db4: 277.18, F4: 349.23, Ab4: 415.3, Bb4: 466.16, Db5: 554.37, F5: 698.46, Ab5: 830.6, Bb5: 932.33 };
  const ctx = () => { if (!window.KM) return null; if (!KM.ctx) { try { KM.init(); } catch (e) { hataKaydi(e); } } return KM.ctx; };
  const aktif = () => !KM.muted && !KM.hiddenOff;
  function imp(c, sec, decay) {
    const n = Math.floor(c.sampleRate * sec), b = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); }
    return b;
  }
  const kaynak = o => { S.srcs.push(o); return o; };
  function osc(c, tip, f, hedef, det) { const o = c.createOscillator(); o.type = tip; o.frequency.value = f; if (det) o.detune.value = det; o.connect(hedef); o.start(); return kaynak(o); }
  function lfo(c, f, derin, param) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.value = derin; o.connect(g); g.connect(param); o.start(); kaynak(o); return o; }
  function gurultu(c, hedef) { const s = c.createBufferSource(); s.buffer = KM.bus.noise; s.loop = true; s.loopStart = Math.random(); s.connect(hedef); s.start(); return kaynak(s); }

  function kur() {
    const c = ctx(); if (!c || !KM.bus || S.g) return !!S.g;
    const out = c.createGain(); out.gain.value = 0; const comp = c.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 3; out.connect(comp); comp.connect(c.destination);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 9000; lp.Q.value = .3; lp.connect(out);
    const rv = c.createConvolver(); rv.buffer = imp(c, 4.6, 2.2); const rvIn = c.createGain(); rvIn.connect(rv); const rvOut = c.createGain(); rvOut.gain.value = .85; rv.connect(rvOut); rvOut.connect(lp);
    const kat = (taban, rev) => { const g = c.createGain(); g.gain.value = taban; g.connect(lp); if (rev) { const r = c.createGain(); r.gain.value = rev; g.connect(r); r.connect(rvIn); } return g; };
    const G = { out, lp, rvIn, c };
    /* 1) nefes alan derin dron (Si bemol) */
    G.dron = kat(.0001, .5); const df = c.createBiquadFilter(); df.type = 'lowpass'; df.frequency.value = 460; df.Q.value = .6; df.connect(G.dron); G.dronF = df;
    [[58.27, 'sine', 0, 1], [58.5, 'sine', 0, .8], [87.31, 'sine', 0, .5], [116.54, 'triangle', -4, .55], [116.54, 'sine', 5, .5], [174.61, 'triangle', 3, .22], [233.08, 'sine', 0, .1]].forEach(([f, tip, det, v]) => { const g = c.createGain(); g.gain.value = v; g.connect(df); osc(c, tip, f, g, det); });
    lfo(c, .05, 160, df.frequency); lfo(c, .065, .035, G.dron.gain);
    /* 2) kozmik rüzgâr */
    G.ruzgar = kat(.0001, .35); const rb = c.createBiquadFilter(); rb.type = 'bandpass'; rb.frequency.value = 340; rb.Q.value = .8; rb.connect(G.ruzgar); gurultu(c, rb); lfo(c, .045, 200, rb.frequency); lfo(c, .09, .02, G.ruzgar.gain);
    G.hava = kat(.0001, .8); const hb = c.createBiquadFilter(); hb.type = 'bandpass'; hb.frequency.value = 2600; hb.Q.value = .6; hb.connect(G.hava); gurultu(c, hb); lfo(c, .03, 700, hb.frequency);
    /* 3) su akışı (gölet, su kulesi) */
    G.su = kat(.0001, .5); const sb = c.createBiquadFilter(); sb.type = 'bandpass'; sb.frequency.value = 1100; sb.Q.value = 3.2; const sg = c.createGain(); sg.gain.value = .7; sb.connect(sg); sg.connect(G.su); gurultu(c, sb); lfo(c, 3.7, .22, sg.gain); lfo(c, .31, 260, sb.frequency);
    /* 4) yaprak hışırtısı (bahçe, sera) */
    G.yaprak = kat(.0001, .3); const yb = c.createBiquadFilter(); yb.type = 'bandpass'; yb.frequency.value = 4300; yb.Q.value = 1.1; yb.connect(G.yaprak); gurultu(c, yb); lfo(c, .17, 1100, yb.frequency);
    /* 5) sıcak yaşam armoniği (ev) */
    G.ev = kat(.0001, .6); const ef = c.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 720; ef.connect(G.ev); [[F.Bb3, 0], [F.Db4, 3], [F.F4, -3]].forEach(([f, d], i) => { const g = c.createGain(); g.gain.value = .5 - i * .1; g.connect(ef); osc(c, 'sine', f, g, d); }); lfo(c, .08, .018, G.ev.gain);
    /* 6) hasar gerginliği (hafif uyumsuz) */
    G.gerg = kat(.0001, .7); const gf = c.createBiquadFilter(); gf.type = 'lowpass'; gf.frequency.value = 600; gf.connect(G.gerg); [[F.Bb3, 0], [246.94, 0], [F.Gb3, 6]].forEach(([f, d]) => { const g = c.createGain(); g.gain.value = .4; g.connect(gf); osc(c, 'sine', f, g, d); }); lfo(c, .2, .01, G.gerg.gain);
    S.g = G; return true;
  }
  function yok() { S.timers.forEach(clearTimeout); S.timers = []; S.srcs.forEach(o => { try { o.stop(); } catch (e) { hataKaydi(e); } }); S.srcs = []; if (S.g) { try { S.g.out.disconnect(); } catch (e) { hataKaydi(e); } } S.g = null; }
  const zaman = (f, ms) => { const id = setTimeout(() => { S.timers = S.timers.filter(x => x !== id); if (S.on) f(); }, ms); S.timers.push(id); };

  /* tek vuruşluk çan: sine + hafif tizler, uzun yankı */
  function can(f, gecik, sure, v, yank) {
    const G = S.g; if (!G) return; const c = G.c, t = c.currentTime + (gecik || 0) + .02, a = c.createGain();
    a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(v, t + .03); a.gain.exponentialRampToValueAtTime(.0001, t + sure);
    [[1, 1], [2.0, .26], [2.76, .1], [5.4, .04]].forEach(([m, k]) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f * m; g.gain.value = k; o.connect(g); g.connect(a); o.start(t); o.stop(t + sure + .1); });
    a.connect(G.lp); const r = c.createGain(); r.gain.value = yank == null ? 1.2 : yank; a.connect(r); r.connect(G.rvIn);
  }
  function damla() {
    const G = S.g; if (!G) return; const c = G.c, t = c.currentTime + .02, o = c.createOscillator(), a = c.createGain(), f = rnd(1300, 2300);
    o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.6, t + .09); a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(.045 * Math.min(1, S.st.su / 2 + .3), t + .008); a.gain.exponentialRampToValueAtTime(.0001, t + .16);
    o.connect(a); a.connect(G.lp); const r = c.createGain(); r.gain.value = .9; a.connect(r); r.connect(G.rvIn); o.start(t); o.stop(t + .2);
  }
  function sisi() { // ender, ince, kristal tınısı
    const n = [F.F5, F.Bb5, F.Ab5, F.Db5][Math.floor(Math.random() * 4)]; can(n, 0, 2.6, .022 + .012 * Math.min(1, S.st.kristal / 2), 1.6); if (Math.random() < .5) can(n * 1.5, .22, 2.2, .012, 1.6);
  }
  function yanki() { // uzaktan gelen çok hafif yankı
    const n = [F.Bb4, F.Db5, F.F5, F.Ab4, F.F4][Math.floor(Math.random() * 5)]; can(n, 0, 4.6, .03 + .02 * S.st.gece, 2.2);
  }
  function rezonans() { // yavaş şişen akor
    const G = S.g; if (!G) return; const c = G.c, t = c.currentTime + .05, a = c.createGain(), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
    a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(.045, t + 3.2); a.gain.linearRampToValueAtTime(.0001, t + 8.5);
    [F.Bb2, F.F4 / 2, F.Db4].forEach((fr, i) => { const o = c.createOscillator(); o.type = i ? 'triangle' : 'sine'; o.frequency.value = fr; o.detune.value = (i - 1) * 4; o.connect(f); o.start(t); o.stop(t + 9); });
    f.connect(a); a.connect(G.lp); const r = c.createGain(); r.gain.value = 1.4; a.connect(r); r.connect(G.rvIn);
  }
  function dongu1() { /* yankı döngüsü */ zaman(() => { yanki(); dongu1(); }, rnd(9000, 21000) / (1 + .8 * S.st.gece)); }
  function suDongu() { zaman(() => { if (S.st.su > 0) damla(); suDongu(); }, rnd(1800, 5200)); }
  function sisDongu() { zaman(() => { if (S.st.kristal > 0) sisi(); sisDongu(); }, rnd(6000, 13000)); }
  function rezDongu() { zaman(() => { rezonans(); rezDongu(); }, rnd(26000, 46000)); }

  function uygula(hizli) {
    const G = S.g; if (!G) return; const t = G.c.currentTime, k = hizli ? .15 : 2.6, st = S.st, gece = st.gece;
    const set = (p, v, tau) => { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, tau || k); };
    set(G.dron.gain, .075 + .03 * gece); set(G.ruzgar.gain, .055 * (1 - .45 * gece) + .015 * Math.min(1, st.bitki / 3)); set(G.hava.gain, .012 + .01 * Math.min(1, st.bitki / 4));
    set(G.su.gain, .05 * Math.min(1, st.su / 3)); set(G.yaprak.gain, .02 * Math.min(1, st.bitki / 3)); set(G.ev.gain, .03 * Math.min(1, st.metal / 3)); set(G.gerg.gain, st.hasar > 0 ? .018 + .008 * Math.min(3, st.hasar) : .0001);
  }
  function seviye() { const G = S.g; if (!G) return; const t = G.c.currentTime, v = S.on && aktif() ? 1.0 * (KM.vol == null ? 1 : KM.vol) : 0; G.out.gain.cancelScheduledValues(t); G.out.gain.setTargetAtTime(v, t, S.on ? .9 : .35); }
  KM._amb = seviye;

  window.KolSes = {
    gir() {
      if (S.on) return; const c = ctx(); if (!c) return; if (c.state === 'suspended') c.resume().catch(() => {});
      S.on = true; clearTimeout(S.kapat); if (!kur()) { S.on = false; return; }
      KM.kolonda = true; try { KM.refresh(); } catch (e) { hataKaydi(e); }                 // müzik 1-2 sn içinde sönümlenir
      setTimeout(() => { if (S.on) { uygula(true); seviye(); } }, 700);     // hemen ardından uzay dokusu
      dongu1(); suDongu(); sisDongu(); rezDongu(); zaman(() => rezonans(), 2500);
    },
    cik() {
      if (!S.on) return; S.on = false; S.timers.forEach(clearTimeout); S.timers = []; seviye(); KM.kolonda = false; try { KM.refresh(); } catch (e) { hataKaydi(e); }
      clearTimeout(S.kapat); S.kapat = setTimeout(() => { if (!S.on) yok(); }, 2600);
    },
    durum(d) { Object.assign(S.st, d); if (S.on) uygula(false); },
    acik: () => S.on,
    olay(tur, t) {
      if (!S.on || !S.g || !aktif()) return;
      if (tur === 'yap') { const n = { gol: [F.Db5, F.Ab4], kule: [F.Db5, F.Ab4], bahce: [F.F5, F.Bb4], sera: [F.F5, F.Bb4], ev: [F.Bb3, F.F4, F.Bb4], panel: [F.Db5, F.F5, F.Bb5] }[t] || [F.Bb4, F.F5]; n.forEach((f, i) => can(f, i * .22, 3.4, .06, 1.4)); }
      else if (tur === 'yuk') { [F.Bb4, F.Db5, F.F5].forEach((f, i) => can(f, i * .16, 3, .05, 1.3)); }
      else if (tur === 'onar') { can(F.F5, 0, 2.4, .05); can(F.Bb5, .18, 2.6, .04); }
      else if (tur === 'hasar') { can(F.Bb3, 0, 3, .08, 1.5); can(246.94 * 2, .05, 2.4, .04, 1.5); }
      else if (tur === 'an') { can(F.F5, 0, 3.2, .045, 1.8); }
      else if (tur === 'sef') { can(F.Db5, 0, 2.8, .05); can(F.Ab4, .3, 3, .04); }
      else if (tur === 'tabela') { [F.Bb3, F.F4, F.Bb4, F.Db5, F.F5].forEach((f, i) => can(f, i * .18, 4.2, .06, 1.5)); }
      else if (tur === 'gok') { [F.Ab5, F.F5, F.Db5].forEach((f, i) => can(f, i * .24, 3.6, .035, 2)); }
      else if (tur === 'vael') { rezonans(); }
      else if (tur === 'mekik') { rezonans(); const G = S.g, c = G.c, tt = c.currentTime + .05, s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(); s.buffer = KM.bus.noise; s.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(160, tt); f.frequency.linearRampToValueAtTime(900, tt + 3); f.frequency.linearRampToValueAtTime(120, tt + 6); a.gain.setValueAtTime(.0001, tt); a.gain.linearRampToValueAtTime(.09, tt + 3); a.gain.linearRampToValueAtTime(.0001, tt + 6.3); s.connect(f); f.connect(a); a.connect(G.lp); s.start(tt); s.stop(tt + 6.5); }
    }
  };
})();
