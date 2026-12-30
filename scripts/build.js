// Vygeneruje docs/data.js, docs/akce.js a docs/vylety.js z JSON v data/. Složka docs/ je celý veřejný web
// (prohlížeč nedovolí fetch() lokálního JSON souboru).
//
// Použití:  node scripts/build.js
const fs = require("fs");
const path = require("path");
const buildPages = require("./build-pages.js");
const src = path.join(__dirname, "..", "data", "podniky.json");
const out = path.join(__dirname, "..", "docs", "data.js");
const data = JSON.parse(fs.readFileSync(src, "utf8"));
// slug pro adresu statické stránky podniku (/podnik/<slug>/); doplní ho buildPages níže, proto se data.js zapisuje až potom
fs.writeFileSync(out, "// Generováno skriptem scripts/build.js z data/podniky.json – neupravovat ručně.\nwindow.PECKY_DATA = " + JSON.stringify(data) + ";\n", "utf8");
console.log(`data.js: ${data.podniky.length} záznamů, ${(fs.statSync(out).size / 1024).toFixed(0)} kB`);

// akce.js z data/akce.json (plní scripts/crawl-akce.js)
const akceSrc = path.join(__dirname, "..", "data", "akce.json");
const akceOut = path.join(__dirname, "..", "docs", "akce.js");
const { slozAkce, keKontrole } = require("./akce.js");
const stazene = fs.existsSync(akceSrc) ? JSON.parse(fs.readFileSync(akceSrc, "utf8")) : { aktualizovano: "", akce: [] };
// ručně ověřené akce a úpravy stažených (zrušení, oprava) z data/akce-rucni.json
const rucniSrc = path.join(__dirname, "..", "data", "akce-rucni.json");
const rucni = fs.existsSync(rucniSrc) ? JSON.parse(fs.readFileSync(rucniSrc, "utf8")) : {};
const akce = { aktualizovano: stazene.aktualizovano, akce: slozAkce(stazene.akce, rucni, data.podniky) };
fs.writeFileSync(akceOut, "// Generováno skriptem scripts/build.js z data/akce.json a data/akce-rucni.json – neupravovat ručně.\nwindow.PECKY_AKCE = " + JSON.stringify(akce) + ";\n", "utf8");
console.log(`akce.js: ${akce.akce.length} akcí, z toho ${(rucni.akce || []).length} ručních`);

// vylety.js z data/vylety.json (ručně udržovaný seznam míst)
const vylSrc = path.join(__dirname, "..", "data", "vylety.json");
const vylOut = path.join(__dirname, "..", "docs", "vylety.js");
const vyl = fs.existsSync(vylSrc) ? JSON.parse(fs.readFileSync(vylSrc, "utf8")) : { mista: [] };
fs.writeFileSync(vylOut, "// Generováno skriptem scripts/build.js z data/vylety.json – neupravovat ručně.\nwindow.PECKY_VYLETY = " + JSON.stringify(vyl) + ";\n", "utf8");
console.log(`vylety.js: ${vyl.mista.length} míst`);

// praktické informace: svoz odpadu (spočítané dny + .ics kalendáře), sběrný dvůr, poruchy, oznámení města
const buildPrakticke = require("./build-prakticke.js");
const prSrc = path.join(__dirname, "..", "data", "prakticke.json");
const ozSrc = path.join(__dirname, "..", "data", "oznameni.json");
const prakticke = fs.existsSync(prSrc) ? buildPrakticke(JSON.parse(fs.readFileSync(prSrc, "utf8")), fs.existsSync(ozSrc) ? JSON.parse(fs.readFileSync(ozSrc, "utf8")) : null) : null;

// kroužky a sport z data/krouzky.json (ručně, podle rozvrhů zveřejněných oddíly)
const krSrc = path.join(__dirname, "..", "data", "krouzky.json");
const krouzky = fs.existsSync(krSrc) ? require("./krouzky.js").slozKrouzky(JSON.parse(fs.readFileSync(krSrc, "utf8")), data.podniky) : null;
if (krouzky) fs.writeFileSync(path.join(__dirname, "..", "docs", "krouzky.js"), "// Generováno skriptem scripts/build.js z data/krouzky.json – neupravovat ručně.\nwindow.PECKY_KROUZKY = " + JSON.stringify(krouzky) + ";\n", "utf8");
console.log(`krouzky.js: ${krouzky ? krouzky.aktivity.length : 0} aktivit`);

// statické podstránky pro vyhledávače + sitemap; doplní podnikům slug, proto se data.js přepíše znovu
const pages = buildPages(data, akce, vyl, prakticke, krouzky);
fs.writeFileSync(out, "// Generováno skriptem scripts/build.js z data/podniky.json – neupravovat ručně.\nwindow.PECKY_DATA = " + JSON.stringify(data) + ";\n", "utf8");
console.log(`podstránky: ${pages.pages} adres v sitemap.xml`);

// co má zkontrolovat člověk: do konzole a v GitHub Actions i do souhrnu běhu
const { praha } = require("../docs/logika.js");
const kontrola = keKontrole({ akce: akce.akce, aktualizovano: akce.aktualizovano, oznameni: prakticke ? prakticke.oznameni.polozky : [], podniky: data.podniky, rucni }, praha().iso);
if (krouzky && krouzky.platiDo && krouzky.platiDo < praha().iso) kontrola.push(`Rozvrhy kroužků (${krouzky.obdobi}) platily do ${krouzky.platiDo}, je čas je projít znovu.`);
console.log(kontrola.length ? "Ke kontrole:\n" + kontrola.map(x => "  - " + x).join("\n") : "Ke kontrole: nic.");
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, "### Ke kontrole\n" + (kontrola.map(x => "- " + x).join("\n") || "Nic.") + "\n");
