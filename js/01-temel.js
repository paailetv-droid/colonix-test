/* ColoniX — Hata günlüğü, element/gezegen verisi, ayarlar
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
    /**
     * ColoniX — kristal blok / periyodik tablo bulmaca motoru
     * - 12x16 tahta, bölüme göre değişen süre ve hedef (bkz. hedefEsigiHesapla, sureHesapla)
     * - Satır/sütunda iki hedef varsa yalnız ÇOĞUNLUKTAKİ element adedi kadar sayılır (eşitlikte ikisi);
     *   kesişim hücresi satır ve sütunda ayrı sayılır (kesişim bonusu)
     * - Hedef dışı elementler sera dengesini bozar; yabancılar biriktikçe yardımcı meteor düşer
     * - Bu dosya v3..v29 yama katmanlarıyla büyüdü: oyun başlatma için BASLAT_KANCALARI'na bakın
     */

    /* ---- Merkezi hata günlüğü: yutulan hatalar artık görünür (HATALAR, hataOzet()) ---- */
    /* Engel taşı: tahta hücresinde '#' değeri. Hedef/yabancı sayımlarına GİRMEZ; üzerinden geçen satır/sütun tamamlanınca kırılır. */
    const TAS = '#';
    const HATALAR = [];
    const HATA_SAYAC = {};
    function hataKaydi(e, bag) {
      try {
        const m = (e && e.message) ? e.message : String(e);
        const k = (bag || '') + m;
        HATA_SAYAC[k] = (HATA_SAYAC[k] || 0) + 1;
        if (HATA_SAYAC[k] === 1) {
          if (HATALAR.length < 100) HATALAR.push({ m, bag: bag || '', st: (e && e.stack ? String(e.stack).split('\n').slice(0, 3).join(' | ') : ''), t: Date.now() });
          if (HATALAR.length <= 20) console.warn('[ColoniX hata]', bag || '', m);
        }
      } catch (_) { hataKaydi(_); }
    }
    function hataOzet() { return Object.keys(HATA_SAYAC).map(k => HATA_SAYAC[k] + '× ' + k); }
    window.addEventListener('error', ev => hataKaydi(ev.error || ev.message, 'global'));
    window.addEventListener('unhandledrejection', ev => hataKaydi(ev.reason, 'promise'));

    const ELEMENTLER = {
      O:  { simge: 'O',  ad: 'Oksijen',  ust: '#7dd3fc', orta: '#0284c7', alt: '#0c4a6e', yazi: '#f0f9ff' },
      H:  { simge: 'H',  ad: 'Hidrojen', ust: '#fde68a', orta: '#d97706', alt: '#78350f', yazi: '#fffbeb' },
      Li: { simge: 'Li', ad: 'Lityum',   ust: '#fef08a', orta: '#ca8a04', alt: '#713f12', yazi: '#fefce8' },
      B:  { simge: 'B',  ad: 'Bor',      ust: '#f9a8d4', orta: '#db2777', alt: '#831843', yazi: '#fdf2f8' },
      N:  { simge: 'N',  ad: 'Azot',     ust: '#c4b5fd', orta: '#6d28d9', alt: '#3b0764', yazi: '#f5f3ff' },
      C:  { simge: 'C',  ad: 'Karbon',   ust: '#fda4af', orta: '#e11d48', alt: '#881337', yazi: '#fff1f2' },
      Ar: { simge: 'Ar', ad: 'Argon',    ust: '#67e8f9', orta: '#0891b2', alt: '#164e63', yazi: '#ecfeff' },
      Ne: { simge: 'Ne', ad: 'Neon',     ust: '#fdba74', orta: '#ea580c', alt: '#7c2d12', yazi: '#fff7ed' }
    };

    const GEZEGENLER = [
      {
        ad: 'Kepler-452b',
        sure: 180,
        hedefCifti: ['O', 'H'],
        havuz: ['O', 'O', 'H', 'H', 'N', 'C', 'Ar'],
        anaRenk: '#38bdf8',
        ikincilRenk: '#34d399'
      },
      {
        ad: 'Kristal Kıyı',
        sure: 180,
        hedefCifti: ['Li', 'B'],
        havuz: ['Li', 'Li', 'B', 'B', 'N', 'C', 'Ne'],
        anaRenk: '#f472b6',
        ikincilRenk: '#fbbf24'
      },
      {
        ad: 'Europa',
        sure: 180,
        hedefCifti: ['H', 'O'],
        havuz: ['H', 'H', 'O', 'O', 'N', 'C', 'Ar'],
        anaRenk: '#60a5fa',
        ikincilRenk: '#bae6fd'
      },
      {
        ad: 'Titan',
        sure: 180,
        hedefCifti: ['O', 'H'],
        havuz: ['O', 'O', 'H', 'H', 'N', 'C', 'Ne'],
        anaRenk: '#fb923c',
        ikincilRenk: '#fde047'
      }
    ];

    const SEKILLER = {
      I: [[1, 1, 1, 1]],
      O: [[1, 1], [1, 1]],
      T: [[0, 1, 0], [1, 1, 1]],
      L: [[1, 0], [1, 0], [1, 1]],
      J: [[0, 1], [0, 1], [1, 1]],
      S: [[0, 1, 1], [1, 1, 0]],
      Z: [[1, 1, 0], [0, 1, 1]]
    };
    const SEKIL_TIPLERI = Object.keys(SEKILLER);

    /* Tahta boyutu 12×16 (kalıcı karar). TEST: test sitesinde adrese ?tahta=10x16 eklenirse o boyut (yalnız github.io/localhost; mağaza sürümü etkilenmez). */
    const _TB = /[?&]tahta=(\d{1,2})x(\d{1,2})\b/.exec(location.search), _TBOK = _TB && (location.protocol === 'file:' || /(github\.io|^localhost$|^127\.0\.0\.1$)/.test(location.hostname)) && !window.Capacitor;
    const SUTUN = _TBOK ? Math.max(6, Math.min(12, +_TB[1])) : 12;
    const SATIR = _TBOK ? Math.max(10, Math.min(24, +_TB[2])) : 16;
    const DEPO_ANAHTARI = 'cosmos_block_kayit_v2';

    const TURNUVA_LISTE = [
      { sira: 1, yorunge: 'Merkür',  ad: 'voidwalker_9',  carpan: '×3',   renk: '#fbbf24' },
      { sira: 2, yorunge: 'Venüs',   ad: 'luna.07',  carpan: '×2',   renk: '#38bdf8' },
      { sira: 3, yorunge: 'Dünya',   ad: 'kozmik34', carpan: '×2',   renk: '#34d399' },
      { sira: 4, yorunge: 'Mars',    ad: 'Sen',   carpan: '×1.5', renk: '#fb923c', ben: true },
      { sira: 5, yorunge: 'Jüpiter', ad: 'NovaRider',  carpan: '×1.5', renk: '#f472b6' },
      { sira: 6, yorunge: 'Satürn',  ad: 'nebula_k',   carpan: '×1.5', renk: '#fde047' },
      { sira: 7, yorunge: 'Uranüs',  ad: 'pixelfox',   carpan: '×1.5', renk: '#a78bfa' },
      { sira: 8, yorunge: 'Neptün',  ad: 'uranyum92', carpan: '×1.5', renk: '#2dd4bf' }
    ];

    function ayarlariOku() {
      try {
        const raw = localStorage.getItem(DEPO_ANAHTARI);
        if (!raw) return { muzik: true, efekt: true, titresim: true, rahat: false, bolumNo: 1, altin: 120 };
        const p = JSON.parse(raw);
        return {
          muzik: p.muzik !== undefined ? Boolean(p.muzik) : true,
          efekt: p.efekt !== undefined ? Boolean(p.efekt) : true,
          titresim: p.titresim !== undefined ? Boolean(p.titresim) : true,
          rahat: p.rahat !== undefined ? Boolean(p.rahat) : false,
          bolumNo: typeof p.bolumNo === 'number' && p.bolumNo >= 1 ? p.bolumNo : 1,
          altin: typeof p.altin === 'number' ? p.altin : 120
        };
      } catch (e) {
        return { muzik: true, efekt: true, titresim: true, rahat: false, bolumNo: 1, altin: 120 };
      }
    }

    function ayarlariYaz(ayarlar) {
      try {
        localStorage.setItem(DEPO_ANAHTARI, JSON.stringify({
          muzik: ayarlar.muzik,
          efekt: ayarlar.efekt,
          titresim: ayarlar.titresim,
          rahat: ayarlar.rahat,
          bolumNo: oyunDurumu.bolumNo,
          altin: oyunDurumu.altin
        }));
      } catch (e) { hataKaydi(e); }
    }
