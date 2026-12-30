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
        oyunDurumu.kalkanHak = 0; // madende bedava hak yok: element dolabında üretilir (js/28b). Düello kendi hakkını verir (js/22)
        oyunDurumu.kalkanAktif = false;
        oyunDurumu.karaDelikHak = 0;
        oyunDurumu.meteorUyari = null;
        oyunDurumu.parcaciklar = [];
        oyunDurumu.firlatIzleri = [];
        oyunDurumu.dusmeBirikimi = 0;
        DURUM.temizle();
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
        karaDelikBaslat('Tahta doldu');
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
      toastGoster(`${def.ad} fırlatıldı`, 'sky');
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
          { const s0 = oyunDurumu.sera, kr = window.bitkiKoru ? bitkiKoru() : { kat: 1, ust: 100 }; oyunDurumu.sera = Math.min(kr.ust, oyunDurumu.sera + yabanciAdet * ZORLUK.sera.yabanciBasina * kr.kat); if (window.seraBozuldu) seraBozuldu(Math.round(oyunDurumu.sera - s0)); }

          muzikMotoru.efektCal('alarm');
          muzikMotoru.titret([25, 20]);
          toastGoster('Yabancı element: sera bozuldu', 'amber');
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
          oyunDurumu.hedSay = (oyunDurumu.hedSay || 0) + 1; if (oyunDurumu.hedSay % ZORLUK.ekonomi.hedefHer === 0) oyunAltin(ZORLUK.ekonomi.hedefAltin);
          hedefToplandi = true;
          parcacikUret(x, y, def.ust, 22);
          const etiket = kazananlar.length === 2 ? `${h1} ve ${h2}` : def.simge;
          toastGoster(`✨ +${eklenecek} ${etiket}`, 'emerald');
        } else if (yabanciElementler.length === 0) {
          parcacikUret(x, y, '#fde68a', 10);
        }
      };

      if (doluSatirlar.length && doluSutunlar.length) setTimeout(() => toastGoster('Kesişim: ortak kare ×2', 'violet'), 450);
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
      bolumSonucuDenetle();
    }

    function bolumSonucuDenetle() {
      if (!DURUM.oyunda()) return;
      const { hedefler } = aktifGezegenVeHedefleriAl();
      const tumuTamam = Object.entries(hedefler).every(
        ([el, hedef]) => (oyunDurumu.ilerleme[el] || 0) >= hedef
      );
      if (tumuTamam) {
        yasamBaslat();
      }
    }

    /* Meteor: js/27 doldurur (aralık: ZORLUK.meteor). Yabancı element sayısı meteor çağırmaz. */
    function meteorUyarisiBaslat() {}
    function meteorCarpisi() {}

    /* Kalkan / Kara Delik sayısı = element dolabında üretilen stok (v3.ek). Kalmayınca reklamla +1 (js/28b MLZ.yok).
       Düelloda stok kullanılmaz: kendi hakkı (d.kalkanHak / d.karaDelikHak) vardır, bitince reklam penceresi. */
    const gucYok = tur => window.__duel ? hakYenileAc(tur) : MLZ.yok(tur === 'karadelik' ? 'kara' : tur);
    const EK_AD = { kalkan: ['kalkanHak', 'kalkan'], karadelik: ['karaDelikHak', 'kara'] };
    function gucHak(tur) { const [h, e] = EK_AD[tur]; return Math.max(0, oyunDurumu[h] || 0) + (window.__duel ? 0 : MLZ.kalan(e)); }
    function gucHarca(tur) { const [h, e] = EK_AD[tur]; if (oyunDurumu[h] > 0) oyunDurumu[h]--; else if (!window.__duel && MLZ.kalan(e) > 0) MLZ.harca(e); }
    /* Kalkan: bölümde BİR kez dokunulur, açık kalır; her çarpmada bir tane harcar, hak ya da stok bitince kapanır */
    function kalkanVur() { gucHarca('kalkan'); oyunDurumu.kalkanAktif = gucHak('kalkan') > 0; }

    function kalkanEtkinlestir() {
      muzikMotoru.kilidiAcVeCal();
      if (oyunDurumu.aktifEkran !== 'game' || oyunDurumu.duraklatildi) return;
      if (oyunDurumu.kalkanAktif) {
        toastGoster('Kalkan zaten açık', 'emerald');
        return;
      }
      if (gucHak('kalkan') <= 0) {
        gucYok('kalkan');
        return;
      }
      oyunDurumu.kalkanAktif = true;
      muzikMotoru.efektCal('kalkan');
      toastGoster('Kalkan açık', 'emerald');
      hudYenile();
    }

    function karaDelikSatirSil() {} // sürüklenen 6×6 kara delik: js/27

    /* Oyun içi reklam teklifi: TEK pencere (+süre; düelloda kara delik ve kalkan). Reklam yalnız "Reklam izle" düğmesiyle başlar. t.altin verilirse ve altın yetiyorsa altınla alma düğmesi de çıkar; yetmiyorsa yalnız reklam. */
    let teklif = null;
    function reklamTeklif(t) {
      const p = document.getElementById('hakYenilePencere'); if (!p || !DURUM.oyunda() || oyunDurumu.duraklatildi) return;
      teklif = t; DURUM.durakla('teklif');
      document.getElementById('yenileBaslik').textContent = t.baslik; document.getElementById('yenileMetin').textContent = t.metin;
      { const a = document.getElementById('yenileAltin'); a.hidden = !(t.altin > 0 && oyunDurumu.altin >= t.altin); a.textContent = `🪙 ${t.altin} ${dilAl() === 'en' ? 'gold' : 'altın'}`; a.style.display = a.hidden ? 'none' : ''; }
      p.classList.remove('katman-kapali'); p.classList.add('katman-acik');
    }
    function hakYenileAc(tur) { if (tur === 'kalkan') return reklamTeklif({ baslik: '+1 Kalkan', metin: 'Hakkın bitti.', reklam: 'KALKAN', odul() { oyunDurumu.kalkanHak += 1; toastGoster('+1 Kalkan', 'emerald'); } }); reklamTeklif({ baslik: '+1 Kara delik', metin: 'Hakkın bitti.', reklam: 'KARA DELİK', odul() { oyunDurumu.karaDelikHak += 1; toastGoster('+1 Kara delik', 'emerald'); } }); }
    function hakYenileKapat() {
      const p = document.getElementById('hakYenilePencere'); if (p) { p.classList.remove('katman-acik'); p.classList.add('katman-kapali'); }
      teklif = null; DURUM.surdur('teklif');
    }
    function odulluReklamAc() {
      const t = teklif; if (!t) return;
      reklamGoster(t.reklam, () => { if (teklif !== t || !DURUM.oyunda()) return; t.odul(); hakYenileKapat(); hudYenile(); }, 5);
    }
    function teklifAltin() {
      const t = teklif; if (!t || !(t.altin > 0) || oyunDurumu.altin < t.altin || !DURUM.oyunda()) return;
      oyunDurumu.altin -= t.altin; ayarlariYaz(muzikMotoru.ayarlar); t.odul(); muzikMotoru.efektCal('saf'); hakYenileKapat(); hudYenile(); if (window.devamKaydiYaz) devamKaydiYaz(); // alınan hak, uygulama kapansa da kaybolmaz
    }
    DURUM.cikis('reklam-teklifi', hakYenileKapat);

    /* ---- Oyun sonu (kara delik) hattı ----
       karaDelikBaslat(neden): KAYIP_ONCE aşamaları (öncelik sırasıyla; biri false dönerse hat DURUR) → karaDelikCekirdek → KAYIP_SONRA.
       Katmanlar sarmaz; kayipOnce(ad, f, oncelik) / kayipSonra(ad, f) ile kaydolur. Öncelikler: 10 analitik, 20 düello (hattı keser), 30 istatistik/iptal. */
    const KAYIP_ONCE = [], KAYIP_SONRA = [];
    function kayipOnce(ad, f, oncelik = 50) { KAYIP_ONCE.push([ad, f, oncelik]); KAYIP_ONCE.sort((a, b) => a[2] - b[2]); }
    function kayipSonra(ad, f) { KAYIP_SONRA.push([ad, f]); }
    window.__kayipAsamalari = () => ({ once: KAYIP_ONCE.map(x => x[0] + ':' + x[2]), sonra: KAYIP_SONRA.map(x => x[0]) });
    function karaDelikBaslat(neden) {
      neden = neden || (oyunDurumu.kalanSure <= 0 ? 'Süre doldu' : 'Tahta doldu');
      if (!DURUM.oyunda()) return; // kazanınca ya da kaybedince ikinci bir son başlamaz
      for (const [ad, f] of KAYIP_ONCE) { let s; try { s = f(neden); } catch (e) { hataKaydi(e, 'kayip-once:' + ad); } if (s === false) return; }
      karaDelikCekirdek(neden);
      for (const [ad, f] of KAYIP_SONRA) { try { f(neden); } catch (e) { hataKaydi(e, 'kayip-sonra:' + ad); } }
    }
    function karaDelikCekirdek(neden) {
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

      const kart = document.getElementById('karaDelikSonucKart');
      kart.classList.remove('katman-acik');
      kart.classList.add('katman-kapali');

      showScreen('blackhole');
      muzikMotoru.efektCal('karadelik');
      muzikMotoru.titret([90, 40, 120, 40, 160]);
    }

    function ikinciSansBaslat() {} // js/15
