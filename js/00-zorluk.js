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
  kademe: { meteor: 4, kalkan: 4, yabanci: 5, sera: 5, koloni: 1, karaDelik: 10, ruzgar: 15, soguk: 16, sis: 20, zaman: 22, tas: 25 }, // mekanik/özellik ilk açıldığı bölüm (js/37-mekanik-kartlari.js)
  ciftlik: { // yetiştirme (ev kutusu + sera): yalnız MADEN BÖLÜMÜYLE büyür; tohum, gerçek saat, altınla büyütme YOK (js/37u). tasarim/ekonomi.md "çiftlik"
    kutuBolum: 1, seraBolum: 3, suMal: 4,         // kutu her bölümde bir ürün verir (günlük yemek); seradaki koza 3 bölümde, ekilirken 4 su verildiyse 2 bölümde çatlar
    tohum: { nadir: .3, efsane: .08, nadirLv: .04, efsaneLv: .02, guvence: 8, altin: [5, 10, 25, 119], tekrar: .4, gelir: [.25, .25, .5, 2], havaKat: 2, kese: 6, ipucu: [5, 10], koru: .05 /* seradaki her bitki türü madende sera dengesini bu kadar yavaş bozar; 119 Çiçeği varsa çubuk kırmızıya girmez */, koruUst: 64 }, // ELEMENT TOHUMU (js/37v0): nadirlik olasılığı + sera seviyesi başına artış; guvence: bu kadar tohumda Efsane çıkmadıysa kesin çıkar; altin: kabuk açılınca [Sıradan, Nadir, Efsane, 119]; tekrar: rafta olan tür yeniden çıkarsa altın çarpanı; gelir: rafta yaşayan her türün bölüm sonu altını; havaKat: buz/altın kum/parlayan çarpanı; kese: en çok tohum; ipucu: 119 Çiçeği'nin elementlerini açan iz sayısı
    uykuEsik: 75, uykuKazanc: 60, uykuSaat: 8, uykuAclik: [[30, .5], [50, .8]], // uyku: tek dokunuş, bir gece; temel kazanç × (ev seviyesi + türbin) × açlık çarpanı; enerji ≥ eşik iken uyunmaz
    zindelik: { bolumTok: 4, bolumEn: 5, madenEn: 6, tokDk: 28, enDk: 36, dusEng: 15, uykuTok: 1 }, // tokluk/enerji düşüşü: bölüm başına puan, madenden en çok geri gelen enerji, kaç gerçek dakikada 1 puan, oyunda yokken en çok düşüş, uykuda saat başına tokluk (24 Ara: kullanıcı isteğiyle yavaşladı)
    gaz: { lambaSaat: 1.4, pisir: 3 }, // ev gazı: oyun saati başına lamba yüzdesi (eskiden 4,2: depo 1 oyun gününde bitiyordu, şimdi 3), bir yemeğin harcadığı (eskiden 5)
    yuru: { esik: 20, biri: .4, ikisi: .28, alarmSn: 60 }, // enerji ya da tokluk esik altındaysa yürüyüş hızı çarpanı; alarm kaç sn'de bir tekrarlanır
    labKat: 2, sebzeAltin: 5, // laboratuvarda yapılan tohum: iki kat ürün; seradaki sebze hasadının altını
    kutuAltin: 1, // kutu hasadının altını (sera altını: tohum.altin, tohum.gelir)
    bitki: { ispanak: { n: 3 }, filiz: { n: 3 }, turp: { n: 3 }, salatalik: { n: 4 }, fasulye: { n: 4 }, isik: { n: 4 }, misir: { n: 4 }, golet: { n: 4 }, patates: { n: 5 }, patlican: { n: 5 }, sogan: { n: 5 }, kabak: { n: 5 }, acibiber: { n: 5 }, brokoli: { n: 5 }, pancar: { n: 5 }, bezelye: { n: 5 } }, // açılış sırasıyla (bölümler js/37u TOHUM.bolum). n: kutu hasadında sebze adedi
  },
  ekonomi: { // altın ve inşaat dengesi (tasarim/ekonomi.md)
    kur: { ev: 26, bahce: 130, panel: 260, kule: 350, sera: 450 }, // yapı kurma (altın). Kural: yapı, açıldığı bölümde alınabilir (önce 600'lük bir görünüm alınmış olsa bile). Ölçü: ilk 3 bölümün ölçülen geliri 285 (ek ödülsüz) → türbin açıldığı an alınabilmeli (tasarim/ekonomi.md)
    reklamAltin: 40, reklamGun: 5, tasmaBol: 5,
    insaatDk: [4, 8, 15, 30, 55, 90, 150, 240], // n. yapının inşaat süresi (dk)
    hizK: 2.2, hizUs: 0.9,                       // altınla hızlandırma: ceil(hizK × dk^hizUs); ücretsiz kısım yok
    bolumMin: 1, bolumK: 0.25, bolumMax: 4,      // bölüm sonu: her inşaattan clamp(1 + 0.25 × element, 1, 4) dk düşer
    ilkGunAltin: 10,                             // günün ilk galibiyeti
    tamam: { taban: 16, artis: 0.2, ust: 26 }, sureBolu: 25, sureUst: 4, hizli: { sn: 120, altin: 32 }, // hizli: ilk 120 sn içinde biten bölüm 32 altın (tamamlama + süre bonusunun yerine). Diğerleri: bölüm tamamlama: min(26, 16 + bölüm/5); kalan süre: ⌊sn/25⌋ (≤4). 30 Ara: bütün altın kaynakları yaklaşık yarıya indi (tasarim/ekonomi.md)
    koloniAltin: 1,                              // türbin ve sera: seviye başına bölüm sonu altını
    malzemeUst: 999, malzemeBolum: 3, malzemePaket: { n: 3, altin: 40 } /* element yetmeyince dolapta: 40 altın ya da 1 reklam = 3 tane */, malzemeHedef: 5, malzemeTek: 20 /* madende bitince 1 tanesinin altını */, malzemeReklam: 3 /* hak bitince altınla ya da reklamla +1: bölümde her türden en çok 3 */, temelAz: 8 /* temel element (H C O N P K Na Cl) bunun altına inince yeniden hedef olur; değilse maden yeni element verir */, // maden malzemesi: depo sınırsız (999), bir bölümde her türden en çok 3 kullanılır; stok 5'in altındaysa elementi hedef olabilir
    haftaAltin: 60, sandikAltin: 10, buyukAltin: 15, // buyukAltin: her 10. bölümde iki ayrı satır (js/27 ve js/37g)
    komboAltin: 1, komboTavan: 1,                // kombo ≥3: +1 altın
    ikinciYapi: 20,                              // bu bölümden sonra her yapı türünden gezegen başına 2
    hedefAltin: 1, hedefHer: 5 /* hedef toplanan her 5 satırda +1 */, seri: [5, 5, 10, 10, 15, 15, 30],
    devamAltin: [100, 200, 300], // altınla devam: 1.=100, 2.=200, sonra hep 300 (sınırsız); devam etmek bölüm ödülünü düşürmez
    devam: { sureSn: 60, reklam: 2 }, // canlanma (js/03b canlan) KALDIĞI YERDEN, toparlanma payıyla: tahtanın ÜST YARISI boşalır, süre en az 60 sn olur (daha çoksa aynen kalır). Hedef, puan, sera değişmez, bölümü geçirtmez; oyun başına 2 reklam hakkı. Altın ve reklam aynı sonucu verir
    sureReklam: { sn: 30, hak: 3 },              // süre kutusu: reklamla +30 sn, bölüm başına 3
  },
  /* Yapı yükseltme: YALNIZ element (altın yok). els: Sv2…Sv5'in iki elementi (kullanıcı kararı: maden hep aynı elementleri vermesin; ilkleri temel, sonrakiler gerçek kullanımına göre yeni element). el: onarımın iki elementi. b: Sv2, Sv3, Sv4, Sv5'in bölümü. O bölümde bu iki element mutlaka hedeftir, bölüm bitince yükseltme açılır.
     Bölümler yeni sebze bölümleriyle (js/37u TOHUM.bolum) çakışmamalı: tests/yukselt_element.js */
  tup: { dolu: 12, az: 4, cizgi: .7 }, // element tüpü (js/37t3): 12 tanede dolu görünür, 4'ün altı 'az'; yükseltme tüpünde çizgi yüksekliği
  yukselt: {
    adet: [4, 6, 8, 10],
    ev: { el: ['C', 'H'], els: [['C', 'Si'], ['Al', 'Li'], ['Ti', 'W'], ['Au', 'Ir']], b: [10, 22, 34, 47] }, bahce: { el: ['Na', 'Cl'], els: [['Na', 'Cu'], ['Fe', 'Cu'], ['Nd', 'Co'], ['Ni', 'V']], b: [12, 19, 31, 43] }, panel: { el: ['K', 'P'], els: [['K', 'B'], ['Ag', 'Sn'], ['Ga', 'As'], ['Cd', 'Te']], b: [16, 24, 35, 46] },
    kule: { el: ['H', 'O'], els: [['Fe', 'Cr'], ['Zn', 'Mg'], ['Zr', 'Nb'], ['Pd', 'Rh']], b: [26, 30, 38, 44] }, sera: { el: ['N', 'O'], els: [['Si', 'B'], ['Ba', 'Sr'], ['Xe', 'Hg'], ['Eu', 'Y']], b: [28, 36, 42, 48] }
  },
  sonBolum: 60, // ilk sürüm: 1 galaksi (6 gezegen × 10 bölüm). Oyuncu gelirse artırılır (harita NG'si de).
  kilit: { koloni: 1, yapi_ev: 1, yapi_bahce: 3, robot: 1, iletisim: 6, yapi_panel: 10, dus: 10, yapi_kule: 18, yapi_sera: 25, sir: 20, kolonim: 30, stil: 36, uzayli: 30, etkinlik: 52, teleskop: 1 }, // özellik/yapı açılışı: bu bölümü BİTİRİNCE (v3.zirve) açılır
  meteor: { ilk: 4, sakin: [7, 9], /* meteorsuz bölümler: hemen öncesinde Öncü-1 çağrısı var (js/37zy c0, c1), aynı anda kalkan görevi çıkmasın */ bas: 70, azalis: 2.5, taban: 25, yabanciK: 1.2, uyari: 3, ilkBekle: [0, 0, 0, 0, 40, 50], tekBolum: 6, ikiBolum: 14, enCok: 3, yay: .22 }, // aralık: max(taban, bas-azalis·(b-ilk)) sn; yabancı gelince ×yabanciK (b<9); uyarı (sn) titreme süresi; ilkBekle[b]: ilk meteora kadar sn; b≤tekBolum 1, b≤ikiBolum 2, sonra enCok meteor (kalkan hakkıyla aynı: her meteorun kalkanı var), araları en az bölüm süresi × yay; b≤tekBolum bölümde en çok 1 meteor
  olay: { kum: { haber: 11, gel: 14, altin: 40 }, gece: { haber: 17, gel: 20, altin: 40, gaz: 50, don: 2 }, asit: { haber: 23, gel: 26, altin: 60 }, deprem: { haber: 30, gel: 33, altin: 60 }, onarim: 2, iz: 3 }, // koloni olayları (js/37zy2): haber bölümü, geldiği bölüm, hazırlanana altın; gaz: gereken ev gazı %; onarim: hasarlı yapıya iki elementten kaçar
  duello: { // düello (js/22): altın yok, yalnız puan: süre sınırı yok, zorluk geçen süreyle artar
    asama: [[0, 2, 1, 8], [2.5, 2, 2, 12], [5, 3, 2, 14], [6, 3, 3, 17], [9, 4, 3, 20], [10, 4, 4, 23], [12, 4, 5, 27], [15, 4, 6, 32]], // [dakika, hedef element sayısı, yabancı tür sayısı, yabancı payı %]
    hiz: [[0, 490], [5, 490], [10, 370], [15, 250], [20, 180]], // [dakika, ms/satır]: aradaki dakikalarda doğrusal; son değer taban
    kara: 3, reklamDevam: 4,                     // ücretsiz kara delik (bitince reklamla +1); reklamla devam hakkı, bitince oyun biter
    kalkan: 3,                                   // ücretsiz kalkan (bitince reklamla +1); her kalkan TEK meteoru durdurur
    meteor: { ilk: 120, bas: 55, azalis: 3, taban: 22 }, // ilk meteor 120. sn; aralık max(taban, bas − azalis × dakika) sn. Saniye ve sütun koddan gelir: iki oyuncuya aynı
    puan: { satir: 100, element: 10, kombo: 75, meteor: 150 }  // temizlenen satır/sütun; içindeki her hedef element; üst üste patlatmada satır başına ek; kalkan ya da kara delikle durdurulan meteor
  },
  /* Maden malzemeleri (js/28b): yalnız element dolabında üretilir; bölüm, mağaza, sandık vermez. b: iki elementin kesin hedef olduğu ve tarifin açıldığı bölüm; düğme sonraki bölümde görünür (kademe). */
  malzeme: { kalkan: { el: ['C', 'K'], b: 3 }, kara: { el: ['P', 'Cl'], b: 9 }, soguk: { el: ['H', 'Na'], b: 15, sn: 15, kat: 2.2 }, zaman: { el: ['O', 'Cl'], b: 21, sn: 15 } },
  sera: { yabanciBasina: 3 },                           // yabancı element patlayınca sera +yabanciBasina (hücre başına)
  ozel: { ilk: 15, periyot: 5, ruzgarAralik: [7, 10], ruzgarSikAralik: [4.5, 7], ruzgarSikK: 5, ruzgarUyariSn: 1.1 }, // özel bölüm: her `periyot`. bölüm (rüzgâr/sis); k ≥ ruzgarSikK'da rüzgâr sık
  tas: { ilkBolum: 25, periyot: 5, taban: 3, artisPeriyot: 5, ust: 7, altSatirMax: 5, odulAltin: 2, odulSn: 3 } // taş bölümleri: ilkBolum, sonra her `periyot`; sayı = min(ust, taban + ⌊(b-ilkBolum)/artisPeriyot⌋)
};
const ZORLUK = JSON.parse(JSON.stringify(ZORLUK_VARSAYILAN));
/* Bulmacada kazanılan altın buradan geçer: düelloda altın KAZANILMAZ. Eklenen miktarı döndürür. */
function oyunAltin(n) { if (window.__duel) return 0; oyunDurumu.altin += n; return n; }
/* Özellik kilidi: bölüm 'kilit[ad]' bitirildi mi? (test bayrağı her şeyi açar) */
function kilitAcik(ad) { if (window.__kademeHepsi) return true; const n = ZORLUK.kilit[ad]; return !n || (v3.zirve || 0) >= n; }
/* Kademeli açılış: mekanik 'ad' bu bölümde (ya da sonra) açık mı? Düello ve test bayrağı (window.__kademeHepsi) her şeyi açar. */
function kademeAcik(ad, b) { if (window.__duel || window.__kademeHepsi) return true; b = b || (typeof oyunDurumu !== 'undefined' && oyunDurumu.bolumNo) || 1; if (ad === 'meteor' && ZORLUK.meteor.sakin.includes(b)) return false; return b >= (ZORLUK.kademe[ad] || 1); }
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
