# Kam v Pečkách — pravidla projektu

Jsem Tomáš. Kam v Pečkách (https://kamvpeckach.cz) je nezávislý statický web pro obyvatele Peček:
co se děje tento týden, svoz odpadu, uzavírky, katalog podniků a služeb, akce a výlety.
Popis struktury a údržby je v `README.md`, rozhodnutí v `DECISIONS.md`. Přečti oba před prací.

## Jak spolupracujeme
- Komunikuj česky. Kód a identifikátory jsou v tomto repu česky tam, kde už česky jsou (`podniky`, `otevreno`,
  `zkontrolovano`); drž se toho, co je v okolním kódu.
- Malé úpravy (text, data, drobnost v UI) dělej rovnou. U větší změny (nová sekce, nový zdroj dat, změna struktury
  dat nebo nasazení) nejdřív ukaž plán: soubory, kroky, jak to ověříš.
- Pracuj v malých krocích a po každém řekni, co vzniklo a jak jsi to ověřil.
- Nemaž zdrojová data (`data/`) ani ruční úpravy (`data/upravy.json`, `data/rucni.json`, `data/vylety.json`,
  `data/prakticke.json`) bez mého výslovného souhlasu. Generované soubory v `docs/` se přepisují buildem.
- Každé rozhodnutí o zdroji dat, metodice nebo výjimce zapiš do `DECISIONS.md`: datum, rozhodnutí, důvod, ověření.
  Patří tam i „tohle neděláme a proč“.
- Commituje se přímo do `main`, nasazení je automatické. Před pushem vždy `git pull --rebase`, protože denní
  workflow do `main` commituje taky.

## Struktura, na které záleží
- **`docs/` je veřejný web**, ne dokumentace. Cokoli tam dáš, je za minutu na kamvpeckach.cz. Poznámky, audity
  a rozhodnutí patří do kořene repa nebo do `audity/`.
- Zdroj pravdy jsou JSON soubory v `data/`. `docs/*.js`, podstránky, `sitemap.xml` a kalendáře `.ics` generuje
  `node scripts/build.js`. Generované soubory needituj ručně.
- Bez frameworku a bez závislostí: čistý HTML/CSS/JS a Node skripty. Nepřidávej balíčky kvůli pár řádkům.

## Data a texty
- Nic se nevymýšlí. Chybějící údaj je `null` (otevírací doba) nebo prázdný řetězec, ne odhad.
- Časy, telefony, adresy a termíny vždy 1:1 ze zdroje. Každý ručně ověřený údaj má `zdroj` a `zkontrolovano`
  (v praktických datech `overeno`) a ty se zobrazují na stránce.
- Tvrzení o stavu (co je nasazené, co funguje) ověř na živém webu nebo v repu, nepřebírej je ze starých poznámek.
- Vlastní publikované texty (popisy výletů, texty rozhraní, newsletter, příspěvky do skupin) projdou skillem
  `humanizer-cs`. Popisy převzaté od podniků se nepřepisují.
- Osobní údaje: soukromé kontakty lidí, kteří je sami nezveřejnili, do katalogu nepatří.

## Technika
- Barvy jen přes CSS tokeny s dvojí definicí (světlý a tmavý motiv), kontrast 4,5:1 text a 3:1 prvky rozhraní.
- Dotykové cíle aspoň 24×24 px.
- Před pushem, který mění UI: `node scripts/build.js`, `node --test scripts/test.js`, prohlédnout v náhledu
  (`node scripts/serve.js`) na šířce mobilu i desktopu, zkontrolovat konzoli.
- Po pushi ověř živý web (Cloudflare nasadí do minuty) a že build v Cloudflare neselhal.
- Na kódové úkoly platí skill `ponytail` (nejmenší změna, která úkol celý řeší), před větší změnou
  `ponytail-review`, jednou za čas `ponytail-audit` se zprávou do `audity/` podle `audity/SABLONA.md`.

## Co NEDĚLAT
- Žádný scraping proti podmínkám služby, žádné přihlašování, žádné obcházení ochran. Facebook se strojově nečte.
- Nevymýšlet hodnoty. Když data chybí, nech prázdno a napiš to.
- Neměnit zdroj dat ani metodiku bez záznamu v `DECISIONS.md`.
- Tokeny a klíče jen do GitHub Secrets nebo tajných proměnných Cloudflare, nikdy do chatu ani do repa.
- Nepsat nic do `docs/`, co nemá být veřejné.
