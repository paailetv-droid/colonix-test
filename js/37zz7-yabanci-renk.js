/* ColoniX — Yabancı element RENGİ (kullanıcı kararı, ZORLUK.yabanciRenk).
   1-17. bölüm: her yabancı, iki hedeften de belirgin farklı renkte → oyuncu farkı görür. 18'den sonra: yabancıların bir kısmı hedefe benzer renkte → zorlaşır.
   Hedefler en son js/37y ve js/37zy'de kesinleştiği için bu katman en sonda çalışır; yalnız yabancının TÜRÜNÜ değiştirir (pay ve tür sayısı aynı). Düello kendi dizisini kullanır, etkilenmez.
   Test: tests/yabanci_renk.js */
(function () {
  'use strict';
  const Y = ZORLUK.yabanciRenk, sec = d => d[Math.floor(Math.random() * d.length)];
  const yakin = (x, cift) => Math.min(...cift.map(c => blokFark(x, c)));
  const _bes = bolumElSec;
  bolumElSec = function (b) {
    const e = _bes(b); if (e._renk) return e; e._renk = 1;
    const F = [...new Set(e.havuz)].filter(x => !e.cift.includes(x)); if (!F.length) return e;
    const HV = b < 15 ? GERCEK_EL : TUM_EL, es = {}, bos = () => HV.filter(x => !e.cift.includes(x) && !F.includes(x) && !Object.values(es).includes(x));
    if (b <= Y.son) F.forEach(f => {
      if (yakin(f, e.cift) >= Y.fark) return;
      const a = bos(), u = a.filter(x => yakin(x, e.cift) >= Y.fark); es[f] = u.length ? sec(u) : a.sort((p, q) => yakin(q, e.cift) - yakin(p, e.cift))[0]; // tek tonlu temada (Buz) en farklısı
    });
    else { // tepkime ortağı havuzun sonundadır: önce baştakiler değişir
      const m = Math.min(F.length, Y.benzer.find(k => b <= k[0])[1]) - F.filter(f => yakin(f, e.cift) < Y.yakin).length;
      F.filter(f => yakin(f, e.cift) >= Y.yakin).slice(0, Math.max(0, m)).forEach(f => { es[f] = sec(bos().sort((p, q) => yakin(p, e.cift) - yakin(q, e.cift)).slice(0, 8)); });
    }
    e.havuz = e.havuz.map(x => es[x] || x); return e;
  };
})();
