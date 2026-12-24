/* ColoniX — v14: gezegen haritası, arkadaş düellosu, element kartları
   Klasik betik: tüm js/*.js dosyaları index.html'deki sırayla TEK ortak kapsamda çalışır (modül değil). */
/* =====================================================================
   v14 — Gezegen haritası, arkadaş düellosu, element kartları
   ===================================================================== */
(function () {
  const $i = id => document.getElementById(id);
  const tile = (e, s, dim) => { const q = ELEMENTLER[e] || ELEMENTLER.O; return `<span class="tile" style="width:${s}px;height:${s}px;font-size:${Math.round(s * .43)}px;${dim ? 'background:var(--panel2);color:var(--mute)' : blokStil(e)};flex:none${dim ? ';opacity:.55' : ''}"><small style="font-size:${s > 50 ? 10 : 7}px;left:${s > 50 ? 6 : 3}px;top:${s > 50 ? 4 : 1}px">${TUM_EL.indexOf(e) + 1}</small>${dim ? '?' : (q.simge || e)}</span>`; };
  const kutu = (id, html, z) => { let o = $i(id); if (!o) { o = document.createElement('div'); o.id = id; document.body.appendChild(o); } o.style.cssText = `position:fixed;inset:0;z-index:${z || 9000};display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(13,18,32,.88)`; o.innerHTML = html; o.onclick = e => { if (e.target === o) o.remove(); }; return o; };

  /* ---------- 6) GEZEGEN HARİTASI ---------- */
  const KB = 10;
  window.mapTik = function (n) {
    const b = oyunDurumu.bolumNo;
    if (n > b) { try { muzikMotoru.titret(30); } catch (e) { hataKaydi(e); } return toastGoster(`Kilitli: önce Bölüm ${b}'i bitir`, 'amber'); }
    if (n !== b) { oyunDurumu.bolumNo = n; oyunDurumu.gezegenIdx = (Math.floor((n - 1) / 1)) % GEZEGENLER.length; try { ayarlariYaz(muzikMotoru.ayarlar); } catch (e) { hataKaydi(e); } toastGoster(`Bölüm ${n} seçildi`, 'emerald'); }
    navGit('ana'); oynaBasla();
  };
  function haritaHtml() {
    const b = oyunDurumu.bolumNo, ch = Math.floor((b - 1) / KB), son = ch + 1, nG = GEZEGENLER.length;
    let out = `<div class="h2" style="text-align:center">Gezegen haritası</div><div class="sub" style="text-align:center;margin-bottom:12px">Bölüm ${b} • ${window.zorlukAd ? zorlukAd(b) : ''}. İstediğin bölüme dokun. Her yeni gezegen kolonine arsa açar.</div>`;
    for (let c = son; c >= 0; c--) {
      const g = GEZEGENLER[c % nG], ad = g.ad + (c >= nG ? ' ' + ['II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][Math.min(8, Math.floor(c / nG) - 1)] : ''), a = c * KB + 1, z = (c + 1) * KB, kilit = a > b;
      const biten = Math.max(0, Math.min(KB, b - a));
      const W = 100, H = KB * 17 + 14; let pts = [], nodes = '';
      for (let i = 0; i < KB; i++) {
        const n = a + i, x = 50 + 27 * Math.sin(i * 1.15), y = H - 16 - i * 17; pts.push(x + ',' + y);
        const done = n < b, cur = n === b, last = i === KB - 1, r = last ? 7.4 : 6;
        const fill = done ? 'var(--ion)' : cur ? 'var(--sun)' : 'var(--panel2)', txt = done || cur ? '#0D1220' : 'var(--mute)', st = cur ? 'var(--star)' : last ? 'var(--neb)' : 'var(--line)';
        nodes += `<g onclick="mapTik(${n})" style="cursor:pointer" ${cur ? 'id="mapNow"' : ''}>${cur ? `<circle cx="${x}" cy="${y}" r="${r + 1.5}" style="fill:none;stroke:var(--sun)" stroke-width="1"><animate attributeName="r" values="${r + 1};${r + 4.5};${r + 1}" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0;1" dur="1.8s" repeatCount="indefinite"/></circle>` : ''}<circle cx="${x}" cy="${y}" r="${r}" style="fill:${fill};stroke:${st}" stroke-width="${cur || last ? 1.4 : .8}"/><text x="${x}" y="${y + 1.9}" text-anchor="middle" style="fill:${txt};font:700 ${last ? 5.4 : 5}px Unbounded,sans-serif">${done ? '✓' : n}</text></g>`;
      }
      out += `<div style="margin:6px 0 24px;${''}"><div class="card" style="display:flex;align-items:center;gap:12px;margin:0 0 4px;padding:10px"><svg width="46" height="46" viewBox="0 0 46 46"><defs><radialGradient id="gp${c}" cx=".35" cy=".3"><stop offset="0" stop-color="${g.ikincilRenk}"/><stop offset="1" stop-color="${g.anaRenk}"/></radialGradient></defs><circle cx="23" cy="23" r="15" fill="url(#gp${c})"/><ellipse cx="23" cy="23" rx="21" ry="5" fill="none" stroke="#EFE9DA" stroke-opacity=".5" stroke-width="1" transform="rotate(-18 23 23)"/></svg><div style="flex:1;min-width:0"><b>${ad}</b><div class="sub">Bölüm ${a}-${z} • ${biten + '/' + KB + ' tamam'}</div></div></div><svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block"><polyline points="${pts.join(' ')}" fill="none" style="stroke:var(--line)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 3"/>${nodes}</svg></div>`;
    }
    return out;
  }

  /* ---------- 3) ELEMENT KARTLARI ---------- */
  const OZ = { H: 'Evrenin en bol elementi. Güneş\'in enerjisi hidrojenin helyuma dönüşmesinden gelir.', He: 'Dünya\'da bulunmadan önce Güneş\'te keşfedildi. Adı Yunanca "güneş" sözcüğünden gelir.', Li: 'Metallerin en hafifidir. Telefon ve araç pillerinde kullanılır.', Be: 'Çelikten sert ve hafiftir. James Webb teleskobunun aynaları berilyumdur.', B: 'Türkiye dünyanın en büyük bor rezervlerine sahiptir. Cam ve temizlik ürünlerinde kullanılır.', C: 'Elmas ve kurşun kalemin ucu aynı elementtir. Yaşamın temelidir.', N: 'Havanın yaklaşık yüzde 78\'i azottur.', O: 'Havanın yaklaşık yüzde 21\'i. Solunum ve yanma için gerekli.', F: 'En tepkimeye yatkın elementtir. Diş macunlarında florür olarak bulunur.', Ne: 'Neon tabelaların kırmızı-turuncu ışığını verir.', Na: 'Suyla şiddetle tepkimeye girer. Sofra tuzunun yarısıdır.', Mg: 'Yanarken göz alıcı beyaz ışık verir. Bitkilerde klorofilin merkezindedir.', Al: 'Yer kabuğunun en bol metalidir. Geri dönüşümü, yeni üretime göre çok daha az enerji harcar.', Si: 'Yer kabuğunun en bol ikinci elementi. Bilgisayar çiplerinin ve güneş panellerinin temeli.', P: 'DNA\'da ve hücrenin enerji molekülü ATP\'de bulunur.', S: 'Volkanların çevresinde sarı kristaller oluşturur. Kibritte kullanılır.', Cl: 'İçme suyunu temizler. Sofra tuzunun diğer yarısıdır.', Ar: 'Havadaki üçüncü bol gazdır. Adı Yunanca "tembel" demektir, çünkü neredeyse hiç tepkimeye girmez.', K: 'Muzda bulunur. Kalbin ve sinirlerin çalışması için gerekli.', Ca: 'Kemiklerin ve dişlerin ana maddesi.', Ti: 'Çelik kadar sağlam ama çok daha hafiftir. Uçaklarda ve kemik implantlarında kullanılır.', Fe: 'Kandaki hemoglobinde oksijen taşır. Dünya\'nın çekirdeğinin ana maddesidir.', Cu: 'İnsanlığın en eski kullandığı metallerden biri. Elektriği çok iyi iletir.', Zn: 'Çeliği paslanmadan korumak için kaplamada kullanılır.', Ga: 'Elde erir. Erime noktası yaklaşık 30 derecedir.', Br: 'Oda sıcaklığında sıvı olan iki elementten biridir. Diğeri cıvadır.', Tc: 'Laboratuvarda üretilen ilk elementtir.', Ag: 'Elektriği ve ısıyı en iyi ileten metaldir.', Sn: 'Teneke kutuların kaplamasıdır. Bakırla birleşince bronzu oluşturur.', I: 'Tiroit bezi için gereklidir. İyotlu tuzda bulunur.', Xe: 'Uzay araçlarının iyon motorlarında yakıt olarak kullanılır.', Cs: 'Saniye, sezyum atomunun titreşimiyle tanımlanır. Atom saatlerinin kalbidir.', W: 'Tüm metaller içinde en yüksek erime noktasına sahiptir. 3.422 derece.', Pt: 'Altından bile nadirdir. Araç egzozlarındaki katalitik dönüştürücülerde bulunur.', Au: 'Paslanmaz. İnsanlık tarihi boyunca değerli sayıldı.', Hg: 'Oda sıcaklığında sıvı olan tek metaldir.', Pb: 'Eskiden boru ve boyada kullanılırdı. Zehirli olduğu için artık çoğu yerde yasak.', Po: 'Marie Curie, ülkesi Polonya\'nın adını bu elemente verdi.', Ra: 'Marie ve Pierre Curie tarafından keşfedildi.', U: 'Nükleer santrallerde yakıt olarak kullanılır.', Og: 'Adını fizikçi Yuri Oganessian\'dan alan, laboratuvarda üretilen en ağır element.' , Sc: 'Adını İskandinavya\'dan alır. Spor ekipmanlarında ve havacılıkta hafif alaşımlarda kullanılır.', V: 'Çeliği sertleştirir. Araç yaylarında ve aletlerde bulunur.', Cr: 'Paslanmaz çeliğe parlaklığını verir. Krom kaplama bu elementtir.', Mn: 'Çeliği sertleştirir ve pillerde kullanılır.', Co: 'Kobalt mavisi adıyla camlara ve seramiklere mavi renk verir. Pillerde kullanılır.', Ni: 'Madeni paralarda ve paslanmaz çelikte bulunur.', Ge: 'İlk transistörler germanyumdan yapıldı. Adını Almanya\'dan alır.', As: 'Eskiden zehir olarak kullanıldı. Bugün yarı iletkenlerde kullanılır.', Se: 'Adını Ay\'dan alır (Yunanca "selene"). Güneş pillerinde kullanılır.', Kr: 'Adı Yunanca "gizli" demektir. Soy gazdır.', Rb: 'Adı Latince "koyu kırmızı" sözcüğünden gelir. Alevde mor renk verir.', Sr: 'Havai fişeklere kırmızı rengini verir.', Zr: 'Nükleer reaktörlerde yakıt kılıfı olarak kullanılır.', Pd: 'Araç egzozlarındaki katalitik dönüştürücülerde kullanılır.', Cd: 'Eski şarj edilebilir pillerde kullanılırdı. Zehirlidir.', Ba: 'Havai fişeklere yeşil rengini verir. Midenin röntgen görüntülemesinde kullanılır.', Ce: 'Çakmak taşlarında bulunur.', Nd: 'Dünyanın en güçlü kalıcı mıknatıslarında kullanılır.', Eu: 'Adını Avrupa kıtasından alır. Euro banknotlarındaki güvenlik mürekkebinde kullanılır.', Gd: 'MR görüntülemede kontrast maddesi olarak kullanılır.', Rn: 'Radyoaktif bir gazdır. Kapalı bodrum katlarında birikebilir.', Fr: 'Adını Fransa\'dan alır. Doğada en nadir elementlerden biridir.', Th: 'Adını İskandinav gök gürültüsü tanrısı Thor\'dan alır.', Np: 'Adını Neptün gezegeninden alır.', Pu: 'Adını Plüton\'dan alır.', Am: 'Duman dedektörlerinin içinde çok az miktarda bulunur.', Cm: 'Adını Marie ve Pierre Curie\'den alır.', Fm: 'Adını fizikçi Enrico Fermi\'den alır.', Es: 'Adını Albert Einstein\'dan alır.', Md: 'Adını periyodik tablonun mucidi Mendeleyev\'den alır.', No: 'Adını Alfred Nobel\'den alır.', Rf: 'Adını Ernest Rutherford\'dan alır.', Db: 'Adını Rusya\'daki Dubna kentinden alır.', Sg: 'Adını Glenn Seaborg\'dan alır. Yaşarken adı bir elemente verilen ilk bilim insanlarından biridir.', Bh: 'Adını Niels Bohr\'dan alır.', Mt: 'Adını fizikçi Lise Meitner\'den alır.', Ds: 'Adını Almanya\'daki Darmstadt kentinden alır.', Rg: 'Adını X ışınlarını keşfeden Wilhelm Röntgen\'den alır.', Cn: 'Adını Nikolay Kopernik\'ten alır.', Nh: 'Adını Japonya\'dan alır (Japonca "Nihon").', Fl: 'Adını Rusya\'daki Flerov Nükleer Araştırma Laboratuvarı\'ndan alır.', Mc: 'Adını Moskova bölgesinden alır.', Lv: 'Adını ABD\'deki Livermore Laboratuvarı\'ndan alır.', Ts: 'Adını ABD\'nin Tennessee eyaletinden alır.'};
  window.__elOz = OZ; // Pin'in element bilgisi
  const dizi = (...a) => new Set(a);
  const ALKALI = dizi(3, 11, 19, 37, 55, 87), TOPRAK = dizi(4, 12, 20, 38, 56, 88), SOY = dizi(2, 10, 18, 36, 54, 86, 118), HALOJEN = dizi(9, 17, 35, 53, 85, 117), YARI = dizi(5, 14, 32, 33, 51, 52), AMETAL = dizi(1, 6, 7, 8, 15, 16, 34), ZAYIF = dizi(13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116);
  const aile = z => z > 118 ? 'Kozmik element' : ALKALI.has(z) ? 'Alkali metal' : TOPRAK.has(z) ? 'Toprak alkali metal' : SOY.has(z) ? 'Soy gaz' : HALOJEN.has(z) ? 'Halojen' : YARI.has(z) ? 'Yarı metal' : AMETAL.has(z) ? 'Ametal' : z >= 57 && z <= 71 ? 'Lantanit' : z >= 89 && z <= 103 ? 'Aktinit' : ZAYIF.has(z) ? 'Zayıf metal' : 'Geçiş metali';
  window.__aile = aile;
  const periyot = z => z > 118 ? 8 : z <= 2 ? 1 : z <= 10 ? 2 : z <= 18 ? 3 : z <= 36 ? 4 : z <= 54 ? 5 : z <= 86 ? 6 : 7;
  const GAZ = dizi(1, 2, 7, 8, 9, 10, 17, 18, 36, 54, 86), SIVI = dizi(35, 80);
  const hal = z => GAZ.has(z) ? 'Gaz' : SIVI.has(z) ? 'Sıvı' : (z <= 84 || (z >= 88 && z <= 103)) ? 'Katı' : 'Bilinmiyor';
  window.elementKartiAc = function (s) {
    const e = ELEMENTLER[s], z = TUM_EL.indexOf(s) + 1, ok = v3.kesif.includes(s);
    const sat = (a, b) => `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)"><span class="sub">${a}</span><b>${b}</b></div>`;
    kutu('kartKutu', `<div class="card" style="width:100%;max-width:340px;margin:0;text-align:center"><div style="display:flex;justify-content:center;margin-bottom:10px">${tile(s, 92, !ok)}</div><div class="h2" style="margin:0 0 4px">${ok ? e.ad : 'Henüz keşfedilmedi'}</div>${sat('Atom numarası', z)}${sat('Aile', aile(z))}${sat('Periyot', periyot(z))}${ok ? sat('Oda sıcaklığında', hal(z)) : ''}<div style="margin:12px 0;color:var(--star);line-height:1.45;font-size:14px">${ok ? (OZ[s] || 'Bu elementin hikâyesi yakında eklenecek.') : 'Bu elementi oynarken bulduğunda kartı açılır.'}</div><button class="btn-sec" style="width:100%" onclick="document.getElementById('kartKutu').remove()">Kapat</button></div>`);
  };
  function elementPaneli() {
    const n = v3.kesif.length;
    return `<div class="h2" style="text-align:center">Element koleksiyonu ${n}/${TUM_EL.length}</div><div class="sub" style="text-align:center;margin-bottom:10px">Bir elemente dokunarak kartını aç.</div><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px">${TUM_EL.map(s => { const ok = v3.kesif.includes(s); return `<button type="button" onclick="elementKartiAc('${s}')" style="padding:0;border:0;background:none;cursor:pointer;aspect-ratio:1;display:block">${tile(s, 48, !ok).replace('width:48px;height:48px', 'width:100%;height:100%')}</button>`; }).join('')}</div>` + (window.__bilesikHtml ? window.__bilesikHtml() : '');
  }

  /* ---------- 7) ARKADAŞ DÜELLOSU ---------- */
  const m32 = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = s => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const DSN = 99999; // süre sınırı yok: kronometre ileri sayar, tahta dolana kadar rekor denemesi
  hedefKanca('duello-hedefleri', _akt => function () {
    const r = _akt.apply(this, arguments), D = window.__duel; if (!D) return r;
    r.hedefler = {}; D.hedef.forEach(e => { r.hedefler[e] = 999999; });
    r.gezegen = Object.assign({}, r.gezegen, { sure: DSN, hedefCifti: D.hedef.slice(), havuz: D.havuz, ad: 'Düello' });
    return r;
  });
  /* zorluk aşaması (ZORLUK.duello.asama): yeni parça üretilirken, geçen süreye göre hedef ve yabancı sayısı artar */
  function duelAsama(D) {
    const A = ZORLUK.duello.asama, dk = (D.gecen || 0) / 60; let i = 0; while (i + 1 < A.length && dk >= A[i + 1][0]) i++;
    if (i === D.asama) return; const [, h, y, pay] = A[i], eski = D.hedef ? D.hedef.length : h; D.asama = i;
    D.hedef = D.hedefSira.slice(0, h); D.yabanci = D.yabSira.slice(0, y);
    const yab = Math.max(y, Math.round(60 * pay / 100)), hed = 60 - yab; D.havuz = [];
    for (let k = 0; k < hed; k++) D.havuz.push(D.hedef[k % h]); for (let k = 0; k < yab; k++) D.havuz.push(D.yabanci[k % y]);
    if (h > eski) { try { toastGoster(`Yeni hedef: ${D.hedef[h - 1]}`, 'emerald'); muzikMotoru.efektCal('saf'); muzikMotoru.titret([30, 20, 30]); } catch (e) { hataKaydi(e, 'duel-asama'); } }
  }
  const _po = parcaOlustur;
  parcaOlustur = function () {
    const D = window.__duel; if (!D) return _po.apply(this, arguments);
    duelAsama(D);
    if (!D.bag.length) { const k = Object.keys(SEKILLER); for (let i = k.length - 1; i > 0; i--) { const j = Math.floor(D.rng() * (i + 1)); [k[i], k[j]] = [k[j], k[i]]; } D.bag = k; }
    const tip = D.bag.pop(), matris = SEKILLER[tip].map(r => [...r]);
    return { sekilTipi: tip, matris, element: D.havuz[Math.floor(D.rng() * D.havuz.length)], x: Math.floor((SUTUN - matris[0].length) / 2), y: 0 };
  };
  kayipOnce('duello', function (neden) { // düello bitişi: normal kayıp ekranı yerine düello sonucu; hattı keser
    const D = window.__duel; if (!D || D.bitti) return;
    D.neden = neden === 'sera' ? 'sera' : 'tahta'; oyunDurumu.aktifEkran = 'duelend'; duelDevamAc(); return false;
  }, 20);
  /* tahta doldu ya da sera çöktü: en çok 4 kez reklamla kaldığı yerden devam, sonra sonuç */
  function duelDevamAc() {
    const D = window.__duel, d = oyunDurumu, Z = ZORLUK.duello, kalan = Z.reklamDevam - (D.reklam || 0);
    try { muzikMotoru.efektCal('karadelik'); muzikMotoru.titret([90, 40, 120]); } catch (e) { hataKaydi(e); }
    const g = Math.floor(D.gecen || 0), sure = Math.floor(g / 60) + ':' + String(g % 60).padStart(2, '0');
    if (kalan <= 0) return duelBitir(); // reklam hakkı bitti: sonuç
    const dg = `<button id="duelReklam" class="btn-pri" style="width:100%;font-size:18px!important" onclick="duelReklamDevam()">Reklam izle, devam et</button><div class="sub" style="margin:6px 0 12px">${kalan} hakkın var</div>`;
    kutu('duelDevam', `<div class="card" style="width:100%;max-width:340px;margin:0;text-align:center"><div class="h2" style="margin:0 0 4px">${D.neden === 'sera' ? 'Sera çöktü' : 'Tahta doldu'}</div><div class="sub">Süre ${sure}</div><div style="font:700 34px Unbounded,sans-serif;color:var(--sun);margin:6px 0 14px">${d.oyunPuan || 0}</div>${dg}<button class="btn-sec" style="width:100%" onclick="duelBitir()">Bitir</button></div>`);
    $i('duelDevam').onclick = null; // boşluğa dokununca kapanmasın
  }
  function duelSurdur() {
    const d = oyunDurumu, k = $i('duelDevam'); if (k) k.remove();
    ustYariBosalt();
    { const hs = new Set(window.__duel.hedef); d.izgara.forEach(s => s.forEach((h, c) => { if (h && !hs.has(h)) s[c] = null; })); } // yabancılar da gider: sera sıfırdan başlar, hemen yeniden çökmez
    seraSifirla();
    showScreen('game'); hudYenile(); toastGoster('Devam!', 'emerald');
  }
  window.duelReklamDevam = function () {
    const D = window.__duel; if (!D || !$i('duelDevam') || (D.reklam || 0) >= ZORLUK.duello.reklamDevam) return;
    reklamGoster('DEVAM ET', () => { if (window.__duel !== D || !$i('duelDevam')) return; D.reklam = (D.reklam || 0) + 1; duelSurdur(); }, 5);
  };
  window.duelBitir = function () {
    const D = window.__duel, k = $i('duelDevam'); if (k) k.remove(); if (!D || D.bitti) return;
    D.bitti = true; duelSonuc(oyunDurumu.oyunPuan || 0);
  };
  function duelKur(seed, rakip) {
    const rng = m32(hash(seed)), k = GERCEK_EL.slice(), pick = () => k.splice(Math.floor(rng() * k.length), 1)[0];
    const hedefSira = [pick(), pick(), pick(), pick()], yabSira = Array.from({ length: 6 }, pick); // kimlikler tohumdan: aynı kodda herkese aynı
    window.__duel = { seed, rakip, hedefSira, yabSira, rng, mtR: m32(hash(seed + ':meteor')), mtSn: ZORLUK.duello.meteor.ilk, bag: [], bitti: false, gecen: 0, reklam: 0, asama: -1 }; duelAsama(window.__duel);
  }
  /* Meteor takvimi: an ve sütun ayrı bir tohum dizisinden gelir (parça dizisi değişmez); oynama saatine (gecen) bağlı → aynı kodda iki oyuncuya aynı saniyede aynı sütuna düşer */
  window.duelMeteorSira = D => { const M = ZORLUK.duello.meteor, o = { sn: D.mtSn, sutun: Math.min(SUTUN - 1, Math.floor(D.mtR() * SUTUN)) }; D.mtSn += Math.max(M.taban, M.bas - M.azalis * (D.mtSn / 60)); return o; };
  const kod = (seed, puan) => `KT-${seed}-${puan}`;
  window.duelBaslat = function (seed, rakip) {
    document.getElementById('duelKutu') && document.getElementById('duelKutu').remove();
    duelKur(seed, rakip); navGit('ana');
    oyunuHemenBaslat();
    const d = oyunDurumu; d.kalanSure = DSN; d.kalkanHak = ZORLUK.duello.kalkan; d.karaDelikHak = ZORLUK.duello.kara; try { hudYenile(); } catch (e) { hataKaydi(e); }
  };
  window.duelSonuc = function (puan) {
    const D = window.__duel, v = (v3.v11 = v3.v11 || {});
    const kz = D.rakip != null && puan > D.rakip, ber = D.rakip != null && puan === D.rakip;
    const sn = Math.floor(D.gecen || 0), rk = v.duelRek || (v.duelRek = { puan: 0, sn: 0 }), yeniRek = puan > rk.puan; if (yeniRek) { rk.puan = puan; } if (sn > rk.sn) rk.sn = sn; delete v.duelGun; /* düello altın kazandırmaz */ try { v3Yaz(); } catch (e) { hataKaydi(e); }
    const k = kod(D.seed, puan);
    const mmss = Math.floor(sn / 60) + ':' + String(sn % 60).padStart(2, '0'), baslik = D.rakip == null ? (yeniRek ? 'Yeni rekor!' : 'Deneme bitti') : kz ? 'Kazandın' : ber ? 'Berabere' : 'Kaybettin';
    const satir = D.rakip == null ? `<div class="sub">Kodu arkadaşına gönder. Aynı parçalarla oynayıp seni geçmeye çalışsın.</div>` : `<div style="display:flex;gap:12px;justify-content:center;margin:8px 0"><div><div class="sub">Sen</div><div class="h2" style="margin:0">${puan}</div></div><div><div class="sub">Rakip</div><div class="h2" style="margin:0">${D.rakip}</div></div></div>`;
    kutu('duelSon', `<div class="card" style="width:100%;max-width:340px;margin:0;text-align:center"><div class="sub">Düello • süre ${mmss} • rekorun ${rk.puan}</div><div class="h2" style="margin:6px 0">${baslik}</div><div style="font:700 34px Unbounded,sans-serif;color:var(--sun)">${puan}</div><div class="sub" style="margin-bottom:8px">puan</div>${satir}<div style="margin:10px 0;padding:10px;border-radius:12px;background:var(--ink);font:700 15px Figtree;letter-spacing:.5px;user-select:all">${k}</div><button class="btn-pri" style="width:100%;margin-bottom:8px" onclick="duelPaylas('${k}',${puan})">Meydan oku</button><button class="btn-sec" style="width:100%" onclick="document.getElementById('duelSon').remove();window.__duel=null;showScreen('splash')">Ana sayfa</button></div>`, 9500);
  };
  window.duelPaylas = function (k, puan) {
    const metin = `ColoniX düellosu: ${puan} puan yaptım. Beni geçebilir misin? Kodu oyunda Düello bölümüne yapıştır: ${k}`;
    if (navigator.share) navigator.share({ text: metin }).catch(() => {});
    else { try { navigator.clipboard.writeText(metin).then(() => toastGoster('Mesaj kopyalandı', 'emerald'), () => toastGoster(k, 'sky')); } catch (e) { toastGoster(k, 'sky'); } }
  };
  window.duelKodGir = function () {
    const m = /KT-([A-Z0-9]{6})(?:-(\d{1,7}))?/i.exec(($i('duelGirdi') || {}).value || '');
    if (!m) return toastGoster('Kod geçersiz. Örnek: KT-AB12CD', 'rose');
    duelBaslat(m[1].toUpperCase(), m[2] != null ? +m[2] : null);
  };
  window.duelYeni = function () {
    const seed = Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, 'K'), k = 'KT-' + seed;
    kutu('duelKutu', `<div class="card" style="width:100%;max-width:340px;margin:0;text-align:center"><div class="h2" style="margin:0 0 4px">Düello kodun</div><div class="sub" style="margin-bottom:10px">Arkadaşına gönder. Aynı kodla aynı parçaları oynar.</div><div style="margin:6px 0 12px;padding:12px;border-radius:12px;background:var(--ink);font:800 22px Unbounded,sans-serif;letter-spacing:1px;color:var(--sun);user-select:all">${k}</div><button class="btn-sec" style="width:100%;margin-bottom:8px" onclick="duelKodPaylas('${k}')">Kodu paylaş</button><button class="btn-pri" style="width:100%;margin-bottom:8px" onclick="duelBaslat('${seed}',null)">Başla</button><button class="btn-sec" style="width:100%" onclick="document.getElementById('duelKutu').remove()">Vazgeç</button></div>`);
  };
  window.duelKodPaylas = function (k) {
    const metin = `ColoniX düellosuna gel! aynı parçalarla rekor denemesi yapalım. Oyunda Düello > koda katıl: ${k}`;
    if (navigator.share) navigator.share({ text: metin }).catch(() => { });
    else { try { navigator.clipboard.writeText(metin).then(() => toastGoster('Kod kopyalandı: ' + k, 'emerald'), () => toastGoster(k, 'sky')); } catch (e) { toastGoster(k, 'sky'); } }
  };
  // oyun içi kod çipi (dokununca paylaş)
  function duelCip() {
    const D = window.__duel, h = document.getElementById('hudStats'); if (!h) return;
    let c = document.getElementById('duelChip');
    h.classList.toggle('duelde', !!D); // altın gizli, puan büyük (css/tayf.css)
    if (!D) { const r = document.getElementById('duelRek'); if (c) c.remove(); if (r) r.remove(); return; }
    const k = 'KT-' + D.seed; if (!c) { c = document.createElement('button'); c.id = 'duelChip'; c.type = 'button'; c.className = 'chip'; c.style.cssText = 'margin-left:auto;border-color:var(--sun);color:var(--sun);font:800 12px Figtree,sans-serif;cursor:pointer'; c.setAttribute('data-noemoji', '1'); h.appendChild(c); }
    let r = document.getElementById('duelRek'); if (!r) { r = document.createElement('div'); r.id = 'duelRek'; r.className = 'chip'; h.insertBefore(r, c); }
    r.textContent = D.rakip != null ? `Rakip ${D.rakip}` : `Rekor ${((v3.v11 || {}).duelRek || {}).puan || 0}`;
    c.textContent = 'Kodu paylaş'; c.onclick = () => duelKodPaylas(k);
  }
  window.duelCip = duelCip;
  baslatKanca('duello-kod-cipi', ic => function () { const r = ic.apply(this, arguments); setTimeout(duelCip, 50); return r; });
  window.duelAc = function () {
    kutu('duelKutu', `<div class="card" style="width:100%;max-width:340px;margin:0"><div class="h2" style="margin:0 0 4px;text-align:center">Arkadaş düellosu</div><div class="sub" style="text-align:center;margin-bottom:12px">Tahta dolarsa ya da sera çökerse oyun biter. En çok puan yapan kazanır.</div><div class="duelPu"><span>Satır</span><b>${ZORLUK.duello.puan.satir}</b><span>Hedef element</span><b>+${ZORLUK.duello.puan.element}</b><span>Kombo</span><b>+${ZORLUK.duello.puan.kombo}</b><span>Meteor durdur</span><b>+${ZORLUK.duello.puan.meteor}</b></div><button class="btn-pri" style="width:100%" onclick="duelYeni()">Yeni düello başlat</button><div class="sub" style="margin:14px 0 6px;text-align:center">Ya da arkadaşının kodunu yapıştır</div><input id="duelGirdi" placeholder="KT-AB12CD" autocomplete="off" style="width:100%;height:48px;border-radius:12px;border:1px solid var(--line);background:var(--ink);color:var(--star);padding:0 12px;font:700 16px Figtree;box-sizing:border-box;text-transform:uppercase"><button class="btn-sec" style="width:100%;margin-top:8px" onclick="duelKodGir()">Koda katıl</button><button class="btn-sec" style="width:100%;margin-top:8px;opacity:.8" onclick="document.getElementById('duelKutu').remove()">Kapat</button></div>`);
  };
  // düello bittiyse ana ekrana dönerken durumu temizle
  ekranKanca('duello-bitis', _sh => function (h) { if (h === 'splash' && window.__duel) window.__duel = null; /* düello bitti ya da yarıda bırakıldı: normal oyuna dön */ return _sh.apply(this, arguments); });

  /* ---------- Sekme bağlantıları ---------- */
  navRota(['gezegen', 'element'], function (k) { // v14 harita ve element paneli (26-v22 'gezegen'i galaksi haritasıyla değiştirir)
    try { muzikMotoru.kilidiAcVeCal(); } catch (e) { hataKaydi(e); }
    const p = $i('panelEkran');
    try { menuYenile(); } catch (e) { hataKaydi(e); }
    p.innerHTML = k === 'gezegen' ? haritaHtml() : elementPaneli(); p.classList.remove('katman-kapali'); p.classList.add('katman-acik'); p.scrollTop = 0;
    if (k === 'gezegen') setTimeout(() => { const g = $i('mapNow'); if (g && g.scrollIntoView) g.scrollIntoView({ block: 'center' }); }, 30);
  });
})();
