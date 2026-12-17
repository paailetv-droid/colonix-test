/* ColoniX — Erişilebilirlik: (1) renk körü modu: her elemente renkten bağımsız DESEN eklenir (sprite önbellekli),
   (2) büyük yazı: rem/px yazı boyutları ~%20 büyür. Ayarlar ayrı anahtarda (kozmos_erisim) saklanır; prefers-reduced-motion zaten css/tayf.css'te. */
(function () {
  'use strict';
  const ANAHTAR = 'kozmos_erisim';
  const durum = { renkKor: false, buyukYazi: false };
  try { Object.assign(durum, JSON.parse(localStorage.getItem(ANAHTAR) || '{}')); } catch (e) { hataKaydi(e, 'erisim-oku'); }
  const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(durum)); } catch (e) { hataKaydi(e, 'erisim-yaz'); } };
  window.erisimDurumu = () => ({ ...durum });

  const st = document.createElement('style');
  st.textContent = `html.buyuk-yazi{font-size:120%}
html.buyuk-yazi .text-\\[10px\\]{font-size:13px}html.buyuk-yazi .text-\\[11px\\]{font-size:14px}
html.buyuk-yazi .pill{font-size:16px}html.buyuk-yazi .kartYan button{font-size:16px}`;
  document.head.appendChild(st);
  const uygula = () => document.documentElement.classList.toggle('buyuk-yazi', !!durum.buyukYazi);
  uygula();

  /* Desenler: element başına benzersiz; hepsi yarı saydam beyaz/koyu çizgi, taşın içine kırpılır */
  const DESEN = {
    O: (c, s) => { for (let y = s * .2; y < s; y += s * .2) c.fillRect(0, y, s, s * .07); },          // yatay çizgi
    H: (c, s) => { for (let y = s * .25; y < s; y += s * .25) for (let x = s * .25; x < s; x += s * .25) { c.beginPath(); c.arc(x, y, s * .045, 0, 7); c.fill(); } }, // nokta
    Li: (c, s) => { c.lineWidth = s * .07; for (let k = -s; k < s * 2; k += s * .22) { c.beginPath(); c.moveTo(k, s); c.lineTo(k + s, 0); c.stroke(); } }, // /
    B: (c, s) => { c.lineWidth = s * .07; for (let k = -s; k < s * 2; k += s * .22) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + s, s); c.stroke(); } },  // \
    N: (c, s) => { for (let k = s * .2; k < s; k += s * .2) { c.fillRect(k, 0, s * .06, s); c.fillRect(0, k, s, s * .06); } },            // ızgara
    C: (c, s) => { for (let x = s * .2; x < s; x += s * .2) c.fillRect(x, 0, s * .07, s); },          // dikey çizgi
    Ar: (c, s) => { c.lineWidth = s * .06; for (let r = s * .15; r < s * .75; r += s * .17) { c.beginPath(); c.arc(s / 2, s / 2, r, 0, 7); c.stroke(); } }, // halka
    Ne: (c, s) => { const n = 4, h = s / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i + j) % 2) c.fillRect(i * h, j * h, h, h); } // dama
  };

  const _onceki = kristalTasCiz, onbellek = new Map();
  window.__erisimSpriteTemizle = () => onbellek.clear();
  kristalTasCiz = function (ctx, x, y, boyut, el, alfa = 1) {
    if (!durum.renkKor || !DESEN[el] || boyut < 14 || boyut > 120) return _onceki.apply(this, arguments);
    let sc = 1; try { sc = Math.round(Math.min(3, Math.max(1, ctx.getTransform().a)) * 2) / 2; } catch (e) { sc = 1; }
    const k = el + '|' + boyut.toFixed(1) + '|' + sc;
    let sp = onbellek.get(k);
    if (!sp) {
      if (onbellek.size > 200) onbellek.clear();
      const w = Math.ceil(boyut) + 2; sp = document.createElement('canvas'); sp.width = sp.height = Math.ceil(w * sc); sp.__w = w;
      const c = sp.getContext('2d'); c.scale(sc, sc); _onceki(c, 0, 0, boyut, el, 1);
      const pay = 1.6, bs = boyut - pay * 2, def = ELEMENTLER[el];
      c.save(); c.beginPath(); c.roundRect(pay, pay, bs, bs, 7); c.clip(); c.translate(pay, pay);
      c.fillStyle = c.strokeStyle = 'rgba(255,255,255,.34)'; DESEN[el](c, bs);
      c.restore();
      // harf desenin üstünde okunur kalsın: koyu halka + yeniden çiz
      c.save(); c.font = `800 ${Math.max(10, Math.floor(bs * .48))}px "Unbounded", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.65)'; c.strokeText(def.simge, pay + bs / 2, pay + bs / 2 + 1);
      c.fillStyle = def.yazi; c.fillText(def.simge, pay + bs / 2, pay + bs / 2 + 1); c.restore();
      onbellek.set(k, sp);
    }
    ctx.save(); ctx.globalAlpha = alfa; if (sc > 1) ctx.drawImage(sp, Math.round(x * sc) / sc, Math.round(y * sc) / sc, sp.__w, sp.__w); else ctx.drawImage(sp, Math.round(x), Math.round(y)); ctx.restore();
  };
  try { document.fonts && document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', () => onbellek.clear()); } catch (e) { hataKaydi(e, 'erisim-font'); }

  function boya() {
    [['ayarBtnRenkKor', durum.renkKor], ['ayarBtnBuyukYazi', durum.buyukYazi]].forEach(([id, ac]) => {
      const el = document.getElementById(id); if (!el) return;
      el.textContent = ac ? 'Açık' : 'Kapalı'; el.setAttribute('aria-pressed', ac ? 'true' : 'false');
      el.className = ac ? 'lingo-btn lingo-yesil px-3.5 py-1.5 rounded-xl text-xs font-black' : 'lingo-btn lingo-cam px-3.5 py-1.5 rounded-xl text-xs font-black text-slate-300';
    });
  }
  window.renkKorAcKapat = () => { durum.renkKor = !durum.renkKor; kaydet(); boya(); };
  window.buyukYaziAcKapat = () => { durum.buyukYazi = !durum.buyukYazi; kaydet(); uygula(); boya(); };

  // Ayarlar penceresine iki satır ekle (index.html'e dokunmadan, Rahat Akış satırından sonra)
  const rahat = document.getElementById('ayarBtnRahat');
  const satir = rahat && rahat.closest('.flex.items-center.justify-between');
  if (satir) {
    const yap = (baslik, alt, id, fn) => { const d = document.createElement('div'); d.className = satir.className;
      d.innerHTML = `<div><div class="font-black text-white">${baslik}</div><div class="text-[11px] text-amber-100/70">${alt}</div></div><button id="${id}" type="button" onclick="${fn}()" class="lingo-btn px-3.5 py-1.5 rounded-xl font-black"></button>`; return d; };
    const b = yap('👁 Renk Körü Modu', 'Her elemente renkten bağımsız desen ekler', 'ayarBtnRenkKor', 'renkKorAcKapat');
    const c = yap('🔠 Büyük Yazı', 'Menü ve bilgi yazılarını büyütür', 'ayarBtnBuyukYazi', 'buyukYaziAcKapat');
    satir.after(b); b.after(c);
  }
  boya();
  // Ayarlar her açılışta (ayarDugmeleriniGuncelle) yenilenirse düğmeler tutarlı kalsın
  if (typeof ayarDugmeleriniGuncelle === 'function') { const _a = ayarDugmeleriniGuncelle; ayarDugmeleriniGuncelle = function () { const r = _a.apply(this, arguments); boya(); return r; }; }
})();
