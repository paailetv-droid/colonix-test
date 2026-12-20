/* ColoniX — Kara delik/yaşam/turnuva/yörünge/kural sahneleri
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */

    function karaDelikSahnesiCiz(dt) {
      if (oyunDurumu.aktifEkran !== 'blackhole') return;
      oyunDurumu.karaDelikGecen = Math.min(oyunDurumu.karaDelikSure, oyunDurumu.karaDelikGecen + dt);
      const t = oyunDurumu.karaDelikGecen;

      document.getElementById('karaDelikSayacYazi').textContent =
        `Olay Ufku Vakumu: ${t.toFixed(1)} / ${oyunDurumu.karaDelikSure.toFixed(1)} sn`;

      const w = karaDelikTuval.width;
      const h = karaDelikTuval.height;
      karaDelikCtx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.36;
      const buyume = Math.min(1, t / 1.8);
      const r = 42 * buyume + Math.sin(t * 8) * 2;

      const hale = karaDelikCtx.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 4.5);
      hale.addColorStop(0, 'rgba(251, 191, 36, 0.85)');
      hale.addColorStop(0.28, 'rgba(244, 63, 94, 0.42)');
      hale.addColorStop(0.65, 'rgba(139, 92, 246, 0.16)');
      hale.addColorStop(1, 'rgba(6, 4, 15, 0)');
      karaDelikCtx.fillStyle = hale;
      karaDelikCtx.beginPath();
      karaDelikCtx.arc(cx, cy, r * 4.5, 0, Math.PI * 2);
      karaDelikCtx.fill();

      for (let i = oyunDurumu.karaDelikParcaciklar.length - 1; i >= 0; i--) {
        const p = oyunDurumu.karaDelikParcaciklar[i];
        const dx = cx - p.x;
        const dy = cy - p.y;
        const dist = Math.hypot(dx, dy);

        if (dist < r * 0.85) {
          const aci = Math.random() * Math.PI * 2;
          const uzak = Math.max(w, h) * 0.55;
          p.x = cx + Math.cos(aci) * uzak;
          p.y = cy + Math.sin(aci) * uzak;
          continue;
        }

        const cekim = (130 + t * 90) * p.hiz * dt;
        const spiralAci = Math.atan2(dy, dx) + 0.74;
        p.x += Math.cos(spiralAci) * cekim;
        p.y += Math.sin(spiralAci) * cekim;

        karaDelikCtx.save();
        karaDelikCtx.translate(p.x, p.y);
        karaDelikCtx.rotate(spiralAci);
        karaDelikCtx.fillStyle = p.renk;
        karaDelikCtx.globalAlpha = Math.min(1, dist / 65);
        karaDelikCtx.fillRect(-p.boyut, -p.boyut * 0.35, p.boyut * 2, p.boyut * 0.7);
        karaDelikCtx.restore();
      }

      karaDelikCtx.fillStyle = '#020107';
      karaDelikCtx.beginPath();
      karaDelikCtx.arc(cx, cy, r, 0, Math.PI * 2);
      karaDelikCtx.fill();
      karaDelikCtx.strokeStyle = 'rgba(253, 224, 71, 0.9)';
      karaDelikCtx.lineWidth = 2.2;
      karaDelikCtx.stroke();

      if (t >= (window.__bhKartSn || 3.2)) {
        const kart = document.getElementById('karaDelikSonucKart');
        if (kart && kart.classList.contains('katman-kapali')) {
          kart.classList.remove('katman-kapali');
          kart.classList.add('katman-acik');
        }
      }
    }

    function yasamBaslat() {
      if (oyunDurumu.aktifEkran === 'life') return;
      oyunDurumu.yasamGecen = 0;
      kasaEl.classList.remove('kirmizi-alarm-ekran');
      ayarlariYaz(muzikMotoru.ayarlar);

      const { gezegen } = aktifGezegenVeHedefleriAl();
      document.getElementById('yasamGezegenBaslik').textContent = `${gezegen.ad} Canlandı!`;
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

    function sonrakiGezegeneCekirdek() {
      if (ZORLUK.sonBolum && oyunDurumu.bolumNo >= ZORLUK.sonBolum && !window.__duel) { try { toastGoster('Galaksi tamam! Yeni bölümler yakında.', 'emerald'); } catch (e) { } return oyunuHemenBaslat(); }
      oyunDurumu.bolumNo += 1;
      oyunDurumu.gezegenIdx = (oyunDurumu.gezegenIdx + 1) % GEZEGENLER.length;
      gezegenSecimYap(oyunDurumu.gezegenIdx);
      ayarlariYaz(muzikMotoru.ayarlar);
      if (window.gezegenGecisMi && gezegenGecisMi(oyunDurumu.bolumNo) && !window.__duel && !window.__gecisAtla) return gezegenGecisSinema(oyunuHemenBaslat);
      oyunuHemenBaslat();
    }

    /* 12 Saniyelik Canlı Gezegen Sahnesi (Dalga çizgisi olmadan düz okyanus/ova/ağaç sahnesi) */
    function yasamSahnesiCiz(dt) {
      if (oyunDurumu.aktifEkran !== 'life') return;
      oyunDurumu.yasamGecen = Math.min(oyunDurumu.yasamSure, oyunDurumu.yasamGecen + dt);
      const t = oyunDurumu.yasamGecen;
      const yuzde = Math.round((t / oyunDurumu.yasamSure) * 100);

      document.getElementById('yasamZamanEtiket').textContent = `${t.toFixed(1)} / 12.0 sn`;
      document.getElementById('yasamYuzdeDeger').textContent = yuzde;
      document.getElementById('yasamIlerlemeCubuk').style.width = `${yuzde}%`;

      const yazi = document.getElementById('yasamAciklamaYazi');
      if (t < 3.0) {
        yazi.textContent = '1/4 • Sıcak güneş ışığı altında okyanuslar parlıyor...';
      } else if (t < 6.0) {
        yazi.textContent = '2/4 • Kıyılardan uzanan yemyeşil ovalar uyanıyor...';
      } else if (t < 9.0) {
        yazi.textContent = '3/4 • Rüzgârda salınan ağaçlar ve süzülen kuşlar...';
      } else {
        yazi.textContent = '4/4 • Altın gün ışığı altında çiçeklenen canlı dünya!';
      }

      const w = yasamTuval.width;
      const h = yasamTuval.height;
      yasamCtx.clearRect(0, 0, w, h);

      const gok = yasamCtx.createLinearGradient(0, 0, 0, h);
      if (t < 4.0) {
        gok.addColorStop(0, '#0f294a');
        gok.addColorStop(0.55, '#1d6fa5');
        gok.addColorStop(1, '#38bdf8');
      } else if (t < 8.0) {
        gok.addColorStop(0, '#16385c');
        gok.addColorStop(0.5, '#2b9388');
        gok.addColorStop(1, '#74c69d');
      } else {
        gok.addColorStop(0, '#242954');
        gok.addColorStop(0.45, '#e07a5f');
        gok.addColorStop(1, '#f2cc8f');
      }
      yasamCtx.fillStyle = gok;
      yasamCtx.fillRect(0, 0, w, h);

      const gunesX = w * (0.24 + (t / 12.0) * 0.54);
      const gunesY = h * 0.23;
      const gunesHale = yasamCtx.createRadialGradient(gunesX, gunesY, 6, gunesX, gunesY, 95);
      gunesHale.addColorStop(0, 'rgba(255, 251, 235, 0.96)');
      gunesHale.addColorStop(0.32, 'rgba(251, 191, 36, 0.5)');
      gunesHale.addColorStop(1, 'rgba(251, 191, 36, 0)');
      yasamCtx.fillStyle = gunesHale;
      yasamCtx.beginPath();
      yasamCtx.arc(gunesX, gunesY, 95, 0, Math.PI * 2);
      yasamCtx.fill();

      const ufukY = h * 0.55;
      const denizGrad = yasamCtx.createLinearGradient(0, ufukY, 0, h);
      denizGrad.addColorStop(0, '#0ea5e9');
      denizGrad.addColorStop(1, '#082f49');
      yasamCtx.fillStyle = denizGrad;
      yasamCtx.fillRect(0, ufukY, w, h - ufukY);

      if (t >= 2.2) {
        const ovaOrani = Math.min(1, (t - 2.2) / 2.4);
        const ovaUst = h - (h * 0.34) * ovaOrani;
        const ovaGrad = yasamCtx.createLinearGradient(0, ovaUst, 0, h);
        ovaGrad.addColorStop(0, '#4ade80');
        ovaGrad.addColorStop(1, '#052e16');
        yasamCtx.fillStyle = ovaGrad;
        yasamCtx.fillRect(0, ovaUst, w, h - ovaUst);

        if (t >= 5.0) {
          const agacBuyume = Math.min(1, (t - 5.0) / 3.0);
          for (let i = 0; i < 9; i++) {
            const tx = ((i + 0.5) / 9) * w;
            const ty = ovaUst + 16 + (i % 3) * 12;
            const yukseklik = (18 + (i % 4) * 5) * agacBuyume;
            yasamCtx.strokeStyle = '#78350f';
            yasamCtx.lineWidth = Math.max(2, 3.2 * agacBuyume);
            yasamCtx.beginPath();
            yasamCtx.moveTo(tx, ty);
            yasamCtx.lineTo(tx, ty - yukseklik);
            yasamCtx.stroke();

            yasamCtx.fillStyle = i % 2 === 0 ? '#4ade80' : '#2dd4bf';
            yasamCtx.beginPath();
            yasamCtx.arc(tx, ty - yukseklik - 3, yukseklik * 0.48, 0, Math.PI * 2);
            yasamCtx.fill();
          }
        }
      }
    }

    function turnuvaSimulasyonuCiz(dt) {
      if (oyunDurumu.aktifEkran !== 'tournament') return;
      oyunDurumu.turnuvaGecen = (oyunDurumu.turnuvaGecen || 0) + dt;
      const t = oyunDurumu.turnuvaGecen;

      const w = turnuvaTuval.width;
      const h = turnuvaTuval.height;
      turnuvaCtx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.34;

      const gunes = turnuvaCtx.createRadialGradient(cx, cy, 4, cx, cy, 42);
      gunes.addColorStop(0, '#fef9c3');
      gunes.addColorStop(0.45, '#f59e0b');
      gunes.addColorStop(1, 'rgba(245, 158, 11, 0)');
      turnuvaCtx.fillStyle = gunes;
      turnuvaCtx.beginPath();
      turnuvaCtx.arc(cx, cy, 42, 0, Math.PI * 2);
      turnuvaCtx.fill();

      TURNUVA_LISTE.forEach((item, idx) => {
        const rx = 32 + idx * 16;
        const ry = rx * 0.48;
        turnuvaCtx.strokeStyle = item.ben ? 'rgba(251, 191, 36, 0.65)' : 'rgba(253, 230, 138, 0.16)';
        turnuvaCtx.lineWidth = item.ben ? 1.6 : 1;
        turnuvaCtx.beginPath();
        turnuvaCtx.ellipse(cx, cy, rx, ry, -0.18, 0, Math.PI * 2);
        turnuvaCtx.stroke();

        const aci = t * (0.9 - idx * 0.06) + idx * 0.9;
        const px = cx + Math.cos(aci) * rx * Math.cos(-0.18) - Math.sin(aci) * ry * Math.sin(-0.18);
        const py = cy + Math.cos(aci) * rx * Math.sin(-0.18) + Math.sin(aci) * ry * Math.cos(-0.18);

        turnuvaCtx.fillStyle = item.renk;
        turnuvaCtx.beginPath();
        turnuvaCtx.arc(px, py, item.ben ? 5.5 : 3.8, 0, Math.PI * 2);
        turnuvaCtx.fill();
      });
    }

    function yorungeTanitimiCiz(dt) {
      if (oyunDurumu.aktifEkran !== 'orbit') return;
      oyunDurumu.orbitGecen += dt;
      const t = oyunDurumu.orbitGecen;
      const toplam = 6.0;

      if (t >= toplam) {
        showScreen('rules');
        return;
      }

      const oran = Math.min(100, Math.round((t / toplam) * 100));
      document.getElementById('orbitCubuk').style.width = `${oran}%`;
      document.getElementById('orbitZamanEtiket').textContent = `${t.toFixed(1)} / 6.0 sn`;

      const { gezegen } = aktifGezegenVeHedefleriAl();
      const altBaslik = document.getElementById('orbitAsamaBaslik');
      const aciklama = document.getElementById('orbitAciklama');

      if (t < 2.0) {
        altBaslik.textContent = '1 / 3 • Güneş ve Sıcak Yörünge';
        aciklama.textContent = "Güneş'in altın ışıkları ve gezegen yörüngeleri arasından süzülüyoruz...";
      } else if (t < 4.0) {
        altBaslik.textContent = '2 / 3 • Dünya & Yaşam Kuşağı';
        aciklama.textContent = 'Mavi Dünya ve yaşam kuşağı boyunca ilerleyerek hedef koordinata kilitleniyoruz...';
      } else {
        altBaslik.textContent = `3 / 3 • ${gezegen.ad} Yakınlaşması`;
        aciklama.textContent = `${gezegen.ad} atmosferine giriliyor; elementleri sıralayıp yaşamı başlatmaya hazırız!`;
      }

      const w = yorungeTuval.width;
      const h = yorungeTuval.height;
      yorungeCtx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.42;

      const gunesGrad = yorungeCtx.createRadialGradient(w * 0.22, h * 0.24, 6, w * 0.22, h * 0.24, 72);
      gunesGrad.addColorStop(0, '#fef9c3');
      gunesGrad.addColorStop(0.45, '#f59e0b');
      gunesGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
      yorungeCtx.fillStyle = gunesGrad;
      yorungeCtx.beginPath();
      yorungeCtx.arc(w * 0.22, h * 0.24, 72, 0, Math.PI * 2);
      yorungeCtx.fill();

      yorungeCtx.strokeStyle = 'rgba(253, 224, 71, 0.28)';
      yorungeCtx.lineWidth = 1.5;
      yorungeCtx.beginPath();
      yorungeCtx.ellipse(cx, cy, w * 0.34, h * 0.16, -0.15, 0, Math.PI * 2);
      yorungeCtx.stroke();

      const yaklasma = Math.min(1, t / 4.5);
      const hedefR = 16 + yaklasma * 26;
      const hx = cx + w * 0.12;
      const hy = cy - h * 0.03;

      const hedefGrad = yorungeCtx.createLinearGradient(hx - hedefR, hy - hedefR, hx + hedefR, hy + hedefR);
      hedefGrad.addColorStop(0, gezegen.ikincilRenk);
      hedefGrad.addColorStop(0.55, gezegen.anaRenk);
      hedefGrad.addColorStop(1, '#1e1b4b');
      yorungeCtx.fillStyle = hedefGrad;
      yorungeCtx.beginPath();
      yorungeCtx.arc(hx, hy, hedefR, 0, Math.PI * 2);
      yorungeCtx.fill();
    }

    /* Kurallar ekranında GIF döngüsü gibi oynayan gerçek kristal taşlı kural sahneleri */
    const GIF_KURALLAR = [
      {
        baslik: 'GIF 1/4 • Çoğunluk Hedef Toplama (Li & B)',
        aciklama: 'Bir satır veya sütunda iki hedef varsa hangisi daha fazlaysa o sayı kadar hanesine eklenir.'
      },
      {
        baslik: 'GIF 2/4 • Sera Dengesi & Kırmızı Alarm',
        aciklama: 'Hedef dışı elementler tahtada biriktikçe sera bozulur. Sera çökerse koloninden bir yapı hasar alır, onarmak için kolonine git.'
      },
      {
        baslik: 'GIF 3/4 • Yardımcı Meteor Temizliği',
        aciklama: 'Tahtada hedef dışı farklı elementler biriktiğinde oyuncuya destek olmak için yardımcı meteor düşer.'
      },
      {
        baslik: 'GIF 4/4 • 0/5 Başlangıç & Fırlatma Koruması',
        aciklama: 'İlk 5 bölüm 0/5 başlar, sonra 20/20\'ye çıkar. Hedef dışı elementleri fırlatabilirsin; hedef element fırlatılamaz.'
      }
    ];

    function gifKuralDegistir(yon) {
      muzikMotoru.kilidiAcVeCal();
      oyunDurumu.gifKuralIdx = (oyunDurumu.gifKuralIdx + yon + GIF_KURALLAR.length) % GIF_KURALLAR.length;
      gifKuralMetniniGuncelle();
    }

    function gifKuralMetniniGuncelle() {
      const k = GIF_KURALLAR[oyunDurumu.gifKuralIdx];
      document.getElementById('gifKuralBaslik').textContent = k.baslik;
      document.getElementById('gifKuralAciklama').textContent = k.aciklama;
    }

    function gifKuralSahnesiCiz(sn) {
      if (oyunDurumu.aktifEkran !== 'rules') return;
      // Yaklaşık 3.2 saniyede bir GIF sahnesini otomatik çevir
      const otomatikIdx = Math.floor(sn / 3.2) % GIF_KURALLAR.length;
      if (!oyunDurumu._manuelGif && otomatikIdx !== oyunDurumu.gifKuralIdx) {
        oyunDurumu.gifKuralIdx = otomatikIdx;
        gifKuralMetniniGuncelle();
      }

      const w = gifKuralKanvas.width;
      const h = gifKuralKanvas.height;
      gifKuralCtx.clearRect(0, 0, w, h);

      const adim = oyunDurumu.gifKuralIdx;
      const tasBoy = 24;
      const aral = 5;
      const satirGen = 8 * (tasBoy + aral) - aral;
      const basX = Math.max(8, (w - satirGen) / 2);
      const tasY = 18;
      const kareFaz = Math.floor((sn * 2.5) % 4);

      if (adim === 0) {
        const hat = ['Li', 'Li', 'B', 'Li', 'B', 'Li', 'Li', 'B'];
        hat.forEach((el, i) => kristalTasCiz(gifKuralCtx, basX + i * (tasBoy + aral), tasY, tasBoy, el, 1));
        gifKuralCtx.fillStyle = '#6ee7b7';
        gifKuralCtx.font = '800 11px "Unbounded", sans-serif';
        gifKuralCtx.textAlign = 'center';
        gifKuralCtx.fillText('5x Li  >  3x B   →   Haneye +5 Li Toplanır', w / 2, h - 14);
      } else if (adim === 1) {
        const hat = ['O', 'H', 'C', 'N', 'Ar', 'Ne', 'O', 'H'];
        hat.forEach((el, i) => kristalTasCiz(gifKuralCtx, basX + i * (tasBoy + aral), tasY, tasBoy, el, 1));
        const nabiz = 0.16 + 0.14 * Math.abs(Math.sin(sn * 5));
        gifKuralCtx.fillStyle = `rgba(244, 63, 94, ${nabiz})`;
        gifKuralCtx.fillRect(0, 0, w, h);
        gifKuralCtx.fillStyle = '#fda4af';
        gifKuralCtx.font = '800 11px "Unbounded", sans-serif';
        gifKuralCtx.textAlign = 'center';
        gifKuralCtx.fillText('O & H Zararsız • >2 Farklı Element → Kırmızı Alarm!', w / 2, h - 14);
      } else if (adim === 2) {
        const hat = ['C', 'N', 'Ar', 'O', 'H', 'Ne', 'C', 'N'];
        hat.forEach((el, i) => {
          const temizlendi = (i < 3 || i === 5) && kareFaz >= 2;
          if (!temizlendi) kristalTasCiz(gifKuralCtx, basX + i * (tasBoy + aral), tasY, tasBoy, el, 1);
        });
        const meteorIlerleme = (sn % 1.6) / 1.6;
        const mx = basX + 20 + meteorIlerleme * 90;
        const my = 4 + meteorIlerleme * 22;
        gifKuralCtx.fillStyle = '#fbbf24';
        gifKuralCtx.beginPath();
        gifKuralCtx.arc(mx, my, 5, 0, Math.PI * 2);
        gifKuralCtx.fill();

        gifKuralCtx.fillStyle = '#fde68a';
        gifKuralCtx.font = '800 11px "Unbounded", sans-serif';
        gifKuralCtx.textAlign = 'center';
        gifKuralCtx.fillText('Yardımcı Meteor Farklı Blokları Temizler, Hedefi Korur', w / 2, h - 14);
      } else {
        const hat = ['O', '0/5', 'H', '0/5', 'C', '🚀', 'O', '🔒'];
        kristalTasCiz(gifKuralCtx, basX + 0 * (tasBoy + aral), tasY, tasBoy, 'O', 1);
        kristalTasCiz(gifKuralCtx, basX + 2 * (tasBoy + aral), tasY, tasBoy, 'H', 1);
        const firlamaOfset = kareFaz >= 2 ? -14 : 0;
        kristalTasCiz(gifKuralCtx, basX + 4 * (tasBoy + aral), tasY + firlamaOfset, tasBoy, 'C', kareFaz >= 3 ? 0.35 : 1);
        kristalTasCiz(gifKuralCtx, basX + 6 * (tasBoy + aral), tasY, tasBoy, 'O', 1);

        gifKuralCtx.fillStyle = '#fde68a';
        gifKuralCtx.font = '800 11px "Unbounded", sans-serif';
        gifKuralCtx.textAlign = 'center';
        gifKuralCtx.fillText('Bölüm 1–5: 0/5 Hedef • C Fırlatılır, O/H Kilitli', w / 2, h - 14);
      }
    }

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
