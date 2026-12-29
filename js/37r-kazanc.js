/* ColoniX — kazanç görünürlüğü: (1) oyun içi altın "+N" ve bu oyunda toplanan, (2) bölüm sonu büyük kazanç kartı,
   (3) menülerde alınan her ödül için ekranın üstünde bildirim çubuğu. Altın değişimi izlenir; oyun mantığına dokunmaz. */
(function () {
  const G = id => document.getElementById(id), T = s => (window.dilCevir ? window.dilCevir(s) : s), D = () => oyunDurumu;
  const ADLAR = { sure: ['⏱', 'Süre'], radar: ['📡', 'Radar'], boost: ['⚡', 'Çift element'] };
  let sonAltin = null, sonEk = null, kuyruk = null, bTimer = 0;
  const ekKopya = () => { const o = {}; Object.keys(ADLAR).forEach(k => o[k] = (v3.ek && v3.ek[k]) || 0); return o; };

  function bar(parcalar) {
    let el = G('kzBar'); if (!el) { el = document.createElement('div'); el.id = 'kzBar'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.innerHTML = parcalar.join('<span style="opacity:.4">•</span>'); void el.offsetWidth; el.classList.add('ac'); if (window.mesajDiz) mesajDiz();
    clearTimeout(bTimer); bTimer = setTimeout(() => el.classList.remove('ac'), 2800);
  }
  function pop(n) {
    const chip = G('hudAltin'); if (!chip) return; const r = chip.getBoundingClientRect(); if (!r.width) return;
    const e = document.createElement('div'); e.className = 'kzPop'; e.textContent = '+' + n; e.style.left = (r.left + r.width / 2) + 'px'; e.style.top = (r.bottom + 2) + 'px';
    document.body.appendChild(e); setTimeout(() => e.remove(), 1200);
    const c = chip.parentElement; if (c && c.animate) c.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)', filter: 'brightness(1.6)' }, { transform: 'scale(1)' }], { duration: 380 });
  }
  function izle() {
    try {
      const d = D(); if (!d || typeof d.altin !== 'number') return;
      const ek = ekKopya(); if (window.odulAcik && odulAcik()) { sonAltin = d.altin; sonEk = ek; return; } if (sonAltin === null) { sonAltin = d.altin; sonEk = ek; return; }
      const fark = d.altin - sonAltin, e = d.aktifEkran;
      if (fark > 0) {
        if (e === 'game') { d.kazAltin = (d.kazAltin || 0) + fark; pop(fark); }
        else if (e !== 'life') kuyruk = Object.assign(kuyruk || { altin: 0, ek: {} }, { altin: (kuyruk ? kuyruk.altin : 0) + fark });
      }
      if (e !== 'game' && e !== 'life') Object.keys(ek).forEach(k => { const f = ek[k] - sonEk[k]; if (f > 0) { kuyruk = kuyruk || { altin: 0, ek: {} }; kuyruk.ek[k] = (kuyruk.ek[k] || 0) + f; } });
      sonAltin = d.altin; sonEk = ek;
      if (kuyruk) { const k = kuyruk; kuyruk = null; const p = []; if (k.altin) p.push(`🪙 <b>+${k.altin}</b> ${T('altın')}`); Object.keys(k.ek).forEach(x => p.push(`${ADLAR[x][0]} <b>+${k.ek[x]}</b> ${T(ADLAR[x][1])}`)); if (p.length) bar(p); }
    } catch (e) { if (window.hataKaydi) hataKaydi(e); }
  }
  setInterval(izle, 200);
  baslatKanca('kazanc-sifirla', _b => function () { const d = D(); d.kazAltin = 0; sonAltin = null; return _b.apply(this, arguments); });

  /* ---- Bölüm sonu kartı ---- */
  let kart, say = 0, ivme = 0;
  function kartOlustur() {
    const h = (typeof kasaEl !== 'undefined' && kasaEl) || G('ekranYasam'); if (!h || G('kzKart')) return;
    h.insertAdjacentHTML('beforeend', `<div id="kzKart" class="kapali"><div class="kz"><div class="kzBas" id="kzBas"></div><div class="kzBuyuk">${typeof ik === 'function' ? ik('coin', 40) : '🪙'}<span id="kzTop">0</span></div><div class="kzAlt" id="kzAlt"></div><div id="kzEl" data-noemoji="1"></div><div id="kzBit" data-noemoji="1"></div><div id="kzSat"></div><div id="kzYol" data-noemoji="1"></div>
      <button class="kzIki" id="kzIki" type="button"></button><button class="kzDev" id="kzDev" type="button"></button></div></div>`);
    G('kzIki').onclick = () => { if (window.odulIki) odulIki(); };
    G('kzDev').onclick = () => { clearInterval(ivme); G('kzKart').classList.add('kapali'); if (window.v11YeniEl) v11YeniEl(true); };
  }
  function satirlar(s) {
    const d = D(), k = s.kalem || {}, iki = d.iki, f = iki ? 2 : 1, L = [];
    if (k.hizli) L.push([T('2 dakikada bitirdin!'), k.hizli]); else { L.push([T('Bölüm tamamlama'), k.tamam]); L.push([T('Kalan süre bonusu'), k.sureB]); }
    if (k.gunB) L.push([T('Günün ilk galibiyeti') + ' (' + T('günde bir') + ')', k.gunB]); L.push([T('Oyun içi: hedef, kombo, taş'), k.oyunIci]);
    const kol = d.koloniAltin || 0, boss = d.bossAltin || 0; if (kol) L.push([T('Türbin ve sera'), kol]); if (boss) L.push([T('BOSS bölümü'), boss]); if (d.ciftEl) L.push([T('Çift element'), '×2']);
    return { L, top: (s.altin || 0) + (k.oyunIci || 0) + kol + boss, iki };
  }
  function ciz() {
    const d = D(), s = d.sira; if (!s || !s.kalem) return; const r = satirlar(s), el = G('kzTop'); if (!el) return;
    { const sp = G('yasamKazanc'); if (sp) sp.textContent = `+${r.top} ${T('altın')}`; }
    G('kzBas').textContent = `${T('BÖLÜM')} ${kartB || d.bolumNo} ${T('TAMAMLANDI')}`;
    G('kzAlt').textContent = T('Kazandığın altın') + (r.iki ? ' • 2×' : '');
    let h = ''; const f = r.iki ? 2 : 1; r.L.forEach(([ad, v], i) => { h += `<div class="kzSat${v ? '' : ' yok'}"><span>${ad}</span><b>${typeof v === 'string' ? v : '+' + (v || 0)}</b></div>`; });
    if (r.iki) h += `<div class="kzSat"><span>🎬 ${T('Reklam bonusu (2×)')}</span><b>+${s.altin / 2}</b></div>`;
    G('kzSat').innerHTML = h;
    { // toplanan elementler: tüp eski seviyesinden yükselir (rakam yok, js/37t3) + bu bölümde keşfedilen yeni element
      const e = G('kzEl'), kat = d.ciftEl ? 2 : 1, dl = (window.__evIc && __evIc.E().dolap) || {}, el = Object.entries(d.ilerleme || {}).filter(([k, n]) => n > 0 && ELEMENTLER[k]), yeni = window.v11YeniEl ? v11YeniEl() : [], im = JSON.stringify([kartB, kat, el, yeni]);
      if (e && e.dataset.im !== im) { e.dataset.im = im; e.innerHTML = el.map(([k, n], i) => `<span class="kzT" style="--g:${i}">${tupHtml(k, { n: d.dolapA ? d.dolapA[k] || 0 : (dl[k] || 0) + n * kat, n0: d.dolapO ? d.dolapO[k] || 0 : dl[k] || 0 })}${yeni.includes(k) ? `<b>${T('Yeni')}</b>` : ''}</span>`).join(' ') + ' ' + yeni.filter(k => !el.some(q => q[0] === k)).map((k, i) => `<span class="kzE yeni" style="--g:${el.length + i}"><i style="${blokStil(k)}"></i><b>${T('Yeni')}</b></span>`).join(' '); }
    }
    { // bitkiler: bu bölümde olgunlaşan filizden ürüne büyür ("+3 Turp"), yeni açılan sebze filiz olarak görünür
      const e = G('kzBit'), b = d.bitki, im = JSON.stringify([kartB, b]);
      if (e && b && e.dataset.im !== im) { e.dataset.im = im; const I = __evIc.TOHUM; const th = b.sera && b.sera.tohum; e.innerHTML = b.ol.slice(0, b.yeni ? 3 : 4).map((q, i) => `<span class="kzB" style="--g:${i}">${bitkiSvg(q.id, 1)}<b>+${q.n} ${T(I[q.id].sebze)}</b></span>`).join(' ') + (b.yeni ? ` <span class="kzB" style="--g:${b.ol.length}">${bitkiSvg(b.yeni)}<b class="kzYeni">${T('Yeni')}: ${T(I[b.yeni].sebze)}</b></span>` : '') + (th ? ` <span class="kzB kzTh" style="--g:${b.ol.length + 1}"><img alt="" width="44" height="44" src="${ETB.tohumUrl(th)}"><b>${T('Element tohumu')}</b></span>` : ''); }
    }
    { const e = G('kzYol'), b = kartB || d.bolumNo, im = b + ((v3.kuf || {}).roket || ''); if (e && (e.dataset.im !== im || !e.firstChild)) { e.dataset.im = im; const y = Math.min(1, b / ZORLUK.sonBolum) * 100; e.innerHTML = `<i><u style="width:${y}%"></u></i><span style="left:clamp(20px,${y}%,calc(100% - 20px))">${window.aracSvg ? aracSvg(null, 40) : ''}</span>`; } } // roket 60 bölümlük yolda ilerler
    const hedef = r.top; if (+el.dataset.h !== hedef) { el.dataset.h = hedef; clearInterval(ivme); const bas = +el.textContent || 0, t0 = performance.now(); ivme = setInterval(() => { const q = Math.min(1, (performance.now() - t0) / 900); el.textContent = Math.round(bas + (hedef - bas) * (1 - Math.pow(1 - q, 3))); if (q >= 1) clearInterval(ivme); }, 30); }
    const b = G('kzIki'); b.disabled = !!r.iki; b.textContent = r.iki ? '✓ ' + T('2× alındı') : `🎬 ${T('Reklam izle • 2×')} (+${s.altin})`;
    G('kzDev').textContent = T('Devam');
  }
  let kartB = 0; // kart açıkken sıradaki bölüme geçilse de biten bölümün numarası görünür
  yasamKanca('kazanc-karti', _y => function () {
    const d = D(); if (d.aktifEkran === 'life') return; const r = _y.apply(this, arguments);
    try {
      kartOlustur(); const k = G('kzKart'); if (!k || !d.sira) return; kartB = d.bolumNo;
      G("kzTop").dataset.h = ''; G('kzTop').textContent = '0'; k.classList.remove('kapali'); { const tk = G('toastKutusu'); if (tk) { tk.style.top = '44px'; tk.style.bottom = 'auto'; } } /* açık bildirim düğmelerin üstünde kalmasın */ if (window.evBuyume) evBuyume(D()); ciz(); clearInterval(say); say = setInterval(() => { if (k.classList.contains('kapali')) clearInterval(say); else ciz(); }, 250);
    } catch (e) { if (window.hataKaydi) hataKaydi(e); }
    return r;
  });

  /* ---- Yenilgi kartı: bu oyunun dökümü (hedef ilerlemesi, toplanan altın, puan) ---- */
  ekranKanca('yenilgi-dokumu', _sg => function (h) {
    const r = _sg.apply(this, arguments);
    try {
      if (h === 'blackhole' && !window.__duel) {
        const d = D(), esik = hedefEsigiHesapla(d.bolumNo), k = G('karaDelikDugmeleri'); if (!k) return r;
        let e = G('kzYenik'); if (!e) { e = document.createElement('div'); e.id = 'kzYenik'; e.style.cssText = "margin:0 0 12px;display:grid;gap:6px;text-align:left;font:600 12px 'Figtree',sans-serif;color:#E8E6FF"; k.parentElement.insertBefore(e, k); }
        const sat = (a, b) => `<div style="display:flex;justify-content:space-between;padding:7px 10px;border-radius:10px;background:rgba(255,255,255,.07)"><span>${a}</span><b style="font-family:'Unbounded';font-size:12px;color:#FFD25E">${b}</b></div>`;
        e.innerHTML = Object.keys(d.ilerleme || {}).map(el => sat(`${T('Hedef')}: ${el}`, `${Math.min(esik, d.ilerleme[el])}/${esik}`)).join('') + (d.oyunPuan ? sat(T('Puan'), Math.round(d.oyunPuan)) : '') + sat(T('Bu oyunda toplanan altın'), '+' + Math.round(d.kazAltin || 0));
      }
    } catch (e) { if (window.hataKaydi) hataKaydi(e); }
    return r;
  });
})();
