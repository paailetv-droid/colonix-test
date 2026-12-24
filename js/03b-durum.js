/* ColoniX — DURUM: madenin TEK durum makinesi (ekran + duraklatma + reklam + canlanma).
   Klasik betik: ortak kapsam. js/03'ten hemen sonra yüklenir. Test: tests/durum.js

   EKRAN   oyunDurumu.aktifEkran: 'splash' | 'rules2' | 'game' | 'blackhole' | 'life' | 'duelend'
           Kayıp ve kazanma yalnız 'game'den başlar (DURUM.oyunda()). 'game'den çıkarken CIKIS temizliği bir kez çalışır:
           açık levha, uyarı, nişan, meteor kapanır, duraklatma kalkar. Yeni ekranda eski oyundan hiçbir şey kalmaz.
   DUR     Oyun bir "neden kümesi" doluyken durur: mola, ayar, uyari, sis, levha, teklif, reklam. Her katman yalnız KENDİ nedenini
           kaldırır; biri kapanınca diğeri hâlâ açıksa oyun başlamaz. (oyunDurumu.duraklatildi bu kümeden okunur.)
   REKLAM  Aynı anda tek reklam; yalnız düğmeyle başlar (reklamGoster, js/15).
   CANLAN  Kayıptan dönüşün tek yolu: canlan(). Altın ve reklam aynı sonucu verir (ZORLUK.ekonomi.devam). */
const DURUM = (function () {
  const d = oyunDurumu, neden = new Set(), CIKIS = [];
  let ekran = d.aktifEkran, duello = false;
  const bildirimGizle = () => { const k = document.getElementById('toastKutusu'); if (k) k.style.opacity = '0'; };
  function cikisTemizligi(yeni) {
    bildirimGizle();
    for (const [ad, f] of CIKIS) { try { f(yeni); } catch (e) { hataKaydi(e, 'durum-cikis:' + ad); } }
    [...neden].forEach(n => { if (n !== 'reklam') neden.delete(n); });
  }
  Object.defineProperty(d, 'aktifEkran', {
    enumerable: true, configurable: true, get: () => ekran,
    set(y) {
      if (y === ekran) return;
      if (ekran === 'game') cikisTemizligi(y);
      ekran = y;
      if (y === 'game') { duello = !!window.__duel; [...neden].forEach(n => { if (n !== 'reklam') neden.delete(n); }); }
    }
  });
  Object.defineProperty(d, 'duraklatildi', { // true: 'dis' (test/araç); false: hepsini kaldırır. Oyun kodu durakla/surdur kullanır.
    enumerable: true, configurable: true, get: () => neden.size > 0, set(v) { if (v) neden.add('dis'); else neden.clear(); }
  });
  return {
    durakla: n => { neden.add(n); bildirimGizle(); }, // eski bildirim açılan katmanın üstünde kalmaz
    surdur: n => { neden.delete(n); },
    temizle: () => neden.clear(),
    var: (...n) => n.some(x => neden.has(x)),
    baska: n => [...neden].some(x => x !== n),
    nedenler: () => [...neden],
    cikis: (ad, f) => { CIKIS.push([ad, f]); },
    oyunda: () => ekran === 'game',
    duello: () => duello,
    /* tek bakışta durum: reklam > ekran > duraklatma nedeni > nişan > meteor > oyun */
    evre() { if (neden.has('reklam')) return 'reklam'; if (ekran !== 'game') return ekran; const n = [...neden]; if (n.length) return n.includes('mola') ? 'mola' : n[n.length - 1]; return d.bdAim ? 'nisan' : d.meteorUyari ? 'meteor' : 'oyun'; }
  };
})();

/* Meteor uyarısını ve titremeyi iz bırakmadan kapatır */
function meteorKapat() {
  oyunDurumu.meteorUyari = null; try { tahtaCerceve.style.transform = ''; } catch (e) { hataKaydi(e, 'meteor-kapat'); }
  const b = document.getElementById('meteorUyariBanner'); if (b) { b.classList.remove('katman-acik'); b.classList.add('katman-kapali'); }
}
DURUM.cikis('meteor', meteorKapat);

/* Üst yarıyı boşaltır: yalnız düello */
function ustYariBosalt() {
  const g = oyunDurumu.izgara, n = Math.floor(SATIR / 2); g.splice(0, n); for (let i = 0; i < n; i++) g.unshift(Array(SUTUN).fill(null));
}
function seraSifirla() {
  const d = oyunDurumu; d.sera = 0; d.farkliPatlamaSayisi = 0; d.kirmiziAlarm = false; d.dusmeBirikimi = 0; kasaEl.classList.remove('kirmizi-alarm-ekran');
}
/* Kara delikten dönüş: oyuncu KALDIĞI YERDEN sürer, bölüm onun yerine geçilmez. Hedef, puan ve sera değişmez.
   Süre bittiyse tahta aynen durur, süre eklenir. Tahta dolduysa yalnız en üst sıralar açılır (yoksa yeni parça sığmaz). Yalnız kayıp ekranında çalışır. */
function canlan() {
  const d = oyunDurumu, D = ZORLUK.ekonomi.devam; if (d.aktifEkran !== 'blackhole') return false;
  if (d.bitis !== 'sure') for (let r = 0; r < D.satir; r++) d.izgara[r] = Array(SUTUN).fill(null);
  meteorKapat(); d.kalpSn = 0;
  d.kalanSure = Math.max(d.kalanSure, d.bitis === 'sure' ? D.sureSn : D.tavanSn);
  showScreen('game'); hudYenile(); toastGoster('Devam!', 'emerald'); return true;
}
