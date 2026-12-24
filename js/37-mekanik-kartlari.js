/* ColoniX — Kademeli mekanik tanıtımı (kısa ipuçları) + arayüz kademesi + yumuşak zorluk.
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil).
   TAKVİM (js/00-zorluk.js ZORLUK.kademe): meteor+kalkan 3 • yabancı element+sera+koloni 5 • kara delik 11 • rüzgâr 15 • sis 20 • taş 25.
   İPUÇLARI: oyunu DURDURMAZ; en çok 8 kelime; bir kez gösterilir (v3.mek), ilgili düğme nabız atar. Düello ve öğreticide yok.
   ARAYÜZ: düğmeler/sera çubuğu kendi bölümünde belirir (öncesinde gizli).
   YUMUŞAK ZORLUK: 2+ üst üste kayıpta düşme yavaşlar (+%4/kayıp, ≤%16) ve meteor aralığı uzar (+%7,5/kayıp, ≤%30); kazanınca yavaş yavaş geri döner.
   Test kancaları: __ipucu = { goster, bekleyen, sifirla }, mekanikKartlariniSifirla(). */
(function () {
  'use strict';
  const IP = {
    yabanci: { m: 'Yabancı element! Çift dokun ya da Fırlat’a bas.', btn: 'btnFirlat' },
    sera: { m: 'Yabancı yığılırsa sera bozulur. Fırlat!', btn: 'btnFirlat' },
    meteor: { m: 'Meteor geliyor! Kalkana dokun.', btn: 'btnKalkan' },
    karaDelik: { m: 'Kara delik: 6×6 alanı yutar.', btn: 'btnKaraDelik' },
    ruzgar: { m: 'Rüzgâr: parça yana itilir.' },
    sis: { m: 'Sis: sıradaki parça gizli.' },
    tas: { m: 'Taş: satırı tamamla, kırılır.' }
  };
  const aktifMi = () => !window.__duel && !(window.__ogr && window.__ogr.on);
  const gorulmedi = id => !(v3.mek && v3.mek[id]);
  let kuyruk = [], suanki = null, zaman = 0;

  const st = document.createElement('style');
  st.textContent = '@keyframes ipNabiz{0%,100%{box-shadow:0 0 0 0 #fbbf2400}50%{box-shadow:0 0 14px 4px #fbbf24aa}}.yab-nabiz{animation:ipNabiz .9s infinite;outline:2px solid #fbbf24;outline-offset:2px}#ipucuSerit{position:absolute;left:10px;right:10px;top:8px;z-index:60;pointer-events:none;padding:5px 12px;border-radius:14px;background:rgba(13,18,32,.94);border:2px solid #fbbf24;color:#fff;font:800 14px/1.25 Figtree,system-ui,sans-serif;text-align:center;transition:opacity .25s,transform .25s;box-shadow:0 8px 24px rgba(0,0,0,.45)}@media (prefers-reduced-motion:reduce){.yab-nabiz{animation:none}}';
  document.head.appendChild(st);

  function nabiz(id) { const b = id && document.getElementById(id); if (!b) return; b.classList.add('yab-nabiz'); setTimeout(() => b.classList.remove('yab-nabiz'), 6000); b.addEventListener('click', () => b.classList.remove('yab-nabiz'), { once: true }); }
  function sirada() {
    if (suanki || !kuyruk.length) return; const id = kuyruk.shift(), k = IP[id]; suanki = id;
    let e = document.getElementById('ipucuSerit'); if (e) e.remove();
    e = document.createElement('div'); e.id = 'ipucuSerit'; e.setAttribute('data-noemoji', '1'); e.setAttribute('role', 'status'); e.textContent = (window.dilCevir ? window.dilCevir(k.m) : k.m);
    kasaEl.appendChild(e); if (window.madenMesajYeri) madenMesajYeri(e); e.style.opacity = 0; e.style.transform = 'translateY(-6px)'; requestAnimationFrame(() => { e.style.opacity = 1; e.style.transform = 'none'; });
    nabiz(k.btn);
    clearTimeout(zaman); zaman = setTimeout(() => { e.style.opacity = 0; setTimeout(() => { e.remove(); suanki = null; sirada(); }, 280); }, 3400);
  }
  function goster(id) {
    if (!IP[id] || !aktifMi() || !gorulmedi(id) || kuyruk.includes(id) || suanki === id) return false;
    v3.mek = v3.mek || {}; v3.mek[id] = 1; try { v3Yaz(); } catch (e) { hataKaydi(e, 'ipucu-yaz'); }
    if (window.analitik) analitik('mekanik_ipucu', { id, bolum: oyunDurumu.bolumNo });
    if (window.buyukUyari && ['yabanci', 'sera', 'ruzgar', 'sis', 'tas', 'karaDelik'].includes(id)) { nabiz(IP[id].btn); return window.buyukUyari(id); }
    kuyruk.push(id); sirada(); return true;
  }
  window.ipucuGoster = id => { if (id === 'meteor') { if (!(gucHak('kalkan') > 0 && !oyunDurumu.kalkanAktif) || !aktifMi() || !kademeAcik('meteor', oyunDurumu.bolumNo)) return; if (window.buyukUyari) { v3.mek = v3.mek || {}; v3.mek.meteor = 1; return window.buyukUyari('meteor'); } } return goster(id); };
  DURUM.cikis('ipucu', () => window.__ipucu.sifirla()); // maden ipucu başka ekranda kalmaz
  window.mekanikKartlariniSifirla = () => { v3.mek = {}; try { v3Yaz(); } catch (e) { hataKaydi(e); } };
  window.__ipucu = { goster, bekleyen: () => kuyruk.slice(), suanki: () => suanki, sifirla: () => { kuyruk = []; suanki = null; clearTimeout(zaman); const e = document.getElementById('ipucuSerit'); if (e) e.remove(); } };

  /* ---- hedef dışı (yabancı) parça ---- */
  const hedefDegil = p => { try { return !!p && !Object.keys(aktifGezegenVeHedefleriAl().hedefler).includes(p.element); } catch (e) { hataKaydi(e, 'yabanci-kontrol'); return false; } };
  let firlatiliyor = false, parcaSay = 0;
  { const _f = parcayiUzayaFirlat; parcayiUzayaFirlat = function () { firlatiliyor = true; try { return _f.apply(this, arguments); } finally { firlatiliyor = false; } };
    const _s = sonrakiParcayaGec;
    sonrakiParcayaGec = function () {
      const onceki = oyunDurumu.aktifParca, kaldi = !firlatiliyor && hedefDegil(onceki) && !gorulmedi('yabanci');
      const r = _s.apply(this, arguments);
      try { if (kaldi && oyunDurumu.aktifEkran === 'game') goster('sera'); } catch (e) { hataKaydi(e, 'yabanci-uyari'); }
      return r;
    }; }
  // 5. bölümde ilk yabancı parça GARANTİ: 3. üretilen parça (≈ ilk 10-15 sn) hedef dışı olur
  { const _po = parcaOlustur;
    parcaOlustur = function () {
      const p = _po.apply(this, arguments);
      try {
        if (aktifMi() && gorulmedi('yabanci') && kademeAcik('yabanci') && ++parcaSay === 3 && !hedefDegil(p)) {
          const h = Object.keys(aktifGezegenVeHedefleriAl().hedefler), yab = (aktifGezegenVeHedefleriAl().gezegen.havuz || []).filter(x => !h.includes(x));
          if (yab.length) p.element = yab[Math.floor(Math.random() * yab.length)];
        }
      } catch (e) { hataKaydi(e, 'yabanci-garanti'); }
      return p;
    }; }
  const yabanciKontrol = () => { const d = oyunDurumu; if (d.aktifEkran === 'game' && aktifMi() && kademeAcik('yabanci') && hedefDegil(d.aktifParca)) goster('yabanci'); };
  setInterval(() => { try { yabanciKontrol(); } catch (e) { hataKaydi(e, 'ipucu-yabanci'); } }, 300);
  window.__yabanciKartKontrol = yabanciKontrol;

  /* ---- arayüz kademesi: düğmeler / sera çubuğu kendi bölümünde belirir ---- */
  const gizle = (e, g) => { if (!e) return; if (e.__gd === undefined) e.__gd = e.style.display === 'none' ? '' : e.style.display; e.style.display = g ? 'none' : e.__gd; }; // özgün satır içi display korunur (flex düzeni bozulmasın)
  let _gizSon = null;
  function arayuz() {
    const b = oyunDurumu.bolumNo || 1, A = ad => kademeAcik(ad, b), $ = id => document.getElementById(id);
    const dl = !!window.__duel; /* düelloda kalkan ve kara delik her bölümde açık */ gizle($('btnKalkan'), !dl && !A('kalkan')); gizle($('btnKaraDelik'), !dl && !A('karaDelik')); gizle($('btnFirlat'), !A('yabanci')); [['btnSoguk', 'soguk'], ['btnErit', 'erit'], ['btnZaman', 'zaman']].forEach(([i, k]) => gizle($(i), !A(k) || !!window.__duel));
    const bk = $('btnKalkan'); if (bk && bk.parentElement) gizle(bk.parentElement, !dl && !A('kalkan') && !A('karaDelik') && !A('yabanci'));
    const sm = $('hudSeraMetin'); if (sm && sm.parentElement && sm.parentElement.parentElement) gizle(sm.parentElement.parentElement, !A('sera'));
    const imza = [A('kalkan'), A('karaDelik'), A('yabanci'), A('sera')].join(); if (_gizSon !== null && imza !== _gizSon) [0, 150, 500].forEach(ms => setTimeout(() => window.dispatchEvent(new Event('resize')), ms)); _gizSon = imza;
  }
  window.__kademeArayuz = arayuz;
  { const _h = hudYenile; hudYenile = function () { const r = _h.apply(this, arguments); try { arayuz(); } catch (e) { hataKaydi(e, 'kademe-arayuz'); } return r; }; }

  /* ---- yumuşak zorluk: kayıp serisi ---- */
  const ZK = () => { const k = (v3.zk = v3.zk || {}); k.kay = k.kay || 0; return k; };
  window.__kolayK = () => { const n = ZK().kay; return n >= 2 ? 1 + 0.075 * Math.min(4, n) : 1; };
  { const _d = window.__dusmeMs; window.__dusmeMs = function () { const n = ZK().kay; return _d.apply(this, arguments) * (n >= 2 && !window.__duel ? 1 + 0.04 * Math.min(4, n) : 1); }; }
  kayipOnce('kademe-kayip', function () { if (aktifMi()) { ZK().kay++; try { v3Yaz(); } catch (e) { hataKaydi(e); } } }, 5);
  yasamKanca('kademe-kazan', _y => function () { const once = oyunDurumu.aktifEkran === 'life'; const r = _y.apply(this, arguments); if (!once && aktifMi()) { const z = ZK(); z.kay = Math.max(0, z.kay - 1); try { v3Yaz(); } catch (e) { hataKaydi(e); } } return r; });

  /* ---- bölüm başında ---- */
  const ozelMek = b => { const oz = window.__ozelBolum(b) || {}, o = []; if (oz.ruzgar) o.push('ruzgar'); if (oz.sis) o.push('sis'); if (window.__tasBolum(b)) o.push('tas'); return o; };
  baslatKanca('kademe-baslangic', ic => function () {
    const r = ic.apply(this, arguments), d = oyunDurumu; parcaSay = 0; window.__ipucu.sifirla(); const b = d.bolumNo || 1;
    try { arayuz(); } catch (e) { hataKaydi(e, 'kademe-arayuz'); }
    if (d.aktifEkran === 'game' && aktifMi()) {
      ozelMek(b).forEach((m, i) => setTimeout(() => { if (oyunDurumu.aktifEkran === 'game' && oyunDurumu.bolumNo === b) goster(m); }, 1200 + i * 3600));
      if (kademeAcik('karaDelik') && gorulmedi('karaDelik')) setTimeout(() => { if (oyunDurumu.aktifEkran === 'game' && oyunDurumu.bolumNo === b && gucHak('karadelik') > 0) goster('karaDelik'); }, 12000);
    }
    return r;
  });
})();
