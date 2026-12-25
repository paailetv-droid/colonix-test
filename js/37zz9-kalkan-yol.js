/* ColoniX — Kaybedince kalkana yönlendirme (kullanıcı kararı). Meteorlu bölümde yanan ve elinde kalkanı kalmayan oyuncunun kartında en üstte tek yol çıkar:
     C ve K dolapta varsa "Kalkan üret" → element dolabı → aynı satırda "Bölüm N oyna" • eksikse "Reklam izle, kalkan al" → ödül sahnesi → "Kalkanla oyna".
   Reklamla kalkan yalnız burada verilir. Düelloda çıkmaz. Test: tests/kalkan_yol.js */
(function () {
  'use strict';
  const G = id => document.getElementById(id), t = (tr, en) => window.dilAl && dilAl() === 'en' ? en : tr, d = () => oyunDurumu, TR = ZORLUK.malzeme.kalkan.el, REC = TR.slice().sort().join('+');
  let geldi = 0, son = 0; // geldi: bu kartta reklamla kalkan alındı
  const meteorlu = () => !window.__duel && kademeAcik('meteor', d().bolumNo) && !!window.kalkanBilir && kalkanBilir();
  const dolap = () => { try { return __evIc.E().dolap || {}; } catch (e) { return {}; } };
  const evVar = () => { try { const K = __kolIc; return !!(v3.hk && v3.hk.giris) && K.GZ(K.S().cur).plots.some(q => q && q.t === 'ev' && q.born); } catch (e) { return false; } };
  const uretilir = () => evVar() && TR.every(s => (dolap()[s] || 0) >= 1);
  function ciz() {
    const k = G('karaDelikDugmeleri'); if (!k) return; let e = G('kyKutu'); const bas = k.querySelector('button[onclick="oyunuHemenBaslat()"]'), goster = d().aktifEkran === 'blackhole' && meteorlu() && (geldi || MLZ.stok('kalkan') <= 0);
    if (bas) bas.style.display = goster && geldi ? 'none' : ''; if (!goster) { if (e) e.remove(); return; }
    if (!e) { e = document.createElement('div'); e.id = 'kyKutu'; e.dataset.noemoji = '1'; k.parentElement.insertBefore(e, G('kzYenik') || k); }
    const u = !geldi && uretilir(), v = dolap();
    e.innerHTML = `<div class="kyUst"><span class="kyIk">${ik('shield', 26)}</span><div><b>${geldi ? t('Kalkanın hazır', 'Your shield is ready') : t('Kalkanın kalmadı', 'No shield left')}</b><small>${geldi ? t('Meteoru durdurur.', 'It stops the meteor.') : u ? t('Kolonide üret, meteoru durdur.', 'Make one in the colony, stop the meteor.') : t('Elementin eksik.', 'You are short on elements.')}</small></div>${geldi ? '' : `<span class="kyEl">${TR.map(s => `<i style="${blokStil(s)}" data-yok="${v[s] > 0 ? 0 : 1}"></i>`).join('')}</span>`}</div><button type="button" class="btn-pri" id="kyDg">${geldi ? t('Kalkanla oyna', 'Play with the shield') : u ? t('Kalkan üret', 'Make a shield') : t('Reklam izle, kalkan al', 'Watch an ad, get a shield')}</button>`;
    G('kyDg').onclick = geldi ? () => bir(oyunuHemenBaslat) : u ? () => bir(uretGit) : () => bir(reklam);
  }
  const bir = f => { if (Date.now() - son < 600 || d().aktifEkran !== 'blackhole' || DURUM.var('reklam')) return; son = Date.now(); try { muzikMotoru.kilidiAcVeCal(); muzikMotoru.efektCal('kaydir'); } catch (e) { hataKaydi(e, 'ky-ses'); } f(); };
  function uretGit() { window.__kalkanDon = 1; showScreen('splash'); bilDolabaGit(REC); }
  function reklam() {
    reklamGoster(t('KALKAN AL', 'GET A SHIELD'), () => {
      v3.ek.kalkan = MLZ.stok('kalkan') + 1; v3Yaz(); geldi = 1; ciz();
      odulSahne({ bas: t('Reklam ödülü', 'Ad reward'), liste: [{ tur: 'kalkan', n: 1 }] });
    }, 5);
  }
  kayipSonra('kalkan-yolu', () => { geldi = 0; ciz(); });
  baslatKanca('kalkan-yolu', _b => function () { window.__kalkanDon = 0; return _b.apply(this, arguments); });
  const st = document.createElement('style'); st.textContent = `#kyKutu{margin:0 0 12px;padding:12px;border-radius:16px;background:linear-gradient(180deg,rgba(45,212,191,.22),rgba(14,60,90,.35));border:2px solid #5eead4;text-align:left}
#kyKutu .kyUst{display:flex;align-items:center;gap:10px;margin-bottom:10px}#kyKutu .kyUst>div{flex:1;min-width:0}#kyKutu .kyIk{flex:none;color:#5eead4;line-height:0}
#kyKutu b{display:block;font:800 15px/1.2 'Unbounded',sans-serif;color:#fff}#kyKutu small{display:block;margin-top:3px;font:600 13px/1.25 'Figtree',sans-serif;color:#d7fff7}
#kyKutu .kyEl{flex:none;display:flex;gap:5px}#kyKutu .kyEl i{width:30px;height:30px;border-radius:7px}#kyKutu .kyEl i[data-yok="1"]{opacity:.35;filter:grayscale(.6)}
#kyKutu #kyDg{width:100%;min-height:50px;padding:0 8px!important;font-size:17px!important;line-height:1.2!important;white-space:nowrap}
@media (max-height:700px){#kyKutu{padding:9px;margin-bottom:8px}#kyKutu .kyUst{margin-bottom:7px}#kyKutu #kyDg{min-height:44px;font-size:16px!important}#kyKutu~#kzYenik{gap:4px!important;margin-bottom:8px!important}#kyKutu~#karaDelikDugmeleri{gap:6px}}`; document.head.appendChild(st);
})();
