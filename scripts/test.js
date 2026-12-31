// Malé kontroly rizikové logiky. Spuštění: node --test scripts/test.js
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");

test("svoz: pravidla dávají termíny z harmonogramu města 2027", () => {
  const { compute } = require("./build-prakticke.js");
  const d = compute(require("../data/prakticke.json").svoz);
  // namátkou z PDF města: sever komunál pondělí liché týdny, v létě týdně, v prosinci navíc 27. 12.; plast první pátek a 31. 12.
  const mesic = (a, m) => a.filter(x => x.startsWith("2027-" + m));
  assert.deepStrictEqual(mesic(d.sever.komunal, "01"), ["2027-01-04", "2027-01-18"]);
  assert.ok(d.sever.komunal.includes("2027-07-05") && d.sever.komunal.includes("2027-07-12"));
  assert.deepStrictEqual(mesic(d.chvalovice.komunal, "12"), ["2027-12-06", "2027-12-20", "2027-12-27"]);
  assert.deepStrictEqual(mesic(d.jih.komunal, "03"), ["2027-03-02", "2027-03-16", "2027-03-30"]);
  assert.deepStrictEqual(mesic(d.jih.komunal, "06"), ["2027-06-08", "2027-06-15", "2027-06-22", "2027-06-29"]);   // 1. 6. je v PDF bez svozu
  assert.strictEqual(d.sidliste.komunal.length, 52);
  assert.deepStrictEqual([d.sever.plast[0], d.sever.plast.at(-1), d.jih.papir.length], ["2027-01-01", "2027-12-31", 13]);
  assert.deepStrictEqual([mesic(d.sever.bio, "01"), mesic(d.sever.bio, "02"), mesic(d.sever.bio, "12")], [["2027-01-05"], ["2027-02-02"], ["2027-12-07"]]);
  assert.ok(d.sever.bio.includes("2027-03-02") && d.sever.bio.includes("2027-11-30"));
});

test("build-pages: text s </script> z cizích dat neuteče z JSON-LD", () => {
  const src = fs.readFileSync(path.join(__dirname, "build-pages.js"), "utf8");
  const BS = String.fromCharCode(92);
  assert.ok(src.includes('.replace(/</g, "' + BS + BS + 'u003c")'), "JSON-LD musí nahrazovat < za \\u003c");
});

test("build-pages: záznam bez kategorie shodí build a nesmaže docs/", () => {
  const src = fs.readFileSync(path.join(__dirname, "build-pages.js"), "utf8");
  // funkce clean() musí odmítnout prázdné jméno složky dřív, než cokoli smaže
  const m = src.match(/const clean = dir => \{([^\n]*)/);
  assert.ok(m && /if \(!dir\) throw/.test(m[1]));
  const { slug } = require("./build-pages.js");
  assert.strictEqual(slug(undefined), "");
  assert.strictEqual(slug("Lékaři a lékárny"), "lekari-a-lekarny");
});

test("import: slučování nespojuje různé podniky a spojuje tytéž z různých zdrojů", () => {
  const p = require("../data/podniky.json").podniky;
  const najdi = re => p.filter(x => re.test(x.nazev));
  // různé podniky ve stejné ulici zůstávají zvlášť (audit 2026-12-05, A-03)
  assert.strictEqual(najdi(/^Euro Autoškola$/).length, 1);
  assert.strictEqual(najdi(/^Autoškola Noháček$/).length, 1);
  assert.strictEqual(najdi(/^DPD Box$/).length, 1);
  assert.ok(najdi(/^Z-BOX$/).length >= 3, "každé výdejní místo je vlastní záznam");
  assert.strictEqual(najdi(/Hostinský/).length + najdi(/Švejnoha/).length, 2, "dva advokáti v jedné kanceláři");
  // tentýž podnik z ručních dat a z Firmy.cz je jeden záznam
  assert.strictEqual(najdi(/^billa$/i).length, 1);
  assert.strictEqual(najdi(/traficon/i).length, 1);
  assert.strictEqual(p.filter(x => /švermy 342/i.test(x.adresa) && /ZŠ|Základní škola/.test(x.nazev)).length, 1);
  assert.strictEqual(najdi(/ZUŠ|Základní umělecká/).length, 1);
  // detail z Firmy.cz bez adresy (prázdný objekt, nabídka akce) nesmí přepsat název a adresu z výpisu (D-020)
  assert.strictEqual(najdi(/zvěrokruh/i).length, 1);
  assert.match(najdi(/^Pema Cyklo$/)[0].adresa, /\d/);
});

// ---- logika aplikace (docs/logika.js): hledání, čas v Pečkách, stáří oznámení ----
const L = require("../docs/logika.js");
const odstavka = { id: "mesto-510647", nazev: "ODSTÁVKA PITNÉ VODY – OPRAVA HAVARIJNÍHO STAVU", zverejneno: "2026-12-16T12:42", od: null, do: null,
  text: "Z důvodu havárie na vodovodním řadu bude ve čtvrtek 17. 12\u00ad. 2026 od 8:00 do přibližně 12:00 hodin dočasně přerušena dodávka pitné vody v části Peček – sever." };

test("hledání: devět dotazů z kontroly 30. 12. 2026 vrací jako první to, co člověk hledá", () => {
  const pr = require("../data/prakticke.json");
  const d = { poruchy: pr.poruchy, oznameni: [odstavka], svoz: "svoz odpadu odpad popelnice kalendář", podniky: require("../data/podniky.json").podniky, vylety: [],
    akce: [{ nazev: "Ohlédnutí se za rokem", misto: "fotbalové hřiště", obec: "Chotutice", zacatek: "2026-12-31T17:00", popis: "", kategorie: [] }] };
  const prvni = q => { const r = L.hledej(q, d, "2026-12-30"); return r.length ? { typ: r[0][0], x: r[0][1][0], vse: r } : { typ: "nic" }; };
  const obed = prvni("oběd");
  assert.strictEqual(obed.typ, "podniky"); assert.strictEqual(obed.x.kategorie, "Restaurace a občerstvení");
  assert.ok(!obed.vse[0][1].some(p => /KOBRA/.test(p.nazev)), "výrobce forem není oběd");
  assert.ok(prvni("zubar").x.podkategorie.includes("Zubní lékař"));
  assert.strictEqual(prvni("nejde voda").typ, "poruchy"); assert.match(prvni("nejde voda").x.co, /Voda/);
  assert.ok(!prvni("nejde voda").vse.some(([typ]) => typ === "oznameni"), "odstávka ze 17. 12. už 30. 12. není aktuální");
  assert.match(prvni("knihovna").x.nazev, /knihovna/i);
  assert.ok(prvni("děti").x.podkategorie.includes("Děti a rodina"));
  assert.deepStrictEqual([prvni("fotbal").typ, prvni("fotbal").x.nazev], ["podniky", "AFK Pečky"]);   // místní oddíl před akcí v Chotuticích
  assert.strictEqual(prvni("popelnice").typ, "svoz");
  assert.match(prvni("sběrný dvůr").x.nazev, /Sběrný dvůr/);
  assert.match(prvni("lékarna").x.nazev, /Lékárna/);
  // telefon napsaný bez mezer pořád najde podnik
  const sTel = d.podniky.find(p => (p.telefony || []).some(t => /^\d{3} \d{3} \d{3}$/.test(t)));
  assert.ok(L.hledej(sTel.telefony[0].replace(/ /g, ""), d, "2026-12-30")[0][1].includes(sTel));
});

test("oznámení: odstávka bez konce se drží týden, pak patří mezi starší", () => {
  assert.deepStrictEqual(L.stavOznameni(odstavka, "2026-12-17"), { aktualni: true, nejiste: false });
  assert.deepStrictEqual(L.stavOznameni(odstavka, "2026-12-20"), { aktualni: true, nejiste: true });
  assert.strictEqual(L.stavOznameni(odstavka, "2026-12-30").aktualni, false);
  // vyplněný konec platí přesně; z více dat v textu rozhoduje poslední, takže předem ohlášená uzavírka nezmizí
  assert.strictEqual(L.stavOznameni({ ...odstavka, do: "2027-01-15T12:00" }, "2027-01-15").aktualni, true);
  assert.strictEqual(L.stavOznameni({ ...odstavka, do: "2027-01-15T12:00" }, "2027-01-16").aktualni, false);
  const uzavirka = { zverejneno: "2026-12-16T08:00", text: "Uzavírka od 5. 1. 2027 do 9. 1. 2027." };
  assert.deepStrictEqual(["2026-12-30", "2027-01-09", "2027-01-12", "2027-01-17"].map(d => L.stavOznameni(uzavirka, d).aktualni), [true, true, true, false]);
  assert.strictEqual(L.stavOznameni({ zverejneno: "2026-12-16T08:00", text: "Bez termínu." }, "2026-12-24").aktualni, false);
});

test("čas: den a hodina se počítají pro Pečky, ne pro místo, kde běží prohlížeč nebo server", () => {
  assert.deepStrictEqual(L.praha(new Date("2026-12-30T12:00:00Z")), { iso: "2026-12-30", den: "st", min: 13 * 60 });
  assert.deepStrictEqual(L.praha(new Date("2026-06-30T22:30:00Z")), { iso: "2026-07-01", den: "st", min: 30 });
});

test("otevírací doba: potvrzená výjimka má přednost před týdenním rozvrhem", () => {
  const knihovna = { ...require("../data/podniky.json").podniky.find(p => p.id === "pecky-6490"),
    vyjimky: [{ od: "2026-12-23", do: "2027-01-03", otevreno: [] }] };
  const v = iso => L.otevrenoTed(knihovna, L.praha(new Date(iso)));
  assert.strictEqual(v("2026-12-30T13:00:00+01:00"), false, "středa 12–16, ale o svátcích zavřeno");
  assert.strictEqual(v("2027-01-04T13:00:00+01:00"), true, "v pondělí po svátcích zase běžný rozvrh");
  assert.strictEqual(v("2027-01-04T17:00:00+01:00"), false);
  // výjimka může den i otevřít; bez rozvrhu a bez výjimky nevíme
  assert.strictEqual(L.otevrenoTed({ otevreno: null, vyjimky: [{ od: "2026-12-31", do: "2026-12-31", otevreno: [["8:00", "11:00"]] }] }, L.praha(new Date("2026-12-31T09:00:00+01:00"))), true);
  assert.strictEqual(L.otevrenoTed({ otevreno: null }, L.praha(new Date("2026-12-31T09:00:00+01:00"))), null);
  // výjimka s otevreno: null = změna bez uvedených časů: rozvrh neplatí a stav nevíme
  assert.strictEqual(L.otevrenoTed({ otevreno: { so: [["7:00", "16:00"]] }, vyjimky: [{ od: "2027-01-02", do: "2027-01-02", otevreno: null }] }, L.praha(new Date("2027-01-02T09:00:00+01:00"))), null);
});

test("otevírací doba: o svátku bez potvrzené výjimky rozvrh neplatí", () => {
  for (const [iso, n] of [["2027-01-01", "Nový rok"], ["2027-03-26", "Velký pátek"], ["2027-03-29", "Velikonoční pondělí"], ["2026-04-06", "Velikonoční pondělí"], ["2028-04-14", "Velký pátek"], ["2027-12-24", "Štědrý den"]])
    assert.strictEqual(L.svatek(iso), n, iso);
  for (const iso of ["2027-01-02", "2027-03-28", "2027-12-31"]) assert.strictEqual(L.svatek(iso), null, iso);
  const obchod = { otevreno: { pá: [["8:00", "18:00"]] } }, novyRok = L.praha(new Date("2027-01-01T10:00:00+01:00"));
  assert.strictEqual(L.otevrenoTed(obchod, novyRok), null, "pátek 8–18, ale je svátek: nevíme");
  assert.strictEqual(L.otevrenoTed({ ...obchod, vyjimky: [{ od: "2027-01-01", do: "2027-01-01", otevreno: [["9:00", "12:00"]] }] }, novyRok), true, "potvrzená sváteční doba platí");
  assert.strictEqual(L.otevrenoTed(obchod, L.praha(new Date("2027-01-08T10:00:00+01:00"))), true, "další pátek zase běžný rozvrh");
  assert.deepStrictEqual(L.svatkyBezVyjimky(obchod, "2026-12-31", 14), [{ iso: "2027-01-01", nazev: "Nový rok" }]);
  assert.deepStrictEqual(L.svatkyBezVyjimky({ otevreno: null }, "2026-12-31", 14), [], "bez rozvrhu není co upřesňovat");
});

test("kontrola při buildu: blížící se svátek a kolik míst na něj má potvrzenou dobu", () => {
  const podniky = [{ nazev: "A", otevreno: { pá: [] } }, { nazev: "B", otevreno: { pá: [] }, vyjimky: [{ od: "2027-01-01", do: "2027-01-01", otevreno: [] }] }, { nazev: "C", otevreno: null }];
  const { keKontrole } = require("./akce.js");
  const k = keKontrole({ akce: [], aktualizovano: "2026-12-31 03:20", oznameni: [], podniky, rucni: {} }, "2026-12-31", Date.parse("2026-12-31T10:00:00Z"));
  assert.ok(k.includes("2027-01-01 je svátek (Nový rok): sváteční dobu má potvrzenou 1 z 2 míst s rozvrhem."), k.join(" | "));
});

test("aplikace: jméno L patří mapě (Leaflet), logika se jmenuje LG", () => {
  // 30. 12. 2026 přestala fungovat mapa, protože `const L` v aplikaci překrylo knihovnu Leaflet
  const html = fs.readFileSync(path.join(__dirname, "..", "docs", "index.html"), "utf8");
  assert.ok(!/\b(const|let|var)\s+L\s*=/.test(html));
  assert.ok(html.includes("const LG = window.PECKY_LOGIKA;"));
});

test("akce: ruční akce, zrušení a oprava přežijí import; duplicitní zdroj nepřidá druhou akci", () => {
  const { slozAkce, keKontrole } = require("./akce.js");
  const stazene = [
    { id: "region-1", nazev: "Dětský karneval", zacatek: "2027-02-06T15:00", obec: "Pečky", zdroj: "Pečecký region" },
    { id: "region-2", nazev: "Ples hasičů", zacatek: "2027-02-13T20:00", obec: "Ratenice", zdroj: "Pečecký region" },
    { id: "mesto-3", nazev: "Muzikálový koktejl", zacatek: "2027-02-13T19:00", obec: "Pečky", zdroj: "Město Pečky" }];
  const rucni = { akce: [{ id: "rucni-karneval", nazev: "Dětský  karneval", zacatek: "2027-02-06T15:30", obec: "Pečky", misto: "Kulturní středisko", podnik: "p1",
      zdroj: "pořadatel", overeno: "2027-01-20", _poznamka: "volal jsem pořadateli" }],
    upravy: { "region-2": { zruseno: true, poznamka: "Zrušeno pro nemoc.", _duvod: "e-mail pořadatele" }, "mesto-3": { skryt: true } } };
  const out = slozAkce(stazene, rucni, [{ id: "p1" }]);
  assert.deepStrictEqual(out.map(a => a.id), ["rucni-karneval", "region-2"]);   // karneval jen jednou, skrytá akce pryč
  assert.strictEqual(out[1].zruseno, true); assert.strictEqual(out[1].poznamka, "Zrušeno pro nemoc.");
  assert.ok(!JSON.stringify(out).includes("volal jsem") && !JSON.stringify(out).includes("_duvod"), "poznámky s podtržítkem nejdou na web");
  // chybějící zdroj nebo neznámé místo zastaví build dřív, než se cokoli zveřejní
  assert.throws(() => slozAkce([], { akce: [{ id: "rucni-x", nazev: "X", zacatek: "2027-02-06", obec: "Pečky", overeno: "2027-01-01" }] }, []), /nemá pole zdroj/);
  assert.throws(() => slozAkce([], { akce: [{ ...rucni.akce[0], podnik: "neni" }] }, [{ id: "p1" }]), /neznámý podnik/);
  const k = keKontrole({ akce: out, aktualizovano: "2027-01-01 03:20", oznameni: [], podniky: [{ nazev: "Knihovna", vyjimky: [{ od: "2026-12-23", do: "2027-01-03" }] }], rucni }, "2027-01-10", Date.parse("2027-01-10T10:00:00Z"));
  assert.ok(k.some(x => /36 hodin/.test(x)) && k.some(x => /Výjimka otevírací doby/.test(x)) && k.some(x => /žádná akce přímo v Pečkách/.test(x)));
});

test("sociální sítě se strojově nečtou: žádný skript na ně neposílá požadavky", () => {
  for (const f of fs.readdirSync(__dirname).filter(f => f.endsWith(".js") && f !== "test.js")) {
    const src = fs.readFileSync(path.join(__dirname, f), "utf8");
    assert.ok(!/fetch\([^)]*(facebook|instagram|fbcdn)/i.test(src) && !/https?:\/\/[^"'`\s]*(facebook|instagram|fbcdn)\.[a-z]+/i.test(src), f);
  }
});

test("úvod: dnešek v Pečkách, týden dopředu, nejbližší akce potom a dnešek v okolí", () => {
  const L = require("../docs/logika.js");
  const akce = [
    { id: "po", nazev: "Ples", zacatek: "2027-02-13T20:00", obec: "Pečky" },
    { id: "vystava", nazev: "Výstava", zacatek: "2026-11-18T12:00", konec: "2026-12-31T18:00", obec: "Pečky" },
    { id: "skoncila", nazev: "Trhy", zacatek: "2026-12-20T09:00", obec: "Pečky" },
    { id: "sobota", nazev: "Bruslení", zacatek: "2027-01-02T14:00", obec: "Pečky" },
    { id: "zrusena", nazev: "Koncert", zacatek: "2027-02-01T19:00", obec: "Pečky", zruseno: true },
    { id: "vedle", nazev: "Ohlédnutí", zacatek: "2026-12-30T17:00", obec: "Chotutice" },
    { id: "vedle-zitra", nazev: "Ohňostroj", zacatek: "2026-12-31T23:00", obec: "Plaňany" }];
  const u = L.uvod(akce, "2026-12-30"), id = v => v.map(a => a.id);
  assert.deepStrictEqual(id(u.dnes), ["vystava"]);          // probíhající výstava patří pod dnešek, skončené trhy ne
  assert.deepStrictEqual(id(u.tyden), ["sobota"]);
  assert.strictEqual(u.potom.id, "po");                     // zrušená akce se jako „další“ nenabízí
  assert.deepStrictEqual(id(u.okoli), ["vedle"]);           // z okolí jen dnešek
});

test("import: otevírací doba z Firmy.cz se převede na dny a časy (A-08)", () => {
  const { parseOpening } = require("./import.js");
  const h = parseOpening(["Mo-Fr 8:00–12:00, 13:00–17:00", "Sa 9.00-11.30"], ["Polední pauza.", "Polední pauza."]);
  assert.deepStrictEqual(h.po, [["8:00", "12:00"], ["13:00", "17:00"]]);
  assert.deepStrictEqual(h["pá"], h.po);
  assert.deepStrictEqual(h.so, [["9:00", "11:30"]]);       // tečka v čase se sjednotí na dvojtečku
  assert.deepStrictEqual(h.ne, []);                         // den bez údaje = zavřeno
  assert.strictEqual(h.pozn, "Polední pauza.");             // stejná poznámka jen jednou
  assert.deepStrictEqual(parseOpening(["Mo,We nonstop"]).st, [["0:00", "24:00"]]);
  assert.strictEqual(parseOpening([]), null);               // bez údaje je doba neznámá, ne zavřeno
  assert.strictEqual(parseOpening(["po dohodě"]), null);
});

test("import: duplicity se slučují podle názvu a adresy, sousedé a sdílený telefon ne (A-08)", () => {
  const { slucovac } = require("./import.js");
  const z = (id, nazev, adresa, telefony, zdroj) => ({ id, nazev, adresa, telefony, podkategorie: [], zdroj });
  const s = slucovac();
  [z("pecky-1", "Traficon – trafika", "Tř. Jana Švermy 255, Pečky", ["321 111 111"], "katalog firem pecky.cz"),
   z("firmy-1", "TRAFICON", "Tř. Jana Švermy 255, Pečky", ["321 222 222"], "Firmy.cz"),
   z("firmy-2", "Květiny Jana", "Tř. Jana Švermy 141, Pečky", ["321 333 333"], "Firmy.cz"),            // stejná ulice, jiné číslo
   z("pecky-2", "AFK Pečky", "Na Stadionu 1, Pečky", ["321 444 444"], "katalog firem pecky.cz"),
   z("firmy-3", "Hospoda Na Hřišti", "Na Stadionu 1, Pečky", ["321 444 444"], "Firmy.cz"),             // sdílený telefon, jiný podnik
   z("firmy-4", "Zásilkovna box", "Chvalovická 10, Pečky", ["216 216 516"], "Firmy.cz"),
   z("firmy-5", "Zásilkovna box", "Petra Bezruče 5, Pečky", ["216 216 516"], "Firmy.cz")].forEach(s.add);  // dvě provozovny
  assert.deepStrictEqual(s.final.map(r => r.id), ["pecky-1", "firmy-2", "pecky-2", "firmy-3", "firmy-4", "firmy-5"]);
  const t = s.final[0];
  assert.deepStrictEqual(t.telefony, ["321 111 111", "321 222 222"]);
  assert.deepStrictEqual(t.slouceno, ["firmy-1"]);
  assert.strictEqual(t.zdroj, "katalog firem pecky.cz; Firmy.cz");
});

test("víkend: pátek až neděle, o víkendu ten probíhající; skončené akce na stránce nejsou", () => {
  const { vikend } = require("./akce.js");
  const akce = [
    { id: "vystava", nazev: "Výstava", zacatek: "2026-11-18T12:00", konec: "2027-01-02T18:00", obec: "Pečky" },
    { id: "patek", nazev: "Novoroční pochod", zacatek: "2027-01-01T10:00", obec: "Pečky" },
    { id: "nedele", nazev: "Koncert", zacatek: "2027-01-03T17:00", obec: "Plaňany" },
    { id: "pondeli", nazev: "Kurz", zacatek: "2027-01-04T18:00", obec: "Pečky" }];
  const id = v => v.map(a => a.id);
  const st = vikend(akce, "2026-12-30");                    // středa
  assert.deepStrictEqual([st.pa, st.ne], ["2027-01-01", "2027-01-03"]);
  assert.deepStrictEqual(id(st.pecky), ["vystava", "patek"]);
  assert.deepStrictEqual(id(st.okoli), ["nedele"]);
  assert.strictEqual(vikend(akce, "2027-01-01").pa, "2027-01-01");      // v pátek už je to tento víkend
  assert.deepStrictEqual(id(vikend(akce, "2027-01-02").pecky), ["vystava"]);   // sobota: páteční pochod skončil
  const ne = vikend(akce, "2027-01-03");
  assert.deepStrictEqual([ne.pa, id(ne.pecky), id(ne.okoli)], ["2027-01-01", [], ["nedele"]]);
  assert.deepStrictEqual([vikend(akce, "2027-01-04").pa, vikend(akce, "2027-01-04").ne], ["2027-01-08", "2027-01-10"]);   // v pondělí další víkend
});

test("kroužky: data projdou kontrolou, poznámky nejdou na web a hledání je najde", () => {
  const { slozKrouzky } = require("./krouzky.js");
  const podniky = [{ id: "pecky-1" }];
  const a = { id: "sokol-predskolaci", nazev: "Předškoláci", poradatel: "Sokol Pečky", podnik: "pecky-1", komu: "deti", pro: "děti 4–6 let", misto: "sokolovna",
    terminy: [{ dny: ["po"], od: "17:00", do: "18:00" }], zdroj: "sokolpecky.cz", zkontrolovano: "2026-12-30", _duvod: "telefon cvičitelky nepřepisuji" };
  const b = { ...a, id: "sokol-badminton", nazev: "Badminton", komu: "dospeli", pro: "dospělí", terminy: [{ dny: ["st"], od: "19:30", do: "" }] };
  const k = slozKrouzky({ obdobi: "školní rok 2026/2027", aktivity: [a, b] }, podniky);
  assert.ok(!JSON.stringify(k).includes("_duvod"));
  assert.throws(() => slozKrouzky({ aktivity: [{ ...a, terminy: [{ dny: ["pondělí"], od: "17:00" }] }] }, podniky), /termín/);
  assert.throws(() => slozKrouzky({ aktivity: [{ ...a, podnik: "neni" }] }, podniky), /neznámý podnik/);
  assert.throws(() => slozKrouzky({ aktivity: [{ ...a, zdroj: "" }] }, podniky), /zdroj/);
  assert.throws(() => slozKrouzky({ aktivity: [a, a] }, podniky), /stejné id/);
  // věk pro filtr na stránce: termín přebíjí aktivitu, bez čísla rozhoduje komu
  const { vek, vekText } = require("./krouzky.js");
  assert.deepStrictEqual([vekText({ vekOd: 6, vekDo: 11 }), vekText({ vekOd: 1, vekDo: 3 }), vekText({ vekOd: 16 }, { vekOd: 55 }), vekText({ vekOd: 4, vekDo: 17 }, { vekOd: 8, vekDo: 12, skupina: "ročníky 2015–2018" }), vekText({ vekOd: 5, vekDo: 10 }, { vekOd: 6, vekDo: 7, skupina: "1. třída ZŠ (6–7 let)" }), vekText({}, { vekDo: 17 }), vekText({}, { vekOd: 18 }), vekText({})],
    ["6–11 let", "1–3 roky", "od 55 let", "", "", "", "", ""]);
  assert.deepStrictEqual([vek(a), vek(b), vek({ komu: "vsichni", vekOd: 11 }, { vekOd: 55 }), vek({ komu: "vsichni" }, { vekDo: 17 })], [[0, 17], [18, 99], [55, 99], [0, 17]]);
  assert.throws(() => slozKrouzky({ aktivity: [{ ...a, vekOd: 8, vekDo: 6 }] }, podniky), /věk od/);
  assert.throws(() => slozKrouzky({ aktivity: [{ ...a, vekOd: "6" }] }, podniky), /vekOd/);
  const d = { poruchy: [], oznameni: [], svoz: "", krouzky: k.aktivity, akce: [], podniky: [], vylety: [] };
  const najde = q => (L.hledej(q, d, "2026-12-30").find(x => x[0] === "krouzky") || [0, []])[1].map(x => x.nazev);
  assert.deepStrictEqual(najde("děti"), ["Předškoláci"]);          // „S dětmi“ nenabídne badminton dospělých
  assert.deepStrictEqual(najde("kroužky"), ["Předškoláci", "Badminton"]);
  assert.deepStrictEqual(najde("badminton"), ["Badminton"]);
  assert.deepStrictEqual(najde("zubař"), []);
});
