/* ColoniX — Stil dükkânı + Kaşif Pasosu + ebeveyn kapısı. KURAL: yalnızca görünüm; oyun gücü/ilerleme SATILMAZ.
   • Koloni teması (arazi renk tonu), mekik kaplaması (37f), premium kasklar (profil, 37d): altınla alınır.
   • Kaşif Pasosu (aylık, ücretsiz): ayda aktif gün sayısıyla basamaklar (3/7/12/18/25 gün) → altın ya da özel kozmetik.
   • Ebeveyn kapısı: gerçek para harcaması (odemeOnayla) her zaman bir uyarı/onay ister; isteğe bağlı 4 haneli PIN.
   Durum: v3.stil = { tema, mekik, sahip:[id], kask:[n] }, v3.pas = { ay, gun:[gün no], al:[basamak] }, v3.ebv = { pin }. Test: __stilTest. */
(function () {
  'use strict';
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (tr, en) => EN() ? en : tr;
  const $ = id => document.getElementById(id);
  const ST = () => { const s = (v3.stil = v3.stil || {}); s.sahip = s.sahip || []; s.kask = s.kask || []; if (s.tema == null) s.tema = 'varsayilan'; if (s.mekik == null) s.mekik = 'varsayilan'; return s; };
  const kutu = (id, html, z) => { let o = $(id); if (!o) { o = document.createElement('div'); o.id = id; o.setAttribute('data-noemoji', '1'); document.body.appendChild(o); } o.style.cssText = `position:fixed;inset:0;z-index:${z || 9000};display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(13,18,32,.88)`; o.innerHTML = html; o.onclick = e => { if (e.target === o) o.remove(); }; return o; };
  const TEMA = { varsayilan: [['Gün Batımı', 'Sunset'], 0, null], buz: [['Buz Mavisi', 'Ice Blue'], 400, 'rgba(120,190,255,.17)'], orman: [['Orman', 'Forest'], 400, 'rgba(70,200,120,.15)'], neon: [['Neon Gece', 'Neon Night'], 600, 'rgba(190,70,255,.2)'], kehribar: [['Kehribar', 'Amber'], 400, 'rgba(255,165,50,.17)'] };
  const MEKIK = { varsayilan: [['Klasik', 'Classic'], 0, null], altin: [['Altın', 'Gold'], 300, ['#fff3c4', '#e0b44a', '#b8892b']], mercan: [['Mercan', 'Coral'], 300, ['#ffe4e6', '#fb7185', '#be123c']], zumrut: [['Zümrüt', 'Emerald'], 300, ['#d1fae5', '#34d399', '#047857']] };
  const KASKF = { 8: 250, 9: 250, 10: 250, 11: 250 };
  const PAS = [[3, { altin: 80 }], [7, { altin: 150 }], [12, { mekik: 'mercan' }], [18, { altin: 300 }], [25, { kask: 12 }]];
  const gunNo = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  const ayAnahtar = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
  const altin = n => { oyunDurumu.altin += n; try { v3Yaz(); } catch (e) { hataKaydi(e, 'stil-yaz'); } };

  /* ---- koloni teması + mekik kaplaması (diğer modüller okur) ---- */
  window.zySkin = () => { const m = MEKIK[ST().mekik]; return m && m[2]; };
  window.stilTema = () => { const m = TEMA[ST().tema]; return m && m[2]; };

  /* ---- Pas ---- */
  const PS = () => { const p = (v3.pas = v3.pas || {}); if (p.ay !== ayAnahtar()) { p.ay = ayAnahtar(); p.gun = []; p.al = []; } return p; };
  function pasKaydet() { const p = PS(), g = gunNo(); if (!p.gun.includes(g)) { p.gun.push(g); try { v3Yaz(); } catch (e) { hataKaydi(e, 'pas-yaz'); } } }
  menuSonra('pas-gun', pasKaydet); pasKaydet();
  function pasAl(i) {
    const p = PS(), b = PAS[i]; if (!b || p.al.includes(i) || p.gun.length < b[0]) return; p.al.push(i); const o = b[1];
    if (o.altin) altin(o.altin); if (o.mekik) { const s = ST(); if (!s.sahip.includes('m:' + o.mekik)) s.sahip.push('m:' + o.mekik); } if (o.kask != null) { const s = ST(); if (!s.kask.includes(o.kask)) s.kask.push(o.kask); }
    try { v3Yaz(); toastGoster(t('Pas ödülü alındı', 'Pass reward claimed'), 'amber'); } catch (e) { hataKaydi(e, 'pas-odul'); } stilAc();
  }
  window.pasAl = pasAl;
  const odulMetin = o => o.altin ? `+${o.altin} ${t('altın', 'gold')}` : o.mekik ? t('Uzaylı gemisi: ', 'Alien ship: ') + t(MEKIK[o.mekik][0][0], MEKIK[o.mekik][0][1]) : t('Aylık Kozmik Kask', 'Monthly Cosmic Helmet');

  /* ---- Satın alma (yalnız altın, yalnız görünüm) ---- */
  function al(tur, id) {
    const s = ST(), fiyat = tur === 'tema' ? TEMA[id][1] : tur === 'mekik' ? MEKIK[id][1] : KASKF[id], anahtar = tur === 'kask' ? id : tur[0] + ':' + id;
    const sahip = tur === 'kask' ? s.kask.includes(id) : (fiyat === 0 || s.sahip.includes(anahtar));
    if (!sahip) { if (oyunDurumu.altin < fiyat) return toastGoster(t('Yetersiz altın!', 'Not enough gold!'), 'rose'); oyunDurumu.altin -= fiyat; if (tur === 'kask') s.kask.push(id); else s.sahip.push(anahtar); }
    if (tur === 'tema') s.tema = id; else if (tur === 'mekik') s.mekik = id; else if (tur === 'kask') v3.pfAv = id;
    try { v3Yaz(); } catch (e) { hataKaydi(e, 'stil-al'); } stilAc(); try { __kolYenile(); } catch (e) { /* koloni kapalı */ }
  }
  window.stilAl = al;

  /* ---- Arayüz ---- */
  function stilAc() {
    const s = ST(), p = PS(), K = window.__kasklar || [];
    const tem = Object.keys(TEMA).map(id => { const sh = TEMA[id][1] === 0 || s.sahip.includes('t:' + id); return `<button class="btn" style="${s.tema === id ? 'outline:2px solid #5eead4;' : ''}width:100%;margin-top:4px;display:flex;justify-content:space-between" onclick="stilAl('tema','${id}')"><span>${t(TEMA[id][0][0], TEMA[id][0][1])}</span><span class="sub">${s.tema === id ? t('seçili', 'active') : sh ? t('sahipsin', 'owned') : TEMA[id][1] + ' ' + t('altın', 'gold')}</span></button>`; }).join('');
    const mek = Object.keys(MEKIK).map(id => { const sh = MEKIK[id][1] === 0 || s.sahip.includes('m:' + id); return `<button class="btn" style="${s.mekik === id ? 'outline:2px solid #5eead4;' : ''}width:100%;margin-top:4px;display:flex;justify-content:space-between" onclick="stilAl('mekik','${id}')"><span>${t(MEKIK[id][0][0], MEKIK[id][0][1])}</span><span class="sub">${s.mekik === id ? t('seçili', 'active') : sh ? t('sahipsin', 'owned') : MEKIK[id][1] + ' ' + t('altın', 'gold')}</span></button>`; }).join('');
    const kas = Object.keys(KASKF).map(Number).concat(s.kask.includes(12) ? [12] : []).map(n => `<button class="btn" style="padding:4px;${v3.pfAv === n ? 'outline:2px solid #5eead4;' : ''}" onclick="stilAl('kask',${n})" aria-label="${t('Kask', 'Helmet')}">${window.pfSvgDis ? window.pfSvgDis(n, 40) : ''}<div class="sub" style="font-size:10px">${s.kask.includes(n) ? t('sahipsin', 'owned') : KASKF[n]}</div></button>`).join('');
    const pas = PAS.map((b, i) => { const ok = p.gun.length >= b[0], al2 = p.al.includes(i); return `<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-bottom:1px solid var(--line)"><span>${b[0]} ${t('gün', 'days')} • <b>${odulMetin(b[1])}</b></span>${al2 ? `<span class="sub">${t('alındı', 'claimed')}</span>` : ok ? `<button class="btn btn-pri" style="padding:4px 10px" onclick="pasAl(${i})">${t('Al', 'Claim')}</button>` : `<span class="sub">${b[0] - p.gun.length} ${t('gün kaldı', 'to go')}</span>`}</div>`; }).join('');
    kutu('stilKutu', `<div class="card" style="width:100%;max-width:360px;margin:0;max-height:86vh;overflow:auto"><div class="h2" style="margin:0 0 2px;text-align:center">${t('Stil', 'Style')}</div><div class="sub" style="text-align:center;margin-bottom:8px">${t('Yalnızca görünüm: oyun gücü satılmaz.', 'Looks only: no gameplay power is sold.')} • ${t('Altın', 'Gold')}: <b>${oyunDurumu.altin}</b></div>
      <b>${t('Kaşif Pasosu', 'Explorer Pass')}</b> <span class="sub">${p.ay} • ${p.gun.length} ${t('aktif gün', 'active days')} (${t('ücretsiz', 'free')})</span>${pas}
      <b style="display:block;margin-top:10px">${t('Koloni teması', 'Colony theme')}</b>${tem}
      <b style="display:block;margin-top:10px">${t('Uzaylı gemisi rengi', 'Alien ship color')}</b>${mek}
      <b style="display:block;margin-top:10px">${t('Kasklar', 'Helmets')}</b><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">${kas}</div>
      <b style="display:block;margin-top:10px">${t('Ebeveyn kapısı', 'Parental gate')}</b><div class="sub">${t('Gerçek para harcamaları her zaman onay ister.', 'Real-money purchases always ask for confirmation.')} ${(v3.ebv && v3.ebv.pin) ? t('PIN açık.', 'PIN is on.') : t('İstersen 4 haneli PIN koy.', 'You can set a 4-digit PIN.')}</div><div style="display:flex;gap:6px;margin-top:4px"><input id="ebvPin" type="password" inputmode="numeric" maxlength="4" placeholder="PIN" style="flex:1;min-width:0;padding:8px;border-radius:10px;border:1px solid var(--line);background:var(--panel);color:#fff"><button class="btn" onclick="ebvKur()">${(v3.ebv && v3.ebv.pin) ? t('Kaldır', 'Remove') : t('Kur', 'Set')}</button></div>
      <button class="btn" style="width:100%;margin-top:10px" onclick="document.getElementById('stilKutu').remove()">${t('Kapat', 'Close')}</button></div>`);
  }
  window.stilAc = stilAc;

  /* ---- Ebeveyn kapısı ---- */
  window.ebvKur = function () {
    const e = (v3.ebv = v3.ebv || {}), g = $('ebvPin'), v = g ? g.value.trim() : '';
    if (e.pin) { if (v === e.pin) { e.pin = ''; v3Yaz(); toastGoster(t('PIN kaldırıldı', 'PIN removed'), 'amber'); } else toastGoster(t('Kaldırmak için mevcut PIN\'i yaz', 'Enter the current PIN to remove it'), 'rose'); }
    else if (/^\d{4}$/.test(v)) { e.pin = v; v3Yaz(); toastGoster(t('PIN kuruldu', 'PIN set'), 'amber'); } else toastGoster(t('4 haneli bir PIN yaz', 'Enter a 4-digit PIN'), 'rose');
    stilAc();
  };
  function ebvKapisi(urun, devam) {
    const e = v3.ebv || {}, tr = t('Bu işlem GERÇEK PARA harcar.', 'This action spends REAL MONEY.');
    kutu('ebvKutu', `<div class="card" style="width:100%;max-width:320px;margin:0;text-align:center"><div class="h2" style="margin:0 0 6px">${t('Ebeveyn onayı', 'Parental approval')}</div><div class="sub" style="margin-bottom:8px">${tr}</div>${e.pin ? `<input id="ebvGir" type="password" inputmode="numeric" maxlength="4" placeholder="PIN" style="width:100%;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--panel);color:#fff;text-align:center;margin-bottom:8px">` : ''}<button class="btn btn-pri" style="width:100%" id="ebvOk">${t('Onaylıyorum', 'I approve')}</button><button class="btn" style="width:100%;margin-top:6px" onclick="document.getElementById('ebvKutu').remove()">${t('Vazgeç', 'Cancel')}</button></div>`, 9500);
    $('ebvOk').onclick = () => { if (e.pin && ($('ebvGir').value || '') !== e.pin) return toastGoster(t('PIN yanlış', 'Wrong PIN'), 'rose'); $('ebvKutu').remove(); devam(); };
  }
  { const _o = window.odemeOnayla; if (_o) window.odemeOnayla = function (urun, ver) { return ebvKapisi(urun, () => _o.call(this, urun, ver)); }; }
  window.__stilTest = { TEMA, MEKIK, PAS, al, pasAl, PS, ST, ebvKapisi, gunNo };
})();
