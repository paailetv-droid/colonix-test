/* ColoniX — Taş çizimi, tahta, sıradaki parça, nebula, HUD
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */

    function kristalTasCiz(ctx, x, y, boyut, elAnahtari, alfa = 1) {
      const def = ELEMENTLER[elAnahtari] || ELEMENTLER.O;
      const pay = 1.6;
      const bx = x + pay;
      const by = y + pay;
      const bs = Math.max(4, boyut - pay * 2);
      const kavis = 7;

      ctx.save();
      ctx.globalAlpha = alfa;

      const grad = ctx.createLinearGradient(bx, by, bx + bs, by + bs);
      grad.addColorStop(0, def.ust);
      grad.addColorStop(0.52, def.orta);
      grad.addColorStop(1, def.alt);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(bx, by, bs, bs, kavis);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.beginPath();
      ctx.moveTo(bx + 2, by + 2);
      ctx.lineTo(bx + bs - 2, by + 2);
      ctx.lineTo(bx + bs * 0.52, by + bs * 0.46);
      ctx.lineTo(bx + 2, by + bs * 0.65);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 254, 240, 0.48)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx + 0.8, by + 0.8, bs - 1.6, bs - 1.6, Math.max(2, kavis - 1));
      ctx.stroke();

      ctx.fillStyle = def.yazi;
      ctx.font = `800 ${Math.max(10, Math.floor(bs * 0.48))}px "Unbounded", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(def.simge, bx + bs / 2, by + bs / 2 + 1);

      ctx.restore();
    }

    function karanlikMaddeIziCiz(ctx, x, y, boyut) {
      const pay = 2;
      const bx = x + pay;
      const by = y + pay;
      const bs = Math.max(4, boyut - pay * 2);

      ctx.save();
      ctx.fillStyle = 'rgba(139, 92, 246, 0.20)';
      ctx.beginPath();
      ctx.roundRect(bx, by, bs, bs, 6);
      ctx.fill();

      ctx.strokeStyle = 'rgba(196, 181, 253, 0.72)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 2.5]);
      ctx.beginPath();
      ctx.roundRect(bx + 1, by + 1, bs - 2, bs - 2, 5);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    function oyunTahtasiCiz(dt) {
      const w = tahtaKanvas.width;
      const h = tahtaKanvas.height;
      const cw = w / SUTUN;
      const ch = h / SATIR;
      const tasBoyutu = Math.min(cw, ch);

      tahtaCtx.clearRect(0, 0, w, h);

      if (oyunDurumu.kirmiziAlarm) {
        tahtaCtx.fillStyle = 'rgba(244, 63, 94, 0.14)';
        tahtaCtx.fillRect(0, 0, w, h);
      }

      if (oyunDurumu.aktifParca && !oyunDurumu.duraklatildi) {
        const p = oyunDurumu.aktifParca;
        for (let c = 0; c < p.matris[0].length; c++) {
          let sütundaVar = false;
          for (let r = 0; r < p.matris.length; r++) {
            if (p.matris[r][c]) sütundaVar = true;
          }
          if (sütundaVar) {
            tahtaCtx.fillStyle = 'rgba(251, 191, 36, 0.04)';
            tahtaCtx.fillRect((p.x + c) * cw, 0, cw, h);
          }
        }
      }

      tahtaCtx.strokeStyle = window.__temaCizgi || 'rgba(253, 230, 138, 0.11)';
      tahtaCtx.lineWidth = 1;
      for (let c = 1; c < SUTUN; c++) {
        tahtaCtx.beginPath();
        tahtaCtx.moveTo(c * cw, 0);
        tahtaCtx.lineTo(c * cw, h);
        tahtaCtx.stroke();
      }
      for (let r = 1; r < SATIR; r++) {
        tahtaCtx.beginPath();
        tahtaCtx.moveTo(0, r * ch);
        tahtaCtx.lineTo(w, r * ch);
        tahtaCtx.stroke();
      }

      if (oyunDurumu.meteorUyari) {
        const mX = oyunDurumu.meteorUyari.sutun * cw;
        tahtaCtx.fillStyle = 'rgba(251, 191, 36, 0.22)';
        tahtaCtx.fillRect(mX, 0, cw, h);
        tahtaCtx.strokeStyle = 'rgba(254, 240, 138, 0.92)';
        tahtaCtx.lineWidth = 2;
        tahtaCtx.strokeRect(mX, 0, cw, h);
      }

      if (oyunDurumu.kalkanAktif) {
        tahtaCtx.fillStyle = 'rgba(52, 211, 153, 0.22)';
        tahtaCtx.fillRect(0, 0, w, 7);
      }

      for (let r = 0; r < SATIR; r++) {
        for (let c = 0; c < SUTUN; c++) {
          const el = oyunDurumu.izgara[r][c];
          if (el === TAS) tasEngelCiz(tahtaCtx, c * cw, r * ch, tasBoyutu); else if (el) kristalTasCiz(tahtaCtx, c * cw, r * ch, tasBoyutu, el, 1);
        }
      }

      if (oyunDurumu.aktifParca && !oyunDurumu.duraklatildi) {
        const p = oyunDurumu.aktifParca;
        const gy = karanlikMaddeYBul();

        for (let r = 0; r < p.matris.length; r++) {
          for (let c = 0; c < p.matris[r].length; c++) {
            if (!p.matris[r][c]) continue;
            karanlikMaddeIziCiz(tahtaCtx, (p.x + c) * cw, (gy + r) * ch, tasBoyutu);
            kristalTasCiz(tahtaCtx, (p.x + c) * cw, (p.y + r) * ch, tasBoyutu, p.element, 1);
          }
        }
        tepkimeRozetiCiz(p, cw, ch, w);
      }

      for (let i = oyunDurumu.firlatIzleri.length - 1; i >= 0; i--) {
        const tr = oyunDurumu.firlatIzleri[i];
        tr.y -= 540 * dt;
        tr.omur -= dt;
        if (tr.omur <= 0) {
          oyunDurumu.firlatIzleri.splice(i, 1);
          continue;
        }
        tahtaCtx.save();
        tahtaCtx.globalAlpha = tr.omur / 0.45;
        tahtaCtx.strokeStyle = tr.renk;
        tahtaCtx.lineWidth = 3;
        tahtaCtx.beginPath();
        tahtaCtx.moveTo(tr.x, tr.y);
        tahtaCtx.lineTo(tr.x, tr.y + 42);
        tahtaCtx.stroke();
        tahtaCtx.restore();
      }

      for (let i = oyunDurumu.parcaciklar.length - 1; i >= 0; i--) {
        const pt = oyunDurumu.parcaciklar[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.omur -= dt;
        if (pt.omur <= 0) {
          oyunDurumu.parcaciklar.splice(i, 1);
          continue;
        }
        tahtaCtx.save();
        tahtaCtx.globalAlpha = Math.max(0, pt.omur / pt.maksOmur);
        tahtaCtx.fillStyle = pt.renk;
        tahtaCtx.beginPath();
        tahtaCtx.arc(pt.x, pt.y, pt.boyut, 0, Math.PI * 2);
        tahtaCtx.fill();
        tahtaCtx.restore();
      }
    }

    /* Yabancı parça hedefle tepkimeye girerse parçanın üstünde rozet: "Oksit +150 puan" */
    function tepkimeRozetiCiz(p, cw, ch, w) {
      if (!window.__tepkimeIpucu) return;
      if (p._ipucuEl !== p.element) { p._ipucuEl = p.element; p._ipucu = window.__tepkimeIpucu(p.element, Object.keys(aktifGezegenVeHedefleriAl().hedefler)); }
      const ip = p._ipucu; if (!ip) return;
      const metin = ip.ad + ' ' + ip.etiket, fs = Math.max(11, Math.round(ch * 0.4));
      tahtaCtx.save();
      tahtaCtx.font = `800 ${fs}px Figtree, Inter, sans-serif`;
      const gen = Math.ceil(tahtaCtx.measureText(metin).width) + fs, yuk = Math.round(fs * 1.5);
      const merkez = (p.x + p.matris[0].length / 2) * cw;
      const x = Math.max(2, Math.min(w - gen - 2, merkez - gen / 2));
      let y = p.y * ch - yuk - 4; if (y < 2) y = (p.y + p.matris.length) * ch + 4;
      tahtaCtx.fillStyle = '#2ee6a8';
      tahtaCtx.beginPath(); tahtaCtx.roundRect(x, y, gen, yuk, yuk / 2); tahtaCtx.fill();
      tahtaCtx.fillStyle = '#04281c'; tahtaCtx.textAlign = 'center'; tahtaCtx.textBaseline = 'middle';
      tahtaCtx.fillText(metin, x + gen / 2, y + yuk / 2 + 1);
      tahtaCtx.restore();
    }

    function siradakiParcaCiz() {
      siradakiCtx.clearRect(0, 0, siradakiTuval.width, siradakiTuval.height);
      const p = oyunDurumu.sonrakiParca;
      if (!p) return;
      const bs = 8;
      const pw = p.matris[0].length * bs;
      const ph = p.matris.length * bs;
      const ox = (siradakiTuval.width - pw) / 2;
      const oy = (siradakiTuval.height - ph) / 2;

      for (let r = 0; r < p.matris.length; r++) {
        for (let c = 0; c < p.matris[r].length; c++) {
          if (p.matris[r][c]) {
            kristalTasCiz(siradakiCtx, ox + c * bs, oy + r * bs, bs, p.element, 1);
          }
        }
      }
      siradakiRozetGuncelle(p);
    }

    /* Sıradaki parça hedefle tepkimeye girecekse "Sıradaki" etiketi yeşil rozete döner (yerleşim kaymaz) */
    function siradakiRozetGuncelle(p) {
      const et = document.getElementById('siradakiEtiket'); if (!et) return;
      let ip = null;
      if (p && window.__tepkimeIpucu) {
        if (p._ipucuEl !== p.element) { p._ipucuEl = p.element; p._ipucu = window.__tepkimeIpucu(p.element, Object.keys(aktifGezegenVeHedefleriAl().hedefler)); }
        ip = p._ipucu;
      }
      const yeni = ip ? ip.ad : 'Sıradaki';
      if (et.textContent === yeni) return;
      et.textContent = yeni; et.title = ip ? ip.ad + ' ' + ip.etiket : '';
      if (ip) { et.style.cssText = 'font-size:11px;font-weight:800;background:#2ee6a8;color:#04281c;border-radius:9px;padding:0 6px;max-width:64px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'; }
      else et.style.cssText = 'font-size:11px';
    }

    const yildizlar = Array.from({ length: 65 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.4,
      faz: Math.random() * Math.PI * 2
    }));

    function nebulaArkaPlaniCiz(sn) {
      const w = nebulaKanvas.width;
      const h = nebulaKanvas.height;
      nebulaCtx.clearRect(0, 0, w, h);

      const g = GEZEGENLER[oyunDurumu.gezegenIdx] || GEZEGENLER[0];

      const bulut1 = nebulaCtx.createRadialGradient(w * 0.22, h * 0.24, 10, w * 0.22, h * 0.24, w * 0.65);
      bulut1.addColorStop(0, 'rgba(139, 92, 246, 0.22)');
      bulut1.addColorStop(0.5, 'rgba(245, 158, 11, 0.08)');
      bulut1.addColorStop(1, 'rgba(9, 7, 22, 0)');
      nebulaCtx.fillStyle = bulut1;
      nebulaCtx.fillRect(0, 0, w, h);

      const bulut2 = nebulaCtx.createRadialGradient(w * 0.82, h * 0.68, 10, w * 0.82, h * 0.68, w * 0.6);
      bulut2.addColorStop(0, 'rgba(251, 146, 60, 0.14)');
      bulut2.addColorStop(0.55, 'rgba(79, 70, 229, 0.12)');
      bulut2.addColorStop(1, 'rgba(9, 7, 22, 0)');
      nebulaCtx.fillStyle = bulut2;
      nebulaCtx.fillRect(0, 0, w, h);

      for (const y of yildizlar) {
        const parlaklik = 0.25 + 0.55 * Math.sin(sn * 1.5 + y.faz);
        nebulaCtx.fillStyle = `rgba(254, 249, 195, ${parlaklik})`;
        nebulaCtx.beginPath();
        nebulaCtx.arc(y.x * w, y.y * h, y.r, 0, Math.PI * 2);
        nebulaCtx.fill();
      }

      // Lingo tarzı arka plan gezegenleri (saat kulesi yerine gezegenler)
      const px = w * 0.80;
      const py = h * 0.26 + Math.sin(sn * 0.6) * 5;
      nebulaCtx.fillStyle = g.anaRenk;
      nebulaCtx.globalAlpha = 0.36;
      nebulaCtx.beginPath();
      nebulaCtx.arc(px, py, 34, 0, Math.PI * 2);
      nebulaCtx.fill();

      nebulaCtx.strokeStyle = 'rgba(253, 230, 138, 0.35)';
      nebulaCtx.lineWidth = 2;
      nebulaCtx.beginPath();
      nebulaCtx.ellipse(px, py, 52, 14, -0.25, 0, Math.PI * 2);
      nebulaCtx.stroke();
      nebulaCtx.globalAlpha = 1;
    }

    function hudYenile() {
      try {
        const { gezegen, hedefler } = aktifGezegenVeHedefleriAl();
        document.getElementById('hudGezegenAd').textContent = window.__duel ? 'Düello' : `Bölüm ${oyunDurumu.bolumNo}${ZORLUK.sonBolum ? '/' + ZORLUK.sonBolum : ''}`;
        { const sr = document.getElementById('sureReklam'); if (sr) sr.style.display = window.__duel ? 'none' : ''; }
        document.getElementById('hudAltin').textContent = oyunDurumu.altin;
        document.getElementById('splashAltin').textContent = oyunDurumu.altin;
        document.getElementById('splashBolum').textContent = oyunDurumu.bolumNo;

        const hedefKutusu = document.getElementById('hudHedefler');
        hedefKutusu.style.gap = window.__duel ? '4px' : '12px';
        hedefKutusu.innerHTML = Object.entries(hedefler).map(([elKey, hedef]) => {
          const def = ELEMENTLER[elKey] || ELEMENTLER.O;
          const mevcut = oyunDurumu.ilerleme[elKey] || 0;
          const oran = Math.min(100, Math.round((mevcut / hedef) * 100));
          const bitti = mevcut >= hedef;
          if (window.__duel) return `<div class="hedef" style="gap:${Object.keys(hedefler).length > 2 ? 2 : 5}px"><span class="tile" style="${blokStil(elKey)};flex:none${Object.keys(hedefler).length > 2 ? ';width:24px;height:24px;font-size:11px' : ''}"><small>${TUM_EL.indexOf(elKey) + 1}</small>${def.simge}</span><div class="nm tabular-nums"${Object.keys(hedefler).length > 2 ? ' style="font-size:12px"' : ''}>${mevcut}</div></div>`; // düelloda sayı hedefi yok, toplanan görünür
          return `<div class="hedef"><span class="tile" style="${blokStil(elKey)}"><small>${TUM_EL.indexOf(elKey) + 1}</small>${def.simge}</span><div style="flex:1;min-width:0"><div class="nm tabular-nums">${mevcut}<span>/${hedef}</span></div><div class="bar"><i style="width:${oran}%;background:${bitti ? 'var(--ion)' : def.ust}"></i></div></div></div>`;
        }).join('');

        const ibreYuzde = Math.min(96, Math.max(4, oyunDurumu.sera));
        document.getElementById('hudSeraIbre').style.left = `${ibreYuzde}%`;
        const seraMetin = document.getElementById('hudSeraMetin');

        tahtaCerceve.classList.remove('cerceve-guvenli', 'cerceve-uyari', 'cerceve-tehlike');
        if (oyunDurumu.kirmiziAlarm || oyunDurumu.sera >= 65) {
          tahtaCerceve.classList.add('cerceve-tehlike');
          kasaEl.classList.add('kirmizi-alarm-ekran');
          seraMetin.textContent = `${window.dilAl && dilAl() === 'en' ? 'Danger!' : 'Tehlike!'} %${Math.max(0, Math.round(100 - oyunDurumu.sera))}`;
          seraMetin.style.color = 'var(--neb)';
        } else if (oyunDurumu.sera >= 35) {
          tahtaCerceve.classList.add('cerceve-uyari');
          seraMetin.textContent = `${window.dilAl && dilAl() === 'en' ? 'Unstable' : 'Dengesiz'} %${Math.round(100 - oyunDurumu.sera)}`;
          seraMetin.style.color = 'var(--sun)';
        } else {
          tahtaCerceve.classList.add('cerceve-guvenli');
          seraMetin.textContent = `${window.dilAl && dilAl() === 'en' ? 'Safe' : 'Güvenli'} %${Math.round(100 - oyunDurumu.sera)}`;
          seraMetin.style.color = 'var(--ion)';
        }

        { const sb = document.querySelector('.sera-bar'); if (sb) sb.classList.toggle('sera-kritik', oyunDurumu.sera >= 70); }
        const kalkanYazi = document.getElementById('txtKalkan');
        if (window.__duel) {
          kalkanYazi.textContent = oyunDurumu.kalkanAktif ? 'Kalkan açık' : 'Kalkan';
        } else if (oyunDurumu.kalkanAktif) {
          kalkanYazi.textContent = 'Kalkan KURULU';
        } else {
          kalkanYazi.textContent = oyunDurumu.kalkanHak > 0 ? `Kalkan (${oyunDurumu.kalkanHak})` : 'Kalkan (+Reklam)';
        }

        const kdYazi = document.getElementById('txtKaraDelik');
        kdYazi.textContent = oyunDurumu.karaDelikHak > 0 ? `Kara Delik (${oyunDurumu.karaDelikHak})` : 'Kara Delik (+Reklam)';

        siradakiParcaCiz();
        ayarDugmeleriniGuncelle();
      } catch (e) { hataKaydi(e); }
    }

    function ayarDugmeleriniGuncelle() {
      try {
        const a = muzikMotoru.ayarlar;
        const boya = (id, acik) => {
          const el = document.getElementById(id);
          if (!el) return;
          el.textContent = acik ? 'Açık' : 'Kapalı';
          el.className = acik
            ? 'lingo-btn lingo-yesil px-3.5 py-1.5 rounded-xl text-xs font-black'
            : 'lingo-btn lingo-cam px-3.5 py-1.5 rounded-xl text-xs font-black text-slate-300';
        };
        boya('ayarBtnMuzik', a.muzik);
        boya('ayarBtnEfekt', a.efekt);
        boya('ayarBtnRahat', a.rahat);

        const splashMetin = document.getElementById('splashMuzikYazi');
        const splashIkon = document.getElementById('splashMuzikIkon');
        if (splashMetin) splashMetin.textContent = a.muzik ? 'Müzik: Açık' : 'Müzik: Kapalı';
        if (splashIkon) splashIkon.textContent = a.muzik ? '🎵' : '🔇';

        const hudMuzik = document.getElementById('btnHudMuzik');
        if (hudMuzik) hudMuzik.textContent = a.muzik ? '🎵' : '🔇';
      } catch (e) { hataKaydi(e); }
    }

    function tuvaliBoyutlandir() {
      try {
        const kw = kasaEl ? kasaEl.clientWidth : window.innerWidth;
        const kh = kasaEl ? kasaEl.clientHeight : window.innerHeight;

        nebulaKanvas.width = kw;
        nebulaKanvas.height = kh;
        turnuvaTuval.width = kw;
        turnuvaTuval.height = kh;
        yorungeTuval.width = kw;
        yorungeTuval.height = kh;
        karaDelikTuval.width = kw;
        karaDelikTuval.height = kh;
        yasamTuval.width = kw;
        yasamTuval.height = kh;

        const alan = document.getElementById('tahtaAlani');
        if (alan && alan.clientWidth > 0 && alan.clientHeight > 0) {
          const maxGenislik = alan.clientWidth - 8;
          const maxYukseklik = alan.clientHeight - 8;
          const oran = SUTUN / SATIR;

          let tahtaW = maxGenislik;
          let tahtaH = tahtaW / oran;
          if (tahtaH < maxYukseklik) tahtaH = Math.min(maxYukseklik, tahtaH * 1.2); // boş dikey alanı kullan: hücreler biraz uzar (en çok %20)
          if (tahtaH > maxYukseklik) {
            tahtaH = maxYukseklik;
            tahtaW = Math.min(maxGenislik, tahtaH * oran);
          }

          tahtaCerceve.style.width = `${Math.floor(tahtaW)}px`;
          tahtaCerceve.style.height = `${Math.floor(tahtaH)}px`;
          tahtaKanvas.width = Math.max(160, Math.floor(tahtaW));
          tahtaKanvas.height = Math.max(240, Math.floor(tahtaW / oran)); // çizim kare hücreli kalır; ekranda dikey uzar (CSS)
        }
      } catch (e) { hataKaydi(e); }
    }

/* Sera dengesi: yabancı madde uyarısı (kırmızı çentik + sarsıntı + kısa etiket) */
(function () {
  document.head.insertAdjacentHTML('beforeend', '<style>.sera-bar.sera-sars{animation:seraSars .4s}@keyframes seraSars{0%,100%{transform:none}20%{transform:translateX(-3px)}40%{transform:translateX(3px)}60%{transform:translateX(-2px)}80%{transform:translateX(2px)}}.sera-bar.sera-kritik{animation:seraKrit .8s infinite}@keyframes seraKrit{50%{box-shadow:0 0 10px 2px rgba(248,113,113,.85)}}.sera-bar .sera-iz{position:absolute;top:0;bottom:0;background:#ff3b3b;box-shadow:0 0 8px #ff3b3b;pointer-events:none;animation:seraIz 1.3s forwards}@keyframes seraIz{0%,40%{opacity:1}100%{opacity:0}}.sera-et{position:absolute;right:0;top:-16px;font:800 12px Figtree,system-ui;color:#fecaca;text-shadow:0 1px 4px #000;pointer-events:none;animation:seraEt 1.5s forwards}@keyframes seraEt{0%{opacity:0;transform:translateY(6px)}15%,70%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-4px)}}</style>');
  window.seraBozuldu = function (d) {
    try {
      const sb = document.querySelector('.sera-bar'); if (!sb || d < 1) return;
      const yeni = Math.min(100, Math.max(0, oyunDurumu.sera)), iz = document.createElement('div'); iz.className = 'sera-iz'; iz.style.left = Math.max(0, yeni - d) + '%'; iz.style.width = Math.max(2, d) + '%'; sb.appendChild(iz); setTimeout(() => iz.remove(), 1400);
      sb.classList.remove('sera-sars'); void sb.offsetWidth; sb.classList.add('sera-sars');
      const kap = sb.parentElement; kap.style.position = 'relative'; const et = document.createElement('div'); et.className = 'sera-et'; et.textContent = `−%${d} ${window.dilAl && dilAl() === 'en' ? 'Foreign matter' : 'Yabancı madde'}`; kap.appendChild(et); setTimeout(() => et.remove(), 1600);
      muzikMotoru.titret([30, 30, 30]);
    } catch (e) { hataKaydi(e); }
  };
})();
