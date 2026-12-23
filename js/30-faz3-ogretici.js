/* ColoniX — Faz 3: oynanabilir öğretici
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* =====================================================================
   Faz 3: Oynanabilir öğretici (yalnız ilk oyunda, v3.egitim yokken)
   Gerçek oyun içinde 4 adım: kaydır → döndür → bırak → satırı tamamla (fırlatma 5. bölümde ipucuyla tanıtılır).
   Yerçekimi ve süre donuk; her adım oyuncunun gerçek hamlesiyle ilerler; "Atla" her an var.
   Eski 6 sahneli kural ekranı ve açılır eğitim kutusu ilk oyuncular için devre dışı kalır
   (menüdeki "Kurallar" aynen duruyor).
   ===================================================================== */
(function () {
  const OGR = { on: false, adim: 0, altin0: 0, sure0: 0, x0: 0, bitti: false };
  window.__ogr = OGR;
  const G = id => document.getElementById(id);
  const parca = (tip, el) => { const m = SEKILLER[tip].map(r => [...r]); return { sekilTipi: tip, matris: m, element: el, x: Math.floor((SUTUN - m[0].length) / 2), y: 0 }; };
  const hedefler = () => Object.keys(aktifGezegenVeHedefleriAl().hedefler);
  const yabanci = () => { const h = hedefler(); return ['He', 'Ne', 'Ar', 'Kr', 'Xe'].find(e => !h.includes(e)) || 'Rn'; };
  const ADIM = [
    { b: 'Kaydır', t: 'Dokunmatikle oyna: sağa sola kaydır', a: 'Parmağını tahtada sağa sola sürükle', el: 'kaydir', vurgu: [],
      hazirla(d) { d.aktifParca = parca('T', hedefler()[0]); d.sonrakiParca = parca('L', hedefler()[1]); OGR.x0 = d.aktifParca.x; } },
    { b: 'Döndür', t: 'Parçayı döndür', a: 'Tahtaya parmağınla bir kez dokun', el: 'dokun', vurgu: [], hazirla(d) { OGR._m0 = JSON.stringify(d.aktifParca.matris); } },
    { b: 'Bırak', t: 'Parçayı aşağı bırak', a: 'Parmağını tahtada aşağı çek', el: 'asagi', vurgu: [], hazirla() { } },
    { b: 'Satırı tamamla', t: 'Boşluğa denk getirip bırak', a: 'Dolan satırdaki hedef elementlerden en çok olan sayılır', vurgu: [], el: 'bosluk', bosluk: [SUTUN - 3, 2],
      hazirla(d) {
        const [A, B] = hedefler(); d.izgara = bosTahtaOlustur();
        [0, 1, 2, 3, 4].forEach(c => { d.izgara[SATIR - 1][c] = A; }); for (let c = 5; c < SUTUN; c++) if (c < SUTUN - 3 || c > SUTUN - 2) d.izgara[SATIR - 1][c] = B; // boşluk: SUTUN-3 ve SUTUN-2
        d.aktifParca = parca('O', A); d.sonrakiParca = parca('I', hedefler()[1]); OGR.ilerleme0 = (d.ilerleme[A] || 0) + (d.ilerleme[B] || 0);
      } }
  ];
  const css = document.createElement('style');
  css.textContent = `#ogrKart{position:absolute;left:8px;right:8px;top:36%;z-index:55;pointer-events:none;background:rgba(20,16,50,.9);border:2px solid #fbbf24;border-radius:18px;padding:10px 12px;box-shadow:0 8px 24px rgba(0,0,0,.5)}
#ogrKart .k{display:flex;justify-content:space-between;align-items:center;gap:8px;font:800 12px 'Figtree',sans-serif;color:#fbbf24}
#ogrKart .t{font:900 17px/1.2 'Figtree',sans-serif;color:#fff;margin-top:3px}
#ogrKart .a{font:600 13px/1.3 'Figtree',sans-serif;color:#cbd5e1;margin-top:2px}
#ogrKart button{pointer-events:auto;font:800 12px 'Figtree',sans-serif;color:#fde68a;background:transparent;border:1px solid rgba(251,191,36,.6);border-radius:10px;padding:4px 10px}
.ogr-v{box-shadow:0 0 0 3px #34d399,0 0 16px rgba(52,211,153,.8)!important;animation:ogrV .8s ease-in-out infinite alternate}
@keyframes ogrV{from{filter:brightness(1)}to{filter:brightness(1.5)}}
@media (prefers-reduced-motion:reduce){.ogr-v{animation:none}}
#ogrEl{position:absolute;z-index:56;pointer-events:none;width:0;height:0}
#ogrEl svg{position:absolute;left:-17px;top:-3px;filter:drop-shadow(0 4px 6px rgba(0,0,0,.55))}
#ogrEl .hl{position:absolute;left:-22px;top:-22px;width:44px;height:44px;border-radius:50%;border:3px solid #fbbf24;opacity:0}
#ogrEl.kaydir{animation:ogrK 2.2s ease-in-out infinite}#ogrEl.kaydir .hl{opacity:.0}
#ogrEl.dokun svg{animation:ogrD 1.3s ease-in-out infinite}#ogrEl.dokun .hl{animation:ogrH 1.3s ease-out infinite}
#ogrEl.asagi,#ogrEl.bosluk{animation:ogrA 1.6s ease-in infinite}
@keyframes ogrK{0%,100%{transform:translateX(-70px)}50%{transform:translateX(70px)}}
@keyframes ogrD{0%,100%{transform:translateY(0) scale(1)}35%{transform:translateY(8px) scale(.92)}}
@keyframes ogrH{0%,30%{opacity:0;transform:scale(.4)}40%{opacity:.9}100%{opacity:0;transform:scale(1.6)}}
@keyframes ogrA{0%{transform:translateY(-10px);opacity:0}15%{opacity:1}80%{transform:translateY(90px);opacity:1}100%{transform:translateY(100px);opacity:0}}
@media (prefers-reduced-motion:reduce){#ogrEl,#ogrEl svg,#ogrEl .hl{animation:none!important}}
#ogrBosluk{position:absolute;z-index:6;pointer-events:none;border:2px dashed #34d399;border-radius:10px;background:rgba(52,211,153,.14);display:flex;align-items:flex-start;justify-content:center;color:#34d399;font:900 20px 'Figtree',sans-serif}`;
  document.head.appendChild(css);
  function ui() {
    const a = ADIM[OGR.adim]; let k = G('ogrKart');
    if (!k) { k = document.createElement('div'); k.id = 'ogrKart'; tahtaCerceve.appendChild(k); }
    k.innerHTML = `<div class="k"><span>${OGR.adim + 1}/${ADIM.length} • ${a.b}</span><button type="button" id="ogrAtla">Atla ⏭</button></div><div class="t">${a.t}</div><div class="a">${a.a}</div>`;
    G('ogrAtla').onclick = () => bitir(false);
    document.querySelectorAll('.ogr-v').forEach(e => e.classList.remove('ogr-v'));
    a.vurgu.forEach(id => { const e = G(id); if (e) e.classList.add('ogr-v'); });

    let el = G('ogrEl'); if (el) el.remove();
    if (a.el) {
      const c = tahtaKanvas.getBoundingClientRect(), f = tahtaCerceve.getBoundingClientRect(), cw = c.width / SUTUN, ch = c.height / SATIR;
      const x = a.el === 'bosluk' ? c.left - f.left + (a.bosluk[0] + a.bosluk[1] / 2) * cw : c.left - f.left + c.width / 2;
      const y = a.el === 'bosluk' ? c.top - f.top + ch * 3 : c.top - f.top + ch * 2.8;
      el = document.createElement('div'); el.id = 'ogrEl'; el.className = a.el; el.style.cssText = `left:${x}px;top:${y}px`;
      el.innerHTML = '<i class="hl"></i><svg width="34" height="52" viewBox="0 0 34 52"><rect x="12" y="1" width="10" height="26" rx="5" fill="#fff" stroke="#312e81" stroke-width="2"/><rect x="3" y="20" width="28" height="30" rx="11" fill="#fff" stroke="#312e81" stroke-width="2"/><path d="M12 26v8M17 26v8M22 26v8" stroke="#c7d2fe" stroke-width="2" stroke-linecap="round"/></svg>';
      tahtaCerceve.appendChild(el);
    }
    let bo = G('ogrBosluk'); if (bo) bo.remove();
    if (a.bosluk) {
      const c = tahtaKanvas.getBoundingClientRect(), f = tahtaCerceve.getBoundingClientRect(), cw = c.width / SUTUN, ch = c.height / SATIR;
      bo = document.createElement('div'); bo.id = 'ogrBosluk';
      bo.style.cssText = `left:${c.left - f.left + a.bosluk[0] * cw}px;width:${a.bosluk[1] * cw}px;top:${c.top - f.top + (SATIR - 4) * ch}px;height:${4 * ch}px`; bo.textContent = '▼';
      tahtaCerceve.appendChild(bo);
    }
  }
  function adimaGec(n) {
    OGR.adim = n; const d = oyunDurumu; ADIM[n].hazirla(d); d.dusmeBirikimi = 0; ui(); hudYenile();
    if (window.analitik) analitik('ogretici_adim', { adim: n + 1 });
    if (n > 0) { try { muzikMotoru.efektCal('saf'); muzikMotoru.titret(20); } catch (e) { hataKaydi(e); } }
  }
  function temizle() {
    ['ogrKart', 'ogrBosluk', 'ogrEl'].forEach(i => { const e = G(i); if (e) e.remove(); });
    document.querySelectorAll('.ogr-v').forEach(e => e.classList.remove('ogr-v'));
  }
  function bitir(tamam) {
    if (!OGR.on) return; OGR.on = false; OGR.bitti = true; temizle();
    if (window.analitik) analitik('ogretici_bitti', { atla: !tamam, adim: OGR.adim + 1 });
    const d = oyunDurumu; d.altin = OGR.altin0; v3.egitim = 1; v3.kural = 1; kuralGosterildi = true; try { v3Yaz(); } catch (e) { hataKaydi(e); }
    oyunuHemenBaslat();
    setTimeout(() => toastGoster(tamam ? '🎉 Hazırsın! Bölüm başlıyor' : 'Bölüm başlıyor — kurallar menüde', 'emerald'), 300);
  }
  function ilerle(adim) { if (OGR.on && OGR.adim === adim) { if (adim + 1 < ADIM.length) setTimeout(() => { if (OGR.on && OGR.adim === adim) adimaGec(adim + 1); }, 450); else setTimeout(() => bitir(true), 700); } }
  // --- eylem dinleyicileri ---
  const _k = parcaKaydir;
  parcaKaydir = function (dx, dy) { const r = _k.apply(this, arguments); if (OGR.on && OGR.adim === 0 && r && dx !== 0 && Math.abs(oyunDurumu.aktifParca.x - OGR.x0) >= 2) ilerle(0); return r; };
  const _d = parcaDondur;
  parcaDondur = function () { const r = _d.apply(this, arguments); if (OGR.on && OGR.adim === 1 && JSON.stringify(oyunDurumu.aktifParca.matris) !== OGR._m0) ilerle(1); return r; };
  const _s = parcayiSabitle;
  parcayiSabitle = function () {
    const d = oyunDurumu, a = OGR.adim, on = OGR.on, ilk = on && a === 3 ? (d.ilerleme[hedefler()[0]] || 0) + (d.ilerleme[hedefler()[1]] || 0) : 0;
    const r = _s.apply(this, arguments);
    if (on) {
      let tamam = a === 2; // 'Bırak' adımında kilitlenmek başarıdır
      if (a === 3) { const son = (d.ilerleme[hedefler()[0]] || 0) + (d.ilerleme[hedefler()[1]] || 0); tamam = son > ilk; }
      if (tamam) ilerle(a);
      else if (OGR.on && OGR.adim === a && a !== 2) {      // yanlış hamle: adımı yeniden kur
        toastGoster(a === 4 ? 'Bu parça hedef değil — Fırlat\'a bas' : 'Olmadı, tekrar deneyelim', 'amber');
        setTimeout(() => { if (OGR.on && OGR.adim === a) adimaGec(a); }, 500);
      }
    }
    return r;
  };
  const _f = parcayiUzayaFirlat;
  parcayiUzayaFirlat = function () { const eski = oyunDurumu.aktifParca; const r = _f.apply(this, arguments); if (OGR.on && OGR.adim === 4 && oyunDurumu.aktifParca !== eski) ilerle(4); return r; };
  // --- parmakla aşağı çekme: öğreticide yerçekimi donuk olduğu için parça dibe inip KİLİTLENMEZ (3/5'te takılma hatası).
  //     'Bırak' ve 'Satırı tamamla' adımlarında belirgin bir aşağı çekiş parçayı hızlı bırakır (İndir düğmesiyle aynı) ---
  let cekis = null;
  tahtaKanvas.addEventListener('pointerdown', e => { cekis = { y: e.clientY, id: e.pointerId }; });
  const cekisBitti = e => {
    const c = cekis; if (!c || c.id !== e.pointerId) return; cekis = null;
    if (!OGR.on || (OGR.adim !== 2 && OGR.adim !== 3) || !oyunDurumu.aktifParca) return;
    const ch = tahtaKanvas.getBoundingClientRect().height / SATIR;
    if (e.clientY - c.y > ch * 1.2) { oyunDurumu.birakmaKilidiBitis = 0; parcaHizliBirak(); }
  };
  tahtaKanvas.addEventListener('pointerup', cekisBitti);
  // --- tutma kapalı, yerçekimi ve süre donuk ---
  const _t = tutma; tutma = function () { if (OGR.on) return; return _t.apply(this, arguments); };
  const _dm = window.__dusmeMs; window.__dusmeMs = function () { return OGR.on ? 1e9 : _dm.apply(this, arguments); };
  setInterval(() => { if (OGR.on) oyunDurumu.kalanSure = OGR.sure0; }, 150);
  // --- başlatma: ilk bölüm ve eğitim görülmediyse kural ekranı/kutu yerine öğretici ---
  const _ea = window.egitimAc; window.egitimAc = function () { if (OGR.on || OGR.hazir) return; return _ea.apply(this, arguments); };
  const gerekli = () => oyunDurumu.bolumNo === 1 && !v3.egitim && !window.__duel;
  baslatKanca('ogretici', ic => function () {
    if (!gerekli() || OGR.on) return ic.apply(this, arguments);
    kuralGosterildi = true; OGR.hazir = true;
    const r = ic.apply(this, arguments); OGR.hazir = false;
    const d = oyunDurumu;
    if (d.aktifEkran === 'game') { OGR.on = true; OGR.altin0 = d.altin; OGR.sure0 = d.kalanSure; d.duraklatildi = false; adimaGec(0); }
    return r;
  });
  ekranKanca('ogretici-cikis', ic => function (h) { if (OGR.on && h !== 'game') { OGR.on = false; temizle(); } return ic.apply(this, arguments); });
  /* Hızlı giriş: yeni oyuncu "Uzaya çık"a dokununca kalkış videosu yerine doğrudan 1. bölüme girer; video sonraki açılışlarda oynar. */
  { const _ib = introBasla; introBasla = function () { if (!gerekli() || (v3.zirve || 0) > 0) return _ib.apply(this, arguments); muzikMotoru.kilidiAcVeCal(); introBitir(); oynaBasla(); }; }
})();
