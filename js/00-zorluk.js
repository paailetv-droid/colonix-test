/* TEST: ?sifir=1 → bu cihazdaki kayıtlar silinir, oyun sıfırdan başlar (yalnız test sitesi / localhost) */
  (function(){try{if(/[?&]sifir=1\b/.test(location.search)&&/(github\.io|^localhost$|^127\.0\.0\.1$)/.test(location.hostname)&&!window.Capacitor){localStorage.clear();sessionStorage.clear();location.replace(location.pathname+location.search.replace(/([?&])sifir=1&?/,'$1').replace(/[?&]$/,''));}}catch(e){}})();
/* ColoniX — Zorluk ayar tablosu (TEK YER)
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil).
   Oyunun denge sayıları burada; formüller bu tablodan okur (çağrı anında, bu yüzden değişiklik hemen etki eder).
   Varsayılanlar eski sabitlerle BİREBİR aynıdır (tests/zorluk.js bunu 60 bölüm için doğrular).
   Geliştirme sürümünde: zorlukAyarla('sure.carpanUst', 1.3) / zorlukSifirla() / zorlukTablosu(30); telefonda Ayarlar → "Zorluk" paneli.
   Üretim sürümünde override'lar yok sayılır. */
const ZORLUK_VARSAYILAN = {
  hedef: { taban: 15, artis: 0.8, ust: 40, ilkTaban: 5, ilkArtis: 2, sureRef: 215 }, // sureRef: süre bu değeri aşınca hedef aynı oranla büyür (hedef × süre/sureRef): süre uzadıkça iş de artar, zorluk dengede kalır;            // bölüm hedef eşiği: min(ust, taban + ⌊(b-1)·artis⌋, ilkTaban + (b-1)·ilkArtis) → 5,7,9,11,13,15,17,19,21… — her iki elementten bu kadar adet
  sure: {                                               // süre = min(ust·K, max(alt·K, eşik · parçaBaşınaSn · pay · K))
    carpanUst: 1.5, carpanArtis: 0.1,                   //   K = min(carpanUst, 1 + carpanArtis·(b-1))  (çoğunluk kuralını dengeler)
    tppBas: 4.5, tppDusus: 0.05, tppTaban: 2.8,         //   (12 sütunda yatay yol uzun: +%7 pay) parça başına saniye: max(tppTaban, tppBas - tppDusus·(b-1))
    payBas: 1.8, payDusus: 0.02, payTaban: 1.25,        //   güvenlik payı: max(payTaban, payBas - payDusus·(b-1))
    bas: 200, artis: 4, tavan: 300,                     //   GÜNCEL SÜRE: min(tavan, bas + artis·(b−1)) sn, 5'e yuvarlanır (1. bölüm 3:20 → 15. bölüm ≈4:15 → 25. bölüm 5:00 tavan). Aşağıdaki eski alanlar yalnız eski eğri için kaldı
    ust: 260, altIlk3: 150, alt: 100                    //   sınırlar (K ile çarpılır); altIlk3: bölüm ≤3 için alt sınır
  },
  dusme: { ilk2: 680, sonra: 560, dusus: 8, taban: 210, rahatCarpan: 1.3 }, // 12×16 için: 9×14'e göre ×0,875 (14/16) → parçanın dibe inme süresi aynı kalır // ms/satır: max(taban, (b≤2 ? ilk2 : sonra) - dusus·(b-1)); rahat kip ×rahatCarpan
  yabanci: [[4, 0, 0], [6, 8, 1], [9, 12, 2], [19, 18, 2], [39, 22, 3], [9999, 25, 4]], // [bölüm üst sınırı, yabancı payı %, yabancı tür sayısı] — 1-4. bölümde yabancı YOK (kademeli tanıtım)
  yabanciRenk: { son: 17, fark: 45, yakin: 20, benzer: [[29, 1], [9999, 2]] }, // yabancı rengi (kullanıcı kararı): 1-17. bölümde hedeflerden belirgin farklı (Lab renk farkı ≥ fark); sonra [bölüm üst sınırı, hedefe benzer renkte gelen yabancı türü]
  kademe: { meteor: 4, kalkan: 4, yabanci: 5, sera: 5, koloni: 1, karaDelik: 11, ruzgar: 15, soguk: 16, erit: 19, sis: 20, zaman: 22, tas: 25 }, // mekanik/özellik ilk açıldığı bölüm (js/37-mekanik-kartlari.js)
  ciftlik: { // yetiştirme (ev deneme kutusu + sera): gerçek zamanlı büyüme + bölüm/uyku/sulama hızlandırması. tasarim/ekonomi.md "çiftlik"
    bolumKesinti: 0.08, seraKesinti: 0.04,        // her biten bölüm: tüm bitkilerin süresinin %8'i (+ sera varsa %4) kadar kısalır
    uykuDk: 0.5, uykuEsik: 75, uykuDkSaat: 4, uykuAclik: [[30, .5], [50, .8]], uykuGunduz: .6, uykuReklamDk: 15,                    // uyku: geri gelen her enerji puanı için 0,5 dk atlatır; enerji ≥90 iken uyunmaz
    zindelik: { bolumTok: 4, bolumEn: 5, madenEn: 6, tokDk: 28, enDk: 36, dusEng: 15, uykuTok: 1 }, // tokluk/enerji düşüşü: bölüm başına puan, madenden en çok geri gelen enerji, kaç gerçek dakikada 1 puan, oyunda yokken en çok düşüş, uykuda saat başına tokluk (24 Ara: kullanıcı isteğiyle yavaşladı)
    gaz: { lambaSaat: 1.4, pisir: 3 }, // ev gazı: oyun saati başına lamba yüzdesi (eskiden 4,2: depo 1 oyun gününde bitiyordu, şimdi 3), bir yemeğin harcadığı (eskiden 5)
    yuru: { esik: 20, biri: .4, ikisi: .28, alarmSn: 60 }, // enerji ya da tokluk esik altındaysa yürüyüş hızı çarpanı; alarm kaç sn'de bir tekrarlanır
    sulamaOran: 0.1, sulamaEng: 2, suMal: 4,      // sula: süre %10 kısalır, bitki başına ≤2, 4 su
    kutuCarpan: 0.4, seraLv: [0.4, 0.44, 0.48, 0.52, 0.56], // hasat altını: kutu ×0,4; sera ×0,4…0,56. HEP buyutOran'dan (0,6) küçük kalmalı: yoksa altınla büyüt → hasat = sonsuz altın
    bitki: { golet: { dk: 30, altin: 4, n: 3 }, filiz: { dk: 90, altin: 9, n: 3 }, turp: { dk: 120, altin: 12, n: 3 }, salatalik: { dk: 300, altin: 30, n: 4 }, fasulye: { dk: 420, altin: 45, n: 4 }, isik: { dk: 480, altin: 46, n: 4 }, misir: { dk: 540, altin: 52, n: 4 }, ispanak: { dk: 600, altin: 58, n: 4 }, patates: { dk: 720, altin: 70, n: 5 }, patlican: { dk: 780, altin: 78, n: 5 }, sogan: { dk: 840, altin: 85, n: 5 }, kabak: { dk: 960, altin: 95, n: 5 }, acibiber: { dk: 1020, altin: 100, n: 5 }, brokoli: { dk: 1200, altin: 115, n: 5 }, pancar: { dk: 1260, altin: 122, n: 5 }, bezelye: { dk: 1320, altin: 130, n: 5 } }, // açılış sırasıyla (bölümler js/37u TOHUM.bolum: 1, 5, sonra 3'er; sera 25'ten sonra 4'er). süre (dk), hasat altını, kutu hasadında sebze adedi (sera +1, sera sv4 +1); altın/dk ≈ .13 → .098
    buyutOran: 0.6,                               // altınla hemen büyütme: ceil(kalan dk × altın/dk × 0.6) altın (hasat değerinin en çok %60'ı)
  },
  ekonomi: { // altın ve inşaat dengesi (tasarim/ekonomi.md)
    kur: { ev: 26, bahce: 150, panel: 400, kule: 500, sera: 600 }, // yapı kurma (altın). Kural: yapı, açıldığı bölümde alınabilir (önce 600'lük bir görünüm alınmış olsa bile). Ölçü: ilk 3 bölümün ölçülen geliri 285 (ek ödülsüz) → türbin açıldığı an alınabilmeli (tasarim/ekonomi.md)
    reklamAltin: 100, reklamGun: 5, tasmaBol: 5,
    insaatDk: [4, 8, 15, 30, 55, 90, 150, 240], // n. yapının inşaat süresi (dk)
    hizK: 2.2, hizUs: 0.9,                       // altınla hızlandırma: ceil(hizK × dk^hizUs); ücretsiz kısım yok
    bolumMin: 1, bolumK: 0.25, bolumMax: 4,      // bölüm sonu: her inşaattan clamp(1 + 0.25 × element, 1, 4) dk düşer
    ilkGunAltin: 20,                             // günün ilk galibiyeti
    tamam: { taban: 36, artis: 0.5, ust: 62, hikaye: [10, 13] }, sureBolu: 8, sureUst: 25, hizli: { sn: 120, altin: 100 }, // hizli: ilk 120 sn içinde biten bölüm 100 altın (tamamlama + süre bonusunun yerine). Diğerleri: bölüm tamamlama: min(62, 36 + bölüm/2), 10. bölümden sonra +13 (kaldırılan mesaj paketlerinin altını); kalan süre: ⌊sn/8⌋ (≤25)
    koloniAltin: 4,                              // türbin ve sera: seviye başına bölüm sonu altını
    malzemeUst: 999, malzemeBolum: 3, malzemeHedef: 5, // maden malzemesi: depo sınırsız (999), bir bölümde her türden en çok 3 kullanılır; stok 5'in altındaysa elementi hedef olabilir
    haftaAltin: 200, sandikAltin: 30,
    komboAltin: 1, komboTavan: 2,                // kombo ≥3: +1…+3 altın
    ikinciYapi: 20,                              // bu bölümden sonra her yapı türünden gezegen başına 2
    hedefAltin: 1, seri: [10, 15, 20, 25, 30, 40, 75],
    devamAltin: [100, 200, 300], // altınla devam: 1.=100, 2.=200, sonra hep 300 (sınırsız); devam etmek bölüm ödülünü düşürmez
    devam: { sureSn: 60, reklam: 2 }, // canlanma (js/03b canlan) KALDIĞI YERDEN, toparlanma payıyla: tahtanın ÜST YARISI boşalır, süre en az 60 sn olur (daha çoksa aynen kalır). Hedef, puan, sera değişmez, bölümü geçirtmez; oyun başına 2 reklam hakkı. Altın ve reklam aynı sonucu verir
    sureReklam: { sn: 30, hak: 3 },              // süre kutusu: reklamla +30 sn, bölüm başına 3
  },
  /* Yapı yükseltme: YALNIZ element (altın yok). el: iki element; b: Sv2, Sv3, Sv4, Sv5'in bölümü. O bölümde bu iki element mutlaka hedeftir, bölüm bitince yükseltme açılır.
     Bölümler yeni sebze bölümleriyle (js/37u TOHUM.bolum) çakışmamalı: tests/yukselt_element.js */
  yukselt: {
    adet: [4, 6, 8, 10],
    ev: { el: ['C', 'H'], b: [4, 13, 26, 40] }, bahce: { el: ['Na', 'Cl'], b: [12, 19, 31, 43] }, panel: { el: ['K', 'P'], b: [16, 24, 35, 46] },
    kule: { el: ['H', 'O'], b: [22, 30, 38, 47] }, sera: { el: ['N', 'O'], b: [28, 34, 42, 48] }
  },
  sonBolum: 60, // ilk sürüm: 1 galaksi (6 gezegen × 10 bölüm). Oyuncu gelirse artırılır (harita NG'si de).
  kilit: { koloni: 1, yapi_ev: 1, yapi_bahce: 3, robot: 1, iletisim: 5, yapi_panel: 10, dus: 10, yapi_kule: 18, yapi_sera: 25, sir: 20, kolonim: 30, stil: 36, uzayli: 30, arsiv: 44, etkinlik: 52, teleskop: 1 }, // özellik/yapı açılışı: bu bölümü BİTİRİNCE (v3.zirve) açılır
  meteor: { ilk: 4, bas: 70, azalis: 2.5, taban: 25, yabanciK: 1.2, bossK: 0.62, uyari: 3, ilkBekle: [0, 0, 0, 0, 40, 50], tekBolum: 6, ikiBolum: 14, enCok: 3, yay: .22 }, // aralık: max(taban, bas-azalis·(b-ilk)) sn; yabancı gelince ×yabanciK (b<9); uyarı (sn) titreme süresi; ilkBekle[b]: ilk meteora kadar sn; b≤tekBolum 1, b≤ikiBolum 2, sonra enCok meteor (kalkan hakkıyla aynı: her meteorun kalkanı var), araları en az bölüm süresi × yay; b≤tekBolum bölümde en çok 1 meteor
  olay: { kum: { haber: 11, gel: 14, altin: 100 }, gece: { haber: 17, gel: 20, altin: 100, gaz: 50, don: 2 }, asit: { haber: 23, gel: 26, altin: 150 }, deprem: { haber: 30, gel: 33, altin: 150 }, onarim: 2, iz: 3 }, // koloni olayları (js/37zy2): haber bölümü, geldiği bölüm, hazırlanana altın; gaz: gereken ev gazı %; onarim: hasarlı yapıya iki elementten kaçar
  duello: { // düello (js/22): altın yok, yalnız puan: süre sınırı yok, zorluk geçen süreyle artar
    asama: [[0, 2, 1, 8], [2.5, 2, 2, 12], [5, 3, 2, 14], [6, 3, 3, 17], [9, 4, 3, 20], [10, 4, 4, 23], [12, 4, 5, 27], [15, 4, 6, 32]], // [dakika, hedef element sayısı, yabancı tür sayısı, yabancı payı %]
    hiz: [[0, 490], [5, 490], [10, 370], [15, 250], [20, 180]], // [dakika, ms/satır]: aradaki dakikalarda doğrusal; son değer taban
    kara: 3, reklamDevam: 4,                     // ücretsiz kara delik (bitince reklamla +1); reklamla devam hakkı, bitince oyun biter
    kalkan: 3,                                   // ücretsiz kalkan (bitince reklamla +1); her kalkan TEK meteoru durdurur
    meteor: { ilk: 120, bas: 55, azalis: 3, taban: 22 }, // ilk meteor 120. sn; aralık max(taban, bas − azalis × dakika) sn. Saniye ve sütun koddan gelir: iki oyuncuya aynı
    puan: { satir: 100, element: 10, kombo: 75, meteor: 150 }  // temizlenen satır/sütun; içindeki her hedef element; üst üste patlatmada satır başına ek; kalkan ya da kara delikle durdurulan meteor
  },
  /* Maden malzemeleri (js/28b): yalnız element dolabında üretilir; bölüm, mağaza, sandık vermez. b: iki elementin kesin hedef olduğu ve tarifin açıldığı bölüm; düğme sonraki bölümde görünür (kademe). */
  malzeme: { kalkan: { el: ['C', 'K'], b: 3 }, kara: { el: ['P', 'Cl'], b: 10 }, soguk: { el: ['H', 'Na'], b: 15, sn: 15, kat: 2.2 }, erit: { el: ['C', 'Cl'], b: 18 }, zaman: { el: ['O', 'Cl'], b: 21, sn: 15 } },
  sera: { yabanciBasina: 3 },                           // yabancı element patlayınca sera +yabanciBasina (hücre başına)
  ozel: { ilk: 15, periyot: 5, ruzgarAralik: [7, 10], ruzgarSikAralik: [4.5, 7], ruzgarSikK: 5, ruzgarUyariSn: 1.1 }, // özel bölüm: her `periyot`. bölüm (rüzgâr/sis); k ≥ ruzgarSikK'da rüzgâr sık
  tas: { ilkBolum: 25, periyot: 5, taban: 3, artisPeriyot: 5, ust: 7, altSatirMax: 5, odulAltin: 5, odulSn: 3 } // taş bölümleri: ilkBolum, sonra her `periyot`; sayı = min(ust, taban + ⌊(b-ilkBolum)/artisPeriyot⌋)
};
const ZORLUK = JSON.parse(JSON.stringify(ZORLUK_VARSAYILAN));
/* Bulmacada kazanılan altın buradan geçer: düelloda altın KAZANILMAZ. Eklenen miktarı döndürür. */
function oyunAltin(n) { if (window.__duel) return 0; oyunDurumu.altin += n; return n; }
/* Özellik kilidi: bölüm 'kilit[ad]' bitirildi mi? (test bayrağı her şeyi açar) */
function kilitAcik(ad) { if (window.__kademeHepsi) return true; const n = ZORLUK.kilit[ad]; return !n || (v3.zirve || 0) >= n; }
/* Kademeli açılış: mekanik 'ad' bu bölümde (ya da sonra) açık mı? Düello ve test bayrağı (window.__kademeHepsi) her şeyi açar. */
function kademeAcik(ad, b) { if (window.__duel || window.__kademeHepsi) return true; b = b || (typeof oyunDurumu !== 'undefined' && oyunDurumu.bolumNo) || 1; return b >= (ZORLUK.kademe[ad] || 1); }
const ZORLUK_KEY = 'kozmos_zorluk';
/* "a.b.c" yolundaki değeri okur/yazar */
function zorlukOku(yol, kok = ZORLUK) { return yol.split('.').reduce((o, k) => (o == null ? o : o[k]), kok); }
function zorlukYaz(yol, deger) { const p = yol.split('.'), son = p.pop(), o = p.reduce((a, k) => a[k], ZORLUK); if (!(son in o)) throw new Error('bilinmeyen ayar: ' + yol); o[son] = deger; }
function zorlukDevMi() { return !(window.KOZMOS_YAYIN && window.KOZMOS_YAYIN.surum === 'uretim'); }
/* Varsayılandan farklı olan ayarlar: { 'sure.carpanUst': 1.3, ... } */
function zorlukFarklar() {
  const f = {}; (function gez(a, b, on) { for (const k of Object.keys(a)) { const y = on + k; if (a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) gez(a[k], b[k], y + '.'); else if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) f[y] = a[k]; } })(ZORLUK, ZORLUK_VARSAYILAN, '');
  return f;
}
function zorlukAyarla(yol, deger) { if (!zorlukDevMi()) return false; zorlukYaz(yol, deger); try { localStorage.setItem(ZORLUK_KEY, JSON.stringify(zorlukFarklar())); } catch (e) {} return true; }
function zorlukSifirla() { Object.assign(ZORLUK, JSON.parse(JSON.stringify(ZORLUK_VARSAYILAN))); try { localStorage.removeItem(ZORLUK_KEY); } catch (e) {} }
function zorlukYukle() { if (!zorlukDevMi()) return 0; let n = 0; try { const f = JSON.parse(localStorage.getItem(ZORLUK_KEY) || '{}'); for (const y of Object.keys(f)) { try { zorlukYaz(y, f[y]); n++; } catch (e) {} } } catch (e) {} return n; }
