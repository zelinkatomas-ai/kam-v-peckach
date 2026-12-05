---
name: humanizer-cs
description: |
  Odstranit z českého textu znaky AI psaní, aniž se změní obsah. Použít při
  psaní a revizi vlastních textů webu Kam v Pečkách (popisy výletů, texty
  rozhraní a statických stránek, newsletter, příspěvky do skupin, e-maily
  radnici a podnikům):
  konstrukce „nejen X, ale Y", jednořádkové pointy, inscenované rozjezdy,
  vynucené trojice, nafouknutý význam, prodejní jazyk, tučná návěští
  v odrážkách, zbytky chatu. Česká adaptace skillu blader/humanizer (MIT).
license: MIT
metadata:
  upstream: https://github.com/blader/humanizer (v4.0.0)
---

# Humanizer CS: odstranit vzorce AI psaní z češtiny

Přepiš text tak, aby zněl jako pisatel, ne jako chatbot — a nezměň, co říká.
Vzorce vycházejí z wikipedijního průvodce „Signs of AI writing" přes skill
blader/humanizer; tahle adaptace je upravuje pro češtinu a pro konvence
tohoto webu. Každá ponechaná věta musí čtenáři dávat něco, co ještě neměl.

## Co platí jinak než v anglickém originálu

Tři pravidla upstreamu se v české sazbě **obracejí — neaplikovat**:

1. **Pomlčky.** Česká typografie vložené pomlčky (–, —) běžně používá a web
   je má v konvencích. Tell není pomlčka, ale hustota: když pomlčka slepuje
   každou druhou větu místo volby spojky, přepiš část na čárky, dvojtečky
   nebo samostatné věty.
2. **Uvozovky.** České „oblé" uvozovky jsou správně; rovné "programátorské"
   jsou v českém textu chyba, ne známka člověka.
3. **Krátké věty v kartách a štítky v rozhraní** jsou styl tohoto webu, ne
   dekorace. Karta podniku nebo akce není odstavec prózy.

A tři výjimky webu Kam v Pečkách:

- Řádek se zdrojem a datem ověření („zdroj: pececkesluzby.cz, ověřeno
  2026-10-24") je obsah, nikdy ho neškrtej ani nepřeformulovávej.
- Popisy převzaté od podniků (pole `popis` se zdrojem Firmy.cz nebo katalog
  města) jsou jejich slova. Nepřepisuj je, i když znějí jako leták. Revize se
  týká jen textů, které píšeme sami: `data/vylety.json`, `data/prakticke.json`,
  ruční popisy v `data/upravy.json` a `data/rucni.json`, texty v `docs/index.html`
  a `scripts/build-pages.js`.
- Fakta (časy, telefony, vzdálenosti, letopočty) se při revizi nemění. Když
  věta po úpravě tvrdí něco jiného než zdroj, vrať původní znění.

## Nejsilnější česká tells (zasáhni při jediném výskytu)

### 1. „Nejen X, ale (i) Y" a příbuzné kontrasty
*Pozor na:* nejen…, ale i; není to jen X, je to Y; nejde o X, jde o Y;
neznamená to X, znamená to Y; „žádné hádání" jako useknutý záporný ocas.
*Problém:* záporná polovina vyvrací tvrzení, které nikdo neřekl, aby kladná
zněla větší. Řekni rovnou kladnou část. Kontrast nech jen tehdy, když
záporná část opravuje omyl, který čtenář skutečně má, nebo obě poloviny
nesou informaci („Předpovědi trh nevedou, ale pronásledují" — obě nesou).

### 2. Jednořádkové pointy a dramatické fragmenty
*Pozor na:* samostatná věta, která jen opakuje předchozí odstavec („A to je
ta skutečná výhra."); „Přečtěte si to ještě jednou."; řada fragmentů
(„Žádné poplatky. Žádné hádání. Žádný stres."); „Zkrátka a dobře" závěr,
který shrnuje už řečené.
*Problém:* věta žádá o pauzu místo přidání faktu. Krátká věta smí zůstat,
když nese nový fakt nebo důsledek.

### 3. Inscenovaný rozjezd
*Pozor na:* Pojďme se podívat; Pojďme si to rozebrat; Tady je vše, co
potřebujete vědět; Upřímně?; Ruku na srdce; Řekněme si to na rovinu; Věc se
má tak; a „ta část": nejtěžší na tom je, zajímavé na tom je, podstatné je.
*Problém:* pisatel ohlašuje pointu místo pointy. Škrtni rozjezd a řekni
věc. „Podstatné je X" → řekni X.

### 4. Hádka s nikým
*Pozor na:* Tím neříkám, že…; Aby bylo jasno; Nechápejte mě špatně; Někdo
by mohl namítnout…; Nabízelo by se…, ale; Mohlo by se zdát, že…, ale.
*Problém:* text odpovídá na námitku, která nikde nepadla. Škrtni obranu;
nech námitku, kterou by čtenář skutečně vznesl, a odpověz na ni celou.

### 5. Zbytky chatu
*Pozor na:* Doufám, že to pomůže; Skvělá otázka!; Samozřejmě!; Dejte vědět,
kdybyste…; Chcete, abych…?; Zde je přehled…
*Problém:* obal konverzace v textu, který má stát sám. Škrtni obal, nech
obsah.

## Rytmus podle šablony (hledej víc tells pohromadě)

### 6. Vynucené trojice
Výčty po třech, i když význam tři části nemá („inovace, inspirace
a vhledy"; tři paralelní příklady + ponaučení). Každá položka musí nést
vlastní myšlenku; jinak sluč, rozviň nejsilnější, nebo změň stavbu.
Skutečné tři položky nech.

### 7. Stejné začátky vět
Několik vět za sebou začíná stejným podmětem. Sluč, změň podmět, nebo
začni dějem. Záměrné opakování pro rytmus nech.

### 8. Navršené opatrnosti
*Pozor na:* je také možné, že; mohlo by potenciálně; v některých případech
může; do jisté míry lze říci. Ponech jen opatrnost, kterou zdroj
podporuje a význam potřebuje. Běžné „zřejmě", „spíš" jsou lidské návyky.

## Nafouknutí a vypůjčená autorita

### 9. Nadužívaná AI slova
*Pozor na (česky):* klíčový, zásadní, robustní (přeneseně), komplexní,
fascinující, nicméně (na začátku každého odstavce), v neposlední řadě,
stojí za zmínku, je třeba říci/zmínit, v dnešní (digitální) době, ať už
jste…, nebo…; dynamický, inovativní, unikátní; „hrát klíčovou roli",
„podtrhuje význam", „svědčí o".
*Problém:* model po nich sahá mnohem častěji než člověk, hlavně v
trsech. Jedno „zásadní" na článek unese; tři ne.

### 10. Nafouknutý význam
*Pozor na:* představuje milník; znamená zlom; dláždí cestu; trvalý odkaz;
měnící se krajina; budoucnost vypadá slibně; vzrušující časy; krok správným
směrem; závěrečný odstavec, který už jen slibuje budoucnost.
*Problém:* běžný fakt je oblečen jako přelom. Nech fakt, škrtni význam.
Skonči posledním konkrétním faktem.

### 11. Prodejní jazyk
*Pozor na:* bohatá historie, malebný, uhnízděný v srdci, úchvatný,
renomovaný, špičkový, jedinečná příležitost, rozmanitá nabídka.
*Problém:* text zní jako leták. Řekni, co věc je.

### 12. Vyhýbání se „je/má"
*Pozor na:* slouží jako; funguje jako; představuje; disponuje; nabízí
(kde se nic nenabízí); pyšní se. Používej „je", „má".

### 13. Mlhavá spojitost
*Pozor na:* je spojován s; souvisí s; váže se k — bez říct jak. Pojmenuj
vztah (založil, vede, vlastní); když ho neznáš, nech mlhavé znění.

## Formátování podle šablony

### 14. Tučná návěští a dekorace
Odrážky, kde každá položka začíná **Tučným návěštím:** a dvojtečkou, ačkoli
návěští nenese informaci → převeď na prózu nebo návěští škrtni. Tučné
zvýraznění nech jen tam, kde skutečně vede oko ke klíčovému rozlišení.
Emoji a šipky v nadpisech ven. Nadpis, po němž první věta nadpis jen
zopakuje → větu škrtni.

## Kdy nezasahovat

Citace, názvy, ustálené termíny a pasáže, které o vzorci mluví (místo aby
ho používaly), nech být. Konkrétní neobvyklý detail, přiznaná nejistota,
číslo se zdrojem a datem, osobní odbočka — to je hlas pisatele, nech ho.
Lidé poznávají AI text „po čuchu" sotva lépe než náhodně; u slabých tells
jednej až při několika pohromadě. Výstup: u revize vrať seznam změn
(vzorec → před → po), u psaní rovnou čistý text.

## Zdroj

Adaptace skillu [blader/humanizer](https://github.com/blader/humanizer)
(MIT, licence přiložena), postaveného na Wikipedia „Signs of AI writing"
(WikiProject AI Cleanup). Českou adaptaci převzal tento projekt ze sady
tohybetrhy.cz (prosinec 2026) a upravil výjimky pro Kam v Pečkách.
