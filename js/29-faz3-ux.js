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
  #hudGezegenAd{font-size:0!important}
  #hudGezegenAd::after{content:attr(data-b);font-size:13px}
  #ekranGame footer{gap:4px!important}
  #ekranGame .ctl{height:42px}
  #ekranGame .pw{height:34px}
}
@media (max-height:700px) and (max-width:370px){#hudStats>*:nth-child(2){display:none!important}}`;
  document.head.appendChild(st);
  // Kompakt modda gezegen adı yerine yalnız bölüm no gösterilir (data-b)
  const _hy = hudYenile;
  hudYenile = function () { const r = _hy.apply(this, arguments); try { const e = document.getElementById('hudGezegenAd'); if (e) e.setAttribute('data-b', 'B' + oyunDurumu.bolumNo); } catch (er) { hataKaydi(er); } return r; };
  // 4) Yenilgi: kart 3,2 sn yerine 1,6 sn sonra açılır; sahneye dokunmak kartı hemen açar
  window.__bhKartSn = 1.6;
  const kartAc = () => { const k = document.getElementById('karaDelikSonucKart'); if (k && k.classList.contains('katman-kapali')) { k.classList.remove('katman-kapali'); k.classList.add('katman-acik'); } };
  document.getElementById('ekranKaraDelik').addEventListener('pointerdown', () => { if (oyunDurumu.aktifEkran === 'blackhole') kartAc(); });
})();
