/* ColoniX — Kalite: hareketi azalt (sistem ayarını da izler),
   düşük güç modu (Otomatik: gerçek cihazda FPS düşükse süslemeleri kapatır / Açık / Kapalı) ve yeni özellikler için yerel analitik olayları.
   (Renk körü deseni ve büyük yazı js/38'de.) Durum: v3.erisim = { hareket:0|1, guc:'oto'|'ac'|'kapali' }. window.__lite = true ise süsler (yaratık gezintisi, gölet yüzeyi) çizilmez.
   Test: __eriTest. */
(function () {
  'use strict';
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (tr, en) => EN() ? en : tr;
  const $ = id => document.getElementById(id);
  const ER = () => { const e = (v3.erisim = v3.erisim || {}); if (!e.renk) e.renk = 'yok'; if (!e.guc) e.guc = 'oto'; if (e.hareket == null) e.hareket = 0; if (e.yazi == null) e.yazi = 0; return e; };
  const kutu = (id, html) => { let o = $(id); if (!o) { o = document.createElement('div'); o.id = id; o.setAttribute('data-noemoji', '1'); document.body.appendChild(o); } o.style.cssText = 'position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(13,18,32,.88)'; o.innerHTML = html; o.onclick = e => { if (e.target === o) o.remove(); }; return o; };

  /* ---- CSS ---- */
  const st = document.createElement('style');
  st.textContent = `.eri-hareket *,.eri-hareket *::before,.eri-hareket *::after{animation-duration:.001s!important;animation-iteration-count:1!important;transition-duration:.001s!important}`;
  document.head.appendChild(st);
  function uygula() {
    const e = ER(), c = document.body.classList, sys = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    c.toggle('eri-hareket', !!e.hareket || sys);
    window.__lite = e.guc === 'ac' || (e.guc === 'oto' && !!ER().otoLite);
  }

  /* ---- FPS izleme: oto düşük güç ---- */
  let n = 0, t0 = performance.now(), dusuk = 0;
  (function raf() {
    n++; const now = performance.now();
    if (now - t0 >= 3000) {
      const fps = n * 1000 / (now - t0), gorunur = !document.hidden; n = 0; t0 = now;
      if (gorunur && ER().guc === 'oto') {
        if (fps < 24) dusuk++; else dusuk = Math.max(0, dusuk - 1);
        if (dusuk >= 3 && !ER().otoLite) { ER().otoLite = 1; try { v3Yaz(); } catch (e) { hataKaydi(e, 'eri-yaz'); } uygula(); try { window.analitik && analitik('dusuk_guc', { fps: Math.round(fps) }); } catch (e) { hataKaydi(e, 'eri-an'); } try { toastGoster(t('Cihaz yavaş: düşük güç moduna geçildi', 'Device is slow: switched to low-power mode'), 'amber'); } catch (e) { hataKaydi(e, 'eri-toast'); } }
      }
    }
    requestAnimationFrame(raf);
  })();

  /* ---- Pencere ---- */
  function ac() {
    const e = ER(), sec = (ad, k, v, et) => `<button class="btn" style="${e[k] === v ? 'outline:2px solid #5eead4;' : ''}flex:1;min-width:0" onclick="eriSec('${k}','${v}')">${et}</button>`;
    kutu('eriKutu', `<div class="card" style="width:100%;max-width:340px;margin:0;max-height:86vh;overflow:auto"><div class="h2" style="margin:0 0 8px;text-align:center">${t('Hareket ve performans', 'Motion and performance')}</div>
      <div class="sub" style="margin-bottom:8px">${t('Renk körü modu ve büyük yazı: Ayarlar bölümünde.', 'Colour-blind mode and large text are in Settings.')}</div>
      <b>${t('Hareketi azalt', 'Reduce motion')}</b><div class="sub">${t('Telefonun sistem ayarı da dikkate alınır.', 'Your phone system setting is also respected.')}</div><div style="display:flex;gap:6px;margin:4px 0 10px">${sec('', 'hareket', '0', t('Kapalı', 'Off'))}${sec('', 'hareket', '1', t('Açık', 'On'))}</div>
      <b>${t('Düşük güç modu', 'Low-power mode')}</b><div class="sub">${t('Yavaş cihazlarda süslemeleri kapatır (oyun akışı değişmez).', 'Turns off decorations on slow devices (gameplay unchanged).')}</div><div style="display:flex;gap:6px;margin:4px 0 10px">${sec('', 'guc', 'oto', t('Otomatik', 'Auto'))}${sec('', 'guc', 'ac', t('Açık', 'On'))}${sec('', 'guc', 'kapali', t('Kapalı', 'Off'))}</div>
      <button class="btn btn-pri" style="width:100%" onclick="document.getElementById('eriKutu').remove()">${t('Tamam', 'OK')}</button></div>`);
  }
  window.eriAc = ac;
  window.eriSec = function (k, v) { const e = ER(); e[k] = k === 'hareket' ? Number(v) : v; if (k === 'guc') e.otoLite = 0; try { v3Yaz(); } catch (er) { hataKaydi(er, 'eri-yaz'); } uygula(); ac(); };
  { const _p = window.profilAc; if (_p) window.profilAc = function () { _p.apply(this, arguments); const el = $('profilEkran'); if (el && !$('eriBtn')) el.insertAdjacentHTML('beforeend', `<button id="eriBtn" class="btn" style="margin:12px auto 0;max-width:340px;width:100%" onclick="eriAc()">${t('Hareket ve performans', 'Motion and performance')}</button>`); }; }

  /* ---- Yeni özellikler için yerel analitik (kişisel veri yok) ---- */
  const izle = (ad, olay, veri) => { const f = window[ad]; if (typeof f !== 'function') return; window[ad] = function () { try { analitik(olay, typeof veri === 'function' ? veri.apply(null, arguments) : veri); } catch (e) { hataKaydi(e, 'eri-izle'); } return f.apply(this, arguments); }; };
  izle('gunlukBasla', 'gunluk_basla'); izle('sirBul', 'sir_bulundu'); izle('stilAl', 'stil_al', (tur, id) => ({ tur, id: String(id) })); izle('pasAl', 'pas_al', i => ({ basamak: i }));
  izle('kolFoto', 'foto_modu'); izle('kimlikAc', 'kimlik_ac'); izle('telsizAc', 'telsiz_ac'); izle('eriAc', 'erisim_ac');
  menuSonra('eri-uygula', uygula); uygula();
  window.__eriTest = { ER, uygula, ac };
})();
