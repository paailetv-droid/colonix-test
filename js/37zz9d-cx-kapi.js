/* =====================================================================
   CX: 119. KAPI'NIN ANAHTARI (kullanıcı onayı 26 Ara)
   10 iz (js/25 IZ) → levhanın parçaları ortada birleşir, CX olur → Öncü-1 kokpitindeki yuvaya takılır → yakıt %100 + 60. bölüm
   → kalkış: CX Kapı'nın boş yuvasına oturur, Kapı açılır, ardında yeni bir dünya görünür (js/37zy kalkisAnim).
   Ödül: CX görünümü (parayla satılmaz) + arazide CX anıtı (güneş panelinin sağında, boş yerde).
   Durum: kol3.zv.iz (iz sayısı), zv.cx (birleşme gösterildi), zv.tak (kokpite takıldı), v3.hk.bit (Kapı açıldı), v3.hk.od (ödül gösterildi).
   İzi eksik oyuncu takılmaz: 60. bölümden önce Vael kalan izleri birlikte getirir (js/25 zvAdet). Test: tests/cx_kapi.js
   ===================================================================== */
(function () {
  'use strict';
  const G = id => document.getElementById(id), t = (a, b) => window.dilAl && dilAl() === 'en' ? b : a, TEMA = '🔑 CX Bloklar';
  let no = 0;
  const altigen = (r, d = 0) => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 3 * i + d; return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]; });
  const nk = L => L.map(q => q.map(v => v.toFixed(1)).join(',')).join(' ');
  /* CX: altıgen, yüzleri kesilmiş ışıklı madde; ortasında simgesi, üstünde atom numarası */
  window.cxIc = () => {
    const i = 'cx' + (++no), D = altigen(46), I = altigen(31), R = ['#fff1b8', '#d99a2b', '#8a4f12', '#5e3410', '#b67620', '#ffd977'];
    return `<defs><radialGradient id="${i}"><stop offset="0" stop-color="#eafffb"/><stop offset=".45" stop-color="#2dd4bf"/><stop offset="1" stop-color="#0b3b47"/></radialGradient></defs>${D.map((p, k) => { const n = (k + 1) % 6; return `<polygon points="${nk([p, D[n], I[n], I[k]])}" fill="${R[(k + 3) % 6]}"/>`; }).join('')}<polygon points="${nk(D)}" fill="none" stroke="#fff3c4" stroke-width="1.6" stroke-linejoin="round"/><polygon points="${nk(I)}" fill="url(#${i})" stroke="#07222b" stroke-width="1.4"/><text x="50" y="37" text-anchor="middle" font-family="Figtree,sans-serif" font-weight="800" font-size="9" fill="#04262b">119</text><text x="50" y="60" text-anchor="middle" font-family="Unbounded,sans-serif" font-weight="800" font-size="24" fill="#fff" stroke="#04262b" stroke-width="3.4" paint-order="stroke">CX</text>`;
  };
  window.cxSvg = () => `<svg viewBox="0 0 100 100" aria-hidden="true">${cxIc()}</svg>`;
  /* levhanın on parçası döner, ortaya toplanır, CX doğar (js/37zz5 ödül türü 'cx') */
  window.cxBirles = () => vaelLevha(10, -1, true);
  window.cxAnitSvg = () => { const c = document.createElement('canvas'); c.width = c.height = 296; const x = c.getContext('2d'); x.translate(148, 268); x.scale(2.75, 2.75); anit(x, 900); return c.toDataURL(); };

  const HK = () => v3.hk || {}, zv = () => window.vaelDurum ? vaelDurum() : {}, Z = () => v3.zirve || 0;
  window.cxVar = () => (zv().iz || 0) >= 10;
  /* 'iz' izler eksik • 'yakit' yakıt eksik • 'bekle' 60. bölüm bitmedi • 'hazir' kalkışa hazır • 'bitti' Kapı açıldı */
  window.cxDurum = z => HK().bit ? 'bitti' : !cxVar() ? 'iz' : (HK().yakit || 0) < 100 ? 'yakit' : (z || Z()) < 60 ? 'bekle' : 'hazir';

  /* --- ödül: Kapı açılınca bir kez --- */
  window.cxOdulVer = () => { const h = v3.hk; if (!h || h.cxg) return; h.cxg = 1; if (!v3.sahip.includes(TEMA)) v3.sahip.push(TEMA); v3.kuf.tema = 'cx'; try { kuflariUygula(); } catch (e) { hataKaydi(e, 'cx-tema'); } v3Yaz(); };
  window.cxOdulGoster = sonra => {
    const h = v3.hk; if (!h || h.od) return sonra && sonra(); cxOdulVer(); h.od = 1; v3Yaz();
    odulSahne({ bas: t('Kapı açıldı', 'The Gate is open'), alt: t('Görünüm madende takılı.', 'The look is on in the mine.'), liste: [{ tur: 'tema', k: 'cx', ad: t('CX görünümü', 'CX look') }, { tur: 'cxanit', ad: t('CX anıtı', 'CX monument') }], dg: t('Al', 'Take'), sonra: sonra ? [sonra] : [] });
  };
  window.cxGoster = sonra => { // on iz tamam: levha birleşir
    const q = zv(); if (q.cx) return sonra && sonra(); q.cx = 1; v3Yaz();
    odulSahne({ bas: t('CX oluştu', 'CX is born'), soz: t('119. Kapı’nın anahtarı sende. Öncü-1’e tak.', 'You hold the key to the 119th Gate. Fit it into Pioneer-1.'), liste: [{ tur: 'cx' }], dg: t('Al', 'Take'), sonra: sonra ? [sonra] : [] });
    setTimeout(() => { try { muzikMotoru.efektCal('saf'); muzikMotoru.titret([40, 30, 80]); } catch (e) { hataKaydi(e, 'cx-ses'); } }, 2500);
  };
  /* eski kayıtlar: izleri çoktan bitmiş ya da Kapı'yı açmış oyuncu ödülünü ilk koloni girişinde alır */
  const gorunur = id => { const e = G(id); return !!e && getComputedStyle(e).display !== 'none'; };
  setInterval(() => { try {
    if (!v3.kol3 || !v3.hk || !gorunur('kolEkran') || odulAcik() || ['kolSin', 'hkKalkis', 'hkKart', 'avSec', 'tlsEkran'].some(G) || ['evIc', 'seraIc', 'suEkran', 'rkIc', 'kolModal', 'dilSec'].some(gorunur)) return;
    if (v3.hk.bit) { if (zv().iz !== 10 || !zv().cx) { zv().iz = 10; zv().cx = zv().tak = 1; v3Yaz(); } if (!v3.hk.od) cxOdulGoster(); return; }
    if (cxVar() && !zv().cx) cxGoster();
  } catch (e) { hataKaydi(e, 'cx-bekci'); } }, 1200);

  /* --- kokpit: konsolun üstündeki yuva + tek düğme --- */
  let takT = 0;
  window.cxYuva = (x, ts) => { // cx,cy: konsolun ortası (js/37v cizKonsol)
    const cx = 195, cy = 211, v = !!zv().tak, u = v ? Math.min(1, (performance.now() - takT) / 900) : 0, yol = r => { x.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i; x[i ? 'lineTo' : 'moveTo'](cx + r * Math.cos(a), cy + r * Math.sin(a)); } x.closePath(); };
    x.save(); yol(15.5); x.fillStyle = '#2a323f'; x.fill(); x.strokeStyle = '#6b7686'; x.lineWidth = 1.2; x.stroke(); yol(12.5); x.fillStyle = '#05080d'; x.fill(); x.textAlign = 'center'; x.textBaseline = 'middle';
    if (v) {
      const g = x.createRadialGradient(cx, cy, 1, cx, cy, 13), p = .75 + .25 * Math.sin(ts / 420); g.addColorStop(0, '#eafffb'); g.addColorStop(.5, '#2dd4bf'); g.addColorStop(1, '#0b3b47'); x.globalAlpha = u; yol(12.5 + 8 * (1 - u)); x.fillStyle = g; x.fill(); x.strokeStyle = '#ffd977'; x.lineWidth = 1.6; x.stroke();
      x.globalCompositeOperation = 'lighter'; const h = x.createRadialGradient(cx, cy, 6, cx, cy, 34); h.addColorStop(0, `rgba(94,234,212,${.42 * p * u})`); h.addColorStop(1, 'rgba(94,234,212,0)'); x.fillStyle = h; x.fillRect(cx - 34, cy - 34, 68, 68); x.globalCompositeOperation = 'source-over';
      x.font = '800 9px Unbounded,sans-serif'; x.strokeStyle = '#04262b'; x.lineWidth = 2; x.strokeText('CX', cx, cy + .5); x.fillStyle = '#fff'; x.fillText('CX', cx, cy + .5);
    } else { x.fillStyle = `rgba(148,163,184,${.45 + .25 * Math.sin(ts / 500)})`; x.font = '800 8px ui-monospace,Menlo,monospace'; x.fillText('119', cx, cy + .5); }
    x.restore();
  };
  window.cxTak = () => { const q = zv(); if (q.tak || !cxVar()) return; q.tak = q.cx = 1; takT = performance.now(); v3Yaz(); try { muzikMotoru.efektCal('saf'); muzikMotoru.titret([30, 40, 60]); } catch (e) { hataKaydi(e, 'cx-tak'); } toastGoster(t('Anahtar yerinde', 'The key is in place'), 'emerald'); kokpit(); };
  window.cxIs = () => { const d = cxDurum(); return d === 'bitti' || d === 'iz' ? '' : !zv().tak ? 'tak' : d === 'hazir' ? 'kalk' : ''; };
  function kokpit() {
    const s = G('rkSahne'); if (!s || !gorunur('rkIc')) return; let b = G('cxDg'); const is = cxIs(); if (!is) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'cxDg'; s.appendChild(b); }
    if (b.dataset.is === is + t('', 'e')) return; b.dataset.is = is + t('', 'e');
    b.innerHTML = is === 'tak' ? `${cxSvg()}<span>${t('CX’i yerine tak', 'Fit the CX key')}</span>` : `${ik('rocket', 24)}<span>${t('Kapı’ya kalk', 'Launch to the Gate')}</span>`; b.onclick = e => { e.stopPropagation(); is === 'tak' ? cxTak() : hkKalkis(); };
  }
  setInterval(() => { try { kokpit(); } catch (e) { hataKaydi(e, 'cx-kokpit'); } }, 300);
  /* bölüm sonu kartından ve kolonideki karttan: Öncü-1'e yürü */
  window.cxGit = () => { kolonAc(); let n = 0; const z = setInterval(() => { if (++n > 25) return clearInterval(z); if (n > 3 && gorunur('kolEkran')) { clearInterval(z); if (window.rkGir) rkGir(); } }, 200); };
  /* bölüm sonu kartı (js/25 sonucKarti): 60. bölüm bitince Kapı'dan önce ne eksikse onu söyler */
  window.cxKart = (zr, gor) => {
    const d = cxDurum(zr); if (d === 'bitti') return null; const ic = (r, m) => `<div style="width:84px;height:84px;margin:0 auto">${r}</div><span>${m}</span>`;
    if (zr < 60) { if (d === 'iz' || zv().tak || gor.cx) return null; gor.cx = 1; v3Yaz(); return { yeni: 1, bas: t('Anahtar sende', 'You hold the key'), ic: ic(cxSvg(), t('CX’i Öncü-1’e tak.', 'Fit CX into Pioneer-1.')), dg: t('Öncü-1’e git', 'Go to Pioneer-1'), is: 'cxGit()' }; }
    if (d === 'iz') return { yeni: 1, ana: 1, bas: t('Vael seni bekliyor', 'Vael is waiting'), ic: ic(vaelLevha(zv().iz || 0, -1), t('Kapı’nın son izlerini getirdi.', 'They brought the last traces of the Gate.')), dg: t('Koloniye git', 'Go to colony'), is: 'kolonAc()' };
    if (d === 'yakit') return { yeni: 1, ana: 1, bas: t('Kapı seni bekliyor', 'The Gate is waiting'), ic: ic(cxSvg(), t(`Öncü-1’in yakıtı %${HK().yakit || 0}.`, `Pioneer-1’s fuel is at ${HK().yakit || 0}%.`)), dg: t('Yakıt üret', 'Make fuel'), is: "bilDolabaGit('H+N+O')" };
    return { yeni: 1, ana: 1, bas: t('Kapı seni bekliyor', 'The Gate is waiting'), ic: ic(cxSvg(), t('Öncü-1 kalkışa hazır.', 'Pioneer-1 is ready to launch.')), dg: t('Öncü-1’e git', 'Go to Pioneer-1'), is: 'cxGit()' };
  };

  /* --- arazide CX anıtı --- */
  const AN = { x: 665, y: 258 }; let par = 0;
  function anit(x, ts) {
    const P = (L, f) => { x.beginPath(); L.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q[0], q[1])); x.closePath(); x.fillStyle = f; x.fill(); }, pu = .5 + .5 * Math.sin(ts / 700);
    x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(0, 1, 30, 7, 0, 0, 7); x.fill();
    /* basamaklı bazalt kaide: sol yüz ışıkta, sağ yüz gölgede */
    [[27, 0, 7], [21, -7, 7]].forEach(([w, y, h]) => { P([[-w, y], [0, y + 5], [0, y + 5 - h], [-w, y - h]], '#4c5468'); P([[w, y], [0, y + 5], [0, y + 5 - h], [w, y - h]], '#2a3040'); P([[-w, y - h], [0, y - h + 5], [w, y - h], [0, y - h - 5]], '#69728a'); });
    P([[-9, -14], [0, -11], [0, -40], [-6, -42]], '#5a6379'); P([[9, -14], [0, -11], [0, -40], [6, -42]], '#2c3345');
    x.fillStyle = `rgba(94,234,212,${.55 + .4 * pu})`; for (let i = 0; i < 4; i++) x.fillRect(-5.2 + i * .3, -20 - i * 5.4, 3.4, 1.5);
    /* levhanın on parçası: açılmış Kapı halkası */
    x.save(); x.translate(0, -66); x.lineCap = 'butt'; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + .06; x.strokeStyle = '#1c2434'; x.lineWidth = 7.5; x.beginPath(); x.arc(0, 0, 24, a, a + Math.PI / 5 - .12); x.stroke(); x.strokeStyle = i % 2 ? '#c98d2c' : '#e6b04a'; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 24, a + .03, a + Math.PI / 5 - .15); x.stroke(); x.strokeStyle = `rgba(127,245,223,${.5 + .5 * Math.sin(ts / 420 - i * .63)})`; x.lineWidth = 1.5; x.beginPath(); x.arc(0, 0, 24, a + .12, a + Math.PI / 5 - .24); x.stroke(); }
    const by = Math.sin(ts / 800) * 1.6, ek = Math.max(0, 1 - (performance.now() - par) / 1200), g = x.createRadialGradient(0, by, 2, 0, by, 34 + 26 * ek); g.addColorStop(0, `rgba(94,234,212,${.5 + .2 * pu + .3 * ek})`); g.addColorStop(1, 'rgba(94,234,212,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, by, 34 + 26 * ek, 0, 7); x.fill();
    const h = r => { x.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i; x[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), by + r * Math.sin(a)); } x.closePath(); };
    h(13); const m = x.createLinearGradient(-13, -13, 13, 13); m.addColorStop(0, '#fff1b8'); m.addColorStop(.5, '#c98d2c'); m.addColorStop(1, '#5e3410'); x.fillStyle = m; x.fill(); h(9.6); const c = x.createRadialGradient(0, by, 0, 0, by, 10); c.addColorStop(0, '#d8fff8'); c.addColorStop(.5, '#2dd4bf'); c.addColorStop(1, '#0b3b47'); x.fillStyle = c; x.fill();
    x.font = '800 7.5px Unbounded,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 2; x.strokeStyle = '#04262b'; x.lineJoin = 'round'; x.strokeText('CX', 0, by + .4); x.fillStyle = '#fff'; x.fillText('CX', 0, by + .4); x.restore();
  }
  window.cxAnitVar = () => !!HK().bit;
  window.cxEngel = () => cxAnitVar() ? { x: AN.x, y: AN.y, rx: 25, ry: 9 } : null;
  window.cxCiz = (N, x, ts, sc) => { if (cxAnitVar()) N.push({ y: AN.y, c: () => { const s = sc(AN.y); x.save(); x.translate(AN.x, AN.y); x.scale(s, s); anit(x, ts); x.restore(); } }); };
  window.cxTikla = (wx, vy) => { if (!cxAnitVar() || Math.abs(wx - AN.x) > 30 || vy < AN.y - 95 || vy > AN.y + 8) return false; par = performance.now(); try { muzikMotoru.efektCal('saf'); muzikMotoru.titret(25); } catch (e) { hataKaydi(e, 'cx-anit'); } toastGoster(t('119. Kapı’yı sen açtın.', 'You opened the 119th Gate.'), 'emerald'); return true; };

  /* --- Kapı'nın ardındaki dünya: gürültüden üretilen küre (okyanus, kıta, kutup, bulut, hava katmanı) --- */
  let dunya = null;
  window.cxDunya = () => {
    if (dunya) return dunya; const N = 300, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N), d = im.data;
    const h = (a, b, k) => { let n = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(k, 2147483647) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967295; };
    const gr = (u, v, k) => { const a = Math.floor(u), b = Math.floor(v), e = u - a, f = v - b, p = e * e * (3 - 2 * e), q = f * f * (3 - 2 * f), w = h(a, b, k), y = h(a, b + 1, k); return w + (h(a + 1, b, k) - w) * p + (y + (h(a + 1, b + 1, k) - y) * p - (w + (h(a + 1, b, k) - w) * p)) * q; };
    const fb = (u, v, k, o) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * gr(u, v, k + i); u *= 2.03; v *= 2.03; a *= .5; } return s; };
    const kar = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), kis = v => Math.max(0, Math.min(1, v)), R = N / 2 - 2;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const X = (i - N / 2) / R, Y = (j - N / 2) / R, r2 = X * X + Y * Y; if (r2 > 1) continue; const Zz = Math.sqrt(1 - r2), lo = Math.atan2(X, Zz) * 1.6 + 3, la = Y * 2.4 + 7, k = fb(lo * 1.5 + fb(lo * 2, la * 2, 40, 2), la * 1.5, 1, 6), bu = fb(lo * 2.2 + 9, la * 4, 20, 5);
      let re = k < .5 ? kar([6, 40, 74], [28, 132, 148], kis((k - .3) / .2)) : k < .56 ? kar([226, 178, 96], [150, 74, 104], (k - .5) / .06) : kar([132, 62, 104], [196, 132, 128], kis((k - .56) / .18)); re = kar(re, [236, 244, 250], kis((Math.abs(Y) + (k - .5) * .5 - .8) * 7)); re = kar(re, [250, 250, 255], kis((bu - .54) * 5) * .85);
      const is = kis((-X * .62 - Y * .42 + Zz * .66) * 1.25 + .03), ke = Math.pow(1 - Zz, 2.6), a = r2 > .985 ? (1 - r2) / .015 : 1, q = (j * N + i) * 4; for (let n = 0; n < 3; n++) d[q + n] = Math.min(255, re[n] * is + [110, 225, 245][n] * ke * (is * .95 + .04)); d[q + 3] = 255 * a;
    }
    x.putImageData(im, 0, 0); return dunya = c;
  };

  const st = document.createElement('style');
  st.textContent = `#cxDg{position:absolute;left:50%;top:7%;transform:translateX(-50%);z-index:3;display:flex;align-items:center;gap:9px;height:52px;padding:0 20px 0 12px;border-radius:16px;border:2px solid #ffe08a;background:linear-gradient(180deg,#6ff08f,#1fa34a);color:#06230f;font:800 16px Figtree,system-ui;white-space:nowrap;cursor:pointer;box-shadow:0 0 22px rgba(94,234,212,.45);animation:cxNb 1.5s ease-in-out infinite}#cxDg:active{filter:brightness(.88)}#cxDg svg{width:34px;height:34px;flex:none}@keyframes cxNb{50%{box-shadow:0 0 34px rgba(255,224,138,.8)}}
.odK[data-tur=cx]{--b:230px!important}.odK[data-tur=cx] .odR{animation:none}.odAlt{text-align:center;line-height:1.5}.odSoz+.odAlt{padding:5px 14px;border-radius:12px;background:rgba(6,8,32,.72)}.skAna #kolBanner .sk-dg{background:linear-gradient(180deg,#6ff08f,#1fa34a)!important;border:2px solid #ffe08a!important;color:#06230f!important}.skAna #yasamSonraki{animation:none;background:#14301f!important;border-color:#3d7a52!important;color:#b9e8c6!important;box-shadow:none!important;text-shadow:none}.cxLv{transform-origin:50px 50px;animation:cxDon 2.1s cubic-bezier(.5,0,.8,.4) both}.cxLv .cxP{transform-origin:50px 50px;animation:cxTop .75s 1.45s cubic-bezier(.6,0,.9,.5) both}.cxGv{transform-origin:50px 50px;animation:cxSil .5s 1.9s both}.cxIs{transform-origin:50px 50px;animation:cxPat 1s 2.1s ease-out both}.cxOl{transform-origin:50px 50px;animation:cxDog .8s 2.15s cubic-bezier(.2,1.7,.4,1) both}
@keyframes cxDon{to{transform:rotate(540deg)}}@keyframes cxTop{to{transform:scale(0);opacity:.2}}@keyframes cxSil{to{opacity:0;transform:scale(.4)}}@keyframes cxPat{0%{opacity:0;transform:scale(.1)}30%{opacity:1}100%{opacity:.45;transform:scale(1)}}@keyframes cxDog{from{opacity:0;transform:scale(0) rotate(-90deg)}to{opacity:1;transform:none}}
.sade .cxLv,.sade .cxGv{display:none}.sade .cxIs,.sade .cxOl{animation:none}@media (max-height:640px){.odK[data-tur=cx]{--b:180px!important}}`;
  document.head.appendChild(st);
})();
