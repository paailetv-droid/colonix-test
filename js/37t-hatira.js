/* ColoniX — Hatıralar: her uzaylı ziyaretçi ayrılırken MUTLAKA bir hatıra bırakır; hatıralar "Hatıralar" arşivinde saklanır.
   Durum: v3.hat = [{ k, i, ad, not, bolum, gun }]. Giriş: hatiraVer(k) (js/37zz3 hediyeVer çağırır), hatiraAc() (koloni kısayolu), hatiraYeni(). */
(function () {
  'use strict';
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (tr, en) => EN() ? en : tr;
  const H = {
    mira: [['Hava günlüğü sayfası', 'Weather log page', 'Babamın günlüğünden bir sayfa. "Bugün hava sakin."', 'A page from my father\'s log: "Calm weather today."'], ['Buz kristali', 'Ice crystal', 'Erimiyor. Sanırım seni sevdi.', 'It never melts. I think it likes you.'], ['Yıldız haritası', 'Star chart', 'Buz Havzası\'nın gökyüzü. Bir köşesine seni de işaretledim.', 'The Ice Basin sky. I marked you in one corner.']],
    sefa: [['Tuzlu halat', 'Salted rope', 'Fırtınada beni tutan halat. Seni de tutar.', 'The rope that held me in the storm. It will hold you too.'], ['Deniz feneri', 'Tiny lighthouse', 'Yolunu kaybedersen yakarsın. Kaybetmezsin.', 'Light it if you lose your way. You won\'t.'], ['Kaptan şapkası', 'Captain\'s cap', 'Bana büyük geliyor. Sana tam olur.', 'Too big for me. Perfect for you.']],
    yuna: [['Tohum kesesi', 'Seed pouch', 'Bir gün bir ağaç olur. Sabret.', 'One day it becomes a tree. Be patient.'], ['Kuru yaprak', 'Dried leaf', 'Kök Şehir\'in ilk sonbaharından.', 'From Root City\'s first autumn.'], ['Küçük fide', 'Little sprout', 'Su ver, gerisini bırak.', 'Give it water, leave the rest.']],
    leyla: [['Parlak taş', 'Bright stone', 'Kristal Kıyı\'ndan. Işığı içinde saklıyor.', 'From Crystal Shore. It keeps light inside.'], ['Not defteri', 'Field notebook', 'İlk gözlemlerim. Sonuncusu sende başlasın.', 'My first observations. Let the last begin with you.'], ['Mercek', 'Lens', 'Küçük şeylere dikkatle bak.', 'Look closely at small things.']],
    bora: [['Pazar madalyonu', 'Market token', 'Her pazarda geçer. Pazarlık payı yok.', 'Good in every market. No haggling.'], ['Baharat kutusu', 'Spice tin', 'Mor Çöl\'ün tadı. Az kullan!', 'The taste of the Purple Desert. Use sparingly!'], ['Eski harita', 'Old map', 'Üç yolu işaretli. İkisi yanlış.', 'Three routes marked. Two are wrong.']],
    zil: [['Çan parçası', 'Bell shard', 'Dokununca bir nota söyler.', 'It sings a note when touched.'], ['Şarkı tozu', 'Song dust', 'Üfle: kısa bir melodi çıkar.', 'Blow on it: a short melody.'], ['Kristal tüy', 'Crystal feather', 'Hafif. Hatıra gibi.', 'Light. Like a memory.']],
    orru: [['Bulut balonu', 'Cloud balloon', 'İçinde Bulut Havuzu\'ndan hava var.', 'Holds air from the Cloud Pool.'], ['Tatlı yumak', 'Sweet puff', 'Yenmez! Ama güzel kokar.', 'Not edible! But smells lovely.'], ['Zıplayan boncuk', 'Bouncy bead', 'Üzgünken sek. Geçer.', 'Bounce it when sad. It passes.']]
  };
  Object.assign(H, { // uzaylı ziyaretçiler (js/37zz3-uzayli.js)
    pumbu: [['Titreyen kulak tüyü', 'Trembling ear tuft', 'Ses gelince titrer. Beni hatırla.', 'It trembles at sound. Remember me.']],
    zirik: [['Sayan küre', 'Counting orb', 'Üçe kadar sayar, sonra susar.', 'It counts to three, then falls silent.']],
    mograt: [['Pırıltılı cep taşı', 'Sparkling pocket stone', 'Cebimdeki en güzel şeydi.', 'It was the finest thing in my pocket.']],
    selu: [['Şarkı söyleyen damla', 'Singing drop', 'Kulağına tut: deniz oradadır.', 'Hold it to your ear: the sea is there.']],
    brogo: [['Işıyan taş', 'Glowing stone', 'Soğumaz. Ben de unutmam.', 'It never cools. Nor do I forget.']],
    ahsa: [['Işık tozu', 'Light dust', 'Kapının öbür yanından.', 'From the other side of the gate.']]
  });
  const UZ_AD = { pumbu: 'Pümbü', zirik: 'Zırık', mograt: 'Mograt', selu: 'Selü', brogo: 'Brogo', ahsa: 'Ahşa' };
  const L = () => (v3.hat = v3.hat || []);
  const bugun = () => new Date().toISOString().slice(0, 10);
  window.hatiraYeni = () => L().some(h => !h.gor);
  window.hatiraVer = function (k) {
    const liste = H[k] || H.mira, kimden = L().filter(h => h.k === k).length, i = kimden % liste.length, h = liste[i];
    const kayit = { k, i, ad: [h[0], h[1]], not: [h[2], h[3]], bolum: oyunDurumu.bolumNo || 1, gun: bugun(), gor: 0 }; L().push(kayit); v3Yaz();
    const ad = UZ_AD[k] || (window.__tls && __tls.KIM[k] ? __tls.KIM[k].ad : k);
    const eski = document.getElementById('hatKutla'); if (eski) eski.remove();
    const e = document.createElement('div'); e.id = 'hatKutla'; e.setAttribute('role', 'dialog'); e.setAttribute('data-noemoji', '1');
    e.style.cssText = 'position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:rgba(5,4,20,.78);padding:24px';
    e.innerHTML = `<div class="card" style="max-width:310px;text-align:center;border:2px solid #fde68a;padding:22px"><div style="font:700 11px 'Figtree';letter-spacing:.2em;color:#B9B4F5;text-transform:uppercase">${t('Yeni hatıra', 'New keepsake')}</div><div style="font:800 20px 'Unbounded';color:#fde68a;margin:8px 0">${t(h[0], h[1])}</div><div style="font-style:italic;line-height:1.5;margin-bottom:6px">“${t(h[2], h[3])}”</div><div class="sub">— ${ad}</div><div class="sub" style="margin-top:8px;color:#86efac">${t('Hatıralar arşivine eklendi', 'Added to your keepsakes')}</div><button class="btn-pri" style="width:100%;height:44px;margin-top:14px" onclick="document.getElementById('hatKutla').remove()">${t('Tamam', 'OK')}</button></div>`;
    document.body.appendChild(e); try { muzikMotoru.efektCal('saf'); muzikMotoru.titret([20, 40, 20]); } catch (er) { }
  };
  window.hatiraAc = function () {
    L().forEach(h => h.gor = 1); v3Yaz();
    const m = document.getElementById('kolModal'); if (!m) return;
    const sat = L().slice().reverse().map(h => `<div style="padding:10px 0;border-top:1px solid rgba(255,255,255,.1)"><div style="display:flex;justify-content:space-between;gap:8px"><b style="color:#fde68a">${t(h.ad[0], h.ad[1])}</b><span class="sub">${t('Bölüm', 'Level')} ${h.bolum}</span></div><div class="sub" style="font-style:italic;color:#e5e7eb;margin-top:2px">“${t(h.not[0], h.not[1])}”</div><div class="sub">— ${UZ_AD[h.k] || ((window.__tls && __tls.KIM[h.k]) ? __tls.KIM[h.k].ad : h.k)}</div></div>`).join('') || `<div class="sub" style="padding:14px 0">${t('Uzaylılar hatıra bırakır (Bölüm 30+).', 'Aliens leave a keepsake (level 30+).')}</div>`;
    m.innerHTML = `<div class="card" style="width:100%;max-width:352px;max-height:88%;overflow-y:auto;padding:14px;border-color:var(--sun)"><div class="h2" style="margin:0 0 2px">${t('Hatıralar', 'Keepsakes')}</div><div class="sub">${L().length} ${t('hatıra', 'keepsakes')}</div>${sat}<button class="btn-pri" style="width:100%;height:44px;margin-top:10px" onclick="kolModalKapat()">${t('Kapat', 'Close')}</button></div>`; m.style.display = 'flex';
  };
  window.__hatTest = { H, L };
})();
