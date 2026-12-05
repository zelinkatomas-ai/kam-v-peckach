# Šablona auditního reportu

Standardní formát auditů tohoto repa (převzato ze sady tohybetrhy.cz, 2026-12-05).
Report ukládej do `audity/RRRR-MM-DD-nazev.md`. Ne do `docs/`, ta složka je veřejný web. Zásady: důkaz = soubor:řádek,
URL nebo naměřená hodnota; hypotézy odděleně od faktů; žádné vymyšlené metriky;
neověřené kontroly explicitně jako NOT RUN.

---

# Audit – datum / commit

## Shrnutí a rozsah

## Pokrytí a omezení
| Kontrola | Stav (PASS/FAIL/NOT RUN) | Důkaz |
|---|---|---|

## Backlog
| ID | Priorita | Nález + důkaz | Dopad | Náprava | Pracnost | Akceptační test |
|---|---|---|---|---|---|---|

Priority: P0 = kritická chyba dat, bezpečnosti či dostupnosti; P1 = zásadní
dopad; P2 = významné zlepšení; P3 = drobnost. Pracnost S/M/L = relativní.

## Top 5 kroků

## Otevřené otázky a neověřené kontroly

## Rozhodnutí o dalším postupu

---

# Příloha: Manuální a11y průchod

Doplněk automatických kontrol (axe, Lighthouse) — tyhle věci nástroje
nechytí, ruční práce ~15 minut. Adaptováno ze skillu
`accessibility-engineering` balíku addyosmani/agent-skills (MIT).
Výsledek každé položky zapiš do tabulky Pokrytí (PASS/FAIL/NOT RUN).

**Klávesnice** (desktop, bez myši):
- [ ] Tab projde všechny interaktivní prvky a focus je vždy vidět
  (viditelný rámeček na světlém i tmavém pozadí).
- [ ] Pořadí focusu odpovídá vizuálnímu pořadí stránky.
- [ ] Tlačítka a odkazy fungují na Enter/Space; žádná past na focus
  (odnikud se nejde „nevymotat").
- [ ] Přepínač sekcí (Praktické / Podniky / Akce / Výlety), štítky kategorií
  a tlačítko Mapa jdou ovládat klávesnicí a stav hlásí `aria-pressed`.
- [ ] Dialog „Nahlásit změnu“ jde otevřít, vyplnit, odeslat i zavřít (Esc)
  jen klávesnicí a focus se po zavření vrátí.

**Vizuální odolnost:**
- [ ] Zoom 200 %: layout se nerozpadá, nic se nepřekrývá, tabulky
  scrollují místo přetékání.
- [ ] `prefers-reduced-motion`: žádná animace, která by se točila dál.
- [ ] Barva není jediný nosič významu (stav „otevřeno / zavřeno“ je i textem,
  druhy odpadu v tabulce svozu mají název, ne jen barevnou tečku).
- [ ] Kontrast: text 4,5:1, velký text a UI prvky 3:1 — v obou motivech
  (tokeny v `:root` v `docs/index.html` a v `scripts/build-pages.js`, při změně barev přeměřit).

**Dotyk (mobil):**
- [ ] Dotykové cíle ≥ 24×24 px, nebo s dostatečným rozestupem
  (WCAG 2.2 SC 2.5.8; pozor na odkazy „Odkaz“, „Nahlásit změnu“ a „mapa ↗“ v patičce karet).

**Struktura:**
- [ ] Hierarchie nadpisů bez přeskočených úrovní; smysluplné texty
  odkazů i vytržené z kontextu (ne „zde").
- [ ] Mapa má textovou alternativu (seznam pod ní obsahuje stejné záznamy)
  a tabulka svozu má záhlaví sloupců i řádků.
