/* Pin'in OYUN bilgisi: oyundaki her sistem için konu + anahtar kelime kuralı. Oyunla ilgili bir soruda Pin "bilmiyorum" demez.
   1) KONU: js/37zz2 ve 2b'de olmayan oyun konuları (P.ekle).
   2) KURAL: 'konu | grup & grup & …' — grup: '/' ile ayrılmış kelime başları (normalize: küçük harf, Türkçe karaktersiz). Bütün grupları geçen kurallardan en özgülü seçilir.
      İki ve daha çok gruplu kural yapay zekâdan ÖNCE gelir; tek gruplu kural (TEK) yalnız Pin cevabı bulamadığında devreye girer.
   Yeni özellik eklenince: buraya konu + kural, tests/pin_oyun_sorular.txt'e soru yazılır. Sayılar koddan (ZORLUK) okunur. */
(function () {
  const P = window.__pinSor; if (!P || !P.ekle) return;
  const C = ZORLUK.ciftlik, EK = ZORLUK.ekonomi, ZN = C.zindelik, KL = ZORLUK.kilit;
  const s = (id, tr, en, r, bt, be) => [id, '', tr, en, r, bt, be];
  P.ekle([
    /* CX, Kapı'nın anahtarı (js/37zz9d) */
    s('cx_anahtar', () => { const n = window.vaelDurum && v3.kol3 ? vaelDurum().iz || 0 : 0, d = window.cxDurum ? cxDurum() : 'iz'; return d === 'bitti' ? 'CX, Kapı’nın yuvasında. Kapı’yı onunla açtın, komutan.' : d === 'iz' ? `119. Kapı’nın anahtarı 10 izden oluşur, sende ${n} iz var. İzleri Vael getirir. Bölüm oyna, kolonide izi al.` : 'Anahtar sende: CX. Öncü-1’in kokpitine tak. Yakıt %100 olunca ve 60. bölüm bitince Kapı’ya kalkarız.'; }, () => { const n = window.vaelDurum && v3.kol3 ? vaelDurum().iz || 0 : 0, d = window.cxDurum ? cxDurum() : 'iz'; return d === 'bitti' ? 'CX sits in the Gate. You opened it, commander.' : d === 'iz' ? `Ten traces make the key to the 119th Gate; you have ${n}. Vael brings them. Play levels, then take the trace in the colony.` : 'You hold the key: CX. Fit it into Pioneer-1’s cockpit. With 100% fuel and level 60 done, we launch to the Gate.'; }, 'vael|kapi119|rokyakit', '119. Kapı’nın anahtarı', 'The key to the 119th Gate'),
    s('cx_gorunum', 'CX görünümü parayla satılmaz: 119. Kapı’yı açınca kazanırsın. Mağaza, Görünümler’den takıp çıkarırsın.', 'The CX look is not sold: you win it by opening the 119th Gate. Turn it on or off in Shop, Looks.', 'tema_blok|cx_anahtar', 'CX görünümü', 'CX look'),
    s('cx_anit', () => window.cxAnitVar && cxAnitVar() ? 'CX anıtı güneş panelinin yanında parlıyor: 119. Kapı’yı açtığını gösterir.' : 'CX anıtı 119. Kapı’yı açınca kolonine dikilir.', () => window.cxAnitVar && cxAnitVar() ? 'The CX monument glows next to the solar panel: it shows you opened the 119th Gate.' : 'The CX monument rises in your colony once you open the 119th Gate.', 'cx_anahtar|kapi119', 'CX anıtı', 'CX monument'),
    /* bölüm düğmesi (js/37zz9c) */
    s('bolum_dugme', () => `Alttaki yeşil düğmeye dokun: ${window.bolumNeden ? `Bölüm ${siradakiBolum()} başlar. ${bolumNeden()}.` : 'bölüm başlar.'} Düğme sönükse önce yapılacak bir iş vardır; yine de basabilirsin.`, () => `Tap the green button at the bottom: ${window.bolumNeden ? `Level ${siradakiBolum()} starts. ${bolumNeden()}.` : 'the level starts.'} If it is dim, there is something to do first; you can still press it.`, 'oyun|simdi', 'Bölümü nereden oynarım?', 'Where do I start a level?'),
    /* ev ve gaz */
    s('gaz_bitme', 'Lamba yandıkça gaz azalır; her bölümde de biraz gider. Pişirme %3, panelsiz duş %10 harcar. Ev seviyesi yükselince gaz daha yavaş biter.', 'Gas goes down while the lamp burns, and a little every level. Cooking takes 3%, a shower without a panel 10%. A higher house level saves gas.', 'dalis_nasil|tup|ev_yukselt', 'Gaz neden azalıyor?', 'Why does gas run low?'),
    s('dalis_hava', 'Bir dalışta yaklaşık 3 dakikalık havan var. Yüzeye çıkınca hava dolar. Hava biterse kendiliğinden yukarı çıkarsın; bir şey kaybetmezsin.', 'You have about 3 minutes of air per dive. It refills at the surface. If it runs out you float up by yourself and lose nothing.', 'dalis_nasil|dalis_sandik', 'Dalışta hava', 'Air while diving'),
    s('dalis_canli', 'Göletin altında 13 garip canlı var. Yanına yaklaşınca keşfedersin: her yeni canlı +3 altın verir. Sana zarar vermezler.', 'There are 13 strange creatures under the pond. Swim close to discover one: each new one gives +3 gold. They do not hurt you.', 'dalis_nasil|dalis_sandik|hikaye', 'Su altı canlıları', 'Undersea creatures'),
    s('dalis_sandik', 'Derin Sandık göletin dibindedir. Yanına yüz, kendisi açılır: element ve 10 altın verir. Günde bir kez.', 'The Deep Chest lies at the bottom of the pond. Swim next to it and it opens: elements and 10 gold. Once a day.', 'dalis_nasil|dalis_hava', 'Derin Sandık', 'Deep Chest'),
    s('lamba', 'Lamba evin gazıyla yanar. Gaz %10’un altına inince söner, ev kararır. Metan dalışı yap: gaz dolar, lamba yanar.', 'The lamp burns house gas. Below 10% it goes out and the house gets dark. Go methane diving to refill it.', 'dalis_nasil|tup', 'Lamba neden söner?', 'Why did the lamp go out?'),
    s('ev_yukselt', () => `Dışarıda evine dokun, Yükselt de. Altın istemez, element ister: ${window.yukEl('ev')}. Bölüm ${ZORLUK.yukselt.ev.b.join(', ')} bitince sırayla açılır. Her seviye odayı yeniler: daha iyi uyku, büyük dolap, az gaz.`, () => `Outside, tap your house and press Upgrade. No gold, only elements: ${window.yukEl('ev')}. Opens after levels ${ZORLUK.yukselt.ev.b.join(', ')}. Each level renews the room: better sleep, bigger locker, less gas.`, 'yukselt|dolap', 'Evi yükseltmek', 'Upgrade the house'),
    s('gun_ev', 'Evin saati oyun saatidir: bölüm bitirince 45 dakika, uyuyunca 8 saat ilerler.', 'The house clock is game time: a finished level adds 45 minutes, sleep adds 8 hours.', 'uyku|uyku_verim', 'Evdeki saat', 'House clock'),
    s('raf', 'Arazide parlayan eşyaya dokunup al. Sonra eve gir, duvardaki buluntu rafına dokun ve koy. Rafta 8 yer var.', 'Tap a glowing item outside to pick it up. Then go home, tap the finds shelf on the wall and place it. It has 8 spots.', 'arazi|ev', 'Buluntu rafı', 'Finds shelf'),
    s('konserve', 'Konserveler Dünya’dan geldi: 6 tane. Sebzen kalmazsa Yemek yap onu kullanır, +40 tokluk verir. Bitince yenisi gelmez.', 'The cans came from Earth: 6 of them. When you have no vegetables, Cook a meal uses one for +40 fullness. They are not refilled.', 'mutfak|tohum', 'Konserve', 'Canned food'),
    s('pisme', 'Yemek 2–8 dakikada pişer; doyurucu yemek daha uzun sürer. Beklemen gerekmez, gez. İstersen altınla hemen bitirirsin.', 'A meal cooks in 2–8 minutes; filling ones take longer. No need to wait there. You can finish it at once with gold.', 'mutfak|yemek_ye', 'Yemek ne kadar sürer?', 'Cooking time'),
    s('yemek_ye', 'Ocağa dokun, bir yemek seç. Kahramanın pişirir, masaya oturur ve doyana kadar yer.', 'Tap the stove and pick a dish. Your hero cooks, sits at the table and eats until full.', 'mutfak|minibar', 'Yemeği yemek', 'Eating'),
    s('yavas_yuru', 'Enerji ya da tokluk 20’nin altında: ekran kızarır, yürüyüşün yavaşlar. Yukarıdaki uyarının düğmesine dokun, seni adım adım götürürüm.', 'Energy or fullness is below 20: the screen turns red and you walk slowly. Tap the button in the warning at the top and I will guide you step by step.', 'tokluk|enerji', 'Neden yavaş yürüyorum?', 'Why do I walk slowly?'),
    s('yalniz_maden', 'Evet, yalnız madeni oynayabilirsin. Koloni isteğe bağlı; ama koloni madensiz büyümez. Aç ya da yorgunken bölüm süren biraz kısalır.', 'Yes, you can play only the mine. The colony is optional, but it cannot grow without the mine. If hungry or tired, level time is a little shorter.', 'koloni|dusus', 'Yalnız maden oynanır mı?', 'Can I play only the mine?'),
    s('dusus', () => `Her bölümde tokluk ${ZN.bolumTok}, enerji ${ZN.bolumEn} azalır; zamanla da yavaşça düşer. Madende patlattığın satırlar enerjinin çoğunu geri verir.`, () => `Each level takes ${ZN.bolumTok} fullness and ${ZN.bolumEn} energy; both also drop slowly over time. Rows you clear in the mine give most of the energy back.`, 'tokluk|enerji|uyku', 'Neden azalıyor?', 'Why does it drop?'),
    s('uyku_verim', 'En iyi uyku tokken olur: tokluk 50 altındaysa enerji daha az dolar. Ev seviyesi ve türbin uykuyu güçlendirir.', 'Sleep works best when fed: below 50 fullness you gain less. House level and the turbine improve it.', 'uyku|tokluk|gun_ev', 'İyi uyku', 'Good sleep'),
    /* ekim */
    s('hasat', 'Seradaki sebzeyi Topla ile alırsın, minibara gider; ocakta pişirirsin. Sera kurulana kadar kutudaki sebze kendiliğinden toplanır. Bilinmeyen bitki ise madende sera dengesini korur.', 'Greenhouse vegetables go to the minibar when you tap Harvest; cook them on the stove. Until then the box is picked for you. Unknown plants protect the balance in the mine.', 'tohum|minibar|el_tohum', 'Hasat', 'Harvest'),
    s('buyut', 'Sebzeler maden bölümü bitirdikçe büyür. Serada sulanan tohum 1 bölüm erken hazır olur. Altınla hızlandırma yok.', 'Vegetables grow as you finish mine levels. Watered greenhouse seeds are ready 1 level sooner. There is no gold speed-up.', 'hasat|sulama|uyku', 'Hızlı büyütmek', 'Grow faster'),
    s('sulama', () => `Sulama kendiliğinden olur: su deposunda su varsa kahramanın dikerken sular. Bitki başına ${C.suMal} su gider, 1 bölüm erken büyür. Su tüpüne dokun, doluluğu gör.`, () => `Watering is automatic: if the tank has water, your hero waters while planting. It uses ${C.suMal} water per plant and saves 1 level. Tap the water tube to see the level.`, 'su|depo|sera', 'Sulama', 'Watering'),
    s('sera_sv', 'Sera 3 yatakla açılır; 3. ve 5. seviyede birer yatak daha gelir. Seviye arttıkça Nadir ve Efsane bitki çıkma şansı da artar.', 'The greenhouse opens with 3 beds; levels 3 and 5 add one more each. Each level also raises the chance of Rare and Legendary plants.', 'sera|yukselt|el_tohum', 'Sera seviyesi', 'Greenhouse level'),
    ['el_tohum', '!element tohum|!koza|!kabuk|!kabugu|!element seed|!serada ne cik', 'Laboratuvarda formülü olmayan iki elementi birleştir: bilinmeyen bir tohum çıkar. Serada ek, 3 bölüm sonra kabuğu aç. Ne çıkacağını açana dek kimse bilmez.', 'Combine two elements that have no formula in the lab: you get an unknown seed. Plant it in the greenhouse and open the shell 3 levels later. Nobody knows what is inside.', 'sera|kesif_defter|nadirlik', 'Element tohumu', 'Element seed'],
    ['kesif_defter', '!kesif defter|!kac tur bitki|!discovery book', 'Keşif defteri seradadır: bulduğun bitkiler açık, bulmadıkların gölge olarak durur. Toplam 13 tür var. Bulduğun her tür rafta yaşar.', 'The discovery book is in the greenhouse: found plants are shown, the rest are shadows. There are 13 species. Each one you find lives on the shelf.', 'el_tohum|nadirlik|cicek119', 'Keşif defteri', 'Discovery book'],
    ['bitki_is', '!bitki ne ise|!cicek ne ise|!bitkiler ne ise|!cicekler ne ise|!what do plants', 'Seradaki bitkiler havayı temizler: madende sera dengesi daha yavaş bozulur. Ne kadar çok bitki bulursan o kadar güvendesin. 119 Çiçeği varsa çubuk kırmızıya girmez.', 'Greenhouse plants clean the air, so the balance in the mine breaks more slowly. More plants, more safety. With the 119 Flower the bar never turns red.', 'el_tohum|sera_denge', 'Bitkiler ne işe yarar?', 'What are plants for?'],
    ['nadirlik', '!nadir bitki|!efsane bitki|!altin kum|!rare plant', () => `Sıradan ${C.tohum.altin[0]}, Nadir ${C.tohum.altin[1]}, Efsane ${C.tohum.altin[2]} altın verir. Rüzgârlı, sisli ya da soğutuculu bölümden sonra yapılan bilinmeyen tohum özel renkli olur; altını iki kat.`, () => `Common gives ${C.tohum.altin[0]}, Rare ${C.tohum.altin[1]}, Legendary ${C.tohum.altin[2]} gold. An unknown seed made after a windy, foggy or cooled level grows a special colour worth double.`, 'el_tohum|kesif_defter|altin', 'Nadir bitkiler', 'Rare plants'],
    ['cicek119', '!119 cicek|!119 cicegi|!119 flower', '119 Çiçeği tek bir gizli karışımdan doğar. İki elementini Vael’in izleri açar: ilki 5. izde, ikincisi 10. izde. Gerisini ben de merak ediyorum.', 'The 119 Flower grows from one secret mix. Vael’s traces reveal its two elements: the first at trace 5, the second at trace 10. The rest makes me curious too.', 'el_tohum|kesif_defter|cx_anahtar', '119 Çiçeği', 'The 119 Flower'],
    ['tum_element', '!tum element|!butun element|!all elements|!diger element', 'Element dolabında önce iş gören tüpler durur. Altındaki “Tüm elementler” düğmesi geri kalan rafları açar; tüpe dokununca nerede kullanıldığını söyler.', 'The locker shows the useful tubes first. The “All elements” button opens the other racks; tap a tube to see where it is used.', 'dolap|el_nerede|lab', 'Tüm elementler', 'All elements'],
    /* koloni */
    s('yapi_tasi', 'Yapılar kurulduğu yerde kalır; taşınmaz ve silinmez. Yalnız tabelayı sürükleyip taşıyabilirsin.', 'Structures stay where they are built; they cannot be moved or removed. Only the sign can be dragged.', 'kur|tabela', 'Yapı taşınır mı?', 'Move a structure?'),
    s('ol_gece', () => `Dondurucu gece ${ZORLUK.olay.gece.gel}. bölümden sonra gelir. Türbini kilitle, güneş panelini ört, ev gazını en az %${ZORLUK.olay.gece.gaz} yap; metan dalışı en hızlısı. Yoksa soğuk bir yapını çatlatır.`, () => `The freezing night comes after level ${ZORLUK.olay.gece.gel}. Lock the turbine, cover the solar panel and bring house gas to at least ${ZORLUK.olay.gece.gaz}%; a methane dive is fastest. Otherwise the cold cracks a structure.`, 'dalis_nasil|onar', 'Dondurucu gece', 'Freezing night'),
    s('ol_asit', () => `Asit yağmuru ${ZORLUK.olay.asit.gel}. bölümden sonra gelir. Element dolabında Na + H + O ile asit önleyici üret, sonra yapılarına dokunup sür.`, () => `Acid rain comes after level ${ZORLUK.olay.asit.gel}. Make acid guard at the element locker with Na + H + O, then tap your structures to coat them.`, 'onar|lab', 'Asit yağmuru', 'Acid rain'),
    s('ol_deprem', () => `Deprem ${ZORLUK.olay.deprem.gel}. bölümden sonra gelir. Açığa koş, yapılardan uzak dur. Evin çatlar; onarım için C ve H biriktir.`, () => `The earthquake comes after level ${ZORLUK.olay.deprem.gel}. Run to the open, away from structures. Your house will crack; save C and H for repairs.`, 'onar|firtina', 'Deprem', 'Earthquake'),
    s('ol_buz', 'Dondurucu geceden sonraki bölümde maden buz temasıyla açılır. Hediyedir, bir bölüm sürer. Hep kullanmak istersen Mağaza’da Buz Bloklar var.', 'The level after the freezing night uses the ice theme. It is a gift for one level. To keep it, get Ice Blocks in the Shop.', 'ol_gece|ol_don', 'Buz madeni', 'Ice mine'),
    s('ol_don', () => `Dondurucu geceden sonra yapılar ${ZORLUK.olay.gece.don} bölüm buz tutar. Bölüm bitir: buz çözülür, sonra çalışırlar.`, () => `After the freezing night, structures stay frozen for ${ZORLUK.olay.gece.don} levels. Finish levels: the ice thaws and they work again.`, 'onar|firtina', 'Buz', 'Ice'),
    s('ol_yarik', 'Yarığı deprem açtı, kapanmaz. Etrafından dolaş. Hasarlı yapıları elementle onar.', 'The earthquake opened the crack and it stays. Walk around it. Repair damaged structures with elements.', 'onar|ol_deprem', 'Yarık', 'Crack'),
    s('ol_hazir', () => (window.olMetin && olMetin()) || 'Şu an yaklaşan fırtına yok. Gelirse İletişim Paneli 3 bölüm önceden haber verir.', () => (window.olMetin && olMetin()) || 'No storm is coming right now. If one does, the Comms Panel warns you 3 levels ahead.', 'firtina|ol_asit|ol_gece', 'Fırtınaya hazırlık', 'Storm prep'),
    s('ol_kask', () => !(v3.olay || {}).kask ? 'Kask dışarıda nefes almanı sağlar. Eski bir kask bulursan bana göster.' : 'O kask benim ekibimin, Şafak-3’ün. Beni burada bırakıp gittiler. Nereye vardıklarını ben de merak ediyorum.', () => !(v3.olay || {}).kask ? 'A helmet lets you breathe outside. If you find an old one, show it to me.' : 'That helmet belongs to my crew, Dawn-3. They left me here. I wonder where they ended up too.', 'pin_ekip|kapi119', 'Kask kimin?', 'Whose helmet?'),
    s('ol_kaya', () => !(v3.olay || {}).kaya ? 'Kayalarda henüz bir yazı görmedim, komutan.' : 'Asit kayanın kabuğunu soydu, altından 119 çıktı. Gökteki 119. Kapı’nın numarası.', () => !(v3.olay || {}).kaya ? 'I have not seen any writing on the rocks yet, commander.' : 'The acid peeled the rock and 119 came out. It is the number of the 119th Gate in the sky.', 'kapi119|ol_kask', 'Kayadaki 119', '119 on the rock'),
    s('ana_sayfa', 'Alttaki Ana sayfa seni oraya götürür. Orada Oyna, Düello ve Koloni kartı var: koloniye Gir ile girersin. Kolonideyken de alttaki Oyna ile madene inersin.', 'Home at the bottom takes you there. It has Play, Duel and the Colony card: tap Enter to visit the colony. In the colony, Play at the bottom takes you to the mine.', 'geri|sefer', 'Ana sayfa', 'Home screen'),
    s('geri', 'Sol üstteki Geri ya da ‹ Dışarı düğmesine dokun. Alttaki Ana sayfa seni ana ekrana götürür.', 'Tap Back or ‹ Outside at the top left. Home at the bottom takes you to the home screen.', 'yurume|ev', 'Geri dönmek', 'Going back'),
    s('gelisim', 'Gelişim, bu gezegendeki yapılarının toplam seviyesidir. Yeni yapı kurdukça ve yükselttikçe artar. 5 yapı, her biri 5 seviye.', 'Growth is the total level of your structures on this planet. Build and upgrade to raise it. 5 structures, 5 levels each.', 'yapilar|yukselt', 'Gelişim nedir?', 'What is growth?'),
    s('ihtiyac', 'Koloni bir malzeme istiyorsa madende o elementleri topla: o bölümde %50 fazla gelir. Zorunlu değil.', 'If the colony asks for a material, collect those elements in the mine: you get 50% more that level. It is optional.', 'yapilar|el_nerede', 'Koloni ne istiyor?', 'Colony needs'),
    s('notlar', 'Geçmişten notları bizden önce buradan geçenler bıraktı. Bazı bölümlerden sonra koloniye gelince çıkar; hepsi Kayıt defterinde durur.', 'Notes from the past were left by those before us. They appear in the colony after some levels; all are kept in the Record book.', 'not_kim|hikaye', 'Geçmişten notlar', 'Notes from the past'),
    s('tara', 'Öncü-1’e gir, Yörüngeyi Tara’ya dokun: 3 saniyede element bulur. Günde bir kez.', 'Enter Pioneer-1 and tap Scan Orbit: it finds elements in 3 seconds. Once a day.', 'roket_ic|el_nerede', 'Yörüngeyi Tara', 'Scan Orbit'),
    s('donustur', 'Öncü-1’in içinde Element Dönüştürücü var: elindeki 3 aynı elementi istediğin 1 elemente çevirir.', 'Pioneer-1 has an Element Converter: it turns 3 of one element into 1 of your choice.', 'roket_ic|dolap|el_nerede', 'Element Dönüştürücü', 'Element Converter'),
    /* maden */
    s('tut', 'TUT, düşen parçayı saklar. İşine yarayacağı anda yine TUT’a bas, geri gelir.', 'HOLD keeps the falling piece. Press HOLD again when you need it back.', 'firlat|siradaki', 'TUT düğmesi', 'HOLD button'),
    s('golge', 'Kesikli kutular parçanın nereye düşeceğini gösterir. Yerini beğenince aşağı çek, hemen iner.', 'The dashed boxes show where the piece will land. When it looks right, pull down to drop it.', 'oyun|siradaki', 'Kesikli kutular', 'Dashed boxes'),
    s('siradaki', 'Sıradaki kutusu bir sonraki parçayı gösterir; iki hamle önceden düşün. Sisli bölümde bu kutu gizlenir.', 'The Next box shows the following piece, so plan two moves ahead. In foggy levels it is hidden.', 'tut|ruzgar_bolum', 'Sıradaki parça', 'Next piece'),
    s('buyuk_bolum', 'Her 10. bölüm büyük bölümdür: daha zordur, sonunda fazladan 30 altın verir ve yeni gezegen açılır.', 'Every 10th level is a big one: it is harder, gives 30 extra gold and opens a new planet.', 'gezegen|altin', 'Büyük bölüm', 'Big level'),
    s('rahat', 'Ayarlar’da Rahat Akış’ı aç: parçalar yavaş ve sabit hızda düşer.', 'Turn on Relaxed Flow in Settings: pieces fall slowly at a steady speed.', 'zor|ayar', 'Rahat Akış', 'Relaxed Flow'),
    s('renkkoru', 'Ayarlar’da Renk Körü Modu her elemente desen ekler; Büyük Yazı menü yazılarını büyütür.', 'In Settings, Color-blind Mode adds a pattern to each element; Large Text makes menu text bigger.', 'ayar|rahat', 'Görme ayarları', 'Vision settings'),
    /* mağaza */
    s('radar', 'Element Radarı 70 altın. Sonraki bölümde hedef elementlerin daha sık düşer; kendiliğinden çalışır.', 'The Element Radar costs 70 gold. In the next level your target elements fall more often; it works by itself.', 'magaza|boost', 'Element Radarı', 'Element Radar'),
    s('boost', 'Çift Element 150 altın. 3 bölüm boyunca madende topladığın elementler dolaba 2 kat girer.', 'Double Element costs 150 gold. For 3 levels the elements you collect enter the locker doubled.', 'dolap|radar', 'Çift Element', 'Double Element'),
    s('suregucu', 'Mağazadan +30 sn al (60 altın), sonraki bölüme eklenir. Enerji ve tokluk 40 üstündeyse her biri +8 sn verir.', 'Buy +30 s in the shop (60 gold); it is added to the next level. Energy and fullness above 40 give +8 s each.', 'magaza|enerji|sure', 'Ek süre', 'Extra time'),
    s('kesifkutu', 'Element Keşif Kutusu 150 altın: koleksiyonundaki kilitli elementlerden birini açar. Hepsinin şansı eşit.', 'The Element Discovery Box costs 150 gold: it unlocks one locked element of your collection, all with equal chance.', 'koleksiyon|magaza', 'Keşif Kutusu', 'Discovery Box'),
    s('tema_blok', 'Mağaza, Görünümler: Neon ve Buz 600, Kristal 1500 altın. CX satılmaz, Kapı’yı açınca kazanılır. Bloklarla birlikte tahta ve arka plan da değişir.', 'Shop, Looks: Neon and Ice cost 600, Crystal 1500 gold. CX is not sold; you win it by opening the Gate. The board and background change with the blocks.', 'magaza|stil_b', 'Blok temaları', 'Block themes'),
    s('yedek_kalkan', 'Kalkanı element dolabında C+K ile yaparsın. Element yoksa aynı yerde 40 altına ya da reklamla 3 tane alırsın. Depo sınırsız, bölümde en çok 3 harcanır.', 'You make shields at the element locker from C+K. No elements? Get 3 there for 40 gold or an ad. No storage limit; up to 3 are used per level.', 'kalkan|dolap', 'Kalkan üretmek', 'Making shields'),
    s('malzeme', 'Maden malzemeleri dört tane: kalkan, kara delik, soğutucu, zaman kapsülü. Element dolabında üretilir; element yoksa 40 altına ya da reklamla 3 tane alınır. Madende bitince 1 tanesi 20 altın ya da reklam.', 'There are four mine items: shield, black hole, coolant, time capsule. Made at the element locker; no elements? 3 for 40 gold or an ad. Out in the mine? One more costs 20 gold or an ad.', 'kalkan|karadelik|sogutucu|zaman_kapsul', 'Maden malzemeleri', 'Mine items'),
    s('sogutucu', 'Soğutucu parçaları 15 saniye yavaş düşürür. Element dolabında H+Na ile üretilir, Bölüm 15.', 'Coolant makes pieces fall slowly for 15 seconds. Make it at the element locker from H+Na, level 15.', 'malzeme|zaman_kapsul', 'Soğutucu', 'Coolant'),
    s('zaman_kapsul', 'Zaman kapsülü süreyi 15 saniye durdurur, sen oynamaya devam edersin. Element dolabında O+Cl ile üretilir, Bölüm 21.', 'The time capsule stops the clock for 15 seconds while you keep playing. Make it at the element locker from O+Cl, level 21.', 'malzeme|sogutucu', 'Zaman kapsülü', 'Time capsule'),
    s('frekans', 'Frekans Tarayıcı Öncü-1’dedir. Çubuğu kaydır, uzaktan gelen sinyali bul; ses kaydı Hatıralar’a eklenir. Zorunlu değil, ödülü yok.', 'The Frequency Scanner is in Pioneer-1. Slide to find a distant signal; the recording goes to Memories. It is optional and gives no reward.', 'roket|telsiz', 'Frekans Tarayıcı', 'Frequency Scanner'),
    s('arac_b', 'UFO ve Kuyruklu Yıldız, roketinin görünüşünü değiştirir. Ana sayfada, Galaksi haritasında ve bölüm sonunda görürsün.', 'UFO and Comet change how your rocket looks. You see it on the home screen, the Galaxy map and at the end of a level.', 'magaza|galaksi_h', 'UFO ve Kuyruklu Yıldız', 'UFO and Comet'),
    s('muzik_b', 'Pin’s Song derin bir müziktir: pes bas, geniş sesler ve yumuşak piyano. 600 altın. Mağazada DİNLE’ye basıp önce dene. Alınca menüde ve madende o çalar.', 'Pin’s Song is deep music: low bass, wide pads and soft piano. 600 gold. Press LISTEN in the shop to try it first. Once bought it plays in the menu and the mine.', 'magaza|ayar', 'Pin’s Song', 'Pin’s Song'),
    s('stil_b', () => `Stil, kolonide ${KL.stil}. bölümden sonra açılır: koloni renkleri 400–600, uzaylı gemisi 300, kask 250 altın. Yalnız görünüm değişir.`, () => `Style opens in the colony after level ${KL.stil}: colony colors 400–600, alien ship 300, helmets 250 gold. Looks only.`, 'tema_blok|paso|karakter', 'Stil', 'Style'),
    s('paso', 'Kaşif Pasosu ücretsizdir ve Stil’dedir. Oyuna girdiğin günler sayılır: 3, 7, 12, 18 ve 25 günde ödül alırsın. Her ay yenilenir.', 'The Explorer Pass is free, under Style. Days you play are counted: rewards at 3, 7, 12, 18 and 25 days. It renews monthly.', 'stil_b|seri', 'Kaşif Pasosu', 'Explorer Pass'),
    s('ebeveyn', 'Gerçek para harcaması her zaman onay ister. Stil’deki Ebeveyn kapısından 4 haneli PIN koyabilirsin.', 'Real-money purchases always ask for confirmation. You can set a 4-digit PIN in the Parental gate under Style.', 'ucret|iade', 'Ebeveyn kapısı', 'Parental gate'),
    s('reklamsiz', 'Reklam zaten zorunlu değil, istemezsen hiç izlemezsin. Reklamsız paket, reklam ödüllerini izlemeden almanı sağlar. Mağazada.', 'Ads are never forced; you can skip them all. The No-ads pack gives you ad rewards without watching. It is in the shop.', 'reklam|gecis', 'Reklamsız paket', 'No-ads pack'),
    s('gecis', 'Kozmik Geçiş 7 gün sürer: ödüller reklamsız gelir, günlük ödül 2 kat olur, +100 altın verir. Oyunu bitirmek için gerekmez.', 'The Cosmic Pass lasts 7 days: rewards come without ads, the daily reward doubles and you get +100 gold. You do not need it to finish.', 'reklamsiz|sezon', 'Kozmik Geçiş', 'Cosmic Pass'),
    s('baslangic', 'Başlangıç paketi: 1.500 altın, 3 element radarı, 3 çift element ve Neon blok teması. Bir kez alınır, isteğe bağlı.', 'Starter pack: 1,500 gold, 3 element radars, 3 double elements and the Neon block theme. One time, optional.', 'magaza|ucret', 'Başlangıç paketi', 'Starter pack'),
    s('altin_paket', 'Mağazada altın paketleri var; fiyatı orada yazar. Şart değil: altını bölümlerden, görevlerden ve hasattan da kazanırsın.', 'The shop has gold packs with their prices. Not required: levels, tasks and harvests give gold too.', 'altin|ucret', 'Altın paketi', 'Gold pack'),
    /* her gün, lig, profil */
    s('gorevler', 'Görevler alttaki sekmede: her gün 3 görev. Bitir, Al’a dokun. Üçünü alınca günlük sandık açılır: 10 altın, 3 C ve 3 K. Zorunlu değil.', 'Tasks are in the bottom tab: 3 a day. Finish and tap Claim. All three open the daily chest: 10 gold, 3 C and 3 K. Optional.', 'seri|sezon', 'Günün 3 görevi', 'Today’s 3 tasks'),
    s('seri', () => `Her gün bir ödül alırsın: ${EK.seri[0]} altından başlar, 7. gün ${EK.seri[6]} olur. Gün kaçırırsan seri bozulur; 60 altınlık Seri koruma bir günü kurtarır.`, () => `You get a reward every day: from ${EK.seri[0]} gold up to ${EK.seri[6]} on day 7. Missing a day breaks the streak; a 60-gold Streak shield saves one day.`, 'gorevler|altin', 'Günlük seri', 'Daily streak'),
    s('sezon', 'Bölüm, görev ve yeni element sezon puanı verir. Puan arttıkça Görevler’de basamak açılır: altın ve güç alırsın. Her ay yenilenir.', 'Levels, tasks and new elements give season points. They open steps under Tasks with gold and powers. It renews monthly.', 'gorevler|gecis', 'Kozmik sezon', 'Cosmic season'),
    s('koleksiyon', 'Madende gördüğün her yeni element Elementler sekmesine girer. Bir aileyi tamamlarsan (soy gazlar gibi) 50–60 altın alırsın.', 'Every new element you meet goes to the Elements tab. Complete a family (like noble gases) for 50–60 gold.', 'kesifkutu|atom', 'Element koleksiyonu', 'Element collection'),
    s('yaris', 'Burada yarış yok, komutan. Koloni senin hızında büyür.', 'There is no race here, commander. The colony grows at your pace.', 'puan|duello', 'Yarış var mı?', 'Is there a race?'),
    s('sir_b', () => `Bugünün Sırrı ${KL.sir}. bölümden sonra açılır: arazide her gün başka yerde parlayan nesneyi bul. Ödül ve hikâye parçası verir; Sır Defteri’nde birikir.`, () => `Today’s Secret opens after level ${KL.sir}: find the glowing object, in a new place each day. It gives a reward and a story piece for the Secret Journal.`, 'arazi|hikaye', 'Bugünün Sırrı', 'Today’s Secret'),
    s('profil', 'Ana sayfada sol üstteki kişi simgesine dokun: adını ve resmini oradan değiştirirsin. İstatistiklerin de orada.', 'Tap the person icon at the top left of the home screen to change your name and picture. Your stats are there too.', 'karakter|istatistik', 'Profil', 'Profile'),
    s('istatistik', 'Ana sayfada sol üstteki kişi simgesine dokun; rekorun ve toplamların orada, altta Tüm istatistikler var.', 'Tap the person icon at the top left of the home screen: your record and totals are there, with All statistics at the bottom.', 'profil|puan', 'İstatistikler', 'Statistics'),
    s('galaksi_h', 'Alttaki Galaksi sekmesi haritadır: 6 gezegen, 60 bölüm. Neredesin, sırada ne var görürsün; geçtiğin bölümü yeniden oynarsın.', 'The Galaxy tab at the bottom is the map: 6 planets, 60 levels. See where you are, what is next, and replay finished levels.', 'gezegen|tekrar', 'Galaksi haritası', 'Galaxy map')
  ]);

  /* ---------- kurallar ---------- */
  const NS = 'nasil/nerede/nerden/nereden/ne /nedir/neler/niye/neden/kac/yap/istiyorum', YOK = 'bitti/bitiyor/bitince/yok/az /kalmadi/lazim/yetersiz/yetmiyor/bos/gerek';
  const DUS = 'dus/azal/bitiyor/eksil/iniyor/gidiyor', DEG = 'degis/cevir/sec', AL = 'al /alirim/alinir/alabilir/almak/satin', SV = 'yuksel/seviye/buyutmek/gelistir/guzellestir/sv';
  const K = `
bolum_dugme|bolum/madene & nereden/nerden/nerede & oyna/basla/gir/in
bolum_dugme|bolum & dugme/buton & nerede/sonuk/neden/niye/soluk/ne 
bolum_dugme|bolumu/bolume/yeni bolum/siradaki bolum & nasil & basla/gec/oyna/gir
bolum_dugme|yesil & dugme/buton
dalis_nasil|metan/golet/gole /golde/suya & dal/dalis/gir/topla/baca/in
dalis_nasil|dalis/dalar/dalma/dalin/dalal & ${NS}/gid/basla/git
dalis_nasil|ev gazi/evin gazi/gaz & dalis/dal
dalis_nasil|metan & baca/dalis/topla
tup|metan & ise yara/ne ise/nerede kullan/lazim
tup|gaz/gazi/gazim/gazin/tup & ${NS}/${YOK}/dol
tup|ocak/ocag & yanm/calism/gaz
gaz_bitme|gaz/gazi/gazim & neden/niye/cabuk/hizli/kac/ne kadar & ${DUS}/bit/gider/harca/yeter
gaz_bitme|yemek/pisirme/dus & gaz & harca/tuket/gider
gaz_bitme|gaz & harca/tuket & yemek/dus/kac/ne
dalis_hava|dal/dalis/dalar/dalis/su alti/suda/golet & hava/oksijen/nefes
dalis_hava|dalis/dalma/dalin & sur/kac dakika/kac dk
dalis_hava|dalis/dal/suda/su altinda & olur muyum/olum/bogul
dalis_canli|su alti/suda/sualti/dalis/golet/gol & canli/yaratik/balik/hayvan
dalis_canli|balik/balig & ne/kac/ver/ise
dalis_sandik|derin & sandik/sandig
dalis_sandik|sandik/sandig & su alti/su altin/dalis/golet/gol /dip
lamba|lamba & ${NS}/son/yan/karanlik
lamba|ev /evin /evim/oda & karanlik/kapkaranlik/karardi/isik/aydinlat
ev_yukselt|ev /evi /evin /evim & yukselt/yukseli/yukseltme & nasil/kac/ne 
ev_yukselt|ev /evi /evin /evim & ${SV}/buyut
ev_yukselt|ev /evi /evin /evim & yukselt/yukseli/yukseltme & nasil/kac/ne 
ev_yukselt|ev /evi /evin /evim & seviye/yuksel & kac altin/ne ver/kazan/ne oluyor/fiyat
yukselt|yapi /yapilar/yapiy/yapim /yapin /yapimi/bina & yukselt & nasil/ne/kac/lazim/gerek/iste
yukselt|yukselt & nasil/ne lazim/kac element/neden/gerek/iste
yukselt|yukselt & yapam/yukseltem/olmuyor
cicek119|119 & cicek/cicegi/flower
rokyakit|yakit/yakiti & lab/laboratuvar/laboratuvarda
bitki_is|bitki/bitkiler/bitkiden/bitkilerden/cicek/cicekler/ciceklerden & ise yara/ne ise/ne yapicam/amac/faydasi/ne elde/ne verir/ne veriyor/neye
el_tohum|bilinmeyen & bitki & nasil/nere
el_tohum|bilinmeyen & tohum
tohum|lab/laboratuvar/laboratuvarda & tohum/sebze
el_tohum|element tohum/elementin tohumu/koza/kabuk/kabugu/element seed
el_tohum|iki element & tohum/sera
el_tohum|sera/serada & ne cik/cikacak/surpriz/bilinmeyen/ne yetis
kesif_defter|kesif defter/bitki defter/bitki koleksiyon/kac tur/discovery book
kesif_defter|kac & tur /turu & bitki /bitkisi
el_tohum|element & tohum & nedir/ne/nasil/kac
nadirlik|nadir/efsane/siradan/rare/legendary & bitki/tohum/nedir/ne/sans/cik
nadirlik|buz/altin kum/parlayan & bitki/tohum/cicek
tum_element|tum element/butun element/diger element/all elements & ${NS}/nerede/dolap/gor
sera_sv|sera & seviye/yuksel
sera_sv|sera/seraya/serada & kac & ek/bitki
sera_sv|sera/seraya/serada & kac & yer/bitki/tohum/yatak/saksi
gun_ev|saat/gun & evde/evdeki/hizli/farkli/ilerl/geciyor
gun_ev|gun 1 /gun 2/gun 3/gun 4/gun 5 & ne/nedir
raf|raf & ${NS}/koy/bos/buluntu
raf|buldug/buluntu/esya/topladig & koy/nereye/raf/ne olacak
konserve|konserve/erzak & ${NS}/${YOK}/ye/ pis/raf
pisme|yemek/yemeg/pis & kac dakika/kac dk/ne zaman/bekle & pis/hazir/zorunda
pisme|yemek/yemeg/pis/ocak & kac dakika/kac dk/ne zaman/ne kadar sur/hizlandir/bekle/hemen/zorunda
yemek_ye|yemek/yemeg/tabak/tabag & yeri/yerim/yenir/masa/nerede/tabak/tabag
yemek_ye|masa & otur/ye /yemek/nasil
mutfak|yemek/yemeg/ocak/ocag & yap/pis/kullan/nasil
yemek_liste|hangi/cesit/neler/liste/tarif & yemek/yemeg/pisir
yemek_liste|ocakta & neler
yemek_liste|corba/guvec/sote/kizartma/haslama/kozle/tatli & nasil/yap/pisir/tarif
minibar|minibar/buzdolab/mini bar & ${NS}/kullan/var/ye
minibar|salata & nasil/yap/ye/hazir
cig_liste|cig & ye/yen/hangi/hangisi
katki|tuz/seker/yag /yagi & nasil/yap/ise yara/uret/elde/nere/kazan
icecek|icecek/iceceg & enerji/nasil/ne & nasil/ne/gunde/kac/yap
icecek|icecek/iceceg & nerede/nereye/minibar/sakla/dolap/iceyim/icilir
icecek|icecek/iceceg & ${NS}/gunde/ise
yavas_yuru|yavas/agir/yuruyemiyor & yuru/kahraman/komutan/karakter/adam/gidiyor
yavas_yuru|yavas/agir & yuru & neden/niye/kahraman/komutan/karakter & yuru/yavas
yavas_yuru|enerji/tokluk & ust bar/ustte/yukarida/20
yavas_yuru|neden/niye & kizar/kirmizi kenar/ekran kirmizi/alarm
yalniz_maden|sadece/yalniz/yalnizca & maden/bulmaca/bolum & oyna/olur/yeter
yalniz_maden|koloni/koloniye & zorunlu/mecbur/sart/girmeden/girmezsem/ihtiyacim/ihtiyac var
dusus|tokluk/toklug/enerji/enerjim & neden/niye/cabuk/hizla/hizli/kac/her bolum/surekli & ${DUS}/bit
tokluk|tokluk/toklug/karnim/aclik/aciktim/acim & ${NS}/art/gec/yukselt/ac
enerji|enerji/enerjim & dol/art/yukselt/ise yara/bitti/kazan/topla/nasil & nasil/ne /bitti/yara
enerji|yorgun & ne/yap/nasil
uyku_verim|en iyi & uyku/uyu & saat/ne
uyku_verim|ac uyu & ne
uyku_verim|uyku/uyu/uyum & verim/gunduz/aciken/en iyi/hangi saat/kotu
uyku|adam/kahraman/karakter & uyumuyor/uyumaz/uyusun
uyku|yataga/yatakta/yatak & yatam/yatir/yatmiyor/yatiyor
uyku|uyu/uyku/uyur/yatak/yatag & ${NS}/uyuyam/oyna/dakika/sur
buyumuyor|bitki/sebze/tohum/cicek/ektigim/fidan & buyumu/buyume di/olmuyor/solmus/kurudu/soldu
sulama|sula & ${NS}/gun/sera/bitki/su /yamiyorum
hasat|hasat/topla/toplar/alirim & sebze/bitki/hasat/urun/havuc/marul/ispanak/domates & ${NS}/kazan
hasat|bitki/sebze/havuc/marul/ispanak/domates & oldu/buyudu/buyuyen/hazir
hasat|hasat & ${NS}
buyut|bitki/sebze/tohum/buyut/havuc/marul/ispanak & hizli/hemen/yavas/altinla/cabuk/bekle/dugme
kutu|deneme kutu/saksi/pencere & ${NS}/ek/kutu/onu/ise
tohum|tohum & ${NS}/uret/yarat/eksik/olmuyor/ek/yap
tohum|sebze/havuc/marul/ispanak/domates/bitki & ekerim/ekil/yetis/ekeyim/ekmek/ekebil & nasil/nere
sebze_liste|hangi/cesit/kac/neler/yeni & tohum/sebze/bitki & var/ek/acil/acili/neler
dolap|dolap/dolab/dolabi & doldu/dolu/kapasite/ise yara/nedir/ne/buyut/kac
lab|element/elementi/elementleri/ikisini & birles/karis/bilesim/kombin/tarif/recete
lab|recete/tarif/laboratuvar/tezgah/bilesim/lab  & ${NS}/kullan/ise
el_nerede|element/karbon/hidrojen/oksijen/azot/fosfor/potasyum/sodyum/klor & topla/bulur/bulun/kazan/lazim/bitti/nereden/gelir/daha cok/eksik/gerek
donustur|donustur/cevir/baska elemente & element/3 /uc /donusturucu/nerede
donustur|3 element/uc element & 1 /bir /yap
su|su /suyu/suyum & uret/yap/bitti/nereden/elde/ise yara/lazim/yetersiz/nasil bul/bulunur
su|dus/dusa & kur/nasil/ise yara/al
depo|su deposu/depoyu & ${NS}/kur/ise yara
panel|gunes panel/panel & ise yara/nedir/kur/ne yap/ne ver
turbin|turbin/ruzgar gul & ise yara/nedir/neden/dur/ne yap/ne ver/calism
turbin|elektrik & nere/nasil/yok/kes/gel
sera|sera/serayi & nedir/ise yara/ne zaman kur/kur/ne yap/nasil kur
sera_denge|sera/serada/seram & bozul/coktu/cokuyor/hasar & neden/niye/ne
sera_denge|sera & denge/cubu/kirmizi/bozul/coktu/cokuyor/hasar
kur|yapi /yapilar/yapiy/yapim /yapin /yapimi/bina/arsa & kur/insa/yaparim/yapilir/kuram & nasil/neden/ne /yeni/bos/kuram
yapilar|hangi/kac/once & yapi /yapilar/yapiy/yapim /yapin /yapimi/bina & var/kur/kurabil/once
yapi_tasi|yapi /yapilar/yapiy/yapim /yapin /yapimi/ev /evin/evi /bina/sera/turbin/panel/depo & tasi/yerini/sil/kaldir/yik /yikabil/sok
hizlandir|insaat/yapim/ekip & sur/hizlandir/bit/mesgul/bekle/kac
onar|hasar var/hasarli & ne/nasil
onar|tamir/onar & nasil/yap
onar|hasar/bozul/bozuk/tamir/onar/kirik & yapi /yapilar/yapiy/yapim /yapin /yapimi/turbin/panel/ev /evim/depo
fiyat_yapi|turbin/sera/panel/su deposu/yapi /yapilar/yapiy/yapim /yapin /yapimi/ev kur & kac altin/fiyat/ne kadar /kac para/kaca
harca|altin & harca/nereye/altinla & ne /nereye/yap/harca
altin|altin/para /altini/altinim & kazan/bitti/lazim/nereden/nasil/kazanc/cok & kazan/bitti/lazim/gelir/topla/bul/artir/hizli
altin_paket|altin & satin al/satin alabil
altin_paket|altin & paket/lira/tl /parayla/gercek para
gelisim|gelisim & ${NS}/koloni/art
ihtiyac|koloni & iste/istiyor/ihtiya/bekliyor/eksik
ihtiyac|50/yuzde 50/%50 & ne demek/fazla/koloni
notlar|notlar/notlari/notlarda & anlat/yaz
notlar|not /notlar/notu/notlari & gecmis/nere/oku/eski
telsiz|iletisim/panel/mesaj/mesaji & mesaj/iletisim/oku/cevap/yaz/kullan & nasil/nere/oku/cevap/kullan
tara|tarama & ${NS} & tarama
tara|yorunge/tara /tarama/tarar & tara/oncu/nasil/kac kere/ne
rokyakit|yakit/yakiti & oncu/roket/doldur/nere/nasil/bitti
sefer|sefer & yakit & nasil/ne/dol/kac
sefer|sefer/seferi/kesif sefer & yakit/gonder/kazan/sur/dakika/ekip/ise yara/nasil/ne ver/nedir
paket|gonderilen/gonderdi/yolladi/panelden & kutu/paket/hediye/esya
ol_buz|buz/buzlu/ice & maden/tema/blok/hediye/mine/theme & gece/hediye/neden/niye/bir bolum/gift/why
ol_don|buz/dondu/donmus/donuk/cozul/frozen/thaw & yapi/koloni/ne zaman/turbin/panel/sera/depo/neden/structure/when
ol_yarik|yarik/catlak/yarildi/crack
ol_deprem|deprem/sarsinti/zelzele/earthquake
ol_asit|asit/acid
ol_asit|asit & yagmur/bulut/onleyici/nasil/ne yap/korun/sur/uret/geliyor
ol_gece|dondurucu/donduran & gece/soguk/ne/nasil
ol_gece|gece & don/soguk/usu/isin & nasil/ne/yap/korun
firtina|kum/toz & firtina
firtina|firtina & nasil/ne /nedir/korun/ne yap
firtina|turbin/panel & kilitle/ort
ol_hazir|firtina & hazir/ne zaman
ol_kask|kask & kim/nerden/nereden/eski/ne/buldu
ol_kaya|kaya & 119/sayi/numara/ne yaz
ana_sayfa|oyna dugmesi/oyna butonu/duello dugmesi/gunluk dugmesi/alt menu/menu & ${NS}/nerde/nerede/kayboldu
roket_ic|roket/oncu & gir/icin/iceri
roket|roket/oncu & ne zaman/kalk/uc/ise yara/nedir
cx_anahtar|anahtar
cx_anahtar|anahtar & kapi/119/nerede/nasil/ne /nedir/tak
cx_anahtar|izler/levha & tamam/birles/ne ise/ise yara/topla/kac/kalan/eksik/bitince
cx_anahtar|kac iz/iz kaldi/on iz & kaldi/tamam/birles/var/gerek/ne 
cx_anahtar|cx & tak/nereye/nasil/ne ise/ise yara
cx_gorunum|cx & gorunum/blok/tema/satin/kac altin/kilit
cx_anit|anit/heykel
cx_anit|cx/altin/parlayan & anit/heykel
teleskop|teleskop & ${NS}/kullan/ara/ise
mekik|uzayli/ziyaretci/misafir & gel/hediye/konus/ver/ne zaman
hatira_b|hatira & ${NS}/bak
geri|geri/ana ekran/ana sayfa/ana menu/disari/evden/koloniden & don/cik/gid/git
yurume|karakter/adam/kahraman & yuru/hareket/gez/git & nasil/ettir/yuru
ev|eve /evin icine/evime & gir/girerim
arazi|arazi/etraf/disarida/parlayan & ne/nokta/yap/var
tabela|koloni & ismi/isim/adini/adi & degis/ver/koy/yaz
tabela|tabela/koloni/koloniye/kolonime & isim/ad ver/adini/tabela & ${NS}/ver/koy/tasi/degis
takip|takip/takib/pesim/yanim & et/gel/birak/nasil
sarj|sarj/pil/pilin/pili & nasil/bit/et/ne /unite
stil_b|koloni/arazi/kask/kiyafet/stil/gorunus & renk/tema/kask/kiyafet/stil/degis & nasil/nere/nedir/degis/al/ise
tema_blok|blok/tahta/neon/buz/kristal/arka plan/parcalarin & renk/tema/degis/neon/buz /kristal/arka plan/gorunum & ${NS}/degis/al
tema_blok|neon/kristal/buz blok & blok/tema/ne/al
paso|paso/kasif pas & ${NS}/odul/dol
ebeveyn|ebeveyn/cocug/cocuk/veli & kapi/satin/para/harca/nedir/kilit
ebeveyn|pin kod/sifre/pin koy & satin/koy/nasil
reklamsiz|reklam & kaldir/kalksin/reklamsiz/kapat/istemiyorum/olmasin
reklam|reklam & zorunda/izle/kac/ne ver/ne oluyor
gecis|kozmik gecis/gecis & ${NS}/almali/kazan/gecis
baslangic|baslangic paket & ${NS}/al/paket
radar|radar & ${NS}/kullan/ise/element
boost|boost/cift element/iki kat element/2 kat element & ${NS}/sur/ise
suregucu|30 sn/30 saniye & al/kullan/nasil/ne
suregucu|30 sn/30 saniye/ek sure/sureyi/fazla sure/sure ekle & al/uzat/nasil/kullan/ekle
kesifkutu|kesif kutu/kesif kutusu & ${NS}/cik/element
kesifkutu|yeni element & ac/acar/acil/kesfet
magaza|magaza & ne/nere/al/var
gorevler|gorev & gunluk/nere/odul/neler/al /nasil/sandik & gunluk/odul/nere/neler/gor/bak/nasil
gorevler|gunluk & sandik/sandig
seri|gunluk/seri/serim & seri/odul/koruma/bozul & ${NS}/bozul/al/koruma
sezon|sezon & ${NS}/puan/odul/al
koleksiyon|koleksiyon/soy gaz/kesfettim/aile & ${NS}/bonus/element/kac
yaris|kacinci/birinci & sira/olurum
yaris|lig /ligde/ligi/lige/ligler/siralama/liderlik/turnuva & ${NS}/yuksel/cik/dustu/var/nere
duello|meydan & ${NS}/oku/odul
sir_b|sirri/sirrini/sir defter/gunun sirri & bugun/bul/nedir/defter/ne
duello|duello & bozul/coktu/dolunca/bitince & ne/sera/tahta
duello|duello & altin & kazan/ver/ne
duello|duello & ${NS}/kod/kazan/bozul/sera
profil|adimi/ismimi/avatar/profil/resmim/kullanici ad & ${DEG}/nere/nasil
karakter|karakter & ${DEG}/hangi/iyi/ise yara
galaksi_h|galaksi/bolum/gezegen & harita/sekme
gezegen|yeni gezegen/ikinci gezegen/sonraki gezegen/baska gezegen & ne zaman/gec/ac/nasil
istatistik|istatistik/rekor & nere/kac/nasil/gor/ne
tut|tut /tutu/hold/sakla & ne/dugme/parca/nasil/ise
golge|kesikli/golge/dusecegi yer/nereye dusecek & ne/kutu/gorun/nasil/bak/parca
siradaki|sirada/sonraki & parca/blok & ne demek/gorunm/neden/nere/goster/gor/nedir
siradaki|sirada/siradaki/sonraki & parca/blok & ${NS}/gor/demek
buyuk_bolum|buyuk bolum & nedir/ne /kac/odul & buyuk
buyuk_bolum|buyuk bolum/10 bolum/20 bolum/boss & ${NS}/odul/oluyor
buyuk_bolum|her 10/onuncu & bolum
rahat|rahat akis/yavaslat/yavas dus & ${NS}/oyun/blok/abil/ayar/hizli
renkkoru|renk/yazi/yazilar/yaziyi & kor /koru /korlug/ayirt/secem/kucuk/buyut/buyuk/okuyam
firlat|firlat/istemedigim/yabanci/hedef disi & ne/at/element/parca/dugme/nasil
hedef|hangi element & topla/birik/lazim/gerek
hedef|bolum & gecmek/bitirmek/bitmesi & kac/icin
hedef|bolum/bolumu/hedef & bitir/nedir/iki hedef/ayni satir/gecerim/element & nasil/nedir/ne /iki
oyun|parca/satir/sutun/maden & dondur/cevir/indir/patla/oynan/kaydir/hizli in
malzeme|malzeme & maden/uret/kullan/ne
sogutucu|sogutucu
tas|eritici/eritmek
tas|tas/kare & erit
zaman_kapsul|zaman kapsul
zaman_kapsul|sureyi/sure/zamani & nasil/nerede/ne & durdur/dondur
zaman_kapsul|sure/zaman & durdur/dondur
kalkan|kalkan & ${NS}/kullan/${YOK}/var
karadelik|kara deligi/karadeligi & nereye/birak/kullan/koy
karadelik|kara delik/karadelik & kullan/hak/kac tane/bitti/nasil al/ise yara
meteor|meteor & ${NS}/kurtul/gelin
tas|tas /tasi /taslar/tas blok & kir/nedir/neden/blok/nasil & kir/blok/maden/satir/taslar/tasi
ruzgar_bolum|ruzgar/sis /sisli & parca/iti/bolum/nedir/gorun
ayar|ingilizce/turkce/english & oyun/yap/cevir/degis
altin|para/altin & kalmadi/bitti/nasil kazan/az kaldi
suregucu|ek zaman/fazla zaman/daha fazla sure/sure kazan & ${NS}/yol/var/kazan
takip|benimle/yanimda/pesimden & gez/gel/yuru
takip|izleme/takip & birak/kes/dur
sarj|sarj/dolsun/fis/priz & seni/tak/pin/nere
karakter|karakter/kahraman & hangi/karli/iyi/avantaj
yedek_kalkan|kalkan izi/yedek kalkan
yedek_kalkan|kalkan & uret & nere/gidiyor/ne 
yedek_kalkan|c+k/c k /ck & ne/yap
yedek_kalkan|kalkan & reklam
yedek_kalkan|kalkan & kalmadi/yok & ne yap/nasil/nere
frekans|frekans
arac_b|ufo/kuyruklu yildiz & roket/aldim/al /gorun/ise/ne /nerede & aldim/roket/gorun/altin/ise yara
muzik_b|pin s song/pins song/pin song/pinin sarki/pin in sarki/pin sarkisi/olay ufku muzi & muzik/muzig/song/sarki/nedir/nasil
dalis_nasil|gol/golet/golden & gaz/metan & al/nasil/ne yap/topla/icin
dalis_nasil|metan & alcam/almak/alicam/alacagim/lazim/topla
hasat|olmus/oldu/buyumus/hazir & domates/havuc/marul/ispanak/turp/sebze/bitki/misir & nasil/ne/al
tokluk|acikiyor/acikti/acim
dusus|cabuk/surekli/hemen & acikiyor/yoruluyor
ev_yukselt|ev /evim /evi & kotu/cirkin/eski/duzelt/yenile/guzel
el_nerede|azot/karbon/fosfor/oksijen/hidrojen/potasyum/sodyum/klor & bulam/bitti/kalmadi/az
raf|tas/esya/buldug & yerden/topladim/buldum & koy/ne/nere
gorevler|bugunku/bugun & gorev
rahat|blok/parca & cok hizli/hizli dus
geri|buradan/burdan/oradan & cik/ciki
kombo|kombo & ${NS}/kazan/yap
puan|puan/puanim & hesap/art/nasil/kazan
minibar|sebze/hasat/havuc/marul/ispanak/domates/urun & saklan/depolan/birik/bozul/curu/nerede dur
minibar|sebze & nerede/nereye & hasat/topla/depolan
minibar|yiyemiyorum/yedirmiyor/yenmiyor
devam|devam & kac/altin/kere/kez/etmek/azal/dus/ceza
devam|odul/altin/altinim & azalir/duser/dusuyor/eksilir & devam/reklam/yan
devam|sure/tahta/yaninca/kaybedince & bitince/dolunca/yaninca/kaybedince & ne/oluyor/nasil/kac
sure|sure & kac saniye/neden az/az /yetm/kac
zor|zorlan/gecemi/gecemed/cok zor/cok hizli/yetisemi & bolum/bu /cok/blok
strateji|taktik/ipucu/strateji/daha iyi & ver/oyna/var/nasil
ayar|ses/sesi/muzik/muzigi/dil /dili/titresim/ayar & kapat/ac/degis/nere/kis/nasil
kayit|ilerleme/veri/kayit/kaydedil & kaydedil/nere/sakla/tutul/silin
silinme|telefon/oyunu/uygulama & degistir/sil/yenile & telefon/sil/gider/kaybol/ne olur
internet|internet & ${NS}/oyna/lazim/gerek/internetsiz
iade|satin al/para/paray/odeme/satin alim & gelmedi/geri/iade/yukle/gitti
kolonim_b|bayrak/bayrag/fotograf/fotog & ${NS}/degis/cek/koloni
etkinlik_b|etkinlik/etkinlikte & ne yap/nasil/neler/nedir/hafta
hikaye|hikaye/gizemli kayit/kayitlar & ${NS}/oyun
ilerleme|kac & bolum/level & var/oyun/toplam 
hediye|hediye & pin/ver/al/nere/nasil
`.trim().split('\n').map((l, i) => { const a = l.split('|'); return { id: a[0], g: a.slice(1).join('|').split('&').map(x => x.replace(/^ /, '').split('/').map(y => y.replace(/^ +(?=\S)/, '')).filter(Boolean)), i }; }).map(r => { r.g = r.g.map((g, i, A) => i < A.length - 1 ? g.map((w, j) => j === g.length - 1 && / $/.test(w) ? w.slice(0, -1) || w : w) : g); return r; });
  /* tek kelimelik son çare: Pin başka cevap bulamadıysa (oyun kelimesi geçen soru cevapsız kalmaz) */
  const TEK = 'dalis:dalis_nasil golet:dalis_nasil metan:tup gaz:tup tup:tup lamba:lamba tohum:tohum saksi:kutu hasat:hasat sula:sulama sera:sera ocak:mutfak yemek:mutfak yemeg:mutfak pisir:mutfak masa:yemek_ye konserve:konserve erzak:konserve salata:minibar minibar:minibar buzdolab:minibar tuz:katki seker:katki icecek:icecek iceceg:icecek tokluk:tokluk toklug:tokluk aclik:tokluk enerji:enerji uyku:uyku uyu:uyku yatak:uyku yatag:uyku depo:depo dus:dus_b panel:panel turbin:turbin elektrik:turbin yukselt:yukselt seviye:yukselt onar:onar tamir:onar hasar:onar insaat:hizlandir arsa:kur yapi:yapilar bina:yapilar dolap:dolap dolab:dolap recete:lab tezgah:lab laboratuvar:lab birles:lab raf:raf buluntu:raf tabela:tabela sarj:sarj pil:sarj takip:takip sefer:sefer teleskop:teleskop mesaj:telsiz iletisim:telsiz yakit:rokyakit roket:roket oncu:roket yorunge:tara donustur:donustur uzayli:mekik ziyaretci:mekik hatira:hatira_b altin:altin reklam:reklam gecis:gecis magaza:magaza radar:radar boost:boost neon:tema_blok kristal:tema_blok blok:oyun tema:tema_blok stil:stil_b kask:stil_b paso:paso ebeveyn:ebeveyn gorev:gorevler sandik:gorevler sandig:gorevler seri:seri sezon:sezon koleksiyon:koleksiyon lig:yaris siralama:yaris turnuva:yaris meydan:duello sirri:sir_b duello:duello profil:profil avatar:profil karakter:karakter galaksi:galaksi_h harita:galaksi_h gezegen:gezegen rekor:istatistik istatistik:istatistik parca:oyun satir:oyun sutun:oyun maden:oyun hedef:hedef sure:sure saniye:sure firlat:firlat hold:tut golge:golge kalkan:kalkan meteor:meteor kombo:kombo puan:puan taktik:strateji muzik:ayar ses:ayar ayar:ayar bayrak:kolonim_b fotograf:kolonim_b etkinlik:etkinlik_b hikaye:hikaye bolum:hedef element:element_genel ev:ev sebze:sebze_liste bitki:tohum su:su koloni:koloni'.split(' ').map(x => x.split(':'));
  const KISA = new Set(['su', 'ev', 'ses', 'dus', 'pil', 'raf', 'gaz', 'tup', 'tuz', 'lig', 'uyu', 'sera', 'seri', 'sure', 'yapi', 'depo', 'masa', 'ocak', 'blok', 'tema', 'kask', 'stil', 'paso', 'hold', 'puan', 'altin', 'yemek', 'hedef', 'boost', 'neon']); // kısa kökler: yalnız Türkçe ekle uzamışsa sayılır
  const EKLER = /^(i|in|im|m|n|a|e|u|un|yu|yi|ya|ye|si|sini|sina|da|de|dan|den|lar|ler|lari|leri|la|le|imi|umu|um|umuz|imiz|yun|nin|nun|mi|si|sinde|sindan|ta|te|tan|ten|lik|luk|siz|suz|unu|ini|ina|ine|inde|undan|yum|ummu|dayken)$/;
  const kok = (w, k) => w === k || (w.startsWith(k) && (!KISA.has(k) || EKLER.test(w.slice(k.length))));
  const DISI = /(gercek kara|dunya|mars|jupiter|saturn|venus|merkur|neptun|uranus|pluton|samanyolu|evren|gunes sistem|astronot|uzayda|atom|proton|gok |gokyuzu|kizil gezegen)/; // gerçek uzay/bilim sorusu: kural karışmaz
  /* konu → bu kelimeler geçerse o kural uygulanmaz (başka bir şey soruluyordur) */
  const DEGIL = { tema_blok: /buz (tut|coz|ne zaman)|buzu/, ol_kask: /neden|niye|takiyor|takmak|altin|renk|satin/, stil_b: /eski kask|kask kim/, ol_gece: /bitir|kac saat/, tut: /tutul/, yemek_ye: /tabaka/, koleksiyon: /ailem/, kalkan: /kac altin|kalkan izi|yedek kalkan|uret/, tara: /yorunge (ne demek|nedir)/, panel: /iletisim/, geri: /ozle|yil|delig|bolum|donebil|gidelim|ne zaman|kurtul/, tokluk: /olur mu|oluyor mu|olum|olmek/, arazi: /gece|yildiz/, gezegen: /isim|ismi|adi |neresi/, mekik: /zarar|tehlike|dil/, sera_denge: /hasar var|hasarli/, notlar: / kim|bir not ne/, su: /^su an|dus almak|iceme|icilir|gezegen/, el_nerede: /hangi element|oksijeni nereden al/, kutu: /kutu gibi/, tup: /gercek/, uyku: /uyuyor musun|uyur musun|sen /, harca: /kac altin/, hediye: /sana/, roket: /nereye|neden adi|bozuk|tamir/, sarj: /kapat/, magaza: /iade/, ev: /kim/ };
  /* q (normalize) → konu | null */
  function bul(q) {
    const pad = ' ' + q + ' '; if (DISI.test(q)) return null; let en = null;
    for (const r of K) {
      if (!P.BY[r.id] || (DEGIL[r.id] && DEGIL[r.id].test(q + ' '))) continue; let uz = 0; const tam = r.g.every(g => { let b = 0; for (const a of g) if (pad.includes(' ' + a)) b = Math.max(b, a.trim().length); uz += b; return b > 0; });
      if (tam) { const p = r.g.length * 6 + uz; if (!en || p > en.p) en = { id: r.id, p }; }
    }
    return en && en.id;
  }
  function sonCare(q) { if (DISI.test(q)) return null; const W = q.split(' '); let en = null; for (const [k, id] of TEK) if (P.BY[id] && !(DEGIL[id] && DEGIL[id].test(q + ' ')) && W.some(w => kok(w, k)) && (!en || k.length > en[0].length)) en = [k, id]; return en && en[1]; }
  window.__pinOyun = { bul, sonCare, K, TEK };
})();
