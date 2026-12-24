/* ColoniX — Ana döngü, ayar düğmeleri, dokunma/klavye girdisi
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */

    function anaDongu(zaman) {
      try {
        if (!oyunDurumu.sonKare) oyunDurumu.sonKare = zaman;
        const dt = Math.min(0.12, (zaman - oyunDurumu.sonKare) / 1000);
        oyunDurumu.sonKare = zaman;
        const sn = zaman / 1000;

        nebulaArkaPlaniCiz(sn);

        if (oyunDurumu.aktifEkran === 'orbit') {
          yorungeTanitimiCiz(dt);
        } else if (oyunDurumu.aktifEkran === 'rules') {
          gifKuralSahnesiCiz(sn);
        } else if (oyunDurumu.aktifEkran === 'blackhole') {
          karaDelikSahnesiCiz(dt);
        } else if (oyunDurumu.aktifEkran === 'life') {
          yasamSahnesiCiz(dt);
        } else if (oyunDurumu.aktifEkran === 'game' && !oyunDurumu.duraklatildi) {
          oyunDurumu.kalanSure -= oyunDurumu.zamanSn > 0 ? 0 : dt * (oyunDurumu.bdAim ? 0.12 : 1); // Zaman kapsülü: süre durur (js/28b)
          mlzTik(dt * (oyunDurumu.bdAim ? 0.12 : 1));
          const s = Math.max(0, Math.ceil(oyunDurumu.kalanSure));
          const dk = String(Math.floor(s / 60)).padStart(2, '0');
          const snKalan = String(s % 60).padStart(2, '0');
          const sureEl = document.getElementById('hudSure');
          if (window.__duel) { window.__duel.gecen = (window.__duel.gecen || 0) + dt; oyunDurumu.kalanSure = 99999; const g = Math.floor(window.__duel.gecen); if (sureEl) { sureEl.textContent = `${String(Math.floor(g / 60)).padStart(2, '0')}:${String(g % 60).padStart(2, '0')}`; sureEl.style.color = ''; } } else if (sureEl) sureEl.textContent = `${dk}:${snKalan}`;
          if (s <= 10 && s > 0 && oyunDurumu.kalpSn !== s) { oyunDurumu.kalpSn = s; muzikMotoru.efektCal('kalp'); muzikMotoru.titret([30, 90, 30]); if (sureEl) { sureEl.style.color = '#fb7185'; } } else if (s > 10 && oyunDurumu.kalpSn) { oyunDurumu.kalpSn = 0; if (sureEl) sureEl.style.color = ''; }

          if (oyunDurumu.kalanSure <= 0) {
            karaDelikBaslat('03:00 süre doldu ve kara delik gezegenini yörüngeden çekti!');
          }

          const dusmeMs = window.__dusmeMs ? window.__dusmeMs() : 880;
          oyunDurumu.dusmeBirikimi += dt * 1000 * (oyunDurumu.bdAim ? 0.12 : 1);
          if (oyunDurumu.dusmeBirikimi >= dusmeMs) {
            oyunDurumu.dusmeBirikimi = 0;
            if (!parcaKaydir(0, 1)) parcayiSabitle();
          }

          if (oyunDurumu.meteorUyari) {
            oyunDurumu.meteorUyari.kalan -= dt * (oyunDurumu.bdAim ? 0.12 : 1);
            const kalanEl = document.getElementById('meteorKalanSn');
            if (kalanEl) kalanEl.textContent = Math.max(0, oyunDurumu.meteorUyari.kalan).toFixed(1);
            if (oyunDurumu.meteorUyari.kalan <= 0) {
              meteorCarpisi();
            }
          }
        }

        if (oyunDurumu.aktifEkran === 'game') {
          oyunTahtasiCiz(dt);
        }
      } catch (e) { hataKaydi(e); }

      requestAnimationFrame(anaDongu);
    }

    function ayarlariAc() {
      muzikMotoru.kilidiAcVeCal();
      ayarDugmeleriniGuncelle();
      oyunDurumu.duraklatildi = true;
      const modal = document.getElementById('ekranAyarlar');
      modal.classList.remove('katman-kapali');
      modal.classList.add('katman-acik');
    }

    function ayarlariKapat() {
      const modal = document.getElementById('ekranAyarlar');
      modal.classList.remove('katman-acik');
      modal.classList.add('katman-kapali');
      oyunDurumu.duraklatildi = false;
    }

    function muzikAcKapat() {
      muzikMotoru.kilidiAcVeCal();
      muzikMotoru.ayarDegistir('muzik', !muzikMotoru.ayarlar.muzik);
      ayarDugmeleriniGuncelle();
    }

    function efektAcKapat() {
      muzikMotoru.kilidiAcVeCal();
      muzikMotoru.ayarDegistir('efekt', !muzikMotoru.ayarlar.efekt);
      ayarDugmeleriniGuncelle();
    }

    function titresimAcKapat() {
      muzikMotoru.ayarDegistir('titresim', !muzikMotoru.ayarlar.titresim);
      ayarDugmeleriniGuncelle();
      if (muzikMotoru.ayarlar.titresim) { muzikMotoru.titret(40); toastGoster(muzikMotoru.titresimVarMi() ? 'Titreşim açık' : 'Bu cihaz titreşimi desteklemiyor', muzikMotoru.titresimVarMi() ? 'emerald' : 'amber'); }
      else toastGoster('Titreşim kapalı', 'amber');
    }

    function rahatAkisAcKapat() {
      muzikMotoru.ayarDegistir('rahat', !muzikMotoru.ayarlar.rahat);
      ayarDugmeleriniGuncelle();
    }

    function surekliKaydirmaBagla(butonId, dx) {
      const btn = document.getElementById(butonId);
      if (!btn) return;
      let gecikme = null;
      let aralik = null;

      const temizle = () => {
        clearTimeout(gecikme);
        clearInterval(aralik);
      };

      const baslat = (e) => {
        e.preventDefault();
        muzikMotoru.kilidiAcVeCal();
        parcaKaydir(dx, 0);
        temizle();
        gecikme = setTimeout(() => {
          aralik = setInterval(() => parcaKaydir(dx, 0), 85);
        }, 180);
      };

      btn.addEventListener('pointerdown', baslat);
      btn.addEventListener('pointerup', temizle);
      btn.addEventListener('pointerleave', temizle);
      btn.addEventListener('pointercancel', temizle);
    }

    function kontrolleriBagla() {
      surekliKaydirmaBagla('btnSol', -1);
      surekliKaydirmaBagla('btnSag', 1);

      ['pointerdown', 'touchstart', 'click', 'keydown'].forEach(olay => {
        window.addEventListener(olay, () => {
          muzikMotoru.kilidiAcVeCal();
        }, { passive: true });
      });

      let aktifPointer = null;
      let basX = 0;
      let basY = 0;
      let ilkParcaX = 0;
      let ilkParcaY = 0;
      let suruklendi = false;
      let surukParca = null;   // sürüklemenin başladığı parça; parça değişirse (kilitlendi → yenisi doğdu) sürükleme yeniden bağlanır
      let asagiKilit = false;  // parça değiştikten sonra, parmak kalkana dek aşağı sürükleme kapalı (yeni parça ışınlanmasın)
      let sonTikMs = 0;
      let sonTikX = 0;
      let sonTikY = 0;

      tahtaKanvas.addEventListener('pointerdown', (e) => {
        if (oyunDurumu.aktifEkran !== 'game' || oyunDurumu.duraklatildi || !oyunDurumu.aktifParca) return;
        muzikMotoru.kilidiAcVeCal();
        aktifPointer = e.pointerId;
        try { tahtaKanvas.setPointerCapture(e.pointerId); } catch (err) { hataKaydi(err); }

        basX = e.clientX;
        basY = e.clientY;
        ilkParcaX = oyunDurumu.aktifParca.x;
        ilkParcaY = oyunDurumu.aktifParca.y;
        surukParca = oyunDurumu.aktifParca; asagiKilit = false;
        suruklendi = false;
      });

      tahtaKanvas.addEventListener('pointermove', (e) => {
        if (e.pointerId !== aktifPointer) return;
        if (oyunDurumu.aktifEkran !== 'game' || oyunDurumu.duraklatildi || !oyunDurumu.aktifParca) return;

        const cw = tahtaKanvas.width / SUTUN;
        const ch = tahtaKanvas.height / SATIR;
        if (cw <= 0 || ch <= 0) return;

        if (oyunDurumu.aktifParca !== surukParca) { // yeni parça geldi: eski parmak izini bırak, yatayda yeni parçadan başla, aşağıyı parmak kalkana dek kapat
          surukParca = oyunDurumu.aktifParca; asagiKilit = true; basX = e.clientX; basY = e.clientY; ilkParcaX = surukParca.x; ilkParcaY = surukParca.y; suruklendi = true; return;
        }
        const dxToplam = e.clientX - basX;
        const dyToplam = e.clientY - basY;

        const hedefSutunFarki = Math.round(dxToplam / (cw * 0.85));
        const hedefX = ilkParcaX + hedefSutunFarki;

        if (hedefX !== oyunDurumu.aktifParca.x) {
          const yon = hedefX > oyunDurumu.aktifParca.x ? 1 : -1;
          while (oyunDurumu.aktifParca.x !== hedefX) {
            if (!parcaKaydir(yon, 0)) break;
            suruklendi = true;
          }
        }

        if (!asagiKilit && dyToplam > ch * 0.9 && Math.abs(dyToplam) > Math.abs(dxToplam) * 1.15) {
          const hedefSatirFarki = Math.floor(dyToplam / (ch * 0.85));
          const hedefY = ilkParcaY + hedefSatirFarki;
          while (oyunDurumu.aktifParca.y < hedefY) {
            if (!parcaKaydir(0, 1)) break;
            suruklendi = true;
          }
        }
      });

      const pointerBirak = (e) => {
        if (e.pointerId !== aktifPointer) return;
        aktifPointer = null;

        if (oyunDurumu.aktifEkran !== 'game' || oyunDurumu.duraklatildi || !oyunDurumu.aktifParca) return;

        const dxMutlak = Math.abs(e.clientX - basX);
        const dyMutlak = Math.abs(e.clientY - basY);

        if (!suruklendi && dxMutlak < 12 && dyMutlak < 12) {
          const simdi = performance.now();
          const farkMs = simdi - sonTikMs;
          const farkPx = Math.hypot(e.clientX - sonTikX, e.clientY - sonTikY);

          if (farkMs > 0 && farkMs < 280 && farkPx < 28) {
            sonTikMs = 0;
            parcayiUzayaFirlat();
          } else {
            sonTikMs = simdi;
            sonTikX = e.clientX;
            sonTikY = e.clientY;
            parcaDondur();
          }
        }
      };

      tahtaKanvas.addEventListener('pointerup', pointerBirak);
      tahtaKanvas.addEventListener('pointercancel', pointerBirak);

      window.addEventListener('keydown', (e) => {
        const hd = e.target && e.target.tagName; if (hd === 'INPUT' || hd === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return; // yazı yazarken oyun tuşları karışmasın
        if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space'].includes(e.code)) {
          e.preventDefault();
        }
        muzikMotoru.kilidiAcVeCal();
        if (oyunDurumu.aktifEkran !== 'game' || oyunDurumu.duraklatildi) return;
        if (e.code === 'ArrowLeft') parcaKaydir(-1, 0);
        else if (e.code === 'ArrowRight') parcaKaydir(1, 0);
        else if (e.code === 'ArrowUp' || e.code === 'KeyW') parcaDondur();
        else if (e.code === 'ArrowDown' || e.code === 'KeyS') { if (!parcaKaydir(0, 1)) parcayiSabitle(); }
        else if (e.code === 'Space') {
          if (!e.repeat) parcaHizliBirak();
        }
        else if (e.code === 'KeyF') parcayiUzayaFirlat();
        else if (e.code === 'KeyK') kalkanEtkinlestir();
      });
    }

    window.addEventListener('resize', tuvaliBoyutlandir);
    // Üst bölüm sonradan kısalır/uzarsa (sera çubuğu, güç düğmeleri) tahta yeniden büyür
    if (window.ResizeObserver) new ResizeObserver(() => { if (oyunDurumu.aktifEkran === 'game') requestAnimationFrame(tuvaliBoyutlandir); }).observe(document.getElementById('tahtaAlani'));
    window.addEventListener('DOMContentLoaded', () => {
      tuvaliBoyutlandir();
      ayarDugmeleriniGuncelle();
      gifKuralMetniniGuncelle();
      kontrolleriBagla();
      showScreen('splash');
      requestAnimationFrame(anaDongu);
    });
