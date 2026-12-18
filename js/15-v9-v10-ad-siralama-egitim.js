/* ColoniX — v9/v10: kullanıcı adı, sıralama, reklam akışı, kombo, istatistik
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* ===== v9: KULLANICI ADI, GERÇEKÇİ SIRALAMA, REKLAM AKIŞI, UZAY ARAYÜZÜ ===== */
(function () {

  /* 1) Gerçekçi kullanıcı adlarıyla sıralama */
  RAKIP.splice(0, RAKIP.length, ['zeynepx_', 9400], ['baris.kaya', 8700], ['luna_07', 7900], ['MertCan34', 7100], ['nebula_k', 6400], ['ayse.nur', 5600], ['kaptan_emre', 4900], ['mila.k', 4200], ['deniz_oz', 3500], ['berkay1905', 2900], ['jake_ruiz', 2300], ['selin.ky', 1700], ['orbit.tolga', 1200], ['yagmur_c', 800]);
  const _sl = siraListe; siraListe = function (b, p) { return _sl(b, p).map(x => x.ben ? Object.assign({}, x, { ad: v3.ad || 'Sen' }) : x); };

  /* 2) İlk açılışta kullanıcı adı */
  window.adKaydet = function () {
    const v = (document.getElementById('adInput').value || '').trim(), h = document.getElementById('adHata');
    if (!/^[A-Za-z0-9_.ğüşıöçĞÜŞİÖÇ]{3,14}$/.test(v)) { h.textContent = '3-14 karakter: harf, rakam, _ veya .'; return; }
    v3.ad = v; v3Yaz(); document.getElementById('adEkran').remove(); menuYenile(); toastGoster('🧑‍🚀 Hoş geldin, ' + v + '!');
  };
  if (!v3.ad) kasaEl.insertAdjacentHTML('beforeend', `<div id="adEkran" class="absolute inset-0 z-[80] flex flex-col items-center p-6 text-center" style="z-index:300;overflow-y:auto;background:radial-gradient(circle at 50% 30%,#2a1b6b,#04030d);gap:14px"><div style="margin-top:auto"></div><div style="font-size:64px">🧑‍🚀</div><div class="font-display" style="font-size:26px;font-weight:900;color:#fde68a">Kozmonot adın ne?</div><div style="font-size:13px;color:#bfdbfe">Bu isim düello ve paylaşımlarında görünür</div><input id="adInput" maxlength="14" autocomplete="off" autocapitalize="off" spellcheck="false" value="kozmonot${100 + Math.floor(Math.random() * 900)}"><div id="adHata" style="color:#fb7185;font-size:12px;min-height:16px"></div><button class="lingo-btn lingo-yesil font-display" style="width:100%;max-width:300px;padding:14px;border-radius:20px;font-weight:900;font-size:20px" onclick="adKaydet()">BAŞLA</button><div style="margin-bottom:auto"></div></div>`);
  { const ai = document.getElementById('adInput'); if (ai) ai.addEventListener('keydown', e => { if (e.key === 'Enter') adKaydet(); }); }

  /* 3) Kalan süreden devam: ikinci şans süreyi sıfırlamaz / uzatmaz (süre bittiyse 30 sn) */
  /* 4) Reklam akışı (test reklamı; gerçek reklam SDK'sı uygulama sürümünde bağlanır) */
  /* (eski sahte reklam tanımı burada idi; aşağıdaki gerçek akış tarafından tamamen ezildiği için kaldırıldı) */

  /* oyun içi: süre kutusuna dokun → reklam izle +30 sn (bölüm başına en çok 3) */
  const sk = document.getElementById('hudSure'), kutu = sk && sk.parentElement; let hakR = 0, sonBolum = -1;
  if (kutu) {
    kutu.insertAdjacentHTML('beforeend', '<span style="font-size:12px">🎬</span>'); kutu.style.cursor = 'pointer';
    kutu.addEventListener('click', () => {
      const d = oyunDurumu; if (d.aktifEkran !== 'game') return; if (sonBolum !== d.bolumNo) { sonBolum = d.bolumNo; hakR = 0; }
      if (hakR >= 3) return toastGoster('Bu bölümde reklam hakkın bitti', 'rose');
      reklamGoster('+30 SANİYE', () => { hakR++; d.kalanSure += 30; hudYenile(); toastGoster('⏱ +30 sn kazandın!', 'emerald'); }, 5);
    });
  }
  /* bölüm geçişlerinde ara reklam (Kozmik Geçiş sahiplerine yok) */
  bolumGecisKapi('ara-reklam', function (devam) { if (!(v3.gecis > Date.now()) && oyunDurumu.bolumNo % 2 === 0) reklamGoster('SPONSORLU', () => devam(), 5); else devam(); });

  /* 5) Uygulama arka plana gidince oyun duraklar; geri dönünce oyuncu "Devam" ile sürdürür
        (eskiden anında devam ediyor, düşen parçaya hazırlıksız yakalıyordu) */
  let oto = false;
  kasaEl.insertAdjacentHTML('beforeend', '<div id="devamEkran" class="katman-kapali absolute inset-0 z-[56] flex-col items-center justify-center" style="background:rgba(4,3,13,.82);gap:14px"><div class="font-display" style="font-size:26px;font-weight:900;color:#fcd34d">Duraklatıldı</div><button class="lingo-btn lingo-yesil" style="padding:14px 34px;border-radius:18px;font-weight:900;font-size:16px" onclick="devamEt()">▶ DEVAM</button><button class="lingo-btn" style="padding:11px 34px;border-radius:18px;font-weight:800;font-size:14px" onclick="devamEt();ayarlariAc()">⚙️ Ayarlar</button><button class="lingo-btn" style="padding:11px 34px;border-radius:18px;font-weight:800;font-size:14px" onclick="devamEt();ekranGecis(\'splash\')">⌂ Ana Menü</button></div>');
  window.oyunuDurdur = function () { const d = oyunDurumu; if (d.aktifEkran === 'game' && d.duraklatildi) { const uk = document.getElementById('uyariKart'); if (uk && uk.__dur) { uk.__dur = false; d.duraklatildi = false; }  const sk = document.getElementById('sisKat'); if (sk && sk.__dur) { sk.__dur = false; d.duraklatildi = false; } } /* uyarı kartının kendi duraklatması varsa oyuncu devralır */ if (d.aktifEkran !== 'game' || d.duraklatildi) return; d.duraklatildi = true; oto = true; const e = document.getElementById('devamEkran'); if (e) e.classList.replace('katman-kapali', 'katman-acik'); };
  window.devamEt = function () {
    const e = document.getElementById('devamEkran'); if (e) e.classList.replace('katman-acik', 'katman-kapali');
    if (oto) { oyunDurumu.duraklatildi = false; oto = false; }
  };
  document.addEventListener('visibilitychange', () => {
    const d = oyunDurumu;
    if (document.hidden && d.aktifEkran === 'game' && !d.duraklatildi) { d.duraklatildi = true; oto = true; }
    else if (!document.hidden && oto) {
      if (d.aktifEkran === 'game') { const e = document.getElementById('devamEkran'); if (e) e.classList.replace('katman-kapali', 'katman-acik'); }
      else { d.duraklatildi = false; oto = false; }
    }
  });
})();

/* ===== v10: HIZLI KOZMİK MÜZİK, KOMBO, REKLAM AKIŞI, EĞİTİM, REKOR/İSTATİSTİK ===== */
(function () {
  const T2 = Math.PI * 2, $ = i => document.getElementById(i), D = () => oyunDurumu;
  document.head.insertAdjacentHTML('beforeend', '<style>@keyframes kmb{0%{opacity:0;transform:scale(.5)}20%{opacity:1;transform:scale(1.15)}70%{opacity:1;transform:scale(1)}100%{opacity:0;transform:translateY(-30px)}}</style>');

  /* ---------- 1) MÜZİK: "Yıldız Geçidi" — La minör, oyun 146 BPM, akılda kalan 5 notalık ana tema ---------- */
  const CH = [[45, [57, 60, 64]], [41, [53, 57, 60]], [48, [55, 60, 64]], [43, [55, 59, 62]], [45, [57, 60, 64]], [41, [53, 57, 60]], [43, [55, 59, 62]], [40, [56, 59, 64]]];
  const MEL = [[[0, 76, 1], [1, 81, 2], [3, 79, 1], [4, 76, 2], [6, 72, 2]], [[0, 77, 1], [1, 81, 2], [3, 79, 1], [4, 77, 2], [6, 74, 2]], [[0, 76, 1], [1, 79, 2], [3, 84, 1], [4, 79, 2], [6, 76, 2]], [[0, 74, 1], [1, 79, 2], [3, 78, 1], [4, 74, 2], [6, 71, 2]], [[0, 76, 1], [1, 81, 2], [3, 79, 1], [4, 76, 2], [6, 72, 2]], [[0, 77, 1], [1, 81, 2], [3, 79, 1], [4, 77, 2], [6, 74, 2]], [[0, 74, 1], [1, 79, 2], [3, 78, 1], [4, 74, 2], [6, 71, 2]], [[0, 76, 1], [1, 80, 2], [3, 83, 1], [4, 80, 2], [6, 76, 2]]];
  function mzB(mod, cb) {
    const SR = 22050, menu = mod === 'menu', uf = v3.kuf && v3.kuf.muzik === 'ufuk', tr = uf ? -5 : 0, bpm = menu ? (uf ? 84 : 100) : (uf ? 128 : 146), b = 60 / bpm, e = b / 2, L = Math.round(32 * b * SR), buf = new Float32Array(L);
    const F = n => 440 * Math.pow(2, (n + tr - 69) / 12), jobs = [], add = (t0, d, fn) => jobs.push(() => { const n0 = Math.round(t0 * SR), n = Math.round(d * SR); for (let i = 0; i < n; i++) buf[(n0 + i) % L] += fn(i / SR); });
    const ld = (n, t0, d, v) => { const f = F(n); add(t0, d + .3, t => { const x = T2 * f * t; return v * Math.min(1, t * 250) * Math.exp(-t * 2.6 / Math.max(d, .25)) * (Math.sin(x) + .5 * Math.sin(2 * x + .5) + .28 * Math.sin(3 * x) + .15 * Math.sin(5 * x)); }); };
    const pad = (n, t0, d, v) => { const f = F(n), a = d * .3; add(t0, d, t => v * (t < a ? t / a : Math.max(0, (d - t) / (d - a))) * (Math.sin(T2 * f * 1.004 * t) + Math.sin(T2 * f * .996 * t) + .4 * Math.sin(T2 * 2 * f * t))); };
    const bs = (n, t0, d, v) => { const f = F(n); add(t0, d, t => v * Math.min(1, t * 300) * Math.exp(-3 * t / d) * (Math.sin(T2 * f * t) + .35 * Math.sin(T2 * 2 * f * t))); };
    const kick = (t0, v) => add(t0, .2, t => v * Math.exp(-t * 18) * Math.sin(T2 * (48 * t + 2.2 * (1 - Math.exp(-t * 28)))));
    const hat = (t0, v) => { let p = 0; add(t0, .05, t => { const r = Math.random() * 2 - 1, o = r - p; p = r; return v * o * Math.exp(-t * 90); }); };
    const clap = (t0, v) => add(t0, .14, t => v * (Math.random() * 2 - 1) * Math.exp(-t * 32));
    for (let br = 0; br < 8; br++) {
      const [bn, pn] = CH[br], t = br * 4 * b;
      pn.forEach(n => pad(n, t, 4 * b + .5, menu ? .06 : .04));
      MEL[br].forEach(([k, n, l]) => { ld(n, t + k * e, l * e, menu ? .17 : .15); if (br >= 4) ld(n + 12, t + k * e, l * e, .05); });
      if (menu) { bs(bn, t, 2 * b, .2); bs(bn, t + 2 * b, 2 * b, .16); for (let k = 0; k < 8; k++) ld(pn[[0, 1, 2, 1][k % 4]] + 12, t + k * e, e * 3, .045); }
      else {
        for (let k = 0; k < 8; k++) { const tt = t + k * e; bs(bn + (k % 4 === 3 ? 12 : 0), tt, e * .9, .2); if (k % 2 === 0) kick(tt, .42); else hat(tt, .07); if (k === 2 || k === 6) clap(tt, .12); }
        for (let k = 0; k < 16; k++) ld(pn[k % 3] + 12, t + k * b / 4, .18, .035);
      }
    }
    const slice = (list, done) => { const t0 = Date.now(); while (list.length && Date.now() - t0 < 25) list.shift()(); if (list.length) setTimeout(() => slice(list, done), 0); else done(); };
    const mix = () => {
      const dls = [[b * .75, .34], [.43, .28], [.67, .22]], R = dls.map(() => new Float32Array(L)), steps = [], out = new Float32Array(L);
      dls.forEach(([d, g], ri) => { const dl = Math.round(d * SR), z = R[ri]; for (let p = 0; p < 3; p++) for (let st = 0; st < L; st += 60000) steps.push(() => { for (let i = st; i < Math.min(L, st + 60000); i++) z[i] = buf[i] + g * z[(i - dl + L) % L]; }); });
      steps.push(() => { let pk = 0; for (let i = 0; i < L; i++) { out[i] = buf[i] * .6 + (R[0][i] + R[1][i] + R[2][i]) * .3; pk = Math.max(pk, Math.abs(out[i])); } for (let i = 0; i < L; i++) out[i] *= .85 / (pk || 1); });
      slice(steps, () => cb({ f: out, SR }));
    };
    slice(jobs, mix);
  }
  const SIL2 = wavUrl({ f: new Float32Array(800), SR: 8000 });
  ['menu', 'oyun'].forEach(k => { if (MA[k]) { if (MA[k].el) MA[k].el.pause(); if (MA[k].node) try { MA[k].node.stop(); } catch (e) { hataKaydi(e); } MA[k] = null; } });
  maHazirla = function (k) {
    if (MA[k]) return;
    const t = { s: { f: new Float32Array(1), SR: 8000 }, el: null, node: null, g: null, vol: 0, ready: false };
    try { t.el = new Audio(SIL2); t.el.loop = true; t.el.volume = 0; t.el.preload = 'auto'; t.el.onerror = () => { if (t.ready) t.el = null; }; } catch (e) { t.el = null; }
    MA[k] = t;
    mzB(k, s => { t.s = s; t.ready = true; if (t.el) { t.el.src = wavUrl(s); t.el.loop = true; t.el.load(); } if (k === 'menu') maHazirla('oyun'); });
  };
  maHazirla('menu'); if (MA.acik) maKilit();

  /* ---------- Kalıcı istatistik ---------- */
  const SK = 'kozmos_stat_v1'; let ST = { oyun: 0, kazan: 0, kayip: 0, sn: 0, rekPuan: 0, rekKombo: 0, rekBolum: 1, satir: 0, enHizli: 0 };
  try { Object.assign(ST, JSON.parse(localStorage.getItem(SK) || '{}')); } catch (e) { hataKaydi(e); }
  const stY = () => { try { localStorage.setItem(SK, JSON.stringify(ST)); } catch (e) { hataKaydi(e); } }; window.ST = ST; window.stY = stY;
  function rekor(p) { if (p > ST.rekPuan) { ST.rekPuan = p; if (p > 0) setTimeout(() => toastGoster('🏆 YENİ REKOR: ' + p + ' puan!', 'amber'), 700); return true; } return false; }

  /* ---------- 2) KOMBO ---------- */
  kasaEl.insertAdjacentHTML('beforeend', '<div id="komboEl" style="position:absolute;left:0;right:0;top:32%;z-index:35;text-align:center;pointer-events:none;opacity:0"></div>');
  const hp = $('hudAltin'); if (hp) hp.parentElement.insertAdjacentHTML('beforebegin', '<div class="sicak-cam rounded-xl px-2 py-1 flex items-center gap-1"><span class="text-xs">⭐</span><span id="hudPuan" class="text-xs font-black text-sky-200 tabular-nums">0</span></div>');
  const hudP = () => { const e = $('hudPuan'); if (e) e.textContent = D().oyunPuan || 0; };
  function komboGoster(k, p, sn) { try { KM.stinger(k); } catch (e) { hataKaydi(e); } if (window.__komboJuice) window.__komboJuice(k);
    const el = $('komboEl'); el.innerHTML = `<div class="font-display" style="font-size:${Math.min(54, 30 + k * 4)}px;font-weight:700;color:#F2B84B;text-shadow:0 2px 0 #0D1220">KOMBO x${k}!</div><div style="font-weight:900;color:#a5f3fc;font-size:16px">+${p} puan${sn ? ' • +' + sn + ' sn' : ''} • +${Math.min(10, k) * 2} ✦</div>`;
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = 'kmb 1.1s ease-out forwards';
  }
  satirOnce('kombo', function (ctx) {
    const d = D(), n = ctx.satirlar.length + ctx.sutunlar.length;
    if (!n) { d.kombo = 0; return; }
    d.kombo = (d.kombo || 0) + 1; const k = d.kombo, p = n * 100 + (k > 1 ? (k - 1) * 75 * n : 0), sn = k >= 3 ? Math.min(15, 3 * (k - 2)) : 0;
    d.oyunPuan = (d.oyunPuan || 0) + p; d.maxKombo = Math.max(d.maxKombo || 0, k); ST.satir += n; if (k > ST.rekKombo) ST.rekKombo = k;
    if (k >= 2) { d.altin += k >= 3 ? Math.min(ZORLUK.ekonomi.komboTavan, ZORLUK.ekonomi.komboAltin * (k - 2)) : 0; d.kalanSure += sn; komboGoster(k, p, sn); } else toastGoster('+' + p + ' puan', 'sky');
    hudP(); stY();
  });

  /* ---------- 3) REKLAM: gerçek AdMob (Capacitor) varsa onu, yoksa test reklamını kullanır ---------- */
  window.KOZMOS_ADS = { test: true, odul: 'ca-app-pub-3940256099942544/5224354917', ara: 'ca-app-pub-3940256099942544/1033173712' };
  async function nativeAd(A, tur) { // gerçek AdMob: eklenti v8 olay adları ('interstitialAdDismissed'…) ve eski adlar ('onInterstitialAdDismissed'…) ikisi de dinlenir
    if (window.KOZMOS_ENTEG_HAZIR && !(await window.KOZMOS_ENTEG_HAZIR())) throw new Error('reklam-hazir-degil'); // onay/izin/başlatma
    return new Promise(async (res, rej) => {
      let got = tur === 'ara', bitti = false, gosterildi = false; const hs = [], C = window.KOZMOS_ADS, odul = tur === 'odul';
      const off = () => { hs.forEach(h => h && h.remove && h.remove()); clearTimeout(zm); }, son = (ok, hata) => { if (bitti) return; bitti = true; off(); ok ? res(got) : rej(hata || new Error('nofill')); };
      const L = async (adlar, f) => { for (const n of adlar) { try { hs.push(await A.addListener(n, f)); } catch (e) { /* bu olay adı yok */ } } };
      const zm = setTimeout(() => { if (!gosterildi) son(false, new Error('zaman-asimi')); }, 25000); // yüklenemez/gösterilemezse arayüz asılı kalmasın
      try {
        if (odul) await L(['onRewardedVideoAdReward'], () => { got = true; });
        await L(odul ? ['onRewardedVideoAdShowed'] : ['interstitialAdShowed', 'onInterstitialAdShowed'], () => { gosterildi = true; clearTimeout(zm); });
        await L(odul ? ['onRewardedVideoAdDismissed'] : ['interstitialAdDismissed', 'onInterstitialAdDismissed'], () => son(true));
        await L(odul ? ['onRewardedVideoAdFailedToLoad', 'onRewardedVideoAdFailedToShow'] : ['interstitialAdFailedToLoad', 'interstitialAdFailedToShow', 'onInterstitialAdFailedToLoad', 'onInterstitialAdFailedToShow'], () => son(false));
        if (odul) { await A.prepareRewardVideoAd({ adId: C.odul, isTesting: C.test }); await A.showRewardVideoAd(); } // ödül YALNIZ 'onRewardedVideoAdReward' olayıyla verilir (dönüş değerine güvenilmez)
        else { await A.prepareInterstitial({ adId: C.ara, isTesting: C.test }); await A.showInterstitial(); }
      } catch (e) { son(false, e); }
    });
  }
  /* ---- Reklam hattı ----
     reklamGoster(baslik, cb, sn): REKLAM_ONCE kuralları (öncelik sırasıyla; f(ctx) 'atla' → ekranı göstermeden cb() çağır,
     'iptal' → ne gösterir ne cb çağırır) → reklamCekirdek (AdMob varsa o, yoksa test reklamı) → reklam bitince REKLAM_BITTI → cb.
     Katmanlar sarmaz: reklamOnce(ad, f, oncelik) / reklamBitti(ad, f) / reklamAtlandi(ad, f). ctx = { baslik, ara, cb, sn }.
     Öncelikler: 5 analitik isteği, 10 üretim koruması, 20 koloni dengesi, 30 v11 kuralları. Kural hatası kayda geçer, kural yok sayılır. */
  const REKLAM_ONCE = [], REKLAM_BITTI = [], REKLAM_ATLANDI = [];
  window.reklamOnce = (ad, f, oncelik = 50) => { REKLAM_ONCE.push([ad, f, oncelik]); REKLAM_ONCE.sort((a, b) => a[2] - b[2]); };
  window.reklamBitti = (ad, f) => { REKLAM_BITTI.push([ad, f]); };
  window.reklamAtlandi = (ad, f) => { REKLAM_ATLANDI.push([ad, f]); };
  window.__reklamAsamalari = () => ({ once: REKLAM_ONCE.map(x => x[0] + ':' + x[2]), bitti: REKLAM_BITTI.map(x => x[0]), atlandi: REKLAM_ATLANDI.map(x => x[0]) });
  window.reklamGoster = function (baslik, cb, sn) {
    const ctx = { baslik, cb, sn, ara: /^(REKLAM|SPONSORLU)$/.test(baslik) };
    for (const [ad, f] of REKLAM_ONCE) {
      let s; try { s = f(ctx); } catch (e) { hataKaydi(e, 'reklam-once:' + ad); }
      if (s === 'atla') { ctx.neden = ad; for (const [a2, g] of REKLAM_ATLANDI) { try { g(ctx); } catch (e) { hataKaydi(e, 'reklam-atlandi:' + a2); } } return cb && cb(); }
      if (s === 'iptal') return;
    }
    return reklamCekirdek(baslik, function () { for (const [ad, f] of REKLAM_BITTI) { try { f(ctx); } catch (e) { hataKaydi(e, 'reklam-bitti:' + ad); } } cb && cb(); }, sn);
  };
  let adOn = false;
  function reklamCekirdek(baslik, cb, sn) {
    if (adOn) return; const el = $('reklamSim'); if (!el) return cb && cb();
    const d = D(), tur = /^(REKLAM|SPONSORLU)$/.test(baslik) ? 'ara' : 'odul', A = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.AdMob, p = d.duraklatildi;
    adOn = true; d.duraklatildi = true;
    const bit = ok => { adOn = false; d.duraklatildi = p; if (ok) cb && cb(); else toastGoster('Reklam şu an gösterilemiyor, ödül verilmedi', 'rose'); };
    if (A) { nativeAd(A, tur).then(bit, () => bit(tur === 'ara')); return; }
    let s = sn || 5; const yaz = () => el.innerHTML = `<div style="font-size:60px">🎬</div><div class="font-display" style="font-size:22px;font-weight:900;color:#fcd34d">${baslik}</div><div style="font-size:12px;color:#93c5fd">Reklam (test)</div><div style="font-size:40px;font-weight:900">${s}</div>`;
    yaz(); el.classList.replace('katman-kapali', 'katman-acik');
    const iv = setInterval(() => { s--; if (s <= 0) { clearInterval(iv); el.classList.replace('katman-acik', 'katman-kapali'); bit(true); } else yaz(); }, 1000);
  }

  /* Oyun başı: sıfırla; önceki oyun bittiyse ara reklam (Kozmik Geçiş sahiplerine yok); ilk oyunda eğitim */
  baslatKanca('reklam-borcu-ve-egitim', _o => function () {
    const d = D();
    if (d.reklamBorc && !(v3.gecis > Date.now())) { d.reklamBorc = false; reklamGoster('REKLAM', () => oyunuHemenBaslat()); return; }
    d.reklamBorc = false; _o();
    if (d.aktifEkran === 'game') { d.kombo = 0; d.maxKombo = 0; d.oyunPuan = 0; d.t0 = Date.now(); d.devam = 0; d.devamAlt = 0; d.sayildi = false; hudP(); if (!v3.egitim) egitimAc(); }
  });
  ekranKanca('reklam-borcu-splash', _sh => function (h) {
    const d = D();
    if (h === 'splash' && d.reklamBorc && d.aktifEkran === 'blackhole' && !(v3.gecis > Date.now())) { d.reklamBorc = false; reklamGoster('REKLAM', () => _sh('splash')); return; }
    _sh(h);
  });

  /* Oyun bitişi (süre doldu / tahta doldu) */
  kayipOnce('istatistik', function () {
    const d = D(); if (d.aktifEkran === 'blackhole') return false;
    d.bitis = d.kalanSure <= 0 ? 'sure' : 'tavan'; d.reklamBorc = true;
    if (!d.sayildi) { d.sayildi = true; ST.oyun++; ST.kayip++; ST.sn += Math.round((Date.now() - (d.t0 || Date.now())) / 1000); rekor(d.oyunPuan || 0); stY(); }
  }, 30);
  kayipSonra('kayip-ekrani-metni', function () {
    const d = D();
    const b = document.querySelector('#karaDelikDugmeleri button[onclick="ikinciSansBaslat()"]');
    if (b) b.textContent = (d.devam || 0) >= 2 ? '🎬 Reklam hakkın bitti' : d.bitis === 'sure' ? '🎬 Reklam izle → +2 DAKİKA kazan' : '🎬 Reklam izle → İkinci şans';
    { const ga = document.querySelector('#karaDelikDugmeleri button[onclick="altinlaDevam()"]'), E = ZORLUK.ekonomi, n = d.devamAlt || 0; if (ga) { ga.textContent = n >= E.devamAltin.length ? '🪙 Altınla devam hakkı bitti' : `🪙 Altınla Devam Et (${E.devamAltin[n]})`; ga.style.opacity = n >= E.devamAltin.length ? .5 : 1; } }
    const nd = $('karaDelikNeden'); if (nd) nd.innerHTML += `<br><b style="color:#fde68a">⭐ ${d.oyunPuan || 0} puan • 🔥 en iyi kombo x${d.maxKombo || 0}</b>`;
  });
  ikinciSansBaslat = function () {
    const d = D(); muzikMotoru.kilidiAcVeCal();
    if ((d.devam || 0) >= 2) return toastGoster('Bu oyunda reklam hakkın bitti', 'rose');
    reklamGoster(d.bitis === 'sure' ? '+2 DAKİKA KAZAN' : 'İKİNCİ ŞANS', () => {
      d.devam = (d.devam || 0) + 1; d.reklamBorc = false;
      if (d.bitis !== 'sure') { const sil = Math.floor(SATIR / 2); d.izgara.splice(0, sil); for (let i = 0; i < sil; i++) d.izgara.unshift(Array(SUTUN).fill(null)); }
      d.sera = 0; d.farkliPatlamaSayisi = 0; d.kirmiziAlarm = false; kasaEl.classList.remove('kirmizi-alarm-ekran');
      d.kalanSure = d.bitis === 'sure' ? 120 : Math.max(d.kalanSure, 30);
      showScreen('game'); hudYenile(); toastGoster(d.bitis === 'sure' ? '⏱ +2 dakika kazandın!' : '✨ İkinci şans!', 'emerald');
    }, 5);
  };
  const _a = altinlaDevam;
  altinlaDevam = function () { const d = D(), a = d.altin; _a(); if (d.altin < a) { d.reklamBorc = false; if (d.bitis === 'sure') d.kalanSure = 120; } };

  /* ---------- 4) Bölüm sonu: ödülü reklamla ikiye katla ---------- */
  const yb = document.querySelector('#ekranYasam button[onclick="sonrakiGezegeneIlerle()"]');
  if (yb) { const row = yb.parentElement; row.style.flexWrap = 'wrap'; row.insertAdjacentHTML('afterbegin', '<button id="btnIki" type="button" onclick="odulIki()" class="lingo-btn lingo-altin" style="flex:1 0 100%;padding:12px;border-radius:18px;font:900 14px \'Space Grotesk\'">🎬 Ödülü reklamla 2× yap</button>'); }
  window.odulIki = function () {
    const d = D(), s = d.sira; if (!s || d.iki) return;
    reklamGoster('ÖDÜLÜ 2× YAP', () => {
      d.iki = true; const a = s.altin || 0, k = s.kazanc || 0; d.altin += a; v3.puan += k; d.oyunPuan += k; ST.rekPuan = Math.max(ST.rekPuan, d.oyunPuan);
      s.altin = a * 2; s.kazanc = k * 2; v3Yaz(); stY(); ayarlariYaz(muzikMotoru.ayarlar); hudYenile();
      const b = $('btnIki'); b.textContent = `✓ 2× alındı: +${a} ✦  +${k} puan`; b.disabled = true; b.style.opacity = .6; toastGoster('🎁 Ödül ikiye katlandı!', 'emerald');
    }, 5);
  };
  yasamKanca('reklam-ve-rekor', _y => function () {
    const d = D(); if (d.aktifEkran === 'life') return;
    const sn = Math.round((Date.now() - (d.t0 || Date.now())) / 1000); v3.puan += d.oyunPuan || 0; _y();
    d.oyunPuan = (d.oyunPuan || 0) + (d.sira ? d.sira.kazanc : 0); d.iki = false;
    if (!d.sayildi) { d.sayildi = true; ST.oyun++; ST.kazan++; ST.sn += sn; ST.rekBolum = Math.max(ST.rekBolum, d.bolumNo); if (!ST.enHizli || sn < ST.enHizli) ST.enHizli = sn; rekor(d.oyunPuan); stY(); }
    const b = $('btnIki'); if (b && d.sira) { b.disabled = false; b.style.opacity = 1; b.textContent = `🎬 Ödülü reklamla 2× yap (+${d.sira.altin} ✦  +${d.sira.kazanc} puan)`; }
  });

  /* ---------- 5) Kısa ilk oyun eğitimi ---------- */
  const EG = [['🎯', 'Hedef', 'Üstteki iki elementi topla: satırı ya da sütunu doldurup patlat. Sayaçlar dolunca bölüm biter!'], ['👆', 'Kontroller', 'Kaydır = sağa/sola, dokun = döndür, aşağı çek = hızlı indir. ⇄ TUT parçayı saklar.'], ['🔥', 'Kombo', 'Üst üste patlatırsan KOMBO! Her kombo ekstra puan, ✦ altın ve süre kazandırır.'], ['⏱', 'Süre & Sera', 'Süre bitmeden hedefi tamamla. Hedef dışı elementler sera dengesini bozar; tahta dolarsa kara delik seni çeker!']];
  kasaEl.insertAdjacentHTML('beforeend', '<div id="egitimEl" class="katman-kapali absolute inset-0 z-[54] flex-col justify-end p-4" style="background:rgba(4,3,13,.72)"></div>');
  let ei = 0;
  function egYaz() { const [s, t, m] = EG[ei]; $('egitimEl').innerHTML = `<div class="sicak-cam" style="border-radius:24px;padding:18px;text-align:center;margin-bottom:70px"><div style="font-size:52px">${s}</div><div style="font:900 24px 'Unbounded';color:#fcd34d">${t}</div><div style="font-size:15px;font-weight:700;line-height:1.4;margin:8px 0 12px">${m}</div><div style="color:#7dd3fc;font-size:12px;font-weight:800;margin-bottom:8px">${ei + 1} / ${EG.length}</div><button class="lingo-btn lingo-yesil" style="width:100%;padding:13px;border-radius:18px;font:900 18px 'Unbounded'" onclick="egitimIleri()">${ei < EG.length - 1 ? 'SONRAKİ ▶' : 'OYNA 🚀'}</button><button style="margin-top:8px;font-size:12px;color:#bfdbfe;font-weight:800" onclick="egitimBit()">Atla</button></div>`; }
  window.egitimAc = function () { ei = 0; D().duraklatildi = true; egYaz(); $('egitimEl').classList.replace('katman-kapali', 'katman-acik'); };
  window.egitimIleri = function () { if (ei < EG.length - 1) { ei++; egYaz(); } else egitimBit(); };
  window.egitimBit = function () { v3.egitim = 1; v3Yaz(); $('egitimEl').classList.replace('katman-acik', 'katman-kapali'); D().duraklatildi = false; };

  /* ---------- 6) Rekor & istatistik ekranı ---------- */
  kasaEl.insertAdjacentHTML('beforeend', '<div id="istatEkran" class="katman-kapali absolute inset-0 z-[56] flex-col p-4 overflow-y-auto" style="background:radial-gradient(circle at 50% 10%,#2a1b6b,#04030d)"></div>');
  window.istatAc = function () {
    const f = (a, b) => `<div class="sicak-cam" style="border-radius:16px;padding:12px;text-align:center"><div style="font:900 24px 'Unbounded';color:#fcd34d">${b}</div><div style="font-size:11px;color:#bfdbfe;font-weight:700">${a}</div></div>`;
    const dk = s => s >= 3600 ? Math.floor(s / 3600) + ' sa ' + Math.floor(s % 3600 / 60) + ' dk' : Math.floor(s / 60) + ' dk ' + s % 60 + ' sn';
    $('istatEkran').innerHTML = `<h2 class="font-display" style="font-size:26px;font-weight:900;text-align:center;margin-bottom:10px">📊 Rekorlar & İstatistik</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${f('🏆 Rekor puan', ST.rekPuan)}${f('🔥 En uzun kombo', 'x' + ST.rekKombo)}${f('🪐 En yüksek bölüm', ST.rekBolum)}${f('⚡ En hızlı bölüm', ST.enHizli ? ST.enHizli + ' sn' : '-')}${f('🎮 Oynanan oyun', ST.oyun)}${f('✅ Kazanma oranı', ST.oyun ? Math.round(ST.kazan / ST.oyun * 100) + '%' : '-')}${f('💥 Patlatılan hat', ST.satir)}${f('⏳ Toplam süre', dk(ST.sn))}${f('🧪 Elementler', v3.kesif.length + '/118')}${f('🚀 Yörünge sırası', '#' + siraNo(D().bolumNo, v3.puan))}</div><button class="lingo-btn lingo-altin" style="margin-top:14px;padding:12px;border-radius:18px;font-weight:900" onclick="istatKapat();egitimAc()">❓ Eğitimi tekrar izle</button><button class="lingo-btn lingo-yesil" style="margin-top:10px;padding:14px;border-radius:18px;font:900 18px 'Unbounded'" onclick="istatKapat()">TAMAM</button>`;
    $('istatEkran').classList.replace('katman-kapali', 'katman-acik');
  };
  window.istatKapat = () => $('istatEkran').classList.replace('katman-acik', 'katman-kapali');
  const sp = document.querySelector('#ekranSplash .pill'); if (sp) sp.insertAdjacentHTML('beforebegin', '<button onclick="istatAc()" class="pill">📊 İstatistik</button>');
})();
