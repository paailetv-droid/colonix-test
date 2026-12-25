/* ColoniX — SicakOrgMuzikMotoru (WebAudio ana motor)
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */

    /* Web Audio API Kilise Orgu, Arpej ve Alt-Bas Motoru */
    class SicakOrgMuzikMotoru {
      constructor(ayarlar) {
        this.ayarlar = {
          muzik: ayarlar.muzik,
          efekt: ayarlar.efekt,
          titresim: ayarlar.titresim,
          rahat: ayarlar.rahat
        };
        this.ctx = null;
        this.anaKazanc = null;
        this.yankiGecikme = null;
        this.donguNo = null;
        this.notaAdimi = 0;
      }

      /* iOS: sessiz mod anahtarı (🔕) WebAudio'yu susturur. "playback" oturumu + sessiz <audio> döngüsü sesi medya kanalına alır; kullanıcı dokunuşunda çağrılır. */
      iosSesAc() {
        try {
          if (navigator.audioSession) navigator.audioSession.type = 'playback';
          if (!this.sessizEl) {
            const n = 800, v = new DataView(new ArrayBuffer(44 + n * 2)), y = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
            y(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); y(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); y(36, 'data'); v.setUint32(40, n * 2, true);
            const el = document.createElement('audio'); el.src = URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' })); el.loop = true; el.volume = 0.01; el.setAttribute('playsinline', ''); el.setAttribute('aria-hidden', 'true'); this.sessizEl = el;
          }
          if (this.sessizEl.paused) { const pr = this.sessizEl.play(); if (pr && pr.catch) pr.catch(() => {}); }
        } catch (e) { hataKaydi(e); }
      }

      kilidiAcVeCal() {
        try {
          this.iosSesAc();
          if (!this.ctx) {
            const AudioContextSinifi = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextSinifi) return;
            this.ctx = new AudioContextSinifi();

            this.anaKazanc = this.ctx.createGain();
            this.anaKazanc.gain.setValueAtTime(0.75, this.ctx.currentTime);

            this.yankiGecikme = this.ctx.createDelay(1.0);
            this.yankiGecikme.delayTime.setValueAtTime(0.36, this.ctx.currentTime);

            const geriBesleme = this.ctx.createGain();
            geriBesleme.gain.setValueAtTime(0.4, this.ctx.currentTime);

            const yumusakFiltre = this.ctx.createBiquadFilter();
            yumusakFiltre.type = 'lowpass';
            yumusakFiltre.frequency.setValueAtTime(1750, this.ctx.currentTime);

            this.yankiGecikme.connect(yumusakFiltre);
            yumusakFiltre.connect(geriBesleme);
            geriBesleme.connect(this.yankiGecikme);

            this.anaKazanc.connect(this.ctx.destination);
            this.yankiGecikme.connect(this.anaKazanc);
          }

          if (this.ctx.state !== 'running') {
            this.ctx.resume().catch(() => {});
          }

          if (this.ayarlar.muzik && !this.donguNo) {
            this.donguyuBaslat();
          }

          if (this.ayarlar.muzik && this.ctx.state === 'running') {
            this.orgNotalariCikar(220.0, 0.36, 0.14, true);
            this.orgNotalariCikar(329.63, 0.44, 0.11, true);
          }
        } catch (e) { hataKaydi(e); }
      }

      ayarDegistir(anahtar, yeniDeger) {
        try {
          this.ayarlar[anahtar] = yeniDeger;
          ayarlariYaz(this.ayarlar);
          if (anahtar === 'muzik') {
            if (yeniDeger) {
              this.kilidiAcVeCal();
              this.donguyuBaslat();
              this.orgNotalariCikar(261.63, 0.42, 0.16, true);
            } else {
              this.donguyuDurdur();
            }
          }
        } catch (e) { hataKaydi(e); }
      }

      donguyuBaslat() {
        if (!this.ayarlar.muzik || this.donguNo) return;
        const sicakArpej = [220.0, 261.63, 329.63, 440.0, 523.25, 440.0, 329.63, 261.63];
        const gerilimArpej = [196.0, 233.08, 293.66, 392.0, 466.16, 392.0, 293.66, 233.08];

        this.donguNo = setInterval(() => {
          if (!this.ayarlar.muzik || !this.ctx || oyunDurumu.duraklatildi) return;
          if (oyunDurumu.aktifEkran === 'blackhole') return;

          try {
            if (this.ctx.state !== 'running') {
              this.ctx.resume().catch(() => {});
            }
            const tehlikede = oyunDurumu.kirmiziAlarm ||
              (oyunDurumu.aktifEkran === 'game' && (oyunDurumu.sera > 45 || oyunDurumu.kalanSure <= 20));
            const dizi = tehlikede ? gerilimArpej : sicakArpej;
            const frekans = dizi[this.notaAdimi % dizi.length];

            this.orgNotalariCikar(frekans, 0.48, 0.21, true);

            if (this.notaAdimi % 8 === 0) {
              this.basTonCal(frekans / 4, 1.9, 0.34);
              this.orgNotalariCikar(frekans * 0.5, 1.8, 0.14, false);
              this.orgNotalariCikar(frekans * 0.75, 1.8, 0.12, false);
            }

            if (oyunDurumu.aktifEkran === 'game' && oyunDurumu.meteorUyari && this.notaAdimi % 2 === 0) {
              this.basTonCal(55.0, 0.22, 0.25);
            }

            this.notaAdimi++;
          } catch (e) { hataKaydi(e); }
        }, 255);
      }

      donguyuDurdur() {
        if (this.donguNo) {
          clearInterval(this.donguNo);
          this.donguNo = null;
        }
      }

      orgNotalariCikar(frekans, sure = 0.4, siddet = 0.16, yankili = true) {
        if (!this.ctx || !this.anaKazanc) return;
        try {
          const simdi = this.ctx.currentTime;
          const osc1 = this.ctx.createOscillator();
          const osc2 = this.ctx.createOscillator();
          const kazanc = this.ctx.createGain();
          const filtre = this.ctx.createBiquadFilter();

          osc1.type = 'triangle';
          osc2.type = 'sine';
          osc1.frequency.setValueAtTime(frekans, simdi);
          osc2.frequency.setValueAtTime(frekans * 2, simdi);

          filtre.type = 'lowpass';
          filtre.frequency.setValueAtTime(1450, simdi);

          kazanc.gain.setValueAtTime(0.0001, simdi);
          kazanc.gain.exponentialRampToValueAtTime(siddet, simdi + 0.03);
          kazanc.gain.exponentialRampToValueAtTime(0.0001, simdi + sure);

          osc1.connect(filtre);
          osc2.connect(filtre);
          filtre.connect(kazanc);
          kazanc.connect(this.anaKazanc);
          if (yankili && this.yankiGecikme) kazanc.connect(this.yankiGecikme);

          osc1.start(simdi);
          osc2.start(simdi);
          osc1.stop(simdi + sure + 0.03);
          osc2.stop(simdi + sure + 0.03);
        } catch (e) { hataKaydi(e); }
      }

      basTonCal(frekans, sure = 1.6, siddet = 0.28) {
        if (!this.ctx || !this.anaKazanc) return;
        try {
          const simdi = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const kazanc = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(frekans, simdi);
          kazanc.gain.setValueAtTime(0.0001, simdi);
          kazanc.gain.exponentialRampToValueAtTime(siddet, simdi + 0.06);
          kazanc.gain.exponentialRampToValueAtTime(0.0001, simdi + sure);
          osc.connect(kazanc);
          kazanc.connect(this.anaKazanc);
          osc.start(simdi);
          osc.stop(simdi + sure + 0.03);
        } catch (e) { hataKaydi(e); }
      }

      efektCal(tur) {
        if (!this.ayarlar.efekt) return;
        this.kilidiAcVeCal();
        if (tur === 'kaydir') this.orgNotalariCikar(293.66, 0.06, 0.09, false);
        else if (tur === 'dondur') this.orgNotalariCikar(440.0, 0.08, 0.12, false);
        else if (tur === 'yerles') this.basTonCal(110.0, 0.14, 0.15);
        else if (tur === 'firlat') {
          this.orgNotalariCikar(523.25, 0.15, 0.18, true);
          setTimeout(() => this.orgNotalariCikar(783.99, 0.2, 0.15, true), 65);
        } else if (tur === 'saf') {
          this.orgNotalariCikar(523.25, 0.24, 0.22, true);
          setTimeout(() => this.orgNotalariCikar(659.25, 0.26, 0.2, true), 80);
          setTimeout(() => this.orgNotalariCikar(783.99, 0.34, 0.18, true), 160);
        } else if (tur === 'uyari') {
          this.orgNotalariCikar(329.63, 0.14, 0.12, false);
        } else if (tur === 'alarm') {
          this.basTonCal(65.41, 0.45, 0.34);
          this.orgNotalariCikar(233.08, 0.28, 0.18, false);
        } else if (tur === 'kalkan') {
          this.orgNotalariCikar(587.33, 0.26, 0.2, true);
        } else if (tur === 'meteor') {
          this.basTonCal(73.42, 0.65, 0.32);
          this.orgNotalariCikar(587.33, 0.24, 0.18, true);
        } else if (tur === 'kir') { // blok kırılması: kısa çıtırtı + tok vuruş
          this.basTonCal(130.0, 0.12, 0.26);
          try { const c = this.ctx, n = Math.floor(c.sampleRate * .16), buf = c.createBuffer(1, n, c.sampleRate), v = buf.getChannelData(0); for (let i = 0; i < n; i++) v[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.4) * (Math.random() < .35 ? 1 : .35); const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .8; g.gain.value = .32; s.buffer = buf; s.connect(f); f.connect(g); g.connect(this.anaKazanc); s.start(); } catch (e) { hataKaydi(e); }
        } else if (tur === 'patlama') { // meteor çarpması: gürültü patlaması + derin vuruş
          this.basTonCal(48.0, 0.9, 0.5); this.basTonCal(90.0, 0.35, 0.3);
          try { const c = this.ctx, n = Math.floor(c.sampleRate * 0.5), buf = c.createBuffer(1, n, c.sampleRate), v = buf.getChannelData(0); for (let i = 0; i < n; i++) v[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.2); const src = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = 0.55; src.buffer = buf; src.connect(f); f.connect(g); g.connect(this.anaKazanc); src.start(); } catch (e) { hataKaydi(e); }
        } else if (tur === 'kalp') {
          this.basTonCal(58.0, 0.16, 0.5);
          setTimeout(() => this.basTonCal(52.0, 0.2, 0.42), 170);
        } else if (tur === 'karadelik') {
          this.basTonCal(55.0, 2.2, 0.36);
          this.basTonCal(41.2, 2.5, 0.4);
        } else if (tur === 'yasam') {
          this.orgNotalariCikar(261.63, 2.4, 0.22, true);
          this.orgNotalariCikar(329.63, 2.4, 0.18, true);
          this.orgNotalariCikar(392.0, 2.6, 0.2, true);
          setTimeout(() => this.orgNotalariCikar(523.25, 2.8, 0.22, true), 420);
        }
      }

      titret(kalip) {
        if (!this.ayarlar.titresim) return;
        try {
          const H = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Haptics; // yerel uygulama (iOS/Android)
          if (H && H.vibrate) { let t = 0; [].concat(kalip).forEach((ms, k) => { if (k % 2 === 0) { if (t) setTimeout(() => H.vibrate({ duration: ms }), t); else H.vibrate({ duration: ms }); } t += ms; }); return; }
          if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') { navigator.vibrate(kalip); return; }
          this.iosDokun(kalip); // iPhone/iPad Safari: navigator.vibrate yok → gizli "switch" kutusuyla dokunsal vuruş (iOS 17.4+)
        } catch (e) { hataKaydi(e); }
      }
      titresimVarMi() { return !!((window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Haptics) || (typeof navigator !== 'undefined' && navigator.vibrate) || /iPhone|iPad|iPod/.test(navigator.userAgent)); }
      iosDokun(kalip) {
        if (!/iPhone|iPad|iPod/.test(navigator.userAgent)) return;
        if (!this._hl) {
          const l = document.createElement('label'); l.setAttribute('aria-hidden', 'true'); l.style.cssText = 'position:fixed;left:-60px;top:0;width:40px;height:40px;opacity:0;pointer-events:none;overflow:hidden';
          const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); l.appendChild(i); document.body.appendChild(l); this._hl = l;
        }
        const vur = () => { try { this._hl.click(); } catch (e) { } };
        if (Array.isArray(kalip)) { let t = 0; kalip.forEach((ms, k) => { if (k % 2 === 0) setTimeout(vur, t); t += ms; }); } else vur();
      }
    }

    const baslangicAyarlari = ayarlariOku();
    const muzikMotoru = new SicakOrgMuzikMotoru(baslangicAyarlari);
    /* iOS/Safari: ses ancak dokunuşla açılır ve sessiz modda susar → her dokunuşta (ses 'running' olana dek) kilidi aç; uygulamaya dönünce de devam et */
    ['touchend', 'pointerup', 'click'].forEach(ad => document.addEventListener(ad, () => { try { const c = muzikMotoru.ctx; if (!c || c.state !== 'running' || (muzikMotoru.sessizEl && muzikMotoru.sessizEl.paused)) muzikMotoru.kilidiAcVeCal(); } catch (e) { /* ses yok */ } }, { capture: true, passive: true }));
    document.addEventListener('visibilitychange', () => { try { if (!document.hidden && muzikMotoru.ctx) { muzikMotoru.ctx.resume().catch(() => {}); muzikMotoru.iosSesAc(); } } catch (e) { /* ses yok */ } });
