// Statické podstránky pro vyhledávače: kategorie, podkategorie, podniky, výlety, akce, sitemap, robots.
// Hlavní aplikace (docs/index.html) je jedna stránka bez odkazů, které by roboti mohli procházet,
// proto se tu z dat generují obyčejné HTML stránky s vlastní adresou, titulkem a strukturovanými daty.
// Volá se ze scripts/build.js.
const fs = require("fs");
const path = require("path");
const { stavOznameni, praha, plusDny, svatek, svatkyBezVyjimky } = require("../docs/logika.js");
const { vikend } = require("./akce.js");
const { vek, vekText, DNY: DNY_K } = require("./krouzky.js");

const DOCS = path.join(__dirname, "..", "docs");
const BASE = "https://kamvpeckach.cz";
const DAYS = ["po", "út", "st", "čt", "pá", "so", "ne"];
const DAY_NAME = { po: "Po", "út": "Út", st: "St", "čt": "Čt", "pá": "Pá", so: "So", ne: "Ne" };
const DAY_SCHEMA = { po: "Monday", "út": "Tuesday", st: "Wednesday", "čt": "Thursday", "pá": "Friday", so: "Saturday", ne: "Sunday" };

const slug = s => (s || "").toString().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const esc = s => (s || "").toString().replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const write = (rel, html) => { const f = path.join(DOCS, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html, "utf8"); };
// Prázdné jméno by znamenalo smazat celý docs/ (stane se, když záznamu chybí kategorie) – raději build shodit.
const clean = dir => { if (!dir) throw new Error("build-pages: prázdný název složky – některému záznamu chybí kategorie nebo má název bez písmen"); const f = path.join(DOCS, dir); if (fs.existsSync(f)) fs.rmSync(f, { recursive: true }); };

// Skloňování pro titulky: "Obchody v Pečkách", "Kadeřnictví v Pečkách"
const SEO_NAMES = {
  "Obchody": "Obchody", "Služby": "Služby a řemeslníci", "Restaurace a občerstvení": "Restaurace, hospody a občerstvení",
  "Auto-moto": "Autoservisy a auto-moto služby", "Zdravotnictví": "Lékaři, zubaři a lékárny", "Sport a volný čas": "Sport, spolky a volný čas",
  "Město a instituce": "Úřad, školy a instituce", "Firmy a výroba": "Firmy a výroba"
};

// výjimky z rozvrhu, které ještě neskončily; s plným datem, protože stránka se generuje jednou denně
const cz = iso => `${+iso.slice(8, 10)}. ${+iso.slice(5, 7)}. ${iso.slice(0, 4)}`;
const vyjimkyHtml = p => (p.vyjimky || []).filter(v => v.do >= praha().iso).map(v => `<p><strong>${v.od === v.do ? cz(v.od) : cz(v.od) + " – " + cz(v.do)}: ${v.otevreno === null ? "otevírací doba se liší" : (v.otevreno || []).length ? "otevřeno " + v.otevreno.map(s => s.join("–")).join(", ") : "zavřeno"}.</strong> ${esc(v.text || "")} <span class="muted">Zdroj: ${v.zdrojUrl ? `<a href="${esc(v.zdrojUrl)}" rel="noopener" target="_blank">${esc(v.zdroj)}</a>` : esc(v.zdroj || "")}${v.zkontrolovano ? ", ověřeno " + esc(v.zkontrolovano) : ""}.</span></p>`).join("");
const svatkyHtml = p => { const s = svatkyBezVyjimky(p, praha().iso, 14); return s.length ? `<p><strong>${s.map(x => `${cz(x.iso)} (${esc(x.nazev)})`).join(", ")}:</strong> na svátek nemáme otevírací dobu potvrzenou, běžný rozvrh platit nemusí.</p>` : ""; };
function hoursRows(h) {
  if (!h) return "";
  const rows = DAYS.filter(d => h[d] !== undefined).map(d => `<tr><th>${DAY_NAME[d]}</th><td>${h[d].length ? h[d].map(s => s.join("–")).join(", ") : "zavřeno"}</td></tr>`).join("");
  return rows ? `<table class="hours">${rows}</table>${h.pozn ? `<p class="muted">${esc(h.pozn)}</p>` : ""}` : "";
}
function hoursSchema(h) {
  if (!h) return undefined;
  const out = [];
  for (const d of DAYS) for (const [a, b] of (h[d] || [])) out.push({ "@type": "OpeningHoursSpecification", dayOfWeek: DAY_SCHEMA[d], opens: a.padStart(5, "0"), closes: b.padStart(5, "0") });
  return out.length ? out : undefined;
}
const mapy = p => `https://mapy.cz/zakladni?q=${encodeURIComponent((p.adresa || p.nazev) + (/pe[čc]ky/i.test(p.adresa || "") ? "" : ", Pečky"))}`;

const CSS = `
:root{--bg:#F2F4F3;--surface:#fff;--ink:#172226;--muted:#5A6B70;--line:#D5DCDA;--accent:#1E6E63;--accent-ink:#fff;--accent-soft:#DDEDE9;--display:"Barlow Condensed","Arial Narrow",Arial,sans-serif;--body:"Source Sans 3","Segoe UI",Roboto,Arial,sans-serif}
@media (prefers-color-scheme:dark){:root{--bg:#121819;--surface:#1A2224;--ink:#E4EAE8;--muted:#93A3A7;--line:#2C383B;--accent:#5DBBA9;--accent-ink:#0F1A18;--accent-soft:#1F3634}}
*{box-sizing:border-box}html{color-scheme:light dark}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 var(--body)}
a{color:var(--accent);text-decoration:none;padding:2px 0}a:hover{text-decoration:underline}   /* svislé odsazení: dotykový cíl aspoň 24 px */
.wrap{max-width:900px;margin:0 auto;padding:0 20px}
header{border-bottom:1px solid var(--line);background:var(--surface)}header .wrap{display:flex;justify-content:space-between;align-items:baseline;gap:16px;flex-wrap:wrap;padding:16px 20px}
.brand{font:700 26px/1 var(--display);text-transform:uppercase;color:var(--ink)}.brand span{color:var(--accent)}
nav.crumbs{font-size:14px;color:var(--muted);margin:18px 0 6px}nav.crumbs a{color:var(--muted)}
h1{font:700 34px/1.1 var(--display);margin:0 0 6px;text-wrap:balance}h2{font:600 22px/1.1 var(--display);text-transform:uppercase;letter-spacing:.04em;margin:28px 0 10px;padding-bottom:6px;border-bottom:2px solid var(--ink)}
.lead{color:var(--muted);max-width:70ch;margin:0 0 18px}
.list{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px;margin:0;padding:0;list-style:none}
.card{background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:12px 14px}.card h3,.card h2{margin:0 0 4px;font:600 19px/1.15 var(--display)}.card h2{text-transform:none;letter-spacing:0;padding:0;border:0}   /* karta hned pod h1 má h2, ať úrovně nadpisů nepřeskakují */
.card .muted,.muted{color:var(--muted);font-size:14px}.card dl{margin:6px 0 0;font-size:15px}.card dd{margin:0}
dl.facts{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;margin:14px 0}dl.facts dt{color:var(--muted);font-size:13px;text-transform:uppercase;letter-spacing:.05em;padding-top:3px}dl.facts dd{margin:0;overflow-wrap:anywhere}
table.hours{border-collapse:collapse;font-variant-numeric:tabular-nums}table.hours th{text-align:left;padding:2px 12px 2px 0;font-weight:600}table.hours td{padding:2px 0;color:var(--muted)}
.btn{display:inline-block;border:1px solid var(--accent);color:var(--accent);border-radius:6px;padding:8px 14px;font:600 15px/1 var(--display);text-transform:uppercase;letter-spacing:.05em;margin:4px 8px 4px 0}
.btn.primary{background:var(--accent);color:var(--accent-ink)}
.links{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:15px}
footer{border-top:1px solid var(--line);color:var(--muted);font-size:14px;margin-top:40px}footer .wrap{padding:18px 20px 30px}
footer .cats{display:flex;flex-wrap:wrap;gap:6px 14px;margin:10px 0 0;padding:0;list-style:none}
`;

const CSS_KROUZKY = `.terminy{margin:6px 0;padding-left:18px}
.filtr{display:flex;flex-wrap:wrap;align-items:end;gap:10px 16px;margin:0 0 6px}.filtr[hidden]{display:none}.filtr label{display:grid;gap:2px;font-size:14px;color:var(--muted)}
.filtr select{font:16px/1.2 var(--body);color:var(--ink);background:var(--surface);border:1px solid var(--muted);border-radius:6px;padding:8px 10px;min-height:40px}
button.btn{background:none;cursor:pointer;margin:0}
.k-filtru{margin:0 0 6px;font-size:14.5px}.k-filtru a{display:inline-block;padding:3px 0}
details.den{border-bottom:1px solid var(--line)}details.den summary{cursor:pointer;padding:8px 0;font:600 19px/1.15 var(--display)}details.den summary small{font:400 14px/1 var(--body);color:var(--muted);margin-left:6px}
.rozvrh{list-style:none;margin:0 0 10px;padding:0}.rozvrh li{padding:5px 0;border-top:1px solid var(--line)}.rozvrh strong{display:inline-block;min-width:104px;font-variant-numeric:tabular-nums}
@media (max-width:640px){.rozvrh strong{min-width:92px}.rozvrh .uzke-ne{display:none}}   /* na mobilu jen jedno z dvojice pořadatel a místo, bez poznámky k času a bez věku u kroužků s vekJenSirsi */
`;

const SKRIPT_KROUZKY = `<script>
(function () {
  var f = document.getElementById("filtr"), stav = document.getElementById("filtr-stav"), karty = document.querySelectorAll("li.card[id^=k-]"), bez = document.querySelectorAll("li.card[data-kdo]:not([id])");
  var prehled = document.getElementById("po-dnech"), dnes = prehled.querySelector('details[data-den="' + ["ne", "po", "ut", "st", "ct", "pa", "so"][new Date().getDay()] + '"]');
  if (dnes) dnes.open = true;   // dnešek rozbalený
  f.hidden = false; prehled.querySelector(".k-filtru").hidden = false;   // filtr i odkaz na něj jen s JavaScriptem
  // výběr z adresy (?den=po&vek=6&poradatel=sokol-pecky), ať jde odkaz sdílet; neznámá hodnota se ignoruje
  var p = new URLSearchParams(location.search);
  ["den", "vek", "poradatel"].forEach(function (n) { f[n].value = p.get(n) || ""; if (f[n].selectedIndex < 0) f[n].value = ""; });
  function pouzij() {
    var den = f.den.value, vek = +f.vek.value, kdo = f.poradatel.value, n = 0, b = 0;
    var sedi = function (t) { return (!den || t.dataset.dny.split(" ").indexOf(den) > -1) && (!vek || (vek === 18 ? +t.dataset.do >= 18 : +t.dataset.od <= vek && vek <= +t.dataset.do)); };
    karty.forEach(function (c) {
      var ok = 0;
      c.querySelectorAll(".terminy li").forEach(function (t) {
        var v = sedi(t);
        t.hidden = !v; if (v) ok++;
      });
      if (kdo && c.dataset.kdo !== kdo) ok = 0;
      c.hidden = !ok; if (ok) n++;
    });
    bez.forEach(function (c) { c.hidden = !!kdo && c.dataset.kdo !== kdo; if (!c.hidden) b++; });   // karty bez rozvrhu se řídí jen pořadatelem
    prehled.querySelectorAll("li").forEach(function (t) { t.hidden = !sedi(t) || (!!kdo && t.dataset.kdo !== kdo); });
    prehled.querySelectorAll("details").forEach(function (d) {
      var k = d.querySelectorAll("li:not([hidden])").length;   // počet u dne odpovídá tomu, co filtr nechal
      d.hidden = !k; d.querySelector("[data-pocet]").textContent = k + (k === 1 ? " termín" : k < 5 ? " termíny" : " termínů");
      if (den && k) d.open = true;
    });
    if (!den && !vek && !kdo) prehled.querySelectorAll("details").forEach(function (d) { d.open = d === dnes; });   // po zrušení filtru zůstane rozbalený jen dnešek
    prehled.hidden = !prehled.querySelector("li:not([hidden])");
    document.querySelectorAll("[data-skupina]").forEach(function (s) { s.hidden = !s.querySelector("li.card:not([hidden])"); });
    stav.textContent = den || vek || kdo ? (n ? "Zobrazeno " + n + " z " + karty.length + " kroužků, u každého jen vyhovující termíny." : kdo && b ? "Kroužek s rozvrhem tomu nevyhovuje žádný. Níže je pořadatel, který časy nezveřejnil." : "Tomu nevyhovuje žádný kroužek.") : "";
    var q = new URLSearchParams(); if (den) q.set("den", den); if (vek) q.set("vek", vek); if (kdo) q.set("poradatel", kdo);
    history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : "") + location.hash);
  }
  f.addEventListener("change", pouzij);
  f.addEventListener("reset", function () { setTimeout(pouzij); });
  pouzij();
})();
</script>`;

function page({ title, description, canonical, body, jsonld, crumbs, css = "" }) {
  const crumbHtml = crumbs && crumbs.length ? `<nav class="crumbs" aria-label="Drobečková navigace">${crumbs.map(c => c.href ? `<a href="${c.href}">${esc(c.text)}</a>` : esc(c.text)).join(" › ")}</nav>` : "";
  return `<!doctype html>
<html lang="cs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canonical}"><meta property="og:type" content="website"><meta property="og:locale" content="cs_CZ">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Source+Sans+3:wght@400;600&display=swap">
<style>${CSS}${css}</style>
${[jsonld, crumbs && crumbs.length > 1 && { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.text, item: c.href ? BASE + c.href : canonical })) }].filter(Boolean).map(j => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, "\\u003c")}</script>`).join("\n")}
</head>
<body>
<header><div class="wrap"><a class="brand" href="/">Kam v <span>Pečkách</span></a><nav class="links"><a href="/">Podniky</a><a href="/?akce">Akce</a><a href="/?vylety">Výlety</a><a href="/?prakticke">Praktické</a></nav></div></header>
<main class="wrap">${crumbHtml}${body}</main>
<footer><div class="wrap"><p>Kam v Pečkách je nezávislý katalog podniků, služeb, akcí a výletů pro město Pečky a okolí. Údaje pocházejí z webu města, Firmy.cz a od samotných podniků. Chybu nebo chybějící podnik nahlaste přímo <a href="/">v katalogu</a>.</p>%%CATS%%</div></footer>
</body>
</html>`;
}

function businessCard(p) {
  const tel = (p.telefony || []).map(t => `<a href="tel:${t.replace(/\s+/g, "")}">${esc(t)}</a>`).join(", ");
  return `<li class="card"><h2><a href="/podnik/${p.slug}/">${esc(p.nazev)}</a></h2>
  <div class="muted">${esc((p.podkategorie || []).join(", "))}</div>
  ${p.adresa ? `<div>${esc(p.adresa)}</div>` : ""}
  ${tel ? `<div>${tel}</div>` : ""}
</li>`;
}

function businessPage(p, cats) {
  const title = `${p.nazev} – Pečky | Kam v Pečkách`;
  const bits = [p.podkategorie.join(", "), p.adresa, p.telefony[0] && "tel. " + p.telefony[0], p.otevreno && "otevírací doba"].filter(Boolean);
  const description = `${p.nazev}: ${bits.join(", ")}. Kontakty a otevírací doba v katalogu Kam v Pečkách.`;
  const canonical = `${BASE}/podnik/${p.slug}/`;
  const catSlug = slug(p.kategorie);
  const facts = [
    p.adresa && `<dt>Adresa</dt><dd>${esc(p.adresa)}${p.psc ? ", " + esc(p.psc) : ""} · <a href="${mapy(p)}" rel="noopener" target="_blank">mapa</a></dd>`,
    p.telefony.length && `<dt>Telefon</dt><dd>${p.telefony.map(t => `<a href="tel:${t.replace(/\s+/g, "")}">${esc(t)}</a>`).join(", ")}</dd>`,
    p.email && `<dt>E-mail</dt><dd><a href="mailto:${esc(p.email)}">${esc(p.email)}</a></dd>`,
    p.web && `<dt>Web</dt><dd><a href="${esc(p.web)}" rel="noopener" target="_blank">${esc(p.web.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""))}</a></dd>`,
    p.kontakt && `<dt>Kontakt</dt><dd>${esc(p.kontakt)}</dd>`,
    p.ico && `<dt>IČ</dt><dd>${esc(p.ico)}</dd>`
  ].filter(Boolean).join("");
  const jsonld = {
    "@context": "https://schema.org", "@type": "LocalBusiness", name: p.nazev, url: canonical,
    description: p.popis || undefined, telephone: p.telefony[0] || undefined, email: p.email || undefined,
    address: p.adresa ? { "@type": "PostalAddress", streetAddress: p.adresa.split(",")[0], addressLocality: "Pečky", postalCode: (p.psc || "289 11").replace(" ", ""), addressCountry: "CZ" } : undefined,
    geo: p.gps ? { "@type": "GeoCoordinates", latitude: p.gps[0], longitude: p.gps[1] } : undefined,
    openingHoursSpecification: hoursSchema(p.otevreno), sameAs: [p.web, p.firmyUrl].filter(Boolean)
  };
  const body = `<h1>${esc(p.nazev)}</h1>
<p class="lead">${esc(p.podkategorie.join(", "))} · <a href="/${catSlug}/">${esc(SEO_NAMES[p.kategorie] || p.kategorie)} v Pečkách</a></p>
${p.popis ? `<p>${esc(p.popis)}</p>` : ""}
<dl class="facts">${facts}</dl>
${p.otevreno ? `<h2>Otevírací doba</h2>${vyjimkyHtml(p)}${svatkyHtml(p)}${hoursRows(p.otevreno)}` : `${vyjimkyHtml(p)}<p class="muted">Otevírací dobu zatím neznáme. Pokud ji víte, nahlaste ji v katalogu.</p>`}
<p><a class="btn primary" href="/#p${esc(p.id)}">Otevřít v katalogu</a><a class="btn" href="${mapy(p)}" rel="noopener" target="_blank">Ukázat na mapě</a></p>
<p class="muted">Zdroj: ${esc(p.zdroj || "")}${p.zkontrolovano ? `, ověřeno ${esc(p.zkontrolovano)}` : ""}.</p>`;
  return page({ title, description, canonical, body, jsonld, crumbs: [{ text: "Kam v Pečkách", href: "/" }, { text: SEO_NAMES[p.kategorie] || p.kategorie, href: `/${catSlug}/` }, { text: p.nazev }] });
}

function listPage({ heading, lead, canonical, items, crumbs, extra }) {
  const title = `${heading} | Kam v Pečkách`;
  const names = items.slice(0, 6).map(p => p.nazev).join(", ");
  const description = `${heading}: ${items.length} ${items.length === 1 ? "záznam" : items.length < 5 ? "záznamy" : "záznamů"} s kontakty a otevírací dobou. ${names}${items.length > 6 ? " a další" : ""}.`;
  const jsonld = { "@context": "https://schema.org", "@type": "ItemList", name: heading, url: canonical, numberOfItems: items.length, itemListElement: items.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.nazev, url: `${BASE}/podnik/${p.slug}/` })) };
  const body = `<h1>${esc(heading)}</h1><p class="lead">${esc(lead)}</p>${extra || ""}<ul class="list">${items.map(businessCard).join("")}</ul>`;
  return page({ title, description, canonical, body, jsonld, crumbs });
}

// Když některý druh odpadu nemá žádný další termín, vrátí větu pro čtenáře; jinak "".
// Harmonogram na další rok město vydává až koncem roku, do té doby nemáme co ukázat (audit A-04).
function svozKonci(sv, dnes) {
  const chybi = Object.values(sv.dny).some(z => Object.values(z).some(dny => !dny.some(d => d >= dnes)));
  return chybi ? `Harmonogram svozu na rok ${sv.rok + 1} město zatím nezveřejnilo. Termíny doplníme, jakmile vyjde.` : "";
}
module.exports = function buildPages(data, akce, vylety, prakticke, krouzky) {
  const podniky = data.podniky.filter(p => p.nazev);
  const used = new Set();
  for (const p of podniky) { let s = slug(p.nazev) || slug(p.id); while (used.has(s)) s += "-" + slug(p.id); used.add(s); p.slug = s; }
  const cats = data.kategorie.filter(k => podniky.some(p => p.kategorie === k));
  const catsFooter = `<ul class="cats">${cats.map(k => `<li><a href="/${slug(k)}/">${esc(SEO_NAMES[k] || k)}</a></li>`).join("")}<li><a href="/vylety/">Výlety</a></li><li><a href="/akce/">Akce</a></li><li><a href="/vikend/">Víkend</a></li><li><a href="/krouzky/">Kroužky a sport</a></li><li><a href="/prakticke/">Praktické</a></li></ul>`;
  const emit = (rel, html) => write(rel, html.replace("%%CATS%%", catsFooter));
  const urls = [{ loc: `${BASE}/`, priority: "1.0", changefreq: "daily" }];

  for (const k of cats) clean(slug(k));
  clean("podnik"); clean("vylety"); clean("akce"); clean("vikend");

  // kategorie + podkategorie
  for (const k of cats) {
    const items = podniky.filter(p => p.kategorie === k).sort((a, b) => a.nazev.localeCompare(b.nazev, "cs"));
    const subs = [...new Set(items.flatMap(p => p.podkategorie))].sort((a, b) => a.localeCompare(b, "cs"));
    const subLinks = `<p class="links">${subs.map(s => `<a href="/${slug(k)}/${slug(s)}/">${esc(s)} (${items.filter(p => p.podkategorie.includes(s)).length})</a>`).join("")}</p>`;
    const heading = `${SEO_NAMES[k] || k} v Pečkách`;
    emit(`${slug(k)}/index.html`, listPage({ heading, lead: `Všechny záznamy z kategorie ${k} v Pečkách a nejbližším okolí. Kliknutím otevřete detail s kontakty, otevírací dobou a mapou.`, canonical: `${BASE}/${slug(k)}/`, items, crumbs: [{ text: "Kam v Pečkách", href: "/" }, { text: heading }], extra: subLinks }));
    urls.push({ loc: `${BASE}/${slug(k)}/`, priority: "0.8", changefreq: "weekly" });
    for (const s of subs) {
      const sub = items.filter(p => p.podkategorie.includes(s));
      const h2 = `${s} – Pečky`;
      emit(`${slug(k)}/${slug(s)}/index.html`, listPage({ heading: h2, lead: `${s} v Pečkách a okolí: ${sub.length} ${sub.length === 1 ? "záznam" : sub.length < 5 ? "záznamy" : "záznamů"} s telefonem, adresou a otevírací dobou.`, canonical: `${BASE}/${slug(k)}/${slug(s)}/`, items: sub, crumbs: [{ text: "Kam v Pečkách", href: "/" }, { text: heading, href: `/${slug(k)}/` }, { text: s }] }));
      urls.push({ loc: `${BASE}/${slug(k)}/${slug(s)}/`, priority: "0.7", changefreq: "weekly" });
    }
  }
  // podniky
  for (const p of podniky) { emit(`podnik/${p.slug}/index.html`, businessPage(p, cats)); urls.push({ loc: `${BASE}/podnik/${p.slug}/`, priority: "0.6", changefreq: "monthly" }); }

  // výlety
  const mista = (vylety.mista || []);
  const vBody = `<h1>Výlety z Peček</h1><p class="lead">Kam se vydat z Peček pěšky, na kole nebo vlakem o jednu stanici dál: památky, příroda, stezky a rozhledny v okolí. Vzdálenosti jsou od nádraží Pečky.</p>
<ul class="list">${mista.map(m => `<li class="card"><h2>${esc(m.nazev)}</h2><div class="muted">${esc(m.obec)} · ${esc(m.kategorie)}</div><p>${esc(m.popis)}</p><div class="links">${m.wiki ? `<a href="${esc(m.wiki)}" rel="noopener" target="_blank">Wikipedie</a>` : ""}${m.web ? `<a href="${esc(m.web)}" rel="noopener" target="_blank">web</a>` : ""}<a href="https://mapy.cz/turisticka?q=${encodeURIComponent(m.nazev + ", " + m.obec)}" rel="noopener" target="_blank">Mapy.cz</a></div></li>`).join("")}</ul>
<p><a class="btn primary" href="/?vylety">Otevřít s mapou a filtry</a></p>`;
  emit("vylety/index.html", page({ title: "Výlety a zajímavosti v okolí Peček | Kam v Pečkách", description: `Tipy na výlet z Peček: ${mista.slice(0, 5).map(m => m.nazev).join(", ")} a další. Památky, příroda, stezky a rozhledny do 6 km od nádraží.`, canonical: `${BASE}/vylety/`, body: vBody, crumbs: [{ text: "Kam v Pečkách", href: "/" }, { text: "Výlety" }], jsonld: { "@context": "https://schema.org", "@type": "ItemList", name: "Výlety z Peček", itemListElement: mista.map((m, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "TouristAttraction", name: m.nazev, description: m.popis, geo: m.gps ? { "@type": "GeoCoordinates", latitude: m.gps[0], longitude: m.gps[1] } : undefined, url: m.wiki || m.web || undefined } })) } }));
  urls.push({ loc: `${BASE}/vylety/`, priority: "0.7", changefreq: "monthly" });

  // akce (nadcházející)
  const today = new Date().toISOString().slice(0, 10);
  const ak = (akce.akce || []).filter(a => (a.konec || a.zacatek).slice(0, 10) >= today).sort((a, b) => a.zacatek.localeCompare(b.zacatek));
  const fmt = a => { const d = new Date(a.zacatek.slice(0, 10) + "T12:00"); return `${d.getDate()}. ${d.getMonth() + 1}.${a.zacatek.length > 10 && !a.zacatek.endsWith("T00:00") ? " " + a.zacatek.slice(11) : ""}`; };
  const aBody = `<h1>Akce v Pečkách a okolí</h1><p class="lead">Nadcházející kulturní, sportovní a společenské akce v Pečkách, Ratenicích, Dobřichově, Plaňanech a dalších obcích Pečecka. Seznam se aktualizuje každý den.</p>
<ul class="list">${ak.map(a => `<li class="card"><h2>${a.zruseno ? "Zrušeno: " : ""}${a.url ? `<a href="${esc(a.url)}" rel="noopener" target="_blank">${esc(a.nazev)}</a>` : esc(a.nazev)}</h2><div><strong>${fmt(a)}</strong> · ${esc([a.misto, a.obec].filter((x, i, arr) => x && arr.indexOf(x) === i).join(", "))}</div>${a.popis ? `<p class="muted">${esc(a.popis.slice(0, 220))}</p>` : ""}</li>`).join("") || `<li class="card">Zatím žádné nadcházející akce.</li>`}</ul>
<p><a class="btn primary" href="/?akce">Otevřít kalendář s filtry</a></p>`;
  emit("akce/index.html", page({ title: "Akce v Pečkách a okolí | Kam v Pečkách", description: `Co se děje v Pečkách: ${ak.slice(0, 4).map(a => a.nazev).join(", ")}${ak.length > 4 ? " a další" : ""}. Kalendář akcí z Peček a okolních obcí, denně aktualizovaný.`, canonical: `${BASE}/akce/`, body: aBody, crumbs: [{ text: "Kam v Pečkách", href: "/" }, { text: "Akce" }], jsonld: { "@context": "https://schema.org", "@graph": ak.slice(0, 50).map(a => ({ "@type": "Event", name: a.nazev, startDate: a.zacatek, endDate: a.konec || undefined, url: a.url || undefined, description: a.popis || undefined, eventStatus: "https://schema.org/EventScheduled", location: { "@type": "Place", name: a.misto || a.obec, address: { "@type": "PostalAddress", addressLocality: a.obec || "Pečky", addressCountry: "CZ" } } })) } }));
  urls.push({ loc: `${BASE}/akce/`, priority: "0.9", changefreq: "daily" });

  // víkend: jedna stránka ke sdílení. Data jsou vypsaná celá, protože stránka vzniká jednou denně a „dnes“ by zestárlo.
  const dnes = praha().iso, V = vikend(akce.akce || [], dnes);
  const dm = iso => `${+iso.slice(8, 10)}. ${+iso.slice(5, 7)}.`;
  const DEN = ["neděle", "pondělí", "úterý", "středa", "čtvrtek", "pátek", "sobota"];
  const kdyV = a => { const d = a.zacatek.slice(0, 10); return d < V.pa ? (a.konec ? `probíhá do ${dm(a.konec)}` : "probíhá") : `${DEN[new Date(d + "T12:00:00Z").getUTCDay()]} ${dm(d)}${a.zacatek.length > 10 && !a.zacatek.endsWith("T00:00") ? " " + a.zacatek.slice(11) : ""}`; };
  const kartaV = a => `<li class="card"><h3>${a.zruseno ? "Zrušeno: " : ""}${a.url ? `<a href="${esc(a.url)}" rel="noopener" target="_blank">${esc(a.nazev)}</a>` : esc(a.nazev)}</h3><div><strong>${kdyV(a)}</strong> · ${esc([a.misto, a.obec].filter((x, i, arr) => x && arr.indexOf(x) === i).join(", "))}</div>${a.poznamka ? `<p>${esc(a.poznamka)}</p>` : ""}${a.popis ? `<p class="muted">${esc(a.popis.slice(0, 220))}</p>` : ""}<div class="muted">zdroj: ${esc(a.zdroj || "")}${a.overeno ? ", ověřeno " + esc(a.overeno) : ""}</div></li>`;
  const zmenyV = podniky.map(p => ({ p, v: (p.vyjimky || []).filter(v => v.od <= V.ne && v.do >= V.od) })).filter(x => x.v.length);
  const svV = [V.pa, plusDny(V.pa, 1), V.ne].filter(d => d >= V.od && svatek(d)).map(d => `${dm(d)} (${svatek(d)})`).join(", ");
  const rozsah = `${dm(V.pa)} – ${cz(V.ne)}`;
  const vBodyV = `<h1>Víkend v Pečkách ${rozsah}</h1><p class="lead">Od pátku ${dm(V.pa)} do neděle ${dm(V.ne)}: akce přímo v Pečkách, změny otevírací doby a co se koná v okolních obcích. Stránka se obnovuje každý den, další víkend na ní najdete od pondělí.</p>
<h2>V Pečkách</h2>${V.pecky.length ? `<ul class="list">${V.pecky.map(kartaV).join("")}</ul>` : `<p>Na tento víkend v Pečkách žádnou akci nemáme. Víte o nějaké? <a href="/?akce">Pošlete nám ji</a>.</p>`}
${zmenyV.length ? `<h2>Změny otevírací doby</h2><ul class="list">${zmenyV.map(x => `<li class="card"><h3><a href="/podnik/${x.p.slug}/">${esc(x.p.nazev)}</a></h3>${vyjimkyHtml({ vyjimky: x.v })}</li>`).join("")}</ul><p class="muted">Jen změny, které provozovatelé zveřejnili a my je ověřili.</p>` : ""}${svV ? `<p class="muted">Svátek: ${svV}. Kdo sváteční dobu nezveřejnil, u toho ji neznáme a běžný rozvrh platit nemusí.</p>` : ""}
${V.okoli.length ? `<h2>Kousek za Pečkami</h2><ul class="list">${V.okoli.map(kartaV).join("")}</ul>` : ""}
<p><a class="btn primary" href="/akce/">Všechny akce</a><a class="btn" href="/?akce">Poslat akci nebo změnu</a><a class="btn" href="/prakticke/">Svoz, uzavírky a poruchy</a></p>
<p class="muted">Akce z kalendáře Pečeckého regionu a aktualit města Pečky, staženo ${esc(akce.aktualizovano || "")}.</p>`;
  const vsechnyV = [...V.pecky, ...V.okoli];
  emit("vikend/index.html", page({ title: `Víkend v Pečkách ${rozsah} | Kam v Pečkách`, description: `Co se děje v Pečkách o víkendu ${rozsah}${V.pecky.length ? ": " + V.pecky.slice(0, 4).map(a => a.nazev).join(", ") : ""}. Akce ve městě a okolí a změny otevírací doby.`, canonical: `${BASE}/vikend/`, body: vBodyV, crumbs: [{ text: "Kam v Pečkách", href: "/" }, { text: "Víkend" }], jsonld: vsechnyV.length ? { "@context": "https://schema.org", "@graph": vsechnyV.map(a => ({ "@type": "Event", name: a.nazev, startDate: a.zacatek, endDate: a.konec || undefined, url: a.url || undefined, eventStatus: a.zruseno ? "https://schema.org/EventCancelled" : "https://schema.org/EventScheduled", location: { "@type": "Place", name: a.misto || a.obec, address: { "@type": "PostalAddress", addressLocality: a.obec || "Pečky", addressCountry: "CZ" } } })) } : undefined }));
  urls.push({ loc: `${BASE}/vikend/`, priority: "0.9", changefreq: "daily" });

  // kroužky a sport: rozvrhy, které oddíly samy zveřejnily (D-031)
  clean("krouzky");
  if (krouzky && krouzky.aktivity.length) {
    const slugPodniku = id => (podniky.find(p => p.id === id) || {}).slug;
    const zdrojK = x => `<div class="muted">zdroj: ${esc(x.zdroj)}, ověřeno ${esc(x.zkontrolovano)}</div>`;
    const odkazyK = x => `<div class="links">${x.url ? `<a href="${esc(x.url)}" rel="noopener" target="_blank">Podrobnosti a kontakt</a>` : ""}${slugPodniku(x.podnik) ? `<a href="/podnik/${slugPodniku(x.podnik)}/">${esc(x.poradatel)} v katalogu</a>` : ""}</div>`;
    const terminK = (t, k) => `<li data-dny="${t.dny.map(slug).join(" ")}" data-od="${vek(k, t)[0]}" data-do="${vek(k, t)[1]}"><strong>${t.dny.join(", ")} ${t.do ? `${t.od}–${t.do}` : `od ${t.od}`}</strong>${[t.skupina, t.pozn, t.misto].filter(Boolean).map(x => " · " + esc(x)).join("")}</li>`;
    const kartaK = k => `<li class="card" id="k-${esc(k.id)}" data-kdo="${slug(k.poradatel)}"><h3>${esc(k.nazev)}</h3><div class="muted">${esc([k.poradatel, k.misto].filter(Boolean).join(" · "))}</div>${k.pro ? `<div>${esc(k.pro)}</div>` : ""}<ul class="terminy">${k.terminy.map(t => terminK(t, k)).join("")}</ul>${k.nabor ? `<p><strong>Nábor:</strong> ${esc(k.nabor)}</p>` : ""}${k.pozn ? `<p class="muted">${esc(k.pozn)}</p>` : ""}${odkazyK(k)}${zdrojK(k)}</li>`;
    const skupinaK = (h, komu) => { const v = krouzky.aktivity.filter(k => k.komu === komu); return v.length ? `<section data-skupina><h2>${h}</h2><ul class="list">${v.map(kartaK).join("")}</ul></section>` : ""; };
    const DEN = { po: "pondělí", út: "úterý", st: "středa", čt: "čtvrtek", pá: "pátek", so: "sobota", ne: "neděle" };
    const roky = n => n === 1 ? "1 rok" : n < 5 ? `${n} roky` : `${n} let`;
    // formulář je bez skriptu skrytý, stránka pak ukazuje všechno
    const filtrK = `<form class="filtr" id="filtr" hidden><label>Den <select name="den"><option value="">kterýkoli</option>${DNY_K.filter(d => krouzky.aktivity.some(k => k.terminy.some(t => t.dny.includes(d)))).map(d => `<option value="${slug(d)}">${DEN[d]}</option>`).join("")}</select></label><label>Věk <select name="vek"><option value="">jakýkoli</option>${Array.from({ length: 17 }, (_, i) => `<option value="${i + 1}">${roky(i + 1)}</option>`).join("")}<option value="18">dospělí</option></select></label><label>Pořadatel <select name="poradatel"><option value="">kterýkoli</option>${[...new Set([...krouzky.aktivity, ...krouzky.bezRozvrhu].map(k => k.poradatel))].sort((a, b) => a.localeCompare(b, "cs")).map(p => `<option value="${slug(p)}">${esc(p)}</option>`).join("")}</select></label><button type="reset" class="btn">Zrušit filtr</button></form>
<p class="muted">Kde pořadatel věk neuvádí, bere se kroužek jako vhodný pro všechny děti, nebo pro všechny dospělé. Ročníky jsou přepočítané na věk ve ${esc(krouzky.obdobi.replace(/^školní rok/, "školním roce"))}. <strong id="filtr-stav" role="status"></strong></p>`;
    // přehled po dnech: každý termín jako řádek pod svým dnem, podle času; filtr ho skrývá stejně jako karty
    const minut = c => { const [h, m] = c.split(":"); return h * 60 + +m; };
    const terminu = n => n + (n === 1 ? " termín" : n < 5 ? " termíny" : " termínů");
    // na mobilu řádek ukáže místo; kde je místem jen adresa (má číslo popisné), ukáže pořadatele, ten řekne víc
    const jeAdresa = m => /\d/.test(m || "");
    const uzke = (skryt, x) => x ? `<span${skryt ? ' class="uzke-ne"' : ""}> · ${esc(x)}</span>` : "";
    const radkyDne = d => krouzky.aktivity.flatMap(k => k.terminy.filter(t => t.dny.includes(d)).map(t => ({ k, t }))).sort((a, b) => minut(a.t.od) - minut(b.t.od) || a.k.nazev.localeCompare(b.k.nazev, "cs"));
    const prehledK = `<section id="po-dnech"><h2>Přehled po dnech</h2><p class="k-filtru" hidden><a href="#filtr">Změnit den, věk nebo pořadatele</a></p>${DNY_K.map(d => [d, radkyDne(d)]).filter(([, r]) => r.length).map(([d, r]) => `<details class="den" data-den="${slug(d)}"><summary>${DEN[d][0].toUpperCase() + DEN[d].slice(1)} <small data-pocet>${terminu(r.length)}</small></summary><ul class="rozvrh">${r.map(({ k, t }) => `<li data-dny="${slug(d)}" data-od="${vek(k, t)[0]}" data-do="${vek(k, t)[1]}" data-kdo="${slug(k.poradatel)}"><strong>${t.do ? `${t.od}–${t.do}` : `od ${t.od}`}</strong> <a href="#k-${esc(k.id)}">${esc(k.nazev)}</a><span class="muted">${t.skupina ? " · " + esc(t.skupina) : ""}${uzke(k.vekJenSirsi, vekText(k, t))}${uzke(true, t.pozn)}${uzke(!jeAdresa(t.misto || k.misto), k.poradatel)}${uzke(jeAdresa(t.misto || k.misto), t.misto || k.misto)}</span></li>`).join("")}</ul></details>`).join("")}</section>`;
    const kBody = `<h1>Kroužky a sport v Pečkách</h1><p class="lead">Pravidelné kroužky, tréninky a cvičení podle rozvrhů, které pořadatelé sami zveřejnili, na ${esc(krouzky.obdobi)}. Kontakt, cenu a volná místa najdete na stránce pořadatele. Chybí tu váš kroužek nebo se změnil čas? <a href="/?akce">Pošlete nám to</a>.</p>
${filtrK}
${prehledK}
${skupinaK("Pro děti a mládež", "deti")}${skupinaK("Pro děti i dospělé", "vsichni")}${skupinaK("Pro dospělé", "dospeli")}
${krouzky.bezRozvrhu.length ? `<section data-skupina><h2>Bez zveřejněného rozvrhu</h2><ul class="list">${krouzky.bezRozvrhu.map(b => `<li class="card" data-kdo="${slug(b.poradatel)}"><h3>${esc(b.poradatel)}</h3><div>${esc(b.co)}</div>${b.pozn ? `<p class="muted">${esc(b.pozn)}</p>` : ""}${odkazyK(b)}${zdrojK(b)}</li>`).join("")}</ul></section>` : ""}
${SKRIPT_KROUZKY}`;
    emit("krouzky/index.html", page({ css: CSS_KROUZKY, title: "Kroužky a sport v Pečkách: kroužky a tréninky pro děti i dospělé | Kam v Pečkách", description: `Kroužky, kurzy a tréninky v Pečkách: ${krouzky.aktivity.slice(0, 6).map(k => k.nazev).join(", ")} a další. Dny, časy, věk a odkaz na pořadatele, ${krouzky.obdobi}.`, canonical: `${BASE}/krouzky/`, body: kBody, crumbs: [{ text: "Kam v Pečkách", href: "/" }, { text: "Kroužky a sport" }] }));
    urls.push({ loc: `${BASE}/krouzky/`, priority: "0.8", changefreq: "monthly" });
  }

  // praktické informace
  if (prakticke) {
    clean("prakticke");
    const sv = prakticke.svoz;
    const today = new Date().toISOString().slice(0, 10);
    const lim7 = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    const tyden = (akce.akce || []).filter(a => (a.konec || a.zacatek).slice(0, 10) >= today && a.zacatek.slice(0, 10) <= lim7).sort((a, b) => a.zacatek.localeCompare(b.zacatek));
    const fmtA = a => { const d = new Date(a.zacatek.slice(0, 10) + "T12:00"); return `${d.getDate()}. ${d.getMonth() + 1}.${a.zacatek.length > 10 && !a.zacatek.endsWith("T00:00") ? " " + a.zacatek.slice(11) : ""}`; };
    const nextOf = (z, dr) => (sv.dny[z][dr] || []).find(d => d >= today);
    const fmtD = d => d ? `${+d.slice(8, 10)}. ${+d.slice(5, 7)}.` : "–";
    const zoneRows = sv.zony.map(z => `<tr><th>${esc(z.nazev)}</th>${sv.druhy.map(dr => `<td>${fmtD(nextOf(z.id, dr.id))}</td>`).join("")}<td><a href="/svoz-${z.id}.ics">kalendář</a></td></tr>`).join("");
    const pravidla = sv.druhy.map(dr => `<li><strong>${esc(dr.nazev)}:</strong> ${esc([...new Set(dr.pravidla.map(r => r.popis))].join("; "))}${dr.popis ? ` (${esc(dr.popis)})` : ""}</li>`).join("");
    const oz = (prakticke.oznameni.polozky || []).filter(o => stavOznameni(o, today).aktualni).slice(0, 10).map(o => `<li class="card"><h3><a href="${esc(o.url)}" rel="noopener" target="_blank">${esc(o.nazev)}</a></h3><div class="muted">${o.od ? `od ${fmtD(o.od)}${o.do ? ` do ${fmtD(o.do)}` : ""} · ` : ""}zveřejněno ${fmtD(o.zverejneno)}</div><p class="muted">${esc(o.text.slice(0, 240))}</p></li>`).join("");
    const body = `<h1>Praktické Pečky</h1><p class="lead">Co se děje tento týden, kdy je svoz odpadu, aktuální uzavírky a odstávky, kam volat při poruše a kdo z lékařů má dnes otevřeno. Údaje mají vždy uvedený zdroj a datum ověření.</p>
<h2>Tento týden v Pečkách a okolí</h2>${tyden.length ? `<ul class="list">${tyden.slice(0, 8).map(a => `<li class="card"><h3>${a.url ? `<a href="${esc(a.url)}" rel="noopener" target="_blank">${esc(a.nazev)}</a>` : esc(a.nazev)}</h3><div><strong>${fmtA(a)}</strong> · ${esc([a.misto, a.obec].filter((x, i, arr) => x && arr.indexOf(x) === i).join(", "))}</div></li>`).join("")}</ul>` : `<p class="muted">V příštích sedmi dnech zatím nic nahlášeného.</p>`}<p><a class="btn" href="/akce/">Všechny akce</a></p>
<h2>Svoz odpadu ${sv.rok}: nejbližší termíny</h2>
<div style="overflow-x:auto"><table class="hours"><thead><tr><th>Zóna</th>${sv.druhy.map(dr => `<th>${esc(dr.nazev.split(" (")[0])}</th>`).join("")}<th></th></tr></thead><tbody>${zoneRows}</tbody></table></div>
${svozKonci(sv, today) ? `<p><strong>${esc(svozKonci(sv, today))}</strong></p>` : ""}<ul>${pravidla}</ul><p class="muted">${esc(sv.poznamka)} Zdroj: <a href="${esc(sv.zdrojUrl)}" rel="noopener" target="_blank">${esc(sv.zdroj)}</a>, ověřeno ${esc(sv.overeno)}.</p>
<p><a class="btn primary" href="/">Otevřít s výběrem zóny a připomínkami</a></p>
<h2>Aktuální uzavírky a odstávky</h2>${oz ? `<ul class="list">${oz}</ul>` : `<p class="muted">Město teď žádné omezení nehlásí.</p>`}<p class="muted">Z aktualit města Pečky, kontrolováno denně${prakticke.oznameni.aktualizovano ? `, naposledy ${esc(prakticke.oznameni.aktualizovano)}` : ""}.</p>
<h2>Poruchy a odstávky: kam volat</h2><ul class="list">${prakticke.poruchy.map(p => `<li class="card"><h3>${esc(p.co)}</h3><div>${esc(p.kdo)}</div><div><a href="tel:${p.telefon.replace(/\s+/g, "")}">${esc(p.telefon)}</a></div><p class="muted">${esc(p.pozn)}</p>${p.web ? `<a href="${esc(p.web)}" rel="noopener" target="_blank">web</a>` : ""}</li>`).join("")}</ul>
<p>Lékaři, lékárny a pohotovost s otevírací dobou: <a href="/zdravotnictvi/">Lékaři, zubaři a lékárny v Pečkách</a>.</p>`;
    emit("prakticke/index.html", page({ title: "Svoz odpadu, akce tento týden a poruchy v Pečkách | Kam v Pečkách", description: `Harmonogram svozu odpadu ${sv.rok} pro Pečky a Velké Chvalovice po zónách s kalendářem ke stažení, akce na tento týden, aktuální uzavírky a telefony na poruchy vody, elektřiny a plynu.`, canonical: `${BASE}/prakticke/`, body, crumbs: [{ text: "Kam v Pečkách", href: "/" }, { text: "Praktické" }] }));
    urls.push({ loc: `${BASE}/prakticke/`, priority: "0.9", changefreq: "daily" });
  }

  // sitemap + robots
  write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u.loc}</loc><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`).join("\n")}\n</urlset>\n`);
  // llms.txt: stručný popis webu pro jazykové modely (audit A-13)
  write("llms.txt", `# Kam v Pečkách

> Nezávislý web pro obyvatele města Pečky (okres Kolín, Středočeský kraj): akce, svoz odpadu, uzavírky a odstávky, katalog podniků a služeb s otevírací dobou a výlety do okolí. U ověřených údajů je uvedený zdroj a datum kontroly. Kde údaj neznáme, chybí.

## Aktuální přehledy

- [Víkend v Pečkách](${BASE}/vikend/): akce na nejbližší víkend a změny otevírací doby, obnovuje se denně
- [Akce](${BASE}/akce/): nadcházející akce v Pečkách a okolních obcích, obnovuje se denně
- [Praktické](${BASE}/prakticke/): svoz odpadu po částech města, uzavírky a odstávky, telefony na poruchy
- [Kroužky a sport](${BASE}/krouzky/): pravidelné tréninky a cvičení pro děti i dospělé podle rozvrhů oddílů

## Katalog podniků a služeb

${cats.map(k => `- [${SEO_NAMES[k] || k} v Pečkách](${BASE}/${slug(k)}/): ${podniky.filter(p => p.kategorie === k).length} záznamů`).join("\n")}

Každý podnik má vlastní stránku na adrese ${BASE}/podnik/název/ s adresou, telefonem, otevírací dobou a zdrojem údajů.

## Výlety

- [Výlety z Peček](${BASE}/vylety/): ${mista.length} míst v okolí, vzdálenosti od nádraží Pečky

## Další

- [Mapa webu](${BASE}/sitemap.xml)
`);
  write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`);
  return { pages: urls.length, cats: cats.map(k => ({ k, slug: slug(k), name: SEO_NAMES[k] || k })) };
};
module.exports.slug = slug;
