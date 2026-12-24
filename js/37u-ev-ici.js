/* ColoniX — EVİN İÇİ: bir göz odadan gelişen yaşam alanı + mini laboratuvar + deneme kutusu + yapı seviye görünümleri.
   Tasarım: tasarim/ev-ici.md. Klasik betik. Giriş: koloni → ev → girEv (js/25) → evIcAc(). Durum: v3.kol3.ev
   • Erzak: "Dünya'dan kalan erzak" sınırlı (6) ve azalır; bitmeye yakın laboratuvar/deneme kutusu anlam kazanır. Taze sebze sera/deneme kutusundan.
   • Uyku: ekran kararır, yeni gün: filiz büyür, enerji dolar. Yemek: tokluk. Dinç+tok → bölüm başında küçük süre bonusu.
   • Element dolabı: deneme kutusu tohumları + karışımlar. Tezgâh: yalnız serada yetişen sebzeler (kilitliler gölge görünür) (reçete kartı element dolabında, elde). Dolap: bölümlerde toplanan elementler. */
(function () {
  'use strict';
  const K = window.__kolIc; if (!K) return;
  const G = id => document.getElementById(id), kasa = G('kozmosKasa');
  /* 16 SEBZE: Marul 1, Havuç 5, sera (25) açılana dek 3 bölümde bir, sonra 4 bölümde bir yenisi (her tarif 2 element × TARIF_ADET → 2 tohum). Dahili kimlikler eski kayıtlarla uyumlu: filiz=Havuç, golet=Marul, isik=Domates.
     bolum = açılış bölümü, tok = sebzenin temel tokluk değeri (yemek hesabı). */
  const TOHUM = {
    golet: { ad: 'Marul tohumu', sebze: 'Marul', mal: ['H', 'N'], bolum: 1, tok: 10, not: 'Hidrojen ve azot: ilk sebze, hızlı büyür.' },
    filiz: { ad: 'Havuç tohumu', sebze: 'Havuç', mal: ['C', 'O'], bolum: 5, tok: 15, not: 'Karbon ve oksijen: tatlı ve çıtır.' },
    turp: { ad: 'Turp tohumu', sebze: 'Turp', mal: ['C', 'P'], bolum: 8, tok: 12, not: 'Karbon ve fosfor: çabuk büyür.' },
    salatalik: { ad: 'Salatalık tohumu', sebze: 'Salatalık', mal: ['H', 'K'], bolum: 11, tok: 18, not: 'Hidrojen ve potasyum: serin ve sulu.' },
    fasulye: { ad: 'Fasulye tohumu', sebze: 'Fasulye', mal: ['N', 'P'], bolum: 14, tok: 22, not: 'Azot ve fosfor: güçlü yemek.' },
    isik: { ad: 'Domates tohumu', sebze: 'Domates', mal: ['K', 'N'], bolum: 17, tok: 20, not: 'Potasyum ve azot: salata ve enerji.' },
    misir: { ad: 'Mısır tohumu', sebze: 'Mısır', mal: ['C', 'N'], bolum: 20, tok: 25, not: 'Karbon ve azot: doyurucu.' },
    ispanak: { ad: 'Ispanak tohumu', sebze: 'Ispanak', mal: ['N', 'O'], bolum: 23, tok: 24, not: 'Azot ve oksijen: yeşil ve güçlü.' },
    patates: { ad: 'Patates tohumu', sebze: 'Patates', mal: ['O', 'P'], bolum: 29, tok: 30, not: 'Oksijen ve fosfor: çorbanın temeli.' },
    patlican: { ad: 'Patlıcan tohumu', sebze: 'Patlıcan', mal: ['N', 'Na'], bolum: 33, tok: 32, not: 'Azot ve sodyum: közde lezzetli.' },
    sogan: { ad: 'Soğan tohumu', sebze: 'Soğan', mal: ['K', 'Na'], bolum: 37, tok: 28, not: 'Potasyum ve sodyum: yemeğe tat verir.' },
    kabak: { ad: 'Kabak tohumu', sebze: 'Kabak', mal: ['H', 'P'], bolum: 41, tok: 35, not: 'Hidrojen ve fosfor: tatlı ve altın.' },
    acibiber: { ad: 'Biber tohumu', sebze: 'Biber', mal: ['K', 'Cl'], bolum: 45, tok: 34, not: 'Potasyum ve klor: acı ve baharlı.' },
    brokoli: { ad: 'Brokoli tohumu', sebze: 'Brokoli', mal: ['H', 'Cl'], bolum: 49, tok: 38, not: 'Hidrojen ve klor: en doyurucu yeşil.' },
    pancar: { ad: 'Pancar tohumu', sebze: 'Pancar', mal: ['K', 'O'], bolum: 53, tok: 40, not: 'Potasyum ve oksijen: tatlı kök, çok doyurur.' },
    bezelye: { ad: 'Bezelye tohumu', sebze: 'Bezelye', mal: ['C', 'Na'], bolum: 57, tok: 42, not: 'Karbon ve sodyum: en doyurucu taneler.' }
  };
  ['filiz', 'golet', 'turp', 'isik', 'salatalik', 'ispanak', 'acibiber'].forEach(k => { TOHUM[k].cig = 1; }); // çiğ yenir; diğerleri pişmeli (patates, fasulye, mısır, patlıcan, soğan, kabak, brokoli, pancar, bezelye)
  const TARIF_ADET = 1; // her elementten gereken miktar
  const ESKI_ID = { yaprak: 'filiz', temel: 'filiz', domates: 'golet', biber: 'isik', havuc: 'isik' };
  const C = ZORLUK.ciftlik; Object.keys(TOHUM).forEach(k => { TOHUM[k].dk = C.bitki[k].dk; TOHUM[k].n = C.bitki[k].n || 3; TOHUM[k].altin = C.bitki[k].altin; });
  const SIRA = Object.keys(TOHUM), ERZAK_BASLA = 6;
  const sureTxt = dk => { dk = Math.max(0, Math.ceil(dk)); return dk >= 60 ? Math.floor(dk / 60) + ' sa' + (dk % 60 ? ' ' + dk % 60 + ' dk' : '') : dk + ' dk'; };
  /* büyüme: k.buy = geçen dakika (gerçek zaman + bölüm/uyku/sulama hızlandırması), k.gerek = toplam dakika */
  function senk() { const e = (K.S().ev); if (!e) return; const n = Date.now(); e.kutu.forEach(k => { if (!k) return; if (k.gerek < 10) { k.buy = k.buy / k.gerek * TOHUM[k.id].dk; k.gerek = TOHUM[k.id].dk; } if (k.t == null) k.t = n; k.buy = Math.min(k.gerek, k.buy + Math.max(0, n - k.t) / 6e4); k.t = n; }); }
  const ilerlet = (k, dk) => { if (k && k.buy < k.gerek) k.buy = Math.min(k.gerek, k.buy + dk); };
  const kalan = k => Math.max(0, k.gerek - k.buy);
  const buyutUcret = k => k && k.buy < k.gerek ? Math.max(1, Math.ceil(kalan(k) * (TOHUM[k.id].altin / TOHUM[k.id].dk) * C.buyutOran)) : 0;
  const hasatAltin = (id, sera, lv) => Math.round(TOHUM[id].altin * (sera ? (C.seraLv[Math.min(4, (lv || 1) - 1)] || 1) : C.kutuCarpan));
  const bolumNo = () => (v3.zirve || 0) + 1, acik = id => !!window.__kademeHepsi || bolumNo() >= (TOHUM[id] ? TOHUM[id].bolum : 1);
  const E = () => { const st = K.S(); if (!st.ev) st.ev = { enerji: 70, tokluk: 60, t: Date.now(), erzak: ERZAK_BASLA, sebze: {}, dolap: { C: 3, O: 3, H: 4, N: 2, P: 1, K: 1 }, tohum: {}, kutu: [], uyku: 0, rec: {}, gun: 1, saat: 8, konum: null }; const e = st.ev; if (e.gun == null) { e.gun = 1; e.saat = 8; } if (!e.s3) { e.s3 = 1; const m = (o, f) => { Object.keys(o).forEach(k => { if (ESKI_ID[k]) { o[ESKI_ID[k]] = (o[ESKI_ID[k]] || 0) + o[k]; delete o[k]; } }); }; m(e.tohum || {}); m(e.sebze || {}); (e.kutu || []).forEach(q => { if (q && ESKI_ID[q.id]) { q.gerek = (ZORLUK.ciftlik.bitki[ESKI_ID[q.id]] || {}).dk || q.gerek; q.id = ESKI_ID[q.id]; } }); } if (e.su == null) e.su = 20; return e; };
  document.head.insertAdjacentHTML('beforeend', '<style>#evCik{position:relative}#evCik.gazK::after{content:"";position:absolute;top:6px;right:7px;width:7px;height:7px;border-radius:50%;background:#fbbf24;box-shadow:0 0 7px rgba(251,191,36,.85);animation:evGazN 2.6s ease-in-out infinite}@keyframes evGazN{0%,100%{opacity:.4}50%{opacity:1}}</style>');
  /* gaz eşiği: tek kaynak — >%35 normal, %20–35 düşük, ≤%20 kritik (iç mekân, dış arsa, çıkış ipucu hep bunu okur) */
  const gazSeviye = p => p > 35 ? 'normal' : p > 20 ? 'dusuk' : 'kritik';
  window.gazDurum = () => { try { const st = K.S(), ev = st && st.ev; if (!ev || !ev.gaz) return { pct: 100, seviye: 'normal' }; const pct = Math.round(Math.max(0, Math.min(100, ev.gaz.depo))); return { pct, seviye: gazSeviye(pct) }; } catch (e) { return { pct: 100, seviye: 'normal' }; } };
  const gaz = () => { const e = E(); if (!e.gaz) e.gaz = { depo: 100 }; return e.gaz; };
  const KA = kilitAcik, ESYA_K = { yatak: 'ocak', mutfak: 'ocak', masa: 'ocak', tup: 'ocak', lamba: 'ocak', raf: 'ocak', sarj: 'yapi_bahce', buluntu: 'hatira', lab: 'yapi_sera', dus: 'dus' }; // eşya → açılış anahtarı (ZORLUK.kilit); listede olmayan hep görünür
  const dusGor = () => KA('dus'), panelVar = () => { try { return K.GZ(K.S().cur).plots.some(p => p && p.t === 'panel' && p.born); } catch (e) { return false; } }, dusKur = () => !!E().dusK, hotGor = k => k === 'pencere' ? KA('pencere') || topla(E().tohum || {}) > 0 || E().kutu.some(Boolean) : !ESYA_K[k] || KA(ESYA_K[k]), varGor = k => k !== 'dus' || hotGor(k); // eşya baştan görünür (duş kurulunca); sırası gelmeyene dokununca hangi bölümde açılacağı yazılır
  /* EV TURU: iki bölüm arasında evde tek tur (üret → ek → topla → ye). Yapılan adım yeniden önerilmez, yemek yenince sıra madende. Bölüm başlayınca/bitince sıfırlanır. */
  const tur = () => E().tur || (E().tur = {}), turYap = k => { tur()[k] = 1; if (k === 'ek') tur().uret = 1; };
  window.evTurYap = turYap;
  const canli = () => KA('ocak'); // yemek ve yatak gelmeden acıkma, yorulma ve gaz harcama yok: önce çözüm, sonra ihtiyaç
  const turbLv = () => { let m = 0; try { K.GZ(K.S().cur).plots.forEach(p => { if (p && p.t === 'bahce' && p.born) m = Math.max(m, K.lvOf(p)); }); } catch (e) { hataKaydi(e, 'turbLv'); } return m; };
  const depoLv = () => { let m = 0; try { K.GZ(K.S().cur).plots.forEach(p => { if (p && p.t === 'kule' && p.born) m = Math.max(m, K.lvOf(p)); }); } catch (e) { } return m; };
  window.evSuDepo = () => depoLv();
  window.evSuCap = () => { const l = depoLv(); return l ? 60 + 40 * l : 40; };
  const bolum0 = () => { try { return (v3.zirve || 0) + 1; } catch (e) { return 1; } };
  const panelLv = () => { let m = 1; try { K.GZ(K.S().cur).plots.forEach(p => { if (p && p.t === 'panel' && p.born) m = Math.max(m, K.lvOf(p)); }); } catch (e) { hataKaydi(e, 'panelLv'); } return m; };
  const evLv = () => { let m = 1; try { K.GZ(K.S().cur).plots.forEach(p => { if (p && p.t === 'ev' && p.born) m = Math.max(m, K.lvOf(p)); }); } catch (e) { hataKaydi(e, 'evlv'); } return m; };
  const seraN = () => { let n = 0; try { Object.values(K.S().gez).forEach(g => g.plots.forEach(p => { if (p && p.t === 'sera' && p.born) n++; })); } catch (e) { hataKaydi(e, 'seran'); } return n; };
  /* yuva: deneme kutusu 1 + sera 3; sera Sv3'te +1, Sv5'te +1 (her yapıdan 1 tane kurulur, yuva yükseltmeyle açılır) */
  const kutuSayi = () => { let lv = 0; try { K.GZ(K.S().cur).plots.forEach(p => { if (p && p.t === 'sera' && p.born) lv = Math.max(lv, K.lvOf(p)); }); } catch (e) { hataKaydi(e, 'kutusayi'); } return Math.min(6, 1 + seraN() * 3 + (lv >= 3 ? 1 : 0) + (lv >= 5 ? 1 : 0)); };
  const topla = o => Object.values(o).reduce((a, b) => a + b, 0);
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  function zamanDus() { const e = E(); if (!canli()) { e.t = Date.now(); return; } const dk = (Date.now() - (e.t || Date.now())) / 6e4; e.t = Date.now(); e.enerji = cl(e.enerji - Math.min(C.zindelik.dusEng, dk / C.zindelik.enDk), 0, 100); e.tokluk = cl(e.tokluk - Math.min(C.zindelik.dusEng, dk / C.zindelik.tokDk), 0, 100); }
  window.__evIc = { buyutUcret, acik, bolumNo, gaz, TOHUM, SIRA, E, kutuSayi, evLv, seraN, topla, cl, C, senk, ilerlet, kalan, sureTxt, hasatAltin, av: () => A && A.av };
  window.__evDurum = () => ({ ev: E(), lv: evLv(), kutu: kutuSayi() });

  /* ---------- bölüm kancaları: dolap dolar, açlık/yorgunluk, filiz büyür, süre bonusu ---------- */
  yasamKanca('ev-dolap', _y => function () {
    const once = oyunDurumu.aktifEkran === 'life', d = oyunDurumu; _y.apply(this, arguments); if (once || window.__duel) return;
    try { const e = E(); zamanDus(); Object.entries(d.ilerleme || {}).forEach(([s, n]) => { if (n > 0 && ELEMENTLER[s]) e.dolap[s] = (e.dolap[s] || 0) + n * (d.ciftEl ? 2 : 1); });
      const Z = C.zindelik, kaz = Math.min(Z.madenEn, Math.round(d.enerjiKaz || 0)), net = kaz - Z.bolumEn; if (canli()) { e.tokluk = cl(e.tokluk - Z.bolumTok, 0, 100); e.enerji = cl(e.enerji + net, 0, 100); } saatEkle(45); senk(); e.kutu.forEach(k => { if (k) ilerlet(k, Math.max(2, k.gerek * C.bolumKesinti)); }); e.tur = {}; v3Yaz(); } catch (er) { hataKaydi(er, 'ev-dolap'); }
  });
  /* Enerji madenden de gelir: temizlenen her satır/sütun +1, kombo ≥3'te +1 daha (sayılar ZORLUK.ciftlik.zindelik). Uyku koloniden. */
  satirOnce('enerji-hucre', function (ctx) { const d = oyunDurumu, n = ctx.satirlar.length + ctx.sutunlar.length; if (!n || window.__duel || window.__ogr) return; d.enerjiKaz = Math.min(C.zindelik.madenEn, (d.enerjiKaz || 0) + n + ((d.kombo || 0) >= 3 ? 1 : 0)); });
  const ZD = v => v >= 40 ? 8 : v < 20 ? -8 : 0;   // dinçlik: ≥40 +8 sn, <20 −8 sn (koloni, madene karşılıklı muhtaç)
  window.__zindelikSn = () => { const e = E(); return ZD(e.tokluk) + ZD(e.enerji); };
  baslatKanca('ev-zindelik', _ob => function () {
    _ob(); oyunDurumu.enerjiKaz = 0; try { const e = E(); if (!window.__duel) e.tur = {}; zamanDus(); const b = ZD(e.tokluk) + ZD(e.enerji); if (b !== 0 && !window.__duel) { oyunDurumu.kalanSure = Math.max(30, oyunDurumu.kalanSure + b); oyunDurumu.evBonus = b; } else oyunDurumu.evBonus = 0;
      if (b < 0 && !window.__duel && !window.__ogr && canli()) { // yalnız kötüyse söylenir; iyi giden şey sessizdir
        const msg = [ZD(e.enerji) < 0 ? Y('Yorgunsun: −8 sn', 'Tired: −8 s') : '', ZD(e.tokluk) < 0 ? Y('Açsın: −8 sn', 'Hungry: −8 s') : ''].filter(Boolean).join(' • ');
        setTimeout(() => { try { toastGoster(msg, 'amber'); } catch (x) { hataKaydi(x, 'ev-bonus-toast'); } }, 700);
      } } catch (er) { hataKaydi(er, 'ev-bonus'); }
  });

  /* ---------- arayüz ---------- */
  const st = document.createElement('style'); st.textContent = `#evIc{position:absolute;inset:0;z-index:100;background:#0b0818;display:none;flex-direction:column;color:#e8e6ff;font-family:Figtree,system-ui,sans-serif}
#evIc.evBarsiz .evBar{display:none}#evIc.evBarsiz .evAltin{margin-left:auto}#evIc .evUst{display:flex;align-items:center;gap:8px;padding:10px 12px}#evIc .evUst button{height:38px;padding:0 14px;border-radius:19px;border:1.5px solid rgba(253,230,138,.7);background:rgba(10,10,40,.88);color:#fde68a;font:800 14px Figtree,system-ui;cursor:pointer}
#evIc .evAltin{flex:none;display:flex;align-items:center;gap:4px;height:34px;padding:0 10px;border-radius:17px;border:1.5px solid rgba(251,191,36,.7);background:rgba(10,10,40,.88);color:#fde68a;font:800 14px Figtree,system-ui}#evIc .evBar{flex:1;min-width:0}#evIc .evBar small{display:flex;justify-content:space-between;font:700 11px Figtree;color:#b9b4f5}#evIc .evBar i{display:block;height:7px;border-radius:4px;background:rgba(255,255,255,.12);overflow:hidden;margin-top:2px}#evIc .evBar i b{display:block;height:100%;border-radius:4px}
#evIc .evSahne{position:relative;flex:none;margin:0 6px}#evIc canvas{width:100%;display:block;border-radius:14px;touch-action:manipulation}
#evIc .evHs{position:absolute;background:transparent;border:0;border-radius:10px;cursor:pointer;-webkit-tap-highlight-color:rgba(253,230,138,.25)}
#evIc .evSheet{flex:1;min-height:0;overflow-y:auto;padding:10px 14px 18px}#evIc .evK{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:10px 12px;margin-bottom:8px}
#evIc .evB{height:42px;padding:0 16px;border-radius:12px;border:0;background:linear-gradient(#ffd25c,#f0a02c);color:#3a2605;font:800 14px Figtree;cursor:pointer;box-shadow:0 3px 0 #a8681a}#evIc .evB[disabled]{opacity:.4;box-shadow:none}
#evIc .evS{height:34px;padding:0 12px;border-radius:10px;border:1px solid #3b4a9a;background:#141a44;color:#fde68a;font:800 12px Figtree;cursor:pointer}
#evIc .evEl{position:relative;width:42px;height:42px;flex:none;border:0;border-radius:8px;cursor:pointer}#evIc .evEl b{position:absolute;right:-4px;bottom:-4px;min-width:17px;height:17px;border-radius:9px;background:#0b0818;border:1px solid #fde68a;color:#fde68a;font:800 10px Figtree;display:flex;align-items:center;justify-content:center}
#evIc .evAdim{display:flex;align-items:center;gap:10px;background:#12343a;border:1.5px solid #2dd4bf}#evIc .evAdim span{flex:1;min-width:0;font:700 14px/1.3 Figtree,system-ui;color:#d9fffa}#evIc .evAdim .evB{flex:none;background:linear-gradient(#5eead4,#14b8a6);color:#04201c;box-shadow:0 3px 0 #0b6b60;padding:0 12px}#evIc .evAdim .evIki{flex:1 1 0;min-width:0;height:auto;min-height:48px;padding:5px 8px;font-size:14px;line-height:1.2}#evIc .evIki small{display:block;font:700 11px/1.3 Figtree,system-ui;opacity:.8}#evIc .evIki[data-haz]{background:linear-gradient(#ffd25c,#f0a02c);color:#3a2605;box-shadow:0 3px 0 #a8681a}#evIc.dlAcik .evSheet{position:relative;z-index:2;margin-top:-84px;background:#0a0718;border-radius:18px 18px 0 0}
#evIc .evBas{position:sticky;top:-10px;z-index:4;display:flex;align-items:center;gap:10px;margin:-10px -14px 8px;padding:8px 14px;background:#0a0718;border-bottom:1px solid rgba(255,255,255,.12)}#evIc .evBas b{font:800 18px Figtree,system-ui;color:#fff}#evIc .evBas span{flex:1;min-width:0;text-align:right;font:700 13px Figtree,system-ui;color:#b9b4f5}#evIc .evX{flex:none;width:44px;height:44px;margin:-4px -8px -4px 0;border:0;border-radius:22px;background:transparent;color:#fde68a;font:700 22px Figtree,system-ui;cursor:pointer}#evIc .evX:active{background:rgba(253,230,138,.18)}
#evIc .evSt{display:flex;align-items:center;gap:10px;min-height:58px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.1)}#evIc .evSt:last-child{border-bottom:0}#evIc .evIk{flex:none;display:flex;justify-content:center;width:56px}#evIc .evIk svg{width:36px;height:36px;flex:none}#evIc .evIk.iki svg{width:30px;height:30px;margin:0 -2px}#evIc .evIk svg[data-yok="1"]{opacity:.28;filter:grayscale(1)}#evIc .evAd{flex:1;min-width:0;font:800 15px/1.25 Figtree,system-ui;color:#fff}#evIc .evAd small{display:block;margin-top:2px;font:600 13px/1.25 Figtree,system-ui;color:#b9b4f5}#evIc .evSt .evB{flex:none;min-width:84px;height:44px;padding:0 14px}#evIc .evSt[data-yok="1"] .evAd{color:#a9a5cf}#evIc .evSt[data-yok="1"] small{color:#fbbf24}#evIc .evTum{width:100%;height:44px;margin-top:8px;font-size:14px}
#evIc .tzBas{display:flex;align-items:center;gap:10px}#evIc .tzBas>div{flex:1;min-width:0}#evIc .tzBas .evS{flex:none;height:40px}#evIc .tzIz{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}#evIc .tzKart{margin:0;padding:8px 6px;display:flex;flex-direction:column;align-items:center;gap:5px;text-align:center}#evIc .tzKart small{font:700 12px Figtree,system-ui;color:#b9b4f5}#evIc .tzKart .evB{width:100%;height:40px;margin-top:auto}#evIc .tzEs{display:flex;align-items:center;gap:5px}#evIc .tzEs em{font:800 13px Figtree,system-ui;color:#fff}#evIc .tzEl{display:block;width:26px;height:26px;border-radius:6px}#evIc .tzEl[data-yok="1"]{opacity:.35}#evIc .tzKl{flex:none;display:inline-flex;align-items:center;gap:5px;font:800 12px Figtree,system-ui;color:#fde68a}#evIc .tzKart[data-kilit="1"]{background:rgba(255,255,255,.03);border-style:dashed}#evIc .tzKart[data-kilit="1"]>svg:first-child{filter:brightness(.62) saturate(.55);opacity:.8}#evIc .tzKart[data-kilit="1"]>b{color:#a9a5cf}
#evIc .tpB{display:flex;justify-content:space-between;font-size:17px;margin-bottom:4px}#evIc .tpS{display:flex;justify-content:space-between;padding:7px 0;border-top:1px solid rgba(255,255,255,.12);font-size:14px;color:#dcd9ff}#evIc .tpS b{color:#fff}#evIc .evS[disabled]{opacity:.45}
#evIc .evHs.evIsik{animation:evIsik 1.8s ease-in-out infinite}@keyframes evIsik{0%,100%{box-shadow:0 0 0 2px rgba(94,234,212,.25),0 0 10px rgba(94,234,212,.2)}50%{box-shadow:0 0 0 2px rgba(94,234,212,.9),0 0 20px rgba(94,234,212,.6)}}@media (prefers-reduced-motion:reduce){#evIc .evHs.evIsik{animation:none;box-shadow:0 0 0 2px rgba(94,234,212,.9)}}
#evIc .evSaat{position:absolute;top:8px;left:50%;transform:translateX(-50%);padding:4px 12px;border-radius:14px;background:rgba(10,10,40,.75);border:1px solid rgba(253,230,138,.5);color:#fde68a;font:800 12px Figtree,system-ui;pointer-events:none;white-space:nowrap}
#evIc .evModal{position:absolute;inset:0;z-index:5;background:rgba(3,3,20,.72);display:none;align-items:center;justify-content:center;padding:18px}#evIc .evMc{width:100%;max-width:340px;background:#17163a;border:1.5px solid rgba(253,230,138,.5);border-radius:18px;padding:16px}
#evIc .evSat{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}#evIc .evF{display:inline-flex;gap:6px;align-items:center}`;
  document.head.appendChild(st);
  kasa.insertAdjacentHTML('beforeend', '<div id="evIc" data-noemoji="1"><div class="evUst"><button type="button" id="evCik" aria-label="Dışarı çık">‹ Dışarı</button><div class="evBar"><small><span>Enerji</span><span id="evEn">0</span></small><i><b id="evEnB" style="background:#7dd3fc"></b></i></div><div class="evBar"><small><span>Tokluk</span><span id="evTk">0</span></small><i><b id="evTkB" style="background:#fbbf24"></b></i></div><div class="evAltin" aria-label="Altın"><span style="color:#fbbf24">◎</span> <b id="evAl">0</b></div></div><div class="evSahne" id="evSahne"><canvas id="evCan" width="780" height="800"></canvas><div class="evSaat" id="evSaat"></div></div><div class="evSheet" id="evSheet"></div><div class="evModal" id="evModal"></div></div>');
  const W = 390, H = 400, AV_OL = 1.9; // oda içi avatar ölçeği (mobilyalara orantılı)
  let A = null; // açık oturum
  /* DÖRT DUVARLI TEK KATLI ODA: arka duvar + iki yan duvar + tavan + zemin (perspektif). Yatak zeminde. Karakter zeminde yürür.
     Zemin: arka kenar y=250 (x 40..350), ön kenar y=400 (x 0..390). Yürünebilir bölge: y 264..392. */
  function yerlesim() {
    return {
      yatak: { x: 6, y: 296, w: 134, h: 90, ax: 158, ay: 374 },
      dolap: { x: 50, y: 88, w: 66, h: 162, ax: 84, ay: 272 },
      buluntu: { x: 46, y: 24, w: 104, h: 60, ax: 118, ay: 272 },
      lamba: { x: 151, y: 86, w: 32, h: 62, ax: 167, ay: 272 },
      pencere: { x: 204, y: 64, w: 78, h: 104, ax: 243, ay: 272 },
      tup: { x: 336, y: 204, w: 28, h: 68, ax: 318, ay: 284 },
      raf: { x: 290, y: 56, w: 56, h: 104, ax: 318, ay: 268 },
      mutfak: { x: 262, y: 166, w: 86, h: 84, ax: 300, ay: 274 },
      lab: { x: 176, y: 256, w: 104, h: 92, ax: 228, ay: 376 },
      masa: { x: 306, y: 274, w: 76, h: 76, ax: 302, ay: 302 },
      minibar: { x: 214, y: 192, w: 38, h: 58, ax: 233, ay: 272 },
      dus: { x: 126, y: 156, w: 48, h: 98, ax: 152, ay: 278 },
      sarj: { x: 3, y: 160, w: 36, h: 170, ax: 104, ay: 276 }
    };
  }
  const ETKT = { sarj: 'Pin şarj ünitesi', yatak: 'Yatak', dolap: 'Element dolabı', pencere: 'Pencere: deneme kutusu', lab: 'Laboratuvar tezgâhı', mutfak: 'Mutfak ocağı', lamba: 'Gaz lambası', tup: 'Gaz tüpü', raf: 'Erzak deposu', buluntu: 'Buluntu rafı', masa: 'Seyyar masa', minibar: 'Minibar', dus: 'Duşakabin' };
  const OB0 = [['yatak', 0, 288, 152, 396], ['lab', 166, 290, 290, 352], ['masa', 308, 288, 382, 348]], OB = [], obKur = () => { OB.length = 0; OB0.forEach(([k, ...b]) => { if (varGor(k)) OB.push(b); }); }; // engeller (yatak, tezgâh) — pay bırakılmış
  const xMin = y => 14 + Math.max(0, 40 - (y - 250) * .2667), xMax = y => W - xMin(y);
  const kisit = (x, y) => { y = cl(y, 264, 392); return { x: cl(x, xMin(y), xMax(y)), y }; };
  const EVD = icDunya({ OB, sinir: kisit }), evKay = EVD.kay; // yürüme kuralı ortak: js/25b
  const saatTxt = h => { const m = Math.round(h * 60) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const karanlik = h => { h = ((h % 24) + 24) % 24; return h >= 21 || h < 5 ? 1 : h >= 19 ? (h - 19) / 2 : h < 7 ? (7 - h) / 2 : 0; };
  function saatEkle(dk) { const e = E(); { const gz = gaz(); gz.depo = Math.max(0, gz.depo - dk / 60 * (100 / 24) * (1 - evOzellik(evLv()).gaz)); } e.saat = (e.saat == null ? 8 : e.saat) + dk / 60; while (e.saat >= 24) { e.saat -= 24; e.gun = (e.gun || 1) + 1; } }
  window.__evIc.saatEkle = saatEkle; window.__evIc.saatTxt = saatTxt;
  function rect(x, c, a, b, w, h, r) { x.fillStyle = c; x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r || 0) : x.rect(a, b, w, h); x.fill(); }
  const poly = (x, c, pts) => { x.fillStyle = c; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill(); };
  function golge(x, cx, cy, rx, ry, a) { // yumuşak temas gölgesi (radyal)
    a = a || .28; x.save(); x.translate(cx, cy); x.scale(1, ry / rx); const g = x.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(14,7,3,${Math.min(.75, a * 2.2)})`); g.addColorStop(.55, `rgba(14,7,3,${a * 1.2})`); g.addColorStop(1, 'rgba(14,7,3,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, rx, 0, 7); x.fill(); x.restore();
  }
  const ahsapDoku = () => Varlik.uret('ahsap', 256, 256, (x, w, h) => { // ahşap damarı: gri tonlu, soft-light ile bindirilir
    const r = Varlik.rnd(5); x.fillStyle = 'rgb(128,128,128)'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 110; i++) { const xx = r() * w, ph = r() * 6, a = .6 + r() * 1.8, dark = r() < .6; x.strokeStyle = dark ? `rgba(40,25,12,${.08 + r() * .16})` : `rgba(235,215,185,${.06 + r() * .1})`; x.lineWidth = .5 + r() * 1.4; x.beginPath(); for (let y = 0; y <= h; y += 8) { const px = xx + a * Math.sin(y * .03 + ph); y ? x.lineTo(px, y) : x.moveTo(px, y); } x.stroke(); }
    for (let k = 0; k < 5; k++) { const cx = r() * w, cy = r() * h; for (let q = 4; q > 0; q--) { x.strokeStyle = `rgba(40,22,10,${.12 + .05 * q})`; x.lineWidth = .8; x.beginPath(); x.ellipse(cx, cy, 2 + q * 2.4, 4 + q * 5, 0, 0, 7); x.stroke(); } }
  });
  const fircaDoku = () => Varlik.uret('firca', 128, 64, (x, w, h) => { // fırçalanmış metal çizgileri
    const r = Varlik.rnd(9); x.fillStyle = 'rgb(128,128,128)'; x.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { const y = r() * h, x0 = r() * w, l = 20 + r() * 80; x.strokeStyle = r() < .5 ? `rgba(255,255,255,${.1 + r() * .22})` : `rgba(20,20,30,${.08 + r() * .16})`; x.lineWidth = .5 + r() * .7; x.beginPath(); x.moveTo(x0, y); x.lineTo(x0 + l, y + (r() - .5) * .8); x.stroke(); }
  });
  function dokuBindir(x, tile, a, mod) { x.save(); x.globalCompositeOperation = mod || 'soft-light'; x.globalAlpha = a; x.fillStyle = x.createPattern(tile, 'repeat'); x.fill(); x.restore(); }
  const KAB_ON = { lv: 0, c: null };
  function odaKabuk(x, lv, saat, t) { // duvarlar, tavan, zemin, süpürgelik, halı, pencere, ışık
    const dk = karanlik(saat), roomImg = Varlik.al('room_interior'), T = evTema(lv);
    if (roomImg) { x.drawImage(roomImg, 0, 0, W, H); return dk; } // hazır oda görseli varsa onu kullan
    if (KAB_ON.lv !== lv) { const c = KAB_ON.c || document.createElement('canvas'); c.width = W * 3; c.height = H * 3; const g = c.getContext('2d'); g.setTransform(3, 0, 0, 3, 0, 0); evKabukCiz(g, lv, { ahsap: ahsapDoku, firca: fircaDoku, doku: dokuBindir, rnd: Varlik.rnd }); KAB_ON.c = c; KAB_ON.lv = lv; } // durağan kabuk bir kez çizilir (js/37t2)
    x.drawImage(KAB_ON.c, 0, 0, W, H);
    // pencere
    const P = A.L.pencere, ph = P.h - 22; x.save(); x.beginPath(); x.rect(P.x, P.y, P.w, ph); x.clip();
    const gece = dk > .6, sg = x.createLinearGradient(0, P.y, 0, P.y + ph); if (gece) { sg.addColorStop(0, '#07051a'); sg.addColorStop(1, '#2b1747'); } else if (dk > 0) { sg.addColorStop(0, '#4a3566'); sg.addColorStop(1, '#e8905f'); } else { sg.addColorStop(0, '#c98a76'); sg.addColorStop(1, '#f5d3a8'); }
    x.fillStyle = sg; x.fillRect(P.x, P.y, P.w, ph);
    if (dk > .3) for (let i = 0; i < 14; i++) { x.fillStyle = `rgba(255,255,255,${(.3 + .5 * Math.abs(Math.sin(t + i))) * dk})`; x.fillRect(P.x + ((i * 37) % P.w), P.y + ((i * 53) % (ph - 20)), 1.6, 1.6); }
    if (gece) { x.fillStyle = '#d8a66a'; x.beginPath(); x.arc(P.x + P.w - 20, P.y + 22, 11, 0, 7); x.fill(); } else { x.fillStyle = 'rgba(255,240,200,.9)'; x.beginPath(); x.arc(P.x + 22, P.y + 56 - 18 * (1 - dk), 10, 0, 7); x.fill(); }
    x.fillStyle = gece ? '#2a1a2a' : '#8a5a4a'; x.beginPath(); x.moveTo(P.x, P.y + ph); x.lineTo(P.x + 20, P.y + ph - 16); x.lineTo(P.x + 44, P.y + ph - 6); x.lineTo(P.x + 62, P.y + ph - 20); x.lineTo(P.x + P.w, P.y + ph - 4); x.lineTo(P.x + P.w, P.y + ph); x.fill(); x.restore();
    x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 6; x.strokeRect(P.x, P.y + .8, P.w, ph); x.strokeStyle = T.cam; x.lineWidth = lv >= 3 ? 4.6 : 4; x.strokeRect(P.x, P.y, P.w, ph); x.beginPath();
    if (lv < 3) { x.moveTo(P.x + P.w / 2, P.y); x.lineTo(P.x + P.w / 2, P.y + ph); x.moveTo(P.x, P.y + ph / 2); x.lineTo(P.x + P.w, P.y + ph / 2); x.stroke(); } // Sv3+: tek parça panoramik cam
    else { x.save(); x.beginPath(); x.rect(P.x + 2, P.y + 2, P.w - 4, ph - 4); x.clip(); x.fillStyle = 'rgba(255,255,255,.13)'; [[8, 16], [32, 6]].forEach(([a, b]) => { x.beginPath(); x.moveTo(P.x + a + 24, P.y); x.lineTo(P.x + a + 24 + b, P.y); x.lineTo(P.x + a + b - 20, P.y + ph); x.lineTo(P.x + a - 20, P.y + ph); x.fill(); }); x.restore(); x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = .8; x.strokeRect(P.x - 1.6, P.y - 1.6, P.w + 3.2, ph + 3.2); }
    rect(x, 'rgba(0,0,0,.3)', P.x - 5, P.y + ph + 4, P.w + 10, 5, 2); rect(x, T.cam, P.x - 6, P.y + ph, P.w + 12, 6, 2); rect(x, 'rgba(255,255,255,.45)', P.x - 5, P.y + ph + .6, P.w + 10, 1.2, .6);
    if (T.perde) { [[P.x - 8, 1], [P.x + P.w + 8, -1]].forEach(([cx, s]) => { x.fillStyle = yg2(cx, 0, cx + s * 18, 0, [T.perde[1], T.perde[0], T.perde[1], T.perde[0]]); x.beginPath(); x.moveTo(cx, P.y - 6); x.lineTo(cx + s * 22, P.y - 6); x.quadraticCurveTo(cx + s * 17, P.y + 40, cx + s * 9, P.y + 56); x.quadraticCurveTo(cx + s * 13, P.y + 70, cx + s * 14, P.y + ph + 4); x.lineTo(cx, P.y + ph + 4); x.closePath(); x.fill(); rect(x, lv >= 4 ? '#f0cd76' : 'rgba(255,255,255,.5)', Math.min(cx, cx + s * 11), P.y + 54, 11, 2.6, 1); });
      rect(x, yg2(0, P.y - 9, 0, P.y - 5, [T.lamba[0], T.lamba[1]]), P.x - 12, P.y - 9, P.w + 24, 3.4, 1.7); }
    if (window.__denge && __denge.asama().zirve >= 8) { // Sığınak ödülü: pencere üstü duvar saati (oyun saati)
      const cx = P.x + P.w / 2, cy = P.y - 18, hh = (saat % 24 + 24) % 24; x.save(); x.fillStyle = '#1b1426'; x.beginPath(); x.arc(cx, cy, 14, 0, 7); x.fill(); x.strokeStyle = '#c9a25a'; x.lineWidth = 2.4; x.stroke(); x.fillStyle = '#efe3c9'; x.beginPath(); x.arc(cx, cy, 11.2, 0, 7); x.fill();
      x.strokeStyle = '#6b5a45'; x.lineWidth = 1; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; x.beginPath(); x.moveTo(cx + Math.sin(a) * 9, cy - Math.cos(a) * 9); x.lineTo(cx + Math.sin(a) * 10.6, cy - Math.cos(a) * 10.6); x.stroke(); }
      x.strokeStyle = '#2a1d12'; x.lineCap = 'round'; const ah = (hh % 12) / 12 * Math.PI * 2, am = (hh % 1) * Math.PI * 2; x.lineWidth = 2.2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.sin(ah) * 5.6, cy - Math.cos(ah) * 5.6); x.stroke(); x.lineWidth = 1.4; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.sin(am) * 8.4, cy - Math.cos(am) * 8.4); x.stroke(); x.restore(); }
    // EV GELİŞİMİ: malzeme ve renkler evTema(lv)'den (js/37t2); burada seviyeye özel ekler: Sv3 yaşam destek monitörü, Sv3+ LED şerit, Sv5 hologram atom (minibar üstünde)
    if (lv >= 3) { x.save(); x.translate(117, 104); x.scale(.52, .52); x.fillStyle = "#1c2230"; x.beginPath(); x.roundRect(0, 0, 64, 40, 5); x.fill(); x.strokeStyle = '#59636f'; x.lineWidth = 2; x.stroke(); x.fillStyle = '#07161a'; x.fillRect(4, 4, 56, 32); x.strokeStyle = '#5eead4'; x.lineWidth = 1.4; x.beginPath(); for (let i = 0; i <= 28; i++) { const px = 6 + i * 1.8, py = 20 + Math.sin(i * .7 + t * 3) * 7 * (i % 7 === 3 ? 1.6 : 1); i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); x.fillStyle = '#34d399'; x.fillRect(6, 7, 14, 2); x.fillStyle = 'rgba(94,234,212,.5)'; x.fillRect(6, 30, 30, 1.5); x.restore(); } // Sv3: yaşam destek monitörü
    if (T.led) { const pu = .7 + .2 * Math.sin(t * 1.6); x.save(); x.strokeStyle = `rgba(${T.led},${pu})`; x.lineWidth = 2.2; x.shadowColor = `rgb(${T.led})`; x.shadowBlur = 9; x.beginPath(); x.moveTo(42, 22); x.lineTo(348, 22); if (lv >= 4) { x.moveTo(42, 22); x.lineTo(4, 3); x.moveTo(348, 22); x.lineTo(386, 3); } x.stroke(); x.restore();
      x.save(); x.globalCompositeOperation = 'lighter'; const lg = x.createLinearGradient(0, 22, 0, 110); lg.addColorStop(0, `rgba(${T.led},${.2 * pu})`); lg.addColorStop(1, `rgba(${T.led},0)`); x.fillStyle = lg; x.fillRect(40, 22, 310, 90); x.restore(); }
    if (turbLv() > 0) { x.save(); x.fillStyle = 'rgba(10,8,30,.62)'; x.beginPath(); x.roundRect(10, 10, 132, 22, 11); x.fill(); x.fillStyle = Math.sin(t * 3) > 0 ? '#fde047' : '#facc15'; x.font = '700 12px Figtree,system-ui'; x.textAlign = 'left'; x.fillText('⚡ Türbin elektriği', 20, 25); x.restore(); }
    return dk;
  }
  const yg2 = (x0, y0, x1, y1, st) => { const g = A.cx.createLinearGradient(x0, y0, x1, y1); st.forEach((c, i) => g.addColorStop(i / (st.length - 1), c)); return g; };
  /* reçete kartı: element dolabı açıkken karakterin elinde (duvarda ayrı tahta yok) */
  function receteElde(x, a, sc) {
    x.save(); x.translate(a.x + 12.5 * sc, a.y - 25 * sc); x.rotate(.07); golge(x, 1, 25, 15, 3, .25); rect(x, '#9a6b3c', -15, -21, 30, 42, 3); rect(x, '#fbf3dc', -12.5, -17, 25, 35.5, 1.5); rect(x, '#8b97a8', -6, -23.5, 12, 6, 2); rect(x, '#dbe3ee', -5, -23, 10, 1.6, .8);
    [['#e8b93c', '#c94a4a'], ['#7b5cf0', '#e8b93c'], ['#3fae5a', '#d946a8'], ['#3fa9d8', '#c94a4a']].forEach(([p, q], i) => { const y = -13 + i * 7.6; rect(x, p, -10.5, y, 5, 5, 1.2); rect(x, q, -4, y, 5, 5, 1.2); rect(x, '#7a6a4c', 3.5, y + 1.7, 7, 1.7, .8); });
    x.fillStyle = '#343b48'; x.beginPath(); x.ellipse(-13.5, 9, 5, 3.8, .3, 0, 7); x.fill(); rect(x, '#4a5364', -13, 5.2, 7, 2.8, 1.4); rect(x, '#4a5364', -13, 8.8, 6, 2.8, 1.4); x.restore();
  }
  /* zamanı gelmemiş eşya çizilmez: kapalı(k) boş bir kırpma alanı açar, x.restore() kapatır */
  const perde = (x, k) => { x.save(); if (!varGor(k)) { x.beginPath(); x.rect(0, 0, 0, 0); x.clip(); } };
  function odaCiz(x, ts) {
    A.cx = x;
    senk(); const e = E(), lv = A.lv = evLv(), T = evTema(lv), L = A.L, t = ts / 1000, saat = A.uyku ? A.uyku.s0 + A.uyku.h * cl(A.uyku.p, 0, 1) : e.saat, dk = odaKabuk(x, lv, saat, t);
    // pencere önü: deneme kutusu
    perde(x, 'pencere'); const P = L.pencere, by = P.y + P.h - 22; rect(x, '#6b4a2a', P.x + 14, by - 8, P.w - 28, 12, 3); rect(x, '#3b2414', P.x + 16, by - 10, P.w - 32, 5, 2);
    e.kutu.slice(0, 1).filter(Boolean).forEach(k => { const oran = cl(k.buy / k.gerek, 0, 1), h = 4 + oran * 22; x.strokeStyle = oran >= 1 ? '#86efac' : '#4ade80'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(P.x + P.w / 2, by - 10); x.quadraticCurveTo(P.x + P.w / 2 + Math.sin(t) * 2, by - 10 - h * .6, P.x + P.w / 2 + 2, by - 10 - h); x.stroke(); if (oran >= 1) { x.fillStyle = '#f87171'; x.beginPath(); x.arc(P.x + P.w / 2 + 2, by - 12 - h, 4, 0, 7); x.fill(); } else { x.fillStyle = '#4ade80'; x.beginPath(); x.ellipse(P.x + P.w / 2 + 6, by - 10 - h * .6, 6, 3, .5, 0, 7); x.fill(); } });
    x.restore(); perde(x, 'raf');
    // erzak deposu (duvar rafı)
    const F = L.raf; [F.y + 36, F.y + 90].forEach(yy => { rect(x, 'rgba(0,0,0,.28)', F.x, yy + 3, F.w, 5, 2); rect(x, yg2(0, yy, 0, yy + 6, T.raf), F.x, yy, F.w, 6, 2); rect(x, 'rgba(255,255,255,.35)', F.x + 1, yy, F.w - 2, 1, .5); if (T.led) { x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = yg2(0, yy + 6, 0, yy + 22, [`rgba(${T.led},${lv === 4 ? .22 : .4})`, `rgba(${T.led},0)`]); x.fillRect(F.x, yy + 6, F.w, 16); x.restore(); } });
    for (let i = 0; i < ERZAK_BASLA; i++) { const var_ = i < e.erzak, cx = F.x + 5 + (i % 3) * 17, cy = i < 3 ? F.y + 36 : F.y + 90; if (var_) { const kc = T.erzak[i % 3];
        if (lv < 3) { rect(x, kc, cx, cy - 24, 13, 24, 2); if (lv > 1) { rect(x, 'rgba(255,255,255,.28)', cx + 1.4, cy - 23, 2, 22, 1); rect(x, 'rgba(0,0,0,.22)', cx, cy - 24, 13, 3.4, 1.5); } rect(x, '#e8e0cf', cx + 1, cy - 15, 11, 7, 1); }
        else { rect(x, 'rgba(225,240,250,.32)', cx, cy - 21, 13, 21, 3.4); rect(x, kc, cx + 1.4, cy - 15, 10.2, 13.6, 2.4); rect(x, 'rgba(255,255,255,.6)', cx + 2.4, cy - 19, 1.7, 15, .8); x.strokeStyle = 'rgba(240,248,255,.8)'; x.lineWidth = .8; x.beginPath(); x.roundRect(cx, cy - 21, 13, 21, 3.4); x.stroke(); rect(x, yg2(0, cy - 25, 0, cy - 20, T.lamba), cx + .6, cy - 25, 11.8, 4.6, 1.6); } } else { x.strokeStyle = 'rgba(255,255,255,.14)'; x.setLineDash([2, 3]); x.strokeRect(cx, cy - 24, 13, 24); x.setLineDash([]); } }
    if (lv >= 2) { rect(x, yg2(0, F.y + 4, 0, F.y + 9, T.raf), F.x, F.y + 4, F.w, 5, 2); // raf üstü: saksıda filiz + element numune küresi
      const px = F.x + 13, py = F.y + 4; x.lineCap = 'round'; [[-6, -13], [-3, -17], [2, -18], [6, -13]].forEach(([a, b], i) => { x.strokeStyle = i % 2 ? '#3f9a55' : '#62bd74'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(px, py - 7); x.quadraticCurveTo(px + a * .3, py + b * .8, px + a, py + b); x.stroke(); }); x.fillStyle = yg2(px - 6, 0, px + 6, 0, T.lamba); x.beginPath(); x.moveTo(px - 6, py - 8); x.lineTo(px + 6, py - 8); x.lineTo(px + 4.4, py); x.lineTo(px - 4.4, py); x.closePath(); x.fill();
      const kx = F.x + 40, kg = x.createRadialGradient(kx - 2, py - 11, .5, kx, py - 9, 7); kg.addColorStop(0, '#fff'); kg.addColorStop(.35, T.erzak[2]); kg.addColorStop(1, 'rgba(20,20,40,.75)'); x.fillStyle = kg; x.beginPath(); x.arc(kx, py - 9, 6.6, 0, 7); x.fill(); rect(x, yg2(0, py - 3, 0, py, T.lamba), kx - 5, py - 3, 10, 3, 1); }
    x.restore(); perde(x, 'buluntu');
    // buluntu rafı: arazide bulunan eşyalar (2 kat × 4 göz), çantada eşya varsa kırmızı nokta
    { const R = L.buluntu, D0 = window.__esya.raf(); [R.y + 26, R.y + 55].forEach((yy, k) => {
        rect(x, 'rgba(0,0,0,.3)', R.x + 1, yy + 4, R.w, 4, 2); [R.x + 9, R.x + R.w - 13].forEach(a => rect(x, '#4a5364', a, yy + 2, 4, 6, 1)); rect(x, yg2(0, yy, 0, yy + 5, T.raf), R.x, yy, R.w, 5, 1.5); rect(x, 'rgba(255,255,255,.3)', R.x + 1, yy, R.w - 2, 1, .5);
        for (let i = 0; i < 4; i++) { const q = D0[k * 4 + i], gx = R.x + 15 + i * 25; if (!q) continue; golge(x, gx, yy + .5, 9, 1.6, .35); x.save(); x.translate(gx, yy); x.scale(1.02, 1.02); window.__esya.ciz(x, q.id); x.restore(); } });
      if (window.__esya.liste().some(q => q.d === 'canta')) { x.fillStyle = '#ef4444'; x.beginPath(); x.arc(R.x - 1, R.y + 5, 4.5 + .7 * Math.sin(t * 5), 0, 7); x.fill(); x.strokeStyle = 'rgba(10,8,20,.85)'; x.lineWidth = 1.6; x.stroke(); } }
    x.restore();
    // element dolabı (duvara yaslı, cam tüplü)
    const D = L.dolap; golge(x, D.x + D.w / 2 + 3, D.y + D.h + 1, D.w * .66, 6, .4); rect(x, yg2(D.x, 0, D.x + D.w, 0, T.dolap), D.x, D.y, D.w, D.h, 5); { x.beginPath(); x.roundRect(D.x, D.y, D.w, D.h, 5); dokuBindir(x, fircaDoku(), .5, 'overlay'); }
    rect(x, 'rgba(255,255,255,.4)', D.x + 2, D.y + .8, D.w - 4, 1.2, .6); rect(x, 'rgba(255,255,255,.18)', D.x + .8, D.y + 3, 1.2, D.h - 8, .6); rect(x, 'rgba(0,0,0,.4)', D.x + D.w - 2, D.y + 3, 1.4, D.h - 6, .7);
    rect(x, '#06090f', D.x + 5, D.y + 8, D.w - 10, D.h - 16, 3); rect(x, `rgba(${T.dolapL},.9)`, D.x + 8, D.y + 5, D.w - 16, 1.6, .8); { x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = `rgba(${T.dolapL},.18)`; x.fillRect(D.x + 8, D.y + 6, D.w - 16, 5); if (lv >= 3) { x.fillStyle = yg2(0, D.y + 8, 0, D.y + D.h - 8, [`rgba(${T.dolapL},.26)`, `rgba(${T.dolapL},.05)`, `rgba(${T.dolapL},.2)`]); x.fillRect(D.x + 5, D.y + 8, D.w - 10, D.h - 16); } x.restore(); }
    if (lv >= 4) { x.strokeStyle = T.dolapK; x.lineWidth = 1.4; x.beginPath(); x.roundRect(D.x + 1.2, D.y + 1.2, D.w - 2.4, D.h - 2.4, 4.4); x.stroke(); }
    const els = ['H', 'C', 'O', 'N', 'P', 'K']; els.forEach((s2, i) => { const n = e.dolap[s2] || 0, cx = D.x + 17 + (i % 3) * 16, cy = D.y + 16 + Math.floor(i / 3) * 68, h = n > 0 ? 8 + Math.min(34, n * 3) : 0, col = (ELEMENTLER[s2] || {}).orta || '#8bd';
      rect(x, '#9aa7b8', cx - 4.5, cy - 3, 9, 3, 1.2); rect(x, 'rgba(190,225,245,.2)', cx - 4.5, cy, 9, 48, 4.5); if (h) { rect(x, col, cx - 3.6, cy + 47 - h, 7.2, h, 3.6); rect(x, 'rgba(255,255,255,.45)', cx - 2.2, cy + 49 - h, 1.6, Math.max(2, h - 6), .8); } x.strokeStyle = 'rgba(220,240,255,.85)'; x.lineWidth = 1; x.beginPath(); x.roundRect(cx - 4.5, cy, 9, 48, 4.5); x.stroke(); rect(x, '#e2e8f0', cx - 5.5, cy + 53, 11, 8, 1.6); x.fillStyle = '#0b1220'; x.font = '800 7px Figtree'; x.textAlign = 'center'; x.fillText(s2, cx, cy + 59.6); });
    x.fillStyle = 'rgba(255,255,255,.1)'; x.beginPath(); x.moveTo(D.x + 7, D.y + 10); x.lineTo(D.x + 30, D.y + 10); x.lineTo(D.x + 7, D.y + 66); x.closePath(); x.fill(); x.strokeStyle = T.dolapK; x.lineWidth = 1; x.strokeRect(D.x + 5.5, D.y + 8.5, D.w - 11, D.h - 17); rect(x, '#c0c8d6', D.x + D.w - 9, D.y + D.h / 2 - 8, 2.6, 16, 1.3);
    if (window.pinDockCiz && varGor('sarj')) { try { window.pinDockCiz(x, L.sarj, ts); } catch (er) { hataKaydi(er, 'pin-dock'); } }
    // duşakabin: metal çerçeve, buzlu cam kapı, yağmurlama başlığı; duş sırasında su damlaları + buhar
    if (dusGor() && !dusKur()) { const D = L.dus, cx = D.x + D.w / 2, cy = D.y + D.h / 2; x.save(); x.setLineDash([5, 4]); x.strokeStyle = 'rgba(190,215,240,.65)'; x.lineWidth = 1.5; x.strokeRect(D.x, D.y, D.w, D.h - 4); x.setLineDash([]); x.fillStyle = 'rgba(15,23,42,.55)'; x.beginPath(); x.arc(cx, cy, 13, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(cx - 6, cy); x.lineTo(cx + 6, cy); x.moveTo(cx, cy - 6); x.lineTo(cx, cy + 6); x.stroke(); x.restore(); }
    if (dusGor() && dusKur()) { const D = L.dus, su = E().su | 0, don = A.dus && performance.now() - A.dus < DUS_MS; golge(x, D.x + D.w / 2, D.y + D.h - 1, D.w * .62, 4);
      rect(x, yg2(D.x, 0, D.x + D.w, 0, T.dus), D.x - 3, D.y - 4, D.w + 6, D.h + 4, 3);
      rect(x, yg2(0, D.y, 0, D.y + D.h, ['rgba(160,205,235,.55)', 'rgba(110,170,215,.38)']), D.x, D.y, D.w, D.h - 4, 2);
      if (don) { const cx = D.x + D.w / 2, by = D.y + D.h - 10, sw = Math.sin(ts / 500) * 1.2; x.save(); x.filter = 'blur(2.6px)'; x.fillStyle = '#d9a07c';
        x.beginPath(); x.arc(cx + sw * .3, D.y + 20, 7, 0, 7); x.fill(); x.fillRect(cx - 2.5, D.y + 25, 5, 5);
        x.beginPath(); x.roundRect(cx - 11 + sw * .3, D.y + 29, 22, 32, 8); x.fill();
        x.beginPath(); x.roundRect(cx - 15, D.y + 31, 5, 28, 3); x.fill(); x.beginPath(); x.roundRect(cx + 10, D.y + 31, 5, 28, 3); x.fill();
        x.beginPath(); x.roundRect(cx - 9, D.y + 58, 8, by - D.y - 58, 3); x.fill(); x.beginPath(); x.roundRect(cx + 1, D.y + 58, 8, by - D.y - 58, 3); x.fill(); x.restore();
        rect(x, 'rgba(200,225,245,.38)', D.x, D.y, D.w, D.h - 4, 2); }
      rect(x, 'rgba(255,255,255,.28)', D.x + 6, D.y + 6, 4, D.h - 18, 2); rect(x, 'rgba(255,255,255,.14)', D.x + 14, D.y + 6, 2, D.h - 18, 1);
      rect(x, '#4b5160', D.x + D.w / 2 - 9, D.y + 4, 18, 4, 2); rect(x, '#6b7384', D.x + D.w / 2 - 1, D.y - 4, 2, 8, 1);
      rect(x, '#2b303c', D.x + 3, D.y + D.h - 8, D.w - 6, 4, 2);
      if (T.led) { x.save(); x.shadowColor = `rgb(${T.led})`; x.shadowBlur = 6; rect(x, `rgba(${T.led},.95)`, D.x + 5, D.y + 1, D.w - 10, 1.6, .8); x.restore(); [[D.x + 3, 0], [D.x + D.w - 8, 1]].forEach(([a]) => rect(x, yg2(0, D.y + 60, 0, D.y + 84, T.lamba), a + 1.5, D.y + 60, 2.4, 22, 1.2)); }
      rect(x, panelVar() ? '#fbbf24' : '#64748b', D.x + D.w - 11, D.y + 40, 5, 5, 2.5); rect(x, su >= 10 ? '#38bdf8' : '#64748b', D.x + D.w - 11, D.y + 50, 5, 5, 2.5);
      if (don) { x.save(); x.strokeStyle = 'rgba(190,230,255,.85)'; x.lineWidth = 1.2; for (let i = 0; i < 14; i++) { const px = D.x + 6 + (i * 37 % (D.w - 12)), ph = ((ts / 380 + i * .17) % 1); x.beginPath(); x.moveTo(px, D.y + 10 + ph * (D.h - 30)); x.lineTo(px, D.y + 16 + ph * (D.h - 30)); x.stroke(); } x.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(D.x + 12 + i * 12, D.y + 20 - ((ts / 20 + i * 30) % 40) + 20, 9 + i * 2, 0, 7); x.fill(); } x.restore(); } }
    // minibar: ilk hasattan itibaren pencerenin altında (içindeki sebze sayısı rozette)
    { const B = L.minibar, nb = topla(E().sebze || {}) + (E().icS | 0); golge(x, B.x + B.w / 2, 251, B.w * .62, 4); rect(x, yg2(B.x, 0, B.x + B.w, 0, T.mini), B.x, B.y, B.w, B.h, 4); rect(x, 'rgba(255,255,255,.5)', B.x + 2, B.y + .8, B.w - 4, 1.2, .6); if (lv === 3) { x.beginPath(); x.roundRect(B.x, B.y, B.w, B.h, 4); dokuBindir(x, fircaDoku(), .5, 'overlay'); } rect(x, 'rgba(0,0,0,.18)', B.x + 3, B.y + 20, B.w - 6, 1.6, 1);
      if (lv >= 4) { rect(x, '#0a1420', B.x + 4, B.y + 24, B.w - 15, 29, 2.4); rect(x, yg2(0, B.y + 24, 0, B.y + 53, [`rgba(${T.dolapL},.6)`, `rgba(${T.dolapL},.14)`]), B.x + 5, B.y + 25, B.w - 17, 27, 2); [33, 43].forEach(q => rect(x, 'rgba(255,255,255,.55)', B.x + 5, B.y + q, B.w - 17, 1, .5)); x.strokeStyle = T.miniK; x.lineWidth = 1; x.beginPath(); x.roundRect(B.x + 4, B.y + 24, B.w - 15, 29, 2.4); x.stroke(); } // cam kapak, içten aydınlatma
      if (lv >= 3) { rect(x, '#07161a', B.x + 14, B.y + 6, 13, 8, 1.6); x.fillStyle = '#7dd3fc'; x.font = '800 6px Figtree,system-ui'; x.textAlign = 'center'; x.fillText('4°', B.x + 20.5, B.y + 12.2); }
      rect(x, T.miniK, B.x + B.w - 8, B.y + 7, 2.6, 10, 1); rect(x, T.miniK, B.x + B.w - 8, B.y + 26, 2.6, 18, 1); rect(x, nb > 0 ? '#4ade80' : '#64748b', B.x + 6, B.y + 6, 5, 3, 1.5);
      if (nb > 0) { x.fillStyle = '#16a34a'; x.beginPath(); x.arc(B.x + 10, B.y + 38, 8, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '800 10px Figtree,system-ui'; x.textAlign = 'center'; x.fillText(String(nb), B.x + 10, B.y + 41.5); } }
    if (lv >= 5) { const hx = 233, hy = 173, r = 13; x.save(); x.translate(hx, hy); rect(x, '#d9ac4a', -8, 16, 16, 3, 1.5); x.globalAlpha = .9; x.fillStyle = 'rgba(125,211,252,.16)'; x.beginPath(); x.moveTo(-6, 16); x.lineTo(6, 16); x.lineTo(r, 2); x.lineTo(-r, 2); x.closePath(); x.fill(); // hologram atom
      x.strokeStyle = '#7dd3fc'; x.lineWidth = 1.3; for (let i = 0; i < 3; i++) { x.save(); x.rotate(i * Math.PI / 3 + t * .7); x.beginPath(); x.ellipse(0, 0, r, r * .38, 0, 0, 7); x.stroke(); x.restore(); }
      x.fillStyle = '#fde68a'; x.beginPath(); x.arc(0, 0, 3, 0, 7); x.fill(); for (let i = 0; i < 3; i++) { const a2 = t * 1.6 + i * 2.1; x.fillStyle = '#e0f2fe'; x.beginPath(); x.arc(Math.cos(a2) * r, Math.sin(a2) * r * .38, 1.8, 0, 7); x.fill(); } x.restore(); }
    perde(x, 'mutfak');
    // mutfak: tezgâh, ocak, çaydanlık, dolap kapakları
    const M = L.mutfak; golge(x, M.x + M.w / 2, 251, M.w * .6, 5); rect(x, T.govde, M.x, M.y + 28, M.w, 56, 3); rect(x, yg2(0, M.y + 22, 0, M.y + 31, T.tezgah), M.x - 3, M.y + 22, M.w + 6, 9, 2);
    if (lv >= 4) { x.save(); x.beginPath(); x.rect(M.x - 3, M.y + 22, M.w + 6, 9); x.clip(); x.strokeStyle = lv >= 5 ? 'rgba(240,205,118,.7)' : 'rgba(120,115,125,.5)'; x.lineWidth = .8; [4, 26, 47, 70].forEach((q, i) => { x.beginPath(); x.moveTo(M.x + q, M.y + 21); x.quadraticCurveTo(M.x + q + 9, M.y + 25 + i % 2 * 3, M.x + q + 13, M.y + 32); x.stroke(); }); x.restore(); } // mermer damarı
    if (lv < 3) rect(x, T.ocak, M.x + 8, M.y + 10, 44, 12, 3); else { rect(x, T.ocak, M.x + 7, M.y + 15, 46, 7.4, 2); rect(x, 'rgba(255,255,255,.4)', M.x + 8, M.y + 15.2, 44, .9, .4); rect(x, `rgba(${T.led},.9)`, M.x + 25, M.y + 20, 10, 1.2, .6); } // Sv3+: cam yüzeyli ocak
    for (let i = 0; i < 2; i++) { x.fillStyle = (A.pisir || pisiyorMu()) ? `rgba(255,${120 + i * 50},40,${.6 + .4 * Math.sin(t * 8 + i)})` : lv < 3 ? '#555' : '#2c3444'; x.beginPath(); x.ellipse(M.x + 20 + i * 22, M.y + (lv < 3 ? 16 : 17.4), 8, lv < 3 ? 2.6 : 1.7, 0, 0, 7); x.fill(); if (lv >= 3) { x.strokeStyle = `rgba(${T.led},.75)`; x.lineWidth = .8; x.stroke(); } }
    rect(x, lv < 2 ? '#3a3340' : yg2(M.x + 58, 0, M.x + 80, 0, T.sand), M.x + 58, M.y + 6, 22, 16, 3); rect(x, lv < 2 ? '#d1d5db' : T.kulp, M.x + 60, M.y + 4, 18, 4, 2);
    if (A.pisir || pisiyorMu()) { x.fillStyle = 'rgba(255,255,255,.65)'; for (let i = 0; i < 4; i++) { const r = ((t * .8 + i / 4) % 1); x.globalAlpha = 1 - r; x.beginPath(); x.arc(M.x + 22 + Math.sin(t * 2 + i) * 6, M.y + 4 - r * 40, 4 + r * 6, 0, 7); x.fill(); } x.globalAlpha = 1; }
    [M.x + 5, M.x + 45].forEach(a => { rect(x, T.kapak, a, M.y + 38, 36, 42, 3); if (lv >= 2) { x.strokeStyle = 'rgba(0,0,0,.28)'; x.lineWidth = 1; x.strokeRect(a + 4.5, M.y + 43.5, 27, 31); x.strokeStyle = 'rgba(255,255,255,.28)'; x.strokeRect(a + 5.5, M.y + 44.5, 27, 31); } }); rect(x, T.kulp, M.x + 38, M.y + 52, 3, 10, 1); rect(x, T.kulp, M.x + 45, M.y + 52, 3, 10, 1);
    if (T.led) { x.save(); x.globalCompositeOperation = 'lighter'; rect(x, `rgba(${T.led},.9)`, M.x + 2, M.y + 31.4, M.w - 4, 1.4, .7); x.fillStyle = yg2(0, M.y + 32, 0, M.y + 52, [`rgba(${T.led},.4)`, `rgba(${T.led},0)`]); x.fillRect(M.x, M.y + 32, M.w, 20); x.restore(); } // tezgâh altı ışık
    { const fk = fircaDoku(); x.beginPath(); x.rect(M.x - 3, M.y + 22, M.w + 6, 9); dokuBindir(x, fk, .8, 'overlay'); x.beginPath(); x.rect(M.x + 8, M.y + 10, 44, 12); dokuBindir(x, fk, .5, 'overlay'); x.beginPath(); x.rect(M.x + 5, M.y + 38, 36, 42); dokuBindir(x, fk, .35, 'overlay'); x.beginPath(); x.rect(M.x + 45, M.y + 38, 36, 42); dokuBindir(x, fk, .35, 'overlay'); rect(x, 'rgba(255,255,255,.28)', M.x - 3, M.y + 22, M.w + 6, 1.5, 1); }
    x.restore(); perde(x, 'yatak');
    // yatak: sade tek kişilik — metal çerçeve, şilte, tek yastık, şilteyi tamamen örten battaniye
    const Y = L.yatak, uy = A.uyku || A.yatakta || uykuAktif(), yg = (x0, y0, x1, y1, st) => { const g = x.createLinearGradient(x0, y0, x1, y1); st.forEach((c, i) => g.addColorStop(i / (st.length - 1), c)); return g; };
    const yol = (pts, f) => { x.fillStyle = f; x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.closePath(); x.fill(); };
    const kb = T.yorgan, kb2 = T.kat, yL = T.led || '120,225,255', br = uy ? Math.sin(t * 1.6) * 1.2 : 0;
    x.save(); x.filter = 'blur(5px)'; rect(x, 'rgba(0,0,0,.45)', 12, 368, 132, 20, 10); x.restore(); golge(x, 76, 388, 80, 8, .34);
    rect(x, yg(0, 358, 0, 382, T.cer), 10, 358, 130, 22, 5);                                                // çerçeve (ön yüz)
    { x.beginPath(); x.roundRect(10, 358, 130, 22, 5); dokuBindir(x, fircaDoku(), .55, 'overlay'); }
    rect(x, 'rgba(255,255,255,.55)', 12, 359, 126, 1.6, 1); if (lv !== 2) { rect(x, `rgba(${yL},.85)`, 16, 378, 118, 1.6, .8); x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = `rgba(${yL},.2)`; x.fillRect(16, 380, 118, 6); if (lv >= 3) { x.filter = 'blur(4px)'; x.fillStyle = `rgba(${yL},.42)`; x.fillRect(16, 383, 122, 9); } x.restore(); } rect(x, 'rgba(0,0,0,.28)', 14, 377, 122, 2.4, 1);
    rect(x, '#2a3140', 14, 380, 7, 8, 2); rect(x, '#2a3140', 129, 380, 7, 8, 2);                                                          // ayaklar
    rect(x, yg(130, 0, 146, 0, [T.cer[0], T.cer[2]]), 132, 326, 11, 54, 4);                                                           // ayak ucu
    rect(x, '#10141c', 2, 296, 20, 92, 6); rect(x, yg(4, 0, 21, 0, T.bas), 4, 298, 16, 88, 5); if (lv === 2) [312, 326, 340, 354, 368].forEach(q => rect(x, 'rgba(0,0,0,.25)', 5, q, 14, 1.4, .7));
    if (lv >= 4) { x.strokeStyle = '#f0cd76'; x.lineWidth = 1.4; x.beginPath(); x.roundRect(4, 298, 16, 88, 5); x.stroke(); for (let q = 0; q < 5; q++) { x.strokeStyle = 'rgba(0,0,0,.28)'; x.lineWidth = 1; x.beginPath(); x.moveTo(5, 306 + q * 16); x.lineTo(19, 316 + q * 16); x.moveTo(19, 306 + q * 16); x.lineTo(5, 316 + q * 16); x.stroke(); x.fillStyle = '#f0cd76'; x.beginPath(); x.arc(12, 311 + q * 16, 1.4, 0, 7); x.fill(); } } // kapitone başlık
    if (lv === 3) rect(x, `rgba(${T.led},.95)`, 16.6, 304, 1.8, 76, .9);                          // başlık
    yol([22, 320, 131, 320, 139, 358, 14, 358], yg(0, 320, 0, 358, T.silte));                                            // şilte üstü
    rect(x, yg(0, 351, 0, 365, [T.silte[1], lv > 1 ? T.silte[0] : '#2e3646']), 14, 352, 126, 13, 5);                                                           // şilte kenarı
    { const px = 24, py = 328, pw = 24, ph = 21;                                                                                         // tek yastık: küçük, dolgun, kareye yakın
      x.save(); x.fillStyle = 'rgba(0,0,0,.16)'; x.beginPath(); x.ellipse(px + pw / 2 + 1, py + ph + .5, pw / 2, 2.6, 0, 0, 7); x.fill();
      const g = x.createRadialGradient(px + pw * .4, py + ph * .35, 2, px + pw / 2, py + ph / 2, pw * .75); g.addColorStop(0, '#fbfcff'); g.addColorStop(.7, '#dde2ec'); g.addColorStop(1, '#b4bccb'); x.fillStyle = g;
      x.beginPath(); x.moveTo(px + 3, py + 1); x.quadraticCurveTo(px + pw / 2, py - 2.5, px + pw - 3, py + 1); x.quadraticCurveTo(px + pw + 1.5, py + ph / 2, px + pw - 3, py + ph - 1); x.quadraticCurveTo(px + pw / 2, py + ph + 2.5, px + 3, py + ph - 1); x.quadraticCurveTo(px - 1.5, py + ph / 2, px + 3, py + 1); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(90,100,125,.45)'; x.lineWidth = 1; x.stroke(); x.strokeStyle = 'rgba(90,100,125,.3)'; [[px + 3, py + 1, px + 7, py + 5], [px + pw - 3, py + 1, px + pw - 7, py + 5], [px + 3, py + ph - 1, px + 7, py + ph - 5], [px + pw - 3, py + ph - 1, px + pw - 7, py + ph - 5]].forEach(l => { x.beginPath(); x.moveTo(l[0], l[1]); x.lineTo(l[2], l[3]); x.stroke(); }); x.restore(); }
    yol([56, 320 - br, 131, 320 - br, 140, 360, 49, 360], yg(0, 320, 0, 360, kb));                                                     // battaniye
    x.save(); x.beginPath(); x.moveTo(56, 320 - br); x.lineTo(131, 320 - br); x.lineTo(140, 360); x.lineTo(49, 360); x.closePath(); x.clip();
    x.lineWidth = 1.2; for (let j = 0; j < 4; j++) { x.strokeStyle = 'rgba(0,0,0,.2)'; x.beginPath(); x.moveTo(50, 336 + j * 6.5); x.quadraticCurveTo(95, 338 + j * 6.5, 142, 336 + j * 6.5); x.stroke(); }
    if (lv === 2) { x.strokeStyle = 'rgba(241,228,200,.6)'; x.lineWidth = 2.2; [70, 88, 106, 124].forEach(q => { x.beginPath(); x.moveTo(q, 320 - br); x.lineTo(q - 3 + (q - 95) * .12, 360); x.stroke(); }); } // çizgili dokuma
    if (lv === 3) { x.strokeStyle = 'rgba(94,234,212,.65)'; x.lineWidth = 1.3; [342, 346].forEach(q => { x.beginPath(); x.moveTo(48, q); x.lineTo(142, q); x.stroke(); }); }
    if (lv === 4) { x.strokeStyle = 'rgba(246,234,208,.42)'; x.lineWidth = .9; for (let q = -3; q < 10; q++) { x.beginPath(); x.moveTo(40 + q * 13, 332); x.lineTo(66 + q * 13, 360); x.moveTo(66 + q * 13, 332); x.lineTo(40 + q * 13, 360); x.stroke(); } } // kapitone yorgan
    if (lv === 5) for (let q = 0; q < 16; q++) { x.fillStyle = q % 4 ? 'rgba(255,255,255,.8)' : '#f3d27a'; x.globalAlpha = .5 + .4 * Math.sin(t * 1.4 + q); x.beginPath(); x.arc(58 + q * 31 % 78, 335 + q * 13 % 22, q % 4 ? .9 : 1.5, 0, 7); x.fill(); x.globalAlpha = 1; } // yıldızlı yorgan
    x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.moveTo(56, 320); x.lineTo(90, 320); x.lineTo(74, 360); x.lineTo(49, 360); x.closePath(); x.fill(); x.restore();
    yol([55, 320 - br, 131, 320 - br, 134, 331 - br, 54, 331 - br], yg(0, 320, 0, 331, [kb2, kb[0]])); rect(x, 'rgba(0,0,0,.3)', 54, 330.5 - br, 80, 2.4, 1);   // katlı üst kenar
    rect(x, yg(0, 356, 0, 372, [kb[1], kb[2]]), 49, 357, 92, 13, 6);                                                                    // sarkıt
    if (uy) { rect(x, '#e8c9a0', 28, 331, 14, 13, 6.5); rect(x, '#3b2a1a', 28, 330, 14, 6, 3); rect(x, yg(0, 326, 0, 362, kb), 40, 326 - br, 99, 34, 11); rect(x, kb[2], 40, 356, 99, 8, 5); x.fillStyle = '#fde68a'; x.font = '800 14px Figtree'; x.textAlign = 'center'; if (A.uyku || uykuAktif()) for (let i = 0; i < 3; i++) { x.globalAlpha = .4 + .6 * Math.abs(Math.sin(t * 2 + i)); x.fillText('z', 52 + i * 12, 312 - i * 12 - (t * 8 % 6)); } x.globalAlpha = 1; }
    x.restore(); if (varGor('tup')) tupCiz(x, ts);
    // avatar ve laboratuvar tezgâhı (derinlik sırası)
    { const hk = Object.keys(L).filter(hotGor).join() + (dusKur() ? 1 : 0); if (A.hk !== hk) { A.hk = hk; obKur(); hsKur(); parlat(); } } // duş sonradan görünür olunca dokunma düğmesi de oluşsun
    mutKontrol(); sofrayaGit(); if (A.pk === 'mutfak' && !A.yeme && Date.now() - A.pkT > 3000 && (mut().pis || A.pkS !== E().gaz.depo)) { const sh0 = G('evSheet'), st0 = sh0.scrollTop; A.pkS = E().gaz.depo; panel('mutfak'); sh0.scrollTop = st0; } // yalnız yemek pişerken tazele; kaydırma yerinde kalsın
    const avCiz = () => { if (uy || A.yeme || (A.dus && performance.now() - A.dus < DUS_MS)) return; const a = A.av, sc = AV_OL * (1 + (a.y - 264) / 128 * .14); golge(x, a.x, a.y + 1, 15 * sc, 4 * sc, .3);
      window.__avPijama = !!E().pijama; try { K.cizAvatar(x, K.S().avatar, a.x, a.y, sc, a.dir, a.yur, ts, !!A.pisir); } finally { window.__avPijama = false; } if (A.yer === 'dolap' && !A.yol.length) receteElde(x, a, sc); };
    const masaCiz = () => { const tx = 344, tb = 346, TOP = 307, m = E().mut || {}, d = m.tabak, ye = A.yeme, kal = ye ? Math.max(0, 1 - (ts - ye.t0) / 3600) : 1;
      // sandalye masanın KARŞISINDA (arkada), oturan kahramanın yüzü oyuncuya dönük
      const u0 = (ts / 950) % 1, kas = { ye: u0 < .5 ? u0 * 2 : (1 - u0) * 2, asagi: u0 >= .5 }, otur = b => { window.__avPijama = !!E().pijama; try { K.cizOturan(x, K.S().avatar, tx, 318, 2.05, ts, kas, b); } finally { window.__avPijama = false; } };
      [-15, 12].forEach(o => rect(x, '#2a303c', tx + o, 318, 3.4, 22, 1)); [-16, 13].forEach(o => rect(x, yg2(tx + o, 0, tx + o + 3.4, 0, T.sandA), tx + o, 276, 3.4, 44, 1.6));
      rect(x, yg2(0, 276, 0, 298, T.sand), tx - (lv >= 4 ? 18 : 15), lv >= 4 ? 270 : 277, lv >= 4 ? 36 : 30, lv >= 4 ? 30 : 20, lv >= 4 ? 9 : 4); if (lv >= 4) { x.strokeStyle = '#f0cd76'; x.lineWidth = 1; x.beginPath(); x.roundRect(tx - 18, 270, 36, 30, 9); x.stroke(); x.fillStyle = 'rgba(0,0,0,.3)'; [[-8, 279], [0, 279], [8, 279], [-4, 286], [4, 286]].forEach(([a, b]) => { x.beginPath(); x.arc(tx + a, b, 1.2, 0, 7); x.fill(); }); } rect(x, 'rgba(255,255,255,.25)', tx - 13, 278, 26, 1.4, .7); rect(x, 'rgba(0,0,0,.18)', tx - 12, 287, 24, 1.4, .7); rect(x, yg2(0, 314, 0, 323, T.sand), tx - 17, lv >= 2 ? 314 : 316, 34, lv >= 2 ? 8 : 6, lv >= 2 ? 4 : 2.5);
      if (ye) { otur('alt'); otur('ust'); }
      golge(x, tx, tb + 1, 36, 5, .3); [-27, 23.4].forEach(o => rect(x, yg2(tx + o, 0, tx + o + 3.6, 0, T.masaA), tx + o, TOP + 7, 3.6, tb - TOP - 7, 1)); rect(x, '#47536a', tx - 25, 330, 50, 2.2, 1);
      rect(x, 'rgba(0,0,0,.3)', tx - 31, TOP + 7, 62, 4, 2); rect(x, yg2(0, TOP, 0, TOP + 8, T.masa), tx - 32, TOP, 64, 7.5, 3); if (lv >= 4) rect(x, '#f0cd76', tx - 32, TOP + 5.4, 64, 1.5, .7); if (lv === 5) { x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = yg2(0, TOP + 7, 0, TOP + 30, ['rgba(125,211,252,.4)', 'rgba(125,211,252,0)']); x.fillRect(tx - 30, TOP + 7, 60, 23); x.restore(); } rect(x, 'rgba(255,255,255,.35)', tx - 30, TOP + .4, 60, 1.3, .6);
      if (d) { const col = { haslama: '#f59e0b', salata: '#4ade80', misir: '#facc15', corba: '#d97706', tatli: '#fb923c', guvec: '#92400e', erzak: '#9ca3af' }[d.id] || '#f59e0b'; x.fillStyle = '#f1f5f9'; x.beginPath(); x.ellipse(tx, TOP - 1.4, 18, 4.6, 0, 0, 7); x.fill(); x.fillStyle = col; x.globalAlpha = .35 + .65 * kal; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(tx - 9.5 + i * 4.7, TOP - 2.6 - (i % 2), 4.2 * kal + .6, 2.4 * kal + .4, 0, 0, 7); x.fill(); } x.globalAlpha = 1;
        if (!ye) { x.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 3; i++) { const r = (t * .6 + i / 3) % 1; x.globalAlpha = (1 - r) * .7; x.beginPath(); x.arc(tx - 6 + i * 6 + Math.sin(t * 2 + i) * 2, TOP - 6 - r * 16, 2 + r, 0, 7); x.fill(); } x.globalAlpha = 1; } }
      if (ye) otur('kol'); };
    const lab = () => { const B = L.lab; golge(x, B.x + B.w / 2, 347, B.w * .62, 6, .42);
      [B.x + 7, B.x + B.w - 13].forEach(lx => { rect(x, yg2(lx, 0, lx + 6, 0, T.labA), lx, B.y + 50, 6, 40, 1.2); rect(x, '#2a303c', lx - 1.5, B.y + 88, 9, 3, 1.2); });
      rect(x, yg2(0, B.y + 72, 0, B.y + 76, T.labG), B.x + 8, B.y + 72, B.w - 16, 4, 1.2);
      if (lv >= 2) { [[18, 20, 13], [42, 15, 10], [61, 24, 15]].forEach(([a, w, h], i) => { rect(x, yg2(0, B.y + 72 - h, 0, B.y + 72, i === 1 ? T.lamba : T.dolap.slice(0, 2)), B.x + a, B.y + 72 - h, w, h, 2); rect(x, T.led ? `rgba(${T.led},.95)` : 'rgba(255,240,210,.7)', B.x + a + 3, B.y + 75.5 - h, w - 6, 1.5, .7); }); } // alt rafta cihaz kutuları
      rect(x, yg2(0, B.y + 40, 0, B.y + 52, T.labG), B.x + 2, B.y + 42, B.w - 4, lv >= 3 ? 12 : 9, 2); if (lv >= 3) { [6, 38, 70].forEach(a => { x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = .8; x.strokeRect(B.x + a, B.y + 45, 27, 7); rect(x, T.kulp, B.x + a + 9, B.y + 47.6, 9, 1.6, .8); }); } // çekmeceler
      rect(x, yg2(0, B.y + 36, 0, B.y + 44, T.lab), B.x, B.y + 36, B.w, 7, 2.4); rect(x, 'rgba(255,255,255,.9)', B.x + 2, B.y + 36.3, B.w - 4, 1.2, .6); { x.beginPath(); x.rect(B.x, B.y + 36, B.w, 7); dokuBindir(x, fircaDoku(), .45, 'overlay'); }
      const cam = (ax, ay, aw, ah, r, col, sv) => { rect(x, 'rgba(190,225,245,.28)', ax, ay, aw, ah, r); if (col) rect(x, col, ax + 1.5, ay + ah * (1 - sv), aw - 3, ah * sv - 1.5, Math.max(1, r - 1)); x.strokeStyle = 'rgba(230,245,255,.9)'; x.lineWidth = 1; x.beginPath(); x.roundRect(ax, ay, aw, ah, r); x.stroke(); rect(x, 'rgba(255,255,255,.6)', ax + 2.2, ay + 3, 1.8, ah * .5, .9); };
      cam(B.x + 12, B.y + 6, 22, 30, 6, '#7cf0b0', .5); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(B.x + 23, B.y + 22 + Math.sin(t * 3) * 3, 1.8, 0, 7); x.fill(); rect(x, '#9aa7b8', B.x + 19, B.y + 3, 8, 4, 1.4);
      cam(B.x + 44, B.y + 14, 14, 22, 5, '#ff9a6a', .4); rect(x, '#9aa7b8', B.x + 46, B.y + 11, 10, 4, 1.4);
      cam(B.x + 64, B.y + 4, 26, 32, 13, '#a78bfa', .35); rect(x, '#9aa7b8', B.x + 73, B.y - 6, 8, 11, 1.4);
      rect(x, '#2a303c', B.x + 94, B.y + 31, 6, 5, 1); for (let q = 0; q < 2; q++) { rect(x, 'rgba(190,225,245,.35)', B.x + 94 + q * 3, B.y + 20, 2.4, 12, 1.2); }
      if (T.led) { x.save(); x.shadowColor = `rgb(${T.led})`; x.shadowBlur = 6; rect(x, `rgba(${T.led},.95)`, B.x + 3, B.y + 42, B.w - 6, 1.3, .6); x.restore(); }
      if (lv >= 4) rect(x, '#f0cd76', B.x, B.y + 40.6, B.w, 1.2, .6);
      if (A.lab) { const u = A.lab.p; x.save(); x.globalCompositeOperation = 'lighter'; const gg = x.createRadialGradient(B.x + 50, B.y + 28, 4, B.x + 50, B.y + 28, 60 * u + 10); gg.addColorStop(0, A.lab.ok ? 'rgba(134,239,172,.9)' : 'rgba(248,113,113,.7)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gg; x.fillRect(B.x - 20, B.y - 30, B.w + 40, 120); x.restore(); } };
    const mob = () => { lab(); masaCiz(); }; if (A.av.y < 330) { avCiz(); mob(); } else { mob(); avCiz(); }
    perde(x, 'lamba');
    // lamba + ışık, gece örtüsü
    // gaz tüpü (ocağın yanında) + bakır boru: vana → ocak ve tavan altından lamba (ikisi aynı depodan beslenir)
    // gaz lambası: arka duvarda, element dolabının sağında; malzeme dokulu fener (tavan lambası yok); yakıt azaldıkça alev küçülür
    { const LX = 167, LY = 120, dep = gaz().depo, fl2 = dep > 10 ? .9 + .1 * Math.sin(t * 7) * Math.sin(t * 3.1) : dep > 0 ? Math.max(0, Math.sin(t * 13) * Math.sin(t * 5.3)) * .5 : 0, sz = .45 + .55 * dep / 100;
      x.save(); x.translate(LX, LY); x.scale(1.3, 1.3); x.translate(-LX, -LY); golge(x, LX + 1, LY + 21, 9, 2.2, .25); rect(x, '#2a2d38', LX - 1.4, LY - 22, 2.8, 12, 1); rect(x, yg2(LX - 8, 0, LX + 8, 0, T.lamba), LX - 7, LY - 11, 14, 4, 1.6);
      rect(x, 'rgba(255,238,190,.5)', LX - 5, LY - 7, 10, 16, 4); rect(x, 'rgba(255,255,255,.55)', LX - 3.6, LY - 5, 1.6, 10, .8);
      if (dep > 0) { const fg = x.createRadialGradient(LX, LY + 3, 0, LX, LY + 3, 8); fg.addColorStop(0, `rgba(255,250,210,${.95 * fl2})`); fg.addColorStop(.5, `rgba(255,185,70,${.8 * fl2})`); fg.addColorStop(1, 'rgba(255,120,30,0)'); x.fillStyle = fg; x.beginPath(); x.ellipse(LX, LY + 3, 3 * sz + .6, 6.5 * sz * fl2 + .8, 0, 0, 7); x.fill(); }
      x.strokeStyle = T.lamba[1]; x.lineWidth = 1.2; x.beginPath(); x.roundRect(LX - 5, LY - 7, 10, 16, 4); x.stroke(); rect(x, yg2(LX - 8, 0, LX + 8, 0, T.lamba), LX - 7, LY + 9, 14, 4.4, 1.8);
      rect(x, 'rgba(0,0,0,.55)', LX - 6, LY + 15, 12, 2.6, 1.3); rect(x, dep < 20 ? '#f87171' : '#fbbf24', LX - 6, LY + 15, 12 * dep / 100, 2.6, 1.3); x.restore(); }
    x.restore();
    // pencereden giren hacimli ışık hüzmesi + zemindeki ışık lekesi + havada toz (gündüz/şafak)
    { const gun = 1 - dk, P2 = L.pencere, ph2 = P2.h - 22; if (gun > .05) { x.save(); x.globalCompositeOperation = 'lighter';
        const sg = x.createLinearGradient(P2.x, P2.y + ph2, P2.x + 70, 350); sg.addColorStop(0, `rgba(255,214,160,${.2 * gun * T.yik})`); sg.addColorStop(1, 'rgba(255,214,160,0)'); x.fillStyle = sg; x.beginPath(); x.moveTo(P2.x + 4, P2.y + 6); x.lineTo(P2.x + P2.w - 4, P2.y + 6); x.lineTo(P2.x + P2.w + 90, 345); x.lineTo(P2.x + 40, 345); x.closePath(); x.fill();
        const fl = x.createRadialGradient(P2.x + P2.w + 30, 330, 4, P2.x + P2.w + 30, 330, 70); fl.addColorStop(0, `rgba(255,220,170,${.28 * gun * T.yik})`); fl.addColorStop(1, 'rgba(255,220,170,0)'); x.fillStyle = fl; x.beginPath(); x.ellipse(P2.x + P2.w + 30, 330, 80, 22, 0, 0, 7); x.fill();
        x.fillStyle = `rgba(255,236,200,${.5 * gun})`; for (let i = 0; i < 9; i++) { const u = ((t * .05 + i / 9) % 1), dx = P2.x + 10 + (i * 37 % 60) + u * 60, dy = P2.y + 20 + u * 270; x.beginPath(); x.arc(dx + Math.sin(t + i) * 3, dy, .9 + (i % 3) * .4, 0, 7); x.fill(); } x.restore(); } }
    if (dk > 0) { x.fillStyle = `rgba(6,8,36,${.18 * dk})`; x.fillRect(0, 0, W, H); }
    perde(x, 'lamba');
    { const LX = 167, LY = 120, dep = gaz().depo, son = dep <= 10, tit = Math.sin(t * 13) * Math.sin(t * 5.3) * Math.sin(t * 2.1 + 1), acik = son ? (tit > .12 ? Math.min(1, (tit - .12) * 5) : 0) : 1, kL = son ? .12 : .42 + .58 * dep / 100, fl3 = son ? .15 + .85 * acik : dep > 0 ? .93 + .07 * Math.sin(t * 7) * Math.sin(t * 3.1) : .3, fp = A.alevT ? Math.max(0, 1 - (ts - A.alevT) / 1200) : 0, R = 110 + 210 * kL, nb = gazSeviye(dep) === 'kritik' ? .5 + .5 * Math.sin(t * 1.6) : 0;
      x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = `rgba(${T.isik},${.04 + .03 * dk})`; x.fillRect(0, 0, W, H);
      const a0 = (.3 + .26 * dk) * (.35 + .65 * kL) * fl3 * (1 + .9 * fp) * (1 + .22 * nb) * T.yik, gl = x.createRadialGradient(LX, LY + 4, 5, LX, LY + 4, R); gl.addColorStop(0, `rgba(${T.isik},${Math.min(.85, a0)})`); gl.addColorStop(.45, `rgba(${T.isik},${a0 * .4})`); gl.addColorStop(1, 'rgba(255,196,110,0)'); x.fillStyle = gl; x.fillRect(0, 0, W, H);
      if (nb > 0) { const ng = x.createRadialGradient(LX, LY + 3, 0, LX, LY + 3, 34); ng.addColorStop(0, `rgba(255,190,80,${.1 + .26 * nb})`); ng.addColorStop(1, 'rgba(255,190,80,0)'); x.fillStyle = ng; x.fillRect(LX - 36, LY - 32, 72, 72); }
      x.save(); x.translate(LX, 330); x.scale(1, .22); const fr = x.createRadialGradient(0, 0, 4, 0, 0, 40 + 120 * kL); fr.addColorStop(0, `rgba(255,214,150,${.34 * kL * fl3 * T.yik})`); fr.addColorStop(1, 'rgba(255,214,150,0)'); x.fillStyle = fr; x.beginPath(); x.arc(0, 0, 40 + 120 * kL, 0, 7); x.fill(); x.restore(); x.restore();
      if (son) { x.fillStyle = `rgba(2,3,14,${.5 * (1 - acik) + .22})`; x.fillRect(0, 0, W, H); }
      const gd = x.createRadialGradient(LX, LY + 30, R * .55, LX, LY + 30, R * 1.6); gd.addColorStop(0, 'rgba(8,5,3,0)'); gd.addColorStop(1, `rgba(8,5,3,${.05 + .3 * (1 - kL) + .06 * dk})`); x.fillStyle = gd; x.fillRect(0, 0, W, H); }
    x.restore();
    // hotspot vurguları + yürüme hedefi
    Object.keys(L).forEach(k => { if (!hotGor(k)) return; const r = L[k]; x.strokeStyle = `rgba(253,230,138,${.16 + .1 * Math.sin(t * 2.4)})`; x.lineWidth = 1.5; x.setLineDash([5, 5]); x.beginPath(); x.roundRect(r.x, r.y, r.w, r.h, 8); x.stroke(); x.setLineDash([]); });
    if (A.hedef && ts - A.hedef.t < 900) { const u = (ts - A.hedef.t) / 900; x.strokeStyle = `rgba(253,230,138,${1 - u})`; x.lineWidth = 2; x.beginPath(); x.ellipse(A.hedef.x, A.hedef.y, 6 + 10 * u, 3 + 5 * u, 0, 0, 7); x.stroke(); }
    if (A.uyku) { const p = A.uyku.p, k = p < .25 ? p / .25 : p > .8 ? (1 - p) / .2 : 1; x.fillStyle = `rgba(2,3,20,${.7 * cl(k, 0, 1)})`; x.fillRect(0, 0, W, H); }
  }
  function tupCiz(x, ts) {
    const p = gazDurum().pct, TX = 350, TA = 270, TU = 222, boru = pts => { x.lineJoin = 'round'; x.lineCap = 'round'; [['rgba(0,0,0,.28)', 4.6, 1.2], [evTema(A.lv).boru[0], 3.4, 0], [evTema(A.lv).boru[1], 1.2, -.6]].forEach(([c, w, o]) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a + o, b + o) : x.moveTo(a + o, b + o)); x.stroke(); }); }, kel = (a, b) => rect(x, '#5b6473', a - 3, b - 1.6, 6, 3.2, 1);
    x.save(); boru([[TX, TU - 12], [TX, 26], [167, 26], [167, 92]]); boru([[TX, 192], [334, 192], [334, 183]]);
    kel(TX, 60); kel(TX, 140); kel(300, 26); kel(200, 26); rect(x, '#b5733f', TX - 3.4, 188.6, 6.8, 6.8, 2);
    if (p > 0) { x.fillStyle = 'rgba(94,234,212,.85)'; const u = (ts / 2600) % 1, L1 = 184, L2 = 183, L3 = 66, d = u * (L1 + L2 + L3); const [a, b] = d < L1 ? [TX, 210 - d] : d < L1 + L2 ? [TX - (d - L1), 26] : [167, 26 + d - L1 - L2]; x.beginPath(); x.arc(a, b, 1.7, 0, 7); x.fill(); }   // gaz akışı
    golge(x, TX, TA + 1, 17, 4, .4);
    const g = x.createLinearGradient(TX - 13, 0, TX + 13, 0); g.addColorStop(0, '#0f5a55'); g.addColorStop(.35, '#2fa59a'); g.addColorStop(.6, '#1c7d75'); g.addColorStop(1, '#083a38'); x.fillStyle = g; x.beginPath(); x.roundRect(TX - 13, TU, 26, TA - TU, [11, 11, 4, 4]); x.fill();
    rect(x, 'rgba(0,0,0,.35)', TX - 13, TA - 5, 26, 5, 2); rect(x, '#9aa5b6', TX - 4, TU - 6, 8, 7, 1.5); rect(x, '#c9d1dc', TX - 7, TU - 10, 14, 4, 2); rect(x, '#d9534f', TX - 5, TU - 13, 10, 3, 1.5);
    rect(x, 'rgba(6,14,24,.88)', TX - 11, TU + 14, 22, 13, 3); x.fillStyle = p <= 20 ? '#fca5a5' : '#99f6e4'; x.font = '800 9px Figtree,system-ui'; x.textAlign = 'center'; x.fillText('%' + p, TX, TU + 23.6);
    rect(x, 'rgba(0,0,0,.45)', TX - 9, TU + 31, 18, 3, 1.5); rect(x, p <= 20 ? '#f87171' : '#5eead4', TX - 9, TU + 31, 18 * p / 100, 3, 1.5); x.restore();
  }
  /* ---------- yürüme + zaman ---------- */
  function yuru(hx, hy, bitir, dogrudan) { const a = A.av, h = kisit(hx, hy); A.yol = dogrudan ? [{ x: hx, y: hy }] : EVD.yol({ x: a.x, y: a.y }, h); A.bitir = bitir || null; }
  const mesgul = () => !A || !!A.uyku || !!A.yatakta || !!A.lab || !!A.yeme || !!A.modal || uykuAktif() || (A.dus && performance.now() - A.dus < DUS_MS);
  G('evIc').addEventListener('pointerdown', () => { if (A) A.dok = performance.now(); }, true);
  icSurus(G('evIc'), { A: () => A, engel: mesgul, kay: '#evSheet', pencere: '#evModal', basla: () => { A.pisir = false; genelSheet(); }, bitti: konumKaydet });
  function dongu(ts) {
    if (!A) return; A.raf = requestAnimationFrame(dongu);
    const a = A.av, dt = Math.min(.05, (ts - (A.son || ts)) / 1000); A.son = ts;
    icAdim(A, dt, evKay); if (!A) return;
    if (A.pk && (A.cubuk || A.hedef) && G('evIc').classList.contains('dlAcik')) genelSheet(); // oyuncu yürümeye başladı: açık panel odanın altını kapatmasın
    if (A.uyku) { A.uyku.p += dt / 3.8; if (A.uyku.p >= 1) { const f = A.uyku.bitti; A.uyku = null; f(); } }
    if (uykuAktif() && !A.uyku) { const el = G('evUyS'); if (el) el.textContent = kalanTxt(E().uy2.bit - Date.now()); else if (!A.modal) uykuSheet(); }
    else if (!A.yatakta) { A.sa = (A.sa || 0) + dt; if (A.sa >= 1) { saatEkle(Math.floor(A.sa)); A.sa -= Math.floor(A.sa); A.kirli = 1; } } // oda içinde 1 gerçek sn = 1 oyun dk
    if (A.lab) { A.lab.p += dt / 1.4; if (A.lab.p >= 1) A.lab = null; }
    if (A.kirli && ts - (A.ky || 0) > 4000) { A.ky = ts; A.kirli = 0; konumKaydet(); }
    const c = G('evCan'), x = c.getContext('2d'), ds = Math.min(3, Math.max(2, Math.ceil(window.devicePixelRatio || 2))); if (c.width !== W * ds) { c.width = W * ds; c.height = H * ds; } x.setTransform(ds, 0, 0, ds, 0, 0); x.clearRect(0, 0, W, H); odaCiz(x, ts);
    const e = E(), sa = A.uyku ? A.uyku.s0 + A.uyku.h * cl(A.uyku.p, 0, 1) : e.saat, gun = (e.gun || 1) + (A.uyku ? Math.floor((A.uyku.s0 + A.uyku.h * cl(A.uyku.p, 0, 1)) / 24) : 0);
    { const cb = G('evCik'); if (cb) cb.classList.toggle('gazK', gazDurum().seviye === 'kritik'); }
    { let u = G('evGazUy'); const son = canli() && gaz().depo <= 10; if (son && !u) { u = document.createElement('button'); u.type = 'button'; u.id = 'evGazUy'; u.style.cssText = 'position:absolute;left:50%;top:92px;transform:translateX(-50%);z-index:6;padding:8px 14px;border-radius:12px;border:1px solid #f87171;background:rgba(40,6,10,.88);color:#fecaca;font:800 13px Figtree,system-ui,sans-serif;white-space:nowrap'; u.textContent = Y('Evin gazı bitiyor • Metan dalışına git', 'House gas is low • Go methane diving'); u.onclick = () => window.evGazDoldur(); G('evIc').appendChild(u); } if (u) u.style.display = son ? '' : 'none'; if (u && son) u.style.opacity = .75 + .25 * Math.sin(performance.now() / 200); }
    G('evAl').textContent = oyunDurumu.altin | 0; G('evEn').textContent = Math.round(e.enerji); G('evTk').textContent = Math.round(e.tokluk); G('evEnB').style.width = e.enerji + '%'; G('evTkB').style.width = e.tokluk + '%'; G('evSaat').textContent = 'Gün ' + gun + ' • ' + saatTxt(sa);
  }
  function konumKaydet() { try { const e = E(); e.konum = { x: Math.round(A.av.x), y: Math.round(A.av.y) }; v3Yaz(); } catch (er) { hataKaydi(er, 'ev-konum'); } }
  function hsKur() {
    try { window.sirEsya && sirEsya(); } catch (x) { hataKaydi(x, 'ev-sir-esya'); }
    const s = G('evSahne'); s.querySelectorAll('.evHs').forEach(b => b.remove());
    Object.entries(A.L).forEach(([k, r]) => { if (!varGor(k)) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'evHs'; b.setAttribute('aria-label', ETKT[k]); b.style.cssText = `left:${r.x / W * 100}%;top:${r.y / H * 100}%;width:${r.w / W * 100}%;height:${r.h / H * 100}%`; b.onclick = () => git(k); s.appendChild(b); });
    G('evCan').onclick = ev => { if (!A || A.uyku || A.yatakta || A.lab || A.yeme || (A.dus && performance.now() - A.dus < DUS_MS)) return; if (uykuAktif()) return toastGoster('Uyuyorsun: kalan ' + kalanTxt(E().uy2.bit - Date.now()), 'sky'); const r = G('evCan').getBoundingClientRect(), p = kisit((ev.clientX - r.left) / r.width * W, (ev.clientY - r.top) / r.height * H); if (EVD.dolu(p)) return; A.hedef = { x: p.x, y: p.y, t: performance.now() }; yuru(p.x, p.y, konumKaydet); };
  }
  function git(k) {
    if (A.uyku || A.lab || A.yatakta || A.yeme || (A.dus && performance.now() - A.dus < DUS_MS)) return; if (uykuAktif() && k !== 'yatak') return toastGoster('Uyuyorsun: kalan ' + kalanTxt(E().uy2.bit - Date.now()), 'sky'); const r = A.L[k]; if (!hotGor(k)) return k === 'dus' ? undefined : kilitSoyle(k === 'pencere' ? 'pencere' : ESYA_K[k], ETKT[k]); A.pisir = false; A.hedef = null;
    yuru(r.ax, r.ay, () => { A.av.dir = (k === 'lab' || k === 'yatak') ? (k === 'yatak' ? -1 : 1) : 1; if (k === 'yatak') yatakGir(); else panel(k); });
    sheet(`<div class="evK" style="text-align:center;color:#b9b4f5">${ETKT[k]}…</div>`);
  }
  /* ---------- yatak: yürü → yatağa gir → süre seç ---------- */
  function yatakGir() { if (uykuAktif()) { uykuSheet(); return toastGoster('Zaten uyuyorsun', 'sky'); } yuru(96, 352, () => { A.yatakta = true; yatakModal(); }, true); }
  function yatakModal() {
    const e = E(), g = G('evModal'), yorgun = e.enerji < C.uykuEsik, sa = e.saat, kon = 1 + evOzellik(evLv()).uyku + .05 * turbLv();
    const hSabah = (() => { let h = 7 - sa; if (h < 1) h += 24; return Math.round(Math.min(12, h) * 2) / 2; })();
    const sec = [[2, '2 saat'], [4, '4 saat'], [6, '6 saat'], [8, '8 saat'], [hSabah, 'Sabaha kadar (07:00)']], kal = uykuKalite(e, sa);
    g.innerHTML = `<div class="evMc"><b style="font-size:17px;color:#fde68a">Yatak</b><div style="margin:4px 0 10px;color:#b9b4f5;font-size:13px">Şimdi ${saatTxt(sa)} • Enerji ${Math.round(e.enerji)} • Tokluk ${Math.round(e.tokluk)}.${yorgun ? ' Süreyi seç.' : ' Enerji yeterli. Önce bölüm oyna.'}${turbLv() ? `<br>⚡ Türbin: uyku enerjisi +%${5 * turbLv()}` : '<br>⚡ Rüzgâr türbini kurarsan uyku enerjisi artar'}<br>Uyku verimi: <b style="color:${kal.q < 1 ? '#fca5a5' : '#86efac'}">%${Math.round(kal.q * 100)}</b>${kal.n.length ? ' (' + kal.n.join(', ') + ')' : ''} • Uyku ${Math.ceil(2 * C.uykuDkSaat)}–${Math.ceil(8 * C.uykuDkSaat)} dk sürer</div>`
      + sec.map(([h, ad]) => { const gel = Math.round(Math.min(100 - e.enerji, h * 12.5 * kon * kal.q)); return `<button class="evB" style="width:100%;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;padding:0 14px" onclick="evUyuSec(${h})" ${yorgun ? '' : 'disabled'}><span>${ad} • ${Math.ceil(h * C.uykuDkSaat)} dk</span><small style="font-weight:700">+${gel} enerji</small></button>`; }).join('')
      + `<button class="evS" style="width:100%;height:42px" onclick="evKalk()">Kalk</button></div>`; g.style.display = 'flex'; A.modal = 1;
  }
  window.evKalk = () => { if (!A) return; G('evModal').style.display = 'none'; A.modal = 0; A.yatakta = false; A.av.x = 158; A.av.y = 374; A.av.dir = 1; konumKaydet(); sheet('<div class="evK" style="text-align:center;color:#b9b4f5">Kaydır: yürü. Eşyaya dokun: kullan.</div>'); };
  const sheet = h => { if (A) { A.pk = null; A.yer = null; } G('evIc').classList.remove('dlAcik'); const sh = G('evSheet'); sh.innerHTML = h; sh.scrollTop = 0; };
  /* ---------- uyku: GERÇEK ZAMANLI + koşullu verim (aç: ×0,5/0,8 • gündüz: ×0,6 • ev seviyesi +%5/sv) ---------- */
  const uykuAktif = () => { const u = E().uy2; return !!(u && u.bit > Date.now()); };
  function uykuKalite(e, s0) { let q = 1; const n = []; const ac = C.uykuAclik.find(([es]) => e.tokluk < es); if (ac) { q *= ac[1]; n.push('aç ×' + ac[1]); } const sa = s0 % 24; if (sa >= 8 && sa < 20) { q *= C.uykuGunduz; n.push('gündüz ×' + C.uykuGunduz); } return { q, n }; }
  window.__uykuBilgi = () => { const u = E().uy2; return u && u.bit > Date.now() ? { kalanMs: u.bit - Date.now(), gel: u.gel } : null; };
  function uykuBitir() {
    const e = E(), u = e.uy2; if (!u || u.bit > Date.now()) return false; e.uy2 = null;
    const gun0 = e.gun, en0 = e.enerji, tk0 = e.tokluk; e.enerji = cl(e.enerji + u.gel, 0, 100); e.tokluk = cl(e.tokluk - u.tk, 0, 100); e.uyku = (e.uyku || 0) + 1; saatEkle(u.saat * 60); e.t = Date.now(); senk();
    e.kutu.forEach(k => { if (k) ilerlet(k, u.gel * C.uykuDk); }); v3Yaz();
    try { toastGoster((e.gun !== gun0 ? 'Yeni gün: ' + e.gun + '. ' : '') + `Günaydın! Enerji ${Math.round(en0)} → ${Math.round(e.enerji)}`, 'emerald'); } catch (x) { hataKaydi(x, 'uyku-toast'); }
    if (A) { A.yatakta = false; A.uyku = null; A.av.x = 158; A.av.y = 374; A.av.dir = 1; A.yol = null; konumKaydet(); sheet(`<div class="evK"><b style="color:#fde68a">Günaydın • Gün ${e.gun} • ${saatTxt(e.saat)}</b><div style="margin-top:6px;color:#b9b4f5;font-size:13px">${u.saat} saat uyudun.<br>Enerji ${Math.round(en0)} → <b style="color:#7dd3fc">${Math.round(e.enerji)}</b> • Tokluk ${Math.round(tk0)} → <b style="color:#fbbf24">${Math.round(e.tokluk)}</b>${e.tokluk < 25 ? '<br><span style="color:#fca5a5">Karnın aç: mutfağa git.</span>' : ''}</div></div>`); }
    return true;
  }
  window.__evUykuKontrol = uykuBitir; setInterval(() => { try { uykuBitir(); } catch (x) { hataKaydi(x, 'uyku-kontrol'); } }, 3000);
  const kalanTxt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function uykuSheet() { const u = E().uy2; if (!u) return; const kalan = u.bit - Date.now(), alt = Math.ceil(ZORLUK.ekonomi.hizK * Math.pow(Math.max(1, Math.ceil(kalan / 60000)), ZORLUK.ekonomi.hizUs));
    sheet(`<div class="evK"><b style="color:#fde68a">Uyuyorsun • ${u.saat} saat</b><div style="margin-top:6px;color:#b9b4f5;font-size:13px">Kalan <b id="evUyS" style="color:#fff">${kalanTxt(kalan)}</b> • Uyanınca <b style="color:#7dd3fc">+${u.gel} enerji</b>. Uyurken oyun oynanmaz.</div><div style="display:flex;gap:8px;margin-top:8px"><button class="evB" style="flex:1" onclick="evUyan('altin')">${alt} altın: uyan</button><button class="evS" style="flex:1" onclick="evUyan('reklam')">Reklam: −${C.uykuReklamDk} dk</button></div></div>`); }
  /* Uyurken Tetris da oynanmaz: uyanmak için altın ya da reklam. */
  try { baslatKanca('uyku-kilit', _ob => function () { const u = window.__uykuBilgi && __uykuBilgi(); if (u && !window.__duel) { try { toastGoster('Uyuyorsun: oyun kapalı', 'sky'); muzikMotoru.titret(25); } catch (x) { } return; } return _ob.apply(this, arguments); }); } catch (x) { hataKaydi(x, 'uyku-kilit'); }
  window.evUyan = mod => { const e = E(), u = e.uy2; if (!u) return;
    if (mod === 'altin') { const alt = Math.ceil(ZORLUK.ekonomi.hizK * Math.pow(Math.max(1, Math.ceil((u.bit - Date.now()) / 60000)), ZORLUK.ekonomi.hizUs)); if (oyunDurumu.altin < alt) return toastGoster(`${alt - oyunDurumu.altin} altın eksik`, 'amber'); oyunDurumu.altin -= alt; try { hudYenile(); } catch (x) { hataKaydi(x, 'uyan-hud'); } u.bit = Date.now(); uykuBitir(); }
    else reklamGoster('UYKUYU KISALT', () => { u.bit -= C.uykuReklamDk * 60000; v3Yaz(); if (!uykuBitir()) uykuSheet(); }); };
  const chip = (s, n, ek) => `<button type="button" class="evEl" style="${typeof blokStil === 'function' ? blokStil(s) : 'background:#446'}" ${ek || ''} aria-label="${s}">${n != null ? `<b>${n}</b>` : ''}</button>`;
  const malHtml = (mal, e) => { const c = {}; mal.forEach(s => c[s] = (c[s] || 0) + 1); return `<span class="evF">${Object.entries(c).map(([s, n]) => `<span style="color:${(e.dolap[s] || 0) >= n ? '#86efac' : '#fca5a5'};font-weight:800">${s}${n > 1 ? '×' + n : ''}</span>`).join(' + ')}</span>`; };

  /* ---------- YÖNLENDİRME: her panelin üstünde duruma göre TEK "sıradaki adım" düğmesi; odada hedef eşya parlar.
     Zincir: Tetris → element dolabı (sera sebzesi: tezgâh) → deneme kutusu/sera → minibar (çiğ) ya da mutfak (pişen) → masa. Yapılacak iş panelin kendisindeyse kart çıkmaz. */
  const Y = (tr, en) => window.dilAl && dilAl() === 'en' ? en : tr;
  const sebAd = id => { try { return window.DIL_EN && dilAl() === 'en' ? (DIL_EN.tam[TOHUM[id].sebze] || TOHUM[id].sebze) : TOHUM[id].sebze; } catch (x) { return TOHUM[id].sebze; } };
  /* gaz: metan dalışı açılana kadar element dolabından (C + H) */
  const gazYolu = () => KA('metan') ? { b: Y('Metan dalışına git', 'Go methane diving'), f: 'evGazDoldur()' } : { b: Y('Gaz üret', 'Make gas'), k: 'dolap', q: 'C+H' };
  /* ilk kalkan: tarif açık, hiç üretilmemiş, elementi hazır → meteordan önce çözüm */
  const kalkanSira = e => window.MLZ && !window.__kademeHepsi && (v3.zirve || 0) >= ZORLUK.malzeme.kalkan.b && !(e.yap || {})['C+K'] && !MLZ.stok('kalkan') && ZORLUK.malzeme.kalkan.el.every(x => (e.dolap[x] || 0) > 0);
  function adim(yer) {
    senk(); if (sofraOto()) return null; const e = E(), m = mut(), var_ = Object.keys(e.tohum).filter(id => TOHUM[id] && e.tohum[id] > 0), n = kutuSayi(), gz = gaz().depo >= 5, ac = e.tokluk < 90;
    let bos = false, hazir = false, buyuyen = false; for (let i = 0; i < n; i++) { const k = e.kutu[i]; if (!k) bos = true; else if (k.buy >= k.gerek) hazir = true; else buyuyen = true; }
    const ekK = var_.find(id => !seraOzel(id)), ekS = var_.find(seraOzel), sebzeler = Object.keys(e.sebze || {}).filter(id => TOHUM[id] && e.sebze[id] > 0);
    const pis = Object.keys(YEMEK).filter(id => !YEMEK[id].cig && yemekAcik(id) && yemekHesap(id, e).tamam).sort((a, b) => yemekHesap(b, e).tok - yemekHesap(a, e).tok)[0], cigV = sebzeler.some(id => TOHUM[id].cig), kat = !pis && Object.keys(YEMEK).map(id => { const y = YEMEK[id]; if (y.cig || !yemekAcik(id)) return 0; const h = yemekHesap(id, Object.assign({}, e, { tuz: 9, seker: 9 })); return h.tamam ? (y.tuz && !(e.tuz >= 1) ? 'tuz' : 'seker') : 0; }).find(Boolean), mesgul = !!(m.pis || m.tabak);
    const acik_ = SIRA.filter(acik), uretir = acik_.find(id => eksik(id, e).length === 0 && !(seraOzel(id) && !seraN())), stok = id => Math.min(...TOHUM[id].mal.map(s => e.dolap[s] || 0)), az = acik_.slice().sort((a, b) => stok(a) - stok(b))[0];
    const hazT = acik_.filter(id => !(e.tohum[id] > 0) && eksik(id, e).length === 0 && !(seraOzel(id) && !seraN())).slice(0, 3), hazL = (hazT.length ? hazT : [uretir]).filter(q => q && seraOzel(q) === seraOzel(uretir)).map(sebAd), ekL = var_.filter(id => !seraOzel(id)).slice(0, 2).map(sebAd); // hazT: elementi hazır, tohumu henüz yok → hepsi gösterilir
    const S1 = {
      kalkan: kalkanSira(e) && { m: Y('Kalkan üret. Meteoru durdurur.', 'Make a shield. It stops meteors.'), b: Y('Kalkan üret', 'Make a shield'), k: 'dolap', q: 'C+K' },
      tabak: m.tabak && !tokMu() && { m: Y('Yemek hazır. Masaya otur.', 'Meal is ready. Take a seat.'), b: Y('Masaya git', 'Go to table'), k: 'masa' },
      hasat: hazir && { m: Y('Ürün hazır. Topla.', 'Crop is ready. Harvest it.'), b: Y('Hasada git', 'Go harvest'), k: 'pencere' },
      ek: ekK && bos && { m: Y(`${ekL.join(' ve ')} tohumunu ek.`, `Plant the ${ekL.join(' and ')} seed${ekL.length > 1 ? 's' : ''}.`), s: Y('Kutuya ek', 'Plant in the box'), ad: ekL.join(', '), b: Y('Kutuya git', 'Go to the box'), k: 'pencere' },
      ekS: ekS && bos && (seraN() ? { s: Y('Seraya ek', 'Plant in greenhouse'), ad: sebAd(ekS), m: Y(`${sebAd(ekS)} serada yetişir.`, `${sebAd(ekS)} grows in the greenhouse.`), b: Y('Seraya git', 'Go to greenhouse'), f: 'evSeraya()' } : { s: Y('Sera kur', 'Build a greenhouse'), ad: sebAd(ekS), m: Y(`${sebAd(ekS)} için sera kur.`, `Build a greenhouse for ${sebAd(ekS)}.`), b: Y('Koloniye çık', 'Go to colony'), f: 'evIcKapat()' }),
      pisir: ac && pis && gz && !mesgul && { m: Y('Pişirmeye hazır yemek var.', 'A meal is ready to cook.'), b: Y('Ocağa git', 'Go to the stove'), k: 'mutfak' },
      katki: ac && kat && !mesgul && { m: kat === 'tuz' ? Y('Tuz gerekli: Na + Cl.', 'Salt needed: Na + Cl.') : Y('Şeker gerekli: C + H + O.', 'Sugar needed: C + H + O.'), b: Y('Dolaba git', 'Go to the locker'), k: 'dolap' },
      dus: !(E().su >= DUS_SU) ? { m: Y('Su gerekli: H + O.', 'Water needed: H + O.'), b: Y('Dolaba git', 'Go to the locker'), k: 'dolap' } : !panelVar() && gaz().depo < DUS_GAZ && Object.assign({ m: Y('Suyu ısıtacak gaz yok.', 'No gas to heat the water.') }, gazYolu()),
      gaz: ac && pis && !gz && !mesgul && Object.assign({ m: Y('Ocak için gaz yok.', 'No gas for the stove.') }, gazYolu()),
      cig: ac && cigV && !tokMu() && { m: Y('Çiğ yenecek sebzen var.', 'You have veggies to eat raw.'), b: Y('Minibara git', 'Go to the minibar'), k: 'minibar' },
      erzak: e.tokluk < 50 && (e.erzak | 0) > 0 && gz && !mesgul && { m: Y('Acıktın. Erzaktan pişir.', 'Hungry? Cook from supplies.'), b: Y('Ocağa git', 'Go to the stove'), k: 'mutfak' },
      icecek: e.enerji < 40 && (e.icS | 0) > 0 && { m: Y('Enerji düşük. İçeceğin hazır.', 'Low energy. Your drink is ready.'), b: Y('Minibara git', 'Go to the minibar'), k: 'minibar' },
      sakla: sebzeler.length && { m: Y('Sebzeler minibarda.', 'Vegetables are in the minibar.'), b: Y('Minibara git', 'Go to the minibar'), k: 'minibar' },
      uret: uretir && bos && !ekK && { m: Y(`${hazL.join(', ')} için element hazır.`, `Elements ready for ${hazL.join(', ')}.`), b: seraOzel(uretir) ? Y('Tezgâha git', 'Go to the bench') : Y('Dolaba git', 'Go to the locker'), k: seraOzel(uretir) ? 'lab' : 'dolap' },
      oyna: az && !uretir && !var_.length && !buyuyen && { m: Y(`Eksik: ${TOHUM[az].mal.join(' + ')}. Madende topla.`, `Missing: ${TOHUM[az].mal.join(' + ')}. Collect in the mine.`), b: Y('Bölüm oyna', 'Play a level'), f: 'evOyna()' }
    };
    const SR = { genel: 'kalkan icecek tabak hasat ek ekS uret pisir gaz cig erzak oyna', lab: 'ekS ek uret hasat oyna', dolap: 'ek ekS uret', pencere: hazir ? '' : A && A.hs ? 'tabak pisir cig sakla' : bos && ekK ? '' : 'tabak pisir cig ekS uret oyna', minibar: 'tabak pisir gaz katki hasat ek ekS uret erzak oyna', mutfak: m.pis || m.tabak || (pis && gz) ? '' : 'gaz katki cig hasat ek ekS uret oyna', dus: dusKur() ? 'dus' : '', masa: m.pis || m.tabak ? '' : 'pisir cig erzak hasat ek uret oyna' }[yer];
    const OYNA = { id: 'oyna', haz: [], m: Y('Evde iş tamam. Sıra madende.', 'All done at home. Back to the mine.'), b: Y('Bölüm oyna', 'Play a level'), f: 'evOyna()' }, tr = e.tur || {};
    if (tr.ek) S1.ek = S1.uret = 0; if (tr.uret) S1.uret = 0;
    if (tr.ye && !m.pis) { const o = ['kalkan', 'tabak'].find(q => S1[q]); return !o ? OYNA : S1[o].k === yer ? null : Object.assign({ id: o, haz: [] }, S1[o]); }
    if (yer === 'pencere' && tr.ek && !hazir && !(S1.cig || S1.pisir || S1.tabak)) return OYNA;
    if (!SR) return null; const s = SR.split(' ').find(q => S1[q] && S1[q].k !== yer && (!S1[q].k || hotGor(S1[q].k)));
    if (!s && yer === 'genel') return OYNA; // evde her zaman bir sonraki adım var
    return s ? Object.assign({ id: s, haz: /^ekS?$/.test(s) && /^(genel|lab)$/.test(yer) ? hazT : [] }, S1[s]) : null;
  }
  /* Elementi hazır başka sebze varsa tek satırda iki düğme: "ek" ve "üret" (biri diğerini gizlemesin) */
  const adimHtml = d => { if (!d) return ''; const is = d.q ? `evDolapAc('${d.q}')` : d.k ? `git('${d.k}')` : d.f, ikili = d.haz.length > 0;
    return `<div class="evK evAdim" data-adim="${d.id}">${ikili ? `<button class="evB evIki" onclick="${is}"><small>${d.s}</small>${d.ad} ›</button><button class="evB evIki" data-haz="${d.haz[0]}" onclick="evHazirla('${d.haz[0]}')"><small>${Y('Elementi hazır', 'Elements ready')}</small>${d.haz.map(sebAd).join(', ')} ›</button>` : `<span>${d.m}</span><button class="evB" onclick="${is}">${d.b} ›</button>`}</div>`; };
  window.evDolapAc = q => { if (!A) return; const T = q && SIRA.find(id => TOHUM[id].mal.slice().sort().join('+') === q); if (T && seraOzel(T)) return git('lab'); if (q) A.secT = q; git('dolap'); };
  window.evHazirla = id => { if (!A) return; if (seraOzel(id)) return A.yer === 'lab' ? evUret(id) : git('lab'); const q = TOHUM[id].mal.slice().sort().join('+'); if (A.yer === 'dolap') return bilTarif(q); A.secT = q; git('dolap'); };
  function parlat(ac = true) { try { const d = ac && adim(A.yer || 'genel'), s = G('evSahne'); s.querySelectorAll('.evHs').forEach(b => b.classList.toggle('evIsik', !!(d && d.k && b.getAttribute('aria-label') === ETKT[d.k]))); } catch (x) { hataKaydi(x, 'ev-parlat'); } }
  function adimBas(yer) { const sh = G('evSheet'); if (!A || !sh) return; const o = sh.querySelector('.evAdim'); if (o) o.remove(); A.yer = yer; G('evIc').classList.toggle('dlAcik', /^(dolap|minibar|mutfak|pencere)$/.test(yer)); const bas = sh.querySelector('.evBas'), isVar = /^(minibar|mutfak)$/.test(yer) && !!sh.querySelector('.evSt .evB:not([disabled])'), ad0 = adim(yer), bitti = !!(ad0 && ad0.id === 'oyna' && tur().ye), h = isVar && !bitti ? '' : adimHtml(ad0); /* panelin kendisinde yapılacak iş varsa başka yere yönlendirme */
    if (bas) bas.insertAdjacentHTML('afterend', h); else sh.insertAdjacentHTML('afterbegin', h); parlat(!isVar || bitti); }
  window.evOyna = () => { if (!A) return; if (uykuAktif()) return kapat(); kapat(); if (A) return; try { kolonKapat(); } catch (x) { hataKaydi(x, 'ev-oyna'); } oynaBasla(); };
  window.evSeraya = () => { const i = K.GZ(K.S().cur).plots.findIndex(p => p && p.t === 'sera' && p.born); if (i < 0) return toastGoster(Y('Önce sera kur.', 'Build a greenhouse first.'), 'amber'); kapat(); if (!A) seraGir(i); };
  window.evAdim = adim; window.evAdimHtml = adimHtml; window.evAdimBas = adimBas;
  function panel(k) { const sh = G('evSheet'), ayni = A && A.pk === k, st = sh ? sh.scrollTop : 0; panel0(k); if (A && k !== 'yatak') { A.pk = k; A.pkT = Date.now(); adimBas(k); } else if (A) { A.pk = k; A.pkT = Date.now(); } if (ayni && sh) sh.scrollTop = st; /* aynı panel yenilenince kaydırma korunur */ }
  function panel0(k) {
    const e = E(); zamanDus();
    if (k === 'yatak') yatakGir();
    else if (k === 'sarj') sheet(window.pinSarjHtml ? pinSarjHtml() : '');
    else if (k === 'masa') { const m = mut(); if (m.tabak && tokMu()) { sheet(`<div class="evK"><b>${m.tabak.ad}</b><div class="sub" style="margin:4px 0;color:#b9b4f5">${Y('Tokluk dolu. Yemek masada bekler.', 'You are full. The meal waits on the table.')}</div></div>`); } else if (m.tabak) yemeyeBasla(); else if (m.pis) sheet(`<div class="evK"><b>Masa</b><div class="sub" style="margin:4px 0;color:#b9b4f5">${m.pis.ad} pişiyor • kalan ${kalanTxt(m.pis.bit - Date.now())}</div>${hizBtn(m)}</div>`); else sheet('<div class="evK"><b>Masa</b><div class="sub" style="margin-top:4px;color:#b9b4f5">Masa boş.</div></div>'); }
    else if (k === 'mutfak') {
      mutfakPanel();
    } else if (k === 'lamba' || k === 'tup') { gazPanel();
    } else if (k === 'minibar') { minibarPanel();
    } else if (k === 'dus') { dusPanel();
    } else if (k === 'buluntu') { buluntuPanel();
    } else if (k === 'raf') {
      sheet(`<div class="evK"><b>Erzak rafı</b><div class="sub" style="margin:4px 0 0;color:#b9b4f5">Dünya'dan gelen konserveler: ${e.erzak}/${ERZAK_BASLA}. Her yemekte biri azalır.</div></div>`);
    } else if (k === 'dolap') {
      if (A.secT) { const q = A.secT; A.secT = null; bilTarif(q); } else bilesimPanel();
    } else if (k === 'lab') labPanel();
    else if (k === 'pencere') kutuPanel();
  }
  /* ---------- laboratuvar tezgâhı ---------- */
  const eksik = (id, e) => TOHUM[id].mal.map(s => [s, Math.max(0, TARIF_ADET - (e.dolap[s] || 0))]).filter(a => a[1] > 0);
  /* Tezgâh = SERA SEBZELERİ: yalnız serada yetişen tohumlar burada üretilir; kilitliler gölge olarak görünür (dolap: deneme kutusu tohumları + karışımlar) */
  const SEB_SVG = {
    pancar: '<path d="M32 25c13 0 19 8 17 17-2 9-11 11-14 13l-3 7-3-7c-3-2-12-4-14-13-2-9 4-17 17-17z" fill="#7d1b45"/><path d="M21 35c2-4 6-5 9-5" stroke="#c4587f" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M20 45c7 4 17 4 24 0" stroke="#a83763" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M30 26C26 17 20 12 13 11M32 26c0-9 1-15 3-20M34 26c3-8 9-12 17-13" stroke="#4f9d4a" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M30 26C26 17 20 12 13 11M32 26c0-9 1-15 3-20M34 26c3-8 9-12 17-13" stroke="#b03060" stroke-width="2" stroke-linecap="round" fill="none"/>',
    bezelye: '<path d="M7 27c4 21 30 31 49 11 2-2 1-5-2-5-17 3-31-1-42-10-3-2-6 0-5 4z" fill="#3f8a3c"/><path d="M12 28c11 10 26 14 41 9-14 11-34 8-41-9z" fill="#a5dc7c"/><g fill="#6cbf4a" stroke="#3f8a3c" stroke-width="1.200"><circle cx="21" cy="35" r="5"/><circle cx="31" cy="39" r="5.500"/><circle cx="42" cy="40" r="5"/></g><path d="M9 23c-1-5-4-7-6-8M9 23c3-3 5-4 9-4" stroke="#4f9d4a" stroke-width="3" stroke-linecap="round" fill="none"/>',
    patates: '<ellipse cx="32" cy="35" rx="22" ry="16" fill="#c99a5b" transform="rotate(-14 32 35)"/><path d="M15 32c4-9 16-13 27-9" stroke="#e8c48c" stroke-width="3" fill="none" stroke-linecap="round"/><g fill="#8a6233"><circle cx="24" cy="38" r="1.800"/><circle cx="36" cy="33" r="1.800"/><circle cx="41" cy="40" r="1.500"/><circle cx="31" cy="44" r="1.500"/></g>',
    patlican: '<path d="M41 17c10 8 11 25 1 33-9 7-23 5-26-4-3-8 5-12 11-17 5-4 7-11 14-12z" fill="#5b2a86"/><path d="M40 24c5 6 5 15 0 21" stroke="#a678d6" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M33 20c2-6 9-9 15-5 2 3 1 7-2 9-4-3-8-4-13-4z" fill="#4f9d4a"/><path d="M45 15l5-7" stroke="#3d7d3a" stroke-width="4" stroke-linecap="round"/>',
    sogan: '<path d="M32 14c2 8 19 11 19 25 0 9-8 15-19 15s-19-6-19-15c0-14 17-17 19-25z" fill="#c4693a"/><path d="M32 20c-7 9-9 22-4 33M32 20c7 9 9 22 4 33" stroke="#f0b387" stroke-width="2" fill="none"/><path d="M32 16c-1-5-4-7-6-9M32 16c1-5 3-7 6-9" stroke="#7fae57" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M27 54l-2 5M32 54v5M37 54l2 5" stroke="#d9c3a0" stroke-width="2" stroke-linecap="round"/>',
    kabak: '<ellipse cx="18" cy="38" rx="12" ry="16" fill="#d9731f"/><ellipse cx="46" cy="38" rx="12" ry="16" fill="#d9731f"/><ellipse cx="25" cy="38" rx="11" ry="18" fill="#ee8a2f"/><ellipse cx="39" cy="38" rx="11" ry="18" fill="#ee8a2f"/><ellipse cx="32" cy="38" rx="8" ry="18" fill="#f9a550"/><path d="M32 21c0-6 2-9 7-11" stroke="#4d8a3e" stroke-width="5" stroke-linecap="round" fill="none"/>',
    acibiber: '<path d="M44 20c5 14-4 32-28 37 9-8 12-15 14-25 1-9 9-16 14-12z" fill="#d92b2b"/><path d="M41 25c1 9-3 18-11 25" stroke="#ff9a8a" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M30 24c1-7 13-10 17-3-5 1-11 1-17 3z" fill="#4f9d4a"/><path d="M40 18c0-5 3-8 7-9" stroke="#3d7d3a" stroke-width="4" stroke-linecap="round" fill="none"/>',
    brokoli: '<path d="M27 36h10l3 20H24z" fill="#9ccc65"/><path d="M27 42l-9-6M37 42l9-6" stroke="#9ccc65" stroke-width="6" stroke-linecap="round"/><g fill="#3f8f3f"><circle cx="17" cy="29" r="9"/><circle cx="47" cy="29" r="9"/><circle cx="32" cy="19" r="12"/><circle cx="24" cy="27" r="9"/><circle cx="40" cy="27" r="9"/></g><g fill="#6cbf5c"><circle cx="28" cy="15" r="3"/><circle cx="37" cy="19" r="3"/><circle cx="17" cy="26" r="2.500"/><circle cx="46" cy="26" r="2.500"/></g>'
  };
  function labPanel() {
    const e = E(), sv = seraN() > 0, sb = ZORLUK.kilit.yapi_sera || 25, sAcik = window.__kademeHepsi || kilitAcik('yapi_sera'), kare = s => `<i class="tzEl" style="${typeof blokStil === 'function' ? blokStil(s) : 'background:#446'}" data-yok="${(e.dolap[s] || 0) >= TARIF_ADET ? 0 : 1}"></i>`;
    const durum = sv ? `<button class="evS" onclick="evSeraya()">${Y('Seraya git', 'Go to greenhouse')} ›</button>` : sAcik ? `<button class="evS" onclick="evIcKapat();yapiKurGit('sera')">${Y('Sera kur', 'Build greenhouse')} ›</button>` : `<span class="tzKl">${svgIk('lock', 13)} ${Y('Bölüm', 'Level')} ${sb}</span>`;
    sheet(`<div class="evK tzBas"><div><b>${Y('Sera sebzeleri', 'Greenhouse vegetables')}</b><div class="sub" style="color:#b9b4f5">${Y('Tohumu burada üret, serada yetiştir.', 'Make seeds here, grow them in the greenhouse.')}</div></div>${durum}</div><div class="tzIz">${SIRA.filter(seraOzel).map(id => { const T = TOHUM[id], ac = acik(id), ek = ac ? eksik(id, e) : [], n = e.tohum[id] || 0;
      return `<div class="evK tzKart" data-id="${id}" data-kilit="${ac ? 0 : 1}"><svg viewBox="0 0 64 64" width="48" height="48" aria-hidden="true">${SEB_SVG[id]}</svg><b>${sebAd(id)}</b>${ac ? `<div class="tzEs">${T.mal.map(kare).join('<em>+</em>')}</div><small>${n ? Y(`Tohum ×${n}`, `Seeds ×${n}`) : ek.length ? Y('Eksik: ', 'Missing: ') + ek.map(q => q[0]).join(', ') : sureTxt(T.dk)}</small><button class="evB" onclick="evUret('${id}')" ${ek.length ? 'disabled' : ''}>${Y('Üret', 'Make')}</button>` : `<span class="tzKl">${svgIk('lock', 13)} ${Y('Bölüm', 'Level')} ${T.bolum}</span>`}</div>`; }).join('')}</div>`);
  }
  window.evUret = id => {
    const e = E(), T = TOHUM[id]; if (!T || !A || A.lab) return; if (!acik(id)) return toastGoster(`${T.sebze}: Bölüm ${T.bolum}`, 'sky');
    const ek = eksik(id, e); if (ek.length) { A.lab = { p: 0, ok: false }; try { muzikMotoru.titret(30); } catch (x) { hataKaydi(x, 'ev-tit'); } panel('lab'); return toastGoster(`Madende ${ek.map(([s, n]) => '+' + n + ' ' + s).join(' • ')}`, 'amber'); }
    T.mal.forEach(s => { e.dolap[s] -= TARIF_ADET; }); saatEkle(20); const nT = window.dgVerim ? Math.max(1, Math.round(2 * dgVerim())) : 2; e.tohum[id] = (e.tohum[id] || 0) + nT; e.rec[id] = 1; turYap('uret'); A.lab = { p: 0, ok: true }; v3Yaz();
    try { muzikMotoru.efektCal('saf'); muzikMotoru.titret([20, 30, 20]); } catch (x) { hataKaydi(x, 'ev-ses'); } toastGoster(`${T.ad} ×${nT} elde edildi`, 'emerald'); panel('lab');
  };
  /* ---------- deneme kutusu / sera ---------- */
  const seraOzel = id => TOHUM[id].bolum > (ZORLUK.kilit.yapi_sera || 25); // sera açıldıktan sonra gelen sebzeler yalnız serada yetişir (deneme kutusu = başlangıç sebzeleri)
  window.__seraOzel = seraOzel;
  function kutuPanel() {
    senk(); const e = E(), n = kutuSayi(), sl = []; let bos = -1, bosN = 0;
    for (let i = 0; i < n; i++) { const k = e.kutu[i]; if (!k) { if (bos < 0) bos = i; bosN++; continue; }
      const hz = k.buy >= k.gerek, u = buyutUcret(k);
      sl.push(satirHtml(sebIk(k.id), sebAd(k.id), hz ? Y(`+${TOHUM[k.id].n} sebze • +${hasatAltin(k.id, false)} altın`, `+${TOHUM[k.id].n} vegetables • +${hasatAltin(k.id, false)} gold`) : `${sureTxt(kalan(k))}<i style="display:block;height:6px;border-radius:3px;background:rgba(255,255,255,.14);margin-top:4px;overflow:hidden"><i style="display:block;height:100%;width:${Math.round(k.buy / k.gerek * 100)}%;background:#4ade80"></i></i>`,
        hz ? `<button class="evB" onclick="evHasat(${i})">${Y('Topla', 'Harvest')}</button>` : `<button class="evB" onclick="evBuyut(${i})" ${oyunDurumu.altin >= u ? '' : 'disabled'}>${Y('Büyüt', 'Grow')} ◎${u}</button>`)); }
    const toh = Object.entries(e.tohum).filter(([id, c]) => c > 0 && TOHUM[id] && !seraOzel(id));
    if (bos >= 0) toh.forEach(([id, c]) => sl.push(satirHtml(sebIk(id), `${Y(TOHUM[id].ad, sebAd(id) + ' seed')} ×${c}`, sureTxt(TOHUM[id].dk), `<button class="evB" onclick="evEk('${id}',${bos})">${Y('Ek', 'Plant')}</button>`)));
    if (!sl.length) sl.push(`<div class="evSt" data-yok="1"><div class="evAd">${Y('Tohum yok', 'No seeds')}</div></div>`);
    sheet(basHtml(Y('Deneme kutusu', 'Seed box'), bosN ? (n > 1 ? Y(`${bosN} boş yuva`, `${bosN} free slots`) : Y('Boş', 'Empty')) : Y('Dolu', 'Full')) + sl.join(''));
  }
  window.evEk = (id, i) => { const e = E(); if (seraOzel(id)) return toastGoster('Bu tohum yalnız seraya ekilir.', 'amber'); if ((e.tohum[id] || 0) < 1 || e.kutu[i]) return; e.tohum[id]--; e.kutu[i] = { id, buy: 0, gerek: TOHUM[id].dk, t: Date.now(), s: 0 }; turYap('ek'); v3Yaz(); try { muzikMotoru.efektCal('saf'); } catch (x) { hataKaydi(x, 'ev-ses'); } toastGoster(TOHUM[id].ad + ' ekildi', 'emerald'); if (A) A.hs = 0; panel('pencere'); };
  window.evBuyut = i => { senk(); const e = E(), k = e.kutu[i], u = buyutUcret(k); if (!k || !u) return; if (oyunDurumu.altin < u) return toastGoster(`${u} altın gerek`, 'amber'); oyunDurumu.altin -= u; k.buy = k.gerek; try { hudYenile(); v3Yaz(); muzikMotoru.efektCal('saf'); muzikMotoru.titret(15); } catch (x) { hataKaydi(x, 'ev-buyut'); } toastGoster(`${TOHUM[k.id].sebze} büyüdü (−${u} altın)`, 'emerald'); panel('pencere'); };
  window.evHasat = i => { const e = E(), k = e.kutu[i]; if (!k || k.buy < k.gerek) return; const ga = hasatAltin(k.id, false); oyunDurumu.altin += ga; e.sebze[k.id] = (e.sebze[k.id] || 0) + TOHUM[k.id].n; e.tohum[k.id] = (e.tohum[k.id] || 0) + 1; e.kutu[i] = null; v3Yaz(); try { muzikMotoru.efektCal('saf'); muzikMotoru.titret(25); } catch (x) { hataKaydi(x, 'ev-ses'); } v3Yaz(); toastGoster(`${TOHUM[k.id].sebze} ×${TOHUM[k.id].n} → Minibar (${e.sebze[k.id]}) • +tohum • +${ga} altın`, 'emerald'); if (A) { hsKur(); A.hs = 1; } panel('pencere'); };
  /* ---------- uyku / yemek ---------- */
  window.evUyu = () => { if (!A) return; if (uykuAktif()) return uykuSheet(); if (!A.yatakta) { A.av.x = 96; A.av.y = 352; A.yatakta = true; } yatakModal(); }; // yatağa gir + süre seçici
  window.evUyuSec = saat => {
    const e = E(); if (!A || A.uyku || uykuAktif()) return; if (e.enerji >= C.uykuEsik) return toastGoster('Enerji yeterli. Önce bölüm oyna.', 'amber');
    saat = cl(+saat || 0, 1, 12); G('evModal').style.display = 'none'; A.modal = 0; senk(); const kon = 1 + evOzellik(evLv()).uyku + .05 * turbLv(), kal = uykuKalite(e, e.saat), gel = Math.round(Math.min(100 - e.enerji, saat * 12.5 * kon * kal.q));
    try { muzikMotoru.titret(15); } catch (x) { hataKaydi(x, 'ev-tit'); }
    e.uy2 = { bit: Date.now() + Math.ceil(saat * C.uykuDkSaat) * 60000, saat, gel, tk: saat * C.zindelik.uykuTok }; e.pijama = 1; v3Yaz(); try { toastGoster('Pijamanı giydin.', 'sky'); } catch (x2) { hataKaydi(x2); }
    sheet('<div class="evK" style="text-align:center;color:#b9b4f5">Zzz…</div>');
    A.uyku = { p: 0, h: Math.min(saat, 3), s0: e.saat, bitti: () => { A.yatakta = false; A.av.x = 158; A.av.y = 374; A.av.dir = 1; A.yol = null; konumKaydet(); uykuSheet(); } };
  };
  window.evGazDoldur = () => { if (!A) return; kapat(); setTimeout(() => { try { window.suAltiAc(); } catch (er) { hataKaydi(er, 'ev-gol'); } }, 350); }; // gaz yalnız metan dalışından gelir
  /* Yemekler: tokluk = sebzelerin temel tokluk toplamı × (1 + 0,25 × katkı sayısı). Katkı: tuz, şeker. */
  const YEMEK = {
    haslama: { ad: 'Haşlanmış havuç', mal: { filiz: 1 } },
    havuclu: { ad: 'Havuçlu salata', mal: { filiz: 1, golet: 1 }, enerji: 3, cig: 1 },
    salata: { ad: 'Salata', mal: { golet: 1, isik: 1 }, enerji: 5, cig: 1 },
    bahce: { ad: 'Domates salatası', mal: { isik: 1, salatalik: 1 }, enerji: 6, cig: 1 },
    yesil: { ad: 'Ispanak salatası', mal: { ispanak: 1, turp: 1 }, enerji: 6, cig: 1 },
    acili: { ad: 'Acılı salata', mal: { isik: 1, acibiber: 1 }, enerji: 8, cig: 1 },
    misir: { ad: 'Közlenmiş mısır', mal: { misir: 1 }, tuz: 1 },
    corba: { ad: 'Sebze çorbası', mal: { filiz: 1, patates: 1 }, tuz: 1, yagli: 1 },
    tatli: { ad: 'Kabak tatlısı', mal: { kabak: 1 }, seker: 1, altin: 10 },
    fasulye: { ad: 'Kuru fasulye', mal: { fasulye: 1 }, tuz: 1 },
    turpsal: { ad: 'Turp salatası', mal: { turp: 1, salatalik: 1 }, cig: 1 },
    ispanak: { ad: 'Ispanak sote', mal: { ispanak: 1 }, yagli: 1 },
    patlican: { ad: 'Patlıcan kızartma', mal: { patlican: 1 }, tuz: 1, yagli: 1 },
    sogan: { ad: 'Soğan çorbası', mal: { sogan: 1 }, tuz: 1 },
    sote: { ad: 'Brokoli biber sote', mal: { brokoli: 1, acibiber: 1 }, yagli: 1 },
    pancar: { ad: 'Pancar çorbası', mal: { pancar: 1 }, tuz: 1 },
    bezelye: { ad: 'Havuçlu bezelye', mal: { bezelye: 1, filiz: 1 }, tuz: 1, yagli: 1 },
    guvec: { ad: 'Güveç', herhangi: 3, tuz: 1, yagli: 1 }
  };
  const yemekAcik = id => { const y = YEMEK[id]; return y.herhangi ? acik('misir') : Object.keys(y.mal).every(acik) && (!y.tuz || bolumNo() >= 14) && (!y.seker || bolumNo() >= 41); };
  function yemekHesap(id, e) {
    const y = YEMEK[id], sb = e.sebze || {}; let mal = y.mal;
    if (y.herhangi) { mal = {}; let n = y.herhangi; Object.keys(sb).filter(k => sb[k] > 0 && TOHUM[k]).sort((a, b) => TOHUM[b].tok - TOHUM[a].tok).forEach(k => { const al = Math.min(n, sb[k]); if (al > 0) { mal[k] = al; n -= al; } }); if (n > 0) mal = null; }
    const yag = !!(y.yagli && bolumNo() >= 20 && (e.yag || 0) >= 1), katki = (y.tuz ? 1 : 0) + (y.seker ? 1 : 0) + (yag ? 1 : 0), ad = o => Object.entries(o || {}).map(([k, n]) => TOHUM[k].sebze + (n > 1 ? ' ×' + n : '')).join(' + ');
    const tamam = !!mal && Object.entries(mal).every(([k, n]) => (sb[k] || 0) >= n) && (!y.tuz || (e.tuz || 0) >= 1) && (!y.seker || (e.seker || 0) >= 1);
    const tok = Math.round(Object.entries(mal || y.mal || {}).reduce((a, [k, n]) => a + TOHUM[k].tok * n, 0) * (1 + .25 * katki)) || Math.round(3 * 25 * (1 + .25 * katki));
    return { tamam, mal, tok, y, yag, etiket: (y.herhangi ? '3 sebze' : ad(y.mal)) + (y.tuz ? ' + Tuz' : '') + (y.seker ? ' + Şeker' : '') + (yag ? ' + Yağ' : '') };
  }
  /* Pişirme: sebze/gaz hemen harcanır; yemek gerçek zamanda pişer (altınla kısalır), tabakta masaya gelir, oyuncu masada yer. */
  Object.assign(window.__evIc, { YEMEK, yemekAcik, dusGor }); // tests/fayda.js
  const mut = () => { const e = E(); if (!e.mut) e.mut = { pis: null, tabak: null }; return e.mut; };
  const sureDk = tok => Math.max(2, Math.round(1 + tok / 20)), HIZ_ALTIN = 3; // dk başına 3 altın
  const hizBtn = m => { const dk = Math.max(1, Math.ceil((m.pis.bit - Date.now()) / 6e4)), ucret = dk * HIZ_ALTIN; return `<button class="evB" onclick="evHizlandir()" style="width:100%;margin-top:6px" ${oyunDurumu.altin >= ucret ? '' : 'disabled'}>Hızlandır (${ucret} altın)</button>`; };
  const pisiyorMu = () => { const m = E().mut; return !!(m && m.pis && Date.now() < m.pis.bit); };
  function mutKontrol() { const m = E().mut; if (m && m.pis && Date.now() >= m.pis.bit) { m.tabak = m.pis; m.pis = null; v3Yaz(); if (A) { try { toastGoster(`${m.tabak.ad} hazır`, 'emerald'); muzikMotoru.efektCal('saf'); } catch (x) { hataKaydi(x, 'ev-ses'); } if (A.pk === 'mutfak') panel('mutfak'); } } }
  /* Yemek hazırsa kahraman kendiliğinden masaya yürür ve yer. Oyuncu o sırada sürüyorsa, uyuyorsa ya da bir kartla ilgileniyorsa bitmesini bekler;
     yolda eliyle yön değiştirirse zorlanmaz (aynı yemek için bir kez denenir), "Masaya git" kartı kalır. */
  const tokMu = () => E().tokluk >= 99; // tokken yenmez: tabak masada, sebze minibarda bekler
  const sofraOto = () => { const d = mut().tabak; return !!(A && d && E().tokluk <= 90 && (A.sofra !== (d.bas || 1) || A.yol.length)); }; // kendiliğinden gidecek ya da yolda: düğme gösterilmez
  function sofrayaGit() {
    const d = mut().tabak; if (E().tokluk > 90) return; if (!d || !A || A.sofra === (d.bas || 1) || mesgul() || A.cubuk || A.yol.length || G('pinSor')) return;
    if (performance.now() - (A.dok || 0) < (!A.pk || A.pk === 'mutfak' || A.pk === 'masa' ? 900 : 2500)) return;
    A.sofra = d.bas || 1; git('masa');
  }
  window.evYemek = tur => {
    const e = E(); if (!A) return; const m = mut(); if (m.pis || m.tabak) return toastGoster(m.tabak ? 'Önce yemeği ye.' : 'Yemek pişiyor.', 'sky');
    if (gaz().depo < 5) return toastGoster('Gaz bitti: metan dalışı.', 'amber');
    let tok, ad, en = 0, altin = 0;
    if (tur === 'erzak') { if (e.erzak < 1) return; e.erzak--; tok = 40; ad = 'Erzak yemeği'; }
    else { const y = YEMEK[tur]; if (!y) return; const r = yemekHesap(tur, e); if (!r.tamam) return; Object.entries(r.mal).forEach(([k, n]) => { e.sebze[k] -= n; }); if (y.tuz) e.tuz--; if (y.seker) e.seker--; if (r.yag) e.yag--; tok = r.tok; ad = y.ad; en = y.enerji || 0; altin = y.altin || 0; }
    gaz().depo = Math.max(0, gaz().depo - 5); saatEkle(20); const n = Date.now(); m.pis = { id: tur, ad, tok, en, altin, bas: n, bit: n + sureDk(tok) * 6e4 }; v3Yaz();
    try { muzikMotoru.efektCal('saf'); } catch (x) { hataKaydi(x, 'ev-ses'); } toastGoster(`${ad}: ${sureDk(tok)} dk`, 'emerald'); panel('mutfak');
  };
  window.evHizlandir = () => { const m = mut(); if (!m.pis) return; const dk = Math.max(1, Math.ceil((m.pis.bit - Date.now()) / 6e4)), u = dk * HIZ_ALTIN; if (oyunDurumu.altin < u) return toastGoster(`${u} altın gerek`, 'amber'); oyunDurumu.altin -= u; m.pis.bit = Date.now(); try { hudYenile(); } catch (x) { } mutKontrol(); v3Yaz(); if (A && A.pk) panel(A.pk); };
  function yemeyeBasla() {
    const m = mut(), d = m.tabak; if (!d || !A || A.yeme) return; A.av.dir = 1; A.yeme = { t0: performance.now(), d }; sheet('<div class="evK" style="text-align:center;color:#b9b4f5">Afiyet olsun…</div>');
    setTimeout(() => { try { const e = E(); m.tabak = null; e.tokluk = cl(e.tokluk + d.tok, 0, 100); turYap('ye'); if (d.en) e.enerji = cl(e.enerji + d.en, 0, 100); if (d.altin) oyunDurumu.altin += d.altin; saatEkle(15); v3Yaz(); toastGoster(`Afiyet olsun: +${d.tok} tokluk`, 'emerald'); } catch (x) { hataKaydi(x, 'ev-ye'); } finally { if (A) { A.yeme = null; panel('mutfak'); } } }, 3600);
  }
  /* ---------- MİNİBAR: hasat edilen sebzeler burada durur; ne eksik, ne kadar doyurur görünür ---------- */
  const CIG = 0.5; // çiğ yemek: sebzenin tokluğunun yarısı
  /* EVİN GAZI: tek depo; ocak, lamba, (güneş paneli yoksa) duş ve Öncü-1 buradan beslenir. Tüpe ya da lambaya dokununca aynı kart. */
  const PIS_GAZ = 5, DUS_GAZ = 10, YAK_GAZ = 50, YAK_ART = 10, yakitVar = () => window.hkYakitEkle && (v3.zirve || 0) >= 50 && v3.hk && !v3.hk.bit && (v3.hk.yakit || 0) < 100;
  function gazPanel() {
    const p = gazDurum().pct, n = Math.floor(p / PIS_GAZ), sat = (ad, d) => `<div class="tpS"><span>${ad}</span><b>${d}</b></div>`, bugun = E().gazYak === gunNoE();
    sheet(`<div class="evK"><div class="tpB"><b>${Y('Evin gazı', 'House gas')}</b><b style="color:${p <= 20 ? '#fca5a5' : '#5eead4'}">%${p}</b></div>
      ${sat(Y('Ocak', 'Stove'), Y(`${n} yemek`, `${n} meals`))}${sat(Y('Lamba', 'Lamp'), p <= 10 ? Y('Sönüyor', 'Going out') : Y('Yanıyor', 'On'))}${dusKur() ? sat(Y('Duş', 'Shower'), panelVar() ? Y('Güneşle ısınır', 'Solar heated') : Y(`${Math.floor(p / DUS_GAZ)} duş`, `${Math.floor(p / DUS_GAZ)} showers`)) : ''}${yakitVar() ? sat('Öncü-1', Y(`Yakıt %${v3.hk.yakit || 0}`, `Fuel ${v3.hk.yakit || 0}%`)) : ''}
      ${KA('metan') ? `<button class="evB" onclick="evGazDoldur()" style="width:100%;margin-top:8px">${Y('Metan dalışına git', 'Go methane diving')}</button>` : `<button class="evB" onclick="evDolapAc('C+H')" style="width:100%;margin-top:8px">${Y('Gaz üret: C + H', 'Make gas: C + H')}</button>`}${yakitVar() ? `<button class="evS" onclick="evGazYakit()" style="width:100%;height:42px;margin-top:8px" ${bugun || p < YAK_GAZ ? 'disabled' : ''}>${bugun ? Y('Öncü-1: bugün aktarıldı', 'Pioneer-1: sent today') : Y(`Öncü-1'e aktar: −%${YAK_GAZ} gaz, +%${YAK_ART} yakıt`, `Send to Pioneer-1: −${YAK_GAZ}% gas, +${YAK_ART}% fuel`)}</button>` : ''}${p <= 35 && window.adHooks ? '<button class="evB" onclick="adHooks.acilReaktor()" style="width:100%;margin-top:8px;opacity:.9">Acil Reaktör Desteği (reklam)</button>' : ''}</div>`);
  }
  window.evGazYakit = () => { const e = E(), g = gaz(); if (!A || !yakitVar() || e.gazYak === gunNoE() || g.depo < YAK_GAZ) return; g.depo -= YAK_GAZ; e.gazYak = gunNoE(); hkYakitEkle(YAK_ART); v3Yaz(); try { muzikMotoru.efektCal('saf'); muzikMotoru.titret(20); } catch (x) { hataKaydi(x, 'gaz-yakit'); } panel('tup'); };
  function dusPanel() {
    if (!dusKur()) return sheet(`<div class="evK"><b>Duşakabin</b><div class="sub" style="margin:4px 0 8px;color:#b9b4f5">Su ister. Güneş paneli yoksa suyu gaz ısıtır.</div><button class="evB" onclick="evDusKur()" style="width:100%" ${oyunDurumu.altin >= DUS_FIYAT ? '' : 'disabled'}>Duşakabin kur (${DUS_FIYAT} altın)</button></div>`);
    const e = E(), su = e.su | 0, gunes = panelVar(), isi = gunes || gaz().depo >= DUS_GAZ, ok = su >= DUS_SU && isi;
    sheet(`<div class="evK"><b>Duşakabin</b><div class="sub" style="margin:4px 0 8px;color:#b9b4f5">Su ve sıcak su: tazelen, enerji kazan.</div>
      <div class="sub" style="color:${su >= DUS_SU ? '#86efac' : '#fca5a5'}">💧 Su deposu ${su}/${evSuCap()}${su >= DUS_SU ? '' : ' • H+O su gerekli'}</div>
      <div class="sub" style="color:${isi ? '#86efac' : '#fca5a5'};margin-bottom:8px">${gunes ? '☀️ Güneşle ısınır' : isi ? `Gazla ısınır: −%${DUS_GAZ} gaz` : 'Gaz yetersiz: metan dalışı'}</div>
      <button class="evB" onclick="evDusAl()" style="width:100%;${ok ? '' : 'opacity:.6'}">🚿 Duş Al</button></div>`);
  }
  window.evDusKur = () => { if (!A || dusKur()) return; if (oyunDurumu.altin < DUS_FIYAT) return toastGoster(`${DUS_FIYAT} altın gerek`, 'amber'); oyunDurumu.altin -= DUS_FIYAT; E().dusK = 1; try { hudYenile(); v3Yaz(); muzikMotoru.efektCal('saf'); muzikMotoru.titret(15); } catch (x) { hataKaydi(x, 'dus-kur'); } toastGoster('Duşakabin kuruldu', 'emerald'); hsKur(); dusPanel(); };
  window.evDusAl = () => {
    const e = E(); if (!A || A.dus && performance.now() - A.dus < DUS_MS) return;
    if ((e.su | 0) < DUS_SU) { try { muzikMotoru.titret(30); } catch (x) { } return toastGoster('💧 H+O su gerekli', 'amber'); }
    const gunes = panelVar(); if (!gunes && gaz().depo < DUS_GAZ) { try { muzikMotoru.titret(30); } catch (x) { } return toastGoster('Gaz yetersiz: metan dalışı', 'amber'); }
    if (e.enerji >= 99 && e.taze === gunNoE()) return toastGoster('Zaten tazesin.', 'sky');
    if (!gunes) gaz().depo -= DUS_GAZ; e.su -= DUS_SU; const once = e.enerji; e.enerji = cl(e.enerji + 12 + 3 * (Math.max(1, panelLv()) - 1), 0, 100); e.taze = gunNoE(); saatEkle(15); A.dus = performance.now(); v3Yaz();
    try { muzikMotoru.efektCal('saf'); muzikMotoru.titret([15, 20, 15]); } catch (x) { hataKaydi(x, 'dus-ses'); }
    toastGoster(`🚿 Tazelendin +${Math.round(e.enerji - once)} enerji`, 'emerald'); dusPanel(); senk();
  };
  const DUS_MS = 10000, DUS_SU = 20, DUS_FIYAT = 60, gunNoE = () => Math.floor(Date.now() / 864e5);
  /* ---- ORTAK PANEL DÜZENİ: başlık (ad + tek bilgi + ×) ve satırlar (resim, ad, kısa bilgi, TEK düğme). Minibar, ocak, dolap ve deneme kutusu aynı düzeni kullanır. ---- */
  Object.assign(SEB_SVG, {
    filiz: '<path d="M20 26c-3 13 2 27 8 33 9-4 19-16 19-30-6-8-21-10-27-3z" transform="rotate(24 32 38)" fill="#e8772e"/><path d="M27 32l9 4M24 40l8 3" stroke="#b9541a" stroke-width="2" stroke-linecap="round"/><path d="M39 23c-2-7-1-12 2-17M41 24c3-7 7-10 12-12M42 27c6-3 10-3 14-1" stroke="#4f9d4a" stroke-width="4" stroke-linecap="round" fill="none"/>',
    golet: '<path d="M32 58C12 56 7 40 12 28c2-8 9-9 12-14 5-6 12-6 16 0 4 5 11 6 13 14 4 12-2 28-21 30z" fill="#5fae4b"/><path d="M32 56c-12-3-15-15-10-24 3-6 7-6 10-11 3 5 8 5 10 11 5 9 1 21-10 24z" fill="#94d06a"/><path d="M32 55V28M32 42l-8-7M32 47l8-9" stroke="#dcf2bd" stroke-width="2.500" stroke-linecap="round" fill="none"/>',
    turp: '<path d="M32 24c13 0 19 8 17 18-2 8-10 11-14 13l-3 7-3-7c-4-2-12-5-14-13-2-10 4-18 17-18z" fill="#cf2f5e"/><path d="M29 55l3 7 3-7c2-1 4-2 6-4H23c2 2 4 3 6 4z" fill="#f6dbe3"/><path d="M22 33c2-3 5-4 8-4" stroke="#f08aa8" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M31 25C28 15 22 11 15 10M32 25c0-9 1-14 3-19M33 25c3-9 9-13 16-14" stroke="#4f9d4a" stroke-width="5" stroke-linecap="round" fill="none"/>',
    salatalik: '<path d="M13 47C8 40 12 34 20 29c9-6 17-14 25-18 7-2 11 5 7 12-7 11-18 22-29 26-4 2-8 1-10-2z" fill="#3f8a3c"/><path d="M18 42c10-5 21-14 28-25" stroke="#7fc466" stroke-width="3" stroke-dasharray="5 5" stroke-linecap="round" fill="none"/>',
    fasulye: '<path d="M10 40c4 14 26 15 38-2 6-9 7-18 6-24-6 0-7 6-12 12C32 38 20 33 13 34c-3 1-4 3-3 6z" fill="#5da34a"/><g fill="#97d07a"><circle cx="21" cy="42" r="4"/><circle cx="32" cy="40" r="4"/><circle cx="41" cy="33" r="4"/></g>',
    misir: '<path d="M32 6c9 5 12 17 11 29-1 10-5 17-11 21-6-4-10-11-11-21C20 23 23 11 32 6z" fill="#f2c230"/><path d="M26 14v36M32 9v44M38 14v36M22 22h20M21 30h22M22 38h20" stroke="#c98f12" stroke-width="1.500"/><path d="M32 60C18 57 12 44 14 28c9 5 15 15 18 32zM32 60c14-3 20-16 18-32-9 5-15 15-18 32z" fill="#5da34a"/>',
    isik: '<circle cx="32" cy="37" r="21" fill="#d93a2b"/><path d="M19 31c2-5 6-8 10-8" stroke="#ff9a8a" stroke-width="3.500" stroke-linecap="round" fill="none"/><path d="M32 21l-11-5 8-1 3-8 3 8 8 1z" fill="#4f9d4a" stroke="#4f9d4a" stroke-width="3" stroke-linejoin="round"/>',
    ispanak: '<path d="M30 58C12 48 12 24 30 6c16 18 17 42 0 52z" fill="#2f7d3b"/><path d="M31 60V14M31 30l-8-6M31 40l-9-6M31 32l8-7M31 42l8-7" stroke="#8fd07f" stroke-width="2.500" stroke-linecap="round" fill="none"/>',
    icecek: '<rect x="19" y="9" width="26" height="47" rx="5" fill="#1f9fb5"/><rect x="19" y="17" width="26" height="31" fill="#0c4a5e"/><rect x="22" y="11" width="4" height="43" rx="2" fill="#fff" opacity=".3"/><ellipse cx="32" cy="10" rx="13" ry="3.500" fill="#d5dbe5"/><path d="M35 19l-10 15h6l-2 12 10-15h-6z" fill="#fde047"/>',
    erzak: '<rect x="15" y="12" width="34" height="42" rx="5" fill="#8d97a8"/><rect x="15" y="21" width="34" height="23" fill="#d9572f"/><rect x="21" y="26" width="22" height="13" rx="2" fill="#fbeed6"/><ellipse cx="32" cy="13" rx="17" ry="5" fill="#d5dbe5"/>',
    guvec: '<path d="M10 30h44c0 16-7 26-22 26S10 46 10 30z" fill="#a4532c"/><ellipse cx="32" cy="30" rx="22" ry="7" fill="#e39a4a"/><path d="M24 18c-3-4 3-6 0-10M36 18c-3-4 3-6 0-10" stroke="#e9e6ff" stroke-width="2.500" stroke-linecap="round" fill="none"/>'
  });
  const sebIk = (id, yok) => `<svg viewBox="0 0 64 64" aria-hidden="true" data-yok="${yok ? 1 : 0}">${SEB_SVG[id] || ''}</svg>`;
  const basHtml = (ad, bilgi) => `<div class="evBas"><b>${ad}</b><span>${bilgi || ''}</span><button type="button" class="evX" onclick="evPanelKapat()" aria-label="${Y('Kapat', 'Close')}">×</button></div>`;
  const satirHtml = (ik, ad, bilgi, dg, yok) => `<div class="evSt" data-yok="${yok ? 1 : 0}"><div class="evIk${(ik.match(/<svg/g) || []).length > 1 ? ' iki' : ''}">${ik}</div><div class="evAd">${ad}${bilgi ? `<small>${bilgi}</small>` : ''}</div>${dg || ''}</div>`;
  window.evPanelKapat = () => { if (!A) return; A.pisir = false; genelSheet(); };
  window.evBasHtml = basHtml;
  const yemekAd = id => { const a = YEMEK[id].ad; try { return window.DIL_EN && dilAl() === 'en' ? (DIL_EN.tam[a] || a) : a; } catch (x) { return a; } };
  const yemekIk = (id, e) => { const y = YEMEK[id]; return y.herhangi ? sebIk('guvec', topla(e.sebze || {}) < y.herhangi) : Object.entries(y.mal).map(([k, n]) => sebIk(k, ((e.sebze || {})[k] || 0) < n)).join(''); };
  const eksikler = (id, e) => { const y = YEMEK[id], sb = e.sebze || {}, p = []; if (y.herhangi) { const n = y.herhangi - topla(sb); if (n > 0) p.push(Y(`${n} sebze`, `${n} vegetables`)); } else Object.entries(y.mal).forEach(([k, n]) => { if ((sb[k] || 0) < n) p.push(sebAd(k)); }); if (y.tuz && !((e.tuz || 0) >= 1)) p.push(Y('Tuz', 'Salt')); if (y.seker && !((e.seker || 0) >= 1)) p.push(Y('Şeker', 'Sugar')); return p; };
  const eksikSatir = (id, e) => satirHtml(yemekIk(id, e), yemekAd(id), Y('Eksik: ', 'Missing: ') + eksikler(id, e).join(', '), '', true);
  const yakin = (ids, e) => ids.slice().sort((a, b) => eksikler(a, e).length - eksikler(b, e).length);
  function minibarPanel() {
    const e = E(), sb = e.sebze || {}, tk = e.tokluk >= 99, sal = Object.keys(YEMEK).filter(id => YEMEK[id].cig && yemekAcik(id)), hz = sal.filter(id => yemekHesap(id, e).tamam), tl = Y('tokluk', 'fullness');
    const enD = e.enerji >= 99, ic = (e.icS | 0) > 0 ? satirHtml(sebIk('icecek'), `${Y('Enerji içeceği', 'Energy drink')} ×${e.icS}`, enD ? Y('Enerji dolu', 'Energy is full') : Y('Enerjiyi doldurur', 'Refills energy'), `<button class="evB" onclick="evIcecekIc()" ${enD ? 'disabled' : ''}>${Y('İç', 'Drink')}</button>`) : '';
    /* Tokken yenmez, hiçbir şey harcanmaz: yalnız ne kadar saklı olduğu görünür (hasat edilen adet aynen). */
    if (tk && topla(sb) > 0) return sheet(basHtml('Minibar', Y('Tokluk dolu', 'You are full')) + `<div class="sub evSakli" style="padding:10px 4px 4px;color:#fde68a">${Y(`${topla(sb)} sebze saklı. Bozulmaz, acıkınca yersin.`, `${topla(sb)} vegetables stored. They never spoil; eat when hungry.`)}</div>` + ic
      + SIRA.filter(id => (sb[id] || 0) > 0).map(id => satirHtml(sebIk(id), sebAd(id), TOHUM[id].cig ? `+${Math.round(TOHUM[id].tok * CIG)} ${tl}` : Y('Pişmesi gerek', 'Needs cooking'), `<b class="evAdet" style="font-size:18px;color:#fff;white-space:nowrap">${sb[id]} ${Y('adet', 'pcs')}</b>`)).join(''));
    const ye = f => `<button class="evB" onclick="${f}" ${tk ? 'disabled' : ''}>${Y('Ye', 'Eat')}</button>`;
    const s1 = hz.map(id => { const r = yemekHesap(id, e); return satirHtml(yemekIk(id, e), yemekAd(id), `+${r.tok} ${tl}`, ye(`evSalata('${id}')`)); });
    const s2 = SIRA.filter(id => (sb[id] || 0) > 0).sort((a, b) => (TOHUM[b].cig || 0) - (TOHUM[a].cig || 0)).map(id => { const T = TOHUM[id]; return satirHtml(sebIk(id), `${sebAd(id)} ×${sb[id]}`, T.cig ? `+${Math.round(T.tok * CIG)} ${tl}` : Y('Pişmesi gerek', 'Needs cooking'), T.cig ? ye(`evCigYe('${id}')`) : `<button class="evB" onclick="git('mutfak')">${Y('Pişir', 'Cook')}</button>`); });
    const pis = Object.keys(YEMEK).some(id => !YEMEK[id].cig && yemekAcik(id) && yemekHesap(id, e).tamam);
    const ek = s2.length ? yakin(sal.filter(id => !hz.includes(id)), e).slice(0, 2).map(id => eksikSatir(id, e)) : [];
    sheet(basHtml('Minibar', tk ? Y('Tokluk dolu', 'You are full') : s2.length || ic ? '' : Y('Minibar boş', 'Minibar is empty')) + ic + s1.join('') + s2.join('') + ek.join('') + (pis && !tk ? `<button class="evS evTum" onclick="git('mutfak')">${Y('Pişirince daha çok doyurur: Ocağa git', 'Cooking fills you more: go to the stove')} ›</button>` : ''));
  }
  function mutfakPanel() {
    const e = E(), g = gaz().depo, gz = g >= PIS_GAZ, m = mut(), bas = basHtml(Y('Ocak', 'Stove'), `<span style="color:${gz ? '#5eead4' : '#fca5a5'}">${Y(`Gaz %${Math.round(g)}`, `Gas ${Math.round(g)}%`)}</span>`), tl = Y('tokluk', 'fullness'), dkY = Y('dk', 'min');
    if (m.pis) { const w = Math.round(100 * (Date.now() - m.pis.bas) / (m.pis.bit - m.pis.bas)), id = m.pis.id, dk = Math.max(1, Math.ceil((m.pis.bit - Date.now()) / 6e4)), u = dk * HIZ_ALTIN;
      return sheet(bas + satirHtml(YEMEK[id] ? (YEMEK[id].herhangi ? sebIk('guvec') : Object.keys(YEMEK[id].mal).map(k => sebIk(k)).join('')) : sebIk('erzak'), YEMEK[id] ? yemekAd(id) : m.pis.ad, `${Y('Pişiyor', 'Cooking')} • ${kalanTxt(m.pis.bit - Date.now())}<i style="display:block;height:6px;border-radius:3px;background:rgba(255,255,255,.14);margin-top:4px;overflow:hidden"><i style="display:block;height:100%;width:${w}%;background:#fbbf24"></i></i>`, `<button class="evB" onclick="evHizlandir()" ${oyunDurumu.altin >= u ? '' : 'disabled'}>${Y('Bitir', 'Finish')} ◎${u}</button>`)); }
    if (m.tabak) return sheet(bas + satirHtml(sebIk('guvec'), m.tabak.ad, tokMu() ? Y('Tokluk dolu, masada bekliyor', 'You are full, it waits') : Y('Hazır, masada', 'Ready on the table'), ''));
    const ids = Object.keys(YEMEK).filter(id => yemekAcik(id) && !YEMEK[id].cig), hz = ids.filter(id => yemekHesap(id, e).tamam).sort((a, b) => yemekHesap(b, e).tok - yemekHesap(a, e).tok), yok = yakin(ids.filter(id => !hz.includes(id)), e);
    const pisir = f => `<button class="evB" onclick="evYemek('${f}')" ${gz ? '' : 'disabled'}>${Y('Pişir', 'Cook')}</button>`;
    const s = hz.map(id => { const r = yemekHesap(id, e); return satirHtml(yemekIk(id, e), yemekAd(id), `+${r.tok} ${tl} • ${sureDk(r.tok)} ${dkY}`, pisir(id)); });
    s.push(e.erzak > 0 ? satirHtml(sebIk('erzak'), `${Y('Konserve', 'Canned food')} ×${e.erzak}`, `+40 ${tl} • ${sureDk(40)} ${dkY}`, pisir('erzak')) : satirHtml(sebIk('erzak', 1), Y('Konserve', 'Canned food'), Y('Bitti', 'None left'), '', true));
    const gor = A.tumY ? yok : yok.slice(0, 2);
    sheet(bas + s.join('') + gor.map(id => eksikSatir(id, e)).join('') + (yok.length > 2 ? `<button class="evS evTum" onclick="evTumYemek()">${A.tumY ? Y('Daha az göster', 'Show less') : Y(`Tüm yemekler (${ids.length})`, `All meals (${ids.length})`)}</button>` : ''));
  }
  window.evTumYemek = () => { if (!A) return; A.tumY = A.tumY ? 0 : 1; panel('mutfak'); };
  window.evIcecekIc = () => { const e = E(); if (!A || A.yeme || !((e.icS | 0) > 0)) return; if (e.enerji >= 99) return toastGoster(Y('Enerji dolu.', 'Energy is full.'), 'sky'); e.icS--; e.enerji = 100; saatEkle(5); v3Yaz(); try { muzikMotoru.efektCal('saf'); muzikMotoru.titret(25); } catch (x) { hataKaydi(x, 'ev-ses'); } toastGoster(Y('Enerji doldu', 'Energy refilled'), 'emerald'); senk(); panel('minibar'); };
  window.evCigYe = id => { const e = E(), T = TOHUM[id]; if (!T || !T.cig || !A || A.yeme || (e.sebze[id] || 0) < 1) return; if (e.tokluk >= 99) return toastGoster('Tokluk dolu.', 'sky'); e.sebze[id]--; const k = Math.round(T.tok * CIG); e.tokluk = cl(e.tokluk + k, 0, 100); turYap('ye'); saatEkle(5); v3Yaz(); try { muzikMotoru.efektCal('saf'); } catch (x) { hataKaydi(x, 'ev-ses'); } toastGoster(`${T.sebze}: +${k} tokluk. Yemekte daha çok doyurur.`, 'emerald'); panel('minibar'); };
  window.evSalata = id => { const e = E(), y = YEMEK[id]; if (!y || !y.cig || !A || A.yeme) return; const r = yemekHesap(id, e); if (!r.tamam) return; if (e.tokluk >= 99) return toastGoster('Tokluk dolu.', 'sky'); Object.entries(r.mal).forEach(([k, n]) => { e.sebze[k] -= n; }); e.tokluk = cl(e.tokluk + r.tok, 0, 100); turYap('ye'); if (y.enerji) e.enerji = cl(e.enerji + y.enerji, 0, 100); saatEkle(8); v3Yaz(); try { muzikMotoru.efektCal('saf'); } catch (x) { hataKaydi(x, 'ev-ses'); } toastGoster(`${y.ad}: +${r.tok} tokluk`, 'emerald'); senk(); panel('minibar'); };
  window.git = k => git(k);
  /* buluntu rafı paneli: çantadakini rafa koy, raftakini al */
  function buluntuPanel() {
    const Q = window.__esya, sira = { canta: 0, raf: 1, disari: 2 }, D = Q.liste().slice().sort((a, b) => sira[a.d] - sira[b.d]), dolu = Q.raf().length;
    const dg = (id, a, m) => `<button type="button" class="${a === 'raf' ? 'evB' : 'evS'}" style="height:40px;flex:none;padding:0 12px" onclick="evBuluntu('${id}','${a}')">${m}</button>`;
    sheet(`<div class="evK" style="display:flex;justify-content:space-between"><b style="color:#fde68a">Buluntu rafı</b><b>${dolu}/${Q.GOZ}</b></div>` + (D.length ? D.map(q => `<div class="evK" data-esya="${q.id}" style="display:flex;align-items:center;gap:10px"><canvas width="88" height="88" style="width:44px;height:44px;flex:none"></canvas><div style="flex:1;min-width:0"><b>${Q.ad(q.id)}</b><div style="margin-top:2px;font-size:13px;line-height:1.35;color:#b9b4f5">${Q.yorum(q)}</div></div>${q.d === 'canta' ? dg(q.id, 'raf', 'Rafa koy') : dg(q.id, 'canta', q.d === 'raf' ? 'Raftan al' : 'Geri al')}</div>`).join('') : '<div class="evK" style="color:#b9b4f5">Raf boş. Arazide kıpırdayan ve parlayan şeylere dokun.</div>'));
    G('evSheet').querySelectorAll('[data-esya]').forEach(el => { const c = el.querySelector('canvas').getContext('2d'); c.translate(44, 72); c.scale(2.8, 2.8); Q.ciz(c, el.dataset.esya); });
  }
  window.evBuluntu = (id, act) => { if (!A || !window.__esya.is(id, act)) return; try { muzikMotoru.efektCal('tik'); muzikMotoru.titret(20); } catch (x) { hataKaydi(x, 'ev-raf-ses'); } if (act === 'raf') toastGoster('Rafa kondu', 'emerald'); buluntuPanel(); };

  function genelSheet() {
    const lv = A.lv;
    sheet(''); G('evIc').classList.remove('evBarsiz'); // odada tek kart: sıradaki adım
    adimBas('genel');
  }
  window.evIcAc = function (ip) {
    const lv = evLv(); zamanDus(); obKur(); const e = E(), k = e.konum && e.konum.x != null ? kisit(e.konum.x, e.konum.y) : { x: 228, y: 376 }, ic = EVD.dolu(k) ? { x: 228, y: 376 } : k;
    A = { lv, L: yerlesim(), av: { x: ic.x, y: ic.y, dir: 1, yur: 0 }, yol: [], son: 0, raf: 0, dok: performance.now() };
    G('evIc').style.display = 'flex'; G('evModal').style.display = 'none'; hsKur(); G('evSheet').scrollTop = 0;
    genelSheet();
    A.raf = requestAnimationFrame(dongu); if (window.analitik) analitik('ev_ici', { lv });
  };
  function kapat(izin) { if (!A) return; if (!izin && uykuAktif()) { try { muzikMotoru.titret(25); } catch (x) { } return toastGoster('Uyuyorsun: uyan ya da bekle', 'sky'); } if (A.uyku || A.yeme || (A.dus && performance.now() - A.dus < DUS_MS)) return; if (A.yatakta) { A.yatakta = false; A.av.x = 158; A.av.y = 374; } { const e0 = E(); if (e0.pijama) { e0.pijama = 0; v3Yaz(); } } konumKaydet(); cancelAnimationFrame(A.raf); A = null; G('evIc').style.display = 'none'; G('evModal').style.display = 'none'; try { K.kapat(); } catch (x) { hataKaydi(x, 'ev-kapat'); } }
  G('evCik').onclick = () => kapat();
  window.evIcKapat = () => kapat();
  window.__evPanel = k => { if (A) panel(k); };

  /* ---------- yapı seviye görünümleri (tüm yapılar): 2 çiçek/çit, 3 fener + tür eki, 4 bayrak, 5 altın ışıltı ---------- */
  window.yapiLvDekor = function (x, t, px, py, s, lv, gece, ts) {
    if (lv < 2) return; x.save(); x.translate(px, py); x.scale(s, s); const w = Math.sin(ts / 700 + px), off = t === 'sera' || t === 'gol' ? 66 : 58;
    // 2+: çiçek öbekleri
    [[-off, 6], [off + 2, 8]].forEach(([fx, fy], k) => { x.strokeStyle = '#3f9a55'; x.lineWidth = 1.4; for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(fx + i * 4, fy); x.lineTo(fx + i * 4 + w, fy - 8 - (i + 1) * 2); x.stroke(); x.fillStyle = ['#ff8fb1', '#ffe27a', '#b9a4ff'][(i + 1 + k) % 3]; x.beginPath(); x.arc(fx + i * 4 + w, fy - 9 - (i + 1) * 2, 2.4, 0, 7); x.fill(); } });
    if (lv >= 3) { // fener direği
      x.fillStyle = '#4b4f5c'; x.fillRect(-off - 14, -44, 3, 50); x.fillStyle = '#ffe6a8'; x.beginPath(); x.arc(-off - 12.5, -47, 4.5, 0, 7); x.fill();
      if (gece) { const g = x.createRadialGradient(-off - 12, -46, 2, -off - 12, -46, 34); g.addColorStop(0, 'rgba(255,220,140,.55)'); g.addColorStop(1, 'rgba(255,220,140,0)'); x.fillStyle = g; x.beginPath(); x.arc(-off - 12, -46, 34, 0, 7); x.fill(); }
      if (t === 'ev') { const mg = x.createLinearGradient(0, -36, 0, -4); mg.addColorStop(0, gece ? '#55607a' : '#dfe2e8'); mg.addColorStop(1, gece ? '#363d52' : '#9ba0ab'); x.fillStyle = mg; x.beginPath(); x.roundRect(46, -34, 28, 30, [6, 6, 1, 1]); x.fill(); x.fillStyle = gece ? '#ffd88a' : '#1c2a42'; x.beginPath(); x.roundRect(52, -27, 16, 9, 2); x.fill(); x.fillStyle = '#7b828f'; x.fillRect(44, -6, 32, 3); }
      if (t === 'gol') { x.strokeStyle = 'rgba(190,230,255,.8)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -2); x.quadraticCurveTo(-6, -34 - 3 * Math.sin(ts / 300), -16, -6); x.moveTo(0, -2); x.quadraticCurveTo(6, -34 - 3 * Math.sin(ts / 300 + 1), 16, -6); x.stroke(); }
      if (t === 'sera') { x.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 3; i++) { const r = ((ts / 2200 + i / 3) % 1); x.globalAlpha = 1 - r; x.beginPath(); x.arc(30 + w * 3 * r, -74 - r * 26, 3 + r * 5, 0, 7); x.fill(); } x.globalAlpha = 1; }
      if (t === 'panel') { x.save(); x.translate(-62, -26); x.fillStyle = gece ? '#1b3270' : '#3f86ef'; x.fillRect(-12, -10, 24, 20); x.strokeStyle = '#dfe6f2'; x.strokeRect(-12, -10, 24, 20); x.restore(); }
      if (t === 'bahce') { x.fillStyle = Math.sin(ts / 400) > 0 ? '#ef4444' : '#7f1d1d'; x.beginPath(); x.arc(0, -96, 3, 0, 7); x.fill(); }
      if (t === 'kule') { x.strokeStyle = 'rgba(125,211,252,.8)'; x.lineWidth = 2; x.beginPath(); x.ellipse(0, -130, 32, 8, 0, 0, 7); x.stroke(); }
    }
    if (lv >= 4) { x.strokeStyle = '#8a8f9c'; x.lineWidth = 2; x.beginPath(); x.moveTo(off + 14, 4); x.lineTo(off + 14, -84); x.stroke(); x.fillStyle = '#e24a4a'; x.beginPath(); x.moveTo(off + 14, -84); x.quadraticCurveTo(off + 28, -80 + w * 3, off + 38, -76); x.lineTo(off + 14, -68); x.closePath(); x.fill(); if (t === 'ev') { x.fillStyle = gece ? '#2b3a78' : '#3b82f6'; x.beginPath(); x.moveTo(8, -86); x.lineTo(36, -72); x.lineTo(36, -66); x.lineTo(8, -80); x.closePath(); x.fill(); } }
    if (lv >= 5) { x.save(); x.globalCompositeOperation = 'lighter'; const g = x.createRadialGradient(0, -34, 8, 0, -34, 96); g.addColorStop(0, 'rgba(255,214,90,.22)'); g.addColorStop(1, 'rgba(255,214,90,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, -34, 96, 0, 7); x.fill(); x.restore(); x.strokeStyle = 'rgba(255,214,90,.85)'; x.lineWidth = 2; x.setLineDash([6, 5]); x.lineDashOffset = -ts / 60; x.beginPath(); x.ellipse(0, 2, 70, 19, 0, 0, 7); x.stroke(); x.setLineDash([]); x.fillStyle = '#ffd25c'; for (let i = 0; i < 3; i++) { const a = ts / 600 + i * 2.1; x.beginPath(); x.arc(Math.cos(a) * 52, -50 + Math.sin(a) * 16, 2.4, 0, 7); x.fill(); } }
    if (t === 'ev') { const e = E(); // pencere önündeki deneme kutusu dışarıdan da görünür
      x.fillStyle = '#6b4a2a'; x.fillRect(-76, -2, 26, 9); x.fillStyle = '#3b2414'; x.fillRect(-75, -4, 24, 4); const k = e.kutu[0]; if (k) { const o = cl(k.buy / k.gerek, 0, 1); x.strokeStyle = '#4ade80'; x.lineWidth = 2; x.beginPath(); x.moveTo(-63, -4); x.lineTo(-63 + w, -6 - o * 16); x.stroke(); x.fillStyle = o >= 1 ? '#f87171' : '#4ade80'; x.beginPath(); x.arc(-63 + w, -7 - o * 16, o >= 1 ? 3.5 : 3, 0, 7); x.fill(); } }
    x.restore();
  };
})();
