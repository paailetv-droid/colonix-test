/* ColoniX — gezegen geçişi: "Sonraki bölüm" yeni bir gezegen bölümü (11, 21, 31…) açıyorsa kısa sinema (≈4,5 sn, dokununca geçilir).
   js/05 sonrakiGezegeneCekirdek bunu çağırır: gezegenGecisSinema(devam). Düello ve hareket azaltma modunda atlanır/kısalır. */
(function () {
  const EN = () => window.dilAl && window.dilAl() === 'en', t = (a, b) => EN() ? b : a, SURE = 4500;
  window.gezegenGecisMi = n => n > 1 && (n - 1) % 10 === 0;
  window.gezegenGecisSinema = function (devam) {
    let bitti = false; const bit = () => { if (bitti) return; bitti = true; cancelAnimationFrame(raf); clearTimeout(zm); ov.style.opacity = 0; setTimeout(() => { ov.remove(); try { devam(); } catch (e) { hataKaydi(e, 'gez-gecis-devam'); } }, 320); };
    let raf = 0, zm = 0, ov;
    try {
      const g = aktifGezegenVeHedefleriAl().gezegen, rn = document.body.classList.contains('eri-hareket');
      ov = document.createElement('div'); ov.id = 'gezGecis'; ov.setAttribute('data-noemoji', '1');
      ov.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#03040f;opacity:0;transition:opacity .35s;display:flex;align-items:center;justify-content:center;touch-action:manipulation';
      const cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; ov.appendChild(cv);
      const tx = document.createElement('div'); tx.style.cssText = 'position:absolute;left:0;right:0;bottom:11%;text-align:center;color:#fff;padding:0 24px;opacity:0;transition:opacity .9s;text-shadow:0 2px 18px rgba(0,0,0,.8)';
      tx.innerHTML = `<div style="font:800 12px Figtree,system-ui;letter-spacing:.22em;color:#7dd3fc">${t('GEZEGEN GEÇİŞİ TAMAMLANDI', 'PLANET TRANSIT COMPLETE')}</div><div style="font:800 34px Unbounded,Figtree,system-ui;margin:10px 0 8px;color:#fde68a">${g.ad}</div><div style="font:600 15px Figtree,system-ui;color:#e2e8f0">${t('Yeni gezegene ulaştık. Koloni yeni arsalar kazandı.', 'We have reached a new planet. The colony gained new plots.')}</div><div style="font:600 11px Figtree,system-ui;color:#94a3b8;margin-top:22px">${t('Devam etmek için dokun', 'Tap to continue')}</div>`;
      ov.appendChild(tx); document.body.appendChild(ov); requestAnimationFrame(() => { ov.style.opacity = 1; });
      const c = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1); const W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr;
      const yildiz = Array.from({ length: 140 }, () => ({ a: Math.random() * 6.283, r: Math.random(), h: .4 + Math.random() * 1.2 }));
      const t0 = performance.now(); let metin = false;
      try { muzikMotoru.efektCal('yasam'); muzikMotoru.titret([30, 40, 60]); } catch (e) { hataKaydi(e, 'gez-gecis-ses'); }
      const ciz = now => {
        const k = Math.min(1, (now - t0) / SURE), cx = W / 2, cy = H * .36, mx = Math.hypot(W, H) / 2;
        c.fillStyle = 'rgba(3,4,15,.35)'; c.fillRect(0, 0, W, H);
        // ışık hızı: yıldızlar merkezden dışa uzar, sonra yavaşlar
        const hiz = rn ? .02 : k < .55 ? .02 + k * .09 : Math.max(.004, .07 * (1 - (k - .55) / .45));
        yildiz.forEach(s => { s.r += hiz * s.h * (.3 + s.r); if (s.r > 1) { s.r = .02; s.a = Math.random() * 6.283; } const r0 = s.r * mx, r1 = r0 + (k < .6 ? 3 + s.r * 70 * (k < .55 ? k * 1.6 : 1 - k) : 2) * dpr; c.strokeStyle = `rgba(200,225,255,${.25 + s.r * .7})`; c.lineWidth = dpr * (.6 + s.r); c.beginPath(); c.moveTo(cx + Math.cos(s.a) * r0, cy + Math.sin(s.a) * r0); c.lineTo(cx + Math.cos(s.a) * r1, cy + Math.sin(s.a) * r1); c.stroke(); });
        // gezegen: uzaktan yaklaşır
        const p = Math.max(0, Math.min(1, (k - .3) / .55)), e = 1 - Math.pow(1 - p, 3), R = (rn ? .26 : .03 + .23 * e) * Math.min(W, H) * 1.05;
        if (p > 0) { const gr = c.createRadialGradient(cx - R * .35, cy - R * .35, R * .1, cx, cy, R); gr.addColorStop(0, g.anaRenk || '#38bdf8'); gr.addColorStop(.7, g.ikincilRenk || '#34d399'); gr.addColorStop(1, '#04101c'); const ha = c.createRadialGradient(cx, cy, R * .9, cx, cy, R * 1.35); ha.addColorStop(0, (g.anaRenk || '#38bdf8') + '66'); ha.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = ha; c.beginPath(); c.arc(cx, cy, R * 1.35, 0, 7); c.fill(); c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill(); }
        if (k > .55 && !metin) { metin = true; tx.style.opacity = 1; }
        if (k >= 1) return bit();
        raf = requestAnimationFrame(ciz);
      };
      raf = requestAnimationFrame(ciz);
      setTimeout(() => { ov.addEventListener('click', bit); }, 1200);
      zm = setTimeout(bit, SURE + 2500);
    } catch (e) { hataKaydi(e, 'gez-gecis'); try { ov && ov.remove(); } catch (x) { } devam(); }
  };
})();
