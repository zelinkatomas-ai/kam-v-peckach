// Malé kontroly rizikové logiky. Spuštění: node --test scripts/test.js
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");

test("svoz: pravidla dávají termíny z harmonogramu města 2026", () => {
  const { compute } = require("./build-prakticke.js");
  const d = compute(require("../data/prakticke.json").svoz);
  // namátkou z PDF města: sever komunál pondělí sudé týdny, v létě týdně; plast první pátek
  assert.deepStrictEqual(d.sever.komunal.filter(x => x.startsWith("2026-01")), ["2026-01-05", "2026-01-19"]);
  assert.ok(d.sever.komunal.includes("2026-07-06") && d.sever.komunal.includes("2026-07-13"));
  assert.deepStrictEqual(d.jih.komunal.filter(x => x.startsWith("2026-03")), ["2026-03-03", "2026-03-17", "2026-03-31"]);
  assert.strictEqual(d.sever.plast[0], "2026-01-02");
  assert.ok(d.sever.bio.includes("2026-12-01") && !d.sever.bio.includes("2026-12-08"));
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
});

test("aplikace: jméno L patří mapě (Leaflet), logika se jmenuje LG", () => {
  // 30. 12. 2026 přestala fungovat mapa, protože `const L` v aplikaci překrylo knihovnu Leaflet
  const html = fs.readFileSync(path.join(__dirname, "..", "docs", "index.html"), "utf8");
  assert.ok(!/\b(const|let|var)\s+L\s*=/.test(html));
  assert.ok(html.includes("const LG = window.PECKY_LOGIKA;"));
});
