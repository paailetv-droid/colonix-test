/* ColoniX — Yarım kalan oyunu kaydet / kaldığın yerden devam et (standart mobil oyun davranışı).
   Uygulama kapanır, telefon belleği temizler ya da sayfa yenilenirse tahta, hedef ilerlemesi, süre, haklar ve parçalar geri gelir.
   Kayıt: localStorage 'kozmos_devam' (3 sn'de bir + arka plana giderken). Ana menüye çıkınca KALIR (Oyna → "kaldığın yerden"); kazanınca ya da kara deliğe düşünce silinir. */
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
  DURUM.cikis('devam-kaydi', yeni => { if (yeni === 'splash') devamKaydiYaz(); else if (!DURUM.duello()) sil(); });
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
  baslatKanca('devam-kaydi', _b => function () {
    const k = oku();
    if (k && oyunDurumu.aktifEkran !== 'game' && !window.__duel && Date.now() - k.t < 7 * 864e5 && k.bolumNo === oyunDurumu.bolumNo && k.izgara && k.aktifParca) { if (!G('devamSor')) sor(k, _b, this); return; }
    return _b.apply(this, arguments);
  });
})();
