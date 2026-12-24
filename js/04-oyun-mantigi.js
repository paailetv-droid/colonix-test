/* ColoniX — Başlatma, hareket, satır/sütun kuralı, meteor, kara delik, yaşam
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */

    function oyunuHemenBaslat() {
      try {
        muzikMotoru.kilidiAcVeCal();
        const { gezegen, hedefler } = aktifGezegenVeHedefleriAl();

        oyunDurumu.izgara = bosTahtaOlustur();
        oyunDurumu.torba = [];
        oyunDurumu.ilerleme = {};
        Object.keys(hedefler).forEach(el => { oyunDurumu.ilerleme[el] = 0; });

        oyunDurumu.sera = 0;
        oyunDurumu.farkliPatlamaSayisi = 0;
        oyunDurumu.kirmiziAlarm = false;
        kasaEl.classList.remove('kirmizi-alarm-ekran');

        oyunDurumu.kalanSure = gezegen.sure;
        oyunDurumu.kalkanHak = ZORLUK.baslangic.kalkan; // her bölüme sabit başlangıç hakkı (js/00-zorluk.js); üstüne yedekler (gucHak); bitince altın / reklam
        oyunDurumu.kalkanAktif = false;
        oyunDurumu.karaDelikHak = ZORLUK.baslangic.kara;
        oyunDurumu.meteorUyari = null;
        oyunDurumu.parcaciklar = [];
        oyunDurumu.firlatIzleri = [];
        oyunDurumu.dusmeBirikimi = 0;
        oyunDurumu.duraklatildi = false;
        oyunDurumu.birakmaKilidiBitis = 0;

        const uyariBanner = document.getElementById('meteorUyariBanner');
        if (uyariBanner) {
          uyariBanner.classList.remove('katman-acik');
          uyariBanner.classList.add('katman-kapali');
        }

        const yenileKatman = document.getElementById('hakYenilePencere');
        if (yenileKatman) {
          yenileKatman.classList.remove('katman-acik');
          yenileKatman.classList.add('katman-kapali');
        }

        torbaYenile();
        oyunDurumu.aktifParca = parcaOlustur();
        oyunDurumu.sonrakiParca = parcaOlustur();

        showScreen('game');
        hudYenile();
      } catch (e) {
        showScreen('game');
      }
    }

    function sonrakiParcayaGec() {
      oyunDurumu.aktifParca = oyunDurumu.sonrakiParca;
      oyunDurumu.sonrakiParca = parcaOlustur();
      oyunDurumu.dusmeBirikimi = 0;

      if (!yerlesebilirMi(oyunDurumu.aktifParca, oyunDurumu.aktifParca.x, oyunDurumu.aktifParca.y)) {
        { // adil kural: orta doğmaya yer yoksa ama yan tarafta boşluk varsa parça oraya doğar (kayıp ancak hiçbir yere sığmazsa)
          const ap = oyunDurumu.aktifParca, mx = ap.x; let bul = null;
          for (let dx = 1; dx < SUTUN && bul === null; dx++) for (const nx of [mx - dx, mx + dx]) if (nx >= 0 && yerlesebilirMi(ap, nx, 0)) { bul = nx; break; }
          if (bul !== null) { ap.x = bul; hudYenile(); return; }
        }
        karaDelikBaslat('Bloklar tahtanın tavanına ulaştı ve kara delik çekimi başladı!');
        return;
      }
      hudYenile();
    }

    function yerlesebilirMi(parca, nx, ny, mat = parca.matris) {
      for (let r = 0; r < mat.length; r++) {
        for (let c = 0; c < mat[r].length; c++) {
          if (!mat[r][c]) continue;
          const bx = nx + c;
          const by = ny + r;
          if (bx < 0 || bx >= SUTUN || by >= SATIR) return false;
          if (by >= 0 && oyunDurumu.izgara[by][bx]) return false;
        }
      }
      return true;
    }

    function parcaKaydir(dx, dy) {
      if (oyunDurumu.aktifEkran !== 'game' || oyunDurumu.duraklatildi || !oyunDurumu.aktifParca) return false;
      if (yerlesebilirMi(oyunDurumu.aktifParca, oyunDurumu.aktifParca.x + dx, oyunDurumu.aktifParca.y + dy)) {
        oyunDurumu.aktifParca.x += dx;
        oyunDurumu.aktifParca.y += dy;
        if (dx !== 0) muzikMotoru.efektCal('kaydir');
        return true;
      }
      return false;
    }

    function parcaDondur() {
      if (oyunDurumu.aktifEkran !== 'game' || oyunDurumu.duraklatildi || !oyunDurumu.aktifParca) return;
      const simdi = performance.now();
      if (simdi - oyunDurumu.sonDondurmeMs < 95) return;

      const p = oyunDurumu.aktifParca;
      const dondurulmus = p.matris[0].map((_, i) => p.matris.map(r => r[i]).reverse());
      const duvarItmeler = [
        [0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0],
        [0, -1], [-1, -1], [1, -1], [0, -2]
      ];
      for (const [dx, dy] of duvarItmeler) {
        if (yerlesebilirMi(p, p.x + dx, p.y + dy, dondurulmus)) {
          p.matris = dondurulmus;
          p.x += dx;
          p.y += dy;
          oyunDurumu.sonDondurmeMs = simdi;
          muzikMotoru.efektCal('dondur');
          return;
        }
      }
    }

    function karanlikMaddeYBul() {
      const p = oyunDurumu.aktifParca;
      if (!p) return 0;
      let gy = p.y;
      while (yerlesebilirMi(p, p.x, gy + 1)) gy++;
      return gy;
    }

    function parcaHizliBirak() {
      if (oyunDurumu.aktifEkran !== 'game' || oyunDurumu.duraklatildi || !oyunDurumu.aktifParca) return;
      const simdi = performance.now();
      if (simdi < oyunDurumu.birakmaKilidiBitis) return;

      oyunDurumu.birakmaKilidiBitis = simdi + 320;
      oyunDurumu.aktifParca.y = karanlikMaddeYBul();
      parcayiSabitle();
    }

    function parcayiUzayaFirlat() {
      if (oyunDurumu.aktifEkran !== 'game' || oyunDurumu.duraklatildi || !oyunDurumu.aktifParca) return;
      const simdi = performance.now();
      if (simdi - oyunDurumu.sonFirlatmaMs < 190) return;

      const p = oyunDurumu.aktifParca;
      const { hedefler } = aktifGezegenVeHedefleriAl();
      const zorunluHedefler = Object.keys(hedefler);

      if (zorunluHedefler.includes(p.element)) {
        oyunDurumu.sonFirlatmaMs = simdi;
        muzikMotoru.efektCal('uyari');
        muzikMotoru.titret([20, 20]);
        toastGoster('Hedef element fırlatılamaz.', 'amber');
        return;
      }

      oyunDurumu.sonFirlatmaMs = simdi;
      const def = ELEMENTLER[p.element] || ELEMENTLER.C;
      const cw = tahtaKanvas.width / SUTUN;
      const ch = tahtaKanvas.height / SATIR;
      const cx = (p.x + p.matris[0].length * 0.5) * cw;
      const cy = (p.y + p.matris.length * 0.5) * ch;

      oyunDurumu.firlatIzleri.push({ x: cx, y: cy, renk: def.ust, omur: 0.45 });
      parcacikUret(cx, cy, def.ust, 16);
      muzikMotoru.efektCal('firlat');
      muzikMotoru.titret(18);
      toastGoster(`🚀 ${def.ad} (${def.simge}) Uzaya Fırlatıldı!`, 'sky');
      sonrakiParcayaGec();
    }

    function parcayiSabitle() {
      const p = oyunDurumu.aktifParca;
      if (!p) return;

      for (let r = 0; r < p.matris.length; r++) {
        for (let c = 0; c < p.matris[r].length; c++) {
          if (p.matris[r][c]) {
            const bx = p.x + c;
            const by = p.y + r;
            if (by >= 0 && by < SATIR && bx >= 0 && bx < SUTUN) {
              oyunDurumu.izgara[by][bx] = p.element;
            }
          }
        }
      }

      muzikMotoru.efektCal('yerles');
      satirVeSutunDegerlendir();
      if (oyunDurumu.aktifEkran === 'game') {
        sonrakiParcayaGec();
      }
    }

    /* Satır/sütun çoğunluk hedef toplama & hedef-dışı sera alarmı */
    /* ---- Satır/sütun değerlendirme hattı ----
       satirVeSutunDegerlendir() tek giriş noktasıdır; sırası burada görünür:
         1) tamHatlariBul()      → ctx.satirlar / ctx.sutunlar (tamamlanan hatlar, TEK kez hesaplanır)
         2) SATIR_ONCE aşamaları → temizlemeden ÖNCE (kombo/puan, tepkime kümeleri, taş sayısı)
         3) satirVeSutunCekirdek → hedef sayımı, sera, temizleme
         4) SATIR_SONRA aşamaları → temizlemeden SONRA (tepkime etkisi, taş kırma ödülü)
       Katmanlar fonksiyonu sarmaz; satirOnce(ad, f) / satirSonra(ad, f) ile aşama kaydeder (kayıt sırası = çalışma sırası).
       Bir aşamadaki hata kayda geçer, hattı durdurmaz. */
    const SATIR_ONCE = [], SATIR_SONRA = [];
    function satirOnce(ad, f) { SATIR_ONCE.push([ad, f]); }
    function satirSonra(ad, f) { SATIR_SONRA.push([ad, f]); }
    window.__satirAsamalari = () => ({ once: SATIR_ONCE.map(x => x[0]), sonra: SATIR_SONRA.map(x => x[0]) });
    function tamHatlariBul() {
      const g = oyunDurumu.izgara, satirlar = [], sutunlar = [];
      for (let r = 0; r < SATIR; r++) if (g[r].every(h => h !== null)) satirlar.push(r);
      for (let c = 0; c < SUTUN; c++) { let tam = true; for (let r = 0; r < SATIR; r++) if (g[r][c] === null) { tam = false; break; } if (tam) sutunlar.push(c); }
      return { satirlar, sutunlar };
    }
    function satirVeSutunDegerlendir() {
      const ctx = tamHatlariBul();
      for (const [ad, f] of SATIR_ONCE) { try { f(ctx); } catch (e) { hataKaydi(e, 'satir-once:' + ad); } }
      satirVeSutunCekirdek();
      for (const [ad, f] of SATIR_SONRA) { try { f(ctx); } catch (e) { hataKaydi(e, 'satir-sonra:' + ad); } }
    }

    function satirVeSutunCekirdek() {
      const doluSatirlar = [];
      const doluSutunlar = [];

      for (let r = 0; r < SATIR; r++) {
        if (oyunDurumu.izgara[r].every(hucre => hucre !== null)) doluSatirlar.push(r);
      }

      for (let c = 0; c < SUTUN; c++) {
        let tam = true;
        for (let r = 0; r < SATIR; r++) {
          if (oyunDurumu.izgara[r][c] === null) {
            tam = false;
            break;
          }
        }
        if (tam) doluSutunlar.push(c);
      }

      if (doluSatirlar.length === 0 && doluSutunlar.length === 0) {
        yardimciMeteorDurumunuDenetle();
        return;
      }

      const { hedefler } = aktifGezegenVeHedefleriAl();
      const [h1, h2] = Object.keys(hedefler);
      const hedefSet = new Set([h1, h2]);
      const cw = tahtaKanvas.width / SUTUN;
      const ch = tahtaKanvas.height / SATIR;
      let hedefToplandi = false;

      const hatAnalizVeUygula = (hucreler, x, y, eksen) => {
        const sayim = {};
        for (const el of hucreler) {
          if (el && el !== TAS) sayim[el] = (sayim[el] || 0) + 1;
        }

        // Sera etkisi yalnızca hedef dışı farklı elementlerle bozulur
        const yabanciElementler = Object.keys(sayim).filter(el => !hedefSet.has(el));
        if (yabanciElementler.length > 0) {
          const yabanciAdet = yabanciElementler.reduce((acc, el) => acc + (sayim[el] || 0), 0);
          oyunDurumu.farkliPatlamaSayisi += yabanciElementler.length;
          { const s0 = oyunDurumu.sera; oyunDurumu.sera = Math.min(100, oyunDurumu.sera + yabanciAdet * ZORLUK.sera.yabanciBasina); if (window.seraBozuldu) seraBozuldu(Math.round(oyunDurumu.sera - s0)); }

          muzikMotoru.efektCal('alarm');
          muzikMotoru.titret([25, 20]);
          toastGoster('Yabancı element patladı: sera sarsıldı', 'amber');
        }

        // KURAL: satır/sütunda iki hedef de varsa yalnızca ÇOĞUNLUKTAKİ element, adedi kadar sayılır.
        // Eşitlikte ikisi de sayılır. Kesişim hücresi hem satırda hem sütunda sayılır (bilinçli "kesişim bonusu").
        const c1 = sayim[h1] || 0;
        const c2 = sayim[h2] || 0;
        if (c1 > 0 || c2 > 0) {
          const kazananlar = c1 === c2 ? [h1, h2] : [c1 > c2 ? h1 : h2];
          const eklenecek = kazananlar.reduce((a, q) => a + (sayim[q] || 0), 0);
          const def = ELEMENTLER[kazananlar[0]] || ELEMENTLER.O;
          kazananlar.forEach(q => { oyunDurumu.ilerleme[q] = Math.min(hedefler[q] || 5, (oyunDurumu.ilerleme[q] || 0) + (sayim[q] || 0)); });
          oyunAltin(ZORLUK.ekonomi.hedefAltin);
          hedefToplandi = true;
          parcacikUret(x, y, def.ust, 22);
          const etiket = kazananlar.length === 2 ? `${h1}+${h2} (Eşit)` : `${def.simge} (${eksen} Çoğunluk)`;
          toastGoster(`✨ +${eklenecek} ${etiket}`, 'emerald');
        } else if (yabanciElementler.length === 0) {
          parcacikUret(x, y, '#fde68a', 10);
        }
      };

      if (doluSatirlar.length && doluSutunlar.length) setTimeout(() => toastGoster('✦ Kesişim bonusu: ortak hücre ×2', 'violet'), 450);
      for (const r of doluSatirlar) {
        hatAnalizVeUygula(oyunDurumu.izgara[r], tahtaKanvas.width / 2, (r + 0.5) * ch, 'Satır');
      }

      for (const c of doluSutunlar) {
        const sutunDizisi = [];
        for (let r = 0; r < SATIR; r++) sutunDizisi.push(oyunDurumu.izgara[r][c]);
        hatAnalizVeUygula(sutunDizisi, (c + 0.5) * cw, tahtaKanvas.height / 2, 'Sütun');
      }

      for (const c of doluSutunlar) {
        for (let r = 0; r < SATIR; r++) oyunDurumu.izgara[r][c] = null;
      }

      if (doluSatirlar.length > 0) {
        const kume = new Set(doluSatirlar);
        const kalanSatirlar = oyunDurumu.izgara.filter((_, idx) => !kume.has(idx));
        while (kalanSatirlar.length < SATIR) {
          kalanSatirlar.unshift(Array(SUTUN).fill(null));
        }
        oyunDurumu.izgara = kalanSatirlar;
      }

      tahtaCerceve.classList.add('kasa-sars');
      setTimeout(() => tahtaCerceve.classList.remove('kasa-sars'), 360);

      if (hedefToplandi && !oyunDurumu.kirmiziAlarm) {
        muzikMotoru.efektCal('saf');
        muzikMotoru.titret([25, 20, 35]);
      }

      ayarlariYaz(muzikMotoru.ayarlar);
      hudYenile();
      yardimciMeteorDurumunuDenetle();
      bolumSonucuDenetle();
    }

    function bolumSonucuDenetle() {
      const { hedefler } = aktifGezegenVeHedefleriAl();
      const tumuTamam = Object.entries(hedefler).every(
        ([el, hedef]) => (oyunDurumu.ilerleme[el] || 0) >= hedef
      );
      if (tumuTamam) {
        yasamBaslat();
      }
    }

    /* Tahta farklı (hedef dışı) elementlerle doldukça oyuncuya yardım için meteor düşer */
    function yardimciMeteorDurumunuDenetle() {
      if (oyunDurumu.meteorUyari || oyunDurumu.aktifEkran !== 'game') return;
      const { hedefler } = aktifGezegenVeHedefleriAl();
      const hedefSet = new Set(Object.keys(hedefler));

      let farkliAdet = 0;
      for (let r = 0; r < SATIR; r++) {
        for (let c = 0; c < SUTUN; c++) {
          const hucre = oyunDurumu.izgara[r][c];
          if (hucre && hucre !== TAS && !hedefSet.has(hucre)) farkliAdet++;
        }
      }

      if (farkliAdet >= 10) {
        meteorUyarisiBaslat();
      }
    }

    function testMeteorGonder() {
      if (oyunDurumu.aktifEkran !== 'game') oyunuHemenBaslat();
      meteorUyarisiBaslat();
    }

    function meteorUyarisiBaslat() {
      if (oyunDurumu.meteorUyari || oyunDurumu.aktifEkran !== 'game') return;
      const { hedefler } = aktifGezegenVeHedefleriAl();
      const hedefSet = new Set(Object.keys(hedefler));

      let enCokSutun = Math.floor(Math.random() * SUTUN);
      let enCokFarkli = -1;
      for (let c = 0; c < SUTUN; c++) {
        let say = 0;
        for (let r = 0; r < SATIR; r++) {
          const el = oyunDurumu.izgara[r][c];
          if (el && el !== TAS && !hedefSet.has(el)) say++;
        }
        if (say > enCokFarkli) {
          enCokFarkli = say;
          enCokSutun = c;
        }
      }

      oyunDurumu.meteorUyari = { sutun: enCokSutun, kalan: 2.0 };
      const banner = document.getElementById('meteorUyariBanner');
      if (banner) {
        banner.classList.remove('katman-kapali');
        banner.classList.add('katman-acik');
      }
      muzikMotoru.efektCal('meteor');
      muzikMotoru.titret([40, 25, 40]);
    }

    function meteorCarpisi() {
      const mw = oyunDurumu.meteorUyari;
      oyunDurumu.meteorUyari = null;

      const banner = document.getElementById('meteorUyariBanner');
      if (banner) {
        banner.classList.remove('katman-acik');
        banner.classList.add('katman-kapali');
      }

      tahtaCerceve.classList.add('kasa-sars');
      setTimeout(() => tahtaCerceve.classList.remove('kasa-sars'), 400);

      const { hedefler } = aktifGezegenVeHedefleriAl();
      const hedefSet = new Set(Object.keys(hedefler));
      const merkez = mw ? mw.sutun : 3;

      let silinenFarkli = 0;
      for (let r = 0; r < SATIR; r++) {
        for (let dc = -1; dc <= 1; dc++) {
          const c = merkez + dc;
          if (c >= 0 && c < SUTUN) {
            const el = oyunDurumu.izgara[r][c];
            if (el && el !== TAS && !hedefSet.has(el)) {
              oyunDurumu.izgara[r][c] = null;
              silinenFarkli++;
            }
          }
        }
      }

      oyunDurumu.kalkanAktif = false;
      oyunDurumu.sera = Math.max(0, oyunDurumu.sera - silinenFarkli * 8);
      if (oyunDurumu.sera < 55 && oyunDurumu.farkliPatlamaSayisi <= 2) {
        oyunDurumu.kirmiziAlarm = false;
        kasaEl.classList.remove('kirmizi-alarm-ekran');
      }

      parcacikUret((merkez + 0.5) * (tahtaKanvas.width / SUTUN), tahtaKanvas.height * 0.5, '#fbbf24', 28);
      muzikMotoru.efektCal('meteor');
      toastGoster(`☄️ Yardımcı Meteor ${silinenFarkli} farklı taşı temizledi!`, 'emerald');
      hudYenile();
    }

    /* Kalkan / Kara Delik sayısı = bölümün ücretsiz hakkı + yedekler (v3.ek: element dolabında üretilen, sandık, mağaza).
       Önce ücretsiz hak, sonra yedek harcanır; ikisi de bitince reklam/altın penceresi açılır. Düelloda yedek kullanılmaz. */
    const EK_AD = { kalkan: ['kalkanHak', 'kalkan'], karadelik: ['karaDelikHak', 'kara'] };
    function gucHak(tur) { const [h, e] = EK_AD[tur]; return Math.max(0, oyunDurumu[h] || 0) + (window.__duel ? 0 : (v3.ek && v3.ek[e]) || 0); }
    function gucHarca(tur) { const [h, e] = EK_AD[tur]; if (oyunDurumu[h] > 0) oyunDurumu[h]--; else if (!window.__duel && v3.ek[e] > 0) { v3.ek[e]--; v3Yaz(); } }

    function kalkanEtkinlestir() {
      muzikMotoru.kilidiAcVeCal();
      if (oyunDurumu.aktifEkran !== 'game' || oyunDurumu.duraklatildi) return;
      if (oyunDurumu.kalkanAktif) {
        toastGoster('Kalkan zaten kurulu!', 'emerald');
        return;
      }
      if (gucHak('kalkan') <= 0) {
        hakYenileAc('kalkan');
        return;
      }
      gucHarca('kalkan');
      oyunDurumu.kalkanAktif = true;
      muzikMotoru.efektCal('kalkan');
      toastGoster('🛡️ Kalkan Devreye Alındı!', 'emerald');
      hudYenile();
    }

    function karaDelikSatirSil() {
      muzikMotoru.kilidiAcVeCal();
      if (oyunDurumu.aktifEkran !== 'game' || oyunDurumu.duraklatildi) return;
      if (gucHak('karadelik') <= 0) {
        hakYenileAc('karadelik');
        return;
      }
      gucHarca('karadelik');
      oyunDurumu.izgara.splice(SATIR - 3, 3);
      for (let i = 0; i < 3; i++) oyunDurumu.izgara.unshift(Array(SUTUN).fill(null));
      parcacikUret(tahtaKanvas.width / 2, tahtaKanvas.height * 0.85, '#c084fc', 28);
      muzikMotoru.efektCal('karadelik');
      muzikMotoru.titret([35, 20, 45]);
      toastGoster('🕳️ Kara Delik Alt 3 Satırı Emdi!', 'purple');
      hudYenile();
    }

    function hakYenileAc(tur) {
      oyunDurumu.yenilemeTuru = tur; { const hb = document.getElementById('hakBedel'); if (hb) hb.textContent = ZORLUK.ekonomi.hak[tur] || 40; }
      oyunDurumu.duraklatildi = true;
      const baslikHarita = {
        kalkan: ['🛡️', 'Kalkan Hakkı Bitti'],
        karadelik: ['🕳️', 'Kara Delik Hakkı Bitti']
      };
      const bilgi = baslikHarita[tur] || baslikHarita.kalkan;
      document.getElementById('yenileSimge').textContent = bilgi[0];
      document.getElementById('yenileBaslik').textContent = bilgi[1];

      const rekKutusu = document.getElementById('reklamSayacKutusu');
      rekKutusu.classList.remove('katman-acik');
      rekKutusu.classList.add('katman-kapali');

      const pencere = document.getElementById('hakYenilePencere');
      pencere.classList.remove('katman-kapali');
      pencere.classList.add('katman-acik');
    }

    function hakYenileKapat() {
      const pencere = document.getElementById('hakYenilePencere');
      pencere.classList.remove('katman-acik');
      pencere.classList.add('katman-kapali');
      oyunDurumu.duraklatildi = false;
    }

    function odulluReklamAc() {
      const rekKutusu = document.getElementById('reklamSayacKutusu');
      const cubuk = document.getElementById('reklamCubugu');
      rekKutusu.classList.remove('katman-kapali');
      rekKutusu.classList.add('katman-acik');

      let yuzde = 0;
      const iv = setInterval(() => {
        yuzde += 10;
        cubuk.style.width = `${yuzde}%`;
        if (yuzde >= 100) {
          clearInterval(iv);
          if (oyunDurumu.yenilemeTuru === 'kalkan') oyunDurumu.kalkanHak += 1;
          else if (oyunDurumu.yenilemeTuru === 'karadelik') oyunDurumu.karaDelikHak += 1;
          hakYenileKapat();
          hudYenile();
          toastGoster('+1 Yeni Hak Eklendi!', 'emerald');
        }
      }, 220);
    }

    function altinlaHakAl() {
      const bedel = ZORLUK.ekonomi.hak[oyunDurumu.yenilemeTuru] || 40;
      if (oyunDurumu.altin < bedel) {
        toastGoster(`${bedel - oyunDurumu.altin} altın eksik`, 'rose');
        return;
      }
      oyunDurumu.altin -= bedel;
      if (oyunDurumu.yenilemeTuru === 'kalkan') oyunDurumu.kalkanHak += 1;
      else if (oyunDurumu.yenilemeTuru === 'karadelik') oyunDurumu.karaDelikHak += 1;
      ayarlariYaz(muzikMotoru.ayarlar);
      hakYenileKapat();
      hudYenile();
      toastGoster('+1 Yeni Hak Alındı!', 'amber');
    }

    /* ---- Oyun sonu (kara delik) hattı ----
       karaDelikBaslat(neden): KAYIP_ONCE aşamaları (öncelik sırasıyla; biri false dönerse hat DURUR) → karaDelikCekirdek → KAYIP_SONRA.
       Katmanlar sarmaz; kayipOnce(ad, f, oncelik) / kayipSonra(ad, f) ile kaydolur. Öncelikler: 10 analitik, 20 düello (hattı keser), 30 istatistik/iptal. */
    const KAYIP_ONCE = [], KAYIP_SONRA = [];
    function kayipOnce(ad, f, oncelik = 50) { KAYIP_ONCE.push([ad, f, oncelik]); KAYIP_ONCE.sort((a, b) => a[2] - b[2]); }
    function kayipSonra(ad, f) { KAYIP_SONRA.push([ad, f]); }
    window.__kayipAsamalari = () => ({ once: KAYIP_ONCE.map(x => x[0] + ':' + x[2]), sonra: KAYIP_SONRA.map(x => x[0]) });
    function karaDelikBaslat(neden) {
      for (const [ad, f] of KAYIP_ONCE) { let s; try { s = f(neden); } catch (e) { hataKaydi(e, 'kayip-once:' + ad); } if (s === false) return; }
      karaDelikCekirdek(neden);
      for (const [ad, f] of KAYIP_SONRA) { try { f(neden); } catch (e) { hataKaydi(e, 'kayip-sonra:' + ad); } }
    }
    function karaDelikCekirdek(neden) {
      if (oyunDurumu.aktifEkran === 'blackhole') return;
      oyunDurumu.karaDelikGecen = 0;
      oyunDurumu.karaDelikParcaciklar = [];
      kasaEl.classList.remove('kirmizi-alarm-ekran');

      const w = kasaEl.clientWidth || 360;
      const h = kasaEl.clientHeight || 720;

      for (let i = 0; i < 80; i++) {
        oyunDurumu.karaDelikParcaciklar.push({
          x: Math.random() * w,
          y: Math.random() * h,
          renk: i % 3 === 0 ? '#fde047' : i % 3 === 1 ? '#38bdf8' : '#fb7185',
          boyut: 4 + Math.random() * 7,
          hiz: 0.7 + Math.random() * 0.85
        });
      }

      document.getElementById('karaDelikNeden').textContent = neden;
      document.getElementById('karaDelikSayacYazi').textContent = 'Olay Ufku Vakumu: 0.0 / 6.5 sn';

      const kart = document.getElementById('karaDelikSonucKart');
      kart.classList.remove('katman-acik');
      kart.classList.add('katman-kapali');

      const rekAlani = document.getElementById('ikinciSansReklamAlani');
      rekAlani.classList.remove('katman-acik');
      rekAlani.classList.add('katman-kapali');

      const dugmeler = document.getElementById('karaDelikDugmeleri');
      dugmeler.classList.remove('katman-kapali');
      dugmeler.classList.add('katman-acik');

      showScreen('blackhole');
      muzikMotoru.efektCal('karadelik');
      muzikMotoru.titret([90, 40, 120, 40, 160]);
    }

    function ikinciSansBaslat() {
      muzikMotoru.kilidiAcVeCal();
      const dugmeler = document.getElementById('karaDelikDugmeleri');
      const rekAlani = document.getElementById('ikinciSansReklamAlani');
      const cubuk = document.getElementById('ikinciSansCubuk');
      const snEtiket = document.getElementById('ikinciSansKalanSn');

      dugmeler.classList.remove('katman-acik');
      dugmeler.classList.add('katman-kapali');
      rekAlani.classList.remove('katman-kapali');
      rekAlani.classList.add('katman-acik');

      let gecen = 0;
      const toplam = 3000;
      const iv = setInterval(() => {
        gecen += 100;
        const oran = Math.min(100, Math.round((gecen / toplam) * 100));
        const kalan = Math.max(0, Math.ceil((toplam - gecen) / 1000));
        cubuk.style.width = `${oran}%`;
        snEtiket.textContent = `${kalan} sn`;

        if (gecen >= toplam) {
          clearInterval(iv);
          const silinecek = Math.floor(SATIR / 2);
          oyunDurumu.izgara.splice(0, silinecek);
          for (let i = 0; i < silinecek; i++) {
            oyunDurumu.izgara.unshift(Array(SUTUN).fill(null));
          }
          oyunDurumu.sera = 0;
          oyunDurumu.farkliPatlamaSayisi = 0;
          oyunDurumu.kirmiziAlarm = false;
          kasaEl.classList.remove('kirmizi-alarm-ekran');
          oyunDurumu.kalanSure = oyunDurumu.kalanSure > 0 ? oyunDurumu.kalanSure : 30;
          showScreen('game');
          hudYenile();
          toastGoster('✨ İkinci şans! Kaldığın yerden devam.', 'emerald');
        }
      }, 100);
    }
