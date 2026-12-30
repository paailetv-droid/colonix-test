/* ColoniX — Ödül sahnesi: oyuncu ne kazandığını büyük görür, "Topla" der, altın külçeleri kasaya uçar. Dekor ve altın çekirdeği: js/37zz4b.
   odulAl(fn, {bas, sandik}): fn çalışır; öncesi/sonrası karşılaştırılır (altın, güçlendirici, element, seri koruma, görünüm) ve artan her şey sahnede çıkar.
     Ödül yoksa hiçbir şey değişmez, bildirimler aynen gösterilir. odulSahne({bas, sandik, liste}): hazır listeyle açar. Art arda gelenler sıraya girer.
   Maden (oyun) ve bölüm sonu ekranında açılmaz: orada kazanç kartı var (js/37r). Test: tests/odul.js */
(function () {
  'use strict';
  const EN = () => window.dilAl && dilAl() === 'en', t = (tr, en) => EN() ? en : tr, G = id => document.getElementById(id), sade = () => { try { return matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } };
  let no = 0;
  /* ---- resimler: hepsi oyunun kendi çizimi ---- */
  const svg = (ic, vb) => `<svg viewBox="0 0 ${vb || '100 100'}" aria-hidden="true">${ic}</svg>`;
  const para = () => `<img alt="" src="${odMaden.kulce('yigin')}">`; // altın külçe yığını (js/37zz4b)
  const levha = (a, b, ic) => { const i = 'od' + (++no); return svg(`<defs><linearGradient id="${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="8" y="13" width="84" height="84" rx="22" fill="#060818" opacity=".55"/><rect x="8" y="7" width="84" height="84" rx="22" fill="url(#${i})" stroke="#fff" stroke-opacity=".75" stroke-width="3"/><path d="M18 30Q20 16 34 15H66Q80 16 82 30Q50 22 18 30Z" fill="#fff" opacity=".3"/>${ic}`); };
  const R = {
    altin: para,
    sure: () => levha('#7dd3fc', '#1d6fd1', '<circle cx="50" cy="52" r="25" fill="#f8fbff" stroke="#0b3a78" stroke-width="5"/><path d="M50 36V52L61 59" stroke="#0b3a78" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M43 20H57" stroke="#f8fbff" stroke-width="6" stroke-linecap="round"/>'),
    radar: () => levha('#5eead4', '#0f8a7d', '<circle cx="50" cy="50" r="27" fill="#04302c"/><g fill="none" stroke="#7ff5df" stroke-width="2.6"><circle cx="50" cy="50" r="26"/><circle cx="50" cy="50" r="15"/></g><path d="M50 50L70 33A26 26 0 0 1 76 50Z" fill="#7ff5df" opacity=".75"/><circle cx="39" cy="41" r="4" fill="#ffe27a"/>'),
    boost: () => levha('#ffd15c', '#e0670f', '<path d="M56 18L30 55H47L42 82L70 43H53Z" fill="#fff8dc" stroke="#7c2d05" stroke-width="3" stroke-linejoin="round"/>'),
    koruma: () => levha('#c4b5fd', '#5b32c9', '<path d="M50 20L75 29V50C75 66 64 76 50 82C36 76 25 66 25 50V29Z" fill="#f5f0ff" stroke="#2f1280" stroke-width="4" stroke-linejoin="round"/><path d="M38 51L47 60L63 41" fill="none" stroke="#5b32c9" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'),
    enerji: () => levha('#a5f3fc', '#0e7490', '<rect x="28" y="34" width="40" height="34" rx="7" fill="#e6fdff" stroke="#083344" stroke-width="4"/><rect x="69" y="44" width="6" height="14" rx="3" fill="#083344"/><path d="M51 37L39 53H48L45 66L58 49H49Z" fill="#0e7490"/>'),
    tokluk: () => levha('#fdba74', '#c2410c', '<path d="M24 50H76C76 67 65 77 50 77S24 67 24 50Z" fill="#fff7ed" stroke="#5c1d05" stroke-width="4"/><path d="M39 42C35 36 43 34 39 27M52 42C48 36 56 34 52 27" stroke="#fff7ed" stroke-width="4.5" fill="none" stroke-linecap="round"/>'),
    yakit: () => levha('#fca5a5', '#b91c1c', '<rect x="31" y="27" width="38" height="50" rx="8" fill="#fff1f2" stroke="#4c0519" stroke-width="4"/><rect x="42" y="19" width="16" height="9" rx="3" fill="#4c0519"/><path d="M50 38C58 49 61 53 61 59A11 11 0 0 1 39 59C39 53 42 49 50 38Z" fill="#dc2626"/>'),
    kalkan: () => levha('#99f6e4', '#0f766e', '<path d="M50 19L76 29V50C76 67 64 77 50 83C36 77 24 67 24 50V29Z" fill="#e6fffa" stroke="#053b37" stroke-width="4" stroke-linejoin="round"/><path d="M50 27L68 34V50C68 62 60 70 50 74Z" fill="#2dd4bf"/>'),
    kara: () => levha('#c4b5fd', '#3b1a8f', '<ellipse cx="50" cy="51" rx="33" ry="11" fill="none" stroke="#ffb35c" stroke-width="6" transform="rotate(-16 50 51)"/><circle cx="50" cy="50" r="17" fill="#05030f" stroke="#ffe2b0" stroke-width="3"/><path d="M19 60Q48 68 81 42" fill="none" stroke="#ffd08a" stroke-width="5" stroke-linecap="round"/>'),
    soguk: () => levha('#bae6fd', '#0b5fa8', '<g stroke="#f4fbff" stroke-width="6" stroke-linecap="round" fill="none"><path d="M50 21V79M25 35L75 65M75 35L25 65"/><path d="M42 27L50 34L58 27M42 73L50 66L58 73" stroke-width="4"/></g>'),
    zaman: () => levha('#fde68a', '#0f766e', '<rect x="33" y="19" width="34" height="62" rx="17" fill="#e9fffb" stroke="#04302c" stroke-width="4"/><circle cx="50" cy="50" r="12" fill="#0f766e"/><path d="M50 43V50L55 54" stroke="#fff" stroke-width="3.500" fill="none" stroke-linecap="round"/>'),
    muzik: () => levha('#f0abfc', '#7e22ce', '<path d="M40 66V31L68 25V59" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><ellipse cx="33" cy="67" rx="9" ry="7" fill="#fff"/><ellipse cx="61" cy="60" rx="9" ry="7" fill="#fff"/>'),
    gecis: () => levha('#fde68a', '#a16207', '<path d="M22 36H78V46A6 6 0 0 0 78 58V68H22V58A6 6 0 0 0 22 46Z" fill="#fffbeb" stroke="#4a2606" stroke-width="4" stroke-linejoin="round"/><path d="M50 42L53 49L60 50L55 55L56 62L50 58L44 62L45 55L40 50L47 49Z" fill="#d97706"/>'),
    kask: () => levha('#bae6fd', '#334155', '<circle cx="50" cy="50" r="28" fill="#f8fafc" stroke="#0f172a" stroke-width="4"/><path d="M29 47Q50 32 71 47Q71 66 50 68Q29 66 29 47Z" fill="#0f2742"/><path d="M36 48Q44 41 54 42" stroke="#7dd3fc" stroke-width="4" fill="none" stroke-linecap="round"/>'),
    hediye: () => levha('#93c5fd', '#4338ca', '<path d="M50 22L57 41L77 42L61 54L67 74L50 62L33 74L39 54L23 42L43 41Z" fill="#fff7d6" stroke="#1e1b4b" stroke-width="3.5" stroke-linejoin="round"/>')
  };
  /* sandık: metal ikmal kasası; kapak menteşeden açılır, içinden ışık çıkar */
  const SANDIK = `<div class="odSandik" aria-hidden="true"><i class="odIsik"></i><svg viewBox="0 0 160 130"><defs><linearGradient id="odM1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9b8d8"/><stop offset=".5" stop-color="#5b6b94"/><stop offset="1" stop-color="#2c365a"/></linearGradient><linearGradient id="odM2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe8fb"/><stop offset="1" stop-color="#6c7ca8"/></linearGradient></defs>
    <path d="M20 58H140L134 64H26Z" fill="#fff3b8"/><g class="odKapak"><path d="M16 60V40Q16 22 36 22H124Q144 22 144 40V60Z" fill="url(#odM2)" stroke="#161d38" stroke-width="4" stroke-linejoin="round"/><path d="M28 34Q30 29 40 29H120" stroke="#fff" stroke-opacity=".8" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="34" y="22" width="13" height="38" fill="#f2b84b" stroke="#161d38" stroke-width="3"/><rect x="113" y="22" width="13" height="38" fill="#f2b84b" stroke="#161d38" stroke-width="3"/></g>
    <path d="M16 62H144V106Q144 118 132 118H28Q16 118 16 106Z" fill="url(#odM1)" stroke="#161d38" stroke-width="4" stroke-linejoin="round"/><rect x="34" y="62" width="13" height="56" fill="#d9982b" stroke="#161d38" stroke-width="3"/><rect x="113" y="62" width="13" height="56" fill="#d9982b" stroke="#161d38" stroke-width="3"/><rect x="66" y="56" width="28" height="30" rx="7" fill="#ffd66b" stroke="#161d38" stroke-width="4"/><circle cx="80" cy="69" r="5" fill="#5eead4"/><path d="M80 74V80" stroke="#161d38" stroke-width="4" stroke-linecap="round"/></svg></div>`;

  const ADE = { sure: ['Ek süre', 'Extra time'], radar: ['Element Radarı', 'Element Radar'], boost: ['Çift Element', 'Double Element'], koruma: ['Seri koruma', 'Streak shield'], altin: ['Altın', 'Gold'], kalkan: ['Kalkan', 'Shield'], enerji: ['Enerji', 'Energy'], tokluk: ['Tokluk', 'Fullness'], yakit: ['Yakıt', 'Fuel'] };
  function resim(o) {
    if (o.img) return `<img alt="" src="${o.img}">`;
    if (o.tur === 'el') return `<span class="odEl" style="${blokStil(o.k)}"></span>`;
    if (o.tur === 'iz') return vaelLevha(o.k + (o.s || 1), o.k); if (o.tur === 'cx') return cxBirles(); if (o.tur === 'cxanit') return `<img alt="" src="${cxAnitSvg()}">`;
    if (o.tur === 'tema') return `<img alt="" src="${window.temaOnizle ? temaOnizle(o.k) : ''}">`;
    if (o.tur === 'roket') return window.aracSvg ? aracSvg(o.k, 96) : R.hediye();
    return (R[o.tur] || R.hediye)();
  }
  const adi = o => o.ad || (MLZ.BILGI[o.tur] ? MLZ.ad(o.tur) : '') || (o.tur === 'el' ? (ELEMENTLER[o.k] || {}).ad || o.k : ADE[o.tur] ? t(ADE[o.tur][0], ADE[o.tur][1]) : '');
  const adet = o => o.n == null ? '' : o.tur === 'el' ? '' : '+' + o.n + (o.tur === 'sure' ? t(' sn', ' s') : '');

  /* ---- sahne ---- */
  let dek = null; const dekKapat = () => { if (dek) dek.kapat(); dek = null; };
  const sira = []; let acik = null, sonKap = 0;
  window.odulAcik = () => !!acik || Date.now() - sonKap < 500; // js/37r: üst kazanç çubuğu aynı ödülü ikinci kez yazmasın
  window.odulSahne = o => { if (!o || !o.liste || !o.liste.length) return; sira.push(o); if (!acik) ac(); };
  function ac() {
    const o = sira.shift(); if (!o) return; const L = o.liste.slice(0, 8), al = L.find(q => q.tur === 'altin'), e = document.createElement('div'), son = oyunDurumu.altin, bas = al ? Math.max(0, son - al.n) : son;
    e.className = 'odSahne' + (sade() ? ' sade' : '') + (o.sandik ? ' sandikli' : '') + (al && L.length === 1 && !o.sandik ? ' tekAltin' : ''); e.id = 'odulEkran'; e.dataset.noemoji = '1'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', o.bas);
    e.innerHTML = `<div class="odCuz"><span id="odCuz">${bas}</span><i>${para()}</i></div><div class="odOrta"><div class="odBas"><span>${o.bas}</span></div>${o.sandik ? SANDIK : ''}<div class="odL n${Math.min(L.length, 4)}">${L.map((q, i) => `<div class="odK" style="--g:${i}" data-tur="${q.tur}"><div class="odR">${al && L.length === 1 && !o.sandik ? '' : resim(q)}</div>${q.n == null ? '' : `<b>${adet(q)}</b>`}<span>${adi(q)}</span></div>`).join('')}</div>${o.soz ? `<div class="odSoz">${o.soz}</div>` : ''}${o.alt ? `<div class="odAlt">${o.alt}</div>` : ''}</div><button type="button" class="btn-pri" id="odTopla"><span>${o.dg || t('Topla', 'Collect')}</span></button>`;
    { const k = G('kzBar'); if (k) k.classList.remove('ac'); } document.body.appendChild(e); const hr = e.classList.contains('tekAltin'); try { dekKapat(); dek = odMaden.kur(e, { sade: sade(), n: al ? al.n : 0, el: hr ? e.querySelector('.odR') : null }); } catch (x) { hataKaydi(x, 'odul-dekor'); } acik = { e, o, bas, son, al }; const b = G('odTopla'); b.onclick = topla; try { b.focus({ preventScroll: true }); } catch (x) { hataKaydi(x, 'odul-odak'); }
    try { if (o.sandik) { muzikMotoru.efektCal('kaydir'); setTimeout(() => { if (acik && acik.e === e) { muzikMotoru.efektCal('saf'); muzikMotoru.titret([15, 40, 30]); } }, sade() ? 0 : 850); } else if (hr && !sade()) { muzikMotoru.efektCal('kaydir'); muzikMotoru.titret([20, 60, 20, 60, 20]); setTimeout(() => { if (acik && acik.e === e && !acik.kap) { muzikMotoru.efektCal('saf'); muzikMotoru.titret([60, 30, 40]); } }, 860); } else { muzikMotoru.efektCal('saf'); muzikMotoru.titret(25); } } catch (x) { hataKaydi(x, 'odul-ses'); }
  }
  function topla() {
    const A = acik; if (!A || A.kap) return; A.kap = 1; const { e, al } = A, hiz = sade(); e.classList.add('gidiyor'); if (dek) dek.topla();
    try { muzikMotoru.efektCal(al ? 'firlat' : 'yerles'); } catch (x) { hataKaydi(x, 'odul-ses2'); }
    if (al) {
      const c = G('odCuz'), h = c.parentElement.getBoundingClientRect(), k = e.querySelector('.odK[data-tur="altin"] .odR').getBoundingClientRect();
      if (!hiz) for (let i = 0; i < 12; i++) {
        const p = document.createElement('i'); p.className = 'odUc'; p.innerHTML = `<img alt="" src="${odMaden.kulce('tek')}">`; const x0 = k.left + k.width / 2, y0 = k.top + k.height / 2, sx = Math.random() * 120 - 60, sy = Math.random() * 90 - 30;
        p.style.left = x0 - 13 + 'px'; p.style.top = y0 - 13 + 'px'; e.appendChild(p);
        p.animate([{ transform: 'translate(0,0) scale(.6)', opacity: 1 }, { transform: `translate(${sx}px,${sy}px) scale(1.1)`, opacity: 1, offset: .3 }, { transform: `translate(${h.right - 20 - x0}px,${h.top + h.height / 2 - y0}px) scale(.7)`, opacity: 1 }], { duration: 560, delay: i * 26, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'both' });
      }
      const t0 = performance.now(), iv = setInterval(() => { const q = Math.max(0, Math.min(1, (performance.now() - t0 - (hiz ? 0 : 380)) / 480)); c.textContent = Math.round(A.bas + (A.son - A.bas) * q); if (q >= 1) clearInterval(iv); }, 30);
    }
    setTimeout(kapat, hiz ? 250 : al ? 980 : 420);
  }
  function kapat() { const A = acik; if (!A) return; dekKapat(); A.e.remove(); acik = null; sonKap = Date.now(); try { hudYenile(); } catch (x) { hataKaydi(x, 'odul-hud'); } (A.o.sonra || []).forEach(f => { try { f(); } catch (x) { hataKaydi(x, 'odul-sonra'); } }); if (sira.length) ac(); }

  /* ---- öncesi / sonrası karşılaştırma ---- */
  const dolap = () => { try { return window.__evIc.E().dolap || {}; } catch (e) { return {}; } };
  const foto = () => { const st = v3.stil || {}; return { a: oyunDurumu.altin, ek: Object.assign({}, v3.ek), el: Object.assign({}, dolap()), f: (v3.v11 || {}).freeze || 0, sh: (v3.sahip || []).slice(), st: (st.sahip || []).slice(), ks: (st.kask || []).slice(), g: v3.gecis || 0, na: (v3.v11 || {}).na || 0, xp: ((v3.v11 || {}).sz || {}).xp || 0 }; };
  const sus = s => String(s).replace(/^[^\p{L}\p{N}]+/u, '');
  function fark(x, y) {
    const L = []; if (y.a > x.a) L.push({ tur: 'altin', n: y.a - x.a });
    Object.keys(y.el).forEach(k => { const n = (y.el[k] || 0) - (x.el[k] || 0); if (n > 0 && ELEMENTLER[k]) L.push({ tur: 'el', k, n }); });
    ['sure', 'radar', 'boost'].forEach(k => { const n = (y.ek[k] || 0) - (x.ek[k] || 0); if (n > 0) L.push({ tur: k, n }); });
    MLZ.TUR.forEach(k => { const n = (y.ek[k] || 0) - (x.ek[k] || 0); if (n > 0) L.push({ tur: k, n }); });
    if (y.f > x.f) L.push({ tur: 'koruma', n: y.f - x.f });
    y.sh.filter(a => !x.sh.includes(a)).forEach(a => { const g = (typeof GOR !== 'undefined' ? GOR : []).find(q => q[1] === a); if (g) L.push({ tur: g[0], k: g[3], ad: window.dilCevir ? sus(dilCevir(a)) : sus(a) }); });
    y.st.filter(a => !x.st.includes(a)).forEach(a => L.push({ tur: 'hediye', ad: a[0] === 't' ? t('Koloni teması', 'Colony theme') : t('Uzaylı gemisi', 'Alien ship') }));
    if (y.ks.length > x.ks.length) L.push({ tur: 'kask', ad: t('Yeni kask', 'New helmet') });
    if (y.g > x.g + 6e4) L.push({ tur: 'gecis', ad: t('Kozmik Geçiş', 'Cosmic Pass') }); if (y.na && !x.na) L.push({ tur: 'gecis', ad: t('Reklamsız', 'Ad-free') });
    return L;
  }
  let ic = 0;
  window.odulAl = function (fn, o) {
    if (ic || window.__duel || ['game', 'life', 'blackhole'].includes(oyunDurumu.aktifEkran)) return fn();
    const x = foto(), tut = [], T0 = toastGoster; let r; ic = 1; toastGoster = (m, ton) => { tut.push([m, ton]); };
    try { r = fn(); } finally { toastGoster = T0; ic = 0; }
    const y = foto(), L = fark(x, y);
    if (!L.length) { tut.forEach(q => toastGoster(q[0], q[1])); return r; }
    const xp = y.xp - x.xp; odulSahne(Object.assign({ liste: L, alt: xp > 0 ? t(`+${xp} sezon puanı`, `+${xp} season points`) : '', sonra: tut.filter(q => q[1] === 'sky').map(q => () => toastGoster(q[0], q[1])) }, typeof o === 'function' ? o(x, y) : o)); // 'sky' bildirimi ödül değil haber: sahneden sonra gösterilir
    return r;
  };
  const sar = (ad, o) => { const f = window[ad]; if (typeof f !== 'function') return hataKaydi(new Error('yok: ' + ad), 'odul-sar'); const y = function () { const a = arguments, s = this; return odulAl(() => f.apply(s, a), typeof o === 'function' ? o() : o); }; window[ad] = y; };
  sar('gorevAl', () => ({ bas: t('Görev tamam', 'Task done') })); sar('sandikAl', () => ({ bas: t('Günlük sandık', 'Daily chest'), sandik: 1 })); sar('haftaAl', () => ({ bas: t('Haftalık görev', 'Weekly task'), sandik: 1 }));
  sar('sezonAl', () => ({ bas: t('Sezon ödülü', 'Season reward') })); sar('setAl', () => ({ bas: t('Koleksiyon tamam', 'Set complete'), sandik: 1 })); sar('pasAl', () => ({ bas: t('Paso ödülü', 'Pass reward') }));
  sar('gunlukOdul', () => () => ({ bas: t(`${v3.seri.n}. gün ödülü`, `Day ${v3.seri.n} reward`), sandik: 1 })); sar('kolonHasat', () => ({ bas: t('Gezegenlerin kazandı', 'Your planets earned') }));
  const alindi = () => ({ bas: t('Artık senin', 'It is yours'), dg: t('Harika', 'Great') }); ['satinAl', 'esyaIslem', 'stilAl', 'seriKoruAl'].forEach(a => sar(a, alindi));
  ['testVer', 'v11Satin'].forEach(a => sar(a, () => ({ bas: t('Teşekkürler, komutan', 'Thank you, Commander'), sandik: 1 })));
  { const _r = window.reklamGoster; window.reklamGoster = function (b, cb, sn) { return _r.call(this, b, cb && function () { const a = arguments; return odulAl(() => cb.apply(null, a), { bas: t('Reklam ödülü', 'Ad reward') }); }, sn); }; }
  /* Tek seferlik iade (25 Ara): Buz Bloklar 1200'e alınmışken fiyat 600'e indi. Eski kayıtta Buz varsa ana sayfada 600 altın bir kez verilir; yoksa işaret hemen konur, 600'e sonradan alana verilmez. */
  if (!v3.iadeBuz) {
    if (!(v3.sahip || []).includes('❄ Buz Bloklar')) v3.iadeBuz = 1;
    else { const iv = setInterval(() => { const i = G('ekranIntro'); if (oyunDurumu.aktifEkran !== 'splash' || (i && getComputedStyle(i).display !== 'none') || acik) return; clearInterval(iv); if (v3.iadeBuz) return;
      odulAl(() => { v3.iadeBuz = 1; oyunDurumu.altin += 600; v3Yaz(); ayarlariYaz(muzikMotoru.ayarlar); }, { bas: t('Buz görünümü iadesi', 'Ice look refund') }); }, 500); }
  }
})();
