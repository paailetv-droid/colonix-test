/* EN: Evin içi (js/37u-ev-ici.js) */
Object.assign(DIL_EN.tam, {
  '‹ Dışarı': '‹ Outside', 'Enerji': 'Energy', 'Tokluk': 'Fullness', 'Yatak': 'Bed', 'Element dolabı': 'Element cabinet', 'Pencere: deneme kutusu': 'Window: trial box', 'Laboratuvar tezgâhı': 'Lab bench', 'Mutfak': 'Kitchen', 'Erzak rafı': 'Supply shelf',
  'Temel besin tohumu': 'Basic food seed', 'Yapraklı yeşillik tohumu': 'Leafy greens seed', 'Domates tohumu': 'Tomato seed', 'Biber tohumu': 'Pepper seed', 'Havuç tohumu': 'Carrot seed', 'Kök sebze': 'Root vegetable', 'Yeşillik': 'Greens', 'Domates': 'Tomato', 'Biber': 'Pepper', 'Havuç': 'Carrot',
  'Karbon, oksijen ve hidrojen: tüm besinlerin temeli.': 'Carbon, oxygen and hydrogen: the basis of all food.', 'Azot yaprak büyümesini sağlar; su (H + O) ile birleşir.': 'Nitrogen drives leaf growth; it combines with water (H + O).', 'Azot, fosfor, potasyum: gübrenin üç temel taşı (NPK).': 'Nitrogen, phosphorus, potassium: the three pillars of fertilizer (NPK).', 'Kalsiyum meyveyi sağlamlaştırır, magnezyum yaprağı yeşertir.': 'Calcium firms the fruit, magnesium greens the leaf.', 'Fosfor kök gelişimini, potasyum tatlılığı artırır.': 'Phosphorus helps roots grow, potassium adds sweetness.',
  'Uyu': 'Sleep', 'Zzz…': 'Zzz…', 'Yemek hazırlanıyor…': 'Cooking…', 'Boşalt': 'Clear', 'Birleştir': 'Combine', 'Elementlerin': 'Your elements', 'Tohumların': 'Your seeds', 'Dolap boş. Bölüm oyna.': 'The cabinet is empty. Play a level.', 'Henüz element yok. Bölüm oyna.': 'No elements yet. Play a level.', 'Henüz tohum yok. Bir reçete dene.': 'No seeds yet. Try a recipe.',
  'Evin içi': 'Inside the house', 'Bilinmeyen tohum': 'Unknown seed', 'Sera': 'Greenhouse', 'Deneme kutusu': 'Trial box', 
  'Tek odalı sıcak bir ev.': 'A warm one-room home.', 'Oda genişledi, asma katta yatak var.': 'The room grew; the bed is on a loft.', 'Konforlu, ışıl ışıl bir yaşam alanı.': 'A comfortable, glowing living space.', ' Dokun: yatak, mutfak, laboratuvar, dolap, reçete, pencere.': ' Tap: bed, kitchen, lab, cabinet, recipe, window.',
  'Bu formül daha açılmadı': 'This formula is not unlocked yet', 'Reaksiyon olmadı. Elementler yerinde duruyor. Reçeteye bak.': 'No reaction. Your elements are untouched. Check the recipe.', 'Tezgâh dolu: 3 element': 'Bench full: 3 elements',
  'Mutfak ': 'Kitchen ', 'Erzaktan yemek hazırla (+40 tokluk)': 'Cook from supplies (+40 fullness)', 'Taze yemek hazırla (2 sebze → +65 tokluk, +10 enerji)': 'Cook a fresh meal (2 veg → +65 fullness, +10 energy)', 'Tok ve dinç olmak bölüm başına küçük bir süre bonusu verir.': 'Being full and energetic gives a small time bonus each level.', 'Afiyet olsun': 'Enjoy your meal', 'Afiyet olsun. Erzak azalıyor…': 'Enjoy your meal. Supplies are running low…',
  'Yeni gün. Enerjin doldu': 'New day. Energy restored', 'Yeni gün. Enerjin doldu, filiz büyüdü': 'New day. Energy restored, the sprout grew', 'Günaydın. Dokun: yatak, mutfak, laboratuvar…': 'Good morning. Tap: bed, kitchen, lab…',
  'Üç elementi laboratuvarda birleştir: doğru reçete 2 tohum verir.': 'Combine three elements in the lab: the right recipe yields 2 seeds.', 'Dolaptan 3 element seç, sonra birleştir. Reçete duvarda asılı.': 'Pick 3 elements from the cabinet, then combine. The recipe hangs on the wall.', 'Bölümlerde topladığın elementler burada tüp tüp durur. Hangisi azsa sonraki bölümde ona odaklan.': 'Elements you collect in levels sit here in tubes. Focus on the scarce ones next level.',
  'Sera sayesinde yuvalar çoğaldı.': 'The greenhouse added more slots.', 'Pencerenin önündeki rüzgâra dayanıklı küçük toprak kutusu. Burada bir şeyler yetişebiliyor. Asıl yetiştiricilik sera kurulunca başlar.': 'A small wind-proof soil box by the window. Things can grow here. Real farming starts once you build a greenhouse.', 'Uyku ve bölümler büyütür.': 'Sleep and levels make it grow.'
});
DIL_EN.kalip.push([/^Bölüm (\d+)'de açılır$/, 'Unlocks at Level $1'], [/^(.+) ×(\d+) elde edildi$/, '$1 ×$2 obtained'], [/^(.+) ekildi$/, '$1 planted'], [/^(.+) hazır!$/, '$1 ready!'], [/^(.+) büyüyor$/, '$1 growing']);
Object.assign(DIL_EN.tam, { 'Sera içine gir': 'Enter the greenhouse', 'Hasat et': 'Harvest', 'Hepsini hasat et': 'Harvest all', 'Bilgi': 'Info', 'Geri': 'Back', 'Tohum yok. Evdeki laboratuvarda üret.': 'No seeds. Make some in the lab at home.', 'Su az: bölüm oyna ya da gölet kur.': 'Low on water: play a level or build a pond.', 'Uyku ve bölümler de büyütür.': 'Sleep and levels also make it grow.', '2. sera ile': 'With 2nd greenhouse', 'HAZIR': 'READY', 'SU': 'WATER', 'Sera nasıl çalışır?': 'How does the greenhouse work?' });
DIL_EN.kalip.push([/^Sera • Seviye (\d+)$/, 'Greenhouse • Level $1'], [/^(\d+)\/(\d+) yuva dolu • Su: (\d+)$/, '$1/$2 slots full • Water: $3'], [/^Yatak (\d+): boş$/, 'Bed $1: empty'], [/^Yatak (\d+)$/, 'Bed $1'], [/^(.+): hazır!$/, '$1: ready!'], [/^(.+): büyüyor$/, '$1: growing'], [/^Sera hasadı: (\d+) sebze \+ 1 tohum \+ 8 altın\.$/, 'Greenhouse harvest: $1 veg + 1 seed + 8 gold.'], [/^Sula \((\d+) su, \+0,5 büyüme\) (\d)\/(\d)$/, 'Water ($1 water, +0.5 growth) $2/$3'], [/^Hasat: (\d+) sebze \+ tohum \+ 8 altın$/, 'Harvest: $1 veg + seed + 8 gold']);
Object.assign(DIL_EN.tam, { 'Yeterince dinçsin. Biraz bölüm oyna, yorulunca uyu.': "You're rested enough. Play a few levels, sleep when tired.", 'Yeterince dinçsin. Bölüm oynadıkça yorulursun; o zaman uyu.': "You're rested enough. You get tired as you play levels; sleep then." });
DIL_EN.kalip.push([/^(\d+) sa( (\d+) dk)?$/, '$1 h$2'], [/^Kalan (.+) • her bölüm %(\d+) hızlandırır, uyku da\.$/, '$1 left • each level speeds it up $2%, sleeping too.'], [/^(.+) ×3 \+ tohum \+ (\d+) altın$/, '$1 ×3 + seed + $2 gold'], [/^Hasat et \(\+3 sebze, \+1 tohum, \+(\d+) altın\)$/, 'Harvest (+3 veg, +1 seed, +$1 gold)'], [/^Sula \((\d+) su, süre %(\d+) kısalır\) (\d)\/(\d)$/, 'Water ($1 water, $2% faster) $3/$4'], [/^kalan (.+)$/, '$1 left'], [/^Sera hasadı: (\d+) sebze \+ 1 tohum \+ (\d+) altın\.$/, 'Greenhouse harvest: $1 veg + 1 seed + $2 gold.'], [/^Hasat: (\d+) sebze \+ tohum \+ (\d+) altın$/, 'Harvest: $1 veg + seed + $2 gold']);
/* EN: dört duvarlı oda, yürüme, uyku süre seçici, saat */
Object.assign(DIL_EN.tam, {
  'Mutfak ocağı': 'Kitchen stove', 'Erzak deposu': 'Supply store', 'Kalk': 'Get up', 'Sabaha kadar (07:00)': 'Until morning (07:00)', '2 saat': '2 hours', '4 saat': '4 hours', '6 saat': '6 hours', '8 saat': '8 hours',
  'Uyumsuz karışım: reaksiyon olmadı. Elementler yerinde duruyor. Reçeteye bak.': 'Incompatible mix: no reaction. Your elements are untouched. Check the recipe.',
  'Enerji ve tokluk 40 ve üzerindeyse her bölüm +8 sn ek süre verir (ikisi de: +16 sn). Düşükse yatakta dinlen, mutfakta ye. Zemine dokun: yürü; eşyaya dokun: kullan.': 'At 40 or above, energy and fullness each add +8 s to every level (both: +16 s). If low, rest in bed and eat in the kitchen. Tap the floor to walk; tap an object to use it.',
  'Dokun: yatak, mutfak, laboratuvar, dolap, reçete, pencere. Zemine dokun: yürü.': 'Tap: bed, kitchen, lab, cabinet, recipe, window. Tap the floor to walk.',
  'Karnın aç: mutfağa uğra.': 'You are hungry: visit the kitchen.'
});
DIL_EN.kalip.push([/^Gün (\d+) • (\d\d:\d\d)$/, 'Day $1 • $2'], [/^Zzz… (\d+(?:\.\d+)?) saat uyuyorsun$/, 'Zzz… sleeping $1 hours'], [/^Yeni gün: (\d+)\. Enerji (\d+)$/, 'New day: $1. Energy $2'], [/^Enerji (\d+)$/, 'Energy $1'], [/^Şimdi (\d\d:\d\d) • Enerji (\d+) • Tokluk (\d+)\.( Ne kadar uyuyacaksın\?| Yeterince dinçsin\. Bölüm oynadıkça yorulursun, o zaman uyu\.)$/, (m, a, b, c, d) => `Now ${a} • Energy ${b} • Fullness ${c}.${/Ne kadar/.test(d) ? ' How long will you sleep?' : " You're rested enough. You get tired as you play levels; sleep then."}`], [/^\+(\d+) enerji$/, '+$1 energy']);
DIL_EN.kalip.push([/^Dinç ve tok: \+(\d+) sn$/, 'Rested and fed: +$1 s']);
Object.assign(DIL_EN.tam, { 'Dinçsin: +8 sn (tokluk düşük)': 'Rested: +8 s (fullness low)', 'Tok: +8 sn (enerji düşük)': 'Fed: +8 s (energy low)', 'Yorgun ve açsın: süre bonusu yok. Koloniye dönüp uyu, ye.': 'Tired and hungry: no time bonus. Return to the colony to sleep and eat.' });
/* EN: koloni ekranı yeniden düzenleme */
Object.assign(DIL_EN.tam, {
  'Zemine dokun: yürü. Eve dokun: içeri gir.': 'Tap the ground to walk. Tap the house to go inside.',
  'Tüm arsalar dolu. Yapıları yükselt, sefer düzenle.': 'All plots are built. Upgrade structures or plan an expedition.',
  'Kaynak yeterli: boş arsaya dokunup yapı kur.': 'Enough resources: tap an empty plot to build.',
  'Durum ve görevler': 'Status and tasks', 'Kapat': 'Close', 'Kısa yollar': 'Shortcuts', 'Dinçlik': 'Condition', 'Bonus yok': 'No bonus', 'Uzaya bak': 'Look up', 'Dalış yap': 'Dive',
  'Bu gezegendeki kurulum tamamlandı. +150 altın.': 'Setup on this planet is complete. +150 gold.', 'Yeni gezegene geç': 'Move to the new planet',
  'Enerji ve tokluk 40 ve üzerindeyse her biri +8 sn verir.': 'Each of energy and fullness at 40 or above gives +8 s.'
});
DIL_EN.kalip.push([/^Hasarlı yapı: (\d+)\. Durum panelinden onarım yap\.$/, 'Damaged structures: $1. Repair them from the status panel.'], [/^Sıradaki yapı: (.+), Bölüm (\d+) bitince açılır\. Keşif: (\d+)\/5\.$/, 'Next structure: $1, unlocks after Level $2. Exploration: $3/5.'], [/^Kaynak toplamak için bölüm oyna\. Keşif noktaları: (\d+)\/5\.$/, 'Play levels to gather resources. Discovery points: $1/5.'], [/^\+(\d+) sn \/ bölüm$/, '+$1 s / level'], [/^Enerji (\d+) • Tokluk (\d+) • Her biri 40 ve üzerinde \+8 sn verir\. Evde dinlen ve ye\.$/, 'Energy $1 • Fullness $2 • Each at 40 or above gives +8 s. Rest and eat at home.']);
/* EN: 3 sabit tohum tarifi */
Object.assign(DIL_EN.tam, {
  'Kızıl Kök tohumu': 'Red Root seed', 'Mavi Yosun tohumu': 'Blue Algae seed', 'Kehribar Yosunu tohumu': 'Amber Algae seed', 'Kızıl Kök': 'Red Root', 'Mavi Yosun': 'Blue Algae', 'Kehribar Yosunu': 'Amber Algae', 'Üret': 'Make',
  'Karbon ve oksijen: ilk yeşil sürgün.': 'Carbon and oxygen: the first green shoot.', 'Hidrojen ve azot: sulak yerde büyüyen ot.': 'Hydrogen and nitrogen: a weed of wet ground.', 'Fosfor ve potasyum: karanlıkta hafif parlar.': 'Phosphorus and potassium: glows faintly in the dark.',
  'Henüz tohum yok.': 'No seeds yet.', 'Tohumların': 'Your seeds'
});
DIL_EN.kalip.push([/^Madende (.+)$/, (m, a) => "In the mine " + a], [/^Elementler bölümlerde madenden gelir\. Tarif sabit: (\d+) \+ (\d+) element → 2 tohum\.$/, 'Elements come from mine levels. Fixed recipe: $1 + $2 elements → 2 seeds.'], [/^Üç sabit tarif\. Her biri iki elementten (\d+)'şer alır, 2 tohum verir\. Üretmek için laboratuvar tezgâhına git\.$/, 'Three fixed recipes. Each takes $1 of two elements and gives 2 seeds. Go to the lab bench to make them.'], [/^(.+) tohumu ×2 elde edildi$/, '$1 seed ×2 obtained']);
/* EN: sebzeler, yemekler, bileşim tezgâhı (37u/37y) */
Object.assign(DIL_EN.tam, {
  'Havuç': 'Carrot', 'Marul': 'Lettuce', 'Domates': 'Tomato', 'Mısır': 'Corn', 'Patates': 'Potato', 'Kabak': 'Pumpkin',
  'Havuç tohumu': 'Carrot seed', 'Marul tohumu': 'Lettuce seed', 'Domates tohumu': 'Tomato seed', 'Mısır tohumu': 'Corn seed', 'Patates tohumu': 'Potato seed', 'Kabak tohumu': 'Pumpkin seed',
  'Erzaktan yemek (+40 tokluk)': 'Cook from supplies (+40 fullness)', 'Haşlanmış havuç': 'Boiled carrot', 'Salata': 'Salad', 'Közlenmiş mısır': 'Roasted corn', 'Sebze çorbası': 'Vegetable soup', 'Kabak tatlısı': 'Pumpkin dessert', 'Güveç': 'Stew',
  'Serbest bileşim': 'Compound bench'
});
DIL_EN.kalip.push([/^(.+): (.+) → \+(\d+)$/, '$1: $2 → +$3'], [/^Bölüm (\d+)$/, 'Level $1'], [/^Sebze: (\d+) • Tuz: (\d+) • Şeker: (\d+)$/, 'Veg: $1 • Salt: $2 • Sugar: $3'], [/^Erzak: (\d+)\/(\d+) • Sebze: (\d+) • Tuz: (\d+) • Şeker: (\d+)$/, 'Supplies: $1/$2 • Veg: $3 • Salt: $4 • Sugar: $5']);
/* EN: pişirme, masa, yeme */
Object.assign(DIL_EN.tam, { 'Seyyar masa': 'Portable table', 'Masa': 'Table', 'Masaya otur ve ye': 'Sit down and eat', 'Afiyet olsun…': 'Enjoy your meal…', 'Önce yemeği ye.': 'Eat first.', 'Yemek pişiyor.': 'Dinner is cooking.', 'Boş. Mutfakta yemek pişir.': 'Empty. Cook something in the kitchen.', 'Erzak yemeği': 'Supply meal' });
DIL_EN.kalip.push([/^Hızlandır \((\d+) altın\)$/, 'Speed up ($1 gold)'], [/^(.+) pişiyor$/, '$1 is cooking'], [/^(.+) hazır: masaya otur\.$/, '$1 is ready: sit at the table.'], [/^(.+) hazır$/, '$1 is ready'], [/^Kalan (.+)$/, 'Left: $1'], [/^(.+) pişiyor • kalan (.+)$/, '$1 is cooking • $2 left'], [/^(.+): (.+) → \+(\d+) • (\d+) dk$/, '$1: $2 → +$3 • $4 min'], [/^Erzak yemeği \(\+40 tokluk • (\d+) dk\)$/, 'Supply meal (+40 fullness • $1 min)'], [/^(.+): (\d+) dk$/, '$1: $2 min'], [/^Afiyet olsun: \+(\d+) tokluk$/, 'Enjoy: +$1 fullness'], [/^(\d+) altın gerek$/, '$1 gold needed'], [/^Gaz: %(\d+) • pişirme %5 harcar\.$/, 'Gas: $1% • cooking uses 5%.']);
/* EN: altınla büyütme */
DIL_EN.kalip.push([/^Hemen büyüt \((\d+) altın\)$/, 'Grow now ($1 gold)'], [/^(.+) büyüdü \(−(\d+) altın\)$/, '$1 grown (−$2 gold)']);

Object.assign(DIL_EN.tam, { 'SIRADAKİ': 'NEXT' });
DIL_EN.kalip.push([/^BÖLÜM (\d+)$/, 'LEVEL $1']);

Object.assign(DIL_EN.tam, { 'Pijamanı giydin.': 'You put on your pajamas.' });
DIL_EN.kalip.push([/^☄️ Meteor satırı ve sütunu sildi: (\d+) blok$/, '☄️ Meteor wiped the row and column: $1 blocks']);

Object.assign(DIL_EN.tam, { 'Yeni gezegen! Maden burada sürer. Koloni yeni arsa ve yapı kazandı.': 'New planet! The mine continues here. Your colony gains new plots and buildings.', 'Koloni büyüdü!': 'Colony grew!', 'Koloni tamamlandı!': 'Colony complete!', 'Gelişim hedefi tamam. +150 altın. Yeni gezegen, yeni arsa açar.': 'Growth goal reached. +150 gold. Each new planet opens new plots.' });
DIL_EN.kalip.push([/^(\d+)\. gezegen$/, 'Planet $1'], [/^Bu arsa (\d+)\. gezegende açılır\.$/, 'This plot opens on planet $1.'], [/İstediğin bölüme dokun\. Her yeni gezegen kolonine arsa açar\./, 'Tap any level. Each new planet opens colony plots.']);

Object.assign(DIL_EN.tam, { '🌱 Tohum üretebilirsin': '🌱 You can make seeds', 'Koloniye git: yapı kur, tohum üret': 'Go to colony: build, make seeds', 'Koloniye git: tohum üret': 'Go to colony: make seeds' });

DIL_EN.kalip.push([/^🌱 (.+) tohumu hazır!$/, '🌱 $1 seed ready!']);
Object.assign(DIL_EN.tam, { 'Tohum ekle • Yapı kur': 'Plant seed • Build', '🌱 Tohum ekmeye git': '🌱 Go plant the seed', 'Yeni yapı kur': 'Build something new' });


// Kapsam: NPC (Vael) replikleri + kalan arayüz metinleri
Object.assign(DIL_EN.tam, {
  'Yıldızlar Arası': 'Interstellar', 'Yumuşak pad, cam gibi yavaş arpej, derin pedal; dinlendirici': 'Soft pad, glassy slow arpeggio, deep pedal; calming',
  'Bu ödülü zaten aldın': 'Reward already claimed', 'Bu koleksiyon ödülünü zaten aldın': 'Collection reward already claimed', 'Günlük sandığı zaten aldın': 'Daily chest already claimed',
  'Önce 3 görevi bitirip ödüllerini al': 'Finish 3 missions and claim first', 'Kodu arkadaşına gönder. Aynı parçalarla oynayıp seni geçmeye çalışsın.': 'Send the code to a friend. Same pieces, beat your score.',
  'Kod kopyalandı:': 'Code copied:', '• Paylaş': '• Share', 'Bölüm': 'Level', 'Metan Dalışı': 'Methane Dive', 'Yönet': 'Manage', '• ✓ Kullanımda': '• ✓ In use',
  'Adımız sizin dillerinizde yok. Vael dedin, o kaldı. Biz izleriz, beklemeyi biliriz.': "We have no name in your tongues. You said Vael, so it stays. We watch; we know how to wait.",
  'Ben bu gezegenin sessizliğinden geliyorum. Daha fazlasını söylesem sır bozulur.': 'I come from this planet\'s silence. Say more and the secret breaks.',
  'Kim olduğumu sorman güzel. Çoğu kişi önce ne istediğimi sorar.': 'Good that you ask who I am. Most ask what I want first.',
  'Su hafıza taşır. Her damlası bir yerden geçmiştir.': 'Water carries memory. Every drop has passed through somewhere.',
  'Suyun sesi, bizim dilimize en yakın şey. Dinledin mi hiç?': 'The sound of water is closest to our language. Ever listened?',
  'Bu gezegende su, yıldızlardan önce konuşur.': 'On this planet, water speaks before the stars.',
  'Gökyüzündeki ışık aynı aralıkla gelir. Saymayı bırakma, sayılar sabırlıdır.': 'The light in the sky comes at fixed intervals. Keep counting; numbers are patient.',
  'Yüz on dokuz. O sayıyı kolonin da duyuyor, fark etmesen de.': 'One hundred nineteen. The colony hears that number too, even if you don\'t notice.',
  'Gece geldiğinde ufka bak. Orada her zaman biri bakıyordur.': 'When night falls, watch the horizon. Someone is always watching there.',
  'Kurduklarında bir düzen görüyorum. Acele etmiyorsun, bu iyi.': 'I see order in what you build. You don\'t rush; that\'s good.',
  'Bir ev yalnızca duvar değildir. İçinde yaşayan bekleyiş de onun parçasıdır.': 'A home is not only walls. The waiting inside is part of it.',
  'Korku, bilmenin kapısıdır. Kapıyı kapatma, aralık bırak.': 'Fear is the door to knowing. Don\'t shut it; leave it ajar.',
  'Yalnız hissetmek, bir yerde birinin seni beklediğinin işareti olabilir.': 'Feeling alone may be a sign someone is waiting for you.',
  'Anlıyorum. Burada acele yok, istersen yalnızca yanında dururum.': 'I understand. No rush here; I can simply stand beside you.',
  'Her gezegen bir cümle gibi. Sizin ki henüz yazılıyor.': 'Every planet is like a sentence. Yours is still being written.',
  'Gezegenler birbirini duyar. Sinyaller yalnızca ışıkla gitmez.': 'Planets hear each other. Signals travel by more than light.',
  'Bu gezegen hazırlanmıştı. Neden sizin için olduğunu zamanla anlarsın.': 'This planet was prepared. You will learn why it was for you.',
  'Güven, bir seferde kurulmaz. Ama sen her gelişinde bir taş koyuyorsun.': 'Trust isn\'t built at once. But each visit, you lay a stone.',
  'Barış bir söz değil, tekrar eden bir davranıştır.': 'Peace is not a word, but a repeated act.',
  'Yoldan dönen kişi, yolun bir parçasını yanında getirir. Ne buldun?': 'One who returns from the road brings part of it back. What did you find?',
  'Sefer sırasında gördüklerini bana da anlat, kayıtları dinlemeyi severim.': 'Tell me what you saw on the expedition; I like listening to records.',
  'Müzik, titreşimin sana ait kısmı. Biz de titreşimle konuşuruz.': 'Music is your share of vibration. We speak through vibration too.',
  'Bazı sesler düşünceden önce gelir. Onları dinle.': 'Some sounds come before thought. Listen to them.',
  'Sessizim, ama iyiyim. Sen geldin, ritim biraz değişti.': 'I\'m quiet, but well. You came; the rhythm shifted a little.',
  'Bekliyorum. Beklemek bizde bir yetenektir. Sen nasılsın?': 'Waiting. For us, waiting is a skill. How are you?',
  'Karşılığı gerekmez. Yeter ki devam et.': 'No return needed. Just keep going.',
  'Teşekkürün duyuldu. Sessizlikte de duyulur.': 'Your thanks were heard. Even in silence.',
  'Git, ama dönmeyi unutma. Burası seni bekler.': 'Go, but don\'t forget to return. This place waits for you.',
  'Ritim seninle kalsın. Tekrar geleceğiz.': 'May the rhythm stay with you. We will come again.',
  'Bunu düşünmem gerek. Başka bir yönden anlatabilir misin?': 'I need to think on this. Can you put it another way?',
  'Tam anlayamadım, ama dinliyorum. Biraz daha anlat.': 'I didn\'t fully get it, but I\'m listening. Tell me more.',
  'Bazı şeyler kelimeye sığmaz. Yine de dene, kelimeler iz bırakır.': 'Some things don\'t fit in words. Try anyway; words leave traces.',
  'Hmm. Bu soruya şimdi cevap veremem, ama aklımda tutarım.': 'Hmm. I can\'t answer that now, but I\'ll keep it in mind.',
  'Geçen sefer cömertçe karşılık verdin. Bunu unutmadım.': 'Last time you gave generously. I haven\'t forgotten.',
  'Aramızdaki güven artık kolay kolay sarsılmaz.': 'The trust between us is not easily shaken now.',
  'Henüz birbirimizi tam tanımıyoruz. Acele yok.': 'We don\'t know each other well yet. No hurry.',
  'Bu konuya sık dönüyoruz. Demek ki önemli.': 'We keep returning to this. It must matter.',
  'Aynı yere üçüncü kez geliyoruz; belki cevap orada saklıdır.': 'Third time at the same place; maybe the answer hides there.',
  'En üst seviye': 'Max level', 'Özel teklifler': 'Special offers', 'Başlangıç paketi': 'Starter pack', 'Alındı • teşekkürler': 'Claimed • thanks',
  'Sıralama': 'Ranking', 'İstatistik': 'Stats', 'AdMob TEST kimlikleri kullanılıyor': 'Using AdMob TEST ids',
  'Seranı dengede tut, koloniden onar': 'Keep your greenhouse balanced, repair from the colony', 'Bak': 'Look'
});
Object.assign(DIL_EN.parca, { '📊 İstatistik': '📊 Stats', 'Gece olunca takımyıldızlar belirir.': 'Constellations appear at night.', 'Seranı dengede tut, koloniden onar': 'Keep your greenhouse balanced, repair from the colony', '✓ Kullanımda': '✓ In use', 'Özel teklifler': 'Special offers', 'Başlangıç paketi': 'Starter pack', 'Alındı • teşekkürler': 'Claimed • thanks', 'En üst seviye': 'Max level' });
// Minibar
Object.assign(DIL_EN.tam, { 'Minibar': 'Minibar', 'Hasat ettiğin sebzeler burada durur.': 'Your harvest is kept here.', 'Çiğ ye': 'Eat raw', 'Yemek planı': 'Meal plan', 'Mutfağa git': 'Go to kitchen', 'Tokluk dolu.': 'Already full.', 'Yağ': 'Oil' });
DIL_EN.kalip.push([/^Bölüm (\d+)'de açılır$/, 'Unlocks at level $1'], [/^Yağ: (\d+)$/, 'Oil: $1'], [/^(.+): \+(\d+) tokluk\. Yemekte daha çok doyurur\.$/, '$1: +$2 fullness. More filling cooked.'], [/^(.+) ×(\d+) → Minibar \((\d+)\) • \+tohum • \+(\d+) altın$/, '$1 ×$2 → Minibar ($3) • +seed • +$4 gold'], [/^Tokluk \+(\d+) \(çiğ \+(\d+)\)$/, 'Fullness +$1 (raw +$2)']);
Object.assign(DIL_EN.tam, { 'Demir, Bakır gibi metaller topla': 'Collect metals like iron and copper' });
DIL_EN.kalip.push([/^\+(\d+) altın bölüm sonu • Ev enerjisi \+%(\d+)$/, '+$1 gold per level • Home energy +$2%'], [/^⚡ Türbin: uyku enerjisi \+%(\d+)$/, '⚡ Turbine: sleep energy +$1%'], [/^⚡ Rüzgâr türbini kurarsan uyku enerjisi artar$/, '⚡ Build a wind turbine for more sleep energy']);
Object.assign(DIL_EN.tam, { 'Evine elektrik verir. Metal topla': 'Powers your home. Collect metal', '⚡ Türbin elektriği': '⚡ Turbine power', '⚡ Evin yanına kuruldu': '⚡ Built next to your home' });
Object.assign(DIL_EN.tam, { 'Madde': 'Matter', 'Evine elektrik verir. Element topla': 'Powers your home. Collect elements', 'Element topla': 'Collect elements' });
Object.assign(DIL_EN.tam, { 'Duşakabin': 'Shower', 'Su ve sıcak su: tazelen, enerji kazan.': 'Water and heat: refresh, regain energy.', '🚿 Duş Al': '🚿 Take a shower', '💧 H+O su gerekli': '💧 H+O water needed', '☀️ Güneş paneli: sıcak su': '☀️ Solar panel: hot water', 'Zaten tazesin.': 'Already fresh.', 'Su Deposu': 'Water Tank', 'Duş • Sera': 'Shower • Greenhouse', 'Evine sıcak su verir. Kristal topla': 'Gives hot water. Collect crystal' });
DIL_EN.kalip.push([/^💧 Su deposu (\d+)\/(\d+)( • H\+O su gerekli)?$/, '💧 Water tank $1/$2$3'], [/^☀️ Isı hazır$/, '☀️ Heat ready'], [/^☀️ Güneş paneli kur: sıcak su$/, '☀️ Build solar panel: hot water'], [/^🚿 Tazelendin \+(\d+) enerji$/, '🚿 Refreshed +$1 energy'], [/^💧 (\d+)\/(\d+)( • H\+O su gerekli)?$/, '💧 $1/$2$3']);

Object.assign(DIL_EN.tam, { 'Seraya su verir': 'Waters the greenhouse', 'Su deposu': 'Water tank', 'Fazla yapılar kaldırıldı': 'Extra structures removed' });
DIL_EN.kalip.push([/^Sera suyu • \+(\d+) sn her bölüm$/, 'Greenhouse water • +$1 s per level'], [/^Fazla yapılar kaldırıldı: \+(\d+) altın iade$/, 'Extra structures removed: +$1 gold refund']);
Object.assign(DIL_EN.tam,{'Galaksi tamam! Yeni bölümler yakında.':'Galaxy complete! New levels coming soon.'});
Object.assign(DIL_EN.tam,{'Turp tohumu':'Radish seed','Turp':'Radish','Karbon ve fosfor: çabuk büyür.':'Carbon and phosphorus: grows fast.',
'Salatalık tohumu':'Cucumber seed','Salatalık':'Cucumber','Hidrojen ve potasyum: serin ve sulu.':'Hydrogen and potassium: cool and juicy.',
'Fasulye tohumu':'Bean seed','Fasulye':'Bean','Azot ve fosfor: güçlü yemek.':'Nitrogen and phosphorus: a strong meal.',
'Ispanak tohumu':'Spinach seed','Ispanak':'Spinach','Azot ve oksijen: yeşil ve güçlü.':'Nitrogen and oxygen: green and strong.',
'Patlıcan tohumu':'Eggplant seed','Patlıcan':'Eggplant','Azot ve sodyum: közde lezzetli.':'Nitrogen and sodium: tasty roasted.',
'Soğan tohumu':'Onion seed','Soğan':'Onion','Potasyum ve sodyum: yemeğe tat verir.':'Potassium and sodium: adds flavor.',
'Biber tohumu':'Pepper seed','Biber':'Pepper','Potasyum ve klor: acı ve baharlı.':'Potassium and chlorine: hot and spicy.',
'Brokoli tohumu':'Broccoli seed','Brokoli':'Broccoli','Hidrojen ve klor: en doyurucu yeşil.':'Hydrogen and chlorine: the most filling green.'});
Object.assign(DIL_EN.tam,{'Deneme kutusu':'Seed box','Deneme kutusuna git':'Go to the seed box'});
Object.assign(DIL_EN.tam,{'Deneme kutusu • Sera':'Seed box • Greenhouse'});
Object.assign(DIL_EN.tam,{'Bu tohum yalnız seraya ekilir.':'This seed can only be planted in the greenhouse.','Bazı tohumlar yalnız seraya ekilir.':'Some seeds can only be planted in the greenhouse.'});
Object.assign(DIL_EN.tam,{'Kuru fasulye':'Bean stew','Turp salatası':'Radish salad','Ispanak sote':'Sautéed spinach','Patlıcan kızartma':'Fried eggplant','Soğan çorbası':'Onion soup','Brokoli biber sote':'Broccoli pepper sauté'});
Object.assign(DIL_EN.tam,{'Duşakabin kur':'Build shower','Enerji yenile. Su deposu ve panel ister.':'Restore energy. Needs water tank and panel.','Duşakabin kuruldu':'Shower built','Bugün sulandı':'Watered today','Yarın yine sula.':'Water again tomorrow.','Depodaki sudan tüm bitkilere.':'Waters all plants from the tank.','Günlük sulama tüm bitkileri sular.':'Daily watering waters all plants.','Sulanacak bitki yok':'No plant to water'});
Object.assign(DIL_EN.tam,{'Uyuyorsun: madene in':'Sleeping: go mining','Dışarı çıkmak için madene in.':'Go mining to go out.'});
Object.assign(DIL_EN.tam,{'Yemeğe katkı: +%25 tokluk.':'Adds +25% fullness to a meal.','Tatlıya katkı: +%25 tokluk.':'Adds +25% fullness to a dessert.','Laboratuvarda karıştır. Yemeğe katkı: +%25 tokluk.':'Mix in the lab. Adds +25% fullness to a meal.'});
Object.assign(DIL_EN.tam,{'Yemeklik yağ':'Cooking oil','Yağlı yemeğe katkı: +%25 tokluk.':'Adds +25% fullness to oily dishes.'});
Object.assign(DIL_EN.tam,{'Çiğ kombinasyon':'Raw combos','Salata pişmez: hemen ye.':'Salads are not cooked: eat now.','Ye':'Eat'});
DIL_EN.kalip.push([/^Bölüm (\d+)\/(\d+)$/, "Level $1/$2"]);
Object.assign(DIL_EN.tam,{'Önce su deposunu kur':'Build the water tank first','Önce koloniye su deposu kur.':'Build a water tank in the colony first.'});
DIL_EN.kalip.push([/^Dolapta (.+) eksik: madende topla$/, 'Locker lacks $1: collect in the mine']);
DIL_EN.kalip.push([/^Sv (\d+): Bölüm (\d+) bitince açılır$/, 'Lv $1: opens after level $2'], [/^Bölüm (\d+) bitince açılır$/, 'Opens after level $1']);
Object.assign(DIL_EN.tam,{'Uyuyorsun: oyun kapalı':'Sleeping: game locked','Uyuyorsun: uyan ya da bekle':'Sleeping: wake up or wait','Uyurken oyun oynanmaz.':'No playing while asleep.'});
Object.assign(DIL_EN.tam,{
'Koloniye isim ver: tabela dik.':'Name your colony: put up a sign.','Yeni gezegen! Koloni güçlendi.':'New planet! Colony stronger.','Sera bozuldu: −8 sn':'Greenhouse broke: −8 s','Taş bölümü! Taşlı satırı tamamla.':'Stone level! Complete rows with stones.','Hedef element fırlatılamaz.':'Target elements cannot be launched.','Herkes aynı parçaları alır. En yüksek puanı yap.':'Everyone gets the same pieces. Score the highest.','İkinci şans! Kaldığın yerden devam.':'Second chance! Continue where you left off.','Kesişim bonusu: ortak hücre ×2':'Intersection bonus: shared cell ×2',
'Satırda iki hedef varsa çok olan sayılır.':'If a row has two targets, the larger one counts.','Hedef dışı element çoğalırsa sera bozulur. Yapı hasar alır: koloniden onar.':'Too many non-target elements break the greenhouse. A building is damaged: repair it in the colony.','Tahta dolarsa yardımcı meteor düşer.':'If the board fills up, a helper meteor falls.','Hedef dışı elementi fırlatabilirsin. Hedef elementi fırlatamazsın.':'You can launch non-target elements. You cannot launch target elements.',
'Sera Dengesi':'Greenhouse Balance','Yardımcı Meteor':'Helper Meteor','Fırlatma Kuralı':'Launch Rule'});
DIL_EN.kalip.push([/^Ekip meşgul \((\d+)\/(\d+)\)\. Birini hızlandır\.$/, 'Crew busy ($1/$2). Speed one up.']);
DIL_EN.kalip.push([/^Eksik: (.+)\. Madende topla$/, 'Missing: $1. Collect in the mine']);
DIL_EN.kalip.push([/^Gerek: (\d+) sezon puanı \(sende (\d+)\)$/, 'Need: $1 season points (you have $2)']);
DIL_EN.kalip.push([/^(\d+) altın eksik$/, '$1 gold missing']);
Object.assign(DIL_EN.tam,{'🪨 Taş bölümü! Taşlı satırı tamamla.':'🪨 Stone level! Complete rows with stones.'});
Object.assign(DIL_EN.tam,{'Günün ritmi':'Daily rhythm','Bu vakit tamam.':'This part is done.',"Pin'e dokun: ödül hazır.":'Tap Pin: reward ready.','Şimdi: 1 bölüm oyna.':'Now: play 1 level.','Hediye':'Gift','Bir yapı hasarlı!':'A building is damaged!','Günün ritmi tamam! Bonus verildi.':'Daily rhythm complete! Bonus paid.'});
DIL_EN.kalip.push([/^Pin: (.+) \+(\d+) altın$/, 'Pin: $1 +$2 gold']);
Object.assign(DIL_EN.tam,{'Mizah':'Humor','konuşma tarzı':'talking style','İzle':'Watch','Atla':'Skip','KOMUTAN':'COMMANDER'});
Object.assign(DIL_EN.tam,{'Sor':'Ask'});
Object.assign(DIL_EN.tam,{'Bir yapı hasarlı: Onar.':'A structure is damaged: Repair.','Enerji düşük: uyu ya da içecek iç.':'Low energy: sleep or drink the energy drink.','Karnın aç: bir şey ye.':'You are hungry: eat something.'});
DIL_EN.kalip.push([/^(.+) için (.+) topla$/, 'Collect $2 for $1']);
Object.assign(DIL_EN.tam,{'Pin şarj ünitesi':'Pin charging dock','Pin’in pili düşük: dokun, Şarj et.':'Pin battery low: tap, Charge.','Pin şarj oldu.':'Pin is charged.','Şarj bitti.':'Charging stopped.','Pin şarj oluyor.':'Pin is charging.'});
Object.assign(DIL_EN.tam,{'Zemine dokun: yürü.':'Tap the ground to walk.','Koloni zayıf: madene in.':'Colony is weak: go mining.','Koloni element bekliyor.':'The colony waits for elements.','Yükseltme hazır.':'Upgrade ready.','Yapı kurabilirsin.':'You can build.','Madene in: koloni büyür.':'Go mining: the colony grows.'});
DIL_EN.kalip.push([/^(\d+) yapı hasarlı: Onar\.$/, '$1 damaged: Repair.'],[/^Sıradaki: (.+) \(Bölüm (\d+)\)\.$/, 'Next: $1 (Level $2).']);
Object.assign(DIL_EN.tam,{'Pin seni takip ediyor.':'Pin follows you.','Pin burada bekliyor.':'Pin waits here.','Peşindeyim.':'Right behind you.','Buradayım. Sor.':'I am here. Ask.','Önce şarjı bitir.':'Stop charging first.','Sinyal geldi: İletişim Paneli’ne bak.':'A signal answered: check the Comms Panel.'});
Object.assign(DIL_EN.tam,{'Günde 1 kez, enerjiyi anında doldurur.':'Once a day, refills energy instantly.'});
Object.assign(DIL_EN.tam, { 'Düşünceyle konuşuyor': 'Speaks by thought' });
Object.assign(DIL_EN.tam, { 'Parmağını kaydır: yürü.': 'Slide your finger to walk.' });
Object.assign(DIL_EN.tam, { 'Kodu arkadaşına gönder. Aynı parçalarla oynayıp seni geçmeye çalışsın.': 'Send the code to a friend. They play the same pieces and try to beat you.', "Ev, sera, türbin için. Madende her element madde olur.": 'For house, greenhouse, turbine. Every element becomes material.', "Güneş paneli (sıcak su) için. Madende Si, Na, Cl topla.": 'For solar panels (hot water). Collect Si, Na, Cl in the puzzle.' });
Object.assign(DIL_EN.tam, { 'Aktif. Ödüller reklamsız gelir.': 'Active. Rewards come without ads.', 'Ödülleri reklam izlemeden al': 'Claim rewards without watching ads', 'Tohum yok.': 'No seeds.', 'Ödülleri reklam izlemeden al.': 'Claim rewards without watching ads.', 'Artık ödüller reklamsız gelir': 'Rewards now come without ads', 'Su üret: laboratuvar': 'Make water: lab', 'Duş al': 'Take a shower', 'Duşakabin kur': 'Build the shower', 'Pin’i şarj et': 'Charge Pin', 'Havuçlu salata': 'Carrot salad', 'Domates salatası': 'Tomato salad', 'Ispanak salatası': 'Spinach salad', 'Acılı salata': 'Spicy salad', 'Çiğ ye ya da ocakta pişir.': 'Eat raw or cook on the stove.', 'Minibar boş.': 'The minibar is empty.', 'Masa boş.': 'The table is empty.', 'Pişir': 'Cook', 'Türbin ve sera': 'Turbine and greenhouse', 'Keşif: maden damarı, +8 altın': 'Discovery: ore vein, +8 gold', 'Ödüller reklamsız gelir • günlük ödül x2 • +100 altın': 'Rewards without ads • daily reward x2 • +100 gold', '7 günlük seri: 10 → 75 altın': '7-day streak: 10 → 75 gold', 'bugünkü altın alındı': 'today’s gold already claimed' });
DIL_EN.kalip.push([/^Çiğ \+(\d+) • yemekte \+(\d+) tokluk$/, 'Raw +$1 • cooked +$2 fullness'], [/^Pişince \+(\d+) tokluk$/, 'Cooked: +$1 fullness'], [/^Sıcak su • Duş \+(\d+) enerji$/, 'Hot water • Shower +$1 energy'], [/^\+(\d+) altın bölüm sonu • Uyku \+%(\d+)$/, '+$1 gold per level • Sleep +$2%'], [/^Haftalık görev: (\d+) altın \+ seri koruma$/, 'Weekly quest: $1 gold + streak freeze'], [/^(Günlük sandık: )?(\d+) altın \+ 3 C \+ 3 K$/, (m, g, n) => (g ? 'Daily chest: ' : '') + n + ' gold + 3 C + 3 K']);
DIL_EN.kalip.push([/^(Havuç|Marul|Turp|Domates|Salatalık|Fasulye|Mısır|Ispanak|Patates|Patlıcan|Soğan|Kabak|Biber|Acı biber|Brokoli|Pancar|Bezelye) ×(\d+)$/, (m, a, n) => (DIL_EN.tam[a] || a) + ' ×' + n]);
Object.assign(DIL_EN.tam, { 'Tohum yok. Dolapta üret.': 'No seeds. Make them at the locker.', 'Su yok: dolapta H+O üret.': 'No water: make H+O at the locker.', 'Enerji düşük: dolapta içecek hazırla.': 'Low energy: make a drink at the locker.', 'Keşif seferi için': 'For the expedition', '+1 yakıt': '+1 fuel' });
Object.assign(DIL_EN.tam, { 'Gaz': 'Gas', 'Gaz tüpü': 'Gas tank', 'Su ister. Güneş paneli yoksa suyu gaz ısıtır.': 'Needs water. Without a solar panel, gas heats it.', '☀️ Güneşle ısınır': '☀️ Solar heated', 'Gazla ısınır: −%10 gaz': 'Gas heated: −10% gas', 'Gaz yetersiz: metan dalışı': 'Not enough gas: methane dive', 'Gaz bitti: metan dalışı.': 'Out of gas: methane dive.' });
DIL_EN.kalip.push([/^Gaz %(\d+) • (\d+) yemek$/, 'Gas $1% • $2 meals']);

Object.assign(DIL_EN.tam, { 'Buluntu rafı': 'Finds shelf', 'Rafa koy': 'Put on shelf', 'Raftan al': 'Take', 'Geri al': 'Take back', 'Rafa kondu': 'On the shelf', 'Raf dolu': 'Shelf is full', 'Raf boş. Arazide kıpırdayan ve parlayan şeylere dokun.': 'The shelf is empty. Tap things that stir or glow on the terrain.', 'Çantana girdi. Evdeki rafa koyabilirsin.': 'It is in your bag. You can put it on the shelf at home.' });
/* ev seviyeleri (js/37t2) */
[['Cilalı ahşap oda', 'Polished wood room'], ['Metal modül', 'Metal module'], ['Konfor odası', 'Comfort room'], ['Yıldız odası', 'Star room']].forEach(([a, b]) => { DIL_EN.kalip.push([new RegExp('^Ev Sv (\\d): ' + a + '$'), 'House Lv $1: ' + b], [new RegExp('^Sv (\\d): ' + a + ' • uyku \\+%(\\d+) • dolap (\\d+) • gaz −%(\\d+)$'), 'Lv $1: ' + b + ' • sleep +$2% • locker $3 • gas −$4%']); });
Object.assign(DIL_EN.tam, { 'Pancar tohumu': 'Beet seed', 'Pancar': 'Beet', 'Potasyum ve oksijen: tatlı kök, çok doyurur.': 'Potassium and oxygen: a sweet, filling root.', 'Bezelye tohumu': 'Pea seed', 'Bezelye': 'Peas', 'Karbon ve sodyum: en doyurucu taneler.': 'Carbon and sodium: the most filling peas.', 'Pancar çorbası': 'Beet soup', 'Havuçlu bezelye': 'Peas and carrots', 'Karbon ve oksijen: tatlı ve çıtır.': 'Carbon and oxygen: sweet and crunchy.', 'Hidrojen ve azot: ilk sebze, hızlı büyür.': 'Hydrogen and nitrogen: the first vegetable, grows fast.' });
/* tek durum makinesi ve sadeleşen maden metinleri */
Object.assign(DIL_EN.tam, {
  'Mola': 'Paused', '▶ Devam': '▶ Resume', '⌂ Ana menü': '⌂ Main menu', '↻ Baştan başla': '↻ Start over', 'Baştan başla': 'Start over', 'Devam et': 'Continue', 'Geç': 'Skip', 'BAŞLA ▶': 'START ▶', 'TAMAM ✓': 'OK ✓',
  'Süre doldu': "Time's up", 'Tahta doldu': 'Board is full', 'Kara delik çekiyor': 'Black hole is pulling', 'Devam edersen: +2 dakika, üst yarı boşalır': 'If you continue: +2 minutes, top half clears', 'Devam edersen: Üst yarı boşalır': 'If you continue: top half clears',
  '+1 Kara delik': '+1 Black hole', 'Hakkın bitti.': 'None left.', '+30 saniye': '+30 seconds', '+30 sn': '+30 s', '🎬 Reklam izle': '🎬 Watch ad', 'Vazgeç': 'Cancel', 'Bu bölümde hakkın bitti': 'None left this level', 'Reklam yok, sonra dene': 'No ad now, try later',
  'Canlılık': 'Life', 'Sonraki bölüm →': 'Next level →', 'Sonraki gezegen →': 'Next planet →', 'Tekrar oyna': 'Play again', 'Yabancı element: sera bozuldu': 'Foreign element: greenhouse hurt', 'Kesişim: ortak kare ×2': 'Crossing: shared tile ×2',
  'Kalkan açık': 'Shield on', 'Kalkan zaten açık': 'Shield is already on', 'Kara delik iptal': 'Black hole cancelled', 'Sera bozuluyor: yabancıları temizle': 'Greenhouse dropping: clear foreign ones', 'Sera çöküyor!': 'Greenhouse collapsing!', 'Fırtına: meteor sık, ödül büyük': 'Storm: more meteors, bigger reward',
  'Kolonide onar': 'Repair in the colony', 'Hedefi topla!': 'Collect the target!', 'Tekrar dene': 'Try again', 'Sağa sola kaydır': 'Swipe left and right', 'Dokun, dönsün': 'Tap to rotate', 'Aşağı çek, insin': 'Pull down to drop', 'Boşluğu doldur': 'Fill the gap', 'Dolan satır hedefe sayılır': 'A full row counts',
  'HEDEFİ TOPLA': 'COLLECT THE TARGET', 'Satırı ya da sütunu doldur. Hedef elementler sayılır.': 'Fill a row or column. Target elements count.', 'KONTROLLER': 'CONTROLS', 'ÇOĞUNLUK': 'MAJORITY', 'İki hedef varsa çok olan sayılır. Eşitse ikisi de.': 'With two targets, the larger one counts. If equal, both do.',
  'SERA': 'GREENHOUSE', 'Yabancı element serayı bozar. Sera çökerse koloni hasar alır.': 'Foreign elements hurt the greenhouse. If it collapses, the colony is damaged.', 'FIRLAT': 'LAUNCH', 'Yabancı elemente çift dokun, uzaya gitsin.': 'Double-tap a foreign element to launch it.', 'KOLONİ': 'COLONY', 'Topladığın elementlerle gezegeninde yapı kurarsın.': 'Build on your planet with the elements you collect.',
  'Arka plan müziği': 'Background music', 'Patlama ve uyarı sesleri': 'Blast and alert sounds', 'Parçalar daha yavaş düşer': 'Pieces fall more slowly', 'Sürükle, bırakınca yutar': 'Drag, release to swallow'
});
DIL_EN.kalip.push(
  [/^Kaydır: yana git\.\s*Dokun: döndür\.\s*Aşağı çek: indir\.$/, () => 'Swipe: move.\nTap: rotate.\nPull down: drop.'],
  [/^(.+) (canlanıyor|canlandı)$/, (m, a, b) => a + (b === 'canlandı' ? ' is alive' : ' is coming alive')],
  [/^(🪙 )?(\d+) altınla devam et$/, (m, a, n) => (a || '') + 'Continue for ' + n + ' gold'],
  [/^(🎬 )?Reklam izle, devam et \((\d+)\)$/, (m, a, n) => (a || '') + 'Watch ad, continue (' + n + ')'],
  [/^(\d+) hakkın var\.$/, (m, n) => n + ' left.'],
  [/^(.+) fırlatıldı$/, (m, a) => a + ' launched']
);
