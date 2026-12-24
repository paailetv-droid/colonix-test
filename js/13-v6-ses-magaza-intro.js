/* ColoniX — v6: ses dosyası müziği, mağaza, tanıtım videosu
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* ===== v6: GERÇEK SES DOSYASI MÜZİĞİ (sessiz modda da çalar) ===== */
const PROG_ORJ = JSON.parse(JSON.stringify(PROG));
const PROG_UFUK = { menu: [[57, 64, 69, 72], [55, 62, 67, 71], [53, 60, 65, 69], [52, 59, 64, 68]], oyun: [[45, 52, 57, 60], [43, 50, 55, 59], [41, 48, 53, 57], [40, 47, 52, 56]] };
const MA = { acik: false, menu: null, oyun: null, vol: { menu: 0, oyun: 0 }, iv: null };
function mzSentez(mod) {
  const SR = 22050, as = mod === 'menu' ? 0.6 : 0.22, per = mod === 'menu' ? 8 : 16, L = Math.round(4 * per * as * SR), buf = new Float32Array(L), P = PROG[mod];
  const T = 6.2832;
  const org = (f, t0, dur, v) => { const n0 = Math.round(t0 * SR), n = Math.round(dur * SR), a = dur * .35; for (let i = 0; i < n; i++) { const t = i / SR, e = t < a ? t / a : (dur - t) / (dur - a); buf[(n0 + i) % L] += v * e * (Math.sin(T * f * t) + .45 * Math.sin(2 * T * f * t) + .2 * Math.sin(3 * T * f * t) + .12 * Math.sin(4 * T * f * t)); } };
  const plk = (f, t0, dur, v) => { const n0 = Math.round(t0 * SR), n = Math.round(dur * SR); for (let i = 0; i < n; i++) { const t = i / SR, e = Math.exp(-t * 5 / dur) * Math.min(1, t * 200); buf[(n0 + i) % L] += v * e * (Math.sin(T * f * t) + .3 * Math.sin(2 * T * f * t) * Math.exp(-t * 4)); } };
  for (let n = 0; n < 4 * per; n++) {
    const ak = P[Math.floor(n / per) % 4], k = n % per, t = n * as;
    if (k === 0) { ak.forEach((p, i) => org(HZ(i ? p : p - 12), t, per * as + 1.2, mod === 'menu' ? .09 : .06)); org(HZ(ak[0] - 24), t, per * as + .8, .22); }
    if (mod === 'menu') plk(HZ(ak[[0, 2, 1, 3, 2, 3, 1, 2][k % 8]] + 12), t, 1.8, .14);
    else { plk(HZ(ak[[0, 1, 2, 3, 2, 1, 2, 3][k % 8]] + (k >= 8 ? 12 : 0)), t, .5, .12); if (k % 4 === 0) plk(HZ(ak[0] - 24), t, .4, .3); }
  }
  const out = new Float32Array(L), y = [[.37, .38], [.53, .33], [.71, .25]].map(([d, g]) => { const dl = Math.round(d * SR), z = new Float32Array(L); for (let ps = 0; ps < 3; ps++) for (let i = 0; i < L; i++) z[i] = buf[i] + g * z[(i - dl + L) % L]; return z; });
  let pk = 0; for (let i = 0; i < L; i++) { out[i] = buf[i] * .7 + (y[0][i] + y[1][i] + y[2][i]) * .22; pk = Math.max(pk, Math.abs(out[i])); }
  for (let i = 0; i < L; i++) out[i] *= .85 / (pk || 1);
  return { f: out, SR };
}
function wavUrl({ f, SR }) {
  const n = f.length, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, f[i])) * 32767, true);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
function maHazirla(k) {
  if (MA[k]) return; const s = mzSentez(k), t = { s, el: null, node: null, g: null, vol: 0 };
  try { t.el = new Audio(wavUrl(s)); t.el.loop = true; t.el.volume = 0; t.el.preload = 'auto'; t.el.onerror = () => { t.el = null; }; } catch (e) { t.el = null; }
  MA[k] = t;
}
function maCal(t) {
  if (t.el) { t.el.play().catch(() => {}); return; }
  const c = muzikMotoru.ctx; if (!c) return;
  if (!t.node) { const b = c.createBuffer(1, t.s.f.length, t.s.SR); b.getChannelData(0).set(t.s.f); t.node = c.createBufferSource(); t.node.buffer = b; t.node.loop = true; t.g = c.createGain(); t.g.gain.value = 0; t.node.connect(t.g); t.g.connect(c.destination); t.node.start(); }
  if (c.state === 'suspended') c.resume().catch(() => {});
}
const maDurdu = t => t.el ? t.el.paused : !t.node;
function maAc() {
  MA.acik = true; maHazirla('menu');
  if (!MA.oyun && !MA.r) MA.r = setTimeout(() => { maHazirla('oyun'); MA.r = 0; maKilit(); }, 900);
  maKilit();
}
function maKilit() { if (!muzikMotoru.ayarlar.muzik) return; ['menu', 'oyun'].forEach(k => { if (MA[k] && maDurdu(MA[k])) maCal(MA[k]); }); }
function maTik() {
  const m = muzikMotoru, d = oyunDurumu, mod = d.aktifEkran === 'game' ? 'oyun' : 'menu', tehl = mod === 'oyun' && (d.kirmiziAlarm || d.kalanSure <= 20);
  ['menu', 'oyun'].forEach(k => {
    const t = MA[k]; if (!t) return;
    const h = m.ayarlar.muzik && k === mod ? 0.85 * (m.ses ?? 1) * (d.duraklatildi ? .4 : 1) : 0;
    t.vol += (h - t.vol) * .12; const v = Math.max(0, Math.min(1, t.vol));
    if (t.el) { t.el.volume = v; if (h > 0 && t.el.paused && MA.acik) t.el.play().catch(() => {}); if (h === 0 && v < .01 && !t.el.paused) t.el.pause(); t.el.playbackRate = tehl ? 1.1 : 1; }
    else if (t.g) t.g.gain.value = v; else if (h > 0 && MA.acik) maCal(t);
  });
}
SicakOrgMuzikMotoru.prototype.donguyuBaslat = function () { if (!this.ayarlar.muzik || this.donguNo) return; this.donguNo = setInterval(maTik, 120); };
const _dd = SicakOrgMuzikMotoru.prototype.donguyuDurdur;
SicakOrgMuzikMotoru.prototype.donguyuDurdur = function () { _dd.call(this); ['menu', 'oyun'].forEach(k => { if (MA[k] && MA[k].el) MA[k].el.pause(); if (MA[k] && MA[k].g) MA[k].g.gain.value = 0; }); };
muzikMotoru.donguyuDurdur(); muzikMotoru.donguyuBaslat();
['pointerdown', 'touchend', 'click'].forEach(ev => document.addEventListener(ev, () => { if (muzikMotoru.ayarlar.muzik) { maAc(); muzikMotoru.donguyuBaslat(); } }, { passive: true }));

/* ===== v6: MAĞAZA (altın paketleri, güçlendirici, görünüm, keşif kutusu, kazanma yolları) ===== */
const PAKET = [['500', 500, '₺59,99', ''], ['1.200', 1200, '₺129,99', '%20 bonus'], ['3.000', 3000, '₺299,99', '⭐ EN POPÜLER • %30 bonus'], ['8.000', 8000, '₺699,99', '%40 bonus']];
const GUC = [['🛡 Kalkan +1', 40, 'kalkan', 1, 'Bölümdeki 2 hakkın bitince kullanılır'], ['🕳 Kara Delik +1', 60, 'kara', 1, 'Bölümdeki 2 hakkın bitince kullanılır'], ['⏱ +30 sn', 60, 'sure', 30, 'Sonraki bölümde'], ['📡 Element Radarı', 70, 'radar', 1, 'Hedef elementler daha sık düşer'], ['⚡ Çift Element', 150, 'boost', 3, '3 bölüm boyunca 2 kat element']];
const GOR = [['tema', '🎨 Neon Bloklar', 1200, 'hue-rotate(70deg) saturate(1.5)'], ['tema', '❄ Buz Bloklar', 1200, 'hue-rotate(150deg) brightness(1.1)'], ['tema', '💎 Kristal Bloklar', 2000, 'saturate(1.8) contrast(1.1)'], ['roket', '🛸 UFO Roketi', 600, '🛸'], ['roket', '☄ Kuyruklu Yıldız', 600, '☄️'], ['muzik', '🎼 Olay Ufku Müziği', 1000, 'ufuk']];
const gecisAktif = () => Date.now() < v3.gecis, kaydet = () => { v3Yaz(); ayarlariYaz(muzikMotoru.ayarlar); menuYenile(); };
kasaEl.insertAdjacentHTML('beforeend', '<div id="odemeSheet" class="katman-kapali absolute inset-0 z-[57] flex-col justify-end" style="background:#000a"></div><div id="reklamSim" class="katman-kapali absolute inset-0 flex-col items-center justify-center text-center" style="z-index:120;background:#050310"></div>');
function odemeAc(i) {
  const pass = i < 0, pk = PAKET[i], el = document.getElementById('odemeSheet');
  el.innerHTML = `<div class="sicak-cam" style="border-radius:26px 26px 0 0;padding:20px;text-align:center"><div style="font:900 26px 'Unbounded';color:#fcd34d">${pass ? '🌌 Kozmik Geçiş' : '🪙 ' + pk[0] + ' Altın'}</div><div style="font-size:30px;font-weight:900;margin:6px 0">${pass ? (window.fiyat ? fiyat('kozmik_gecis', '₺99,99') : '₺99,99') + ' / hafta' : pk[2]}</div>${window.KOZMOS_YAYIN.surum === 'uretim' ? '' : '<div style="font-size:13px;color:#bfdbfe;margin-bottom:12px">Geliştirme modu: gerçek ödeme alınmaz. Mağaza eklentisi bağlanınca (KOZMOS_ODEME.satinAl) burası gerçek ödeme olur.</div>'}<button class="lingo-btn lingo-altin w-full py-3 rounded-2xl font-black" onclick="satinAlBas(${i})">${window.KOZMOS_YAYIN.surum === 'uretim' ? 'Satın al' : '🧪 TEST MODU: ücretsiz ver'}</button><button class="lingo-btn lingo-cam w-full py-2.5 rounded-2xl font-black mt-2" onclick="odemeKapat()">Vazgeç</button></div>`;
  el.classList.replace('katman-kapali', 'katman-acik');
}
function odemeKapat() { document.getElementById('odemeSheet').classList.replace('katman-acik', 'katman-kapali'); }
function testVer(i) {
  if (i < 0) { v3.gecis = Date.now() + 7 * 864e5; oyunDurumu.altin += 100; toastGoster('🌌 Kozmik Geçiş aktif! +100 altın'); }
  else { const g = PAKET[i][1] * (v3.ilk ? 1 : 2); v3.ilk = 1; oyunDurumu.altin += g; toastGoster('🪙 +' + g + ' altın' + (g > PAKET[i][1] ? ' (ilk alım x2!)' : '')); }
  odemeKapat(); kaydet(); navGit('magaza');
}
function reklamIzle() {
  if (v3.rek.t !== bugunStr()) v3.rek = { t: bugunStr(), n: 0 };
  if (v3.rek.n >= 5) return toastGoster('Bugünlük reklam hakkın bitti');
  const el = document.getElementById('reklamSim'); el.classList.replace('katman-kapali', 'katman-acik'); let s = 5;
  const yaz = () => el.innerHTML = `<div style="font-size:60px">🎬</div><div class="font-display" style="font-size:22px;font-weight:900;color:#fcd34d">TEST REKLAMI</div><div style="font-size:40px;font-weight:900">${s}</div>`; yaz();
  const iv = setInterval(() => { s--; if (s <= 0) { clearInterval(iv); el.classList.replace('katman-acik', 'katman-kapali'); const g = gecisAktif() ? 100 : 50; v3.rek.n++; oyunDurumu.altin += g; toastGoster('🪙 +' + g + ' altın'); kaydet(); navGit('magaza'); } else yaz(); }, 1000);
}
function gunlukOdul() {
  const dun = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  if (v3.seri.t === bugunStr()) return toastGoster('Bugünün ödülünü aldın');
  v3.seri = { t: bugunStr(), n: v3.seri.t === dun ? v3.seri.n + 1 : 1 };
  const g = ZORLUK.ekonomi.seri[(v3.seri.n - 1) % 7] * (gecisAktif() ? 2 : 1); oyunDurumu.altin += g; toastGoster(`🎁 ${v3.seri.n}. gün serisi: +${g} altın`); kaydet(); navGit('magaza');
}
function esyaIslem(i) {
  const [tur, ad, f, v] = GOR[i];
  let msg; const yeni = !v3.sahip.includes(ad); // yeni alınan araç hemen Galaksi haritasında gösterilir
  if (!v3.sahip.includes(ad)) { if (oyunDurumu.altin < f) return toastGoster(`${f - oyunDurumu.altin} altın eksik`, 'rose'); oyunDurumu.altin -= f; v3.sahip.push(ad); msg = `Satın alındı ve kullanımda: ${ad}`; }
  else msg = v3.kuf[tur] === v ? `Çıkarıldı: ${ad}` : `Kullanımda: ${ad}`;
  v3.kuf[tur] = v3.kuf[tur] === v ? (tur === 'roket' ? '🚀' : '') : v; kuflariUygula(); kaydet(); navGit('magaza'); if (yeni && tur === 'roket' && window.aracDene) navGit('gezegen'); toastGoster(yeni && tur === 'tema' ? `${msg}. Bölümde görürsün.` : msg, 'emerald');
}
function kuflariUygula() {
  tahtaKanvas.style.filter = ''; // tema artık blok çiziminde (js/17 __temaParam)
  const u = v3.kuf.muzik === 'ufuk'; Object.assign(PROG, JSON.parse(JSON.stringify(u ? PROG_UFUK : PROG_ORJ)));
  ['menu', 'oyun'].forEach(k => { if (MA[k] && MA[k].s && MA[k].pk !== u) { if (MA[k].el) MA[k].el.pause(); if (MA[k].node) try { MA[k].node.stop(); } catch (e) { hataKaydi(e); } MA[k] = null; } });
  MA.pk = u; if (MA.acik) { maHazirla('menu'); maHazirla('oyun'); MA.menu.pk = MA.oyun.pk = u; maKilit(); }
}
function kutuAc() {
  let kal = GERCEK_EL.filter(e => !v3.kesif.includes(e)); if (!kal.length) kal = TUM_EL.filter(e => !v3.kesif.includes(e)); if (!kal.length) return toastGoster('Tüm elementleri keşfettin! 🎉');
  if (oyunDurumu.altin < 150) return toastGoster(`${150 - oyunDurumu.altin} altın eksik`, 'rose');
  const st = window.setEksik ? kal.filter(e => setEksik().includes(e)) : []; if (st.length) kal = st; // önce ödüllü koleksiyonların eksikleri çıkar
  oyunDurumu.altin -= 150; const e = kal[Math.floor(Math.random() * kal.length)]; v3.kesif.push(e); kaydet(); navGit('magaza'); if (window.v11Kutla) v11Kutla(e);
}
navRota('magaza', function (k) { // Mağaza paneli (v11 'Özel teklifler' eklentisi navSonra ile 18-v11'de)
  muzikMotoru.kilidiAcVeCal(); menuYenile(); const p = document.getElementById('panelEkran');
  ['gezegen', 'ana', 'element', 'magaza'].forEach(x => { const b = document.getElementById('nav_' + x); if (b) b.style.background = x === k ? '#2563eb' : 'transparent'; });
  const baslik = t => `<div class="font-display" style="font-size:17px;font-weight:900;color:#fcd34d;margin:10px 0 6px">${t}</div>`, sat = (a, b, btn) => kart(`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:800"><div>${a}<div style="font-size:11px;font-weight:600;color:#bfdbfe">${b}</div></div>${btn}</div>`);
  const bt = (t, f, cls = 'lingo-altin') => `<button class="lingo-btn ${cls}" style="padding:7px 13px;border-radius:12px;font-weight:900;white-space:nowrap" onclick="${f}">${t}</button>`;
  const seriBugun = v3.seri.t === bugunStr();
  p.innerHTML = `<h2 class="font-display" style="font-size:26px;font-weight:900;text-align:center">🛒 Mağaza</h2><p style="text-align:center;color:#fcd34d;font-weight:900;font-size:18px">🪙 ${oyunDurumu.altin}${gecisAktif() ? ' • 🌌 Geçiş aktif' : ''}</p>` +
    baslik('🪙 Altın Paketleri' + (v3.ilk ? '' : ' • İLK ALIM x2!')) + PAKET.map((x, i) => sat(`${x[0]} Altın`, x[3] || 'Başlangıç paketi', bt(x[2], `odemeAc(${i})`, 'lingo-yesil'))).join('') +
    sat('🌌 Kozmik Geçiş', 'Ödüller reklamsız gelir • günlük ödül x2 • +100 altın', bt((window.fiyat ? fiyat('kozmik_gecis', '₺99,99') : '₺99,99') + '/hf', 'odemeAc(-1)', 'lingo-yesil')) +
    baslik('🆓 Altın Kazan') + sat(`🎁 Günlük Ödül (seri ${v3.seri.n})`, '7 günlük seri: 10 → 75 altın', bt(seriBugun ? '✓ Alındı' : 'AL', 'gunlukOdul()')) + sat('🎬 Reklam İzle', `+${ZORLUK.ekonomi.reklamAltin * (gecisAktif() ? 2 : 1)} altın • bugün ${v3.rek.t === bugunStr() ? v3.rek.n : 0}/5`, bt('İZLE', 'reklamIzle()')) +
    baslik('⚡ Güçlendiriciler') + GUC.map(([a, f, key, m, n]) => sat(a, `${n}${v3.ek[key] ? ' • Sende: ' + v3.ek[key] : ''}`, bt('🪙 ' + f, `satinAl('${key}',${f},${m})`))).join('') +
    baslik('🎨 Görünümler') + GOR.map((g, i) => { const sh = v3.sahip.includes(g[1]), ak = v3.kuf[g[0]] === g[3]; const ACK = ['Neon blok, tahta ve arka plan', 'Buz blok, tahta ve arka plan', 'Kristal blok, tahta ve arka plan', 'Ana ekran, harita ve bölüm sonunda görünür', 'Ana ekran, harita ve bölüm sonunda görünür', 'Menü ve oyun müziği "Olay Ufku" bestesine geçer'][i] || ''; const onz = g[0] === 'tema' ? `<img alt="" src="${window.temaOnizle ? temaOnizle(g[3]) : ''}" style="display:block;width:84px;height:84px;border-radius:12px;margin:6px 0">` : g[0] === 'roket' ? `<span data-noemoji="1" style="display:block;margin:6px 0">${window.aracSvg ? aracSvg(g[3], 64) : ''}</span>` : ''; return sat(g[1], (onz ? onz + ' ' : '') + ACK + (sh ? (ak ? ' • ✓ Kullanımda' : ' • Sende') : ''), `<div style="display:flex;flex-direction:column;gap:6px;flex:none">${bt(sh ? (ak ? 'ÇIKAR' : 'KULLAN') : '🪙 ' + g[2], `esyaIslem(${i})`)}${g[0] === 'roket' ? bt('GÖR', `aracDene('${g[3]}')`, 'lingo-yesil') : g[0] === 'muzik' ? bt('DİNLE', 'ufukDinle(this)', 'lingo-yesil" id="ufukDn') : ''}</div>`); }).join('') +
    baslik('🧪 Keşif') + sat('📦 Element Keşif Kutusu', `Kilitli bir elementi açar • ${v3.kesif.length}/${TUM_EL.length}`, bt('🪙 150', 'kutuAc()')) +
    (!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()) ? '' : kart(`<b>Mağaza ve gizlilik</b><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">${bt('Satın alımları geri yükle', 'satinAlimlariGeriYukle()', 'lingo-yesil')}${bt('Reklam / gizlilik seçenekleri', 'gizlilikSecenekleri()', 'lingo-yesil')}</div>`)) +
    kart('<b>Pro İpuçları</b><br><small>• Hold (⇄ TUT / C): uygun olmayan parçayı sakla.<br>• Karanlık madde izi parçanın düşeceği yeri gösterir.<br>• Düz yüzey bırak, boşluk kalmasın.<br>• Sonraki parçaya bakıp 2 hamle önceden planla.</small>');
  p.classList.replace('katman-kapali', 'katman-acik');
});
document.getElementById('karaDelikDugmeleri').insertAdjacentHTML('afterbegin', '<button type="button" onclick="altinlaDevam()" class="lingo-btn lingo-altin w-full py-3.5 px-3 rounded-2xl font-black text-sm">🪙 Altınla Devam Et (100)</button>');
function altinlaDevam() {
  const d = oyunDurumu, E = ZORLUK.ekonomi, n = d.devamAlt || 0;
  const bedel = E.devamAltin[Math.min(n, E.devamAltin.length - 1)]; // sınırsız: 4. ve sonrası 300
  if (d.altin < bedel) return toastGoster(`${bedel - d.altin} altın eksik`, 'rose');
  d.altin -= bedel; d.devamAlt = n + 1; ayarlariYaz(muzikMotoru.ayarlar); const sil = Math.floor(SATIR / 2); d.izgara.splice(0, sil); for (let i = 0; i < sil; i++) d.izgara.unshift(Array(SUTUN).fill(null));
  d.sera = 0; d.farkliPatlamaSayisi = 0; d.kirmiziAlarm = false; kasaEl.classList.remove('kirmizi-alarm-ekran'); d.kalanSure = d.kalanSure > 0 ? d.kalanSure : 30; showScreen('game'); hudYenile(); toastGoster('🪙 Devam! Kaldığın süreden');
}
/* Element Radarı: hedef elementler havuzda ikiye katlanır */
baslatKanca('radar-esyasi', _ob2 => function () {
  if (oyunDurumu.bolumNo === 1 && !kuralGosterildi) return _ob2();
  if (v3.ek.radar > 0 && !window.__duel) { const s = bolumElSec(oyunDurumu.bolumNo); if (!s.radar) { s.havuz.push(...s.cift, ...s.cift); s.radar = 1; v3.ek.radar--; v3Yaz(); } } // düelloda ve radarı açık bölümün tekrarında harcanmaz
  _ob2();
});
kuflariUygula();

/* ===== v6: UZAY GEZİSİ TANITIM VİDEOSU ===== */
kasaEl.insertAdjacentHTML('beforeend', `<div id="ekranIntro" class="absolute inset-0 z-[60]" style="background:#02010a">
 <canvas id="introKanvas" style="position:absolute;inset:0;width:100%;height:100%"></canvas>
 <div id="introYazi" class="font-display" style="position:absolute;left:0;right:0;bottom:14%;text-align:center;font-size:28px;font-weight:900;color:#fff;text-shadow:0 3px 14px #000;padding:0 16px;line-height:1.2"></div>
 <div id="introBasla" style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:radial-gradient(circle,#2a1a5e,#02010a)"><div style="font-size:72px">🪐</div><div class="font-display" style="font-size:36px;font-weight:900;color:#fcd34d;text-align:center">COLONIX</div><button class="lingo-btn lingo-yesil" onclick="introBasla()" style="padding:16px 34px;border-radius:22px;font:900 24px 'Unbounded'">▶ UZAYA ÇIK</button><div style="font-size:13px;color:#bfdbfe">🔊 Sesini aç</div></div>
 <button id="introAtla" class="pill" style="position:absolute;top:14px;right:12px;display:none" onclick="introBitir()">Atla ⏭</button></div>`);
const IN = { on: false, t: 0, son: 0, sc: -1, y: Array.from({ length: 140 }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() })), p: Array.from({ length: 70 }, () => ({ a: Math.random() * 6.28, r: .15 + Math.random() * .5 })) };
const INYAZI = ['Dünya\'dan kalkış… 🚀', 'Gezegenler arasında yolculuk 🪐', 'Her bölüm bir gezegene yaşam getirir 🌱', 'Dikkat: Kara delik! Tahtayı doldurma ⚠️', 'Hazır mısın?'];
function introBasla() {
  muzikMotoru.kilidiAcVeCal(); maAc(); muzikMotoru.donguyuBaslat();
  document.getElementById('introBasla').style.display = 'none'; document.getElementById('introAtla').style.display = 'block'; IN.on = true; IN.t = 0; IN.son = 0; requestAnimationFrame(introDongu);
}
function introBitir() { IN.on = false; document.getElementById('ekranIntro').style.display = 'none'; showScreen('splash'); }
function introDongu(ts) { if (!IN.on) return; IN.t += Math.min(.1, (ts - (IN.son || ts)) / 1000); IN.son = ts; if (IN.t > 25) return introBitir(); introCiz(IN.t); requestAnimationFrame(introDongu); }
function introCiz(t) {
  const c = document.getElementById('introKanvas'); if (c.width !== c.clientWidth || c.height !== c.clientHeight) { c.width = c.clientWidth; c.height = c.clientHeight; }
  const x = c.getContext('2d'), W = c.width, H = c.height, cx = W / 2, cy = H / 2, B = [0, 5, 10, 15, 21], sc = t < 5 ? 0 : t < 10 ? 1 : t < 15 ? 2 : t < 21 ? 3 : 4, lt = t - B[sc];
  if (sc !== IN.sc) { IN.sc = sc; document.getElementById('introYazi').textContent = INYAZI[sc]; }
  x.fillStyle = '#02010a'; x.fillRect(0, 0, W, H);
  const hiz = sc === 0 ? .5 + lt * 1.6 : sc === 1 ? 3 : sc === 2 ? .3 : .6;
  IN.y.forEach(s => { s.z -= hiz * .004; if (s.z <= .02) s.z = 1; const k = W * .5, px = cx + s.x / s.z * k, py = cy + s.y / s.z * k, pz = Math.min(1, s.z + hiz * .02), qx = cx + s.x / pz * k, qy = cy + s.y / pz * k; x.strokeStyle = `rgba(255,255,255,${1 - s.z})`; x.lineWidth = 1.5 * (1 - s.z) + .4; x.beginPath(); x.moveTo(qx, qy); x.lineTo(px, py); x.stroke(); });
  const gez = (px, py, r, a, b) => { const g = x.createRadialGradient(px - r * .3, py - r * .3, r * .1, px, py, r); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 6.2832); x.fill(); };
  const emo = (e, px, py, s) => { x.font = s + 'px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, px, py); };
  const roket = v3.kuf.roket || '🚀';
  if (sc === 0) { const R = W * .9 - lt * W * .1; gez(cx, H + R * .5 + lt * H * .1, R, '#7dd3fc', '#14532d'); const ry = H * .6 - lt * H * .05; const fg = x.createLinearGradient(0, ry, 0, ry + 120); fg.addColorStop(0, '#fbbf24'); fg.addColorStop(1, 'transparent'); x.fillStyle = fg; x.fillRect(cx - 8 + Math.sin(t * 40) * 3, ry + 18, 16, 90); emo(roket, cx, ry, 70); }
  else if (sc === 1) { const p = lt / 5; gez(W * (1.15 - p * 1.4), H * .28, W * .16, '#fde68a', '#b45309'); x.strokeStyle = '#fde68acc'; x.lineWidth = 5; x.beginPath(); x.ellipse(W * (1.15 - p * 1.4), H * .28, W * .3, W * .07, -.25, 0, 6.2832); x.stroke(); gez(W * (1.9 - p * 1.6), H * .42, W * .22, '#fdba74', '#7c2d12'); gez(W * (2.4 - p * 1.9), H * .2, W * .1, '#a5f3fc', '#0e7490'); emo(roket, cx, H * .62 + Math.sin(t * 3) * 8, 64); }
  else if (sc === 2) { const g = Math.min(1, lt / 3.5), R = W * .28, py = cy - 30; gez(cx, py, R, '#a16207', '#451a03'); x.save(); x.beginPath(); x.arc(cx, py, R, 0, 6.2832); x.clip(); x.globalAlpha = g; gez(cx, py, R, '#38bdf8', '#064e3b'); for (let i = 0; i < 9; i++) { x.fillStyle = '#22c55e'; x.beginPath(); x.arc(cx + Math.cos(i * 2.1 + t * .3) * R * .6, py + Math.sin(i * 1.7) * R * .6, R * .2, 0, 6.2832); x.fill(); } x.fillStyle = '#ffffff99'; for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse(cx + Math.cos(i * 1.6 + t * .5) * R * .6, py - R * .4 + i * R * .25, R * .3, R * .06, 0, 0, 6.2832); x.fill(); } x.restore(); if (g > .6) emo('🌱', cx, py - R - 24, 40); }
  else if (sc === 3) {
    const py = cy - 20, R = W * .09;
    for (let k = 0; k < 7; k++) { const rx = W * (.13 + k * .035); x.strokeStyle = `rgba(${255},${140 + k * 14},${30 + k * 20},${.7 - k * .08})`; x.lineWidth = 5; x.beginPath(); x.ellipse(cx, py, rx, rx * .28, -.3, 0, 6.2832); x.stroke(); }
    const gg = x.createRadialGradient(cx, py, R, cx, py, R * 3); gg.addColorStop(0, '#fb923c88'); gg.addColorStop(1, 'transparent'); x.fillStyle = gg; x.beginPath(); x.arc(cx, py, R * 3, 0, 6.2832); x.fill();
    IN.p.forEach(q => { q.r -= .0012; q.a += .02 / (q.r + .1); if (q.r < .03) q.r = .6; x.fillStyle = '#fde68a'; x.beginPath(); x.arc(cx + Math.cos(q.a) * q.r * W, py + Math.sin(q.a) * q.r * W * .55, 2, 0, 6.2832); x.fill(); });
    x.fillStyle = '#000'; x.beginPath(); x.arc(cx, py, R, 0, 6.2832); x.fill(); x.strokeStyle = '#fff8'; x.lineWidth = 2; x.stroke();
    const ra = lt * 1.6, rr = Math.max(.05, .45 - lt * .08) * W; if (lt < 5.2) emo(roket, cx + Math.cos(ra) * rr, py + Math.sin(ra) * rr * .55, 44 * Math.max(.4, 1 - lt * .1));
  } else {
    const S = W * .13; ['COLO', 'NIX'].forEach((w, r) => [...w].forEach((h, i) => { const k = Math.min(1, Math.max(0, lt * 2.2 - (r * 6 + i) * .18)); if (k <= 0) return; const px = cx + (i - (w.length - 1) / 2) * (S + 6), py = cy - 40 + r * (S + 10); x.save(); x.translate(px, py); x.scale(k, k); x.fillStyle = renk[r * 6 + i]; x.beginPath(); x.roundRect(-S / 2, -S / 2, S, S, 12); x.fill(); x.fillStyle = '#fff'; x.font = `900 ${S * .6}px Figtree`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(h, 0, 2); x.restore(); }));
  }
  const f = lt < .7 ? 1 - lt / .7 : (sc < 4 && lt > (sc === 3 ? 5.4 : 4.4) ? (lt - (sc === 3 ? 5.4 : 4.4)) / .6 : 0); if (f > 0) { x.fillStyle = `rgba(2,1,10,${Math.min(1, f)})`; x.fillRect(0, 0, W, H); }
}
