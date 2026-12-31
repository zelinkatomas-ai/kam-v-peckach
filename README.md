# Kam v Pečkách

Jedna stránka se všemi obchody, službami, řemeslníky, restauracemi, lékaři a akcemi v Pečkách.
Statický web bez serveru. Celý veřejný web je složka `docs/` (`index.html`, `data.js`, `akce.js`, `vylety.js`, `leaflet.css`, `_headers`), zbytek repozitáře jsou zdrojová data a skripty. Funguje otevřený přímo z disku, na GitHub Pages i na Cloudflare.

**Živá stránka:** https://kamvpeckach.cz (Cloudflare, doména u WEDOSu, DNS na Cloudflare). Záložní adresy https://kam-v-peckach.zelinka-tomas.workers.dev a https://zelinkatomas-ai.github.io/kam-v-peckach/ přesměrovávají na hlavní doménu. Vše se nasazuje automaticky z větve `main`: Cloudflare přes `wrangler.jsonc`, GitHub Pages ze složky `docs/`.

## Struktura

| Soubor | K čemu je |
|---|---|
| `docs/index.html` | stránka s filtrováním, vyhledáváním a kartami podniků |
| `docs/data.js`, `docs/akce.js`, `docs/vylety.js` | data pro stránku, **generují se** z JSON ve složce `data/` |
| `wrangler.jsonc` | konfigurace nasazení na Cloudflare (statické soubory z `docs/`) |
| `data/podniky.json` | **hlavní zdroj pravdy**, tady se data ručně upravují |
| `data/zdroj-pecky-cz.json` | surový výstup crawleru z katalogu firem města (pro dohledání původu) |
| `data/zdroj-firmy-cz.json` | surový výstup crawleru z Firmy.cz (výpis pro Pečky) |
| `data/zdroj-ares.json` | všechny subjekty se sídlem v Pečkách z registru ARES (kontrolní seznam, bez kontaktů) |
| `data/upravy.json` | ruční opravy importovaných záznamů (kategorie, podkategorie, skrytí zaniklých) |
| `data/rucni.json` | ručně přidané záznamy (OC Pečky, lékaři z nového webu města) |
| `scripts/crawl-pecky.js` | stáhne katalog firem z webu města (běží na `pecky.as4u.cz`) |
| `scripts/crawl-firmy.js` | stáhne výpis a detaily z Firmy.cz |
| `scripts/crawl-ares.js` | stáhne registr ARES pro Pečky |
| `scripts/import.js` | spojí všechny zdroje do `podniky.json`, sloučí duplicity, aplikuje ruční úpravy |
| `scripts/build.js` | vygeneruje `docs/data.js`, `docs/akce.js`, `docs/vylety.js` |
| `scripts/serve.js` | lokální náhled na http://localhost:5173 |

## Běžná údržba

1. Upravte záznam v `data/podniky.json` (telefon, otevírací doba, poznámka).
2. Spusťte `node scripts/build.js`.
3. Commit a push, oba hostingy se nasadí samy.

## Formát záznamu

```json
{
 "id": "pecky-6502",
 "nazev": "Autoservis AMK Pečky",
 "kategorie": "Auto-moto",
 "podkategorie": ["Autoservisy"],
 "adresa": "Sladkovského 266, Pečky",
 "psc": "289 11",
 "telefony": ["723 385 957"],
 "email": "",
 "web": "",
 "kontakt": "Lukáš Najbrt",
 "ico": "",
 "popis": "Opravy motorových vozidel, pneuservis.",
 "otevreno": { "po": [["8:00","12:00"],["13:00","17:00"]], "so": [], "pozn": "v létě do 18:00" },
 "zdroj": "katalog firem pecky.cz",
 "zkontrolovano": "2026-09-13",
 "rucne": true
}
```

- `otevreno`: `null` = neznámá. Klíče dní `po út st čt pá so ne`, prázdné pole = zavřeno. Jakmile má aspoň jeden záznam otevírací dobu, na stránce se zapne filtr „Otevřeno teď“.
- `zkontrolovano`: datum, kdy někdo údaje ověřil. Zobrazuje se na kartě.
- `vyjimky`: dočasná změna otevírací doby (svátky, dovolená), zapisuje se do `data/upravy.json` a má přednost
  před rozvrhem (D-026). Příklad:
  `"vyjimky": [{"od": "2026-12-23", "do": "2027-01-03", "otevreno": [], "text": "…", "zdroj": "pececko.cz", "zdrojUrl": "https://…", "zkontrolovano": "2026-12-30"}]`.
  `otevreno: []` znamená zavřeno, jinak časy jako v rozvrhu (`[["8:00","11:00"]]`). `otevreno: null` znamená, že provozovatel změnu ohlásil, ale časy neuvedl: karta napíše „otevírací doba se liší“ a stav se neukáže. Prošlé výjimky se nezobrazují.
  O svátku se rozvrh nepoužije: kdo nemá na ten den výjimku, nemá stav „otevřeno“ ani „zavřeno“ (D-037).
- `rucne: true`: záznam se při novém importu z pecky.cz nepřepíše. Pole `otevreno`, `poznamka`, `zkontrolovano` a `aktualne` se zachovají vždy.
- Nové záznamy z jiných zdrojů dávejte `id` s jiným prefixem než `pecky-` (třeba `fb-kadernictvi-tesoro`).
- `kontaktEmail` v hlavičce souboru: adresa, kam chodí „Nahlásit změnu“ a „Přidat podnik“. Prázdná = odkazy se nezobrazí.

## Nové stažení zdrojů a import

```
node scripts/crawl-pecky.js data/zdroj-pecky-cz.json     # katalog města, cca 2 min
node scripts/crawl-firmy.js data/zdroj-firmy-cz.json     # Firmy.cz, cca 5 min (jen nové detaily se stahují znovu)
node scripts/crawl-ares.js data/zdroj-ares.json          # registr ARES, cca 1 min
node scripts/import.js                                   # spojí zdroje -> data/podniky.json
node scripts/build.js                                    # -> data.js
```

Crawlery jsou schválně pomalé (pauza mezi požadavky). Import je deterministický: záznamy z různých zdrojů
se slučují podle telefonu, webu nebo názvu a adresy (přednost mají ručně tříděné záznamy z webu města),
potom se aplikují `data/upravy.json`. Sloučené záznamy mají pole `slouceno` s id původních záznamů.

Kategorie Firmy.cz se převádějí tabulkou `MAP` ve `scripts/import.js`. Štítek, který tabulka nezná,
import vypíše; stačí přidat řádek.

### ARES jako kontrolní seznam

`data/zdroj-ares.json` obsahuje všech ~1000 subjektů se sídlem v Pečkách (z toho ~730 živnostníků) včetně
oborů NACE. Nejsou v něm kontakty, hodí se ale k dohledání, kdo tu ještě podniká a v katalogu chybí
(např. NACE 96 = kadeřnictví, kosmetika a podobné osobní služby).

## Akce

Záložka Akce zobrazuje nadcházející události. Data jsou v `data/akce.json` a do stránky se dostávají přes
`akce.js` (generuje `scripts/build.js`). Plní je `scripts/crawl-akce.js` ze dvou zdrojů:

- kalendář akcí Pečeckého regionu (pececkyregion.cz), který sdružuje obce okolo Peček,
- aktuality města Pečky (pecky.cz), u kterých je vyplněný blok „Událost“ se začátkem a koncem. Seznam aktualit
  se bere z úvodní stránky města a z jeho kalendáře událostí (pecky.cz/default/events), podrobnosti vždy ze
  stránky aktuality.

Akci, kterou žádný zdroj nemá (typicky jen na Facebooku pořadatele), a zrušení nebo opravu stažené akce zapište
do `data/akce-rucni.json`. Crawler ten soubor nepřepisuje, s ostatními akcemi ho skládá až build (D-027):

```json
{
 "akce": [{
  "id": "rucni-2027-02-06-karneval", "nazev": "Dětský karneval", "zacatek": "2027-02-06T15:00", "konec": null,
  "misto": "Kulturní středisko", "obec": "Pečky", "podnik": "id místa z katalogu, nepovinné",
  "kategorie": ["akce pro děti"], "popis": "", "url": "https://…", "zdroj": "pořadatel", "overeno": "2027-01-20"
 }],
 "upravy": { "region-123": { "zruseno": true, "poznamka": "Zrušeno pro nemoc.", "_duvod": "e-mail pořadatele 2. 2." } }
}
```

Povinné jsou `id` (začíná `rucni-`), `nazev`, `zacatek`, `obec`, `zdroj` a `overeno`. V `upravy` lze stažené akci
přepsat libovolné pole, označit ji `zruseno` nebo ji skrýt (`skryt: true`). Soukromé kontakty odesílatelů do
souboru nepatří, repozitář je veřejný. Proběhlé ruční akce je potřeba občas smazat ručně. Facebook se strojově
nečte (D-023).

Tipy od čtenářů a pořadatelů chodí z tlačítka „Poslat akci nebo změnu“ e-mailem jako hlášení změn. Zveřejňují se
až po ověření u pořadatele. Na konci buildu se vypíše seznam „Ke kontrole“.

Crawler si pamatuje dříve stažené akce, dokud neskončí, takže se nic neztratí, když aktualita zmizí z úvodní
strany města. Workflow `.github/workflows/akce.yml` ho spouští každý den ráno a výsledek commitne, takže na
GitHub Pages jsou akce vždy aktuální bez ručního zásahu. Ručně: `node scripts/crawl-akce.js && node scripts/build.js`.

Formát akce: `{ id, nazev, zacatek: "2026-09-13T14:00", konec, misto, obec, kategorie: [], popis, url, zdroj }`.
`zacatek` bez času (`"2026-09-13"`) znamená celodenní akci.

## Hlášení změn a odkazy na karty

Každá karta má tlačítko **Odkaz** (zkopíruje adresu s kotvou, např. `…/#pfirmy-13001673`; stránka kartu při
otevření zvýrazní a posune na ni) a **Nahlásit změnu**, které otevře formulář. Odkaz „Přidat podnik“ v patičce
otevře stejný formulář pro nový záznam.

Kam formulář posílá, řídí dvě pole v hlavičce `data/podniky.json`:

- `formEndpoint`: adresa služby, která přijme formulářový POST (Formspree, Getform, Web3Forms a podobné). Když je
  vyplněná, hlášení odejde na pozadí a odesílatel nemusí mít poštovní klient. Založení na Formspree trvá
  pár minut: nový formulář, zkopírovat adresu ve tvaru `https://formspree.io/f/xxxxxxxx`, vložit sem, spustit
  `node scripts/build.js`.
- `kontaktEmail`: záložní cesta. Když endpoint chybí nebo odeslání selže, formulář složí e-mail a otevře ho
  v poštovním klientu.

Import obě pole zachovává.

## Výlety a mapa

Záložka Výlety je ručně sestavený seznam míst v `data/vylety.json` (do stránky přes `vylety.js`). Každé místo má
kategorii, obec, souřadnice, popis vlastními slovy a odkazy na Mapy.cz, Wikipedii a web. Vzdálenost od nádraží
stránka počítá sama ze souřadnic. Souřadnice pocházejí z OpenStreetMap (licence ODbL), fakta z Wikipedie
a webů obcí. `gpsPribl: true` označuje přibližnou polohu. Nové místo = nový záznam v JSON a `node scripts/build.js`.

Tlačítko Mapa zobrazí právě vyfiltrované podniky nebo výlety na mapě (Leaflet z cdnjs, dlaždice OpenStreetMap,
styl `leaflet.css` v repozitáři). Akce souřadnice nemají, tam je mapa vypnutá.

## Praktické Pečky

Úvodní stránka webu (`/`): čtyři rychlé volby a blok „Dnes v Pečkách“ s nejvýš pěti řádky (uzavírky a odstávky
s jistým termínem, dnešní změny otevírací doby, akce dnes a do týdne, D-029) a odkazy na kroužky podle dne
(vedou na přehled po dnech s filtrem na ten den, `/krouzky/?den=po#po-dnech`, dnešní den je zvýrazněný), tabulka nejbližších svozů pro
všechny části města s odkazy na kalendáře, aktuální uzavírky a odstávky, telefony na poruchy. Podniky se
otevírají přes záložku nebo `/?podniky`.
Z lišty má jen pole hledání, bez filtrů. Hledá v celém webu: poruchy, uzavírky, svoz, akce, podniky i výlety.
Delší seznamy zkrátí (12 podniků, 6 akcí, 6 výletů) a tlačítkem pod nimi otevře stejný dotaz v plné sekci.
Sběrný dvůr je v Podnicích (kategorie Město a instituce) s hodinami ověřenými u Pečeckých služeb.

- `data/prakticke.json`: svoz jako **pravidla** (den v týdnu, interval `tydne` / `sude-tydny` / `liche-tydny` /
  `prvni-v-mesici`, období `od`–`do`, výjimky `navic` a `vynechat`), sběrný dvůr, telefony na poruchy, klíčová slova
  pro oznámení. Každý blok má `zdroj` a `overeno`, které se zobrazují.
- `scripts/build-prakticke.js` (volá `build.js`) z pravidel spočítá konkrétní dny roku, zapíše `docs/prakticke.js`
  a pro každou zónu kalendář `docs/svoz-<zona>.ics` s připomínkou večer před svozem. Kalendář lze stáhnout
  nebo odebírat (`webcal://kamvpeckach.cz/svoz-sever.ics`), při změně harmonogramu se odběratelům sám aktualizuje.
- Nový rok: přepsat `rok`, zkontrolovat pravidla proti novému PDF města (zvlášť bioodpad), aktualizovat `overeno`.
- `docs/logika.js`: hledání, „otevřeno teď“ v čase Europe/Prague a stáří oznámení. Načítá ji aplikace i testy,
  proto v ní není nic, co sahá na stránku. Slovník synonym pro hledání je na jejím začátku.
- Oznámení se zobrazuje jako aktuální do vyplněného konce, jinak týden po termínu (D-025). Ruční oprava jednoho
  oznámení: klíč `oznameniUpravy` v `data/prakticke.json`, například
  `"oznameniUpravy": {"mesto-510647": {"do": "2026-12-17T12:00", "_duvod": "termín z textu"}}`.
- `data/oznameni.json` plní `scripts/crawl-akce.js`: aktuality města obsahující klíčová slova (uzavírka, odstávka,
  porucha, …) se drží 45 dní. Denní workflow je commituje spolu s akcemi.
- Statická stránka `/prakticke/` s nejbližšími termíny všech zón vzniká v `build-pages.js`.

## Kroužky a sport

Stránka `/krouzky/` a řádky v hledání na úvodní stránce vznikají z ručně vedeného `data/krouzky.json` (D-031).
Zapisuje se jen to, co pořadatel sám zveřejnil (Sokol, TJ Spartak, Vzdělávací centrum), časy 1:1 ze zdroje:

```json
{
 "id": "sokol-predskolaci", "nazev": "Předškoláci", "poradatel": "Sokol Pečky", "podnik": "pecky-11407",
 "komu": "deti", "pro": "děti 4–6 let", "misto": "sokolovna",
 "terminy": [{ "dny": ["po"], "od": "17:00", "do": "18:00", "skupina": "nepovinné", "pozn": "nepovinné", "misto": "nepovinné" }],
 "nabor": "", "pozn": "", "url": "stránka oddílu s kontaktem", "zdroj": "sokolpecky.cz", "zkontrolovano": "2026-12-30"
}
```

`komu` je `deti`, `vsichni` nebo `dospeli`. Termín bez známého konce má `"do": ""`. Jména, e-maily a telefony
cvičitelů a lektorů se nepřepisují, karta odkazuje na stránku pořadatele. Ceny a volná místa se taky nepřepisují
(mění se). Více skupin téhož kroužku je jedna karta s více termíny. Co nemá zveřejněný čas, patří do `bezRozvrhu`.
`pozn` u termínu je poznámka k času (není to skupina); v přehledu po dnech se na úzkém displeji neukazuje.
Stránka má nahoře přehled po dnech (termíny podle času, generuje se z týchž dat). Věk v jeho řádcích se bere z `vekOd` a `vekDo`, pokud ho už neříká skupina; s `"vekJenSirsi": true` se na úzkém displeji neukazuje. Filtr podle dne, věku
a pořadatele (výběr se zapisuje do adresy, např.
`/krouzky/?den=po&vek=6&poradatel=sokol-pecky`) čte pro věk nepovinná čísla `vekOd` a `vekDo` u aktivity nebo u termínu (termín má přednost).
Zapisují se jen tam, kde pořadatel věk uvádí; ročníky se přepočítají na věk ve školním roce (D-034). Bez čísla se
kroužek pro děti nabízí všem do 17 let a kroužek pro dospělé všem od 18.
Klíče s podtržítkem (`_duvod`) na web nejdou. `platiDo` říká, do kdy rozvrhy platí; potom je build připomene
v seznamu Ke kontrole. Kontrolu dat dělá `scripts/krouzky.js`.

## Podstránky pro vyhledávače

Hlavní aplikace je jedna stránka, kterou vyhledávače neumí rozložit na dotazy typu „zubař Pečky“. Proto
`scripts/build-pages.js` (volaný z `build.js`) generuje z dat obyčejné HTML stránky:

- `/obchody/`, `/sluzby/`, … pro každou kategorii, `/sluzby/kadernictvi-kosmetika-a-nehty/` pro každou podkategorii,
- `/podnik/<slug>/` pro každý podnik se strukturovanými daty LocalBusiness (adresa, telefon, otevírací doba, GPS),
- `/akce/` (nadcházející akce, přegenerováno denně workflow) a `/vylety/`,
- `/vikend/`: akce na nejbližší víkend, změny otevírací doby a okolí; stránka ke sdílení, obnovuje se denně (D-030),
- `sitemap.xml`, `robots.txt` a `llms.txt` (stručný popis webu pro jazykové modely).

Slug podniku vzniká z názvu a ukládá se i do `data.js`, karta v aplikaci na něj odkazuje tlačítkem „Stránka“.
Titulky kategorií pro vyhledávače jsou v tabulce `SEO_NAMES`. Po změně dat stačí `node scripts/build.js`,
staré podstránky se smažou a vygenerují znovu.

Registrace ve vyhledávačích (jednorázově, ručně): Google Search Console a Seznam Webmaster, ověření domény
přes DNS TXT záznam v Cloudflare, poté odeslat `https://kamvpeckach.cz/sitemap.xml`.

## Odkazy do stránky

`index.html?vylety` otevře záložku Výlety.

`index.html?akce` otevře rovnou záložku Akce.

`index.html?kat=Obchody` otevře rovnou kategorii, `index.html?q=kadeřnictví` předvyplní hledání.

## Pravidla, rozhodnutí, audity a skilly

- `CLAUDE.md`: pravidla práce na projektu pro Claude Code.
- `DECISIONS.md`: rozhodnutí o zdrojích dat a metodice (datum, důvod, ověření). Nové záznamy nahoru.
- `audity/`: auditní zprávy podle `audity/SABLONA.md`. Ne do `docs/`, ta složka je veřejný web.
- `.claude/skills/`: `ponytail` (nejmenší změna), `ponytail-review`, `ponytail-audit`, `humanizer-cs`
  (revize vlastních českých textů). Všechny MIT, licence přiložené.
- Testy: `node --test scripts/test.js`.
