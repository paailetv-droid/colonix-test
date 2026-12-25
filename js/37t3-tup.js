/* ColoniX — ELEMENT TÜPÜ (kullanıcı kararı): element sayısı hiçbir yerde rakamla yazmaz; her element bir cam tüptür, toplandıkça dolar, harcandıkça iner.
   Oyuncu yalnız dolu / az / boş görür. Hesap arkada aynen sürer (v3.kol3.ev.dolap). Rakam yalnız üretilen üründe kalır ("Depoda: 3").
   tupHtml(el, {n, gerek, n0}) • gerek: yükseltme çizgisi (sıvı çizgiyi geçince yeter) • n0: bölüm sonunda eski seviyeden yükselir. Test: tests/tup.js */
(function () {
  'use strict';
  const EN = () => window.dilAl && dilAl() === 'en', T = ZORLUK.tup;
  const elAd = window.elAd = s => { const a = (ELEMENTLER[s] || {}).ad || s; return EN() && window.DIL_EN ? (DIL_EN.tam[a] || a) : a; };
  window.elDurum = n => !(n > 0) ? 'bos' : n < T.az ? 'az' : 'dolu';
  const DUR = { bos: ['boş', 'empty'], az: ['az', 'low'], dolu: ['dolu', 'full'] };
  window.elDurumAd = n => DUR[elDurum(n)][EN() ? 1 : 0];
  /* sıvı yüksekliği (0–1): bir tane bile varsa görünür; çizgili tüpte yeterli olan çizgiyi (T.cizgi) geçer */
  const oran = window.tupOran = (n, gerek) => { if (!(n > 0)) return 0; if (gerek) return n >= gerek ? Math.min(1, T.cizgi + .08 + (n - gerek) / gerek * .12) : Math.max(.1, n / gerek * (T.cizgi - .06)); return Math.max(.12, Math.min(1, n / T.dolu)); };
  window.tupHtml = (s, o) => {
    o = o || {}; const r = ELEMENTLER[s] || {}, f = oran(o.n, o.gerek), f0 = o.n0 == null ? f : oran(o.n0, o.gerek), tag = o.is ? 'button type="button"' : 'span';
    return `<${tag} class="tup${o.kls ? ' ' + o.kls : ''}" data-el="${s}" data-durum="${o.gerek ? (o.n >= o.gerek ? 'dolu' : o.n > 0 ? 'az' : 'bos') : elDurum(o.n)}" ${o.is ? `onclick="${o.is}"` : 'role="img"'} aria-label="${elAd(s)}: ${o.gerek ? DUR[o.n >= o.gerek ? 'dolu' : o.n > 0 ? 'az' : 'bos'][EN() ? 1 : 0] : elDurumAd(o.n)}"><i class="tupCam"><u class="${o.n0 == null ? '' : 'tupYuk'}" style="--f0:${Math.round(f0 * 100)}%;height:${Math.round(f * 100)}%;background:linear-gradient(90deg,${r.alt || '#234'},${r.orta || '#48c'} 45%,${r.ust || '#8cf'} 62%,${r.orta || '#48c'})"></u>${o.gerek ? `<b style="bottom:${Math.round(T.cizgi * 100)}%"></b>` : ''}</i><i class="tupEl" style="${blokStil(s)}"></i></${o.is ? 'button' : 'span'}>`;
  };
  /* tek satır uyarı: "Karbon bitti, madende topla." L: [[element, eldeki]] */
  window.elYokYazi = L => { const b = L.every(q => !(q[1] > 0)), ad = L.map(q => elAd(q[0])).join(EN() ? ' and ' : ' ve '); return EN() ? `${ad} ${b ? (L.length > 1 ? 'are out' : 'is out') : (L.length > 1 ? 'are low' : 'is low')}. Collect in the mine.` : `${ad} ${b ? 'bitti' : 'az'}, madende topla.`; };
  const st = document.createElement('style'); st.textContent = `.tup{display:inline-flex;flex-direction:column;align-items:center;gap:4px;padding:0;border:0;background:none;color:inherit;flex:none}
.tupCam{position:relative;display:block;width:22px;height:62px;border-radius:7px 7px 11px 11px;border:1.5px solid rgba(214,232,250,.62);background:linear-gradient(90deg,rgba(255,255,255,.16),rgba(255,255,255,.03) 35%,rgba(255,255,255,.09));overflow:hidden;box-shadow:inset 0 0 5px rgba(0,0,0,.45),0 2px 5px rgba(0,0,0,.35)}
.tupCam:before{content:"";position:absolute;z-index:2;left:3px;top:5px;bottom:9px;width:3px;border-radius:2px;background:rgba(255,255,255,.5)}
.tupCam u{position:absolute;left:0;right:0;bottom:0;display:block;transition:height .7s cubic-bezier(.3,.8,.3,1);box-shadow:inset 0 2px 0 rgba(255,255,255,.65)}
.tupCam b{position:absolute;z-index:3;left:-1px;right:-1px;height:0;border-top:2.5px solid #ffd45e;box-shadow:0 0 5px rgba(255,212,94,.9)}
.tupYuk{animation:tupYuk 1.1s .35s cubic-bezier(.3,.8,.3,1) both}@keyframes tupYuk{from{height:var(--f0)}}
.tupEl{display:block;width:24px;height:24px;border-radius:6px}.tup[data-durum="bos"] .tupEl{opacity:.42}
button.tup{min-width:36px;padding:3px 0;border-radius:10px;cursor:pointer;-webkit-tap-highlight-color:transparent}button.tup:active{background:rgba(255,255,255,.14)}button.tup[data-sec="1"]{background:rgba(255,212,94,.2)}
.tupBuyuk .tupCam{width:34px;height:84px;border-radius:10px 10px 16px 16px}.tupBuyuk .tupEl{width:32px;height:32px}
@media (prefers-reduced-motion:reduce){.tupYuk{animation:none}.tupCam u{transition:none}}`; document.head.appendChild(st);
})();
