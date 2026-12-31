# Audit – 2026-12-05 / commit 0a1887a

Provedeno podle skillu `ponytail-audit`, zapsáno podle `audity/SABLONA.md`.

## Shrnutí a rozsah

**Co repo dělá:** Statický web kamvpeckach.cz. Node skripty stahují podniky (web města, Firmy.cz), akce
a oznámení města, spojí je s ručními daty a vygenerují složku `docs/`, kterou servíruje Cloudflare. GitHub Actions
spouští stahování akcí jednou denně a výsledek commitne.

**Předpokládaná zátěž:** jeden správce, desítky až stovky návštěvníků denně, žádný server ani databáze.
Souběh a výkon proto nejsou téma; riziko je ve správnosti dat a v tom, že se web sám tiše rozbije.

**Přečteno celé:** `scripts/*.js`, `docs/index.html`, `.github/workflows/akce.yml`, `wrangler.jsonc`,
`docs/_headers`, struktura `data/`. **Stav:** A-01 a A-02 opraveny hned, A-03 a A-07 opraveny týž den na pokyn, ostatní čekají na rozhodnutí.

## Pokrytí a omezení

| Kontrola | Stav | Důkaz |
|---|---|---|
| Build projde, 357 adres v sitemapě | PASS | `node scripts/build.js` |
| Testy | PASS (4, nově přidané) | `node --test scripts/test.js` |
| Živý web vrací 200, interní soubory 404 | PASS | `curl` na `/`, `/sitemap.xml`, `/prakticke/` |
| Slučování duplicit po opravě A-03 | PASS | 281 záznamů, 13 nově samostatných, test v `scripts/test.js` |
| Crawler při výpadku zdroje po opravě A-07 | PASS | podvržený výpadek: kód 1, data beze změny |
| Denní workflow | PASS s výhradou | 80 posledních běhů bez selhání, ale viz A-05 |
| Vlastní texty proti vzorcům `humanizer-cs` | PASS | výlety, praktické, UI, ruční popisy: bez nálezu |
| Manuální a11y průchod (klávesnice, zoom 200 %, kontrast) | NOT RUN | |
| Měření kontrastu v tmavém motivu | NOT RUN | |
| Podmínky Firmy.cz ke strojovému stahování | FAIL | robots.txt `Disallow: /` pro ostatní roboty, podmínky bod 7.3; viz D-019 |
| Zobrazení na reálném telefonu | NOT RUN | |

## Backlog

| ID | Priorita | Nález + důkaz | Dopad | Náprava | Pracnost | Akceptační test |
|---|---|---|---|---|---|---|
| A-01 | P0 **opraveno** | Záznam bez kategorie smazal celý web. `build-pages.js:17`: `clean(slug(k))` s prázdným názvem dá `path.join(DOCS,"")` = `docs/` a smaže ho rekurzivně. `import.js:260` přidá `undefined` do seznamu kategorií, když záznamu v `rucni.json` chybí pole `kategorie`. | Jeden zapomenutý řádek v ručních datech smaže `index.html`, workflow to commitne a web je dole. | `clean()` teď při prázdném názvu shodí build. | S | `scripts/test.js`, třetí test. |
| A-02 | P0 **opraveno** | Text z cizích dat mohl vložit skript do stránky. `build-pages.js:76` vkládal `JSON.stringify(jsonld)` do `<script>`; popis podniku z Firmy.cz obsahující `</script>` by značku ukončil. | Cizí web by mohl na kamvpeckach.cz spustit vlastní kód. Dnes žádný popis znak `<` neobsahuje. | `<` se v JSON-LD zapisuje jako `<`. | S | Popis `x</script><script>alert(1)</script>` dá stránku s jedním `<script>`. |
| A-03 | P1 **opraveno** (D-015) | Slučování duplicit spojuje různé podniky. `import.js` (funkce `keys`): klíč je jedno slovo z názvu + první dvě slova adresy. „Tř. Jana Švermy“ dá vždy `tr jana`, takže Euro Autoškola (čp. 141, jiný telefon) splynula s Autoškolou Noháček (čp. 255). Stejně DPD Box se Z-BOXem a tři PPL Parcelboxy s depem PPL. | V katalogu chybí nejméně Euro Autoškola a DPD Box; tři výdejní místa Z-BOX a tři PPL se ukazují jako jedno. | Do klíče dát číslo popisné; shodu podle telefonu brát jen při stejném čísle popisném. Po úpravě projít seznam sloučených. | M | Test: Euro Autoškola a Autoškola Noháček jsou dva záznamy; Billa z OC a z Firmy.cz jeden. |
| A-04 | P1 **opraveno** 31. 12. (D-035) | Svoz odpadu skončí 31. 12. 2026. `data/prakticke.json`: `"rok": 2026`, `build-prakticke.js` počítá jen tento rok. Po 2026-12-31 je 0 termínů. Město harmonogram 2027 k dnešku nezveřejnilo (na stránce je jen PDF 2026). | Od 1. 1. 2027 ukáže úvodní stránka v tabulce svozu pomlčky a kalendáře v telefonech zůstanou prázdné. | Hlídat stránku města; po zveřejnění přepsat pravidla a `rok`. Do té doby od poloviny prosince zobrazit větu „harmonogram 2027 město zatím nevydalo“. | S | Po 1. 1. tabulka ukazuje termíny 2027 nebo vysvětlující větu. |
| A-05 | P1 **opraveno** (D-018) | Denní běh není ráno a někdy vynechá den. Cron je `15 4 * * *` (UTC), skutečné starty za poslední dva týdny: 12:37 až 15:30 UTC, jednou 22:40, 2. 12. neproběhl vůbec. Statické stránky kategorií mají do HTML zapečené „dnes 9:00–18:00“ (`build-pages.js:88`). | Stránky pro vyhledávače ukazují „dnes“ podle včerejška, dokud build nedoběhne, tedy většinu dne. Akce a uzavírky se obnovují odpoledne, ne ráno. | Ze statických karet „dnes …“ vypustit (zůstane v aplikaci, kde se počítá v prohlížeči). Cron pustit dvakrát denně mimo celou hodinu, např. `17 3,10 * * *`. | S | Statická stránka neobsahuje slovo „dnes“; v historii běhů jsou dva běhy denně. |
| A-06 | P1 **prověřeno, čeká na rozhodnutí** (D-019) | Popisy a otevírací doby z Firmy.cz se přebírají strojově a surový výpis je ve veřejném repu (`data/zdroj-firmy-cz.json`). Prověřeno 2026-12-05: robots.txt končí `User-agent: * / Disallow: /`, podmínky v bodě 7.3 zakazují šíření obsahu mimo účel serveru. | Právní riziko vůči Seznamu; v krajním případě žádost o stažení dat. | Přečíst podmínky. Bezpečnější varianta: z Firmy.cz držet jen název, adresu a odkaz, popis a hodiny ověřovat u podniku (formulář, web podniku). | M | Záznam v `DECISIONS.md` s odkazem na podmínky. |
| A-07 | P2 **opraveno** (D-016) | Crawler akcí selže potichu. `crawl-akce.js:18–21`: při chybě sítě vrací prázdný text, `region()` skončí s nulou akcí a workflow je zelený. | Když pececkyregion.cz změní HTML, úvodní stránka se během týdne vyprázdní a nikdo se to nedozví. | Když region vrátí 0 akcí, skončit s chybou; GitHub pošle e-mail. | S | Běh s podvrženou prázdnou odpovědí skončí červeně. |
| A-08 | P2 **opraveno** 30. 12. | Riziková logika bez testu: slučování duplicit a převod otevírací doby (`parseOpening`) v `import.js`. | Chyba se pozná až na webu (viz A-03). | Vyčlenit obě funkce do exportu a přidat dva testy. | S | `node --test` má testy pro obě. |
| A-09 | P2 | Soukromý Gmail je ve veřejném `docs/data.js` (`kontaktEmail`) jako záloha formuláře. | Adresu posbírají roboti na spam. | Zapnout Cloudflare Email Routing a dát tam `info@kamvpeckach.cz`. | S | `data.js` neobsahuje gmail.com. |
| A-10 | P2 **opraveno** s A-05 | Denní commit mění zhruba 33 souborů, hlavně kvůli zapečenému „dnes“ a seznamu akcí; repo má po 104 commitech 8,7 MB. | Repo roste a ruční push častěji narazí na konflikt (stalo se 2026-10-25). | Vyřeší z větší části A-05. Workflow před pushem `git pull --rebase`. | S | Denní commit mění jen `akce.*`, `oznameni.json`, `/akce/`, `/prakticke/`. |
| A-11 | P2 **opraveno** 31. 12. (zbylé styly `.next` a `.zdravi`, parametr `compact` a první zápis `data.js` smazány; `relDay` se používá v tabulce svozu a zůstává) | Mrtvý kód po předělání Praktických v `docs/index.html`: `renderPrZona`, `openStatus`, `relDay` (částečně), výběr `#prZona`, `tbPrakticke`, parametr `compact` v `akceCard`, styly `.zdravi` a `.next`. `build.js` zapisuje `data.js` dvakrát. | Asi 40 řádků, které je třeba číst a které nic nedělají. | Smazat. | S | `grep` na uvedené názvy nic nenajde, stránka se chová stejně. |
| A-12 | P3 **opraveno** 30. 12. | Leaflet se načítá z cdnjs bez kontrolního součtu (`index.html:294`). | Kompromitovaná CDN by mohla podstrčit jiný skript. Malá pravděpodobnost. | Přidat `integrity` a `crossorigin`. | S | Značka má `integrity`. |
| A-13 | P3 **zčásti** 30. 12. (`llms.txt` a `BreadcrumbList` hotové; `Organization` vynecháno, web provozuje soukromá osoba; Bing a RSS zbývají) | SEO/GEO checklist ze sady: chybí `llms.txt` (404), JSON-LD `BreadcrumbList` na podstránkách (drobečky jsou jen vizuální), `Organization`, RSS akcí, registrace v Bing Webmaster. | Menší viditelnost pro AI vyhledávání a Bing. | `llms.txt` a `BreadcrumbList` generovat v `build-pages.js`; Bing zaregistrovat ručně. RSS až s newsletterem. | S | `/llms.txt` vrací 200, podstránka obsahuje `BreadcrumbList`. |

## Top 5 kroků

1. ~~A-03~~ hotovo.
2. ~~A-04~~ hotovo 31. 12. 2026, pravidla svozu na rok 2027 jsou v datech (D-035).
3. ~~A-05 + A-10~~ hotovo.
4. **A-06** rozhodnout, co s daty z Firmy.cz (D-019). Jediná otevřená položka P1.
5. ~~A-07~~ hotovo.
6. ~~A-08, A-12~~ hotovo 30. 12. 2026, z A-13 zbývá ruční registrace v Bing Webmaster a RSS akcí (až s newsletterem).

## Otevřené otázky a neověřené kontroly

- Kde přesně vede hranice svozových zón sever a jih? Popis na webu je orientační.
- Jsou Fotografka Lenka Čislinská a Malování na obličej Lenka Dušková (stejná adresa i telefon) jeden podnik?
  Totéž MAS Podlipansko a ENERKOM Podlipansko (společný telefon). Rozhodne místní znalost.
- ~~Manuální a11y průchod a měření kontrastu neproběhly.~~ Změřeno 31. 12. 2026 skriptem
  `scripts/a11y-v-prohlizeci.js` na 12 stránkách (úvod, Podniky, Akce, Výlety, `/akce/`, `/krouzky/`, `/vikend/`,
  `/prakticke/`, `/vylety/`, kategorie, podkategorie, podnik), šířka 375 px, světlý i tmavý motiv. Nálezy
  a opravy: 1) hlavní tlačítko na statických stránkách mělo v tmavém motivu bílý text na světle zelené, kontrast
  2,3:1; teď bere barvu z tokenu `--accent-ink` jako hlavní aplikace, 7,7:1. 2) Textové odkazy a malá tlačítka
  v kartách („Odkaz“, „Stránka“, „Nahlásit změnu“, telefony, „mapa“, patička) měly na výšku 18–23 px; dostaly
  svislé odsazení a po opravě není na měřených stránkách žádný cíl pod 24 px. Jiný text pod 4,5:1 se nenašel,
  všechny ovládací prvky mají název, obrázky bez `alt` nejsou, každá stránka má jeden `h1`, `main` a `lang="cs"`.
  Neměřeno: mapa (Leaflet), formulář hlášení v otevřeném stavu, průchod se čtečkou obrazovky. Na čtyřech stránkách
  přeskakovala úroveň nadpisu o jednu (h1 → h3); opraveno týž den, karta hned pod hlavním nadpisem má `h2` se
  stejným vzhledem.

## Rozhodnutí o dalším postupu

Čeká na Tomáše: které položky backlogu opravit.

**Verdikt:** web běží a data se obnovují; zbývá rozhodnout A-06.
**Úspora:** asi 40 řádků mrtvého kódu, žádná závislost k odebrání.
