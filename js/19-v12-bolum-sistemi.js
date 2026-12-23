/* ColoniX — v12: bölüm sistemi, kademeli zorluk
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* =====================================================================
   v12 — BÖLÜM SİSTEMİ: her bölüm rastgele element çifti, kademeli zorluk
   ===================================================================== */
(function () {
  const sh = a => { const k = [...a]; for (let i = k.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [k[i], k[j]] = [k[j], k[i]]; } return k; };
  // v23: [bölüm üst sınırı, yabancı payı (%), yabancı tür sayısı]
  const kademe = b => ZORLUK.yabanci.find(k => Math.max(b, window.__kademeHepsi ? 10 : 0) <= k[0]); // test bayrağı: kademesiz eski yoğunluk (≈%18, 2 tür) // [bölüm üst sınırı, yabancı payı %, tür sayısı] — js/00-zorluk.js
  window.zorlukAd = b => b <= 2 ? 'Kolay' : b <= 5 ? 'Rahat' : b <= 10 ? 'Orta' : b <= 20 ? 'Zor' : 'Uzman';
  // süre: tahmini parça sayısı x parça başına saniye x pay (v23: kısa ama adil)
  const sureHesapla = b => {
    if (ZORLUK.sure.bas) return Math.round(Math.min(ZORLUK.sure.tavan, ZORLUK.sure.bas + ZORLUK.sure.artis * (b - 1)) / 5) * 5; // standart: düzenli, yavaş artan süre
    const Z = ZORLUK.sure, es = hedefEsigiHesapla(b), tpp = Math.max(Z.tppTaban, Z.tppBas - Z.tppDusus * (b - 1)), pay = Math.max(Z.payTaban, Z.payBas - Z.payDusus * (b - 1));
    // K: çoğunluk kuralı (yalnız çok olan element sayılır) satır başına ilerlemeyi düşürdüğü için süre bununla dengelenir (tests/sim.js ile ayarlanır)
    const K = window.__SURE_K || Math.min(Z.carpanUst, 1 + Z.carpanArtis * (b - 1));
    return Math.round(Math.min(Z.ust * K, Math.max((b <= 5 ? Z.altIlk3 : Z.alt) * K, es * tpp * pay * K)));
  };
  // v23: düşme hızı bölümle hızlanır (ms / satır) — js/00-zorluk.js
  const duelHiz = dk => { const H = ZORLUK.duello.hiz; for (let i = 1; i < H.length; i++) if (dk < H[i][0]) { const [a, x] = H[i - 1], [b, y] = H[i]; return x + (y - x) * (dk - a) / (b - a); } return H[H.length - 1][1]; };
  window.__dusmeMs = () => { const Z = ZORLUK.dusme, b = oyunDurumu.bolumNo || 1; let ms = window.__duel ? duelHiz((window.__duel.gecen || 0) / 60) : Math.max(Z.taban, (b <= 2 ? Z.ilk2 : Z.sonra) - Z.dusus * (b - 1)); if (muzikMotoru.ayarlar.rahat) ms *= Z.rahatCarpan; return ms; };
  window.__sureHesapla = sureHesapla;
  bolumElSec = function (b) {
    if (bolumEl[b]) return bolumEl[b];
    const onceki = (bolumEl[b - 1] && bolumEl[b - 1].cift) || [];
    const HV = b < 15 ? GERCEK_EL : TUM_EL; // kozmik elementler (119+) 15. bölümden sonra çıkar
    const yeni = HV.filter(e => !v3.kesif.includes(e));
    const aday = (Math.random() < 0.6 && yeni.length >= 4 ? yeni : HV).filter(e => !onceki.includes(e));
    const k = sh(aday), cift = [k[0], k[1]], [, pay, n] = kademe(b);
    const dis = sh(HV.filter(x => !cift.includes(x))).slice(0, n);
    // 20 yuvalı havuz: yabancı payı pay%, kalanı iki hedef elemente eşit bölünür
    const yab = Math.max(n, Math.round(20 * pay / 100)), hed = 20 - yab, havuz = [];
    for (let i = 0; i < hed; i++) havuz.push(cift[i % 2]);
    for (let i = 0; i < yab; i++) havuz.push(dis[i % dis.length]);
    return (bolumEl[b] = { cift, havuz });
  };
  Object.keys(bolumEl).forEach(k => delete bolumEl[k]);
  hedefKanca('sure-hesabi', _akt => function () { const r = _akt(); r.gezegen.sure = sureHesapla(oyunDurumu.bolumNo); return r; });
  // başka bir bölüm oynanırken eski önbelleği temizle (bellek sızıntısı olmasın)
  baslatKanca('bolum-element-onbellek-temizligi', _ob => function () { Object.keys(bolumEl).forEach(k => { if (+k < oyunDurumu.bolumNo - 2) delete bolumEl[k]; }); return _ob.apply(this, arguments); });
})();

/* ---------- v12.4: meteor eşiği + canlı sera göstergesi ---------- */
(function () {
  const yabanciSay = () => {
    const d = oyunDurumu, hs = new Set(Object.keys(aktifGezegenVeHedefleriAl().hedefler));
    let f = 0, dolu = 0;
    for (let r = 0; r < SATIR; r++) for (let c = 0; c < SUTUN; c++) { const h = d.izgara[r][c]; if (h) { dolu++; if (h !== TAS && !hs.has(h)) f++; } }
    return { f, dolu };
  };
  // Meteor: 10 yabancı taş şartı yeni (az yabancılı) bölümlerde hiç oluşmuyordu
  yardimciMeteorDurumunuDenetle = function () {
    if (oyunDurumu.meteorUyari || oyunDurumu.aktifEkran !== 'game') return;
    const { f, dolu } = yabanciSay();
    if (f >= 3) { try { meteorUyarisiBaslat(); } catch (e) { hataKaydi(e); } }
  };
  // Sera: tahtadaki yabancı taşlarla canlı yükselir, temizlenince/zamanla düşer
  let son = performance.now();
  setInterval(() => {
    const now = performance.now(), dt = Math.min(1, (now - son) / 1000); son = now;
    const d = oyunDurumu; if (!d || d.aktifEkran !== 'game' || d.duraklatildi) return;
    let f; try { f = yabanciSay().f; } catch (e) { return; }
    const taban = Math.min(100, f * 5);
    const eski = d.sera;
    if (d.sera > taban) d.sera = Math.max(taban, d.sera - 3 * dt); else d.sera = taban;
    const al = d.sera >= 65;
    if (al !== !!d.kirmiziAlarm) { d.kirmiziAlarm = al; try { kasaEl.classList.toggle('kirmizi-alarm-ekran', al); } catch (e) { hataKaydi(e); } }
    if (Math.abs(d.sera - eski) > 0.05) { try { hudYenile(); } catch (e) { hataKaydi(e); } }
    if (window.__duel && d.sera >= 100) return karaDelikBaslat('sera'); // düelloda sera tamamen bozulursa oyun biter (js/22)
    try { yardimciMeteorDurumunuDenetle(); } catch (e) { hataKaydi(e); }
  }, 250);
})();
