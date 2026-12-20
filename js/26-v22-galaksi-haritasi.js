/* ColoniX — v22: galaksi haritası
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* ===== v22: GALAKSİ HARİTASI ===== */
(function () {
  const G = id => document.getElementById(id);
  const KB = 10, PG = 6, NG = 1, W = 390, GH = 700, HD = 84;
  const GAL = ['Samanyolu', 'Andromeda', 'Üçgen', 'Girdap', 'Sombrero', 'Fındık', 'Kedi Gözü', 'Kuğu'], HUE = [205, 285, 25, 150, 335, 50, 180, 255];
  const AD = ['Kepler', 'Titan', 'Europa', 'Mira', 'Lyra', 'Vega', 'Aster', 'Orion', 'Helios', 'Nova', 'Zeta', 'Ceres'];
  const RENK = [['#38bdf8', '#34d399'], ['#f472b6', '#fbbf24'], ['#60a5fa', '#bae6fd'], ['#fb923c', '#fde047'], ['#a78bfa', '#f0abfc'], ['#f87171', '#fdba74'], ['#2dd4bf', '#a7f3d0'], ['#facc15', '#fb7185'], ['#93c5fd', '#c4b5fd'], ['#86efac', '#fde68a'], ['#fca5a5', '#fcd34d'], ['#7dd3fc', '#f9a8d4']];
  const X = [100, 292, 118, 278, 140, 250];
  const rnd = (s) => { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const ilk = ['Kepler-452b', 'Kristal Kıyı', 'Europa', 'Titan'];
  const gezAd = p => p < 4 ? ilk[p] : `${AD[(p * 5) % AD.length]}-${100 + p * 7}`;
  const gezRenk = p => RENK[p % RENK.length];
  window.haritaGez = p => ({ ad: gezAd(p), renk: gezRenk(p), galaksi: Math.floor(p / PG) });

  /* Gezegendeki kaşif sayısı — sunucu yok; günlük değişen, deterministik SİMÜLASYON (ilerledikçe seyrelir) */
  window.haritaKasif = function (p) { const g = Math.floor(Date.now() / 864e5), r = rnd(p * 7919 + g * 31 + 11); let n = Math.round(9000 / (1 + p * 0.55) * (0.8 + r() * 0.4)); const benP = Math.floor((oyunDurumu.bolumNo - 1) / KB); if (p === benP) n += 1; return Math.max(p === benP ? 1 : 0, n); };
  const pos = p => { const g = Math.floor(p / PG), i = p % PG; return { x: X[i] + (g % 2 ? -14 : 0), y: (NG - 1 - g) * GH + GH - 70 - i * 102 }; };
  const TOT = NG * GH + 20;
  function spiral(g) {
    const cy = (NG - 1 - g) * GH + GH / 2 + 20, r = rnd(g * 991 + 5), h = HUE[g], out = [];
    out.push(`<ellipse cx="195" cy="${cy}" rx="230" ry="190" fill="url(#gn${g})"/>`);
    for (let a = 0; a < 2; a++) for (let i = 0; i < 90; i++) { const t = i / 90, ang = t * 5.2 + a * Math.PI, rad = 14 + t * 175, jx = (r() - .5) * 26 * (t + .3), jy = (r() - .5) * 26 * (t + .3), x = 195 + Math.cos(ang) * rad * 1.15 + jx, y = cy + Math.sin(ang) * rad * .78 + jy; out.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r() * 1.4 + .3).toFixed(1)}" fill="hsl(${h + Math.round(r() * 40 - 20)},80%,${70 + Math.round(r() * 25)}%)" opacity="${(.25 + r() * .6).toFixed(2)}"/>`); }
    out.push(`<circle cx="195" cy="${cy}" r="26" fill="url(#gc${g})"/>`);
    for (let i = 0; i < 40; i++) out.push(`<circle cx="${(r() * W).toFixed(0)}" cy="${((NG - 1 - g) * GH + r() * GH).toFixed(0)}" r="${(r() * 1.1 + .3).toFixed(1)}" fill="#fff" opacity="${(.2 + r() * .6).toFixed(2)}"/>`);
    return out.join('');
  }
  function planet(p, b) {
    const { x, y } = pos(p), [c1, c2] = gezRenk(p), bas = p * KB + 1, son = (p + 1) * KB, biten = Math.max(0, Math.min(KB, b - bas)), cur = b >= bas && b <= son, r = cur ? 33 : 27, C = 2 * Math.PI * (r + 7), tam = biten >= KB;
    const halka = p % 3 === 1, bant = p % 4 === 2, id = 'pl' + p;
    return `<g onclick="haritaAc(${p})" style="cursor:pointer" opacity="${b < bas ? .6 : 1}">
      <defs><radialGradient id="${id}" cx=".34" cy=".3" r=".85"><stop offset="0" stop-color="${c2}"/><stop offset=".55" stop-color="${c1}"/><stop offset="1" stop-color="#0b0b30"/></radialGradient><clipPath id="cp${p}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath></defs>
      <circle cx="${x}" cy="${y}" r="${r + 16}" fill="${c1}" opacity=".16"/>
      ${halka ? `<ellipse cx="${x}" cy="${y}" rx="${r * 1.75}" ry="${r * .3}" fill="none" stroke="#efe9da" stroke-opacity=".55" stroke-width="3" transform="rotate(-18 ${x} ${y})"/>` : ''}
      <circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>
      ${bant ? `<g clip-path="url(#cp${p})" opacity=".28">${[-14, -4, 7, 16].map((o, i) => `<rect x="${x - r}" y="${y + o}" width="${2 * r}" height="${4 + i % 2 * 2}" fill="${i % 2 ? '#fff' : '#3b1d5a'}"/>`).join('')}</g>` : `<g clip-path="url(#cp${p})" opacity=".2"><ellipse cx="${x + r * .25}" cy="${y + r * .2}" rx="${r * .5}" ry="${r * .22}" fill="#fff"/><ellipse cx="${x - r * .3}" cy="${y - r * .3}" rx="${r * .28}" ry="${r * .14}" fill="#000"/></g>`}
      ${halka ? `<path d="M ${x - r * 1.75 * Math.cos(.31)} ${y + r * 1.75 * Math.sin(.31)} A ${r * 1.75} ${r * .3} -18 0 0 ${x + r * 1.6} ${y - r * .5}" fill="none" stroke="#efe9da" stroke-opacity=".5" stroke-width="3" transform="rotate(0)" opacity="0"/>` : ''}
      <circle cx="${x}" cy="${y}" r="${r + 7}" fill="none" stroke="#ffffff" stroke-opacity=".12" stroke-width="3"/>
      <circle cx="${x}" cy="${y}" r="${r + 7}" fill="none" stroke="${tam ? '#38D26B' : '#FFC93C'}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${(C * biten / KB).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${x} ${y})"/>
      ${cur ? `<circle cx="${x}" cy="${y}" r="${r + 7}" fill="none" stroke="#FFC93C" stroke-width="1.5"><animate attributeName="r" values="${r + 7};${r + 20};${r + 7}" dur="2s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0;.9" dur="2s" repeatCount="indefinite"/></circle>` : ''}
      ${tam ? `<circle cx="${x + r * .8}" cy="${y - r * .8}" r="9" fill="#38D26B" stroke="#0b0b30" stroke-width="2"/><path d="M ${x + r * .8 - 4} ${y - r * .8} l3 3 l5 -6" stroke="#0b0b30" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
      ${b < bas ? `<g><circle cx="${x}" cy="${y}" r="15" fill="#0b0b30" fill-opacity=".78" stroke="#a9b0d6" stroke-width="1.5"/><rect x="${x - 6}" y="${y - 1}" width="12" height="9" rx="2" fill="#e5e7eb"/><path d="M ${x - 3.5} ${y - 1} v-3 a3.5 3.5 0 0 1 7 0 v3" fill="none" stroke="#e5e7eb" stroke-width="2"/></g>` : ''}
      <text x="${x}" y="${y + r + 24}" text-anchor="middle" fill="#fff" font-size="13" font-weight="700" font-family="Figtree,sans-serif">${gezAd(p)}</text>
      <text x="${x}" y="${y + r + 39}" text-anchor="middle" fill="#a9b0d6" font-size="11" font-family="Figtree,sans-serif">Bölüm ${bas}-${son} • ${biten}/${KB}</text>
      <text x="${x}" y="${y + r + 53}" text-anchor="middle" fill="#7fd6ff" font-size="11" font-weight="700" font-family="Figtree,sans-serif">👥 ${haritaKasif(p).toLocaleString('tr-TR')} kaşif</text>
      ${cur ? `<g><rect x="${x - 30}" y="${y - r - 26}" width="60" height="18" rx="9" fill="#FFC93C"/><text x="${x}" y="${y - r - 13}" text-anchor="middle" fill="#2a1a00" font-size="11" font-weight="800" font-family="Figtree,sans-serif">Buradasın</text></g>` : ''}
    </g>`;
  }
  function haritaHtml() {
    const b = oyunDurumu.bolumNo, cp = Math.floor((b - 1) / KB), cg = Math.floor(cp / PG), defs = [], gal = [];
    for (let g = 0; g < NG; g++) { defs.push(`<radialGradient id="gn${g}"><stop offset="0" stop-color="hsl(${HUE[g]},85%,55%)" stop-opacity=".38"/><stop offset=".55" stop-color="hsl(${HUE[g] + 30},80%,40%)" stop-opacity=".14"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><radialGradient id="gc${g}"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="hsl(${HUE[g]},90%,65%)" stop-opacity="0"/></radialGradient>`); gal.push(spiral(g)); }
    // yol
    const pts = []; for (let p = 0; p < NG * PG; p++) pts.push(pos(p));
    let d = `M ${pts[0].x} ${pts[0].y}`; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], c = pts[i], my = (a.y + c.y) / 2; d += ` C ${a.x} ${my}, ${c.x} ${my}, ${c.x} ${c.y}`; }
    const yol = `<path d="${d}" fill="none" stroke="#ffffff" stroke-opacity=".18" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>`;
    const cpPos = pos(Math.min(cp, NG * PG - 1)), done = pts.slice(0, cp + 1);
    let dd = `M ${pts[0].x} ${pts[0].y}`; for (let i = 1; i <= Math.min(cp, pts.length - 1); i++) { const a = pts[i - 1], c = pts[i], my = (a.y + c.y) / 2; dd += ` C ${a.x} ${my}, ${c.x} ${my}, ${c.x} ${c.y}`; }
    const yolDone = cp > 0 ? `<path d="${dd}" fill="none" stroke="#FFC93C" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"/>` : '';
    const basliklar = Array.from({ length: NG }, (_, g) => { const top = (NG - 1 - g) * GH, biten = Math.max(0, Math.min(PG * KB, b - 1 - g * PG * KB)); return `<text x="195" y="${top + 38}" text-anchor="middle" fill="#fff" font-size="20" font-weight="800" font-family="Unbounded,Figtree,sans-serif" opacity="${g > cg + 1 ? .55 : 1}">${GAL[g]}</text><text x="195" y="${top + 58}" text-anchor="middle" fill="#a9b0d6" font-size="12" font-family="Figtree,sans-serif">Galaksi ${g + 1} • ${biten}/${PG * KB} bölüm</text>`; }).join('');
    const plan = Array.from({ length: NG * PG }, (_, p) => planet(p, b)).join('');
    window.__haritaCur = cpPos.y;
    return `<div style="position:relative"><div style="position:sticky;top:0;z-index:5;padding:10px 12px 22px;background:linear-gradient(#06061a 78%,transparent);text-align:center"><div class="h2" style="margin:0;font-size:20px">Galaksi haritası</div><div class="sub">Bölüm ${b} • ${GAL[cg] || ''} • ${gezAd(cp)}</div><button type="button" onclick="haritaMerkez()" style="margin-top:6px;height:30px;padding:0 14px;border-radius:15px;border:1px solid #FFC93C;background:rgba(255,201,60,.12);color:#FFC93C;font:800 11px 'Space Grotesk',sans-serif;letter-spacing:.1em;text-transform:uppercase">◎ Bulunduğum gezegene git</button></div>
      <svg viewBox="0 0 ${W} ${TOT}" width="100%" style="display:block;background:#06061a"><defs>${defs.join('')}</defs>${gal.join('')}${yol}${yolDone}${basliklar}${plan}</svg>
      <div id="haritaSheet" style="display:none;position:fixed;left:0;right:0;bottom:0;top:0;z-index:30;background:rgba(4,4,20,.6);align-items:flex-end" onclick="if(event.target===this)this.style.display='none'"></div></div>`;
  }
  window.haritaMerkez = function () { const p = G('panelEkran'); if (p) p.scrollTo({ top: Math.max(0, (window.__haritaCur || 0) - 300) * (p.querySelector('svg').clientWidth / W), behavior: 'smooth' }); };
  window.haritaAc = function (p) {
    const b = oyunDurumu.bolumNo, bas = p * KB + 1, [c1] = gezRenk(p), sh = G('haritaSheet'); if (!sh) return;
    sh.innerHTML = `<div class="card" style="width:100%;margin:0;border-radius:20px 20px 0 0;padding:16px 16px 22px;border-bottom:0"><div class="rowx" style="justify-content:space-between"><div><div class="h2" style="margin:0">${gezAd(p)}</div><div class="sub">${GAL[Math.floor(p / PG)]} • Gezegen ${p % PG + 1}/${PG}</div><div style="margin-top:6px;font:800 13px 'Space Grotesk',sans-serif;color:#7fd6ff">👥 ${haritaKasif(p).toLocaleString('tr-TR')} kaşif bu gezegende <span style="opacity:.6;font-weight:600">(simülasyon)</span></div></div><span style="width:34px;height:34px;border-radius:50%;background:${c1};box-shadow:0 0 16px ${c1}"></span></div>
      <div class="sub" style="margin:10px 0 8px">Bir bölüme dokun ve oyna</div><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px">${Array.from({ length: KB }, (_, i) => { const n = bas + i, tm = n < b, cu = n === b, kl = n > b; return `<button class="${cu ? 'btn-pri' : 'btn-sec'}" style="height:44px;padding:0;font-size:15px;${tm ? 'border-color:#38D26B' : ''}${kl ? ';opacity:.45' : ''}" ${kl ? 'aria-label="Kilitli"' : ''} onclick="mapTik(${n})">${tm ? '✓ ' : ''}${kl ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" style="vertical-align:-2px"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg> ' : ''}${n}</button>`; }).join('')}</div></div>`;
    const pn = G('panelEkran'); if (pn) { sh.style.top = pn.scrollTop + 'px'; sh.style.bottom = 'auto'; sh.style.height = (pn.clientHeight - 84) + 'px'; }
    sh.style.display = 'flex';
  };
  navRota('gezegen', function (k) { // galaksi haritası (22-v14'ün gezegen rotasının yerine geçer)
    try { muzikMotoru.kilidiAcVeCal(); } catch (e) { hataKaydi(e); }
    const p = G('panelEkran'); try { menuYenile(); } catch (e) { hataKaydi(e); }
    p.innerHTML = haritaHtml(); p.classList.remove('katman-kapali'); p.classList.add('katman-acik');
    setTimeout(() => { try { haritaMerkez(); } catch (e) { hataKaydi(e); } }, 40);
  });
  /* Ana ekran ve oyun, haritadaki gezegen adı/rengini kullansın */
  hedefKanca('harita-gezegen-adi', _ak => function () { const r = _ak.apply(this, arguments); if (!window.__duel) { const p = Math.floor((oyunDurumu.bolumNo - 1) / KB), c = gezRenk(p); r.gezegen.ad = gezAd(p); r.gezegen.anaRenk = c[0]; r.gezegen.ikincilRenk = c[1]; } return r; });
})();
