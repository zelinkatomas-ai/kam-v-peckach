# Rozhodnutí projektu

Krátké záznamy: datum, rozhodnutí, důvod, ověření. Nové přidávej nahoru. Záznamy do 2026-10-25 jsou doplněné
zpětně 2026-12-05 z historie repa a poznámek k projektu.

## D-016 · 2026-12-05 · Crawler akcí při prázdném zdroji končí chybou
**Rozhodnutí:** Když pececkyregion.cz nevrátí žádnou akci nebo pecky.cz žádnou aktualitu, `crawl-akce.js` skončí
s chybou a nic nezapíše. Workflow zčervená a GitHub pošle e-mail.
**Důvod:** Dřív výpadek nebo změna HTML proběhly potichu a úvodní stránka by se během týdne vyprázdnila (audit A-07).
**Ověření:** Běh s podvrženým výpadkem (všechny požadavky 503) vrátil kód 1 a `data/akce.json` zůstal beze změny;
běžný běh stáhl 46 akcí.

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
**Otevřené:** Drogerie Milan Pečenka (Masarykovo nám. 42) a TETA drogerie (čp. 34) jsou teď dva záznamy
s různými telefony. Jestli jde o jeden obchod, rozhodne místní znalost; sloučit jde záznamem v `data/upravy.json`.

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
**Otevřené:** harmonogram 2027 město k 2026-12-05 nezveřejnilo; od 1. 1. 2027 tabulka neukáže nic.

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
