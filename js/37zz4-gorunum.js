/* Mağazadan alınan ARAÇ (roket / UFO / kuyruklu yıldız) ve müziğin gerçekten görünmesi/duyulması.
   • aracSvg(simge, px): üç aracın çizimi. v3.kuf.roket: '🚀' | '🛸' | '☄️' (eski kayıtlarla aynı).
   • Göründüğü yerler: Sıralama sayfası (uçuş yolu + kendi satırın), ana ekran Lig kartı, Galaksi haritası "Buradasın", bölüm sonu kartı (js/37r).
   • Mağaza: araçta GÖR (almadan dene), müzikte DİNLE. Test: tests/magaza_etki.js, tests/magaza_dugme.js */
(function () {
  'use strict';
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (a, b) => (EN() ? b : a), G = id => document.getElementById(id);
  let dene = null, no = 0;
  const arac = () => dene || (v3.kuf && v3.kuf.roket) || '🚀';
  const CIZ = {
    '🚀': i => `<defs><linearGradient id="a${i}" x1="0" x2="1"><stop offset="0" stop-color="#8f99ab"/><stop offset=".4" stop-color="#f4f7fb"/><stop offset="1" stop-color="#6d778a"/></linearGradient><linearGradient id="f${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#ff9a3c"/><stop offset="1" stop-color="#ff5a1f" stop-opacity="0"/></linearGradient></defs><g transform="rotate(38 32 32)"><path d="M27 45h10l-5 17z" fill="url(#f${i})" class="arAlev"/><path d="M22 34l-7 12 8-2zM42 34l7 12-8-2z" fill="#c2412d"/><path d="M32 4c8 8 11 18 11 27 0 6-2 11-4 15H25c-2-4-4-9-4-15 0-9 3-19 11-27z" fill="url(#a${i})"/><path d="M32 4c4 4 7 9 8.700 14H23.300C25 13 28 8 32 4z" fill="#c2412d"/><circle cx="32" cy="27" r="5.500" fill="#24324d" stroke="#e8edf5" stroke-width="2"/><path d="M29 25a4 4 0 013-2" stroke="#9fdcff" stroke-width="1.500" fill="none" stroke-linecap="round"/><path d="M22 38h20" stroke="#5b6577" stroke-width="1"/></g>`,
    '🛸': i => `<defs><linearGradient id="a${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef3f9"/><stop offset=".5" stop-color="#8b97aa"/><stop offset="1" stop-color="#3d475a"/></linearGradient><radialGradient id="k${i}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#e6fffb"/><stop offset=".5" stop-color="#4fd1c5"/><stop offset="1" stop-color="#0f5f63"/></radialGradient><linearGradient id="f${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ffff0" stop-opacity=".75"/><stop offset="1" stop-color="#8ffff0" stop-opacity="0"/></linearGradient></defs><path d="M24 40h16l9 22H15z" fill="url(#f${i})" class="arAlev"/><path d="M19 29c0-9 6-15 13-15s13 6 13 15z" fill="url(#k${i})"/><path d="M24 22c1.500-3 4-5 7-5" stroke="#fff" stroke-width="1.800" fill="none" stroke-linecap="round" opacity=".8"/><ellipse cx="32" cy="33" rx="29" ry="9" fill="url(#a${i})"/><ellipse cx="32" cy="30.500" rx="17" ry="4" fill="#4a5568" opacity=".55"/><ellipse cx="32" cy="38.500" rx="15" ry="4" fill="#2b3446"/>${[[9, 34], [20, 37.500], [32, 39], [44, 37.500], [55, 34]].map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="2.300" fill="${k % 2 ? '#7dfbe6' : '#ffd25c'}" class="arIsik" style="animation-delay:${k * .18}s"/>`).join('')}`,
    '☄️': i => `<defs><radialGradient id="a${i}" cx=".6" cy=".35" r=".8"><stop offset="0" stop-color="#fff7d6"/><stop offset=".4" stop-color="#ffb347"/><stop offset="1" stop-color="#8a2f12"/></radialGradient><linearGradient id="f${i}" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd98a"/><stop offset=".45" stop-color="#ff8a3c" stop-opacity=".7"/><stop offset="1" stop-color="#5ab8ff" stop-opacity="0"/></linearGradient></defs><path d="M35 9L2 62l53-33z" fill="url(#f${i})" class="arAlev"/><path d="M38 14L12 52l37-25z" fill="#fff" opacity=".28"/><circle cx="45" cy="19" r="14" fill="url(#a${i})"/><circle cx="49" cy="23" r="3" fill="#7a2a10" opacity=".5"/><circle cx="40" cy="25" r="2" fill="#7a2a10" opacity=".45"/><circle cx="46" cy="12" r="1.800" fill="#7a2a10" opacity=".35"/>`
  };
  window.aracSvg = (k, px, ic) => { const i = 'ar' + (++no), c = (CIZ[k || arac()] || CIZ['🚀'])(i); return ic ? c : `<svg data-arac="${k || arac()}" width="${px}" height="${px}" viewBox="0 0 64 64" style="flex:none;display:inline-block;vertical-align:middle;overflow:visible" aria-hidden="true">${c}</svg>`; };
  const st = document.createElement('style');
  st.textContent = '@keyframes arAlev{50%{opacity:.55}}@keyframes arIsik{50%{opacity:.25}}@keyframes arUc{from{left:4%;top:86%;opacity:.2}to{opacity:1}}.arAlev{animation:arAlev .7s infinite}.arIsik{animation:arIsik 1s infinite}#aracYol{flex:none;position:relative;height:168px;border-radius:20px;overflow:hidden;margin:6px 0 10px;border:1.5px solid #3c3f9e;background:radial-gradient(90% 120% at 88% 8%,#3b2a6e 0,transparent 55%),linear-gradient(200deg,#141a4a,#070718)}#aracYol .ar{position:absolute;transform:translate(-50%,-50%);animation:arUc 1.5s cubic-bezier(.3,.1,.2,1);filter:drop-shadow(0 4px 10px rgba(0,0,0,.6))}#kutlama11.orta{top:50%!important;bottom:auto!important;transform:translateY(-50%);z-index:9200!important;background:#12143a!important;box-shadow:0 0 0 100vmax rgba(3,4,16,.78)}#panelEkran::before{content:"";flex:none;position:sticky;top:-56px;display:block;height:56px;margin:-56px -20px 0;z-index:5;background:linear-gradient(#090a24 82%,transparent);pointer-events:none}';
  document.head.appendChild(st);

  /* Sıralama: sol alttan sağ üste uçuş yolu; araç sıranla ilerler */
  const yer = (sira, n) => { const p = 1 - (sira - 1) / Math.max(1, n - 1); return [10 + p * 68, 84 - Math.pow(p, 1.35) * 56]; };
  function yolKur(p) {
    const n = siraListe(oyunDurumu.bolumNo, v3.puan).length, s = siraNo(oyunDurumu.bolumNo, v3.puan), [x, y] = yer(s, n);
    const nk = Array.from({ length: n }, (_, i) => yer(i + 1, n)), d = nk.slice().reverse().map((q, i) => (i ? 'L' : 'M') + q[0] * 3.6 + ' ' + q[1] * 1.68).join(' ');
    const yildiz = Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 97) % 360}" cy="${(i * 53) % 168}" r="${i % 5 ? .7 : 1.300}" fill="#fff" opacity="${.25 + (i % 4) * .16}"/>`).join('');
    const h = `<div id="aracYol" data-noemoji="1"><svg width="100%" height="100%" viewBox="0 0 360 168" preserveAspectRatio="none" style="position:absolute;inset:0">${yildiz}<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="2" stroke-dasharray="3 6"/>${nk.map((q, i) => i + 1 === s ? '' : `<circle cx="${q[0] * 3.6}" cy="${q[1] * 1.68}" r="${i < 3 ? 4 : 2.500}" fill="${['#ffd25c', '#dbe3ee', '#d99a5b'][i] || '#7f86b8'}"/>`).join('')}</svg><div class="ar" style="left:${x}%;top:${y}%">${aracSvg(null, 66)}</div><b style="position:absolute;left:14px;top:12px;font-size:14px;color:#fde68a">${dene ? t('Deneme görünümü', 'Preview') : t('Sen buradasın', 'You are here')} • #${s}</b></div>`;
    const bas = p.querySelector('h2'); if (bas) { const nt = bas.nextElementSibling; (nt || bas).insertAdjacentHTML('afterend', h); }
    const ben = [...p.querySelectorAll('span')].find(e => e.textContent.trim().startsWith('#' + s + ' ')); if (ben) ben.insertAdjacentHTML('beforeend', ' ' + aracSvg(null, 26));
    if (dene) p.querySelector('#aracYol').insertAdjacentHTML('afterend', `<button class="lingo-btn lingo-altin" style="width:100%;padding:11px;border-radius:14px;font-weight:900;margin-bottom:10px" onclick="aracDene()">${t('Mağazaya dön', 'Back to the shop')}</button>`);
  }
  window.aracDene = k => { dene = k || null; navGit(k ? 'yorunge' : 'magaza'); };
  let onceki = '';
  navSonra('arac-gorunum', k => { const p = G('panelEkran'); if (k !== onceki) p.scrollTop = 0; onceki = k; /* yeni sayfa hep üstten açılır */ if (k !== 'yorunge') dene = null; if (k === 'yorunge') yolKur(p); if (k === 'ana' || k === 'yorunge') ligKart(); });

  /* ana ekran Lig kartı */
  function ligKart() { const m = G('mSira'), k = m && m.closest('button'); if (!k) return; let e = G('ligArac'); if (e && e.parentNode !== k) { e.remove(); e = null; } if (!e) { e = document.createElement('span'); e.id = 'ligArac'; e.style.cssText = 'position:absolute;right:8px;top:10px;pointer-events:none'; k.style.position = 'relative'; k.appendChild(e); } const a = (v3.kuf && v3.kuf.roket) || '🚀'; if (e.dataset.k !== a) { e.dataset.k = a; e.innerHTML = aracSvg(a, 38); } }
  menuSonra('arac-lig', ligKart); ligKart();

  /* müzik: 12 sn'lik deneme; bitince eski müziğe döner */
  let dnl = 0;
  window.ufukDinle = b => {
    if (KM.muted || !KM.vol) return toastGoster(t('Müzik kapalı. Ayarlar’dan aç.', 'Music is off. Turn it on in Settings.'), 'amber');
    const dur = () => { clearTimeout(dnl); dnl = 0; KM.setPack(v3.kuf.muzik === 'ufuk' ? 'ufuk' : ''); const e = G('ufukDn'); if (e) e.textContent = t('DİNLE', 'LISTEN'); };
    if (dnl) return dur(); KM.start(); KM.setPack('ufuk'); if (b) b.textContent = t('DURDUR', 'STOP'); toastGoster(t('Çalıyor: Olay Ufku', 'Playing: Event Horizon'), 'sky'); dnl = setTimeout(dur, 12000);
  };
})();
