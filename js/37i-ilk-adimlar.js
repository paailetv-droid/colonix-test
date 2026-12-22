/* ColoniX — İlk Adımlar: yeni oyuncuyu sırayla tanıştıran 4 adımlık rehber (hepsi birden açılıp bunaltmasın).
   Adımlar (açıldıkça listelenir, takvim js/00 ZORLUK.kilit): ilk yapı (5) → Günün Meydan Okuması (6) → Bugünün Sırrı (7) → İletişim Paneli'nde ilk konuşma.
   Her adımın küçük altın ödülü var; 4'ü bitince "Kaşif" rozeti + 150 altın.
   Ana hikâye: 12 Kapı parçası (js/37g) — Telsiz karakterleri, Vael/Arşiv ve günlük sır aynı hikâyeyi besler.
   Durum: v3.ia = { a:[0/1×4], bitti }. Test: __iaTest. */
(function () {
  'use strict';
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (tr, en) => EN() ? en : tr;
  const IA = () => { const a = (v3.ia = v3.ia || {}); a.a = a.a || [0, 0, 0, 0]; return a; };
  const bilgi = () => { try { return window.__kolBilgi(); } catch (e) { return { yapi: 0 }; } };
  const ODUL = [30, 30, 40, 50], BITIS = 150;
  const AC = ['koloni', 'gunluk', 'sir', 'iletisim']; // adımın açıldığı özellik (js/00 ZORLUK.kilit): adım yalnız açılınca listelenir
  const durum = () => {
    let bag = 0; try { const c = __tls.S().c; bag = Object.keys(c).reduce((a, k) => a + (c[k].bag || 0), 0); } catch (e) { /* eski kayıt yok */ }
    return [bilgi().yapi >= 1, !!(v3.gk && v3.gk.tum >= 1), !!(v3.sir && v3.sir.defter && v3.sir.defter.length), bag >= 1 || !!(v3.hk && v3.hk.i >= 2)]; // hk.i ≥ 2: çağrı yapıldı ve ilk cevap yazıldı
  };
  const ADIM = [['İlk yapını kur', 'Build your first structure', 'Arazideki + işaretine dokun.', 'Tap a + on the terrain.'], ['Günün Meydan Okuması', 'Daily Challenge', 'Ana ekrandaki karta dokun.', 'Tap the card on the home screen.'], ['Bugünün sırrını bul', "Find today's secret", 'Arazide parlayan nesneye dokun.', 'Tap the glowing object on the terrain.'], ['Uzak koloniyle konuş', 'Talk to a distant colony', 'Öncü-1’e gir: İletişim Paneli.', 'Board Pioneer-1: Comms Panel.']];
  function guncelle() {
    const a = IA(), d = durum(); let yeni = [];
    d.forEach((v, i) => { if (v && kilitAcik(AC[i]) && !a.a[i]) { a.a[i] = 1; oyunDurumu.altin += ODUL[i]; yeni.push(i); } });
    if (!a.bitti && a.a.every(Boolean)) { a.bitti = 1; oyunDurumu.altin += BITIS; yeni.push(4); }
    if (yeni.length) { try { v3Yaz(); } catch (e) { hataKaydi(e, 'ia-yaz'); } try { toastGoster(yeni.includes(4) ? t(`İlk Adımlar tamam: Kaşif rozeti + ${BITIS} altın!`, `First Steps done: Explorer badge + ${BITIS} gold!`) : t(`Adım tamam: +${ODUL[yeni[0]]} altın`, `Step done: +${ODUL[yeni[0]]} gold`), 'amber'); } catch (e) { hataKaydi(e, 'ia-toast'); } }
    return a;
  }
  window.iaAsama = () => IA().a.filter(Boolean).length;
  window.iaKart = function () {
    const a = guncelle(); if (a.bitti) return '';
    const acik = ADIM.map((s, i) => i).filter(i => kilitAcik(AC[i])); if (!acik.length || acik.every(i => a.a[i])) return '';
    const sira = acik.find(i => !a.a[i]), sat = acik.map(i => { const s = ADIM[i]; return `<div style="display:flex;gap:8px;align-items:flex-start;padding:4px 0;opacity:${a.a[i] ? .55 : 1}"><span style="flex:none;width:18px;height:18px;border-radius:50%;border:2px solid ${a.a[i] ? '#5eead4' : i === sira ? '#fde68a' : '#475569'};display:flex;align-items:center;justify-content:center;font-size:11px;color:#5eead4">${a.a[i] ? '✓' : ''}</span><div style="min-width:0"><b style="${a.a[i] ? 'text-decoration:line-through' : ''}">${t(s[0], s[1])}</b>${i === sira ? `<div class="sub">${t(s[2], s[3])} +${ODUL[i]}</div>` : ''}</div></div>`; }).join('');
    return `<div class="card" style="margin-top:6px;border-color:#fde68a" data-noemoji="1"><b>${t('İlk Adımlar', 'First Steps')} ${a.a.filter(Boolean).length}/4</b>${sat}</div>`;
  };
  window.__iaTest = { durum, guncelle, IA, ODUL };
})();
