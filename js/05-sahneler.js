/* ColoniX — Bölüm sonu ve bölüm geçişi
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */

    function karaDelikSahnesiCiz() {} // js/14

    /* Gezegenin canlanma yüzdesi: 10 bölüm = %100 (galaksi haritasıyla aynı bölüm → gezegen hesabı) */
    const gezegenYuzde = (b = oyunDurumu.bolumNo) => ((b - 1) % 10 + 1) * 10;
    function yasamBaslat() {
      if (oyunDurumu.aktifEkran === 'life') return;
      oyunDurumu.yasamGecen = 0;
      kasaEl.classList.remove('kirmizi-alarm-ekran');
      ayarlariYaz(muzikMotoru.ayarlar);

      const { gezegen } = aktifGezegenVeHedefleriAl();
      document.getElementById('yasamGezegenBaslik').textContent = `${gezegen.ad} ${gezegenYuzde() >= 100 ? 'canlandı' : 'canlanıyor'}`;
      document.getElementById('yasamSonraki').textContent = ZORLUK.sonBolum && oyunDurumu.bolumNo >= ZORLUK.sonBolum ? 'Tekrar oyna' : gezegenYuzde() >= 100 ? 'Sonraki gezegen →' : 'Sonraki bölüm →';
      showScreen('life');
      muzikMotoru.efektCal('yasam');
      muzikMotoru.titret([30, 30, 50, 30, 80]);
    }

    function yasamSahnesiniSifirla() {
      oyunDurumu.yasamGecen = 0;
      muzikMotoru.efektCal('yasam');
    }

    /* ---- Bölüm geçişi hattı ----
       sonrakiGezegeneIlerle(): GECIS_ONCE aşamaları (temizlik; sırayla) → GECIS_KAPI kapıları (zincirleme; kapı f(devam) alır ve
       hazır olunca devam()'ı çağırır — ara reklam gibi) → sonrakiGezegeneCekirdek. Katmanlar sarmaz:
       bolumGecisOnce(ad, f) / bolumGecisKapi(ad, f). Aşama/kapı hatası kayda geçer, geçişi KİLİTLEMEZ (hatalı kapı atlanır). */
    const GECIS_ONCE = [], GECIS_KAPI = [];
    function bolumGecisOnce(ad, f) { GECIS_ONCE.push([ad, f]); }
    function bolumGecisKapi(ad, f) { GECIS_KAPI.push([ad, f]); }
    window.__gecisAsamalari = () => ({ once: GECIS_ONCE.map(x => x[0]), kapi: GECIS_KAPI.map(x => x[0]) });
    function sonrakiGezegeneIlerle() {
      for (const [ad, f] of GECIS_ONCE) { try { f(); } catch (e) { hataKaydi(e, 'gecis-once:' + ad); } }
      let i = 0;
      const devam = () => {
        if (i >= GECIS_KAPI.length) return sonrakiGezegeneCekirdek();
        const [ad, f] = GECIS_KAPI[i++];
        try { f(devam); } catch (e) { hataKaydi(e, 'gecis-kapi:' + ad); devam(); }
      };
      devam();
    }

    function bolumArtir() {
      v3.bitti = 0; oyunDurumu.bolumNo += 1;
      oyunDurumu.gezegenIdx = (oyunDurumu.gezegenIdx + 1) % GEZEGENLER.length;
      gezegenSecimYap(oyunDurumu.gezegenIdx);
      ayarlariYaz(muzikMotoru.ayarlar);
    }
    /* Bölüm bitti ama "Sonraki" yerine koloniye/ana sayfaya gidildi ya da oyun kapatıldı: sıradaki bölüme geç (v3.bitti, js/37m yazar) */
    window.bitenBolumuGec = function () {
      if (!v3.bitti || window.__duel) return;
      if (v3.bitti !== oyunDurumu.bolumNo || (ZORLUK.sonBolum && oyunDurumu.bolumNo >= ZORLUK.sonBolum)) { v3.bitti = 0; return; }
      bolumArtir(); v3Yaz();
    };

    function sonrakiGezegeneCekirdek() {
      if (ZORLUK.sonBolum && oyunDurumu.bolumNo >= ZORLUK.sonBolum && !window.__duel) { try { toastGoster('Galaksi tamam! Yeni bölümler yakında.', 'emerald'); } catch (e) { } return oyunuHemenBaslat(); }
      bolumArtir();
      if (window.gezegenGecisMi && gezegenGecisMi(oyunDurumu.bolumNo) && !window.__duel && !window.__gecisAtla) return gezegenGecisSinema(oyunuHemenBaslat);
      oyunuHemenBaslat();
    }

    function yasamSahnesiCiz() {} // js/14

    function parcacikUret(x, y, renk, adet = 20) {
      for (let i = 0; i < adet; i++) {
        const aci = Math.random() * Math.PI * 2;
        const hiz = 45 + Math.random() * 135;
        oyunDurumu.parcaciklar.push({
          x,
          y,
          vx: Math.cos(aci) * hiz,
          vy: Math.sin(aci) * hiz,
          omur: 0.45 + Math.random() * 0.35,
          maksOmur: 0.8,
          renk,
          boyut: 2.5 + Math.random() * 3
        });
      }
    }
