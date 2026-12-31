# Rozhodnutí projektu

Krátké záznamy: datum, rozhodnutí, důvod, ověření. Nové přidávej nahoru. Záznamy do 2026-10-25 jsou doplněné
zpětně 2026-12-05 z historie repa a poznámek k projektu.

## D-037 · 2026-12-31 · O svátku platí jen potvrzená otevírací doba
**Rozhodnutí:** Web zná dny pracovního klidu podle zákona č. 245/2000 Sb.: 1. 1., Velký pátek, Velikonoční pondělí,
1. 5., 8. 5., 5. 7., 6. 7., 28. 9., 28. 10., 17. 11., 24. až 26. 12. (`svatek` v `docs/logika.js`, Velikonoce se
počítají). Na takový den se týdenní rozvrh nepoužije. Místo, které má na svátek zapsanou výjimku (D-026), se
ukazuje podle ní. Ostatní místa nemají štítek „otevřeno“ ani „zavřeno“ a filtr „Otevřeno teď“ je nevybere.
**Co čtenář uvidí:** karta místa s rozvrhem a jeho statická stránka mají dva týdny předem řádek „1. 1. (Nový rok):
na svátek nemáme otevírací dobu potvrzenou, běžný rozvrh platit nemusí.“ Úvodní stránka má ve svátek větu, že stav
„otevřeno“ ukazujeme jen u míst, která sváteční dobu zveřejnila, a stejnou poznámku má počet záznamů při zapnutém
filtru. Víkendová stránka jmenuje svátek, který do víkendu padne.
**Důvod:** Dosud se místo bez výjimky ukazovalo o svátku podle běžného dne (omezení zapsané v D-028 a D-030), takže
1. 1. by web tvrdil „otevřeno“ u obchodů, které mají zavřeno. Nevědět je menší chyba než poslat člověka ke
zamčeným dveřím.
**Co neděláme a proč:** Neodvozujeme „zavřeno“ ze zákona o prodejní době (č. 223/2016 Sb.). Zákaz platí jen
v některé svátky, jen pro prodejny nad 200 m² a s výjimkami (lékárny, čerpací stanice), a prodejní plochu v datech
nemáme. Neplatí ani pro restaurace a služby. Zavřeno o svátku proto píšeme jen tam, kde to provozovatel zveřejnil.
Rozvrh nenecháváme platit ani místům, která mají v ten den běžně zavřeno, pravidlo je jedno pro všechny.
Strukturovaná data stránek (JSON-LD) svátky neobsahují, stejně jako výjimky.
**Cena:** O svátku je filtr „Otevřeno teď“ skoro prázdný, dokud někdo sváteční doby nezapíše. Výjimky se dál
zadávají ručně. Build proto 14 dní předem vypíše v „Ke kontrole“, že se blíží svátek a kolik míst s rozvrhem na
něj má potvrzenou dobu.
**Ověření:** test (svátky 2026 až 2028 včetně Velikonoc, 1. 1. 2027 bez výjimky a s výjimkou, běžný pátek);
v náhledu s časem nastaveným na 1. 1. 2027 10:00: žádné místo se štítkem „otevřeno“, osm se „zavřeno“ podle
výjimek, 60 karet s řádkem o svátku; karta a stránka Pepca na 375 px i na desktopu.

## D-036 · 2026-12-31 · Akce z webů pořadatelů se doplňují ručně
**Zjištění:** Build hlásil, že v příštích 14 dnech není v datech žádná akce přímo v Pečkách. Prošel jsem weby
pořadatelů: kalendář a kulturní akce na pecky.cz, knihovna (pececko.cz), Sokol, Vzdělávací centrum, Pečecká
desítka. Na leden 2027 nikdo z nich akci v Pečkách nevypisuje. Kulturní středisko má program jen na Facebooku,
který strojově nečteme (D-023), takže jeho akce chybět můžou.
**Rozhodnutí:** Akce, které pořadatel zveřejnil na vlastním webu a v kalendáři regionu ani města nejsou, se
doplňují ručně do `data/akce-rucni.json` podle D-027, se zdrojem a datem ověření. Časy a místa 1:1 z webu
pořadatele, popis je naše krátké shrnutí jeho údajů.
**Doplněno:** Letní semestr Virtuální univerzity třetího věku v knihovně (od 11. 2. 2027, pececko.cz) a Pečecká
desítka (13. 3. 2027, pecky10km.cz). Parkhala dostala výjimku otevírací doby na 31. 12. a 1. 1. podle oznámení
města (D-026).
**Co je naše úvaha, ne údaj pořadatele:** u Pečecké desítky odkaz na Parkhalu v katalogu (pořadatel píše jen
„sportovní hala“). U univerzity třetího věku je jako konec uvedený konec první přednášky, další termíny jsou
v popisu; jinak by akce visela dva měsíce na víkendové stránce.
**Ověření:** build a testy; náhled stránky Akce a karty Parkhaly.

## D-035 · 2026-12-31 · Svoz odpadu 2027 podle harmonogramu města
**Rozhodnutí:** `data/prakticke.json` má od 31. 12. 2026 pravidla svozu na rok 2027 místo roku 2026 (jak počítalo
D-017). Zdroj je PDF „Harmonogram svozu odpadů z domácností 2027“ na pecky.cz (soubor s datem 27. 11. 2026),
termíny jsou přepsané z barevných polí kalendáře, ne z legendy.
**Co se proti roku 2026 změnilo:**
- Komunální odpad jednou za 14 dní vychází na liché týdny (rok 2026 měl 53 týdnů, proto se parita obrátila).
- Pečky sever a Velké Chvalovice mají navíc pondělí 27. 12., Pečky jih úterý 28. 12. (dva svozy po sobě).
- Pečky jih: legenda říká „červen až srpen 1x za 7 dní“, ale úterý 1. 6. je v kalendáři bez svozu. Platí kalendář,
  týdenní svoz je zapsaný od 8. 6.
- Bioodpad v zimě není jednou za 14 dní, jen 5. 1., 2. 2. a 7. 12.; od 2. 3. do 30. 11. každé úterý.
- Plast a papír: první pátek v měsíci (v lednu je to 1. 1.) a navíc pátek 31. 12.
**Zápis:** jednotlivé dny mimo vzor jsou pravidla s `od` a `do` na jeden den, aby se jejich popis ukázal
v pravidlech na stránce; `navic` se letos nepoužívá.
**Ověření:** vypsané termíny všech druhů pro sever, jih, sídliště a Chvalovice porovnané s PDF den po dni
(komunál 33 termínů, sídliště 52, bioodpad 43, plast a papír 13); `scripts/test.js` drží vzorek včetně výjimek.
V náhledu úvodní stránka i `/prakticke/` ukazují nejbližší termíny 1. 1., 4. 1. a 5. 1. 2027 a věta o nezveřejněném
harmonogramu zmizela.
**Zbývá:** svátek 1. 1. je v harmonogramu jako svozový den plastu a papíru; případný posun město oznamuje samo
a v datech není. Na konci roku 2027 stejný postup s harmonogramem 2028.

## D-034 · 2026-12-30 · Filtr podle dne a věku na stránce kroužků
**Rozhodnutí:** Stránka `/krouzky/` má dva výběry, den a věk (1–17 let nebo dospělí). Filtr skryje termíny,
které nevyhovují, a karty, kterým žádný termín nezbyl. Bez JavaScriptu se formulář nezobrazí a stránka ukazuje
všechno jako dřív.
**Data:** nepovinná čísla `vekOd` a `vekDo` u aktivity nebo u termínu, jen kde pořadatel věk uvádí. Texty na
kartě se nemění, čísla slouží jen filtru.
**Ročníky:** kde oddíl uvádí ročníky narození (basketbal, všestrannost), počítá se věk ve školním roce
2026/2027 jako 2026 − nejmladší ročník až 2027 − nejstarší ročník. Rozsah je o rok širší, aby filtr dítě
nevyřadil jen kvůli tomu, že má narozeniny na jaře. S novým rozvrhem se čísla přepočítají.
**Kde věk chybí:** kroužek pro děti se nabízí všem do 17 let, kroužek pro dospělé všem od 18, kroužek pro
děti i dospělé vždy. Na stránce je to napsané pod filtrem. Důvod: filtr nemá schovat kroužek, o kterém nevíme,
že se nehodí.
**Co filtr neumí:** část Bez zveřejněného rozvrhu se dnem ani věkem nefiltruje (nemá je).
**Přehled po dnech (doplněno týž den):** nad kartami je rozbalovací přehled, pod každým dnem termíny podle času
s odkazem na kartu. Dnešní den je rozbalený, filtr přehled skrývá stejně jako karty; po zrušení filtru zůstane rozbalený zase jen dnešek. Na displeji do 640 px ukáže řádek přehledu jen jedno z dvojice pořadatel a místo, aby se termín vešel na dva řádky: obvykle místo (pořadatel je na kartě kroužku), a kde je místem jen adresa s číslem popisným, tak pořadatele. Poznámka k času (pole pozn u termínu, zatím jen tenisová škola) se na úzkém displeji v přehledu neukazuje, na kartě zůstává. V řádku přehledu je i věk z čísel vekOd a vekDo (termín má přednost před kroužkem). Neukazuje se, kde věk chybí, kde už věk nebo ročníky říká skupina (ročníky se do řádku nepřepočítávají, přepočet slouží jen filtru) a u hranic 17 a 18 let, které jen rozlišují děti a dospělé. U kroužku s vekJenSirsi (zatím jen příprava na přijímací zkoušky) se věk na displeji do 640 px v přehledu neukazuje, aby se řádek vešel na dva řádky; ořezávání řádků výpustkou jsme zkusili a zrušili. Styly stránky kroužků jsou
od té doby jen v ní, ne ve společném CSS všech podstránek.
**Pořadatel (doplněno týž den):** třetí výběr se všemi pořadateli na stránce, i s těmi bez zveřejněného rozvrhu (AFK Pečky). Do adresy se
zapisuje jako `poradatel=sokol-pecky`. Karty v části Bez zveřejněného rozvrhu se řídí jen tímto výběrem.
**Doplněno týž den:** výběr se zapisuje do adresy (`/krouzky/?den=po&vek=6`, dny bez diakritiky: po, ut, st, ct, pa,
ne; dospělí jsou `vek=18`), takže jde odkaz sdílet. Neznámá hodnota v adrese se ignoruje. Kanonická adresa stránky
zůstává `/krouzky/`.
**Ověření:** test rozsahu věku a kontroly dat; náhled na 375 px a na desktopu (pondělí + 6 let, 2 roky, neděle +
dospělí, zrušení filtru), konzole bez chyb.

## D-033 · 2026-12-30 · Kroužky Vzdělávacího centra na stránce Kroužky a sport
**Rozhodnutí:** Do `data/krouzky.json` přibyly kroužky a kurzy Vzdělávacího centra Pečecka na školní rok
2026/2027: 20 karet z 38 kroužků (jazyky, výtvarné a keramické kroužky, pohyb, předškoláci, příprava na
přijímací zkoušky). Více skupin téhož kroužku je jedna karta s více termíny, stejně jako u basketbalu.
**Zdroj:** vzcentrum.cz, stránka Kroužky, čtená ručně jednou; u deseti kroužků i jejich detail. Postup je
stejný jako v D-031.
**Co se nepřepisuje:** ceny a obsazenost (mění se během roku, karta odkazuje na stránku centra) a jména lektorů.
**Co na stránce není:** taneční kurz pro mládež (skončil věnečkem 11. 12. 2026). Výletník, Říkání a S kytarou
za písničkou nemají pevný týdenní čas, jsou proto v části Bez zveřejněného rozvrhu.
**Rozpor zdroje:** Babysport má v přehledu věk 1–3 roky a v popisu 1,5–3 roky; na kartě je obojí.
**Změna textů:** úvod stránky mluví o pořadatelích místo o oddílech, odkaz na kartě se jmenuje Podrobnosti
a kontakt.
**Ověření:** testy; náhled stránky na 375 px a na desktopu; hledání „angličtina“ a „keramika“ na úvodní stránce.

## D-032 · 2026-12-30 · Odkazy na weby v katalogu: co se odstraňuje a co zůstává
**Rozhodnutí:** Odkaz na web (a e-mail na stejné doméně) se z katalogu odstraní, když doména už není
registrovaná, je v registru neaktivní, byla nově registrovaná někým, koho nejde ověřit, nebo když hostingová
služba hlásí, že web neexistuje. Odstraňuje se úpravou v `data/upravy.json` s důvodem a datem, zdrojová data
zůstávají. Web, který jen vrací chybu, ale doména je dál registrovaná na dlouho, v katalogu zůstává a zkontroluje
se znovu.
**Důvod:** volnou doménu si může zaregistrovat kdokoli a čtenář by z katalogu odešel na cizí web nebo poslal
e-mail cizímu člověku (případ z D-031). Chyba serveru naproti tomu bývá dočasná.
**Kontrola 30. 12. 2026:** 164 adres z `data/podniky.json`, jeden dotaz na adresu s pauzou, podezřelé ověřené
druhým dotazem, u domén .cz dotaz do registru CZ.NIC. Facebook a Instagram se nekontrolovaly (13 adres).
Skript byl jednorázový a v repu není.
**Odstraněno:** novodobasanitka.cz (neaktivní, registrace vypršela 20. 11. 2026), paringstav.cz a trinity-pecky.cz
(neregistrované), tabor-hryzely.cz (nově registrovaná 9. 3. 2026, web neodpovídá, bez poštovního záznamu),
zedniciobkladaci1.webnode.cz (web neexistuje).
**Opraveno:** obchod Zvěrokruh v OC měl v ručním záznamu adresu zverokruh.cz, což je web s horoskopy. Správně je
zverokruh-shop.cz (shoduje se s e-mailem obchodu).
**Ponecháno k rozhodnutí:** webstudio-jv.cz (server neodpovídá), filipkorec.cz (prázdný web, chyba 404),
frostyport.cz (web není zveřejněný), Z-BOX Tř. Jana Švermy (stránka výdejního místa u Zásilkovny neexistuje),
autoruzicka.cz (na adrese autobazaru je teď web jiné služby jiného člověka téhož příjmení), asianwok.cz (web
řetězce pobočku v Pečkách neuvádí). U těchto záznamů nejde z webu poznat, jestli podnik funguje.
**Bez nálezu:** alza.cz a moneta.cz odmítají strojové dotazy (403), policie.gov.cz běží v provizorním režimu (503);
přesměrování knihovnapecky.cz, minigolfpecky.cz, okna-petiss.cz a uregule.cz vedou na weby týchž podniků.
**Ověření:** porovnání `data/podniky.json` před importem a po něm: změnilo se jen těchto šest záznamů.
**Doplnění 31. 12. 2026, šest ponechaných záznamů:** znovu zkontrolováno (web, DNS, registr domén, u firem
dotaz do veřejného rejstříku ARES, jestli subjekt existuje). Všechny čtyři firmy podle ARES existují a mají
aktivní živnost, takže v katalogu zůstávají; řešily se jen odkazy.
- Autobazar Růžička: odkaz odstraněn. Doména autoruzicka.cz byla 13. 2. 2023 nově registrovaná a je na ní web
  jiného člověka s jinou službou a jinými kontakty. E-mail autobazaru je na seznam.cz a zůstává.
- Frostyport: odkaz odstraněn, hostingová služba hlásí, že stránka není zveřejněna. E-mail na doméně zůstává,
  protože doména patří firmě a má poštovní záznamy (důvod z D-031, cizí držitel domény, tu neplatí).
- Z-BOX Tř. Jana Švermy: odkaz opraven na stránku, pod kterou box vede Zásilkovna dnes, a doplněno číslo
  popisné 1258 ze stejného zdroje.
- Webstudio JV: beze změny. Server neodpovídá (30. i 31. 12.), ale doména je registrovaná od roku 2009, v prosinci
  2026 prodloužená do 23. 11. 2027 a má poštovní záznamy. Podle pravidla výše zůstává a zkontroluje se znovu.
- Filip Korec: beze změny. Web vrací chybu 404, doména je jeho a registrovaná do 28. 9. 2027. Doména nemá poštovní
  záznam, takže e-mail reality@filipkorec.cz možná nefunguje; neověřovalo se to.
- Asian WOK: odkaz odstraněn (rozhodl Tomáš 31. 12. 2026). Bistro v OC podle ocpecky.cz existuje (otevírací
  doba souhlasí), odkaz převzatý z Firmy.cz ale vedl na web sítě Asian Wok, která pobočku v Pečkách ani telefon
  z katalogu neuvádí. Jestli bistro k síti patří, z webu poznat nejde.
ARES slouží jen k ověření existence firmy, údaje se z něj do katalogu nepřebírají.

## D-031 · 2026-12-30 · Kroužky a sport podle rozvrhů, které oddíly samy zveřejnily
**Rozhodnutí:** Nový ručně vedený soubor `data/krouzky.json` a stránka `/krouzky/`: pravidelné tréninky a cvičení
s dnem, časem, místem, věkem a odkazem na stránku oddílu. Aktivity jsou i v hledání na úvodní stránce (dotazy
jako „děti“, „kroužky“, „basketbal“) a rychlá volba S dětmi je tím pádem nabízí taky.
**Zdroj:** jen vlastní web pořadatele, čtený ručně, jedna stránka na oddíl. První verze: rozvrh sokolovny na
školní rok 2026/2027 a stránky oddílů Sokola Pečky (včetně basketbalu), tenisová škola TJ Spartak. Fotbalový klub
časy tréninků na webu nemá, je uvedený zvlášť jen s odkazem.
**Osobní údaje:** stránky oddílů uvádějí jména, e-maily a telefony cvičitelů. Do dat se nepřepisují, karta
odkazuje na stránku oddílu. Důvod: jsou to soukromé kontakty dobrovolníků, na webu oddílu zůstanou aktuální
a ve veřejném repozitáři by zůstaly navždy.
**Rozpory zdrojů:** kde se stránka oddílu a rozvrh sokolovny liší (florbal, šachy, badminton), platí rozvrh na
2026/2027 a rozdíl je napsaný přímo na kartě. Čas, který z rozvrhu nejde přečíst, se neuvádí.
**Co v první verzi není a proč:** Volejbal Pečky, z. s. (minivolejbal a žákyně v pátek, z rozvrhu nejde přečíst
začátek a konec), dopolední cvičení pro maminky (pořadatel není uvedený), nácvik sletových skladeb (dočasné),
komunitní centrum Pramínek (na webu je naposledy nabídka na 2025/2026 a kroužky se konají v Dobřichově).
**Údržba:** `platiDo` v souboru; po tom datu build napíše do seznamu Ke kontrole, že je čas rozvrhy projít.
**Ověření:** test kontroly dat a hledání; náhled stránky na 375 px a na desktopu, dotazy „děti“, „kroužky“,
„tenis“, „sokol“ na úvodní stránce.
**Vedlejší nález:** doména vodacipecky.cz už nepatří oddílu vodní turistiky, je na ní cizí web s reklamními
odkazy. Odkaz i e-mail na té doméně jsou z katalogu odstraněné úpravou v `data/upravy.json`.

## D-030 · 2026-12-30 · Víkendová stránka z dat, která už máme
**Rozhodnutí:** Build generuje stránku `/vikend/`: nejbližší víkend od pátku do neděle (v sobotu a v neděli ten
probíhající), akce přímo v Pečkách, potvrzené změny otevírací doby, které do víkendu zasahují, a akce v okolí.
Data jsou vypsaná celá, slovo „dnes“ na stránce není, protože vzniká jednou až dvakrát denně. Akce, která už
skončila, ze stránky zmizí při dalším buildu. Stránka je v mapě webu, v patičce podstránek a na úvodní stránce
pod tlačítkem Víkend.
**Důvod:** Jedna adresa, kterou jde každý čtvrtek sdílet a která se sama obnoví. Žádný nový zdroj ani ruční práce.
**Co stránka neumí:** nezná státní svátky. Uvádí jen změny, které provozovatel zveřejnil a které jsou zapsané jako
výjimka (D-026), a čtenáře na to upozorňuje.
**Ověření:** test výběru víkendu (`vikend` ve `scripts/akce.js`) pro středu, pátek, sobotu, neděli a pondělí;
náhled na 375 px a na desktopu pro víkend 1. až 3. 1. 2027.

## D-029 · 2026-12-30 · Úvodní stránka začíná dneškem v pár řádcích
**Rozhodnutí:** Úvodní stránka místo plných karet akcí na sedm dní ukazuje krátký blok „Dnes v Pečkách“:
dnešní změny otevírací doby, akce, které v Pečkách dnes běží, a akce, které tam začnou do týdne. Nejvýš pět
řádků, zbytek je pod „Zobrazit další“. Když do týdne v Pečkách nic nezačíná, je pod tím nejbližší další akce.
Z okolí se ukazuje jen dnešek. Plné karty a celý týden jsou v záložce Akce. Nad blokem jsou čtyři rychlé volby:
Svoz, Poruchy, Otevřeno (podniky s filtrem „otevřeno teď“) a S dětmi (hledání „děti“ na celém webu).
**Důvod:** Na telefonu zabíraly karty akcí z okolí první tři obrazovky a svoz s poruchami byly až pod nimi.
**Co se nezměnilo:** hledání, svoz, uzavírky a poruchy; statická stránka `/prakticke/` dál ukazuje týden.
**Ověření:** test výběru řádků (`uvod` v `docs/logika.js`); náhled na 360 px a na desktopu, všechny čtyři volby.
**Doplněno týž den:** první řádky bloku jsou aktuální uzavírky a odstávky s jistým termínem, tedy s koncem dnes
nebo později, případně s jediným datem dnes nebo později (pravidlo `stavOznameni`, bez příznaku `nejiste`). Řádek
sjede na sekci „Aktuální uzavírky a odstávky“ níž. Oznámení, kterému termín uplynul a město konec nepotvrdilo,
zůstává jen v té sekci. **Důvod:** jednorázová odstávka by jinak stála na prvním místě ještě týden po termínu.
Cena: uzavírka bez uvedeného konce je nahoře jen do dne začátku. Ověřeno v náhledu na zkušebních oznámeních,
která se neukládala; v den nasazení město žádné omezení nehlásilo.
**Doplněno 31. 12. 2026:** změn otevírací doby bylo o svátcích přes dvacet a akce by zůstaly schované pod „Zobrazit
další“. Nahoře jsou proto nejvýš tři změny (jednodenní před dlouhými uzavírkami), pak akce a zbylé změny až za nimi.

## D-028 · 2026-12-30 · Kontrola klíčových míst podle jejich vlastních webů
**Rozhodnutí:** U míst, která lidé hledají nejčastěji (úřad, pošta, lékaři, lékárny, veterináři, obchody), se
údaje ověřují na vlastním webu provozovatele, jedna stránka na místo, čtená ručně spuštěným dotazem. Co se
potvrdí, dostane do `zdroj` vlastní web na první místo a nové `zkontrolovano`. Když se vlastní web a starší
zdroj liší, platí vlastní web a rozdíl se zapíše do `_duvod` v `data/upravy.json`.
**Výsledek 30. 12. 2026:** změna u tří míst. Praktický lékař MUDr. Pokorný má novou adresu a telefon (ordinace
je podle svého webu od 1. 11. 2025 ve zdravotním středisku), veterinář MVDr. Holý zkrácenou ordinační dobu
a dovolenou do 3. 1. 2027, Lékárna na náměstí podle stránky v síti Alphega kratší otevírací dobu než na webu
města. Pošta dostala výjimky na 31. 12. a 1. 1. Beze změny potvrzeno: městský úřad, městská policie, sběrný dvůr,
Pizza Maximo, veterinární ordinace MVDr. Svobodové.
**Co se neověřilo a proč:** Tesco (stránka prodejny ukazuje jen svátkový týden a jinou adresu než katalog, nechává
se beze změny), Western Saloon (web má poslední novinky z roku 2023, hodiny z něj nepřebíráme), Billa, Penny,
Rossmann, TETA, BENU, Česká spořitelna, COOP a Asian WOK (stránku konkrétní provozovny jsem nenašel nebo se
nenačetla), lékaři bez webu. Tyhle zbývají na telefon nebo osobní ověření.
**Omezení:** Státní svátky web nezná. Kdo nemá na svátek zapsanou výjimku, ukazuje se podle běžného týdne.
**Doplnění 31. 12. 2026, Silvestr a Nový rok:** výjimky na 31. 12. a 1. 1. dostaly Rossmann, lékárna BENU a Tesco
podle stránek svých prodejen a Billa podle přehledu vánoční otevírací doby, který platí pro všechny její prodejny
(Pečky nejsou mezi vyjmenovanými výjimkami; detail pečecké prodejny se bez souhlasu s mapou Google neotevřel).
Rossmann má podle své stránky otevřeno od 9:00, ne od 8:00, jak uvádí web OC Pečky; platí stránka prodejny.
Pepco má na stránce prodejny potvrzenou běžnou dobu, sváteční neuvádí, takže výjimku nemá. U Penny, TETA a COOP
jsem stránku s dobou pečecké prodejny nenašel (Penny a COOP ji na webu nemají vypsanou, odkazy TETA vracejí 404).
Tyhle a všechna ostatní místa bez výjimky se 1. 1. ukazují podle běžného pátku.
**Druhý průchod 31. 12. 2026 (po D-037):** prošel jsem úvodní stránky dvaceti míst s rozvrhem a vlastním webem.
Zapsáno: Zvěrokruh (stránka pečecké prodejny: 31. 12. 9:00–14:00, 1. 1. zavřeno, běžná doba potvrzena), Traficon
(přehled sítě: 31. 12. řádek „Billa Pečky“ 8:00–12:00, 1. 1. zavřené všechny prodejny), Krby Kurka (dovolená
21. 12. až 3. 1., běžná doba potvrzena) a COOP, který má podle webu družstva otevřeno i v neděli 7:00–10:30
(Firmy.cz uvádělo zavřeno). Městský úřad má sváteční provozní dobu jen v příloze .docx u oznámení města; se souhlasem Tomáše
staženo a přečteno týž den: 31. 12. a 1. 1. zavřeno, zapsáno jako výjimka u úřadu i u jeho odborů. Nezapsáno:
Pečecké služby mají kancelář zavřenou 28. až 31. 12., výjimka by platila jen pár hodin. Weby Lékárny na
náměstí, Pizzy Maximo, veterinární ordinace MVDr. Svobodové, Řeznictví Rabbit, Diana Fish, AB drogerie, Půjčovny
Pečky, Zahradnictví Skolilová, Siňority, Krby Turyna, Křížova mlýna a Elektroservisu Dvořáček o Novém roce nic
neuvádějí. Web OC Pečky sváteční dobu centra nemá. RELAY má na stránce pečecké prodejny všední dny od 5:00 (Firmy.cz
4:30), opraveno; číslo popisné se liší (120 proti 102) a zůstává podle Firmy.cz. EuroOil je potvrzen beze změny.
Sváteční dobu neuvádí ani jeden. Česká spořitelna má pobočky jen ve vyhledávači, který se bez skriptů nenačte.
**Třetí průchod 31. 12. 2026, běžná doba:** na týchž webech a na jejich stránkách s kontakty jsem porovnal běžnou
otevírací dobu s katalogem. Opraveno podle vlastního webu: Půjčovna Pečky (sobota a neděle od 7:30, ne od 8:00)
a Femont VTZ (pátek do 16:30, ne do 15:00). Řeznictví Rabbit má na stránce pečecké prodejny sváteční dobu: 31. 12.
do 12 hodin (začátek neuvádí, zapsán podle běžné doby a na kartě je to řečeno), 1. 1. a 3. 1. zavřeno; na 2. 1. a 4. 1.
píše „podle prodejny“, zapsáno jako výjimka bez časů (doplnění D-026). Potvrzeno beze změny: AB drogerie,
Čistírna peří Mareš, Krby Turyna, Křížův mlýn, Stěhování Hrabák, Elektroservis Pečky (oba záznamy). Nepřevzato:
JABBON uvádí pátek do 16:30, ale stránka má v patičce rok 2017 (stejný důvod jako u Western Saloonu výš). Adresy,
které se liší od katalogu (RELAY, Křížův mlýn, Stěhování Hrabák), jsem ověřil ve veřejném registru adres RÚIAN
(vyhledávací služba ČÚZK); slouží jen k ověření, že adresa existuje, a k souřadnicím adresního místa, jiné údaje
se z něj nepřebírají. RELAY zůstává na J. A. Komenského 102 (čp. 120 má v Pečkách jiná ulice, na webu sítě je překlep).
Stěhování Hrabák má adresu Pečecká 47, Velké Chvalovice (vlastní web, sídlo v ARES; souřadnice v katalogu na ni už
ukazovaly). Křížův mlýn má Sladkovského 1117 podle vlastního webu, v registru existuje i čp. 73 z katalogu města.
Bez otevírací doby na webu: Diana Fish, Zahradnictví Skolilová, Autoslužby U Čerta, Josef Hájek, Stěhování Vais,
Účetnictví Kopejtková, Veronika Machová, Siňorita, Elektroservis Dvořáček.
**Čtvrtý průchod 31. 12. 2026, místa bez otevírací doby:** 109 míst má vlastní web a v katalogu žádnou dobu. Načetl
jsem úvodní stránku a stránku s kontakty u 98 z nich (bez bankomatů, dobíjecích stanic a webů, které se místa
netýkají). Dobu pečecké provozovny uvádí 24 webů. Zapsáno deset, kde je doba jednoznačná a adresa sedí s katalogem:
BARTÁK MF, Bertrams, Vaše truhlárna, Hrochoviny, KKcomp, železářství Nykodým, JiriVana.NET, Kenast, prodejní sklad
Keramického centra a Vaši zámečníci, spolu s vánočními a lednovými uzavírkami, které weby uvádějí. Dny, které web
nejmenuje (víkend u „Po–Pá“), v rozvrhu nejsou. Nezapsáno a proč: účetnictví Piknerovi (web uvádí adresu
v Dobřichově, katalog Tř. 5. května 186), MANVER (web mluví o osobním odběru v Kolíně), Restaurace U Stříkačky
(stránka na eatbu.com bez data, nejde poznat, jestli je aktuální), Western Saloon (viz výš), Co2shop (doba
„nepravidelná“), Euro Autoškola (doba kanceláře v Kolíně), Penny (obecná doba sítě, ne prodejny), školy a školka
(provozní doba není otevírací doba pro veřejnost). Zbylých 73 webů dobu neuvádí.
**Druhé kolo téhož dne:** u těchto webů jsem prošel až šest dalších vnitřních stránek (provoz, ordinace, o nás,
ceník) a strukturovaná data. Doba se našla u čtyř. Zapsáno: instalatér Petr Klokočník (Po–Pá 7:00–18:00, adresa
podle jeho webu Dobřichov 177, čp. ověřeno v RÚIAN), Vše pro školy a kanceláře (8:00–16:00 podle stránky e-shopu;
hlavní web téže firmy uvádí 7:30, ten platí pro záznam Kenast) a Masáže Pohodička (Po–Pá 19:00–21:00, živnost
podle ARES trvá). Nezapsáno: Vzdělávací centrum Pečecka a ZUŠ (úřední hodiny kanceláře a podatelny; karta by
ukazovala „zavřeno“ v době, kdy běží kroužky a výuka). Účetnictví Piknerovi zůstává beze změny, dokud adresu
v Dobřichově nepotvrdí ARES, který 31. 12. neodpovídal. MANVER má podle vlastního webu i ARES sídlo a provozovnu v Kolíně (Klejnarská 92), záznam je proto se souhlasem
Tomáše skrytý (`skryt` v `data/upravy.json`, zdrojová data zůstávají).
**Ověření:** rozdíl `data/podniky.json` před a po: 10 záznamů, žádný nepřibyl ani neubyl; náhled karet lékaře a pošty.

## D-027 · 2026-12-30 · Ruční akce a úpravy ve vlastním souboru; tipy přes stávající formulář
**Rozhodnutí:** Ručně ověřené akce a úpravy stažených akcí (zrušení, oprava, skrytí) jsou v
`data/akce-rucni.json`. Crawler ten soubor nečte ani nepřepisuje; s ostatními akcemi ho skládá až build
(`scripts/akce.js`). Ruční akce musí mít `zdroj` a `overeno`, jinak build skončí chybou. Když má ruční akce
stejný den a název jako stažená, zůstane jen ruční. Akce může odkazovat na místo z katalogu (`podnik`), pak je
vidět i na kartě toho místa.
**Důvod:** Dosud se ruční akce vpisovala do `data/akce.json`, který přepisuje crawler, takže oprava nebo zrušení
stažené akce by další import smazal.
**Příjem tipů:** tlačítko „Poslat akci nebo změnu“ na úvodní stránce a v Akcích posílá zprávu stejnou cestou jako
hlášení změn (D-007). Nic se nezveřejňuje samo: tip se ověří u pořadatele a zapíše ručně. Odkaz vložený do
formuláře se nikam nestahuje.
**Soukromí:** Repozitář je veřejný. Kontakt odesílatele a původní zpráva zůstávají v e-mailu, do repa jde jen to,
co má být na webu. Klíče začínající `_` se na web nedostanou, ale v repu vidět jsou, takže ani tam soukromé
údaje nepatří.
**Kontrola při buildu:** build vypíše „Ke kontrole“ (stará data, žádná akce v Pečkách na 14 dní, oznámení
s uplynulým termínem, dlouho neověřená ruční akce, prošlé výjimky), v GitHub Actions i do souhrnu běhu.
**Ověření:** test (ruční akce, zrušení, duplicita, chybějící zdroj); náhled se zkušební akcí, která se necommitovala.

## D-026 · 2026-12-30 · Výjimky otevírací doby mají přednost před týdenním rozvrhem
**Zjištění:** Knihovna se 30. 12. 2026 ve 13:00 ukazovala jako otevřená (středa 12–16), ačkoli má od 23. 12. do
3. 1. zavřeno. Stav „otevřeno teď“ vycházel jen z týdenního rozvrhu a z hodin prohlížeče.
**Rozhodnutí:** Podnik může mít pole `vyjimky`: seznam `{od, do, otevreno, text, zdroj, zdrojUrl, zkontrolovano}`,
kde `otevreno` je `[]` (zavřeno) nebo časy pro dané období. Zapisuje se ručně do `data/upravy.json`, vždy se
zdrojem a datem ověření. Platná výjimka přebije rozvrh v kartě, ve filtru „Otevřeno teď“, v bublině mapy, na
úvodní stránce (blok nad akcemi) i na statické stránce podniku. Karta ji ukáže už dva týdny předem. Den a čas se
počítají v pásmu Europe/Prague.
**Důvod:** O svátcích a dovolených je rozvrh nejčastěji špatně a čtenář kvůli tomu jde zbytečně.
**Co to neřeší:** Výjimky se nestahují, někdo je musí zadat. Oznámení bývají jen obrázek (knihovna). Stavy
„po domluvě“ a „neověřeno“ v datech zatím nejsou. Strukturovaná data stránky (JSON-LD) výjimku neobsahují.
**První záznam:** knihovna 23. 12. 2026 až 3. 1. 2027 podle pececko.cz, ověřeno 30. 12. 2026.
**Doplnění 31. 12. 2026:** výjimka může mít `otevreno: null`. Znamená to, že provozovatel změnu ohlásil, ale časy
neuvedl (řeznictví Rabbit na 2. 1. a 4. 1. 2027 píše „podle prodejny“). Karta ukáže „otevírací doba se liší“ s textem
výjimky, štítek „otevřeno“ ani „zavřeno“ se neukáže a filtr „Otevřeno teď“ místo nevybere. Test v `scripts/test.js`.
**Vedlejší oprava:** Apartmán města Pečky a Ubytování Chvalovická 471 přesunuty z Restaurací do Služeb.
**Ověření:** test s pevným časem (30. 12. 13:00 zavřeno, 4. 1. 13:00 otevřeno); náhled karty, mapy a úvodní stránky.

## D-025 · 2026-12-30 · Oznámení bez konce se drží týden, pak jsou „starší“
**Zjištění:** Odstávka vody ze 17. 12. 2026 byla 30. 12. pořád mezi aktuálními. Město u ní nevyplnilo začátek
ani konec (termín je jen ve větě) a stránka stáří oznámení netestovala.
**Rozhodnutí:** Uchování a zobrazení jsou oddělené. Crawler drží oznámení 45 dní jako dosud. O zobrazení rozhoduje
`stavOznameni` v `docs/logika.js`: s vyplněným koncem platí oznámení do něj; bez konce se bere začátek, jinak
poslední datum zmíněné v textu, jinak den zveřejnění, a oznámení zůstává mezi aktuálními ještě sedm dní. Když termín
uplynul a konec vyplněný není, karta to řekne a pošle čtenáře ověřit stav u provozovatele. Starší oznámení jsou
na úvodní stránce sbalená, statická stránka a hledání je neukazují.
**Důvod:** Uplynulý plánovaný termín nedokazuje, že je opraveno, takže oznámení nemizí hned. Měsíc stará odstávka
mezi aktuálními ale čtenáře mate víc, než mu pomáhá.
**Ruční oprava:** `data/prakticke.json`, klíč `oznameniUpravy` podle id (`od`, `do`, `text`, `skryt`; klíče
s `_` jsou poznámky a nezveřejňují se). Měkké spojovníky ze zdroje se odstraňují při stažení i při buildu.
**Ověření:** test s odstávkou 510647 (17. 12. aktuální, 20. 12. aktuální s upozorněním, 30. 12. starší) a s uzavírkou
ohlášenou předem; náhled na mobilu i desktopu.

## D-024 · 2026-12-30 · Hledání: synonyma, řazení podle shody, místní před okolím
**Zjištění:** „oběd“ vracel výrobce forem (kvůli telefonům se slepoval celý text a „ztraceného bednění“ dalo
„obed“), „zubar“ a „nejde voda“ nevracely nic, u „knihovna“ byla první jiná instituce podle abecedy.
**Rozhodnutí:** Hledání je v `docs/logika.js` a má testy. Telefon bez mezer se hledá jen v telefonech. Slova bez
významu („nejde“, „kde“) se vynechávají, delší slovo se hledá bez koncové samohlásky. Malý slovník převádí běžné
dotazy na to, co je v datech (oběd → restaurace, bistra a hospody; zubař → zubní lékař; voda → vodovod). Podniky se
řadí podle shody: účel dotazu, název, podkategorie, kategorie, kontakty, popis. Na úvodní stránce jdou akce z okolí
až za podniky z Peček; v přehledu týdne a v záložce Akce jsou Pečky a Velké Chvalovice před okolím.
**Co to neřeší:** „oběd“ nabídne restaurace, denní menu v datech není. „děti“ najde podniky a akce pro děti,
rozvrh kroužků v datech není.
**Ověření:** devět dotazů z kontroly 30. 12. 2026 jako test, v náhledu stejný výsledek.

## D-023 · 2026-12-27 · Kalendář událostí pecky.cz jako další zdroj akcí; Facebook dál nečteme
**Rozhodnutí:** `crawl-akce.js` čte i kalendář města (`pecky.cz/default/events`, stejné rozhraní, které volá
stránka kalendáře: `?do=eventCalendar-getEvents&start=…&end=…` v unixových sekundách, jeden požadavek na běh).
Bere z něj jen odkazy na aktuality s akcí, která ještě neskončila; podrobnosti čte ze stránky aktuality jako dosud.
Když rozhraní nevrátí seznam, crawler skončí chybou (stejně jako u D-016).
**Co to přináší:** kalendář obsahuje tytéž aktuality s blokem „Událost“, jaké čteme z úvodní stránky, navíc i ty,
které z ní už zmizely. Nové pořadatele nepřidává: 27. 12. 2026 v něm byly dvě budoucí akce a obě jsme už měli.
Koncert Telegraf + Roxor v něm nebyl.
**Podmínky zdroje:** `pecky.cz/robots.txt` nemá pravidlo pro `User-agent: *`; zakazuje jen jmenované roboty
(ClaudeBot, Amazonbot, SemrushBot, AhrefsBot a další). Náš skript mezi ně nepatří a posílá jeden požadavek navíc.
Doplněno 30. 12. 2026: `robots.txt` říká jen, co se smí procházet, licenci k dalšímu užití obsahu nedokládá.
Zdroj je proto ve stavu „ověřit“, dokud nemáme vyjádření města nebo jeho podmínky užití.
**Facebook – tohle neděláme:** Facebook ani Instagram strojově nečteme: žádný přihlášený prohlížeč, agent,
automatické snímky obrazovky ani zachytávání interních odpovědí stránky. Vylučuje to `CLAUDE.md`. Akce, které
jsou jen na Facebooku, doplňujeme ručně (viz README) nebo domluvou s pořadatelem.
**Ověření:** lokální běh: 11 aktualit z úvodní stránky, 2 akce v kalendáři, 0 navíc, 20 akcí celkem, ruční
koncert zůstal; testy 4/4.

## D-022 · 2026-12-27 · Akce bez názvu se nepublikují; koncert Telegraf + Roxor doplněn ručně
**Zjištění:** pececkyregion.cz změnil mezi 10. a 11. 12. 2026 nadpis akce z `<h3>` na `<h2>`. Crawler názvy
nenašel a web 16 dní ukazoval akce z regionu bez názvu (17 až 29 karet). Pojistka z D-016 hlídala jen počet akcí.
**Rozhodnutí:** Název se čte z nadpisu libovolné úrovně. Když je víc než polovina akcí z regionu bez názvu,
crawler skončí chybou a nic nezapíše. Jednotlivá akce bez názvu se nepublikuje.
**Koncert 27. 12. 2026:** V kalendáři regionu, v aktualitách ani v kalendáři města nebyl; Kulturní středisko ho
zveřejnilo jen na Facebooku, který strojově nečteme. Doplněn ručně do `data/akce.json` (id `rucni-…`): datum a
kapely podle roxor-heavy.cz, místo podle Tomáše, čas 20:00 podle plakátu Kulturního střediska, převzatý
z druhé ruky. Ruční akce v souboru zůstává, crawler ji nepřepíše a po dvou dnech od konání ji sám vyřadí.
**Ověření:** Po opravě má všech 17 akcí z regionu název; testy 4/4.
**Zbývá rozhodnout:** akce Kulturního střediska na webu chybí pokaždé, když je město nedá do svého kalendáře.

## D-021 · 2026-12-17 · Hlášení čtenáře: ověřit, pak skrýt přes `upravy.json`
**Rozhodnutí:** Hlášení z formuláře se před úpravou ověří v nezávislém zdroji (ARES, web podniku, web řetězce).
Záznam se nemaže, jen skrývá (`skryt` a `_duvod` v `data/upravy.json`). Osm hlášení ze 17. 12. 2026:
- skryto jako duplicita: Ostrovherahlavolamu.cz, Kkshop.cz (e-shop KKcomp, stejné IČO), druhý záznam logopedie
  PaedDr. Pácalové (pevná linka přenesena do záznamu z webu města);
- skryto jako chybné: Knihkupectví LUXOR (pobočka je ve Vsetíně, Firmy.cz má profil špatně umístěný);
- skryto bez druhého potvrzení: Cukrárna Klára (neověřený záznam ze starého katalogu města, na adrese je Pizza Maximo);
- přejmenováno: „ZŠ Pečky“ na čp. 540 je detašované pracoviště téže školy, ne duplicita;
- ponecháno: Bydli Pecky s.r.o. (ARES potvrzuje sídlo, doplněno IČO);
- „Zářijové AKCE Zvěrokruh“ vyřešila oprava importu (D-020).
**Důvod:** Hlásí to místní, ale jedno hlášení bez ověření nestačí; skrytí jde vrátit smazáním řádku.
**Ověření:** `node scripts/import.js` dává 275 záznamů, skryté záznamy nejsou v `docs/data.js` ani na živém webu.

## D-020 · 2026-12-17 · Import z Firmy.cz: adresa a název z výpisu, když je detail nemá
**Rozhodnutí:** `scripts/import.js` bere strukturovaná data z detailu jen tehdy, když mají ulici. Jinak platí
údaje z výpisu. Samotné „Pečky“ se nebere jako ulice a „Pečky, Velké Chvalovice 122“ se čte jako
„Velké Chvalovice 122“.
**Důvod:** U 13 záznamů nesl detail prázdný objekt nebo nabídku akce (`@type: Offer`). Import pak zahodil ulici,
telefon i polohu a Zvěrokruh pojmenoval „Zářijové AKCE Zvěrokruh“, takže se nesloučil se záznamem z OC Pečky.
**Ověření:** 12 záznamům se vrátila ulice s číslem (např. Pema Cyklo, EMERS, čerpací stanice ETO), Zvěrokruh je
jeden záznam; dva asserty v `scripts/test.js`. Žádné nové stahování, pracuje se s daty staženými dřív (D-019).
**Datum „ověřeno“:** Import dával záznamům z Firmy.cz dnešní datum, takže web tvrdil „ověřeno 2026-12-05“
u údajů stažených 13. 9. 2026. Nově se bere datum stažení ze surového souboru (`fetched`).
**Vedlejší nález:** Mobilní pedikúra Katy má na Firmy.cz dva profily se stejným telefonem a různou adresou.
Ponechán novější, starší je skrytý; která adresa platí, není ověřeno.

## D-019 · 2026-12-05 · Firmy.cz: OTEVŘENÉ, čeká na rozhodnutí
**Zjištění (audit A-06):**
- `https://www.firmy.cz/robots.txt` povoluje jmenované vyhledávače a končí pravidlem `User-agent: *` /
  `Disallow: /`. Náš `scripts/crawl-firmy.js` mezi povolenými není a hlásil se jako prohlížeč Chrome.
- Smluvní podmínky Firmy.cz, bod 7.3: užití obsahu serveru jinak než k účelu, k němuž je určen, zejména
  neoprávněné šíření obsahu, je zakázáno (https://napoveda.firmy.cz/obecna-pravidla-pro-profily/smluvni-podminky/).
  Podmínky jsou psané pro firmy s profilem, záměr provozovatele je z nich ale zřejmý.
- Rozsah: 209 z 281 záznamů katalogu je jen z Firmy.cz, všech 209 má převzatý popis, 43 otevírací dobu.
  Dalších 32 záznamů z jiných zdrojů si z Firmy.cz doplnilo telefon, hodiny nebo souřadnice.
  Surový výpis `data/zdroj-firmy-cz.json` (780 kB) leží ve veřejném repozitáři.
**Do rozhodnutí platí:** `crawl-firmy.js` se nespouští. Nic se nemaže.
**Možnosti:** viz zpráva Tomášovi z 2026-12-05; výsledek zapsat sem.

## D-018 · 2026-12-05 · Denní běh dvakrát denně, statické stránky bez „dnes“
**Rozhodnutí:** Workflow běží v 03:17 a 10:17 UTC a před pushem dělá `git pull --rebase`. Statické karty
podniků už neobsahují „dnes 9:00–18:00“; stav „teď otevřeno“ zůstává jen v aplikaci, kde se počítá v prohlížeči.
**Důvod:** Plánované běhy GitHubu startovaly většinou o 8 až 11 hodin později, jednou o 18, a 2. 12. 2026 běh vypadl, takže stránky
pro vyhledávače ukazovaly včerejší den (audit A-05). Zapečené „dnes“ navíc měnilo denně desítky souborů (A-10).
**Ověření:** V `docs/` není mimo aplikaci žádné „dnes“ s časem; ruční běh workflow po úpravě proběhl.

## D-017 · 2026-12-05 · Konec harmonogramu svozu: věta místo prázdné tabulky
**Rozhodnutí:** Jakmile některý druh odpadu nemá v aktuálním harmonogramu další termín, úvodní stránka
i `/prakticke/` ukážou větu „Harmonogram svozu na rok N+1 město zatím nezveřejnilo“ s odkazem na stránku města.
Termíny na další rok se neodhadují.
**Důvod:** Město k 2026-12-05 harmonogram 2027 nevydalo (na pecky.cz je jen PDF 2026, úvodní stránka pececkesluzby.cz ho nezmiňuje).
Pravidla se mezi roky mění (bioodpad, sudé a liché týdny), odhad by byl vymyšlený údaj (audit A-04).
**Ověření:** V náhledu s datem 10. 12. 2026 a 3. 1. 2027 se věta zobrazuje, tabulka ukazuje pomlčky.
**Zbývá:** po zveřejnění PDF 2027 přepsat pravidla a `rok` v `data/prakticke.json` a test v `scripts/test.js`. Hotovo 2026-12-31, viz D-035.

Pozn. k ohleduplnosti: pececkyregion.cz má v robots.txt `Crawl-Delay: 3`, crawler akcí ho od 2026-12-05 dodržuje.
pecky.cz a pecky.as4u.cz obecné stahování nezakazují.

## D-016 · 2026-12-05 · Crawler akcí při prázdném zdroji končí chybou
**Rozhodnutí:** Když pececkyregion.cz nevrátí žádnou akci nebo pecky.cz žádnou aktualitu, `crawl-akce.js` skončí
s chybou a nic nezapíše. Workflow zčervená a GitHub pošle e-mail.
**Důvod:** Dřív výpadek nebo změna HTML proběhly potichu a úvodní stránka by se během týdne vyprázdnila (audit A-07).
**Ověření:** Běh s podvrženým výpadkem (všechny požadavky 503) vrátil kód 1 a `data/akce.json` zůstal beze změny;
běžný běh stáhl 46 akcí.
**Doplněk 2026-12-10:** Pojistka poprvé zasáhla 9. 12. 2026 v 16:43 UTC (běh č. 88): kalendář regionu nevrátil
nic, data zůstala z 8. 12. Druhý den ráno zdroj vracel 30 akcí ve stejném HTML, šlo tedy o výpadek. Proč
požadavek selhal, z logu nešlo zjistit. Crawler proto nově vypíše důvod (stav HTTP nebo síťovou chybu) a třetí
pokus zkusí až po 15 s místo po 2 s.

## D-015 · 2026-12-05 · Slučování duplicit podle ulice s číslem popisným
**Rozhodnutí:** Pravidla v `scripts/import.js`:
1. Shodná dvě významná slova názvu a shodná ulice včetně čísla popisného: tentýž podnik.
2. Dva záznamy z Firmy.cz na různých adresách se neslučují nikdy, ani při stejném telefonu. Jsou to pobočky
   nebo výdejní místa.
3. Záznamy z různých zdrojů na stejné adrese s číslem se slučují při podobném názvu nebo zkratce
   („ZŠ Pečky“ a „Základní škola“). Společný telefon bez podobného názvu nestačí.
4. Adresa bez čísla („Tř. Jana Švermy“) se bere jako ulice, ne jako chybějící adresa.
**Důvod:** Klíč tvořilo jedno slovo názvu a první dvě slova adresy. „Tř. Jana Švermy“ dávala vždy „tr jana“,
takže Euro Autoškola splynula s Autoškolou Noháček a DPD Box se Z-BOXem (audit A-03).
**Ověření:** Katalog má 281 záznamů místo 269. Třináct záznamů je nově samostatných (Euro Autoškola, DPD Box,
ENERKOM Podlipansko, TETA drogerie, druhá dobíjecí stanice ČEZ a osm výdejních boxů), jeden nově sloučený
(ZUŠ Pečky do Základní umělecké školy). Hlídá to čtvrtý test v `scripts/test.js`.
**Potvrzeno 2026-12-05 (Tomáš):** Drogerie Milan Pečenka (Masarykovo nám. 42) a TETA drogerie (čp. 34) jsou
dva různé obchody, oddělené záznamy jsou správně.

## D-014 · 2026-12-05 · Skilly: čtyři převzaté, ne celá sada
**Rozhodnutí:** Do `.claude/skills/` jdou `ponytail`, `ponytail-review`, `ponytail-audit` beze změny
a `humanizer-cs` s výjimkami přepsanými pro tento web. Šablony jsou adaptované jako `CLAUDE.md`, `DECISIONS.md`
a `audity/SABLONA.md`. SEO/GEO checklist ze sady se neimplementoval naslepo, chybějící body jsou v auditu.
**Důvod:** Sada vznikla pro jiný projekt (Astro, články o trzích). Pravidla o `SPEC.md`, Playwrightu, axe
a investičním disclaimeru tady nemají oporu. Šablony počítají s poznámkami v `docs/`, které je tady veřejný web.
**Ověření:** `humanizer-cs` neobsahuje zmínky o investičním doporučení ani Yahoo Finance; vlastní texty webu
prošly kontrolou vzorců bez nálezu.

## D-013 · 2026-10-25 · Úvodní stránka je Praktické, bez lišty s filtry
**Rozhodnutí:** `/` otevírá Praktické: akce na 7 dní po dnech, tabulka svozu pro všechny části města, uzavírky
a odstávky, telefony na poruchy. Blok „Zdraví dnes“ a sběrný dvůr odtud zmizely, jsou v Podnicích.
**Důvod:** Lidé se vracejí kvůli tomu, co se mění (akce, svoz, omezení), ne kvůli katalogu.
**Ověření:** Živý web, staré odkazy `?kat=`, `?q=`, `#p…` otevírají Podniky.

## D-012 · 2026-10-24 · Svoz odpadu jako pravidla, ne seznam dat
**Rozhodnutí:** `data/prakticke.json` drží pravidla (den, interval, období, výjimky), build z nich počítá termíny
a kalendáře `.ics` pro každou zónu. Hranice zón sever/jih neznáme přesně, popis je orientační.
**Důvod:** Harmonogram města je PDF s pravidelným vzorem; pravidla se dají zkontrolovat proti PDF a jednou ročně
přepsat. **Ověření:** `scripts/test.js` porovnává vybrané termíny s PDF 2026.
**Otevřené:** harmonogram 2027 město k 2026-12-05 nezveřejnilo; od 1. 1. 2027 tabulka neukáže nic. Vyřešeno 2026-12-31, viz D-035.

## D-011 · 2026-10-24 · Odstávky a uzavírky jen z aktualit města
**Rozhodnutí:** Oznámení se berou z aktualit pecky.cz podle klíčových slov. ČEZ Distribuce a NDIC se nenapojují.
**Důvod:** ČEZ má API jen pro registrované subjekty, NDIC vyžaduje podepsanou žádost a parser DATEX II.
**Ověření:** Odkaz na vyhledávání ČEZ a poruchové linky jsou v bloku Poruchy.

## D-010 · 2026-09-25 · Statické podstránky pro vyhledávače
**Rozhodnutí:** Build generuje stránky kategorií, podkategorií, podniků, akcí, výletů a praktických informací
plus `sitemap.xml` a `robots.txt`. SearchAction ze strukturovaných dat byla 2026-10-07 odstraněna.
**Důvod:** Jednostránková aplikace neodpovídá na dotazy typu „zubař Pečky“. Google indexoval `?q={q}` jako stránku.
**Ověření:** Google Search Console a Seznam Webmaster mají sitemapu.

## D-009 · 2026-09-16 · Doména kamvpeckach.cz, DNS na Cloudflare
**Rozhodnutí:** Registrátor WEDOS, jmenné servery Cloudflare, DNSSEC u WEDOSu vypnuté. `www` přesměrovává
pravidlem v Cloudflare, `http` přes Always Use HTTPS.
**Důvod:** Cloudflare Workers nepřijímají v `_redirects` absolutní adresy (build na tom spadl).
**Ověření:** `curl` na všechny čtyři tvary adresy končí na `https://kamvpeckach.cz`.

## D-008 · 2026-09-15 · Veřejný web je složka `docs/`
**Rozhodnutí:** Cloudflare (Workers se statickými soubory) i GitHub Pages servírují jen `docs/`.
**Důvod:** První nasazení nahrálo celý repozitář včetně `.git`; `.assetsignore` v kořeni Wrangler nerespektoval.
**Ověření:** `/.git/config`, `/scripts/import.js`, `/data/podniky.json` vrací 404.

## D-007 · 2026-09-14 · Hlášení změn přes Formspree
**Rozhodnutí:** Formulář posílá klasický formulářový POST na Formspree, záloha je `mailto`.
**Důvod:** Web nemá server, klíč k Resendu by byl ve stránce veřejný. Formspree na bezplatném tarifu odmítá JSON.
**Odloženo:** Cloudflare Worker + Resend pro newsletter (double opt-in, neděle 18:00) a pro hlášení.

## D-006 · 2026-09-13 · Výlety ručně z OpenStreetMap a Wikipedie
**Rozhodnutí:** `data/vylety.json` je ručně vybraný seznam. Souřadnice z OSM, fakta z Wikipedie, texty vlastní.
**Důvod:** Výletní agregátory (NaVylet, Vyletnik, e-chalupy, Slevomat) přebalují stejná data a jejich texty jsou
autorské. **Ověření:** U každého místa je odkaz na zdroj.

## D-005 · 2026-09-13 · Akce z Pečeckého regionu a aktualit města
**Rozhodnutí:** `crawl-akce.js` stahuje kalendář pececkyregion.cz a aktuality pecky.cz s blokem „Událost“,
denně přes GitHub Actions. Vikendo, GoOut a Kudy z nudy se nepoužívají.
**Důvod:** Ostatní zdroje pro Pečky nic nemají nebo nejdou číst bez přihlášení.

## D-004 · 2026-09-13 · Facebook jen ručně
**Rozhodnutí:** Facebook slouží jako zdroj tipů a odkazů, nic se z něj nestahuje strojově.
**Důvod:** Groups API Meta zrušila v dubnu 2024, cizí stránky vyžadují schválený Page Public Content Access,
scraping porušuje podmínky. **Možnost:** role analytika na stránkách místních institucí.

## D-003 · 2026-09-13 · Podniky: web města, Firmy.cz, OC Pečky, ARES
**Rozhodnutí:** `import.js` spojuje katalog města (starý web na pecky.as4u.cz), Firmy.cz a ruční záznamy,
slučuje duplicity podle telefonu, webu nebo názvu a adresy. ARES je jen kontrolní seznam bez kontaktů.
**Důvod:** Katalog města má 45 starých záznamů bez otevíracích dob; Firmy.cz mají hodiny a souřadnice.
**Otevřené:** podmínky Firmy.cz k automatickému stahování a převzatým popisům nebyly prověřeny (viz audit
2026-12-05, A-06). Slučování viz D-015.

## D-002 · 2026-09-13 · Podkategorie katalogu města ručně
**Rozhodnutí:** Podkategorie záznamů z webu města jsou přiřazené ručně v `data/upravy.json`.
**Důvod:** Filtr podkategorií na starém webu města vrací vždy celou databázi.

## D-001 · 2026-09-13 · Statický web bez serveru
**Rozhodnutí:** Čistý HTML/CSS/JS, data jako JSON v repu, build Node skriptem, hosting zdarma.
**Důvod:** Žádné náklady a žádná údržba serveru; data může opravit kdokoli úpravou jednoho souboru.
