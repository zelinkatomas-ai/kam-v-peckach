// Složí akce pro web: stažené (data/akce.json) + ruční (data/akce-rucni.json), a vypíše, co má člověk zkontrolovat.
// Ruční soubor crawler nepřepisuje, takže doplněná akce, oprava i zrušení přežijí každý další import.
const { norm, mistni, stavOznameni, plusDny, svatek, vyjimka } = require("../docs/logika.js");

const DATUM = /^\d{4}-\d\d-\d\d(T\d\d:\d\d)?$/;
// klíče s podtržítkem jsou poznámky pro nás a na web nejdou
const verejne = o => Object.fromEntries(Object.entries(o || {}).filter(([k]) => !k.startsWith("_")));
// stejný den a stejný název = stejná akce, i když přišla ze dvou zdrojů
const klic = a => a.zacatek.slice(0, 10) + "|" + norm(a.nazev).replace(/[^a-z0-9]+/g, " ").trim();

function slozAkce(stazene, rucni, podniky) {
  const ids = new Set(podniky.map(p => p.id));
  const chyba = (a, co) => { throw new Error(`data/akce-rucni.json: akce „${a.nazev || a.id || "?"}“ ${co}`); };
  const vlastni = (rucni.akce || []).map(a => {
    for (const k of ["id", "nazev", "zacatek", "obec", "zdroj", "overeno"]) if (!a[k]) chyba(a, `nemá pole ${k}`);
    if (!a.id.startsWith("rucni-")) chyba(a, "musí mít id začínající rucni-");
    if (!DATUM.test(a.zacatek) || (a.konec && !DATUM.test(a.konec))) chyba(a, "má datum v jiném tvaru než 2027-01-31 nebo 2027-01-31T18:00");
    if (a.podnik && !ids.has(a.podnik)) chyba(a, `odkazuje na neznámý podnik ${a.podnik}`);
    return verejne(a);
  });
  const maVlastni = new Set(vlastni.map(klic));
  const upravy = rucni.upravy || {};
  const zeZdroju = stazene.map(a => ({ ...a, ...verejne(upravy[a.id]) })).filter(a => !a.skryt && !maVlastni.has(klic(a)));
  return [...zeZdroju, ...vlastni].sort((a, b) => a.zacatek.localeCompare(b.zacatek));
}

// Krátký seznam věcí, které stroj nerozhodne. Vypisuje ho build, v GitHub Actions i do souhrnu běhu.
function keKontrole({ akce, aktualizovano, oznameni, podniky, rucni }, dnes, ted = Date.now()) {
  const out = [];
  const stari = (ted - Date.parse((aktualizovano || "").replace(" ", "T") + "Z")) / 3600000;
  if (!(stari < 36)) out.push(`Akce se naposledy stáhly ${aktualizovano || "neznámo kdy"}, to je víc než 36 hodin.`);
  const budouci = akce.filter(a => (a.konec || a.zacatek).slice(0, 10) >= dnes);
  if (!budouci.some(a => mistni(a) && !a.zruseno && a.zacatek.slice(0, 10) >= dnes && a.zacatek.slice(0, 10) <= plusDny(dnes, 14)))
    out.push("V příštích 14 dnech nezačíná v datech žádná akce přímo v Pečkách.");
  for (const o of oznameni) { const s = stavOznameni(o, dnes); if (s.aktualni && s.nejiste) out.push(`Oznámení „${o.nazev}“: termín uplynul a konec není vyplněný (${o.id}).`); }
  for (const a of (rucni.akce || [])) if ((a.konec || a.zacatek).slice(0, 10) >= dnes && a.overeno < plusDny(dnes, -30)) out.push(`Ruční akce „${a.nazev}“ byla naposledy ověřena ${a.overeno}.`);
  for (const id of Object.keys(rucni.upravy || {})) if (!akce.some(a => a.id === id) && !(rucni.upravy[id].skryt)) out.push(`Úprava akce ${id} v data/akce-rucni.json už nemá ke komu patřit, jde smazat.`);
  // svátek do 14 dnů: kolik míst s rozvrhem na něj má potvrzenou dobu (D-037); ostatní budou ten den bez stavu
  const sRozvrhem = podniky.filter(p => p.otevreno);
  for (let i = 0; i <= 14; i++) { const d = plusDny(dnes, i), s = svatek(d); if (s) out.push(`${d} je svátek (${s}): sváteční dobu má potvrzenou ${sRozvrhem.filter(p => vyjimka(p, d)).length} z ${sRozvrhem.length} míst s rozvrhem.`); }
  for (const p of podniky) for (const v of (p.vyjimky || [])) if (v.do < dnes) out.push(`Výjimka otevírací doby u „${p.nazev}“ skončila ${v.do}, jde smazat z data/upravy.json.`);
  return out;
}

// Nejbližší víkend od pátku do neděle, v sobotu a v neděli ten právě probíhající. Vrací akce, které do něj
// zasahují a ještě neskončily, zvlášť Pečky a okolí.
function vikend(akce, dnes) {
  const den = new Date(dnes + "T12:00:00Z").getUTCDay();   // 0 = neděle
  const pa = plusDny(dnes, den === 0 ? -2 : den === 6 ? -1 : 5 - den), ne = plusDny(pa, 2), od = dnes > pa ? dnes : pa;
  const v = akce.filter(a => a.zacatek.slice(0, 10) <= ne && (a.konec || a.zacatek).slice(0, 10) >= od);
  return { pa, ne, od, pecky: v.filter(mistni), okoli: v.filter(a => !mistni(a)) };
}

module.exports = { slozAkce, keKontrole, vikend };
