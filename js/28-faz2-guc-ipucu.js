/* ColoniX — Faz 2: güçler için bağlamsal ipucu
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* =====================================================================
   Faz 2: Güçler için bağlamsal ipucu
   - Kalkan: kalkan kurulu değil ve (yüksek sütuna meteor düşüyor VEYA sera >= 80) → düğme vurgulanır
   - Kara Delik: tahta tavana 4 satır kaldı (en yüksek sütun >= SATIR-4) → düğme vurgulanır
   Hak 0 ise önermez (düğme reklam penceresi açar). Her ipucu bölümde bir kez bildirim de gösterir.
   Renk dışında "!" işareti ve (hareket azaltma tercihinde) animasyonsuz çerçeve kullanır.
   ===================================================================== */
(function () {
  const st = document.createElement('style');
  st.textContent = `.pw{position:relative}
.pw.ip{border-color:#fbbf24!important;box-shadow:0 0 12px rgba(251,191,36,.55);animation:pwIp .9s ease-in-out infinite alternate}
.pw.ip::after{content:'!';position:absolute;top:-7px;right:-5px;width:18px;height:18px;border-radius:9px;background:#fbbf24;color:#1c1003;font:900 12px/18px 'Figtree',sans-serif;text-align:center}
@keyframes pwIp{from{filter:brightness(1)}to{filter:brightness(1.4)}}
@media (prefers-reduced-motion:reduce){.pw.ip{animation:none}}`;
  document.head.appendChild(st);
  const kDugme = () => document.getElementById('btnKalkan'), kdDugme = () => document.getElementById('btnKaraDelik');
  function enYuksek(d) { let m = 0; for (let c = 0; c < SUTUN; c++) for (let r = 0; r < SATIR; r++) if (d.izgara[r][c]) { m = Math.max(m, SATIR - r); break; } return m; }
  function karar(d) {
    const oyunda = d && d.aktifEkran === 'game' && !d.duraklatildi;
    let kalkan = null, kara = null;
    if (oyunda) {
      if (!d.kalkanAktif && d.kalkanHak > 0) {
        const mw = d.meteorUyari;
        if (mw && window.__ustSatir && SATIR - window.__ustSatir(mw.sutun) > 3) kalkan = 'meteor';
        else if ((d.sera || 0) >= 80) kalkan = 'sera';
      }
      if (d.karaDelikHak > 0 && kademeAcik('karaDelik', d.bolumNo) && enYuksek(d) >= SATIR - 5) kara = 'tavan';
    }
    return { kalkan, kara };
  }
  const MESAJ = { meteor: ['☄️ Meteor yüksek sütuna düşecek: Kalkan kur!', 'amber'], sera: ['Sera çökmek üzere: Kalkan koloniyi korur', 'amber'], tavan: ['Tahta tavana yaklaşıyor: Kara Delik alt 3 satırı temizler', 'purple'] };
  function guncelle() {
    const d = oyunDurumu, k = karar(d), a = kDugme(), b = kdDugme(); if (!a || !b) return k;
    a.classList.toggle('ip', !!k.kalkan); b.classList.toggle('ip', !!k.kara);
    d.__ipucuGoster = d.__ipucuGoster || {};
    [['kalkan', k.kalkan], ['kara', k.kara]].forEach(([g, neden]) => { if (neden && !d.__ipucuGoster[g] && performance.now() - (d.__sonIpucuMs || -1e9) > 4000) { d.__ipucuGoster[g] = 1; d.__sonIpucuMs = performance.now(); if (neden === 'tavan' && window.buyukUyari) window.buyukUyari('tavan'); else if (neden === 'meteor' && window.buyukUyari) { /* meteor büyük uyarısı js/27'de başlar */ toastGoster(MESAJ[neden][0], MESAJ[neden][1]); } else toastGoster(MESAJ[neden][0], MESAJ[neden][1]); } });
    return k;
  }
  window.__gucIpucu = { karar: () => karar(oyunDurumu), guncelle };
  baslatKanca('guc-ipucu-sifirla', ic => function () { const r = ic.apply(this, arguments); oyunDurumu.__ipucuGoster = {}; oyunDurumu.__sonIpucuMs = -1e9; guncelle(); return r; });
  setInterval(() => { try { guncelle(); } catch (e) { hataKaydi(e); } }, 250);
})();
