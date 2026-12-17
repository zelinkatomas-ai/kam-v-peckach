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
