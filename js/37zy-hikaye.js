/* ColoniX — 60 bölümlük hikâye: Öncü-1 İletişim Paneli.
   Akış: Bölüm 5'te oyuncu çağrı yapar → 9'da cevap gelir (Halo-7, Soluk Ay) → seçenekli sohbet sürer → 50–60 arası yakıt (H+N+O) → 60'ta kalkış.
   Durum: v3.hk = { log[], i (sıradaki bölüm), bek (cevap bekleyen id), cagri, yakit, bit, bild }. Panel: Öncü-1 kokpiti → İletişim Paneli. */
(function () {
  'use strict';
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (a, b) => EN() ? b : a;
  const HK = () => (v3.hk = v3.hk || { log: [], i: 0, bek: null, cagri: 0, yakit: 0, bit: 0, bild: null }), Z = () => Math.max(v3.zirve || 0, zEk); let zEk = 0;
  /* Kod adları (takma ad): gerçek insan adı kullanılmaz. Anahtarlar kayıt uyumu için aynı kaldı. */
  const KIM = { ben: ['Sen', 'You', '#5eead4'], aren: ['Halo-7', 'Halo-7', '#f0abfc'], mira: ['Boreas-2', 'Boreas-2', '#8fd0ff'], tano: ['Rigel-9', 'Rigel-9', '#c4b5fd'], yuna: ['Flora-4', 'Flora-4', '#86efac'], sefa: ['Triton-5', 'Triton-5', '#fbbf24'], bora: ['Zephyr-1', 'Zephyr-1', '#fb923c'], leyla: ['Quasar-6', 'Quasar-6', '#67e8f9'] };
  /* b: bu bölüm bitince gelir. sec: seçenekler {tr,en, ode:paket, yt:{tr,en} karşılık}.
     Paket = {ad, is (ne işe yarar), altin, el}: mesajın içinde kutu olarak durur, oyuncu "Paketi aç" deyince alınır. Paketsiz seçenek ve sebepsiz mesaj yazılmaz. */
  const CH = [
    { id: 'c0', b: 5, kim: 'ben', cagri: 1, tr: 'Öncü-1’den arıyorum. Kızıl Vadi’deyim, tek başımayım. Beni duyan var mı?', en: 'Calling from Pioneer-1. I am in Red Valley, alone. Can anyone hear me?' },
    { id: 'c1', b: 9, kim: 'aren', tr: 'Sinyalin ulaştı! Ben Halo-7, Soluk Ay kolonisinden. Kelen’e giderken düştüm. Elimdeki ikmali seninle paylaşacağım.', en: 'Your signal reached me! I am Halo-7, from Pale Moon colony. I went down on the way to Kelen. I will share my supplies with you.',
      sec: [{ tr: 'Neredesin?', en: 'Where are you?', ode: { ad: ['İkmal paketi', 'Supply package'], is: ['Kalkan üretmen için.', 'For making a shield.'], altin: 80, el: { C: 2, K: 2 } }, yt: { tr: 'Kelen’in ikinci uydusunda. İkmal paketin burada: kalkan üret, meteora hazır ol.', en: 'On Kelen’s second moon. Here is your supply package: make a shield, be ready for meteors.' } },
            { tr: 'Görevin neydi?', en: 'What was your mission?', ode: { ad: ['İkmal paketi', 'Supply package'], is: ['Kalkan üretmen için.', 'For making a shield.'], altin: 80, el: { C: 2, K: 2 } }, yt: { tr: 'Kelen’e röle bırakacaktım, başaramadım. İkmal paketin burada: kalkan üret.', en: 'I was to leave a relay on Kelen, but I failed. Here is your supply package: make a shield.' } }] },
    { id: 'c1b', b: 10, kim: 'aren', tr: 'Vericim zayıf. Sinyalini diğer kolonilere ilettim: ihtiyacın olanı onlar gönderecek.', en: 'My transmitter is weak. I passed your signal to the other colonies: they will send what you need.' },
    { id: 'c2', b: 11, kim: 'tano', tr: 'Ben Rigel-9, Pembe Ova’nın onarım robotu. Yapılarını güçlendirecek parçalarım var. Hangisi lazım?', en: 'I am Rigel-9, repair robot of Pink Plain. I have parts to strengthen your structures. Which do you need?',
      sec: [{ tr: 'Evim için.', en: 'For my house.', ode: { ad: ['Ev paketi', 'House package'], is: ['Evini yükseltmen için.', 'For upgrading your house.'], altin: 100, el: { C: 3, H: 3 } }, yt: { tr: 'Ev paketi hazır: Karbon ve Hidrojen. Bip.', en: 'House package ready: Carbon and Hydrogen. Beep.' } },
            { tr: 'Türbinim için.', en: 'For my turbine.', ode: { ad: ['Türbin paketi', 'Turbine package'], is: ['Türbinini yükseltmen için.', 'For upgrading your turbine.'], altin: 100, el: { Na: 3, Cl: 3 } }, yt: { tr: 'Türbin paketi hazır: Sodyum ve Klor. Bip.', en: 'Turbine package ready: Sodium and Chlorine. Beep.' } }] },
    { id: 'c3', b: 15, kim: 'yuna', tr: 'Ben Flora-4, Kök Şehir’den. Aç kalma diye tohum elementi yolluyorum. Hangi sebze?', en: 'I am Flora-4, from Root City. I am sending seed elements so you do not go hungry. Which vegetable?',
      sec: [{ tr: 'Havuç.', en: 'Carrot.', ode: { ad: ['Havuç paketi', 'Carrot package'], is: ['3 havuç tohumu üretmen için.', 'For making 3 carrot seeds.'], altin: 0, el: { C: 3, O: 3 } }, yt: { tr: 'Havuç paketi yanında. Üç tohum çıkar.', en: 'Here is the carrot package. Enough for three seeds.' } },
            { tr: 'Fasulye.', en: 'Beans.', ode: { ad: ['Fasulye paketi', 'Bean package'], is: ['3 fasulye tohumu üretmen için.', 'For making 3 bean seeds.'], altin: 0, el: { N: 3, P: 3 } }, yt: { tr: 'Fasulye paketi yanında. Üç tohum çıkar.', en: 'Here is the bean package. Enough for three seeds.' } }] },
    { id: 'c1m', b: 17, kim: 'mira', tr: 'Ben Boreas-2, Buz Havzası’ndan. Yalnız değilsin. Burada buz bol: hangisi işine yarar?', en: 'I am Boreas-2, from Ice Basin. You are not alone. We have plenty of ice: which helps you?',
      sec: [{ tr: 'Su lazım.', en: 'I need water.', ode: { ad: ['Su paketi', 'Water package'], is: ['Su üretmen için.', 'For making water.'], altin: 80, el: { H: 3, O: 3 } }, yt: { tr: 'Su paketi hazır. Element dolabında suya çevir.', en: 'Water package ready. Turn it into water at the element locker.' } },
            { tr: 'Soğutucu lazım.', en: 'I need a cooler.', ode: { ad: ['Soğutucu paketi', 'Cooler package'], is: ['Soğutucu üretmen için.', 'For making a cooler.'], altin: 80, el: { H: 3, Na: 3 } }, yt: { tr: 'Soğutucu paketi hazır. Madende düşüşü yavaşlatır.', en: 'Cooler package ready. It slows the fall in the mine.' } }] },
    { id: 'c4', b: 19, kim: 'sefa', tr: 'Ben Triton-5, gökyüzünü izlerim. Sana doğru yeni meteorlar geliyor. Neyle hazırlanalım?', en: 'I am Triton-5, I watch the sky. New meteors are heading your way. How shall we prepare?',
      sec: [{ tr: 'Kalkanla.', en: 'With shields.', ode: { ad: ['Kalkan paketi', 'Shield package'], is: ['Kalkan üretmen için.', 'For making shields.'], altin: 60, el: { C: 3, K: 3 } }, yt: { tr: 'Kalkan paketi hazır. Meteor gelince kullan.', en: 'Shield package ready. Use it when a meteor comes.' } },
            { tr: 'Taş eriticiyle.', en: 'With stone melters.', ode: { ad: ['Taş eritici paketi', 'Stone melter package'], is: ['Taş eritici üretmen için.', 'For making stone melters.'], altin: 60, el: { C: 3, Cl: 3 } }, yt: { tr: 'Taş eritici paketi hazır. Tahtadaki taşları temizler.', en: 'Stone melter package ready. It clears stones from the board.' } }] },
    { id: 'c5', b: 23, kim: 'bora', tr: 'Zephyr-1, gezgin tüccar. Gökte “119. Kapı” diye bir geçit var, yolun oraya çıkacak. Yol payını seç.', en: 'Zephyr-1, wandering trader. There is a gate in the sky, the “119th Gate”, and your road leads there. Pick your share.',
      sec: [{ tr: 'Zaman kapsülü.', en: 'Time capsule.', ode: { ad: ['Kapsül paketi', 'Capsule package'], is: ['Zaman kapsülü üretmen için.', 'For making time capsules.'], altin: 60, el: { O: 3, Cl: 3 } }, yt: { tr: 'Kapsül paketi hazır. Süre biterken kullan.', en: 'Capsule package ready. Use it when time runs out.' } },
            { tr: 'Altın.', en: 'Gold.', ode: { ad: ['Altın kesesi', 'Gold pouch'], is: ['Kolonine harcaman için.', 'To spend on your colony.'], altin: 120, el: {  } }, yt: { tr: 'Altın kesen hazır. İyi harca.', en: 'Your gold pouch is ready. Spend it well.' } }] },
    { id: 'c6', b: 28, kim: 'leyla', tr: 'Quasar-6. 119. Kapı senin çağrına cevap veriyor! Sinyali güçlü tutmak için kolonini büyüt. Neyi yükseltelim?', en: 'Quasar-6. The 119th Gate is answering your call! Grow your colony to keep the signal strong. What shall we upgrade?',
      sec: [{ tr: 'Güneş panelini.', en: 'The solar panel.', ode: { ad: ['Panel paketi', 'Panel package'], is: ['Güneş panelini yükseltmen için.', 'For upgrading your solar panel.'], altin: 100, el: { K: 4, P: 4 } }, yt: { tr: 'Panel paketi hazır: Potasyum ve Fosfor.', en: 'Panel package ready: Potassium and Phosphorus.' } },
            { tr: 'Serayı.', en: 'The greenhouse.', ode: { ad: ['Sera paketi', 'Greenhouse package'], is: ['Seranı yükseltmen için.', 'For upgrading your greenhouse.'], altin: 100, el: { N: 4, O: 4 } }, yt: { tr: 'Sera paketi hazır: Azot ve Oksijen.', en: 'Greenhouse package ready: Nitrogen and Oxygen.' } }] },
    { id: 'c7', b: 34, kim: 'mira', tr: 'Boreas-2. Kapı’ya yalnız Öncü-1 gidebilir ama yakıtı yok. Formülü Rigel-9 arıyor. O zamana kadar neye ihtiyacın var?', en: 'Boreas-2. Only Pioneer-1 can reach the Gate, but it has no fuel. Rigel-9 is looking for the formula. What do you need until then?',
      sec: [{ tr: 'Su deposuna parça.', en: 'Water tank parts.', ode: { ad: ['Depo paketi', 'Tank package'], is: ['Su deposunu yükseltmen için.', 'For upgrading your water tank.'], altin: 100, el: { H: 4, O: 4 } }, yt: { tr: 'Depo paketi hazır: Hidrojen ve Oksijen.', en: 'Tank package ready: Hydrogen and Oxygen.' } },
            { tr: 'Kara delik.', en: 'Black holes.', ode: { ad: ['Kara delik paketi', 'Black hole package'], is: ['Kara delik üretmen için.', 'For making black holes.'], altin: 100, el: { P: 4, Cl: 4 } }, yt: { tr: 'Kara delik paketi hazır. Tahtayı açar.', en: 'Black hole package ready. It clears the board.' } }] },
    { id: 'c7b', b: 37, kim: 'aren', tr: 'Halo-7. Yerim netleşti: Kelen’in ikinci uydusu, kuzey krateri. Kapı’ya giderken beni de al.', en: 'Halo-7 here. My position is clear: Kelen’s second moon, north crater. Pick me up on your way to the Gate.' },
    { id: 'c8', b: 40, kim: 'tano', tr: 'Formülü buldum: Hidrojen + Azot + Oksijen. Element dolabında birleştir, her biri %10 yakıt. 50. bölümden sonra bol bulursun. O güne kadar neyi yükseltelim?', en: 'I found the formula: Hydrogen + Nitrogen + Oxygen. Combine them at the element locker, each batch is 10% fuel. After level 50 they are plentiful. What shall we upgrade until then?',
      sec: [{ tr: 'Evi.', en: 'The house.', ode: { ad: ['Büyük ev paketi', 'Big house package'], is: ['Evini yükseltmen için.', 'For upgrading your house.'], altin: 150, el: { C: 5, H: 5 } }, yt: { tr: 'Büyük ev paketi hazır. Bip.', en: 'Big house package ready. Beep.' } },
            { tr: 'Türbini.', en: 'The turbine.', ode: { ad: ['Büyük türbin paketi', 'Big turbine package'], is: ['Türbinini yükseltmen için.', 'For upgrading your turbine.'], altin: 150, el: { Na: 5, Cl: 5 } }, yt: { tr: 'Büyük türbin paketi hazır. Bip.', en: 'Big turbine package ready. Beep.' } }] },
    { id: 'c9', b: 46, kim: 'sefa', tr: 'Triton-5. Kalkışına az kaldı. Kapı’nın ardında ne varsa bize bildir. Son hazırlığın ne olsun?', en: 'Triton-5. Your launch is near. Report to us what lies beyond the Gate. What is your last preparation?',
      sec: [{ tr: 'Panele parça.', en: 'Panel parts.', ode: { ad: ['Büyük panel paketi', 'Big panel package'], is: ['Güneş panelini yükseltmen için.', 'For upgrading your solar panel.'], altin: 120, el: { K: 5, P: 5 } }, yt: { tr: 'Büyük panel paketi hazır.', en: 'Big panel package ready.' } },
            { tr: 'Meteora kalkan.', en: 'Meteor shields.', ode: { ad: ['Büyük kalkan paketi', 'Big shield package'], is: ['Kalkan üretmen için.', 'For making shields.'], altin: 120, el: { C: 5, K: 5 } }, yt: { tr: 'Büyük kalkan paketi hazır.', en: 'Big shield package ready.' } }] },
    { id: 'c10', b: 50, kim: 'leyla', tr: 'Quasar-6. Yakıt zamanı! Element dolabında H + N + O birleştir. İlk yakıtın benden.', en: 'Quasar-6. Fuel time! Combine H + N + O at the element locker. The first batch is on me.', ode: { ad: ['Yakıt paketi', 'Fuel package'], is: ['%30 roket yakıtı üretmen için.', 'For making 30% rocket fuel.'], altin: 0, el: { H: 3, N: 3, O: 3 } } },
    { id: 'c11', b: 55, kim: 'yuna', tr: 'Flora-4. Kalkışa beş bölüm kaldı. Yolculuk için yemek sakla. Ne ekelim?', en: 'Flora-4. Five levels to launch. Store food for the journey. What shall we plant?',
      sec: [{ tr: 'Pancar.', en: 'Beet.', ode: { ad: ['Pancar paketi', 'Beet package'], is: ['4 pancar tohumu üretmen için.', 'For making 4 beet seeds.'], altin: 150, el: { K: 4, O: 4 } }, yt: { tr: 'Pancar paketi yanında. Dört tohum çıkar.', en: 'Here is the beet package. Enough for four seeds.' } },
            { tr: 'Brokoli.', en: 'Broccoli.', ode: { ad: ['Brokoli paketi', 'Broccoli package'], is: ['4 brokoli tohumu üretmen için.', 'For making 4 broccoli seeds.'], altin: 150, el: { H: 4, Cl: 4 } }, yt: { tr: 'Brokoli paketi yanında. Dört tohum çıkar.', en: 'Here is the broccoli package. Enough for four seeds.' } }] },
    { id: 'c12', b: 60, kim: 'mira', tr: 'Yakıtın tamamsa Öncü-1’i kaldır ve 119. Kapı’ya git. Bütün koloniler seni izliyor.', en: 'If your fuel is ready, launch Pioneer-1 and go to the 119th Gate. All the colonies are watching.',
      sec: [{ tr: 'Kalkışa hazırım.', en: 'Ready for launch.', yt: { tr: 'Yolun açık olsun, komutan.', en: 'Safe travels, commander.' } }] }
  ];
  const ESKI = [['Dr. Leyla', 'Quasar-6'], ['Bora Tek', 'Zephyr-1'], ['Tano-9', 'Rigel-9'], ['Tano', 'Rigel-9'], ['Mira', 'Boreas-2'], ['Yuna', 'Flora-4'], ['Sefa', 'Triton-5'], ['Aren', 'Halo-7']]; // eski kayıtlardaki adlar
  const yeniAd = m => ESKI.reduce((a, [x, y]) => a.split(x).join(y), String(m || ''));
  const kimAd = k => t(KIM[k][0], KIM[k][1]);
  /* Karşılık hemen çıkmaz: oyuncu yazdıktan sonra gelen mesaj 'g' (gizli) işaretiyle kaydedilir, panelde önce üç nokta görünür, 10–15 sn sonra açılır.
     Ödül ve ilerleme beklemeden kaydedilir; panel kapanırsa süre işlemeye devam eder. */
  let canli = false; const BEKLE = () => 10000 + Math.random() * 5000;
  const gizli = () => { const h = HK(), m = h.log.find(x => x.g); if (!m) return null; const n = Date.now(); if (!m.ac || m.ac - n > 15000) { m.ac = n + BEKLE(); v3Yaz(); } if (n < m.ac) return m; delete m.g; delete m.ac; v3Yaz(); const s = gizli(); return s; };
  const push = (kim, tr, en, pk) => { const h = HK(), m = { kim, tr, en }; if (pk) m.pk = JSON.parse(JSON.stringify(pk)); if (canli && kim !== 'ben' && kim !== 'sis') m.g = 1; h.log.push(m); if (h.log.length > 60) h.log.shift(); };
  const kapali = m => !!(m.pk && !m.pk.al && !m.g); // gelmiş ama açılmamış paket
  const icindekiler = q => (q.altin ? [q.altin + t(' altın', ' gold')] : []).concat(Object.entries(q.el || {}).map(([k, n]) => `${n} ${t((ELEMENTLER[k] || {}).ad || k, (window.DIL_EN && DIL_EN.tam[(ELEMENTLER[k] || {}).ad]) || k)}`)).join(' • ');
  window.hkPaket = i => {
    const m = HK().log[i], q = m && m.pk; if (!q || !kapali(m)) return; q.al = 1;
    if (q.altin) oyunDurumu.altin += q.altin; Object.keys(q.el || {}).forEach(k => { const d = window.__evIc.E().dolap; d[k] = (d[k] || 0) + q.el[k]; }); v3Yaz();
    try { hudYenile(); } catch (e) { hataKaydi(e, 'hk-paket'); } if (window.rkTelsiz) rkTelsiz();
    odulSahne({ bas: t(q.ad[0], q.ad[1]), soz: t(q.is[0], q.is[1]), sandik: 1, liste: (q.altin ? [{ tur: 'altin', n: q.altin }] : []).concat(Object.entries(q.el || {}).map(([k, n]) => ({ tur: 'el', k, n }))) });
  };
  const paketHtml = (m, i) => { const q = m.pk; if (!q) return ''; return `<div class="hkPk" data-ac="${q.al ? 1 : 0}"><svg viewBox="0 0 44 40" aria-hidden="true"><path d="M4 14L22 6L40 14V32L22 39L4 32Z" fill="#33517a" stroke="#9fd8ff" stroke-width="1.6" stroke-linejoin="round"/><path d="M4 14L22 21L40 14M22 21V39" fill="none" stroke="#9fd8ff" stroke-width="1.6"/><path d="M13 10L31 17.5V24" fill="none" stroke="#ffd25e" stroke-width="3"/></svg><div><b>${t(q.ad[0], q.ad[1])}</b><span>${q.al ? t('Alındı: ', 'Taken: ') + icindekiler(q) : t(q.is[0], q.is[1])}</span></div>${q.al ? '' : `<button type="button" onclick="hkPaket(${i})">${t('Paketi aç', 'Open')}</button>`}</div>`; };
  { const st = document.createElement('style'); st.textContent = '.hkPk{display:flex;flex-wrap:wrap;align-items:center;gap:10px;max-width:88%;margin-top:6px;padding:10px;border-radius:12px;border:1.5px solid #ffd25e;background:rgba(255,210,94,.1);text-align:left}.hkPk svg{width:44px;height:40px;flex:none}.hkPk div{flex:1;min-width:130px}.hkPk b{display:block;font-size:14px;color:#ffe49a}.hkPk span{display:block;font-size:13px;line-height:1.35;color:#dbeafe}.hkPk button{width:100%;min-height:44px;border:0;border-radius:10px;background:linear-gradient(#ffd25c,#f0a02c);color:#3a2605;font:800 15px Figtree,system-ui}.hkPk[data-ac="1"]{border-color:rgba(255,255,255,.18);background:rgba(255,255,255,.05)}'; document.head.appendChild(st); }
  /* eski kayıt: Rigel-9'un "Paket gönderildi. Bip." mesajında paket görünmüyordu; paketin elementleri kutusuyla eklenir */
  const eskiPaket = () => { HK().log.forEach(m => { if (m.pk || m.tr !== 'Paket gönderildi. Bip.') return; const y = CH.find(c => c.id === 'c2').sec[0]; m.tr = y.yt.tr; m.en = y.yt.en; m.pk = Object.assign(JSON.parse(JSON.stringify(y.ode)), { altin: 0 }); }); };
  function ilerle() {
    const h = HK(); if (h.bek) return;
    while (CH[h.i] && Z() >= CH[h.i].b) {
      const c = CH[h.i]; if (c.cagri) { h.bek = c.id; return; }
      push(c.kim, c.tr, c.en, c.ode);
      if (c.sec) { h.bek = c.id; return; }
      h.i++;
    }
  }
  const bek = () => { ilerle(); const h = HK(); return h.bek ? CH.find(c => c.id === h.bek) : null; };
  window.hkGorev = () => { try { return !!bek() || HK().log.some(kapali); } catch (e) { return false; } }; // panelde yapılacak iş (çağrı/cevap/açılmamış paket) bitene kadar doğru
  window.hkBekle = () => { try { const c = bek(); return !!c && HK().oku !== c.id; } catch (e) { return false; } }; // uyarı: mesaj var ve henüz okunmadı (panel açılınca okundu sayılır)
  /* Bölüm sonu kartı (js/25 sonucKarti): bu bölümle gelen, henüz okunmamış mesaj. v3.zirve karttan sonra yazıldığı için bölüm dışarıdan verilir. */
  window.hkGelen = zr => { zEk = zr; try { const c = bek(); return c && HK().oku !== c.id ? { id: c.id, cagri: !!c.cagri } : null; } catch (e) { hataKaydi(e, 'hk-gelen'); return null; } finally { zEk = 0; } };
  window.hkGit = () => { const c = bek(); if (c) { HK().bild = c.id; v3Yaz(); } /* kolonideki "Yeni mesaj var" kartı ikinci kez çıkmasın */ kolonAc(); let n = 0; const z = setInterval(() => { const k = document.getElementById('kolEkran'); if (++n > 25) return clearInterval(z); if (k && getComputedStyle(k).display !== 'none' && n > 3) { clearInterval(z); if (window.rkGir) rkGir(); } }, 200); };
  window.hkSec = k => {
    const h = HK(), c = bek(); if (!c) return; h.log.forEach(m => { delete m.g; delete m.ac; }); canli = true;
    if (c.cagri) { push('ben', c.tr, c.en); h.cagri = 1; push('sis', 'Sinyal gönderildi. Cevap bekleniyor…', 'Signal sent. Waiting for a reply…'); h.bek = null; h.i++; }
    else { const s = c.sec[k]; if (!s) return; push('ben', s.tr, s.en); if (s.yt) push(c.kim, s.yt.tr, s.yt.en, s.ode); h.bek = null; h.i++; }
    v3Yaz(); try { muzikMotoru.efektCal('saf'); muzikMotoru.titret(20); } catch (e) { }
    ilerle(); canli = false; v3Yaz(); if (window.rkTelsiz) rkTelsiz();
  };
  let onceGizli = null;
  setInterval(() => { const a = document.getElementById('hkAkis'); if (!a || !a.offsetParent) { onceGizli = null; return; } const g = gizli(); if (onceGizli && g !== onceGizli) { try { muzikMotoru.efektCal('saf'); } catch (e) { } if (window.rkTelsiz) rkTelsiz(); } onceGizli = g; }, 400);
  /* Cevap ekrana harf harf yazılır, sonra gönderilir (ses yok) */
  let yaziyor = false;
  window.hkYaz = k => {
    const c = bek(), q = document.getElementById('hkYazi'); if (!c || yaziyor) return; const m = c.cagri ? t(c.tr, c.en) : c.sec[k] && t(c.sec[k].tr, c.sec[k].en); if (!m) return; if (!q) return hkSec(k);
    yaziyor = true; const sc = document.getElementById('hkSecler'); if (sc) sc.style.cssText = 'opacity:.35;pointer-events:none'; q.style.color = '#e2fff9'; let i = 0;
    const iv = setInterval(() => {
      if (!q.isConnected || !q.offsetParent) { clearInterval(iv); yaziyor = false; return; } // panel kapandı: gönderilmez, mesaj bekler
      i += 1; q.textContent = m.slice(0, i) + (i < m.length ? '▌' : ''); if (i < m.length + 12) return;
      clearInterval(iv); yaziyor = false; hkSec(k);
    }, Math.max(14, Math.min(38, 1300 / m.length)));
  };
  /* Yakıt ve final */
  window.hkLogEkle = (kim, tr, en) => { push(kim, tr, en); v3Yaz(); };
  window.hkYakit = () => HK().yakit | 0;
  window.hkYakitEkle = n => { const h = HK(); if (h.yakit >= 100) return 'dolu'; h.yakit = Math.min(100, h.yakit + n); v3Yaz(); toastGoster(t(`Yakıt %${h.yakit}`, `Fuel ${h.yakit}%`), 'emerald'); };
  window.hkKalkis = () => { const h = HK(); if (h.bit || h.yakit < 100 || Z() < 60) return; h.bit = 1; push('sis', 'Öncü-1 gökyüzüne yükseldi. 119. Kapı açıldı.', 'Pioneer-1 rose into the sky. The 119th Gate opened.'); v3Yaz(); try { rkModalKapat(); } catch (e) { } kalkisAnim(() => { try { toastGoster(t('Galaksi tamam! Yeni bölümler yakında.', 'Galaxy complete! New levels coming soon.'), 'emerald'); } catch (e) { } if (window.rkTelsiz) rkTelsiz(); }); };

  /* ---- Kalkış animasyonu (~11 sn): geri sayım → ateşleme → yükseliş → Kapı → beyaz ışık. Dokununca (2 sn sonra) atlanır. ---- */
  function kalkisAnim(bitti) {
    const W = Math.min(innerWidth, 520), H = innerHeight, d = document.createElement('div');
    d.id = 'hkKalkis'; d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#05060f;display:flex;align-items:center;justify-content:center';
    const cv = document.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; cv.style.cssText = `width:${W}px;height:${H}px`; d.appendChild(cv); document.body.appendChild(d);
    const x = cv.getContext('2d'); x.scale(dpr, dpr);
    const T0 = performance.now(), DUR = 11000, yer = H * .78, st = Array.from({ length: 90 }, (_, i) => ({ x: ((i * 97) % 100) / 100 * W, y: ((i * 53) % 100) / 100 * H, r: .4 + (i % 4) * .35 })), duman = [];
    let bit = false, son = 0, ses = {};
    const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`, cl = (v, a, b) => Math.max(a, Math.min(b, v)), ease = u => u * u * (3 - 2 * u);
    const bip = k => { if (ses[k]) return; ses[k] = 1; try { muzikMotoru.efektCal('saf'); } catch (e) { } };
    function roket(cx, cy, sc, alev) {
      x.save(); x.translate(cx, cy); x.scale(sc, sc);
      if (alev > 0) { const g = x.createLinearGradient(0, 0, 0, 90 * alev); g.addColorStop(0, 'rgba(255,250,200,.95)'); g.addColorStop(.35, 'rgba(255,170,60,.85)'); g.addColorStop(1, 'rgba(255,80,20,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(-9, 0); x.quadraticCurveTo(-3 + Math.sin(performance.now() / 40) * 3, 55 * alev, 0, 95 * alev); x.quadraticCurveTo(3, 55 * alev, 9, 0); x.closePath(); x.fill(); }
      const bg = x.createLinearGradient(-16, 0, 16, 0); bg.addColorStop(0, '#9aa4b4'); bg.addColorStop(.5, '#f4f6fa'); bg.addColorStop(1, '#8793a6');
      x.fillStyle = '#c0392b'; x.beginPath(); x.moveTo(-16, -20); x.lineTo(-30, 8); x.lineTo(-16, 2); x.closePath(); x.fill(); x.beginPath(); x.moveTo(16, -20); x.lineTo(30, 8); x.lineTo(16, 2); x.closePath(); x.fill();
      x.fillStyle = bg; x.beginPath(); x.moveTo(-16, 4); x.lineTo(-16, -70); x.quadraticCurveTo(0, -125, 16, -70); x.lineTo(16, 4); x.closePath(); x.fill();
      x.fillStyle = '#c0392b'; x.beginPath(); x.moveTo(-15, -72); x.quadraticCurveTo(0, -122, 15, -72); x.quadraticCurveTo(0, -80, -15, -72); x.fill();
      x.fillStyle = '#0b1b33'; x.beginPath(); x.arc(0, -52, 7, 0, 7); x.fill(); x.strokeStyle = '#cfd8e6'; x.lineWidth = 2; x.stroke(); x.fillStyle = 'rgba(120,200,255,.5)'; x.beginPath(); x.arc(-2, -54, 3, 0, 7); x.fill();
      x.fillStyle = '#566170'; x.fillRect(-16, -22, 32, 3); x.fillRect(-16, -8, 32, 3);
      x.restore();
    }
    function kare(now) {
      if (bit) return; const t = now - T0, u = cl(t / DUR, 0, 1), dt = Math.min(50, now - (son || now)); son = now;
      const yuks = ease(cl((t - 3400) / 4600, 0, 1)), uzay = ease(cl((t - 4200) / 3000, 0, 1)), sar = t > 3000 && t < 8200 ? (1 - cl((t - 7000) / 1200, 0, 1)) * Math.min(1, (t - 3000) / 400) * 5 : 0;
      x.save(); if (sar > 0) x.translate((Math.random() - .5) * sar, (Math.random() - .5) * sar);
      const gok = mix(mix([120, 60, 80], [250, 170, 130], .5), [4, 6, 20], uzay); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, rgb(mix([20, 14, 50], [2, 3, 12], uzay))); g.addColorStop(1, rgb(gok)); x.fillStyle = g; x.fillRect(-10, -10, W + 20, H + 20);
      st.forEach(s => { x.globalAlpha = (.15 + .85 * uzay) * (.6 + .4 * Math.sin(now / 400 + s.x)); x.fillStyle = '#fff'; const hiz = uzay * yuks * 26 * s.r; x.fillRect(s.x, (s.y + (yuks > 0 ? t * .03 * s.r * 4 : 0)) % H, s.r, s.r + hiz); }); x.globalAlpha = 1;
      const kayma = yuks * H * 1.3;
      if (yuks < 1) { // dağlar + zemin + rampa
        x.fillStyle = rgb(mix([70, 36, 60], [4, 6, 20], uzay)); x.beginPath(); x.moveTo(0, yer + kayma * .5); for (let i = 0; i <= 8; i++) x.lineTo(i * W / 8, yer - 50 - (i % 2) * 40 - ((i * 37) % 30) + kayma * .5); x.lineTo(W, yer + kayma * .5); x.fill();
        x.fillStyle = rgb(mix([150, 70, 50], [8, 8, 20], uzay)); x.fillRect(0, yer + kayma, W, H - yer);
        x.fillStyle = '#2a2e3a'; x.fillRect(W / 2 - 46, yer - 4 + kayma, 92, 10); x.fillRect(W / 2 - 60, yer - 70 + kayma, 6, 70); x.fillRect(W / 2 + 54, yer - 70 + kayma, 6, 70);
      }
      let rx = W / 2, ry = yer - 6, sc = 1.25, alev = 0;
      if (t > 2600) alev = cl((t - 2600) / 800, 0, 1) * (1 + .3 * yuks);
      ry = yer - 6 - ease(cl((t - 3000) / 4800, 0, 1)) * H * .7; if (t > 7800) { const k = ease(cl((t - 7800) / 2200, 0, 1)); sc = 1.25 - k * 1.0; ry -= k * H * .08; }
      // Kapı: üstte açılan ışık halkası
      const kapi = ease(cl((t - 6200) / 2000, 0, 1));
      if (kapi > 0) { const kx = W / 2, ky = H * .2, r = 18 + kapi * 70; for (let i = 3; i >= 0; i--) { const gr = x.createRadialGradient(kx, ky, 0, kx, ky, r * (1 + i * .5)); gr.addColorStop(0, `rgba(255,255,255,${.9 * kapi})`); gr.addColorStop(.5, `rgba(125,211,252,${.35 * kapi / (i + 1)})`); gr.addColorStop(1, 'rgba(125,211,252,0)'); x.fillStyle = gr; x.beginPath(); x.arc(kx, ky, r * (1 + i * .5), 0, 7); x.fill(); } x.strokeStyle = `rgba(255,255,255,${kapi})`; x.lineWidth = 3; x.beginPath(); x.ellipse(kx, ky, r, r * 1.5, 0, 0, 7); x.stroke(); }
      // duman
      if (alev > 0 && yuks < .9) for (let i = 0; i < 3; i++) duman.push({ x: rx + (Math.random() - .5) * 26, y: ry + 8, vx: (Math.random() - .5) * 90, vy: 20 + Math.random() * 40, r: 6, a: .7 });
      for (let i = duman.length - 1; i >= 0; i--) { const q = duman[i]; q.x += q.vx * dt / 1000; q.y += (q.vy + yuks * 220) * dt / 1000; q.r += dt * .03; q.a -= dt * .0005; if (q.a <= 0) { duman.splice(i, 1); continue; } x.fillStyle = `rgba(230,225,235,${q.a})`; x.beginPath(); x.arc(q.x, q.y, q.r, 0, 7); x.fill(); }
      roket(rx, ry, sc, alev);
      x.restore();
      // geri sayım
      if (t < 3000) { const n = 3 - Math.floor(t / 1000), f = (t % 1000) / 1000; x.fillStyle = `rgba(255,255,255,${1 - f * .7})`; x.font = '900 84px Figtree,system-ui'; x.textAlign = 'center'; x.fillText(String(n), W / 2, H * .3 + f * 10); if (f < .05) try { muzikMotoru.titret(30); } catch (e) { } bip('c' + n); }
      if (t > 2600) { bip('ates'); try { if (t < 8000 && Math.floor(t / 300) !== ses.tit) { ses.tit = Math.floor(t / 300); muzikMotoru.titret(25); } } catch (e) { } }
      if (t > 6200) bip('kapi');
      // beyaz ışık + yazı
      const fl = ease(cl((t - 9200) / 1200, 0, 1)); if (fl > 0) { x.fillStyle = `rgba(255,255,255,${fl})`; x.fillRect(0, 0, W, H); }
      if (t > 10000) { const a = cl((t - 10000) / 700, 0, 1); x.fillStyle = `rgba(20,30,60,${a})`; x.font = '800 24px Figtree,system-ui'; x.textAlign = 'center'; x.fillText(t_('119. Kapı açıldı', 'The 119th Gate opened'), W / 2, H * .46); x.font = '600 15px Figtree,system-ui'; x.fillText(t_('Galaksi tamam! Yeni bölümler yakında.', 'Galaxy complete! New levels coming soon.'), W / 2, H * .46 + 30); }
      if (t >= DUR + 1500) return son_();
      requestAnimationFrame(kare);
    }
    const t_ = t;
    function son_() { if (bit) return; bit = true; d.remove(); try { bitti && bitti(); } catch (e) { hataKaydi(e, 'hk-anim'); } }
    d.addEventListener('click', () => { if (performance.now() - T0 > 2000) son_(); });
    requestAnimationFrame(kare);
  }
  window.hkKalkisAnim = kalkisAnim;
  window.hkHtml = function () {
    eskiPaket(); const h = HK(), c = bek(), gz = gizli(), tum = gz ? h.log.slice(0, h.log.indexOf(gz)) : h.log, ilkP = tum.findIndex(kapali), log = tum.slice(ilkP < 0 ? -6 : Math.min(ilkP, Math.max(0, tum.length - 6))); onceGizli = gz; if (c && !gz && h.oku !== c.id) { h.oku = c.id; v3Yaz(); }
    const bub = log.map(m => m.kim === 'sis' ? `<div style="text-align:center;color:#94a3b8;font-size:12px;margin:6px 0">${t(m.tr, m.en)}</div>` : `<div style="margin:6px 0;text-align:${m.kim === 'ben' ? 'right' : 'left'}"><div style="font-size:11px;color:${KIM[m.kim][2]};font-weight:800">${kimAd(m.kim)}</div><div style="display:inline-block;max-width:88%;padding:7px 10px;border-radius:12px;background:${m.kim === 'ben' ? 'rgba(45,212,191,.2)' : 'rgba(255,255,255,.1)'};font-size:14px;line-height:1.35;text-align:left">${yeniAd(t(m.tr, m.en))}</div>${paketHtml(m, h.log.indexOf(m))}</div>`).join('') + (gz ? `<div id="hkNokta" style="margin:6px 0"><div style="font-size:11px;color:${KIM[gz.kim][2]};font-weight:800">${kimAd(gz.kim)}</div><div style="display:inline-flex;gap:5px;padding:12px 14px;border-radius:12px;background:rgba(255,255,255,.1)">${[0, 1, 2].map(i => `<i style="width:7px;height:7px;border-radius:50%;background:#e2fff9;animation:hkNk 1.2s ${i * .2}s infinite both"></i>`).join('')}</div></div><style>@keyframes hkNk{0%,70%,100%{opacity:.25}35%{opacity:1}}</style>` : '');
    let alt = '';
    if (gz) alt = `<div role="status" style="color:#94a3b8;font-size:13px">${kimAd(gz.kim)} ${t('yazıyor…', 'is typing…')}</div>`;
    else if (c && c.cagri) alt = `<button class="rkB" style="width:100%" onclick="hkYaz(0)">${t('Çağrıyı yaz', 'Write the call')}</button>`;
    else if (c) alt = c.sec.map((s, i) => `<button class="rkB" style="width:100%;margin-top:6px" onclick="hkYaz(${i})">${t(s.tr, s.en)}</button>`).join('');
    else if (Z() >= 50 && !h.bit) alt = `<div style="color:#fbbf24;font-size:13px">${t('Yakıt', 'Fuel')} %${h.yakit}${h.yakit >= 100 ? '' : t(' • Tezgâhta H+N+O birleştir', ' • Combine H+N+O at the lab')}</div>` + (h.yakit >= 100 && Z() >= 60 ? `<button class="rkB" style="width:100%;margin-top:8px" onclick="hkKalkis()">🚀 ${t('Kalkış', 'Launch')}</button>` : '');
    else if (!log.length) alt = `<div style="color:#94a3b8;font-size:13px">${t('Bölüm 5’ten sonra çağrı yapabilirsin.', 'After level 5 you can make a call.')}</div>`;
    else if (log.some(kapali)) alt = `<div style="color:#ffd25e;font-size:13px">${t('Paketini aç.', 'Open your package.')}</div>`;
    else if (!h.bit) alt = `<div style="color:#94a3b8;font-size:13px">${t('Yeni mesaj için bölüm oyna.', 'Play a level for new messages.')}</div>`;
    if (c && !gz) alt = `<div id="hkYazi" aria-live="polite" style="min-height:44px;margin:8px 0;padding:10px 12px;border:1px solid rgba(94,234,212,.45);border-radius:12px;background:#04090f;color:#64748b;font:600 14px/1.4 Figtree,system-ui">${c.cagri ? t('Ekran hazır.', 'Screen ready.') : t('Cevabını seç.', 'Pick your reply.')}</div><div id="hkSecler">${alt}</div>`;
    return `<h3>${t('İletişim Paneli', 'Comms Panel')}</h3><div id="hkAkis" style="max-height:46vh;overflow:auto">${bub}</div>${alt}<button class="rkB" style="width:100%;margin-top:10px" onclick="rkModalKapat()">${t('Kapat', 'Close')}</button>`;
  };
  /* Koloniye girince bildirim */
  (function () {
    const _ka = window.kolonAc; if (typeof _ka !== 'function') return;
    /* Yönlendirme kartı: kısa metin, tek net düğme */
    function kart(bas, met, btn, fn) {
      if (document.getElementById('hkKart')) return; const d = document.createElement('div'); d.id = 'hkKart'; d.setAttribute('role', 'dialog');
      d.style.cssText = 'position:fixed;inset:0;z-index:420;background:rgba(3,6,20,.72);display:flex;align-items:center;justify-content:center;padding:20px;font-family:Figtree,system-ui,sans-serif';
      d.innerHTML = `<div style="max-width:340px;width:100%;background:#0b1626;border:1px solid #2dd4bf;border-radius:18px;padding:18px;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.5)"><div style="font-size:30px">📡</div><div style="font:800 19px Figtree,system-ui;color:#99f6e4;margin:4px 0 6px">${bas}</div><div style="color:#dbeafe;font-size:15px;line-height:1.4;margin-bottom:14px">${met}</div><button id="hkKartTm" style="width:100%;padding:12px;border-radius:12px;border:0;background:linear-gradient(#5eead4,#14b8a6);color:#04211d;font:800 15px Figtree,system-ui;margin-bottom:8px">${btn}</button>${fn ? `<button id="hkKartSn" style="width:100%;padding:10px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:transparent;color:#cbd5e1;font:700 13px Figtree,system-ui">${t('Sonra', 'Later')}</button>` : ''}</div>`;
      document.body.appendChild(d); const kapat = () => d.remove();
      d.querySelector('#hkKartTm').onclick = () => { kapat(); if (fn) { try { fn(); } catch (e) { hataKaydi(e, 'hk-kart'); } } };
      const sn = d.querySelector('#hkKartSn'); if (sn) sn.onclick = kapat;
    }
    window.__hkKart = kart;
    setInterval(() => { try { const k = document.getElementById('hkKart'); const rk = document.getElementById('rkIc'); if (k && (document.getElementById('tlsEkran') || (rk && getComputedStyle(rk).display !== 'none'))) k.remove(); } catch (e) { } }, 400); // sohbet açılırsa kart kalkar
    const icerdeMi = () => ['evIc', 'seraIc', 'suEkran', 'rkIc', 'kolModal'].some(id => { const q = document.getElementById(id); return !!q && getComputedStyle(q).display !== 'none'; });
    const kolAcikMi = () => { const e = document.getElementById('kolEkran'); return !!e && e.style.display !== 'none' && !document.getElementById('avSec') && !icerdeMi(); };
    window.kolonAc = function () {
      const r = _ka.apply(this, arguments);
      try {
        const h = HK(), c = bek();
        setTimeout(() => { try {
          if (!kolAcikMi() || document.getElementById('hkKart') || document.getElementById('tlsEkran')) return;
          if (!h.giris && Z() < 5 && !c) { h.giris = 1; v3Yaz(); if (window.pinGiris && (!navigator.webdriver || window.__pinSinemaZorla)) { pinGiris(); return; } if (window.pinGiris) return; kart(t('Yalnız kaldık', 'Stranded alone'), t('Uzayda yalnızız. 5. bölümde İletişim Paneli’nden yardım çağır.', 'We are alone in space. At level 5, call for help on the Comms Panel.'), t('Tamam', 'OK')); return; }
          if (c && h.bild !== c.id) { h.bild = c.id; v3Yaz(); kart(c.cagri ? t('Çağrı vakti', 'Time to call') : t('Yeni mesaj var', 'New message'), c.cagri ? t('Öncü-1’e gir, İletişim Paneli’nden yardım çağır.', 'Board Pioneer-1 and call for help.') : t('Biri cevap verdi. Öncü-1’e gir, oku.', 'Someone replied. Board Pioneer-1 and read it.'), t('Öncü-1’e git', 'Go to Pioneer-1'), () => { if (window.rkGir) rkGir(); }); }
        } catch (e) { hataKaydi(e, 'hk-kart2'); } }, 1500);
      } catch (e) { hataKaydi(e, 'hk-bildir'); }
      return r;
    };
  })();
  /* 50–60. bölümler: hedef elementler yakıt elementleri (H, N, O); yeni sebze açılan bölüm (53, 57) hariç */
  const _bes = bolumElSec;
  bolumElSec = function (b) {
    const e = _bes(b); if (b < 50 || b > 60 || e._hk || e._yeni || e._yuk) return e; e._hk = 1;
    const P = [['H', 'N'], ['N', 'O'], ['H', 'O']], c = P[(b - 50) % 3], kalan = TUM_EL.filter(x => !c.includes(x)), n = e.havuz.length, yab = Math.min(5, Math.max(3, Math.round(n * .25)));
    e._tohum = 'yakit'; e.cift = c.slice(); const hv = []; for (let i = 0; i < n - yab; i++) hv.push(c[i % 2]); for (let i = 0; i < yab; i++) hv.push(kalan[(i * 7 + b) % kalan.length]); e.havuz = hv; return e;
  };
  window.__hkTest = { CH, HK, ilerle, bek };
})();
