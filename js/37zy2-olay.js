/* ColoniX — Koloni olayları (kullanıcı kararı): İletişim Paneli haber verir → oyuncunun 3 bölümü ve TEK işi olur → kolonide Pin radarla uyarır, tek düğme "Eve gir" → olay kahramanın gözünden izlenir (js/37zy3 sinema) → sonuç.
   kum (haber 11, gelir 14): türbini kilitle, paneli ört • gece (17 → 20): türbini kilitle, paneli ört, ev gazını %50 yap • asit (23 → 26): dolapta H+Na+O üret, yapılara sür • deprem (30 → 33): önlenemez, ev ve bir yapı hasar görür; onarım elementleri önceden toplanır, arazide yaşanır.
   Hazırsa altın; değilse en çok İKİ yapı hasar görür ve elementle onarılır (hasar: 2, js/25 kolonOnar). Altın, sebze, bölüm kaybı yok. Saate değil bölüme bağlı: oyuna girmeyen bir şey kaçırmaz.
   Kum kaskı, asit "119" yazılı kayayı ortaya çıkarır (hikâyenin sonraki sorusu: js/37zy).
   Durum: v3.olay = { kum|gece|asit: { uy (haberi görüldü), hz (hazırlanan yapılar), bit, iz (yaşandığı bölüm: arazideki iz, js/37zy4), bk (buz çözülünce hasar), son: 'tam'|'hasar'|'gec', t (hasarlı yapı), gos (sonucu gösterilecek) }, asitUr, kask, kaya }. Sayılar: ZORLUK.olay. Test: tests/olay.js */
(function () {
  'use strict';
  const Z = ZORLUK.olay, SIRA = ['kum', 'gece', 'asit', 'deprem'], ISLI = id => id === 'kum' || id === 'gece' || id === 'asit' /* yapıya dokunarak hazırlanılan */, G = id => document.getElementById(id), EN = () => !!(window.dilAl && dilAl() === 'en'), t = (a, b) => EN() ? b : a, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const yum = u => u * u * (3 - 2 * u), K = () => window.__kolIc, D = () => (v3.olay = v3.olay || {}), O = id => { const d = D(); return d[id] = d[id] || { hz: {} }; }, zr = () => v3.zirve || 0;
  const AD = { kum: ['Kum fırtınası', 'Sandstorm'], gece: ['Dondurucu gece', 'Freezing night'], asit: ['Asit yağmuru', 'Acid rain'], deprem: ['Deprem', 'Earthquake'] };
  const HEDEF = { kum: ['bahce', 'panel'], gece: ['bahce', 'panel'], asit: ['bahce', 'panel', 'sera', 'kule'] };
  const IS = { bahce: ['Kilitle', 'Lock'], panel: ['Ört', 'Cover'], ev: ['Kapakları kapat', 'Close shutters'] }, OLDU = { bahce: ['Türbin kilitlendi', 'Turbine locked'], panel: ['Panel örtüldü', 'Panel covered'], ev: ['Ev kapandı', 'House sealed'] };
  const YAP = { ev: ['Evin', 'Your house'], bahce: ['Türbinin', 'Your turbine'], panel: ['Güneş panelin', 'Your solar panel'], sera: ['Seran', 'Your greenhouse'], kule: ['Su depon', 'Your water tank'] };
  const YUKS = { ev: 100, bahce: 118, panel: 66, sera: 92, kule: 128 }; // yapı üstündeki etiketin yüksekliği
  const ad = id => t(AD[id][0], AD[id][1]), plots = () => { try { return K().GZ(K().S().cur).plots; } catch (e) { return []; } }, yer = tur => plots().findIndex(q => q && q.t === tur && q.born), P = i => K().pos()[i];
  const hedefler = id => { const h = (HEDEF[id] || []).filter(q => yer(q) >= 0); return h.length || id === 'gece' ? h : yer('ev') >= 0 ? ['ev'] : []; }; // gecede yapı yoksa iş yalnız gazdır
  /* olay penceresi: haberi gelmiş, henüz yaşanmamış */
  const suan = z => { z = z == null ? zr() : z; return SIRA.find(id => z >= Z[id].haber && z < Z[id].gel && !O(id).bit) || null; };
  const vakti = z => { z = z == null ? zr() : z; return SIRA.find(id => z >= Z[id].gel && !O(id).bit && O(id).uy) || null; };
  const evMal = () => { const d = window.__evIc ? __evIc.E().dolap : {}; return ZORLUK.yukselt.ev.el.every(q => (d[q] || 0) >= Z.onarim); };
  const hazir = id => id === 'deprem' ? evMal() : (id !== 'gece' || !!O(id).hz.gaz) && hedefler(id).every(q => O(id).hz[q]);
  const kalan = id => Z[id].gel - zr();
  /* ---- olayın izi (js/37zy4 çizer): o.iz = olayın yaşandığı bölüm. 0 yok … 1 taze. Deprem yarığı kalıcıdır ---- */
  let den = null, izT = 0, izId = null; const gecen = id => { const o = O(id); return o.iz == null ? 99 : zr() - o.iz; };
  window.olIz = id => { if (perde) return 0; if (den) return den.id === id ? 1 : 0; const o = O(id); if (!o.bit || o.son === 'gec') return 0; if (id === 'deprem') return 1; const n = gecen(id); return id === 'gece' ? (n >= Z.gece.don ? 0 : n > 0 ? .55 : 1) : Math.max(0, 1 - n / Z.iz); };
  window.olIzAcilma = () => izId === 'deprem' ? yum(cl((performance.now() - izT - 500) / 2300, 0, 1)) : 1; // yarık gözünün önünde açılır
  const donKalan = () => O('gece').bit && O('gece').son !== 'gec' ? Math.max(0, Z.gece.don - gecen('gece')) : 0;
  /* BUZ MADENİ (kullanıcı kararı): dondurucu geceden sonraki ilk bölüm buz temasıyla oynanır; hediye, bölüm geçilince biter. Oyuncunun seçtiği tema ve sahip oldukları değişmez. */
  const buzB = () => { const o = O('gece'); return o.bit && o.son !== 'gec' && o.iz === zr() ? o.iz + 1 : 0; };
  window.olBuzBolum = buzB; window.olBuzMadeni = () => { try { return !window.__duel && oyunDurumu.aktifEkran === 'game' && oyunDurumu.bolumNo === buzB(); } catch (e) { return false; } };
  baslatKanca('buz-madeni', _b => function () { const r = _b.apply(this, arguments); try { temaTahtaUygula(); if (olBuzMadeni()) pinBildir(t('Maden buz tuttu! Bu bölüm hediye tema.', 'The mine froze over! A free theme for this level.'), 'buz-madeni', 60000); } catch (e) { hataKaydi(e, 'buz-madeni'); } return r; });
  window.olDonuk = tur => tur !== 'ev' && donKalan() > 0; // ev içeriden ısınır, donmaz
  window.olDonMetin = () => { const n = donKalan(); return t(`Buz tuttu: ${n} bölüm sonra çözülür`, `Frozen: thaws in ${n} level${n > 1 ? 's' : ''}`); };
  window.olDenHasar = tur => den && den.h.includes(tur) ? 2 : 0; window.olKorumali = tur => !den && !!O('asit').hz[tur];
  const isle = () => { // haber işareti; haberi hiç görülmeden geçilmiş olay (eski kayıt) atlanır
    const z = zr(), s = suan(z); let y = 0; if (s && !O(s).uy) { O(s).uy = 1; y = 1; }
    SIRA.forEach(id => { const o = O(id); if (!o.bit && !o.uy && z >= Z[id].gel) { o.bit = 1; o.son = 'gec'; if (id === 'kum') D().kask = 1; if (id === 'asit') D().kaya = 1; y = 1; } });
    if (s === 'gece' && !O(s).hz.gaz && window.gazDurum && v3.kol3 && gazDurum().pct >= Z.gece.gaz) { O(s).hz.gaz = 1; y = 1; if (acikMi()) pinBildir(hazir(s) ? t('Ev gazı yeterli: geceye hazırız.', 'Enough house gas: ready for the night.') : t('Ev gazı geceye yeter.', 'Enough house gas for the night.'), 'ol-gaz'); }
    if (y) v3Yaz();
  };
  window.olBitti = id => { const o = O(id); return !!o.bit && !o.gos && !perde; };
  window.olSon = id => O(id).son;
  /* Pin'in satırı: sıradaki tek iş */
  const isMetni = id => {
    if (hazir(id)) return ''; if (id === 'deprem') { const [a, b] = ZORLUK.yukselt.ev.el; return t(`Onarım için ${a} ve ${b} topla.`, `Collect ${a} and ${b} for repairs.`); } if (id === 'gece' && hedefler(id).every(h => O(id).hz[h])) { const g = window.gazDurum ? gazDurum().pct : 0; return t(`Ev gazını %${Z.gece.gaz} yap (şimdi %${g}).`, `Bring house gas to ${Z.gece.gaz}% (now ${g}%).`); }
    if (id === 'asit' && !D().asitUr) return t('Asit önleyici üret.', 'Make acid guard.'); const q = hedefler(id).find(h => !O(id).hz[h]);
    if (id === 'asit') return t('Asit önleyiciyi yapılara sür.', 'Coat your structures with acid guard.'); return { bahce: t('Türbini kilitle.', 'Lock the turbine.'), panel: t('Güneş panelini ört.', 'Cover the solar panel.'), ev: t('Evin kapaklarını kapat.', 'Close the house shutters.') }[q] || '';
  };
  window.olMetin = () => { try { const v = vakti(); if (v) return t(`${ad(v)} kolonine ulaştı.`, `${ad(v)} has reached your colony.`); const id = suan(), m = id && isMetni(id); return m ? `${ad(id)}: ${m.charAt(0).toLocaleLowerCase(EN() ? 'en' : 'tr') + m.slice(1)}` : ''; } catch (e) { return ''; } };
  /* Bölüm sonu kartları (js/25 sonucKarti). z: biten bölüm */
  window.olGeldi = z => { if (suan(z)) O(suan(z)).uy = 1; const id = vakti(z); return id ? { yeni: 1, bas: ad(id), ic: `<span>${t('Kolonine ulaştı.', 'It has reached your colony.')}</span>`, dg: t('Koloniye git', 'Go to colony'), is: 'kolonAc()' } : null; };
  window.olYaklasan = z => { const id = suan(z); if (!id || id === 'deprem' || z <= Z[id].haber || hazir(id)) return null; const n = Z[id].gel - z; return { bas: n === 1 ? t(`${ad(id)}: sonraki bölümde`, `${ad(id)}: next level`) : t(`${ad(id)}: ${n} bölüm kaldı`, `${ad(id)}: ${n} levels left`), ic: `<span>${isMetni(id)}</span>`, dg: t('Hazırlan', 'Get ready'), is: 'olGit()' }; };

  /* ---------- hazırlık: yapıya yürü, işi yap ---------- */
  const acikMi = () => { const e = G('kolEkran'); return !!e && getComputedStyle(e).display !== 'none'; };
  const icerde = () => ['evIc', 'seraIc', 'suEkran', 'rkIc', 'kolModal', 'telEkran'].some(k => { const e = G(k); return !!e && getComputedStyle(e).display !== 'none' && !!e.getClientRects().length; });
  const bosta = () => acikMi() && !icerde() && !['uzPerde', 'avSec', 'adEkran', 'hkKart', 'pinSinema', 'pinSor', 'kolSin', 'odulEkran', 'tlsEkran', 'olKart', 'adEkran'].some(G) && !window.__duel && !document.hidden && oyunDurumu.aktifEkran === 'splash' && !!K() && K().S().avatar >= 0 && !(G('panelEkran') && G('panelEkran').classList.contains('katman-acik'));
  function yap(id, tur) {
    const i = yer(tur); if (i < 0) return; const p = P(i); __kolGit(p.x, p.y + 20); let n = 0; const gx = p.x;
    const iv = setInterval(() => { const a = K().av(); if (++n > 150 || !acikMi() || Math.abs(a.tx - gx) > 70) return clearInterval(iv); if (Math.hypot(a.x - a.tx, a.y - a.ty) > 5) return; clearInterval(iv);
      if (O(id).hz[tur] || suan() !== id) return; O(id).hz[tur] = 1; v3Yaz(); try { muzikMotoru.efektCal('saf'); muzikMotoru.titret([15, 25, 15]); } catch (e) { hataKaydi(e, 'olay-is'); }
      toastGoster(id === 'asit' ? t('Asit önleyici sürüldü', 'Acid guard applied') : t(OLDU[tur][0], OLDU[tur][1]), 'emerald'); cip(); if (hazir(id)) pinBildir(id === 'gece' ? t('Hepsi tamam. Geceye hazırız.', 'All done. We are ready for the night.') : t('Hepsi tamam. Fırtınaya hazırız.', 'All done. We are ready for the storm.'), 'ol-hazir', 1000);
    }, 100);
  }
  const uretGit = () => bilDolabaGit('H+Na+O');
  const eylemler = (id, tur) => { const i = yer(tur), L = id === 'asit' && !D().asitUr ? [[t('Asit önleyici üret', 'Make acid guard'), uretGit]] : [[id === 'asit' ? t('Asit önleyici sür', 'Apply acid guard') : t(IS[tur][0], IS[tur][1]), () => yap(id, tur)]]; L.push(tur === 'ev' ? [t('Eve gir', 'Enter house'), () => evGir(i)] : [t('Yönet', 'Manage'), () => yapiAc(i)]); return L; };
  const goster = (id, tur) => { const p = P(yer(tur)); kolEylemGoster(p.x, p.y - (YUKS[tur] + 14) * __kolSc(p.y) * __yapiBoy(tur), eylemler(id, tur)); };
  /* Hazırlan: sıradaki işin yanına götürür */
  window.olGit = () => {
    const ac = !acikMi() || oyunDurumu.aktifEkran !== 'splash'; if (ac) kolonAc();
    setTimeout(() => { try { const id = suan(); if (!id || !acikMi()) return; if (hazir(id)) return toastGoster(t(`Hazırsın. ${kalan(id)} bölüm sonra geliyor.`, `You are ready. It arrives in ${kalan(id)} levels.`), 'emerald');
      if (id === 'deprem') return toastGoster(t('Madende H ve C topla: evi onaracaksın.', 'Collect H and C in the mine: you will repair the house.'), 'amber');
      if (id === 'asit' && !D().asitUr) return uretGit(); const q = hedefler(id).find(h => !O(id).hz[h]); if (!q) return suAltiAc(); /* gece: yapılar tamam, sıra gazda */ const p = P(yer(q)); __kolGit(p.x - 6, p.y + 26); goster(id, q); } catch (e) { hataKaydi(e, 'olay-git'); } }, ac ? 700 : 0);
  };
  /* arazide dokunma: hazırlanacak yapı, kask, kaya */
  const KASK = { x: 456, y: 306 }, KAYA = { x: 1612, y: 258 };
  const kaskVar = () => O('kum').bit && !O('kum').gos && !D().kask && !perde, kayaVar = () => O('asit').bit && O('asit').son !== 'gec' && !O('asit').gos && !perde;
  const yuru = (x, y, cb) => { __kolGit(x, y); const a0 = K().av(), hx = a0.tx, hy = a0.ty; let n = 0; const iv = setInterval(() => { const a = K().av(); if (++n > 150 || !acikMi() || Math.hypot(a.tx - hx, a.ty - hy) > 70) return clearInterval(iv); if (Math.hypot(a.x - a.tx, a.y - a.ty) < 5) { clearInterval(iv); cb(); } }, 100); };
  window.olTikla = (wx, vy) => {
    if (kaskVar() && Math.abs(wx - KASK.x) < 26 && Math.abs(vy - KASK.y + 8) < 26) { yuru(KASK.x - 14, KASK.y + 4, kaskAl); return true; }
    if (kayaVar() && Math.abs(wx - KAYA.x) < 34 && vy > KAYA.y - 62 && vy < KAYA.y + 10) { yuru(KAYA.x, KAYA.y + 20, kayaBak); return true; }
    const id = suan(); if (!id || !ISLI(id)) return false;
    const q = hedefler(id).find(h => { if (O(id).hz[h]) return false; const p = P(yer(h)), s = __kolSc(p.y) * __yapiBoy(h); return Math.abs(wx - p.x) < 46 * s && vy > p.y - (YUKS[h] + 26) * s && vy < p.y + 12; }); if (!q) return false; goster(id, q); return true;
  };
  const kaskResim = () => { const c = document.createElement('canvas'); c.width = c.height = 220; kaskCiz(c.getContext('2d'), 104, 184, 6.4); return c.toDataURL(); };
  function kaskAl() {
    if (D().kask) return; D().kask = 1; try { __esya.ekle('kask'); } catch (e) { hataKaydi(e, 'olay-kask'); } v3Yaz(); cip();
    odulSahne({ bas: t('Eski bir kask buldun', 'You found an old helmet'), soz: t('Senin değil. Burada biri daha yaşamış.', 'It is not yours. Someone else lived here.'), liste: [{ tur: 'kask', img: kaskResim(), ad: t('Eski kask', 'Old helmet') }] });
  }
  function kayaBak() { D().kaya = 1; v3Yaz(); kart({ resim: resim119(), bas: t('Taşa kazınmış: 119', 'Carved in stone: 119'), soz: t('Asit kabuğu soydu. Bu yazı çok eski.', 'The acid peeled the crust. This carving is very old.') }); }
  try { __esya.tanit('kask', 'Eski kask', 'Şafak-3 ekibinden kalma bir kask.', x => kaskCiz(x, 0, -2, .62)); if (window.DIL_EN) { DIL_EN.tam['Eski kask'] = 'Old helmet'; DIL_EN.tam['Şafak-3 ekibinden kalma bir kask.'] = 'A helmet left by the Dawn-3 crew.'; } } catch (e) { hataKaydi(e, 'olay-esya'); }

  /* ---------- sahne çizimleri (js/25 ekNesneler) ---------- */
  function kaskCiz(x, px, py, s) {
    x.save(); x.translate(px, py); x.scale(s, s); x.rotate(-.18); const g = x.createRadialGradient(-5, -16, 2, 0, -10, 18); g.addColorStop(0, '#f1ece2'); g.addColorStop(1, '#9d9384');
    x.fillStyle = g; x.beginPath(); x.arc(0, -11, 13, 0, 7); x.fill(); x.fillStyle = '#6f675c'; x.fillRect(-10, -2, 20, 4); x.fillStyle = '#20293a'; x.beginPath(); x.ellipse(3, -11, 8.5, 7, 0, 0, 7); x.fill();
    x.strokeStyle = 'rgba(205,225,245,.75)'; x.lineWidth = 1; x.beginPath(); x.moveTo(-1, -15); x.lineTo(3, -11); x.lineTo(1, -7); x.moveTo(3, -11); x.lineTo(8, -9); x.stroke(); x.fillStyle = '#c2632f'; x.fillRect(-11, -20, 5, 3); x.restore();
  }
  /* 119 KAYASI (kullanıcı kararı: antik, kazınmış, gizemli): yosunlu dikilitaş; sayılar keskiyle oyulmuş üçgen darbelerdir, çevresinde silinmiş işaretler ve on parçalı halkanın yarısı vardır; oyukların dibinden ağır ağır ışık sızar. */
  const DARBE = { // [x0,y0,x1,y1]: kalın uçtan ince uca keski darbesi; 1, 1, 9
    s: [[-13.5, -34, -13.5, -13], [-17, -29.5, -13, -34.5], [-4.5, -34, -4.5, -13], [-8, -29.5, -4, -34.5], [5, -33.5, 4.6, -24], [4, -33, 14, -33.6], [13.6, -34, 13, -12.5], [13.6, -24, 4, -23.6]],
    i: [[-15, -7, -11, -7], [-13, -9, -13, -4.5], [-7, -9, -4, -4.5], [-3, -9, -6, -4.5], [1.5, -7, 6, -7], [3.8, -4.6, 3.8, -5.6], [9.5, -9, 9.5, -4.5], [13, -9, 11.5, -6.8], [11.5, -6.8, 13, -4.5], [-20.5, -30, -20.8, -26], [-21, -23, -21.4, -19], [20.5, -27, 21.5, -23], [21.6, -20, 22.6, -16]] };
  function kayaCiz(x, px, py, s, ts, yeni) {
    x.save(); x.translate(px, py); x.scale(s, s); x.fillStyle = 'rgba(0,0,0,.32)'; x.beginPath(); x.ellipse(2, 1, 38, 7.5, 0, 0, 7); x.fill();
    const govde = () => { x.beginPath(); x.moveTo(-29, 2); x.lineTo(-27, -16); x.lineTo(-28, -21); x.lineTo(-24, -44); x.lineTo(-15, -57); x.lineTo(-4, -61); x.lineTo(1, -58); x.lineTo(12, -59); x.lineTo(21, -47); x.lineTo(24, -44); x.lineTo(27, -20); x.lineTo(31, 2); x.closePath(); };
    const g = x.createLinearGradient(-28, -58, 28, 2); g.addColorStop(0, '#8d8580'); g.addColorStop(.45, '#625a59'); g.addColorStop(1, '#2f2829'); x.fillStyle = g; govde(); x.fill(); x.save(); govde(); x.clip();
    x.fillStyle = 'rgba(12,8,10,.38)'; x.beginPath(); x.moveTo(12, -59); x.lineTo(24, -44); x.lineTo(32, 3); x.lineTo(23, 3); x.lineTo(18.5, -40); x.closePath(); x.fill();
    for (let i = 0; i < 46; i++) { const a = (i * 73) % 61 - 30, b = -((i * 47) % 60); x.fillStyle = i % 3 ? 'rgba(20,14,16,.22)' : 'rgba(235,220,205,.13)'; x.fillRect(a, b, 1 + i % 3 * .7, .8 + i % 2 * .5); } // taşın dokusu
    x.strokeStyle = 'rgba(14,9,11,.6)'; x.lineWidth = .8; [[-24, -44, -17, -38, -19, -31, -25, -25], [27, -12, 19, -9, 15, -2, 16, 3], [1, -58, 3, -52, 0, -48, 2, -44]].forEach(q => { x.beginPath(); x.moveTo(q[0], q[1]); for (let i = 2; i < 8; i += 2) x.lineTo(q[i], q[i + 1]); x.stroke(); }); // çatlaklar
    const nb = .5 + .5 * Math.sin(ts / 900), isik = yeni ? .75 + .25 * nb : .28 + .3 * nb;
    const oy = (q, k) => { const dx = q[2] - q[0], dy = q[3] - q[1], b = Math.hypot(dx, dy) || 1, nx = -dy / b * k, ny = dx / b * k; const u = (ox, m) => { x.beginPath(); x.moveTo(q[0] + nx * m + ox, q[1] + ny * m + ox); x.lineTo(q[0] - dx / b * k * .7 * m + ox, q[1] - dy / b * k * .7 * m + ox); x.lineTo(q[0] - nx * m + ox, q[1] - ny * m + ox); x.lineTo(q[2] - nx * m * .35 + ox, q[3] - ny * m * .35 + ox); x.lineTo(q[2] + nx * m * .35 + ox, q[3] + ny * m * .35 + ox); x.closePath(); x.fill(); };
      x.fillStyle = 'rgba(232,216,200,.5)'; u(.75, 1); x.fillStyle = '#120c10'; u(0, 1); x.fillStyle = `rgba(110,240,214,${isik})`; u(.1, .38); }; // alt kenarda ışık, içi karanlık, dibinde parıltı
    for (let i = 0; i < 5; i++) { const a = Math.PI + (i + .14) * Math.PI / 5, c = a + Math.PI / 5 * .72; [['rgba(232,216,200,.4)', 2, .7], ['#120c10', 2, 0], [`rgba(110,240,214,${isik * (i === 3 ? 0 : .7)})`, .7, 0]].forEach(([f, w, o]) => { x.strokeStyle = f; x.lineWidth = w; x.beginPath(); x.arc(-1 + o, -38 + o, 14.5, a, c); x.stroke(); }); } // yarım halka
    x.shadowColor = '#5eead4'; x.shadowBlur = yeni ? 7 * s : 3 * s; DARBE.s.forEach(q => oy(q, 2)); x.shadowBlur = 0; x.globalAlpha = .8; DARBE.i.forEach(q => oy(q, .75)); x.globalAlpha = 1;
    x.fillStyle = 'rgba(122,146,74,.5)'; [[-26, -3, 9, 4], [-16, 1, 8, 3], [22, 0, 9, 4], [-23, -46, 5, 2.4]].forEach(q => { x.beginPath(); x.ellipse(q[0], q[1], q[2], q[3], -.2, 0, 7); x.fill(); }); x.restore();
    x.strokeStyle = 'rgba(255,235,215,.28)'; x.lineWidth = 1; x.beginPath(); x.moveTo(-28, -21); x.lineTo(-24, -44); x.lineTo(-15, -57); x.lineTo(-4, -61); x.stroke(); x.restore();
  }
  const etiket = (x, px, py, m, ts) => { x.save(); x.font = '800 12px Figtree,sans-serif'; const w = x.measureText(m).width + 20, b = 2 * Math.sin(ts / 260); x.translate(px, py + b); x.fillStyle = '#ffb937'; x.beginPath(); x.roundRect(-w / 2, -11, w, 22, 11); x.fill(); x.beginPath(); x.moveTo(-5, 10); x.lineTo(5, 10); x.lineTo(0, 16); x.fill(); x.fillStyle = '#2b1702'; x.textAlign = 'center'; x.fillText(m, 0, 4.4); x.restore(); };
  function koruCiz(x, id, tur, p, s, ts) { // hazırlanmış yapının görünümü
    x.save(); x.translate(p.x, p.y); x.scale(s, s);
    if (id === 'asit') { const w = { bahce: 14, panel: 60, sera: 62, kule: 36, ev: 56 }[tur], h = YUKS[tur] - 14; x.globalAlpha = .75; x.strokeStyle = '#8ff5dd'; x.lineWidth = 2; x.setLineDash([10, 7]); x.lineDashOffset = -ts / 70; x.beginPath(); x.roundRect(-w, -h, w * 2, h + 2, 14); x.stroke(); x.setLineDash([]); x.globalAlpha = .13; x.fillStyle = '#8ff5dd'; x.fill(); }
    else if (tur === 'bahce') { x.fillStyle = '#ffb937'; x.strokeStyle = '#5a3a06'; x.lineWidth = 1.2; x.beginPath(); x.roundRect(-9, -84, 18, 8, 2); x.fill(); x.stroke(); x.beginPath(); x.arc(0, -94, 6.5, 0, 7); x.stroke(); x.strokeStyle = '#ffb937'; x.lineWidth = 1.4; [-30, 30].forEach(k => { x.beginPath(); x.moveTo(0, -78); x.lineTo(k, 2); x.stroke(); }); }
    else if (tur === 'panel') { const g = x.createLinearGradient(0, -50, 0, -8); g.addColorStop(0, '#c9b189'); g.addColorStop(1, '#84694a'); x.fillStyle = g; x.beginPath(); x.moveTo(-64, -48); x.quadraticCurveTo(0, -57, 64, -48); x.lineTo(67, -12); x.quadraticCurveTo(34, -7, 0, -11); x.quadraticCurveTo(-34, -7, -67, -12); x.closePath(); x.fill(); x.strokeStyle = 'rgba(60,42,24,.55)'; x.lineWidth = 1.2; [-36, -4, 30].forEach(k => { x.beginPath(); x.moveTo(k, -51); x.quadraticCurveTo(k + 5, -30, k - 3, -11); x.stroke(); }); x.strokeStyle = '#e8d6b0'; [-66, 66].forEach(k => { x.beginPath(); x.moveTo(k * .98, -14); x.lineTo(k * 1.12, 3); x.stroke(); }); }
    else { x.fillStyle = '#6a7484'; x.strokeStyle = '#ffb937'; x.lineWidth = 1.4; x.beginPath(); x.roundRect(8, -42, 36, 18, 3); x.fill(); x.stroke(); for (let k = 0; k < 3; k++) { x.fillStyle = '#4b5361'; x.fillRect(11, -38 + k * 5, 30, 2); } }
    x.restore();
  }
  /* dondurucu gece: güneş batar, sonunda geri doğar */
  window.olFaz = f => { if (!perde || perde.id !== 'gece') return f; const u = perde.u || 0, k = yum(cl(u / 2800, 0, 1)) * (1 - yum(cl((u - 10000) / 1900, 0, 1))); return (f + ((.75 - f) % 1 + 1) % 1 * k) % 1; };
  /* türbin: kilitliyken durur; fırtınada kilitsizse deli gibi döner; hasarda durur */
  let donme = null;
  window.olTs = (tur, ts) => { if (tur !== 'bahce') return ts; if (olIz('gece') > 0) return 0; const id = perde ? perde.id : suan(); if ((id === 'kum' || id === 'gece') && O(id).hz.bahce) { if (donme == null) donme = ts; return donme; } donme = null; return perde && perde.id === 'kum' ? ts * 5 : ts; };
  { const _r = window.rkCiz; window.rkCiz = function (N, x, ts, gece, sc) { if (_r) _r.apply(this, arguments); try {
    const id = perde ? perde.id : suan(); if (id && ISLI(id)) hedefler(id).forEach(q => { const p = P(yer(q)), s = sc(p.y) * __yapiBoy(q); if (O(id).hz[q]) N.push({ y: p.y + .5, c: () => koruCiz(x, id, q, p, s, ts) }); else if (!perde && !window.__kolEylem()) N.push({ y: 9999, c: () => etiket(x, p.x, p.y - (YUKS[q] + 12) * s, id === 'asit' ? t('Koru', 'Protect') : t(IS[q][0], IS[q][1]), ts) }); });
    if (kaskVar()) N.push({ y: KASK.y, c: () => { const g = x.createRadialGradient(KASK.x, KASK.y - 8, 3, KASK.x, KASK.y - 8, 34); g.addColorStop(0, 'rgba(255,226,150,.6)'); g.addColorStop(1, 'rgba(255,226,150,0)'); x.fillStyle = g; x.beginPath(); x.arc(KASK.x, KASK.y - 8, 34, 0, 7); x.fill(); kaskCiz(x, KASK.x, KASK.y, 1); etiket(x, KASK.x, KASK.y - 44, t('Al', 'Take'), ts); } });
    if (kayaVar()) N.push({ y: KAYA.y, c: () => { kayaCiz(x, KAYA.x, KAYA.y, sc(KAYA.y), ts, !D().kaya); if (!D().kaya) etiket(x, KAYA.x, KAYA.y - 78, t('Bak', 'Look'), ts); } });
  } catch (e) { hataKaydi(e, 'olay-ciz'); } }; }
  window.olEngel = () => { const L = []; if (kayaVar()) L.push({ x: KAYA.x, y: KAYA.y - 2, rx: 30, ry: 10 }); if (olIz('deprem') > 0) { const c = olYarikYer(); L.push({ x: c.x, y: c.y, rx: 170, ry: 21 }); } return L; };

  /* ---------- geri sayım çipi (kolonide, sol üst) ---------- */
  function cip() {
    const kol = G('kolEkran'); if (!kol) return; let c = G('olCip'); const id = suan(), dn = !id && !perde && donKalan() > 0; if ((!id && !dn) || perde) { if (c) c.style.display = 'none'; return; }
    if (!c) { c = document.createElement('button'); c.id = 'olCip'; c.type = 'button'; c.setAttribute('data-noemoji', '1'); c.onclick = () => suan() ? olGit() : toastGoster(t('Bölüm bitir: buz çözülür.', 'Finish levels: the ice will thaw.'), 'sky'); kol.appendChild(c); }
    if (dn) { const m = `<b>${t('Koloni buz tuttu', 'Colony frozen')}</b><span>${t(`${donKalan()} bölüm sonra çözülür`, `Thaws in ${donKalan()} level${donKalan() > 1 ? 's' : ''}`)}</span>`; c.style.display = 'block'; c.dataset.h = 2; if (c.dataset.m !== m) { c.dataset.m = m; c.innerHTML = m; } return; }
    const h = hazir(id), n = kalan(id), m = `<b>${ad(id)}</b><span>${t(`${n} bölüm sonra`, n === 1 ? 'in 1 level' : `in ${n} levels`)} • <em>${h ? t('Hazır', 'Ready') : t('Hazırlan', 'Get ready')}</em></span>`; c.style.display = 'block'; c.dataset.h = h ? 1 : 0; if (c.dataset.m !== m) { c.dataset.m = m; c.innerHTML = m; }
  }
  { const st = document.createElement('style'); st.id = 'olStil'; st.textContent = `#olCip{position:absolute;left:10px;top:calc(env(safe-area-inset-top,0px) + 164px);z-index:10;min-height:44px;padding:5px 14px 6px;border-radius:14px;border:1.5px solid #ffb937;background:rgba(16,12,28,.88);color:#fff;text-align:left;font-family:Figtree,system-ui;cursor:pointer}#olCip b{display:block;font-size:14px;line-height:1.25}#olCip span{font-size:12.5px;color:#d9def0}#olCip em{font-style:normal;font-weight:800;color:#ffc759}#olCip[data-h="1"]{border-color:#4ade80}#olCip[data-h="2"]{border-color:#9bd8ff}#olCip[data-h="1"] em{color:#86efac}#olCip:active{filter:brightness(1.3)}
#olUyari{position:absolute;left:12px;right:12px;bottom:92px;z-index:3;padding:14px;border-radius:20px;border:2px solid #ff6b4a;background:rgba(14,8,18,.94);color:#fff;font-family:Figtree,system-ui;animation:ouG .35s ease-out,ouP 1.2s infinite .35s}@keyframes ouG{from{transform:translateY(60px);opacity:0}}@keyframes ouP{50%{border-color:#ffb937;box-shadow:0 0 26px rgba(255,107,74,.55)}}
#olUyari .ouU{display:flex;gap:12px;align-items:center}#olUyari canvas{position:static;flex:none;width:104px;height:104px}#olUyari em{font-style:normal;font-size:12px;font-weight:800;color:#5eead4;border:1px solid rgba(94,234,212,.6);border-radius:7px;padding:1px 7px}#olUyari b{display:block;margin-top:6px;font-size:18px;font-weight:800;line-height:1.25}#olUyari p{margin:4px 0 0;font-size:15px;line-height:1.35;color:#e5dcef}#olUyari .ouM{display:flex;align-items:baseline;justify-content:center;gap:10px;margin:8px 0 10px}#olUyari strong{font:900 30px Unbounded,Figtree,sans-serif;color:#ffb937}#olUyari .ouM span{font-size:15px;font-weight:700}
#olGirB{width:100%;height:58px;border-radius:16px;border:2px solid #ffe08a;background:linear-gradient(180deg,#ff8a5c,#d8391c);color:#fff;font:800 20px Unbounded,Figtree,sans-serif;cursor:pointer;opacity:0;pointer-events:none;transform:scale(.8)}#olGirB.gor{opacity:1;pointer-events:auto;transform:none;transition:.25s cubic-bezier(.3,1.7,.5,1)}#olGirB:active{filter:brightness(.8)}
@media (max-height:600px){#olUyari canvas{width:78px;height:78px}#olUyari b{font-size:16px}}
#olPerde{position:absolute;inset:0;z-index:60;pointer-events:none}body:has(#olPerde) #pinBild{visibility:hidden}#olPerde>canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#olBlok{pointer-events:auto;position:absolute;left:0;right:0;bottom:0;top:calc(env(safe-area-inset-top,0px) + 58px)}#olSoz{position:absolute;left:14px;right:14px;top:calc(env(safe-area-inset-top,0px) + 78px);text-align:center;color:#fff;text-shadow:0 2px 10px #000,0 0 3px #000;font-family:Figtree,system-ui;pointer-events:none}#olSoz b{display:block;font:900 26px Unbounded,Figtree,sans-serif}#olSoz span{display:block;margin-top:8px;font-size:17px;font-weight:700}
.olayda #kolHud .hb,.olayda #altNav{pointer-events:none}.olayda #altNav{filter:brightness(.35)}body:has(#olPerde) #toastKutusu{visibility:hidden}.olayda #kolBar,.olayda #kolBant,.olayda #olCip,.olayda #kolEylem{visibility:hidden}
#olKart{position:absolute;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(4,6,20,.72);font-family:Figtree,system-ui}#olKart>div{width:100%;max-width:330px;padding:20px 18px;border-radius:20px;border:1.5px solid #5eead4;background:#0d1730;text-align:center;color:#fff}#olKart svg,#olKart canvas{display:block;margin:0 auto 12px;width:132px;height:112px}#olKart b{display:block;font-size:20px;font-weight:800;line-height:1.25}#olKart p{margin:8px 0 16px;font-size:16px;line-height:1.4;color:#dbe6ff}#olKart .btn-pri{width:100%;max-width:none;height:50px;font-size:17px}#olKart .olEl{display:flex;justify-content:center;gap:10px;margin:0 0 14px}#olKart .olEl span{display:flex;align-items:center;gap:6px;font-size:16px;font-weight:800}#olKart .olEl i{width:34px;height:34px;border-radius:9px}`; document.head.appendChild(st); }

  /* ---------- olay: uyarı → koşu → sinema (yedek: ~12 sn 2B fırtına) ---------- */
  let perde = null; const SURE = 12000, sade = () => { try { return matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } };
  const SOZ = { kum: [['Fırtına geldi!', 'The storm is here!'], ['Eve gir!', 'Get inside!']], gece: [['Gece çöktü: −180°', 'Night has fallen: −180°'], ['Eve gir!', 'Get inside!']], asit: [['Asit yağmuru başladı!', 'Acid rain has started!'], ['Eve gir!', 'Get inside!']], deprem: [['Yer sarsılıyor!', 'The ground is shaking!'], ['Olduğun yerde kal!', 'Stay where you are!']] };
  function ses(id) { // rüzgâr / yağmur uğultusu
    try { if (!window.KM || KM.muted || KM.hiddenOff || !KM.ctx || !KM.bus || !KM.bus.noise) return null; const c = KM.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(), T = c.currentTime; s.buffer = KM.bus.noise; s.loop = true; f.type = 'bandpass'; f.Q.value = id === 'asit' ? .5 : 1.4; f.frequency.value = { kum: 420, gece: 700, asit: 3000, deprem: 85 }[id];
      a.gain.setValueAtTime(.0001, T); a.gain.linearRampToValueAtTime(id === 'asit' ? .07 : .16, T + 2.5); a.gain.setValueAtTime(id === 'asit' ? .07 : .16, T + 9.5); a.gain.linearRampToValueAtTime(.0001, T + 12); const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = .35; lg.gain.value = id === 'asit' ? 300 : 180; l.connect(lg); lg.connect(f.frequency); l.start(); l.stop(T + 12.2); s.connect(f); f.connect(a); a.connect(c.destination); s.start(); s.stop(T + 12.2); return () => { try { a.gain.cancelScheduledValues(c.currentTime); a.gain.setTargetAtTime(.0001, c.currentTime, .1); } catch (e) { hataKaydi(e, 'olay-ses'); } }; } catch (e) { hataKaydi(e, 'olay-ses'); return null; }
  }
  /* sonuç, sahneden ÖNCE belirlenir ve kaydedilir: oyun ortada kapansa da kaybolmaz (gos: gösterilecek) */
  function coz(id) {
    const o = O(id); o.iz = zr(); if (id === 'deprem') { const b = ['bahce', 'kule', 'panel', 'sera'].find(q => yer(q) >= 0 && !plots()[yer(q)].hasar); o.bit = o.gos = 1; o.son = 'hasar'; o.t = 'ev'; o.tl = b ? ['ev', b] : ['ev']; return v3Yaz(); }
    const acik = id === 'gece' && !o.hz.gaz ? ['kule', 'panel', 'bahce', 'ev'].filter(q => yer(q) >= 0 && !o.hz[q]) : hedefler(id).filter(q => !o.hz[q]), aday = acik.filter(q => !plots()[yer(q)].hasar);
    o.bit = 1; o.gos = 1; if (acik.length) { o.son = 'hasar'; o.tl = (aday.length ? aday : acik).slice(0, 2); o.t = o.tl[0]; } else o.son = 'tam'; if (id === 'gece') o.bk = o.son === 'hasar' ? 1 : 2; /* buz çözülünce: 1 hasar ortaya çıkar, 2 yalnız haber */ v3Yaz();
  }
  const kir = id => { const o = O(id); if (o.son !== 'hasar' || o.bk) return; let y = 0; (o.tl || [o.t]).forEach(k => { const q = plots()[yer(k)]; if (q && !q.hasar) { q.hasar = 2; y = 1; } }); if (y) { v3Yaz(); try { __kolYenile(); } catch (e) { hataKaydi(e, 'olay-kir'); } } };
  /* 1) UYARI: Pin'in radarı. Oyuncunun tek seçeneği vardır (kullanıcı kararı): eve girmek; depremde açığa koşmak */
  const HABERCI = { kum: 'Triton-5', gece: 'Boreas-2', asit: 'Triton-5', deprem: 'Rigel-9' }, MIL = { kum: 38, gece: 52, asit: 31, deprem: 24 };
  const RADAR = { kum: ['Radarım kum fırtınasını yakaladı.', 'My radar caught the sandstorm.'], gece: ['Radarım soğuk dalgasını yakaladı.', 'My radar caught the cold wave.'], asit: ['Radarım asit bulutunu yakaladı.', 'My radar caught the acid cloud.'], deprem: ['Yer sarsıntısını algıladım.', 'I am detecting the tremor.'] };
  function baslat(id, deneme) {
    try { kolEylemKapat(); kolCekmeceKapat(); } catch (e) { hataKaydi(e, 'olay-kapat'); }
    const kol = G('kolEkran'), kasa = kol.parentNode, d = document.createElement('div'); d.id = 'olPerde'; d.innerHTML = `<canvas></canvas><div id="olBlok"></div><div id="olSoz" role="status" style="display:none"><b>${ad(id)}</b><span></span></div>
      <div id="olUyari" role="alertdialog" aria-label="${ad(id)}"><div class="ouU"><canvas id="olRadar" width="240" height="240"></canvas><div><em>PIN</em><b>${t(`${HABERCI[id]} haklıymış, komutan!`, `${HABERCI[id]} was right, commander!`)}</b><p>${t(RADAR[id][0], RADAR[id][1])}</p></div></div><div class="ouM"><strong id="olMil"></strong><span id="olMilS">${t('Yaklaşıyor', 'Approaching')}</span></div><button type="button" id="olGirB">${id === 'deprem' ? t('Açığa koş', 'Run to the open') : t('Eve gir', 'Get inside')}</button></div>`;
    kasa.appendChild(d); kasa.classList.add('olayda');
    const cv = d.querySelector('canvas'), r = d.getBoundingClientRect(), k = Math.min(1.5, devicePixelRatio || 1); cv.width = r.width * k; cv.height = r.height * k; const x = cv.getContext('2d'); x.scale(k, k); const T = performance.now();
    perde = { deneme, id, d, x, W: r.width, H: r.height, asama: 'uyari', t0: T, ta: T, son: 0, u: 0, bip: 0, ses: ses(id), N: Array.from({ length: id === 'asit' ? 150 : 130 }, () => ({ x: Math.random(), y: Math.random(), h: .5 + Math.random(), r: Math.random() })) };
    G('olGirB').onclick = kac; cip(); requestAnimationFrame(uyariKare);
  }
  const bip = v => { try { muzikMotoru.efektCal('alarm'); muzikMotoru.titret(v); } catch (e) { hataKaydi(e, 'olay-alarm'); } };
  function radarCiz(ts, mil, id) {
    const c = G('olRadar'); if (!c) return; const x = c.getContext('2d'), a = ts / 700 % 6.2832, u = 18 + 88 * mil / MIL[id]; x.clearRect(0, 0, 240, 240); x.save(); x.translate(120, 120); x.fillStyle = '#04140f'; x.beginPath(); x.arc(0, 0, 112, 0, 7); x.fill(); x.clip();
    x.strokeStyle = 'rgba(94,234,212,.30)'; x.lineWidth = 2; [36, 74, 110].forEach(r => { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }); x.beginPath(); x.moveTo(-112, 0); x.lineTo(112, 0); x.moveTo(0, -112); x.lineTo(0, 112); x.stroke();
    for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(94,234,212,${.34 * (1 - i / 26)})`; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 112, a - (i + 1) * .045, a - i * .045); x.fill(); }
    if (id === 'deprem') { for (let i = 0; i < 4; i++) { const r = (ts / 16 + i * 34) % 136; x.strokeStyle = `rgba(255,96,70,${1 - r / 136})`; x.lineWidth = 5; x.beginPath(); x.arc(-u * .8, -u * .6, r, 0, 7); x.stroke(); } }
    else for (let i = 0; i < 13; i++) { const q = -2.5 + (i - 6) * .15, r = u + 13 * Math.sin(i * 2.3 + ts / 500); x.fillStyle = `rgba(255,${id === 'gece' ? '255,255' : id === 'asit' ? '255,80' : '150,60'},${.40 + .25 * Math.sin(ts / 200 + i)})`; x.beginPath(); x.arc(Math.cos(q) * r, Math.sin(q) * r, 13 + 5 * Math.sin(i * 1.7), 0, 7); x.fill(); }
    x.fillStyle = '#ffb937'; x.beginPath(); x.arc(0, 0, 7, 0, 7); x.fill(); x.restore(); x.strokeStyle = '#5eead4'; x.lineWidth = 4; x.beginPath(); x.arc(120, 120, 113, 0, 7); x.stroke();
  }
  function uyariKare(ts) {
    const p = perde; if (!p || p.asama === 'sahne') return; if (!acikMi()) return iptal(); const g = ts - p.ta, dt = cl(ts - (p.o || ts), 0, 50); p.o = ts;
    try {
      if (p.asama === 'uyari') { const mil = Math.max(1, Math.round(MIL[p.id] * (1 - cl(g / 12000, 0, 1)))); radarCiz(ts, mil, p.id); const m = t(`${mil} mil`, `${mil} mi`); if (G('olMil').textContent !== m) G('olMil').textContent = m; if (mil === 1) G('olMilS').textContent = t('Kapıda! Acele et.', 'It is here! Hurry.'); G('olGirB').classList.toggle('gor', g > 1900); p.u = 1300 * cl(g / 12000, 0, 1); if (ts - p.bip > (mil > 12 ? 2400 : 1300)) { p.bip = ts; bip(p.id === 'deprem' ? [60, 40, 90] : [50, 50, 50]); } }
      else { p.u += dt * .9; const a = K().av(); if (g > 700 && (g > 3200 || Math.hypot(a.x - a.tx, a.y - a.ty) < 6)) return sinema(); }
      ciz(p, Math.min(p.u, 2400), dt);
    } catch (e) { hataKaydi(e, 'olay-uyari'); return sinema(); }
    requestAnimationFrame(uyariKare);
  }
  const iptal = () => { const p = perde; perde = null; if (p.ses) p.ses(); p.d.remove(); const kol = G('kolEkran'); if (kol) { kol.parentNode.classList.remove('olayda'); G('kolCv').style.transform = ''; } }; // koloni kapandı: uyarı bir sonraki girişte yeniden gelir
  /* 2) düğme: kahraman koşar; sonuç burada belirlenip kaydedilir */
  function kac() {
    const p = perde; if (!p || p.asama !== 'uyari') return; if (!p.deneme) coz(p.id); p.asama = 'kos'; p.ta = performance.now(); G('olUyari').remove(); bip([40, 40, 40]);
    const iE = yer('ev'); if (iE < 0) return; const e = P(iE), a = K().av(); if (p.id === 'deprem') { __kolGit(e.x - 20, 330); return; } if (Math.abs(a.x - e.x) > 260) a.x = e.x + 260 * Math.sign(a.x - e.x); a.gir = true; __kolGit(e.x, e.y + 14);
  }
  /* 3) sinema (js/37zy3); ekran kartı desteklemiyorsa eski 2B fırtına */
  function sinema() {
    const p = perde, id = p.id, o = O(id); p.asama = 'sahne'; if (p.ses) { p.ses(); p.ses = null; } G('kolCv').style.transform = ''; const h = p.deneme ? (id === 'deprem' ? ['ev', 'bahce'] : ['bahce', 'panel']).filter(q => yer(q) >= 0) : o.son === 'hasar' ? o.tl || [o.t] : [];
    const L = (id === 'deprem' ? ['ev', 'bahce', 'kule', 'panel', 'sera'] : ['bahce', 'panel', 'kule', 'sera'].concat(h.includes('ev') ? ['ev'] : [])).filter(q => yer(q) >= 0).map(q => ({ t: q, koru: ISLI(id) && !!o.hz[q], hasar: h.includes(q) }));
    if (window.olSinema && olSinema(id, { yapilar: L, koruCiz, bitti: bitir })) return; p.t0 = performance.now(); p.son = 0; p.ses = ses(id); G('olSoz').style.display = ''; __kolSakla(id !== 'deprem'); requestAnimationFrame(kare);
  }
  function kare() {
    const p = perde; if (!p) return; const u = performance.now() - p.t0, dt = Math.min(50, u - p.son); p.son = u; p.u = u; if (u >= SURE || !acikMi()) return bitir();
    try { ciz(p, u, dt); const s = p.d.querySelector('span'), o = O(p.id), i = u < 1800 ? SOZ[p.id][0] : u < 4200 ? SOZ[p.id][1] : u < 8000 ? ['', ''] : o.son === 'tam' ? ['Yapılar dayanıyor!', 'The structures are holding!'] : [YAP[o.t][0] + ' zarar gördü!', YAP[o.t][1] + ' is damaged!'], m = t(i[0], i[1]); if (s.textContent !== m) s.textContent = m; sahneGez(p, u, o); } catch (e) { hataKaydi(e, 'olay-kare'); return bitir(); }
    requestAnimationFrame(kare);
  }
  /* kahraman eve girer, kamera yapıların önünden geçer, hasar varsa orada durur */
  function sahneGez(p, u, o) {
    const a = K().av(), iE = yer('ev'); if (iE < 0) return; const e = P(iE);
    if (u < 4000) { if (p.id !== 'deprem' && (u > 3400 || Math.hypot(a.x - a.tx, a.y - a.ty) < 6)) __kolSakla(true); return; }
    __kolSakla(p.id !== 'deprem'); const L = plots().map((q, i) => q && q.born ? P(i).x : 0), uc = o.son === 'hasar' ? P(yer(o.t)).x : Math.max(e.x, ...L), k = o.son === 'hasar' ? yum(cl((u - 4000) / 3000, 0, 1)) : u < 8000 ? yum(cl((u - 4000) / 3600, 0, 1)) : yum(1 - cl((u - 8400) / 2800, 0, 1)); a.x = a.tx = e.x + (uc - e.x) * k; a.y = a.ty = 300; a.yur = 0;
    if (o.son === 'hasar' && u > 7800 && !p.kir) { p.kir = u; kir(p.id); try { muzikMotoru.efektCal('alarm'); muzikMotoru.titret([90, 40, 120]); } catch (er) { hataKaydi(er, 'olay-kir-ses'); } }
  }
  function ciz(p, u, dt) {
    const { x, W, H, N, id } = p, gir = yum(cl(u / 2500, 0, 1)), cik = 1 - yum(cl((u - 10200) / 1700, 0, 1)), g = gir * cik, sy = dt / 1000 * (sade() ? .35 : 1); x.clearRect(0, 0, W, H);
    if (id === 'kum') {
      const on = -W * .6 + gir * W * 1.9, L = x.createLinearGradient(on - W * 1.3, 0, on, 0); L.addColorStop(0, `rgba(176,104,52,${.52 * cik})`); L.addColorStop(.75, `rgba(196,122,64,${.6 * cik})`); L.addColorStop(1, 'rgba(210,140,80,0)'); x.fillStyle = L; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 5; i++) { const bx = ((i * .27 + u / 5200) % 1.4 - .2) * W, by = H * (.3 + i * .13), r = W * (.34 + i * .05), q = x.createRadialGradient(bx, by, 4, bx, by, r); q.addColorStop(0, `rgba(222,154,92,${.26 * g})`); q.addColorStop(1, 'rgba(222,154,92,0)'); x.fillStyle = q; x.fillRect(0, 0, W, H); }
      x.lineCap = 'round'; N.forEach(n => { n.x += n.h * sy * 1.5; n.y += .03 * sy; if (n.x > 1.1) { n.x = -.15; n.y = Math.random(); } x.strokeStyle = `rgba(${n.r > .5 ? '255,214,160' : '120,64,30'},${.55 * g * n.h})`; x.lineWidth = .7 + n.r * 1.7; x.beginPath(); x.moveTo(n.x * W, n.y * H); x.lineTo(n.x * W - 18 - 40 * n.h, n.y * H - 3); x.stroke(); });
    } else if (id === 'gece') {
      x.fillStyle = `rgba(8,22,70,${.34 * g})`; x.fillRect(0, 0, W, H); const v = x.createRadialGradient(W / 2, H * .5, H * .25, W / 2, H * .5, H * .66); v.addColorStop(0, 'rgba(210,238,255,0)'); v.addColorStop(1, `rgba(214,240,255,${.6 * g})`); x.fillStyle = v; x.fillRect(0, 0, W, H);
      N.forEach(n => { n.y += n.h * sy * .16; n.x += Math.sin(u / 900 + n.r * 9) * sy * .05; if (n.y > 1.05) { n.y = -.05; n.x = Math.random(); } x.fillStyle = `rgba(236,248,255,${.85 * g * n.h})`; x.beginPath(); x.arc(n.x * W, n.y * H, .8 + n.r * 2.2, 0, 7); x.fill(); });
x.strokeStyle = `rgba(236,248,255,${.4 * g})`; x.lineWidth = 1; for (let i = 0; i < 22; i++) { const sol = i % 2, kx = sol ? W : 0, ky = H * ((i * 43) % 100) / 100, a0 = (sol ? Math.PI : 0) + (((i * 29) % 10) - 4.5) * .09, b = (16 + (i * 37) % 34) * gir, cx = Math.cos(a0), cy = Math.sin(a0); x.beginPath(); x.moveTo(kx, ky); x.lineTo(kx + cx * b, ky + cy * b); for (let j = 1; j < 5; j++) { const q = b * j / 5, w = (b - q) * .38; [-1, 1].forEach(m => { x.moveTo(kx + cx * q, ky + cy * q); x.lineTo(kx + cx * q + Math.cos(a0 + m * .9) * w, ky + cy * q + Math.sin(a0 + m * .9) * w); }); } x.stroke(); } // buz çiçekleri
    } else if (id === 'deprem') {
      x.fillStyle = `rgba(150,92,58,${.30 * g})`; x.fillRect(0, 0, W, H); N.forEach(n => { n.y -= n.h * sy * .12; if (n.y < .35) { n.y = 1.05; n.x = Math.random(); } x.fillStyle = `rgba(214,150,104,${.20 * g * n.h})`; x.beginPath(); x.arc(n.x * W, n.y * H, 10 + n.r * 26, 0, 7); x.fill(); });
    } else {
      const L = x.createLinearGradient(0, 0, 0, H); L.addColorStop(0, `rgba(38,52,14,${.8 * g})`); L.addColorStop(.5, `rgba(96,122,24,${.36 * g})`); L.addColorStop(1, `rgba(70,96,18,${.42 * g})`); x.fillStyle = L; x.fillRect(0, 0, W, H);
      x.lineCap = 'round'; N.forEach(n => { n.y += (1.1 + n.h) * sy * 1.1; n.x -= .1 * sy; if (n.y > 1.05) { n.y = -.1; n.x = Math.random() * 1.15; } x.strokeStyle = `rgba(206,255,92,${.62 * g * n.h})`; x.lineWidth = 1 + n.r; x.beginPath(); x.moveTo(n.x * W, n.y * H); x.lineTo(n.x * W + 3, n.y * H - 14 - 14 * n.h); x.stroke(); });
      for (let i = 0; i < 16; i++) { const f = ((u / 700 + i * .37) % 1), sx = ((i * 61.7) % 100) / 100 * W, yy = H * (.55 + ((i * 29.3) % 30) / 100); x.strokeStyle = `rgba(222,255,140,${.7 * (1 - f) * g})`; x.lineWidth = 1.2; x.beginPath(); x.ellipse(sx, yy, 3 + 11 * f, 1.5 + 4 * f, 0, 0, 7); x.stroke(); x.fillStyle = `rgba(230,250,200,${.13 * (1 - f) * g})`; x.beginPath(); x.arc(sx, yy - 26 * f, 6 + 12 * f, 0, 7); x.fill(); }
    }
    if (p.kir) { const f = 1 - cl((u - p.kir) / 450, 0, 1); if (f > 0) { x.fillStyle = `rgba(255,240,220,${.7 * f})`; x.fillRect(0, 0, W, H); } }
    const c = G('kolCv'), sars = sade() ? 0 : ((id === 'kum' ? 2.2 : id === 'deprem' ? 7 : 0) + (p.kir && u - p.kir < 700 ? 6 : 0)) * g; c.style.transform = sars ? `scale(1.02) translate(${(Math.random() - .5) * sars}px,${(Math.random() - .5) * sars}px)` : '';
  }
  function bitir() {
    const p = perde; if (!p) return; perde = null; if (p.ses) p.ses(); p.d.remove(); const kol = G('kolEkran'); if (kol) { kol.parentNode.classList.remove('olayda'); G('kolCv').style.transform = ''; } if (!p.deneme) kir(p.id);
    const iE = yer('ev'); try { const a = K().av(); a.gir = false; if (iE >= 0) { a.x = a.tx = P(iE).x; a.y = P(iE).y + 18; a.ty = P(iE).y + 34; } __kolSakla(false); } catch (e) { hataKaydi(e, 'olay-bitir'); }
    /* 4) kolonide: iz ortaya çıkar (depremde yer gözünün önünde yarılır), sonra sonuç kartı */
    if (p.deneme) den = { id: p.id, h: p.id === 'gece' ? [] : p.id === 'deprem' ? ['ev', 'bahce'] : ['bahce', 'panel'] };
    izT = performance.now(); izId = p.id; izBit = izT + (p.id === 'deprem' ? 4200 : 2000); if (acikMi()) { if (p.id === 'deprem') sarsinti(); setTimeout(() => { if (acikMi() && !p.deneme && O(p.id).gos) sonuc(p.id); }, izBit - izT); }
  }

  let izBit = 0;
  function sarsinti() {
    const s = ses('deprem'), T = performance.now(); try { muzikMotoru.efektCal('alarm'); muzikMotoru.titret([200, 40, 400, 40, 500, 40, 500, 60, 300, 80, 150]); } catch (e) { hataKaydi(e, 'olay-sarsinti'); }
    const kare = () => { const u = performance.now() - T, c = G('kolCv'); if (!c) return; if (u > 3100 || !acikMi()) { c.style.transform = ''; if (s) s(); return; } const g = (sade() ? 0 : 9) * Math.min(1, u / 400) * (1 - yum(cl((u - 2100) / 1000, 0, 1))); c.style.transform = `scale(1.03) translate(${(Math.random() - .5) * g}px,${(Math.random() - .5) * g}px)`; requestAnimationFrame(kare); }; requestAnimationFrame(kare);
  }

  /* ---------- sonuç ---------- */
  const resim119 = () => '<canvas id="olTuval" width="264" height="224"></canvas>';
  const ELX = (tur, n) => ZORLUK.yukselt[tur].el.map(q => `<span><i style="${blokStil(q)}"></i></span>`).join('');
  function kart(o) {
    const e = document.createElement('div'); e.id = 'olKart'; e.setAttribute('role', 'dialog'); e.innerHTML = `<div>${o.resim || ''}<b>${o.bas}</b><p>${o.soz}</p>${o.ic || ''}<button type="button" class="btn-pri">${o.dg || t('Tamam', 'OK')}</button></div>`; G('kolEkran').parentNode.appendChild(e);
    e.querySelector('button').onclick = () => { e.remove(); cip(); if (o.fn) { try { o.fn(); } catch (er) { hataKaydi(er, 'olay-kart'); } } };
    const c = G('olTuval'); if (c) { const x = c.getContext('2d'); if (o.kask) kaskCiz(x, 126, 190, 5.6); else kayaCiz(x, 132, 200, 3.4, 0, 1); }
  }
  window.olKartKapat = () => { const b = document.querySelector('#olKart button'); if (b) b.click(); };
  function sonuc(id, cozuldu) {
    const o = O(id); o.gos = 0; if (!cozuldu && (o.son === 'tam' || id === 'deprem')) oyunDurumu.altin += Z[id].altin; v3Yaz();
    const sonra = fn => { if (id !== 'gece') return; kart({ fn, kask: 1, resim: resim119(), bas: t('Pin kaskı tanıdı', 'Pin knows the helmet'), soz: t('“Bu kask Şafak-3 ekibinin. Beni burada bırakıp gittiler.”', '“This helmet is from the Dawn-3 crew. They left me here.”') }); };
    const donKart = () => kart({ fn: () => sonra(), bas: t('Kolonin buz tuttu', 'Your colony is frozen'), soz: t(`Yapıların ${Z.gece.don} bölüm çalışmaz. Çözülünce hasara bakarız.`, `Structures stop for ${Z.gece.don} levels. We check the damage after the thaw.`) });
    const hasarKart = () => { const L = o.tl || [o.t], i = yer(o.t), adl = k => L.map((q, n) => n ? YAP[q][k].charAt(0).toLocaleLowerCase(k ? 'en' : 'tr') + YAP[q][k].slice(1) : YAP[q][k]).join(k ? ' and ' : ' ve '); kart({ bas: t(`${id === 'gece' ? 'Buz çözüldü. ' : ''}${adl(0)} hasarlı`, `${adl(1)} ${L.length > 1 ? 'are' : 'is'} damaged`), soz: t('Elementle onar. Başka kaybın yok.', 'Repair with elements. Nothing else is lost.'), ic: L.map(q => `<div class="olEl">${ELX(q, Z.onarim)}</div>`).join(''), dg: t('Onarmaya git', 'Go repair'), fn: () => { if (i >= 0) yapiAc(i); } }); };
    if (cozuldu) return hasarKart();
    const dep = id === 'deprem';
    if (o.son === 'tam' || dep) { odulSahne({ bas: dep ? t('Depremi atlattın!', 'You survived the quake!') : t('Tek çizik yok!', 'Not a scratch!'), soz: dep ? t('Geçmiş olsun, komutan.', 'Glad you are safe, commander.') : id === 'gece' ? t(`Yapıların ${Z.gece.don} bölüm buzda kalacak.`, `Structures stay frozen for ${Z.gece.don} levels.`) : t(`Kolonin dayandı.`, 'Your colony held out.'), liste: [{ tur: 'altin', n: Z[id].altin }] }); const iv = setInterval(() => { if (G('odulEkran') || odulAcik()) return; clearInterval(iv); if (acikMi()) dep ? hasarKart() : sonra(); }, 250); }
    else if (id === 'gece') donKart(); else hasarKart();
    cip(); try { __kolYenile(); } catch (e) { hataKaydi(e, 'olay-sonuc'); }
  }
  /* bekçi: koloni açık ve boştayken vakti gelen olay başlar; yarım kalan sonuç gösterilir */
  let bos = 0;
  setInterval(() => { try { isle(); if (!acikMi()) { bos = 0; return; } cip(); if (perde || !bosta()) { bos = 0; return; } if (++bos < 3 || performance.now() < izBit) return; { const o = O('gece'); if (o.bk && !o.gos && !donKalan()) { const n = o.bk; o.bk = 0; v3Yaz(); cip(); bos = 0; if (n === 1) { kir('gece'); return sonuc('gece', 1); } pinBildir(t('Buz çözüldü. Yapıların çalışıyor.', 'The ice has thawed. Your structures work again.'), 'ol-cozul'); return; } } const g = SIRA.find(id => O(id).gos); if (g) { kir(g); return sonuc(g); } const id = vakti(); if (id) { bos = 0; baslat(id); } } catch (e) { hataKaydi(e, 'olay-bekci'); } }, 600);

  /* ---------- asit önleyici (element dolabı) ve hedef elementler ---------- */
  __bil.TARIF['H+Na+O'] = { ad: ['Asit önleyici', 'Acid guard'], yer: ['Yapılarına sür', 'For your structures'], b: Z.asit.haber, gizli: () => suan() !== 'asit', dolu: () => !!D().asitUr, sonra: 'olSur()' /* üretilince satırın düğmesi */, f: () => { if (D().asitUr) return 'dolu'; D().asitUr = 1; } };
  window.olSur = () => { evIcKapat(); setTimeout(olGit, 500); };
  /* eksik malzeme madende hedef olur: asit önleyici ya da fırtına onarımı. Yükseltme takvimi ve maden malzemesi bölümleri değişmez */
  const _bes = bolumElSec;
  bolumElSec = function (b) {
    const var_ = !!bolumEl[b], e = _bes(b); if (var_ || e._ol || window.__duel) return e; e._ol = 1;
    try { if ((e._yuk && e._yuk.plan) || ZORLUK.malzeme && Object.values(ZORLUK.malzeme).some(m => m.b === b) || e._yeni) return e; const d = window.__evIc ? __evIc.E().dolap : {}; let ist = null, yk = 0;
      if (suan() === 'asit' && !D().asitUr && ['H', 'Na', 'O'].some(q => !(d[q] > 0))) ist = ['H', 'Na', 'O'].sort((p, q) => (d[p] || 0) - (d[q] || 0)).slice(0, 2);
      else if (suan() === 'deprem' && !evMal()) { ist = ZORLUK.yukselt.ev.el.slice(); yk = 1; }
      else { const h = plots().find(q => q && q.born && q.hasar === 2); if (h && ZORLUK.yukselt[h.t].el.some(q => (d[q] || 0) < Z.onarim)) { ist = ZORLUK.yukselt[h.t].el.slice(); yk = 1; } }
      if (!ist || ist.every(q => e.cift.includes(q))) return e; const es = e.cift, dis = TUM_EL.filter(q => !ist.includes(q) && !es.includes(q)); let i = 0; e.havuz = e.havuz.map(q => q === es[0] ? ist[0] : q === es[1] ? ist[1] : ist.includes(q) ? dis[i++ % dis.length] : q); e.cift = ist; e._tohum = yk ? 'onarim' : 'asit'; e._mlz = e._yuk = e._yeni = undefined;
    } catch (x) { hataKaydi(x, 'olay-hedef'); } return e;
  };
  /* yalnız test sitesi: ?olay=kum|gece|asit|deprem → olayı hemen gösterir; kayda, altına, yapılara dokunmaz */
  { const m = /[?&]olay=(kum|gece|asit|deprem)\b/.exec(location.search); if (m && /(github\.io|^localhost$|^127\.0\.0\.1$)/.test(location.hostname) && !window.Capacitor) { let n = 0; const iv = setInterval(() => { try { if (oyunDurumu.aktifEkran !== 'splash' || (G('ekranIntro') && getComputedStyle(G('ekranIntro')).display !== 'none')) return; if (yer('ev') < 0) { clearInterval(iv); return toastGoster('Önce koloniye bir kez gir', 'amber'); } if (!acikMi()) kolonAc(); if (perde || !bosta()) return; if (++n < 3) return; clearInterval(iv); baslat(m[1], 1); } catch (e) { hataKaydi(e, 'olay-deneme'); } }, 500); } }
  window.__olTest = { kac, D, O, suan, vakti, hazir, hedefler, yap, bitir, perde: () => perde, isle, KASK, KAYA, kaskAl, kayaBak };
})();
