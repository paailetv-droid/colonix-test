/* ColoniX — v3: kayıt şeması, hook kayıtları, sıralama, menü
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
  /* ===== v3 YAMASI ===== */
const TABLO = "H Hidrojen,He Helyum,Li Lityum,Be Berilyum,B Bor,C Karbon,N Azot,O Oksijen,F Flor,Ne Neon,Na Sodyum,Mg Magnezyum,Al Alüminyum,Si Silisyum,P Fosfor,S Kükürt,Cl Klor,Ar Argon,K Potasyum,Ca Kalsiyum,Sc Skandiyum,Ti Titanyum,V Vanadyum,Cr Krom,Mn Mangan,Fe Demir,Co Kobalt,Ni Nikel,Cu Bakır,Zn Çinko,Ga Galyum,Ge Germanyum,As Arsenik,Se Selenyum,Br Brom,Kr Kripton,Rb Rubidyum,Sr Stronsiyum,Y İtriyum,Zr Zirkonyum,Nb Niyobyum,Mo Molibden,Tc Teknesyum,Ru Rutenyum,Rh Rodyum,Pd Paladyum,Ag Gümüş,Cd Kadmiyum,In İndiyum,Sn Kalay,Sb Antimon,Te Tellür,I İyot,Xe Ksenon,Cs Sezyum,Ba Baryum,La Lantan,Ce Seryum,Pr Praseodim,Nd Neodim,Pm Prometyum,Sm Samaryum,Eu Evropiyum,Gd Gadolinyum,Tb Terbiyum,Dy Disprosyum,Ho Holmiyum,Er Erbiyum,Tm Tulyum,Yb İterbiyum,Lu Lütesyum,Hf Hafniyum,Ta Tantal,W Tungsten,Re Renyum,Os Osmiyum,Ir İridyum,Pt Platin,Au Altın,Hg Cıva,Tl Talyum,Pb Kurşun,Bi Bizmut,Po Polonyum,At Astatin,Rn Radon,Fr Fransiyum,Ra Radyum,Ac Aktinyum,Th Toryum,Pa Protaktinyum,U Uranyum,Np Neptünyum,Pu Plütonyum,Am Amerisyum,Cm Küriyum,Bk Berkelyum,Cf Kaliforniyum,Es Aynştaynyum,Fm Fermiyum,Md Mendelevyum,No Nobelyum,Lr Lavrensiyum,Rf Rutherfordyum,Db Dubniyum,Sg Seaborgiyum,Bh Bohriyum,Hs Hassiyum,Mt Meitneriyum,Ds Darmstadtiyum,Rg Röntgenyum,Cn Kopernikyum,Nh Nihonyum,Fl Flerovyum,Mc Moskovyum,Lv Livermoryum,Ts Tennesin,Og Oganesson".split(',').map(s => s.split(' '));
/* 119–393: kozmik elementler (IUPAC sistematik adlandırma: Uue, Ubn … Tet). Gerçek tablo 118'dir; ilk 118 gerçek, kalanı oyuna özgü koleksiyon hedefidir. */
{ const K = ['nil', 'un', 'bi', 'tri', 'quad', 'pent', 'hex', 'sept', 'oct', 'enn'], Sm = 'nubtqpsohe'.split(''); const Sm2 = ['n', 'u', 'b', 't', 'q', 'p', 'h', 's', 'o', 'e'];
  const var1 = new Set(TABLO.map(t => t[0]));
  for (let z = 119; z <= 393; z++) { const d = String(z).split('').map(Number); let ad = d.map(i => K[i]).join('').replace(/ii/g, 'i').replace(/nn(?=nil)/g, 'nn'); ad = ad.charAt(0).toUpperCase() + ad.slice(1) + 'ium'; const sim = d.map(i => Sm2[i]).join(''); const S = sim.charAt(0).toUpperCase() + sim.slice(1); if (!var1.has(S)) { var1.add(S); TABLO.push([S, ad]); } }
}
const GERCEK_EL_SAYI = 118;
function hslHex(h, s, l) { s /= 100; l /= 100; const a = s * Math.min(l, 1 - l); const f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); }
TABLO.forEach(([sim, ad], i) => {
  if (ELEMENTLER[sim]) return;
  const h = (i * 47) % 360;
  ELEMENTLER[sim] = { simge: sim, ad, ust: hslHex(h, 90, 76), orta: hslHex(h, 78, 46), alt: hslHex(h, 72, 22), yazi: '#ffffff' };
});
const TUM_EL = TABLO.map(t => t[0]);
const GERCEK_EL = TUM_EL.slice(0, GERCEK_EL_SAYI);

/* Kalıcı veri */
const V3 = 'kozmos_v3';
let v3 = { puan: 0, kesif: [], kural: 0, ek: { kalkan: 0, kara: 0, sure: 0, radar: 0, boost: 0 }, sahip: [], kuf: { tema: '', roket: '🚀', muzik: '' }, seri: { t: '', n: 0 }, rek: { t: '', n: 0 }, gecis: 0, ilk: 0 };
/* ---- Kayıt şeması: sürümlü, bozuk/eski veri yedeklenir, tipler doğrulanır ---- */
const KAYIT_SURUMU = 3;
function kayitYedekle(anahtar, ham, neden) { try { localStorage.setItem(anahtar + '_yedek_' + neden, ham); } catch (e) { hataKaydi(e, 'yedek'); } }
function v3Gecis(o) {
  const say = (x, d) => (typeof x === 'number' && isFinite(x)) ? x : d;
  const dz = (x) => Array.isArray(x) ? x : [];
  const ob = (x, d) => (x && typeof x === 'object' && !Array.isArray(x)) ? x : d;
  o.puan = say(o.puan, 0); o.kural = say(o.kural, 0); o.gecis = say(o.gecis, 0); o.ilk = say(o.ilk, 0);
  o.kesif = dz(o.kesif); o.sahip = dz(o.sahip);
  o.ek = ob(o.ek, {}); o.kuf = ob(o.kuf, {}); o.seri = ob(o.seri, { t: '', n: 0 }); o.rek = ob(o.rek, { t: '', n: 0 });
  o.su = ob(o.su, {}); o.rk = ob(o.rk, {}); o.dg = ob(o.dg, {}); o.bil = ob(o.bil, {}); o.zirve = say(o.zirve, 0);
  o.s = KAYIT_SURUMU; return o;
}
try {
  const ham = localStorage.getItem(V3);
  if (ham) {
    let o = null;
    try { o = JSON.parse(ham); } catch (e) { kayitYedekle(V3, ham, 'bozuk'); hataKaydi(e, 'kayit-bozuk'); }
    if (o && typeof o === 'object') { if ((o.s || 0) < KAYIT_SURUMU) kayitYedekle(V3, ham, 's' + (o.s || 0)); Object.assign(v3, o); }
  }
} catch (e) { hataKaydi(e); }
v3 = v3Gecis(v3);
['kalkan','kara','sure','radar','boost'].forEach(k => v3.ek[k] = v3.ek[k] || 0); v3.kuf = Object.assign({ tema: '', roket: '🚀', muzik: '' }, v3.kuf);
function v3Yaz() { try { localStorage.setItem(V3, JSON.stringify(v3)); } catch (e) { hataKaydi(e); } }

/* 1) Her bölümde rastgele elementler (1: H-O, 2: Li-B, 3: N-C, sonra tüm cetvelden rastgele) */
const SABIT = [['H', 'O'], ['Li', 'B'], ['N', 'C']];
const bolumEl = {};
function bolumElSec(b) {
  if (bolumEl[b]) return bolumEl[b];
  let cift = SABIT[b - 1];
  if (!cift) { const k = [...TUM_EL].sort(() => Math.random() - 0.5); cift = [k[0], k[1]]; }
  const dis = TUM_EL.filter(x => !cift.includes(x)).sort(() => Math.random() - 0.5).slice(0, 3);
  return (bolumEl[b] = { cift, havuz: [cift[0], cift[0], cift[1], cift[1], ...dis] });
}
/* 3) Kademeli hedef ve süre */
const KANCALAR = { yasam: [], ekran: [], hedef: [] };
function yasamKanca(ad, sar) { yasamBaslat = sar(yasamBaslat); KANCALAR.yasam.push(ad); }
function ekranKanca(ad, sar) { showScreen = sar(showScreen); KANCALAR.ekran.push(ad); }
function hedefKanca(ad, sar) { aktifGezegenVeHedefleriAl = sar(aktifGezegenVeHedefleriAl); KANCALAR.hedef.push(ad); }
hedefKanca('bolum-elementleri', _akt => function () {
  const g = GEZEGENLER[oyunDurumu.gezegenIdx] || GEZEGENLER[0], s = bolumElSec(oyunDurumu.bolumNo);
  g.hedefCifti = s.cift; g.havuz = s.havuz; g.sure = 120 + hedefEsigiHesapla(oyunDurumu.bolumNo) * 12;
  return _akt();
});
/* ---- Oyun başlatma kancaları: sıra = kayıt sırası (ilk kayıt en içte). Hata ayıklama: BASLAT_KANCALARI ---- */
const BASLAT_KANCALARI = [];
function baslatKanca(ad, sar) { oyunuHemenBaslat = sar(oyunuHemenBaslat); BASLAT_KANCALARI.push(ad); }
baslatKanca('ek-esyalar-ve-kesif', _basla => function () {
  _basla();
  const d = oyunDurumu;
  d.tutulan = null; d.tutKilit = false; tutGuncelle();
  if (!window.__duel) { d.kalanSure += v3.ek.sure; v3.ek.sure = 0; } // düelloda süre sınırı yok: +30 sn harcanmaz.
  // Kalkan/Kara Delik envanteri artık bölüm başında eklenmez (sabit başlangıç); düğmede yedek olarak sayılır, ücretsiz hak bitince harcanır (js/04 gucHak/gucHarca)
  aktifGezegenVeHedefleriAl().gezegen.hedefCifti.forEach(e => { if (!window.__duel && !v3.kesif.includes(e)) v3.kesif.push(e); });
  v3Yaz(); hudYenile();
});

/* 4) Hold (tutma) + profesyonel kontroller */
function tutGuncelle() {
  const b = document.getElementById('btnTut'); if (!b) return;
  const t = oyunDurumu.tutulan; b.textContent = t ? '⇄ ' + t.element : '⇄ TUT';
  b.style.opacity = oyunDurumu.tutKilit ? .45 : 1;
}
function tutma() {
  const d = oyunDurumu;
  if (d.aktifEkran !== 'game' || d.duraklatildi || d.tutKilit || !d.aktifParca) return;
  const p = d.aktifParca, t = d.tutulan;
  d.tutulan = { sekilTipi: p.sekilTipi, element: p.element };
  if (t) { const m = SEKILLER[t.sekilTipi].map(r => [...r]); d.aktifParca = { sekilTipi: t.sekilTipi, matris: m, element: t.element, x: Math.floor((SUTUN - m[0].length) / 2), y: 0 }; }
  else { d.aktifParca = d.sonrakiParca; d.sonrakiParca = parcaOlustur(); }
  d.tutKilit = true; muzikMotoru.efektCal && muzikMotoru.efektCal('dondur'); tutGuncelle();
}
const _sab = parcayiSabitle;
parcayiSabitle = function () { _sab(); oyunDurumu.tutKilit = false; tutGuncelle(); };
window.addEventListener('keydown', e => { if (e.code === 'KeyC' || e.code === 'ShiftLeft') tutma(); });

/* 5) Puan → yörünge sırası + uzay videosu */
const RAKIP = [['voidwalker_9', 9000], ['luna.07', 7400], ['kozmik34', 6000], ['NovaRider', 4700], ['nebula_k', 3500], ['pixelfox', 2400], ['uranyum92', 1500]];
function siraListe(b, puan) {
  const k = 0.5 + 0.12 * b;
  return [...RAKIP.map(([ad, s]) => ({ ad, p: Math.round(s * k) })), { ad: 'Sen', p: puan, ben: true }].sort((a, c) => c.p - a.p);
}
const siraNo = (b, p) => siraListe(b, p).findIndex(x => x.ben) + 1;
const carpanAl = () => { const s = siraNo(oyunDurumu.bolumNo, v3.puan); return s === 1 ? 3 : s <= 3 ? 2 : 1.5; };
const _yasam = yasamBaslat;
/* (v3.x: burada tanımlı eski yasamBaslat sarmalayıcısı, sonradan tamamen yeniden atandığı için ölü koddu; kaldırıldı) */
/* (v3: bölüm sonu sıralama ekranı dalı — v17'nin tek dokunuşla geçişi sira.goster'i her seferinde kapattığı için ölüydü; kaldırıldı. siraAc() hâlâ menüden/yörünge ekranından çağrılabilir.) */
function siraAc() {
  const s = oyunDurumu.sira, b = oyunDurumu.bolumNo, ls = siraListe(b, v3.puan), lo = siraListe(b, v3.puan - s.kazanc);
  const satir = (x, i) => `<div class="sr" data-ad="${x.ad}" style="top:${i * 44}px;${x.ben ? 'background:linear-gradient(90deg,#f59e0b,#fde68a);color:#1c1003' : ''}"><b>#${i + 1}</b> ${x.ad}<i>${x.p}</i></div>`;
  const el = document.getElementById('siraEkran');
  el.innerHTML = `<div class="yildiz"></div><div style="position:relative;z-index:2;width:100%;max-width:360px">
  <div class="font-display" style="font-size:13px;color:#fcd34d;font-weight:800">BÖLÜM ${b} TAMAMLANDI • +${s.kazanc} PUAN</div>
  <div class="font-display" style="font-size:26px;font-weight:900;margin:2px 0 2px">Yörünge Sıralaması</div>
  <div style="font-size:12px;color:#fde68a;margin-bottom:8px">Rakipleri oyun yönetir.</div>
  <div id="siraYol" style="position:relative;height:${ls.length * 44}px">${lo.map(satir).join('')}<div class="roket" id="siraRoket">${v3.kuf.roket || '🚀'}</div></div>
  <div id="siraSonuc" class="font-display" style="font-size:22px;font-weight:900;margin:10px 0;color:#6ee7b7">#${s.eski} ➜ #${s.yeni} ${s.yeni < s.eski ? '▲' + (s.eski - s.yeni) : '•'}</div><div style="font-weight:800;color:#fcd34d;margin-bottom:6px">🪙 +${s.altin||0} altın • çarpan x${s.carpan||1}</div>
  <button class="lingo-btn lingo-yesil w-full py-3 rounded-2xl font-display font-black" onclick="siraKapat()">SONRAKİ BÖLÜM ▶</button></div>`;
  el.classList.remove('katman-kapali'); el.classList.add('katman-acik');
  setTimeout(() => {
    const yol = document.getElementById('siraYol'); if (!yol) return;
    ls.forEach((x, i) => { const r = yol.querySelector(`[data-ad="${x.ad}"]`); if (r) { r.style.top = i * 44 + 'px'; r.querySelector('i').textContent = x.p; r.firstChild.textContent = '#' + (i + 1); } });
    const ben = ls.findIndex(x => x.ben), ro = document.getElementById('siraRoket'); if (ro) ro.style.top = ben * 44 + 'px';
  }, 1400);
}
function siraKapat() { const el = document.getElementById('siraEkran'); el.classList.remove('katman-acik'); el.classList.add('katman-kapali'); if (typeof _ileri === 'function') _ileri(); }

/* 6) İnterstellar esintili müzik: menü = sakin pad+arpej, oyun = tik-tak nabzı + derin pad */
const AKOR = [[110, 164.81, 220, 261.63, 329.63], [87.31, 130.81, 174.61, 220, 261.63], [130.81, 196, 261.63, 329.63, 392], [98, 146.83, 196, 246.94, 293.66]];
SicakOrgMuzikMotoru.prototype.padCal = function (f, sure, vol) {
  if (!this.ctx || !this.anaKazanc) return;
  const t = this.ctx.currentTime, g = this.ctx.createGain(), fl = this.ctx.createBiquadFilter();
  fl.type = 'lowpass'; fl.frequency.value = 850; g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + sure * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
  [-7, 7].forEach(dt => { const o = this.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt; o.connect(fl); o.start(t); o.stop(t + sure + .05); });
  const sb = this.ctx.createOscillator(); sb.type = 'sine'; sb.frequency.value = f; sb.connect(fl); sb.start(t); sb.stop(t + sure + .05);
  fl.connect(g); g.connect(this.anaKazanc); if (this.yankiGecikme) g.connect(this.yankiGecikme);
};
SicakOrgMuzikMotoru.prototype.donguyuBaslat = function () {
  if (!this.ayarlar.muzik || this.donguNo) return;
  this.anaKazanc && this.anaKazanc.gain.setTargetAtTime(0.6 * (this.ses ?? 1), this.ctx.currentTime, 0.1);
  const ARP = [0, 2, 1, 3, 2, 4, 3, 1];
  this.donguNo = setInterval(() => {
    if (!this.ayarlar.muzik || !this.ctx || oyunDurumu.duraklatildi || oyunDurumu.aktifEkran === 'blackhole') return;
    try {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      const oyun = oyunDurumu.aktifEkran === 'game', tehlike = oyun && (oyunDurumu.kirmiziAlarm || oyunDurumu.kalanSure <= 20);
      const n = this.notaAdimi++, akor = AKOR[Math.floor(n / 8) % 4];
      if (n % 8 === 0) { akor.forEach((f, i) => this.padCal(i ? f : f / 2, 5.2, oyun ? 0.035 : 0.05)); this.basTonCal(akor[0] / 2, 3.5, oyun ? 0.16 : 0.2); }
      if (oyun) {
        this.orgNotalariCikar(1318.5, 0.09, tehlike ? 0.05 : 0.025, false);
        if (tehlike) setTimeout(() => this.orgNotalariCikar(1318.5, 0.09, 0.04, false), 240);
        if (n % 4 === 0) this.basTonCal(akor[0] / 2, 0.9, 0.12);
      } else this.orgNotalariCikar(akor[ARP[n % 8]] * 2, 1.5, 0.05, true);
    } catch (e) { hataKaydi(e); }
  }, 480);
};
if (muzikMotoru.donguNo) { muzikMotoru.donguyuDurdur(); muzikMotoru.donguyuBaslat(); }

/* 8) Yeni menü, alt çubuk ve paneller */
const ced = 'COLO|NIX'.split('|'), renk = ['#3b82f6', '#f59e0b', '#22c55e', '#ef4444', '#3b82f6', '#f97316', '#3b82f6', '#f59e0b', '#22c55e', '#ef4444', '#a855f7', '#f97316'];
function menuKur() {
  document.getElementById('baslikTaslar').innerHTML = ced.map((w, r) => `<div style="display:flex;justify-content:center;gap:3px;margin:3px 0">${[...w].map((h, i) => `<span class="tas" style="background:${renk[r * 6 + i]};transform:rotate(${(i % 2 ? 3 : -3)}deg);width:${r ? 40 : 46}px;height:${r ? 40 : 46}px;font-size:${r ? 24 : 28}px">${h}</span>`).join('')}</div>`).join('');
  kasaEl.insertAdjacentHTML('beforeend', `
  <div id="panelEkran" class="katman-kapali absolute inset-0 z-[44] flex-col p-4 pb-24 overflow-y-auto" style="background:rgba(7,5,18,.94)"></div>
  <nav id="altNav" class="absolute bottom-0 left-0 right-0 z-[46]" style="display:none;background:linear-gradient(180deg,#1e3a8a,#172554);border-top:3px solid #3b82f6">
    ${[['turnuva', '🏆', 'TURNUVA'], ['lig', '🥇', 'LİGLER'], ['ana', '🛸', 'ANA SAYFA'], ['element', '🧊', 'ELEMENTLER'], ['magaza', '🛒', 'MAĞAZA']].map(([k, i, y]) => `<button id="nav_${k}" onclick="navGit('${k}')" style="flex:1;padding:6px 0 8px;font:800 10px Figtree;color:#dbeafe"><div style="font-size:24px">${i}</div>${y}</button>`).join('')}</nav>
  <div id="siraEkran" class="katman-kapali absolute inset-0 z-[52] flex-col items-center justify-center p-5 text-center" style="background:#050310"></div>`);
  const ps = document.querySelector('#siradakiTuval'); if (ps) ps.parentElement.insertAdjacentHTML('afterend', '<button id="btnTut" onclick="tutma()" class="lingo-btn lingo-altin" style="padding:4px 10px;border-radius:12px;font:900 12px Figtree;margin-top:4px">⇄ TUT</button>');
  const as = document.getElementById('ekranAyarlar'); if (as) as.querySelector('div').insertAdjacentHTML('beforeend', '<div style="padding:8px 14px;font:700 12px Figtree">🔊 Ses Seviyesi <input type="range" min="0" max="100" value="100" style="width:100%" oninput="muzikMotoru.ses=this.value/100;muzikMotoru.anaKazanc&&muzikMotoru.anaKazanc.gain.setTargetAtTime(.6*this.value/100,muzikMotoru.ctx.currentTime,.05)"></div>');
  menuYenile();
}
function menuYenileCekirdek() {
  const set = (i, v) => { const e = document.getElementById(i); if (e) e.textContent = v; };
  set('mAltin', oyunDurumu.altin.toLocaleString('tr')); set('mEl', v3.kesif.length + '/' + TUM_EL.length); set('splashBolum', oyunDurumu.bolumNo);
  set('mCarpan', 'x' + carpanAl()); set('mSira', '#' + siraNo(oyunDurumu.bolumNo, v3.puan));
}
/* ---- Ana sayfa/menü yenileme ----
   menuYenile(): menuYenileCekirdek (sayaçlar) → MENU_SONRA aşamaları (kayıt sırasıyla: v11 ana sayfa → avatar seçimi → koloni kartı).
   Katmanlar menuYenile'yi sarmaz; menuSonra(ad, f) ile aşama ekler. Aşama hatası kayda geçer, diğerlerini durdurmaz. */
const MENU_SONRA = [];
function menuSonra(ad, f) { MENU_SONRA.push([ad, f]); }
window.__menuAsamalari = () => MENU_SONRA.map(x => x[0]);
function menuYenile() {
  menuYenileCekirdek();
  for (const [ad, f] of MENU_SONRA) { try { f(); } catch (e) { hataKaydi(e, 'menu-sonra:' + ad); } }
}
const kart = (h) => `<div class="sicak-cam" style="border-radius:18px;padding:12px;margin-bottom:10px">${h}</div>`;
function navCekirdek(k) {
  muzikMotoru.kilidiAcVeCal(); const p = document.getElementById('panelEkran'); menuYenile();
  ['turnuva', 'lig', 'ana', 'element', 'magaza'].forEach(x => { const b = document.getElementById('nav_' + x); if (b) b.style.background = x === k ? '#2563eb' : 'transparent'; });
  if (k === 'ana') { p.classList.remove('katman-acik'); p.classList.add('katman-kapali'); return; }
  let h = '';
  if (k === 'turnuva' || k === 'lig') {
    const ls = siraListe(oyunDurumu.bolumNo, v3.puan), P = v3.puan, ligler = [['Bronz', 0], ['Gümüş', 5000], ['Altın', 20000], ['Elmas', 75000], ['Kozmik', 185000]] /* ≈ ortalama tempoda 4. / 12. / 30. / 60. bölüm */, li = ligler.filter(l => P >= l[1]).length - 1, sn = ligler[li + 1];
    h = `<h2 class="font-display" style="font-size:24px;font-weight:900;text-align:center">${k === 'lig' ? '🥇 Ligler' : '🏆 Günlük Turnuva'}</h2>` + `<p style="text-align:center;font-size:12px;color:#fde68a">Rakipleri oyun yönetir.</p>` +
      (k === 'lig' ? kart(`<b style="color:#fcd34d">${ligler[li][0]} Ligi</b> • ${P} puan${sn ? `<div style="height:8px;background:#0006;border-radius:9px;margin-top:6px"><div style="height:8px;width:${Math.min(100, (P - ligler[li][1]) / (sn[1] - ligler[li][1]) * 100)}%;background:#34d399;border-radius:9px"></div></div><small>${sn[0]} için ${sn[1] - P} puan</small>` : ''}`) : '') +
      kart(ls.map((x, i) => `<div style="display:flex;justify-content:space-between;padding:6px 8px;border-radius:10px;font-weight:800;${x.ben ? 'background:#f59e0b;color:#1c1003' : ''}"><span>#${i + 1} ${x.ad}</span><span>${x.p}</span></div>`).join('')) +
      `<button class="lingo-btn lingo-yesil w-full py-3 rounded-2xl font-display font-black" onclick="oynaBasla()">HEMEN OYNA</button>`;
  } else if (k === 'element') {
    h = `<h2 class="font-display" style="font-size:24px;font-weight:900;text-align:center">🧊 Element Koleksiyonu ${v3.kesif.length}/${TUM_EL.length}</h2><p style="text-align:center;font-size:11px;color:#fde68a">Oynadıkça yeni elementler keşfedilir.</p><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:5px;margin-top:8px">${TUM_EL.map(s => { const a = v3.kesif.includes(s), e = ELEMENTLER[s]; return `<div title="${e.ad}" style="aspect-ratio:1;border-radius:9px;display:flex;flex-direction:column;align-items:center;justify-content:center;font:900 14px Figtree;background:${a ? `linear-gradient(180deg,${e.ust},${e.orta})` : '#1f1b3a'};color:${a ? '#fff' : '#4b4675'}">${s}<small style="font-size:7px">${a ? e.ad.slice(0, 7) : '?'}</small></div>`; }).join('')}</div>`;
  } else {
    const it = [['🛡 Kalkan +1', 80, 'kalkan', 1], ['🕳 Kara Delik +1', 120, 'kara', 1], ['⏱ +30 sn', 60, 'sure', 30]];
    h = `<h2 class="font-display" style="font-size:24px;font-weight:900;text-align:center">🛒 Mağaza</h2><p style="text-align:center;color:#fcd34d;font-weight:800">✦ ${oyunDurumu.altin} Altın</p>` + it.map(([a, f, key, m]) => kart(`<div style="display:flex;justify-content:space-between;align-items:center;font-weight:800">${a}<button class="lingo-btn lingo-altin" style="padding:6px 14px;border-radius:12px;font-weight:900" onclick="satinAl('${key}',${f},${m})">✦ ${f}</button></div><small>Sonraki bölümde geçerli</small>`)).join('') + kart('<b>Pro İpuçları</b><br><small>• Hold (⇄ TUT / C): uygun olmayan parçayı sakla.<br>• Karanlık madde izi: parçanın nereye düşeceğini gösterir.<br>• Düz yüzey bırak, boşluk kalmasın.<br>• Sonraki parçaya bakıp 2 hamle önceden planla.<br>• Hedef elementleri aynı satır/sütunda topla.<br>• Zaman azalırken hızlı bırak (Space).</small>');
  }
  p.innerHTML = h; p.classList.remove('katman-kapali'); p.classList.add('katman-acik');
}
/* ---- Alt menü / panel gezinmesi ----
   navGit(k): __v11Panel = k → rota işleyicisi (NAV_ROTALARI[k], yoksa navCekirdek) → NAV_SONRA aşamaları (kayıt sırasıyla).
   Katmanlar navGit'i sarmaz: navRota(anahtar|[anahtarlar], f) ile rota ekler (aynı anahtara sonra kaydolan eskisinin yerine geçer),
   navSonra(ad, f) ile her gezinmeden sonra çalışacak aşama ekler. navCekirdek: turnuva/lig/ana ve bilinmeyen anahtarların varsayılanı. */
const NAV_ROTALARI = {}, NAV_SONRA = [];
function navRota(anahtar, f) { [].concat(anahtar).forEach(k => { NAV_ROTALARI[k] = f; }); }
function navSonra(ad, f) { NAV_SONRA.push([ad, f]); }
window.__navDurum = () => ({ rotalar: Object.keys(NAV_ROTALARI), sonra: NAV_SONRA.map(x => x[0]) });
function navGit(k) {
  window.__v11Panel = k;
  (NAV_ROTALARI[k] || navCekirdek)(k);
  for (const [ad, f] of NAV_SONRA) { try { f(k); } catch (e) { hataKaydi(e, 'nav-sonra:' + ad); } }
}
function satinAl(key, f, m) {
  if (oyunDurumu.altin < f) return toastGoster(`${f - oyunDurumu.altin} altın eksik`, 'rose');
  oyunDurumu.altin -= f; v3.ek[key] += m; v3Yaz(); ayarlariYaz(muzikMotoru.ayarlar); navGit('magaza'); toastGoster('Satın alındı: sende ' + v3.ek[key], 'emerald');
}
/* 9) OYNA: ilk kez kurallar (tam ekran video), sonra doğrudan oyun */
function oynaBasla() {
  try { const u = window.__uykuBilgi && __uykuBilgi(); if (u && !window.__duel) { toastGoster('Uyuyorsun: oyun kapalı', 'sky'); return; } } catch (e) { }
  muzikMotoru.kilidiAcVeCal(); document.getElementById('panelEkran').classList.replace('katman-acik', 'katman-kapali');
  if (!v3.kural) { showScreen('rules'); } else oyunuHemenBaslat();
}
document.getElementById('btnOyunaGir').addEventListener('click', () => { v3.kural = 1; v3Yaz(); });
ekranKanca('alt-menu-paneli', _show => function (h) {
  _show(h); const nav = document.getElementById('altNav'), p = document.getElementById('panelEkran'), s = h === 'splash';
  if (nav) { nav.style.display = s ? 'flex' : 'none'; if (s) menuYenile(); }
  if (p && !s) { p.classList.remove('katman-acik'); p.classList.add('katman-kapali'); }
  const sr = document.getElementById('siraEkran'); if (sr && h !== 'life') { sr.classList.remove('katman-acik'); sr.classList.add('katman-kapali'); }
});
const _gm = gifKuralMetniniGuncelle;
gifKuralMetniniGuncelle = function () { _gm(); const c = document.getElementById('gifKuralKanvas'); c.style.animation = 'none'; void c.offsetWidth; c.style.animation = 'kuralGecis .7s ease'; };
GIF_KURALLAR[3].aciklama = 'Hedef 5 ile başlar, bölüm geçtikçe 20\'ye kadar artar; süre de kademeli uzar. Her bölümde cetvelden farklı elementler gelir!';
menuKur(); showScreen('splash');
