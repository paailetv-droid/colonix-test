/* ColoniX — Faz 3: dokunma hedefleri, kompakt yerleşim, yenilgi kartı
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* =====================================================================
   Faz 3: dokunma hedefleri, küçük ekran (kompakt) yerleşim, yazı boyutu, yenilgi kartı gecikmesi
   ===================================================================== */
(function () {
  const st = document.createElement('style');
  st.textContent = `
/* 1) Görsel boyut aynı kalır; görünmez genişletilmiş dokunma alanı >= 44px */
.ibtn,#ekranGame .chip[onclick],#v11Ust .chip,#ekranGame .pw,#btnTut,#ekranSplash .pill,#ekranSplash button[onclick]:not(.btn-pri){position:relative}
/* inset kenarlığın (2px) içinden ölçülür: -8px = kenarlığın 6px dışı → 32px düğme 44px dokunma alanı */
.ibtn::before,#ekranGame .chip[onclick]::before,#v11Ust .chip::before,#ekranSplash button[onclick]:not(.btn-pri)::before{content:'';position:absolute;inset:-8px}
#ekranGame .pw::before{content:'';position:absolute;inset:-9px -4px}
#btnTut::before{content:'';position:absolute;inset:-14px -6px}
/* 2) Yazı: oyun ekranında 12px altı yazı yok */
#ekranGame .sub{font-size:12px!important}
/* Bölüm levhası: altın ev düğmesi + büyük bölüm numarası + 60 bölümlük yol çizgisi. #hudGezegenAd ekran okuyucu ve testler için durur, görünmez. */
#ekranGame #hudBolum{flex:1;min-width:0;height:46px;padding:0 14px 0 5px;gap:11px;justify-content:flex-start;position:relative;border:2px solid #f2b84b!important;border-radius:16px!important;background:linear-gradient(180deg,#3a2f9c 0%,#231d74 48%,#15114d 100%)!important;box-shadow:inset 0 2px 0 rgba(255,255,255,.22),inset 0 -3px 0 rgba(0,0,0,.28),0 3px 14px rgba(242,184,75,.3)}
#ekranGame #hudBolum:active{filter:brightness(1.15)}
#hudBolum .hbEv{flex:none;width:34px;height:34px;display:flex;align-items:center;justify-content:center;border-radius:11px;color:#2a1a00;background:linear-gradient(180deg,#ffe08a,#f2a93b);box-shadow:inset 0 2px 0 rgba(255,255,255,.55),inset 0 -2px 0 rgba(120,60,0,.35)}
#hudBolum .hbIc{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
#hudBolum .hbSt{display:flex;align-items:baseline;gap:7px;line-height:1}
#hbAd{font:800 14px Figtree,system-ui,sans-serif;color:#e8e6ff}
#ekranGame #hbNo{font-size:23px;line-height:1;color:#ffd25c;text-shadow:0 2px 0 rgba(0,0,0,.45)}
#hbTop{margin-left:auto;font:800 13px Figtree,system-ui,sans-serif;color:#b9b4f5}
#hudBolum .hbYol{display:block;height:6px;border-radius:3px;background:rgba(4,4,28,.75);overflow:hidden}
#hbDol{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,#f2a93b,#ffe08a);transition:width .5s}
#hudBolum.duel .hbYol,#hudBolum.duel #hbNo,#hudBolum.duel #hbTop{display:none}#hudBolum.duel #hbAd{font-size:18px}
#hudGezegenAd{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
/* 3) Kısa ekranlar (iPhone SE/8, eski Android): süre/altın üst satıra, tahta büyür */
@media (max-height:700px){
  #ekranGame header{display:flex!important;flex-direction:row!important;flex-wrap:wrap;align-items:center;gap:4px 5px!important}
  #ekranGame header>div:first-child,#hudStats{display:contents!important}
  #ekranGame header>div:first-child>button:first-child{order:1;flex:0 0 auto!important;min-width:0}
  #hudStats>*{order:2;height:32px!important}
  #btnHudDurdur{order:3;margin-left:auto}
  #btnHudMuzik{order:4}
  #btnHudAyarlar{order:5}
  #ekranGame header .card{order:9;flex:0 0 100%}
  #ekranGame .chip{height:32px;padding:0 6px}
  #ekranGame .ibtn{width:30px;height:32px}
  #ekranGame #hudBolum{height:32px;padding:0 9px 0 2px;gap:6px;border-radius:12px!important}
  #hudBolum .hbEv{width:26px;height:24px;border-radius:9px}#hudBolum .hbIc{flex:none}#hudBolum .hbYol,#hbAd{display:none}#hudBolum .hbSt{gap:1px}
  #hudBolum.duel #hbAd{display:inline;font-size:13px}#ekranGame #hbNo{font-size:18px}#hbTop{margin-left:0;font-size:12px}
  #ekranGame footer{gap:4px!important}
  #ekranGame .ctl{height:42px}
  #ekranGame .pw{height:34px}
}
@media (max-height:700px) and (max-width:480px){#hudStats>*:nth-child(2){display:none!important}}
@media (max-height:700px) and (max-width:400px){#hbTop{display:none}}
@media (max-height:700px) and (max-width:392px){#ekranGame header{gap:4px 3px!important}#ekranGame .chip{gap:4px;padding:0 5px}#sureReklam{display:none!important}}`;
  document.head.appendChild(st);
  // Kompakt modda gezegen adı yerine yalnız bölüm no gösterilir (data-b)
  const _hy = hudYenile;
  hudYenile = function () { const r = _hy.apply(this, arguments); try { const e = document.getElementById('hudGezegenAd'); if (e) e.setAttribute('data-b', 'B' + oyunDurumu.bolumNo);
    const G = id => document.getElementById(id), d = !!window.__duel, n = oyunDurumu.bolumNo, son = ZORLUK.sonBolum || 0, yaz = (id, m) => { const q = G(id); if (q && q.dataset.v !== m) { q.dataset.v = m; q.textContent = m; } };
    G('hudBolum').classList.toggle('duel', d); yaz('hbAd', d ? 'Düello' : 'Bölüm'); yaz('hbNo', String(n)); yaz('hbTop', son ? '/' + son : ''); G('hbDol').style.width = son ? Math.max(3, Math.min(100, n / son * 100)) + '%' : '0'; } catch (er) { hataKaydi(er); } return r; };
  // 4) Yenilgi: kart 3,2 sn yerine 1,6 sn sonra açılır; sahneye dokunmak kartı hemen açar
  window.__bhKartSn = 1.6;
  const kartAc = () => { const k = document.getElementById('karaDelikSonucKart'); if (k && k.classList.contains('katman-kapali')) { k.classList.remove('katman-kapali'); k.classList.add('katman-acik'); } };
  document.getElementById('ekranKaraDelik').addEventListener('pointerdown', () => { if (oyunDurumu.aktifEkran === 'blackhole') kartAc(); });
})();
