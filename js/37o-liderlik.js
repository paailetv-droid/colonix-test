/* ColoniX — Liderlik tablosu (istemci). Plan: tasarim/liderlik-tablosu.md
   • Yapılandırma yoksa (window.LB_CONFIG.projectId boş) özellik KAPALI: hiçbir ağ isteği, hiçbir görünür değişiklik yok.
   • Skor: haftalık puan = v3.puan − hafta başındaki puan. Arka planda gönderilir, başarısızsa v3.lb.kuyruk'ta bekler.
   • Kimlik: Firebase anonim girişi (REST). Liste/skor: yalnız Firestore REST (ücretsiz Spark plan, sunucu fonksiyonu YOK); doğrulama firestore.rules içinde.
   • Test: window.__lbSahte = { gonder(veri), liste(hafta) } verilirse ağ yerine o kullanılır. */
(function () {
  'use strict';
  const T = (a, b) => (window.dilCevir ? window.dilCevir(a) : a);
  // Firebase web yapılandırması (gizli değil). aktif:false → sunucu fonksiyonları yayına alınana kadar özellik GİZLİ kalır.
  window.LB_CONFIG = window.LB_CONFIG || { apiKey: 'AIzaSyCrYDzBL0r3v88bJ9pnEPgLJ-nq6m8VhVA', projectId: 'colonix-lig', bolge: 'europe-west1', aktif: false };
  const C = () => window.LB_CONFIG || {};
  const acikMi = () => !!(window.__lbSahte || (C().projectId && C().aktif));
  const L = () => (v3.lb = v3.lb || { iz: 0, kuyruk: [], haf: '', bas: 0, son: 0, kimlik: null });
  const hafta = (t) => { const d = new Date(t || Date.now()); const g = (d.getUTCDay() + 6) % 7; const pzt = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - g); return new Date(pzt).toISOString().slice(0, 10); };
  const kalanGun = () => { const p = new Date(hafta() + 'T00:00:00Z').getTime() + 7 * 864e5; return Math.max(0, Math.ceil((p - Date.now()) / 864e5)); };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  window.lbHafta = hafta;

  function haftaGuncelle() { const l = L(), h = hafta(); if (l.haf !== h) { l.haf = h; l.bas = v3.puan || 0; l.kuyruk = []; v3Yaz(); } return h; }
  const haftalikPuan = () => { haftaGuncelle(); return Math.max(0, (v3.puan || 0) - L().bas); };

  /* ---- ağ ---- */
  async function jetonAl() {
    const l = L(), k = l.kimlik, c = C();
    if (k && k.bitis > Date.now() + 60000) return k;
    let r, j;
    if (k && k.yenile) {
      r = await fetch('https://securetoken.googleapis.com/v1/token?key=' + c.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(k.yenile) });
      j = await r.json(); if (!r.ok) throw new Error('jeton'); l.kimlik = { jeton: j.id_token, yenile: j.refresh_token, bitis: Date.now() + j.expires_in * 1000, uid: k.uid };
    } else {
      r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + c.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"returnSecureToken":true}' });
      j = await r.json(); if (!r.ok) throw new Error('giris'); l.kimlik = { jeton: j.idToken, yenile: j.refreshToken, bitis: Date.now() + j.expiresIn * 1000, uid: j.localId };
    }
    v3Yaz(); return l.kimlik;
  }
  /* Firestore REST (Spark/ücretsiz plan, sunucu fonksiyonu yok): kurallar firestore.rules içinde — doğrulama orada yapılır */
  const FS = () => 'https://firestore.googleapis.com/v1/projects/' + C().projectId + '/databases/(default)/documents';
  async function fs(yol, govde, yontem) {
    const k = await jetonAl();
    const r = await fetch(FS() + yol, { method: yontem || 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + k.jeton }, body: govde ? JSON.stringify(govde) : undefined });
    if (!r.ok) throw new Error('http' + r.status); return r.status === 204 ? null : r.json();
  }
  const dv = (x) => x.integerValue !== undefined ? +x.integerValue : x.stringValue;
  async function yaz(koleksiyon, uid, alanlar) {
    const k = await jetonAl(), ad = 'projects/' + C().projectId + '/databases/(default)/documents/' + koleksiyon + '/' + uid, f = {};
    Object.keys(alanlar).forEach(a => { f[a] = typeof alanlar[a] === 'number' ? { integerValue: String(alanlar[a]) } : { stringValue: alanlar[a] }; });
    return fs(':commit', { writes: [{ update: { name: ad, fields: f }, updateTransforms: [{ fieldPath: 'guncelleme', setToServerValue: 'REQUEST_TIME' }] }] });
  }
  async function gonderAg(v) {
    const k = await jetonAl(), l = L(); l.haflar = (l.haflar || []).filter(h => h !== v.hafta).concat(v.hafta).slice(-6);
    await yaz('skorlar/' + v.hafta + '/oyuncular', k.uid, { ad: v.ad, puan: v.puan, bolum: v.bolum });
    await yaz('tumzamanlar', k.uid, { ad: v.ad, zirve: v.bolum, toplam: v.puan });
  }
  async function listeAgi(h) {
    const k = await jetonAl(), tum = h === 'tum', alan = tum ? 'zirve' : 'puan', kol = tum ? 'tumzamanlar' : 'oyuncular', ebeveyn = tum ? '' : '/skorlar/' + h;
    const q = await fs(ebeveyn + ':runQuery', { structuredQuery: { from: [{ collectionId: kol }], orderBy: [{ field: { fieldPath: alan }, direction: 'DESCENDING' }], limit: 50 } });
    const liste = q.filter(x => x.document).map(x => { const f = x.document.fields, uid = x.document.name.split('/').pop(); return { ad: dv(f.ad), puan: dv(f[alan]), ben: uid === k.uid }; });
    let sira = 0; const ben = liste.find(x => x.ben);
    if (ben) sira = liste.indexOf(ben) + 1;
    else try {
      const m = await fs(ebeveyn + '/' + kol + '/' + k.uid, null, 'GET'), mp = +m.fields[alan].integerValue;
      const c = await fs(ebeveyn + ':runAggregationQuery', { structuredAggregationQuery: { aggregations: [{ alias: 'n', count: {} }], structuredQuery: { from: [{ collectionId: kol }], where: { fieldFilter: { field: { fieldPath: alan }, op: 'GREATER_THAN', value: { integerValue: String(mp) } } } } } });
      sira = 1 + +c[0].result.aggregateFields.n.integerValue;
    } catch (e) { sira = 0; }
    return { liste, sira };
  }
  async function silAg() {
    const k = await jetonAl(), l = L();
    await Promise.all([fs('/tumzamanlar/' + k.uid, null, 'DELETE').catch(() => 0)].concat((l.haflar || [hafta()]).map(h => fs('/skorlar/' + h + '/oyuncular/' + k.uid, null, 'DELETE').catch(() => 0))));
  }
  const gonderAgi = (v) => window.__lbSahte ? window.__lbSahte.gonder(v) : gonderAg(v);
  const listeAg = (h) => window.__lbSahte ? window.__lbSahte.liste(h) : listeAgi(h);
  const sil = () => window.__lbSahte && window.__lbSahte.sil ? window.__lbSahte.sil() : silAg();

  let mesgul = false;
  async function gonder(zorla) {
    if (!acikMi() || mesgul || L().iz !== 1) return false;
    const l = L(), h = haftaGuncelle(), p = haftalikPuan();
    if (!zorla && (p === l.son || Date.now() - (l.sonT || 0) < 60000)) return false;
    mesgul = true;
    try {
      await gonderAgi({ hafta: h, ad: String(v3.ad || 'Kozmonot').slice(0, 16), puan: p, bolum: v3.zirve || 0 });
      l.son = p; l.sonT = Date.now(); l.kuyruk = []; v3Yaz(); return true;
    } catch (e) { l.kuyruk = [{ hafta: h, puan: p }]; v3Yaz(); return false; } // sessiz: internet gelince tekrar denenir
    finally { mesgul = false; }
  }
  window.lbGonder = gonder;

  /* ---- arayüz ---- */
  function katman() { let k = document.getElementById('lbEkran'); if (!k) { k = document.createElement('div'); k.id = 'lbEkran'; k.style.cssText = 'position:absolute;inset:0;z-index:260;background:rgba(6,4,15,.96);display:flex;flex-direction:column;padding:14px;overflow-y:auto;-webkit-overflow-scrolling:touch;color:#fff'; (document.getElementById('kozmosKasa') || document.body).appendChild(k); } return k; }
  window.lbKapat = function () { const k = document.getElementById('lbEkran'); if (k) k.remove(); };
  window.lbIzinVer = function (e) { L().iz = e ? 1 : 0; v3Yaz(); if (e) gonder(true).then(() => window.lbAc()); else window.lbAc(); };
  window.lbVeriSil = async function () { try { await sil(); } catch (e) { } const l = L(); l.iz = 0; l.kimlik = null; l.son = 0; l.kuyruk = []; v3Yaz(); toastGoster(T('Liderlik verin silindi'), 'emerald'); window.lbAc(); };
  window.lbAc = async function (sek) {
    if (!acikMi()) return; const l = L(), k = katman(); sek = sek || 'haf';
    const bas = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><div class="font-display" style="font-size:22px;font-weight:900;color:#fde68a">🏆 ${T('Liderlik')}</div><button class="lingo-btn lingo-altin" style="width:34px;height:34px;border-radius:12px;font-weight:900" onclick="lbKapat()" aria-label="Kapat">✕</button></div>`;
    if (l.iz !== 1) {
      k.innerHTML = bas + `<div style="margin:auto 0;text-align:center"><div style="font-size:54px">🌍</div><div style="font-size:18px;font-weight:800;margin:10px 0">${T('Skorun takma adınla herkese açık listede görünür.')}</div><div style="font-size:13px;opacity:.75;margin-bottom:18px">${T('Yalnız takma ad, puan ve bölüm gönderilir. İstediğin zaman kapatabilirsin.')}</div><button class="lingo-btn lingo-yesil font-display" style="width:100%;padding:14px;border-radius:18px;font-weight:900;font-size:18px" onclick="lbIzinVer(true)">${T('Listede görün')}</button><button class="lingo-btn" style="width:100%;margin-top:10px;padding:12px;border-radius:18px;font-weight:800" onclick="lbKapat()">${T('Şimdi değil')}</button></div>`; return;
    }
    k.innerHTML = bas + `<div style="text-align:center;opacity:.7;margin:30px 0">${T('Yükleniyor…')}</div>`;
    let d; try { await gonder(false); d = await listeAg(sek === 'haf' ? hafta() : 'tum'); } catch (e) { d = null; }
    const sekme = (id, ad) => `<button class="lingo-btn ${sek === id ? 'lingo-altin' : ''}" style="flex:1;padding:10px;border-radius:14px;font-weight:900" onclick="lbAc('${id}')">${ad}</button>`;
    let ic;
    if (!d) ic = `<div style="text-align:center;margin:30px 0;opacity:.85">${T('Liste şu an alınamadı. Bağlantını kontrol edip tekrar dene.')}<br><button class="lingo-btn lingo-altin" style="margin-top:12px;padding:10px 18px;border-radius:14px;font-weight:900" onclick="lbAc('${sek}')">${T('Tekrar dene')}</button></div>`;
    else ic = `<div style="font-size:12px;opacity:.7;text-align:center;margin:8px 0">${sek === 'haf' ? T('Kalan süre') + ': ' + kalanGun() + ' ' + T('gün') : ''}</div>` +
      d.liste.map((x, i) => `<div style="display:flex;align-items:center;gap:10px;padding:9px 12px;margin-bottom:6px;border-radius:14px;background:${x.ben ? 'rgba(250,204,21,.18)' : 'rgba(255,255,255,.06)'};${x.ben ? 'border:1px solid #fde68a' : ''}"><div style="width:30px;font-weight:900;color:${i < 3 ? '#fde68a' : '#cbd5e1'}">${i + 1}</div><div style="flex:1;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.ad)}</div><div style="font-weight:900">${x.puan}</div></div>`).join('') +
      (d.sira ? `<div style="text-align:center;margin-top:10px;font-weight:900;color:#fde68a">${T('Senin sıran')}: #${d.sira}</div>` : '');
    k.innerHTML = bas + `<div style="display:flex;gap:8px">${sekme('haf', T('Haftalık'))}${sekme('tum', T('Tüm zamanlar'))}</div>${ic}<div style="margin-top:auto;padding-top:16px;display:flex;gap:8px"><button class="lingo-btn" style="flex:1;padding:10px;border-radius:14px;font-size:12px;font-weight:800" onclick="lbIzinVer(false)">${T('Listeden çık')}</button><button class="lingo-btn" style="flex:1;padding:10px;border-radius:14px;font-size:12px;font-weight:800" onclick="lbVeriSil()">${T('Verimi sil')}</button></div>`;
  };

  /* Ana sayfaya giriş düğmesi: yalnız özellik açıksa ve koloni açıldıysa (bölüm 3+) */
  function dugme() {
    const a = document.getElementById('v11Ana'); if (!acikMi() || !a || document.getElementById('lbGiris')) return;
    if (!window.__kademeHepsi && (v3.zirve || 0) < 3) return;
    const b = document.createElement('button'); b.id = 'lbGiris'; b.className = 'lingo-btn lingo-altin'; b.style.cssText = 'margin:8px auto;padding:10px 18px;border-radius:16px;font-weight:900;display:block';
    b.textContent = '🏆 ' + T('Liderlik'); b.onclick = () => window.lbAc(); a.appendChild(b);
  }
  menuSonra('liderlik', function () { if (!acikMi()) return; haftaGuncelle(); dugme(); gonder(false); });
})();
