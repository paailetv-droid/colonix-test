/* ColoniX — v23: sürüklenen kara delik, uyarılı meteor, sera hasarı
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* =====================================================================
   v23 — OYUN: sürüklenen 6x6 kara delik, uyarılı meteor, sera hasarı
   ===================================================================== */

/* ---------- 1) Sürüklenen kara delik ---------- */
(function () {
  const G = id => document.getElementById(id);
  const BS = 6;                 // etki alanı 6x6
  const SURE = 6.5;             // sn: karar süresi
  let ov = null, cx = null, bar = null, st = null, raf = 0;

  function kur() {
    if (ov) return;
    const cer = G('tahtaCerceve'); if (!cer) return;
    ov = document.createElement('canvas'); ov.id = 'bdCv';
    ov.style.cssText = 'position:absolute;left:0;top:0;z-index:15;touch-action:none;display:none';
    cer.appendChild(ov); cx = ov.getContext('2d');
    bar = document.createElement('div'); bar.id = 'bdBar';
    bar.style.cssText = 'position:absolute;left:8px;right:8px;bottom:8px;z-index:16;display:none;align-items:center;gap:8px;padding:6px 8px;border-radius:12px;background:rgba(14,8,40,.92);border:2px solid #8B5CF6;color:#fff;font:700 13px Figtree,sans-serif';
    bar.innerHTML = '<span style="flex:1;line-height:1.2">Sürükle, bırakınca yutar</span><button type="button" id="bdIptal" style="border:2px solid #C4B5FD;background:#4C1D95;color:#fff;border-radius:10px;padding:4px 12px;font:700 13px Figtree,sans-serif">İptal</button>';
    cer.appendChild(bar);
    G('bdIptal').addEventListener('click', e => { e.stopPropagation(); bitir(false); });
    ov.addEventListener('pointerdown', e => { if (!st || st.anim) return; try { ov.setPointerCapture(e.pointerId); } catch (x) { hataKaydi(x); } st.surukle = true; konum(e); });
    ov.addEventListener('pointermove', e => { if (st && st.surukle && !st.anim) konum(e); });
    ov.addEventListener('pointerup', e => {
      if (!st || st.anim || !st.surukle) return; st.surukle = false;
      const r = ov.getBoundingClientRect();
      // tahtanın dışında bırakırsa iptal
      if (e.clientX < r.left - 6 || e.clientX > r.right + 6 || e.clientY < r.top - 6 || e.clientY > r.bottom + 6) { bitir(false); return; }
      yut();
    });
    ov.addEventListener('pointercancel', () => { if (st) st.surukle = false; });
  }

  function boyut() {
    const k = G('tahtaKanvas'); if (!k) return;
    if (ov.width !== k.width || ov.height !== k.height) { ov.width = k.width; ov.height = k.height; }
    ov.style.width = k.clientWidth + 'px'; ov.style.height = k.clientHeight + 'px';
  }

  function konum(e) {
    const r = ov.getBoundingClientRect(), W = ov.width, H = ov.height;
    const sx = W / r.width, sy = H / r.height;
    const fx = (e.clientX - r.left) * sx, fy = (e.clientY - r.top) * sy - 64; // parmağın 64 px üstünde
    const cw = W / SUTUN, ch = H / SATIR;
    let c0 = Math.round(fx / cw - BS / 2), r0 = Math.round(fy / ch - BS / 2);
    c0 = Math.max(0, Math.min(SUTUN - BS, c0)); r0 = Math.max(0, Math.min(SATIR - BS, r0));
    st.c0 = c0; st.r0 = r0;
    st.fx = Math.max(0, Math.min(W, fx)); st.fy = Math.max(0, Math.min(H, fy));
    st.dokundu = true;
  }

  function baslat() {
    const d = oyunDurumu;
    muzikMotoru.kilidiAcVeCal();
    if (d.aktifEkran !== 'game' || d.duraklatildi) return;
    if (st || d.bdAim) return;
    if (gucHak('karadelik') <= 0) { gucYok('karadelik'); return; }
    kur(); if (!ov) return; boyut();
    st = { c0: Math.floor((SUTUN - BS) / 2), r0: Math.floor((SATIR - BS) / 2), fx: 0, fy: 0, dokundu: false, surukle: false, t0: performance.now(), anim: null };
    d.bdAim = true;
    ov.style.display = 'block'; bar.style.display = 'flex';
    cerceveVurgu(true);
    muzikMotoru.efektCal('karadelik');
    raf = requestAnimationFrame(ciz);
  }

  function cerceveVurgu(a) { const c = G('tahtaCerceve'); if (c) c.style.boxShadow = a ? '0 0 26px 4px rgba(139,92,246,.85)' : ''; }

  function bitir(harca) {
    if (!st) return;
    cancelAnimationFrame(raf);
    oyunDurumu.bdAim = false;
    ov.style.display = 'none'; bar.style.display = 'none'; cerceveVurgu(false);
    st = null;
    try { hudYenile(); } catch (e) { hataKaydi(e); }
  }

  // alandaki hücreleri yutar, üstündekileri çöker, zincirleri değerlendirir
  function yut() {
    const d = oyunDurumu, c0 = st.c0, r0 = st.r0;
    const yutulan = [];
    for (let r = r0; r < r0 + BS; r++) for (let c = c0; c < c0 + BS; c++) { const el = d.izgara[r][c]; if (el && el !== TAS) yutulan.push({ r, c, el }); }
    const mt = window.__mtKarsila ? window.__mtKarsila(c0, r0) : false;
    if (!yutulan.length && !mt) { toastGoster('Boş alan: kara delik harcanmadı', 'amber'); return; }
    gucHarca('karadelik');
    d.bdYut = d.bdYut || {};
    yutulan.forEach(h => { d.bdYut[h.el] = (d.bdYut[h.el] || 0) + 1; });
    st.anim = { t: 0, hucreler: yutulan, yapildi: false };
    bar.style.display = 'none';
    muzikMotoru.efektCal('karadelik'); muzikMotoru.titret([35, 20, 45]);
  }

  function gercekYut() {
    const d = oyunDurumu, a = st.anim, c0 = st.c0, r0 = st.r0;
    const hs = new Set(Object.keys(aktifGezegenVeHedefleriAl().hedefler));
    let yab = 0, hed = 0;
    a.hucreler.forEach(h => { d.izgara[h.r][h.c] = null; if (hs.has(h.el)) hed++; else yab++; });
    // sütun çökmesi: alanın üstündeki hücreler, yutulan kadar aşağı iner
    for (let c = c0; c < c0 + BS; c++) {
      const n = a.hucreler.filter(h => h.c === c).length; if (!n) continue;
      for (let r = r0 - 1; r >= 0; r--) { if (d.izgara[r][c]) { d.izgara[r + n][c] = d.izgara[r][c]; d.izgara[r][c] = null; } }
    }
    if (a.hucreler.length) toastGoster(`🕳️ ${a.hucreler.length} hücre yutuldu` + (yab ? ` • ${yab} yabancı temizlendi` : ''), 'violet');
    a.yapildi = true;
    try { satirVeSutunDegerlendir(); } catch (e) { hataKaydi(e); }
    try { hudYenile(); } catch (e) { hataKaydi(e); }
  }

  function tile(x, y, w, h, el, a, rot) {
    const def = (typeof ELEMENTLER !== 'undefined' && ELEMENTLER[el]) || { ust: '#999', simge: el, alt: '#000' };
    cx.save(); cx.translate(x, y); cx.rotate(rot || 0); cx.globalAlpha = a;
    cx.fillStyle = def.ust; cx.beginPath(); cx.roundRect(-w / 2, -h / 2, w, h, 5); cx.fill();
    cx.fillStyle = def.alt || '#000'; cx.font = '700 ' + Math.round(Math.min(w, h) * 0.42) + 'px Figtree,sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.fillText(def.simge || el, 0, 1); cx.restore();
  }

  function delik(x, y, r, t, guc) {
    // dış ışıma
    let g = cx.createRadialGradient(x, y, r * 0.5, x, y, r * 2.8);
    g.addColorStop(0, 'rgba(139,92,246,' + (0.55 * guc) + ')'); g.addColorStop(1, 'rgba(139,92,246,0)');
    cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r * 2.8, 0, 7); cx.fill();
    // toplanma diski
    cx.save(); cx.translate(x, y); cx.rotate(-0.32);
    for (let i = 0; i < 4; i++) {
      const rx = r * (2.1 - i * 0.28), ry = r * (0.62 - i * 0.08);
      const gr = cx.createLinearGradient(-rx, 0, rx, 0);
      gr.addColorStop(0, 'rgba(255,170,60,.0)'); gr.addColorStop(0.35, 'rgba(255,190,90,' + (0.85 - i * 0.12) + ')'); gr.addColorStop(0.65, 'rgba(255,120,200,' + (0.8 - i * 0.12) + ')'); gr.addColorStop(1, 'rgba(120,80,255,.0)');
      cx.strokeStyle = gr; cx.lineWidth = Math.max(2, r * (0.2 - i * 0.03));
      cx.beginPath(); cx.ellipse(0, 0, rx, ry, 0, 0, 7); cx.stroke();
    }
    // dönen parçacıklar
    for (let i = 0; i < 14; i++) {
      const a = t * (1.6 + (i % 3) * 0.4) + i * 0.9, k = 1.25 + (i % 5) * 0.18;
      cx.fillStyle = 'rgba(255,230,180,' + (0.35 + 0.4 * ((i % 3) / 2)) + ')';
      cx.beginPath(); cx.arc(Math.cos(a) * r * k * 1.5, Math.sin(a) * r * k * 0.45, 1.6, 0, 7); cx.fill();
    }
    cx.restore();
    // karanlık çekirdek
    g = cx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, '#000'); g.addColorStop(0.75, '#05020f'); g.addColorStop(1, '#2a0b5e');
    cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill();
    cx.strokeStyle = 'rgba(210,190,255,.75)'; cx.lineWidth = 2;
    cx.beginPath(); cx.arc(x, y, r, t * 1.3, t * 1.3 + 2.1); cx.stroke();
  }

  function ciz(now) {
    if (!st) return;
    const d = oyunDurumu;
    if (d.aktifEkran !== 'game') { bitir(false); return; }
    boyut();
    const W = ov.width, H = ov.height, cw = W / SUTUN, ch = H / SATIR, t = now / 1000;
    cx.clearRect(0, 0, W, H);
    if (!st.anim) {
      const kalan = SURE - (performance.now() - st.t0) / 1000;
      if (kalan <= 0 && !st.surukle) { toastGoster('Kara delik iptal', 'amber'); bitir(false); return; }
      // karartma
      cx.fillStyle = 'rgba(6,3,20,.35)'; cx.fillRect(0, 0, W, H);
      // etki alanı
      const x = st.c0 * cw, y = st.r0 * ch, w = BS * cw, h = BS * ch;
      let say = 0; for (let r = st.r0; r < st.r0 + BS; r++) for (let c = st.c0; c < st.c0 + BS; c++) if (d.izgara[r][c]) say++;
      cx.save(); cx.fillStyle = 'rgba(139,92,246,.22)'; cx.fillRect(x, y, w, h);
      cx.strokeStyle = '#C4B5FD'; cx.lineWidth = 2.5; cx.setLineDash([9, 6]); cx.lineDashOffset = -t * 24; cx.strokeRect(x + 1, y + 1, w - 2, h - 2); cx.restore();
      for (let r = st.r0; r < st.r0 + BS; r++) for (let c = st.c0; c < st.c0 + BS; c++) if (d.izgara[r][c]) { cx.fillStyle = 'rgba(255,255,255,.28)'; cx.fillRect(c * cw + 2, r * ch + 2, cw - 4, ch - 4); }
      if (d.meteorUyari && window.__ustSatir) {
        const mc = d.meteorUyari.sutun, L = Math.max(0, Math.min(SATIR - 1, window.__ustSatir(mc) - 1));
        const mx2 = (mc + 0.5) * cw, my2 = (L + 0.5) * ch, ok = mc >= st.c0 && mc < st.c0 + BS && L >= st.r0 && L < st.r0 + BS;
        cx.strokeStyle = ok ? '#4ADE80' : '#FBBF24'; cx.lineWidth = 3; cx.beginPath(); cx.arc(mx2, my2, Math.min(cw, ch) * (0.55 + 0.08 * Math.sin(t * 8)), 0, 7); cx.stroke();
        cx.fillStyle = ok ? '#4ADE80' : '#FBBF24'; cx.font = '700 12px Figtree,sans-serif'; cx.textAlign = 'center'; cx.fillText(ok ? 'Meteor yutulur' : 'Meteor buraya iner', mx2, my2 - Math.min(cw, ch) * 0.8);
      }
      // delik figürü alanın merkezinde, yanında sayı
      delik(x + w / 2, y + h / 2, Math.min(cw, ch) * 0.82, t, 1);
      cx.fillStyle = '#fff'; cx.font = '700 13px Figtree,sans-serif'; cx.textAlign = 'center';
      const lbl = say ? say + ' hücre yutulacak' : 'Alan boş';
      const ly = y + h + 16 < H ? y + h + 16 : y - 8;
      cx.lineWidth = 4; cx.strokeStyle = 'rgba(6,3,20,.9)'; cx.strokeText(lbl, x + w / 2, ly); cx.fillText(lbl, x + w / 2, ly);
      // kalan süre halkası
      const kr = Math.max(0, kalan) / SURE;
      cx.strokeStyle = kr < 0.3 ? '#FB7185' : '#C4B5FD'; cx.lineWidth = 4; cx.beginPath(); cx.arc(x + w / 2, y + h / 2, Math.min(cw, ch) * 1.35, -Math.PI / 2, -Math.PI / 2 + kr * 6.2832); cx.stroke();
      if (!st.dokundu) { cx.fillStyle = 'rgba(255,255,255,.9)'; cx.font = '700 13px Figtree,sans-serif'; cx.fillText('Parmağınla sürükle', x + w / 2, y - 12 < 14 ? y + h + 34 : y - 12); }
    } else {
      const a = st.anim; a.t += 1 / 60;
      const x = st.c0 * cw, y = st.r0 * ch, w = BS * cw, h = BS * ch, mx = x + w / 2, my = y + h / 2;
      const p = Math.min(1, a.t / 0.75), e = p * p;
      cx.fillStyle = 'rgba(6,3,20,' + (0.35 * (1 - p)) + ')'; cx.fillRect(0, 0, W, H);
      a.hucreler.forEach((hc, i) => {
        const hx = (hc.c + 0.5) * cw, hy = (hc.r + 0.5) * ch;
        const ang = e * 5 + i * 0.4, k = 1 - e;
        const dx = hx - mx, dy = hy - my;
        const px = mx + (dx * Math.cos(ang * 0.6) - dy * Math.sin(ang * 0.6)) * k, py = my + (dx * Math.sin(ang * 0.6) + dy * Math.cos(ang * 0.6)) * k;
        tile(px, py, (cw - 4) * (0.3 + 0.7 * k), (ch - 4) * (0.3 + 0.7 * k), hc.el, 0.3 + 0.7 * k, ang);
      });
      delik(mx, my, Math.min(cw, ch) * (0.82 + 0.5 * Math.sin(p * 3.14)), t, 1);
      if (p >= 1 && !a.yapildi) {
        gercekYut();
        try { parcacikUret(mx, my, '#C084FC', 26); } catch (e2) { hataKaydi(e2); }
      }
      if (a.yapildi && a.t > 1.05) { bitir(true); return; }
    }
    raf = requestAnimationFrame(ciz);
  }

  karaDelikSatirSil = baslat;
  DURUM.cikis('kara-delik-nisan', () => bitir(false));
  window.__bdTest = { baslat, yut, get st() { return st; }, set(c0, r0) { if (st) { st.c0 = c0; st.r0 = r0; } } };

  // yutulan hedef/yabancı hücrelerin yarısı koloniye gönderilir
  yasamKanca('yutulan-hucre-koloni', _y0 => function () {
    const d = oyunDurumu;
    if (d.aktifEkran !== 'life' && !window.__duel && d.bdYut) {
      Object.entries(d.bdYut).forEach(([el, n]) => { const k = Math.floor(n / 2); if (k > 0) d.ilerleme[el] = (d.ilerleme[el] || 0) + k; });
    }
    return _y0.apply(this, arguments);
  });
  baslatKanca('duello-ve-ek-kara-delik', _ob => function () { if (st) { try { bitir(false); } catch (e) { hataKaydi(e); } } oyunDurumu.bdYut = {}; const r = _ob.apply(this, arguments); return r; });
})();

/* ---------- 2) Uyarılı meteor: boş sütun = ödül, yüksek sütun = çarpma ---------- */
(function () {
  const G = id => document.getElementById(id);
  const TOPLAM = ZORLUK.meteor.uyari;   // uyarı süresi (sn): titreme artar, sonra patlama
  let ov = null, cx = null, raf = 0;

  const ustSatir = c => { const g = oyunDurumu.izgara; for (let r = 0; r < SATIR; r++) if (g[r][c]) return r; return SATIR; };
  window.__ustSatir = ustSatir;
  const yukseklik = c => SATIR - ustSatir(c);
  const GUVENLI = 3;                  // bu yükseklik ve altı = meteor temiz iner

  function kur() {
    if (ov) return; const cer = G('tahtaCerceve'); if (!cer) return;
    ov = document.createElement('canvas'); ov.id = 'mtCv'; ov.style.cssText = 'position:absolute;left:0;top:0;z-index:12;pointer-events:none'; cer.appendChild(ov); cx = ov.getContext('2d');
  }
  function boyut() { const k = G('tahtaKanvas'); if (ov.width !== k.width || ov.height !== k.height) { ov.width = k.width; ov.height = k.height; } ov.style.width = k.clientWidth + 'px'; ov.style.height = k.clientHeight + 'px'; }

  // Kademeli meteor: aralık = max(taban, bas - azalis·(b-ilk)) sn (×bossK 10. bölümde, ×yabanciK yabancı yeni geldiyse b<9, ×kolayK kayıp serisinde), ±15% rastgele
  function aralik(b) {
    const M = ZORLUK.meteor; let a = Math.max(M.taban, M.bas - M.azalis * (b - M.ilk));
    if (b % 10 === 0) a *= M.bossK; else if (b < 9 && kademeAcik('yabanci', b)) a *= M.yabanciK;
    return a * (window.__kolayK ? window.__kolayK() : 1) * (0.85 + Math.random() * 0.3);
  }
  function ilkBekleme(b) { const M = ZORLUK.meteor; return M.ilkBekle[b] || aralik(b) * 0.85; }
  /* Önce çözüm, sonra tehlike: hiç kalkan üretmemiş oyuncuya meteor gelmez (bölüm sonu kartı: js/25 sonucKarti) */
  const kalkanBilir = window.kalkanBilir = () => { if (window.__kademeHepsi || (v3.ek && v3.ek.kalkan > 0) || (v3.mek && v3.mek.meteor)) return true; try { return !!(__evIc.E().yap || {})['C+K']; } catch (e) { return false; } };
  const meteorAcik = () => kademeAcik('meteor', oyunDurumu.bolumNo) && kalkanBilir();
  const kalanHak = d => { const M = ZORLUK.meteor; const b = d.bolumNo || 1; return b <= M.tekBolum ? 1 : b <= M.ikiBolum ? 2 : M.enCok; };

  function bannerGuncelle() {
    const d = oyunDurumu, mw = d.meteorUyari, bn = G('meteorUyariBanner'); if (!mw || !bn) return;
    const h = yukseklik(mw.sutun), ok = h <= GUVENLI;
    bn.style.background = ok ? 'rgba(22,163,74,.95)' : 'rgba(220,38,38,.95)';
    bn.style.padding = '8px 10px'; bn.style.top = '4px';
    const bs = G('mtBaslik'), al = G('mtAlt');
    if (bs) { bs.textContent = 'METEOR! ' + (mw.sutun + 1) + '. SÜTUN'; bs.style.fontSize = 'clamp(16px,5.4vw,24px)'; bs.style.lineHeight = '1.05'; }
    if (al && (typeof v3 !== 'undefined' && v3.uyd && v3.uyd.meteor >= 1)) { al.textContent = ''; al.style.display = 'none'; } else if (al) { al.style.display = ''; al.textContent = d.kalkanAktif ? 'Kalkan hazır' : ok ? 'Sütun alçak: güvenli' : 'Alçalt, Kalkan ya da Kara Delik!'; al.style.fontSize = 'clamp(11px,3.7vw,16px)'; al.style.fontWeight = '900'; al.style.lineHeight = '1.15'; }
    mw.guvenli = ok;
  }

  function cizMeteor() {
    const d = oyunDurumu, mw = d.meteorUyari;
    if (!mw || d.aktifEkran !== 'game') { if (ov) cx.clearRect(0, 0, ov.width, ov.height); raf = 0; return; }
    boyut(); bannerGuncelle();
    const W = ov.width, H = ov.height, cw = W / SUTUN, ch = H / SATIR, c = mw.sutun, L = Math.max(0, Math.min(SATIR - 1, ustSatir(c) - 1));
    const p = Math.max(0, Math.min(1, 1 - mw.kalan / TOPLAM)), e = p * p;
    // ekran titremesi: son saniyelerde artar (hareket azaltmada kapalı)
    try { const g = tahtaCerceve; if (!document.body.classList.contains('eri-hareket') && !(muzikMotoru.ayarlar.rahat && false)) { const a = 7 * e, t = performance.now(); g.style.transform = `translate(${(Math.sin(t / 23) * a).toFixed(1)}px,${(Math.cos(t / 31) * a * .6).toFixed(1)}px)`; } } catch (e2) { hataKaydi(e2); }
    const x = (c + 0.5) * cw, yh = (L + 0.5) * ch, y = -ch + (yh + ch) * e;
    cx.clearRect(0, 0, W, H);
    const ok = mw.guvenli;
    // hedef işareti
    cx.strokeStyle = ok ? 'rgba(74,222,128,.95)' : 'rgba(248,113,113,.95)'; cx.lineWidth = 3; cx.setLineDash([6, 5]);
    cx.beginPath(); cx.arc(x, yh, Math.min(cw, ch) * (0.5 + 0.1 * Math.sin(performance.now() / 120)), 0, 7); cx.stroke(); cx.setLineDash([]);
    // kuyruk
    const r = Math.min(cw, ch) * 0.42, g = cx.createLinearGradient(x, y - ch * 3.2, x, y);
    g.addColorStop(0, 'rgba(255,140,40,0)'); g.addColorStop(1, 'rgba(255,200,90,.85)');
    cx.fillStyle = g; cx.beginPath(); cx.moveTo(x - r * 0.8, y); cx.lineTo(x + r * 0.8, y); cx.lineTo(x, y - ch * 3.2); cx.closePath(); cx.fill();
    // kaya
    const rg = cx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    rg.addColorStop(0, '#FFE9B0'); rg.addColorStop(0.5, '#F59E0B'); rg.addColorStop(1, '#7C2D12');
    cx.fillStyle = rg; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill();
    raf = requestAnimationFrame(cizMeteor);
  }

  function baslat(opt) {
    const d = oyunDurumu; if (d.meteorUyari || d.aktifEkran !== 'game') return;
    if (!window.__duel && !meteorAcik()) return;
    if (!window.__duel && (d.mtSay || 0) >= kalanHak(d) && !(opt && opt.zorla)) return; // bölüm başına meteor sınırı
    d.mtSay = (d.mtSay || 0) + 1;
    kur(); if (!ov) return;
    const fin = !window.__duel && (d.bolumNo % 10 === 0);
    // sütun: parçanın indiği sütundan uzak, tercihen yüksek bir sütun
    const adaylar = []; for (let c = 0; c < SUTUN; c++) adaylar.push(c);
    adaylar.sort(() => Math.random() - 0.5);
    if (!(v3.mek && v3.mek.meteor)) adaylar.sort((a, b) => ustSatir(a) - ustSatir(b)); // ilk meteor en yüksek sütunu hedefler: kalkan işe yarasın
    let sut = adaylar[0];
    if (opt && opt.sutun != null) sut = opt.sutun;
    d.meteorUyari = { sutun: sut, kalan: TOPLAM, fin };
    const bn = G('meteorUyariBanner'); if (bn) { bn.classList.remove('katman-kapali'); bn.classList.add('katman-acik'); }
    bannerGuncelle();
    try { muzikMotoru.efektCal('meteor'); muzikMotoru.titret([40, 25, 40]); } catch (e) { hataKaydi(e); }
    try { window.ipucuGoster && window.ipucuGoster('meteor'); } catch (e) { hataKaydi(e); }
    if (!raf) raf = requestAnimationFrame(cizMeteor);
  }

  /* Meteor çarpınca tahta 2,5 sn sisli/flu olur; oyun o sürede durur (heyecan) */
  function meteorSisi() {
    try {
      const d = oyunDurumu; if (d.aktifEkran !== 'game' || window.__duel || document.getElementById('sisKat')) return;
      const el = document.createElement('div'); el.id = 'sisKat'; el.setAttribute('data-noemoji', '1');
      el.style.cssText = 'position:absolute;inset:0;z-index:40;pointer-events:none;border-radius:inherit;background:radial-gradient(ellipse at 50% 55%,rgba(215,225,240,.32),rgba(130,145,170,.45));-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);opacity:0;transition:opacity .35s';
      DURUM.durakla('sis');
      tahtaCerceve.appendChild(el); requestAnimationFrame(() => { el.style.opacity = 1; });
      setTimeout(() => { el.style.opacity = 0; DURUM.surdur('sis'); setTimeout(() => el.remove(), 380); }, 2500);
    } catch (e) { if (window.hataKaydi) hataKaydi(e); }
  }

  function sil() { // çarpma noktasının satırı + sütunu tamamen boşalır
    const d = oyunDurumu, mw = d.meteorUyari0, c = mw.sutun, top = ustSatir(c), cw = tahtaKanvas.width / SUTUN, ch = tahtaKanvas.height / SATIR;
    const r0 = Math.min(SATIR - 1, top), yok = [];
      for (let k = 0; k < SUTUN; k++) if (d.izgara[r0][k]) { yok.push([r0, k]); d.izgara[r0][k] = null; }
      for (let r = 0; r < SATIR; r++) if (d.izgara[r][c]) { yok.push([r, c]); d.izgara[r][c] = null; }
      try { for (let k = 0; k < SUTUN; k++) parcacikUret((k + 0.5) * cw, (r0 + 0.5) * ch, '#FB923C', 4); for (let r = 0; r < SATIR; r += 2) parcacikUret((c + 0.5) * cw, (r + 0.5) * ch, '#FB923C', 4); parcacikUret((c + 0.5) * cw, (r0 + 0.5) * ch, '#FDE68A', 30); } catch (e) { hataKaydi(e); }
    return yok;
  }
  /* düelloda durdurulan meteor puan verir */
  const duelPuan = () => { if (!window.__duel) return ''; const n = ZORLUK.duello.puan.meteor; oyunDurumu.oyunPuan = (oyunDurumu.oyunPuan || 0) + n; return `: +${n} puan`; };
  function carpisi() {
    const d = oyunDurumu, mw = d.meteorUyari; d.meteorUyari0 = mw; d.meteorUyari = null; try { tahtaCerceve.style.transform = ''; muzikMotoru.efektCal('patlama'); muzikMotoru.titret([90, 30, 120]); } catch (e0) { hataKaydi(e0); }
    const bn = G('meteorUyariBanner'); if (bn) { bn.classList.remove('katman-acik'); bn.classList.add('katman-kapali'); }
    if (ov) cx.clearRect(0, 0, ov.width, ov.height);
    if (!mw) return;
    const W = tahtaKanvas.width, H = tahtaKanvas.height, cw = W / SUTUN, ch = H / SATIR, c = mw.sutun, top = ustSatir(c), h = SATIR - top;
    tahtaCerceve.classList.add('kasa-sars'); setTimeout(() => tahtaCerceve.classList.remove('kasa-sars'), 420);
    d.sonMeteorMs = performance.now();
    meteorSisi();
    if (d.kalkanAktif) {                                    // kalkan her durumda durdurur: hiçbir şey silinmez
      kalkanVur(); const dp = duelPuan();
      try { parcacikUret((c + 0.5) * cw, top * ch, '#34D399', 24); } catch (e) { hataKaydi(e); }
      toastGoster('🛡️ Kalkan meteoru durdurdu' + dp, 'emerald');
    } else if (h <= GUVENLI) {                                    // temiz iniş
      sil();
      const ka = oyunAltin(10); v3Yaz();
      d.sera = Math.max(0, d.sera - 15);
      try { parcacikUret((c + 0.5) * cw, (SATIR - 0.7) * ch, '#4ADE80', 26); } catch (e) { hataKaydi(e); }
      toastGoster('☄️ Meteor temiz indi' + (ka ? ': +10 altın' : ''), 'emerald');
    } else {                                               // çarpma
      const yok = sil();
      muzikMotoru.titret([60, 30, 80]);
      toastGoster(`☄️ Meteor satırı ve sütunu sildi: ${yok.length} blok`, 'emerald');
    }
    try { hudYenile(); } catch (e) { hataKaydi(e); }
  }

  // kara delik meteoru yutar
  window.__mtKarsila = function (c0, r0) {
    const d = oyunDurumu, mw = d.meteorUyari; if (!mw) return false;
    const c = mw.sutun, L = Math.max(0, Math.min(SATIR - 1, ustSatir(c) - 1));
    if (c < c0 || c >= c0 + 6 || L < r0 || L >= r0 + 6) return false; // etki alanı 6×6 (BS)
    meteorKapat();
    const ka = oyunAltin(15); v3Yaz();
    toastGoster('🕳️ Meteor yutuldu' + (ka ? ': +15 altın' : duelPuan()), 'violet'); try { hudYenile(); } catch (e) { hataKaydi(e); }
    d.mtGeri = aralik(d.bolumNo || 1);
    return true;
  };

  // zamanlayıcı: bölüm süresinde belli aralıkla meteor
  let son = performance.now();
  setInterval(() => {
    const now = performance.now(), dt = Math.min(1, (now - son) / 1000); son = now;
    const d = oyunDurumu; if (!d || d.aktifEkran !== 'game' || d.duraklatildi) return;
    if (window.__duel) { // düello: koddan gelen takvim (js/22 duelMeteorSira)
      const D = window.__duel; D.mtS = D.mtS || duelMeteorSira(D); if (D.bitti || (D.gecen || 0) < D.mtS.sn) return;
      const m = D.mtS; D.mtS = duelMeteorSira(D); baslat({ sutun: m.sutun }); return;
    }
    if (!meteorAcik()) return;
    if (d.mtGeri === undefined) d.mtGeri = ilkBekleme(d.bolumNo || 1);
    if (d.meteorUyari) return;
    d.mtGeri -= dt * (d.bdAim ? 0.12 : 1);
    if (d.mtGeri <= 0) { baslat(); const b = d.bolumNo || 1; d.mtGeri = b % 10 === 0 ? aralik(b) : Math.max(aralik(b), __sureHesapla(b) * ZORLUK.meteor.yay); } // meteorlar bölüme yayılır (fırtına bölümünde sık)
  }, 250);

  meteorUyarisiBaslat = baslat;
  meteorCarpisi = carpisi;
  window.__mtTest = { baslat, carpisi, aralik, ilkBekleme };

  baslatKanca('meteor-geri-sayim', _ob => function () { const r = _ob.apply(this, arguments); oyunDurumu.mtSay = 0; try { tahtaCerceve.style.transform = ''; } catch (e) { hataKaydi(e); } oyunDurumu.mtGeri = ilkBekleme(oyunDurumu.bolumNo || 1); if (ov) cx.clearRect(0, 0, ov.width, ov.height); return r; });
})();

/* ---------- 3) Sera evreleri ve koloni hasarı ---------- */
(function () {
  const G = id => document.getElementById(id);
  const KATEL = { su: [], kristal: ['Si', 'Na', 'Cl', 'B', 'F', 'Li', 'Mg', 'Al'] };
  const katBul = s => { for (const k of Object.keys(KATEL)) if (KATEL[k].includes(s)) return k; return 'su'; };
  const KATAD = { su: 'su', bitki: 'bitki', metal: 'metal', kristal: 'kristal' };
  const BEKLEME = 18000, EN_COK = 2;   // iki hasar arası en az 18 sn, bölümde en çok 2 hasar
  let evre = 0, kart = null, raf = 0;

  function baskinKat() {
    const hs = new Set(Object.keys(aktifGezegenVeHedefleriAl().hedefler)), say = {};
    for (let r = 0; r < SATIR; r++) for (let c = 0; c < SUTUN; c++) { const h = oyunDurumu.izgara[r][c]; if (h && h !== TAS && !hs.has(h)) { const k = katBul(h); say[k] = (say[k] || 0) + 1; } }
    let en = null, mx = 0; Object.keys(say).forEach(k => { if (say[k] > mx) { mx = say[k]; en = k; } });
    return en;
  }

  function kartGoster(ad, perkMetni, kat, t, gi) {
    if (kart) kart.remove();
    kart = document.createElement('div'); kart.id = 'hasarKart';
    kart.style.cssText = 'position:absolute;left:50%;top:84px;transform:translateX(-50%) scale(.9);z-index:70;width:300px;border-radius:18px;overflow:hidden;border:3px solid #F87171;background:#14091f;box-shadow:0 12px 40px rgba(0,0,0,.6),0 0 30px rgba(239,68,68,.5);pointer-events:none;opacity:0;transition:opacity .22s,transform .22s';
    kart.innerHTML = '<canvas width="300" height="130" style="display:block;width:100%"></canvas><div style="padding:8px 12px 10px;text-align:center;color:#fff"><div style="font:700 16px Unbounded,sans-serif;color:#FCA5A5">Koloni hasar aldı</div><div style="font:600 13px Figtree,sans-serif;margin-top:3px;opacity:.95">' + ad + ': ' + perkMetni + '</div><div style="font:600 12px Figtree,sans-serif;margin-top:3px;color:#FDE68A">Kolonide onar</div></div>';
    kasaEl.appendChild(kart);
    requestAnimationFrame(() => { kart.style.opacity = 1; kart.style.transform = 'translateX(-50%) scale(1)'; });
    const cv = kart.querySelector('canvas'), t0 = performance.now();
    const adim = now => { if (!kart || !kart.isConnected) return; try { window.kolHasarSahne(cv, t, now, gi); } catch (e) { hataKaydi(e); } if (now - t0 < 2900) raf = requestAnimationFrame(adim); };
    raf = requestAnimationFrame(adim);
    const k0 = kart; setTimeout(() => { if (k0.isConnected) { k0.style.opacity = 0; k0.style.transform = 'translateX(-50%) scale(.95)'; setTimeout(() => k0.remove(), 260); } }, 2700);
  }

  const PERK = { ev: 'süre bonusu durdu', kule: 'süre bonusu durdu', bahce: 'altın bonusu durdu', sera: 'altın bonusu durdu', panel: 'sıcak su durdu' }; // js/25 YAPI.perk ile aynı

  function hasarOlayi() {
    const d = oyunDurumu, now = performance.now();
    d.sonHasarMs = now; d.hasarSayisi = (d.hasarSayisi || 0) + 1;
    if (d.kalkanAktif) {
      kalkanVur(); d.sera = 65;
      toastGoster('🛡️ Kalkan koloniyi korudu', 'emerald'); try { hudYenile(); } catch (e) { hataKaydi(e); }
      return;
    }
    const r = window.kolonHasarVer ? window.kolonHasarVer(baskinKat()) : null;
    d.sera = 70;
    try { muzikMotoru.efektCal('alarm'); muzikMotoru.titret([80, 40, 80, 40, 120]); } catch (e) { hataKaydi(e); }
    tahtaCerceve.classList.add('kasa-sars'); setTimeout(() => tahtaCerceve.classList.remove('kasa-sars'), 500);
    if (r) kartGoster(r.ad, PERK[r.t] || 'bonusu durdu', r.kat, r.t, r.gi);
    else { d.kalanSure = Math.max(5, d.kalanSure - 8); toastGoster('Sera bozuldu: −8 sn', 'rose'); }
    try { hudYenile(); } catch (e) { hataKaydi(e); }
  }
  window.__seraHasarTest = hasarOlayi;

  setInterval(() => {
    const d = oyunDurumu; if (!d || d.aktifEkran !== 'game' || d.duraklatildi || window.__duel) { evre = 0; return; }
    const s = d.sera || 0, yeni = s >= 65 ? 2 : s >= 35 ? 1 : 0;
    if (yeni > evre) {
      if (yeni === 1) { toastGoster('Sera bozuluyor: yabancıları temizle', 'amber'); try { muzikMotoru.titret([25, 20]); } catch (e) { hataKaydi(e); } }
      else { toastGoster('Sera çöküyor!', 'rose'); try { muzikMotoru.efektCal('alarm'); muzikMotoru.titret([40, 25, 40]); } catch (e) { hataKaydi(e); } }
    }
    evre = yeni;
    if (s >= 99 && (d.hasarSayisi || 0) < EN_COK && performance.now() - (d.sonHasarMs || -1e9) > BEKLEME) hasarOlayi();
  }, 150);

  baslatKanca('sera-evre-sifirla', _ob => function () { oyunDurumu.hasarSayisi = 0; oyunDurumu.sonHasarMs = -1e9; evre = 0; if (kart) { kart.remove(); kart = null; } return _ob.apply(this, arguments); });
})();

/* ---------- 4) Fırtına bölümü (gezegenin 10. bölümü) ---------- */
(function () {
  baslatKanca('firtina-bolumu', _ob => function () {
    const r = _ob.apply(this, arguments);
    if (!window.__duel && oyunDurumu.bolumNo % 10 === 0) { try { setTimeout(() => { if (DURUM.oyunda()) toastGoster('Fırtına: meteor sık, ödül büyük', 'rose'); }, 600); } catch (e) { hataKaydi(e); } }
    return r;
  });
  yasamKanca('firtina-odulu', _y => function () {
    const d = oyunDurumu, once = d.aktifEkran === 'life';
    const r = _y.apply(this, arguments);
    if (!once && !window.__duel && d.bolumNo % 10 === 0) { d.altin += 60; try { toastGoster('Fırtınayı atlattın: +60 altın', 'emerald'); hudYenile(); } catch (e) { hataKaydi(e); } }
    return r;
  });
})();

(function(){document.querySelectorAll('[data-ik]').forEach(e=>{e.outerHTML=ik(e.dataset.ik,+e.dataset.s||22);});})();
(function(){const d=document.getElementById('ayarSes');})();
