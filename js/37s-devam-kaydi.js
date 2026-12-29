/* ColoniX — Yarım kalan oyunu kaydet / kaldığın yerden devam et (standart mobil oyun davranışı).
   Uygulama kapanır, telefon belleği temizler ya da sayfa yenilenirse tahta, hedef ilerlemesi, süre, haklar ve parçalar geri gelir.
   Kayıt: localStorage 'kozmos_devam' (3 sn'de bir + arka plana giderken). Ana menüye çıkınca, kazanınca ya da yanınca SİLİNİR.
   ÇIKIŞ SORUSU (kullanıcı kararı): molada ve kayıp kartında "Ana menü" → "Çıkmak istiyor musun? Bölüm baştan başlayacak." Çıkıp malzeme alarak aynı tahtaya dönülmez. Test: tests/cikis.js */
(function () {
  const ANAHTAR = 'kozmos_devam', G = id => document.getElementById(id), T = s => (window.dilCevir ? window.dilCevir(s) : s);
  const EK = ['kalkanAktif', 'sogukSn', 'zamanSn', 'devam', 'devamAlt', 'sureRek', 'mtGeri', 'mtSay', 'maxKombo', 'hasarSayisi', 'mlzKul', 'mlzRek', 'mlzRekN']; // harcanan malzeme ve haklar da geri gelir
  const oku = () => { try { const h = localStorage.getItem(ANAHTAR); return h ? JSON.parse(h) : null; } catch (e) { return null; } };
  const sil = () => { try { localStorage.removeItem(ANAHTAR); } catch (e) { } };
  window.devamKaydiYaz = function () {
    try {
      const d = oyunDurumu; if (DURUM.duello() || (window.__ogr && window.__ogr.on) || d.aktifEkran !== 'game' || !d.izgara || !d.aktifParca) return;
      localStorage.setItem(ANAHTAR, JSON.stringify({ t: Date.now(), bolumNo: d.bolumNo, izgara: d.izgara, ilerleme: d.ilerleme, sera: d.sera, farkli: d.farkliPatlamaSayisi, kalanSure: d.kalanSure, aktifParca: d.aktifParca, sonrakiParca: d.sonrakiParca, torba: d.torba, kazAltin: d.kazAltin || 0, oyunPuan: d.oyunPuan || 0, gecenSn: d.gecenSn || 0, ek: EK.map(k => d[k] || 0) }));
    } catch (e) { if (window.hataKaydi) hataKaydi(e); }
  };
  window.devamKaydiVar = () => { const k = oku(); return !!k && Date.now() - k.t < 7 * 864e5; };
  setInterval(devamKaydiYaz, 3000);
  DURUM.cikis('devam-kaydi', () => { if (!DURUM.duello()) sil(); });
  const hemen = () => { if (document.hidden || oyunDurumu.aktifEkran === 'game') devamKaydiYaz(); };
  document.addEventListener('visibilitychange', hemen); window.addEventListener('pagehide', () => devamKaydiYaz());

  function uygula(k) {
    const d = oyunDurumu;
    d.izgara = k.izgara; d.ilerleme = k.ilerleme; d.sera = k.sera || 0; d.farkliPatlamaSayisi = k.farkli || 0; d.kalanSure = k.kalanSure; d.kalkanHak = 0; d.karaDelikHak = 0;
    d.aktifParca = k.aktifParca; d.sonrakiParca = k.sonrakiParca; d.torba = k.torba || []; d.kazAltin = k.kazAltin || 0; d.oyunPuan = k.oyunPuan || 0; d.gecenSn = k.gecenSn == null ? 999 : k.gecenSn; if (k.ek) EK.forEach((n, i) => { d[n] = n === 'kalkanAktif' ? !!k.ek[i] : k.ek[i]; });
    try { hudYenile(); } catch (e) { }
    oyunuDurdur(); // hazır olunca "DEVAM" ile sürer
  }
  function sor(k, _b, ctx) {
    const kutu = G('kozmosKasa'); const el = document.createElement('div'); el.id = 'devamSor';
    el.style.cssText = 'position:absolute;inset:0;z-index:300;display:flex;align-items:center;justify-content:center;padding:22px;background:rgba(5,3,16,.86);backdrop-filter:blur(4px)';
    const dk = Math.max(0, Math.round((Date.now() - k.t) / 60000)), onceki = dk < 1 ? T('az önce') : `${dk} ${T('dk önce')}`;
    el.innerHTML = `<div style="width:100%;max-width:320px;border-radius:24px;padding:22px 18px;text-align:center;background:linear-gradient(180deg,#2a2478,#15123f);border:2px solid #6C63FF">
      <div style="font:700 11px 'Figtree';letter-spacing:.2em;color:#B9B4F5;text-transform:uppercase">${T('Yarım kalan oyun')}</div>
      <div style="font:800 22px 'Unbounded';color:#fff;margin:8px 0 4px">${T('BÖLÜM')} ${k.bolumNo}</div>
      <div style="font:600 13px 'Figtree';color:#c9c6ff;margin-bottom:14px">${onceki}</div>
      <button id="dvDevam" type="button" style="width:100%;height:50px;border-radius:14px;border:0;font:800 14px 'Figtree';letter-spacing:.1em;background:linear-gradient(180deg,#5BE37F,#25B351);color:#052a12">${T('Devam et')}</button>
      <button id="dvYeni" type="button" style="width:100%;height:46px;margin-top:10px;border-radius:14px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font:700 13px 'Figtree';letter-spacing:.1em">${T('Baştan başla')}</button></div>`;
    kutu.appendChild(el);
    G('dvDevam').onclick = () => { el.remove(); _b.apply(ctx); uygula(k); };
    G('dvYeni').onclick = () => { el.remove(); sil(); _b.apply(ctx); };
  }
  { const c = document.createElement('style'); c.textContent = 'body:has(#cikisSor) :is(#toastKutusu,#pinBild,#kzBar,#ipucuSerit),body:has(#ekranKaraDelik.katman-acik) :is(#pinBild,#kzBar,#ipucuSerit){visibility:hidden!important}body:has(#ekranKaraDelik.katman-acik) #toastKutusu{top:58px!important;bottom:auto!important}'; document.head.appendChild(c); } // bildirim düğmelerin üstüne binmesin
  window.cikisSor = function () {
    if (!['game', 'blackhole'].includes(oyunDurumu.aktifEkran)) return ekranGecis('splash'); if (G('cikisSor')) return;
    const en = window.dilAl && dilAl() === 'en', t = (a, b) => en ? b : a, el = document.createElement('div'); el.id = 'cikisSor'; el.dataset.noemoji = '1'; el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-modal', 'true');
    el.style.cssText = 'position:absolute;inset:0;z-index:300;display:flex;align-items:center;justify-content:center;padding:22px;background:rgba(5,3,16,.88)';
    el.innerHTML = `<div style="width:100%;max-width:320px;border-radius:24px;padding:24px 18px 18px;text-align:center;background:linear-gradient(180deg,#2a2478,#15123f);border:2px solid #6C63FF">
      <div style="font:800 20px/1.25 'Unbounded';color:#fff">${t('Çıkmak istiyor musun?', 'Do you want to leave?')}</div>
      <div style="font:600 16px/1.4 'Figtree';color:#ffd45e;margin:10px 0 18px">${DURUM.duello() ? t('Düello biter.', 'The duel will end.') : t('Bölüm baştan başlayacak.', 'The level will start over.')}</div>
      <button id="ckKal" type="button" class="lingo-btn lingo-yesil" style="width:100%;min-height:52px;border-radius:16px;font-weight:900;font-size:17px">${t('Vazgeç', 'Stay')}</button>
      <button id="ckCik" type="button" class="lingo-btn lingo-cam" style="width:100%;min-height:48px;margin-top:10px;border-radius:16px;font-weight:800;font-size:16px">${t('Çık', 'Leave')}</button></div>`;
    G('kozmosKasa').appendChild(el); const ses = () => { try { muzikMotoru.efektCal('kaydir'); } catch (x) { hataKaydi(x, 'cikis-ses'); } }; ses();
    G('ckKal').onclick = () => { ses(); el.remove(); }; G('ckCik').onclick = () => { ses(); el.remove(); if (!DURUM.duello()) sil(); ekranGecis('splash'); };
  };
  baslatKanca('devam-kaydi', _b => function () {
    const k = oku();
    if (k && oyunDurumu.aktifEkran !== 'game' && !window.__duel && Date.now() - k.t < 7 * 864e5 && k.bolumNo === oyunDurumu.bolumNo && k.izgara && k.aktifParca) { if (!G('devamSor')) sor(k, _b, this); return; }
    return _b.apply(this, arguments);
  });
})();
