/* ColoniX — 60 bölümlük hikâye: Öncü-1 İletişim Paneli.
   Akış: Bölüm 6'da oyuncu çağrı yapar → 8'de cevap gelir (Halo-7, Soluk Ay) → seçenekli sohbet sürer → 50–60 arası yakıt (H+N+O) → 60'ta kalkış.
   Durum: v3.hk = { log[], i (sıradaki bölüm), bek (cevap bekleyen id), cagri, yakit, bit, bild }. Panel: Öncü-1 kokpiti → İletişim Paneli. */
(function () {
  'use strict';
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (a, b) => EN() ? b : a;
  const HK = () => { const h = v3.hk = v3.hk || { log: [], i: 0, bek: null, cagri: 0, yakit: 0, bit: 0, bild: null, v: 3 }; h.log = h.log || []; if (!h.v) tasi(h); if (h.v === 2) { h.v = 3; const n = CH.findIndex(c => c.id === 'd1'); if (h.i > n || (h.i === n && Z() >= ZORLUK.olay.deprem.gel)) h.i++; } /* v3: listeye deprem haberi eklendi */ return h; }, Z = () => Math.max(v3.zirve || 0, zEk); let zEk = 0;
  /* Kod adları (takma ad): gerçek insan adı kullanılmaz. Anahtarlar kayıt uyumu için aynı kaldı. */
  const KIM = { ben: ['Sen', 'You', '#5eead4'], aren: ['Halo-7', 'Halo-7', '#f0abfc'], mira: ['Boreas-2', 'Boreas-2', '#8fd0ff'], tano: ['Rigel-9', 'Rigel-9', '#c4b5fd'], yuna: ['Flora-4', 'Flora-4', '#86efac'], sefa: ['Triton-5', 'Triton-5', '#fbbf24'], bora: ['Zephyr-1', 'Zephyr-1', '#fb923c'], leyla: ['Quasar-6', 'Quasar-6', '#67e8f9'] };
  /* b: bu bölüm bitince gelir. sart: ek koşul (fırtına yaşandı mı: js/37zy2-olay.js). sec: seçenekler {tr, en, yt: karşılık}; tr/en işlev de olabilir (sonuca göre değişen söz).
     Kullanıcı kararı: kimse panelden eşya YOLLAMAZ. Her konuşma üç işten birini yapar: hikâyeyi ilerletir, yaklaşanı haber verir ya da işe yarar bilgi verir. */
  const bitti = (id, z) => () => Z() > z || !window.olBitti || olBitti(id), iyi = (id, a, b) => () => window.olSon && olSon(id) === 'hasar' ? b : a;
  const CH = [
    { id: 'c0', b: 6, kim: 'ben', cagri: 1, tr: 'Öncü-1’den arıyorum. Kızıl Vadi’deyim, tek başımayım. Beni duyan var mı?', en: 'Calling from Pioneer-1. I am in Red Valley, alone. Can anyone hear me?' },
    { id: 'c1', b: 8, kim: 'aren', tr: 'Sinyalin ulaştı! Ben Halo-7. Kelen’e giderken düştüm.', en: 'Your signal reached me! I am Halo-7. I went down on the way to Kelen.',
      sec: [{ tr: 'Neredesin?', en: 'Where are you?', yt: { tr: 'Bir kraterdeyim, yerimi bilmiyorum. Sinyalini açık tut, birbirimizi bulalım.', en: 'In a crater, I do not know where. Keep your signal on and we will find each other.' } },
            { tr: 'İyi misin?', en: 'Are you all right?', yt: { tr: 'Havam yetiyor, gemim uçmuyor. Sinyalini açık tut, birbirimizi bulalım.', en: 'I have enough air, but my ship will not fly. Keep your signal on and we will find each other.' } }] },
    { id: 'c1b', b: 10, kim: 'aren', tr: 'Vericim zayıf. Sinyalini diğer kolonilere ilettim, seni arayacaklar.', en: 'My transmitter is weak. I relayed your signal to the other colonies; they will call you.' },
    { id: 'k1', b: 11, kim: 'sefa', tr: 'Ben Triton-5, gökyüzünü izlerim. Vadine kum fırtınası geliyor: 3 bölüm sonra orada.', en: 'I am Triton-5, I watch the skies. A sandstorm is heading for your valley: it arrives in 3 levels.',
      sec: [{ tr: 'Ne yapmalıyım?', en: 'What should I do?', yt: { tr: 'Türbinini kilitle, panelin varsa ört. Kum kanatları kırar.', en: 'Lock your turbine, and cover your panel if you have one. Sand breaks the blades.' } },
            { tr: 'Kolonim dayanır mı?', en: 'Will my colony hold?', yt: { tr: 'Böyle dayanmaz. Türbinini kilitle, panelin varsa ört.', en: 'Not like this. Lock your turbine, and cover your panel if you have one.' } }] },
    { id: 'k2', b: 14, kim: 'tano', sart: () => Z() > 14 || (bitti('kum', 14)() && !!(v3.olay || {}).kask), tr: iyi('kum', 'Ben Rigel-9, onarım robotu. Fırtınayı ölçtüm: tek çiziğin yok. Bip!', 'Ben Rigel-9, onarım robotu. Fırtınayı ölçtüm: hasarın var. Elementle onarılır. Bip!'), en: iyi('kum', 'I am Rigel-9, a repair robot. I measured the storm: not a scratch on you. Beep!', 'I am Rigel-9, a repair robot. I measured the storm: you have damage. Elements will fix it. Beep!'),
      sec: [{ tr: 'Kumdan bir kask çıktı.', en: 'The sand uncovered a helmet.', yt: { tr: 'Kask mı? O vadiye bir ekip gitmişti. Dönüşleri kayıtlı değil. Bip.', en: 'A helmet? A crew once went to that valley. Their return is not on record. Beep.' } },
            { tr: 'Benden önce burada kim vardı?', en: 'Who was here before me?', yt: { tr: 'Bir ekip gitmişti. Dönüşleri kayıtlı değil. Kaskı sakla. Bip.', en: 'A crew went there once. Their return is not on record. Keep the helmet. Beep.' } }] },
    { id: 'c3', b: 15, kim: 'yuna', tr: 'Ben Flora-4, Kök Şehir’denim. Aç kalma. Ne ekmek istersin?', en: 'I am Flora-4, from Root City. Do not go hungry. What would you like to plant?',
      sec: [{ tr: 'Çabuk büyüyen bir şey.', en: 'Something that grows fast.', yt: { tr: 'Havuç: Karbon + Oksijen. Çabuk büyür.', en: 'Carrot: Carbon + Oxygen. It grows fast.' } },
            { tr: 'Bol veren bir şey.', en: 'Something with a big harvest.', yt: { tr: 'Fasulye: Azot + Fosfor. Geç büyür, bol verir.', en: 'Beans: Nitrogen + Phosphorus. They grow slowly but yield a lot.' } }] },
    { id: 'g1', b: 17, kim: 'mira', tr: () => `Ben Boreas-2, Buz Havzası’ndanım. Buradaki soğuk sana geliyor: 3 bölüm sonra dondurucu gece.`, en: () => 'I am Boreas-2, from the Ice Basin. Our cold is moving toward you: a freezing night in 3 levels.',
      sec: [{ tr: 'Nasıl ısınırım?', en: 'How do I stay warm?', yt: { tr: () => `Türbinini kilitle, panelin varsa ört. Ev gazını en az %${ZORLUK.olay.gece.gaz} yap, en hızlısı metan dalışı.`, en: () => `Lock your turbine, and cover your panel if you have one. Bring house gas to at least ${ZORLUK.olay.gece.gaz}%. A methane dive is the fastest way.` } },
            { tr: 'Ne kadar soğuk?', en: 'How cold?', yt: { tr: () => `Eksi 180. Boruların çatlar. Türbinini kilitle, panelin varsa ört, ev gazını en az %${ZORLUK.olay.gece.gaz} yap.`, en: () => `Minus 180. Your pipes will crack. Lock your turbine, cover your panel if you have one, and bring house gas to at least ${ZORLUK.olay.gece.gaz}%.` } }] },
    { id: 'c4', b: 19, kim: 'sefa', tr: 'Triton-5. Gökten sana doğru taşlar geliyor, meteorlar sıklaşacak.', en: 'Triton-5. Rocks are falling your way; meteors will come more often.',
      sec: [{ tr: 'Neyle durdururum?', en: 'How do I stop them?', yt: { tr: 'Kalkanla. Madene inmeden element dolabında üret.', en: 'With a shield. Make it at the element locker before you go down the mine.' } },
            { tr: 'Ya tahtada taş kalırsa?', en: 'What if stones stay on the board?', yt: { tr: 'Taş eritici üret. Karbon + Klor, taşları temizler.', en: 'Make a stone melter. Carbon + Chlorine clears the stones.' } }] },
    { id: 'g2', b: 20, kim: 'mira', sart: bitti('gece', 20), tr: iyi('gece', 'Boreas-2. Gece geçti, ışıkların hâlâ yanıyor. İyi iş!', 'Boreas-2. Gece geçti ama soğuk bir yapını çatlatmış. Elementle onar.'), en: iyi('gece', 'Boreas-2. The night has passed and your lights are still on. Well done!', 'Boreas-2. The night has passed, but the cold cracked a structure. Repair it with elements.'),
      sec: [{ tr: 'Şafak-3’ü duydun mu?', en: 'Have you heard of Dawn-3?', yt: { tr: 'Duydum. 119 saniyelik bir sinyali arıyorlardı. Sonra sustular.', en: 'I have. They were looking for a 119-second signal. Then they went silent.' } },
            { tr: 'Pin’in ekibine ne oldu?', en: 'What happened to Pin’s crew?', yt: { tr: 'Şafak-3 mü? 119 saniyelik bir sinyalin peşindeydiler. Sonra sustular.', en: 'Dawn-3? They were chasing a 119-second signal. Then they went silent.' } }] },
    { id: 'a1', b: 23, kim: 'sefa', tr: 'Triton-5. Üstüne asit bulutu geliyor: 3 bölüm sonra orada.', en: 'Triton-5. An acid cloud is coming over you: it arrives in 3 levels.',
      sec: [{ tr: 'Ne yapmalıyım?', en: 'What should I do?', yt: { tr: 'Asit önleyici üret: Sodyum + Hidrojen + Oksijen. Sonra yapılarına sür.', en: 'Make acid guard: Sodium + Hydrogen + Oxygen. Then coat your structures.' } },
            { tr: 'Yapılarım dayanır mı?', en: 'Will my structures hold?', yt: { tr: 'Dayanmaz. Sodyum, Hidrojen, Oksijen: asit önleyici üret, yapılarına sür.', en: 'They will not. Sodium, Hydrogen, Oxygen: make acid guard and coat your structures.' } }] },
    { id: 'c5', b: 26, kim: 'bora', sart: () => Z() > 26 || (bitti('asit', 26)() && !!(v3.olay || {}).kaya), tr: iyi('asit', 'Zephyr-1, gezgin tüccar. Asit üstünden geçti, kolonin parlıyor! Bir şey buldun mu?', 'Zephyr-1, gezgin tüccar. Asit bir yapını yemiş. Elementle onarırsın. Bir şey buldun mu?'), en: iyi('asit', 'Zephyr-1, wandering trader. The acid passed and your colony shines! Did you find anything?', 'Zephyr-1, wandering trader. The acid ate into a structure. Elements will fix it. Did you find anything?'),
      sec: [{ tr: 'Kayada 119 yazıyor.', en: 'A rock says 119.', yt: { tr: '119. Kapı! Gökte bir geçit. Bunu oraya yazan, Kapı’yı görmüş demektir.', en: 'The 119th Gate! A passage in the sky. Whoever wrote that has seen the Gate.' } },
            { tr: '119 ne demek?', en: 'What does 119 mean?', yt: { tr: 'Gökte bir geçit: 119. Kapı. Yolun oraya çıkacak.', en: 'A passage in the sky: the 119th Gate. Your road leads there.' } }] },
    { id: 'c6', b: 28, kim: 'leyla', tr: 'Quasar-6. 119. Kapı senin çağrına cevap veriyor!', en: 'Quasar-6. The 119th Gate is answering your call!',
      sec: [{ tr: 'Ne diyor?', en: 'What does it say?', yt: { tr: 'Söz değil, bir nabız: 119 saniyede bir. Sen çağırdığından beri hızlandı.', en: 'Not words, a pulse: once every 119 seconds. It has grown faster since you called.' } },
            { tr: 'Oraya nasıl giderim?', en: 'How do I get there?', yt: { tr: 'Öncü-1 ile. Önce kolonini büyüt, yakıtı sonra düşünürüz.', en: 'With Pioneer-1. Grow your colony first; we will think about fuel later.' } }] },
    { id: 'd1', b: 30, kim: 'tano', tr: 'Rigel-9. Yerin altında titreşim ölçtüm. 3 bölüm sonra deprem var. Bip!', en: 'Rigel-9. I measured tremors deep below you. An earthquake comes in 3 levels. Beep!',
      sec: [{ tr: 'Nasıl korunurum?', en: 'How do I stay safe?', yt: { tr: 'Açığa koş, yapılardan uzak dur. Evin çatlar: Karbon ve Hidrojen biriktir. Bip.', en: 'Run to the open, away from structures. Your house will crack: save Carbon and Hydrogen. Beep.' } },
            { tr: 'Kolonim yıkılır mı?', en: 'Will my colony fall?', yt: { tr: 'Yıkılmaz, çatlar. Onarım için Karbon ve Hidrojen biriktir. Bip.', en: 'It will crack, not fall. Save Carbon and Hydrogen for repairs. Beep.' } }] },
    { id: 'c7', b: 34, kim: 'mira', tr: 'Boreas-2. Kapı’ya yalnız Öncü-1 gidebilir ama yakıtı yok. Formülü Rigel-9 arıyor.', en: 'Boreas-2. Only Pioneer-1 can reach the Gate, but it has no fuel. Rigel-9 is looking for the formula.',
      sec: [{ tr: 'Ne zaman bulur?', en: 'When will it find it?', yt: { tr: 'Yakında. Sen o zamana kadar yapılarını yükselt.', en: 'Soon. Until then, upgrade your structures.' } },
            { tr: 'Başka yol yok mu?', en: 'Is there no other way?', yt: { tr: 'Yok. Kapı o kadar yüksekte ki yalnız Öncü-1 çıkabilir.', en: 'No. The Gate is so high that only Pioneer-1 can climb to it.' } }] },
    { id: 'c7b', b: 37, kim: 'aren', tr: 'Halo-7. Yerim netleşti: Kelen’in ikinci uydusu, kuzey krateri. Kapı’ya giderken beni de al.', en: 'Halo-7 here. My position is clear: Kelen’s second moon, north crater. Pick me up on your way to the Gate.' },
    { id: 'c8', b: 40, kim: 'tano', tr: 'Rigel-9. Formülü buldum: Hidrojen + Azot + Oksijen. Element dolabında birleşir, her biri %10 yakıt. Bip!', en: 'Rigel-9. I found the formula: Hydrogen + Nitrogen + Oxygen. Combine them at the element locker, 10% fuel each. Beep!',
      sec: [{ tr: 'Hemen üreteyim mi?', en: 'Should I make it now?', yt: { tr: 'Daha değil. 50. bölümden sonra bu elementler bollaşır. Bip.', en: 'Not yet. After level 50 these elements become plentiful. Beep.' } },
            { tr: 'Kaç tane gerek?', en: 'How many do I need?', yt: { tr: 'On tane. 50. bölümden sonra üretirsin. Bip.', en: 'Ten. You can make them after level 50. Beep.' } }] },
    { id: 'c9', b: 46, kim: 'sefa', tr: 'Triton-5. Kalkışına az kaldı. Kapı’nın ardında ne varsa bize bildir.', en: 'Triton-5. Your launch is near. Whatever is beyond the Gate, report it to us.',
      sec: [{ tr: 'Bildireceğim.', en: 'I will report.', yt: { tr: 'Gözüm gökte, seni izliyor olacağım.', en: 'My eyes will be on the sky, watching you.' } },
            { tr: 'Sen ne görüyorsun?', en: 'What do you see?', yt: { tr: 'Bir ışık. Ve bol meteor: madene kalkansız inme.', en: 'A light. And many meteors: do not enter the mine without a shield.' } }] },
    { id: 'c10', b: 50, kim: 'leyla', tr: 'Quasar-6. Yakıt zamanı! Element dolabında H + N + O birleştir. On tanesi Öncü-1’i kaldırır.', en: 'Quasar-6. Fuel time! Combine H + N + O at the element locker. Ten of them will lift Pioneer-1.' },
    { id: 'c11', b: 55, kim: 'yuna', tr: 'Flora-4. Kalkışa beş bölüm kaldı. Yola aç çıkma. Ne ekersin?', en: 'Flora-4. Five levels to launch. Do not leave hungry. What will you plant?',
      sec: [{ tr: 'Pancar.', en: 'Beet.', yt: { tr: 'Potasyum + Oksijen. Yola yeter.', en: 'Potassium + Oxygen. Enough for the trip.' } },
            { tr: 'Brokoli.', en: 'Broccoli.', yt: { tr: 'Hidrojen + Klor. Yola yeter.', en: 'Hydrogen + Chlorine. Enough for the trip.' } }] },
    { id: 'c12', b: 60, kim: 'mira', tr: 'Yakıtın tamamsa Öncü-1’i kaldır ve 119. Kapı’ya git. Bütün koloniler seni izliyor.', en: 'If your fuel is ready, launch Pioneer-1 and go to the 119th Gate. All the colonies are watching.',
      sec: [{ tr: 'Kalkışa hazırım.', en: 'Ready for launch.', yt: { tr: 'Yolun açık olsun, komutan.', en: 'Safe travels, commander.' } }] }
  ];
  /* Eski kayıt (paketli sürüm, h.v yok): sıra numarası yeni listeye çevrilir. Açılmamış paketin içi sessizce oyuncuya verilir, paketli mesajlar geçmişten silinir. */
  const ESKI_B = [5, 8, 10, 11, 15, 17, 19, 23, 28, 34, 37, 40, 46, 50, 55, 60];
  function tasi(h) {
    h.v = 3; if (!h.log.length && !h.i) return;
    h.log.forEach(m => { const q = m.pk; if (q && !q.al) { oyunDurumu.altin += q.altin || 0; try { const d = window.__evIc.E().dolap; Object.keys(q.el || {}).forEach(k => { d[k] = (d[k] || 0) + q.el[k]; }); } catch (e) { hataKaydi(e, 'hk-tasi'); } } });
    if (h.bek && h.bek !== 'c0') { for (let i = h.log.length - 1; i >= 0; i--) if (h.log[i].kim !== 'ben' && h.log[i].kim !== 'sis') { h.log.splice(i, 1); break; } h.bek = null; } // cevap bekleyen eski soru yeni hâliyle yeniden gelir
    h.log = h.log.filter(m => !m.pk && !/paket|kesen hazır/i.test(m.tr || '')); const b = ESKI_B[h.i]; h.i = b == null ? CH.length : CH.findIndex(c => c.b >= b); v3Yaz();
  }
  const ESKI = [['Dr. Leyla', 'Quasar-6'], ['Bora Tek', 'Zephyr-1'], ['Tano-9', 'Rigel-9'], ['Tano', 'Rigel-9'], ['Mira', 'Boreas-2'], ['Yuna', 'Flora-4'], ['Sefa', 'Triton-5'], ['Aren', 'Halo-7']]; // eski kayıtlardaki adlar
  const yeniAd = m => ESKI.reduce((a, [x, y]) => a.split(x).join(y), String(m || ''));
  const kimAd = k => t(KIM[k][0], KIM[k][1]);
  /* Karşılık hemen çıkmaz: oyuncu yazdıktan sonra gelen mesaj 'g' (gizli) işaretiyle kaydedilir, panelde önce üç nokta görünür, 10–15 sn sonra açılır.
     Ödül ve ilerleme beklemeden kaydedilir; panel kapanırsa süre işlemeye devam eder. */
  let canli = false; const BEKLE = () => 10000 + Math.random() * 5000;
  const gizli = () => { const h = HK(), m = h.log.find(x => x.g); if (!m) return null; const n = Date.now(); if (!m.ac || m.ac - n > 15000) { m.ac = n + BEKLE(); v3Yaz(); } if (n < m.ac) return m; delete m.g; delete m.ac; v3Yaz(); const s = gizli(); return s; };
  const met = q => typeof q === 'function' ? q() : q;
  const push = (kim, tr, en) => { const h = HK(), m = { kim, tr: met(tr), en: met(en) }; if (canli && kim !== 'ben' && kim !== 'sis') m.g = 1; h.log.push(m); if (h.log.length > 60) h.log.shift(); };
  function ilerle() {
    const h = HK(); if (h.bek) return;
    while (CH[h.i] && Z() >= CH[h.i].b) {
      const c = CH[h.i]; if (c.cagri) { h.bek = c.id; return; }
      if (c.sart && !c.sart()) return;
      push(c.kim, c.tr, c.en);
      if (c.sec) { h.bek = c.id; return; }
      h.i++;
    }
  }
  const bek = () => { ilerle(); const h = HK(); return h.bek ? CH.find(c => c.id === h.bek) : null; };
  window.hkGorev = () => { try { return !!bek(); } catch (e) { return false; } }; // panelde yapılacak iş (çağrı/cevap) bitene kadar doğru
  window.hkBekle = () => { try { const c = bek(); return !!c && HK().oku !== c.id; } catch (e) { return false; } }; // uyarı: mesaj var ve henüz okunmadı (panel açılınca okundu sayılır)
  /* Bölüm sonu kartı (js/25 sonucKarti): bu bölümle gelen, henüz okunmamış mesaj. v3.zirve karttan sonra yazıldığı için bölüm dışarıdan verilir. */
  window.hkGelen = zr => { zEk = zr; try { const c = bek(); return c && HK().oku !== c.id ? { id: c.id, cagri: !!c.cagri } : null; } catch (e) { hataKaydi(e, 'hk-gelen'); return null; } finally { zEk = 0; } };
  window.hkGit = () => { const c = bek(); if (c) { HK().bild = c.id; v3Yaz(); } /* kolonideki "Yeni mesaj var" kartı ikinci kez çıkmasın */ kolonAc(); let n = 0; const z = setInterval(() => { const k = document.getElementById('kolEkran'); if (++n > 25) return clearInterval(z); if (k && getComputedStyle(k).display !== 'none' && n > 3) { clearInterval(z); if (window.rkGir) rkGir(); } }, 200); };
  window.hkSec = k => {
    const h = HK(), c = bek(); if (!c) return; h.log.forEach(m => { delete m.g; delete m.ac; }); canli = true;
    if (c.cagri) { push('ben', c.tr, c.en); h.cagri = 1; push('sis', 'Sinyal gönderildi. Cevap bekleniyor…', 'Signal sent. Waiting for a reply…'); h.bek = null; h.i++; }
    else { const s = c.sec[k]; if (!s) return; push('ben', s.tr, s.en); if (s.yt) push(c.kim, s.yt.tr, s.yt.en); (h.sec = h.sec || {})[c.id] = k; /* verilen cevap saklanır: finaldeki konuşma için */ h.bek = null; h.i++; }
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
  window.hkKalkis = () => { const h = HK(); if (h.bit || h.yakit < 100 || Z() < 60 || !cxVar()) return; h.bit = 1; { const q = vaelDurum(); q.cx = q.tak = 1; } cxOdulVer(); push('sis', '119. Kapı CX ile açıldı. Ardında yeni bir dünya var.', 'CX opened the 119th Gate. A new world lies beyond.'); push('sis', 'Öncü-1 haberi getirdi, koloniye döndü.', 'Pioneer-1 brought the news back to the colony.'); v3Yaz(); try { rkModalKapat(); } catch (e) { } kalkisAnim(() => cxOdulGoster(() => { if (window.rkTelsiz) rkTelsiz(); })); };

  /* ---- Kalkış animasyonu (~18 sn): geri sayım → ateşleme → yükseliş → CX Kapı'nın yuvasına oturur, on parça yanar, Kapı açılır → içinden geçiş → yeni dünya.
     Dokununca (2 sn sonra) önce yeni dünyaya atlar, orada dokununca biter. ---- */
  function kalkisAnim(bitti) {
    const W = Math.min(innerWidth, 520), H = innerHeight, d = document.createElement('div');
    d.id = 'hkKalkis'; d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#05060f;display:flex;align-items:center;justify-content:center';
    const cv = document.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; cv.style.cssText = `width:${W}px;height:${H}px`; d.appendChild(cv); document.body.appendChild(d);
    const x = cv.getContext('2d'); x.scale(dpr, dpr);
    const DUNYA = 12000, dn = cxDunya(), KR = Math.min(W * .25, H * .13), KY = H * .23, dur = KY + KR + 172; /* roketin Kapı önünde beklediği yer */ let T0 = performance.now(); const DUR = 18500, yer = H * .78, st = Array.from({ length: 90 }, (_, i) => ({ x: Math.abs(Math.sin(i * 127.1 + 3.7) * 43758.5) % 1 * W, y: Math.abs(Math.sin(i * 311.7 + 1.3) * 24634.6) % 1 * H, r: .4 + (i % 4) * .35 })), duman = [];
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
    const alti = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i; x[i ? 'lineTo' : 'moveTo'](cx + r * Math.cos(a), cy + r * Math.sin(a)); } x.closePath(); };
    function kare(now) {
      if (bit) return; const t = now - T0, u = cl(t / DUR, 0, 1), dt = Math.min(50, now - (son || now)); son = now;
      const yuks = ease(cl((t - 3400) / 4600, 0, 1)), uzay = ease(cl((t - 4200) / 3000, 0, 1)), sar = t > 3000 && t < 7200 ? (1 - cl((t - 6000) / 1200, 0, 1)) * Math.min(1, (t - 3000) / 400) * 5 : 0;
      x.save(); if (sar > 0) x.translate((Math.random() - .5) * sar, (Math.random() - .5) * sar);
      const gok = mix(mix([120, 60, 80], [250, 170, 130], .5), [4, 6, 20], uzay); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, rgb(mix([20, 14, 50], [2, 3, 12], uzay))); g.addColorStop(1, rgb(gok)); x.fillStyle = g; x.fillRect(-10, -10, W + 20, H + 20);
      st.forEach(s => { x.globalAlpha = (.15 + .85 * uzay) * (.6 + .4 * Math.sin(now / 400 + s.x)); x.fillStyle = '#fff'; const hiz = uzay * yuks * 26 * s.r * (1 - cl((t - 6200) / 900, 0, 1)); /* Kapı önünde durunca çizgiler noktaya döner */ x.fillRect(s.x, (s.y + (yuks > 0 ? Math.min(t, 7000) * .12 * s.r : 0)) % H, s.r, s.r + hiz); }); x.globalAlpha = 1;
      const kayma = yuks * H * 1.3;
      if (yuks < 1) { // dağlar + zemin + rampa
        x.fillStyle = rgb(mix([70, 36, 60], [4, 6, 20], uzay)); x.beginPath(); x.moveTo(0, yer + kayma * .5); for (let i = 0; i <= 8; i++) x.lineTo(i * W / 8, yer - 50 - (i % 2) * 40 - ((i * 37) % 30) + kayma * .5); x.lineTo(W, yer + kayma * .5); x.fill();
        x.fillStyle = rgb(mix([150, 70, 50], [8, 8, 20], uzay)); x.fillRect(0, yer + kayma, W, H - yer);
        x.fillStyle = '#2a2e3a'; x.fillRect(W / 2 - 46, yer - 4 + kayma, 92, 10); x.fillRect(W / 2 - 60, yer - 70 + kayma, 6, 70); x.fillRect(W / 2 + 54, yer - 70 + kayma, 6, 70);
      }
      let rx = W / 2, ry = yer - 6, sc = 1.25, alev = 0;
      if (t > 2600) alev = cl((t - 2600) / 800, 0, 1) * (1 + .3 * yuks);
      ry = yer - 6 - ease(cl((t - 3000) / 3800, 0, 1)) * (yer - 6 - dur); if (t > 9600) { const k = ease(cl((t - 9600) / 1700, 0, 1)); sc = 1.25 - k * 1.17; ry += (KY - ry) * k; alev *= 1 - k * .7; }
      // Kapı: on parçalı halka; ortası boş. CX roketten çıkar, yuvaya oturur, parçalar sırayla yanar, geçit açılır
      const kapi = ease(cl((t - 5000) / 1200, 0, 1)), cxu = ease(cl((t - 6900) / 1300, 0, 1)), ac = ease(cl((t - 8900) / 900, 0, 1)), kx = W / 2;
      if (kapi > 0) {
        x.save(); x.globalAlpha = kapi; if (ac > 0) { const q = x.createRadialGradient(kx, KY, 0, kx, KY, KR * 2.4 * ac + 1); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(.38, 'rgba(150,245,235,.75)'); q.addColorStop(1, 'rgba(45,212,191,0)'); x.fillStyle = q; x.beginPath(); x.arc(kx, KY, KR * 2.4 * ac + 1, 0, 7); x.fill(); }
        for (let i = 0; i < 10; i++) { const y = cl((t - 8200 - i * 65) / 220, 0, 1), a = i * Math.PI / 5 - Math.PI / 2 + .05 + ac * t / 2600, b = a + Math.PI / 5 - .1; x.strokeStyle = '#1a2233'; x.lineWidth = KR * .34; x.beginPath(); x.arc(kx, KY, KR, a, b); x.stroke(); x.strokeStyle = '#56617c'; x.lineWidth = KR * .27; x.beginPath(); x.arc(kx, KY, KR, a + .02, b - .02); x.stroke(); x.strokeStyle = y ? `rgba(255,${Math.round(196 + 40 * y)},120,${.35 + .65 * y})` : 'rgba(148,163,184,.4)'; x.lineWidth = KR * .05; x.beginPath(); x.arc(kx, KY, KR * 1.1, a + .05, b - .05); x.stroke(); if (y) { x.strokeStyle = `rgba(127,245,223,${y})`; x.lineWidth = KR * .09; x.beginPath(); x.arc(kx, KY, KR * .95, a + .1, b - .1); x.stroke(); } }
        if (ac < 1) { x.globalAlpha = kapi * (1 - ac); x.strokeStyle = '#6b7690'; x.lineWidth = 2; alti(kx, KY, KR * .36); x.stroke(); }
        if (cxu > 0 && ac < 1) { const cy = dur - 66 + (KY - dur + 66) * cxu, r = KR * .34 * (.55 + .45 * cxu); x.globalAlpha = 1 - ac; const q = x.createRadialGradient(kx, cy, 0, kx, cy, r * 2.6); q.addColorStop(0, 'rgba(94,234,212,.8)'); q.addColorStop(1, 'rgba(94,234,212,0)'); x.fillStyle = q; x.beginPath(); x.arc(kx, cy, r * 2.6, 0, 7); x.fill(); alti(kx, cy, r); x.fillStyle = '#e0a93f'; x.fill(); alti(kx, cy, r * .76); x.fillStyle = '#17807a'; x.fill(); x.fillStyle = '#fff'; x.font = `800 ${r * .62}px Unbounded,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CX', kx, cy + 1); x.textBaseline = 'alphabetic'; }
        x.restore();
      }
      // duman
      if (alev > 0 && yuks < .9) for (let i = 0; i < 3; i++) duman.push({ x: rx + (Math.random() - .5) * 26, y: ry + 8, vx: (Math.random() - .5) * 90, vy: 20 + Math.random() * 40, r: 6, a: .7 });
      for (let i = duman.length - 1; i >= 0; i--) { const q = duman[i]; q.x += q.vx * dt / 1000; q.y += (q.vy + yuks * 220) * dt / 1000; q.r += dt * .03; q.a -= dt * .0005; if (q.a <= 0) { duman.splice(i, 1); continue; } x.fillStyle = `rgba(230,225,235,${q.a})`; x.beginPath(); x.arc(q.x, q.y, q.r, 0, 7); x.fill(); }
      roket(rx, ry, sc, alev);
      x.restore();
      // geri sayım
      if (t < 3000) { const n = 3 - Math.floor(t / 1000), f = (t % 1000) / 1000; x.fillStyle = `rgba(255,255,255,${1 - f * .7})`; x.font = '900 84px Figtree,system-ui'; x.textAlign = 'center'; x.fillText(String(n), W / 2, H * .3 + f * 10); if (f < .05) try { muzikMotoru.titret(30); } catch (e) { } bip('c' + n); }
      if (t > 2600) { bip('ates'); try { if (t < 8000 && Math.floor(t / 300) !== ses.tit) { ses.tit = Math.floor(t / 300); muzikMotoru.titret(25); } } catch (e) { } }
      if (t > 8200) bip('cx'); if (t > 8900) { if (!ses.kapi) try { muzikMotoru.titret([60, 40, 120]); } catch (e) { } bip('kapi'); }
      const fl = ease(cl((t - 10700) / 1000, 0, 1)); if (fl > 0) { x.fillStyle = `rgba(240,255,252,${fl})`; x.fillRect(0, 0, W, H); }
      // Kapı'nın ardı: yeni dünya
      if (t > DUNYA - 300) {
        const k = ease(cl((t - DUNYA + 300) / 1600, 0, 1)), yk = ease(cl((t - DUNYA) / 6500, 0, 1)), R = Math.min(W * .46, H * .27) * (.72 + .28 * yk), dy = H * .56;
        x.save(); x.globalAlpha = k; const f = x.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#040714'); f.addColorStop(.6, '#0a1c30'); f.addColorStop(1, '#050915'); x.fillStyle = f; x.fillRect(0, 0, W, H);
        st.forEach((s, i) => { x.globalAlpha = k * (.35 + .5 * Math.abs(Math.sin(now / 900 + i))); x.fillStyle = i % 6 ? '#e6f4ff' : '#ffe0a0'; x.fillRect(s.x, s.y, s.r * 1.3, s.r * 1.3); }); x.globalAlpha = k;
        const gs = x.createRadialGradient(W * .1, H * .24, 0, W * .1, H * .24, W * .62); gs.addColorStop(0, 'rgba(255,240,205,.95)'); gs.addColorStop(.07, 'rgba(255,225,160,.55)'); gs.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = gs; x.fillRect(0, 0, W, H * .7);
        const hv = x.createRadialGradient(W / 2, dy, R * .9, W / 2, dy, R * 1.28); hv.addColorStop(0, 'rgba(110,225,245,.34)'); hv.addColorStop(1, 'rgba(110,225,245,0)'); x.fillStyle = hv; x.beginPath(); x.arc(W / 2, dy, R * 1.28, 0, 7); x.fill(); x.drawImage(dn, W / 2 - R, dy - R, R * 2, R * 2);
        const ay = x.createRadialGradient(W * .83, dy - R * 1.13, 1, W * .85, dy - R * 1.1, R * .13); ay.addColorStop(0, '#d9dde6'); ay.addColorStop(1, '#4b5468'); x.fillStyle = ay; x.beginPath(); x.arc(W * .85, dy - R * 1.1, R * .12, 0, 7); x.fill(); x.fillStyle = '#c98a6a'; x.beginPath(); x.arc(W * .7, dy - R * 1.24, R * .045, 0, 7); x.fill();
        roket(W * (.16 + .1 * yk), H * (.93 - .06 * yk), .42 - .12 * yk, .5);
        const a = cl((t - DUNYA - 1300) / 700, 0, 1); x.globalAlpha = k * a; x.fillStyle = '#fff'; x.textAlign = 'center'; x.shadowColor = '#02040c'; x.shadowBlur = 10; x.font = '800 26px Unbounded,Figtree,system-ui'; x.fillText(t_('Yeni bir dünya', 'A new world'), W / 2, H * .13); x.font = '700 16px Figtree,system-ui'; x.fillStyle = '#9ff5e3'; x.fillText(t_('Yolculuk burada sürecek.', 'The journey goes on here.'), W / 2, H * .13 + 30); x.fillStyle = '#dbeafe'; x.fillText(t_('Yeni bölümler yakında.', 'New levels coming soon.'), W / 2, H * .13 + 54);
        x.restore();
      }
      if (t >= DUR) return son_();
      requestAnimationFrame(kare);
    }
    const t_ = t;
    function son_() { if (bit) return; bit = true; d.remove(); try { bitti && bitti(); } catch (e) { hataKaydi(e, 'hk-anim'); } }
    d.addEventListener('click', () => { const t = performance.now() - T0; if (t > DUNYA + 1500) son_(); else if (t > 2000 && t < DUNYA) T0 -= DUNYA - t; });
    requestAnimationFrame(kare);
  }
  window.hkKalkisAnim = kalkisAnim;
  window.hkHtml = function () {
    const h = HK(), c = bek(), gz = gizli(), tum = gz ? h.log.slice(0, h.log.indexOf(gz)) : h.log, log = tum.slice(-6); onceGizli = gz; if (c && !gz && h.oku !== c.id) { h.oku = c.id; v3Yaz(); }
    const bub = log.map(m => m.kim === 'sis' ? `<div style="text-align:center;color:#94a3b8;font-size:12px;margin:6px 0">${t(m.tr, m.en)}</div>` : `<div style="margin:6px 0;text-align:${m.kim === 'ben' ? 'right' : 'left'}"><div style="font-size:11px;color:${KIM[m.kim][2]};font-weight:800">${kimAd(m.kim)}</div><div style="display:inline-block;max-width:88%;padding:7px 10px;border-radius:12px;background:${m.kim === 'ben' ? 'rgba(45,212,191,.2)' : 'rgba(255,255,255,.1)'};font-size:14px;line-height:1.35;text-align:left">${yeniAd(t(m.tr, m.en))}</div></div>`).join('') + (gz ? `<div id="hkNokta" style="margin:6px 0"><div style="font-size:11px;color:${KIM[gz.kim][2]};font-weight:800">${kimAd(gz.kim)}</div><div style="display:inline-flex;gap:5px;padding:12px 14px;border-radius:12px;background:rgba(255,255,255,.1)">${[0, 1, 2].map(i => `<i style="width:7px;height:7px;border-radius:50%;background:#e2fff9;animation:hkNk 1.2s ${i * .2}s infinite both"></i>`).join('')}</div></div><style>@keyframes hkNk{0%,70%,100%{opacity:.25}35%{opacity:1}}</style>` : '');
    let alt = '';
    if (gz) alt = `<div role="status" style="color:#94a3b8;font-size:13px">${kimAd(gz.kim)} ${t('yazıyor…', 'is typing…')}</div>`;
    else if (c && c.cagri) alt = `<button class="rkB" style="width:100%" onclick="hkYaz(0)">${t('Çağrıyı yaz', 'Write the call')}</button>`;
    else if (c) alt = c.sec.map((s, i) => `<button class="rkB" style="width:100%;margin-top:6px" onclick="hkYaz(${i})">${t(s.tr, s.en)}</button>`).join('');
    else if (Z() >= 50 && !h.bit) alt = `<div style="color:#fbbf24;font-size:13px">${t('Yakıt', 'Fuel')} %${h.yakit}${h.yakit >= 100 ? '' : t(' • Tezgâhta H+N+O birleştir', ' • Combine H+N+O at the lab')}</div>` + `<div style="color:#7ff5df;font-size:13px;margin-top:4px">${cxVar() ? t('Anahtar: CX hazır', 'Key: CX is ready') : Z() >= 60 ? t('Vael seni bekliyor. Son izleri getirdi.', 'Vael is waiting with the last traces.') : t(`Anahtar: ${vaelDurum().iz || 0}/10 iz`, `Key: ${vaelDurum().iz || 0}/10 traces`)}</div>` + (cxDurum() === 'hazir' ? `<button class="rkB" style="width:100%;margin-top:8px" onclick="hkKalkis()">🚀 ${t('Kalkış', 'Launch')}</button>` : '');
    else if (!log.length) alt = `<div style="color:#94a3b8;font-size:13px">${t('Bölüm 6’dan sonra çağrı yapabilirsin.', 'After level 6 you can make a call.')}</div>`;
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
          if (!h.giris && Z() < 6 && !c) { h.giris = 1; v3Yaz(); if (window.pinGiris && (!navigator.webdriver || window.__pinSinemaZorla)) { pinGiris(); return; } if (window.pinGiris) return; kart(t('Yalnız kaldık', 'Stranded alone'), t('Uzayda yalnızız. 6. bölümde İletişim Paneli’nden yardım çağır.', 'We are alone in space. At level 6, call for help on the Comms Panel.'), t('Tamam', 'OK')); return; }
          if (!c && window.cxDurum && cxDurum() === 'hazir' && h.bild !== 'kapi' && !odulAcik()) { h.bild = 'kapi'; v3Yaz(); kart(t('Kapı seni bekliyor', 'The Gate is waiting'), t('Öncü-1 kalkışa hazır.', 'Pioneer-1 is ready to launch.'), t('Öncü-1’e git', 'Go to Pioneer-1'), () => { if (window.rkGir) rkGir(); }); return; }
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
