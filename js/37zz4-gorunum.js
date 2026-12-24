/* Mağazadan alınan ARAÇ (roket / UFO / kuyruklu yıldız) ve müziğin gerçekten görünmesi/duyulması.
   • aracSvg(simge, px): üç aracın çizimi. v3.kuf.roket: '🚀' | '🛸' | '☄️' (eski kayıtlarla aynı).
   • Göründüğü yerler: ana ekran Yolculuk kartı, Galaksi haritası "Buradasın", bölüm sonu kartı (js/37r).
   • Mağaza: araçta GÖR (almadan dene), müzikte DİNLE. Test: tests/magaza_etki.js, tests/magaza_dugme.js */
(function () {
  'use strict';
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (a, b) => (EN() ? b : a), G = id => document.getElementById(id);
  let dene = null, no = 0;
  const arac = () => dene || (v3.kuf && v3.kuf.roket) || '🚀';
  window.aracAd = arac;
  const CIZ = {
    '🚀': i => `<defs><linearGradient id="a${i}" x1="0" x2="1"><stop offset="0" stop-color="#8f99ab"/><stop offset=".4" stop-color="#f4f7fb"/><stop offset="1" stop-color="#6d778a"/></linearGradient><linearGradient id="f${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#ff9a3c"/><stop offset="1" stop-color="#ff5a1f" stop-opacity="0"/></linearGradient></defs><g transform="rotate(38 32 32)"><path d="M27 45h10l-5 17z" fill="url(#f${i})" class="arAlev"/><path d="M22 34l-7 12 8-2zM42 34l7 12-8-2z" fill="#c2412d"/><path d="M32 4c8 8 11 18 11 27 0 6-2 11-4 15H25c-2-4-4-9-4-15 0-9 3-19 11-27z" fill="url(#a${i})"/><path d="M32 4c4 4 7 9 8.700 14H23.300C25 13 28 8 32 4z" fill="#c2412d"/><circle cx="32" cy="27" r="5.500" fill="#24324d" stroke="#e8edf5" stroke-width="2"/><path d="M29 25a4 4 0 013-2" stroke="#9fdcff" stroke-width="1.500" fill="none" stroke-linecap="round"/><path d="M22 38h20" stroke="#5b6577" stroke-width="1"/></g>`,
    '🛸': i => `<defs><linearGradient id="a${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef3f9"/><stop offset=".5" stop-color="#8b97aa"/><stop offset="1" stop-color="#3d475a"/></linearGradient><radialGradient id="k${i}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#e6fffb"/><stop offset=".5" stop-color="#4fd1c5"/><stop offset="1" stop-color="#0f5f63"/></radialGradient><linearGradient id="f${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ffff0" stop-opacity=".75"/><stop offset="1" stop-color="#8ffff0" stop-opacity="0"/></linearGradient></defs><path d="M24 40h16l9 22H15z" fill="url(#f${i})" class="arAlev"/><path d="M19 29c0-9 6-15 13-15s13 6 13 15z" fill="url(#k${i})"/><path d="M24 22c1.500-3 4-5 7-5" stroke="#fff" stroke-width="1.800" fill="none" stroke-linecap="round" opacity=".8"/><ellipse cx="32" cy="33" rx="29" ry="9" fill="url(#a${i})"/><ellipse cx="32" cy="30.500" rx="17" ry="4" fill="#4a5568" opacity=".55"/><ellipse cx="32" cy="38.500" rx="15" ry="4" fill="#2b3446"/>${[[9, 34], [20, 37.500], [32, 39], [44, 37.500], [55, 34]].map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="2.300" fill="${k % 2 ? '#7dfbe6' : '#ffd25c'}" class="arIsik" style="animation-delay:${k * .18}s"/>`).join('')}`,
    '☄️': i => `<defs><radialGradient id="a${i}" cx=".6" cy=".35" r=".8"><stop offset="0" stop-color="#fff7d6"/><stop offset=".4" stop-color="#ffb347"/><stop offset="1" stop-color="#8a2f12"/></radialGradient><linearGradient id="f${i}" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd98a"/><stop offset=".45" stop-color="#ff8a3c" stop-opacity=".7"/><stop offset="1" stop-color="#5ab8ff" stop-opacity="0"/></linearGradient></defs><path d="M35 9L2 62l53-33z" fill="url(#f${i})" class="arAlev"/><path d="M38 14L12 52l37-25z" fill="#fff" opacity=".28"/><circle cx="45" cy="19" r="14" fill="url(#a${i})"/><circle cx="49" cy="23" r="3" fill="#7a2a10" opacity=".5"/><circle cx="40" cy="25" r="2" fill="#7a2a10" opacity=".45"/><circle cx="46" cy="12" r="1.800" fill="#7a2a10" opacity=".35"/>`
  };
  window.aracSvg = (k, px, ic) => { const i = 'ar' + (++no), c = (CIZ[k || arac()] || CIZ['🚀'])(i); return ic ? c : `<svg data-arac="${k || arac()}" width="${px}" height="${px}" viewBox="0 0 64 64" style="flex:none;display:inline-block;vertical-align:middle;overflow:visible" aria-hidden="true">${c}</svg>`; };
  const st = document.createElement('style');
  st.textContent = '@keyframes arAlev{50%{opacity:.55}}@keyframes arIsik{50%{opacity:.25}}.arAlev{animation:arAlev .7s infinite}.arIsik{animation:arIsik 1s infinite}#kutlama11.orta{top:50%!important;bottom:auto!important;transform:translateY(-50%);z-index:9200!important;background:#12143a!important;box-shadow:0 0 0 100vmax rgba(3,4,16,.78)}#panelEkran::before{content:"";flex:none;position:sticky;top:-56px;display:block;height:56px;margin:-56px -20px 0;z-index:5;background:linear-gradient(#090a24 82%,transparent);pointer-events:none}';
  document.head.appendChild(st);

  /* GÖR: Galaksi haritasında almadan dene */
  window.aracDene = k => { dene = k || null; navGit(k ? 'gezegen' : 'magaza'); };
  let onceki = '';
  navSonra('arac-gorunum', k => {
    const p = G('panelEkran'); if (k !== onceki) p.scrollTop = 0; onceki = k; /* yeni sayfa hep üstten açılır */ if (k !== 'gezegen') dene = null; if (k === 'ana') roketKart();
    if (dene) { const b = p.querySelector('button[onclick="haritaMerkez()"]'); if (b) b.outerHTML = `<button type="button" id="aracDon" class="lingo-btn lingo-altin" style="margin-top:6px;padding:9px 18px;border-radius:14px;font-weight:900" onclick="aracDene()">${t('Mağazaya dön', 'Back to the shop')}</button>`; }
  });

  /* ana ekran Yolculuk kartı */
  function roketKart() { const k = G('roketKart'); if (!k) return; let e = G('kartArac'); if (e && e.parentNode !== k) { e.remove(); e = null; } if (!e) { e = document.createElement('span'); e.id = 'kartArac'; e.style.cssText = 'position:absolute;right:8px;top:8px;pointer-events:none'; k.style.position = 'relative'; k.appendChild(e); } const a = (v3.kuf && v3.kuf.roket) || '🚀'; if (e.dataset.k !== a) { e.dataset.k = a; e.innerHTML = aracSvg(a, 36); } }
  menuSonra('arac-kart', roketKart); roketKart();

  /* müzik: 20 sn'lik deneme; bitince eski müziğe döner */
  let dnl = 0;
  window.ufukDinle = b => {
    if (KM.muted || !KM.vol) return toastGoster(t('Müzik kapalı. Ayarlar’dan aç.', 'Music is off. Turn it on in Settings.'), 'amber');
    const dur = () => { clearTimeout(dnl); dnl = 0; KM.onizle = 0; KM.setPack(v3.kuf.muzik === 'ufuk' ? 'ufuk' : ''); const e = G('ufukDn'); if (e) e.textContent = t('DİNLE', 'LISTEN'); };
    if (dnl) return dur(); KM.start(); KM.setPack('ufuk'); KM.bar = 0; KM.onizle = 1; /* madendeki tam hali, nakarattan başlar */ if (b) b.textContent = t('DURDUR', 'STOP'); toastGoster(t('Çalıyor: Olay Ufku', 'Playing: Event Horizon'), 'sky'); dnl = setTimeout(dur, 20000);
  };
})();
