/* ColoniX — LABORATUVAR TEZGÂHI (kullanıcı kararı 30 Ara): elementler burada elle birleşir.
   • TAM EKRAN, İKİ ADIM (kullanıcı isteği 30 Ara): (1) formüller: önce yapılabilenler, sonra elementi eksik olanlar, en sonda kilitliler. (2) tezgâh: yalnız seçilen formülün elementleri, büyük; altta tek "Birleştir".
   • Tohum seraya ekilir; sera yokken penceredeki kutuya. Sera kurulunca kutu kalkar (kullanıcı kararı 1 Oca); yatak doluysa tohum bekler.
   • Laboratuvar tohumu iki kat ürün verir; sebze ilk kez burada yapılınca kutuda kendiliğinden de yetişmeye başlar.
   • Formülü yazmayan iki element: seraya bilinmeyen bitki (js/37v0). Sera yoksa tepkime olmaz, element gitmez.
   • 50. bölümden sonra Roket yakıtı (H+N+O) da burada: eldeki kadarı tek seferde yakıt olur.
   Durum: E().frm = açılan formüller, E().labT = kutuya ekilmeyi bekleyen tohum. Test: tests/lab.js */
(function () {
  'use strict';
  const I = window.__evIc, B = window.ETB; if (!I || !B) return;
  const { E, TOHUM, SIRA } = I, Y = (tr, en) => window.dilAl && dilAl() === 'en' ? en : tr, G = id => document.getElementById(id);
  const sebAd = id => { const s = TOHUM[id].sebze; return window.dilAl && dilAl() === 'en' && window.DIL_EN ? DIL_EN.tam[s] || s : s; };
  const YAKIT = ['H', 'N', 'O'], yakit = () => (window.hkYakit ? hkYakit() : 0), yakitAcik = () => window.__kademeHepsi || ((v3.zirve || 0) >= 50 && !(v3.hk || {}).bit);
  const elde = s => (E().dolap || {})[s] || 0, seraVar = () => B.lv() > 0, bosN = () => seraVar() ? B.bosYatak().length : 0;
  let sec = null, yuva = [], son = '', kar = 0, gor = 'liste', sonIk = ''; // gor: 'liste' | 'tez' | 'son' (sonuç) ; sec: seçili formül; yuva: tezgâhtaki elementler; son: sonuç yazısı; kar: karışım sürüyor
  const mal = f => f === 'yakit' ? YAKIT : f === 'cx' ? B.gizli() : TOHUM[f] ? TOHUM[f].mal : null, yuvaN = () => sec === 'yakit' ? 3 : 2;
  const cxHazir = () => !!B.ipucu()[1] && !B.BX().k.cx && !B.BX().t.concat(B.BX().y).some(q => q && q.id === 'cx');
  /* yeni formül: açılmış ama hiç yapılmamış sebze (en yenisi) */
  const yeniF = () => { const e = E(), f = e.frm || {}; return SIRA.slice().reverse().find(id => f[id] && !e.rec[id] && I.acik(id)) || null; };
  window.labIs = () => { const y = yeniF(); if (E().labT) return { t: E().labT }; return y && TOHUM[y].mal.every(s => elde(s) > 0) ? { y } : null; };
  const bosta = s => elde(s) - yuva.filter(q => q === s).length;
  const eksik = () => { const m = sec && mal(sec); return m ? m.filter(s => elde(s) < 1) : []; };
  const hazir = () => yuva.length === yuvaN();
  const kare = (s, c = '') => `<i class="lbE ${c}" style="${blokStil(s)}"></i>`;
  const tohIk = q => q.v ? sebIk(q.v) : `<img alt="" src="${B.tohumUrl(q)}">`, sebIk = id => `<svg viewBox="0 0 64 64" aria-hidden="true">${__sebSvg(id)}</svg>`;
  const verim = id => I.TOHUM[id].n * ZORLUK.ciftlik.labKat;
  const ROKET = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="19" y="14" width="26" height="42" rx="6" fill="#c2453a"/><rect x="19" y="14" width="8" height="42" rx="4" fill="#e77a5e"/><rect x="26" y="7" width="12" height="8" rx="2" fill="#7f8896"/><path d="M32 25c6 7 8 10 8 15a8 8 0 0 1-16 0c0-5 2-8 8-15z" fill="#ffd45e"/><path d="M32 34c3 4 4 5 4 7a4 4 0 0 1-8 0c0-2 1-3 4-7z" fill="#fff3c4"/></svg>';
  /* formül kaydı: ad, resim, elementler, ne verdiği */
  function bilgi(f) {
    if (f === 'yakit') return { ik: ROKET, ad: Y('Roket yakıtı', 'Rocket fuel'), al: Y(`Depo %${yakit()}`, `Tank ${yakit()}%`) };
    if (f === 'cx') return { ik: `<img alt="" src="${B.tohumUrl({ id: 'cx', a: B.gizli()[0], b: B.gizli()[1] })}">`, ad: B.ad('cx'), al: Y('Eşsiz tohum', 'One of a kind') };
    return { ik: sebIk(f), ad: sebAd(f), al: Y(`${verim(f)} tane`, `${verim(f)} pieces`) };
  }
  /* boş yuvadayken: bu iki element bilinen bir formül mü */
  const bul = L => { const id = SIRA.find(q => I.acik(q) && ayni(TOHUM[q].mal, L)); return id ? sebAd(id) : null; };
  function mesaj() {
    if (kar) return Y('Karışıyor…', 'Mixing…'); if (son) return son;
    if (sec) { const k = eksik(); if (k.length) return elYokYazi(k.map(s => [s, elde(s)])); if (hazir()) return Y('Şimdi birleştir.', 'Now combine them.'); return yuva.length ? Y('Diğerine de dokun.', 'Tap the other one too.') : Y('Elementlere dokun.', 'Tap the elements.'); }
    if (hazir()) { const b = bul(yuva); return b ? Y(`Bu: ${b}.`, `This is ${b}.`) : seraVar() ? Y('Yeni karışım! Birleştir.', 'A new mix! Combine them.') : Y('Şimdi birleştir.', 'Now combine them.'); }
    return Y('İki element seç.', 'Pick two elements.');
  }
  function kart(f) {
    if (TOHUM[f] && !I.acik(f)) return `<div class="lbK" data-id="${f}" data-kilit="1">${sebIk(f)}<b>${sebAd(f)}</b><span class="tzKl">${Y('Bölüm', 'Level')} ${TOHUM[f].bolum}</span></div>`;
    const b = bilgi(f), yeni = f === yeniF() || f === 'cx';
    return `<button type="button" class="lbK" data-id="${f}" data-kilit="0" ${yeni ? 'data-yeni="1"' : ''} onclick="labSec('${f}')">${yeni ? `<em>${Y('Yeni', 'New')}</em>` : ''}${b.ik}<b>${b.ad}</b>${f === 'yakit' ? `<small>${b.al}</small>` : ''}<span class="lbF">${mal(f).map(s => kare(s, elde(s) ? '' : 'yok')).join('<u>+</u>')}</span></button>`;
  }
  const evB = (id, ad, f, k = '') => `<button type="button" class="evB lbBuy" id="${id}" ${k} onclick="${f}">${ad}</button>`;
  const ekDugme = () => E().labT ? evB('labEk', Y('Kutuya ek', 'Plant in the box'), 'labEk()') : B.BX().t.length && bosN() ? evB('labEk', Y('Seraya ek', 'Plant in greenhouse'), 'evSeraya()') : '';
  const geri = `<button type="button" class="lbGr" onclick="labListe()">‹ `;
  function listeHtml() {
    const e = E(), t = B.BX().t, yn = yeniF(), var1 = f => mal(f).every(s => elde(s) > 0);
    const L = [...(yakitAcik() && yakit() < 100 ? ['yakit'] : []), ...(cxHazir() && seraVar() ? ['cx'] : []), ...SIRA.filter(id => I.acik(id)).sort((a, b) => (b === yn) - (a === yn) || TOHUM[b].bolum - TOHUM[a].bolum)];
    const hz = L.filter(var1), ek = L.filter(f => !var1(f)), kl = SIRA.filter(id => !I.acik(id)).slice(0, 3), bl = (ad, q) => q.length ? `<h4>${ad}</h4><div class="lbL">${q.map(kart).join('')}</div>` : '';
    const dg = ekDugme(), bant = dg ? `<div class="lbH">${tohIk(t.find(q => q.v) || t[t.length - 1])}<span>${t.length > 1 ? Y(`${t.length} tohum hazır`, `${t.length} seeds ready`) : Y('Tohum hazır', 'Seed ready')}</span>${dg}</div>` : '';
    return `${bant}${seraVar() ? `<button type="button" class="lbD" onclick="labDene()"><i>?</i><span><b>${Y('Yeni karışım dene', 'Try a new mix')}</b><small>${Y('İki element seç, yeni bitki bul.', 'Pick two elements, find a new plant.')}</small></span><u>›</u></button>` : ''}${bl(Y('Yapabilirsin', 'You can make'), hz)}${bl(Y('Elementi eksik', 'Missing elements'), ek)}${bl(Y('Yakında', 'Coming soon'), kl)}`;
  }
  function tezHtml() {
    const m = sec ? mal(sec) : [], b = sec ? bilgi(sec) : null, N = yuvaN(), D = E().dolap || {}, el = sec ? m : Object.keys(D).filter(s => D[s] > 0 && ELEMENTLER[s]);
    const slot = Array.from({ length: N }, (_, i) => { const s = yuva[i]; return `<button type="button" class="lbY${s ? ' dolu' : ''}" aria-label="${s ? elAd(s) : Y('Boş yuva', 'Empty slot')}" onclick="labGeri(${i})">${s ? kare(s) : ''}</button>`; }).join('<u>+</u>');
    return `<div class="lbUst">${geri}${Y('Formüller', 'Formulas')}</button>${b ? `<div class="lbB1">${b.ik}<span><b>${b.ad}</b><small>${b.al}</small></span></div>` : ''}<div class="lbS">${slot}</div><div class="lbM" role="status">${mesaj()}</div></div><div class="lbR${sec ? ' iki' : ''}">${el.map(s => `<button type="button" class="lbB" data-el="${s}" data-isik="${sec && !yuva.includes(s) && elde(s) ? 1 : 0}" ${bosta(s) > 0 ? '' : 'aria-disabled="true"'} onclick="labKoy('${s}')">${kare(s, bosta(s) > 0 ? '' : 'yok')}<small>${elAd(s)}</small></button>`).join('')}</div><div class="lbAlt">${sec && eksik().length ? evB('labOyna', Y(`Bölüm ${siradakiBolum()} Oyna`, `Play Level ${siradakiBolum()}`), 'evOyna()') : evB('labB', Y('Birleştir', 'Combine'), 'labBirlestir()', hazir() && !kar ? '' : 'disabled')}</div>`;
  }
  const sonHtml = () => { const dg = ekDugme(); return `<div class="lbSon">${sonIk}<div class="lbM" role="status">${E().labT ? Y(`${sebAd(E().labT)} tohumu hazır.`, `${sebAd(E().labT)} seed is ready.`) : son}</div>${dg || evB('labTm', Y('Tamam', 'OK'), 'labListe()')}${dg && !E().labT ? `${geri}${Y('Formüller', 'Formulas')}</button>` : ''}</div>`; };
  function ciz() {
    const sh = G('evSheet'); if (!sh) return; const o = sh.querySelector('.lbTz'), st = o && o.dataset.gor === gor ? sh.scrollTop : 0; if (E().labT) { gor = 'son'; sonIk = sebIk(E().labT); }
    sh.innerHTML = `${evBasHtml(Y('Laboratuvar', 'Laboratory'))}<div class="lbTz${kar ? ' kar' : ''}" data-gor="${gor}">${gor === 'liste' ? listeHtml() : gor === 'tez' ? tezHtml() : sonHtml()}</div>`; sh.scrollTop = st;
  }
  const ses = (a, b) => { try { muzikMotoru.efektCal(a); if (b) muzikMotoru.titret(b); } catch (x) { hataKaydi(x, 'lab-ses'); } };
  const tez = f => { sec = f; yuva = []; son = ''; gor = 'tez'; ciz(); };
  window.labPanel = () => { I.senk(); kar = 0; son = ''; yuva = []; sec = yeniF(); if (sec && !(B.BX().t.length && bosN())) gor = 'tez'; else { sec = null; gor = 'liste'; } ciz(); G('evSheet').scrollTop = 0; };
  window.labSec = id => { if (kar || E().labT) return; ses('kaydir', 8); tez(id); };
  window.labDene = () => { if (kar) return; ses('kaydir', 8); tez(null); };
  window.labListe = () => { if (kar) return; ses('kaydir', 8); sec = null; yuva = []; son = ''; gor = 'liste'; ciz(); };
  window.labKoy = s => { if (kar) return; son = ''; if (sec && yuva.includes(s)) return window.labGeri(yuva.indexOf(s)); if (yuva.length >= yuvaN()) yuva = []; if (bosta(s) < 1) { son = elYokYazi([[s, 0]]); ses('kaydir'); return ciz(); } yuva.push(s); ses('kaydir', 10); ciz(); };
  window.labGeri = i => { if (kar || !yuva[i]) return; yuva.splice(i, 1); son = ''; ses('kaydir', 8); ciz(); };
  window.labBirlestir = () => { if (kar || !hazir()) return; kar = 1; ses('kaydir', [20, 40, 20]); ciz(); setTimeout(() => { kar = 0; if (!document.querySelector('#evSheet .lbTz')) return; bitir(); }, 900); };
  const ayni = (a, b) => a.length === b.length && a.slice().sort().join() === b.slice().sort().join();
  function harca(L, n = 1) { const D = E().dolap; L.forEach(s => { D[s] = Math.max(0, (D[s] || 0) - n); }); }
  function bitir() {
    const e = E(), L = yuva.slice(), sonuc = (ikon, y) => { yuva = []; sec = null; sonIk = ikon; son = y; gor = 'son'; }; yuva = [];
    if (L.some(s => elde(s) < 1)) { ciz(); return; }
    if (sec === 'yakit' && ayni(L, YAKIT)) { const n = Math.min(...YAKIT.map(elde), Math.ceil((100 - yakit()) / 10)); if (n < 1) { son = Y('Yakıt deposu dolu.', 'The fuel tank is full.'); return ciz(); } harca(YAKIT, n); hkYakitEkle(10 * n); ses('saf', [20, 40, 40]); sonuc(ROKET, Y(`Yakıt %${yakit()} oldu.`, `Fuel is at ${yakit()}%.`)); v3Yaz(); return ciz(); }
    const id = SIRA.find(q => I.acik(q) && ayni(TOHUM[q].mal, L));
    if (!id && !seraVar()) { son = Y('Tepkime olmadı. Elementler sende.', 'No reaction. You kept the elements.'); ses('kaydir'); return ciz(); }
    if (B.BX().t.length >= B.Z.kese) { son = Y('Önce tohumları ek.', 'Plant your seeds first.'); return ciz(); }
    harca(L);
    if (id) { e.rec[id] = 1; if (seraVar()) { B.sebzeTohum(id); sonuc(sebIk(id), Y(`${sebAd(id)} tohumu hazır.`, `${sebAd(id)} seed is ready.`) + (bosN() ? '' : Y(' Yatak boşalınca ek.', ' Plant it when a bed is free.'))); } else { e.labT = id; sonuc(sebIk(id), ''); } }
    else { const x = B.BX(), q = B.tohumVer(L[0], L[1], x.hav || null); x.hav = null; sonuc(tohIk(q), q.id === 'cx' ? Y('119 tohumu sende!', 'You have the 119 seed!') : Y('Bilinmeyen bir tohum çıktı.', 'An unknown seed formed.')); }
    v3Yaz(); ses('saf', [20, 40, 40]); if (window.analitik) analitik('lab', { id: id || 'bilinmeyen' }); ciz();
  }
  /* kutuya ek: olgun ürün minibara iner, yerine laboratuvar tohumu dikilir (iki kat ürün) */
  window.labEk = () => { const e = E(), id = e.labT; if (!id) return; if (I.hazirMi(e.kutu[0])) I.topla1(e, 0); I.dik(e, 0, id).lab = 1; e.labT = null; v3Yaz(); ses('saf', 20); toastGoster(Y(`${sebAd(id)} ekildi: iki kat ürün`, `${sebAd(id)} planted: double harvest`), 'emerald'); git('pencere'); };
  /* bölüm sonu kartı ve sera: koloni → ev → laboratuvar */
  window.labGit = id => { try { kolonEveGit('lab'); if (id) setTimeout(() => { try { if (document.querySelector('#evSheet .lbTz') && !E().labT && sec !== id) labSec(id); } catch (x) { hataKaydi(x, 'lab-git'); } }, 2600); } catch (x) { hataKaydi(x, 'lab-git'); } };
  const st = document.createElement('style'); st.textContent = `body:has(#evIc.dlAcik) #pinBild{visibility:hidden!important}#evIc .lbTz{padding-bottom:14px}#evIc .lbE{display:block;width:34px;height:34px;border-radius:8px;flex:none}#evIc .lbE.yok{opacity:.28;filter:grayscale(.7)}#evIc .lbTz u{text-decoration:none;font:800 18px Figtree,system-ui;color:#9fd8d0}
#evIc .lbTz h4{margin:16px 2px 9px;font:800 16px Figtree,system-ui;color:#fff}#evIc .lbL{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}#evIc .lbK{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:7px;min-width:0;min-height:136px;padding:12px 4px;border-radius:16px;border:1.5px solid rgba(255,255,255,.2);background:rgba(255,255,255,.07);color:#fff;cursor:pointer;text-align:center}#evIc .lbK>svg,#evIc .lbK>img{width:56px;height:56px;object-fit:contain}#evIc .lbK b{font:800 15px/1.2 Figtree,system-ui}#evIc .lbK small{font:700 13px/1.2 Figtree,system-ui;color:#7ff0dc}#evIc .lbF{display:flex;align-items:center;gap:4px}#evIc .lbF .lbE{width:32px;height:32px}#evIc .lbK[data-id="yakit"] .lbE{width:26px;height:26px}#evIc .lbK[data-id="yakit"] .lbF{gap:1px}#evIc .lbK:active,#evIc .lbB:active,#evIc .lbD:active{filter:brightness(1.35)}
#evIc .lbK[data-yeni="1"]{border-color:#ffd45e}#evIc .lbK em{position:absolute;top:6px;right:6px;padding:2px 7px;border-radius:8px;background:#ffd45e;color:#3a2605;font:800 11px Figtree,system-ui}#evIc .lbK[data-kilit="1"]{min-height:118px;border-style:dashed;background:rgba(255,255,255,.03);cursor:default}#evIc .lbK[data-kilit="1"]>svg{filter:grayscale(1) brightness(.5)}
#evIc .lbD{display:flex;align-items:center;gap:12px;width:100%;margin-top:4px;padding:12px 14px;border-radius:16px;border:1.5px solid rgba(94,234,212,.6);background:linear-gradient(100deg,#12343a,#0c1d2a);color:#fff;text-align:left;cursor:pointer}#evIc .lbD i{flex:none;width:46px;height:46px;display:grid;place-items:center;border-radius:12px;border:2px dashed #5eead4;font:800 24px Figtree,system-ui;color:#5eead4}#evIc .lbD span{flex:1;min-width:0}#evIc .lbD b{display:block;font:800 16px Figtree,system-ui}#evIc .lbD small{display:block;margin-top:2px;font:600 13px/1.25 Figtree,system-ui;color:#bfe9e2}
#evIc .lbH{display:flex;align-items:center;gap:10px;margin:4px 0 10px;padding:10px 12px;border-radius:16px;background:#2a2208;border:1.5px solid #ffd45e}#evIc .lbH>svg,#evIc .lbH>img{width:44px;height:44px;flex:none;object-fit:contain}#evIc .lbH span{flex:1;min-width:0;font:800 15px Figtree,system-ui;color:#fff}#evIc .lbH .evB{flex:none}
#evIc .lbTz[data-gor="tez"]{display:flex;flex-direction:column;min-height:calc(100% - 50px);padding-bottom:0}#evIc .lbUst{position:sticky;top:42px;z-index:3;margin:0 -14px;padding:2px 14px 12px;background:#0a0718}#evIc .lbGr{height:44px;padding:0 14px 0 2px;border:0;background:none;color:#7ff0dc;font:800 15px Figtree,system-ui;cursor:pointer}#evIc .lbB1{display:flex;align-items:center;justify-content:center;gap:14px;margin:2px 0 14px;color:#fff}#evIc .lbB1>svg,#evIc .lbB1>img{width:76px;height:76px;object-fit:contain}#evIc .lbB1 b{display:block;font:800 22px Figtree,system-ui}#evIc .lbB1 small{display:block;margin-top:3px;font:700 15px Figtree,system-ui;color:#7ff0dc}
#evIc .lbS{display:flex;align-items:center;justify-content:center;gap:12px}#evIc .lbY{flex:none;width:76px;height:76px;padding:0;display:grid;place-items:center;border-radius:18px;border:2.5px dashed rgba(148,214,204,.6);background:rgba(0,0,0,.35);cursor:pointer}#evIc .lbY.dolu{border-style:solid;border-color:#5eead4}#evIc .lbY .lbE{width:58px;height:58px;border-radius:12px}#evIc .lbM{min-height:24px;margin-top:12px;text-align:center;font:700 17px/1.3 Figtree,system-ui;color:#eafffb}
#evIc .lbR{flex:1;align-content:start;display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:8px;padding:4px 0 12px}#evIc .lbR.iki{display:flex;justify-content:center;align-items:flex-start;gap:16px;padding-top:12px}#evIc .lbB{min-width:0;padding:9px 2px 7px;display:flex;flex-direction:column;align-items:center;gap:5px;border:1.5px solid rgba(255,255,255,.14);border-radius:14px;background:rgba(255,255,255,.05);color:#fff;cursor:pointer}#evIc .lbB .lbE{width:44px;height:44px;border-radius:10px}#evIc .lbB small{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:700 12px Figtree,system-ui}#evIc .lbR.iki .lbB{width:104px;padding:14px 4px 11px}#evIc .lbR.iki .lbE{width:60px;height:60px;border-radius:13px}#evIc .lbR.iki small{font-size:14px}
#evIc .lbB[data-isik="1"]{animation:lbP 1.2s ease-in-out infinite}@keyframes lbP{0%,100%{box-shadow:0 0 0 2px rgba(255,212,94,.45)}50%{box-shadow:0 0 0 2.5px #ffd45e,0 0 14px rgba(255,212,94,.7)}}
#evIc .lbAlt{position:sticky;bottom:-6px;z-index:3;margin:0 -14px;padding:10px 14px calc(env(safe-area-inset-bottom,0px) + 14px);background:#0a0718}#evIc .lbBuy{width:100%;height:58px;border-radius:16px;font-size:19px}#evIc .lbH .lbBuy{width:auto;height:46px;font-size:15px;padding:0 14px}
#evIc .lbSon{display:flex;flex-direction:column;align-items:center;gap:14px;padding:9vh 0 0}#evIc .lbSon>svg,#evIc .lbSon>img{width:140px;height:140px;object-fit:contain}#evIc .lbSon .lbM{margin:0 0 8px;font-size:20px}
#evIc .lbTz.kar .lbY{animation:lbK .3s linear infinite}@keyframes lbK{0%,100%{transform:translate(0,0)}25%{transform:translate(2px,-2px)}75%{transform:translate(-2px,2px)}}
@media (max-height:640px){#evIc .lbB1{margin-bottom:8px}#evIc .lbB1>svg,#evIc .lbB1>img{width:54px;height:54px}#evIc .lbY{width:62px;height:62px}#evIc .lbY .lbE{width:48px;height:48px}#evIc .lbM{margin-top:8px}}@media (max-width:350px){#evIc .lbK b{font-size:14px}#evIc .lbF .lbE{width:28px;height:28px}#evIc .lbK[data-id="yakit"] .lbE{width:22px;height:22px}}
@media (prefers-reduced-motion:reduce){#evIc .lbB,#evIc .lbTz.kar .lbY{animation:none!important}#evIc .lbB[data-isik="1"]{box-shadow:0 0 0 2.5px #ffd45e}}`; document.head.appendChild(st);
})();
