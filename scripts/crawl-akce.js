// Stáhne akce z kalendáře Pečeckého regionu, z aktualit a z kalendáře událostí města Pečky do data/akce.json.
// Spouští se denně (GitHub Actions, .github/workflows/akce.yml) nebo ručně:
//   node scripts/crawl-akce.js
// Dříve stažené akce, které ještě neskončily, zůstávají v souboru i když už na zdroji nejsou.
const fs = require("fs");
const path = require("path");
const OUT = path.join(__dirname, "..", "data", "akce.json");
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/128.0 Safari/537.36";
const REGION = "https://www.pececkyregion.cz";
const MESTO = "https://pecky.cz";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const dec = s => (s || "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)).replace(/\s+/g, " ").trim();
const strip = h => dec((h || "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|li|h\d)>/gi, "\n").replace(/<[^>]+>/g, " ")).trim();
const paras = h => (h || "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|li|h\d)>/gi, "\n").replace(/<[^>]+>/g, " ").split("\n").map(x => dec(x)).filter(Boolean);
let n = 0;
async function get(url) {
  let proc = "";
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "cs" } }); n++; if (r.ok) { await sleep(url.startsWith(REGION) ? 3000 : 400); return (await r.text()).replace(/\r?\n/g, " "); } if (r.status === 404) return ""; proc = "HTTP " + r.status; } catch (e) { proc = (e.cause && e.cause.code) || e.message; }
    if (i < 2) await sleep([2000, 15000][i]);   // druhá pauza delší, krátký výpadek zdroje nemá shodit celý běh
  }
  console.error(`nestaženo po 3 pokusech: ${url} (${proc})`);   // bez důvodu v logu se výpadek nedá dohledat
  return "";
}
// "13. 9. 2026 17:00" / "13. 9. 2026" -> "2026-09-13T17:00" / "2026-09-13"
function czDate(s) {
  const m = (s || "").match(/(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})(?:\s+(\d{1,2})[:.](\d{2}))?/);
  if (!m) return null;
  const d = `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  return m[4] ? `${d}T${m[4].padStart(2, "0")}:${m[5]}` : d;
}
const obecZ = venue => { const p = (venue || "").split(",").map(x => x.trim()); return p.length > 1 ? p[p.length - 1] : ""; };

// ---------- Pečecký region ----------
async function region() {
  const out = [];
  for (let page = 1; page <= 20; page++) {
    const html = await get(`${REGION}/aktuality/kalendar-akci/${page > 1 ? "?page=" + page : ""}`);
    const items = html.split('<div class="event-action__item').slice(1);
    if (!items.length) break;
    let nove = 0;
    for (const it of items) {
      const id = (it.match(/id="event-(\d+)"/) || [])[1];
      const href = (it.match(/<a class="event-action__link[^"]*" href="([^"]*)"/) || [])[1];
      if (!id || !href || out.some(x => x.id === "region-" + id)) continue;
      nove++;
      const g = re => dec((it.match(re) || [])[1]);
      out.push({
        id: "region-" + id, url: REGION + href,
        nazev: g(/<h[1-6] class="event-action__heading">([^<]*)<\/h[1-6]>/),   // úroveň nadpisu se mění (2026-12-11 z h3 na h2)
        zacatekText: g(/event-action__row-body--date-start">([^<]*)</),
        misto: g(/event-action__row-body--venue">([^<]*)</),
        kategorie: [...it.matchAll(/<span class="event-action__label">([^<]*)<\/span>/g)].map(m => dec(m[1])),
        obrazek: (it.match(/<img class="event-action__img" src="([^"]*)"/) || [])[1] || ""
      });
    }
    console.log(`region strana ${page}: ${items.length} akcí, ${nove} nových`);
    if (!nove) break;   // stránkování za koncem vrací poslední stranu znovu
  }
  // Akce bez názvu znamenají změnu HTML. Od 11. do 27. 12. 2026 se tak publikovaly karty bez názvu (D-022).
  const bezNazvu = out.filter(e => !e.nazev).length;
  if (bezNazvu > out.length / 2) throw new Error(`pececkyregion.cz: ${bezNazvu} z ${out.length} akcí bez názvu – změnilo se HTML kalendáře`);
  for (const e of out) {
    const html = await get(e.url);
    const body = (html.match(/<div class="module_content event-detail[\s\S]*?<div class="event-detail__content">([\s\S]*?)(Podrobnosti o vložení záznamu|<footer|$)/) || [])[1] || "";
    const gcal = (html.match(/href="(https:\/\/(?:www\.)?google\.com\/calendar\/[^"]*)"/) || [])[1] || "";
    const dates = (gcal.match(/dates=(\d{8}T\d{6})\/(\d{8}T\d{6})/) || []);
    const iso = s => s ? `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}T${s.slice(9, 11)}:${s.slice(11, 13)}` : null;
    const konecText = (body.match(/Konec[^<]*<\/span>[\s\S]*?event-action__row-body[^>]*>([^<]*)</) || [])[1];
    const lead = body.split(/Další informace/)[1] || body;
    const ps = paras(lead).filter(p => !/^(Přidat do Google kalendáře|Zdroj:|Vhodné pro|Kategorie|Místo konání|Začátek|Konec|Domácí zápasy)/.test(p) && p.length > 15);
    const zdrojObec = (html.match(/event-action-data__source-link"[^>]*>\s*([^<]{2,40}?)\s*</) || [])[1];
    e.zacatek = czDate(e.zacatekText) || iso(dates[1]);
    e.konec = czDate(konecText) || iso(dates[2]) || null;
    if (e.konec && e.zacatek && e.konec <= e.zacatek) e.konec = null;
    e.obec = (obecZ(e.misto) || dec(zdrojObec || "")).replace(/^(Obec|Město|Městys|OÚ|MÚ)\s+/i, "");
    if (e.obec && e.misto.endsWith(", " + e.obec)) e.misto = e.misto.slice(0, -(e.obec.length + 2));
    e.popis = ps.slice(0, 3).join(" ").slice(0, 600);
    e.vhodne = [...body.matchAll(/event-action__label[^>]*>([^<]*)</g)].map(m => dec(m[1])).filter(x => !e.kategorie.includes(x));
    e.zdroj = "Pečecký region";
    delete e.zacatekText;
  }
  return out.filter(e => e.zacatek && e.nazev);
}

// ---------- aktuality města ----------
// Vrací akce (aktuality s blokem „Událost“) a zároveň plní `oznameni` (uzavírky, odstávky, poruchy podle klíčových slov).
const OZNAMENI_OUT = path.join(__dirname, "..", "data", "oznameni.json");
const KLICOVA = (() => { try { return require("../data/prakticke.json").oznameniKlicovaSlova || []; } catch (e) { return ["uzavírka", "odstávka", "porucha", "výpadek"]; } })();
const oznameni = [];
let aktualitMesta = 0;
async function mesto() {
  const home = await get(MESTO + "/");
  const zUvodu = [...new Set([...home.matchAll(/href="(\/default\/report\/(\d+)_[^"]*)"/g)].map(m => m[1]))];
  aktualitMesta = zUvodu.length;
  // Kalendář událostí města (pecky.cz/default/events) jsou tytéž aktuality s blokem „Událost“, ale i ty, které už
  // z úvodní stránky zmizely. Bere se z něj jen seznam odkazů, podrobnosti se čtou ze stránky aktuality (D-023).
  const od = Math.floor(Date.now() / 1000) - 2 * 86400;
  let kalendar;
  try { kalendar = JSON.parse(await get(`${MESTO}/default/events?do=eventCalendar-getEvents&start=${od}&end=${od + 400 * 86400}`)); } catch (e) { }
  if (!Array.isArray(kalendar)) throw new Error("kalendář pecky.cz nevrátil seznam událostí – výpadek, nebo se změnilo jeho rozhraní");
  const limit = new Date(od * 1000).toISOString().slice(0, 10);
  const zKalendare = kalendar.filter(e => (e.end || e.start || "").slice(0, 10) >= limit)   // rozhraní vrací i pár starých akcí mimo rozsah
    .map(e => ((e.url || "").match(/^https:\/\/pecky\.cz(\/default\/report\/\d+_[^?#]*)/) || [])[1]).filter(Boolean);
  const links = [...new Set([...zUvodu, ...zKalendare])];
  const out = [];
  for (const href of links) {
    const html = await get(MESTO + href);
    const id = href.match(/report\/(\d+)_/)[1];
    const g = re => dec((html.match(re) || [])[1]);
    const detail = ((html.match(/<section class="report-detail">([\s\S]*?)<\/section>/) || [])[1] || "").split(/>\s*Přílohy\s*</)[0].replace(/<[^>]*$/, "");
    const text = paras(detail).filter(p => !/^(Zveřejněno|Platí pro|Událost$|Začátek události|Konec události|Přílohy|Zobrazit|Stáhnout|\/)/.test(p) && !/\.(png|jpg|jpeg|pdf)$/i.test(p));
    const nazev = g(/<h1 class="title-subpages">([^<]*)<\/h1>/);
    const cistyText = text.join(" ").replace(/\u00ad/g, "").replace(/^(Zpravodaj|Úřední deska|Aktuality|Kontakty)\s+/, "").replace(/Platí pro:\s*(Celé město|Pečky|Velké Chvalovice)\s*/g, "").trim();
    const hay = (nazev + " " + cistyText).toLowerCase();
    if (KLICOVA.some(k => hay.includes(k.toLowerCase()))) {
      oznameni.push({ id: "mesto-" + id, nazev, url: MESTO + href, zverejneno: czDate(g(/Zveřejněno:\s*([^<]*)</)), platiPro: g(/Platí pro:\s*([^<]*)</), text: cistyText.slice(0, 700),
        od: czDate(g(/Začátek události:\s*([^<]*)</)), do: czDate(g(/Konec události:\s*([^<]*)</)), zdroj: "Město Pečky" });
    }
    if (!/Začátek události/.test(html)) continue;
    const img = (detail.match(/href="([^"]*\.(?:png|jpe?g))"/i) || [])[1] || "";
    out.push({
      id: "mesto-" + id, url: MESTO + href,
      nazev: g(/<h1 class="title-subpages">([^<]*)<\/h1>/),
      zacatek: czDate(g(/Začátek události:\s*([^<]*)</)),
      konec: czDate(g(/Konec události:\s*([^<]*)</)),
      misto: (g(/Platí pro:\s*([^<]*)</) || "").replace(/^Celé město$/, "Pečky"), obec: "Pečky",
      kategorie: [], popis: text.join(" ").slice(0, 600),
      obrazek: img ? (img.startsWith("http") ? img : MESTO + img) : "",
      zdroj: "Město Pečky", zverejneno: czDate(g(/Zveřejněno:\s*([^<]*)</))
    });
  }
  console.log(`město: ${zUvodu.length} aktualit z úvodní stránky, ${links.length - zUvodu.length} navíc z kalendáře (${zKalendare.length} v něm), ${out.length} s událostí`);
  return out.filter(e => e.zacatek);
}

(async () => {
  const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")).akce : [];
  const zRegionu = await region(), zMesta = await mesto();
  // Oba zdroje mají akce vždy. Nula znamená výpadek nebo změnu HTML: skončit chybou, ať workflow zčervená
  // a GitHub pošle e-mail. Dřív stažená data zůstávají beze změny.
  if (!zRegionu.length) throw new Error("pececkyregion.cz nevrátil žádnou akci – výpadek, nebo se změnila stránka kalendáře");
  if (!aktualitMesta) throw new Error("pecky.cz nevrátil žádnou aktualitu – výpadek, nebo se změnila úvodní stránka");
  const fresh = [...zRegionu, ...zMesta];
  const byId = new Map(prev.map(e => [e.id, e]));
  for (const e of fresh) byId.set(e.id, { ...(byId.get(e.id) || {}), ...e, videno: new Date().toISOString().slice(0, 10) });
  const limit = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);
  const akce = [...byId.values()].filter(e => e.nazev && (e.konec || e.zacatek).slice(0, 10) >= limit).sort((a, b) => a.zacatek.localeCompare(b.zacatek));
  fs.writeFileSync(OUT, JSON.stringify({ aktualizovano: new Date().toISOString().slice(0, 16).replace("T", " "), akce }, null, 1), "utf8");
  console.log(`hotovo: ${akce.length} akcí (${fresh.length} nově staženo, ${n} požadavků) -> ${OUT}`);

  // oznámení (uzavírky, odstávky, poruchy): dříve stažená držíme 45 dní od zveřejnění, nebo dokud trvají
  const prevOz = fs.existsSync(OZNAMENI_OUT) ? JSON.parse(fs.readFileSync(OZNAMENI_OUT, "utf8")).polozky : [];
  const ozById = new Map(prevOz.map(o => [o.id, o]));
  for (const o of oznameni) ozById.set(o.id, { ...(ozById.get(o.id) || {}), ...o, videno: new Date().toISOString().slice(0, 10) });
  const hranice = new Date(Date.now() - 45 * 86400000).toISOString().slice(0, 10);
  const polozky = [...ozById.values()].filter(o => ((o.do || o.zverejneno || "").slice(0, 10) >= hranice)).sort((a, b) => (b.zverejneno || "").localeCompare(a.zverejneno || ""));
  fs.writeFileSync(OZNAMENI_OUT, JSON.stringify({ aktualizovano: new Date().toISOString().slice(0, 16).replace("T", " "), polozky }, null, 1), "utf8");
  console.log(`oznámení: ${polozky.length} (${oznameni.length} nově nalezeno) -> ${OZNAMENI_OUT}`);
})().catch(e => { console.error(e); process.exit(1); });
