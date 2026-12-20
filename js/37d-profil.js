/* ColoniX — Profil: kozmonot adı (değiştirilebilir), avatar, unvan, özet istatistikler, koloni/keşif sayıları.
   Ana ekran başlığındaki 👤 düğmesinden açılır. Klasik betik, ortak kapsam. */
(function () {
  const $ = i => document.getElementById(i);
  /* ---- Simge kümesi (SVG): oyun emojileri silip kendi simgelerini koyduğu için yeni arayüzler bunları kullanır ---- */
  const IKP = {
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 5-7 8-7s7 2 8 7"/>', radio: '<rect x="3" y="9" width="18" height="11" rx="3"/><circle cx="15.5" cy="14.5" r="2.6"/><path d="M6.5 13h4M6.5 16h4M7 9l10-5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>', gift: '<rect x="3" y="9" width="18" height="11" rx="2"/><path d="M12 9v11M3 13h18M12 9c-3-1-4-5-1-5s2 3 1 5zm0 0c3-1 4-5 1-5s-2 3-1 5z"/>',
    heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.5A4.5 4.5 0 0120 9c0 6-8 11-8 11z"/>', cart: '<circle cx="9" cy="19" r="1.6"/><circle cx="17" cy="19" r="1.6"/><path d="M3 4h3l2.5 11h9L20 8H7"/>',
    sign: '<path d="M12 21V8M5 4h14v8H5z"/><path d="M8 8h8"/>', moon: '<path d="M20 14.5A8.5 8.5 0 119.5 4 7 7 0 0020 14.5z"/>', note: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7"/>', scroll: '<path d="M7 4h11v13a3 3 0 01-3 3H6a2 2 0 01-2-2v-2h3z"/><path d="M10 8h5M10 12h5"/>'
  };
  window.svgIk = (n, s) => `<svg width="${s || 20}" height="${s || 20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IKP[n] || ''}</svg>`;
  /* oyuncu avatarları: kask rengi (emoji yok, her cihazda aynı) */
  const KASK = ['#4aa3df', '#34d399', '#f59e0b', '#f472b6', '#a78bfa', '#f87171', '#22d3ee', '#a3e635', '#fde047', '#fb7185', '#2dd4bf', '#e879f9', '#fbbf24']; // 0-7 ücretsiz, 8-11 Stil dükkânı, 12 aylık Pas kaskı
  window.__KASK = KASK;
  const kaskAcik = n => n < 8 || !!(v3.stil && (v3.stil.kask || []).includes(n));
  window.__kasklar = KASK; window.pfSvgDis = (i, px) => pfSvg(i, px);
  const pfSvg = (i, px) => `<svg width="${px}" height="${px}" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#1b1f4d"/><path d="M12 64q2-14 20-14t20 14z" fill="${KASK[i % KASK.length]}"/><circle cx="32" cy="29" r="16" fill="${KASK[i % KASK.length]}"/><ellipse cx="32" cy="30" rx="11" ry="9" fill="#0b1630"/><ellipse cx="28" cy="27" rx="4" ry="2.4" fill="#8fd0ff" opacity=".7"/><circle cx="32" cy="9" r="2.4" fill="#fde68a"/><path d="M32 11v4" stroke="#fde68a" stroke-width="1.6"/></svg>`;

  const UNVAN = [[0, 'Çaylak Kozmonot'], [10, 'Yıldız Gezgini'], [25, 'Element Avcısı'], [45, 'Gezegen Kaşifi'], [70, 'Galaksi Kaptanı'], [100, 'Kozmik Usta'], [118, 'Periyodik Efsane']];
  const unvan = n => UNVAN.filter(u => n >= u[0]).pop()[1];
  const plotSay = () => { try { let n = 0; Object.values(v3.kol3.gez).forEach(g => g.plots.forEach(p => { if (p && p.born) n++; })); return n; } catch (e) { return 0; } };
  const canSay = () => { try { return Object.values(v3.ars || {}).reduce((n, a) => n + (a && a.canlar ? Object.keys(a.canlar).length : 0), 0); } catch (e) { return 0; } };
  kasaEl.insertAdjacentHTML('beforeend', '<div id="profilEkran" data-noemoji="1" class="katman-kapali absolute inset-0 z-[57] flex-col p-4 overflow-y-auto" style="background:radial-gradient(circle at 50% 10%,#2a1b6b,#04030d)"></div>');
  const dk = s => s >= 3600 ? Math.floor(s / 3600) + ' sa ' + Math.floor(s % 3600 / 60) + ' dk' : Math.floor(s / 60) + ' dk';
  function ciz(hata) {
    const st = window.ST || {}, n = (v3.kesif || []).length, av = +v3.pfAv || 0;
    const k = (a, b) => `<div class="sicak-cam" style="border-radius:16px;padding:12px;text-align:center"><div style="font:900 22px 'Unbounded';color:#fcd34d">${b}</div><div style="font-size:11px;color:#bfdbfe;font-weight:700">${a}</div></div>`;
    $('profilEkran').innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center">
      <div style="display:flex">${pfSvg(av, 84)}</div>
      <div class="font-display" style="font-size:24px;font-weight:900;color:#fde68a">${(v3.ad || 'Kozmonot').replace(/</g, '&lt;')}</div>
      <div style="font-size:13px;color:#86efac;font-weight:800">${unvan(n)}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center">${KASK.map((c, n) => kaskAcik(n) ? `<button onclick="profilAvatar(${n})" aria-label="Avatar ${n + 1}" style="display:flex;padding:2px;border-radius:50%;border:2px solid ${n === av ? '#fcd34d' : 'rgba(255,255,255,.15)'};background:transparent">${pfSvg(n, 40)}</button>` : '').join('')}</div>
      <div style="display:flex;gap:8px;width:100%;max-width:340px"><input id="pfAd" maxlength="14" autocomplete="off" autocapitalize="off" spellcheck="false" value="${(v3.ad || '').replace(/"/g, '')}" style="flex:1;min-width:0;padding:10px 12px;border-radius:14px;border:1px solid var(--line);background:var(--panel);color:#fff;font-weight:700"><button class="lingo-btn lingo-yesil font-display" style="padding:0 16px;border-radius:14px;font-weight:900" onclick="profilAdKaydet()">Kaydet</button></div>
      <div id="pfHata" style="color:#fb7185;font-size:12px;min-height:16px">${hata || ''}</div></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px">
        ${k('🧪 Keşfedilen element', n + '/' + TUM_EL.length)}${k('🏆 Rekor puan', st.rekPuan || 0)}${k('🪐 En yüksek bölüm', st.rekBolum || 1)}${k('🔥 En uzun kombo', 'x' + (st.rekKombo || 0))}
        ${k('🎮 Oynanan oyun', st.oyun || 0)}${k('✅ Kazanılan', st.kazan || 0)}${k('⏱ Toplam süre', dk(st.sn || 0))}${k('🪙 Altın', (oyunDurumu.altin || 0).toLocaleString('tr'))}
        ${k('🏗 Koloni yapısı', plotSay())}${k('🌊 Keşfedilen canlı', canSay())}</div>
      <div style="display:flex;gap:8px;margin-top:12px"><button class="btn-sec" style="flex:1;height:44px" onclick="profilKapat();istatAc()">📊 Tüm istatistikler</button><button class="btn-sec" style="flex:1;height:44px" onclick="profilKapat()">Kapat</button></div>`;
  }
  window.profilAc = function () { ciz(); $('profilEkran').classList.replace('katman-kapali', 'katman-acik'); };
  window.profilKapat = function () { $('profilEkran').classList.replace('katman-acik', 'katman-kapali'); try { menuYenile(); } catch (e) { hataKaydi(e); } };
  window.profilAvatar = function (a) { v3.pfAv = a; v3Yaz(); ciz(); };
  window.profilAdKaydet = function () {
    const v = ($('pfAd').value || '').trim();
    if (!/^[A-Za-z0-9_.ğüşıöçĞÜŞİÖÇ]{3,14}$/.test(v)) return ciz('3-14 karakter: harf, rakam, _ veya .');
    v3.ad = v; v3Yaz(); ciz(); toastGoster('✓ Kaydedildi: ' + v, 'emerald'); const h = $('pfHata'); if (h) { h.style.color = '#4ade80'; h.textContent = '✓ Kaydedildi'; setTimeout(() => { const x = $('pfHata'); if (x && x.textContent === '✓ Kaydedildi') x.textContent = ''; }, 2500); } try { menuYenile(); } catch (e) { hataKaydi(e); }
  };
  const ust = $('v11Ust'); if (ust) ust.insertAdjacentHTML('afterbegin', '<button id="profilBtn" onclick="profilAc()" class="ibtn" aria-label="Profil">' + svgIk('user', 22) + '</button>');
})();
