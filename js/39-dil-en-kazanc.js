/* ColoniX — İngilizce sözlük: kazanç kartı / ödül çubuğu / harita */
Object.assign(DIL_EN.tam, {
  'altın': 'gold', 'Kalkan': 'Shield', 'Kara delik': 'Black hole', 'Süre': 'Time', 'Radar': 'Radar', 'Boost': 'Boost',
  'BÖLÜM': 'LEVEL', 'TAMAMLANDI': 'COMPLETE', 'Kazandığın altın': 'Gold earned', 'Bölüm tamamlama': 'Level complete', 'Kalan süre bonusu': 'Time left bonus',
  'Sıralama bonusu': 'Rank bonus', 'Türbin ve sera': 'Turbine and greenhouse', 'BOSS bölümü': 'BOSS level', 'Günün ilk galibiyeti': "Day's first win", 'Oyun içi: hedef, kombo, taş': 'In game: targets, combos, stones',
  'Reklam bonusu (2×)': 'Ad bonus (2×)', '2× alındı': '2× claimed', 'Reklam izle • 2×': 'Watch ad • 2×', 'Devam': 'Continue',
  'Bulunduğun gezegen': 'Current planet', 'Bu gezegendeki kaşifler': 'Explorers on this planet', 'kaşif': 'explorers', '◎ Bulunduğum gezegene git': '◎ Go to my planet'
});
DIL_EN.kalip.push(
  [/^👥 ([\d.,]+) kaşif bu gezegende \(simülasyon\)$/, '👥 $1 explorers on this planet (simulation)'], [/^👥 ([\d.,]+) kaşif$/, '👥 $1 explorers'], [/^\(simülasyon\)$/, '(simulation)'],
  [/^Reklam izle • 2× \(\+(\d+)\)$/, 'Watch ad • 2× (+$1)'], [/^BÖLÜM (\d+) TAMAMLANDI$/, 'LEVEL $1 COMPLETE'], [/^Sıralama bonusu ×([\d.]+)$/, 'Rank bonus ×$1'], [/^Kazandığın altın • 2×$/, 'Gold earned • 2×']
);
Object.assign(DIL_EN.tam, { 'Yarım kalan oyun': 'Unfinished game', 'Kaldığın yerden devam edebilirsin.': 'You can pick up where you left off.', 'KALDIĞIN YERDEN DEVAM ET': 'RESUME WHERE YOU LEFT OFF', 'YENİ BAŞLA': 'START OVER', 'az önce': 'just now', 'dk önce': 'min ago' });
Object.assign(DIL_EN.tam, { 'Bu oyunda toplanan altın': 'Gold collected this game', 'Puan': 'Score' });
DIL_EN.kalip.push([/^Hedef: (\w+)$/, 'Target: $1']);
DIL_EN.kalip.push([/^🔭 Teleskop: Bölüm (\d+) bitince açılır \((\d+)\/(\d+)\)$/, '🔭 Telescope: unlocks after Level $1 ($2/$3)']);
Object.assign(DIL_EN.tam, { 'Teleskop': 'Telescope' });
Object.assign(DIL_EN.tam, {
  'Hatıralar': 'Keepsakes', 'Arazideki ➕ işaretine dokun, yapı seç. Karakteri tutup sürükleyerek yürüt.': 'Tap a ➕ on the land to build. Drag your character to walk.',
  'Aşağıdan onar.': 'Repair below.', 'Arsalar dolu. Yapıları yükselt, sefere çık.': 'All plots full. Upgrade buildings, go on expeditions.', 'Kaynağın yeter: ➕ işaretine dokun, yapı kur.': 'You have enough: tap a ➕ to build.',
  'Bu koloni tamamlandı.': 'This colony is complete.', '🤿 Dalış yap': '🤿 Dive'
});
DIL_EN.kalip.push([/^Hasarlı yapı var \((\d+)\)\. Aşağıdan onar\.$/, 'Damaged building ($1). Repair below.'], [/^Kaynak için bölüm oyna\. Dolaş, keşif noktalarını bul \((\d+)\/5\)\.$/, 'Play a level for resources. Explore, find discovery spots ($1/5).'],
  [/^Eksik malzemeyi altınla al ya da reklam izle \(bugün (\d+) hak\)\.$/, 'Buy missing materials with gold or watch an ad ($1 left today).']);
(function () { if (typeof DIL_EN !== 'undefined' && DIL_EN.kalip) DIL_EN.kalip.push([/Altınla Devam Et \((\d+)\)/, 'Continue with Gold ($1)']); })();
