/* ColoniX — LABORATUVAR TEZGÂHI (kullanıcı kararı 30 Ara): elementler burada elle birleşir.
   • Üstte tezgâh: yuvalar + dolaptaki elementler. Altta formüller: her sebzenin altında iki elementi yazar.
   • Formüle dokun → gereken elementler parlar → elementleri seç → "Birleştir" → tohum. Tohum seraya, sera yoksa (ya da yatak doluysa) penceredeki kutuya ekilir.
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
  let sec = null, yuva = [], son = '', kar = 0; // sec: seçili formül; yuva: tezgâhtaki elementler; son: sonuç yazısı; kar: karışım sürüyor
  const mal = f => f === 'yakit' ? YAKIT : f === 'cx' ? B.gizli() : TOHUM[f] ? TOHUM[f].mal : null, yuvaN = () => sec === 'yakit' ? 3 : 2;
  const cxHazir = () => !!B.ipucu()[1] && !B.BX().k.cx && !B.BX().t.concat(B.BX().y).some(q => q && q.id === 'cx');
  /* yeni formül: açılmış ama hiç yapılmamış sebze (en yenisi) */
  const yeniF = () => { const e = E(), f = e.frm || {}; return SIRA.slice().reverse().find(id => f[id] && !e.rec[id] && I.acik(id)) || null; };
  window.labIs = () => { const y = yeniF(); if (E().labT) return { t: E().labT }; return y && TOHUM[y].mal.every(s => elde(s) > 0) ? { y } : null; };
  const bosta = s => elde(s) - yuva.filter(q => q === s).length;
  const eksik = () => { const m = sec && mal(sec); return m ? m.filter(s => elde(s) < 1) : []; };
  const hazir = () => yuva.length === yuvaN();
  const kare = (s, c = '') => `<i class="lbE ${c}" style="${blokStil(s)}"></i>`;
  function mesaj() {
    const e = E(); if (kar) return Y('Karışıyor…', 'Mixing…'); if (e.labT) return Y(`${sebAd(e.labT)} tohumu hazır.`, `${sebAd(e.labT)} seed is ready.`); if (son) return son;
    const k = eksik(); if (k.length) return elYokYazi(k.map(s => [s, elde(s)])); if (hazir()) return Y('Şimdi birleştir.', 'Now combine them.');
    if (sec) { const s = mal(sec).find(q => !yuva.includes(q)); return s ? Y(`${elAd(s)} seç.`, `Pick ${elAd(s)}.`) : ''; }
    return seraVar() ? Y('Formül seç ya da iki element dene.', 'Pick a formula or try two elements.') : Y('Bir formül seç.', 'Pick a formula.');
  }
  function rafEl() { const m = sec ? mal(sec) : [], D = E().dolap || {}, L = Object.keys(D).filter(s => D[s] > 0 && ELEMENTLER[s] && !m.includes(s)); return m.concat(L); }
  function kart(id) {
    const ac = I.acik(id), e = E(), yeni = ac && !e.rec[id] && (e.frm || {})[id];
    if (!ac) return `<div class="lbK" data-id="${id}" data-kilit="1"><svg viewBox="0 0 64 64" aria-hidden="true">${__sebSvg(id)}</svg><b>${sebAd(id)}</b><span class="tzKl">${Y('Bölüm', 'Level')} ${TOHUM[id].bolum}</span></div>`;
    return `<button type="button" class="lbK" data-id="${id}" data-kilit="0" data-sec="${sec === id ? 1 : 0}" ${yeni ? 'data-yeni="1"' : ''} onclick="labSec('${id}')">${yeni ? `<em>${Y('Yeni', 'New')}</em>` : ''}<svg viewBox="0 0 64 64" aria-hidden="true">${__sebSvg(id)}</svg><b>${sebAd(id)}</b><span class="lbF">${TOHUM[id].mal.map(s => kare(s, elde(s) ? '' : 'yok')).join('<u>+</u>')}</span></button>`;
  }
  const ozel = (id, img, ad, el, alt) => `<button type="button" class="lbK" data-id="${id}" data-kilit="0" data-sec="${sec === id ? 1 : 0}" onclick="labSec('${id}')">${img}<b>${ad}</b>${el ? `<span class="lbF">${el.map(s => kare(s, elde(s) ? '' : 'yok')).join('<u>+</u>')}</span>` : ''}${alt ? `<small>${alt}</small>` : ''}</button>`;
  const ROKET = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="19" y="14" width="26" height="42" rx="6" fill="#c2453a"/><rect x="19" y="14" width="8" height="42" rx="4" fill="#e77a5e"/><rect x="26" y="7" width="12" height="8" rx="2" fill="#7f8896"/><path d="M32 25c6 7 8 10 8 15a8 8 0 0 1-16 0c0-5 2-8 8-15z" fill="#ffd45e"/><path d="M32 34c3 4 4 5 4 7a4 4 0 0 1-8 0c0-2 1-3 4-7z" fill="#fff3c4"/></svg>';
  function ciz() {
    const e = E(), sh = G('evSheet'); if (!sh) return; const st = sh.querySelector('.lbTz') ? sh.scrollTop : 0, rx = (sh.querySelector('.lbR') || {}).scrollLeft || 0, m = sec ? mal(sec) : [], T = e.labT, n = B.BX().t.length, N = yuvaN();
    const dg = T ? `<button type="button" class="evB" id="labEk" onclick="labEk()">${Y('Kutuya ek', 'Plant in the box')}</button>` : n && bosN() && !yuva.length ? `<button type="button" class="evB" id="labEk" onclick="evSeraya()">${Y('Seraya ek', 'Plant in greenhouse')}</button>` : `<button type="button" class="evB" id="labB" ${hazir() && !kar ? '' : 'disabled'} onclick="labBirlestir()">${Y('Birleştir', 'Combine')}</button>`;
    const slot = Array.from({ length: N }, (_, i) => { const s = yuva[i]; return `<button type="button" class="lbY${s ? ' dolu' : ''}" aria-label="${s ? elAd(s) : Y('Boş yuva', 'Empty slot')}" onclick="labGeri(${i})">${s ? kare(s) : m[i] && !T ? kare(m.filter(q => !yuva.includes(q))[i - yuva.length] || m[i], 'hay') : ''}</button>`; }).join('<u>+</u>');
    const x = B.BX(), cxK = cxHazir() && seraVar() ? ozel('cx', `<img alt="" src="${B.tohumUrl({ id: 'cx', a: B.gizli()[0], b: B.gizli()[1] })}">`, B.ad('cx'), B.gizli()) : '', yk = yakitAcik() ? ozel('yakit', ROKET, Y('Roket yakıtı', 'Rocket fuel'), YAKIT, `%${yakit()}`) : '';
    const L = SIRA.filter(id => I.acik(id)).sort((a, b) => (!!e.rec[a] - !!e.rec[b]) || TOHUM[b].bolum - TOHUM[a].bolum), kl = SIRA.filter(id => !I.acik(id)).slice(0, 3);
    sh.innerHTML = `${evBasHtml(Y('Laboratuvar', 'Laboratory'))}<div class="lbTz${kar ? ' kar' : ''}"><div class="lbM" role="status">${mesaj()}</div><div class="lbS">${T ? `<svg class="lbT" viewBox="0 0 64 64" aria-hidden="true">${__sebSvg(T)}</svg>` : slot}${dg}</div>${T ? '' : `<div class="lbR">${rafEl().map(s => `<button type="button" class="lbB" data-el="${s}" data-isik="${m.includes(s) && !yuva.includes(s) && elde(s) ? 1 : 0}" ${bosta(s) > 0 ? '' : 'aria-disabled="true"'} aria-label="${elAd(s)}" onclick="labKoy('${s}')">${kare(s, bosta(s) > 0 ? '' : 'yok')}</button>`).join('')}</div>`}</div><div class="lbL">${yk}${cxK}${L.map(kart).join('')}${kl.map(kart).join('')}</div>`;
    sh.scrollTop = st; const r = sh.querySelector('.lbR'); if (r) r.scrollLeft = rx;
  }
  const ses = (a, b) => { try { muzikMotoru.efektCal(a); if (b) muzikMotoru.titret(b); } catch (x) { hataKaydi(x, 'lab-ses'); } };
  window.labPanel = () => { I.senk(); kar = 0; son = ''; yuva = []; const y = yeniF(); sec = E().labT ? null : y; ciz(); G('evSheet').scrollTop = 0; };
  window.labSec = id => { if (kar || E().labT) return; ses('kaydir', 8); son = ''; yuva = []; sec = sec === id ? null : id; ciz(); const sh = G('evSheet'); sh.scrollTop = 0; const r = sh.querySelector('.lbR'); if (r) r.scrollLeft = 0; };
  window.labKoy = s => { if (kar) return; son = ''; if (yuva.length >= yuvaN()) yuva = []; if (bosta(s) < 1) { son = elYokYazi([[s, 0]]); ses('kaydir'); return ciz(); } yuva.push(s); const m = sec && mal(sec); if (m && !m.includes(s)) { sec = null; yuva = yuva.slice(0, 2); } ses('kaydir', 10); ciz(); };
  window.labGeri = i => { if (kar || !yuva[i]) return; yuva.splice(i, 1); son = ''; ses('kaydir', 8); ciz(); };
  window.labBirlestir = () => { if (kar || !hazir()) return; kar = 1; ses('kaydir', [20, 40, 20]); ciz(); setTimeout(() => { kar = 0; if (!document.querySelector('#evSheet .lbTz')) return; bitir(); }, 900); };
  const ayni = (a, b) => a.length === b.length && a.slice().sort().join() === b.slice().sort().join();
  function harca(L, n = 1) { const D = E().dolap; L.forEach(s => { D[s] = Math.max(0, (D[s] || 0) - n); }); }
  function bitir() {
    const e = E(), L = yuva.slice(); yuva = [];
    if (L.some(s => elde(s) < 1)) { ciz(); return; }
    if (sec === 'yakit' && ayni(L, YAKIT)) { const n = Math.min(...YAKIT.map(elde), Math.ceil((100 - yakit()) / 10)); if (n < 1) { son = Y('Yakıt deposu dolu.', 'The fuel tank is full.'); return ciz(); } harca(YAKIT, n); hkYakitEkle(10 * n); ses('saf', [20, 40, 40]); son = Y(`Yakıt %${yakit()} oldu.`, `Fuel is at ${yakit()}%.`); sec = null; v3Yaz(); return ciz(); }
    const id = SIRA.find(q => I.acik(q) && ayni(TOHUM[q].mal, L)); sec = null;
    if (!id && !seraVar()) { son = Y('Tepkime olmadı. Elementler sende.', 'No reaction. You kept the elements.'); ses('kaydir'); return ciz(); }
    if (B.BX().t.length >= B.Z.kese && !(id && !bosN())) { son = Y('Önce tohumları ek.', 'Plant your seeds first.'); return ciz(); }
    harca(L);
    if (id) { e.rec[id] = 1; if (bosN() > B.BX().t.length) { B.sebzeTohum(id); son = Y(`${sebAd(id)} tohumu hazır.`, `${sebAd(id)} seed is ready.`); } else { e.labT = id; son = ''; } }
    else { const x = B.BX(), q = B.tohumVer(L[0], L[1], x.hav || null); x.hav = null; son = q.id === 'cx' ? Y('119 tohumu sende!', 'You have the 119 seed!') : Y('Bilinmeyen bir tohum çıktı.', 'An unknown seed formed.'); }
    v3Yaz(); ses('saf', [20, 40, 40]); if (window.analitik) analitik('lab', { id: id || 'bilinmeyen' }); ciz();
  }
  /* kutuya ek: olgun ürün minibara iner, yerine laboratuvar tohumu dikilir (iki kat ürün) */
  window.labEk = () => { const e = E(), id = e.labT; if (!id) return; if (I.hazirMi(e.kutu[0])) I.topla1(e, 0); I.dik(e, 0, id).lab = 1; e.labT = null; v3Yaz(); ses('saf', 20); toastGoster(Y(`${sebAd(id)} ekildi: iki kat ürün`, `${sebAd(id)} planted: double harvest`), 'emerald'); git('pencere'); };
  /* bölüm sonu kartı ve sera: koloni → ev → laboratuvar */
  window.labGit = id => { try { kolonEveGit('lab'); if (id) setTimeout(() => { try { if (document.querySelector('#evSheet .lbTz') && !E().labT && sec !== id) labSec(id); } catch (x) { hataKaydi(x, 'lab-git'); } }, 2600); } catch (x) { hataKaydi(x, 'lab-git'); } };
  const st = document.createElement('style'); st.textContent = `#evIc .lbTz{position:sticky;top:42px;z-index:3;margin:0 -4px 10px;padding:10px 10px 8px;border-radius:16px;background:linear-gradient(#12303a,#0c1d2a);border:1.5px solid rgba(94,234,212,.5)}#evIc .lbM{min-height:20px;margin-bottom:8px;text-align:center;font:700 15px/1.3 Figtree,system-ui;color:#eafffb}
#evIc .lbS{display:flex;align-items:center;justify-content:center;gap:6px}#evIc .lbS u,#evIc .lbF u{text-decoration:none;font:800 15px Figtree,system-ui;color:#9fd8d0}#evIc .lbS .evB{flex:1;min-width:0;max-width:190px;height:50px;margin-left:8px;padding:0 6px;font-size:16px}#evIc .lbY{flex:none;width:50px;height:50px;padding:0;display:grid;place-items:center;border-radius:12px;border:2px dashed rgba(148,214,204,.55);background:rgba(0,0,0,.3);cursor:pointer}#evIc .lbY.dolu{border-style:solid;border-color:#5eead4}#evIc .lbT{width:54px;height:54px}
#evIc .lbE{display:block;width:36px;height:36px;border-radius:8px;flex:none}#evIc .lbE.yok{opacity:.28;filter:grayscale(.7)}#evIc .lbE.hay{opacity:.32}#evIc .lbF .lbE{width:26px;height:26px;border-radius:6px}
#evIc .lbR{display:flex;gap:2px;margin-top:8px;overflow-x:auto;padding:3px 0;scrollbar-width:none}#evIc .lbR::-webkit-scrollbar{display:none}#evIc .lbB{flex:none;width:46px;height:46px;padding:0;display:grid;place-items:center;border:0;border-radius:11px;background:transparent;cursor:pointer}#evIc .lbB:active,#evIc .lbK:active{filter:brightness(1.3)}#evIc .lbB[data-isik="1"]{animation:lbP 1.2s ease-in-out infinite}@keyframes lbP{0%,100%{box-shadow:0 0 0 2px rgba(255,212,94,.45)}50%{box-shadow:0 0 0 2.5px #ffd45e,0 0 14px rgba(255,212,94,.7)}}
#evIc .lbTz.kar .lbY{animation:lbK .3s linear infinite}@keyframes lbK{0%,100%{transform:translate(0,0)}25%{transform:translate(2px,-2px)}75%{transform:translate(-2px,2px)}}
#evIc .lbL{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding-bottom:8px}#evIc .lbK{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;padding:8px 4px 9px;border-radius:14px;border:1.5px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#fff;cursor:pointer;text-align:center}#evIc .lbK svg,#evIc .lbK img{width:42px;height:42px}#evIc .lbK b{font:800 14px/1.2 Figtree,system-ui}#evIc .lbK small{font:700 13px Figtree,system-ui;color:#fde68a}#evIc .lbF{display:flex;align-items:center;gap:4px}#evIc .lbK[data-sec="1"]{border-color:#5eead4;background:rgba(94,234,212,.16)}#evIc .lbK[data-yeni="1"]{border-color:#ffd45e}#evIc .lbK em{position:absolute;top:5px;right:5px;padding:1px 6px;border-radius:8px;background:#ffd45e;color:#3a2605;font:800 11px Figtree,system-ui}#evIc .lbK[data-kilit="1"]{border-style:dashed;background:rgba(255,255,255,.03);cursor:default}#evIc .lbK[data-kilit="1"] svg{filter:grayscale(1) brightness(.5)}
@media (prefers-reduced-motion:reduce){#evIc .lbB,#evIc .lbTz.kar .lbY{animation:none!important}#evIc .lbB[data-isik="1"]{box-shadow:0 0 0 2.5px #ffd45e}}`; document.head.appendChild(st);
})();
