/* ColoniX — Evrensel GERİ düğmesi (sol üst). Tetris oyun ekranı ve bölüm sonu/sinema ekranları HARİÇ her ekran/katmanda görünür.
   En üstteki açık katmanı kapatır; hiç katman yoksa (ana sayfa) görünmez. Test: tests/geri.js */
(function () {
  'use strict';
  const G = id => document.getElementById(id), kasa = G('kozmosKasa'); if (!kasa) return;
  const acik = id => { const e = G(id); return !!e && e.classList.contains('katman-acik'); };
  const gorunur = id => { const e = G(id); return !!e && e.style.display !== 'none' && getComputedStyle(e).display !== 'none'; };
  /* en üstten alta: [ad, açık mı?, kapat] */
  const KATMAN = [
    ['tel', () => !!G('telEkran'), null],                                   // teleskopun kendi "← Geri" düğmesi var
    ['kol', () => gorunur('kolEkran'), null],                                // koloninin kendi "Ana menü" düğmesi var
    ['duel', () => !!(G('duelKutu') || G('duelSon')), () => { ['duelKutu', 'duelSon'].forEach(i => G(i) && G(i).remove()); }],
    ['harita', () => gorunur('haritaSheet'), () => { G('haritaSheet').style.display = 'none'; }],
    ['ayar', () => acik('ekranAyarlar'), () => ayarlariKapat()],
    ['profil', () => acik('profilEkran'), () => profilKapat()],
    ['istat', () => acik('istatEkran'), () => istatKapat()],
    ['panel', () => acik('panelEkran'), () => navGit('ana')],
    ['kural', () => ['rules', 'rules2'].includes(oyunDurumu.aktifEkran), () => ekranGecis('splash')],
    ['orbit', () => ['orbit', 'tournament'].includes(oyunDurumu.aktifEkran), () => ekranGecis('splash')]
  ];
  const b = document.createElement('button'); b.id = 'geriBtn'; b.type = 'button'; b.setAttribute('aria-label', 'Geri'); b.setAttribute('data-noemoji', '1');
  b.style.cssText = 'position:fixed;left:10px;top:10px;z-index:9100;display:none;align-items:center;gap:4px;height:38px;padding:0 14px 0 10px;border-radius:19px;border:1.5px solid rgba(253,230,138,.7);background:rgba(10,10,40,.88);color:#fde68a;font:800 14px Figtree,system-ui,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent';
  b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg><span>Geri</span>';
  document.body.appendChild(b);
  const st = document.createElement('style'); st.textContent = '#panelEkran,#profilEkran,#istatEkran{padding-top:56px!important}#ekranKural2,#ekranRules,#ekranOrbit,#ekranTournament{padding-top:54px!important}';
  document.head.appendChild(st);
  let aktif = null;
  const bul = () => { try { if (G('avSec') || G('adEkran')) return null; // zorunlu ilk kurulum adımları: geri yok
    for (const k of KATMAN) if (k[1]()) return k; } catch (e) { hataKaydi(e, 'geri-bul'); } return null; };
  function guncelle() { const k = bul(); aktif = k && k[2] ? k : null; b.style.display = aktif ? 'flex' : 'none'; if (aktif) { const r = kasa.getBoundingClientRect(); b.style.left = Math.max(10, r.left + 10) + 'px'; b.style.top = Math.max(10, r.top + 10) + 'px'; } }
  b.addEventListener('click', e => {
    e.stopPropagation(); if (!aktif) return;
    try { muzikMotoru.efektCal && muzikMotoru.efektCal('tik'); } catch (x) { hataKaydi(x, 'geri-ses'); }
    try { aktif[2](); } catch (x) { hataKaydi(x, 'geri-kapat'); } setTimeout(guncelle, 30);
  });
  setInterval(guncelle, 150); guncelle();
  window.__geri = () => ({ gor: b.style.display !== 'none', katman: aktif && aktif[0] });
})();
