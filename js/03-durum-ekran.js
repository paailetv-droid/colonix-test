/* ColoniX — oyunDurumu, tuval referansları, ekran geçişleri, parça üretimi
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */

    const oyunDurumu = {
      aktifEkran: 'splash',
      gezegenIdx: 0,
      bolumNo: baslangicAyarlari.bolumNo,
      izgara: [],
      torba: [],
      aktifParca: null,
      sonrakiParca: null,
      ilerleme: {},
      sera: 0,
      farkliPatlamaSayisi: 0,
      kirmiziAlarm: false,
      gifKuralIdx: 0,
      kalanSure: 180,
      altin: baslangicAyarlari.altin,
      kalkanHak: 1,
      kalkanAktif: false,
      karaDelikHak: 1,
      meteorUyari: null,
      parcaciklar: [],
      firlatIzleri: [],
      dusmeBirikimi: 0,
      sonKare: 0,
      duraklatildi: false,
      yenilemeTuru: null,
      orbitGecen: 0,
      karaDelikGecen: 0,
      karaDelikSure: 6.5,
      karaDelikParcaciklar: [],
      yasamGecen: 0,
      yasamSure: 12.0,
      birakmaKilidiBitis: 0,
      sonDondurmeMs: 0,
      sonFirlatmaMs: 0
    };

    const kasaEl = document.getElementById('kozmosKasa');
    const nebulaKanvas = document.getElementById('nebulaKanvas');
    const nebulaCtx = nebulaKanvas.getContext('2d');
    const turnuvaTuval = document.getElementById('turnuvaTuval');
    const turnuvaCtx = turnuvaTuval.getContext('2d');
    const yorungeTuval = document.getElementById('yorungeTuval');
    const yorungeCtx = yorungeTuval.getContext('2d');
    const gifKuralKanvas = document.getElementById('gifKuralKanvas');
    const gifKuralCtx = gifKuralKanvas.getContext('2d');
    const tahtaCerceve = document.getElementById('tahtaCerceve');
    const tahtaKanvas = document.getElementById('tahtaKanvas');
    const tahtaCtx = tahtaKanvas.getContext('2d');
    const siradakiTuval = document.getElementById('siradakiTuval');
    const siradakiCtx = siradakiTuval.getContext('2d');
    /* Yüksek çözünürlük (retina): tuvalin gerçek piksel boyutu = mantıksal boyut × HK, çizim ölçeği HK. width/height okumaları MANTIKSAL (CSS px) kalır;
       böylece tüm oyun kodu (dokunma eşlemesi, parçacıklar, kaplamalar) değişmeden çalışır. Sprite'lar js/34'te HK çözünürlükte üretilir. */
    window.__HK = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
    function hdTuval(cv, cx) {
      try {
        const dW = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'width'), dH = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'height'), HK = window.__HK;
        let LW = cv.width, LH = cv.height;
        const uygula = () => { cx.setTransform(HK, 0, 0, HK, 0, 0); };
        Object.defineProperty(cv, 'width', { configurable: true, get() { return LW; }, set(v) { LW = Math.max(0, Math.floor(v)); dW.set.call(cv, Math.round(LW * HK)); uygula(); } });
        Object.defineProperty(cv, 'height', { configurable: true, get() { return LH; }, set(v) { LH = Math.max(0, Math.floor(v)); dH.set.call(cv, Math.round(LH * HK)); uygula(); } });
        cv.width = LW; cv.height = LH;
      } catch (e) { hataKaydi(e); }
    }
    if (window.__HK > 1) { hdTuval(tahtaKanvas, tahtaCtx); hdTuval(siradakiTuval, siradakiCtx); }
    const karaDelikTuval = document.getElementById('karaDelikTuval');
    const karaDelikCtx = karaDelikTuval.getContext('2d');
    const yasamTuval = document.getElementById('yasamTuval');
    const yasamCtx = yasamTuval.getContext('2d');

    /* Bölüm başına hedef adedi: 15'ten başlar, her bölümde ~0,8 artar, en çok 40.
       (Eski v1/v3 formülleri kaldırıldı; canlı olan v23 formülüdür.) */
    function hedefEsigiHesapla(bolumNo) {
      const h = ZORLUK.hedef; const b1 = Math.max(1, bolumNo) - 1; const t = Math.min(h.ust, h.taban + Math.floor(b1 * h.artis), (h.ilkTaban || 99) + b1 * (h.ilkArtis || 99)); const S = ZORLUK.sure; if (!(S.bas && h.sureRef)) return t; const sure = Math.min(S.tavan, S.bas + S.artis * b1); return Math.round(t * Math.max(1, sure / h.sureRef)); // ilk bölümlerde kademeli giriş: 5,7,9,… // sayılar: js/00-zorluk.js
    }

    function aktifGezegenVeHedefleriAl() {
      const g = GEZEGENLER[oyunDurumu.gezegenIdx] || GEZEGENLER[0];
      const esik = hedefEsigiHesapla(oyunDurumu.bolumNo);
      const [h1, h2] = g.hedefCifti;
      const d1 = ELEMENTLER[h1] || ELEMENTLER.O;
      const d2 = ELEMENTLER[h2] || ELEMENTLER.H;
      return {
        gezegen: g,
        hedefler: { [h1]: esik, [h2]: esik },
        hedefMetni: `${d1.ad} 0/${esik} ve ${d2.ad} 0/${esik}`,
        esik
      };
    }

    function toastGoster(mesaj, ton = 'amber') {
      try {
        const kutu = document.getElementById('toastKutusu');
        const yazi = document.getElementById('toastMetni');
        const tonSiniflari = {
          emerald: 'border-emerald-400/80 text-emerald-200',
          sky: 'border-sky-400/80 text-sky-200',
          amber: 'border-amber-400/80 text-amber-100',
          rose: 'border-rose-400/90 text-rose-200',
          violet: 'border-violet-400/80 text-violet-200',
          purple: 'border-purple-400/80 text-purple-200'
        };
        if (yazi && kutu) {
          yazi.textContent = mesaj;
          yazi.className = `inline-block px-3 py-1 rounded-full text-xs font-black bg-[#0c081d]/95 border shadow-lg ${tonSiniflari[ton] || tonSiniflari.amber}`;
          kutu.style.top = 'auto'; kutu.style.bottom = '112px'; if (window.madenMesajYeri) madenMesajYeri(kutu); // madende blokların üstünü kapatmaz (js/06)
          kutu.style.opacity = '1';
          clearTimeout(kutu._zamanlayici);
          kutu._zamanlayici = setTimeout(() => {
            kutu.style.opacity = '0';
          }, 2300);
        }
      } catch (e) { hataKaydi(e); }
    }

    // Bildirim kutusu oyun ekranının İÇİNDE kalırsa menü/panel/profilde hiç görünmez: en üst katmana taşı
    try { const tk = document.getElementById('toastKutusu'); if (tk && kasaEl) { kasaEl.appendChild(tk); tk.style.zIndex = '600'; tk.style.top = 'auto'; tk.style.bottom = '112px'; } } catch (e) { }

    function showScreen(hedefEkran) {
      try {
        oyunDurumu.aktifEkran = hedefEkran;
        const harita = {
          splash: 'ekranSplash',
          tournament: 'ekranTournament',
          orbit: 'ekranOrbit',
          rules: 'ekranRules',
          game: 'ekranGame',
          blackhole: 'ekranKaraDelik',
          life: 'ekranYasam'
        };

        Object.entries(harita).forEach(([anahtar, id]) => {
          const el = document.getElementById(id);
          if (!el) return;
          if (anahtar === hedefEkran) {
            el.classList.remove('katman-kapali');
            el.classList.add('katman-acik');
          } else {
            el.classList.remove('katman-acik');
            el.classList.add('katman-kapali');
          }
        });

        if (hedefEkran === 'tournament') {
          turnuvaListesiniDoldur();
        } else if (hedefEkran === 'orbit') {
          oyunDurumu.orbitGecen = 0;
          const { gezegen } = aktifGezegenVeHedefleriAl();
          const etiket = document.getElementById('orbitGezegenEtiket');
          if (etiket) etiket.textContent = `${gezegen.ad} • Güneş Yörüngesi`;
        } else if (hedefEkran === 'rules') {
          const { gezegen, hedefMetni } = aktifGezegenVeHedefleriAl();
          const rozet = document.getElementById('kuralGezegenRozet');
          const hedefMetin = document.getElementById('kuralHedefMetin');
          if (rozet) rozet.textContent = `${gezegen.ad} • Bölüm ${oyunDurumu.bolumNo}`;
          if (hedefMetin) hedefMetin.textContent = hedefMetni;
        }

        tuvaliBoyutlandir();
      } catch (e) {
        oyunDurumu.aktifEkran = 'game';
        const gameEl = document.getElementById('ekranGame');
        if (gameEl) {
          gameEl.classList.remove('katman-kapali');
          gameEl.classList.add('katman-acik');
        }
      }
    }

    function ekranGecis(hedefEkran) {
      muzikMotoru.kilidiAcVeCal();
      showScreen(hedefEkran);
    }

    function gezegenSecimYap(idx) {
      try {
        muzikMotoru.kilidiAcVeCal();
        oyunDurumu.gezegenIdx = idx;
        for (let i = 0; i < 4; i++) {
          const kart = document.getElementById(`gezegenKart${i}`);
          if (!kart) continue;
          kart.className = i === idx
            ? 'lingo-btn py-2.5 px-3 rounded-2xl border-2 border-amber-300 bg-amber-500/25 text-left'
            : 'lingo-btn lingo-cam py-2.5 px-3 rounded-2xl text-left';
        }
      } catch (e) { hataKaydi(e); }
    }

    function turnuvaListesiniDoldur() {
      try {
        const kutu = document.getElementById('turnuvaSiralamaKutusu');
        if (!kutu) return;
        kutu.innerHTML = TURNUVA_LISTE.map(satir => `
          <div class="flex items-center justify-between px-2 py-1 rounded-xl border ${
            satir.ben
              ? 'bg-amber-500/20 border-amber-400/75 text-white font-black'
              : 'bg-slate-950/75 border-amber-200/15 text-amber-50/90 font-bold'
          }">
            <span class="truncate">
              <strong style="color:${satir.renk}">${satir.sira}.</strong> ${satir.ad} <span class="text-slate-400">(${satir.yorunge})</span>
            </span>
            <span class="font-black text-amber-300 ml-1">${satir.carpan}</span>
          </div>
        `).join('');
      } catch (e) { hataKaydi(e); }
    }

    function bosTahtaOlustur() {
      return Array.from({ length: SATIR }, () => Array(SUTUN).fill(null));
    }

    function torbaYenile() {
      const kopya = [...SEKIL_TIPLERI];
      for (let i = kopya.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [kopya[i], kopya[j]] = [kopya[j], kopya[i]];
      }
      oyunDurumu.torba.push(...kopya);
    }

    function parcaOlustur() {
      if (oyunDurumu.torba.length === 0) torbaYenile();
      const sekilTipi = oyunDurumu.torba.pop();
      const matris = SEKILLER[sekilTipi].map(r => [...r]);
      const { gezegen, hedefler } = aktifGezegenVeHedefleriAl();
      const havuz = [...gezegen.havuz];

      const [el1, el2] = Object.keys(hedefler);
      if (el1 && el2) {
        const say1 = oyunDurumu.ilerleme[el1] || 0;
        const say2 = oyunDurumu.ilerleme[el2] || 0;
        if (say1 + 1 < say2) havuz.push(el1, el1);
        else if (say2 + 1 < say1) havuz.push(el2, el2);
      }

      if (oyunDurumu.kirmiziAlarm) {
        havuz.push('N', 'N');
      }

      const element = havuz[Math.floor(Math.random() * havuz.length)];
      return {
        sekilTipi,
        matris,
        element,
        x: Math.floor((SUTUN - matris[0].length) / 2),
        y: 0
      };
    }
