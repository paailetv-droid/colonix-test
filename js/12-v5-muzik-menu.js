/* ColoniX — v5: müzik motoru, menü uyarlaması, otomatik kurallar
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* ===== v5: SAĞLAM İNTERSTELLAR MÜZİK MOTORU (menü ≠ oyun) ===== */
const MZ = { out: null, rev: null, mod: null, adim: 0, sonT: 0 };
const HZ = n => 440 * Math.pow(2, (n - 69) / 12);
const PROG = { menu: [[57, 64, 72, 76], [53, 60, 69, 72], [48, 55, 64, 67], [55, 62, 67, 71]], oyun: [[50, 57, 62, 65], [46, 53, 58, 62], [53, 57, 60, 65], [48, 55, 60, 64]] };
function mzKur(c) {
  if (MZ.out) return;
  const comp = c.createDynamicsCompressor(); MZ.out = c.createGain(); MZ.rev = c.createGain(); MZ.rev.gain.value = 0.55;
  const d1 = c.createDelay(2), d2 = c.createDelay(2), fb = c.createGain(), lp = c.createBiquadFilter();
  d1.delayTime.value = .41; d2.delayTime.value = .63; fb.gain.value = .3; lp.type = 'lowpass'; lp.frequency.value = 2200;
  MZ.rev.connect(d1); MZ.rev.connect(d2); d1.connect(lp); d2.connect(lp); lp.connect(fb); fb.connect(d1); fb.connect(d2); lp.connect(comp);
  MZ.out.connect(comp); comp.connect(c.destination);
}
function organ(c, f, t, dur, v) {
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + dur * 0.35); g.gain.linearRampToValueAtTime(0.0001, t + dur);
  [[1, 1], [2, .45], [3, .2], [4, .12]].forEach(([m, w]) => { const o = c.createOscillator(), og = c.createGain(); o.frequency.value = f * m; og.gain.value = w; o.connect(og); og.connect(g); o.start(t); o.stop(t + dur + .1); });
  g.connect(MZ.out); g.connect(MZ.rev);
}
function pluck(c, f, t, v, d) {
  const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(MZ.out); g.connect(MZ.rev); o.start(t); o.stop(t + d + .05);
}
function mzTik() {
  const m = muzikMotoru, c = m.ctx; if (!c || !m.ayarlar.muzik) return;
  if (c.state !== 'running') { c.resume().catch(() => {}); return; }
  mzKur(c); MZ.out.gain.value = 1.0 * (m.ses ?? 1);
  const mod = oyunDurumu.aktifEkran === 'game' ? 'oyun' : 'menu';
  if (mod !== MZ.mod) { MZ.mod = mod; MZ.adim = 0; MZ.sonT = c.currentTime + 0.05; }
  if (oyunDurumu.duraklatildi) { MZ.sonT = Math.max(MZ.sonT, c.currentTime); return; }
  const as = mod === 'menu' ? 0.6 : 0.22, per = mod === 'menu' ? 8 : 16, tehl = mod === 'oyun' && (oyunDurumu.kirmiziAlarm || oyunDurumu.kalanSure <= 20);
  if (MZ.sonT < c.currentTime) MZ.sonT = c.currentTime + 0.05;
  while (MZ.sonT < c.currentTime + 0.7) {
    const t = MZ.sonT, n = MZ.adim++, ak = PROG[mod][Math.floor(n / per) % 4], k = n % per;
    if (k === 0) { ak.forEach((p, i) => organ(c, HZ(i ? p : p - 12), t, per * as + 1.2, mod === 'menu' ? 0.09 : 0.06)); organ(c, HZ(ak[0] - 24), t, per * as + .8, 0.22); }
    if (mod === 'menu') pluck(c, HZ(ak[[0, 2, 1, 3, 2, 3, 1, 2][k % 8]] + 12), t, 0.14, 1.8);
    else {
      pluck(c, HZ(ak[[0, 1, 2, 3, 2, 1, 2, 3][k % 8]] + (k >= 8 ? 12 : 0)), t, tehl ? 0.18 : 0.12, 0.5);
      if (k % 4 === 0) pluck(c, HZ(ak[0] - 24), t, 0.3, 0.4);
      if (tehl && k % 2 === 0) pluck(c, HZ(ak[3] + 24), t, 0.07, 0.2);
    }
    MZ.sonT += as;
  }
}
SicakOrgMuzikMotoru.prototype.donguyuBaslat = function () {
  if (!this.ayarlar.muzik || this.donguNo) return; MZ.mod = null; this.donguNo = setInterval(mzTik, 150);
};
muzikMotoru.donguyuDurdur(); muzikMotoru.donguyuBaslat();
['pointerdown', 'touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, () => muzikMotoru.kilidiAcVeCal(), { passive: true }));

/* ===== v5: Menü uyarlaması (bize özel: Gezegenler, Yörünge/Sıra Çarpanı, Elementler, Mağaza, Günlük Görev) ===== */
document.getElementById('altNav').innerHTML = [['gezegen', '🪐', 'GEZEGENLER'], ['yorunge', '🚀', 'SIRALAMA'], ['ana', '🛸', 'ANA SAYFA'], ['element', '🧪', 'ELEMENTLER'], ['magaza', '🛒', 'MAĞAZA']]
  .map(([k, i, y]) => `<button id="nav_${k}" onclick="navGit('${k}')" style="flex:1;padding:6px 0 8px;font:800 10px Figtree;color:#dbeafe"><div style="font-size:24px">${i}</div>${y}</button>`).join('');
const bugunStr = () => new Date().toISOString().slice(0, 10);
navRota('yorunge', function (k) { // Sıralama (simüle) paneli
  muzikMotoru.kilidiAcVeCal();
  const p = document.getElementById('panelEkran'); menuYenile();
  ['gezegen', 'yorunge', 'ana', 'element', 'magaza'].forEach(x => { const b = document.getElementById('nav_' + x); if (b) b.style.background = x === k ? '#2563eb' : 'transparent'; });
  let h;
    const ls = siraListe(oyunDurumu.bolumNo, v3.puan), sr = siraNo(oyunDurumu.bolumNo, v3.puan), cp = carpanAl();
    h = `<h2 class="font-display" style="font-size:24px;font-weight:900;text-align:center">🚀 Sıralama</h2>` + `<p style="text-align:center;font-size:12px;color:#fde68a">Rakipler yapay zekâ kaşifleridir (simülasyon); gerçek oyunculu sıralama değildir.</p>` +
      kart(`<div style="text-align:center"><div style="font:900 44px 'Unbounded';color:#fcd34d">#${sr}</div><b>SIRA ÇARPANI x${cp}</b><br><small>Lig puanı: bölümü ne kadar hızlı bitirirsen o kadar artar. Sıran çarpanını belirler:<br>Bölüm sonunda kazandığın altın bu çarpanla artar.<br>🥇 1. sıra: x3 • 🥈🥉 2-3. sıra: x2 • diğerleri: x1.5</small></div>`) +
      kart(ls.map((x, i) => `<div style="display:flex;justify-content:space-between;padding:6px 8px;border-radius:10px;font-weight:800;${x.ben ? 'background:#f59e0b;color:#1c1003' : ''}"><span>#${i + 1} ${x.ad}</span><span>${x.p}</span></div>`).join('')) +
      `<button class="lingo-btn lingo-yesil w-full py-3 rounded-2xl font-display font-black" onclick="oynaBasla()">OYNA VE YÜKSEL</button>`;
  p.innerHTML = h; p.classList.remove('katman-kapali'); p.classList.add('katman-acik');
});
yasamBaslat = function () {
  if (oyunDurumu.aktifEkran === 'life') return;
  window.__ligBiten = true; try { yasamBaslat2(); } finally { window.__ligBiten = false; }
};
function yasamBaslat2() {
  const d = oyunDurumu, esik = hedefEsigiHesapla(d.bolumNo), eski = siraNo(d.bolumNo, v3.puan), kazanc = Math.round(esik * ZORLUK.lig.esikK + Math.max(0, d.kalanSure) * ZORLUK.lig.sureK); // lig puanı: hedef zorluğu + kalan süre (hız)
  v3.puan += kazanc; const yeni = siraNo(d.bolumNo, v3.puan); let cp = yeni === 1 ? 3 : yeni <= 3 ? 2 : 1.5; if (v3.ek.boost > 0) { cp *= 2; v3.ek.boost--; } let altin = Math.round(ZORLUK.ekonomi.bolumAltin * (cp - 1));
  if (!v3.gun || v3.gun.t !== bugunStr()) v3.gun = { t: bugunStr(), ok: 0 };
  let gunB = 0; if (!v3.gun.ok) { v3.gun.ok = 1; gunB = ZORLUK.ekonomi.ilkGunAltin; }
  const E = ZORLUK.ekonomi, tamam = Math.min(E.tamam.ust, E.tamam.taban + E.tamam.artis * d.bolumNo), sureB = Math.min(E.sureUst, Math.floor(Math.max(0, d.kalanSure) / E.sureBolu)), sirab = altin;
  const nDevam = (d.devam || 0) + (d.devamAlt || 0), dK = Math.max(E.devamTaban, 1 - E.devamCeza * nDevam); // devam (altın/reklam) kullanıldıkça bölüm ödülü düşer
  const tamamN = Math.round(tamam * dK), sureBN = Math.round(sureB * dK), sirabN = Math.round(sirab * dK), devamKayip = (tamam + sureB + sirab) - (tamamN + sureBN + sirabN);
  altin = tamamN + sureBN + sirabN + gunB; const oyunIci = Math.round(d.kazAltin || 0);
  d.altin += altin; d.sira = { eski, yeni, kazanc, altin, carpan: cp, goster: true, kalem: { tamam: tamamN, sureB: sureBN, sirab: sirabN, gunB, oyunIci, devamK: nDevam ? dK : 0, devamKayip } }; v3Yaz(); _yasam();
};
/* ===== v5: Birinci bölüme geçerken kurallar OTOMATİK, tıklamasız tam ekran ===== */
let kuralGosterildi = false;
baslatKanca('ilk-kural-ekrani', _ob => function () {
  if (oyunDurumu.bolumNo === 1 && !kuralGosterildi) { kuralGosterildi = true; showScreen('rules'); return; }
  _ob();
});
oynaBasla = function () { window.__duel = null; muzikMotoru.kilidiAcVeCal(); document.getElementById('panelEkran').classList.replace('katman-acik', 'katman-kapali'); oyunuHemenBaslat(); };
k2Dongu = function (ts) {
  if (!ks.on) return;
  ks.t += Math.min(0.1, (ts - (ks.son || ts)) / 1000); ks.son = ts;
  if (ks.t > 4.8) { if (ks.i < KS.length - 1) k2Git(1); else if (!ks.yardim) { k2Bitir(); return; } else ks.t = 0; }
  k2Ciz(ks.t); requestAnimationFrame(k2Dongu);
};
menuYenile();
