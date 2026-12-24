/* ColoniX — v11: ana sayfa, bağımlılık/gelir özellikleri
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* =====================================================================
   v11 — ANA SAYFA + BAĞIMLILIK / GELİR ÖZELLİKLERİ
   ===================================================================== */
(function () {
  const $id = i => document.getElementById(i);
  const iso = off => new Date(Date.now() + (off || 0) * 864e5).toISOString().slice(0, 10);
  const hafta = () => { const d = new Date(); const j = new Date(d.getFullYear(), 0, 1); return d.getFullYear() + 'W' + Math.floor(((d - j) / 864e5 + j.getDay()) / 7); };
  const ay = () => iso().slice(0, 7);
  const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

  /* ---------- Durum ---------- */
  function V() {
    const v = v3.v11 = v3.v11 || {};
    if (v.freeze == null) { v.freeze = 1; v.fw = hafta(); }
    if (v.fw !== hafta()) { v.fw = hafta(); v.freeze = Math.min(2, v.freeze + 1); }
    v.q = v.q || { t: '', a: [], chest: 0 }; v.wk = v.wk || { w: '', n: 0, ok: 0 };
    v.sz = v.sz || { ay: '', xp: 0, f: [], p: [] }; v.sets = v.sets || []; v.st = v.st || Date.now();
    v.sb = v.sb || 0; v.na = v.na || 0; v.seen = v.seen == null ? null : v.seen;
    if (v.sz.ay !== ay()) v.sz = { ay: ay(), xp: 0, f: [], p: [] };
    if (v.wk.w !== hafta()) v.wk = { w: hafta(), n: 0, ok: 0 };
    if (v.q.t !== iso()) { v.q = { t: iso(), a: gunGorevleri(), chest: 0 }; }
    return v;
  }
  const kay = () => { try { kaydet(); } catch (e) { v3Yaz(); } };

  /* ---------- Görev havuzu ---------- */
  const HAV = { play: ['3 oyun başlat', 3, 25], win: ['1 bölümü bitir', 1, 35], lines: ['20 satır veya sütun temizle', 20, 30], combo: ['3\'lü kombo yap', 1, 35], ad: ['1 ödüllü reklam izle', 1, 25], elem: ['1 yeni element keşfet', 1, 35] };
  function gunGorevleri() {
    const seed = parseInt(iso().replace(/-/g, ''), 10); const idler = ['play', 'lines', 'combo', 'elem']; /* reklam görevi yok: sandık reklama bağlı olmasın */ const a = [];
    a.push({ id: 'win', have: 0, claimed: 0 });
    const ilk = idler[seed % idler.length], ikinci = idler[(seed * 7 + 3) % idler.length];
    a.push({ id: ilk, have: 0, claimed: 0 }); a.push({ id: ikinci === ilk ? idler[(idler.indexOf(ilk) + 1) % idler.length] : ikinci, have: 0, claimed: 0 });
    return a;
  }
  window.v11Ev = function (id, n) {
    const v = V(); n = n || 1;
    v.q.a.forEach(q => { if (q.id === id && !q.claimed) q.have = Math.min(HAV[id][1], q.have + n); });
    if (id === 'win') v.wk.n = Math.min(10, v.wk.n + n);
    kay(); navRozet();
  };
  window.v11Rozet = () => { const v = V(); return v.q.a.some(q => !q.claimed && q.have >= HAV[q.id][1]) || (v.wk.n >= 10 && !v.wk.ok); };
  function navRozet() { const b = $id('nav_gorev'); if (!b) return; const var_ = b.querySelector('.dot'); if (v11Rozet() && !var_) b.insertAdjacentHTML('beforeend', '<i class="dot"></i>'); if (!v11Rozet() && var_) var_.remove(); }

  /* ---------- Sezon ---------- */
  const SZ_F = [30, 30, 40, 40, 60, 50, 50, 60, 60, 150];
  const SZ_P = [['radar', 1], ['sure', 30], ['sure', 30], ['radar', 1], ['boost', 1], ['radar', 2], ['sure', 60], ['sure', 60], ['boost', 2], ['altin', 400]];
  const PAD = { sure: 'Süre', radar: 'Radar', boost: 'Çift element', altin: 'Altın' };
  const pAd = ([k, n]) => k === 'sure' ? `+${n} sn` : k === 'altin' ? `${n} altın` : `${PAD[k]} +${n}`;
  window.v11Xp = function (n) { const v = V(), eski = Math.floor(v.sz.xp / 100); v.sz.xp = Math.min(1000, v.sz.xp + n); if (Math.floor(v.sz.xp / 100) > eski) toastGoster('Sezon basamağı açıldı: ' + Math.floor(v.sz.xp / 100) + '. basamak', 'sky'); kay(); };
  window.sezonAl = function (i, prem) {
    const v = V(); if (v.sz.xp < (i + 1) * 100) return toastGoster(`Gerek: ${(i + 1) * 100} sezon puanı (sende ${v.sz.xp})`, 'amber');
    if (prem) { if (!gecisAktif()) return toastGoster('Premium ödül için Kozmik Geçiş gerekir', 'rose'); if (v.sz.p.includes(i)) return toastGoster('Bu ödülü zaten aldın', 'amber'); v.sz.p.push(i); const [k, n] = SZ_P[i]; if (k === 'altin') oyunDurumu.altin += n; else v3.ek[k] += n; toastGoster(pAd(SZ_P[i]) + ' kazandın'); }
    else { if (v.sz.f.includes(i)) return toastGoster('Bu ödülü zaten aldın', 'amber'); v.sz.f.push(i); oyunDurumu.altin += SZ_F[i]; toastGoster(SZ_F[i] + ' altın kazandın'); }
    kay(); gorevYenile();
  };

  /* ---------- Koleksiyon bonusları ---------- */
  const SETS = [['Soy gazlar', ['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn'], 200], ['Alkali metaller', ['Li', 'Na', 'K', 'Rb', 'Cs'], 150], ['Halojenler', ['F', 'Cl', 'Br', 'I'], 150], ['Toprak alkaliler', ['Be', 'Mg', 'Ca', 'Sr', 'Ba'], 150]];
  window.setEksik = () => SETS.flatMap((s, i) => V().sets.includes(i) ? [] : s[1].filter(e => !v3.kesif.includes(e)));
  window.setAl = function (i) { const v = V(), s = SETS[i]; if (v.sets.includes(i)) return toastGoster('Bu koleksiyon ödülünü zaten aldın', 'amber'); if (!s[1].every(e => v3.kesif.includes(e))) return toastGoster(`Önce ${s[1].filter(e => !v3.kesif.includes(e)).length} elementi daha keşfet`, 'amber'); v.sets.push(i); oyunDurumu.altin += s[2]; v11Xp(40); toastGoster(s[0] + ' tamamlandı: +' + s[2] + ' altın'); kay(); gorevYenile(); };

  /* ---------- Görev / sandık ödülleri ---------- */
  window.gorevAl = function (i) { const v = V(), q = v.q.a[i], h = HAV[q.id]; if (q.claimed) return toastGoster('Bu ödülü zaten aldın', 'amber'); if (q.have < h[1]) return toastGoster(`Görev sürüyor: ${q.have}/${h[1]}`, 'amber'); q.claimed = 1; oyunDurumu.altin += h[2]; v11Xp(20); toastGoster('+' + h[2] + ' altın'); kay(); gorevYenile(); };
  window.sandikAl = function () { const v = V(); if (v.q.chest) return toastGoster('Günlük sandığı zaten aldın', 'amber'); if (!v.q.a.every(q => q.claimed)) return toastGoster('Önce 3 görevi bitirip ödüllerini al', 'amber'); v.q.chest = 1; oyunDurumu.altin += ZORLUK.ekonomi.sandikAltin; { const dl = __evIc.E().dolap; ['C', 'K'].forEach(x => { dl[x] = (dl[x] || 0) + 3; }); } v11Xp(30); toastGoster(`Günlük sandık: ${ZORLUK.ekonomi.sandikAltin} altın + 3 C + 3 K`); kay(); gorevYenile(); };
  window.haftaAl = function () { const v = V(); if (v.wk.ok || v.wk.n < 10) return; v.wk.ok = 1; oyunDurumu.altin += ZORLUK.ekonomi.haftaAltin; v.freeze = Math.min(3, v.freeze + 1); v11Xp(60); toastGoster(`Haftalık görev: ${ZORLUK.ekonomi.haftaAltin} altın + seri koruma`); kay(); gorevYenile(); };

  /* ---------- Seri koruma / kurtarma ---------- */
  gunlukOdul = function () {
    const v = V(), t = v3.seri.t;
    if (t === iso()) return toastGoster('Bugünün ödülünü aldın');
    let n = 1;
    if (t === iso(-1)) n = v3.seri.n + 1;
    else if (t === iso(-2) && v.freeze > 0 && v3.seri.n > 0) { v.freeze--; n = v3.seri.n + 1; toastGoster('Seri koruma kullanıldı, serin devam ediyor'); }
    v3.seri = { t: iso(), n };
    const g = ZORLUK.ekonomi.seri[(n - 1) % 7] * (gecisAktif() ? 2 : 1); oyunDurumu.altin += g; v11Xp(10);
    toastGoster(`${n}. gün serisi: +${g} altın`); kay(); yenile();
  };
  window.seriKoruAl = function () { const v = V(); if (v.freeze >= 2) return toastGoster('En fazla 2 seri korumaya sahip olabilirsin'); if (oyunDurumu.altin < 60) return toastGoster('Yetersiz altın', 'rose'); oyunDurumu.altin -= 60; v.freeze++; kay(); toastGoster('Seri koruma eklendi'); yenile(); };
  window.seriKurtar = function () { reklamGoster('SERİYİ KURTAR', () => { v3.seri.t = iso(-1); V().rescued = iso(); kay(); toastGoster('Serin kurtarıldı'); yenile(); }, 5); };
  const seriKayip = () => v3.seri.n >= 3 && v3.seri.t && v3.seri.t < iso(-2) && V().rescued !== iso() && V().freeze === 0;

  reklamIzle = function () {
    if (v3.rek.t !== bugunStr()) v3.rek = { t: bugunStr(), n: 0 };
    if (v3.rek.n >= ZORLUK.ekonomi.reklamGun) return toastGoster('Bugünlük reklam hakkın bitti');
    reklamGoster('ALTIN KAZAN', () => { const g = ZORLUK.ekonomi.reklamAltin * (gecisAktif() ? 2 : 1); v3.rek.n++; oyunDurumu.altin += g; toastGoster('+' + g + ' altın'); kay(); yenile(); }, 5);
  };

  /* ---------- Reklam kuralları ---------- */
  reklamOnce('reklamsiz-odul', function (ctx) { if (V().na || gecisAktif()) return 'atla'; }, 4); // Reklamsız paket / Kozmik Geçiş: ödül reklam izlemeden gelir (günlük sınırlar aynı)
  reklamBitti('v11-muhasebe', function () { v11Ev('ad'); v11Xp(5); }); // görev ve sezon puanı


  /* ---------- Olay kancaları ---------- */
  let kombo3 = false; baslatKanca('kombo-ve-v11-olay', _oh => function () { kombo3 = false; const r = _oh.apply(this, arguments); if (oyunDurumu.aktifEkran === 'game') v11Ev('play'); return r; });
  yasamKanca('v11-gorev-xp', _yb => function () { const once = oyunDurumu.aktifEkran === 'life'; _yb.apply(this, arguments); if (!once) { v11Ev('win'); v11Xp(10); } });
  let sonSatir = null, sonKesif = null, kuyruk = [];
  setInterval(() => {
    try {
      const v = V();
      if (window.ST) { if (sonSatir != null && ST.satir > sonSatir) v11Ev('lines', ST.satir - sonSatir); sonSatir = ST.satir; }
      if (!kombo3 && oyunDurumu.maxKombo >= 3) { kombo3 = true; v11Ev('combo'); }
      if (v.seen == null) { v.seen = v3.kesif.slice(); kay(); }
      else if (v3.kesif.length > v.seen.length) { const yeni = v3.kesif.filter(e => !v.seen.includes(e)); v.seen = v3.kesif.slice(); yeni.forEach(e => kuyruk.push(e)); v11Ev('elem', yeni.length); v11Xp(25 * yeni.length); }
      if (oyunDurumu.aktifEkran === 'blackhole' && $id('kutlama11')) $id('kutlama11').remove(); // yenilgide keşif kartı çıkmaz; kuyrukta bekler
      if (kuyruk.length && oyunDurumu.aktifEkran === 'life' && !$id('kutlama11')) { const q = kuyruk.shift(); if (kilitAcik('element')) kutla(q); } // yalnız bölüm kazanılınca
      SETS.forEach((s, i) => { if (!v.sets.includes(i) && !v.bil && s[1].every(e => v3.kesif.includes(e))) { toastGoster(s[0] + ' koleksiyonu tamamlandı. Görevler sekmesinden ödülü al', 'sky'); } });
      if ($id('v11Sure')) { const k = Math.max(0, v.st + 48 * 36e5 - Date.now()); $id('v11Sure').textContent = Math.floor(k / 36e5) + ':' + String(Math.floor(k / 6e4) % 60).padStart(2, '0') + ':' + String(Math.floor(k / 1e3) % 60).padStart(2, '0'); if (k <= 0) yenile(); }
    } catch (e) { hataKaydi(e); }
  }, 1000);
  function kutla(e) {
    const d = ELEMENTLER[e]; if (!d) return;
    kasaEl.insertAdjacentHTML('beforeend', `<div id="kutlama11" class="kutlama"><div class="sub">Yeni element keşfettin</div><span class="tile pop" style="background:${d.ust};color:${d.alt}"><small>${TUM_EL.indexOf(e) + 1}</small>${d.simge}</span><div class="h1">${d.ad}</div><div class="sub">${v3.kesif.length} / 118 element • sezon +25 puan</div><button class="btn-pri" style="margin-top:14px;max-width:260px" onclick="document.getElementById('kutlama11').remove()">Harika</button></div>`);
    try { KM.stinger(4); } catch (x) { hataKaydi(x); }
  }

  window.v11Kutla = e => { const v = V(); if (v.seen && !v.seen.includes(e)) { v.seen.push(e); v11Ev('elem', 1); v11Xp(25); kay(); } if ($id('kutlama11')) $id('kutlama11').remove(); kutla(e); $id('kutlama11') && $id('kutlama11').classList.add('orta'); }; // keşif kutusu: açılan element hemen gösterilir

  /* ---------- Başlangıç paketi / Reklamsız / ödeme taslağı ---------- */
  const URUN = { starter: ['Başlangıç paketi', '₺79,99', '1.500 altın • 3 Element Radarı • 3 Çift Element • Neon blok teması'], noads: ['Reklamsız paket', '₺149,99', 'Ödülleri reklam izlemeden al.'] };
  window.__URUN = URUN; // yerel fiyatlar için (js/31b)
  window.v11Odeme = function (id) {
    const u = URUN[id], el = $id('odemeSheet');
    el.innerHTML = `<div class="card" style="border-radius:20px 20px 0 0;margin:0;padding:20px;text-align:center"><div class="h1" style="font-size:20px">${u[0]}</div><div class="h1" style="color:var(--sun);margin:8px 0">${u[1]}</div><div class="sub" style="margin-bottom:6px">${u[2]}</div>${window.KOZMOS_YAYIN.surum === 'uretim' ? '' : '<div class="sub" style="margin-bottom:14px;font-size:12px">Geliştirme modu: gerçek ödeme alınmaz.</div>'}<button class="btn-pri" onclick="v11SatinBas('${id}')">${window.KOZMOS_YAYIN.surum === 'uretim' ? 'Satın al' : 'Satın al (test)'}</button><button class="btn-sec" style="margin-top:10px;width:100%;border-color:var(--line);color:var(--mute)" onclick="odemeKapat()">Vazgeç</button></div>`;
    el.classList.replace('katman-kapali', 'katman-acik');
  };
  window.v11Satin = function (id) {
    const v = V();
    if (id === 'starter' && !v.sb) { v.sb = 1; oyunDurumu.altin += 1500; v3.ek.radar += 3; v3.ek.boost += 3; if (!v3.sahip.includes('🎨 Neon Bloklar')) v3.sahip.push('🎨 Neon Bloklar'); toastGoster('Başlangıç paketi açıldı'); }
    if (id === 'noads' && !v.na) { v.na = 1; toastGoster('Artık ödüller reklamsız gelir'); }
    odemeKapat(); kay(); yenile();
  };

  /* ---------- Paylaş ---------- */
  window.v11Paylas = async function () {
    let ad = 'Kepler-452b'; try { ad = aktifGezegenVeHedefleriAl().gezegen.ad; } catch (e) { hataKaydi(e); }
    const txt = `ColoniX'te ${v3.kesif.length}/${TUM_EL.length} elementi keşfettim ve ${ad} gezegeninde yaşam başlattım. Sen kaç elemente ulaşabilirsin?`;
    try { if (navigator.share) { await navigator.share({ title: 'ColoniX', text: txt, url: location.href.split('#')[0] }); return; } } catch (e) { return; }
    try { await navigator.clipboard.writeText(txt); toastGoster('Paylaşım metni kopyalandı'); } catch (e) { toastGoster(txt); }
  };

  /* ---------- Ana sayfa ---------- */
  const tileHtml = (e, s) => { const d = ELEMENTLER[e] || ELEMENTLER.O; return `<span class="tile" style="width:${s}px;height:${s}px;font-size:${Math.round(s * .43)}px;${blokStil(e)}"><small style="font-size:7px;left:3px;top:1px">${TUM_EL.indexOf(e) + 1}</small>${d.simge}</span>`; };
  const LOGO = [['C','O'],['O','H'],['S','Li'],['M','B'],['O','N'],['S','C']], LOGO2 = [['T','Ne'],['E','Ar'],['T','O'],['R','H'],['İ','Li'],['S','B']];
  const LC = [['#7DD3FC','#0C4A6E'],['#F2B84B','#5A2E08'],['#D9F27A','#3F5212'],['#F9A8D4','#831843'],['#C4B5FD','#3B0764'],['#FDA4AF','#881337']];
  const logoHtml = (arr, sz, off) => `<div style="display:flex;gap:5px;justify-content:center">${arr.map((x, i) => { const c = LC[(i + off) % 6]; return `<div style="width:${sz}px;height:${sz}px;border-radius:${Math.round(sz * .22)}px;background:${c[0]};color:${c[1]};font:700 ${Math.round(sz * .52)}px Unbounded,sans-serif;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 0 rgba(0,0,0,.35)">${x[0]}</div>`; }).join('')}</div>`;
  window.v11SeriAc = function () { const o = $id('v11SeriKat'); if (o) { o.style.display = 'flex'; } };
  window.v11SeriKapat = function () { const o = $id('v11SeriKat'); if (o) o.style.display = 'none'; };
  function v11Menu() {
    const el = $id('v11Ana'); if (!el) return;
    let g, h; try { ({ gezegen: g, hedefler: h } = aktifGezegenVeHedefleriAl()); } catch (e) { return; }
    const v = V(), bitenG = v.q.a.filter(q => q.claimed || q.have >= HAV[q.id][1]).length, alindi = v3.seri.t === iso(), n = v3.seri.n || 0, dolu = alindi ? ((n - 1) % 7) + 1 : (n % 7);
    if (kilitAcik('magaza') && (v3.zirve || 0) >= 5 && !v.stB) { v.stB = 1; v.st = Date.now(); } // teklif mağazayla birlikte çıkar, 48 saat o an başlar
    const KA = kilitAcik, starter = KA('magaza') && !!v.stB && !v.sb && Date.now() < v.st + 48 * 36e5, acikOdul = !alindi && !seriKayip();
    const dots = [0, 1, 2, 3, 4, 5, 6].map(i => `<i style="flex:1;height:8px;border-radius:4px;background:${i < dolu ? 'var(--sun)' : 'var(--ink)'};${i === 6 ? 'outline:1px solid var(--sun)' : ''}"></i>`).join('');
    const ust = $id('v11Ust'); if (ust) { [['v11SeriChip', 'gorev'], ['profilBtn', 'profil'], ['mElChip', 'element']].forEach(([i, k]) => { const e = $id(i); if (e) e.style.display = KA(k) ? '' : 'none'; }); const sc = $id('v11SeriChip'); if (sc) sc.innerHTML = `<span style="color:var(--neb)">${ik('flame', 18)}</span> <b>${n}</b>${acikOdul ? '<i style="position:absolute;top:6px;right:6px;width:9px;height:9px;border-radius:50%;background:var(--neb)"></i>' : ''}`; }
    /* sırası gelmeyen kart da yerinde durur: kilit + bölüm numarası; dokununca ne zaman açılacağını söyler */
    const anaKart = (k, isim, deger, yuzde, fn, ek) => { const ac = KA(k); return `<button class="card${ac ? '' : ' anaKilit'}" style="margin:0;text-align:left;color:inherit;cursor:pointer;padding:12px" ${ac ? ek : ''} onclick="${ac ? fn : `kilitSoyle('${k}')`}"><div class="sub">${isim}</div>${ac ? `<div class="h2" style="margin:4px 0 8px;font-size:18px">${deger}</div><div class="bar"><i style="width:${yuzde}%"></i></div>` : `<div class="anaKl">${ik('lock', 15)} Bölüm ${ZORLUK.kilit[k]}</div>`}</button>`; };
    const ilkOyun = (v3.zirve || 0) < 1; // hiç bölüm bitirmemiş oyuncu: tek ve sade "Oyuna Başla"; alttaki Oyna/Düello satırı 1. bölümden sonra
    if (!$id('ilkStil')) { const st = document.createElement('style'); st.id = 'ilkStil'; st.textContent = '@keyframes ilkNefes{50%{box-shadow:0 0 34px rgba(255,205,90,.95),0 4px 0 #9a6a18}}.ilkBasla:active{filter:brightness(.88)}'; document.head.appendChild(st); }
    el.classList.add('anaDolu'); // kartlar gelince üst kısım küçülür: Oyna her zaman ekranda kalır
    el.style.flex = '1'; el.style.justifyContent = 'space-between';
    el.innerHTML = `
    <div class="anaLogo" style="display:flex;flex-direction:column;align-items:center;gap:8px;padding-top:2px"><div class="cxTile"><small>119</small>CX<em>Coloniks</em></div><div class="cxWord">Coloni<span>X</span></div><div class="sub">Elementlerle gezegen kur</div></div>
    <div style="display:flex;gap:10px;align-items:center">
      <div style="flex:1;min-width:0;text-align:center">
        <svg class="anaGez" width="150" height="150" viewBox="0 0 84 84" style="display:block;margin:0 auto;filter:drop-shadow(0 0 18px ${g.anaRenk}66)"><defs><radialGradient id="pg11" cx=".35" cy=".3"><stop offset="0" stop-color="${g.ikincilRenk}"/><stop offset="1" stop-color="${g.anaRenk}"/></radialGradient></defs><circle cx="42" cy="42" r="26" fill="url(#pg11)"/><ellipse cx="42" cy="42" rx="39" ry="9" fill="none" stroke="#EFE9DA" stroke-opacity=".55" stroke-width="1.6" transform="rotate(-18 42 42)"/></svg>
        <div id="${ilkOyun ? 'anaBolum' : 'v11BolumRozet'}" style="margin:6px auto 0;display:inline-flex;flex-direction:column;align-items:center;color:#ffe3a3"><small style="font:800 10px Figtree;letter-spacing:.16em;opacity:.8">SIRADAKİ</small><b style="font:800 26px Unbounded,Figtree,sans-serif;line-height:1.05">BÖLÜM ${oyunDurumu.bolumNo}</b></div>
        <div class="sub" style="margin-top:4px">${window.zorlukAd ? zorlukAd(oyunDurumu.bolumNo) : ''}</div>
        <div class="h2" style="margin:2px 0 8px;font-size:17px">${g.ad}</div>
        <div class="rowx" style="gap:6px;justify-content:center"><span class="sub">Hedef</span>${Object.keys(h).map(e => tileHtml(e, 30)).join('')}</div>
      </div>
      <div style="width:132px;display:flex;flex-direction:column;gap:10px;flex:none">
        ${anaKart('gorev', 'Günlük görevler', bitenG + '/3', bitenG / 3 * 100, "navGit('gorev')", '')}
        ${anaKart('galaksi', 'Yolculuk', oyunDurumu.bolumNo + '/' + ZORLUK.sonBolum, Math.min(100, oyunDurumu.bolumNo / ZORLUK.sonBolum * 100), "navGit('gezegen')", 'id="roketKart"')}
      </div>
    </div>
    <div style="display:flex;flex-direction:column;gap:10px">
      ${starter ? `<button style="align-self:center;border:1px solid var(--sun);background:var(--panel);color:var(--sun);border-radius:999px;height:36px;padding:0 14px;display:flex;align-items:center;gap:8px;font:700 13px Figtree;cursor:pointer" onclick="v11Odeme('starter')">${ik('gift', 16)} Başlangıç paketi ${URUN.starter[1]} <span class="tabular-nums" id="v11Sure" style="color:var(--mute)">48:00:00</span></button>` : ''}
      <div class="anaOyna" style="display:flex;gap:10px">${ilkOyun ? `<button id="v11BolumRozet" class="ilkBasla" onclick="oynaBasla()" style="border:0;cursor:pointer;margin:0;display:block;width:100%;height:64px;padding:0 6px;border-radius:18px;background:linear-gradient(180deg,#ffd778,#f2b84b);color:#3a2204;font:800 21px Unbounded,Figtree,sans-serif;white-space:nowrap;box-shadow:0 0 22px rgba(242,184,75,.6),0 4px 0 #9a6a18;animation:ilkNefes 1.8s ease-in-out infinite">Oyuna Başla</button>` : `<button class="btn-pri" style="flex:2;height:64px;font-size:22px" onclick="oynaBasla()">${ik('play', 24)} <span style="display:flex;flex-direction:column;align-items:flex-start;line-height:1.05">Oyna<small style="font:700 12px Figtree;opacity:.8">Bölüm ${oyunDurumu.bolumNo}</small></span></button>${KA('duello') ? `<button class="btn-sec" style="flex:1;height:64px;font-size:17px;border:2px solid var(--sun);color:var(--sun);display:flex;align-items:center;justify-content:center;gap:6px" onclick="duelAc()">${ik('bolt', 20)} Düello</button>` : `<button class="btn-sec anaKilit" style="flex:1;height:64px;font-size:15px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px" onclick="kilitSoyle('duello')">Düello<span class="anaKl">${ik('lock', 13)} Bölüm ${ZORLUK.kilit.duello}</span></button>`}`}</div>
      <div style="display:flex;justify-content:center;gap:2px">${!ilkOyun ? `<button class="chip" style="height:40px;background:transparent;border-color:transparent;color:var(--mute)" onclick="istatAc()">${ik('chart', 16)} İstatistikler</button>` : ''}${!ilkOyun ? `<button class="chip" style="height:40px;background:transparent;border-color:transparent;color:var(--mute)" onclick="showScreen('rules')">${ik('info', 16)} Kurallar</button>` : ''}</div>
    </div>
    <div id="v11SeriKat" style="display:none;position:absolute;inset:0;z-index:60;background:rgba(13,18,32,.82);align-items:center;justify-content:center;padding:20px" onclick="if(event.target===this)v11SeriKapat()">
      <div class="card" style="margin:0;width:100%;max-width:340px">
        <div class="rowx" style="justify-content:space-between;margin-bottom:10px"><div class="rowx" style="gap:8px"><span style="color:var(--neb)">${ik('flame', 22)}</span><b class="h2" style="margin:0;font-size:16px">${n} günlük seri</b></div><span class="sub">Seri koruma: ${v.freeze}</span></div>
        <div style="display:flex;gap:4px;margin-bottom:12px">${dots}</div>
        ${seriKayip() ? `<div class="sub" style="margin-bottom:8px;color:var(--neb)">Serin sona erdi. Reklam izleyerek kurtarabilirsin.</div><button class="btn-ion" style="width:100%" onclick="seriKurtar()">${ik('film')} Seriyi kurtar</button>` : alindi ? `<div class="sub">Bugünün ödülünü aldın. Yarın gelmeyi unutma.</div>` : `<button class="btn-sec" style="width:100%" onclick="gunlukOdul()">${ik('gift')} Günlük ödülü al</button>`}
        <button class="btn-sec" style="width:100%;margin-top:8px" onclick="v11SeriKapat()">Kapat</button>
      </div>
    </div>`;
  }
  menuSonra('v11-ana-sayfa', function () { v11Menu(); navRozet(); });

  /* ---------- Görevler paneli ---------- */
  function gorevHtml() {
    const v = V(), xp = v.sz.xp, basamak = Math.floor(xp / 100), prem = gecisAktif();
    const satir = (q, i) => { const h = HAV[q.id], tam = q.have >= h[1]; return `<div class="card" style="margin-bottom:8px"><div class="rowx" style="justify-content:space-between"><div style="min-width:0"><b>${h[0]}</b><div class="sub">${q.have}/${h[1]} • ${h[2]} altın + 20 sezon puanı</div></div>${q.claimed ? `<span class="sub" style="color:var(--ion)">${ik('check')} Alındı</span>` : tam ? `<button class="btn-sec" onclick="gorevAl(${i})">Al</button>` : `<span class="sub">Devam</span>`}</div><div class="bar" style="margin-top:8px"><i style="width:${Math.min(100, q.have / h[1] * 100)}%"></i></div></div>`; };
    const tumu = v.q.a.every(q => q.claimed);
    const sezon = SZ_F.map((f, i) => { const acik = xp >= (i + 1) * 100, fa = v.sz.f.includes(i), pa = v.sz.p.includes(i); return `<div style="display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--line);opacity:${acik ? 1 : .55}"><span class="tile" style="width:30px;height:30px;font-size:13px;background:${acik ? 'var(--ion)' : 'var(--panel2)'};color:${acik ? 'var(--ink)' : 'var(--mute)'}">${i + 1}</span><button class="${fa ? 'btn-ion btn-dis' : acik ? 'btn-sec' : 'btn-ion btn-dis'}" style="flex:1;font-size:13px;padding:0 6px" onclick="sezonAl(${i},0)">${fa ? ik('check') : ''} ${f} altın</button><button class="${pa ? 'btn-ion btn-dis' : acik && prem ? 'btn-sec' : 'btn-ion btn-dis'}" style="flex:1;font-size:13px;padding:0 6px" onclick="sezonAl(${i},1)">${pa ? ik('check') : prem ? '' : ik('lock')} ${pAd(SZ_P[i])}</button></div>`; }).join('');
    const koleksiyon = SETS.map((s, i) => { const var_ = s[1].filter(e => v3.kesif.includes(e)).length, tam = var_ === s[1].length, al = v.sets.includes(i); return `<div class="card" style="margin-bottom:8px"><div class="rowx" style="justify-content:space-between"><div><b>${s[0]}</b><div class="sub">${var_}/${s[1].length} element • ${s[2]} altın</div></div>${al ? `<span class="sub" style="color:var(--ion)">${ik('check')} Alındı</span>` : tam ? `<button class="btn-sec" onclick="setAl(${i})">Al</button>` : ''}</div><div style="display:flex;gap:4px;margin-top:8px;flex-wrap:wrap">${s[1].map(e => `<span style="opacity:${v3.kesif.includes(e) ? 1 : .3}">${tileHtml(e, 30)}</span>`).join('')}</div></div>`; }).join('');
    return `<h2 class="h1" style="text-align:center;margin-bottom:12px">Görevler</h2>
    <div class="h2">Bugün</div>${v.q.a.map(satir).join('')}
    <div class="card" style="margin-bottom:8px;border-color:${tumu && !v.q.chest ? 'var(--sun)' : 'var(--line)'}"><div class="rowx" style="justify-content:space-between"><div><b>Günlük sandık</b><div class="sub">3 görevi bitir: ${ZORLUK.ekonomi.sandikAltin} altın + 3 C + 3 K</div></div>${v.q.chest ? `<span class="sub" style="color:var(--ion)">${ik('check')} Alındı</span>` : `<button class="${tumu ? 'btn-sec' : 'btn-ion btn-dis'}" onclick="sandikAl()">${ik('gift')} Aç</button>`}</div></div>
    <div class="h2">Bu hafta</div><div class="card"><div class="rowx" style="justify-content:space-between"><div><b>10 bölüm bitir</b><div class="sub">${v.wk.n}/10 • ${ZORLUK.ekonomi.haftaAltin} altın + seri koruma</div></div>${v.wk.ok ? `<span class="sub" style="color:var(--ion)">${ik('check')} Alındı</span>` : v.wk.n >= 10 ? `<button class="btn-sec" onclick="haftaAl()">Al</button>` : ''}</div><div class="bar" style="margin-top:8px"><i style="width:${v.wk.n * 10}%"></i></div></div>
    <div class="h2">Kozmik sezon: ${AYLAR[new Date().getMonth()]}</div>
    <div class="card"><div class="rowx" style="justify-content:space-between;margin-bottom:8px"><b>${basamak}. basamak</b><span class="sub tabular-nums">${xp}/1000 puan</span></div><div class="bar"><i style="width:${xp / 10}%"></i></div><div class="sub" style="margin:8px 0">Görev, bölüm ve yeni element sezon puanı verir. Ücretsiz ödüller solda${prem ? '' : '; sağdaki ödüller Kozmik Geçiş ile açılır'}.</div>${sezon}${prem ? '' : `<button class="btn-ion" style="width:100%;margin-top:10px" onclick="navGit('magaza')">Kozmik Geçiş'i gör</button>`}</div>
    <div class="h2">Koleksiyon bonusları</div>${koleksiyon}<div style="height:12px"></div>`;
  }
  function gorevYenile() { const p = $id('panelEkran'); if (p && p.classList.contains('katman-acik') && window.__v11Panel === 'gorev') { const y = p.scrollTop; p.innerHTML = gorevHtml(); p.scrollTop = y; } navRozet(); menuYenile(); }
  function yenile() { const k = window.__v11Panel; if (k && k !== 'ana') navGit(k); menuYenile(); }

  /* ---------- Gezinme ---------- */
  navRota('gorev', function (k) { const p = $id('panelEkran'); try { muzikMotoru.kilidiAcVeCal(); } catch (e) { hataKaydi(e); } menuYenile(); p.innerHTML = gorevHtml(); p.classList.remove('katman-kapali'); p.classList.add('katman-acik'); });
  navSonra('v11-magaza-teklifleri', function (k) {
    if (k !== 'magaza') return;
    const p = $id('panelEkran');
      let html = p.innerHTML; const v = V();
      html = html.replace('Kilitli bir elementi açar', setEksik().length ? 'Ödüllü setlerden eksik bir element açar (eşit şans)' : 'Kilitli elementlerden birini eşit şansla açar');
      const ekstra = `<div class="h2">Özel teklifler</div>` +
        (v.sb ? `<div class="card" style="border-color:rgba(125,255,176,.5)"><b>Başlangıç paketi</b><div class="sub">Alındı • teşekkürler</div></div>` : `<div style="flex:none;position:relative;overflow:hidden;margin:6px 0 10px;padding:16px 14px 14px;border-radius:20px;border:1.5px solid #ffd25c;background:radial-gradient(120% 140% at 85% 0%,rgba(255,170,60,.38),transparent 60%),linear-gradient(135deg,#2a1450,#14103a);box-shadow:0 0 22px rgba(255,170,60,.35)"><span style="position:absolute;top:12px;right:12px;background:#f0a02c;color:#3a2605;font:800 10px Figtree,system-ui;padding:4px 10px;border-radius:10px;letter-spacing:.06em">EN İYİ DEĞER</span><div style="font:800 10px Figtree,system-ui;letter-spacing:.16em;color:#ffd58a">BAŞLANGIÇ PAKETİ</div><div style="font:900 22px Unbounded,Figtree,system-ui;margin:2px 0 8px">Hepsi bir arada</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px"><span style="padding:5px 10px;border-radius:12px;background:rgba(255,255,255,.12);font:700 12px Figtree,system-ui">1.500 altın</span> <span style="padding:5px 10px;border-radius:12px;background:rgba(255,255,255,.12);font:700 12px Figtree,system-ui">3 Element Radarı</span> <span style="padding:5px 10px;border-radius:12px;background:rgba(255,255,255,.12);font:700 12px Figtree,system-ui">3 Çift Element</span> <span style="padding:5px 10px;border-radius:12px;background:rgba(255,255,255,.12);font:700 12px Figtree,system-ui">Neon blok teması</span></div><button class="btn-pri" style="width:100%;min-height:46px" onclick="v11Odeme('starter')">₺79,99 • Al</button></div>`) +
        `<div class="card"><div class="rowx" style="justify-content:space-between;gap:8px"><div><b>Reklamsız paket</b><div class="sub">${v.na ? 'Aktif. Ödüller reklamsız gelir.' : 'Ödülleri reklam izlemeden al'}</div></div>${v.na ? `<span class="sub" style="color:var(--ion)">Aktif</span>` : `<button class="btn-sec" onclick="v11Odeme('noads')">${URUN.noads[1]}</button>`}</div></div>` +
        `<div class="card"><div class="rowx" style="justify-content:space-between;gap:8px"><div><b>Seri koruma</b><div class="sub">Bir gün kaçırırsan serini korur • Sende: ${v.freeze}/2</div></div><button class="btn-sec" onclick="seriKoruAl()">${ik('coin')} 60</button></div></div>`;
      const i = html.search(/<div class="font-display"[^>]*>[^<]*(<svg[\s\S]*?<\/svg>)?\s*Altın Paketleri/);
      html = i > 0 ? html.slice(0, i) + ekstra + html.slice(i) : html + ekstra;
      p.innerHTML = html;
  });
  navSonra('nav-ciz', function (k) { navCiz(k); }); // alt menü vurgusu: her gezinmeden sonra
  ekranKanca('v11-ana-panel', _sh => function (h) { _sh(h); try { if (h === 'splash') { navCiz('ana'); window.__v11Panel = 'ana'; } } catch (e) { hataKaydi(e); } });
  menuYenile();
})();
