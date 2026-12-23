/* ColoniX — v13: element tepkimeleri
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* =====================================================================
   v13 — ELEMENT TEPKİMELERİ: aynı satır/sütunda doğru iki element patlarsa bileşik oluşur
   ===================================================================== */
(function () {
  // [element A, element B, bileşik adı, etki türü, miktar, etki yazısı]
  const TEP = [
    ['H', 'O', 'Su', 'temizle', 3, '3 yabancı taşı yıkar'],
    ['N', 'H', 'Amonyak', 'temizle', 2, '2 yabancı taşı yıkar'],
    ['Ca', 'O', 'Kireç', 'temizle', 2, '2 yabancı taşı yıkar'],
    ['Na', 'Cl', 'Sofra tuzu', 'sn', 6, '+6 saniye'],
    ['Fe', 'O', 'Pas', 'sn', 4, '+4 saniye'],
    ['S', 'O', 'Kükürt dioksit', 'sn', 4, '+4 saniye'],
    ['C', 'O', 'Karbondioksit', 'puan', 200, '+200 puan'],
    ['Si', 'O', 'Kum (silika)', 'puan', 250, '+250 puan'],
    ['Cu', 'Zn', 'Pirinç', 'puan', 250, '+250 puan'],
    ['Cu', 'Sn', 'Bronz', 'puan', 300, '+300 puan'],
    ['Fe', 'C', 'Çelik', 'kalkan', 1, '+1 kalkan'],
    ['Mg', 'O', 'Magnezya', 'kara', 1, '+1 kara delik'],
    ['Au', 'Ag', 'Elektrum', 'altin', 40, '+40 altın']
  ];
  window.__TEP = TEP;
  /* ---- Aile tepkimeleri: sabit TEP listesinde olmayan çiftler için kimya kurallarına dayalı genel tepkimeler.
     Soy gazlar tepkimeye girmez. Satır başına en çok bir aile tepkimesi, TEP eşleşmesi varsa o önceliklidir. ---- */
  const METAL = new Set(['Alkali metal', 'Toprak alkali metal', 'Geçiş metali', 'Zayıf metal', 'Lantanit', 'Aktinit']);
  const FAMILYA = [
    // [ad, ttür, miktar, açıklama, (a,b,sa,sb) => uygun mu]
    ['Tuz', 'sn', 4, '+4 saniye', (fa, fb) => ((fa === 'Alkali metal' || fa === 'Toprak alkali metal') && fb === 'Halojen')],
    ['Oksit', 'puan', 150, '+150 puan', (fa, fb, a, b) => (METAL.has(fa) && b === 'O')],
    ['Asit', 'temizle', 2, '2 yabancı taşı yıkar', (fa, fb, a, b) => (fa === 'Halojen' && b === 'H')],
    ['Alaşım', 'puan', 150, '+150 puan', (fa, fb) => (fa === 'Geçiş metali' && fb === 'Geçiş metali')],
    ['Kovalent bileşik', 'puan', 100, '+100 puan', (fa, fb) => (fa === 'Ametal' && fb === 'Ametal')]
  ];
  function aileTepkimesi(set) {
    const el = [...set].filter(Boolean), z = x => TUM_EL.indexOf(x) + 1, f = x => window.__aile(z(x));
    for (const [ad, tur, m, ac, uygun] of FAMILYA) {
      for (const a of el) for (const b of el) {
        if (a === b || z(a) < 1 || z(b) < 1) continue;
        if (uygun(f(a), f(b), a, b)) return [a, b, ad, tur, m, ac];
      }
    }
    return null;
  }
  window.__aileTepkimesi = aileTepkimesi;
  /* Tepkime ipucu: hedef dışı (yabancı) bir parça, hedef elementlerden biriyle tepkimeye girer mi?
     Oyuncu "fırlat mı, tut mu" kararını bu rozetle bilerek verir. */
  function tepkimeEtiketi(r) {
    const [, , , tur, m] = r;
    return tur === 'sn' ? '+' + m + ' sn' : tur === 'puan' ? '+' + m + ' puan' : tur === 'kalkan' ? '+kalkan' : tur === 'kara' ? '+kara delik' : tur === 'altin' ? '+' + m + ' altın' : m + ' taş yıkar';
  }
  window.__tepkimeIpucu = function (el, hedefler) {
    if (!el || !hedefler || hedefler.includes(el)) return null;
    for (const t of hedefler) {
      const tep = TEP.find(x => (x[0] === el && x[1] === t) || (x[1] === el && x[0] === t));
      const r = tep || aileTepkimesi(new Set([el, t]));
      if (r) return { ad: r[2], etiket: tepkimeEtiketi(r), partner: t };
    }
    return null;
  };
  const ad = t => t[2], vs = () => { const v = (v3.v11 = v3.v11 || {}); v.bil = v.bil || {}; return v; };
  // Bölüm havuzuna tepkime ortağı ekle: hedef elementlerden birinin eşi tahtaya yabancı olarak gelsin
  const _bes = bolumElSec;
  bolumElSec = function (b) {
    const var_ = !!bolumEl[b], e = _bes(b);
    if (var_ || e._t) return e; e._t = 1;
    if (!kademeAcik('yabanci', b)) return e; // 1-4. bölümde yabancı (tepkime ortağı) yok
    if (Math.random() < 0.7 && e.havuz.length > 3) {
      const ort = []; TEP.forEach(t => { [[t[0], t[1]], [t[1], t[0]]].forEach(([x, y]) => { if (e.cift.includes(x) && !e.cift.includes(y)) ort.push(y); }); });
      if (ort.length) { const p = ort[Math.floor(Math.random() * ort.length)]; if (!e.havuz.includes(p)) e.havuz[e.havuz.length - 1] = p; }
    }
    return e;
  };
  function etkiUygula(t) {
    const d = oyunDurumu, [, , , tur, m] = t;
    if (tur === 'sn') d.kalanSure += m;
    else if (tur === 'puan') { d.oyunPuan = (d.oyunPuan || 0) + m; const e = document.getElementById('hudPuan'); if (e) e.textContent = d.oyunPuan; }
    else if (tur === 'kalkan') d.kalkanHak += m;
    else if (tur === 'kara') d.karaDelikHak += m;
    else if (tur === 'altin') oyunAltin(m);
    else if (tur === 'temizle') {
      const hs = new Set(Object.keys(aktifGezegenVeHedefleriAl().hedefler)), aday = [];
      for (let r = 0; r < SATIR; r++) for (let c = 0; c < SUTUN; c++) { const h = d.izgara[r][c]; if (h && h !== TAS && !hs.has(h)) aday.push([r, c]); }
      for (let i = 0; i < m && aday.length; i++) { const k = Math.floor(Math.random() * aday.length), [r, c] = aday.splice(k, 1)[0]; d.izgara[r][c] = null; }
    }
    try { hudYenile(); } catch (e) { hataKaydi(e); }
  }
  satirOnce('tepkime-kumeleri', function (ctx) { // temizlemeden önce hatların element kümeleri (taş hariç)
    const g = oyunDurumu.izgara, hatlar = ctx.tepkimeKumeleri = [];
    ctx.satirlar.forEach(r => { const k = new Set(g[r]); k.delete(TAS); hatlar.push(k); });
    ctx.sutunlar.forEach(c => { const s = new Set(); for (let r = 0; r < SATIR; r++) s.add(g[r][c]); s.delete(TAS); hatlar.push(s); });
  });
  satirSonra('tepkime', function (ctx) {
    const d = oyunDurumu, hatlar = ctx.tepkimeKumeleri || [];
    if (!hatlar.length || d.aktifEkran !== 'game') return;
    const bulunan = new Set();
    hatlar.forEach(s => {
      let tepVar = false;
      TEP.forEach(t => { if (s.has(t[0]) && s.has(t[1])) { bulunan.add(t); tepVar = true; } });
      if (!tepVar) { const f = aileTepkimesi(s); if (f && ![...bulunan].some(x => x[2] === f[2])) bulunan.add(f); }
    });
    let gecikme = 0;
    bulunan.forEach(t => setTimeout(() => {
      if (oyunDurumu.aktifEkran !== 'game') return;
      if (window.__duel && t[3] === 'altin') { t = t.slice(); t[3] = 'puan'; t[4] *= 5; t[5] = '+' + t[4] + ' puan'; } // düelloda altın yerine puan
      etkiUygula(t); if (window.analitik) analitik('tepkime', { ad: t[2] }); const v = vs(), ilk = !v.bil[t[2]]; v.bil[t[2]] = (v.bil[t[2]] || 0) + 1; try { v3Yaz(); } catch (e) { hataKaydi(e); }
      toastGoster(`${ilk ? 'Yeni bileşik! ' : 'Tepkime: '}${t[2]} (${t[0]} + ${t[1]}) • ${t[5]}`, ilk ? 'emerald' : 'sky');
      try { KM.stinger(3); } catch (e) { hataKaydi(e); }
      try { if (ilk && typeof v11Ev === 'function') v11Ev('elem'); } catch (e) { hataKaydi(e); }
    }, 350 + (gecikme++) * 900));
  });
  /* ---- Bileşikler paneli (Elementler sekmesinin altı) ---- */
  const tile = (e, s) => { const q = ELEMENTLER[e] || ELEMENTLER.O; return `<span class="tile" style="width:${s}px;height:${s}px;font-size:${Math.round(s * .43)}px;${blokStil(e)};flex:none"><small style="font-size:7px;left:3px;top:1px">${TUM_EL.indexOf(e) + 1}</small>${q.simge || e}</span>`; };
  window.__bilesikHtml = function () {
    const v = vs(), n = TEP.filter(t => v.bil[t[2]]).length;
    return `<div class="h2" style="margin-top:18px">Bileşikler ${n}/${TEP.length}</div><div class="sub" style="margin-bottom:8px">Aynı satırı ya da sütunu patlatırken iki elementi birlikte yakalarsan bileşik oluşur.</div>` +
      TEP.map(t => { const ok = v.bil[t[2]]; return `<div class="card" style="margin:0 0 8px;display:flex;align-items:center;gap:10px;padding:10px"><div style="display:flex;gap:4px;align-items:center">${tile(t[0], 36)}<span style="color:var(--mute)">+</span>${tile(t[1], 36)}</div><div style="flex:1;min-width:0"><b>${ok ? t[2] : 'Bilinmeyen bileşik'}</b><div class="sub">${ok ? t[5] + ' • ' + v.bil[t[2]] + ' kez' : 'Bu ikiliyi aynı hatta patlat'}</div></div></div>`; }).join('');
  };
})();
