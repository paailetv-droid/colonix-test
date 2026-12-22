/* ColoniX — v4: görsel kural ekranları
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* ===== v4: BÜYÜK YAZILI, TAM EKRAN GÖRSEL KURALLAR ===== */
const KS = [
  ['HEDEFİ TOPLA', 'Satırı veya sütunu doldur! Hedef elementleri topla, sayaç dolunca bölüm biter.'],
  ['KONTROLLER', 'Kaydır: sağa sola git.\nDokun: döndür.\nAşağı çek: hızlı indir.'],
  ['ÇOĞUNLUK KURALI', 'Satırda iki hedef varsa, sayısı fazla olan element o kadar puan toplar.'],
  ['SERA DENGESİ', 'Hedef dışı element dengeyi bozar. Çubuk kırmızı olursa tehlike!'],
  ['FIRLAT & SAKLA', 'İstemediğin elementi uzaya fırlat (F). Parçayı TUT ile sakla, sonra kullan.'],
  ['SÜRE & BÖLÜMLER', 'Her bölümde hedef sayısı ve süre artar. Her bölüm yeni elementler getirir!']
];
let ks = { i: 0, t: 0, on: false, son: 0, yardim: false };
kasaEl.insertAdjacentHTML('beforeend', `<div id="ekranKural2" class="katman-kapali absolute inset-0 z-[53] flex-col items-center justify-between p-4 text-center" style="background:radial-gradient(circle at 50% 15%,#2a1a5e,#070512 70%)">
  <div style="width:100%;display:flex;justify-content:space-between;align-items:center"><span id="k2Sayac" class="pill"></span><button onclick="k2Bitir()" class="pill">Atla ✕</button></div>
  <div id="k2Govde" style="width:100%">
    <div id="k2Baslik" class="font-display" style="font-size:34px;font-weight:900;color:#fcd34d;text-shadow:0 3px 0 #78350f"></div>
    <canvas id="k2Kanvas" width="300" height="300" style="width:min(86vw,340px);height:auto;margin:10px auto;border-radius:24px;border:3px solid #fcd34d77;background:#080616;display:block"></canvas>
    <div id="k2Yazi" style="font-size:22px;font-weight:800;line-height:1.3;color:#fff;white-space:pre-line;min-height:88px"></div>
  </div>
  <div style="width:100%"><div id="k2Nokta" style="display:flex;justify-content:center;gap:8px;margin-bottom:10px"></div>
  <div style="display:flex;gap:10px"><button onclick="k2Git(-1)" class="lingo-btn lingo-cam" style="flex:1;padding:14px;border-radius:18px;font:900 18px Figtree">◀</button><button id="k2Ileri" onclick="k2Git(1)" class="lingo-btn lingo-yesil" style="flex:3;padding:14px;border-radius:18px;font:900 22px 'Unbounded'">SONRAKİ ▶</button></div></div></div>`);
document.querySelector('#ekranSplash .pill').insertAdjacentHTML('beforebegin', '<button onclick="showScreen(\'rules\')" class="pill">❓ Kurallar</button>');
function k2Yaz() {
  const [b, y] = KS[ks.i], g = document.getElementById('k2Govde');
  document.getElementById('k2Baslik').textContent = b; document.getElementById('k2Yazi').textContent = y;
  document.getElementById('k2Sayac').textContent = `${ks.i + 1} / ${KS.length}`;
  document.getElementById('k2Ileri').textContent = ks.i === KS.length - 1 ? (ks.yardim ? 'TAMAM ✓' : 'OYUNA BAŞLA ▶') : 'SONRAKİ ▶';
  document.getElementById('k2Nokta').innerHTML = KS.map((_, i) => `<i style="width:${i === ks.i ? 28 : 12}px;height:12px;border-radius:9px;background:${i === ks.i ? '#fcd34d' : '#ffffff44'};transition:.3s"></i>`).join('');
  { const geri = document.querySelector('button[onclick="k2Git(-1)"]'); if (geri) { geri.style.opacity = ks.i === 0 ? .3 : 1; geri.disabled = ks.i === 0; } }
  g.style.animation = 'none'; void g.offsetWidth; g.style.animation = 'kuralGecis .6s ease';
}
function k2Git(d) { if (ks.i + d >= KS.length) return k2Bitir(); ks.i = Math.max(0, ks.i + d); ks.t = 0; k2Yaz(); }
function k2Bitir() {
  ks.on = false; const y = ks.yardim; v3.kural = 1; v3Yaz();
  if (y) showScreen('splash'); else oyunuHemenBaslat();
}
function k2Dongu(ts) {
  if (!ks.on) return;
  ks.t += Math.min(0.1, (ts - (ks.son || ts)) / 1000); ks.son = ts;
  if (ks.t > 5.2) { if (ks.i < KS.length - 1) k2Git(1); else ks.t = 0; }
  k2Ciz(ks.t); requestAnimationFrame(k2Dongu);
}
function k2Ciz(t) {
  const c = document.getElementById('k2Kanvas'), x = c.getContext('2d'), S = 50, i = ks.i;
  const [A, B] = aktifGezegenVeHedefleriAl().gezegen.hedefCifti, X = ['N','C','Ar'].find(q => q !== A && q !== B);
  x.clearRect(0, 0, 300, 300); x.strokeStyle = '#ffffff12';
  for (let k = 1; k < 6; k++) { x.beginPath(); x.moveTo(k * S, 0); x.lineTo(k * S, 300); x.moveTo(0, k * S); x.lineTo(300, k * S); x.stroke(); }
  const tile = (cl, rw, s, dx = 0, dy = 0, al = 1) => {
    const e = ELEMENTLER[s], g = x.createLinearGradient(0, rw * S + dy, 0, rw * S + S + dy);
    g.addColorStop(0, e.ust); g.addColorStop(1, e.orta); x.globalAlpha = Math.max(0, al); x.fillStyle = g;
    x.beginPath(); x.roundRect(cl * S + dx + 3, rw * S + dy + 3, S - 6, S - 6, 10); x.fill();
    x.fillStyle = '#fff'; x.font = '900 21px Figtree'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cl * S + dx + S / 2, rw * S + dy + S / 2 + 1); x.globalAlpha = 1;
  };
  const txt = (s, y, col = '#fcd34d', sz = 22) => { x.fillStyle = col; x.font = `900 ${sz}px Figtree`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 150, y); };
  const flash = (rw) => { x.fillStyle = `rgba(252,211,77,${0.25 + 0.25 * Math.sin(t * 12)})`; x.fillRect(0, rw * S, 300, S); };
  if (i === 0) {
    const fy = Math.min(5, t * 4), inme = t > 1.25, fade = t > 2.8 ? 1 - (t - 2.8) * 2 : 1;
    [[0, A], [1, B], [2, A], [4, B], [5, A]].forEach(([cl, s]) => tile(cl, 5, s, 0, 0, fade));
    if (!inme) tile(3, 0, A, 0, fy * S); else tile(3, 5, A, 0, 0, fade);
    if (t > 1.6 && t < 2.8) flash(5);
    const d = t > 2.8; txt(`${A}  ${d ? 3 : 0}/5     ${B}  ${d ? 2 : 0}/5`, 30);
  } else if (i === 1) {
    let cl = 1 + Math.min(t / 1.2, 1) * 3, rw = 1, dik = t > 2.1;
    if (t >= 2.8) rw = Math.min(4, 1 + (t - 2.8) * 5);
    const lbl = t < 1.4 ? '◀  KAYDIR  ▶' : t < 2.8 ? 'DOKUN: DÖNDÜR ↻' : 'AŞAĞI ÇEK ▼';
    if (dik) { tile(cl, rw, A); tile(cl, rw + 1, B); } else { tile(cl, rw, A); tile(cl + 1, rw, B); }
    x.font = '40px serif'; x.textAlign = 'center'; x.fillText('👆', cl * S + S / 2 + (dik ? 0 : 25), rw * S + S * 2.1 + (t >= 2.8 ? 0 : 0));
    txt(lbl, 270, '#6ee7b7');
  } else if (i === 2) {
    const row = [A, A, A, B, B, X]; row.forEach((s, cl) => tile(cl, 3, s, 0, 0, t > 2 && s === B ? 0.35 : 1));
    if (t > 1) flash(3);
    txt(t > 2 ? `${A} × 3 toplandı ✓` : 'Satırı say: 3 ve 2', 30); txt(t > 2 ? `${B} sayılmaz (az olan)` : '', 250, '#fda4af', 18);
  } else if (i === 3) {
    const sev = t < 1.5 ? 0.15 : Math.min(0.95, 0.15 + (t - 1.5) * 0.5), kr = sev > 0.6;
    [0, 1, 2, 3].forEach(cl => tile(cl, 5, cl % 2 ? B : A));
    tile(1, 4, A); const dy = Math.min(3, Math.max(0, (t - 1.5) * 3)); if (t > 1.5) tile(2, 1, X, 0, dy * S);
    x.fillStyle = '#0006'; x.fillRect(262, 20, 26, 250); x.fillStyle = kr ? '#f43f5e' : '#34d399'; x.fillRect(262, 270 - 250 * sev, 26, 250 * sev);
    txt(kr ? '⚠ TEHLİKE!' : '🌱 Denge güvenli', 22, kr ? '#fda4af' : '#6ee7b7');
  } else if (i === 4) {
    tile(2, 4, A); tile(3, 4, B);
    const u = t > 0.8 && t < 2.4; if (t < 2.4) tile(1, 4, X, 0, t > 0.8 ? -(t - 0.8) * 230 : 0, 1 - Math.max(0, (t - 0.8) * 0.5));
    if (u) { x.font = '34px serif'; x.fillText('✨', 1 * S + 25, 4 * S - (t - 0.8) * 230 + 70); }
    x.strokeStyle = '#fcd34d'; x.lineWidth = 3; x.strokeRect(215, 10, 76, 56); x.lineWidth = 1; txt('⇄ TUT', 38, '#fcd34d', 16);
    if (t > 2.4) tile(4.3 + Math.max(0, 0.6 - (t - 2.4)) * 1.5, 0.3, A, 0, 0, 1);
    txt(t < 2.4 ? 'F: UZAYA FIRLAT 🚀' : 'C: PARÇAYI SAKLA', 270, '#6ee7b7');
  } else {
    [[1, 'Bölüm 1'], [5, 'Bölüm 5'], [10, 'Bölüm 10'], [20, 'Bölüm 20']].forEach(([b, ad], k) => {
      const es = hedefEsigiHesapla(b), sr = Math.round(Math.min(420, Math.max(170, es * 2 * Math.max(11, 24 - 0.45 * (b - 1))))), w = Math.min(1, t / 1.5) * (sr / 420) * 280;
      x.fillStyle = '#ffffff22'; x.fillRect(10, 40 + k * 62, 280, 20); x.fillStyle = ['#34d399', '#38bdf8', '#f59e0b', '#f472b6'][k]; x.fillRect(10, 40 + k * 62, w, 20);
      x.fillStyle = '#fff'; x.font = '900 16px Figtree'; x.textAlign = 'left'; x.fillText(`${ad}: ${es} hedef`, 10, 32 + k * 62); x.textAlign = 'right'; x.fillText(`⏱ ${Math.floor(sr / 60)}:${String(sr % 60).padStart(2, '0')}`, 290, 32 + k * 62);
    });
  }
}
ekranKanca('kural-ekrani-2', _s2 => function (h) {
  const o = document.getElementById('ekranKural2');
  if (h === 'rules') {
    _s2('rules2'); o.classList.replace('katman-kapali', 'katman-acik');
    ks = { i: 0, t: 0, on: true, son: 0, yardim: !!v3.kural }; k2Yaz(); requestAnimationFrame(k2Dongu); return;
  }
  ks.on = false; o.classList.replace('katman-acik', 'katman-kapali'); _s2(h);
});
/* Rakip puanlarına kişilik: her rakip bölüm başına farklı performans gösterir */
/* Lig puanı: bölüm başına = hedef×50 + kalan sn×10. Rakipler "ortalama tempo" (kalan 90 sn) toplamının bir oranı: en güçlü ×1.25, en zayıf ≈×0.1 (kişilik farkı ±%8).
   Ortalama oyuncu ~4. sırada (×1.5), hızlı oyuncu 2–3. (×2), çok hızlı 1. (×3) olur; sıra sonsuza dek 1'de kalmaz. */
const LIG_BEKL = [0];
window.ligBeklenen = function (b) { const L = ZORLUK.lig; for (let i = LIG_BEKL.length; i <= b; i++) LIG_BEKL[i] = LIG_BEKL[i - 1] + Math.round(hedefEsigiHesapla(i) * L.esikK + L.refSure * L.sureK); return LIG_BEKL[b]; };
siraListe = function (b, puan) { // rakip toplamı: menüde b = SIRADAKİ bölüm → b-1'e kadar; bölüm sonunda (__ligBiten) b = biten bölüm → b'ye kadar
  const L = ZORLUK.lig, top = RAKIP[0][1], E = ligBeklenen(window.__ligBiten ? b : Math.max(0, b - 1)); v3.jit = v3.jit || {};
  return [...RAKIP.map(([ad, s], n) => { const key = b + '_' + n; if (!v3.jit[key]) v3.jit[key] = 0.92 + Math.random() * 0.16; return { ad: ad + ' (bot)', p: Math.round(s / top * L.hizK * E * v3.jit[key]) }; }), { ad: 'Sen', p: puan, ben: true }].sort((a, c) => c.p - a.p);
};