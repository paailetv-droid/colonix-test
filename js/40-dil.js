/* ColoniX — Dil motoru (TR varsayılan, EN ek). Çağrı yerlerine dokunmadan ÇALIŞMA ANINDA çevirir:
   metin düğümleri + title/aria-label/placeholder, MutationObserver ile dinamik içerik (toast, modal, menü) de kapsanır.
   Sözlük: js/39-dil-en.js → window.DIL_EN = { tam: {'Türkçe': 'English'}, kalip: [[/regex/, (m,...)=>'...']] }.
   Dil: localStorage kozmos_dil ('tr'|'en'); kayıt yoksa cihazın birinci tercih dili 'tr' ise TR, değilse EN (kullanıcı Ayarlar'dan seçerse o kalıcıdır). Canvas içi metinler henüz çevrilmez. */
(function () {
  'use strict';
  const ANAHTAR = 'kozmos_dil';
  const ilk = () => { try { const k = localStorage.getItem(ANAHTAR); if (k === 'tr' || k === 'en') return k; } catch (e) { hataKaydi(e, 'dil-oku'); }
    const cd = (navigator.languages && navigator.languages[0]) || navigator.language || 'tr'; // cihazın birinci tercih dili
    if (/(github\.io|^localhost$|^127\.0\.0\.1$)/.test(location.hostname) && !window.Capacitor) return 'tr'; // test sitesi: Türkçe-öncelikli; mağaza paketinde cihaz diline göre
    return /^tr/i.test(cd) ? 'tr' : 'en'; }; // desteklenen: tr, en; diğer tüm diller → en
  let dil = ilk();
  const ozgun = new WeakMap(); // düğüm/öznitelik → Türkçe özgün
  const ATTR = ['title', 'aria-label', 'placeholder'];
  const norm = (s) => s.replace(/\s+/g, ' ').trim();

  function cevir(tr) {
    const S = window.DIL_EN; if (!S) return null;
    const k = norm(tr); if (!k) return null;
    if (S.tam[k] != null) return S.tam[k];
    for (const [re, f] of S.kalip) { const m = k.match(re); if (m) return typeof f === 'function' ? f(...m) : k.replace(re, f); }
    // Yedek: sayı/ad ile birleşen metinlerde bilinen ifadeleri (uzundan kısaya) yerinde değiştir
    if (S.parca) {
      if (!S._sirali) S._sirali = Object.keys(S.parca).sort((a, b) => b.length - a.length);
      let r = k, deg = false;
      for (const tr of S._sirali) if (r.includes(tr)) { r = r.split(tr).join(S.parca[tr]); deg = true; }
      if (deg) return r;
    }
    return null;
  }
  window.dilCevir = (tr) => dil === 'en' ? (cevir(tr) ?? tr) : tr;
  window.dilAl = () => dil;

  let islemde = false;
  function dugum(n) {
    if (n.nodeType === 3) {
      const p = n.parentNode; if (!p || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE') return;
      const o = ozgun.get(n);
      if (dil === 'en') {
        const simdi = n.nodeValue;
        // Özgün kayıtlı ve metin bizim çevirimizse dokunma; oyun yeni metin yazdıysa yeni özgün say
        if (o && simdi === o.en) return;
        const e = cevir(simdi); if (e == null) { ozgun.delete(n); return; }
        const bas = simdi.match(/^\s*/)[0], son = simdi.match(/\s*$/)[0], yeni = bas + e + son;
        ozgun.set(n, { tr: simdi, en: yeni }); n.nodeValue = yeni;
      } else if (o) { if (n.nodeValue === o.en) n.nodeValue = o.tr; ozgun.delete(n); }
    } else if (n.nodeType === 1) {
      if (n.nodeName === 'SCRIPT' || n.nodeName === 'STYLE') return;
      for (const a of ATTR) {
        if (!n.hasAttribute(a)) continue; const v = n.getAttribute(a), key = ozgun;
        const m = n.__dilAttr || (n.__dilAttr = {}), o = m[a];
        if (dil === 'en') { if (o && v === o.en) continue; const e = cevir(v); if (e == null) { delete m[a]; continue; } m[a] = { tr: v, en: e }; n.setAttribute(a, e); }
        else if (o) { if (v === o.en) n.setAttribute(a, o.tr); delete m[a]; }
      }
      for (let c = n.firstChild; c; c = c.nextSibling) dugum(c);
    }
  }
  function uygula(kok) { islemde = true; try { dugum(kok || document.body); } catch (e) { hataKaydi(e, 'dil'); } finally { islemde = false; } }

  let bekle = null; const bekleyen = new Set();
  const obs = new MutationObserver((ml) => {
    if (islemde) return;
    if (dil !== 'en') return;
    for (const m of ml) { if (m.type === 'childList') m.addedNodes.forEach(n => bekleyen.add(n)); else bekleyen.add(m.target); }
    if (bekle) return;
    bekle = Promise.resolve().then(() => { bekle = null; islemde = true; try { bekleyen.forEach(n => { if (n.isConnected) dugum(n); }); } catch (e) { hataKaydi(e, 'dil-obs'); } bekleyen.clear(); islemde = false; });
  });
  function izle() { obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR }); }

  window.dilDegistir = (d) => {
    if (d !== 'tr' && d !== 'en') return; dil = d;
    try { localStorage.setItem(ANAHTAR, d); } catch (e) { hataKaydi(e, 'dil-yaz'); }
    document.documentElement.lang = d; cvOnbellek.clear(); uygula(); boya();
    try { document.title = d === 'en' ? 'ColoniX — Element Puzzle' : document.title; } catch (e) { }
  };
  function boya() { const b = document.getElementById('ayarBtnDil'); if (b) { b.textContent = dil === 'en' ? 'English' : 'Türkçe'; b.setAttribute('aria-label', 'Language'); } }
  window.dilAcKapat = () => dilDegistir(dil === 'en' ? 'tr' : 'en');

  // Canvas metinleri: fillText/strokeText/measureText tek noktadan çevrilir (önbellekli; TR modunda doğrudan geçer)
  const cvOnbellek = new Map();
  const cvCevir = (t) => {
    if (dil !== 'en' || typeof t !== 'string' || t.length < 2 || !/[A-Za-zçğıöşüÇĞİÖŞÜ]/.test(t)) return t;
    let r = cvOnbellek.get(t); if (r === undefined) { r = cevir(t) ?? t; if (cvOnbellek.size > 2000) cvOnbellek.clear(); cvOnbellek.set(t, r); } return r;
  };
  try {
    const P = CanvasRenderingContext2D.prototype;
    ['fillText', 'strokeText'].forEach(ad => { const o = P[ad]; P[ad] = function (t, ...a) { return o.call(this, cvCevir(t), ...a); }; });
    const om = P.measureText; P.measureText = function (t) { return om.call(this, cvCevir(t)); };
  } catch (e) { hataKaydi(e, 'dil-canvas'); }
  window.__dilCanvasTemizle = () => cvOnbellek.clear();

  // Ayarlar'a dil satırı (Büyük Yazı satırından sonra)
  const by = document.getElementById('ayarBtnBuyukYazi'), satir = by && by.closest('.flex.items-center.justify-between');
  if (satir) {
    const d = document.createElement('div'); d.className = satir.className;
    d.innerHTML = '<div><div class="font-black text-white">🌐 Dil / Language</div><div class="text-[11px] text-amber-100/70">Türkçe · English</div></div><button id="ayarBtnDil" type="button" onclick="dilAcKapat()" class="lingo-btn lingo-cam px-3.5 py-1.5 rounded-xl text-xs font-black"></button>';
    satir.after(d);
  }
  boya(); document.documentElement.lang = dil;
  izle(); if (dil === 'en') { uygula(); document.title = 'ColoniX — Element Puzzle'; }
})();
