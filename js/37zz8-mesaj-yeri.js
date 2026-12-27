/* ColoniX — Mesajların yeri (kullanıcı kararı): Pin'in sözü ve bildirimler işlem yapılan panelin üstüne binmez, yukarıda durur, birbirine karışmaz.
   Pin: maden dışında her yerde üst çubuğun altında. Ev, sera, kokpit ve koloni penceresi açıkken altın kazancı (#kzBar) ve bildirim (#toastKutusu) da yukarıda; üst üste gelirse alt alta dizilir.
   Madende yer: madenMesajYeri (js/06). Test: tests/mesaj_yeri.js */
(function () {
  'use strict';
  const G = id => document.getElementById(id), gor = e => !!e && !!e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden', koy = (e, k, v) => { if (e.style.getPropertyValue(k) !== v) e.style.setProperty(k, v, 'important'); };
  const IC = [['evIc', '.evSaat'], ['rkIc', '.rkUst'], ['seraIc', '.sUst']], acikIc = () => IC.find(([id]) => gor(G(id)));
  const TOAST = () => { const k = G('toastKutusu'); return k && k.style.opacity === '1' ? k : null; }, PIN = () => { const p = G('pinBild'); return p && p.style.opacity === '1' ? p : null; }, KZ = () => { const b = G('kzBar'); return b && b.classList.contains('ac') ? b : null; };
  window.mesajDiz = function () {
    const tk = G('toastKutusu'), pn = G('pinBild'), kz = G('kzBar'), maden = oyunDurumu.aktifEkran === 'game', ic = maden ? null : acikIc(), kart = G('kzKart') && !G('kzKart').classList.contains('kapali'), life = oyunDurumu.aktifEkran === 'life', ust = !maden && !kart && (ic || life || gor(G('kolModal')) || gor(G('kolHud')));
    if (tk && !ust && tk._ust) { tk._ust = 0; tk.style.removeProperty('top'); tk.style.removeProperty('bottom'); if (kart) tk.style.top = '44px'; else if (!(maden && window.madenMesajYeri && madenMesajYeri(tk))) { tk.style.top = 'auto'; tk.style.bottom = '112px'; } }
    if (kz && !ic && kz._ust) { kz._ust = 0; kz.style.removeProperty('top'); } if (maden) { if (pn && pn._ust) { pn._ust = 0; pn.style.removeProperty('top'); pn.style.removeProperty('bottom'); if (window.madenMesajYeri) madenMesajYeri(pn); } return; }
    const kr = G('kozmosKasa').getBoundingClientRect(); let y = kr.top + 64; if (ic) { const c = G(ic[0]).querySelector(ic[1]); if (gor(c)) y = c.getBoundingClientRect().bottom + 6; } else { const c = G('altinCip'); if (gor(c)) y = Math.max(y, c.getBoundingClientRect().bottom + 8); const h = G('kolHud'); if (gor(h)) y = Math.max(y, h.getBoundingClientRect().bottom + 8); }
    if (life && !gor(G('kolHud'))) { const k = G('yasamGezegenBaslik'), q = k && (k.nextElementSibling || k); if (gor(q)) y = Math.max(y, q.getBoundingClientRect().bottom + 10); } // bölüm sonu: başlığın altında
    { const k = G('kolSoz'); if (!ic && gor(k) && +getComputedStyle(k).opacity > .05) y = Math.max(y, k.getBoundingClientRect().bottom + 6); } // kahramanın sözü
    { const k = G('itKart'); if (gor(k)) y = Math.max(y, k.getBoundingClientRect().bottom + 6); } // enerji/tokluk uyarısı (js/37zz9b)
    const b = KZ(); if (b && ic) { b._ust = 1; koy(b, 'top', Math.round(y) + 'px'); y += b.offsetHeight + 6; } else if (b) y = Math.max(y, 14 + b.offsetHeight + kr.top);
    if (ust && TOAST()) { tk._ust = 1; koy(tk, 'top', Math.round(y - kr.top) + 'px'); koy(tk, 'bottom', 'auto'); y += tk.offsetHeight + 6; }
    { const c = !ic && G('olCip'), h = PIN() ? pn.offsetHeight : 0; if (h && gor(c)) { const r = c.getBoundingClientRect(); if (y + h > r.top - 4 && y < r.bottom) y = r.bottom + 6; } } // yaklaşan olay kutusu
    if (PIN()) { pn._ust = 1; koy(pn, 'top', Math.round(y) + 'px'); koy(pn, 'bottom', 'auto'); }
  };
  setInterval(() => { try { if (PIN() || TOAST() || KZ()) mesajDiz(); } catch (e) { hataKaydi(e, 'mesaj-yeri'); } }, 150); // yeni mesaj, açılan panel ya da değişen ekran
})();
